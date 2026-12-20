// Compare two actual browser sessions. Give the viewport, render clock,
// graphics profile and starting save the same values. Only controls change.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {campaignRun} from './campaign-sim.mjs'
import {recorder} from './record.mjs'
import {pathToFileURL} from 'node:url'
const dir='output/playwright/parity/'
fs.mkdirSync(dir,{recursive:true})
const width=1280,height=720
const state=campaignRun({saveSamples:true}).regions[41]
state.mode='relaxed';state.auto=false;state.ops.assisted=false
const data={}
async function play(touch){
 const device=touch?'phone':'pc'
 const url=process.env.MARS_URL?process.env.MARS_URL.replace('/?v=',touch?'/lite.html?v=':'/?v='):pathToFileURL(process.cwd()+(touch?'/lite.html':'/index.html')).href
 const r=await recorder(width,height,{touch,url,pixelRatio:1})
 const {p,step,shoot,key}=r
 p.setDefaultTimeout(8000)
 const pt=async(sel)=>{
  const loc=p.locator(sel+':visible').last()
  assert.ok(await loc.count(),sel+' unavailable')
  await loc.evaluate(e=>e.scrollIntoView({block:'nearest',behavior:'instant'}))
  const b=await loc.boundingBox(),x=b.x+b.width/2,y=b.y+b.height/2
  assert.ok(await loc.evaluate((el,pos)=>el.contains(document.elementFromPoint(...pos)),[x,y]),'unreachable '+sel)
  if(touch)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y)
 }
 const act=async id=>pt('[data-act="'+id+'"]')
 const enter=async(k,id)=>{
    if(touch){await act('wheel');await act('go-'+id)}else await key(k)
    await step(4)
 }
 const exit=async k=>{if(touch)await act('touch-return');else await key(k);await step(4)}
 async function snap(scene){
   await shoot(dir+device+'-'+scene+'-hud.jpg')
   if(touch){await pt('#pauseButton');await act('photo')}else await key('F8')
   assert.ok(await p.locator('body.photo').count())
   await step(5)
   for(const q of ['#tools','#hud','#touchControls','body>section:not([hidden])'])assert.equal(await p.locator(q+':visible').count(),0,q+' in photo mode')
   await shoot(dir+device+'-'+scene+'.png')
   if(touch)await p.touchscreen.tap(510,315);else await key('F8')
   await step(2)
   assert.equal(await p.locator('body.photo').count(),0)
   if(touch)await pt('#pauseButton');else await key('p')
   const s=await r.read()
   if(touch)await pt('#panel .primary');else await key('p')
   data[device][scene]=[s.time,s.mars,s.fuel,s.metal,s.data,s.tier,s.launches,s.campaign.site,s.campaign.completed]
 }
 try{
   await p.addInitScript(()=>{Date.now=()=>1795000000000+Math.round(performance.now())})
   await r.start(structuredClone(state))
   const graphics=await p.evaluate(()=>{
     const c=document.querySelector('#world'),gl=c.getContext('webgl2')
     return [c.width,c.height,gl?.getContextAttributes()?.antialias,document.body.classList.contains('lite')]
   })
   console.log(device,graphics)
   assert.deepEqual(graphics,[width,height,true,false])
   data[device]={}
   await snap('deck')
   for(const [k,id,sel] of [['m','rover','truck'],['k','train','train'],['o','rescue','rescue'],['l','eva','eva'],['n','land','land'],['g','orbit','orbit'],['f','pilot','ascent']]){
    await enter(k,id)
    assert.ok(await p.isVisible('#'+sel+'HUD'),id)
    await snap(id)
    await exit(k)
    assert.ok(await p.isVisible('#hud'),id+' exit')
   }
   assert.deepEqual(r.errors,[])
 }catch(e){await shoot(dir+'fault-'+device+'.jpg').catch(()=>{});throw e}
 finally{await r.close()}
}
await play(false)
await play(true)
const results=[]
for(const k of Object.keys(data.pc)){
 const rgb=mode=>execFileSync('ffmpeg.exe',['-v','error','-i',dir+mode+'-'+k+'.png','-pix_fmt','rgb24','-f','rawvideo','-'],{maxBuffer:width*height*4,windowsHide:true})
 const a=rgb('pc'),b=rgb('phone')
 assert.equal(a.length,width*height*3);assert.equal(a.length,b.length)
 let total=0,significant=0
 for(let i=0;i<a.length;i++){const d=Math.abs(a[i]-b[i]);total+=d;if(d>8)significant++}
 results.push({scene:k,meanAbsoluteError:total/a.length,channelFractionOver8:significant/a.length})
 console.log(k,'MAE',(total/a.length).toFixed(5),'over 8',(100*significant/a.length).toFixed(4)+'%')
}
fs.writeFileSync(dir+'comparison.json',JSON.stringify({width,height,results,progress:data},null,2))
assert.deepEqual(data.phone,data.pc)
for(const x of results)assert.ok(x.meanAbsoluteError<1&&x.channelFractionOver8<.01,x.scene+' differs')
console.log('Matched gameplay state and WebGL scenes for keyboard and touchscreen.')
