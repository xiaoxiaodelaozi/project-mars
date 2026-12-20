// The capture clock drives the shipped Web Audio graph. Nodes, sound effects,
// sample envelopes and volume automation are all created by the game itself.
import fs from 'node:fs'
export async function audioCapture(page,dir){
 let takes=[]
 await page.addInitScript(()=>{
    const now=()=>Math.max(0,(performance.now()-100)/1000)
    const hz=48000
    let session=null
    window.AudioContext=class {
       constructor(){
         session=new OfflineAudioContext(1,hz*180,hz)
         return new Proxy(session,{get(obj,key){
            if(key==='currentTime')return now()
            if(key==='state')return 'running'
            const m=Reflect.get(obj,key,obj)
            return typeof m==='function'?m.bind(obj):m
         }})
       }
    }
    window.captureSample=()=>Math.round(now()*hz)
    window.bounceTakes=async takes=>{
       if(!session)throw Error('Gameplay sound is off')
       const data=(await session.startRendering()).getChannelData(0)
       return takes.map(({begin,frames})=>{
         const n=frames*1600
         if(begin+n>data.length)throw Error('Take exceeds audio buffer')
         const pcm=new Int16Array(n)
         let peak=0
         for(let i=0;i<n;i++){
            const v=data[begin+i]
            pcm[i]=Math.round(32766*Math.max(-1,Math.min(1,v)))
            peak=Math.max(peak,Math.abs(v))
         }
         const bytes=new Uint8Array(pcm.buffer)
         let out=''
         for(let i=0;i<bytes.length;i+=24576)out+=btoa(String.fromCharCode(...bytes.subarray(i,i+24576)))
         return {out,peak}
       })
    }
 })
 return {
    async take(name,frames){
      const begin=await page.evaluate(()=>window.captureSample())
      takes.push({name,begin,frames})
    },
    async finish(){
      if(takes.length===0)return
      const chunks=await page.evaluate(list=>window.bounceTakes(list),takes)
      for(let i=0;i<takes.length;i++){
         const clip=takes[i],raw=Buffer.from(chunks[i].out,'base64')
         if(raw.length!==clip.frames*3200||!chunks[i].peak)throw Error('Invalid sound '+clip.name)
         fs.writeFileSync(dir+clip.name+'.s16',raw)
      }
      takes=[]
    }
 }
}
