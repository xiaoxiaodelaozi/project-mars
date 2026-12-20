import * as T from 'three'
import {group,box,cyl,pipe,soft,batch,cable,panel,canvas,halo,light,steel,ink,black,edge,silver,white,rust,gold,ice,cream,tau} from './art.js'
import {rng} from './sky.js'
import {maps} from './materials.js'
const liner=0x909490,paint=0x66443d,red=0x9a331e,coal=0x363a3e
export function services(parent){
 const a=group(parent),r=rng(3718)
 for(const d of [-1,1]){
   const x=d*8.37
   for(let i=0;i<7;i++){
     const y=1.8+i*3.45
     box(a,steel,x,y,-3,.094,.17,4.25)
     pipe(a,edge,[x,y,-2],[x,y+3.48,-4.86],.052)
     pipe(a,edge,[x,y,-4.86],[x,y+3.48,-2],.049)
     box(a,coal,x,y,-3.36,1,.061,3)
     for(let k=-1;k<=1;k+=2){
        box(a,coal,x+k*.37,y-1.55,-2,.081,3.78,.141)
        box(a,steel,x+k*.37,y-1.55,-4.84,.081,3.78,.141)
     }
     if(i%2===0)box(a,cream,x,y-.13,-1.93,.63,.09,.18,true)
   }
   for(let i=0;i<6;i++){
     const k=group(a,x+.24*d,0,-1.2-i*.59)
     cyl(k,i%2?liner:edge,0,11.2,0,.067+.073*r(),23.2,.076,10)
     for(let n=0;n<5;n++)cyl(k,paint,0,3.12+n*4,0,.142,.18,.142,10)
   }
   box(a,ink,x,23.8,-3.35,1.18,.33,3.7)
   box(a,edge,x,24.32,-3.17,.93,.75,1.52)
   cyl(a,steel,x,26,-3.02,.12,3.66,.047)
   light(a,x,27.86,-3.03,0xff5122,.078)
   for(let n=0;n<4;n++){
     const z=-4+n*.33
     cable(a,black,[[x,24.6,z],[x*.72,23.95,z-1.76],[x*.42,23.6,z-2],[0,23.33,z-2.06],[-x*.49,23.66,z-2],[-x,24.6,z]],.027)
   }
   for(let n=0;n<6;n++){
     const rail=group(a,d*(9.34+n*.256),0,-21)
     const y=-1.56+(n%2)*.3
     pipe(rail,n===2?paint:liningColor(n),[0,y,0],[0,y,19],.107)
     pipe(rail,coal,[0,y,16],[d*-4,y+1.68,19],.108)
   }
 }
 const g=group(a,6.2,0,-2)
 for(const side of [-1,1]){
   for(let j=0;j<8;j++){
     const u=group(g,side*1.85,j*3,0)
     box(u,liningColor(j),0,.084,0,.79,.119,3.88)
     for(let n=0;n<4;n++){
        pipe(u,edge,[side*.41,.06,-1.83+n*1.21],[side*.41,.89,-1.83+n*1.21],.032)
     }
     for(let n=0;n<2;n++)pipe(u,paint,[side*.41,.46+n*.43,-1.83],[side*.41,.46+n*.43,1.83],.029)
     if(j%2===1)for(let k=-1;k<=1;k++)box(u,coal,side*.08,.75,k*.88,.54,1.08,.63)
   }
   for(let n=-2;n<=2;n++){
     const v=group(g,side*(1.33-n*.21),0,1.64)
     box(v,n===-1?red:coal,0,11.94,0,.079,23.79,.089)
     for(let k=0;k<6;k++)box(v,liner,0,2.31+k*3.63,0,.134,.139,.142)
   }
 }
 for(let i=0;i<49;i++){
   box(g,liner,.16,.37*i+.32,1.72,.46,.029,.082)
 }
 for(let k=-1;k<=1;k+=2)box(g,ink,.16+k*.235,9.25,1.735,.045,18.34,.063)
 for(let n=0;n<5;n++){
   const z=1.23+n*.088
   cable(g,n===1?paint:rubber,[[1.7,23,z],[1.86,20,z],[1.7,14,z],[2.28+n*.12,6.2,z],[2.67,-.8,z],[3.76,-6.2,z]],.038)
 }
 for(let i=0;i<20;i++){
   const ring=group(a);ring.rotation.y=i*tau/20
   for(const d of [-1,1]){
     box(ring,coal,d*.98,.42,9.3,.081,.96,.081)
     box(ring,d<0?edge:ink,d*.72,-2.62,9.13,.28,4.23,.31)
     pipe(ring,liningColor(i),[d*.72,-4.73,8.91],[-d*.72,-.81,9.67],.095)
   }
   for(let t=0;t<2;t++)box(ring,liner,0,.4+t*.43,9.3,2.94,.044,.052)
   box(ring,black,0,-.91,9.47,2.93,.37,.55)
   if(i%2){
     box(ring,cream,0,-.8,9.767,.61,.095,.079,true)
     halo(ring,0,-.8,9.84,0xffca91,4.7,.3)
   }
 }
 batch(a)
}
const rubber=0x222833
function liningColor(i){return [0x939898,0x606871,0x565a5c,0x797f83][Math.abs(i)%4]}
export function bodywork(g){
 const q=group(g),r=rng(701)
 const tape=canvas(2048,2048,(c,w,h)=>{
   for(let j=0;j<24;j++)for(let i=0;i<12;i++){
     const x=Math.floor(i*w/12),y=Math.floor(j*h/24)
     const dw=Math.ceil(w/12),dh=Math.ceil(h/24)
     c.fillStyle='rgba(64,52,46,'+(.12*r())+')';c.fillRect(x,y,dw,dh)
     c.strokeStyle='#2d272440';c.lineWidth=1.08;c.strokeRect(x,y,dw,dh)
     c.fillStyle='#31414c58'
     for(let k=0;k<9;k++)c.fillRect(x+5+k*20,y+4,1.7,1.7)
     if(r()>.85){
       c.fillStyle='#182e4166';c.fillRect(x+25,y+16,18,3);c.fillRect(x+25,y+22,11,2)
     }
   }
   for(let i=0;i<2260;i++){
     c.fillStyle='rgba(71,50,32,'+(.013+r()*.073)+')'
     c.fillRect(r()*w,r()*h,1+r()*3,5+r()*91)
   }
   c.font='bold 29px monospace'
   for(let i=0;i<7;i++){
     c.fillStyle='#282f3cc4';c.fillText('RCS-'+(21+i),i*300+9,253)
     c.fillRect(i*300+10,262,98,6)
   }
 })
 const printed=new T.Mesh(new T.CylinderGeometry(1.846,1.846,10.89,80,1,true),new T.MeshStandardMaterial({map:tape,transparent:true,depthWrite:false,metalness:.15,roughness:.71}))
 printed.position.y=11.82;g.add(printed)
 for(let i=0;i<32;i++){
   const u=group(q);u.rotation.y=i*tau/32
   for(const j of [4.73,7.12,16.11,17.81,21.68])box(u,j<5?liner:ink,0,j,1.861,.047,.153,.04)
   if(i%4===2){
     box(u,liningColor(i),0,12.37,1.851,.093,10.65,.073)
     for(let j=0;j<14;j++)box(u,j%2?liner:0x787b7b,0,7.96+j*.67,1.894,.116,.063,.035)
   }
   if(i%8===4||i%8===1){
     box(u,steel,0,20.75,1.819,.36,.33,.076)
     box(u,liner,0,20.734,1.866,.267,.26,.054)
     for(let j=0;j<6;j++)box(u,ink,0,20.638+j*.034,1.895,.196,.012,.014)
     box(u,black,0,5.61,1.823,.23,.73,.062)
   }
   if(i%2)box(u,ink,0,1.97,1.797,.15,.57,.098)
   if(i%2===1)box(u,0xb4b9bd,0,19.727,1.829,.021,2.77,.028)
 }
 for(let i=0;i<12;i++){
   const u=group(q);u.rotation.y=i*tau/12
   pipe(u,liner,[0,1.63,1.71],[0,.74,1.27],.068)
   box(u,black,0,1.92,1.754,.34,.39,.27)
 }
 batch(q)
}
// Downrange maintenance pads, concrete seams, pipe cradles and service trucks.
export function range(parent){
 const p=group(parent),r=rng(932)
 const apron=group(p,0,-11.75,-48)
 const map=maps.steel.clone()
 map.colorSpace=T.SRGBColorSpace;map.repeat.set(28,21);map.needsUpdate=true
 const surface=new T.Mesh(new T.PlaneGeometry(198,143),new T.MeshStandardMaterial({map,color:0xc8d0e8,roughness:.68,metalness:.09}))
 surface.rotation.x=-Math.PI/2;surface.receiveShadow=true;apron.add(surface)
 for(let i=0;i<91;i++){
   const x=(i%2?1:-1)*(14+r()*26),z=r()*66-40
   const e=group(apron,x,.05,z)
   const h=.7+r()*3.2
   e.rotation.y=Math.floor(r()*4)*Math.PI/2
   box(e,liningColor(i),0,h/2,0,2.5,h,3.45)
   box(e,rubber,0,h+.11,0,2.68,.21,3.62)
   for(let j=0;j<5;j++)box(e,steel,.38*j-.76,h+.31,0,.142,.2,1.91)
   if(i%3===0)box(e,cream,0,h-.29,1.745,1.68,.086,.022,true)
 }
 for(const d of [-1,1]){
   for(let i=0;i<6;i++){
     const x=d*(9+i*.45)
     pipe(apron,liningColor(i),[x,.3,-24],[x,.3,35],.19)
     pipe(apron,liningColor(i),[x,.3,35],[d*(1.68+i*.2),.3,37],.19)
     for(let j=0;j<18;j++)box(apron,coal,x,.23,3*j-18,.47,.55,.29)
   }
   for(let i=0;i<15;i++){
     const x=d*(6+r()*9),z=10+r()*22
     const o=group(apron,x,0,z);o.rotation.y=r()*.64
     box(o,rubber,0,.55,0,1.76,.53,4.2)
     box(o,i%3?liner:gold,0,1.36,-1.46,1.83,1.15,1.27)
     box(o,ink,0,1.56,-2.11,1.62,.42,.031)
     box(o,liningColor(i),0,1.28,.65,1.86,.93,2.54)
     for(let j=0;j<4;j++)cyl(o,black,(j%2?1:-1)*.889,.46,j<2?-1.39:1.12,.429,.28,.429,12).rotation.z=tau/4
   }
   for(let i=0;i<6;i++){
     box(apron,0x838a8d,d*(1+i*2.1),.032,21,.054,.041,21)
   }
   for(let i=0;i<12;i++){
     box(apron,gold,5.07*d,.035,9+i*2.12,.134,.047,1.18)
     box(apron,cream,11.68*d,.31,7+i*2.32,.11,.17,.37,true)
   }
 }
 batch(p)
}
