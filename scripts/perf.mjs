// Measure presented gameplay intervals without changing the shipped build.
import {browser} from './browser.mjs'
import {pathToFileURL} from 'node:url'
import {campaignRun} from './campaign-sim.mjs'
import fs from 'node:fs'
const tag=process.env.MARS_BENCH||'bench'
const touch=!!process.env.MARS_TOUCH
const width=Number(process.env.WIDTH)||(touch?844:2560),height=Number(process.env.HEIGHT)||(touch?390:1440)
const q=process.env.QUALITY||(touch?'mid':'high')
const b=await browser()
const p=await b.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,deviceScaleFactor:touch?2:1})
const output='output/playwright/'+tag+'.json'
let report={width,height,quality:q}
try{
 p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,250))})
 p.on('pageerror',e=>console.log(e.message))
 const source=campaignRun({saveSamples:true}).regions[26]
 source.auto=false;source.cool=0;source.campaign.city.fault=-1;source.ops.assisted=false
 await p.addInitScript(({s,q})=>{
   s.stamp=Date.now()
   localStorage.setItem('projectMars.port7.v1',JSON.stringify(s))
   localStorage.setItem('projectMars.port7.v1.options',JSON.stringify({quality:q,volume:0}))
   let count=0,tris=0,last=0,timing=[],times=[],cpu=[],long=[],stats=[],done=0,px=0
   const proto=WebGL2RenderingContext.prototype
   for(const [k,ix,inst] of [['drawElements',1],['drawArrays',2],['drawArraysInstanced',2,3],['drawElementsInstanced',1,4]]){
    const old=proto[k]
    proto[k]=function(...args){count++;tris+=args[ix]*(inst?args[inst]:1);return old.call(this,...args)}
   }
   new PerformanceObserver(list=>{long.push(...list.getEntries().map(x=>Math.round(x.duration)))}).observe({type:'longtask',buffered:false})
   const raf=requestAnimationFrame
   window.requestAnimationFrame=fn=>raf(t=>{
    const start=performance.now()
    count=0;tris=0;fn(t)
    if(count>0){
     if(last>0){timing.push(t-last);cpu.push(performance.now()-start);stats.push(count);times.push(tris/3)}
     last=t;done++
    }
   })
   window.summary=()=>{
     const info=a=>{
       a.sort((a,b)=>a-b)
       return [a.length?Math.round(a.reduce((s,v)=>s+v,0)/a.length*10)/10:0,...[.5,.95,.99,1].map(n=>Math.round(a[Math.floor((a.length-1)*n)]*10)/10)]
     }
     const r={calls:info(stats),triangles:info(times),frame:info(timing),cpu:info(cpu),hz:Math.round(1000*timing.length/timing.reduce((a,b)=>a+b,0)),long}
     timing=[];stats=[];times=[];cpu=[];long=[];last=0;return r
   }
 },{s:source,q})
 const bootTime=Date.now()
 await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
 await p.waitForSelector('#start')
 report.loadTime=Date.now()-bootTime
 console.log('Boot',report.loadTime)
 report.renderer=await p.evaluate(()=>{
   const gl=document.querySelector('canvas').getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
   return [gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),gl.drawingBufferWidth,gl.drawingBufferHeight]
 })
 console.log('GPU',report.renderer)
 for(const [scene,act] of [['title',null],['salvage','Enter'],['dock','h'],['rover','m'],['eva','l'],['train','k'],['landing','n'],['response','o'],['pilot','f'],['city','u'],['space','g']]){
   if(scene==='salvage'){await p.locator('#start').click();await p.keyboard.down('Space')}
   else if(act){await p.keyboard.up('Space');await p.keyboard.press(act)}
   await p.waitForTimeout(1550)
   const cold=await p.evaluate(()=>window.summary())
   const shown=await p.evaluate(()=>[...document.querySelectorAll('body>section[id],#planner,#hud')].filter(n=>n.offsetHeight).map(n=>n.id))
   await p.waitForTimeout(3300)
   const result=await p.evaluate(()=>window.summary())
   report[scene]={...result,shown,loads:cold.long,firstFrameMax:cold.frame[4]}
   console.log(scene,JSON.stringify(report[scene]))
   if(['m','l','k','n','o','f','u','g'].includes(act))await p.keyboard.press(act)
   if(touch&&process.env.LEGACY)break
 }
 fs.writeFileSync(output,JSON.stringify(report,null,2))
}finally{await b.close()}
