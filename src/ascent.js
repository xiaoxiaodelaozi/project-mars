import {chIndex,runService,support,waiting} from './campaign.js'
import {seats,free,problem,launch,earth,unit} from './sim.js'
const {min,max,abs,sin,cos,hypot}=Math
const clamp=(n,a,b)=>max(a,min(n,b))
export function pilotReason(s){
 if(!s.campaign||!s.launches)return '首航后可以亲自驾驶火箭'
 if(earth(s)<=1)return '请回到发射台完成最后一班'
 return problem({...s,cool:0},'launch')
}
export const manifest=(s,bonus=false)=>Math.max(0,min(free(s),waiting(s),earth(s)-1,bonus?Math.ceil(seats(s)*1.25):seats(s)))
export function ascent(){
 const f={on:false}
 function start(s){
    if(f.on||pilotReason(s))return false
    const c=s.campaign,n=c.pilot.flights,i=chIndex(c),side=n%2===0?1:-1
    Object.assign(f,{on:true,t:0,pre:0,clock:0,phase:0,stage:0,tier:s.tier,ordinal:s.launches+1,lit:false,
      manifest:manifest(s),extra:0,center:.45+((n*3+i)%6)*.053,power:0,pressed:false,engine:0,
      signed:false,aligned:false,ignited:false,hold:0,stars:0,ref:null,
      x:side*(.59+.08*cos(n*.75)),y:-.24+.13*sin(n*.43),vx:0,vy:0,distance:.74,course:0,
      range:.239+((c.escort||c.boarding)*.018),weather:i*.087,seed:n*.87+i,shock:0,boot:s.cool})
    return true
 }
 function ignite(s,good,sound){
    const base=manifest(s),count=launch(s,true,good)
    if(!count){f.on=false;return 'cancelled'}
    f.ignited=good;f.manifest=count;f.extra=count-base;f.lit=true;f.stage=1
    f.ref=s.flights.at(-1);f.ordinal=s.launches
    const p=s.campaign.pilot
    p.flights++;p.extra+=f.extra;if(good)p.ignited++
    sound.play('launch')
    return 'ignition'
 }
 function handoff(sound){
    if(!f.on||f.signed||f.stage!==2)return false
    f.signed=true;f.shock=.32;sound.play('cell')
    return true
 }
 function settle(s,sound){
   if(f.stage===3)return
   const c=s.campaign,p=c.pilot
   f.stage=3;f.stars=Number(f.ignited)+Number(f.aligned)+Number(f.signed);f.clock=0
   if(f.signed){p.handoffs++;s.ops.boostSeats=min(40,s.ops.boostSeats+2)}
   if(f.aligned){p.corrected++;c.beacons=min(3,c.beacons+1)}
   if(f.stars===3){p.perfect++;s.boost=max(42,s.boost)}
   if(f.stars>=2)runService(s)
   if(f.stars>0){
      support(s,2,21*f.stars)
      s.ops.charge=min(1000,s.ops.charge+f.stars*6)
      s.data+=Math.ceil(unit(s.tier)*17*f.stars)
   }
   sound.play(f.stars===3?'win':'ping')
   return 'landed'
 }
 function update(s,dt,x,y,held,sound){
   if(!f.on)return
   f.clock+=dt;f.shock=max(0,f.shock-dt)
   if(f.stage===3){
      if(f.clock>4.28){f.on=false;return 'done'}
      return
   }
   if(f.stage===0){
      f.manifest=manifest(s)
      if(s.cool>0){f.boot=s.cool;return}
      f.boot=0
      f.pre+=dt
      if(held){
         f.pressed=true;f.power=min(1,f.power+dt*.53)
         if(f.power===1)return ignite(s,false,sound)
      }else if(f.pressed){
         return ignite(s,abs(f.power-f.center)<=.155,sound)
      }
      if(f.pre>=5.7)return ignite(s,false,sound)
      return
   }
   // Use the actual manifest flight as the clock for guidance and handoff.
   f.t=clamp(f.ref.max-f.ref.t,0,8);f.phase=f.t/8
   if(f.t>=8-.00001||!s.flights.includes(f.ref))return settle(s,sound)
   const steer=f.t>=.74&&f.t<5.7
   if(steer){
      const input=hypot(x,y)>.12
      const gust=(.06+f.weather*.15)
      f.vx+=(x*1.12-f.vx)*min(1,dt*7.6)
      f.vy+=(y*1.12-f.vy)*min(1,dt*7.6)
      f.x=clamp(f.x+(f.vx+gust*sin(f.t*2.1+f.seed))*dt,-.95,.95)
      f.y=clamp(f.y+(f.vy+gust*cos(f.t*1.7+f.seed))*dt,-.95,.95)
      f.distance=hypot(f.x,f.y)
      if(input)f.course+=dt
      if(!f.aligned&&f.distance<=f.range&&f.course>.16){
         f.hold=min(1,f.hold+dt*.98)
         if(f.hold>=1){f.aligned=true;f.shock=.29;sound.play('ping')}
      }
   }
   if(f.t>=5.7&&f.stage===1){f.stage=2;sound.play('tap')}
 }
 return {state:f,start,handoff,update}
}
