import {region,chIndex,runService,prioritySeats,pending,support,perk} from './campaign.js'
import {earth,unit} from './sim.js'
const {sin,cos,atan2,hypot,abs,sign,min,max,floor}=Math
const clamp=(n,a,b)=>max(a,min(n,b))
export const xRoad=[-52,0,52],zRoad=[56,0,-61,-122,-183],half=11
export const reliefLines=[
 ['潮水封路','诊所','渡轮上的最后一班护士。她手里还有一张没用过的船票。'],
 ['高架停电','气象站','观测员交来一支风速计。说是去火星还能用。'],
 ['冰雾断路','热源站','他们把保温毯留给了下一个人，最后谁也没有拿。'],
 ['河道暴涨','育苗站','有人抱着一盘新芽上了车，整车的人都在给它让座。'],
 ['隧道停风','矿井口','安全帽上的灯接连亮起。下井的人都已经回来了。'],
 ['海堤失压','避风港','一只旧罗盘留在了驾驶台上，指针还在找北。'],
 ['通信瘫痪','广播台','最后的播音员关了麦克风。车里有人替他说完那句晚安。'],
 ['连廊封闭','候机楼','人群里有人念出你的呼号。这回轮到他们来接你了。']
]
export function canRespond(s){
 return !!(s.campaign&&s.launches>0&&!s.ending&&earth(s)>1&&s.campaign.site<64&&!pending(s.campaign))
}
const near=(f,p)=>hypot(f.x-p.x,f.z-p.z)
const pathPoint=(i,j)=>({x:xRoad[i],z:zRoad[j],i,j})
const nearestIndex=(n,row)=>row.reduce((a,v,i)=>abs(row[a]-n)<=abs(v-n)?a:i,0)
export const roadAccess=(x,z,width=half)=>{
 if(x< -52-width||x>52+width||z>84||z< -183-width)return false
 return xRoad.some(n=>abs(n-x)<=width)||(z<=56+width&&zRoad.some(n=>abs(n-z)<=width))
}
export const activePoint=f=>f.target===0?f.shelter:f.target===1?f.grid:f.port
export function firstResponder(){
 const f={on:false}
 function start(s){
   if(f.on||!canRespond(s))return false
   const c=s.campaign,i=chIndex(c),trip=c.aid.trips,variant=(c.site+trip)%6
   const side=variant%2?2:0,opposite=2-side,depth=variant<2?2:variant<4?3:1
   const shelter=pathPoint(side,depth),grid=pathPoint(opposite,depth),port=pathPoint(1,4)
   const crates=[{x:0,z:38},{x:shelter.x*.54,z:0},{x:shelter.x,z:-26},{x:grid.x*.56,z:grid.z},{x:grid.x,z:Math.max(-157,grid.z-26)},{x:1,z:-152}]
   const barriers=[[-4.9,19],[5,-92],[side===2?-56:56,-30],[side===2?56:-56,-96],[19,-126],[-31,-179]]
   if(variant>=2){barriers[0][0]=4.9;barriers[1][0]=-4.9}
   Object.assign(f,{on:true,x:0,z:80,yaw:0,turn:0,v:0,t:0,chapter:i,variant,loc:region(c),site:c.site,trip,shelter,grid,port,
    people:4+(c.site+trip*3)%5,crates,barriers,boxes:0,collisions:0,impact:0,boost:0,braking:false,completed:false,
    following:false,auto:false,target:0,passengers:0,board:0,loading:false,restored:false,sync:0,charging:false,peak:false,
    over:false,attempts:0,perfect:false,goal:.44+((i+trip)%4)*.1,ping:0,route:[],log:'',line:0,clearance:0,angle:0,piloted:0,
    convoy:{x:grid.x+4,z:grid.z+5,yaw:0,distance:0},trace:[],lag:0,brief:0,deliver:false,summary:null,coast:0})
   nav();return true
 }
 // Orthogonal streets. Plan turns via the nearest intersection on the road
 // the truck is actually on. Steering always overrides the optional guide.
 function nav(){
   const b=activePoint(f),i=nearestIndex(f.x,xRoad),j=nearestIndex(f.z,zRoad)
   const dx=abs(f.x-xRoad[i]),dz=abs(f.z-zRoad[j])
   const path=[]
   let a=i,r=j
   if(f.z>56+half)path.push(pathPoint(i,0))
   else if(dx>7&&dz<dx&&i!==b.i){
      if((xRoad[i]-f.x)*(b.x-f.x)<0)a+=sign(b.i-i)
   }else if(dz>7&&dx<dz&&j!==b.j){
      if((zRoad[j]-f.z)*(b.z-f.z)<0)r+=sign(b.j-j)
   }
   if(!path.length&&near(f,pathPoint(a,r))>6.1)path.push(pathPoint(a,r))
   const vertical=()=>{while(r!==b.j){r+=sign(b.j-r);path.push(pathPoint(a,r))}}
   const horizontal=()=>{while(a!==b.i){a+=sign(b.i-a);path.push(pathPoint(a,r))}}
   if(b===f.shelter&&r===0){r++;path.push(pathPoint(a,r))}
   if(b===f.port&&r===4){horizontal();vertical()}
   else if(b===f.port){horizontal();vertical()}
   else if(a===b.i||r===b.j||r>1){vertical();horizontal()}
   else{horizontal();vertical()}
   if(!path.length)path.push(b)
   f.route=path
 }
 function select(i){
   f.target=i;f.auto=false;f.ping=0;nav()
 }
 function track(){
   if(!f.on||f.completed||f.loading)return
   if(f.charging)return
   f.auto=true;nav()
   const dest=f.route[0]
   if(abs(f.v)<.96&&dest)f.yaw=atan2(dest.x-f.x,f.z-dest.z)
 }
 function alternate(){
   if(f.completed||f.loading)return
   if(!f.passengers&&!f.restored)select(f.target===0?1:0)
   else if(f.passengers&&!f.restored)select(f.target===2?1:2)
   else select(f.passengers?2:0)
 }
 function restore(sound,perfect){
   f.restored=true;f.perfect=perfect;f.following=true;f.line=4;f.log='运输队已接入，请保持车距'
   f.trace=[{x:f.x,z:f.z}];f.convoy.x=f.grid.x+4;f.convoy.z=f.grid.z+3
   f.charging=false;f.sync=0
   sound.play('cell');select(f.passengers?2:0)
 }
 function cell(s,sound){
   if(!f.on||f.completed||f.loading||f.restored||near(f,f.grid)>15||abs(f.v)>3||!s.campaign.cells)return false
   s.campaign.cells--;restore(sound,true);return true
 }
 function message(str,n=2.36){f.log=str;f.line=n}
 function interact(s,sound){
    if(!f.on||s.ending||f.completed||f.loading)return
    if(f.charging)return
    const home=near(f,f.port)<15,source=near(f,f.shelter)<15,power=near(f,f.grid)<15
    if(abs(f.v)>3.25&&(source||home||power)){
      f.coast=1.86;message('正在刹车，停稳后再互动');return
    }
    if(source&&!f.passengers){
      f.v=0;f.loading=true;f.auto=false;f.line=0;f.board=0;sound.play('buy')
    }else if(power&&!f.restored){
      f.v=0;f.charging=true;f.auto=false;f.line=0;f.sync=0;f.over=false;f.peak=false;sound.play('start')
    }else if(home&&f.passengers){
      if(f.following&&near(f,f.convoy)>21){message('等运输车跟上，再交接乘客');return}
      deliver(s,sound)
    }else if(home&&!f.passengers)message('先到求救点接人')
    else message('跟随导航，在标记区停车')
 }
 function deliver(s,sound){
   if(f.completed||!f.on||!f.passengers||s.ending)return
   f.v=0;f.auto=false;f.completed=true;f.brief=0
   const c=s.campaign,a=c.aid,clean=!f.collisions,convoy=f.following?1:0
   const grade=1+convoy+Number(f.boxes>=2||clean)
   const skilled=f.piloted>1.45
   const fraction=.14+.07*grade+.02*f.boxes+(f.perfect?.06:0)+(skilled?.065:0)
   const queue=prioritySeats(s,fraction)
   const alloy=Math.ceil(unit(s.tier)*(18+f.boxes*13)*(clean?1.25:1))
   const fuel=Math.ceil(unit(s.tier)*(18+12*grade)),data=Math.ceil(unit(s.tier)*(8+7*f.boxes))
   a.last=queue;a.trips++;a.buses+=convoy;a.packages+=f.boxes;a.grade+=grade;a.best=max(a.best,grade);a.clean+=Number(clean)
   s.metal+=alloy;s.fuel+=fuel;s.data+=data
   if(skilled)c.cells=min(3,c.cells+1)
   s.ops.boostSeats=min(40,s.ops.boostSeats+grade*2);s.ops.charge=min(1000,s.ops.charge+grade*9)
   s.boost=max(s.boost,grade*25);runService(s,grade);support(s,1,60+grade*25)
   f.summary={queue,grade,alloy,fuel,data,clean,convoy,skilled}
   sound.play('win')
 }
 function traffic(dt){
    if(!f.following)return
    const a=f.convoy,d=near(f,a)
    if(near(f,f.trace.at(-1))>2)f.trace.push({x:f.x,z:f.z})
    if(f.trace.length>220)f.trace.shift()
    while(f.trace.length>1&&near(a,f.trace[0])<1.7)f.trace.shift()
    const pt=f.trace[0],range=near(a,pt)
    if((d>8.9||f.trace.length>7)&&range>.01){
      const speed=min(15.8,6+max(0,d-10)*1.06),k=min(1,dt*speed/range)
      a.yaw=atan2(pt.x-a.x,a.z-pt.z);a.x+=(pt.x-a.x)*k;a.z+=(pt.z-a.z)*k
    }
    a.distance=d
 }
 function drive(dt,axis,power,brake,s,sound){
    if(!f.auto&&abs(axis)>.18&&abs(f.v)>2)f.piloted+=dt
    if(abs(axis)>.15||power<-.07)f.auto=false
    if(f.coast>0){brake=true;f.coast-=dt}
    const dest=activePoint(f),distance=near(f,dest)
    if(f.auto){
      while(f.route.length>1&&near(f,f.route[0])<6.3)f.route.shift()
      const q=f.route[0]||dest,angle=atan2(q.x-f.x,f.z-q.z)-f.yaw,err=atan2(sin(angle),cos(angle))
      axis=clamp(err*1.89,-1,1)
      if(abs(err)>.22&&abs(f.v)>6||near(f,q)<16&&f.route.length>1&&f.v>9.8)brake=true
      if(distance<10.8){power=0;brake=true}
    }
    f.turn+=(axis-f.turn)*min(1,dt*7)
    const speed=19+perk(s,13)*1.4,acc=power>0?7.45:power<0?9:0
    f.braking=brake||power*f.v<0
    const goal=brake?0:power*(power<0?8:speed)
    const amt=dt*(brake?21:power?acc:8.9)
    f.v+=clamp(goal-f.v,-amt,amt)
    f.yaw+=f.turn*dt*(1.95-.6*min(1,abs(f.v)/20))*(f.v<-.2?-1:1)
    const dx=sin(f.yaw)*f.v*dt,dz=-cos(f.yaw)*f.v*dt
    const free=(x,z)=>roadAccess(x,z)&&!f.barriers.some(([a,b])=>abs(x-a)<2.73&&abs(z-b)<2.17)
    if(free(f.x+dx,f.z+dz)){f.x+=dx;f.z+=dz}
    else{
      if(free(f.x+dx,f.z))f.x+=dx
      if(free(f.x,f.z+dz))f.z+=dz
      if(f.impact<=0&&abs(f.v)>3.4){f.collisions++;f.impact=.78;sound.play('error')}
      if(f.auto){nav();if(abs(f.v)>1.56)f.v*=.51}
      else f.v*=.43
    }
    for(const a of f.crates)if(!a.taken&&near(a,f)<4.7){
       a.taken=true;f.boxes++;sound.play('harvest');message('已回收物资箱　×'+f.boxes,1.13)
    }
    if(!f.auto&&(f.ping-=dt)<0){f.ping=.3;nav()}
 }
 function update(s,dt,axis,power,brake,sound){
   if(!f.on)return
   if(f.completed){f.brief+=dt;return}
   if(earth(s)<=1||s.ending){f.on=false;return 'home'}
   f.t+=dt;f.line=max(0,f.line-dt);f.impact=max(0,f.impact-dt)
   if(f.loading){
      f.board=min(1,f.board+dt*.271)
      if(f.board>=1){
         f.loading=false;f.passengers=f.people;sound.play('ping')
         select(2);message(f.restored?'带领运输队前往发射场':'求救点已清空，可绕行恢复供电',3.8)
      }
   }else if(f.charging){
      if(brake&&!f.over){
         f.peak=true;f.sync+=dt*.66
         if(f.sync>=1)f.over=true
      }else if(!brake&&f.peak){
         const nailed=abs(f.sync-f.goal)<=.142
         if(nailed||++f.attempts>=2)restore(sound,nailed)
         else{f.peak=f.over=false;f.sync=0;message('再试一次，备用电源已就绪');sound.play('error')}
      }
   }else drive(dt,axis,power,brake,s,sound)
   if(f.following)traffic(dt)
   const dest=activePoint(f),where=f.route[0]||dest
   const angle=atan2(where.x-f.x,f.z-where.z)-f.yaw
   f.angle=atan2(sin(angle),cos(angle));f.clearance=near(dest,f)
   f.arrived=f.clearance<15
   const nearSource=!f.passengers&&near(f,f.shelter)<15,nearPower=!f.restored&&near(f,f.grid)<15,atPort=f.passengers&&near(f,f.port)<15
   f.place=nearSource?0:nearPower?1:atPort?2:-1
 }
 return {state:f,start,track,alternate,interact,cell,update}
}
