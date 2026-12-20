import {group,box,cyl,pipe,soft,halo,textPanel,batch,steel,black,silver,ink,white,cream,rust,gold,ice,edge,tau} from './art.js'

// The same dock grows during EVA construction and on subsequent crew flights.
// Forward docking port at (0, 0, 3), arrays span 34 metres.
export function transferHub(parent){
 const g=group(parent),body=group(g)
 function collar(p,z,r,h,c,top=r){
    cyl(p,c,0,0,z,r,h,top,32).rotation.x=tau*.25
 }
 for(const d of [-1,1]){
   for(const y of [-.48,.48]){
     pipe(body,silver,[d,y,-1],[14*d,y,-1],.082)
     pipe(body,white,[d,y,-1.91],[14*d,y,-1.91],.082)
   }
   for(let k=1;k<14;k++){
      const y=k%2===0?.48:-.48
      pipe(body,edge,[k*d,.48,-1],[k*d,-.48,-1],.073)
      pipe(body,white,[k*d,y,-1],[(k+1)*d,-y,-1],.065)
      pipe(body,edge,[k*d,.48,-1],[(k+1)*d,.48,-1.91],.052)
   }
   for(const x of [4.5,13.9]){
      box(body,white,d*x,0,-1.45,1.06,1.63,1.31)
      box(body,rust,d*x,0,-.74,.36,1.57,.17)
      box(body,steel,d*x,0,-.61,.47,.41,.23)
   }
   for(const s of [-1,1]){
     const q=group(body,d*11.4,s*4.012,-1.49)
     q.rotation.x=-.27*s
     for(let j=-1;j<=1;j++){
       const p=group(q,j*3.59,0,0)
       box(p,edge,0,0,0,3.36,6.56,.17)
       box(p,0x162755,0,0,.1,3.27,6.48,.051)
       for(let k=-5;k<=5;k++)box(p,k%3?0x3b5385:0x9d9066,0,k*.54,.145,3.27,.024,.026)
       for(let k=-1;k<=1;k++)box(p,0x988674,k*.81,0,.145,.031,6.46,.021)
       box(p,silver,0,0,-.19,.061,6.56,.22)
     }
   }
   pipe(body,silver,[d*4,0,-1.41],[d*4,d*3.1,-1.41],.43)
   halo(body,d*16.71,0,-1,ice,1.39)
   box(body,ice,d*16.71,0,-1,.19,.13,.15,true)
   pipe(body,edge,[d*.95,-1,0],[d*2.27,-1.74,1.09],.095)
   box(body,gold,d*2.27,-1.74,1.09,.46,.39,.51)
 }
 collar(body,-1.75,1.87,6.28,white)
 collar(body,1.74,1.88,.78,silver,1.32)
 for(let i=0;i<5;i++)collar(body,-4+i*1.27,1.91,.15,i%2?steel:edge)
 collar(body,2.31,1.32,.41,rust)
 collar(body,2.71,1.15,.39,ink)
 collar(body,2.91,.95,.08,edge)
 collar(body,2.97,.79,.07,black)
 for(let i=0;i<16;i++){
    const a=i*tau/16,x=Math.cos(a),y=Math.sin(a)
    box(body,i%4?cream:ice,x*1.063,y*1.063,2.991,.096,.101,.056,true)
    pipe(body,silver,[x*1.88,y*1.88,-4.24],[x*1.88,y*1.88,1.31],.072)
 }
 box(body,ink,0,2.11,.34,3.41,.89,1.46)
 textPanel(body,0,2.112,1.073,3.14,.68,'TRANSIT   /   07')
 batch(body,false)
 const parts=[]
 for(let i=0;i<3;i++){
    const p=group(g,0,0,-3.51-i*3)
    const ring=i===2
    if(ring){
       for(let k=0;k<32;k++){
          const q=group(p)
          q.rotation.z=tau*k/32
          box(q,k%4===0?rust:silver,0,8.78,0,1.73,1.19,1.92)
          box(q,edge,0,8.78,1,.98,.62,.13)
          box(q,ice,0,8.78,1.09,.74,.13,.074,true)
          if(k%4===0)pipe(q,white,[0,1,0],[0,8.7,0],.23)
       }
    }else for(const sign of [-1,1]){
       const q=group(p,0,sign*4.51,0)
       cyl(q,i?gold:white,0,0,0,1.07,5.21,1.07,24)
       for(const n of [-1,0,1])cyl(q,n===0?edge:steel,0,n*2.12,0,1.12,.35,1.12,24)
       soft(q,ink,0,.96,1.03,1.012,.61,.131)
       box(q,ice,0,.96,1.12,.77,.33,.082,true)
    }
    collar(p,-1.38,1.31,3.06,silver)
    parts.push(batch(p,false))
 }
 return {g,update(t,count=0,assembly=1){
   for(let i=0;i<parts.length;i++){
     parts[i].visible=count>i
     const stage=i===count-1?assembly:1
     parts[i].position.y=(1-stage)*(1-stage)*12
     parts[i].position.z=-3.51-i*3-(1-stage)*9.7
     parts[i].rotation.z=i===2?t*.068:i===1?1.07:0
   }
 }}
}
