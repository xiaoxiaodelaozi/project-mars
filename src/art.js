import {hardware} from './materials.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export const steel=0x384759,ink=0x111e2c,black=0x090f18,edge=0x668297,silver=0xbacadb,white=0xeeeae1,rust=0xd84b1c,gold=0xeea436,ice=0x82e9fd,cream=0xffe5ae
export const tau=Math.PI*2
const V=T.Vector3, cache=new Map()
function cached(key,f){if(!cache.has(key))cache.set(key,f());return cache.get(key)}
export function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
const lit=hardware('machine'),cloth=hardware('suit'),tool=hardware('tool')
export function finishAssembly(o,type){o.traverse(m=>{if(m.material===lit)m.material=type==='suit'?cloth:tool});return o}
const emit=new T.MeshBasicMaterial({vertexColors:true})
export function solid(p,g,c,x,y,z,w,h,d,l){
 const q=new T.Mesh(g,l?emit:lit);q.position.set(x,y,z);q.scale.set(w,h,d);q.userData.tint=c;p.add(q);return q
}
export function box(p,c,x,y,z,w,h,d,l=false){
 return solid(p,cached('box',()=>new T.BoxGeometry()),c,x,y,z,w,h,d,l)
}
export function soft(p,c,x,y,z,w,h,d,r=.04,l=false){
 return solid(p,cached('r'+[w,h,d,r],()=>new RoundedBoxGeometry(w,h,d,2,r)),c,x,y,z,1,1,1,l)
}
export function cyl(p,c,x,y,z,r,h,top=r,s=16,l=false){
 const ratio=top/r
 return solid(p,cached('c'+[s,ratio],()=>new T.CylinderGeometry(ratio,1,1,s)),c,x,y,z,r,h,r,l)
}
export function ball(p,c,x,y,z,w,h=w,d=w,l=false){
 return solid(p,cached('b',()=>new T.SphereGeometry(1,28,20)),c,x,y,z,w,h,d,l)
}
export function pipe(p,c,a,b,r=.04,l=false,s=8){
 const begin=new V(...a),end=new V(...b),mid=begin.clone().lerp(end,.5)
 const o=cyl(p,c,...mid.toArray(),r,begin.distanceTo(end),r,s,l)
 o.quaternion.setFromUnitVectors(new V(0,1,0),end.sub(begin).normalize());return o
}
export function cable(p,c,points,r){
 const pts=new T.CatmullRomCurve3(points.map(a=>new V(...a)))
 return solid(p,new T.TubeGeometry(pts,points.length*4,r,6,false),c,0,0,0,1,1,1,false)
}
// Collapse a static assembly into two GPU draws. Retain displays and moving parts.
export function batch(root,shadow=true){
 root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert(),matrix=new T.Matrix4(),norm=new T.Matrix3(),v=new V(),col=new T.Color()
 for(const mat of [lit,emit]){
   const items=[];let size=0,num=0
   root.traverse(o=>{
     if(o.material===mat&&o.userData.tint!=null){
       items.push(o);size+=o.geometry.attributes.position.count;num+=o.geometry.index?.count||o.geometry.attributes.position.count
     }
   })
   if(!items.length)continue
   const pos=new Float32Array(size*3),nrm=new Float32Array(size*3),color=new Float32Array(size*3),index=new (size>=65535?Uint32Array:Uint16Array)(num)
   let start=0,ii=0
   for(const o of items){
     const g=o.geometry,a=g.attributes.position,b=g.attributes.normal
     matrix.multiplyMatrices(inv,o.matrixWorld);norm.getNormalMatrix(matrix);col.set(o.userData.tint)
     for(let j=0;j<a.count;j++){
       const k=(j+start)*3
       v.fromBufferAttribute(a,j).applyMatrix4(matrix).toArray(pos,k)
       v.fromBufferAttribute(b,j).applyNormalMatrix(norm).toArray(nrm,k)
       col.toArray(color,k)
     }
     const first=ii
     if(g.index){for(const x of g.index.array)index[ii++]=x+start}
     else for(let j=0;j<a.count;j++)index[ii++]=j+start
     // A reflected part needs the opposite face winding after flattening.
     if(matrix.determinant()<0)for(let j=first;j<ii;j+=3){
        const a=index[j];index[j]=index[j+2];index[j+2]=a
     }
     start+=a.count;o.removeFromParent()
   }
   const geo=new T.BufferGeometry()
   for(const [name,data] of Object.entries({position:pos,normal:nrm,color}))geo.setAttribute(name,new T.BufferAttribute(data,3))
   geo.setIndex(new T.BufferAttribute(index,1))
   const obj=new T.Mesh(geo,mat);obj.castShadow=obj.receiveShadow=mat===lit&&shadow;root.add(obj)
 }
 const empty=[]
 root.traverse(o=>{if(o!==root&&o.isGroup&&!o.children.length&&!o.name)empty.push(o)})
 for(const o of empty)o.removeFromParent()
 return root
}
export function canvas(w,h,draw){
 const cv=document.createElement('canvas');cv.width=w;cv.height=h
 draw(cv.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 return tex
}
export function panel(p,x,y,z,w,h,tex,alpha=false){
 const obj=new T.Mesh(cached('plane',()=>new T.PlaneGeometry()),new T.MeshBasicMaterial({map:tex,transparent:alpha,depthWrite:!alpha,polygonOffset:true,polygonOffsetFactor:-1}))
 obj.position.set(x,y,z);obj.scale.set(w,h,1);p.add(obj);return obj
}
export function textPanel(p,x,y,z,w,h,txt,color='#fff'){
 const tex=cached('t'+txt+color,()=>canvas(768,160,(c,W,H)=>{
   c.font='bold 115px Bahnschrift, Microsoft YaHei, sans-serif';c.textBaseline='middle';c.fillStyle=color;c.textAlign='center';c.fillText(txt,W/2,H/2+5,W-8)
 }))
 return panel(p,x,y,z,w,h,tex,true)
}
export function halo(p,x,y,z,c,size,intensity=.6){
 const tex=cached('halo',()=>canvas(128,128,ctx=>{
   const g=ctx.createRadialGradient(64,64,0,64,64,64)
   for(const [t,a] of [[0,1],[.07,.74],[.23,.28],[.55,.07],[1,0]])g.addColorStop(t,'rgba(255,255,255,'+a+')')
   ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 }))
 const o=new T.Sprite(new T.SpriteMaterial({map:tex,blending:T.AdditiveBlending,color:c,opacity:intensity,transparent:true,depthWrite:false,fog:false}))
 o.position.set(x,y,z);o.scale.set(size,size,1);p.add(o);return o
}
export function light(p,x,y,z,c,r=.05){
 ball(p,c,x,y,z,r,r,r,true);return halo(p,x,y,z,c,r*16)
}
export function stripe(p,x,y,z,w,h,n=10){
 box(p,black,x,y,z,w,h,.025)
 for(let i=0;i<n;i++)box(p,gold,x+w*((i+.5)/n-.5),y,z+.015,w/n*.46,h*1.08,.012).rotation.z=-.42
}
