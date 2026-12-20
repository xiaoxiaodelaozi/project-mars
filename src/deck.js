import {plating} from './materials.js'
import * as T from 'three'
import {group,box,cyl,ball,pipe,soft,cable,batch,panel,textPanel,canvas,halo,light,steel,ink,black,edge,silver,white,rust,gold,ice,cream,tau,stripe} from './art.js'
import {rng} from './sky.js'
import {stations} from './navigation.js'
function floorMap(){
 return canvas(1024,1024,(c,w,h)=>{
   const r=rng(159)
   c.fillStyle='#303e4d';c.fillRect(0,0,w,h)
   for(let j=0;j<2;j++)for(let i=0;i<2;i++){
     const x=i*512,y=j*512
     c.fillStyle='#111e28';c.fillRect(x,y,512,512)
     c.beginPath()
     for(const [dx,dy] of [[6,42],[42,6],[470,6],[506,42],[506,470],[470,506],[42,506],[6,470]])c.lineTo(x+dx,y+dy)
     c.closePath();c.fillStyle=i===j?'#445469':'#3c4d60';c.fill();c.strokeStyle='#708592';c.lineWidth=3;c.stroke()
     for(const k of [40,472])for(const m of [40,472]){
       c.fillStyle='#172631';c.beginPath();c.arc(x+k,y+m,9,0,tau);c.fill();c.fillStyle='#8598a3';c.fillRect(x+k-4,y+m-4,8,7)
     }
     c.fillStyle='#202f40'
     for(let k=0;k<7;k++)c.fillRect(x+190+k*20,y+35,11,25)
     c.fillStyle='#839098';c.font='bold 16px monospace';c.fillText('EVA   //   34-C',x+55,y+460)
     c.lineWidth=2;c.strokeStyle='#354354';c.strokeRect(x+28,y+88,456,336)
   }
   for(let i=0;i<16500;i++){
     c.fillStyle=r()>.4?'rgba(11,20,28,.2)':'rgba(216,225,239,.14)'
     c.fillRect(r()*w,r()*h,1+r()*6,1+r()*1.7)
   }
 })
}
function screen(st,i){
 const {name,en,color}=st
 return canvas(768,384,(c,w,h)=>{
   c.fillStyle='#061725';c.fillRect(0,0,w,h)
   const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,color+'28');g.addColorStop(1,'#0c354400');c.fillStyle=g;c.fillRect(0,0,w,h)
   c.strokeStyle='#25465b';c.lineWidth=1
   for(let j=0;j<24;j++){c.beginPath();c.moveTo(j*32,0);c.lineTo(j*32,h);c.stroke();c.beginPath();c.moveTo(0,j*32);c.lineTo(w,j*32);c.stroke()}
   c.fillStyle=color;c.fillRect(0,0,w,7);c.fillRect(20,28,12,22)
   c.font='bold 26px monospace';c.fillText('0'+(i+1)+'  /  '+en,46,50)
   c.font='bold 62px Microsoft YaHei, sans-serif';c.fillStyle='#eaf9ff';c.fillText(name,24,146,370)
   c.fillStyle=color;c.fillRect(26,169,360,3)
   c.font='22px monospace';c.fillText('EQUATOR    •    PORT 07',26,213)
   c.fillStyle='#7bb9cc'
   for(let j=0;j<28;j++)c.fillRect(26+12.8*j,304,8,-(18+Math.sin(j*.5)*17+j*1.3))
   c.fillStyle='#98ffe3';c.fillText('●   SYSTEM ONLINE',26,351)
   c.translate(582,193)
   for(const r of [100,138,160]){
     c.strokeStyle=r===138?color:'#417082'
     c.beginPath();c.arc(0,0,r,0,tau);c.lineWidth=r===138?3:1;c.stroke()
   }
   for(let t=0;t<60;t++){c.rotate(tau/60);c.fillStyle=color;c.fillRect(-1,-154,2,t%5?6:13)}
   c.strokeStyle=color;c.lineWidth=5
   if(i===0){
     c.beginPath()
     for(const [x,y] of [[0,-112],[23,-55],[23,32],[52,68],[52,91],[18,68],[-18,68],[-52,91],[-52,68],[-23,32],[-23,-55]])c.lineTo(x,y)
     c.closePath();c.stroke()
     c.fillStyle=color;c.fillRect(-16,-10,32,39);c.fillRect(-13,78,26,21)
   }else if(i===2){
     for(let k=-3;k<=3;k++){c.beginPath();c.ellipse(0,0,96,6+k*28<0?-(6+k*28):6+k*28,k*.13,0,tau);c.stroke()}
   }else{
     for(let k=0;k<6;k++){c.rotate(tau/6);c.strokeRect(-22,49,44,51)}
     c.fillStyle=color;c.beginPath();c.arc(0,0,28,0,tau);c.fill()
   }
   c.resetTransform();c.fillStyle='#03132633'
   for(let j=0;j<h;j+=5)c.fillRect(0,j,w,2)
 })
}
function terminal(p,st,i){
 const g=group(p,st.x,0,st.z);g.rotation.y=st.a
 const color=new T.Color(st.color).getHex()
 soft(g,black,0,.075,0,2.28,.15,1.13)
 soft(g,steel,0,.48,0,1.89,.84,.88,.09)
 for(let k=0;k<6;k++)box(g,ink,0,.23+k*.08,.451,1.11,.051,.05)
 for(const d of [-1,1]){
   soft(g,ink,d*.93,.55,0,.17,.97,1)
   box(g,color,d*.91,.57,.513,.058,.51,.04,true)
   pipe(g,edge,[d*.89,.1,.61],[d*.89,.93,.61],.046)
   cable(g,black,[[d*.84,.72,-.38],[d*1.08,.3,-.6],[d*1.25,.053,-.6],[d*1.62,.053,-.93]],.046)
 }
 const desk=group(g,0,.928,.22);desk.rotation.x=.17
 soft(desk,ink,0,0,0,2.46,.22,1.11,.067)
 soft(desk,steel,0,.106,0,2.21,.08,1,.025)
 stripe(desk,0,-.019,.559,1.4,.103,18)
 for(const d of [-1,1]){
   soft(desk,i===0?rust:edge,d*1.145,.076,0,.143,.188,1.05)
   box(desk,black,d*.72,.153,0,.65,.022,.77)
   for(let m=0;m<4;m++)for(let j=0;j<3;j++){
     box(desk,(m+j)%3?edge:(j===0?color:ice),d*(.49+m*.15),.187,j*.12-.23,.109,.053,.073,(m+j)%3===0)
   }
   for(let j=0;j<3;j++){
     cyl(desk,steel,d*(.55+j*.18),.203,.231,.064,.083)
     box(desk,white,d*(.55+j*.18),.25,.231,.023,.01,.062)
   }
 }
 cyl(desk,black,0,.18,.081,.276,.065,.276,32)
 cyl(desk,edge,0,.22,.081,.229,.031,.229,32)
 cyl(desk,color,0,.266,.081,.183,.076,.167,32,true)
 halo(desk,0,.32,.081,color,.89,.33)
 for(const d of [-1,1]){
   pipe(desk,silver,[d*.28,.16,-.22],[d*.28,.33,-.15],.025)
   pipe(desk,silver,[d*.28,.33,-.15],[d*.28,.33,.24],.025)
   pipe(desk,silver,[d*.28,.33,.24],[d*.28,.16,.32],.025)
 }
 const face=group(g,0,i===0?1.323:1.612,-.24)
 face.rotation.x=i===0?-.42:-.23
 const w=i===0?1.02:1.68,h=w*.5
 soft(face,black,0,0,0,w+.18,h+.16,.16,.06)
 soft(face,edge,0,0,.061,w+.09,h+.08,.056,.02)
 panel(face,0,0,.093,w,h,screen(st,i))
 for(const d of [-1,1]){
    box(face,ink,d*(w*.5+.116),0,0,.073,h+.05,.197)
    box(face,color,d*(w*.5+.116),0,.107,.025,h*.7,.04,true)
 }
 if(i){
   for(const d of [-1,1])pipe(g,edge,[d*.66,.88,-.31],[d*.66,1.79,-.31],.061)
   textPanel(g,0,2.435,-.24,2.02,.44,'0'+(i+1)+'   '+st.en)
   box(g,ink,0,2.436,-.29,2.17,.48,.074)
   box(g,color,0,2.68,-.27,2.16,.032,.08,true)
 }
}
export function deck(p,field=false){
 const g=group(p)
 const mat=floorMap();mat.wrapS=mat.wrapT=T.RepeatWrapping;mat.repeat.set(6,4)
 const ground=new T.Mesh(new T.PlaneGeometry(24,16),plating(mat))
 ground.rotation.x=-Math.PI*.5;ground.position.z=3;ground.receiveShadow=true;g.add(ground)
 box(g,ink,0,-.63,3,24,1.23,16)
 for(const [x,z,len,a] of [[0,-5,24,0],[0,11,24,Math.PI],[-12,3,16,Math.PI/2],[12,3,16,-Math.PI/2]]){
   const rail=group(g,x,0,z);rail.rotation.y=a
   const gap=field&&z===11
   for(const [l,r] of gap?[[-12,-3],[3,12]]:[[-len/2,len/2]]){
    box(rail,steel,(r+l)/2,.103,0,r-l,.2,.3)
    box(rail,ink,(r+l)/2,.066,.33,r-l,.114,.33)
    for(const y of [.43,.83,1.15])pipe(rail,y>1?gold:edge,[l,y,0],[r,y,0],y>1?.061:.043)
   }
   for(let j=0;j<=len;j+=2){
    const u=j-len/2
    if(z===-5&&u===0||gap&&Math.abs(u)<3)continue
    box(rail,ink,u,.61,0,.131,1.214,.15)
    box(rail,edge,u,.21,.012,.19,.42,.193)
    box(rail,rust,u,.94,.021,.148,.16,.171)
    if(j%4===0){
     box(rail,ink,u,1.22,0,.209,.18,.22)
     light(rail,u,1.33,0,0xff6422,.078)
    }
    box(rail,cream,u,.139,.345,.66,.022,.061,true)
   }
 }
 for(const d of [-1,1]){
   for(const x of [1.67,8.12]){
     box(g,x===1.67?gold:silver,d*x,.008,3,.067,.01,14.77)
     for(let j=0;j<12;j++)box(g,white,d*(x+.109),.01,j*1.28-4,.041,.01,.46)
   }
   for(const z of [-.95,5]){
     box(g,edge,d*6.63,.009,z,9.69,.014,.11)
     for(let k=0;k<7;k++)box(g,white,d*(2.16+k*1.46),.011,z+.15,.47,.013,.062)
   }
   for(const z of [0,4]){
     const r=group(g,d*9.48,0,z)
     soft(r,ink,0,.54,0,2.12,1.07,1.41,.12)
     soft(r,steel,0,.64,0,2.03,.88,1.44,.08)
     for(const k of [-1,1])box(r,k===1?rust:edge,k*.69,.582,0,.17,1.17,1.52)
     stripe(r,0,.89,.73,1.12,.121)
     box(r,ice,0,.62,.74,.28,.036,.03,true)
   }
   const column=group(g,d*6.85,0,9.22)
   box(column,steel,0,2.75,0,.78,5.5,.96)
   for(let i=0;i<5;i++)box(column,ink,0,.3+i*1.2,0,1,.22,1.27)
   box(column,ice,0,3,-.51,.164,3.7,.065,true)
   pipe(column,rust,[-.5*d,0,-.33],[-.5*d,5,-.33],.15)
   pipe(column,ink,[0,1,0],[d*3,0,0],.23)
   pipe(column,steel,[0,2,0],[d*1.7,0,0],.13)
   cable(g,black,[[d*3.1,.072,10],[d*4.7,.072,8.2],[d*5.82,.072,7.8],[d*6.33,.072,8.67]],.08)
 }
 box(g,ink,0,5.5,9.2,15,.7,2)
 box(g,rust,0,5.5,8.16,15,.13,.15)
 box(g,steel,0,4.45,9.3,10,1.52,.4)
 const txt=textPanel(g,0,4.44,9.08,8.26,1.31,'07   /   EQUATOR')
 txt.rotation.y=Math.PI
 for(let i=-2;i<=2;i++)box(g,cream,i*2.96,5.12,8.56,2.14,.09,.24,true)
 for(let i=0;i<4;i++)terminal(g,stations[i],i)
 batch(g)
 const files=stations.slice(4).map(({x,z})=>{
   const q=group(p,x,.81,z)
   soft(q,ink,0,0,0,.46,.59,.16,.04)
   for(const d of [-1,1]){
     box(q,gold,0,0,d*.086,.38,.513,.02,true)
     box(q,ink,0,0,d*.1,.324,.46,.02)
     for(let i=0;i<3;i++)box(q,cream,0,i*.084,d*.12,.19,.031,.02,true)
   }
   halo(q,0,0,0,0xffae35,1.44,.4);return batch(q)
 })
 return (t,s)=>files.forEach((o,i)=>{o.visible=!s.archives.includes(i);o.rotation.y=t*1.1+i;o.position.y=.91+.085*Math.sin(t*2+i)})
}
