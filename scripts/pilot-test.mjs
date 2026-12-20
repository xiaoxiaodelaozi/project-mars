import assert from 'node:assert/strict'
import {vehicleQA} from './vehicle-qa.mjs'
import {prioritySeats} from '../src/campaign.js'
const R=await vehicleQA()
const {p,start,frames,enter,act,hold,info,evidence,verify}=R
await verify(async()=>{
 const before=await start(1,s=>{prioritySeats(s,.87);s.cool=0;s.tier=1})
 await enter('f','pilot')
 assert.ok(await p.isVisible('#ascentHUD'))
 await evidence('pilot-start')
 await R.press('Space')
 await frames(11)
 await evidence('pilot-hold')
 await R.release('Space')
 await frames(13)
 await evidence('pilot-burn')
 const nudge=async (x,y,n)=>{
   if(R.touch){const q=await R.pos('#stick');await R.pad({x:q.x+45*x,y:q.y-45*y})}
   else {if(x)await R.down('a');if(y)await R.down('w')}
   await frames(n,61)
   if(R.touch)await R.pad()
   else {if(x)await R.up('a');if(y)await R.up('w')}
 }
 await nudge(-1,0,10)
 await nudge(0,1,4)
 await frames(21)
 await evidence('pilot-orbit')
 console.log('guidance',await R.text('#commandLine'))
 await frames(30)
 await evidence('pilot-hub')
 await act('e','touch-use')
 await frames(12,75);await evidence('pilot-link')
 await frames(15)
 await evidence('pilot-done')
 const result=await info()
 console.log(result.campaign.pilot)
 assert.equal(result.campaign.pilot.flights,1)
 assert.equal(result.campaign.pilot.perfect,1)
 assert.equal(result.launches,before.launches+1)
 assert.ok(result.campaign.pilot.extra>=3)
 assert.ok(await p.isVisible('#flightResults'))
 await act('f','touch-return')
 await p.reload();await frames(3);await R.click('#start')
 assert.equal((await info()).campaign.pilot.flights,1)
})
