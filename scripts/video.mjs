import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {localizeFilm} from './film-locales.mjs'
const lang=process.env.MARS_FILM_LANG||'zh-CN',main=lang==='zh-CN'
assert.ok(['zh-CN','en','ja','zh-TW'].includes(lang))
const dir='output/film141'+(main?'':'-'+lang)+'/',media=main?'release/steam/media/':'release/localized/'+lang+'/'
fs.mkdirSync(media+'screenshots',{recursive:true})
const pipeline=(args)=>execFileSync('ffmpeg.exe',['-y','-hide_banner','-loglevel','error',...args],{windowsHide:true,stdio:'inherit'})
const movie=media+'Project-Mars-gameplay-'+lang+'.mp4'
const frameIndex=i=>dir+String(i).padStart(5,'0')+'.jpg'
const timeline=JSON.parse(fs.readFileSync(dir+'timeline.json','utf8'))
const {frames,scenes,game}=timeline
const hash=path=>createHash('sha256').update(fs.readFileSync(path)).digest('hex')
const verify=process.argv.includes('--verify')
if(!verify){
 assert.equal(hash('index.html'),game,'Capture a fresh sequence after changing the retail build')
 for(let i=0;i<frames;i++)if(!fs.existsSync(frameIndex(i)))throw Error('Frame missing '+i)
 for(const clip of scenes){
   assert.equal(fs.readFileSync(dir+clip.name+'.sha256','utf8').trim(),game)
   assert.equal(fs.statSync(dir+clip.name+'.s16').size,clip.frames*3200)
 }
 const {title,logo}=main?{title:'火星计划 · 七号发射台',logo:'release/steam/art/library-logo.png'}:await localizeFilm(dir,lang,timeline)
 const images=['ignition','drive','course','mine','neighborhood','satellite','shelter','settlement','seal','descent','forge','boarding','convoy','magnet','arrival']
 for(const [i,name] of images.entries()){
   const src=dir+'preview-'+name+'.jpg'
   fs.copyFileSync(src,media+'screenshots/'+String(i+1).padStart(2,'0')+'-'+name+'.jpg')
 }
 assert.equal(fs.readdirSync(dir+'deliverables/').filter(x=>/\.(txt|wav|srt)$/.test(x)).length,main?3:1,'Render the narration and subtitles first')
 const total=frames/30
 const filter=[
   '[0:v]scale=in_range=full:out_range=tv:out_color_matrix=bt709,setsar=1,format=yuv420p,fade=t=in:st=0:d=0.26,fade=t=out:st=89.27:d=1.28:color=0x03080e[game]',
   '[1:v]scale=948:-2,format=rgba,fade=t=in:st=89.53:d=0.75:alpha=1,fade=t=out:st=93.28:d=0.54:alpha=1[logo]',
   '[game][logo]overlay=x=(main_w-overlay_w)/2:y=(main_h-overlay_h)/2-20:shortest=1,ass='+dir+'burn.ass,format=yuv420p[out]'
 ].join(';')
 pipeline(['-framerate','30','-start_number','0','-i',dir+'%05d.jpg','-loop','1','-framerate','30','-i',logo,'-i','output/film141/mix.wav',
   '-filter_complex',filter,'-map','[out]','-map','2:a','-t',String(total),
   '-c:v','libx264','-profile:v','high','-level','4.1','-preset','medium','-b:v','17M','-maxrate','24M','-bufsize','39M','-g','60','-r','30','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',
   '-c:a','aac','-ac','2','-ar','48000','-b:a','256k','-metadata','title='+title,'-metadata','comment=Gameplay montage. Mandarin narration generated with AI.','-movflags','+faststart',dir+'encoded.mp4'])
}
const candidate=verify?movie:dir+'encoded.mp4'
const info=JSON.parse(execFileSync('ffprobe.exe',['-v','error','-show_streams','-show_format','-of','json',candidate],{encoding:'utf8',windowsHide:true}))
const v=info.streams.find(s=>s.codec_type==='video'),a=info.streams.find(s=>s.codec_type==='audio')
assert.equal(v.codec_name,'h264');assert.equal(a.codec_name,'aac')
assert.equal(v.width,1920);assert.equal(v.height,1080)
assert.equal(v.r_frame_rate,'30/1');assert.equal(v.pix_fmt,'yuv420p')
assert.equal(+v.nb_frames,frames);assert.ok(+v.bit_rate>5000000)
assert.equal(a.channels,2);assert.equal(+a.sample_rate,48000)
assert.ok(Math.abs(+v.duration-frames/30)<.01&&Math.abs(+a.duration-+v.duration)<.035)
pipeline(['-xerror','-i',candidate,'-f','null','-'])
if(!verify){
 fs.copyFileSync(candidate,movie)
 for(const f of fs.readdirSync(dir+'deliverables/')){
   if(!main)assert.equal(f,'Project-Mars-gameplay-'+lang+'.srt')
   else assert.ok(/^Project-Mars-(gameplay|narration|script)-zh-CN\.(srt|wav|txt)$/.test(f))
   fs.copyFileSync(dir+'deliverables/'+f,media+f)
 }
 pipeline(['-ss','21.85','-i',movie,'-frames:v','1','-q:v','1',media+'trailer-poster.jpg'])
}
fs.writeFileSync(dir+'ffprobe.json',JSON.stringify(info,null,2))
console.log('Verified',movie,frames,v.duration,v.bit_rate,a.codec_name,a.channels,a.duration,hash(movie))
for(const [i,t] of [1.37,5.2,8.94,14.78,18.78,21.9,24.81,28.71,31.58,36.9,41.92,44.7,48.87,51.52,54.54,55.95,59.2,61.28,64.3,65.88,68.37,71.24,75.04,78.41,80.71,83.19,86.95,89.95,91.7,93.66].entries()){
 pipeline(['-ss',String(t),'-i',movie,'-frames:v','1','-q:v','2','-vf','scale=960:540',dir+'sample-'+i+'.jpg'])
}
