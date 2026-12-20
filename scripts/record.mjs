import {browser} from './browser.mjs'
import {loadSave} from '../src/sim.js'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
export async function recorder(width=1920,height=1080,{touch=false,url:custom,forceCanvas=false,pixelRatio=touch?1.5:1}={}){
 const url=custom||pathToFileURL(process.cwd()+'/index.html').href
 const b=await browser(),p=await b.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:pixelRatio}),errors=[]
 p.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'||m.text().startsWith('preflight')){console.error(m.text());errors.push(m.text())}})
 if(forceCanvas)await p.addInitScript(()=>{const old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(s,...a){return s.startsWith('webgl')?null:old.call(this,s,...a)}})
 const cdp=await p.context().newCDPSession(p)
 await p.addInitScript(()=>{
    // Browser capture clock. Feed the unmodified retail game a fixed frame interval.
    let id=0,time=100,count=0
    const frames=new Map(),alarms=new Map()
    window.requestAnimationFrame=fn=>{frames.set(++id,fn);return id}
    window.cancelAnimationFrame=i=>frames.delete(i)
    const nativeTimeout=window.setTimeout,nativeClear=window.clearTimeout
    window.setTimeout=(fn,n,...args)=>{
      if(typeof fn!=='function'||n<500)return nativeTimeout(fn,n,...args)
      const key=1e7+(++id);alarms.set(key,{fn,args,t:time+n});return key
    }
    window.clearTimeout=i=>{alarms.delete(i);nativeClear(i)}
    Object.defineProperty(performance,'now',{value:()=>time})
    window.stepCapture=(n,ms)=>{
     for(let i=0;i<n;i++){
       time+=ms
       for(const [k,a] of alarms)if(a.t<=time){alarms.delete(k);a.fn(...a.args)}
       const before=Array.from(frames.values());frames.clear()
       before.forEach(fn=>fn(time))
     }
     return time
    }
 })
 const step=async(n=1,ms=1000/30)=>{
   const result=await p.evaluate(([n,ms])=>document.getElementById('boot')?.hidden?window.stepCapture(n,ms):null,[n,ms])
   if(result!==null)return result
   await p.waitForFunction(()=>document.getElementById('boot')?.hidden,null,{polling:40,timeout:/\/(?:play|lite)\.html$/.test(new URL(url).pathname)?210000:65000})
   return p.evaluate(([n,ms])=>window.stepCapture(n,ms),[n,ms])
 }
 const fast=(seconds)=>step(Math.ceil(seconds/.08),1000*seconds/Math.ceil(seconds/.08))
 const key=k=>p.keyboard.press(k),down=k=>p.keyboard.down(k),up=k=>p.keyboard.up(k)
 const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('projectMars.port7.v1')))
 const text=sel=>p.evaluate(sel=>document.querySelector(sel)?.textContent,sel)
 async function start(s){
   await p.goto('about:blank')
   if(s)loadSave(JSON.stringify(s))
   // Seed a single navigation just as the save importer would. Subsequent
   // reloads must read the progress actually saved by the current build.
   const source='('+function(s){
    if(s){s.stamp=Date.now();localStorage.setItem('projectMars.port7.v1',JSON.stringify(s))}
    else localStorage.removeItem('projectMars.port7.v1')
   }+')('+JSON.stringify(s||null)+')'
   const seeding=await p.addInitScript({content:source})
   try{await p.goto(url,{timeout:70000})}
   finally{await seeding.dispose()}
   await step(3)
   const pos=await p.locator('#start').boundingBox()
   if(touch)await p.touchscreen.tap(pos.x+pos.width*.5,pos.y+pos.height*.5);else await p.mouse.click(pos.x+pos.width*.5,pos.y+pos.height*.5)
   await step(6)
   if(!await p.evaluate(()=>document.body.classList.contains('ops')))throw Error('3D campaign did not start')
 }
 async function shoot(file,quality=95){
   if(errors.length)throw Error(errors.join(','))
   const png=file.endsWith('.png')
   const {data}=await cdp.send('Page.captureScreenshot',{format:png?'png':'jpeg',...(png?{}:{quality}),fromSurface:true,captureBeyondViewport:false,optimizeForSpeed:!png})
   fs.writeFileSync(file,Buffer.from(data,'base64'))
 }
 const close=()=>b.close()
 return {p,cdp,step,fast,key,down,up,read,text,shoot,start,errors,close}
}
