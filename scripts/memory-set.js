import * as T from 'three'
import {environment,maps} from '../src/materials.js'
import {sky,rng,landscape} from '../src/sky.js'
import {water} from '../src/estuary.js'
import {exhibit} from '../src/homecoming.js'
import {person} from '../src/crew.js'
import {railCity} from '../src/skyline.js'
import {launchSite} from '../src/vehicle.js'
import {group,box,soft,cyl,pipe,cable,batch,light,halo,steel,ink,black,edge,silver,white,rust,ice,cream,gold,tau} from '../src/art.js'

const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
renderer.setSize(1780,630)
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.04
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const ctx=document.createElement('canvas');ctx.width=890;ctx.height=315
const c=ctx.getContext('2d')
const look=[
 [[1.8,1.36,5.45],[-.84,1.69,-2.62],31,0],
 [[-4.9,1.24,5.21],[.78,2.04,0],33,.07],
 [[-.67,1.31,3.2],[-1.91,2.62,-4.8],38,.94],
 [[-.61,2.68,4.29],[.33,2.51,1.41],36,.03],
 [[5.41,3.21,6.8],[-1.72,2.86,-.45],37,.32],
 [[-.91,1.61,6.33],[-.86,1.66,-.18],35,.02],
 [[2.19,11.3,3.28],[1.91,11.09,-10.38],47,.87],
 [[-7.3,6.56,-4.28],[-5.84,8.05,-46.23],45,.46]
]
const rand=rng(551)
function safetyRail(p,w=7.2){
 for(let j=0;j<=8;j++){
   const x=(j-4)*w/4
   box(p,steel,x,.54,0,.084,1.11,.122)
   box(p,0xb28349,x,1.09,0,.116,.065,.155)
 }
 for(const y of [.4,.74,1.04])pipe(p,y>1?gold:silver,[-w,y,0],[w,y,0],.038)
}
function foghorn(p,x,y,z,scale=1){
 const tower=group(p,x,y,z)
 tower.scale.setScalar(scale)
 cyl(tower,ink,0,2.46,0,.68,5,.48,32)
 for(let j=1;j<6;j++){
   const r=.718-j*.041
   cyl(tower,j%2?rust:0xd1bd9c,0,j*.72,0,r,.72,r-.041,32)
 }
 cyl(tower,steel,0,4.53,0,.97,.21,.97,32)
 cyl(tower,0xffb356,0,5.16,0,.43,.91,.43,16,true)
 for(let j=0;j<10;j++){
   const section=group(tower);section.rotation.y=j*tau/10
   cyl(section,ink,0,5.17,.52,.043,1.09)
   box(section,steel,0,4.94,.91,.63,.05,.06)
   box(section,ink,0,4.76,.91,.05,.43,.05)
 }
 cyl(tower,ink,0,5.98,0,.81,.71,.03,32)
 light(tower,0,5.27,.5,0xffbd56,.21)
}
window.prepare=async()=>{await Promise.all(Object.values(maps).map(tex=>tex.image?.decode?.()||new Promise(ok=>{let f=setInterval(()=>{if(tex.image?.width){clearInterval(f);ok()}},16)})))}
window.capture=(i)=>{
 const scene=new T.Scene(),root=group(scene),stuff=group(root)
 const [eye,at,fov,night]=look[i]
 const cam=new T.PerspectiveCamera(fov,1780/630,.03,1600)
 cam.position.set(...eye);cam.lookAt(...at)
 const worldSky=sky(scene)
 const rocks=landscape(root,false)
 const grade=[night,i===4?.57:0,i===5?.39:0,i===2?1:i===6?.32:0]
 worldSky(cam,i*5.2,.12,0,grade,false)
 environment(scene,.39)
 const sun=new T.DirectionalLight(i===2?0x96dfff:0xffb561,3.73-1.68*night)
 sun.position.set(-6,9,-19)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-13,right:13,bottom:-13,top:13,near:.1,far:90})
 sun.shadow.normalBias=.013;sun.shadow.bias=-.0001
 scene.add(sun,new T.HemisphereLight(0xb8d9ff,0x6a554b,1.03))
 const fill=new T.DirectionalLight(0xcce8ff,1.3);fill.position.set(5,6,7);scene.add(fill)
 scene.fog=new T.FogExp2(i===2?0x325586:i===6?0x304057:i===5?0x99a7bb:0xcf9971,.0071)
 if(i!==7)water(scene,-1.63)(i,night)
 if(i===0||i===2||i===7){
   if(i===7){
    const draw=launchSite(root);draw(0,null,.67,false)
    box(stuff,ink,-5,4.84,-5,46,.51,12)
    foghorn(stuff,-14,-7.1,-29,2.14)
    const rail=group(stuff,-5,5.07,-11);safetyRail(rail,23)
    const a=person(scene,0)
    a.g.position.set(-4.47,5.13,-9.37);a.g.rotation.y=-2.92
    return finish()
   }
   box(stuff,steel,0,-.338,-.28,16,.669,4.84)
   const rail=group(stuff,0,.03,-2.63);safetyRail(rail)
   for(let j=0;j<10;j++){
      const x=6.5-j*1.41
      box(stuff,edge,x,.014,-.31,1.4,.038,4.68)
      box(stuff,cream,x,.052,-1.971,1.16,.023,.061,true)
   }
   if(i===0){
    foghorn(stuff,-6,-1.91,-15,1.44)
    const passenger=person(scene,0)
    passenger.g.position.set(1.27,.053,1.59);passenger.g.rotation.y=-2.45;passenger.pose(14,false,false,0,-.13)
    for(let j=0;j<3;j++)box(stuff,ink,-2,-.31,-5-j*2.2,.12,1.11,.13)
    for(let k=0;k<3;k++){
     const crane=group(stuff,-14-k*5,-1.6,-24+2*k)
     box(crane,steel,0,3.17,0,.63,8.41,.89)
     pipe(crane,ink,[-3.1,6.62,0],[4.54,7.51,0],.25)
     pipe(crane,rust,[.05,8.14,.09],[4.51,7.51,0],.054)
     pipe(crane,rust,[2.12,7.31,0],[2.12,2.36,0],.038)
    }
   }else{
    for(const m of rocks)m.color.set(0x98b6df)
    const traveller=person(scene,1)
    traveller.g.position.set(.68,.041,.51);traveller.g.rotation.y=-2.71;traveller.pose(4,false,false,0,.25)
    for(let k=0;k<5;k++){
      const q=group(stuff,-6+k*1.54,-1.46,-37-k*6)
      const h=5+rand()*7
      cyl(q,silver,0,.23,0,.54,.6)
      cyl(q,steel,0,h/2,0,.19,h,.06)
      for(const side of [-1,1])pipe(q,edge,[0,h*.79,0],[side*.87,0,0],.05)
      light(q,0,h+.09,0,rust,.084)
      if(k>0)cable(q,black,[[-1.55,h*.86,6],[-.86,h*.75,3],[0,h*.86,0]],.034)
    }
   }
 }else if(i===6){
   railCity(scene,376,d=>[.077*d])(.94,true)
   const span=group(stuff,0,8,-101)
   span.rotation.y=.19
   box(span,steel,0,-1.02,0,7,.9,222)
   for(const d of [-1,1]){
     box(span,edge,d*1.63,-.48,0,.19,.32,221)
     box(span,steel,d*3,-.26,0,.21,1.21,221)
     for(let j=-24;j<=24;j++){
      box(span,cream,d*2.84,-.18,j*4.4,.15,.16,1.16,true)
      box(span,ink,0,-.55,j*4.4,5.46,.21,.37)
     }
   }
   const train=group(span,0,.249,84)
   soft(train,silver,0,1.1,0,3.97,3.17,15,.82)
   soft(train,ink,0,1.34,7.32,3.65,1.43,.38,.31)
   box(train,rust,0,.54,7.42,3.31,.175,.13)
   for(const d of [-1,1])light(train,1.19*d,.64,7.56,cream,.22)
 }else{
   box(stuff,steel,0,-.21,0,19,.41,17)
   const deck=group(stuff,0,.03,-4.87);safetyRail(deck)
   const tick=exhibit(stuff,i,1,rng(i*2));tick?.(.4)
   if(i===3)for(const d of [-1,1])for(let j=-3;j<3;j++){
    const x=j*2.97
    pipe(stuff,ink,[x,0,d*3.67],[x,5,d*3.67],.037)
    pipe(stuff,silver,[x,5,d*3.67],[x,6,0],.054)
   }
   if(i===1){
     const a=person(root,i);a.g.position.set(i===1?-2.9:3.07,.025,.853);a.g.rotation.y=-2.96;a.pose(3,false,false,0,-.2)
   }
   if(i===5)foghorn(stuff,7,-2,-19,1.19)
 }
 return finish()
 function finish(){
  batch(stuff)
  renderer.render(scene,cam)
  c.drawImage(renderer.domElement,0,0,890,315)
  const a=ctx.toDataURL('image/webp',.87)
  scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})
  return a
 }
}
