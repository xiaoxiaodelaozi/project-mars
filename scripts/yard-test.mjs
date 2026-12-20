import assert from 'node:assert/strict'
import {vehicleQA} from './vehicle-qa.mjs'
import {cadence,ratedSeats} from '../src/sim.js'
const R=await vehicleQA()
const {p,start,frames,enter,act,info,evidence,verify}=R
await verify(async()=>{
 const before=await start(process.argv.includes('--build-all')?42:10)
 const mount=async name=>{
   await act('h','touch-track')
   for(let j=0;j<10;j++){
     if(await p.isVisible('#evaAction.near'))break
     await R.press('w')
     for(let k=0;k<4;k++){
       await frames(3)
       if(await p.isVisible('#evaAction.near'))break
     }
     await R.release('w')
     await act('h','touch-track')
   }
   assert.ok(await p.isVisible('#evaAction.near'),name)
   if(name)await evidence('yard-'+name)
   await act('e','touch-use')
 }
 await enter('l','eva')
 assert.ok(await p.isVisible('#evaHUD'))
 await act('r','touch-work')
 assert.ok(await p.isVisible('#evaHUD.yard'))
 await evidence('yard-start')
 for(let pass=1;pass<=(process.argv.includes('--build-all')?4:1);pass++){
   if(pass>1)await act('e','touch-use')
   await mount(pass===1?'satellite':'')
   await act('r','touch-work')
   assert.ok(await p.isVisible('#evaHUD.yard'))
   await mount(pass===1?'berth':'')
   assert.equal((await info()).campaign.orbital.salvaged,pass)
   if(pass===1&&process.argv.includes('--reload')){
     await act('l','touch-return')
     await p.reload();await frames(6);await R.click('#start')
     await enter('l','eva')
     await act('r','touch-work')
   }
   await mount('')
   assert.ok(await p.isVisible('#evaHUD.sealing'))
   await act('e','touch-use')
   assert.equal((await info()).campaign.orbital.patched,pass-1)
   if(pass===1)await evidence('yard-repair')
   for(const n of [-3,2,-2]){
     if(pass>1||process.argv.includes('--help-align'))await act('h','touch-track')
     else for(let i=0;i<Math.abs(n);i++)await act(n<0?'a':'d',n<0?'touch-turn-ccw':'touch-turn-cw')
     assert.ok(await p.isVisible('#evaAction.near'),'aligned')
     if(pass===1&&n===2)await evidence('yard-aligned')
     await act('e','touch-use')
   }
   const repaired=(await info()).campaign.orbital
   assert.equal(repaired.patched,pass)
   assert.equal(repaired.perfect,process.argv.includes('--help-align')?0:1)
   await mount(pass===1?'cargo':'')
   await mount('')
   assert.ok(await p.isVisible('#evaHUD.complete'))
   await frames(37)
   await evidence('yard-complete-'+pass)
   const result=await info(),o=result.campaign.orbital
   assert.equal(o.built,Math.min(3,pass))
   assert.equal(o.linked,pass)
   assert.equal(cadence(before)-cadence(result),.5)
   if(pass>=2)assert.ok(ratedSeats(result)>ratedSeats(before))
   console.log(pass,JSON.stringify(o))
 }
 const saved=(await info()).campaign.orbital
 await act('r','touch-work')
 assert.ok(!await p.isVisible('#evaHUD.yard'))
 await act('l','touch-return')
 assert.ok(!await p.isVisible('#evaHUD'))
 await p.reload();await frames(4)
 assert.deepEqual((await info()).campaign.orbital,saved)
})
