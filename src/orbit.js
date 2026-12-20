import {mfd} from './cockpit.js'
import {runService} from './campaign.js'
import {environment} from './materials.js'
import {planets} from './planets.js'
import {credit} from './wishes.js'
import * as T from 'three'
import {group,box,cyl,soft,pipe,batch,panel,textPanel,canvas,halo,light,steel,ink,black,edge,silver,white,rust,gold,ice,cream,tau} from './art.js'
import {rng} from './sky.js'
import {support,perk} from './campaign.js'
import {earth,free,final,TOTAL,seats} from './sim.js'
const clamp=T.MathUtils.clamp
export function system(){
 const rand=rng(45677),space=new T.Scene(),cam=new T.PerspectiveCamera(67,1,.05,2200)
 environment(space,.25)
 space.background=new T.Color(0x03091a)
 const ambient=new T.HemisphereLight(0x9fcdff,0x706179,1.43),key=new T.DirectionalLight(0xffd3af,2.31)
 key.position.set(-5,3,-2)
 space.add(cam,ambient,key)
 const stars=new T.BufferGeometry(),pts=[],cols=[]
 for(let i=0;i<7000;i++){
   const z=-470-rand()*800,x=(rand()-.5)*z*3,y=i<4900?(rand()-.5)*z*1.9:x*.4+(rand()-.5)*z*rand()*.34
   pts.push(x,y,z)
   const a=rand()**4
   cols.push(.14+a,.19+a,.31+a)
 }
 stars.setAttribute('position',new T.Float32BufferAttribute(pts,3));stars.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 space.add(new T.Points(stars,new T.PointsMaterial({size:1.54,sizeAttenuation:false,vertexColors:true})))
 const planet=planets(space,rand)
 const home=planet(false),mars=planet(true)
 const dash=group(cam)
 // The canopy remains fixed to the pilot's eye.
 for(const d of [-1,1]){
   const q=group(dash);q.scale.x=d
   pipe(q,ink,[.96,-.85,-1.1],[1.24,.32,-1.15],.085)
   pipe(q,edge,[1.24,.32,-1.15],[.62,.82,-1.2],.083)
   pipe(q,ink,[1.21,.32,-1.15],[.62,.789,-1.2],.064)
   pipe(q,ice,[1.14,.323,-1.13],[.63,.73,-1.21],.006,true)
   pipe(q,steel,[.79,-.7,-1.04],[1.34,-.31,-1.13],.123)
   soft(q,black,.57,-.664,-.934,.59,.57,.45,.069).rotation.z=.27
   const screen=group(q,.537,-.477,-.695);screen.rotation.z=.195
   soft(screen,steel,0,0,0,.46,.282,.057,.022)
   box(screen,0x0d1d2a,0,0,.032,.426,.251,.015,true)
   for(let j=0;j<18;j++)box(screen,j<13?ice:rust,-.191+j*.022,.061,.045,.016,.016,.01,true)
   for(let j=0;j<9;j++)box(screen,j%2?edge:gold,-.143+j*.035,.012,.045,.023,.017,.011,true)
 }
 soft(dash,ink,0,-.64,-.926,1.02,.24,.42,.038)
 box(dash,edge,0,-.525,-.921,.853,.024,.147)
 const hud=group(dash,0,-.455,-.873)
 hud.rotation.x=-.35
 soft(hud,steel,0,0,0,.65,.201,.041,.021)
 box(hud,0x071924,0,0,.022,.619,.168,.01,true)
 const display=mfd(hud,0,.018,.052,.427,.138,0)
 batch(dash,false)
 const trail=[]
 for(let i=0;i<156;i++){
  const o=new T.Mesh(new T.BoxGeometry(.023,.023,2.14),new T.MeshBasicMaterial({color:i%3?0x92c4ea:0xffdb98,transparent:true,opacity:.58}))
  o.position.set((rand()-.5)*95,(rand()-.5)*55,-rand()*120)
  if(Math.hypot(o.position.x,o.position.y)<13)o.position.y+=22
  o.userData.z=o.position.z;space.add(o);trail.push(o)
 }
 const sun=halo(space,-239,101,-468,0xffcc80,284,1.33)
 halo(space,-239,101,-468,0xfff4bb,85,1.4)
 const course=group(space)
 function gate(){
  const g=group(course)
  g.add(new T.Mesh(new T.TorusGeometry(3.16,.132,8,56),new T.MeshBasicMaterial({color:0x68fce7})))
  g.add(new T.Mesh(new T.TorusGeometry(3.43,.214,8,44),new T.MeshPhongMaterial({color:steel})))
  for(let i=0;i<8;i++){
    const m=group(g);m.rotation.z=i*tau/8
    box(m,ink,0,3.44,0,.61,.81,.73)
    box(m,rust,0,3.49,.379,.603,.44,.048)
    box(m,cream,0,3.46,.42,.371,.094,.03,true)
    box(m,ice,0,3.1,0,.44,.14,.56,true)
  }
  batch(g,false);return g
 }
 const gates=Array.from({length:11},()=>gate())
 const flight={on:false,score:0,x:0,y:0,vx:0,vy:0,t:0,feedback:'',last:0,index:0}
 function start(s){
  if(s.tier<2||final(s)||earth(s)<=1||s.ops?.stage!==4||s.ops.orbitWait>0||flight.on)return false
  Object.assign(flight,{on:true,logged:false,escort:s.campaign?.escort||0,steered:false,t:0,x:0,y:0,vx:0,vy:0,score:0,index:0,last:0,feedback:''})
  let x=0,y=0
  for(const [i,o] of gates.entries()){
    const a=rand()*tau
    if(i){x=clamp(x+Math.cos(a)*6.7,-7.61,7.61);y=clamp(y+Math.sin(a)*5.85,-5.29,5.29)}
    o.position.set(x,y,-45-i*36);o.visible=true;o.scale.setScalar(1+flight.escort*.115+perk(s,12)*.12)
  }
  s.ops.orbitWait=84-15*perk(s,14);return true
 }
 function update(s,dt,x,y,sound){
   const f=flight
   if(!f.on)return
   f.t+=dt
   if(x||y)f.steered=true
   f.vx+=(x*9.48-f.vx)*Math.min(1,dt*8*(1+perk(s,13)*.15))
   f.vy+=(y*9.48-f.vy)*Math.min(1,dt*8*(1+perk(s,13)*.15))
   f.x=clamp(f.x+dt*f.vx,-10.8,10.8);f.y=clamp(f.y+dt*f.vy,-8.42,8.42)
   gates.forEach((o,i)=>{
     o.position.z=18*f.t-45-36*i
     o.rotation.z=f.t*.19+i
     if(o.position.z>=0&&o.visible){
       o.visible=false;f.index=i+1;f.last=f.t
       if(Math.hypot(f.x-o.position.x,f.y-o.position.y)<3.16*o.scale.x){
         support(s,2,9);f.score++;if(f.steered&&f.score>=3&&s.campaign){
           if(!f.logged){runService(s);f.logged=true;s.campaign.escort=0}
           s.campaign.beacons=Math.max(s.campaign.beacons,Math.min(3,Math.floor(f.score/3)))
         }
         credit(s,'gate');credit(s,'clean',f.score);s.ops.gates=(s.ops.gates||0)+1
         s.ops.charge=Math.min(1000,s.ops.charge+3)
         s.ops.boostSeats=Math.min(40,(s.ops.boostSeats||0)+(perk(s,16)?2:1))
         if(s.campaign){s.campaign.chain++;if(s.campaign.chain%3===0&&perk(s,17)){support(s,2,34);s.data+=6*2.5**s.tier}}
         sound.play('buy');f.feedback='通过　·　加速一班'
       }else{if(s.campaign)s.campaign.chain=0;f.feedback='偏离航道';sound.play('error')}
     }
   })
   if(f.t>23.67||earth(s)<=1){f.on=false;s.boost=Math.max(s.boost,f.score*4);return true}
 }
 function render(renderer,t,ending,settings){
   cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
   const f=flight,k=ending?clamp((ending-4.2)/9.8,0,1):0
   course.visible=!ending
   const next=gates[f.index]?.position
   display(t,{title:'ORBITAL',code:ending?'ARR':'FLY',val:ending?'07':f.score+' / 11',unit:'',detail:ending?'MARS':'GATE   '+Math.ceil(Math.max(0,-next?.z||0))+' M',frac:ending?1:f.index/11,bearing:next?Math.atan2(next.x-f.x,next.y-f.y):0})
   cam.position.set(ending?0:f.x,ending?0:f.y,0)
   cam.rotation.z=ending||settings.still?0:-f.vx*.009
   home.scale.setScalar(237-k*154);home.position.set(192+k*390,-184-k*40,-425)
   home.rotation.set(.12,t*.017,.16)
   mars.scale.setScalar(49+188*k**2);mars.position.set(-106*(1-k),57*(1-k),-468+k*143)
   mars.rotation.set(-.16,t*.023,.21)
   for(const o of trail)o.position.z=-120+((o.userData.z+120+t*(ending?54:17))%120)
   renderer.render(space,cam)
 }
 return {flight,start,update,render,gates,warm:r=>r.compileAsync(space,cam)}
}
