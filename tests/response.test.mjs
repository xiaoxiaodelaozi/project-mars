import {test} from 'node:test'
import assert from 'node:assert/strict'
import {freshOps} from '../src/ops.js'
import {make,loadSave,launch,advance} from '../src/sim.js'
import {startCampaign,ready,pending,prioritySeats} from '../src/campaign.js'
import {firstResponder,activePoint} from '../src/response.js'
import {reliefRecord,validAid} from '../src/aid.js'
const sound={play(){}}
const setup=()=>{
 const s=make()
 s.ops=freshOps(true);s.campaign=startCampaign()
 s.launches=1;s.mars=1;s.metal=s.fuel=5000
 const truck=firstResponder()
 assert.ok(truck.start(s))
 const f=truck.state
 const wait=(n,brake=false,gas=0)=>{for(let j=0;j<n;j++)truck.update(s,1/30,0,gas,brake,sound)}
 const go=()=>{
   truck.track();wait(5,false,1)
   for(let j=0;j<1400&&!(f.arrived&&f.v<.03);j++)wait(1,false,1)
   assert.ok(f.arrived&&f.v<.03,'could not park '+JSON.stringify([f.x,f.z,f.yaw,f.v,f.route,f.collisions,f.target]))
   truck.interact(s,sound)
 }
 return {s,f,truck,wait,go}
}
test('route guidance requires throttle and actions, the driver can override it',()=>{
 const {s,f,truck,wait}=setup()
 truck.track();wait(180);truck.interact(s,sound)
 assert.equal(f.z,80);assert.equal(f.passengers,0)
 truck.update(s,.05,.4,1,false,sound)
 assert.equal(f.auto,false);assert.equal(s.campaign.aid.trips,0)
})
test('full round trip, alternate locations, blackouts, escort and direct returns',()=>{
 for(const trip of [0,1,2,3,4,5])for(const escort of [true,false]){
   const {s,f,truck,wait,go}=setup(),a=s.campaign.aid
   f.on=false;a.trips=trip;a.grade=trip
   truck.start(s)
   go();wait(120)
   assert.ok(f.passengers)
   if(escort){
     truck.alternate();go();assert.ok(f.charging)
     wait(Math.round(f.goal*30/.66),true);wait(1)
     assert.ok(f.perfect&&f.restored)
   }
   go();wait(100)
   if(!f.completed)truck.interact(s,sound)
   assert.equal(f.completed,true)
   assert.equal(a.buses,Number(escort))
   assert.equal(a.trips,trip+1)
   assert.equal(s.campaign.service,1)
   assert.ok(a.picked>60&&ready(s)<376)
   assert.equal(a.shipped,0)
   assert.equal(launch(s),1)
   assert.equal(a.shipped,1)
   const copy=structuredClone(a)
   truck.interact(s,sound);wait(15)
   assert.deepEqual(a,copy)
   assert.deepEqual(loadSave(JSON.stringify(s)).campaign.aid,a)
 }
})
test('rescues release a bounded priority list and do not replace hands-on progress',()=>{
 const {s}=setup()
 const c=s.campaign
 assert.equal(ready(s),1)
 for(let j=0;j<300;j++)prioritySeats(s,.4)
 assert.equal(ready(s),375)
 assert.equal(c.aid.picked,374)
 advance(s,1000)
 assert.equal(c.completed,0)
 assert.equal(ready(s),375)
 c.aid.shipped=400
 assert.equal(validAid(c.aid),false)
})
