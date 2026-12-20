import {recoverPart,runService,support,perk} from './campaign.js'
import {unit,buy,problem,seats,cadence} from './sim.js'
import {investigate,projects} from './colony.js'

export const veins=[
 [10,-33,'赤铁矿脉'],[-41,-62,'钛铁矿脉'],[-64,23,'橄榄石脉'],[27,54,'冰晶矿脉'],[83,-69,'铂族矿脉'],[-13,124,'蓝冰矿脉']
]
export const terrainSites=[...veins,...projects.map(([name,kind,x,z])=>[x,z,name])]
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
const near=(f,[x,z])=>Math.hypot(f.x-x,f.z-z)
export const drillPattern=[[-1.95,.52],[-.89,-.27],[.14,.78],[1.27,.19],[2.01,-.49],[-.18,-.74]]
export function resetSurvey(f){
 Object.assign(f,{tour:-1,approach:-1,nearby:-1,drill:null,scoreText:'',scoreTime:0,aligning:false,scanInfo:'',steerHold:0})
}
export function trackSurvey(s,f){
 if(f.drill){
   const d=f.drill,q=drillPattern[d.hit]
   if(q){d.x=q[0];d.y=q[1];d.guided=true}
   return
 }
 const options=[...terrainSites.keys()].filter(i=>i<veins.length||!s.campaign.city.finds.includes(i-veins.length))
 const i=options.indexOf(f.tour)
 f.tour=i<0?options[0]:i===options.length-1?-1:options[i+1]
 if(f.tour!==-1){
   const [x,z]=terrainSites[f.tour]
   f.angle=Math.atan2(x-f.x,f.z-z);f.turn=0
 }
 f.speed=f.steerHold=0
}
export function surveyNav(f,s){
 f.scoreTime=Math.max(0,f.scoreTime)
 let best=19,index=-1
 for(let j=0;j<terrainSites.length;j++){
   if(j>=veins.length&&s.campaign.city.finds.includes(j-veins.length))continue
   const dist=near(f,terrainSites[j])
   if(dist<best){best=dist;index=j}
 }
 f.nearby=index
 if(f.tour>=0){
   const item=terrainSites[f.tour]
   f.destName=item[2];f.navDist=near(f,item)
   const a=Math.atan2(item[0]-f.x,f.z-item[1])-f.angle
   f.bearing=Math.atan2(Math.sin(a),Math.cos(a))
 }
}
export function explore(s,f,sound){
 const d=f.drill
 if(d){
   f.drill=null;f.tour=-1
   return d.hit===drillPattern.length?'矿物已运回，返回甲板即可发射':'采矿臂已收回'
 }
 const i=f.nearby
 if(i<0)return '切换导航目标，靠近标记后调查。'
 if(i>=veins.length){
   const n=i-veins.length
   if(investigate(s,n)){
     f.speed=0;f.nearby=-1;f.tour=-1;runService(s,n===3||n===5?3:0)
     support(s,3,58);sound.play('ping')
     return projects[n][4]
   }
   return ''
 }
 f.speed=f.turn=0;f.tour=i
 f.drill={vein:i,hit:0,x:0,y:0,chain:0,load:0,life:0,delay:0,heat:0,hot:false,laser:false,accurate:false,combo:0,rare:0,metal:0}
 sound.play('start')
 return '对准亮点，持续开采。精准命中可连击。'
}
// The 3D camera and 2D backup view use the same projection on the rock face.
export const drillScale=(w,h)=>Math.min(h/4.54,w/6.56)
export function pointAt(f,x,y,w,h){
 const d=f.drill
 if(!d||d.hit===6)return
 const scale=drillScale(w,h)
 aimDrill(f,(x-w*.5)/scale-d.x,(h*.5-y)/scale-d.y)
}
export function aimDrill(f,x,y){
 const d=f.drill
 if(!d||d.hit===drillPattern.length)return
 d.x=clamp(d.x+x,-2.85,2.85);d.y=clamp(d.y+y,-1.49,1.49)
}
export function upgradeDrillShip(s,f,sound){
 if(!f.drill||f.drill.hit<6)return ''
 if(f.drill.receipt)return f.drill.receipt
 const before=seats(s),secs=cadence(s)
 if(!buy(s,'thruster'))return problem(s,'thruster')
 sound.play('forge')
 f.drill.fabricated=0
 f.drill.receipt='运力 '+before+' → '+seats(s)+'　·　整备 '+secs+' → '+cadence(s)+' s'
 return f.drill.receipt
}
export function drillTick(s,f,dt,x,y,held,sound){
 const d=f.drill
 d.laser=false
 if(d.hit>=drillPattern.length){if(d.receipt)d.fabricated=Math.min(3,d.fabricated+dt);d.life=Math.max(0,d.life-dt);return}
 aimDrill(f,x*dt*2.91,y*dt*2.01)
 d.life=Math.max(0,d.life-dt);d.delay=Math.max(0,d.delay-dt)
 const [tx,ty]=drillPattern[d.hit],error=Math.hypot(tx-d.x,ty-d.y)
 d.accurate=error<.21
 d.aligned=error<.422+perk(s,15)*.041
 if(!held||d.hot||d.delay>0){
    d.heat=Math.max(0,d.heat-dt*.67)
    if(d.heat<.15)d.hot=false
    return
 }
 d.laser=true
 d.heat=Math.min(1,d.heat+dt*(d.aligned?.115:.42))
 if(d.heat>=1){d.hot=true;sound.play('error');return}
 if(!d.aligned){d.load=Math.max(0,d.load-dt*.84);return}
 const c=s.campaign,b=c.city
 d.load+=dt*(d.accurate?2.17:1.42)*(1+perk(s,0)*.13)
 if(d.load<1)return
 d.combo=d.accurate?(d.life>0?d.combo+1:1):0
 d.life=5.3;d.load=0;d.delay=.12
 const precision=d.accurate&&!d.guided
 const n=Math.ceil(unit(s.tier)*(8+d.combo*2)*(precision?1.35:1))
 d.precision=precision;d.guided=false;d.gain=n
 d.metal+=n;s.metal+=n;s.data+=unit(s.tier)*2;s.fuel+=unit(s.tier)*2
 if(d.vein===3||d.vein===5)b.ice++;else b.ore++
 const id=29+d.vein*6+d.hit
 recoverPart(s,id);support(s,3,13);b.mined++
 b.bestChain=Math.max(b.bestChain,d.combo)
 s.ops.charge=Math.min(1000,s.ops.charge+3)
 d.hit++
 if(d.hit===6||d.hit===4&&d.combo>=3){
    d.rare++;b.rare++
 }
 if(d.hit===6){
    b.veins++;runService(s);c.coolant=Math.min(32,c.coolant+6)
    sound.play('ping')
 }else sound.play('harvest')
 return true
}
