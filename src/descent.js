import {chIndex,support,perk,runService} from './campaign.js'
import {unit} from './sim.js'

// World X points right. Positive Z points back towards the pilot.
// The guidance computer and the player both fly the same velocity controller.
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
export const PAD_RADIUS=9, SAFE_SINK=2.8, SAFE_DRIFT=2.6
export const payloads=['水循环机组','增压气闸','蓄热电池','温室育苗箱','熔炼炉芯','海藻培养罐','通信阵列','首都站钟']
export function approach(s){
 const c=s.campaign,n=c.landings||0,ch=chIndex(c),side=n%2?-1:1
 return {on:true,t:0,x:side*(28+((7*n+5*ch)%23)),z:67+((n*13+ch*3)%21),alt:154,
  vx:0,vz:-1.6,down:4.5,assist:false,aided:false,pass:0,recover:0,touch:0,stars:0,
  payload:ch,guide:c.beacons,wind:c.beacons?0:ch*.077,seed:(n*.83+ch)*3.8,side,thrust:0,ax:0,az:0,
  engine:1+perk(s,13)*.15}
}
export const miss=f=>Math.hypot(f.x,f.z)
export const drift=f=>Math.hypot(f.vx,f.vz)
export const inZone=f=>miss(f)<=PAD_RADIUS
export const softApproach=f=>drift(f)<=SAFE_DRIFT&&f.down<=SAFE_SINK
export const optimalSink=h=>clamp(.93+h*.235,.93,5.5)
export function touchdown(s,f){
 if(!f.stars||f.paid)return
 f.paid=true
 const c=s.campaign
 if(!f.aided)runService(s)
 c.beacons=0;c.packs=Math.max(c.packs,f.stars)
 c.landings++;c.landingStars+=f.stars
 c.bestLanding=Math.max(c.bestLanding,Math.round(clamp(100-miss(f)*4-drift(f)*6-Math.max(0,f.down-.8)*9,1,100)))
 support(s,3,59+18*f.stars)
 c.tempo=Math.min(90,c.tempo+45+15*f.stars)
 s.ops.boostSeats=Math.min(40,s.ops.boostSeats+f.stars*3)
 s.ops.charge=Math.min(1000,s.ops.charge+6*f.stars)
 s.data+=(12+f.stars*5)*unit(s.tier)
}
// The aircraft is reusable. A missed pad automatically triggers another approach.
function integrate(f,dt,x,z,brake){
 const auto=f.assist,rising=f.recover>0
 f.t+=dt
 if(f.touch){f.touch+=dt;f.thrust*=Math.exp(-dt*5);return}
 if(auto)f.aided=true
 const v=6.15*f.engine
 const track=(pos,axis)=>rising||auto||f.guide&&miss(f)<7+f.guide*4&&!axis?clamp(-pos*.24,-v,v):axis*v
 const engine=1.44*f.engine
 f.ax=clamp((track(f.x,x)-f.vx)*engine,-5.2,5.2)
 f.az=clamp((track(f.z,z)-f.vz)*engine,-5.2,5.2)
 const wind=f.wind*(auto?.19:1)*clamp(f.alt/17,0,1)
 f.vx+=dt*(f.ax+wind*Math.sin(f.t*1.19+f.seed))
 f.vz+=dt*(f.az+wind*.7*Math.sin(f.t*.61-f.seed))
 f.x=clamp(f.x+f.vx*dt,-138,138);f.z=clamp(f.z+f.vz*dt,-138,138)
 const range=miss(f)
 const target=rising?-8.2:auto?Math.min(optimalSink(f.alt),range>8&&f.alt<range*1.8?-.8:5.6):brake?-2.7:f.guide&&f.alt<4+f.guide*2&&inZone(f)?1.45:Math.min(6.3,3.55+f.alt*.113)
 const acc=clamp((target-f.down)*(rising?3:1.92),rising?-12:-6.6,3.71)
 f.down+=dt*acc
 f.thrust=clamp((3.71-acc)/9.95,0,1)
 f.alt-=dt*f.down
 if(f.alt>180){f.alt=180;f.down=Math.max(f.down,0)}
 if(rising){
  if(f.alt>=f.recover)f.recover=0
  return
 }
 if(f.alt>0)return
 if(!inZone(f)||!softApproach(f)){
   f.pass++
   f.recover=Math.min(93,Math.max(22,range*.87))
   f.alt=.12;f.down=-6
   return
 }
 f.alt=0
 f.stars=range<=2.1&&f.down<=1.8&&drift(f)<=1.2?3:range<5.8&&f.down<2.4?2:1
 if(f.aided)f.stars=Math.min(2,f.stars)
 f.touch=.0001
}
export function fly(f,dt,x=0,z=0,brake=false){
 if(!f.on)return
 // Fixed maximum step keeps low refresh rates from changing braking distance.
 const steps=Math.max(1,Math.ceil(dt*90))
 for(let i=0;i<steps;i++)integrate(f,dt/steps,x,z,brake)
 if(f.touch>2.6){f.on=false;return true}
}
