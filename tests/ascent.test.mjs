import {test} from 'node:test'
import assert from 'node:assert/strict'
import {make,advance,loadSave,earth,seats,TOTAL,transit} from '../src/sim.js'
import {freshOps} from '../src/ops.js'
import {startCampaign,prioritySeats} from '../src/campaign.js'
import {ascent} from '../src/ascent.js'
const sound={play(){}}
function sequence(pilot=false,hz=60){
 const s=make(),craft=ascent(),f=craft.state
 Object.assign(s,{launches:1,manual:1,mars:1,metal:1500,fuel:1250,ops:freshOps(true),campaign:startCampaign(),tier:1,cool:3.7,home:1500,auto:true,hasAuto:true})
 s.campaign.city.legacy=s.home
 prioritySeats(s,.8)
 assert.ok(craft.start(s))
 const dt=1/hz
 for(let j=0;j<25*hz&&f.on;j++){
   const x=pilot?Math.max(-1,Math.min(1,-f.x*2.82)):0,y=pilot?Math.max(-1,Math.min(1,-f.y*2.82)):0
   if(pilot&&f.stage===2)craft.handoff(sound)
   const result=craft.update(s,dt,x,y,pilot&&f.power<f.center,sound)
   if(result==='ignition'){
     assert.equal(s.launches,2)
     assert.equal(f.manifest,pilot?15:12)
   }
   advance(s,dt,false,f.on&&!f.lit)
   assert.equal(s.mars+transit(s)+earth(s),TOTAL)
   if(result==='landed')break
 }
 assert.equal(s.mars,pilot?16:13)
 assert.equal(s.campaign.pilot.flights,1)
 return {s:loadSave(JSON.stringify(s)),f}
}
test('a pilot who times the burn, corrects course and hands over gains seats and a landing beacon',()=>{
 for(const hz of [15,30,60,120,165]){
   const {s,f}=sequence(true,hz)
   assert.equal(f.stars,3)
   assert.equal(s.campaign.pilot.extra,3)
   assert.equal(s.campaign.pilot.perfect,1)
   assert.equal(s.campaign.beacons,1)
   assert.equal(s.campaign.service,1)
 }
})
test('missed burn and guidance automatically finish the manifest safely',()=>{
 const {s,f}=sequence()
 assert.equal(f.stars,0)
 assert.equal(s.campaign.pilot.extra,0)
 assert.equal(s.campaign.service,0)
 assert.equal(s.campaign.beacons,0)
})
test('no launch before the prologue or without housing, resources and a waiting passenger',()=>{
 const s=make(),craft=ascent()
 assert.equal(craft.start(s),false)
 Object.assign(s,{launches:1,manual:1,mars:1,tier:1,campaign:startCampaign(),ops:freshOps(true)})
 assert.equal(craft.start(s),false)
 prioritySeats(s,.7)
 s.fuel=0;assert.equal(craft.start(s),false)
 s.fuel=800;s.home=1
 assert.equal(craft.start(s),false)
})
