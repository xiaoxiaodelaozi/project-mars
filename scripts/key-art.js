import {environment,maps} from '../src/materials.js'
import * as T from 'three'
import {vessel} from '../src/vehicle.js'
import {group,halo,cream} from '../src/art.js'
import {planets} from '../src/planets.js'
import {rng} from '../src/sky.js'
// Poster camera uses the in-game rocket geometry, planets and hull materials.
const renderer=new T.WebGLRenderer({canvas:document.querySelector('#ship'),antialias:true,alpha:true,preserveDrawingBuffer:true})
let loaded=false
T.DefaultLoadingManager.onLoad=()=>{loaded=true}
window.loaded=()=>loaded&&Object.values(maps).every(tex=>tex.image?.width)
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.15
function paint(id){
 const W=innerWidth,H=innerHeight,vert=H>W,header=id.includes('header'),hero=id==='library-hero',small=id==='small'
 const bg=document.querySelector('#back')
 bg.width=W;bg.height=H
 renderer.setSize(W,H,false)
 const c=bg.getContext('2d'),scene=new T.Scene(),cam=new T.OrthographicCamera(0,W,H,0,1,20000)
 environment(scene,.39)
 cam.position.z=7500
 const amb=new T.HemisphereLight(0xffe6da,0x6388bc,1.24),sun=new T.DirectionalLight(0xffebc9,3.13),edge=new T.DirectionalLight(0x60b8ff,2.08)
 sun.position.set(-82,69,40);edge.position.set(33,5,-41)
 scene.add(amb,sun,edge)
 const r=rng(505)
 const sky=c.createLinearGradient(0,0,W*.35,H)
 sky.addColorStop(0,'#020d21');sky.addColorStop(.48,'#091730');sky.addColorStop(1,'#624056')
 c.fillStyle=sky;c.fillRect(0,0,W,H)
 function glow(x,y,size,color){
   const g=c.createRadialGradient(x,y,0,x,y,size)
   g.addColorStop(0,color);g.addColorStop(1,'transparent')
   c.fillStyle=g;c.fillRect(x-size,y-size,size*2,size*2)
 }
 glow(W*.73,H*.68,H*.72,'#eb7945')
 glow(W*.12,H*.92,H*.62,'#257f9e')
 c.globalCompositeOperation='lighter'
 for(let i=0;i<300;i++){
   const x=r()*W,y=H*(.9-x/W*.87)+(r()-.5)*H*.48
   glow(x,y,(.016+r()*.16)*H,i%5?'rgba(61,79,167,.056)':'rgba(210,75,66,.069)')
 }
 for(let i=0;i<W*H/208;i++){
  const x=r()*W,y=r()*H,a=r()**3*.65,s=H*(.00035+.00115*r()**4)
  c.fillStyle='rgba(255,245,225,'+a+')';c.beginPath();c.arc(x,y,s,0,7);c.fill()
  if(r()>.988)glow(x,y,.011*H,'rgba(129,202,253,.28)')
 }
 c.globalCompositeOperation='source-over'
 const body=planets(scene)
 const mars=body(true),earth=body(false)
 const radius=(vert?.347:hero?.52:.477)*H
 mars.position.set(W*(vert?.84:hero?.69:.894),H*(vert?.332:.63),-1900)
 mars.rotation.set(.087,.51,.614);mars.scale.setScalar(radius)
 const R=H*(vert?1.81:3.38)
 earth.position.set(W*(vert?-.46:hero?.18:.04),H*(vert?.235:.227)-R,-2500)
 earth.scale.setScalar(R);earth.rotation.set(-.39,.58,.96)
 const lead=vert?[.36,.183,.453,.55]:hero?[.394,.116,.585,.91]:[.621,.163,.53,.88]
 const craft=(x,y,angle,len,big=false)=>{
   const g=group(scene,x*W,y*H,big?250:-710)
   const scale=len*H/29.1
   g.rotation.z=-angle;g.scale.setScalar(scale)
   const root=group(g)
   root.rotation.x=-.184;root.rotation.y=.41
   const ship=vessel(root)
   ship(big?3:0,.485,2,false)
   halo(g,0,-6,.61,0xf3852e,11,.6)
   if(big){
     for(const d of [-1,1])halo(g,d*3.21,-3,.13,0xff8b2b,6,.55)
     halo(g,0,0,2,0xffc05c,24,1.38)
   }
 }
 for(const [x,y,rot,size] of vert?[[.17,.43,.48,.173],[.73,.14,.58,.14],[.042,.338,.452,.079]]:hero?[[.318,.39,.55,.21],[.666,.25,.74,.23],[.776,.6,.59,.123]]:[[.51,.236,.46,.201],[.9,.214,.61,.197],[.45,.207,.367,.108],[.978,.35,.61,.104]])craft(x,y,rot,size)
 craft(...lead,true)
 const flare=halo(scene,lead[0]*W,lead[1]*H+H*.018,141,0xffad50,H*.91,.94)
 flare.scale.y*=.051
 halo(scene,lead[0]*W,lead[1]*H+H*.01,260,0xffe189,H*.34,.84)
 const h=H*.193;
 halo(scene,W*.29,h,-1986,0xffbc64,H*.43,1.33)
 halo(scene,W*.29,h,-1980,cream,H*.12,1.13)
 renderer.render(scene,cam)
 document.body.className=id+(vert?' vertical':'')
 const mark=document.querySelector('#brand')
 mark.style.width=vert?'86%':small?'53%':header?'46%':'47%'
 mark.style.top=vert?'15.8%':'43%';mark.style.left=vert?'7%':'5.2%'
 mark.hidden=['library-hero','page-background','event-header'].includes(id)
 scene.traverse(o=>{if(o.isMesh||o.isSprite){o.geometry.dispose();o.material.dispose()}})
}
window.paint=paint
