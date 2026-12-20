import {make,advance,earth,final,launch,free} from '../src/sim.js'
import {freshOps,job,setStage,harvest,finishJob,foreman,choose,skillReady} from '../src/ops.js'
export function play({hits=1,jobs=12,drones=true,verbose=false,run=2700}={}){
 const s=make('urgent');s.ops=freshOps()
 advance(s,15)
 for(let i=0;i<4;i++)setStage(s)
 let tier=-1,credit=0,wait=0,picks=0
 const states=[]
 for(let i=0;i<run&&!s.ending;i++){
  const q=s.ops
  if(s.tier!==tier){
   tier=s.tier;states.push(JSON.parse(JSON.stringify(s)))
   if(verbose)console.log(i,'tier',tier,s.mars,s.levels,s.drive,s.seats,q.count,q.jobs)
  }
  if(final(s)){launch(s);advance(s,14);break}
  if(q.jobWait>0)q.jobWait--
  else if(jobs&&job(s)&&++wait>=jobs){finishJob(s);wait=0}
  credit+=hits
  while(credit>=1){
   harvest(s,q.count%13===12?3:q.count%3,Math.min(12,Math.ceil(hits*5)))
   credit--
  }
  if(drones&&i%4===0)for(let j=0;j<q.drone;j++)harvest(s,j%3,0,true)
  if(skillReady(q))choose(q,picks++%3)
  if(i%2===0)foreman(s)
  advance(s,1)
 }
 console.log({hits,jobs,time:s.time,landed:s.mars,count:s.ops.count,result:s.ending,rank:s.ops.rank})
 return {s,states}
}
if(process.argv[1]?.endsWith('balance.mjs')){
 play({verbose:true});play({hits:.3});play({hits:0,jobs:20});play({hits:2.5,jobs:0});play({hits:.14,jobs:0,drones:false})
}
