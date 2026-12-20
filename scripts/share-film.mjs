import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const exec=(cmd,args)=>execFileSync(cmd,args,{windowsHide:true,encoding:'utf8'})
const dir='output/film141/',master='release/steam/media/Project-Mars-gameplay-zh-CN.mp4'
const ff=(...args)=>exec('ffmpeg.exe',['-v','error','-y','-nostdin',...args])
const share=dir+'share.mp4'
const digest=path=>createHash('sha256').update(fs.readFileSync(path)).digest('hex')
assert.equal(digest(master),digest(dir+'encoded.mp4'))
fs.copyFileSync(master,'release/火星计划-新版配音-1080p.mp4')
ff('-i',dir+'mix.wav','-c:a','libmp3lame','-b:a','224k','-metadata','title=火星计划 · 七号台（新版配音与实机音效）','-metadata','comment=AI-synthesized Mandarin dialogue with recorded game effects.','release/火星计划-新版声轨.mp3')
ff('-i',master,'-i',dir+'mix.wav','-map','0:v:0','-map','1:a:0','-vf','scale=1280:720:flags=lanczos','-c:v','libx264','-threads','7','-preset','slow','-crf','21','-maxrate','3200k','-bufsize','6200k','-g','60','-c:a','aac','-b:a','160k','-movflags','+faststart','-t','94',share)
ff('-xerror','-i',share,'-f','null','-')
const info=JSON.parse(exec('ffprobe.exe',['-v','error','-show_streams','-show_format','-of','json',share]))
const [v,a]=info.streams
assert.equal(+v.nb_frames,2820)
assert.equal(v.codec_name,'h264')
assert.equal(v.width,1280)
assert.equal(v.height,720)
assert.equal(a.codec_name,'aac')
assert.equal(a.channels,2)
assert.equal(+a.sample_rate,48000)
assert.ok(Math.abs(+a.duration-94)<.03)
assert.ok(+info.format.size<42e6)
for(const filename of ['Project-Mars-share-zh-CN.mp4','火星计划-新版配音-720p.mp4']){
 fs.copyFileSync(share,'release/'+filename)
 assert.equal(digest('release/'+filename),digest(share))
}
console.log('Verified 720p share copy',v.nb_frames,a.duration,info.format.size,digest(share))
