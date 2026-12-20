import {test} from 'node:test'
import assert from 'node:assert/strict'
import {navigation,deckPath,walkable} from '../src/navigation.js'
import {missions,steps,drop,exit,freshOps} from '../src/ops.js'
import {make,loadSave} from '../src/sim.js'
import {startCampaign} from '../src/campaign.js'
import {tile,guideLot,buildAt,network,refreshCity,districtTarget,population} from '../src/colony.js'

test('navigation clears the narrow bridge and all physical deck targets',()=>{
 const goals=[...steps.filter((_,i)=>i!==2),...missions.filter((_,i)=>i!==3),drop,exit]
 const failures=[]
 for(const [x,z] of [[0,-.69],[-7.8,5.3],[5.6,2.3],[3,21.8],[-4.31,19.2],[.2,12.3],[9.21,8.5]])for(const a of goals){
   const {player:p,move}=navigation(true),route=deckPath()
   Object.assign(p,{x,z});assert.ok(walkable(x,z))
   let d=100
   for(let i=0;i<620;i++){
     d=Math.hypot(a[3]-p.x,a[5]-p.z)
     if(d<2.64)break
     const goal=route(p,a),dx=goal.x-p.x,dz=goal.z-p.z,m=.16/Math.hypot(dx,dz)
     move(dx*m,dz*m)
   }
   if(d>2.64)failures.push({x,z,name:a[0],stuck:[p.x,p.z]})
 }
 assert.deepEqual(failures,[])
})
function fixture(){
 const s=make()
 Object.assign(s,{campaign:startCampaign(),ops:freshOps(true),fuel:1e9,metal:1e9,data:1e9,mars:1,launches:1,manual:1})
 Object.assign(s.campaign.city,{ore:8000,ice:8000,finds:[2,4]})
 refreshCity(s);return s
}
test('the optional suggested sites can accommodate every district without enclosing the road network',()=>{
 const s=fixture()
 for(let i=0;i<64;i++){
   s.campaign.site=i
   s.mars=Math.max(1,population[i>>3])
   refreshCity(s)
   const limit=districtTarget(s.campaign)
   for(let n=0;n<200&&s.home<limit;n++){
     const city=network(s)
     const goal=city.goal
     assert.ok(goal>0,'no goal at '+i)
     let k=goal,id=guideLot(s,{brush:k},city)
     if(id<0){k=1;id=guideLot(s,{brush:k},city)}
     assert.ok(id>=0&&buildAt(s,id,k),'unavailable lot at district '+i+' for building '+k)
     assert.equal(network(s).loose,0)
   }
   assert.ok(s.home>=limit,'insufficient housing in district '+i)
 }
})
test('detached districts give no power and teardown refunds the construction cost',()=>{
 const s=fixture(),mt=s.metal,ft=s.fuel
 assert.ok(buildAt(s,tile(2,0),2))
 assert.equal(network(s).supply,0)
 assert.deepEqual(network(s).route,[tile(1,0)])
 assert.ok(buildAt(s,tile(1,0),1))
 assert.equal(network(s).supply,10)
 assert.ok(!buildAt(s,tile(1,0),1))
 assert.ok(buildAt(s,tile(1,0),-1))
 assert.equal(network(s).supply,0)
 assert.ok(buildAt(s,tile(2,0),-1))
 assert.equal(s.metal,mt);assert.equal(s.fuel,ft)
 assert.equal(loadSave(JSON.stringify(s)).home,16)
})
test('campaign migrates last release saves but rejects rescue queues past an unopened district',()=>{
 const s=fixture()
 delete s.campaign.pilot;delete s.campaign.aid
 const a=loadSave(JSON.stringify(s))
 assert.equal(a.campaign.pilot.flights,0)
 assert.equal(a.campaign.aid.floor,0)
 a.campaign.aid.floor=1200
 assert.throws(()=>loadSave(JSON.stringify(a)))
})
