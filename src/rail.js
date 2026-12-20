import {mfd} from './cockpit.js'
import {water as estuary} from './estuary.js'
import {railCity} from './skyline.js'
import {shuttleValley} from './geology.js'
import {environment as lighting} from './materials.js'
import * as T from 'three'
import {group,box,cyl,ball,pipe,soft,batch,panel,canvas,textPanel,light,halo,steel,ink,black,edge,silver,white,rust,gold,ice,cream,tau} from './art.js'
import {rng,sky} from './sky.js'
import {vessel} from './vehicle.js'
import {person} from './dock.js'
import {earth,unit} from './sim.js'
import {chIndex,pending,region,support,perk,runService} from './campaign.js'

const {sin,cos,atan2,hypot,abs}=Math,clamp=T.MathUtils.clamp
const L=540,brake=4.6
const routeNames=['沿海高架','风谷快线','北极铁路','雨林栈桥','矿城环线','跨海电车','都会铁路','末班专列']
const tints=[0xe5ab93,0xffcd7b,0x658bbc,0x87a199,0xab6745,0x8dabc7,0x535981,0xad7578]
const skyGrades=[
 [0,0,0,0],[.03,.58,0,0],[.91,0,0,.9],[.39,0,.82,0],[.27,.9,0,0],[.17,0,.51,0],[.94,0,.13,.35],[.46,.22,0,0]
]
const point=d=>{
 const t=clamp((d-32)/(L-64),0,1)
 return [sin(t*tau)*sin(t*Math.PI)*55,4.12*sin(t*Math.PI)**2-2.8*cos(3*tau*t)*sin(t*Math.PI)**2,-d]
}
function direction(d){
 const a=point(d-.5),b=point(d+.5),dx=b[0]-a[0],dy=b[1]-a[1]
 return [-atan2(dx,1),atan2(dy,hypot(1,dx))]
}
function rails(g){
 for(let i=-52;i<L+59;i+=4){
   const [x,y,z]=point(i+2),[yaw,pitch]=direction(i+2)
   const a=point(i),b=point(i+4),len=hypot(a[0]-b[0],a[1]-b[1],4)
   const piece=group(g,x,y,z);piece.rotation.set(pitch,yaw,0,'YXZ')
   box(piece,steel,0,-.47,0,4.86,.92,len+.17)
   for(const d of [-1,1]){
     box(piece,silver,d*1,.14,0,.14,.25,len+.05)
     box(piece,edge,d*2.27,.12,0,.26,.26,len+.09)
     if(d===1)for(let j=0;j<2;j++)box(piece,ink,0,.038,j*len*.5-.5*len+.73,3.04,.083,.27)
     if(i%16===0){
       box(piece,ice,d*2.2,.25,0,.126,.046,1.19,true)
       box(piece,steel,d*2.28,-3.21,0,.48,6.21,1.11)
     }
   }
   if(i%20===0){
     cyl(g,0x666879,x,y*.5-11,z,1.31,y+21.26,1.57,8)
     const post=group(piece,3.24,0,0)
     box(post,ink,0,3.38,0,.31,7.83,.33)
     box(post,rust,0,2.38,0,.33,1.24,.35)
     box(post,steel,-2,7.21,0,4.55,.37,.44)
     pipe(post,edge,[0,5.7,0],[-1.7,7.13,0],.12)
     box(post,cream,-2,6.94,0,2.8,.091,.28,true)
   }
 }
}
function station(g,d,arrival){
 const a=group(g,0,0,-d)
 for(const k of [-1,1]){
   box(a,edge,k*6.29,-.35,0,8.26,3.18,54)
   box(a,silver,k*6.29,1.28,0,8.26,.087,54)
   box(a,gold,k*2.87,1.36,0,.44,.065,54)
   box(a,ink,k*10,1.75,0,.56,1.15,54)
   for(let j=0;j<7;j++){
     const m=group(a,k*8,1.35,j*8-24)
     box(m,steel,0,2.69,0,.49,5.32,.47)
     box(m,rust,0,2.66,0,.57,.65,.57)
     pipe(m,white,[0,3.63,0],[-2.07*k,5.2,0],.141)
     box(m,cream,-1.95*k,5.1,0,2.41,.111,.26,true)
     for(const s of [-1,1])box(a,white,k*2.59,1.375,j*8-24+s,.28,.034,.78,true)
   }
   box(a,white,k*6.68,6.86,0,9.27,.49,55)
   box(a,steel,k*2.21,6.66,0,.39,.49,55)
   box(a,arrival?ice:gold,k*2.15,6.42,0,.21,.16,55,true)
   if(arrival){
     box(a,arrival?ice:gold,k*2.64,1.4,0,.67,.031,25,true)
     for(const j of [-12.5,12.5]){
       box(a,ink,k*2.88,2.42,j,.27,2.25,.32)
       box(a,ice,k*2.88,2.81,j,.31,.93,.36,true)
       halo(a,k*2.88,3.36,j,ice,3.88,.79)
     }
   }
 }
 box(a,ink,0,5.22,-18,10.4,1.71,.54)
 box(a,rust,0,6.13,-18,10.4,.17,.58)
 textPanel(a,0,5.23,-17.66,9.11,1.47,arrival?'07　 赤道发射场':'疏散专列　/　07')
}
function cab(cam){
 const g=group(cam)
 for(const d of [-1,1]){
  const side=group(g);side.scale.x=d
  pipe(side,ink,[1.08,-.92,-1.19],[1.18,.83,-1.27],.075)
  pipe(side,silver,[1.01,-.9,-1.18],[1.114,.84,-1.25],.017)
  box(side,ink,1.16,-.51,-.52,.181,.21,1.73)
  box(side,rust,1.066,-.399,-.52,.065,.052,1.67)
  soft(side,ink,.594,-.533,-.794,.54,.28,.48,.065)
  const console=group(side,.588,-.379,-.802)
  console.rotation.set(-.68,.17,0)
  soft(console,steel,0,.015,0,.418,.19,.059,.018)
  for(let i=0;i<8;i++){
    box(console,i===7?rust:ice,-.168+i*.047,.044,.041,.024,.041,.008,true)
    box(console,i%2?white:ink,-.168+i*.047,-.036,.039,.032,.024,.016)
  }
 }
 box(g,ink,0,.762,-1.12,2.9,.18,.34)
 box(g,black,0,-.731,-1.16,2.9,.31,.44)
 box(g,steel,0,-.55,-.93,2.24,.113,.41)
 for(let i=-7;i<8;i++)box(g,ink,.042*i,-.475,-.935,.022,.04,.24)
 const dials=group(g,0,-.475,-.724);dials.rotation.x=-.56
 soft(dials,ink,0,-.049,0,.669,.36,.121,.03)
 box(dials,0x132c40,0,-.033,.069,.61,.276,.013,true)
 const display=mfd(dials,0,.02,.093,.488,.164,0)
 batch(g,false)
 const lever=group(cam,.302,-.576,-.521)
 cyl(lever,edge,0,.112,0,.02,.26)
 soft(lever,black,0,.255,0,.154,.08,.103,.024)
 box(lever,rust,0,.255,.051,.11,.024,.011)
 batch(lever,false)
 return {lever,display}
}
function environment(scene){
 const rand=rng(5977),fixed=group(scene)
 rails(fixed);station(fixed,0,false);station(fixed,L,true)
 const hills=group(scene),forest=group(scene),waves=estuary(scene,-16.16,-L*.5)
 const valley=shuttleValley(scene,L,point),lights=railCity(scene,L,point)
 for(let i=0;i<233;i++){
   const side=i%2?1:-1,d=rand()*755-95,x=point(d)[0]+side*(22+rand()*58),h=rand()*59
   if(i%4===0)box(hills,0x453936,x,-12,-d,6,9,11)
 }
 for(let i=0;i<762;i++){
   const side=i%2?1:-1,d=rand()*653-51,x=point(d)[0]+side*(7+rand()*42),h=rand()*22+15
   cyl(forest,0x60443a,x,h*.5-16,-d,.62,h,.21,7)
   for(let n=0;n<2;n++)cyl(forest,n?0x4e8c61:0x28645a,x,h-20+3*n,-d,3.8-n,7.67,.14,7)
 }
 for(const x of [-30,17,49]){
   const site=group(fixed,x,-6,-L-68-x*.21)
   cyl(site,ink,0,3,0,15,6,15,16)
   const ship=group(site,0,6,0);ship.scale.setScalar(1.45)
   vessel(ship)(3,null,0,false)
   for(let j=0;j<4;j++){
    box(site,steel,7+j%2*3.43,22,Math.floor(j/2)*3.32,.37,41,.47)
    for(let n=0;n<7;n++)box(site,rust,8.75,8+n*5.22,1.63,4.47,.38,4.38)
   }
   for(let i=0;i<7;i++){
     const y=8+i*5.22
     pipe(site,silver,[7,y,3.31],[10.43,y+5.22,3.31],.22)
     pipe(site,silver,[10.43,y,3.31],[7,y+5.22,3.31],.22)
   }
   light(site,7,43,0,0xff2827,.26)
 }
 batch(fixed,false);for(const g of [forest,hills])batch(g,false)
 return (i,t=0)=>{
    waves(t,skyGrades[i][0])
    if(t)return
    valley(i)
    hills.visible=i===1||i===4||i===2
    forest.visible=i===3||i===0
    lights(skyGrades[i][0],i===6||i===7||i===4)
 }
}
export function rail(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(71,1,.035,1050),skyUpdate=sky(scene)
 scene.add(cam);lighting(scene,.39)
 const sun=new T.DirectionalLight(0xffd8a5,2.83),ambient=new T.HemisphereLight(0xc6edfe,0x986f4d,1.47)
 sun.position.set(-84,36,-31);scene.add(sun,ambient)
 scene.fog=new T.FogExp2(0xeaac86,.0073)
 const {lever,display}=cab(cam),zone=environment(scene)
 const crowd=Array.from({length:14},(_,i)=>person(scene,i))
 const state={on:false,t:0,stage:0,x:0,v:0,decel:0,boarding:0,loc:'',name:'',chapter:0,near:false,remaining:0,estimate:0,score:0,feedback:''}
 const f=state
 function start(s){
   if(f.on||!s.campaign||!s.launches||earth(s)<=1||s.campaign.site>=64||pending(s.campaign))return false
   const c=s.campaign,i=chIndex(c)
   Object.assign(f,{on:true,mag:false,t:0,x:0,v:0,stage:0,decel:0,boarding:0,loc:region(c),name:routeNames[i],chapter:i,near:false,remaining:L,estimate:0,score:0,feedback:''})
   zone(i);sun.intensity=2.83-skyGrades[i][0]*1.71;scene.fog.color.set(tints[i])
   return true
 }
 function interact(s,sound){
   if(!f.on||s.ending)return ''
   if(f.stage===0){
     f.stage=1;f.boarding=0;sound.play('buy')
     return '车门开启　·　居民正在登车'
   }
   if(f.stage===2){
     if(f.remaining>12.51||f.remaining<-12.51)return '前往蓝色站台停靠区'
     if(f.v>0.44)return '先制动，停稳后再开门'
     const error=abs(f.remaining)
     f.stage=3;f.boarding=0;f.v=0;f.score=error<2.5?3:error<6.5?2:1
     sound.play(f.score===3?'win':'ping')
     return '到站误差 '+error.toFixed(1)+' 米　·　乘客正在下车'
   }
   return ''
 }
 function update(s,dt,gas,slow,sound){
   if(earth(s)<=1){f.on=false;return 'home'}
   f.t+=dt
   if(f.stage===1||f.stage===3){
     f.boarding=clamp(f.boarding+dt*.29,0,1)
     if(f.boarding===1){
       if(f.stage===1){f.stage=2;sound.play('whistle')}
       else{
         f.on=false
         const c=s.campaign
         c.trains++;c.stars+=f.score;c.tempo=90
         s.boost=Math.max(s.boost,45+30*f.score)
         s.ops.charge=Math.min(1000,s.ops.charge+12*f.score)
         s.ops.boostSeats=Math.min(40,s.ops.boostSeats+4*f.score)
         s.data+=unit(s.tier)*17*f.score
         runService(s,f.score);support(s,1,83+29*f.score)
         sound.play('ping')
         return f.loc+'专列到达　·　'+'★'.repeat(f.score)+'　协作加速 90 秒'
       }
     }
   }else if(f.stage===2){
     const top=32+perk(s,13)*2.4
     const pull=gas?3.64:0
     f.decel=slow?brake:gas?-pull:.41
     if(f.mag){
       const ideal=Math.min(top,Math.sqrt(Math.max(0,2*4.85*f.remaining)))
       f.decel=clamp((f.v-ideal)*12,-3.64,8.6)
       if(f.remaining<.27&&f.v<2.2){f.v=0;f.decel=0}
     }
     f.v=clamp(f.v-f.decel*dt,0,top)
     f.x+=f.v*dt
     f.remaining=L-f.x
     f.estimate=f.v*f.v/(2*brake)
     f.near=abs(f.remaining)<=12.5&&f.v<=.44
     if(f.remaining<-12.5){
        f.mag=false;f.x=L-85;f.remaining=85;f.v=11;f.estimate=f.v*f.v/(2*brake)
        sound.play('error')
        return '已越过站台　·　从进站信号处重新尝试'
     }
   }
 }
 function draw(renderer,t,s,settings){
   const [x,y,z]=point(f.x),[yaw,pitch]=direction(f.x)
   const boarding=f.stage===0||f.stage===1,door=f.stage===3||boarding
   const motion=settings.still?0:.012*sin(t*13)*f.v/32
   cam.position.set(x,y+2.93+motion,z)
   cam.rotation.set(pitch-.076,yaw,0,'YXZ')
   cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
   lever.rotation.x=f.decel*.093
   display(t,{title:'PORT 07   /   TR',code:f.mag?'MAG':'RUN',val:Math.round(f.v*3.6),unit:'KM/H',detail:'STOP   '+Math.round(f.remaining)+' M',frac:f.v/39,bearing:f.decel*.3,alarm:f.remaining-f.estimate<12})
   for(const [i,n] of crowd.entries()){
     const d=i%2===0?-1:1,p=clamp((f.boarding-i*.037)*2.039,0,1)
     const shift=f.stage===0?0:boarding?p:1-p
     n.g.visible=door&&shift<.96&&(boarding||p>.045)
     if(!n.g.visible)continue
     n.g.position.set(d*(4.21+.47*(i%4)-2.81*shift),1.41,-(boarding?0:L)-(3.1+i*.998)*(1-shift)+shift*.75)
     n.g.rotation.y=(boarding?0:Math.PI)-d*.63;n.pose(f.t*5.82+i,false,false,f.stage===0||p<=0?0:1)
   }
   zone(f.chapter,t)
   skyUpdate(cam,t,f.chapter/10,0,skyGrades[f.chapter])
   renderer.render(scene,cam)
 }
 return {state,start,interact,update,draw,warm:r=>r.compileAsync(scene,cam)}
}
