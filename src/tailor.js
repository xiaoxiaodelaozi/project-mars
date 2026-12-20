import * as T from 'three'
import {canvas,panel,group,cyl,box,solid,pipe,cable,soft,ink,steel,silver,tau} from './art.js'

const folds=new Map(),sewn=new Map()
const {sin,cos,pow,sign,abs}=Math
const curve=(x,k)=>sign(x)*pow(abs(x),k)
export function insulation(p,col,path,thickness=.006,rings=52,sides=44){
 const key=[path,thickness,rings,sides].join('|')
 if(!folds.has(key)){
   const pos=[],idx=[]
   for(let i=0;i<=rings;i++){
     const f=i/rings,h=path[0][0]+f*(path.at(-1)[0]-path[0][0])
     const next=Math.max(1,path.findIndex(pt=>pt[0]>=h-.00001))
     const start=path[next-1],end=path[next]
     const t=Math.min(1,(h-start[0])/(end[0]-start[0]))
     const lerp=k=>(1-t)*(start[k]||0)+t*(end[k]||0)
     const w=lerp(1),d=lerp(2),s=lerp(3)
     for(let j=0;j<sides;j++){
       const a=j*tau/sides
       const crease=f*31+1.61*sin(a*2+f*9)+.56*cos(a*4-f*6)
       const ridge=pow(.5+.5*sin(crease),4.)
       const bunch=.51*sin(a*5+sin(4*f))+.22*sin(f*48-a*6)+.23*sin(a*11+f*7)
       const shape=(.2+sin(crease)*.68-ridge*.56*abs(sin(a+f*6))+.92*bunch+.13*sin(a*9-85*f))*thickness*sin(Math.PI*f)**.39
       pos.push((w+shape)*curve(sin(a),.88),h+.005*sin(a*3+f*15)*sin(f*Math.PI),s+(d+shape)*curve(cos(a),.88))
       if(i>0){
        const k=(i-1)*sides+j,l=(i-1)*sides+(j+1)%sides
        idx.push(k,l,k+sides,l,l+sides,k+sides)
       }
     }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals()
   folds.set(key,geo)
 }
 solid(p,folds.get(key),col,0,0,0,1,1,1,false)
}
function tag(value,small){
 const key=value+small
 if(!sewn.has(key))sewn.set(key,canvas(512,256,(c,w,h)=>{
  c.fillStyle='#202932';c.fillRect(0,0,w,h)
  c.strokeStyle='#c8c4ad';c.lineWidth=6;c.strokeRect(10,9,w-20,h-18)
  c.setLineDash([5,7]);c.lineWidth=2;c.strokeRect(23,23,w-46,h-46);c.setLineDash([])
  c.fillStyle='#e5dac5';c.fillRect(41,43,10,164)
  c.font='bold 105px Bahnschrift,Arial,sans-serif';c.fillText(value,68,133,382)
  c.font='bold 40px monospace';c.fillStyle='#e3bc84';c.fillText(small,70,193,366)
 }))
 return sewn.get(key)
}
export function shoulderPatch(p,d){
 const mount=group(p,d*.027,.009,0)
 mount.rotation.y=d*Math.PI/2
 const o=panel(mount,0,0,.001,.104,.065,tag(d===1?'EVA 07':'07','EQUATOR OPS'))
 o.material.color.set(0xb6b1aa)
}
export function helmetGear(h){
 for(const d of [-1,1]){
   const side=group(h,d*.213,.002,.02)
   side.rotation.y=d*Math.PI/2
   for(let i=0;i<8;i++){
     const x=.038*sin(tau*i/8),y=.038*cos(tau*i/8)
     cyl(side,0x4d4e4d,x,y,0,.004,.006,.004,6).rotation.x=Math.PI/2
     box(side,0x202529,x,y,.003,.004,.001,.002).rotation.z=i
   }
   soft(side,ink,0,0,.002,.043,.029,.007,.003)
   panel(side,0,0,.006,.037,.021,tag('07','COM'))
   cable(h,ink,[[d*.163,-.011,-.045],[d*.182,-.045,-.091],[d*.134,-.111,-.113],[d*.09,-.161,-.117]],.008)
   cable(h,steel,[[d*.121,.106,.063],[d*.128,.133,.037],[d*.122,.144,-.02],[d*.102,.135,-.085],[d*.088,.072,-.147]],.004)
   soft(h,0x545657,d*.064,-.087,-.148,.081,.048,.031,.007).rotation.y=-d*.47
   for(let j=0;j<5;j++)box(h,ink,d*(.042+j*.012),-.086,-.171+.005*j,.005,.03,.009).rotation.y=-d*.47
   for(let j=0;j<4;j++){
    const y=-.047+.027*j
    box(h,0x44484b,d*.164,y,.098,.011,.016,.005)
   }
 }
}
export function harness(p){
 for(const d of [-1,1]){
   const strap=group(p,d*.164,1.28,.106)
   strap.rotation.z=-d*.3;strap.rotation.y=d*.61
   box(strap,0x30353a,0,0,.018,.066,.244,.025)
   for(const k of [-1,1]){
      box(strap,0x53504b,.019*k,0,.033,.004,.24,.002)
      box(strap,0xa6a090,.034*k,.01,.036,.009,.055,.011)
      box(strap,0xa6a090,0,.011+.027*k,.036,.073,.009,.011)
   }
   for(let j=0;j<12;j++)box(strap,0x737365,d*.028,-.109+j*.018,.034,.002,.01,.002)
   const z=[d*.164,1.094,.155],c=[d*.204,1.039,.133],end=[d*.166,1.125,-.24]
   const crv=new T.CatmullRomCurve3([z,c,[d*.249,1.012,-.021],[d*.231,1.088,-.166],end].map(a=>new T.Vector3(...a)))
   for(let j=0;j<31;j++){
     const pt=crv.getPointAt((j+1)/32),axis=crv.getTangentAt((j+1)/32)
     cyl(p,j<2||j>27?0x646664:0x2d3132,...pt.toArray(),.0208,.009,.0208,10).quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis)
   }
   const bracket=group(p,.148*d,1.216,-.35)
   soft(bracket,0x414449,0,0,0,.028,.323,.034,.006)
   for(let i=0;i<5;i++)box(bracket,0x747575,0,.128-i*.064,-.017,.021,.018,.011)
 }
}
