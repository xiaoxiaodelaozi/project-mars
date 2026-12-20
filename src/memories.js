import * as T from 'three'
import {solid,group,box,cyl,pipe,ball,cable,steel,edge,ink,rust,gold,white,silver,cream,tau} from './art.js'

const petal=new Map()
function leafShape(blade){
 if(petal.has(blade))return petal.get(blade)
 const p=[],uv=[],index=[]
 const rows=blade?11:7
 for(let j=0;j<=rows;j++){
  const v=j/rows
  const width=(.025+Math.sin(Math.PI*v)**.65)*(blade?.71+.7*(1-v):1.21*v+.4)
  for(let k=0;k<5;k++){
    const u=k*.5-1
    p.push(u*width,v,.22*Math.sin(v*3.36)-.13*v*v+.112*u*u*Math.sin(v*3.14)+.047*v*Math.sin(v*12+u*3.1))
    if(j<rows&&k<4){
      const a=j*5+k
      index.push(a,a+1,a+5,a+1,a+6,a+5,a,a+5,a+1,a+1,a+5,a+6)
    }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(index.slice().filter((x,i)=>i%12<6));geo.computeVertexNormals();geo.setIndex(index)
 petal.set(blade,geo)
 return geo
}
export function leaves(parent,h,rand){
 const main=group(parent)
 for(let j=0;j<7;j++){
  const a=j*2.38+rand()*.31,v=(.17+j*.082)*h
  const stalk=group(main,0,v,0);stalk.rotation.y=a
  const q=group(stalk,.016,.05,.086);q.rotation.x=.89+rand()*.67
  const w=.119+.061*rand()
  const color=[0x53712f,0x738235,0x456936,0x3f6123][j%4]
  solid(q,leafShape(true),color,0,0,0,w,w*3.18,.47,false)
  pipe(stalk,0x6b8027,[0,-.026,0],[.016,.076,.122],.012)
  cable(q,0x8e9032,[[0,0,0],[0,w*1.27,.09],[.008,w*2.51,.021]],.005)
 }
}
export function sunflower(stem,h,rand){
 const disk=group(stem,0,h,.075)
 disk.rotation.set((rand()-.5)*.64,(rand()-.5)*1.38,(rand()-.5)*.46)
 disk.scale.setScalar(.68+.31*rand())
 ball(disk,0x3a2816,0,0,.026,.217,.217,.061)
 for(let j=0;j<48;j++){
   const a=tau*j/48
   const leaf=group(disk,.158*Math.sin(a),.158*Math.cos(a),.026);leaf.rotation.z=-a
   const c=[0xfaac1e,0xfabb1c,0xf08d16,0xee8014][j%4]
   const p=solid(leaf,leafShape(false),c,0,0,0,.043,.24+rand()*.113,.26,false)
   p.rotation.x=(rand()-.5)*.77+.011
   p.rotation.y=rand()*.41;p.rotation.z=rand()*.27
 }
 for(let i=0;i<120;i++){
   const r=.0177*Math.sqrt(i),a=i*2.4
   cyl(disk,i%3===0?0x57331c:0x875120,Math.sin(a)*r,Math.cos(a)*r,.085-r*r*.68,.012,.016,.016,5).rotation.x=1.57
 }
}
function piece(p,color,points,depth=.02){
 const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
 const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false})
 return solid(p,geo,color,0,0,-depth*.5,1,1,1,false)
}
export function sailboat(g){
 piece(g,0xc6c5b8,[[-.77,-.073],[.55,-.086],[.99,.218],[.32,.139],[-.997,.157]],.47)
 piece(g,0x313d48,[[-.986,.193],[.11,.142],[1.006,.224],[.939,.161],[.12,.099],[-.978,.137]],.497)
 box(g,white,-.29,.203,0,.58,.172,.34)
 box(g,ink,-.286,.231,0,.49,.069,.354)
 cyl(g,edge,0,1.11,0,.026,1.89,.012,9)
 pipe(g,steel,[.099,.481,0],[-.868,.503,0],.016)
 piece(g,cream,[[-.05,.523],[-.04,1.974],[-.326,1.625],[-.641,1.017],[-.83,.548]])
 piece(g,0xc74727,[[.063,.438],[.063,1.782],[.889,.366]])
 for(const d of [-1,1]){
  pipe(g,ink,[d*.97,.18,0],[0,1.989,0],.007)
  pipe(g,silver,[d*.67,.161,-.21],[0,1.93,-.06],.006)
 }
 piece(g,0xe05b27,[[.011,2.023],[.018,1.91],[-.32,1.964]])
}
