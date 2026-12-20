// Whole retail build, starting from the title screen. No fixtures, state injection or game debug API.
// Frames are fed on a virtual browser clock. Reads observe only the player's regular autosaves.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {controls} from './touch-run.mjs'
import {recorder} from './record.mjs'
import {loadSave,earth,final,TOTAL,transit} from '../src/sim.js'
import {blueprint} from './settle.mjs'
import {network,placeOf,reachable} from '../src/colony.js'
import {points,partsNeeded,serviceNeeded,available,pending,workTotal,MAX_SPEED} from '../src/campaign.js'
import {skillReady} from '../src/ops.js'
const dir='output/'+(process.env.RUN_TAG||'endurance')+'/'
fs.mkdirSync(dir,{recursive:true})
const log=(...args)=>{const line=[new Date().toISOString(),...args].join(' ');fs.appendFileSync(dir+'run.log',line+'\n');console.log(line)}
const touch=process.argv.includes('--touch'),W=touch?844:1152,H=touch?390:720
const R=await recorder(W,H,{forceCanvas:!!process.env.RUN_CANVAS,touch,url:process.env.MARS_URL})
const {p,step,fast,start,read,shoot,close,errors}=R
const {key,down,up,pointer}=touch?controls(R):{...R,pointer:(x,y)=>p.mouse.click(x,y)}
const observe=async()=>loadSave(JSON.stringify(await read()))
const tick=async n=>{for(let i=0;i<n;i+=12)await step(Math.min(n-i,12),200)}
const press=async k=>{await key(k);await step(2,70)}
const click=async selector=>{
 const q=p.locator(selector+':visible')
 if(!await q.count()||!await q.isEnabled())return false
 await p.waitForTimeout(45)
 await q.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
 const r=await q.boundingBox()
 await pointer(r.x+r.width/2,r.y+r.height/2)
 await step(3,70);return true
}
async function reach(){
 await press('h');await down('w')
 try{
  for(let n=0;n<80;n++){
    await step(2,60)
    if((await R.text('#waypoint span')).startsWith(touch?'互动  ':'E  '))return
  }
  throw Error('Did not arrive')
 }finally{await up('w')}
}
async function cleanStart(){
 await start()
 await press('p');await click('#panel [data-act=settings]');await click('[data-act=quality-low]')
 await click('#panel .x');await press('p')
 await reach();await press('e')
 await reach();await press('e')
 await press('h');await down('Space');await fast(1.7);await up('Space')
 await press('r');await press('e');await press('r')
 assert.equal((await observe()).launches,1)
 log('First flight completed from empty local storage.')
}
const order=[6,7,10,11,0,2,4,5,7,7,1,1,1,0,0,2,3,3,6,6,18,19,20,21,21,22,23,12,13,14,16,17,13,15,9]
const allocation=async s=>{
 let free=available(s.campaign)
 if(!free)return
 await press('t')
 for(const id of order){
   if(free<1)break
   const button=p.locator('[data-act=learn-'+id+']')
   if(await button.count()&&(await button.getAttribute('aria-disabled'))!=='true'&&await click('[data-act=learn-'+id+']'))free--
 }
 if(await p.isVisible('[data-page=talent]'))await press('t')
 assert.equal(await p.isVisible('#shade'),false)
}
const plan=blueprint()
const hold=async(k,n,interval=80)=>{await down(k);await step(n,interval);await up(k)}
async function mineral(index,upgrade=false){
 await press('m');assert.ok(await p.isVisible('#truckHUD'))
 const data=(await observe()).campaign.city
 let priority=index+1
 if(index>5)priority-=data.finds.filter(i=>i<index-6).length
 for(let i=0;i<priority;i++)await press('h')
 await down('w')
 for(let i=0;i<42;i++){
    await step(4,84)
    if((await R.text('#carMessage')).includes('发现')&&((await R.text('#driveNav')).match(/(\d+) m/)?.[1]||99)*1<18)break
 }
 await up('w');await step(3,90);await press('e')
 if(index<6){
    assert.ok(await p.isVisible('#drillHUD'),'drive to '+index+' '+await R.text('#driveNav'))
    for(let i=0;i<6;i++){
       await press('h');await hold('Space',8);await step(1,80)
    }
    if(upgrade)await press('f')
 }else{
    const s=await observe()
    assert.ok(s.campaign.city.finds.includes(index-6),'research '+index+' '+await R.text('#driveNav'))
 }
 await press('m')
}
async function lay(s){
 const b=s.campaign.city
 let next=plan.find(([id])=>!network(s).tiles.has(id))
 if(b.fault<0&&(!next||reachable(s,...next)))return
 await press('u')
 if(b.fault>=0){
    await hold('e',23,80)
    s=await observe()
    assert.equal(s.campaign.city.fault,-1)
    log('Repaired incident',b.events)
 }
 await press('r');await press('-')
 const v=H*12/129/1.29,a=.49
 for(const [id,k] of plan){
   if(network(s).tiles.has(id))continue
   if(reachable(s,id,k))break
   if(!touch&&k<10)await press(String(k))
   else assert.ok(await click('[data-act="plan-build-'+k+'"]'))
   const [x,z]=placeOf(id)
   const sx=W*.5+v*(Math.cos(a)*x-Math.sin(a)*z)
   const sy=H*.5+v*(Math.sin(a)*x+Math.cos(a)*z)*228/Math.hypot(228,202)
   await pointer(sx,sy)
   await step(2,80)
   s=await observe()
   assert.equal(network(s).tiles.get(id),k,'construction '+k+' at '+x+','+z+' over '+await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.id,[sx,sy]))
 }
 await press('u')
}
async function help(){
 await press('l')
 assert.ok(await p.isVisible('#evaHUD'))
 for(let j=0;j<2;j++){
   await press('h');await down('w')
   for(let it=0;it<31;it++){
     await step(4,80)
     if(await p.locator('#evaAction.near').count())break
     if(it%8===7)await press('h')
   }
   await up('w');await press('e')
 }
 await press('l')
}
async function activeActions(s){
 const c=s.campaign,b=c.city,missing=partsNeeded(c)-c.locks.length
 if(c.site>=64)return
 if(s.launches===1&&!b.veins){
   await tick(45);await mineral(0,true)
   await press('r');await press('e');await tick(50)
   assert.ok((await observe()).launches>1)
   return
 }
 await lay(s)
 if(c.site>=1&&!b.finds.includes(2)){await mineral(8);return}
 if(c.site>=2&&!b.finds.includes(4)){await mineral(10);return}
 if(c.service<serviceNeeded(c)){
   if(b.thruster<4||b.ice<16&&b.veins<10)await mineral(b.veins%2?3:0,b.thruster<4)
   else await help()
   return
 }
 if(missing>0){
   for(let j=0;j<missing;j++){
     await press('y');await hold('Space',3,200);await step(1,100)
   }
 }
}
try{
 log('BEGIN',fs.statSync('index.html').size,'bytes',touch?'touch':'pc')
 await cleanStart()
 log('rendering',await p.locator('body').getAttribute('class'))
 let seen=-1,lastTime=0,lastPoint=0,loaded=-1,stale=0,lastAdvance=0,frozen=0
 for(let i=0;i<2800;i++){
  let s=await observe(),q=s.ops,c=s.campaign
  assert.equal(errors.length,0)
  assert.equal(s.mars+transit(s)+earth(s),TOTAL)
  if(c.site!==seen){
    seen=c.site;log('region',c.site,'elapsed',s.time.toFixed(1),'passengers',s.mars,'launched',s.launches,'talents',points(c),'drones',q.drone,'engineering',c.completed.toFixed(1))
    await shoot(dir+'region-'+String(seen).padStart(2,'0')+'.jpg',83)
    fs.writeFileSync(dir+'autosave.json',JSON.stringify(s))
  }
  if(c.completed===lastAdvance&&c.site<64){if(++frozen>35)throw Error('Blocked '+JSON.stringify({phase:c.phase,site:c.site,service:c.service,locks:c.locks,energy:c.energy,t:s.time,mars:s.mars,home:s.home,city:c.city}))}
  else frozen=0
  lastAdvance=c.completed
  if(s.time===lastTime)stale++;else stale=0
  if(stale>4)throw Error('No autosave progress for 5 checks')
  lastTime=s.time
  if(final(s)){
    await press('r');await press('e');await tick(77)
    const end=await observe()
    assert.equal(end.ending,'safe')
    assert.equal(end.mars,TOTAL)
    assert.ok(end.time>=workTotal/MAX_SPEED)
    assert.equal(end.campaign.choices.length,8)
    assert.equal(end.campaign.records.length,64)
    assert.ok(await p.isVisible('.finalLetter'))
    await shoot(dir+'finished.jpg')
    fs.writeFileSync(dir+'result.json',JSON.stringify(end,null,2))
    log('FINISHED',end.mars,'landed',end.time.toFixed(2),'game seconds',end.launches,'flights')
    break
  }
  if(s.ending)throw Error(s.ending)
  if(pending(c)){
    await press('b')
    assert.equal(await p.locator('.decision').count(),2)
    await shoot(dir+'mail-'+c.choices.length+'.jpg')
    await press(c.choices.length%2?'2':'1')
    log('Answered letter',c.choices.length+1)
    if(c.site===64){await tick(100);continue}
  }
  if([13,34,49].includes(c.site)&&loaded!==c.site){
    await press('p');await click('[data-act=title]');await p.reload();await step(2)
    await click('#start');assert.equal((await observe()).campaign.site,c.site)
    loaded=c.site;log('Reload from saved game',c.site)
  }
  if(points(c)>lastPoint){
    await allocation(s);lastPoint=points(c)
    log('allocated at',lastPoint,'points')
  }
  if(skillReady(q)){
    await press(['c','x','z'][q.rank%3])
  }
  if(q.stage===4&&s.tier>1&&i%24===12&&!q.orbitWait&&earth(s)>1){
    await press('g');await step(46,90);await down('d');await step(7,80);await up('d');await step(224,90)
    if(await p.isVisible('#orbitHUD'))await press('g')
  }
  if(c.site<64&&earth(s)>1){
    await activeActions(s)
    await press('r')
    if(c.talents[5]&&c.pulse<=0)await press('v')
    if(c.energy<55||q.rank<15||i%8===2){
      await down('Space');await down('ArrowLeft');await tick(40);await up('ArrowLeft');await up('Space')
    }
    // Between active maneuvers the regular economy simulates substeps at retail speed.
    await step(16,1020)
  }else await tick(35)
 }
 assert.equal((await observe()).ending,'safe')
} catch(err){
 log('FAIL',err.stack,errors.join(' '))
 await shoot(dir+'fault.jpg').catch(()=>{})
 process.exitCode=1
}finally{await close()}
