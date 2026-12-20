import test from 'node:test'
import assert from 'node:assert/strict'
import {make,loadSave,cadence,ratedSeats} from '../src/sim.js'
import {startCampaign,partsNeeded,partsReady} from '../src/campaign.js'
import {freshOps} from '../src/ops.js'
import {availableHub,commitLoad,coupler,orbitalRecord,orbitalStep,ringMotion,seal,setRing,turnRing,validOrbital} from '../src/orbital.js'

function visit(s,n){
 const c=s.campaign
 c.site=n;c.choices=Array(Math.floor(n/8)).fill(0)
 c.records=Array(n).fill(42);c.marks=Array(n).fill(1)
 return c
}
const setup=()=>({...make(),ops:freshOps(true),campaign:startCampaign()})
const save=s=>loadSave(JSON.stringify(s))
test('old saves adopt an empty orbital record and tampered stage order is rejected',()=>{
 const s=setup()
 delete s.campaign.orbital
 assert.deepEqual(save(s).campaign.orbital,orbitalRecord())
 for(const change of [{linked:1},{patched:1},{parts:1},{perfect:1},{built:1},{salvaged:2},{salvaged:1,parts:1},{patched:NaN}]){
   s.campaign.orbital={...orbitalRecord(),...change}
   assert.throws(()=>save(s))
 }
})
test('three permanent modules unlock in sequence and repeat jobs never stack the bonuses',()=>{
 let s=setup()
 s.tier=3
 const seats=ratedSeats(s),time=cadence(s)
 for(const [n,site] of [8,24,40,40].entries()){
   if(n<3)assert.equal(availableHub(visit(s,site-1)),false)
   const c=visit(s,site)
   c.choices.pop()
   assert.equal(availableHub(c),false)
   assert.equal(commitLoad(c,0),false)
   c.choices.push(0)
   assert.equal(availableHub(c),true)
   const required=partsNeeded(c)
   for(let k=0;k<3;k++){
     assert.equal(orbitalStep(s.campaign.orbital),k)
     assert.equal(commitLoad(s.campaign,(k+1)%3),false)
     assert.equal(commitLoad(s.campaign,k,true),true)
     assert.equal(commitLoad(s.campaign,k,true),false)
     assert.ok(validOrbital(s.campaign))
     s=save(s)
   }
   assert.equal(s.campaign.orbital.built,Math.min(n+1,3))
   assert.equal(s.campaign.orbital.perfect,n+1)
   assert.equal(cadence(s),time-.5)
   assert.equal(ratedSeats(s),n>=1?Math.round(seats*1.15):seats)
   assert.equal(partsNeeded(s.campaign),required-(n===2?1:0))
 }
 s.drive=5;s.campaign.city.thruster=4
 assert.equal(cadence(s),2.5)
 s.campaign.talents[10]=s.campaign.talents[11]=1
 for(let i=40;i<64;i++){
    visit(s,i)
    for(let p=0;p<4;p++){
       s.campaign.phase=p
       assert.ok(partsNeeded(s.campaign)>=1)
       assert.equal(partsReady(s.campaign),false)
    }
 }
})
test('rotation snaps to eight detents, assist positions one contact and never locks it',()=>{
 const c=startCampaign()
 for(let i=0;i<14;i++){
   c.orbital.linked=i
   for(const assisted of [false,true]){
     const r=coupler(c)
     for(let j=0;j<3;j++){
       assert.ok(!seal(r))
       assert.ok(r.alarm>0)
       if(assisted)setRing(r)
       else while(r.slots[j])turnRing(r,r.slots[j]<=4?-1:1)
       for(let n=0;n<60;n++)ringMotion(r,1/60,0)
       assert.equal(r.index,j)
       assert.ok(Math.abs(Math.sin(r.angle[j]))<1e-5)
       assert.ok(seal(r))
     }
     assert.equal(r.assisted,assisted)
     assert.equal(r.turns,assisted?0:r.ideal)
     assert.ok(!seal(r)&&!turnRing(r,-1))
   }
 }
})
