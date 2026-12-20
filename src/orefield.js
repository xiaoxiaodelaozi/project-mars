import {fabricator} from './fabricator.js'
import * as T from 'three'
import {drillPattern,terrainSites,veins} from './mining.js'
import {outcrop,basalt} from './geology.js'
import {group,cyl,box,ball,pipe,batch,ice,cream,edge,silver,rust,gold,ink,steel,white,black,halo,light,tau} from './art.js'
import {rng} from './sky.js'
import {person} from './crew.js'
const V=T.Vector3
function rock(p,detail,size,x,y,z,mat,seed){
 const q=new T.Mesh(outcrop(detail,seed),mat)
 q.scale.set(...size);q.position.set(x,y,z);p.add(q)
 return q
}
function crystals(g,j,color,random){
 const c=new T.Color(color)
 for(let a=0;a<5;a++){
   const obj=group(g,random()*.39-.2,random()*.3-.14,0)
   obj.rotation.set(random()*.75,random()*2,-.71+random()*1.42)
   const h=.51*random()+.39
   cyl(obj,a%2?color:0xd89752,0,0,0,.124,h,.084,6)
   cyl(obj,color,0,h*.5,0,.102,h*.5,.006,6,true)
   cyl(obj,white,0,h*.3,0,.098,.032,.098,6,true)
 }
 return halo(g,0,.035,.38,color,2.68,.75)
}
function ruins(g,key){
 const post=group(g)
 if(key===0||key===1){
   for(let n=0;n<6;n++){
    const p=group(g,Math.sin(n)*3,0,Math.cos(n)*2.4)
    p.rotation.z=.63*Math.cos(n*2)
    cyl(p,key===1?0x67d8f7:rust,0,1.7,0,.98,5,.49,6)
    cyl(p,key===1?ice:gold,0,4.59,0,.5,.97,.03,6,true)
   }
 }else if(key===6){
    const hull=group(post);hull.rotation.set(-.68,.44,1.29)
    cyl(hull,0x857f73,0,0,0,2.67,14,2.54,20)
    cyl(hull,white,0,7,0,2.53,6,.39,20)
    for(let i=-6;i<=6;i+=3)cyl(hull,i===3?rust:steel,0,i,0,2.72,.59,2.72,20)
    for(let n=0;n<7;n++){
      const q=group(hull);q.rotation.y=n*tau/7
      box(q,ink,0,0,2.64,.073,13,.18)
      box(q,ink,0,-5,2.67,1.49,1.73,.22)
    }
 }else{
    box(post,0x918080,0,1,0,9.54,5.5,6.45)
    box(post,steel,0,2.69,0,9.61,.86,6.56)
    for(let y=0;y<3;y++)for(let i=-3;i<=3;i++){
      box(post,i%3===0?ice:ink,i*1.26,y*1.86-.95,3.35,.98,1.03,.34,i%3===0)
    }
    box(post,ink,0,.98,3.61,2.65,3.53,1.61)
    box(post,rust,0,1.33,4.43,1.85,2.73,.33)
    box(post,ice,0,2.84,4.61,2.48,.21,.16,true)
    if(key===2||key===5){
      ball(post,silver,0,3.66,0,3.13,3.14,3.05)
      const dish=group(post,0,6.46,0);dish.rotation.z=.76
      cyl(dish,edge,0,.68,0,.36,1.07,2.03,20)
      pipe(dish,black,[0,0,0],[0,2.47,0],.061)
    }
    if(key===4){
      for(let i=0;i<7;i++){
        const p=group(g,-9+i*4,0,-7-i%3*3)
        const h=6+Math.cos(i*81)*5+2
        box(p,steel,0,h*.37,0,3.6,h,4.21)
        for(let k=0;k<h*.73;k+=1.68)box(p,ink,0,k,2.09,3.66,.72,.36)
      }
    }
 }
}
export function orefield(scene,cam,hill){
 const random=rng(860),veinMat=basalt(0x986652),pieces=[],people=[]
 const deposits=terrainSites.map(([x,z],i)=>{
   const g=group(scene,x,hill(x,z),z)
   const mining=i<veins.length,bonus=i===3||i===5
   const lightColor=mining?bonus?ice:0xfac752:0x7deede
   const seam=[]
   if(mining){
     rock(g,6,[3.92,2.84,1.86],0,1.74,-2.29,veinMat,13+i)
     for(let j=0;j<5;j++)rock(g,3,[1.14,1.74,1.12],(j-2)*1.57,.68,-.86,veinMat,i+j*.42)
     for(const [j,[tx,ty]] of drillPattern.entries()){
       const q=group(g,tx,2.67+ty,.19)
       rock(q,2,[.72,.66,.55],0,-.247,-.49,veinMat,j+i)
       const crystalsGroup=group(q)
       const shine=crystals(crystalsGroup,j,bonus?ice:j===5?0x79fff3:gold,random)
       batch(crystalsGroup,false)
       seam.push({object:crystalsGroup,shine})
     }
   }else{
     const k=i-veins.length
     ruins(g,k)
     if(k===3||k===5){
       const p=person(g,k);p.g.position.set(2.67,.5,5.25);people.push({p,k})
     }
   }
   const mast=group(g,4.23,-.1,-.28)
   for(const d of [-1,1]){
     pipe(mast,steel,[d*.35,0,0],[d*.09,7,0],.097)
     pipe(mast,steel,[d*.15,3,-.01],[-d*.09,5.2,0],.054)
   }
   box(mast,ink,0,6.79,0,1.54,1.43,.53)
   box(mast,lightColor,0,6.86,0,1.07,.9,.59,true)
   const lamp=halo(mast,0,7,.23,lightColor,6,.97)
   batch(g,false)
   return {g,mast,seam,lamp}
 })
 const laser=new T.Mesh(new T.CylinderGeometry(.024,.049,1,7),new T.MeshBasicMaterial({color:0x9efdfb}))
 const spark=halo(scene,0,0,0,0x80ffff,1.64,1.1)
 const start=new V(),end=new V(),delta=new V(),up=new V(0,1,0)
 scene.add(laser)
 for(let i=0;i<14;i++){
   const q=new T.Mesh(new T.BoxGeometry(.039,.093,.054),new T.MeshBasicMaterial({color:i%3?0xffc547:0xfff9de}))
   scene.add(q);pieces.push(q)
 }
 const aim=new V()
 let inspect
 return (f,t,s,still)=>{
   const d=f.drill
   if(d?.receipt&&!inspect)inspect=fabricator(cam)
   inspect?.(d,t,still)
   deposits.forEach(({g,mast,seam,lamp},i)=>{
     g.visible=!d||d.vein===i
     if(!g.visible)return
     mast.visible=!d&&!(i>=veins.length&&s.campaign.city.finds.includes(i-veins.length))
     lamp.material.opacity=.79+.28*Math.sin(t*4+i)
     seam.forEach(({object,shine},j)=>{
       object.visible=!d||j>=d.hit
       shine.material.opacity=d&&d.hit===j?.98:.28
     })
   })
   for(const {p,k} of people){p.g.visible=!s.campaign.city.finds.includes(k);if(p.g.visible)p.pose(t*1.47,false,true,0)}
   const active=!!d?.laser
   laser.visible=spark.visible=active
   for(const item of pieces)item.visible=active
   if(!d)return
   const [x,z]=veins[d.vein],y=hill(x,z)
   cam.position.set(x,y+2.67,z+7.41);cam.rotation.set(0,0,0)
   cam.fov=2*Math.atan(Math.max(2.27,3.28/cam.aspect)/7.04)*180/Math.PI
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
   const locate=(u,v)=>{aim.set(x+u,y+2.67+v,z+.37).project(cam);return [aim.x*.5+.5,.5-aim.y*.5]}
   d.aim=locate(d.x,d.y)
   d.target=d.hit>=6?null:locate(...drillPattern[d.hit])
   if(active){
     start.set(.26,-.19,-.76).applyQuaternion(cam.quaternion).add(cam.position)
     end.set(x+d.x,y+2.67+d.y,z+.37)
     laser.position.copy(start).lerp(end,.5)
     laser.quaternion.setFromUnitVectors(up,delta.subVectors(end,start).normalize())
     laser.scale.y=start.distanceTo(end);spark.position.copy(end);spark.material.opacity=.72+Math.sin(t*89)*.33
     pieces.forEach((o,i)=>{
       const h=(t*2.73+i*.2168)%1
       o.position.set(end.x+Math.sin(i*17)*h*.73,end.y+h*(1.7-h*2.4),end.z+h*.66)
       o.rotation.z=t*2.48+i;o.scale.setScalar(1-h*.8)
     })
   }
 }
}
