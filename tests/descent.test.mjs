import {test} from 'node:test'
import assert from 'node:assert/strict'
import {startCampaign,validCampaign,pending,support} from '../src/campaign.js'
import {approach,fly,miss,drift,touchdown,optimalSink} from '../src/descent.js'

const craft=()=>({campaign:startCampaign(),ops:{charge:0,boostSeats:0},data:0,tier:0})

test('pilot can fly the lander onto the pad manually at different frame rates',()=>{
 for(const dt of [1/120,1/60,1/30,.09]){
  for(const ch of [0,3,6,7]){
   const s=craft(),c=s.campaign
   c.site=ch*8;c.choices=Array(ch).fill(0)
   const f=approach(s)
   // Full digital inputs only. Predict where coasting will end.
   for(let t=0;t<55&&f.on;t+=dt){
    const move=(pos,speed)=>Math.abs(pos+.66*speed)<.31?0:-Math.sign(pos+.66*speed)
    fly(f,dt,move(f.x,f.vx),move(f.z,f.vz),f.down>optimalSink(f.alt))
   }
   assert.equal(f.on,false)
   assert.equal(f.pass,0)
   assert.equal(f.stars,3)
   assert.ok(miss(f)<1&&drift(f)<1)
  }
 }
})
test('misses do not kill anyone and guidance can finish every chapter after a go-around',()=>{
 for(let n=0;n<8;n++){
  const s=craft(),c=s.campaign
  c.site=n*8;c.choices=Array(n).fill(0)
  const f=approach(s)
  for(let i=0;i<550;i++)fly(f,.055)
  assert.equal(f.pass,1)
  assert.equal(f.stars,0)
  touchdown(s,f);assert.equal(c.landings,0)
  f.assist=true
  for(let i=0;i<1200&&f.on;i++)fly(f,.055)
  assert.equal(f.stars,2)
  assert.equal(f.on,false)
  touchdown(s,f);touchdown(s,f)
  assert.equal(c.landings,1)
  assert.equal(c.landingStars,2)
  assert.ok(c.bestLanding>=90&&c.energy>90&&c.tempo>0&&s.data>0&&s.ops.boostSeats===6)
 }
})
test('a legacy campaign migrates in place and impossible flight records are rejected',()=>{
 const c=startCampaign()
 delete c.landings;delete c.bestLanding;delete c.landingStars
 assert.ok(validCampaign(c))
 assert.equal(c.landings,0)
 c.landings=1;c.bestLanding=88;c.landingStars=4
 assert.ok(!validCampaign(c))
 c.landingStars=2;assert.ok(validCampaign(c))
})
