// Recut the game's original 30 fps sequences for a vertical phone screen.
// Shots keep their recorded speed. All audio edits use the 48 kHz master.
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const raw='output/film141/', work=raw+'phone/'
const idx=JSON.parse(fs.readFileSync(raw+'timeline.json'))
const sub=JSON.parse(fs.readFileSync(raw+'subtitles.json'))
fs.mkdirSync(work,{recursive:true})
const run=(cmd,...args)=>execFileSync(cmd,args,{windowsHide:true,encoding:'utf8'})
const ff=(...a)=>run('ffmpeg.exe','-nostdin','-v','error','-y',...a)
const hash=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex')
assert.equal(idx.game,hash('index.html'))
for(const s of idx.scenes)assert.equal(fs.readFileSync(raw+s.name+'.sha256','utf8').trim(),idx.game)
const cuts=[
 // Audio start/end in frames, synchronized visual inserts (start, length, center x)
 [112,378,[[0,102,963],[125,86,960],[410,78,961]]],
 [523,652,[[523,129,960]]],
 [710,905,[[714,85,962],[799,110,961]]],
 [924,1019,[[924,95,960]]],
 [1067,1190,[[1067,90,958],[1157,33,960]]],
 [1427,1572,[[1206,64,930],[1432,81,966]]],
 [1585,1714,[[1585,129,960]]],
 [2670,2788,[[2566,101,960],[2667,17,960]]]
]
let head=0
const lines=[],sources=[]
for(const [a,b,shots] of cuts){
 assert.equal(shots.reduce((z,x)=>z+x[1],0),b-a)
 const first=head
 if(b<=1714){
   for(const cue of sub){
     const at=Math.round(cue.start*30),end=Math.round(cue.end*30)
     if(at<a||at>=b||end<=a)continue
     lines.push({start:head+at-a,end:head+Math.min(end,b)-a,words:cue.words})
   }
 }
 for(const [st,count,x] of shots){
   assert.ok(st>=0&&st+count<=idx.frames&&x>=304&&x<=1616)
   sources.push({at:head,st,count,x})
   head+=count
 }
 assert.equal(head-first,b-a)
}
assert.equal(head,1200)
const time=f=>{
 const t=Math.round(f*100/30)
 return '0:00:'+String(Math.floor(t/100)).padStart(2,'0')+'.'+String(t%100).padStart(2,'0')
}
let ass=fs.readFileSync(raw+'burn.ass','utf8').split('Dialogue:')[0]
  .replace('PlayResX: 1920','PlayResX: 720').replace('PlayResY: 1080','PlayResY: 1280')
  .replace('YaHei,66','YaHei,55').replace('YaHei,39','YaHei,28')
const caption=(a,b,y,words,style='Radio',fade='60,80')=>{
 assert.ok(a<b)
 ass+='Dialogue: 0,'+time(a)+','+time(b)+','+style+',,0,0,0,,{\\pos(360,'+y+')\\fad('+fade+')}'+words+'\n'
}
for(const {start,end,words} of lines){
 let text=words
 if(['地球上，','可第一班，','下一趟，','看见了，'].some(t=>text.startsWith(t))||text.startsWith('等等！')){
   text=text.replace(/[，！]/,m=>m+'\\N')
 }
 text=text.replace(/82 亿|一个座位|15 个|开钻！/g,s=>'{\\1c&H77C2FF&}'+s+'{\\1c&HFAFBFF&}')
 assert.ok(end-start>27,'Short cue '+words)
 caption(start,end,908,text)
}
caption(1113,1190,788,'最后一班，谁来接你？','Radio','340,340')
caption(1113,1190,1030,'实机画面　·　AI 合成配音','Credit','380,330')
fs.writeFileSync(work+'phone.ass',ass)
fs.writeFileSync(work+'captions.json',JSON.stringify(lines,null,2))
const args=[]
const vf=[]
for(const [i,{st,count,x}] of sources.entries()){
 args.push('-threads','1','-framerate','30','-start_number',String(st),'-t',String(count/30),'-i',raw+'%05d.jpg')
 vf.push('['+i+':v]trim=end_frame='+count+',setpts=PTS-STARTPTS,crop=608:1080:'+(x-304)+':0,scale=720:1280:in_range=full:out_range=tv:out_color_matrix=bt709:flags=lanczos,format=yuv420p,setsar=1[v'+i+']')
}
vf.push(sources.map((_,i)=>'[v'+i+']').join('')+'concat=n='+sources.length+':v=1:a=0,fps=30,fade=t=in:d=0.11,fade=t=out:st=36.25:d=1.02:color=0x03080e[shots]')
const sound=sources.length,logo=sound+1
args.push('-i',raw+'mix.wav','-loop','1','-framerate','30','-i','release/steam/art/library-logo.png')
vf.push('['+logo+':v]scale=538:-2,format=rgba,fade=t=in:st=36.86:d=0.5:alpha=1,fade=t=out:st=39.26:d=0.5:alpha=1[mark]')
vf.push('[shots][mark]overlay=x=(main_w-overlay_w)/2:y=490:shortest=1,ass='+work+'phone.ass,format=yuv420p[vo]')
vf.push('['+sound+':a]asplit='+cuts.length+cuts.map((_,i)=>'[s'+i+']').join(''))
for(const [i,[a,b]] of cuts.entries()){
 // The end card only carries the game's ambient sound, without later dialogue.
 const va=i===cuts.length-1?Math.round(90.04*48000):a*1600
 const n=(b-a)*1600
 vf.push('[s'+i+']atrim=start_sample='+va+':end_sample='+(va+n)+',asetpts=PTS-STARTPTS,afade=t=in:ns=710,afade=t=out:ss='+(n-1290)+':ns=1290[a'+i+']')
}
vf.push(cuts.map((_,i)=>'[a'+i+']').join('')+'concat=n='+cuts.length+':v=0:a=1[ao]')
const temp=work+'phone.mp4'
ff('-filter_complex_threads','4',...args,'-filter_complex',vf.join(';'),'-map','[vo]','-map','[ao]','-t','40','-c:v','libx264','-preset','medium','-crf','19','-threads','7','-maxrate','4400k','-bufsize','8600k','-g','60','-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','aac','-ar','48000','-b:a','192k','-movflags','+faststart','-metadata','title=火星计划 · 最后一班','-metadata','comment=Gameplay edit. AI-synthesized Mandarin dialogue.',temp)
const info=JSON.parse(run('ffprobe.exe','-v','error','-show_streams','-show_format','-of','json',temp))
const [v,a]=info.streams
assert.deepEqual([v.width,v.height,+v.nb_frames,+a.sample_rate,a.channels],[720,1280,1200,48000,2])
assert.ok(Math.abs(+a.duration-40)<.03)
ff('-xerror','-i',temp,'-f','null','-')
ff('-i',temp,'-vf',"select='not(mod(n+15,60))',scale=180:320,tile=5x4:padding=2:margin=2",'-frames:v','1','-q:v','2',work+'cuts.jpg')
fs.copyFileSync(temp,'release/火星计划-竖屏实机短片-40秒.mp4')
console.log('Phone',v.width,v.height,v.duration,a.duration,info.format.size,lines.length,hash(temp))
