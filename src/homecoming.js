import {leaves,sunflower,sailboat} from './memories.js'
import {skyline} from './skyline.js'
import {outcrop,basalt} from './geology.js'
import {environment} from './materials.js'
import * as T from 'three'
import {person} from './dock.js'
import {group,box,cyl,ball,pipe,soft,batch,panel,textPanel,canvas,halo,light,steel,ink,black,edge,silver,white,rust,gold,ice,cream,tau} from './art.js'
import {letters,epilogue} from './letters.js'
import {planets} from './planets.js'
import {rng} from './sky.js'

const {sin,cos,hypot,atan2}=Math,clamp=T.MathUtils.clamp
const places=[
 ['港口站','第一座钟楼'],['彩窗车站','高原小学'],['夜车站台','声音图书馆'],['番茄温室','向日葵园'],
 ['矿工车间','时间纪念馆'],['太平洋','无风湖'],['出发厅画廊','抵达厅画廊'],['七号灯塔','星光纪念碑']
]
function landscape(scene,rand){
 scene.fog=new T.FogExp2(0xefac86,.011)
 const sky=new T.Mesh(new T.SphereGeometry(720,48,32),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,
   vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 v;
   void main(){
    vec3 d=normalize(v);
    float h=max(d.y,0.);
    vec3 col=mix(vec3(1.,.689,.455),vec3(.186,.476,.669),smoothstep(.04,.48,h));
    col=mix(col,vec3(.023,.101,.241),smoothstep(.31,.83,h));
    float cloud=.5+.5*sin(66.*h+sin(17.*d.x+11.*h)+1.74*sin(6.*d.z+2.5*d.x));
    col+=cloud*cloud*.083*(1.-smoothstep(.31,.45,h));
    float r=length(d-normalize(vec3(-.315,.195,-1.)));
    col+=vec3(.76,.51,.156)*exp(-r*6.)+vec3(1.,.82,.53)*(1.-smoothstep(.051,.055,r));
    gl_FragColor=vec4(col,1.);
   }`
 }))
 sky.renderOrder=-1;scene.add(sky)
 const earth=planets(scene)(false)
 earth.position.set(202,194,-589);earth.scale.setScalar(81);earth.rotation.z=-.36
 const city=group(scene)
 const ground=box(city,0x935c44,0,-1.5,0,630,2.14,630)
 const ridge=new T.InstancedMesh(outcrop(5,47,true),basalt(0xb67459),80)
 const o=new T.Object3D()
 for(let i=0;i<80;i++){
   const a=i*tau/80,r=83+rand()*78,h=16+rand()*25
   o.position.set(r*sin(a),-3,r*cos(a));o.scale.set(15+rand()*23,h,18+rand()*19);o.rotation.y=a
   o.updateMatrix();ridge.setMatrixAt(i,o.matrix)
 }
 scene.add(ridge)
 const sites=[]
 for(let i=0;i<57;i++){
   const a=tau*i/57,r=34+rand()*43,h=8+rand()**1.35*30
   if(cos(a)<-.81&&Math.abs(sin(a))<.5)continue
   const width=4.7+rand()*4.7
   sites.push([sin(a)*r,-1,cos(a)*r,width,h,width,a])
 }
 skyline(scene,sites,2993,'mars')(.03)
 for(let i=0;i<4;i++){
   const x=(i-1.5)*13,z=-49-rand()*20
   cyl(city,silver,x,1,z,8,3.2,8)
   ball(city,i%2?white:0xacd2cc,x,2.6,z,7.94,4.88,7.94)
   cyl(city,ice,x,2.41,z,8.17,.39,8.17,36,true)
 }
 const road=group(city)
 box(road,steel,0,-.46,0,28,.84,56)
 for(let i=-13;i<=13;i++){
   const n=2*i
   box(road,i%2?0xc7baa8:0xd6c9b5,0,-.01,n,10.3,.093,1.96)
   for(const d of [-1,1]){
     box(road,rust,d*4.83,.042,n,.12,.029,1.95)
     box(road,cream,d*4.36,.044,n,.052,.03,1.84,true)
     box(road,0x3c4a50,d*9.66,-.07,n,9,.26,1.97)
   }
 }
 for(let i=-2;i<=2;i++){
   for(const d of [-1,1]){
     const arch=group(road,d*5.23,0,i*11)
     box(arch,ink,0,.83,0,.6,1.68,.72)
     box(arch,white,0,3.65,0,.42,4.52,.52)
     box(arch,rust,0,5.52,0,.47,.51,.58)
     pipe(arch,white,[0,5.94,0],[-d*2,7.3,0],.28)
     box(arch,cream,-.217*d,3.37,0,.046,2.24,.21,true)
     box(arch,silver,-3.63*d,7.28,0,3.51,.44,.5)
     box(arch,cream,-3.63*d,7.05,0,2.5,.03,.22,true)
   }
 }
 for(const d of [-1,1]){
   box(road,steel,0,.25,d*26.5,28,.64,.34)
   pipe(road,silver,[-14,1.25,d*26.4],[14,1.25,d*26.4],.095)
   for(let k=-6;k<=6;k++)box(road,steel,k*2,.79,d*26.4,.087,1.1,.14)
 }
 box(road,ink,0,5.99,-22,5.68,1.86,.23)
 textPanel(road,0,6.06,-21.855,5.51,1.34,'欢迎回家','#fff3d3')
 for(let k=0;k<52;k++){
    const a=rand()*tau,r=14.75+rand()*14.1,x=sin(a)*r,z=cos(a)*r
    if(Math.abs(x)<15&&Math.abs(z)<28)continue
    const h=1.4+rand()*1.67
    cyl(city,0x5b4237,x,h*.5,z,.19,h)
    for(let l=0;l<3;l++)ball(city,[0x56835d,0x99a957,0x669267][l],x+cos(l*2)*.77,h+.32*l,z+sin(l*2)*.72,1.27,1.73,1.24)
 }
 batch(city,false)
 return (t)=>{earth.rotation.y=t*.014}
}
function clock(g,stopped){
 const face=group(g,0,3.03,0)
 for(const [r,z,c] of [[2.34,0,steel],[2.18,.2,white],[2.06,.37,cream]])cyl(face,c,0,0,z,r,.41,r,48).rotation.x=Math.PI/2
 for(let n=0;n<60;n++){
  const tick=group(face);tick.rotation.z=n*tau/60
  box(tick,steel,0,1.973,.604,.029,n%5?.091:.128,.011)
 }
 for(let i=0;i<12;i++){
  const k=group(face);k.rotation.z=i*tau/12
  box(k,steel,0,1.76,.61,i%3===0?.16:.076,.34,.072)
 }
 for(const d of [-1,1])box(g,ink,d*1.56,.89,0,.3,1.8,.61)
 cyl(face,rust,0,0,.74,.18,.36,.18).rotation.x=Math.PI/2
 const hour=group(face),minute=group(face)
 box(hour,ink,0,.51,.671,.161,1.25,.1)
 box(minute,rust,0,.72,.761,.084,1.83,.1)
 function update(t){
   const m=stopped?137:365+t*.49
   hour.rotation.z=-m*tau/720;minute.rotation.z=-m*tau/60
 }
 batch(hour,false);batch(minute,false);update(0)
 return update
}
function frame(g,tint){
 for(const d of [-1,1]){
   box(g,white,d*3.6,2,0,.23,4,.32)
   box(g,tint,d*3.6,1,0,.281,.34,.38)
 }
 box(g,steel,0,4.18,0,7.9,.47,.75)
 box(g,cream,0,4,0,6.66,.13,.88,true)
}
export function exhibit(g,id,choice,rand){
 let animate=null
 if(id===0){
   if(!choice){
     soft(g,white,0,1.77,0,9.9,2.9,3.3,.65)
     box(g,ink,0,2.05,1.61,9.08,1.29,.16)
     for(let j=-3;j<=3;j++)soft(g,0x417893,j*1.24,2.05,1.741,1.11,.91,.117,.05)
     box(g,rust,0,.91,1.65,9.12,.31,.15)
     for(const d of [-1,1]){
       cyl(g,black,3.04*d,.61,1.18,.54,1.05,.54).rotation.x=Math.PI/2
       box(g,cream,4.29*d,1.36,1.743,.23,.26,.15,true)
     }
   }else{cyl(g,white,0,1.82,0,1.53,3.63,1.04,8);cyl(g,rust,0,2.65,0,1.42,.43,1.38,8)}
   for(let j=0;j<3;j++){
    cyl(g,gold,j*.6-.6,3.61,0,.12,1.13)
    cyl(g,gold,j*.6-.6,4.2,0,.18,.6,.48,16).rotation.x=1.36
    cyl(g,black,j*.6-.6,4.27,.297,.421,.04,.421,16).rotation.x=1.36
   }
 }else if(id===1){
   frame(g,ice)
   const pane=group(g,0,choice?2.15:3.65,0)
   pane.rotation.x=choice?0:1.13
   for(let i=0;i<17;i++){
     const x=(i%6-2.5)*1.12,y=Math.floor(i/6)*1.08-1.08
     const tint=[0xff8c41,0x4dbfd8,0xffca51,0x9acb73,0xf27456][i%5]
     box(pane,tint,x,y,0,1.07,1.02,.08,true)
     box(pane,edge,x+.55,y,0,.036,1.11,.114)
     box(pane,steel,x,y+.53,0,1.11,.051,.12)
     box(g,tint,x,.165,i%3-1,.86,.04,.89)
   }
 }else if(id===2){
   frame(g,ice)
   box(g,ink,0,2,0,7.08,3.37,.39)
   for(let i=0;i<35;i++){
     const high=.28+2.32*rand()
     box(g,choice?ice:gold,i*.18-3.06,2,.24,.081,high,.13,true)
   }
   for(const d of [-1,1]){
     const speaker=group(g,d*3,1.18,.76)
     box(speaker,steel,0,0,0,1.38,2.23,.64)
     for(let j=0;j<2;j++){
       cyl(speaker,black,0,j-.5,.36,.46,.16).rotation.x=Math.PI/2
       cyl(speaker,edge,0,j-.5,.46,.24,.13).rotation.x=Math.PI/2
     }
   }
 }else if(id===3){
   for(const d of [-1,1]){
     box(g,white,0,.46,d*1.26,8.4,.89,1.99)
     box(g,0x4c3227,0,.91,d*1.26,8,.099,1.73)
     for(let j=0;j<10;j++){
       const stem=group(g,j*.8-3.6,.94,d*1.26+rand()-.5),h=1.38+rand()*.98
       cyl(stem,0x486632,0,h*.5,0,.032,h,.019)
       leaves(stem,h,rand)
       if(choice)sunflower(stem,h,rand)
       else for(let k=0;k<4;k++)ball(stem,k===2?0xff8b2e:0xf03d25,sin(k*1.87)*.18,h-k*.27,.16,.153)
     }
   }
 }else if(id===4)animate=clock(g,choice)
 else if(id===5){
   cyl(g,silver,0,.45,0,3.67,.83,3.67,32)
   cyl(g,0x3092b4,0,.901,0,3.37,.12,3.37,32)
   for(let j=0;j<2;j++){
     const k=group(g,j*2.18-1.3,1.14,j*1.54-.8)
     k.rotation.y=j?-.416:.38
     sailboat(k)
   }
 }else if(id===6){
   frame(g,ice)
   for(let k=0;k<6;k++){
     const tex=canvas(256,256,(c)=>{
       c.fillStyle='#fff4db';c.fillRect(0,0,256,256)
       c.fillStyle=['#ff9953','#6cbda9','#e55737'][k%3];c.fillRect(66,131,122,85)
       c.beginPath();c.moveTo(43,132);c.lineTo(129,65+k);c.lineTo(212,132);c.fill()
       c.fillStyle='#3b6391';c.fillRect(111,156,37,59)
       c.fillStyle='#ffc04b';c.beginPath();c.arc(38+k*33,42,21,0,tau);c.fill()
       c.strokeStyle='#6cab59';c.lineWidth=11
       c.beginPath();c.moveTo(18,217);c.lineTo(240,217);c.stroke()
     })
     const art=panel(g,(k%3-1)*2.1,1.21+Math.floor(k/3)*1.77,.44,1.66,1.58,tex)
     art.rotation.z=(rand()-.5)*.17
   }
 }else{
   for(let i=0;i<7;i++){
     const h=4.6-absIndex(i)*.79
     box(g,steel,i-3,h/2,0,.68,h,.59)
     box(g,choice?ice:gold,i-3,h/2+.14,.316,.103,h-.31,.091,true)
     halo(g,i-3,h+.14,.16,choice?ice:gold,2.14,.7)
     light(g,i-3,h+.16,0,choice?ice:gold,.14)
   }
   textPanel(g,0,1.53,.51,3.02,.79,'PORT    07')
 }
 return animate
}
function absIndex(i){return Math.abs(i-3)}
export function homecoming(s){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.043,1100)
 environment(scene,.37)
 const sun=new T.DirectionalLight(0xffdbb3,2.53),ambient=new T.HemisphereLight(0xc4e7ff,0xffbd8c,1.63)
 sun.position.set(-127,93,-24);scene.add(sun,ambient,cam)
 const rand=rng(8716),sky=landscape(scene,rand),updates=[],plaza=group(scene)
 const visitors=[],spots=[]
 const state={on:false,x:0,z:21,yaw:0,pitch:.068,bob:0,index:0,seen:Array(8).fill(false),msg:'',time:0}
 const ending=epilogue(s)
 const path=s.campaign.choices
 for(let i=0;i<8;i++){
    const k=path[i],d=i%2===0?-1:1,z=16.5-Math.floor(i/2)*11,x=d*9.54
    const g=group(plaza,x,0,z);g.rotation.y=-d*Math.PI/2
    const animation=exhibit(g,i,k,rand)
    if(animation)updates.push(animation)
    const caption=group(g,0,.6,4.15)
    box(caption,steel,0,.05,0,3.59,1.17,.26)
    box(caption,k?0x087b79:rust,0,.63,.01,3.69,.14,.33)
    textPanel(caption,0,.19,.144,3.31,.79,places[i][k])
    const gem=halo(scene,d*5.5,1.66,z,gold,1.62,.7)
    spots.push({x:d*5.29,z,name:places[i][k],gem,text:letters[i][3+k][1]})
 }
 batch(plaza,false)
 for(let i=0;i<12;i++){
  const npc=person(scene,i);npc.g.scale.setScalar(i%5?.97:.72)
  visitors.push(npc)
 }
 function next(){
   let n=state.seen.indexOf(false)
   if(n===-1)n=state.index
   return n
 }
 function nearest(){
   return spots.findIndex(a=>hypot(a.x-state.x,a.z-state.z)<4.06)
 }
 function track(){
   const a=spots[next()]
   state.yaw=atan2(state.x-a.x,state.z-a.z);state.pitch=.025
 }
 function interact(sound){
   const i=nearest()
   if(i<0){track();return}
   const f=state;f.seen[i]=true;f.index=(i+1)%8
   f.msg=spots[i].text;f.time=9
   if(f.seen.every(Boolean)){f.msg+='　'+ending.opening;f.time=15}
   sound.play(['whistle','ping','whale','buy','clock','wave','ping','win'][i])
 }
 function start(){
   Object.assign(state,{on:true,x:0,z:21,yaw:0,pitch:.043,bob:0,index:0,msg:ending.voice,time:8})
 }
 function draw(renderer,t,settings){
   const f=state;cam.position.set(f.x,1.71+f.bob,f.z);cam.rotation.set(f.pitch,f.yaw,0,'YXZ')
   cam.aspect=innerWidth/innerHeight;cam.fov=settings.fov;cam.updateProjectionMatrix()
   sky(t);for(const fn of updates)fn(t)
   for(let i=0;i<spots.length;i++){
     const glow=spots[i].gem;glow.visible=!f.seen[i];glow.material.opacity=.73+.18*sin(t*2.4+i)
   }
   visitors.forEach((v,i)=>{
     const side=i%2?1:-1,z=side*(24-(i*4.05+t*.746)%48)
     v.g.position.set(side*(2.96+.27*sin(t*.53+i)),.07,z)
     v.g.rotation.y=side===1?Math.PI:0
     v.pose(t*4+i)
   })
   renderer.render(scene,cam)
 }
 function move(dx,dz){state.x=clamp(state.x+dx,-4.76,4.76);state.z=clamp(state.z+dz,-25.7,25.7)}
 return {state,spots,nearest,next,track,interact,start,move,draw}
}
