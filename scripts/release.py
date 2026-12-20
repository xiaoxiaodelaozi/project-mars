"""Check the complete Windows payload and build the distribution and source archives."""
from pathlib import Path, PurePosixPath
import hashlib
import subprocess
import zipfile
import json
import re
import os
import sys

root=Path(__file__).resolve().parents[1]
R=root/'release'
S=R/'steam'
M=S/'media'
W=R/'windows'
if not __debug__:
    raise SystemExit('Run the checks without -O.')
def sha(p):
    with p.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()
def load(p):
    return json.loads(p.read_text(encoding='utf-8-sig'))
def run(*cmd):
    return subprocess.check_output(cmd,encoding='utf8',creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))
def probe(p):
    return json.loads(run('ffprobe','-loglevel','error','-show_streams','-show_format','-of','json',str(p)))
def regular(p):
    assert p.is_file() and not p.is_symlink() and p.stat().st_size>0,p
    assert p.resolve().is_relative_to(root),p
    return p
def files(d):
    for p in sorted(d.rglob('*')):
        assert not p.is_symlink() and not p.is_junction(),p
        if not p.is_dir():
            yield regular(p)
def verify_zip(archive,want):
    with zipfile.ZipFile(archive) as z:
        entries=[i for i in z.infolist() if not i.is_dir()]
        assert len(entries)==len(want),(len(entries),len(want))
        seen=set()
        for ent in entries:
            name=PurePosixPath(ent.filename).as_posix()
            assert '..' not in PurePosixPath(name).parts and not name.startswith('/') and ':' not in name
            assert name in want and name not in seen,(name,'unlisted or duplicate')
            seen.add(name)
            with z.open(ent) as src:
                assert hashlib.file_digest(src,'sha256').hexdigest()==want[name],name
        assert seen==set(want)
    print(archive.name,len(want),'files checked',archive.stat().st_size,sha(archive),flush=True)
def pack(name,listed,base):
    paths=[regular(p) for p in listed]
    want={p.relative_to(base).as_posix():sha(p) for p in paths}
    assert len(want)==len(paths) and len({p.lower() for p in want})==len(paths)
    for path in want:
        assert not re.search(r'(?:^|/)(?:\.env|\.git(?:/|$)|.*\.log$|node_modules|evacuation\.json|credentials|profile|.*\.bak$|.*\.safetensors$|SteamPipe-local|venv|\.npmrc|\.pypirc)',path,re.I),path
    target=R/name
    staged=target.with_suffix('.pending.zip')
    with zipfile.ZipFile(staged,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=7) as z:
        for path in sorted(want):
            p=base/path
            plain=p.suffix.lower() in {'.mp4','.webp','.png','.jpg'}
            z.write(p,path,zipfile.ZIP_STORED if plain else zipfile.ZIP_DEFLATED)
    verify_zip(staged,want)
    os.replace(staged,target)
def desktop():
    rows=(S/'SteamPipe/payload.sha256').read_text().splitlines()
    want={key:val for val,key in (r.split('  ',1) for r in rows)}
    assert len(want)==len(rows)==81
    actual={p.relative_to(W).as_posix():sha(p) for p in files(W)}
    assert actual==want,sorted(set(want.items())^set(actual.items()))
    build=sha(root/'index.html')
    for p in [root/'lite.html',W/'resources/app/index.html',W/'resources/app/lite.html']:
        assert sha(p)==build,p
    for f in ('main.cjs','preload.cjs','save-store.cjs','package.json'):
        assert sha(W/'resources/app'/f)==sha(root/'desktop'/f)
    for pkg in (root/'package-lock.json',W/'resources/app/package.json'):
        assert load(pkg)['version']==load(root/'package.json')['version']
    verify_zip(R/'Project-Mars-Windows-x64.zip',want)
    launch=(root/'play.html').read_text(encoding='utf8')
    assert build in launch and str((root/'index.html').stat().st_size) in launch
    verify_zip(R/'Project-Mars-web.zip',{'play.html':sha(root/'play.html'),'index.html':build,'lite.html':sha(root/'play.html'),'THREE-LICENSE.txt':sha(W/'THREE-LICENSE.txt'),'THIRD-PARTY.md':sha(root/'THIRD-PARTY.md')})
    return build
def inspect_media(build):
    graph={'header.png':(920,430),'library-header.png':(920,430),'small.png':(462,174),
           'main.png':(1232,706),'vertical.png':(748,896),'page-background.png':(1438,810),
           'library-capsule.png':(600,900),'library-hero.png':(3840,1240),'library-logo.png':(1280,405),
           'event-cover.png':(800,450),'event-header.png':(1920,622),
           'community-icon.jpg':(184,184),'shortcut-icon.png':(256,256)}
    assert {p.name for p in files(S/'art')}==set(graph)|{'project-mars.ico'}
    for name,size in graph.items():
        stream=probe(S/'art'/name)['streams'][0]
        assert (stream['width'],stream['height'])==size,(name,stream['width'],stream['height'])
        if name=='library-logo.png':
            assert 'a' in stream['pix_fmt'],stream['pix_fmt']
    assert (S/'art/project-mars.ico').read_bytes()[:6]==bytes((0,0,1,0,7,0))
    film=root/'output/film141'
    tl=load(film/'timeline.json')
    assert len(tl['scenes'])==31 and tl['game']==build
    for clip in tl['scenes']:
        assert (film/(clip['name']+'.sha256')).read_text().strip()==build
    pictures=list(files(M/'screenshots'))
    assert len(pictures)==len({sha(p) for p in pictures})==15
    assert {p.name for p in M.iterdir()}=={'screenshots','Project-Mars-gameplay-zh-CN.mp4','Project-Mars-gameplay-zh-CN.srt',
         'Project-Mars-script-zh-CN.txt','Project-Mars-narration-zh-CN.wav','trailer-poster.jpg'}
    for j,image in enumerate(pictures,1):
        assert image.name.startswith(f'{j:02d}-')
        assert sha(image)==sha(film/('preview-'+image.name[3:]))
    for image in pictures+[M/'trailer-poster.jpg']:
        info=probe(image)['streams'][0]
        assert (info['width'],info['height'])==(1920,1080),image
    main=M/'Project-Mars-gameplay-zh-CN.mp4'
    small=R/'Project-Mars-share-zh-CN.mp4'
    vert=R/'火星计划-竖屏实机短片-40秒.mp4'
    assert sha(main)==sha(R/'火星计划-新版配音-1080p.mp4')
    assert sha(small)==sha(R/'火星计划-新版配音-720p.mp4')
    for p,size,secs in [(main,(1920,1080),94),(small,(1280,720),94),(vert,(720,1280),40)]:
        info=probe(p)
        v,a=info['streams']
        assert v['codec_name']=='h264' and v['pix_fmt']=='yuv420p'
        assert (v['width'],v['height'])==size and v['r_frame_rate']=='30/1'
        assert int(v['nb_frames'])==secs*30 and abs(float(a['duration'])-secs)<.032
        assert a['codec_name']=='aac' and a['channels']==2 and int(a['sample_rate'])==48000
        if p==main:
            assert int(v['bit_rate'])>=5000000
        with p.open('rb') as f:
            header=f.read(1200000)
            assert 0<header.index(b'moov')<header.index(b'mdat')
        run('ffmpeg','-nostdin','-v','error','-xerror','-i',str(p),'-f','null','-')
        print('Verified',size,secs,'sec',sha(p),flush=True)
    wave=probe(M/'Project-Mars-narration-zh-CN.wav')['streams'][0]
    assert wave['codec_name']=='pcm_s24le' and float(wave['duration'])==94 and wave['channels']==1
    cues=load(film/'subtitles.json')
    voice=load(root/'scripts/voice.json')
    assert len(voice)==21 and len(cues)==33 and len({line['speaker'] for line in voice})==4
    assert {line['speaker'] for line in voice}=={'Ryan','Vivian','Serena','Dylan'}
    text=(M/'Project-Mars-gameplay-zh-CN.srt').read_text(encoding='utf-8-sig').strip().split('\n\n')
    assert len(text)==len(cues)
    last=0
    for n,(line,block) in enumerate(zip(cues,text),1):
        i,t,w=block.splitlines()
        assert int(i)==n and line['words']==w
        assert line['start']>=last and line['end']-line['start']>=1 and line['end']<=94
        last=line['end']
    assert '该你回家了' in text[-1]
    for d in ('Project-Mars-gameplay-zh-CN.srt','Project-Mars-narration-zh-CN.wav','Project-Mars-script-zh-CN.txt'):
        assert sha(M/d)==sha(film/'deliverables'/d),d
    print('Media checks passed',len(graph)+1,'art files',len(pictures),'screenshots',len(cues),'captions',flush=True)
def portable():
    import shutil
    folder=R/'portable'
    assert folder.drive.lower() not in ('','c:'),folder
    folder.mkdir(exist_ok=True)
    assert not folder.is_symlink() and not folder.is_junction()
    inventory={k:h for h,k in (r.split('  ',1) for r in (S/'SteamPipe/payload.sha256').read_text().splitlines())}
    actual={p.relative_to(W).as_posix():sha(p) for p in files(W)}
    assert actual==inventory and len(actual)==81
    assert sha(W/'resources/app/main.cjs')==sha(root/'desktop/main.cjs')
    # Walk only the signed-off game paths. Never copy, delete or visit the
    # ProjectMarsData directory, including when rebuilding after a real play.
    payload=[]
    for rel in [*inventory,'resources/app/portable.cjs']:
        out=folder/rel
        for parent in reversed(out.parents):
            if parent.is_relative_to(folder):
                assert not parent.is_symlink() and not parent.is_junction(),parent
                parent.mkdir(exist_ok=True)
        assert not out.is_symlink() and not out.is_junction()
        src=(root/'desktop/portable.cjs') if rel.endswith('/portable.cjs') else W/rel
        if rel=='resources/app/preload.cjs':
            content=src.read_bytes()+b'\n;\n'+(root/'desktop/portable-info.cjs').read_bytes()
            out.write_bytes(content)
            assert out.read_bytes()==content
        elif rel=='resources/app/package.json':
            settings=load(src)
            settings['portable']=True
            out.write_text(json.dumps(settings,ensure_ascii=False,indent=2)+'\n',encoding='utf8',newline='\n')
            assert load(out)==settings
        else:
            if not out.is_file() or sha(out)!=sha(src):
                shutil.copyfile(src,out)
            assert sha(out)==sha(src)
        payload.append(out)
    assert len(payload)==82
    pack('Project-Mars-Portable-x64.zip',payload,folder)
def localized():
    folder=R/'localized'
    reference=root/'output/film141'
    timeline=load(reference/'timeline.json')
    build=sha(root/'index.html')
    assert timeline['game']==build and timeline['frames']==2820
    script=load(root/'scripts/film-lines.json')
    source_cues=load(reference/'subtitles.json')
    def audio(p):
        return run('ffmpeg','-nostdin','-v','error','-xerror','-i',str(p),'-map','0:a:0','-c:a','copy','-f','hash','-hash','sha256','-').strip()
    def srt(p):
        return [r.splitlines() for r in p.read_text(encoding='utf-8-sig').strip().split('\n\n')]
    master=srt(M/'Project-Mars-gameplay-zh-CN.srt')
    sound=audio(M/'Project-Mars-gameplay-zh-CN.mp4')
    assert sound.startswith('SHA256=') and len(sound)==71
    assert len(master)==len(script)==len(source_cues)==33
    shots={p.name for p in files(M/'screenshots')}
    assert len(shots)==15
    want={folder/'使用说明.md'}
    signatures=set()
    for n,lang in enumerate(['en','ja','zh-TW'],1):
        out=folder/lang
        raw=root/('output/film141-'+lang)
        tl=load(raw/'timeline.json')
        assert tl.pop('lang')==lang and tl=={k:v for k,v in timeline.items() if k!='lang'}
        assert len(tl['scenes'])==31
        for clip in tl['scenes']:
            assert (raw/(clip['name']+'.sha256')).read_text().strip()==build
        title='Project-Mars-gameplay-'+lang
        movie=out/(title+'.mp4')
        caption=out/(title+'.srt')
        poster=out/'trailer-poster.jpg'
        want.update([movie,caption,poster])
        assert sha(movie)==sha(raw/'encoded.mp4')
        signatures.add(sha(movie))
        v,a=probe(movie)['streams']
        assert (v['codec_name'],v['pix_fmt'],v['width'],v['height'],v['r_frame_rate'])==('h264','yuv420p',1920,1080,'30/1')
        assert int(v['nb_frames'])==2820 and float(v['duration'])==94 and int(v['bit_rate'])>=5000000
        assert a['codec_name']=='aac' and a['channels']==2 and a['sample_rate']=='48000' and abs(float(a['duration'])-94)<.032
        assert audio(movie)==sound,lang
        lines=srt(caption)
        cues=load(raw/'subtitles.json')
        assert len(cues)==len(lines)==len(master)
        for idx,(line,sample,orig,row,cue) in enumerate(zip(lines,master,source_cues,script,cues),1):
            assert line==[str(idx),sample[1],row[n]]
            assert cue=={**orig,'words':row[n]} and row[0]==orig['id']
        assert sha(caption)==sha(raw/'deliverables'/caption.name)
        assert sha(poster)!=sha(M/'trailer-poster.jpg')
        pictures=[out/'screenshots'/f for f in sorted(shots)]
        assert len({sha(p) for p in pictures})==len(shots)
        want.update(pictures)
        for p in pictures:
            assert sha(p)==sha(raw/('preview-'+p.name[3:]))
        for p in [*pictures,poster]:
            stream=probe(p)['streams'][0]
            assert (stream['width'],stream['height'])==(1920,1080)
        print('Validated',lang,len(cues),'captions',len(pictures),'screenshots',sound,flush=True)
    assert len(signatures)==3
    assert want==set(files(folder)) and len(want)==55
    pack('Project-Mars-Localized-media.zip',sorted(want),folder)
def archive_store():
    assert {p.name for p in S.iterdir()}=={'上架操作.md','商店文案.md','配音与素材.md','media','art','SteamPipe'}
    assert {p.name for p in (S/'SteamPipe').iterdir()}=={'Prepare.ps1','payload.sha256'}
    pack('Project-Mars-Steam-kit.zip',[*files(W),*files(S),R/'试玩与上架说明.md'],R)
def source_files():
    """Explicit source and art selection for the repository and source ZIP."""
    listed=[root/p for p in ('package.json','package-lock.json','README.md','THIRD-PARTY.md','.gitignore',
         '.gitattributes','index.html','lite.html','play.html','release/试玩与上架说明.md',
         'release/localized/使用说明.md','release/steam/SteamPipe/Prepare.ps1')]
    for f in ('desktop','tests','src','assets','locales','docs','scripts'):
        for p in files(root/f):
            if '__pycache__' in p.parts or p.name.startswith('.'):
                continue
            if p.suffix in {'.js','.cjs','.mjs','.json','.css','.html','.md','.tsv','.webp','.py','.ps1'}:
                listed.append(p)
    listed.extend(S.glob('*.md'))
    # The 21 takes in voice.json are used for mastering. Preserve the alternate
    # takes shipped with the project, too. No training data or weights.
    takes=root/'output/dubbing/takes'
    ids={row['id'] for row in load(root/'scripts/voice.json')}
    for name in sorted(ids|{'link','oxygen','town'}):
        for ex in ('.wav','.json'):
            p=takes/(name+ex)
            if name in ids or p.exists():
                listed.append(p)
    # Keep the actual production sounds: the audio master can be rebuilt
    # without replaying the game or downloading a TTS model.
    film=root/'output/film141'
    if (film/'timeline.json').exists():
        for scene in load(film/'timeline.json')['scenes']:
            assert re.fullmatch(r'[a-z0-9_-]+',scene['name'])
            listed.extend(film/(scene['name']+ext) for ext in ('.s16','.sha256'))
        for file in ('timeline.json','burn.ass','dialogue.json','normalize.json','subtitles.json',
                     'phone/captions.json','phone/phone.ass'):
            if (film/file).exists(): listed.append(film/file)
    for lang in ('en','ja','zh-TW'):
        base=root/('output/film141-'+lang)
        for file in ('timeline.json','burn.ass','subtitles.json','title.png'):
            if (base/file).exists(): listed.append(base/file)
    for folder in [M,*(R/'localized'/lang for lang in ('en','ja','zh-TW'))]:
        listed.extend((folder/'screenshots').glob('[0-9][0-9]-*.jpg'))
        listed.extend(folder.glob('Project-Mars-gameplay-*.srt'))
        if (folder/'trailer-poster.jpg').exists(): listed.append(folder/'trailer-poster.jpg')
    for p in (M/'Project-Mars-script-zh-CN.txt', R/'火星计划-扫码试玩.png',S/'SteamPipe/payload.sha256',
              W/'THIRD-PARTY.md',W/'THREE-LICENSE.txt'):
        if p.exists(): listed.append(p)
    listed.extend(p for p in (S/'art').glob('*') if p.suffix in {'.png','.ico','.jpg'})
    return sorted(listed)
def source():
    pack('Project-Mars-source.zip',source_files(),root)
def sums():
    zips=sorted(R.glob('*.zip'))
    standard={'Project-Mars-source.zip','Project-Mars-web.zip','Project-Mars-Steam-kit.zip','Project-Mars-Windows-x64.zip'}
    choices={'Project-Mars-Portable-x64.zip','Project-Mars-Localized-media.zip'}
    assert standard<={p.name for p in zips}<=standard|choices
    products=[*zips,*sorted(R.glob('*.mp4')),*sorted(R.glob('*.mp3')),*sorted(M.glob('Project-Mars-*')),*sorted(R.glob('*.png'))]
    if (R/'Project-Mars-Localized-media.zip').is_file():
        products.extend(sorted((R/'localized').glob('*/Project-Mars-*')))
    listing=''.join(sha(p)+'  '+p.relative_to(R).as_posix()+'\n' for p in products)
    (R/'SHA256SUMS.txt').write_text(listing,encoding='utf8',newline='\n')
    print('Checksums written for',len(products),'files')
if __name__=='__main__':
    selected=set(sys.argv[1:] or ('kit','source','sums'))
    if not selected or selected-{'kit','source','sums','check','portable','localized'}:
        raise SystemExit('Use kit, source, portable, localized, check or sums')
    if selected & {'kit','check'}:
        inspect_media(desktop())
    if 'portable' in selected: portable()
    if 'kit' in selected: archive_store()
    if 'localized' in selected: localized()
    if 'source' in selected: source()
    if 'sums' in selected: sums()
