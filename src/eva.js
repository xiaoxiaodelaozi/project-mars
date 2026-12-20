import {yardView,berth} from './yard-view.js'
import {orbitalStep,structures,availableHub,commitLoad,coupler,seal,turnRing,setRing,ringMotion} from './orbital.js'
import {outcrop,basalt} from './geology.js'
import {environment} from './materials.js'
import * as T from 'three'
import {group,box,cyl,ball,pipe,soft,batch,textPanel,halo,light,steel,ink,black,edge,silver,white,rust,gold,ice,cream,tau} from './art.js'
import {planets} from './planets.js'
import {rng} from './sky.js'
import {earth,unit} from './sim.js'
import {perk,support,chIndex,runService,pending} from './campaign.js'
import {credit} from './wishes.js'
const {sin,cos,atan2,hypot,abs}=Math,clamp=T.MathUtils.clamp,V=T.Vector3
const stationCenter=new V(0,0,0)
function station(parent){
 const port=group(parent)
 const collar=group(port)
 const ring=(r,tint,size,z)=>{
   const m=new T.Mesh(new T.TorusGeometry(r,size,10,64),new T.MeshPhongMaterial({color:tint,flatShading:true}))
   m.position.z=z;collar.add(m)
 }
 ring(4.26,white,.61,.92);ring(4.71,steel,.19,.29);ring(3.85,rust,.166,.38)
 for(let i=0;i<20;i++){
   const m=group(collar);m.rotation.z=i*tau/20
   box(m,ink,0,4.3,.41,.66,1.29,.82)
   box(m,i%5?ice:gold,0,4.33,-.01,.41,.94,.097,true)
   box(m,white,0,4.34,-.065,.58,.27,.041,true)
   if(i%5===0){box(m,rust,0,5.4,1.1,1.2,1.51,1.34);halo(m,0,6.22,.11,ice,2.97,.8)}
 }
 cyl(port,steel,0,0,4,4.71,5.54,4.79,24).rotation.x=Math.PI/2
 cyl(port,ink,0,0,1.06,3.45,.48,3.45,24).rotation.x=Math.PI/2
 for(const d of [-1,1]){
   box(port,edge,d*1.22,0,.73,2.36,4.43,.31)
   box(port,ice,d*.39,0,.56,.11,3.96,.12,true)
   for(const y of [-1,1])box(port,steel,1.58*d,y*1.17,.55,1.28,1.46,.13)
   const wing=group(port,d*13,0,5)
   pipe(wing,white,[-d*10,0,0],[d*12,0,0],.59)
   for(let i=0;i<4;i++)for(const side of [-1,1]){
     const plate=group(wing,(i*4.97-5.5)*d,side*5.84,0)
     plate.rotation.y=-.2
     box(plate,white,0,0,0,4.84,10.9,.3)
     for(let j=0;j<8;j++){
       box(plate,j%2?0x263f71:0x295480,0,j*1.32-4.62,-.18,4.6,1.23,.17)
     }
     box(plate,edge,0,0,-.278,.07,10.56,.08)
   }
   cyl(port,white,5.68*d,0,5.3,1.85,17,1.85,16)
   for(let n=-2;n<3;n++)cyl(port,n===0?steel:rust,5.68*d,n*3.65,5.3,1.93,.59)
   for(let n=-1;n<=1;n+=2){
     ball(port,silver,5.68*d,n*8.5,5.3,1.85,1.26,1.85)
     light(port,5.68*d,n*9.68,5.3,0xff6633,.21)
   }
 }
 textPanel(port,0,1.26,.11,3.42,.91,'07   /   RESCUE','#a2ffef').rotation.y=Math.PI
 batch(port,false)
 return port
}
function capsule(parent){
 const g=group(parent),shell=group(g)
 cyl(shell,white,0,0,0,1.24,2.11,1,18)
 cyl(shell,rust,0,-1.09,0,1.28,.33,1.28,18)
 cyl(shell,steel,0,-1.38,0,1.02,.31,1.03,18)
 cyl(shell,black,0,-1.55,0,.88,.11,.88,18)
 cyl(shell,steel,0,1.16,0,1.08,.28,1.08,18)
 cyl(shell,white,0,1.41,0,.98,.23,.64,18)
 cyl(shell,gold,0,1.58,0,.64,.14,.64,18)
 for(let i=0;i<6;i++){
   const wedge=group(shell);wedge.rotation.y=i*tau/6
   soft(wedge,ink,0,.29,1.043,.91,.81,.21,.07)
   soft(wedge,0x215879,0,.3,1.155,.74,.63,.07,.025)
   box(wedge,ice,0,.46,1.193,.54,.07,.024,true)
   box(wedge,rust,.494,-.58,1.056,.12,1.18,.189)
   if(i%2===0){
     soft(wedge,ink,0,-.48,1.213,.684,.39,.031,.015)
     textPanel(wedge,0,-.41,1.237,.58,.183,'S O S','#ffb845')
     for(let j=-1;j<=1;j++)box(wedge,0xef6926,j*.154,-.577,1.238,.118,.046,.012,true)
   }
 }
 for(const d of [-1,1]){
   pipe(shell,edge,[.9*d,1.09,0],[1.5*d,1.8,0],.05)
   ball(shell,gold,d*1.52,1.83,0,.095,.095,.095,true)
 }
 batch(shell,false)
 const beacon=halo(g,0,1.94,0,0xffb73d,4.88,1)
 return {g,shell,beacon}
}
function gauntlet(cam){
 const pair=group(cam)
 for(const k of [-1,1]){
   const arm=group(pair,.396*k,-.344,-.491);arm.rotation.x=.21;arm.rotation.y=k*.36
   cyl(arm,white,0,0,.05,.119,.68,.094).rotation.x=Math.PI/2
   for(const [z,c] of [[-.11,ink],[-.17,rust],[-.24,steel]])cyl(arm,c,0,0,z,.106,.059).rotation.x=Math.PI/2
   soft(arm,black,0,0,-.327,.177,.149,.191,.039)
   soft(arm,silver,0,.064,-.315,.149,.056,.133,.014)
   for(let j=0;j<4;j++)soft(arm,ink,j*.043-.063,.013,-.432,.04,.096,.111,.014).rotation.x=-.4
   soft(arm,black,-.087*k,.009,-.337,.073,.121,.153,.025).rotation.y=k*.51
   soft(arm,steel,0,.102,-.061,.162,.041,.166,.013)
   for(let i=0;i<3;i++)box(arm,i===0?gold:ice,0,.126,-.105+i*.044,.122,.008,.018,true)
 }
 batch(pair,false);return pair
}
export function spacewalk(){
 const rand=rng(88214),scene=new T.Scene(),cam=new T.PerspectiveCamera(72,1,.04,1900)
 environment(scene,.29)
 scene.background=new T.Color(0x020817)
 const sun=new T.DirectionalLight(0xffdbaf,3.48),sky=new T.HemisphereLight(0xccecff,0x7889ab,1.5)
 sun.position.set(-130,14,-15);scene.add(sun,sky,cam)
 const pts=[]
 for(let i=0;i<7600;i++){
   const z=rand()*2-1,r=Math.sqrt(1-z*z),angle=tau*rand(),distance=850+rand()*400
   pts.push(r*sin(angle)*distance,z*distance,r*cos(angle)*distance)
 }
 const stars=new T.BufferGeometry()
 stars.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 scene.add(new T.Points(stars,new T.PointsMaterial({color:0xa2bad4,size:1.3,sizeAttenuation:false})))
 const planet=planets(scene),world=planet(false),mars=planet(true)
 world.position.set(170,-352,-498);world.scale.setScalar(452)
 mars.position.set(-360,202,-742);mars.scale.setScalar(75)
 halo(scene,-252,74,-311,0xffb757,256,1.51);halo(scene,-252,74,-311,cream,94,1.81)
 station(scene)
 const arms=gauntlet(cam),pod=capsule(scene),center=new V(),dummy=new T.Object3D()
 const pieces=new T.InstancedMesh(outcrop(3,86),basalt(0x776b5c),238)
 for(let i=0;i<pieces.count;i++){
   const a=rand()*tau,r=rand()*90+62,b=rand()**3*5+.084
   dummy.position.set(sin(a)*r,(rand()-.5)*88,cos(a)*r)
   dummy.rotation.set(a,i,i*.49);dummy.scale.set(b,b*(.47+rand()),b*(.37+rand()))
   dummy.updateMatrix();pieces.setMatrixAt(i,dummy.matrix)
 }
 scene.add(pieces)
 const tether=new T.Mesh(new T.CylinderGeometry(.023,.029,1,8),new T.MeshBasicMaterial({color:ice}))
 scene.add(tether)
 const state={on:false,pos:new V(),velocity:new V(),tow:false,target:new V(),yaw:0,pitch:0,distance:0,speed:0,time:0,round:0,near:false}
 const forward=new V(),right=new V(),acc=new V(),temp=new V(),up=new V(0,1,0),proj=new V()
 const f=state
 let drawYard=null
 f.payload=new V()
 const target=()=>f.yard?(f.tow||f.phase===1?berth:f.payload):f.tow?stationCenter:pod.g.position
 const radius=s=>f.yard?4.76:f.tow?4.25:4.73+.38*perk(s,20)
 function track(){
   if(f.mount){setRing(f.mount);return}
   const d=temp.subVectors(target(),f.pos)
   f.yaw=atan2(-d.x,-d.z);f.pitch=atan2(d.y,hypot(d.x,d.z))
 }
 function spawn(s){
   f.tow=false;f.time=0;f.velocity.set(0,0,0)
   const angle=(rand()-.5)*(f.round?2.28:1),r=29+chIndex(s.campaign)*1.99+rand()*7
   center.set(sin(angle)*r,(rand()-.5)*(f.round?29:11),-cos(angle)*r)
   pod.g.position.copy(center)
   f.round++;f.near=false
 }
 function start(s){
   if(!s.campaign||!s.launches||earth(s)<=1||f.on)return false
   f.on=true;f.yard=false;f.mount=null;f.finish=false;f.extension=0;f.phase=0;f.reel=0;f.pos.set(0,0,-4.35);f.round=0;spawn(s);track();f.distance=f.pos.distanceTo(target())
   return true
 }
 function reset(){f.pos.set(0,0,-4.35);f.velocity.set(0,0,0);track()}
 function canBuild(s){return availableHub(s.campaign)}
 function assignCargo(s,atDock=false){
   const o=s.campaign.orbital
   f.phase=orbitalStep(o);f.mount=null;f.tow=false;f.near=false;f.time=0;f.reel=0
   f.pos.set(0,0,atDock?-22:-4.35);f.velocity.set(0,0,0);f.speed=0
   const side=(o.linked+f.phase/2)%2?1:-1
   if(f.phase!==1){
     center.set(side*(21+o.linked%3*2),f.phase===0?3.7:-4.1,-16.7-o.linked%4)
     f.payload.copy(center)
   }
   track();f.distance=f.pos.distanceTo(target())
 }
 function switchMode(s,sound){
   if(f.tow)return '请先把拖挂物送回对接口'
   if(f.mount){f.mount=null;track();return '已松开固定夹'}
   if(f.yard){
     f.yard=false;f.finish=false;f.phase=0;f.receipt='';f.reel=0;spawn(s);reset()
     return '救援频道已接通'
   }
   if(!canBuild(s))return pending(s.campaign)?'先回信确认下一条线路':'下一项轨道工程在第 '+(1+(structures[s.campaign.orbital.built][2]>>3))+' 章开放'
   f.yard=true;f.finish=false;f.extension=0;f.receipt=''
   assignCargo(s);sound.play('start')
   return '工程频道已接通'
 }
 function spin(d){
   if(!f.mount)return
   turnRing(f.mount,d)
 }
 function completeYard(s,sound,perfect){
   const c=s.campaign,o=c.orbital,phase=f.phase,built=o.built
   if(!commitLoad(c,phase,perfect))return ''
   const strength=perfect?94:72
   support(s,2,strength);runService(s)
   c.xp+=perfect?47:31
   s.data+=Math.ceil(unit(s.tier)*(perfect?90:65))
   s.metal+=Math.ceil(unit(s.tier)*68);c.city.ore+=2
   if(phase===2){
     s.boost=Math.max(75,s.boost);s.ops.boostSeats=Math.min(40,s.ops.boostSeats+4)
     f.extension=built!==o.built?2.7:0
   }
   if(perfect)c.cells=Math.min(3,c.cells+1)
   f.mount=null;f.tow=false;f.reel=0;f.near=false;f.velocity.set(0,0,0);f.speed=0
   sound.play(phase===2?'win':'cell')
   f.receipt=phase===0?'卫星已回收　·　合金与科研入库':phase===1?(perfect?'精准校准　·　额外电芯 +1':'接口已修复'):(o.built>built?structures[built][0]+'　·　'+structures[built][1]:'运输舱交接完成　·　双倍生产 75 秒')
   if(phase!==2){
     assignCargo(s,phase===1)
     if(phase===0){f.pos.set(0,0,-24.7);track();f.distance=f.pos.distanceTo(target())}
   }else{
     f.finish=true;f.pos.set(0,1.6,-5.8);f.yaw=0;f.pitch=-.04;f.distance=0
   }
   return f.receipt
 }
 function yardAction(s,sound){
   if(!canBuild(s))return pending(s.campaign)?'先回信确认下一条线路':'已完成本章轨道工程'
   if(f.finish){
      f.finish=false;assignCargo(s);return '接收下一次作业'
   }
   if(f.mount){
     const r=f.mount
     if(!seal(r)){sound.play('error');return '将橙色触点转到顶部卡口'}
     if(r.index===3)return completeYard(s,sound,!r.assisted&&r.turns===r.ideal)
     sound.play('ping');return ''
   }
   if(f.pos.distanceTo(target())>radius(s))return '先接近菱形信标'
   f.reel=0;f.velocity.set(0,0,0)
   if(f.phase===1){
      f.mount=coupler(s.campaign);f.yaw=f.pitch=f.speed=0
      f.pos.set(0,0,-27.17)
      sound.play('buy');return ''
   }
   if(!f.tow){
     f.tow=true;f.near=false;sound.play('buy');track();f.distance=f.pos.distanceTo(target())
     return f.phase===2?'运输舱已挂接，推进至船坞':'卫星已挂接，推进至船坞'
   }
   return completeYard(s,sound,f.speed<3)
 }
 function interact(s,sound){
   if(!f.on||s.ending||earth(s)<=1)return ''
   if(f.yard)return yardAction(s,sound)
   if(f.pos.distanceTo(target())>radius(s))return f.tow?'靠近蓝色对接口，再按 E 交接':'按 H 瞄准，按 W 推进到太空舱附近'
   f.reel=0;f.velocity.set(0,0,0)
   if(!f.tow){
     f.tow=true;f.near=false;sound.play('buy')
     return '磁索已连接　·　按 H 面向救援站，W 返回'
   }
   s.campaign.evac++;s.ops.boostSeats=Math.min(40,s.ops.boostSeats+4)
   s.ops.charge=Math.min(1000,s.ops.charge+17)
   runService(s,2);support(s,1,63);credit(s,'pod');s.data+=unit(s.tier)*16
   s.boost=Math.max(45,s.boost)
   sound.play('ping');spawn(s);reset()
   return '太空舱安全对接　·　双倍生产 45 秒'
 }
 function update(s,dt,x,z,ascend,brake){
   if(earth(s)<=1){f.on=false;return true}
   f.time+=dt
   f.extension=Math.max(0,f.extension-dt)
   if(f.yard&&f.finish)return
   if(f.mount){ringMotion(f.mount,dt,x);return}
   const cargo=f.yard?f.payload:pod.g.position
   if(!f.tow&&(!f.yard||f.phase!==1)){
     cargo.copy(center).add(temp.set(sin(f.time*.27)*2,sin(f.time*.39)*1.22,sin(f.time*.31)*.91))
   }
   if(f.reel>0){
     f.reel=Math.max(0,f.reel-dt)
     track()
     if(f.near){f.velocity.set(0,0,0);f.reel=0}
     else z=1
   }
   forward.set(-sin(f.yaw)*cos(f.pitch),sin(f.pitch),-cos(f.yaw)*cos(f.pitch))
   right.set(cos(f.yaw),0,-sin(f.yaw))
   acc.copy(forward).multiplyScalar(z).addScaledVector(right,x);acc.y+=ascend
   const dist=f.pos.distanceTo(target())
   const thrust=(f.tow?(f.yard&&f.phase===2?11:15):21)*(1+perk(s,13)*.1)
   if(acc.lengthSq()>1)acc.normalize()
   f.velocity.addScaledVector(acc,thrust*dt)
   f.velocity.multiplyScalar(Math.exp(-(brake?9:dist<6.1?3.4:acc.lengthSq()>.1?1.44:1.13)*dt))
   f.velocity.clampLength(0,f.tow?10.5:14.25)
   f.pos.addScaledVector(f.velocity,dt)
   if(f.pos.z>-.66){f.pos.z=-.66;f.velocity.z=Math.min(0,f.velocity.z)}
   if(f.pos.length()>64){f.pos.setLength(64);f.velocity.multiplyScalar(.28)}
   if((!f.tow||f.yard)&&f.pos.distanceTo(target())<3.5){
     const normal=temp.subVectors(f.pos,target()).normalize()
     f.pos.copy(target()).addScaledVector(normal,3.5)
     if(f.velocity.dot(normal)<0)f.velocity.addScaledVector(normal,-f.velocity.dot(normal))
   }
   f.speed=f.velocity.length();f.distance=f.pos.distanceTo(target());f.near=f.distance<=radius(s)
   if(f.tow){
     const trailing=temp.copy(f.pos).addScaledVector(forward,-3.72).addScaledVector(right,2.35)
     trailing.y-=1.82
     cargo.lerp(trailing,1-Math.exp(-dt*(f.yard&&f.phase===2?1.46:2.5)))
   }
 }
 function gps(){
   const d=temp.subVectors(target(),f.pos)
   const yaw=atan2(d.x,-d.z)+f.yaw,side=atan2(sin(yaw),cos(yaw))
   const front=d.dot(cam.getWorldDirection(proj))>0
   const pos=proj.copy(target()).project(cam)
   const x=front?pos.x*.5+.5:side>0?1:0,y=front?.5-pos.y*.5:.5
   return {x,y,side,front}
 }
 function draw(renderer,t,s,settings){
   cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
   cam.position.copy(f.pos);cam.rotation.set(f.pitch,f.yaw,0,'YXZ')
   pod.g.visible=!f.yard
   if(f.mount){
     cam.position.set(0,0,berth.z+2.93/Math.min(1,cam.aspect))
     cam.rotation.set(0,0,0)
   }
   if(f.yard&&!drawYard&&renderer.isWebGLRenderer)drawYard=yardView(scene)
   drawYard?.(f,s,cam,t)
   cam.updateMatrixWorld()
   arms.position.y=(f.mount?-.139:0)+(settings.still?0:.006*sin(t*1.85))
   world.rotation.y=t*.009;world.rotation.z=-.27;mars.rotation.y=t*.017
   pod.shell.rotation.set(.13*sin(t*.34),t*.25,.32+.29*sin(t*.22))
   pod.beacon.material.opacity=.72+.25*sin(t*3.4)
   tether.visible=!f.yard&&f.tow
   if(tether.visible){
     const a=temp.set(.263,-.216,-.48).applyQuaternion(cam.quaternion).add(cam.position),b=pod.g.position
     tether.position.copy(a).lerp(b,.5);tether.scale.y=a.distanceTo(b)
     tether.quaternion.setFromUnitVectors(up,proj.subVectors(b,a).normalize())
   }
   renderer.render(scene,cam)
 }
 return {state,start,track,reset,interact,switchMode,spin,update,gps,draw,warm:r=>r.compileAsync(scene,cam)}
}
