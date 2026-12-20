import {settle} from '../scripts/settle.mjs'
import assert from 'node:assert/strict'
import test from 'node:test'
import {campaignRun} from '../scripts/campaign-sim.mjs'
import {LIMIT_PC,workTotal,MAX_SPEED,ready,region,startCampaign,points,available,upgradeTalent,reassign,chooseStory,chapters,perk,pending,room,rate,partsNeeded,partsReady,runService,support,serviceNeeded} from '../src/campaign.js'
import {make,loadSave,advance,launch,final,free,earth,transit,TOTAL,problem,tick,cost,scan} from '../src/sim.js'
import {freshOps,harvest,setStage,finishJob,foreman,choose,job} from '../src/ops.js'
import {currentWish,progressText,credit,wishes} from '../src/wishes.js'
import {letters,keepsakes,epilogue} from '../src/letters.js'

const example=campaignRun({saveSamples:true,reload:true})
const copy=s=>loadSave(JSON.stringify(s))
function create(){
 const s=make('urgent')
 s.clock=LIMIT_PC;s.ops=freshOps();s.campaign=startCampaign()
 return s
}
test('the entire human population reaches Mars, on a mixed route with repeated save/loading',()=>{
 const {s,regions,mail,beforeEnd,ships}=example
 assert.equal(workTotal,29308)
 assert.ok(workTotal/MAX_SPEED>=5*3600)
 assert.equal(s.ending,'safe')
 assert.equal(s.mars,TOTAL)
 assert.equal(s.campaign.site,64)
 assert.equal(s.campaign.choices.length,8)
 assert.equal(s.campaign.marks.length,64)
 assert.equal(s.campaign.records.length,64)
 assert.equal(s.ops.stage,4)
 assert.equal(s.tier,8)
 assert.equal(regions.length,65)
 assert.equal(ships.length,9)
 assert.equal(mail.length,8)
 assert.ok(s.time>5*3600&&s.time<10*3600)
 assert.equal(s.manual,2)
 assert.equal(points(s.campaign),32)
 assert.ok(points(regions[8].campaign)<12)
 for(const state of [...regions,...mail,...ships,beforeEnd,s]){
    assert.equal(earth(state)+transit(state)+state.mars,TOTAL)
    assert.ok(free(state)>=0)
    assert.ok(rate(state)<=MAX_SPEED)
    assert.deepEqual(copy(state),state)
 }
})
for(const style of ['salvage','rescue','burst']){
 test('no terminal selections required for '+style,()=>{
    const {s}=campaignRun({style,reload:true})
    assert.equal(s.ending,'safe')
    assert.equal(s.mars,8200000000)
    assert.ok(s.time>5*3600&&s.time<10*3600)
 })
}
test('first flight cannot be bypassed, and emergency deadlines pause offline',()=>{
 const s=create()
 assert.equal(problem(s,'launch'),'请先完成首航')
 assert.equal(launch(s),0)
 advance(s,20,true)
 assert.equal(s.clock,LIMIT_PC)
 for(let i=0;i<4;i++)setStage(s)
 assert.equal(transit(s),1)
 advance(s,10,true)
 assert.equal(s.mars,1)
 assert.equal(s.campaign.completed,0)
 advance(s,240)
 assert.equal(s.campaign.completed,0)
 assert.equal(s.campaign.energy,42)
 harvest(s,2,1,false,2);advance(s,240)
 assert.ok(s.campaign.completed>0&&s.campaign.completed<10)
 const end=s.campaign.completed
 advance(s,600)
 assert.equal(end,s.campaign.completed)
 const mid=copy(example.regions[24]),before=structuredClone(mid.campaign),t=mid.clock
 advance(mid,28800,true)
 assert.equal(mid.clock,t)
 assert.ok(mid.campaign.city.ore>before.city.ore)
 before.city.ore=mid.campaign.city.ore;before.city.autoOre=mid.campaign.city.autoOre
 assert.deepEqual(mid.campaign,before)
 assert.ok(mid.mars+transit(mid)<=ready(mid))
 mid.clock=.1;advance(mid,1);assert.equal(mid.ending,'lost')
})
test('the passenger list blocks at each chapter, including the two people reserved at the final decision',()=>{
 for(const [n,mail] of example.mail.entries()){
   const s=copy(mail)
   assert.equal(pending(s.campaign),true)
   advance(s,140)
   assert.equal(s.campaign.site,(n+1)*8)
   assert.equal(s.campaign.work,0)
   assert.equal(s.mars,chapters[n].total-(n===7?1:0))
   if(n===7)assert.equal(earth(s),2)
   assert.ok(chooseStory(s,0))
   assert.equal(chooseStory(s,1),false)
   assert.equal(pending(s.campaign),false)
   assert.equal(s.campaign.energy,room(s))
 }
 const s=copy(example.beforeEnd)
 assert.equal(final(s),true);assert.equal(earth(s),1)
 advance(s,250)
 assert.equal(earth(s),1)
 assert.equal(launch(s,false),0)
 assert.equal(launch(s),1)
 assert.equal(launch(s),0)
 advance(s,12);assert.equal(earth(s),0);assert.equal(s.ending,'')
 advance(s,2.01);assert.equal(s.ending,'safe')
})
test('every phase needs aimed salvage and every region needs two completed operations',()=>{
 const s=create(),c=s.campaign
 for(let i=0;i<4;i++)setStage(s)
 s.ops.drone=5;s.ops.rank=5;s.hasAuto=true;s.auto=true;s.relay=true
 c.xp=9700
 for(const id of [6,7,10,11])assert.ok(upgradeTalent(s,id))
 for(let i=0;i<1500;i++){
   harvest(s,i%4,0,true,i%29)
   harvest(s,0,7,false) // collateral or gravity well
   if(i%15===0)foreman(s)
   advance(s,1)
 }
 assert.equal(c.completed,0);assert.equal(c.recovered,0);assert.equal(s.mars,1)
 const site=c.site,one=partsNeeded(c)
 for(let i=0;i<10;i++)harvest(s,1,1,false,0)
 advance(s,500)
 assert.equal(c.locks.length,1)
 assert.equal(c.phase,0)
 assert.ok(Math.abs(c.work-25/one)<1e-5)
 for(let i=1;i<one;i++)harvest(s,0,1,false,i)
 advance(s,500)
 assert.equal(c.phase,1)
 assert.equal(c.work,0)
 for(let i=0;i<4;i++)harvest(s,0,1,false,i)
 advance(s,500)
 assert.equal(c.phase,1);assert.ok(Math.abs(c.work-35*.75)<1e-5)
 assert.equal(c.service,0)
 runService(s);advance(s,500)
 assert.equal(c.phase,2)
 settle(s,0)
 assert.ok(!partsReady(c))
 for(let i=0;i<2;i++){
   for(let j=0;j<partsNeeded(c);j++)harvest(s,0,1,false,j)
   support(s,1,120);advance(s,500)
 }
 assert.equal(c.phase,3);assert.equal(c.site,site)
 runService(s);advance(s,500)
 assert.equal(c.site,site+1)
 assert.equal(c.service,0);assert.deepEqual(c.locks,[])
 assert.equal(c.recovered,14);assert.equal(c.services,2)
 assert.deepEqual(copy(s),s)
})
test('free reallocation and dependencies do not duplicate points',()=>{
 const s=copy(example.regions[40]),c=s.campaign
 reassign(c)
 assert.equal(upgradeTalent(s,5),false)
 for(const id of [0,1,2,4,5])assert.ok(upgradeTalent(s,id))
 assert.equal(upgradeTalent(s,5),false)
 assert.equal(available(c),points(c)-5)
 const costBefore=cost(s,'launch')
 assert.ok(upgradeTalent(s,6));assert.ok(upgradeTalent(s,8))
 assert.ok(cost(s,'launch')[0]<costBefore[0])
 reassign(c)
 assert.equal(available(c),points(c));assert.equal(perk(s,5),0)
})
test('all 64 optional wishes have unique memories and can be credited only once',()=>{
 assert.equal(wishes.length,64)
 assert.equal(new Set(wishes.map(w=>w.title)).size,64)
 assert.equal(new Set(wishes.map(w=>w.memory)).size,64)
 assert.equal(letters.length,8)
 for(let i=0;i<64;i++){
   const state=copy(example.regions[i]),c=state.campaign,w=currentWish(state)
   assert.equal(w,wishes[i])
   assert.ok(region(c));assert.ok(keepsakes[i>>3][1+(i%8)])
   const before=c.contracts
   assert.ok(!credit(state,'__none__'))
   assert.ok(credit(state,w.key,w.goal))
   assert.ok(!credit(state,w.key,w.goal))
   assert.equal(c.contracts,before+1)
   assert.ok(progressText(c,w).startsWith(w.goal+' / '+w.goal))
   copy(state)
 }
 assert.equal(currentWish(example.beforeEnd),null)
})
test('endings use choices, occupation and archival records',()=>{
 const s=copy(example.s),c=s.campaign,set=new Set()
 for(const path of [0,255,15,240]){
   c.choices=Array.from({length:8},(_,i)=>(path>>i)&1)
   set.add(epilogue(s).title)
 }
 assert.equal(set.size,4)
 const voices=new Set()
 for(let i=0;i<4;i++){c.score=[0,0,0,0];c.score[i]=1;voices.add(epilogue(s).voice)}
 assert.equal(voices.size,4)
})
test('reject broken data, preserve the original campaign and old saves',()=>{
 assert.deepEqual(copy(make('relaxed')).levels,[0,0,0])
 const mobile=make();launch(mobile);advance(mobile,9);assert.equal(copy(mobile).mars,1)
 const legacy=make();legacy.ops=freshOps();assert.ok(copy(legacy).ops)
 for(const change of [
   s=>s.mars=TOTAL+1,s=>s.ops.rank=23,s=>s.campaign.talents[0]=40,
   s=>s.campaign.locks=[1,1],s=>s.campaign.service=3,s=>s.campaign.energy=450,s=>s.campaign.site=65,s=>s.campaign.marks[0]=7,
   s=>s.campaign.phase=-1,s=>s.campaign.records=[],s=>s.flights=[{n:0,t:1,max:14}],
   s=>s.campaign.choices=[99],s=>s.tier=23,s=>s.clock=-1
 ]){
   const s=copy(example.regions[16]);change(s);assert.throws(()=>copy(s))
 }
})
