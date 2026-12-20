import * as T from 'three'
import {group,box,pipe,cyl,batch,canvas,steel,edge,black,gold,ink,white,rust,silver,cream,ice} from './art.js'
import {rng} from './sky.js'
import {zRoad,xRoad} from './response.js'

// The navigation mesh is also the street plan. Lane paint, gutters and
// repair patches are asymmetric so turns remain legible through fog.
function asphalt(){
 const rand=rng(765)
 const tex=canvas(1024,1024,(c,w,h)=>{
   const image=c.createImageData(w,h),a=image.data
   for(let i=0;i<a.length;i+=4){
      const p=Math.floor(rand()*36+rand()*18)+36
      a[i]=p;a[i+1]=p+4;a[i+2]=p+10;a[i+3]=255
   }
   c.putImageData(image,0,0)
   for(let i=0;i<76;i++){
      const x=w*rand(),y=h*rand(),size=15+212*rand()
      c.fillStyle=i%2?'#191e2a31':'#777d812e'
      c.fillRect(x,y,size,size*rand())
   }
   for(let i=0;i<46;i++){
     let x=w*rand(),y=h*rand()
     c.beginPath();c.moveTo(x,y)
     for(let p=0;p<13;p++){x+=12*(rand()-.5)+3;y+=25*(rand()-.48);c.lineTo(x,y)}
     c.strokeStyle='#15192095';c.lineWidth=1+rand()*2.6;c.stroke()
   }
   for(const x of [1,2,6,7,13,15,19,20]){
     c.fillStyle='#09141626';c.fillRect(x*w/22,0,w/32,h)
   }
 })
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(15,15)
 const mat=new T.MeshStandardMaterial({map:tex,metalness:.09,roughness:.69,bumpMap:tex,bumpScale:.06})
 return mat
}
function facade(row,x,z,w,depth,h,hue,rand){
 const g=group(row,x,0,z)
 box(g,hue,0,h/2,0,w,h,depth)
 box(g,ink,0,1.57,0,w+.18,3.14,depth+.18)
 for(const d of [-1,1]){
   const wall=group(g,0,0,d*depth*.5);wall.rotation.y=d===1?0:Math.PI
   box(wall,edge,0,1.72,.31,w*.68,3.42,.32)
   box(wall,black,0,1.42,.57,w*.6,2.86,.15)
   for(let i=0;i<3;i++)box(wall,rust,i*2-2,1.19,.8,.12,2.36,.13)
   box(wall,silver,0,3.53,.79,w*.94,.36,2.6)
   box(wall,cream,0,3.31,1.83,w*.7,.072,.11,true)
 }
 for(let y=5;y<h-1;y+=3.19){
   for(const d of [-1,1]){
      box(g,ink,0,y,depth*d*.5,w-.88,1.98,.22)
      box(g,ink,w*d*.5,y,0,.21,1.91,depth-.65)
      box(g,steel,0,y-1.21,0,w+.77,.18,depth+.77)
      for(let j=-2;j<=2;j++){
        const on=rand()<.31
        box(g,on?(rand()<.62?cream:ice):0x324968,j*w*.19,y,depth*d*.5+d*.113,w*.124,1.62,.09,on)
      }
      for(let j=-2;j<=2;j++){
       const on=rand()<.32
       box(g,on?cream:0x243552,w*d*.5+d*.112,y,j*depth*.19,.11,1.58,depth*.157,on)
      }
   }
 }
 for(const d of [-1,1]){
    box(g,hue,w*.36*d,h*.56,0,.48,h*.89,depth+.95)
    box(g,steel,w*.49*d,h*.5,depth*.365,.51,h+.39,.66)
    box(g,gold,w*.5*d,3.63,depth*.365,.57,.96,.72)
 }
 box(g,edge,0,h,0,w+1.18,.48,depth+1.19)
 for(let k=0;k<4;k++){
   const x=rand()*w*.73-w*.365,z=rand()*depth*.71-depth*.355
   box(g,steel,x,h+.69,z,2.31,1.65,2.35)
   box(g,black,x,h+1.53,z,1.91,.11,2)
 }
 const antenna=h+5+rand()*11
 box(g,steel,2,antenna-6,0,.16,12,.16);box(g,0xff4f21,2,antenna,0,.23,.4,.23,true)
}
function lamps(g,x,z,side){
 const d=group(g,x,0,z)
 box(d,ink,0,5.2,0,.23,10.4,.26)
 box(d,rust,0,1.62,0,.52,3.23,.49)
 for(let k=0;k<3;k++)box(d,k%2?gold:ink,0,1.61+k*.48,0,.55,.24,.52)
 pipe(d,steel,[0,7.24,0],[side*3,10.2,0],.109)
 box(d,ink,side*2.27,10.36,0,4.87,.28,.61)
 box(d,cream,side*3.59,10.18,0,2.1,.16,.47,true)
 box(d,d.position.x>0?rust:ice,0,4.13,.18,.74,1.04,.116,true)
}
export function streets(scene){
 const rand=rng(4673),earth=group(scene),tarmac=asphalt()
 const plane=new T.Mesh(new T.PlaneGeometry(399,399),tarmac)
 plane.rotation.x=-Math.PI*.5;plane.position.z=-57;plane.receiveShadow=true;scene.add(plane)
 const district=group(earth)
 const colors=[0x667580,0x997f6f,0x9f907e,0x84878b,0x766765,0x495969,0x7e8583]
 const color=()=>colors[Math.floor(rand()*colors.length)]
 for(const d of [-1,1]){
   for(let j=0;j<zRoad.length-1;j++){
     const z=(zRoad[j]+zRoad[j+1])/2,len=zRoad[j]-zRoad[j+1]-24.1,x=d*26
     const plot=group(district,x,0,z)
     box(plot,0x504f4d,0,.175,0,28,.36,len)
     box(plot,silver,0,.194,0,28.2,.3,len+.26)
     box(plot,0x665e54,0,.32,0,27.83,.11,len-.05)
     if((j===1&&d===1)||j===3&&d===-1){
       for(let k=0;k<5;k++){
         const xx=7*Math.sin(k*13),zz=(k-2)*4.32
         box(plot,k%2?steel:rust,xx,1.57,zz,10.4,2.58,2.84)
         for(let b=-5;b<=5;b++)box(plot,ink,xx+b*.86,1.57,zz,.09,2.6,2.87)
       }
       facade(plot,1,0,12,16,10,color(),rand)
     }else for(const e of [-1,1])facade(plot,0,e*(len*.24),23,len*.407,7+rand()*17,color(),rand)
     for(const e of [-1,1]){
       lamps(plot,e*12.3,-len*.38,e)
       lamps(plot,e*12.3,len*.38,e)
       for(let k=0;k<3;k++){
         const d=group(plot,e*13.42,.23,(k-1)*4.01)
         box(d,ink,0,.66,0,.44,1.36,.48)
         box(d,gold,0,1.31,0,.46,.31,.49,true)
       }
     }
   }
   for(let j=0;j<12;j++){
      const wall=group(district,91*d,0,78-j*23)
      const small=j%3===0
      facade(wall,0,0,22,19,small?11:20+rand()*38,color(),rand)
   }
   for(let i=0;i<38;i++){
     const x=d*(91+rand()*78),z=rand()*348-230,h=9+rand()*82
     box(district,color(),x,h/2,z,14,h,20)
     box(district,ink,x,h*.65,z,14.35,3,20.3)
     box(district,rand()<.5?rust:ice,x,h*.65+1.1,z,14.39,.52,20.37,true)
   }
 }
 for(const z of zRoad){
   for(let i=0;i<2;i++){
     const x=(xRoad[i]+xRoad[i+1])/2
     for(const k of [-1,1]){
       box(earth,white,x,.016,z+k*10.64,29,.024,.21)
       box(earth,gold,x,.018,z+k*.25,29,.024,.17)
       for(let j=-4;j<=4;j++)box(earth,white,x+j*3.28,.017,z+k*5.31,1.67,.021,.21)
     }
   }
 }
 for(const x of xRoad){
   for(let j=0;j<zRoad.length-1;j++){
     const z=(zRoad[j]+zRoad[j+1])/2
     for(const d of [-1,1]){
       box(earth,gold,x+d*.21,.018,z,.14,.027,31)
       box(earth,white,x+d*10.51,.018,z,.22,.026,37)
       for(let k=-4;k<=4;k++)box(earth,white,x+5.1*d,.019,z+k*4,.19,.027,2.22)
       for(let k=-7;k<=7;k++)box(earth,0xdaced0,x+k*1.38,.023,z+d*15.65,.73,.026,2.57)
     }
   }
   for(let i=0;i<8;i++)box(earth,gold,x,.019,59+i*3,.22,.031,2)
 }
 for(const d of [-1,1]){
   box(district,ink,d*65.7,.34,-54,1,.68,295)
   for(let i=0;i<66;i++){
     box(district,i%2?white:rust,d*65.7,.82,85-i*4.3,1,.31,4.17)
     box(district,i%2?cream:gold,d*65.7,.97,85-i*4.3,.11,.29,.52,true)
   }
   for(const z of [88,-198]){
     box(district,steel,0,.61,z,131,1.25,.81)
     for(let i=-14;i<=14;i++)box(district,i%2?gold:ink,i*4.51,1.25,z,4.51,.5,.99)
   }
 }
 const span=group(district,0,0,-142)
 for(const d of [-1,1]){
   box(span,0x787e81,13*d,6,0,1.64,12,4.54)
   box(span,black,13*d,4,0,2.04,3.8,4.7)
   for(let j=-5;j<=5;j++)pipe(span,0x6c7880,[j*6,12,d*2.45],[j*6+3,15,d*2.45],.14)
   for(const h of [12,15])box(span,silver,0,h,d*2.45,68,.27,.36)
 }
 box(span,steel,0,11.62,0,69,1.03,6)
 box(span,ink,0,10.06,2.66,16,3.14,.24)
 for(let i=-5;i<=5;i++)box(span,ice,i*1.38,11.05,2.91,1,.12,.1,true)
 batch(earth)
 return i=>{tarmac.roughness=[.56,.78,.48,.38,.63,.4,.33,.55][i];tarmac.color.set([0xfffaff,0xffcab6,0xc3d6fa,0xc6d9f4,0xe2d5cd,0xf1f8ff,0xf8f0ff,0xffdccb][i])}
}
