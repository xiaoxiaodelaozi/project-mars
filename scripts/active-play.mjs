import {recorder} from './record.mjs'
import {loadSave} from '../src/sim.js'
import {network,placeOf,tile,validCity} from '../src/colony.js'
import assert from 'node:assert/strict'
const touch=process.argv.includes('--touch'),forceCanvas=process.argv.includes('--canvas')
const width=touch?844:1440,height=touch?390:900
const R=await recorder(width,height,{touch,url:process.env.MARS_URL,forceCanvas})
const {p,cdp,key,down,up,read,shoot,step,fast,close}=R
const tag='active-'+(touch?'pad':'pc')+(forceCanvas?'-canvas':'')
const capture=name=>shoot('output/playwright/'+tag+'-'+name+'.jpg',90)
const info=async()=>loadSave(JSON.stringify(await read()))
const frames=async(sec,dt=.07)=>{let n=Math.ceil(sec/dt);while(n){const many=Math.min(n,14);await step(many,1000*dt);n-=many}}
const visible=sel=>p.locator(sel).isVisible()
async function pos(sel){
 const box=await p.locator(sel).last().boundingBox()
 assert.ok(box,'missing control '+sel)
 return {x:box.x+box.width*.5,y:box.y+box.height*.5}
}
async function tap(x,y){
 if(touch)await p.touchscreen.tap(x,y)
 else await p.mouse.click(x,y)
 await frames(.21)
}
const click=async sel=>{const {x,y}=await pos(sel);await tap(x,y)}
const act=async(k,id=k)=>{if(touch)await click('[data-act="'+id+'"]:visible');else{await key(k);await frames(.21)}}
const pad=async(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[pt]:[]})
async function hold(k,seconds){
 if(touch){
    let pt=await pos(k==='w'?'#stick':'[data-hold="'+k+'"]')
    if(k==='w')pt.y-=28
    await pad('touchStart',pt)
 }else await down(k)
 await frames(seconds)
 if(touch)await pad('touchEnd')
 else await up(k)
 await frames(.22)
}
async function walk(){
 await act('h','touch-track')
 if(!touch)await down('w')
 else {
    const pt=await pos('#stick');pt.y-=29
    await pad('touchStart',pt)
 }
 try{for(let i=0;i<32;i++){
    await frames(.128,.064)
    if(/^(E|互动)  /.test(await R.text('#waypoint span')))return
 }
 throw Error('Unable to reach target '+await R.text('#waypoint span'))
 }finally{if(touch)await pad('touchEnd');else await up('w')}
}
const slot=async(x,z)=>{
 const h=129,v=height/h*12,a=.49
 const sx=width*.5+v*(Math.cos(a)*x-Math.sin(a)*z)
 const sy=height*.5+v*(Math.sin(a)*x+Math.cos(a)*z)*228/Math.hypot(228,202)
 const el=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[sx,sy])
 if(el!=='world')console.warn('obstructed',x,z,el)
 await tap(sx,sy)
}
const plan=async(k,x,z)=>{
 const sel='[data-act="plan-build-'+k+'"]'
 await p.locator(sel).evaluate(e=>e.parentElement.scrollLeft+=e.getBoundingClientRect().left-e.parentElement.getBoundingClientRect().left-40)
 await frames(.2)
 await click(sel);await slot(x,z)
 const s=await info()
 assert.equal(network(s).tiles.get(tile(x,z)),k,'failed to place '+k+' at '+[x,z]+' '+JSON.stringify(s.campaign.city.lots))
}
try{
 await R.start()
 console.log(tag,await p.locator('body').getAttribute('class'))
 await capture('deck')
 await walk();await act('e','touch-use');await walk();await act('e','touch-use')
 await act('h','touch-track');await hold('Space',1.6)
 await act('r','touch-home');await act('e','touch-use')
 assert.equal((await info()).launches,1)
 await frames(6.1)
 await capture('order')
 await act('Tab','wheel');await capture('wheel')
 await click('[data-act="go-rover"]')
 assert.ok(await visible('#truckHUD'))
 await act('h','touch-track')
 await hold('w',2.04)
 await capture('deposit')
 await act('e','touch-use')
 assert.ok(await visible('#drillHUD'),'vein in range')
 await frames(2.8)
 await capture('mining')
 for(let i=0;i<6;i++){
   if(touch&&i<4){
     const pt=await pos('#drillMark');await pad('touchStart',pt);await frames(.68);await pad('touchEnd');await frames(.21)
   }else{await act('h','touch-track');await hold('Space',.66)}
   if(i===2)await capture('combo')
 }
 let s=await info()
 console.log('Drilled',s.campaign.city,'Work',s.campaign.locks,s.campaign.service)
 assert.equal(s.campaign.city.veins,1)
 assert.ok(s.campaign.city.rare>=1)
 await act('f','touch-forge')
 await capture('nozzle')
 await act('m','touch-return')
 s=await info()
 assert.equal(s.campaign.city.thruster,1)
 assert.ok(s.campaign.recovered>=3&&s.campaign.service===1)
 await act('r','touch-home')
 if(!s.auto){await act('e','touch-use')}
 await frames(10)
 await act('u','colony')
 assert.ok(await visible('#cityHUD'))
 await frames(.45);await capture('plain')
 await plan(1,-1,0);await plan(1,1,0)
 await plan(3,0,-1);await plan(4,1,-1)
 await plan(5,0,1);await plan(6,1,1)
 await plan(1,2,0);await plan(2,2,-1)
 await plan(7,2,1);await plan(8,3,0)
 await plan(2,-1,1);await plan(9,-2,0)
 await frames(.54)
 await capture('settlement')
 s=await info()
 console.log('Colony',s.home,s.launches,'arrivals',s.mars)
 assert.ok(s.home>160)
 assert.equal(network(s).loose,0)
 assert.ok(s.launches>1&&s.mars===16)
 await click('[data-act="plan-undo"]')
 assert.equal((await info()).home,160)
 await plan(9,-2,0)
 await click('[data-act="plan-walk"]')
 await hold('w',1.7)
 await capture('city-walk')
 await click('[data-act="plan-map"]')
 if(touch){
   await p.setViewportSize({width:390,height:844})
   await frames(.6)
   await capture('portrait-city')
 }
 await click('[data-act="plan-exit"]')
 await frames(.21)
 await capture('back')
 await p.reload();await frames(.31);await click('#start')
 assert.ok((await info()).home>160)
 assert.equal((await info()).campaign.city.thruster,1)
 await act('Tab','wheel')
 await click('[data-act="go-land"]')
 await frames(.8)
 await capture('descent')
 await act('h','touch-auto')
 await frames(39,.09)
 const post=await info()
 assert.ok(post.campaign.landings===1)
 assert.ok(post.campaign.landingStars<=2)
 assert.ok(validCity(post.campaign.city))
 console.log('Completed',tag,'powered settlement, landing and save/load')
 assert.deepEqual(R.errors,[])
}catch(err){console.error(err);console.log((await p.locator('body').innerText()).slice(0,1600));await capture('error').catch(()=>{});process.exitCode=1}finally{await close()}
