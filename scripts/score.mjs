// Offline mix, editable captions, projection-safe burn-in and print master.
// No music track. Only microphone-style radio noise and captured in-game audio.
import fs from 'node:fs'
import {execFileSync,spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
const dir='output/film141/',media=dir+'deliverables/'
fs.mkdirSync(media,{recursive:true})
const base=media+'Project-Mars-gameplay-zh-CN'
const run=(cmd,args,options={})=>execFileSync(cmd,args,{windowsHide:true,encoding:'utf8',...options})
for(const task of ['scripts/conform.py','scripts/mix.py'])run(process.env.MARS_PYTHON||'output/dubbing/cpu/Scripts/python.exe',[task],{stdio:'inherit'})
const script=JSON.parse(fs.readFileSync(dir+'dialogue.json','utf8'))
const pad=(v,n=2)=>String(v).padStart(n,'0')
const time=(sec,ass=false)=>{
 const f=ass?100:1000,k=Math.round(sec*f)
 return (ass?'0:':'00:')+pad(Math.floor(k/(f*60)))+':'+pad(Math.floor(k/f)%60)+(ass?'.':',')+pad(k%f,ass?2:3)
}
const captions=[]
let text='火星计划　/　七号发射台\r\n实机宣传片　·　中文对白台本\r\n\r\n'
let cues=String.raw`[Script Info]
Title: Project Mars • Port 07
ScriptType: v4.00+
WrapStyle: 2
PlayResX: 1920
PlayResY: 1080
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Radio,Microsoft YaHei,66,&H00FAFBFF,&H0069DDFD,&H28120906,&H800C0906,-1,0,0,0,100,100,1.3,0,1,2.75,1.7,5,30,30,0,1
Style: Credit,Microsoft YaHei,39,&H00D5D1C8,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,2,0,1,0,0,5,25,25,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`
const top=['call','earth','approved','town','home']
for(let i=0;i<script.length;i++){
 const a=script[i]
 const t0=a.at-.04,t1=Math.min(a.at+Math.max(a.seconds+.274,1.42),(script[i+1]?.at||99)-.112)
 let y=top.includes(a.id)?919:774
 if(a.id==='upgrade')y=752
 if(a.id==='road')y=718
 if(a.id==='earth')y=779
 if(a.id==='rover'||a.id==='link'||a.id==='next')y=757
 if(a.id==='one')y=750
 if(a.id==='home')y=836
 let spoken=a.text
 let parts=[[t0,t1,spoken]]
 const breaks=a.breaks||(a.split?[a.split]:[])
 if(breaks.length){
   if(a.sections)assert.equal(a.sections.join(''),spoken)
   parts=[]
   let rest=spoken,start=t0
   for(const delta of breaks){
     const sep=a.sections?a.sections[parts.length].length:rest.search(/[，。！？]/)+1,t=a.at+delta
     assert.ok(sep>0&&sep<rest.length,a.id+' missing subtitle separator')
     parts.push([start,t-.032,rest.slice(0,sep)])
     rest=rest.slice(sep);start=t
   }
   parts.push([start,t1,rest])
 }
 text+=time(a.at)+'   '+a.role+'　'+spoken+'\r\n'
 for(const [start,end,line] of parts){
   if(a.id==='road'&&start>76)y=914
   if(a.id==='station'&&start>62)y=755
   const words=line.replace(/，$/,'').replace('八十二亿',' 82 亿').replace('三个座位','3 个座位').replace('十五个',' 15 个')
   assert.ok(end-start>=1.00&&(!captions.length||captions.at(-1).end<=start),a.id+' subtitle time '+(end-start))
   captions.push({start,end,words,id:a.id})
   const tinted=words.replace(/82 亿|一个人|15 个|多带三个人/,x=>'{\\1c&H77C2FF&}'+x+'{\\1c&HFAFBFF&}')
   cues+='Dialogue: 0,'+time(start,true)+','+time(end,true)+',Radio,,0,0,0,,{\\pos(960,'+y+')\\fad(65,65)\\blur0.22}'+tinted+'\n'
 }
}
cues+='Dialogue: 0,0:01:30.25,0:01:33.89,Credit,,0,0,0,,{\\pos(960,939)\\fad(340,450)}实机画面　·　AI 合成配音\n'
fs.writeFileSync(dir+'burn.ass','\uFEFF'+cues)
fs.writeFileSync(base+'.srt','\uFEFF'+captions.map(({start,end,words},i)=>(i+1)+'\r\n'+time(start)+' --> '+time(end)+'\r\n'+words+'\r\n').join('\r\n'))
fs.writeFileSync(media+'Project-Mars-script-zh-CN.txt','\uFEFF'+text+'\r\n实机游戏分段录制。中文对白使用 AI 预设声线合成，未克隆个人声音。保留游戏实录音效与轻微的无线电环境声，无背景音乐。\r\n')
const target='loudnorm=I=-16:TP=-1.7:LRA=10'
const stats=spawnSync('ffmpeg.exe',['-hide_banner','-nostats','-loglevel','info','-i',dir+'premix.wav','-af',target+':print_format=json','-f','null','-'],{encoding:'utf8',windowsHide:true}).stderr
fs.writeFileSync(dir+'subtitles.json',JSON.stringify(captions,null,2))
console.log(captions.length,'subtitle cues')

const report=JSON.parse(stats.slice(stats.lastIndexOf('{'),stats.lastIndexOf('}')+1))
fs.writeFileSync(dir+'normalize.json',JSON.stringify(report,null,2))
const adjust=target+':measured_I='+report.input_i+':measured_LRA='+report.input_lra+':measured_TP='+report.input_tp+':measured_thresh='+report.input_thresh+':offset='+report.target_offset+':linear=true'
run('ffmpeg.exe',['-hide_banner','-loglevel','error','-y','-i',dir+'premix.wav','-af',adjust,'-ar','48000','-c:a','pcm_s24le',dir+'mix.wav'],{stdio:'inherit'})
console.log('Stereo mix',report.input_i,'LUFS before mastering')
