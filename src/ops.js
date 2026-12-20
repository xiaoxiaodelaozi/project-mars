import {credit} from './wishes.js'
import {perk,support,recoverPart,runService} from './campaign.js'
import {buy,earth,final,free,launch,problem,rates,seats,ships,TOTAL,unit} from './sim.js'
export const steps=[
 ['取出燃料芯','靠近橙色补给架，按 E 取出燃料芯','提取燃料芯',4.1,1.44,1.1],
 ['接入燃料管线','带着燃料芯走到注入口，按 E 接通管线','接入管线',1.73,1.28,-3.8],
 ['锁定航线','将准星移到火箭上的信标，按住左键校准','按住左键校准',0,8.2,-45],
 ['首航点火','回到控制台旁，按 E 发射第一班','点火发射',-1.06,1.36,-2.51]
]
export const kit=[
 ['聚束线圈','提高切割速度，扩大吸附角度','power'],
 ['分流电弧','每级多吸取一个相邻残骸','chain'],
 ['蜂群协议','部署一架自动采集无人机','drone']
]
export const missions=[
 ['失联的工程师','前往后方接驳桥解救工程师','扶起工程师',0,1.59,23.8],
 ['冷却管破裂','对准西侧冒烟的阀门，按住左键焊接','按住左键焊接',-8.8,1.34,2.15],
 ['救生舱断电','去接驳桥取出救生舱电池','取出应急电池',4.5,1.25,21.1],
 ['大气采样','瞄准空中的蓝色探针，按住左键扫描','按住左键扫描',-12,7.8,-16],
 ['撤离医疗队','前往接驳桥西侧救援医务员','扶起医务员',-4.4,1.3,21.35],
 ['天线过载','对准东侧的红色天线，按住左键修复','按住左键修复',9.4,1.6,4]
]
export const drop=['供电恢复','把应急电池插入能源中枢','安装电池',4.46,1.65,6.56]
export const exit=['最后一人','返回控制台按 E，发射最后一枚火箭','点火离开',-1.06,1.36,-2.51]
export function freshOps(done=false){
 return {stage:done?4:0,count:0,rank:0,power:0,chain:0,drone:0,jobs:0,jobWait:13,battery:false,peak:0,assisted:true,charge:0,orbitWait:0,gates:0,boostSeats:0}
}
export function validOps(q){
 if(!q)return true
 for(const [k,max] of [['orbitWait',84],['gates',1e9],['boostSeats',40]]){
  if(q[k]===undefined)q[k]=0
  if(!Number.isFinite(q[k])||q[k]<0||q[k]>max||k!=='orbitWait'&&!Number.isInteger(q[k]))return false
 }
 const cap={stage:4,count:1e9,rank:15,power:5,chain:5,drone:5,jobs:1e7,jobWait:80,peak:100,charge:1000}
 return Object.entries(cap).every(([k,limit])=>Number.isFinite(q[k])&&q[k]>=0&&q[k]<=limit&&(['jobWait','charge'].includes(k)||Number.isInteger(q[k])))&&typeof q.battery==='boolean'&&typeof q.assisted==='boolean'&&q.power+q.chain+q.drone===q.rank
}
export const threshold=q=>12+q.rank*6
export const skillReady=q=>q.rank<15&&q.charge>=threshold(q)
export function choose(q,i){
 if(!skillReady(q)||!kit[i])return false
 const k=kit[i][2];if(q[k]>=5)return false
 q.charge-=threshold(q);q.rank++;q[k]++
 return true
}
export function job(s){
 const q=s.ops
 if(!q||earth(s)===0)return null
 if(final(s))return exit
 if(q.stage<4)return steps[q.stage]
 if(earth(s)===1)return null
 if(q.jobWait>0)return null
 return q.battery?drop:missions[q.jobs%missions.length]
}
export function setStage(s){
 const q=s.ops
 if(q.stage>=4)return
 q.stage++;if(q.stage===2){s.fuel+=32;s.metal+=12}
 if(q.stage===4){
   s.metal=Math.max(7,s.metal);s.fuel=Math.max(6,s.fuel)
   q.charge+=4;return launch(s)
 }
 return true
}
export function finishJob(s){
 const q=s.ops
 if(job(s)===missions[2]){
   q.battery=true;return '应急电池已取出，送往能源中枢'
 }
 credit(s,'jobs');runService(s,1)
 q.jobs++;q.battery=false;q.jobWait=perk(s,22)?28:46
 support(s,1,64)
 if(s.campaign&&perk(s,23))s.campaign.calls=Math.min(10,s.campaign.calls+1)
 q.charge=Math.min(1000,q.charge+8)
 const u=unit(s.tier)
 s.metal+=58*u;s.fuel+=40*u;s.data+=29*u
 const improve=['drive','seats','drive','seats','drive','seats','drive','seats','drive'][q.jobs-1]
 if(improve){s[improve]=Math.min(improve==='drive'?5:4,s[improve]+1)}
 if(!s.hasAuto){s.hasAuto=s.auto=true;return '工程师接管调度，自动发射已开启'}
 if(!s.campaign?.city&&!s.relay){s.relay=true;return '施工无人机上线，火星自动扩建'}
 s.boost=Math.max(35,s.boost)
 return '救援成功，双倍生产 35 秒'
}
export function harvest(s,kind,streak,drone=false,serial=null){
 const q=s.ops
 const mult=(drone?.32:1)*(1+Math.min(2,streak*.053))*unit(s.tier)
 const reward=kind===3?[8,8,5]:kind===2?[.6,.6,3]:kind===1?[.7,4.3,.35]:[5,.8,.32]
 const values=reward.map(x=>Math.ceil(x*mult))
 s.metal+=values[0];s.fuel+=values[1];s.data+=values[2]
 support(s,0,kind===3?10:3.35,drone)
 if(!drone){
   recoverPart(s,serial)
   credit(s,'scrap');credit(s,'streak',streak)
   if(kind===3)credit(s,'rare')
 }
 q.count++;q.peak=Math.max(q.peak,streak);q.charge=Math.min(1000,q.charge+(kind===3?3:drone?.25:1))
 if(!drone&&streak>=8&&streak%8===0)q.boostSeats=Math.min(40,(q.boostSeats||0)+1)
 return values
}
// A field commander can finish the entire evacuation without opening a terminal.
export function foreman(s){
 const q=s.ops
 if(!q||!q.assisted||q.stage<4||final(s)||earth(s)<=1||s.ending)return ''
 if(!problem(s,'ship')&&buy(s,'ship'))return '新舰入列 · '+ships[s.tier][0]+'号'
 if(!s.campaign?.city&&(s.tier||!free(s))&&(!s.relay||!s.auto)&&free(s)<seats(s)&&buy(s,'home'))return '火星新增居住区'
 const deliveries=Number(s.launches>1&&!!s.campaign?.city?.veins)+(s.campaign?.rover||0)+(s.campaign?.evac||0)+(s.campaign?.trains||0)+(s.campaign?.landings||0)
 if(!s.hasAuto&&(q.count>=10||deliveries>0)&&buy(s,'auto'))return '无人调度上线 · 自动发射'
 if(!s.campaign?.city&&!s.relay&&(q.count>=36||deliveries>=2)&&s.tier>=2&&buy(s,'relay'))return '施工无人机上线 · 自动扩建'
 const min=Math.min(...s.levels),i=s.levels.indexOf(min)
 if(min<s.tier+1&&(q.count>=12||q.jobs>0||deliveries>0)&&buy(s,String(i)))return ['合金熔炉','燃料精炼厂','轨道实验室'][i]+'升至 '+s.levels[i]+' 级'
 if(q.jobs>=2&&s.drive<Math.min(5,s.tier-1)&&buy(s,'drive'))return '整备时间缩短 1 秒'
 if(q.jobs>=3&&s.seats<Math.min(4,s.tier-2)&&buy(s,'seats'))return '加装扩展客舱'
 return ''
}
