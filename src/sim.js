import {boardGroup} from './aid.js'
import {newCity,network,refreshCity,cityMultiplier} from './colony.js'
import {credit} from './wishes.js'
import {perk,pending,support,waiting,tickCampaign,validCampaign} from './campaign.js'
import {validOps} from './ops.js'
export const TOTAL=8200000000, LIMIT=2700, STEP=.2
export const ships=[
  ['火种',1,0,'赤道发射场','一号舱已加压。首名乘客是负责启动火星氧气机的工程师。'],
  ['晨星',12,1,'前哨站','我到了。刚把一把地球土埋在了着陆点。等你们。'],
  ['白鲸',160,121,'地下居所','第一盏路灯亮了。孩子们管这条隧道叫银河街。'],
  ['拓荒者',2400,3000,'穹顶农场','今天吃到了第一颗自己种的番茄。留了种子，等你来种。'],
  ['天舟',36000,60000,'赤道铁路','红色沙漠里通车了。终点站挂着一块旧站牌，写着北京南。'],
  ['鲲鹏',600000,1200000,'环形城','两座城市间第一次有了时差。火星开始大到需要一张地图。'],
  ['长夜',9000000,24000000,'北海工程','冰川开始融化。海边的人听到了火星上的第一阵潮声。'],
  ['方舟',108000000,410000000,'蓝色黎明','赤道下起了小雨。没有人撑伞，他们都在等着雨落进手心。'],
  ['归乡',360000000,3800000000,'人类新家园','地球上的灯在一盏一盏熄灭。这里的每扇窗都为你留着灯。']
]
export const relics=[
 ['声音档案','一段清晨六点的录音。自行车铃响了两声，远处有人在叫卖早点。'],
 ['种子库','一袋编号 004 的水稻种子。纸袋上写着，春天记得泡水。'],
 ['海洋标本','一小瓶西太平洋海水。附有一张用蜡笔画的鲸。'],
 ['最后一课','黑板上用粉笔写着，明天的课，在另一颗星球继续。']
]
export const stories=[
 [1,'第一封回信','降落正常。无线电里传来一句带着喘息的问候，早上好，地球。'],
 [1000,'落地生根','第一千位居民刚刚下船。等待她的是早到三班的丈夫和女儿。'],
 [1000000,'跨越星海','最后一百万份手写登机单放进了档案馆。新系统已经接管全球港口。'],
 [1e8,'月台','海边的老人们把家里的钥匙挂在了候车厅。工作人员决定带走整面墙。'],
 [41e8,'灯火交接','超过一半的人已经抵达火星。夜班的调度员们第一次看见整座大陆陷入黑暗。'],
 [TOTAL-1,'最后一个人','清点完毕。控制台前的你，是留在地球上的最后一个人。再按一次点火，我们就到家了。'],
 [TOTAL,'一个都不能少','所有人安全抵达。地球的最后一段电波被完整记录下来。那是你说的，再见。']
]
export const make=(mode='relaxed')=>({
 v:1,mode,time:0,clock:LIMIT,metal:20,fuel:16,data:0,home:16,mars:0,flights:[],tier:0,
 launches:0,manual:0,cool:0,auto:false,hasAuto:false,boost:0,focus:0,drive:0,seats:0,
 levels:[0,0,0],archives:[],ending:'',last:0,overclock:0,scans:0,relay:false,shield:0,
 legacy:0,stamp:Date.now()
})
export const transit=s=>s.flights.reduce((a,b)=>a+b.n,0)
export const earth=s=>TOTAL-transit(s)-s.mars
export const free=s=>s.home-s.mars-transit(s)
export const final=s=>s.mars===TOTAL-1
export const unit=t=>Math.round(2.45**t*10)/10
export const rounded=arr=>arr.map(Math.ceil)
export const ratedSeats=(s,nozzle=s.campaign?.city?.thruster||0)=>Math.round(ships[s.tier][1]*(1+s.seats*.25+nozzle*.22)*(s.campaign?.city?1+Math.min(4,network(s).port)*.15:1)*(s.campaign?.orbital?.built>=2?1.15:1))*(s.ops?.boostSeats&&s.tier>0?2:1)
export const seats=s=>ratedSeats(s)
export const cadence=s=>10-s.drive-(s.campaign?.city?.thruster||0)*.5-(s.campaign?.orbital?.built ? .5 : 0)
export const rates=s=>[1.6,1.2,.55].map((r,i)=>r*(1+perk(s,6)*.22)*2.05**s.levels[i]*(1+s.archives.length*.12)*(s.focus===i+1?1.8:1)*(s.boost>0?2:1)*(1+s.legacy*.15)*cityMultiplier(s,i))
export const houseSize=s=>Math.min(TOTAL-s.home,ships[s.tier][1]*(10+perk(s,9)*5))
export const cost=(s,id)=>{
 const u=unit(s.tier)
 if(id==='thruster')return rounded([17,7,2].map(x=>x*4**(s.campaign?.city?.thruster||0)))
 if(id==='launch')return final(s)?[0,0,0]:rounded([7*u,6*u,0].map(n=>n*(1-perk(s,8)*.15)))
 if(id==='ship')return rounded([28*u,14*u,s.tier?24*u:4])
 if(id==='home')return rounded([32*u,0,10*u])
 if(id==='auto')return [35,15,10]
 if(id==='relay')return [240,240,150]
 if(id==='drive')return rounded([60,80,45].map(x=>x*4**s.drive))
 if(id==='seats')return rounded([120,40,65].map(x=>x*5**s.seats))
 if(id==='shield')return rounded([40,40,50].map(x=>x*6**s.shield))
 const n=s.levels[+id],m=2.55**n
 return rounded([18*m,9*m,(4+Number(id))*m])
}
export const afford=(s,c)=>s.metal>=c[0]&&s.fuel>=c[1]&&s.data>=c[2]
function pay(s,c){
 if(!afford(s,c))return false
 s.metal-=c[0];s.fuel-=c[1];s.data-=c[2]
 return true
}
export function problem(s,id){
 if(s.ending)return '任务已结束'
 if((id==='launch'||id==='auto')&&s.ops?.stage<4)return '请先完成首航'
 if(id==='launch'){
   if(earth(s)===0)return '指挥官正在飞行'
   if(earth(s)===1&&!final(s))return '等待全员抵达'
   if(s.cool>0&&!final(s))return '整备 '+Math.ceil(s.cool)+' 秒'
   if(!final(s)&&!waiting(s))return pending(s.campaign)?'有新来信':'接驳集结中'
   if(!final(s)&&free(s)<=0)return '需扩建火星'
 }
 if(id==='thruster'){
   const b=s.campaign?.city
   if(!b||b.thruster>=4)return '最高级'
   if(b.rare<1+b.thruster)return '需要稀有矿物'
 }
 if(id==='ship'){
   if(!ships[s.tier+1])return '最高级'
   if(s.mars<ships[s.tier+1][2])return '抵达人数不足'
 }
 if(s.campaign?.city&&(id==='home'||id==='relay'))return '请在地表选址建设'
 if(id==='home'&&s.home>=TOTAL)return '全部建成'
 if((id==='drive'&&s.drive>=5)||(id==='seats'&&s.seats>=4)||(id==='shield'&&s.shield>=4)||s.levels[id]>=12)return '最高级'
 if(id==='auto'&&s.hasAuto||id==='relay'&&s.relay)return '已启用'
 if(!afford(s,cost(s,id)))return '资源不足'
 return ''
}
export function buy(s,id){
 if(problem(s,id)||!pay(s,cost(s,id)))return false
 switch(id){
 case 'thruster':s.campaign.city.rare-=1+s.campaign.city.thruster++;break
 case 'ship':s.tier++;break
 case 'home':s.home=Math.min(TOTAL,s.home+houseSize(s));break
 case 'auto':s.hasAuto=s.auto=true;break
 case 'relay':s.relay=true;break
 case 'drive':case 'seats':s[id]++;break
 case 'shield':s.clock+=180;s.shield++;break
 default:s.levels[Number(id)]++
 }
 return true
}
export function launch(s,manual=true,precision=false){
 if(!manual&&earth(s)<=1||problem(s,'launch'))return 0
 const last=final(s),n=last?1:Math.min(earth(s)-1,free(s),precision?Math.ceil(seats(s)*1.25):seats(s),waiting(s))
 if(n<=0||!pay(s,cost(s,'launch')))return 0
 s.flights.push({n,t:last?14:8,max:last?14:8})
 if(!last&&s.ops?.boostSeats&&s.tier>0)s.ops.boostSeats--
 if(!last&&s.campaign?.boarding){
   const c=s.campaign
   c.escort=Math.max(c.escort,c.boarding)
   s.ops.orbitWait=Math.max(0,s.ops.orbitWait-12*c.boarding)
   c.boarding=0
 }
 if(s.campaign?.aid)boardGroup(s,n)
 s.cool=cadence(s);s.last=n;s.launches++
 if(manual)s.manual++
 if(last)s.auto=false
 return n
}
export function scan(s){
 if(s.overclock>0||s.ending)return false
 credit(s,'boost');support(s,1,32);s.scans++;s.boost=35;s.overclock=75
 const r=rates(s)
 s.metal+=r[0]*5;s.fuel+=r[1]*5;s.data+=r[2]*5;return true
}
export function collect(s,i){
 if(!relics[i]||s.archives.includes(i)||s.ending)return false
 support(s,1,65);s.archives.push(i);s.data+=rates(s)[2]*20;return true
}
export function tick(s,dt,offline=false,holdFlight=false){
 if(s.ending||dt<=0)return
 tickCampaign(s,dt,offline)
 const r=rates(s)
 s.metal+=r[0]*dt;s.fuel+=r[1]*dt;s.data+=r[2]*dt
 if(s.campaign?.city){
   const b=s.campaign.city
   b.autoOre+=dt*network(s).ore/85
   if(b.autoOre>=1){const n=Math.floor(b.autoOre);b.ore+=n;b.autoOre-=n}
 }
 if(!offline)s.time+=dt
 if(s.ops?.orbitWait)s.ops.orbitWait=Math.max(0,s.ops.orbitWait-dt)
 for(const k of ['cool','boost','overclock'])s[k]=Math.max(0,s[k]-dt)
 for(const f of s.flights)f.t-=dt
 const before=s.mars
 while(s.flights.length&&s.flights[0].t<=1e-8)s.mars+=s.flights.shift().n
 if(s.mars!==before)refreshCity(s)
 if(s.mars===TOTAL){s.ending='safe';return}
 if(s.mode==='urgent'&&!offline&&earth(s)>0){
   s.clock=Math.max(0,s.clock-dt)
   if(s.clock===0){s.ending='lost';return}
 }
 if(!s.campaign?.city&&s.relay&&s.auto&&free(s)<seats(s)&&s.home<TOTAL)buy(s,'home')
 if(!holdFlight&&s.auto&&earth(s)>1&&s.cool<1e-8){s.cool=0;launch(s,false)}
}
export function advance(s,seconds,offline=false,holdFlight=false){
 const end=Math.floor(seconds/STEP)
 for(let i=0;i<end&&!s.ending;i++)tick(s,STEP,offline,holdFlight)
 if(seconds-end*STEP>1e-7)tick(s,seconds-end*STEP,offline,holdFlight)
}
export function loadSave(raw){
 const a=JSON.parse(raw)
 if(a?.v!==1||!['relaxed','urgent'].includes(a.mode)||!['','safe','lost'].includes(a.ending))throw Error('存档版本不匹配')
 const s=make(a.mode)
 for(const [k,v] of Object.entries(s)){
   if(typeof v==='number'&&(!Number.isFinite(a[k])||a[k]<0||a[k]>1e18))throw Error('数值异常')
   if(typeof v==='boolean'&&typeof a[k]!=='boolean')throw Error('状态异常')
   if(Array.isArray(v)&&!Array.isArray(a[k]))throw Error('记录异常')
   s[k]=a[k]
 }
 if(a.campaign){
   if(a.campaign.city===undefined)a.campaign.city=newCity(a.home)
   if(!a.ops||!validCampaign(a.campaign))throw Error('行动记录异常')
   s.campaign=a.campaign
 }
 if(a.ops){
   if(!validOps(a.ops)||a.ops.stage<4&&a.launches>0)throw Error('现场数据异常')
   s.ops=a.ops
 }
 const range=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max
 if(!range(s.tier,8)||!range(s.drive,5)||!range(s.seats,4)||!range(s.focus,3)||!range(s.shield,4)||!range(s.legacy,10)||
 !range(s.home,TOTAL)||!range(s.mars,TOTAL)||s.levels.length!==3||!s.levels.every(n=>range(n,12))||
 s.archives.length>4||new Set(s.archives).size!==s.archives.length||!s.archives.every(i=>range(i,3))||
 s.flights.length>4||!s.flights.every(f=>range(f.n,TOTAL)&&f.n>0&&[8,14].includes(f.max)&&Number.isFinite(f.t)&&f.t>0&&f.t<=f.max)||
 !range(s.launches,1e12)||!range(s.manual,1e12)||!range(s.scans,1e12)||s.auto&&!s.hasAuto||s.mars+transit(s)>s.home||(s.ending==='safe')!==(s.mars===TOTAL))throw Error('记录不一致')
 refreshCity(s)
 return s
}
