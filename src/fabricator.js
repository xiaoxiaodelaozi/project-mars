import * as T from 'three'
import {group,box,cyl,pipe,soft,halo,batch,textPanel,tau,ink,edge,steel,white,black,ice,silver,rust,gold} from './art.js'
const {sin,cos,min,max}=Math
const ease=t=>{const x=min(1,max(0,t));return x*x*(3-2*x)}
// A spindle and two jaws on the rover's sample arm. All motion follows the
// live drill state. Leaving the survey immediately stows the assembly.
export function fabricator(camera){
 const root=group(camera,0,0,-2.45)
 const base=group(root),spindle=group(root),bell=group(spindle),clamp=group(spindle)
 soft(base,black,0,-1.034,0,2.12,.237,1.32,.083)
 soft(base,steel,0,-.94,0,2.26,.126,1.35,.051)
 box(base,ink,0,-.919,.69,1.38,.163,.067)
 textPanel(base,0,-.92,.727,1.14,.123,'M A R S   /   0 7','#dff9ff')
 const guides=[]
 for(const side of [-1,1]){
   const jaw=group(root)
   guides.push({jaw,side})
   soft(base,edge,side*.87,-.867,0,.36,.224,1.22,.045)
   for(let i=0;i<5;i++)box(base,i===3?gold:ice,side*(.8+.037*i),-.866,.616,.017,.068,.044,true)
   pipe(base,steel,[side*.77,-1,0],[side*1.46,-2.07,.77],.143,false,16)
   pipe(base,silver,[side*.74,-.94,.22],[side*1.24,-1.89,1.16],.053,false,10)
   box(jaw,ink,0,-.705,0,.21,.44,.31)
   soft(jaw,rust,0,-.464,0,.21,.47,.32,.049)
   soft(jaw,silver,-side*.126,-.325,0,.34,.19,.35,.03)
   box(jaw,black,-side*.32,-.325,0,.075,.151,.25)
   for(let j=-1;j<=1;j++)box(jaw,ice,j*.043,-.511,.17,.018,.088,.022,true)
   batch(jaw,false)
 }
 cyl(base,ink,0,-.791,0,.624,.157,.624,48)
 cyl(base,silver,0,-.722,0,.612,.066,.612,48)
 cyl(base,black,0,-.661,0,.49,.093,.47,40)
 batch(base,false)
 cyl(clamp,steel,0,-.426,0,.345,.396,.262,32)
 cyl(clamp,silver,0,-.591,0,.409,.08,.41,40)
 cyl(clamp,black,0,-.232,0,.279,.114,.22,40)
 const copper=0xb86337
 const section=[[.201,-.19],[.206,-.078],[.231,-.01],[.31,.082],[.432,.24],[.515,.412],[.562,.584],[.597,.73]]
 const lathe=(path,color,brightness=0)=>{
   const geometry=new T.LatheGeometry(path.map(([x,y])=>new T.Vector2(x,y)),64)
   const mat=new T.MeshStandardMaterial({side:T.DoubleSide,color,roughness:.41,metalness:.72,emissive:0xff4406,emissiveIntensity:brightness})
   const obj=new T.Mesh(geometry,mat);bell.add(obj);return obj
 }
 lathe(section,0x817262)
 const lining=lathe(section.map(([x,y])=>[x-.024,y]),0x302723)
 function band(parent,r,y,thickness,color){
   const ring=new T.Mesh(new T.TorusGeometry(r,thickness,8,64),new T.MeshStandardMaterial({color,metalness:.87,roughness:.36}))
   ring.rotation.x=tau/4;ring.position.y=y;parent.add(ring)
 }
 for(const [r,y,size,tint] of [[.59,.731,.025,silver],[.571,.606,.018,copper],[.514,.39,.014,ink],[.395,.181,.016,gold],[.222,-.066,.034,silver],[.249,-.18,.033,ink]])band(bell,r,y,size,tint)
 for(let i=0;i<48;i++){
   const a=i*tau/48,side=group(bell);side.rotation.y=a
   for(let k=1;k<section.length;k++){
     const [r1,y1]=section[k-1],[r2,y2]=section[k]
     pipe(side,i%3?copper:0xe6ac6e,[0,y1,r1+.005],[0,y2,r2+.005],.011,false,6)
   }
   if(i%3)continue
   const fin=group(clamp);fin.rotation.y=a
   box(fin,edge,0,-.407,.339,.059,.333,.042)
   box(fin,white,0,-.432,.368,.024,.16,.016,true)
   cyl(fin,gold,0,-.502,.388,.017,.172,.018,7)
 }
 cyl(clamp,black,0,-.154,0,.212,.097,.202,32)
 cyl(clamp,ice,0,-.092,0,.162,.021,.162,32,true)
 batch(clamp,false);batch(bell,false)
 const flare=halo(spindle,0,-.2,.346,0xff971b,1.54,.77)
 const sparks=[]
 for(let i=0;i<20;i++){
    const p=new T.Mesh(new T.BoxGeometry(.013,.066,.013),new T.MeshBasicMaterial({color:i%3?0xffaf3f:0xfff5bc}));root.add(p)
    sparks.push(p)
 }
 root.visible=false
 return (d,t,still)=>{
   root.visible=d?.hit===6&&!!d.receipt
   if(!root.visible)return
   const dt=still?3:d.fabricated||0,rise=ease(dt/.52),fit=ease((dt-.32)/.49),drop=ease((dt-1.31)/.45)
   root.scale.setScalar(.439)
   root.position.y=.043-1.09*(1-rise)
   root.rotation.x=.308+.083*drop
   spindle.rotation.y=still?0:fit*1.152+t*.29
   bell.position.y=(1-fit)*.36
   for(const {jaw,side} of guides)jaw.position.x=side*(.69+.236*(1-fit+drop))
   const heat=ease((dt-.59)/.16)*(1-ease((dt-.95)/1.1))
   lining.material.emissiveIntensity=.048+heat*.69
   flare.material.opacity=heat*.89
   for(let i=0;i<sparks.length;i++){
     const p=sparks[i],u=(dt-.72-i*.009)/.42
     p.visible=!still&&u>0&&u<1
     if(!p.visible)continue
     const dx=i%2?1:-1,range=.36+(i%4)*.19
     p.position.set(dx*(.21+range*u),-.18+u*(1.51+sin(i*72)*.77)-u*u*2.41,.313+u*.36)
     p.rotation.z=-dx*(1-u*3.21);p.scale.setScalar(1-u*.8)
   }
 }
}
