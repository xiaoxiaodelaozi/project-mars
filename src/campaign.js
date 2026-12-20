import {orbitalRecord,validOrbital} from './orbital.js'
import {pilotRecord,validPilot,validAid,reliefRecord,releaseGroup} from './aid.js'
import {newCity,validCity,cityBlocked,emergency} from './colony.js'
// The numbered evacuation regions and their four operations are the main campaign.
// No level checks real-world time or total play time. Each site's line has a maximum throughput.
export const LIMIT_PC=36000, SECTORS=64, MAX_SPEED=1.5
export const chapters=[
 ['潮线','海港铁路',['潮汐站','北堤灯塔','海底隧道','白帆码头','风车岛','南礁医院','海鸟台','旧船坞'],3000],
 ['风谷','高地空港',['黄沙镇','高塔农场','石桥村','大峡谷','风眼站','赤色盆地','太阳井','驼峰机场'],60000],
 ['冻土','极地电网',['蓝冰湾','永昼港','冬眠库','北辰山脊','冰下观测站','鲸歌湾','白夜镇','极点基地'],1200000],
 ['雨季','森林穹顶',['桉树林','梯田','玻璃花房','河口湿地','热带医院','雨燕塔','南方种子库','水上学校'],24000000],
 ['烽火','地下交通网',['灰岩谷','钢铁城','熔岩桥','灯火巷','长夜隧道','地下剧场','避难所','零号矿井'],410000000],
 ['漂流','海上都市',['环礁港','东海浮城','灯船','长风岛','珊瑚圃','南海鱼市','远洋研究站','太平洋平台'],3800000000],
 ['万家灯火','环陆轨道',['东站','西城广场','屋顶花园','旧博物馆','地下水道','顶楼电台','空中花园','中央车站'],6200000000],
 ['最后一班','赤道发射中心',['星港宿舍','维修间','候机楼','返航站','观星台','最后一公里','送别大厅','七号发射台'],8199999999]
].map(([name,build,where,total])=>({name,build,where,total}))
export const columns=[
 ['牵引','光束与连锁','grid'],['制造','工程与无人机','yard'],['航行','轨道与火星','orbit'],['守望','救援与协作','planet']
]
// Label, description, max rank, dependency index, icon.
export const talents=[
 ['磁场扩展','吸附角度每级提升 24% 。',3,-1,'target'],
 ['导热片','每级降低束流发热 18% 。',3,0,'grid'],
 ['余光','连击宽限每级延长 1.5 秒。',2,0,'time'],
 ['越级传导','连锁距离每级延长 2 米。',2,1,'rocket'],
 ['共振爆破','每 6 连击同时粉碎附近 3 枚残骸。',1,2,'data'],
 ['引力井','按 V 释放脉冲，大范围回收，冷却 22 秒。',1,4,'orbit'],
 ['精炼工艺','三条生产线每级增产 22% 。',3,-1,'metal'],
 ['新式旋翼','无人机每级加快 18% 。',3,6,'rocket'],
 ['循环舱','每级节省 15% 发射材料。',2,6,'fuel'],
 ['预制舱室','火星扩建容量每级增加 50% 。',2,8,'yard'],
 ['自动分拣','无人机补给工程队，从第二区起每轮少需一次手动回收。',1,7,'data'],
 ['协同网络','提高无人机补给量，从第二区起每轮再减一次手动回收。',1,10,'grid'],
 ['辅助导航','领航光环判定半径每级增加 12% 。',3,-1,'orbit'],
 ['稳定喷口','驾驶响应与火星车车速每级提升 15% 。',3,12,'rocket'],
 ['返回航路','领航任务整备时间每级缩短 15 秒。',2,12,'time'],
 ['探测阵列','火星采集半径每级增加 35% 。',2,13,'target'],
 ['穿云编队','领航每次过环获得两班双倍运力。',1,14,'planet'],
 ['星际接力','连续通过 3 环，补充工程队物资并获科研。',1,16,'grid'],
 ['疾行','甲板移动速度每级提升 12% 。',3,-1,'rocket'],
 ['现场工具','焊接与扫描速度每级提升 30% 。',3,18,'grid'],
 ['灯塔','每级增加 0.65 米任务交互范围。',2,18,'target'],
 ['应急储能','工程物资上限每级增加 60。',2,19,'fuel'],
 ['通讯网','救援呼叫间隔缩短到 28 秒。',1,20,'time'],
 ['守望相助','现场任务完成后，下一次交付获得 3 班双倍运力。',1,22,'earth']
]
export const startCampaign=()=>({
 site:0,phase:0,city:newCity(),aid:reliefRecord(),pilot:pilotRecord(),orbital:orbitalRecord(),cells:0,boarding:0,escort:0,beacons:0,packs:0,coolant:0,relays:0,locks:[],service:0,recovered:0,services:0,work:0,delivered:0,energy:42,xp:0,talents:talents.map(()=>0),
 choices:[],score:[0,0,0,0],pulse:0,bursts:0,rover:0,samples:0,
 records:[],chain:0,calls:0,completed:0,chapterTime:0,walk:0,
 landings:0,landingStars:0,bestLanding:0,trains:0,stars:0,tempo:0,previous:4,link:0,evac:0,contracts:0,marks:[],credit:0
})
export const chIndex=c=>Math.min(7,Math.floor(c.site/8))
export const region=c=>chapters[chIndex(c)].where[c.site%8]
export const pending=c=>!!c&&c.choices.length<Math.floor(c.site/8)
export const perk=(s,i)=>s.campaign?.talents[i]||0
// Early play teaches branching quickly. Later points are earned across the journey.
export const skillLimits=[55,145,280,460,690,975,1340,1770,2300,2930,3690,4580,5600,6780,8150,9700]
export const expertise=c=>skillLimits.filter(x=>c.xp>=x).length
export const points=c=>Math.min(32,expertise(c)+Math.floor(c.site/3))
export const available=c=>points(c)-c.talents.reduce((a,b)=>a+b,0)
export const room=s=>120+60*perk(s,21)
export const duration=(site,phase)=>site===0?[25,35,47,60][phase]:100+(site*17+phase*9)%23+Math.floor(site/16)*3
export const workTotal=Array.from({length:SECTORS},(_,n)=>[0,1,2,3].reduce((a,i)=>a+duration(n,i),0)).reduce((a,b)=>a+b,0)
// Each site has four independent sets of serialised parts. A direct magnetic
// lock recovers one serial. Splashes, pulse waves and drones give raw materials.
export const partsNeeded=c=>c.site>=SECTORS?0:c.site===0?[3,3,4,4][c.phase]:Math.max(1,3+Math.floor(c.site/32)+((c.phase+c.site)%2)-(c.talents[10]||0)-(c.talents[11]||0)-(c.city?.thruster>=3?1:0)-(c.orbital?.built>=3?1:0))
export const serviceNeeded=c=>c.site>=SECTORS?0:Math.floor((c.phase+1)/2)
export const serviced=c=>Math.max(0,serviceNeeded(c)-c.service)===0
export const partsReady=c=>c.locks.length>=partsNeeded(c)
export const serviceOptions='完成现场呼叫、专列、地球救援、出舱作业、样本交付、手动着陆、两星发射或手动领航穿过 3 环。'
export function recoverPart(s,id){
 const c=s.campaign
 if(!c||!s.launches||s.ending||pending(c)||partsReady(c)||!Number.isInteger(id)||id<0||id>=128||c.locks.includes(id))return false
 c.locks.push(id);c.recovered++
 if(c.coolant)c.coolant--
 if(partsReady(c))c.cells=Math.min(3,c.cells+1)
 c.tempo=Math.min(90,c.tempo+14)
 return true
}
export function runService(s,passengers=0){
 const c=s.campaign
 if(!c||!s.launches||s.ending||pending(c)||c.site>=SECTORS)return false
 if(passengers>0)c.boarding=Math.max(c.boarding,Math.min(3,passengers))
 if(c.service>=2)return false
 c.service++;c.services++
 return true
}
export function supplied(c){
 if(c.site>=SECTORS||pending(c))return 0
 return duration(c.site,c.phase)*Math.min(1,c.locks.length/partsNeeded(c),serviced(c)?1:.75)
}
export const blocked=c=>c.site<SECTORS&&!pending(c)&&c.work>=supplied(c)-1e-6
export const workNames=[
 ['铁路抢通','急救物资','引导登车','转运居民'],
 ['勘探岩层','开辟跑道','导航校验','空港接驳'],
 ['恢复供热','重启电网','融冰通道','极地接运'],
 ['种子归档','搭建穹顶','饮水净化','接送居民'],
 ['巷道勘测','排烟系统','架设电车','疏散工区'],
 ['修复浮桥','打捞船舱','校准航标','跨洋中转'],
 ['接通广播','调度夜车','护送家属','末班列车'],
 ['退役设备','封存档案','核验名册','全员登船']
]
export const taskName=c=>workNames[chIndex(c)][c.phase]
export const preference=c=>{
 const id=(c.site+c.phase*3+chIndex(c))%4
 return !c.site&&c.phase<3&&id===2?0:id
}
export const activityNames=['回收残骸','现场救援','轨道领航','火星勘探']
export function ready(s){
 const c=s.campaign
 if(!c||c.site>=64&&!pending(c))return 8199999999
 const n=chIndex(c),prev=n===0?1:chapters[n-1].total
 if(pending(c))return chapters[c.choices.length].total-(c.site===64?1:0)
 const t=(c.site%8+(c.phase+Math.min(1,c.work/duration(c.site,c.phase)))/4)/8
 // Smoothly release passenger lists to prevent long idle stretches between sites.
 return Math.min(8199999998,Math.max(c.aid?.floor||0,Math.floor(prev+(chapters[n].total-prev)*t)))
}
export function prioritySeats(s,fraction){
 const c=s.campaign
 if(!c||!s.launches||s.ending||pending(c)||c.site>=SECTORS)return 0
 const n=chIndex(c),base=n===0?1:chapters[n-1].total
 const stride=(chapters[n].total-base)/8
 const cap=Math.min(8199999998,Math.floor(base+stride*(1+c.site%8)))
 return releaseGroup(s,ready(s),cap,stride*fraction)
}
export const waiting=s=>Math.max(0,ready(s)-s.mars-s.flights.reduce((a,b)=>a+b.n,0))
export function upgradeTalent(s,i){
 const c=s.campaign,t=talents[i]
 if(!t||!c||available(c)<1||c.talents[i]>=t[2]||t[3]!==-1&&!c.talents[t[3]])return false
 c.talents[i]++
 return true
}
export function reassign(c){c.talents.fill(0);c.energy=Math.min(c.energy,120)}
export function chooseStory(s,which){
 const c=s.campaign
 if(!pending(c)||![0,1].includes(which))return false
 c.choices.push(which);c.chapterTime=0;c.energy=room(s)
 if(!which){s.boost=Math.max(s.boost,180);s.ops.boostSeats=Math.min(40,s.ops.boostSeats+8)}
 else{c.xp+=65;s.ops.charge=Math.min(1000,s.ops.charge+72)}
 return true
}
// Dispatch effort is shared by all activities. An order can use any combination.
export function support(s,kind,strength,robot=false){
 const c=s.campaign
 if(!c||c.site===64||pending(c))return
 if(robot&&(!perk(s,10)||c.energy<.1))return
 const value=strength*(preference(c)===kind?1.45:1)*(robot?perk(s,11)?.55:.21:1)
 const net=Math.min(room(s)-c.energy,value)
 c.energy+=net
 c.delivered+=net
 if(!robot){
   const varied=c.link>0&&c.previous!==kind
   if(varied)c.tempo=Math.min(90,c.tempo+55)
   else if(kind===preference(c))c.tempo=Math.min(90,c.tempo+Math.min(16,value*.49))
   c.previous=kind;c.link=100
   c.xp+=net*.38+(value-net)*.043
   c.score[kind]+=net+.15*value
 }
}
export function rate(s){
 const c=s.campaign
 if(!c||!s.launches||c.site>=SECTORS||pending(c)||blocked(c)||cityBlocked(s)||c.energy<=0)return 0
 const val=.72+Math.min(.36,c.energy/276)+(s.boost>0?.12:0)+Math.min(.07,c.site*.002)+(s.ops.rank*.004)+(c.tempo>0?.29:0)
 return Math.min(MAX_SPEED,val)
}
export function tickCampaign(s,dt,offline){
 const c=s.campaign
 if(!c||offline||s.ending||!s.launches||c.site===64)return
 c.pulse=Math.max(0,c.pulse-dt);c.link=Math.max(0,c.link-dt);c.tempo=Math.max(0,c.tempo-dt)
 const v=rate(s)
 if(!v)return
 const req=duration(c.site,c.phase),delta=Math.min(dt*v,req-c.work,supplied(c)-c.work,c.energy*1.72)
 c.work+=delta;c.completed+=delta;c.chapterTime+=dt
 c.energy=Math.max(0,c.energy-delta/1.72)
 if(c.energy<.00001)c.energy=0
 if(c.work<req-.000001)return
 c.work=0;c.delivered=0;c.phase++;c.locks=[]
 c.xp+=4
 if(perk(s,23)&&c.calls){s.ops.boostSeats=Math.min(40,s.ops.boostSeats+3);c.calls--}
 if(c.phase===4){
  c.phase=0
  c.marks.push(c.credit>=1?1:0);c.credit=0
  c.site++;c.service=0;emergency(s)
  c.records.push(Math.round(s.time))
  s.ops.charge=Math.min(1000,s.ops.charge+18)
 }
}
export function validCampaign(c){
 if(!c||typeof c!=='object')return false
 const positive=v=>Number.isFinite(v)&&v>=0&&v<1e12,whole=(x,cap)=>Number.isInteger(x)&&x>=0&&x<=cap
 const shape=startCampaign()
 if(c.orbital===undefined)c.orbital=orbitalRecord()
 if(!validOrbital(c))return false
 if(c.pilot===undefined)c.pilot=pilotRecord()
 if(!validPilot(c.pilot))return false
 if(c.aid===undefined)c.aid=reliefRecord()
 if(!validCity(c.city)||!validAid(c.aid))return false
 for(const k of ['cells','boarding','escort','beacons','packs','coolant','relays','service','services','recovered','landings','landingStars','bestLanding','trains','stars','tempo','previous','link','evac','contracts','credit'])if(c[k]===undefined)c[k]=shape[k]
 if(c.locks===undefined)c.locks=[]
 if(c.marks===undefined&&whole(c.site,64))c.marks=Array(c.site).fill(0)
 if(!Object.keys(shape).filter(k=>k!=='city'&&k!=='aid'&&k!=='pilot'&&k!=='orbital').every(k=>Array.isArray(shape[k])?Array.isArray(c[k]):positive(c[k])))return false
 if(!whole(c.landings,1e8)||!whole(c.landingStars,3*c.landings)||c.landingStars<c.landings||!whole(c.bestLanding,100)||!!c.landings!==!!c.bestLanding)return false
 if(!whole(c.trains,1e8)||!whole(c.stars,3*c.trains)||c.stars<c.trains||!whole(c.previous,4)||c.tempo>90||c.link>100||c.marks.length!==c.site||!c.marks.every(x=>whole(x,1))||!whole(c.evac,1e9)||!whole(c.contracts,64)||c.credit>1)return false
 if(!whole(c.site,64)||!whole(c.phase,3)||c.work>=duration(c.site,c.phase)||c.energy>240||c.site===64&&(c.phase||c.work))return false
 if(c.site<64){
   const n=chIndex(c),base=n===0?1:chapters[n-1].total
   const limit=pending(c)?base:Math.floor(base+(chapters[n].total-base)*(1+c.site%8)/8)
   if(c.aid.floor>limit)return false
 }
 if(![c.cells,c.boarding,c.escort,c.beacons,c.packs].every(x=>whole(x,3))||!whole(c.coolant,32)||!whole(c.relays,1e9))return false
 if(!whole(c.service,c.site===64?0:2)||!whole(c.services,128)||!whole(c.recovered,2048)||c.services<c.service||c.recovered<c.locks.length||
    c.locks.length>7||new Set(c.locks).size!==c.locks.length||!c.locks.every(x=>whole(x,127)))return false
 if(![Math.floor(c.site/8),c.site%8===0?Math.floor(c.site/8)-1:-1].includes(c.choices.length)||!c.choices.every(x=>whole(x,1)))return false
 if(c.records.length!==c.site||!c.records.every(positive)||c.score.length!==4||!c.score.every(positive)||c.talents.length!==talents.length)return false
 return c.talents.every((n,i)=>whole(n,talents[i][2])&&(!n||talents[i][3]===-1||c.talents[talents[i][3]]))&&available(c)>=0
}
