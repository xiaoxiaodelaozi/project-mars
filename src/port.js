import {distantPort} from './skyline.js'
import {range} from './rigging.js'
import * as T from 'three'
import {group,box,cyl,ball,pipe,batch,light,halo,steel,ink,black,edge,silver,white,rust,gold,ice,cream,tau,stripe} from './art.js'
import {rng} from './sky.js'
function stack(p,x,z,h){
 const g=group(p,x,-11,z)
 cyl(g,steel,0,h/2,0,1.3,h,.7)
 for(let j=0;j<4;j++)cyl(g,j%2?white:rust,0,h-1.1*j,0,.91,1.1)
 cyl(g,ink,0,h+.28,0,.92,.21)
 light(g,0,h+.65,0,0xff3c19,.125)
}
function tower(p,x,z,h,r=1){
 const g=group(p,x,-10,z)
 const n=Math.ceil(h/4),dy=h/n
 for(let j=0;j<4;j++){
  const q=group(g);q.rotation.y=j*tau/4
  pipe(q,ink,[-r,0,r],[-r,h,r],.12)
  for(let i=0;i<n;i++){
    const m=r*(i%2?1:-1)
    pipe(q,steel,[-m,i*dy,r],[m,(i+1)*dy,r],.075)
    box(q,ink,0,i*dy,r,r*2,.12,.12)
  }
 }
 box(g,ink,0,h,0,r*2.54,.35,r*2.54)
 cyl(g,edge,0,h+2,0,.1,4,.054)
 light(g,0,h+4,0,0xff4122,.148)
 return g
}
export function port(p){
 const r=rng(872),root=group(p)
 box(root,0x2d3030,0,-12.4,0,760,1,760)
 const skyline=distantPort(p)
 for(let i=0;i<90;i++){
   const a=i*tau/90,d=48+r()*56
   if(a>2.79&&a<3.49)continue
   const g=group(root,d*Math.sin(a),-11.83,d*Math.cos(a));g.rotation.y=a+Math.PI
   const h=3+r()*6,w=5+r()*9
   box(g,i%3?edge:ink,0,h/2,0,w,h,9)
   box(g,steel,0,h,0,w+.3,.46,9.4)
   box(g,silver,0,h+.58,0,w*.6,1,5)
   box(g,rust,0,h-1.3,4.54,w,.54,.26)
   for(let j=0;j<5;j++){
     box(g,ink,(j-2)*w*.181,h-2.26,4.55,w*.149,.94,.16)
     box(g,i%2?ice:cream,(j-2)*w*.181,h-2.22,4.66,w*.123,.36,.15,true)
   }
   if(i%4===0)cyl(g,silver,0,h+2.62,0,1.23,4.5,1.23)
 }
 for(const side of [-1,1]){
   for(let i=0;i<3;i++){
    const farm=group(root,side*(16+6.48*i),-11.9,-34-4*i)
    const h=8.6+(i%2)*2
    cyl(farm,silver,0,h/2,0,3,h,3,28)
    ball(farm,white,0,h,0,3,1.24,3)
    for(const j of [1.1,2,5,h-.78,h])cyl(farm,j===5?rust:steel,0,j,0,3.05,j===5?1.12:.16,3.05,28)
    cyl(farm,ink,0,h+1.32,0,.46,.32)
    for(let j=-1;j<2;j++)pipe(farm,j===0?rust:edge,[j*.49,0,3.1],[j*.49,h,3.1],.096)
   }
   const rail=group(root,side*7,-8,-31);rail.rotation.y=side*.19
   box(rail,steel,0,0,0,4,.63,74)
   for(let i=-8;i<9;i++){
    box(rail,ink,0,-2,i*4,1,4,1)
    for(const j of [-1,1]){
     box(rail,cream,j*1.86,.42,i*4,.16,.14,.75,true)
     box(rail,rust,j*1.86,.36,i*4,.21,.15,4)
    }
   }
   for(let i=0;i<4;i++){
    pipe(root,i%2?rust:silver,[side*(9+i*1.3),-7,12],[side*(9+i*1.3),-7,-44],.59)
    for(let j=-8;j<3;j++)box(root,ink,side*(9+i*1.3),-7,j*5,1.34,1.34,.32)
   }
   for(let i=0;i<3;i++)stack(root,side*(33+i*3),-63-i*4,16+i*3)
   tower(root,side*19,-58,18+side*4,1.3)
   tower(root,side*36,-32,24,1.4)
   tower(root,side*46,17,25,1.4)
   tower(root,side*14,37,29,1.4)
   // Large floodlight masts framing the launch site
   const mast=tower(root,side*13.2,-18.5,17,.61)
   mast.rotation.y=-side*.33
   box(mast,ink,0,17.72,0,3.43,1.72,.48)
   for(let i=-2;i<=2;i++)for(const j of [-1,1]){
     box(mast,white,i*.643,17.73+j*.34,.252,.57,.61,.08)
     box(mast,cream,i*.643,17.73+j*.34,.303,.43,.49,.06,true)
   }
   const bloom=halo(mast,0,17.72,.43,0xffcf8c,8,.42);bloom.scale.y=4
 }
 // Elevated intercity viaduct
 for(const z of [-87,55]){
  box(root,steel,0,-3.8,z,290,1.48,5)
  box(root,rust,0,-3.3,z+2.58,290,.21,.31)
  for(let i=-15;i<=15;i++){
   box(root,steel,i*9,-8,z,1.66,9,3.73)
   box(root,cream,i*9,-3.27,z+2.8,4,.14,.12,true)
  }
 }
 batch(root,false)
 range(p)
 const moving=[]
 for(const z of [-87,55]){
   const train=group(p,0,-2.2,z)
   for(let j=0;j<8;j++){
     const x=j*7.5
     box(train,silver,x,0,0,7.31,1.85,2.6)
     for(const a of [-1,1]){
       box(train,ink,x,.22,1.32*a,7.33,.81,.15)
       for(let k=-2;k<3;k++)box(train,cream,x+k*1.34,.2,1.43*a,1.11,.55,.11,true)
     }
   }
   moving.push(batch(train,false))
 }
 const rotors=[]
 for(let i=0;i<9;i++){
   const x=i<5?-86+i*9:(i-2)*13,z=i<5?-94+i*4:42,h=10+r()*11
   const base=group(p,x,h,z);cyl(base,white,0,-(h+12)/2,0,.89,h+12,.42)
   const rot=group(base,0,0,1);rotors.push(rot)
   for(let j=0;j<3;j++){
     const blade=group(rot);blade.rotation.z=j*tau/3
     cyl(blade,white,0,5,0,.58,9,.1,6)
     cyl(blade,rust,0,9.57,0,.15,.91,.08,6)
   }
   ball(rot,ink,0,0,0,1);batch(rot,false);batch(base,false)
 }
 const fleets=[]
 for(let i=0;i<6;i++){
   const o=group(p,[-33,45,-57,74,-25,28][i],-9,-82-i*5)
   cyl(o,white,0,7,0,1.03,14);cyl(o,rust,0,15.5,0,1.03,3,.045)
   cyl(o,ink,0,3,0,1.08,2)
   cyl(o,cream,0,-5,0,.18,10,1,12,true)
   halo(o,0,-1,0,0xff7422,15,1);fleets.push(batch(o,false))
 }
 return (t,tier,night)=>{
   skyline(night)
   moving.forEach((o,i)=>o.position.x=((t*7+i*120)%320-188)*(i?1:-1))
   rotors.forEach((o,i)=>o.rotation.z=t*.34+i*5)
   fleets.forEach((o,i)=>{o.visible=tier>=i+2;o.position.y=-10+Math.pow((t+i*4.7)%27,2)*.29})
 }
}
