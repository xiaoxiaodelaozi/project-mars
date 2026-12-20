import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {campaignRun} from './campaign-sim.mjs'
import {recorder} from './record.mjs'
import {audioCapture} from './capture-audio.mjs'
import {drillPattern} from '../src/mining.js'
import {loadSave,earth} from '../src/sim.js'
import {network} from '../src/colony.js'

// Recorded at the retail default field of view. Select whole reels on the
// command line for pickups. The cut list is independent of capture speed.
const lang=process.env.MARS_FILM_LANG||'zh-CN'
assert.ok(['zh-CN','zh-TW','en','ja'].includes(lang))
const dir='output/film141'+(lang==='zh-CN'?'':'-'+lang)+'/'
fs.mkdirSync(dir,{recursive:true})
const film=process.argv.includes('--video'),sound=film||process.argv.includes('--audio')
const names=process.argv.slice(2).filter(x=>!x.startsWith('--'))
const game=createHash('sha256').update(fs.readFileSync('index.html')).digest('hex')
const data=campaignRun({saveSamples:true})
const R=await recorder(1920,1080,{url:pathToFileURL(process.cwd()+'/index.html').href+'?lang='+lang})
const {start,step,fast,key,down,up,read,shoot,p,text,errors}=R
const audio=sound?await audioCapture(p,dir):null
const width=1920,height=1080,fps=30
const frames=x=>Math.round(x*fps)
const frameName=n=>dir+String(n).padStart(5,'0')+'.jpg'
const clipList=[],list=[]
let focus='',record=false,head=0
const moment=async n=>{while(n>0){const m=Math.min(n,12);await step(m);n-=m}}
const wait=async s=>{while(s>.91){await fast(.9);s-=.9}if(s>.001)await fast(s)}
const state=async()=>loadSave(JSON.stringify(await read()))
const check=async(sel)=>assert.ok(await p.isVisible(sel),'Expected '+sel+' in '+focus)
const stamp=async(name,quality=97)=>shoot(dir+'preview-'+name+'.jpg',quality)
const release=async()=>{for(const k of ['Shift','w','a','s','d','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'])await up(k)}
const photo=async(want=true)=>{if(await p.evaluate(()=>document.body.classList.contains('photo'))!==want){await key('F8');await step(1)}}
let freeLook=false,dragging=false,mx=960,my=540
async function stopDrag(){
 if(dragging){await p.mouse.up({button:'right'});dragging=false}
}
async function aim(x,y,drill=null){
 if(!freeLook)return p.evaluate(([x,y])=>document.dispatchEvent(new MouseEvent('mousemove',{movementX:x,movementY:y})),[Math.round(x),Math.round(y)])
 if(!dragging){mx=960;my=540;await p.mouse.move(mx,my);await p.mouse.down({button:'right'});dragging=true}
 if(drill){mx=960+drill[0]*1080/4.54;my=540-drill[1]*1080/4.54}
 else {mx+=x*.0021/.0041;my+=y*.0021/.0041}
 await p.mouse.move(mx,my)
}
const ease=q=>Math.sin(Math.PI*.5*Math.min(1,Math.max(q,0)))**2
async function pan(i,n,x,y){
 const diff=(v)=>Math.round(ease((i+1)/n)*v)-Math.round(ease(i/n)*v)
 if(i>=0&&i<n)await aim(diff(x),diff(y))
}
async function open(s){
 await audio?.finish()
 await stopDrag()
 await release()
 if(s){s=structuredClone(s);s.auto=false;s.ops.assisted=false;s.campaign.city.fault=-1}
 await start(s)
 assert.equal(await p.getAttribute('html','lang'),lang)
 await moment(8)
 freeLook=!await p.evaluate(()=>!!document.pointerLockElement)
 if(s)assert.equal((await state()).campaign.site,s.campaign.site)
 assert.ok(!await p.evaluate(()=>document.body.classList.contains('lite')),'WebGL renderer required')
}
async function reel(label,setup){
 focus=label;record=!names.length||names.includes(label)
 list.push(label)
 if(record){
    console.log('Opening',focus,(head/30).toFixed(2))
    await setup()
 }
}
async function cut(name,end,still,fn=()=>{}){
 const n=frames(end)-head
 const clip={reel:focus,name,from:head,frames:n,shot:head+Math.min(n-1,frames(still))}
 assert.ok(n>0&&still>=0,name)
 clipList.push(clip);head+=n
 if(!record)return
 console.log('Recording',name,(clip.from/30).toFixed(2),'to',end,n)
 await audio?.take(name,n)
 for(let i=0;i<n;i++){
   await fn(i,n)
   await step()
   const f=clip.from+i
   if(film)await shoot(frameName(f),97)
   if(f===clip.shot){await stamp(name);if(film)await shoot(dir+'still-'+name+'.png')}
 }
 assert.ok(!await p.evaluate(()=>document.body.classList.contains('lite')),'WebGL interrupted')
 assert.deepEqual(errors,[])
 if(film)fs.writeFileSync(dir+name+'.sha256',game+'\n')
}
async function reach(){
 await key('h');await moment(4);await down('w')
 for(let j=0;j<34;j++){
    await step(3,60)
    if((await text('#waypoint span')).startsWith('E  '))break
 }
 await up('w')
 assert.ok((await text('#waypoint span')).startsWith('E  '))
 await key('e');await moment(6)
}
async function position(selector){
 const b=await p.locator(selector).last().boundingBox()
 assert.ok(b,selector)
 return {x:b.x+b.width*.5,y:b.y+b.height*.5}
}
async function click(selector){
 const {x,y}=await position(selector)
 await p.mouse.click(x,y)
}
async function dockApproach(){
 await key('h');await moment(2);await down('w')
 for(let j=0;j<45;j++){
   await step(2,68)
   if(await p.isVisible('#evaAction.near'))break
   if(j%5===4)await key('h')
 }
 await up('w');await check('#evaAction.near')
}
async function drive(){
 await key('h');await moment(3);await down('w')
 for(let j=0;j<72;j++){
   await step(6,77)
   if(!await p.isVisible('#routePin'))break
 }
 await up('w');await wait(1.1)
 assert.ok(!await p.isVisible('#routePin'))
}
try{
 await reel('pad',async()=>{
   await open()
   await stamp('deck')
   await photo()
   await aim(-125,148)
   await moment(5)
 })
 await cut('dawn',3.96,2.81,async(i,n)=>pan(i,n,155,-209))

 await reel('crowd',async()=>{
   await open(data.regions[3]);await key('k');await moment(11)
   await check('#trainHUD');await photo()
 })
 await cut('boarding',7.43,1.35,async i=>{if(i===6)await key('e')})

 await reel('prologue',async()=>{
   await open();await key('h');await wait(.8)
 })
 await cut('fuel',10.74,.68,async i=>{
   if(i===3)await down('w')
   if(i===43){await up('w');await key('e')}
   if(i===67)await key('h')
   if(i===75)await down('w')
 })
 await cut('pipe',13.46,.99,async i=>{
   if(i===14){await up('w');await key('e')}
   if(i===54)await key('h')
 })
 if(record)assert.equal((await state()).ops.stage,2)
 await cut('guide',16.25,1.24,async i=>{
   if(i===9)await down('Space')
   if(i===58)await up('Space')
 })
 if(record){
   assert.equal((await state()).ops.stage,3)
   await key('r');await wait(2.9)
   await photo()
   await aim(-98,98);await moment(6)
 }
 await cut('launchdeck',19.63,2.1,async(i,n)=>pan(i,n,98,-98))
 await cut('ignition',23.56,1.81,async i=>{
   if(i===7)await key('e')
   if(i>24){
     const pitch=d=>Math.atan(Math.max(0,d)**2*(4.9+Math.max(0,d)*1.14)/46)
     const t=(i-7)/30-.58
     await aim(0,(pitch(t-1/30)-pitch(t))/.0021)
   }
 })
 if(record){
   assert.equal((await state()).launches,1)
   await stopDrag();await photo(false);await key('r');await moment(6)
   await key('y');await moment(3)
 }
 await cut('magnet',26.62,.34,async i=>{
   if([2,32,64].includes(i))await down('Space')
   if([21,53,83].includes(i))await up('Space')
   if([26,58].includes(i))await key('y')
 })
 if(record){
   await up('Space')
   await wait(2.6)
   await key('m');await moment(5)
   await check('#truckHUD')
   await stamp('rover')
   await key('h');await moment(4)
 }
 await cut('drive',30.29,1.64,async i=>{
   if(i===12)await down('w')
   if(i===73)await up('w')
   if(i===95)await key('e')
 })
 if(record){await check('#drillHUD');console.log('mouse captured',await p.evaluate(()=>Boolean(document.pointerLockElement)))}
 let px=0,py=0
 if(record)freeLook=!await p.evaluate(()=>!!document.pointerLockElement)
 await cut('mine',35.52,2.15,async i=>{
   const j=Math.floor(i/26),k=i%26
   if(j>=6)return
   const [x,y]=drillPattern[j]
   const [a,b]=j===0?[0,0]:drillPattern[j-1]
   if(k<8){
     const dx=Math.round((a+(x-a)*ease((k+1)/8))/.00378)
     const dy=Math.round(-(b+(y-b)*ease((k+1)/8))/.00378)
     await aim(dx-px,dy-py,[dx*.00378,-dy*.00378]);px=dx;py=dy
   }
   if(k===8)await down('Space')
   if(k===24)await up('Space')
 })
 if(record){
    const s=await state()
    console.log('veins',s.campaign.city.veins,'ore',s.campaign.city.ore,'alloys',s.metal,await text('#drillGain'))
    assert.ok(s.campaign.city.veins)
    await stamp('ready-to-forge')
 }
 await cut('forge',38.57,1.62,async i=>{if(i===8)await key('f')})
 if(record){
   const s=await state()
   assert.equal(s.campaign.city.thruster,1)
   assert.match(await text('#drillGain'),/12 → 15/)
   await stopDrag();await key('m');await key('r');await moment(10);await key('f');await moment(6)
   await check('#ascentHUD')
 }
 await cut('seats',40.02,.74)

 await reel('emergency',async()=>{
    await open(data.regions[1]);await key('o');await moment(7)
    await check('#rescueHUD')
    await stamp('street')
    await drive();await key('e');await moment(8)
 })
 await cut('shelter',42.76,1.91)
 if(record){
    await wait(2.17);await key('r');await moment(6);await key('h');await down('w');await wait(2.11)
 }
 await cut('detour',44.65,.82)
 if(record){
    await up('w')
    if(await p.isVisible('#routePin'))await drive()
    else await wait(1)
    await key('e');await moment(5);await check('#generator')
 }
 await cut('grid',47.25,.79,async i=>{
   if(i===4)await down('Space')
   if(i===24)await up('Space')
 })
 if(record){
   assert.ok(!await p.isVisible('#generator'))
   await key('h');await down('w');await wait(6.32)
 }
 await cut('convoy',50.50,1.57)
 if(record){
    await up('w')
    if(await p.isVisible('#routePin'))await drive()
    await wait(2.18)
    await key('e');await moment(7)
    if(!await p.isVisible('#handoff')){await wait(4);await key('e');await moment(7)}
    await check('#handoff')
    const a=(await state()).campaign.aid
    assert.equal(a.buses,1)
    console.log('convoy delivered',a.picked)
 }
 await cut('handoff',52.40,1.13)
 if(record){await key('f');await moment(8);await check('#ascentHUD')}
 await cut('engine',54.34,.77,async i=>{
   if(i===4)await down('Space')
   if(i===30)await up('Space')
 })
 await cut('course',57.42,1.71,async i=>{
   if(i===3)await down('a')
   if(i===21){await up('a');await down('w')}
   if(i===28)await up('w')
 })
 await cut('arrival',60.30,1.69,async i=>{if(i===57)await key('e')})
 if(record){
   await wait(1.33);await stamp('pilot-result')
   const c=(await state()).campaign
   assert.ok(c.pilot.handoffs>0)
   console.log('pilot',c.pilot)
 }
 await reel('orbital',async()=>{
   await open(data.regions[10]);await key('l');await moment(9)
   await stamp('eva')
   await key('r');await wait(.27)
   await key('h');await down('w');await wait(.78)
 })
 await cut('satellite',62.59,1.04,async i=>{
    if(i===17)await key('h')
    if(i===44){await up('w');await key('e')}
 })
 if(record){
   await dockApproach();await key('e');await moment(6)
   assert.equal((await state()).campaign.orbital.salvaged,1)
   await dockApproach();await key('e');await moment(7)
   await check('#evaHUD.sealing')
 }
 await cut('seal',65.36,1.31,async i=>{
   if([3,10,17,58,65].includes(i))await key('a')
   if([34,41].includes(i))await key('d')
   if([26,50,76].includes(i))await key('e')
 })
 if(record){
   assert.equal((await state()).campaign.orbital.perfect,1)
   await wait(1.51);await dockApproach();await stamp('freight')
   await key('e');await step(3);await key('h');await down('w')
   await wait(2.14)
 }
 await cut('deliver',67.31,.85,async i=>{
   if(i===12)await key('h')
   if(i===40){await up('w');await key('e')}
 })
 if(record)await check('#evaHUD.complete')
 await cut('shipyard',69.92,1.93)
 if(record)assert.equal((await state()).campaign.orbital.built,1)

 await reel('land',async()=>{
   await open(data.regions[2]);await key('n');await key('h');await moment(10)
   await check('#landHUD')
   await wait(14)
 })
 await cut('descent',73.28,1.63)

 await reel('homes',async()=>{
   await open()
   await reach();await reach()
   await key('h');await down('Space');await wait(1.74);await up('Space')
   await key('r');await moment(7);await key('e');await wait(1.08)
   for(let i=0;i<3;i++){await key('y');await down('Space');await wait(.72);await up('Space');await moment(4)}
   await wait(29)
   await key('u');await moment(6)
   await check('#buildMark')
 })
 await cut('road',76.90,2.38,async i=>{
    if(i%13===5&&await p.isVisible('#buildMark')&&!await p.isVisible('#buildMark.waiting'))await click('#buildMark')
 })
 if(record){
   const s=await state()
   console.log('connected',s.campaign.city.lots.length)
   assert.equal(network(s).loose,0)
   assert.ok(s.campaign.city.lots.length>=3)
 }
 await reel('city',async()=>{
   await open(data.regions[59])
   await key('u');await wait(.68)
   await check('#cityHUD');await stamp('planner')
   await key('F8');await moment(6)
 })
 await cut('settlement',79.59,1.33,async(i,n)=>{
   if(i===0){await p.mouse.move(width*.5,height*.5);await p.mouse.down()}
   if(i<n-1)await p.mouse.move(width*.5+i*1.54,height*.5+i*.55)
   if(i===n-1)await p.mouse.up()
 })
 if(record){
   await key('r');await step(4);await key('Tab');await moment(6);await key('F8');await moment(5)
   await stamp('street-start')
 }
 await cut('neighborhood',82.15,1.63,async i=>{
   if(i===0)await down('w')
   if(i===68)await up('w')
 })
 await reel('finale',async()=>{
   await open(data.beforeEnd)
   await key('r');await wait(1.62)
   const s=await state()
   assert.equal(earth(s),1)
 })
 await cut('last',85.17,1.24)
 if(record){await key('e');await wait(.18);await check('#cinema')}
 await cut('liftoff',89.24,2.38)
 await cut('title',94.0,3.58)
 if(record){
    await wait(5.68)
    assert.equal((await state()).ending,'safe')
 }
 await audio?.finish()
 const sheet={game,lang,frames:head,width,height,fps,scenes:clipList}
 fs.writeFileSync(dir+'timeline.json',JSON.stringify(sheet,null,2))
 console.log(head,'frames',head/30,'seconds')
 assert.deepEqual(errors,[])
}catch(e){
 console.error(e)
 console.error((await p.locator('body').innerText()).slice(0,530))
 await stamp('failed-'+focus).catch(()=>{})
 process.exitCode=1
}finally{await R.close()}
