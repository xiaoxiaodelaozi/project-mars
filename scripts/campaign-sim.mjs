import {settle} from './settle.mjs'
import {deliverOre} from '../src/colony.js'
// Time compression for balance regression only. Runs the shipped rules without altering the speed limits.
import {make,advance,earth,final,launch,loadSave,TOTAL,transit} from '../src/sim.js'
import {freshOps,job,setStage,harvest,finishJob,foreman,choose,skillReady} from '../src/ops.js'
import {LIMIT_PC,MAX_SPEED,workTotal,startCampaign,pending,chooseStory,support,upgradeTalent,partsReady,serviceNeeded,runService,available,points} from '../src/campaign.js'
import assert from 'node:assert/strict'

export function campaignRun({style='mixed',answers=[0,1,0,1,0,1,0,1],saveSamples=false,reload=false}={}){
 let s=make('urgent')
 s.ops=freshOps()
 s.campaign=startCampaign()
 s.clock=LIMIT_PC
 const milestones=[],regions=[],mail=[],completion=[],ships=[],stats=[]
 let beforeEnd,wait=0,picks=0,delivery=0,autoTimer=0
 const snapshot=()=>loadSave(JSON.stringify(s))
 advance(s,24)
 for(let i=0;i<4;i++)setStage(s)
 let rank=-1,site=-1,lastTier=-1
 for(let t=0;t<=LIMIT_PC&&!s.ending;t++){
   if(reload&&t%127===0)s=snapshot()
   const q=s.ops,c=s.campaign
   if(pending(c)){
     if(saveSamples)mail.push(snapshot())
     chooseStory(s,answers[c.choices.length])
   }
   if(c.site!==site){
     site=c.site
     if(site%8===0)milestones.push({chapter:site/8,seconds:Math.round(s.time),landed:s.mars,tier:s.tier,pts:points(c)})
     if(saveSamples)regions.push(snapshot())
     if(site===64)delivery=t
   }
   if(c.phase||site!==64)assert.ok(earth(s)>=2,'last passenger protected')
   if(lastTier!==s.tier){lastTier=s.tier;if(saveSamples)ships.push(snapshot())}
   if(final(s)){
     assert.equal(s.campaign.choices.length,8)
     assert.equal(launch(s,false),0)
     beforeEnd=snapshot()
     assert.equal(launch(s),1)
     advance(s,14.1)
     completion.push(t-delivery)
     break
   }
   if(q.jobWait>0)q.jobWait=Math.max(0,q.jobWait-1)
   else if(job(s)&&style!=='salvage'&&style!=='burst'&&++wait>=12){
     finishJob(s);wait=0
   }
   if(c.site<64&&c.service<serviceNeeded(c)&&(style==='burst'||style==='salvage'||style==='mixed'&&t%21===0)){
     c.evac++;runService(s);support(s,1,63)
   }
   const manual=!partsReady(c)&&t%3===0?1:style==='burst'?2:style==='salvage'&&t%4===0||style==='mixed'&&(t<52||t%15===0)?1:0
   for(let j=0;j<manual;j++)harvest(s,q.count%13===12?3:q.count%3,manual>1?16:1,false,c.locks.length)
   if(style==='mixed'){
     if(t%145===60&&s.tier>=2)for(let i=0;i<5;i++){support(s,2,9);q.gates++}
     if(t%220===160){runService(s);deliverOre(s,6);c.rover++;c.samples+=6;support(s,3,48.8)}
   }
   if(autoTimer<=0&&q.drone){
     autoTimer=3.48*(1-.18*c.talents[7])
     for(let j=0;j<q.drone;j++)harvest(s,j%3,0,true)
   }
   autoTimer--
   if(skillReady(q))choose(q,picks++%3)
   if(rank!==points(c)){
      rank=points(c)
      stats.push([Math.round(s.time),rank,c.site])
      const order=style==='rescue'?[18,19,20,22,23,21,21,6]:style==='mixed'?[0,2,4,5,6,7,10,11,18,19,20,22,23,12,13,15,14,16,17]:[0,2,4,5,6,7,10,11]
      for(const i of [...order,...c.talents.keys()]){
        if(available(c)<=0)break
        upgradeTalent(s,i)
      }
   }
   if(t%2===0){foreman(s);settle(s,t)}
   advance(s,1)
   assert.equal(earth(s)+transit(s)+s.mars,TOTAL)
   assert.ok(s.home>=s.mars+transit(s))
 }
 return {s,style,stats,milestones,regions,mail,ships,beforeEnd,completion}
}
if(process.argv[1]?.endsWith('campaign-sim.mjs')){
 console.log('Work',workTotal,'fastest hours',workTotal/MAX_SPEED/3600)
 for(const style of ['mixed','salvage','rescue','burst']){
   const {s,milestones,completion}=campaignRun({style,reload:true})
   console.log(style,s.ending,'hours',(s.time/3600).toFixed(3),'landed',s.mars,'minutes remaining',Math.floor(s.clock/60),'final queue',completion)
   if(style==='mixed'||!s.ending||s.ending!=='safe')console.table(milestones)
 }
}
