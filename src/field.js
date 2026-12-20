import {deckPath} from './navigation.js'
import * as T from 'three'
import {cable,finishAssembly,group,box,soft,cyl,ball,pipe,batch,halo,light,steel,ink,black,edge,silver,white,rust,gold,ice,cream,tau} from './art.js'
import {rng} from './sky.js'
import {perk,partsReady,pending} from './campaign.js'
import {dock} from './dock.js'
import {rig} from './equipment.js'
import {job,missions,steps,drop,exit,harvest,setStage,finishJob,foreman} from './ops.js'
import {earth,final} from './sim.js'
const V=T.Vector3
const tones=[0xb6d9ff,0xff8736,0x47ffdc,0xffcf37]
// Flight hardware recovered in the magnetic capture zone. Silhouette and lamp color
// distinguish alloy racks, propellant tanks, recorders and the gold relay.
function debris(kind){
 const g=new T.Group(),col=tones[kind]
 if(kind===0){
   const panel=group(g);panel.rotation.z=.17
   for(const d of [-1,1]){
     pipe(panel,edge,[d*.31,-.29,-.31],[d*.31,.29,.31],.033)
     pipe(panel,edge,[d*.31,-.29,.31],[d*.31,.29,-.31],.033)
     pipe(panel,silver,[d*.311,-.282,-.32],[d*.311,-.282,.32],.046)
     for(const e of [-1,1]){
       box(panel,steel,d*.305,.25,e*.31,.086,.11,.092)
       box(panel,col,d*.31,.289,e*.31,.091,.035,.097,true)
       box(panel,edge,d*.314,0,e*.306,.056,.57,.06)
     }
     for(let i=-1;i<2;i++)box(panel,i%2?silver:ink,i*.17,.25,d*.32,.141,.097,.035)
     box(panel,steel,0,.215,0,.64,.072,.61)
     box(panel,0x273854,0,d*.242,0,.567,.052,.584)
     for(let j=0;j<4;j++)box(panel,edge,0,d*.269,(j-1.5)*.139,.561,.012,.013)
     box(panel,ice,0,-.18,d*.31,.345,.03,.012,true)
   }
   for(let j=-1;j<2;j++)cyl(panel,j===0?silver:steel,j*.173,-.021,0,.085,.419)
   cable(panel,0xb2501e,[[.23,.19,0],[.37,.093,.04],[.324,-.084,-.18],[.336,-.233,-.205]],.015)
 }else if(kind===1){
   cyl(g,0x913a21,0,0,0,.253,.525,.253,20)
   for(const d of [-1,1]){
     ball(g,0xad4c20,0,d*.241,0,.254,.119,.254)
     cyl(g,steel,0,d*.37,0,.128,.077)
     cyl(g,edge,0,d*.411,0,.084,.048)
     cyl(g,silver,0,d*.184,0,.261,.063,.261,20)
     cyl(g,col,0,d*.138,0,.26,.026,.26,20,true)
     for(let i=0;i<3;i++){
       const u=group(g);u.rotation.y=tau*i/3
       pipe(u,steel,[0,d*.372,.131],[0,d*.246,.26],.026)
       box(u,ink,0,0,.251,.067,.267,.022)
       box(u,cream,0,.021,.269,.027,.123,.012,true)
     }
   }
 }else{
   const body=kind===3?0xdbaa60:0x345564
   cyl(g,body,0,0,0,.23,.576,.23,8)
   for(const d of [-1,1]){
     cyl(g,steel,0,d*.273,0,.262,.057,.262,12)
     cyl(g,col,0,d*.314,0,.181,.025,.181,20,true)
     cyl(g,ink,0,d*.36,0,.126,.072)
     cyl(g,edge,0,d*.407,0,.051,.032)
     for(let k=0;k<2;k++){
       const side=group(g);side.rotation.y=Math.PI*k/2
       pipe(side,edge,[d*.21,0,0],[d*.422,0,0],.041)
       box(side,body,d*.41,0,0,.065,.45,.215)
       box(side,black,d*.45,0,0,.017,.39,.17)
       for(let j=-1;j<2;j++)box(side,col,d*.461,j*.108,0,.011,.069,.122,true)
       pipe(side,silver,[d*.378,.182,0],[d*.18,.239,0],.016)
       pipe(side,edge,[d*.409,-.188,0],[d*.409,-.439,0],.015)
     }
   }
   for(let j=-1;j<2;j++)cyl(g,j===0?col:ink,0,j*.141,0,.243,j===0?.082:.063,.243,16,j===0)
 }
 halo(g,0,0,0,col,kind===3?2.26:1.84,kind>=2?.59:.21)
 return finishAssembly(batch(g,false),'tool')
}
function drone(parent){
 const g=group(parent)
 soft(g,ink,0,0,0,.64,.26,.59,.07)
 soft(g,white,0,.084,0,.55,.18,.58,.054)
 box(g,ice,0,0,-.317,.32,.066,.04,true)
 ball(g,edge,0,-.148,0,.176,.13,.167)
 light(g,0,-.213,-.092,ice,.072)
 for(const k of [-1,1]){
   box(g,steel,k*.386,0,0,.42,.106,.22)
   cyl(g,ink,k*.59,0,0,.247,.113)
   cyl(g,rust,k*.59,.051,0,.254,.085)
   cyl(g,ice,k*.59,-.094,0,.176,.032,.187,12,true)
   halo(g,k*.59,-.14,0,ice,.94,.38)
 }
 return batch(g,false)
}
function beam(p,n){
 const count=12,points=new Float32Array(count*3),geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(points,3))
 const mat=new T.LineBasicMaterial({color:n===0?0xe5ffff:ice,transparent:true,opacity:.89,depthTest:true,depthWrite:false})
 const o=new T.Line(geo,mat);o.frustumCulled=false;p.add(o)
 const spark=halo(p,0,0,0,0x71fffa,1.88,.91)
 const core=new T.Mesh(new T.CylinderGeometry(.019,.009,1,6),new T.MeshBasicMaterial({color:n===0?0xb2fdff:0x68ece8,transparent:true,opacity:.8,depthWrite:false}));p.add(core)
 const axis=new V(0,1,0),dir=new V()
 return (start,end,t)=>{
   core.visible=o.visible=spark.visible=!!end
   if(!end)return
   for(let i=0;i<count;i++){
     const k=i/(count-1),a=Math.sin(Math.PI*k)*.092
     points[3*i]=start.x+(end.x-start.x)*k+a*Math.sin(i*7.74+t*48)
     points[3*i+1]=start.y+(end.y-start.y)*k+a*Math.cos(i*5.4+t*53)
     points[3*i+2]=start.z+(end.z-start.z)*k
   }
   geo.attributes.position.needsUpdate=true;spark.position.copy(end);spark.material.opacity=.76+.19*Math.sin(t*55)
   core.position.copy(start).lerp(end,.5);dir.subVectors(end,start)
   core.scale.y=dir.length();core.quaternion.setFromUnitVectors(axis,dir.normalize())
 }
}
export function field(scene,cam,player,simple=false){
 const groupOps=group(scene),path=deckPath()
 const updateDock=simple?null:dock(groupOps),drawHand=simple?null:rig(),rand=rng(707)
 const templates=[0,1,2,3].map(i=>simple?new T.Group():debris(i))
 const nodes=Array.from({length:29},(_,i)=>{
  const kind=i===4||i===21?3:i%3,o=templates[kind].clone(true)
  groupOps.add(o)
  return {i,kind,o,at:o.position,down:0,hp:1,base:new V()}
 })
 const rings=[]
 if(!simple){
   const ringGeometry=new T.TorusGeometry(.59,.014,4,28),surface=new T.MeshBasicMaterial({color:0xffc77b,transparent:true,opacity:.76,depthWrite:false})
   for(let i=0;i<nodes.length;i++){
    const ring=new T.Mesh(ringGeometry,surface);groupOps.add(ring);rings.push(ring)
   }
 }
 const robots=simple?[]:Array.from({length:5},()=>drone(groupOps)),rays=simple?[]:Array.from({length:11},(_,i)=>beam(groupOps,i))
 const state={lift:0,photo:false,target:null,near:false,beam:false,align:0,heat:0,hot:false,combo:0,grace:0,aimed:false,fire:false,line:null,labels:[],t:0,drive:0}
 let droneTime=0,droneFlash=0,managed=0,origin=new V(),direction=new V(),muzzle=new V(),targetPos=new V(),selected=[],remote=[],glint=0
 const focusPoint=new V(),forward=new V(),delta=new V(),up=new V()
 const chunk=new T.BoxGeometry(.065,.077,.152),glows=Array.from({length:68},()=>new T.MeshBasicMaterial({color:ice}))
 const fragments=Array.from({length:68},(_,i)=>{
  const o=new T.Mesh(chunk,glows[i])
  groupOps.add(o);o.visible=false
  return {o,speed:new V(),life:0}
 })
 let index=0
 function spawn(n){
   const i=n.i
   n.hp=1;n.down=0;n.o.visible=true
   if(i<18){
     const x=(i%6-2.5)*4.04+(rand()-.5)*1.13
     n.base.set(x,1.92+Math.floor(i/6)*1.94+rand()*.96,-9-rand()*5.6)
   }else{
     const side=i%2===0?-1:1
     n.base.set(side*(13+rand()*4.7),2+rand()*4.7,(i-19)*2.62-5)
   }
   n.at.copy(n.base)
 }
 function reset(){
   nodes.forEach(spawn);selected=[];remote=[];droneTime=0;droneFlash=0
   Object.assign(state,{assist:null,focus:-1,lift:0,photo:false,target:null,near:false,beam:false,align:0,heat:0,hot:false,combo:0,grace:0,aimed:false,fire:false,labels:[],t:0})
   for(const frag of fragments)frag.o.visible=false
 }
 reset()
 function gps(a){
    focusPoint.set(a[3],a[4],a[5]);const rel=delta.subVectors(focusPoint,cam.position)
    const d=rel.length(),forward=cam.getWorldDirection(direction)
    const side=(Math.atan2(rel.x,-rel.z)+player.yaw)
    const bearing=Math.atan2(Math.sin(side),Math.cos(side))
    const front=rel.dot(forward)>0
    const pr=focusPoint.project(cam)
    const x=front?(pr.x*.5+.5):bearing>0?1:0,y=front?(.5-pr.y*.5):.5
    return {x,y,d,side:bearing,behind:!front}
 }
 function guidePoint(){
   const a=state.target
   if(!a)return null
   return state.near?{x:a[3],z:a[5],turn:false}:path(player,a)
 }
 function pointGuide(){
   const a=state.target,d=guidePoint()
   if(!a||!d)return false
   const dx=d.x-player.x,dz=d.z-player.z
   player.yaw=Math.atan2(-dx,-dz)
   player.pitch=d.turn?-.13:Math.atan2(a[4]-1.72,Math.hypot(dx,dz))
   state.assist=!state.near?a:null
   return true
 }
 function followGuide(s,forward,side){
    if(!state.assist)return false
    resolve(s)
    if(!state.assist||state.assist!==state.target||forward<-.1||Math.abs(side)>.29){state.assist=null;return false}
    if(forward<.12)return false
    if(state.near)return true
    pointGuide()
    return false
 }
 function directionHint(){
   const d=guidePoint(),a=state.target
   if(!d||!a)return null
   const x=d.x-player.x,z=d.z-player.z,diff=Math.atan2(-x,-z)-player.yaw
   return {...d,distance:Math.hypot(x,z),angle:Math.atan2(Math.sin(diff),Math.cos(diff))}
 }
 function resolve(s){
   const a=job(s)
   if(state.target!==a){state.assist=null;state.aimed=false}
   state.target=a;state.near=false;state.beam=false
   if(!a)return
   const d=Math.hypot(a[3]-player.x,a[5]-player.z)
   state.beam=a===steps[2]||a===missions[1]||a===missions[3]||a===missions[5]
   state.near=a===steps[2]||a===missions[3]||d<(a===steps[3]||a===exit?3.17:2.64)+perk(s,20)*.65
 }
 function complete(s,notify){
   const a=state.target
   if(!a||!state.near)return false
   if(a===exit)return false
   if(s.ops.stage<4){
     setStage(s)
     if(s.ops.stage===4&&s.launches===1)state.lift=3.62
     notify('done',['燃料芯在手 · 前往注入口','管线接通 · 瞄准火箭上的信标','航线确认 · 首航就绪','首航成功！磁力回收器已就绪'][s.ops.stage-1])
   }else{
     const result=finishJob(s)
     notify('done',result)
   }
   state.align=0;resolve(s);return true
 }
 function hit(s,n,damage,auto,notify,direct=false){
   if(!n||n.down>0)return
   n.hp-=damage
   if(n.hp>0)return
   if(!auto){state.combo=Math.min(100,state.combo+1);state.grace=3+perk(s,2)*1.5}
   const before=s.campaign?.recovered
   const values=harvest(s,n.kind,state.combo,auto,direct?n.i:null),got=before!==s.campaign?.recovered,col=got?0xffdb87:tones[n.kind]
   n.down=2.25+rand()*2.7
   n.o.visible=false
   if(!auto){
     const label=got?'锁定回收 +1':n.kind===3?'稀有物资':(['合金','燃料','科研'][n.kind]+' +'+values[n.kind])
     notify('hit',{pos:n.at.clone().project(cam),label,col,combo:state.combo})
   }
   for(let f=0;f<9;f++){
     const shard=fragments[index++%fragments.length];shard.o.position.copy(n.at)
     shard.speed.set(rand()-.5,rand()-.5,rand()-.5).multiplyScalar(8)
     shard.life=.47;shard.o.scale.setScalar(1);shard.o.visible=true;shard.o.material.color.set(col)
   }
 }
 function burst(s,notify){
   const c=s.campaign
   if(!perk(s,5)||c.pulse>0||s.ops.stage<4||earth(s)<=1)return false
   const list=nodes.filter(n=>n.down<=0&&delta.subVectors(n.at,cam.position).normalize().dot(cam.getWorldDirection(direction))>0)
   if(!list.length)return false
   for(const n of list)hit(s,n,1,false,notify)
   c.pulse=22;c.bursts++;state.heat=0;state.hot=false
   return true
 }
 function manage(s,dt,notify){
   if(s.ops?.stage===4){
     managed-=dt
     if(managed<=0){managed=1.78;const msg=foreman(s);if(msg)notify('manage',msg)}
   }
 }
 function update(s,dt,held,notify){
   const q=s.ops
   if(!q||s.ending||!earth(s))return
   if(state.photo)held=false
   state.lift=held?0:Math.max(0,state.lift-dt)
   state.t+=dt;const t=state.t
   resolve(s)
   const a=state.target
   if(!a&&q.stage===4&&q.jobWait>0){
     q.jobWait=Math.max(0,q.jobWait-dt)
     if(!q.jobWait)notify('job','接到现场呼叫 · '+job(s)?.[0])
   }
   const yaw=player.yaw,pitch=player.pitch
   origin.set(player.x,1.72+player.bob,player.z)
   forward.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch))
   const dot=pos=>delta.subVectors(pos,origin).normalize().dot(forward)
   selected=[];state.fire=false;state.aimed=false
   if(state.beam){
     targetPos.set(a[3],a[4],a[5])
     const aimed=state.near&&dot(targetPos)>Math.cos(a===steps[2]?.079:.145)
     state.aimed=aimed
     if(aimed&&held){
       state.fire=true;state.align+=dt*.8*(1+perk(s,19)*.3)
       selected.push(targetPos)
       if(state.align>=1){complete(s,notify);selected=[]}
     }else state.align=Math.max(0,state.align-dt*.43)
   }else state.align=0
   state.grace=Math.max(0,state.grace-dt)
   if(!state.grace)state.combo=0
   const salvage=q.stage>=4&&earth(s)>1
   if(salvage){
     let best=null,limit=Math.cos((.098+q.power*.023)*(1+perk(s,0)*.24))
     const candidates=[]
     for(const n of nodes){
       if(n.down>0){n.down-=dt;if(n.down<=0)spawn(n);else continue}
       const i=n.i
       n.at.copy(n.base);n.at.x+=.61*Math.sin(t*.52+i*7);n.at.y+=.37*Math.sin(t*.94+i*4.75)
       n.o.rotation.set(t*.43+i,t*.79+i*.21,.31*Math.sin(t+i))
       n.o.scale.setScalar(.68+.35*n.hp+.07*Math.sin(t*3+i))
       const angle=dot(n.at)
       if(angle>limit){best=n;limit=angle}
       candidates.push(n)
     }
     if(best)state.aimed=true
     state.focus=best?.i??-1
     if(!state.fire&&!state.hot&&held&&best){
       state.fire=true
       const oldCombo=state.combo
       const neighbors=candidates.sort((a,b)=>a.at.distanceToSquared(best.at)-b.at.distanceToSquared(best.at))
       for(const n of neighbors.slice(0,1+q.chain)){
         if(n.at.distanceTo(best.at)>5.85+q.chain+2*perk(s,3))break
         selected.push(n.at)
         hit(s,n,dt*(2.75+q.power*1.29)*(s.campaign?.coolant?1.85:1)*(n===best?1:.78),false,notify,n===best)
       }
       if(perk(s,4)&&Math.floor(oldCombo/6)<Math.floor(state.combo/6)){
         for(const other of neighbors.filter(n=>n.down<=0).slice(0,3))hit(s,other,1,false,notify)
       }
       state.heat=Math.min(1,state.heat+dt*(s.campaign?.coolant?0:1)*(.176-.013*q.power)*(1-.18*perk(s,1)))
       if(state.heat>=1)state.hot=true
     }else{
       state.heat=Math.max(0,state.heat-dt*(state.hot?.53:.43))
       if(state.heat<.08)state.hot=false
     }
     droneFlash-=dt;droneTime-=dt
     if(droneTime<=0&&q.drone){
       droneTime=3.48*(1-.18*perk(s,7));droneFlash=.38;remote=[]
       for(let i=0;i<q.drone&&candidates.length;i++){
         // Don't let a drone take a partially cut part or the current target.
         const choices=candidates.filter(n=>n!==best&&n.hp===1&&!n.down)
         if(!choices.length)break
         const n=choices[Math.floor(rand()*choices.length)]
         remote.push(n.at.clone());hit(s,n,1,true,notify)
       }
     }
   }else{state.heat=0;state.hot=false}
   for(const frag of fragments)if(frag.o.visible){
      frag.life-=dt;frag.o.position.addScaledVector(frag.speed,dt);frag.speed.multiplyScalar(Math.exp(-5*dt))
      // Clamped linear interpolation used to drag a shard through the
      // near plane on a slow frame. Shrink it before it reaches the visor.
      if(frag.life<.31)frag.o.position.lerp(origin,1-Math.exp(-9*Math.min(dt,.31-frag.life)))
      const d=frag.o.position.distanceTo(origin)
      frag.o.rotation.x+=dt*8;frag.o.rotation.z+=dt*16
      frag.o.scale.setScalar(Math.max(0,Math.min(1,frag.life*9,d*.42)))
      frag.o.visible=frag.life>0&&d>.58&&!state.photo&&!state.lift
   }
 }
 function draw(render,s,menu,t,cinema,settings){
   const q=s.ops
   groupOps.visible=!!q&&!menu&&!cinema&&!s.ending
   if(!groupOps.visible)return
   const salvage=q.stage>=4&&earth(s)>1
   updateDock(t,s,cam)
   state.photo=document.body.classList.contains('photo')
   const unobstructed=state.lift>0||state.photo
   const order=s.campaign&&!partsReady(s.campaign)&&!pending(s.campaign)
   nodes.forEach(n=>{
    n.o.visible=salvage&&!unobstructed&&n.down<=0
    const ring=rings[n.i]
    ring.visible=n.o.visible&&!!order&&!s.campaign.locks.includes(n.i)&&state.focus===n.i
    if(ring.visible){
      ring.position.copy(n.at);ring.quaternion.copy(cam.quaternion)
      ring.scale.setScalar(.88+n.hp*.32)
    }
   })
   robots.forEach((r,i)=>{
     r.visible=salvage&&!unobstructed&&q.drone>i
     if(!r.visible)return
     const phase=t*.33+i*tau/q.drone
     r.position.set(Math.sin(phase)*6.8,3.65+.53*Math.sin(phase*2),-5.8+Math.cos(phase)*1.84);r.rotation.z=.11*Math.cos(phase)
   })
   muzzle.set((.225+Math.max(-.15,Math.min(.093,(cam.aspect-1.5)*.162)))*1.14/cam.aspect,-.242,.7).unproject(cam)
   muzzle.sub(cam.position).normalize().multiplyScalar(1.12).add(cam.position)
   for(let i=0;i<6;i++)rays[i](i?selected[0]:muzzle,unobstructed?null:selected[i],t)
   for(let i=0;i<5;i++)rays[6+i](robots[i].position,!unobstructed&&droneFlash>0?remote[i]:null,t)
 }
 function hands(render,s,menu,t,cinema,settings){
   if(groupOps.visible&&!state.lift&&!state.photo&&earth(s)>1)drawHand(render,t,s.ops,state,player.bob,s.ops.stage===1||s.ops.battery,settings.still)
 }
 function aimPart(s){
   if(s.ops?.stage!==4||earth(s)<=1)return false
   const c=s.campaign,need=c&&!partsReady(c)&&!pending(c)
   origin.set(player.x,1.72+player.bob,player.z)
   cam.getWorldDirection(direction)
   const targets=nodes.filter(n=>n.down<=0&&(!need||!c.locks.includes(n.i)))
   const score=n=>delta.subVectors(n.at,origin).normalize().dot(direction)
   const best=targets.sort((a,b)=>score(b)-score(a))[0]
   if(!best)return false
   state.assist=null
   const v=delta.subVectors(best.at,origin)
   player.yaw=Math.atan2(-v.x,-v.z);player.pitch=Math.atan2(v.y,Math.hypot(v.x,v.z))
   state.lift=0;return true
 }
 return {state,draw,manage,hands,warm:drawHand?.warm,reset,update,complete,resolve,gps,pointGuide,followGuide,directionHint,burst,aimPart,nodes,robots}
}
