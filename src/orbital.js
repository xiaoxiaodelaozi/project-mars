// Persistent progress is recorded only after a depot receives a physical
// load or the last coupling is locked. Leaving an EVA never creates cargo.
export const orbitalRecord=()=>({built:0,salvaged:0,patched:0,linked:0,perfect:0,parts:0})
export const structures=[
 ['快速船坞','每班整备缩短 0.5 秒',8],
 ['转运舱','所有火箭运力提高 15%',24],
 ['离心环','工程机械臂每轮代送一个零件',40]
]
export const orbitalStep=o=>o.salvaged>o.patched?1:o.patched>o.linked?2:0
export const availableHub=c=>c.site>=(structures[c.orbital.built]?.[2]??40)&&c.choices.length>=Math.floor(c.site/8)
export function validOrbital(c){
 const a=c.orbital
 if(!a||!Object.keys(orbitalRecord()).every(k=>Number.isSafeInteger(a[k])&&a[k]>=0&&a[k]<=1e8))return false
 if(a.salvaged<a.patched||a.patched<a.linked||a.salvaged>a.linked+1||a.perfect>a.patched)return false
 if(a.parts!==orbitalStep(a)||a.built!==Math.min(3,a.linked))return false
 const last=Math.min(2,a.salvaged-1)
 return last<0||c.site>=structures[last][2]
}
export function commitLoad(c,step,precise=false){
 const a=c.orbital
 if(!availableHub(c)||step!==orbitalStep(a))return false
 if(step===0){a.salvaged++;a.parts++}
 if(step===1){a.patched++;a.parts++;if(precise)a.perfect++}
 if(step===2){a.linked++;a.built=Math.min(3,a.linked);a.parts=0}
 return true
}
// Three coaxial connectors. Move a notch, then lock the lit contact against
// the fixed vertical key. A helper can position a ring, but never locks it.
export function coupler(c){
 const n=c.orbital.linked
 const slots=[(n*3+2)%7+1,(n*5+5)%7+1,(n*2+1)%7+1]
 return {slots,index:0,angle:slots.map(k=>k*Math.PI/4),turns:0,ideal:slots.reduce((a,v)=>a+Math.min(v,8-v),0),assisted:false,alarm:0,held:0,repeat:0}
}
export function turnRing(r,d){
 if(!r||r.index>=3||![-1,1].includes(d))return false
 r.slots[r.index]=(r.slots[r.index]+d+8)%8;r.turns++
 return true
}
export function setRing(r){
 if(!r||r.index>=3)return
 r.slots[r.index]=0;r.assisted=true
}
export function seal(r){
 if(!r||r.index>=3)return false
 if(r.slots[r.index]){r.alarm=.44;return false}
 r.index++;r.alarm=0;r.held=0;r.repeat=0
 return true
}
export function ringMotion(r,dt,stick){
 r.alarm=Math.max(0,r.alarm-dt)
 const sign=Math.abs(stick)>.59?Math.sign(stick):0
 r.repeat-=dt
 if(sign&&(sign!==r.held||r.repeat<=0)){
   turnRing(r,sign);r.repeat=sign!==r.held?.44:.22
 }
 r.held=sign
 for(let i=0;i<3;i++){
   const delta=r.slots[i]*Math.PI/4-r.angle[i]
   r.angle[i]+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*19))
 }
}
