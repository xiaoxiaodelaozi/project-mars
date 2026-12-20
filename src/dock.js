import * as T from 'three'
import {group,box,cyl,ball,pipe,soft,cable,batch,panel,textPanel,canvas,halo,light,steel,ink,black,edge,silver,white,rust,gold,ice,cream,tau,stripe} from './art.js'
import {canister} from './equipment.js'
import {job,missions} from './ops.js'
import {person} from './crew.js'
export {person}
const {sin,cos}=Math
function rails(p,x,z,len,a){
 const r=group(p,x,0,z);r.rotation.y=a
 box(r,ink,0,.072,0,len,.152,.23)
 for(const y of [.44,.85,1.14])pipe(r,y>1?gold:edge,[-len/2,y,0],[len/2,y,0],.051)
 for(let i=0;i<=len;i+=2){
   const u=i-len/2
   box(r,steel,u,.61,0,.14,1.22,.14)
   box(r,ice,u,.19,0,.24,.08,.31,true)
 }
}
export function dock(parent){
 const g=group(parent),staticPort=group(g)
 const rack=group(staticPort,4.1,0,1.1);rack.rotation.y=-1.73
 soft(rack,ink,0,.4,0,2,.8,.81,.06)
 soft(rack,rust,0,.71,0,2.07,.24,.88)
 for(let i=-1;i<=1;i++){
   cyl(rack,black,i*.59,.88,0,.278,.12)
   box(rack,cream,i*.6,.657,.453,.41,.044,.05,true)
 }
 for(const d of [-1,1]){
   box(rack,steel,d*.963,1.44,-.28,.12,1.68,.161)
   box(rack,gold,d*.963,1.434,-.187,.069,1.19,.032,true)
   const cell=canister(rack);cell.position.set(d*.59,.927,0)
 }
 box(rack,black,0,2.15,-.244,2.16,.44,.201)
 textPanel(rack,0,2.15,-.135,1.94,.34,'补给   /   FUEL')
 stripe(rack,0,.425,.422,1.75,.123,13)
 const cell=canister(rack);cell.position.y=.913
 const port=group(staticPort,1.73,0,-3.8)
 soft(port,steel,0,.463,0,1.12,.91,.85)
 soft(port,ink,0,.82,0,1.25,.19,.88)
 cyl(port,rust,0,.98,0,.36,.21)
 cyl(port,black,0,1.07,0,.275,.09)
 stripe(port,0,.32,.44,.96,.121,7)
 textPanel(port,0,.608,.439,.95,.22,'注入  /  IN')
 for(let i=0;i<2;i++){
    cable(port,black,[[.51,.61,.15-i*.3],[.97,.35,.11-i*.3],[1.19,.12,-.26-i*.3],[1.56,.12,-1],[1.67,-.23,-1.6],[1.67,-5,-2.7]],.099)
 }
 const filled=canister(port);filled.position.y=.97;filled.scale.setScalar(.62)
 const online=group(port,0,0,0)
 box(online,ice,0,.831,.453,.72,.032,.05,true)
 halo(online,0,1.14,0,ice,1.26,.55);batch(online)
 // Footbridge to the evacuation train
 box(staticPort,steel,0,-.42,14.5,6.23,.82,7.1)
 box(staticPort,steel,0,-.62,22.5,14,1.21,9.1)
 for(let i=0;i<16;i++){
   const z=11.5+i,w=z>18?13.9:6.09
   box(staticPort,i%2?0x384352:0x435064,0,0,z,w,.06,.957)
   for(const d of [-1,1]){
    box(staticPort,gold,d*2.29,.04,z,.14,.024,.91)
    box(staticPort,cream,d*2.53,.046,z,.065,.018,.62,true)
    if(i%2===1)box(staticPort,silver,d*.291,.048,z,.66,.021,.12).rotation.y=.48*d
   }
 }
 for(const side of [-1,1]){
   rails(staticPort,side*3.06,14.51,7,Math.PI/2)
   rails(staticPort,side*5.01,18,4,0)
   rails(staticPort,side*7,22.5,9,Math.PI/2)
   for(let i=0;i<3;i++){
    const post=group(staticPort,side*3,.02,12.5+i*2.5)
    box(post,ink,0,2.15,0,.25,4.33,.31)
    box(post,rust,0,1.74,0,.29,.5,.34)
    box(post,ice,-side*.13,2.9,0,.021,1.61,.16,true)
    pipe(post,steel,[0,3.4,0],[-side*.91,4.23,0],.148)
    box(post,steel,-side*1.52,4.25,0,3.02,.33,.35)
    box(post,cream,-side*1.57,4.08,0,1.46,.07,.15,true)
   }
 }
 const train=group(staticPort,0,0,28.83)
 soft(train,silver,0,1.35,0,23,3.51,3.28,.53)
 box(train,ink,0,1.79,-1.632,22.36,1.42,.12)
 box(train,rust,0,.64,-1.634,22.27,.36,.088)
 for(let i=-6;i<=6;i++)if(i){
   soft(train,0x336580,i*1.63,1.83,-1.7,1.25,.84,.112,.046)
   box(train,cream,i*1.63,2.1,-1.766,1.064,.068,.06,true)
 }
 box(train,ink,0,1.39,-1.83,2.78,2.8,.39)
 for(const side of [-1,1]){
   box(train,edge,side*.622,1.3,-2.11,1.19,2.6,.13)
   box(train,ink,side*.622,1.61,-2.189,.87,.83,.04)
   box(train,ice,side*1.26,1.42,-2.113,.086,2.54,.166,true)
 }
 box(train,black,0,3.42,-1.54,6.88,.93,.33)
 textPanel(train,0,3.43,-1.713,5.89,.85,'03  接驳站  /  TRANSIT').rotation.y=Math.PI
 // Damaged machinery
 const vent=group(staticPort,-8.8,0,2.15)
 cyl(vent,steel,0,.64,0,.467,1.25)
 for(const y of [.12,.74,1.25])cyl(vent,rust,0,y,0,.5,.12)
 cyl(vent,ink,0,1.41,0,.24,.34)
 cyl(vent,silver,0,1.598,0,.34,.09)
 const aerial=group(staticPort,9.4,1.1,4)
 cyl(aerial,steel,0,.57,0,.15,1.16)
 cyl(aerial,rust,0,1.64,0,.062,1.06,.032)
 ball(aerial,white,0,.72,0,.39,.39,.39)
 light(aerial,0,2.23,0,0xff5135,.067)
 batch(staticPort)
 const battery=canister(g);battery.position.set(4.5,.44,21.1)
 const crowd=Array.from({length:7},(_,i)=>person(g,i)),rescue=person(g,1)
 const seat=group(g)
 soft(seat,0x4c544f,0,.209,0,.755,.397,.524,.052)
 soft(seat,ink,0,.36,0,.784,.05,.57,.009)
 soft(seat,0x97713d,0,.415,0,.787,.072,.579,.022)
 for(const d of [-1,1]){
   box(seat,steel,d*.271,.209,0,.057,.391,.539)
   for(const k of [-1,1])box(seat,ink,d*.306,.077,k*.208,.155,.095,.135)
   box(seat,silver,d*.28,.322,-.296,.078,.095,.032)
 }
 stripe(seat,0,.235,.279,.357,.069,7)
 batch(seat)
 const cradle=seat.clone(true);g.add(cradle);cradle.position.set(4.5,.033,21.1)
 const probe=group(g,-12,7.8,-16)
 ball(probe,ice,0,0,0,.38,.38,.38,true);halo(probe,0,0,0,ice,5,.82)
 for(const side of [-1,1]){
   box(probe,steel,side*1,0,0,1.03,.6,.14)
   box(probe,ice,side*1,0,.08,.96,.026,.03,true)
 }
 batch(probe,false)
 const sparks=Array.from({length:14},()=>halo(g,0,0,0,rust,.72))
 const leak=Array.from({length:9},()=>halo(g,0,0,0,0xe1f5ff,1.8,.61))
 return (t,s,camera)=>{
   const q=s.ops;g.visible=!!q
   if(!q)return
   const active=job(s)
   cell.visible=q.stage===0;filled.visible=online.visible=q.stage>=2
   battery.visible=cradle.visible=active===missions[2]
   probe.visible=active===missions[3];probe.rotation.z=t*.91
   rescue.g.visible=seat.visible=active===missions[0]||active===missions[4]
   if(rescue.g.visible){
    seat.position.set(active[3],.034,active[5]+.098)
    rescue.g.position.set(active[3],.065,active[5]);rescue.g.rotation.y=Math.PI;rescue.pose(t*2.68,true,true)
   }
   for(const [i,npc] of crowd.entries()){
    const z=26.62-(t*1.03+i*3.7)%24
    npc.g.position.set((i%2===0?1:-1)*(1.85+.096*sin(t+i)),.04,z)
    npc.g.visible=s.mars<8199999999&&z>6.46&&(!camera||camera.position.z>3||Math.abs(Math.sin(camera.rotation.y/2))>.26)
    if(!npc.g.visible)continue
    npc.g.rotation.y=Math.PI;npc.pose(t*4.86+i,false,false,.91)
   }
   for(const [i,o] of sparks.entries()){
     o.visible=active===missions[1]||active===missions[5]
     if(!o.visible)continue
     const k=(t*.91+i*.176)%1
     o.position.set(active[3]+cos(i*22)*k,active[4]+.31+2.48*k-3*k*k,active[5]+sin(i*22)*k)
     o.scale.setScalar(.08+.32*(1-k));o.material.opacity=1-k
   }
   for(const [i,o] of leak.entries()){
    o.visible=active===missions[1]
    if(!o.visible)continue
    const k=(t*.65+i*.116)%1
    o.position.set(-8.8+.42*k,1.67+k*1.67,2.15+k*.5*sin(i));o.scale.setScalar(.64+1.5*k);o.material.opacity=(1-k)*.69
   }
 }
}
