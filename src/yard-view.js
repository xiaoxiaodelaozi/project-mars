import * as T from 'three'
import {group,box,cyl,soft,ball,pipe,batch,textPanel,halo,steel,white,black,rust,ice,ink,silver,gold,edge,cream,tau} from './art.js'
import {transferHub} from './space-hub.js'
export const berth=new T.Vector3(0,0,-29.97)
function relic(p){
 const g=group(p)
 const spin=group(g)
 box(spin,steel,0,0,0,1.421,1.27,1.09)
 for(const d of [-1,1]){
   box(spin,0xc89b46,0,d*.53,0,1.46,.24,1.18)
   box(spin,edge,0,d*.36,.59,1.39,.11,.12)
   box(spin,white,d*2.27,0,0,3.04,.17,.21)
   for(let i=0;i<3;i++){
     const q=group(spin,d*(1.46+i*1.16),0,0)
     q.rotation.x=d*.27
     box(q,silver,0,0,0,1.11,2.07,.096)
     for(let j=-3;j<=3;j++)box(q,0x1b3968,0,j*.281,0,1.06,.257,.134)
     box(q,gold,0,0,0,.024,1.97,.159)
   }
 }
 cyl(spin,silver,0,.86,0,.17,.84,.11)
 cyl(spin,white,0,1.38,0,.24,.39,.86,32)
 cyl(spin,black,0,1.61,0,.79,.12,.79)
 cyl(spin,gold,0,1.85,0,.077,.55)
 box(spin,gold,0,-.93,0,.57,.59,.55)
 for(let j=0;j<5;j++)box(spin,black,0,-.15+.083*j,.57,.84,.035,.083)
 box(spin,cream,0,-.24,.62,.51,.083,.09,true)
 halo(spin,.46,.54,.71,rust,2.76,.87)
 batch(spin,false)
 return {g,spin}
}
function freighter(p){
 const g=group(p),spin=group(g)
 cyl(spin,silver,0,0,0,1.35,4.31,1.35,16).rotation.x=tau/4
 for(const d of [-1,1]){
   for(let i=0;i<8;i++){
     const a=group(spin)
     a.rotation.z=tau*i/8
     box(a,i%2?edge:white,0,1.24,d*.98,1.01,.16,1.78)
     box(a,d===1?rust:steel,0,1.37,1.64*d,1.07,.18,.38)
     box(a,silver,0,1.49,1.76*d,.78,.14,.11)
     box(a,ice,0,1.52,d*1.38,.39,.087,.091,true)
   }
   cyl(spin,black,0,0,d*2.19,1.23,.24,1.23,24).rotation.x=tau/4
   cyl(spin,steel,0,0,d*2.34,.96,.23,.87,24).rotation.x=tau/4
 }
 box(spin,ink,0,0,2.51,1.72,.58,.14)
 textPanel(spin,0,.012,2.59,1.53,.44,'CARGO   /   07')
 for(const d of [-1,1])box(spin,gold,d*.29,-.39,2.49,.47,.099,.094,true)
 halo(spin,0,1.4,1.39,ice,3,.89)
 batch(spin,false)
 return {g,spin}
}
function repairTool(hub){
 const g=group(hub,0,0,3.012),frame=group(g)
 cyl(frame,black,0,0,.016,1.09,.112,1.09,40).rotation.x=tau*.25
 cyl(frame,steel,0,0,.061,.237,.131,.237,16).rotation.x=tau*.25
 box(frame,cream,0,1.115,.061,.054,.24,.184,true)
 box(frame,ice,0,1.215,.07,.17,.059,.17,true)
 for(const d of [-1,1]){
   pipe(frame,ice,[.014*d,1.015,.225],[.128*d,1.126,.225],.026,true)
   box(frame,gold,.119*d,.014,.171,.031,.168,.051,true)
 }
 const rings=[]
 for(let j=0;j<3;j++){
   const r=.907-j*.27,q=group(g,0,0,.116+.03*j),body=group(q)
   for(let i=0;i<24;i++){
     const p=group(body);p.rotation.z=i*tau/24
     box(p,(i%3===0?steel:edge),0,r,0,.246*r,.227,.109)
     if(i%3===0){
       box(p,white,0,r+.051,.061,.026,.083,.013)
       cyl(p,ink,0,r-.038,.058,.023,.014,.023,8).rotation.x=tau*.25
     }
   }
   box(body,ink,0,r,.067,.162,.238,.031)
   box(body,silver,0,r-.12,.063,.19,.033,.013)
   const mat=new T.MeshBasicMaterial({color:0xff932a})
   const tab=new T.Mesh(new T.BoxGeometry(.12,.209,.065),mat)
   tab.position.set(0,r,.089);q.add(tab)
   const outline=new T.Mesh(new T.TorusGeometry(r+.122,.009,6,80),mat)
   outline.position.z=.097;q.add(outline)
   rings.push({q,mat,outline})
   batch(body,false)
 }
 batch(frame,false)
 return function display(r){
   g.visible=!!r
   if(!r)return
   for(let i=0;i<3;i++){
     const ring=rings[i]
     ring.q.rotation.z=-r.angle[i]
     const current=i===r.index
     ring.mat.color.set(i<r.index||!r.slots[i]?ice:current?r.alarm>0?0xff3a18:0xff9a27:0x805139)
     ring.outline.visible=i<=r.index
   }
 }
}
export function yardView(scene){
 const hub=transferHub(scene),sat=relic(scene),load=freighter(scene)
 hub.g.position.set(0,0,-33)
 const repair=repairTool(hub.g)
 const cable=new T.Mesh(new T.CylinderGeometry(.024,.024,1,8),new T.MeshBasicMaterial({color:0xffd792}))
 scene.add(cable)
 const up=new T.Vector3(0,1,0),anchor=new T.Vector3(),delta=new T.Vector3()
 return function draw(f,s,cam,t){
   hub.g.visible=f.yard
   cable.visible=sat.g.visible=load.g.visible=false
   if(!f.yard)return
   repair(f.mount)
   hub.update(t,s.campaign.orbital.built,Math.min(1,Math.max(0,1-f.extension/2.7)))
   if(f.phase===1)return
   const asset=f.phase===2?load:sat
   asset.g.visible=true
   asset.g.position.copy(f.payload)
   asset.spin.rotation.set(.15*Math.sin(t),f.tow?f.yaw:f.phase===2?-.6:t*.51,.29*Math.cos(t*.73))
   if(f.tow){
     cable.visible=true
     anchor.set(.263,-.216,-.48).applyQuaternion(cam.quaternion).add(cam.position)
     cable.position.copy(anchor).lerp(f.payload,.5)
     cable.scale.y=anchor.distanceTo(f.payload)
     cable.quaternion.setFromUnitVectors(up,delta.subVectors(f.payload,anchor).normalize())
   }
 }
}
