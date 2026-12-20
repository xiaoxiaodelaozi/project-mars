import * as T from 'three'
import {group,box,cyl,pipe,soft,batch,panel,canvas,finishAssembly,ink,steel,edge,black,rust,ice,silver,gold} from './art.js'

// Glass flight displays are actual surfaces in the cockpit, also visible in photo mode.
const amber='#ffbd65',fog='#8faac1',green='#8afceb'
function paint(ctx,q){
 const f=(text,x,y,size,col,align='left',width=558)=>{
  ctx.font='600 '+size+'px Bahnschrift,Consolas,monospace'
  ctx.textAlign=align;ctx.fillStyle=col;ctx.fillText(text,x,y,width)
 }
 const c=q.alarm?amber:green
 ctx.fillStyle='#05121c';ctx.fillRect(0,0,640,252)
 ctx.fillStyle='#123044';ctx.fillRect(0,0,640,42)
 for(let x=0;x<=640;x+=26){ctx.fillStyle='#1e3a456c';ctx.fillRect(x,46,1,194)}
 for(let y=42;y<240;y+=20)ctx.fillRect(0,y,640,1)
 f(q.title,18,30,25,'#e0f3ff')
 f(q.code,618,30,23,c,'right')
 f(q.val,16,152,98,'#fcf8e9','left',307)
 f(q.unit,330,151,31,fog,'left',120)
 f(q.detail,18,199,29,c,'left',404)
 const bar=Math.min(1,Math.max(0,q.frac))
 for(let i=0;i<34;i++){
  ctx.fillStyle=i<bar*34?c:'#213746'
  ctx.fillRect(18+i*17.86,215,14,15)
 }
 ctx.save();ctx.translate(534,123)
 for(let i=0;i<3;i++){
  ctx.strokeStyle=i===2?fog:'#36545b';ctx.lineWidth=i===2?3:2
  ctx.beginPath();ctx.arc(0,0,22*(i+1),0,Math.PI*2);ctx.stroke()
 }
 ctx.fillStyle='#658897';ctx.fillRect(-75,-1,150,2);ctx.fillRect(-1,-75,2,150)
 ctx.rotate(q.bearing||0);ctx.strokeStyle=c;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(-15,-25);ctx.lineTo(0,-49);ctx.lineTo(15,-25);ctx.moveTo(0,-42);ctx.lineTo(0,16);ctx.stroke()
 ctx.restore()
}
export function mfd(parent,x,y,z,w,h,tilt=-.35,turn=0){
 const pl=group(parent,x,y,z);pl.rotation.set(tilt,turn,0,'YXZ')
 const obj=group(pl);obj.scale.setScalar(w);obj.scale.y=h/.398
 soft(obj,black,0,0,-.034,1.13,.534,.108,.04)
 soft(obj,steel,0,0,.011,1.102,.489,.038,.019)
 box(obj,black,0,0,.034,1.032,.433,.018)
 for(const d of [-1,1]){
   for(const k of [-1,1]){
     cyl(obj,edge,.529*d,.207*k,.036,.012,.007,.012,8).rotation.x=Math.PI/2
     box(obj,black,.529*d,.207*k,.04,.014,.003,.003).rotation.z=.36
   }
   for(let i=0;i<4;i++)box(obj,i===1?gold:ink,.53*d,(i-1.5)*.081,.038,.029,.047,.02,i===1)
 }
 batch(obj,false);finishAssembly(obj,'tool')
 const tex=canvas(640,252,()=>{}),ctx=tex.image.getContext('2d')
 tex.minFilter=T.LinearFilter;tex.generateMipmaps=false
 const display=panel(obj,0,0,.046,1,.398,tex)
 display.material.toneMapped=false
 let due=-1
 return (t,q)=>{
  if(t<due&&due-t<.22)return
  due=t+.108;paint(ctx,q);tex.needsUpdate=true
 }
}
export function canopy(parent,w=1.0){
 const frame=group(parent)
 frame.scale.x=w
 const sections=[[.99,-.7,.99,.22],[.99,.22,.69,.695],[.69,.695,0,.695]]
 for(const d of [-1,1]){
   for(const [a,b,c,e] of sections){
     const line=(r,k,z,col,l=false)=>pipe(frame,col,[d*a*k,b*k,z],[d*c*k,e*k,z],r,l,12)
     line(.078,1,-1.074,black)
     line(.045,.967,-1.043,steel)
     line(.012,.914,-1.016,edge)
     line(.005,.93,-1.008,ice,true)
     for(let i=0;i<6;i++){
       const u=i/6
       cyl(frame,black,(a+(c-a)*u)*.978*d,(b+(e-b)*u)*.978,-.998,.014,.021,.013,8).rotation.x=Math.PI/2
       cyl(frame,silver,(a+(c-a)*u)*.978*d,(b+(e-b)*u)*.978,-.985,.008,.008,.008,6).rotation.x=Math.PI/2
     }
   }
   soft(frame,ink,.829*d,-.298,-.905,.153,.572,.137,.028)
   for(let i=0;i<7;i++){
     const y=.018-.062*i
     box(frame,black,d*.825,y,-.834,.08,.043,.024)
     box(frame,i===3?rust:i===1?gold:edge,d*.825,y+.01,-.817,.055,.021,.014,i===1)
   }
   pipe(frame,rust,[d*.757,-.343,-.93],[d*.757,-.09,-.93],.024,false,14)
 }
 soft(frame,black,0,.596,-.86,.43,.13,.18,.033)
 for(let i=0;i<9;i++)box(frame,i===4?gold:edge,.038*(i-4),.538,-.824,.03,.016,.045,true)
 batch(frame,false);finishAssembly(frame,'tool')
 return frame
}
