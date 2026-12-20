import assert from 'node:assert/strict'
import {vehicleQA} from './vehicle-qa.mjs'
const R=await vehicleQA()
const {p,start,frames,enter,act,hold,info,evidence,verify}=R
await verify(async()=>{
 const before=await start(Number(process.env.REGION||1))
 await enter('o','rescue')
 assert.ok(await p.isVisible('#rescueHUD'))
 await evidence('rescue-start')
 const drive=async (name)=>{
   await act('h','touch-track')
   await R.press('w')
   for(let j=0;j<62;j++){
     await frames(6)
     if(j===9)await evidence('rescue-drive-'+name)
     if(name==='port'&&j===17)await evidence('rescue-mirror')
     if(!await p.isVisible('#routePin'))break
   }
   await R.release('w');await frames(14)
   console.log(name,await R.text('#dispatchHint'))
   await evidence('rescue-stop-'+name)
   await act('e','touch-use')
 }
 await drive('pickup')
 await frames(10);await evidence('rescue-open');await frames(6);await evidence('rescue-boarding');await frames(11);await evidence('rescue-walk')
 await frames(39)
 await act('r','touch-switch')
 await drive('repair')
 assert.ok(await p.isVisible('#generator'))
 await hold('Space',11)
 if(await p.isVisible('#generator'))await hold('Space',9)
 assert.ok(!await p.isVisible('#generator'))
 await frames(11);await evidence('rescue-support')
 await drive('port')
 if(!await p.isVisible('#handoff')){await frames(96);await act('e','touch-use')}
 await evidence('rescue-complete')
 assert.ok(await p.isVisible('#handoff'))
 const result=await info()
 assert.equal(result.campaign.aid.trips,before.campaign.aid.trips+1)
 assert.equal(result.campaign.aid.buses,before.campaign.aid.buses+1)
 assert.ok(result.campaign.aid.picked>0)
 console.log('Priority queue',result.campaign.aid.picked)
 if(process.argv.includes('--escort')){
   await act('f','pilot')
   assert.ok(await p.isVisible('#ascentHUD'))
   await hold('Space',11)
   await frames(73);await act('e','touch-use')
   await frames(30)
   assert.ok(await p.isVisible('#flightResults'))
   assert.equal((await info()).campaign.pilot.handoffs,1)
   await act('f','touch-return')
 }else{
   await act('o','touch-return')
   await act('r','touch-home')
   await act('e','touch-use')
 }
 assert.ok((await info()).campaign.aid.shipped>0)
 await p.reload();await frames(3);await R.click('#start')
 assert.equal((await info()).campaign.aid.trips,1)
})
