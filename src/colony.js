// A cell is 12 metres across in the local survey. Each inhabited block also
// supplies a network of identical neighbourhoods as the population grows.
export const CELL=12,RADIUS=9,SPAN=RADIUS*2+1,CENTER=RADIUS*(SPAN+1)
export const tile=(x,z)=>CENTER+x+z*SPAN
export const placeOf=i=>[i%SPAN-RADIUS,Math.floor(i/SPAN)-RADIUS]
export const reaches=(a,b)=>Math.max(Math.abs(a),Math.abs(b))
export const population=[0,3000,60000,1200000,24000000,410000000,3800000000,6200000000,8200000000]
export const tech=s=>Math.min(7,population.filter(x=>s.mars>=x).length-1)
export const radius=s=>Math.min(9,4+tech(s)+(s.campaign.city.finds.includes(3)?1:0))
export const catalog=[
 ['着陆核心','主干道接到这里，先遣队自备 16 个床位。',0,0,0,0,0,'target'],
 ['道路','直线或拐弯连接到中心。可拖动连续铺设。',1,0,0,0,0,'road'],
 ['太阳能','发电 10 单位。',8,0,0,10,0,'sun'],
 ['居住舱','新建一个社区。入住需要水、氧气和食物。',12,3,0,-1,0,'home'],
 ['制氧厂','为 3 个社区供氧。',9,2,1,-2,0,'oxygen'],
 ['水循环','供水 4 个社区。建在冰层上可供 8 个。',9,3,1,-2,0,'fuel'],
 ['温室','为 3 个社区提供食物，需要供水。',10,2,2,-2,0,'sprout'],
 ['采矿场','开采合金。建在矿脉上产量翻倍。',13,2,2,-2,0,'metal'],
 ['燃料厂','使用水和矿石生产燃料，为发射场供油。',14,3,2,-2,0,'yard'],
 ['发射场','开通移民航线，每座可接入 4 个社区，需燃料厂。',18,6,3,-2,0,'rocket'],
 ['核电站','发电 48 单位。需要带回矿石。',125,32,19,48,121,'grid',2,0],
 ['轨道港','运力提升，接入 2 个社区。大规模跨星运输需要轨道港。',560,142,135,-5,60000,'orbit',2,1],
 ['生态穹顶','绿化城市并为 6 个社区供氧和食物，需要水和冰芯。',3600,1200,870,-6,1200000,'sprout',2,2],
 ['气候塔','融冰、蓄水、恢复蓝天。需要遗迹资料。',12700,4000,2700,-7,410000000,'tower',4,3,1],
 ['太空电梯','让所有居民都能抵达。需要轨道港和旧城档案。',32000,11000,7100,-9,3800000000,'tower',5,4,2]
]
export const projects=[
 ['玄武岩谷','铁钛矿脉',-87,-48,'勘探队在黑色岩层中找到了适合冶炼的矿石。'],
 ['南极冰脊','地下冰层',67,77,'第一滴火星水，落进了一只从地球带来的搪瓷杯。'],
 ['旧城天文台','科研遗迹',44,-109,'穹顶里还存着旧探险队的星图，背面有一份气候塔的图纸。'],
 ['尘暴避难所','搜救信号',-66,94,'六名测绘员走出避难所。接过热水后，他们在地图上多画了一圈。'],
 ['失落的车站','旧城档案',110,-27,'墙上的名册记录了第一批建造者。太空电梯会刻下他们的名字。'],
 ['赤道中继站','救援信标',-123,9,'两名维修员卸下最后一台无线电。他们准备为新城重造一座电台。'],
 ['曙光号残骸','废弃飞船',83,15,'一块航行记录仪还在闪烁。备用发动机里有两份稀有矿物。']
]
export const incidents=['沙尘覆盖太阳能板','氧气过滤器失效','水泵冻结','温室病害','矿井断电','输油管泄漏','轨道港通讯中断','发射场液压故障']
const failures=[2,4,5,6,7,8,11,9]
export function newCity(legacy=16){
 return {lots:[],legacy,revision:0,fault:-1,repairCount:0,events:0,ore:0,ice:0,rare:0,thruster:0,veins:0,bestChain:0,autoOre:0,mined:0,finds:[],pioneers:0,sorties:0}
}
const int=(n,m)=>Number.isInteger(n)&&n>=0&&n<=m
export function validCity(b){
 if(!b||!Array.isArray(b.lots)||!Array.isArray(b.finds)||!int(b.legacy,8200000000)||!int(b.revision,1e10)||
 !int(b.fault+1,SPAN*SPAN)||!int(b.repairCount,8)||!int(b.events,8)||b.repairCount>b.events||
 !int(b.ice,1e9)||!int(b.ore,1e9)||!int(b.pioneers,8)||!int(b.sorties,1e9))return false
 if(!int(b.rare,1e9)||!int(b.thruster,4)||!int(b.mined,1e10)||!int(b.veins,1e9)||!int(b.bestChain,7)||!Number.isFinite(b.autoOre)||b.autoOre<0||b.autoOre>=1.001)return false
 const used=new Set([CENTER])
 if(!b.finds.every(i=>int(i,projects.length-1))||new Set(b.finds).size!==b.finds.length)return false
 if(b.lots.length>=SPAN*SPAN)return false
 for(const a of b.lots){
   if(!Array.isArray(a)||a.length!==2||!int(a[0],SPAN*SPAN-1)||used.has(a[0])||!int(a[1],catalog.length-1)||a[1]===0)return false
   used.add(a[0])
 }
 return b.fault===-1||b.fault!==CENTER&&used.has(b.fault)
}
export const deposit=i=>{
 const [x,z]=placeOf(i)
 if(i===CENTER)return 0
 const n=(15*x*x+23*z*z+17*x*z+x*51+z*7+4817)%31
 return n===0||n===7?7:n===4||n===27?5:0
}
export const nArchives=b=>Number(b.finds.includes(2))+Number(b.finds.includes(4))
const near=i=>{
 const a=[]
 if(i%SPAN>0)a.push(i-1)
 if(i%SPAN<SPAN-1)a.push(i+1)
 if(i>=SPAN)a.push(i-SPAN)
 if(i<SPAN*(SPAN-1))a.push(i+SPAN)
 return a
}
// Multi-source shortest path from every live road. Do not route through
// buildings, diagonals, or the seam between rows at the edge of the survey.
function connection(tiles,roads,connected,r){
 const frontier=Array.from(roads),parent=new Map(frontier.map(k=>[k,-1]))
 for(let i=0;i<frontier.length;i++){
   const at=frontier[i]
   for(const j of near(at)){
     if(parent.has(j)||reaches(...placeOf(j))>r)continue
     if(tiles.has(j)){
       if(connected.has(j))continue
       const route=[]
       for(let k=at;!roads.has(k);k=parent.get(k))route.unshift(k)
       return route
     }
     frontier.push(j);parent.set(j,at)
   }
 }
 return []
}
export const roadTouches=(id,n)=>near(id).some(j=>n.roads.has(j))
// Reserve an avenue and side streets for future expansion. Players can still
// build anywhere. The optional plan must leave at least one road exit.
export function guideLot(s,f,n=network(s)){
 const k=f.brush
 if(k===1&&n.route.length)return n.route[0]
 const r=radius(s),candidates=[]
 for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){
    const id=tile(x,z)
    if(n.tiles.has(id)||!roadTouches(id,n))continue
    const lane=z===0||(x-1)%3===0
    const edges=near(id).filter(j=>!n.tiles.has(j)&&reaches(...placeOf(j))<=r).length
    candidates.push({id,lane,score:Math.hypot(x,z)+(deposit(id)===k?-1.2:0)+(k===1?(lane?0:18)+(edges?0:46):0)})
 }
 if(k!==1&&(candidates.length<2||n.roads.size===1&&n.tiles.size>1))return -1
 const options=k===1?candidates:candidates.filter(p=>!p.lane)
 return options.sort((a,b)=>a.score-b.score)[0]?.id??-1
}
const cache=new WeakMap()
export function network(s){
 const b=s.campaign.city,t=tech(s),bonus=s.campaign.talents[9]||0
 const prev=cache.get(b)
 if(prev&&prev.rev===b.revision&&prev.t===t&&prev.bonus===bonus&&prev.nuclear===(b.ore>=2&&s.mars>=121))return prev
 const tiles=new Map(b.lots),roads=new Set([CENTER]),paths=new Map([[CENTER,[CENTER]]])
 tiles.set(CENTER,0)
 const queue=[CENTER],connected=new Set([CENTER]),broken=b.fault
 for(let n=0;n<queue.length;n++){
   const id=queue[n]
   for(const j of near(id)){
     if(!tiles.has(j)||connected.has(j))continue
     connected.add(j)
     paths.set(j,paths.get(id).concat(j))
     if(tiles.get(j)===1){roads.add(j);queue.push(j)}
   }
 }
 const count=catalog.map(()=>0)
 let supply=0,load=0,mine=0,water=0,loose=0
 for(const [id,k] of b.lots){
   if(!connected.has(id)){loose++;continue}
   if(broken===id)continue
   const d=catalog[k][5]
   if(d>0)supply+=d
   else load-=d
   count[k]++
   if(k===7)mine+=deposit(id)===7?2:1
   if(k===5)water+=deposit(id)===5?2:1
 }
 const powered=supply>=load,wet=water>0
 const ore=powered?mine:0,fuel=wet&&ore?count[8]:0,runway=fuel?count[9]:0,port=runway?count[11]:0
 const parks=powered&&wet?count[12]:0
 const climate=parks>0&&count[13]>0,elevator=!!(port&&climate&&count[14])
 const caps=[count[3],count[4]*3+parks*6,water*4+(climate?6:0),wet?count[6]*3+parks*6:0,runway*4+port*2]
 const per=Math.ceil(population[t+1]/((t+1)*2)*(1+bonus*.5))
 const homes=powered?Math.min(...caps.slice(0,4)):0
 let cap=homes?Math.min(homes*per,runway?caps[4]*per:160):0
 if(!port)cap=Math.min(cap,24000000)
 if(!parks)cap=Math.min(cap,410000000)
 if(!climate)cap=Math.min(cap,3800000000)
 if(!elevator)cap=Math.min(cap,6200000000)
 cap=Math.min(8200000000,Math.max(b.legacy,16,cap))
 const need=(i=0)=>{
   if(b.fault!==-1)return -2
   if(!count[2]&&!count[10])return 2
   if(!powered)return s.mars>=121&&b.ore>=2?10:2
   if(!count[3])return 3
   if(!wet)return 5
   if(!count[4]&&!parks)return 4
   if(!count[6]&&!parks)return 6
   if(!ore)return 7
   if(!fuel)return 8
   if(!runway)return 9
   if(t>=4&&!port)return 11
   if(t>=5&&!parks)return 12
   if(t>=6&&!climate)return 13
   if(t>=7&&!elevator)return 14
   if(cap>=population[t+1])return 0
   return [3,4,5,6,9][caps.indexOf(Math.min(...caps))]
 }
 const goal=need()
 const route=loose?connection(tiles,roads,connected,radius(s)):[]
 const value={nuclear:b.ore>=2&&s.mars>=121,route,tiles,roads,paths,connected,count,loose,load,supply,powered,caps,ore,water,fuel,runway,port,parks,climate,elevator,cap,goal,per,t,rev:b.revision,bonus}
 cache.set(b,value)
 return value
}
export function refreshCity(s){
 if(!s.campaign?.city)return
 const n=network(s)
 s.home=Math.max(n.cap,s.mars+s.flights.reduce((sum,f)=>sum+f.n,0))
}
export function recovery(s){
 const b=s.campaign?.city
 if(!b||b.fault<0||s.ending)return false
 b.fault=-1;b.revision++;b.repairCount++
 s.campaign.xp+=25;s.campaign.tempo=90
 refreshCity(s);return true
}
export function emergency(s){
 const c=s.campaign,b=c.city
 if(!b||b.fault!==-1||b.events>=8||c.site<3+b.events*8)return
 const item=b.lots.find(([i,k])=>k===failures[b.events]&&network(s).connected.has(i))
 if(!item&&c.site<7+b.events*8)return
 if(item){b.fault=item[0];b.revision++}
 b.events++;refreshCity(s)
}
export function reachable(s,id,k){
 const b=s.campaign.city,n=network(s)
 if(!int(id,SPAN*SPAN-1)||id===CENTER||reaches(...placeOf(id))>radius(s))return '超出建设范围'
 if(k===-1)return !n.tiles.has(id)?'这里没有建筑':id===b.fault?'请先修复设备':''
 if(!int(k,catalog.length-1)||k===0)return '请选择建筑'
 if(n.tiles.has(id))return '地块已占用'
 const a=catalog[k]
 if(s.mars<a[6])return '等待更多居民抵达'
 if((a[8]||0)>b.ore||(a[9]||0)>b.ice)return '驾驶火星车，交付样本获得矿石和冰芯'
 if((a[10]||0)>nArchives(b))return '驾驶火星车探索天文台和旧车站'
 if(s.metal+1e-6<a[2]||s.fuel+1e-6<a[3]||s.data+1e-6<a[4])return '建设物资不足，回收残骸或等待生产'
 return ''
}
export function buildAt(s,id,k){
 if(!s?.campaign?.city||!s.launches||s.ending||reachable(s,id,k))return false
 const b=s.campaign.city,removing=k===-1
 if(removing){
   const index=b.lots.findIndex(a=>a[0]===id)
   k=b.lots[index][1];b.lots.splice(index,1)
 }else b.lots.push([id,k])
 const spec=catalog[k],sign=removing?1:-1
 s.metal=Math.max(0,s.metal+sign*spec[2]);s.fuel=Math.max(0,s.fuel+sign*spec[3]);s.data=Math.max(0,s.data+sign*spec[4])
 b.ore+=sign*(spec[8]||0);b.ice+=sign*(spec[9]||0)
 b.revision++;refreshCity(s);return true
}
export function deliverOre(s,n){
 const b=s.campaign?.city
 if(!b)return
 b.sorties++;b.ore+=Math.max(2,Math.floor(n*.75));b.ice+=Math.max(1,Math.floor(n*.5))
}
export function investigate(s,i){
 const b=s.campaign?.city
 if(!b||!projects[i]||b.finds.includes(i))return false
 b.finds.push(i);b.revision++
 if(i===0)b.ore+=6
 if(i===1)b.ice+=5
 if(i===6)b.rare+=2
 if(i===3||i===5){b.pioneers+=i===3?6:2;s.campaign.boarding=3}
 s.data+=128*2**tech(s);s.campaign.xp+=42
 refreshCity(s);return true
}
export const districtTarget=c=>{
 const i=Math.min(7,c.site>>3)
 return c.site>=64?8200000000:Math.ceil(population[i]+(population[i+1]-population[i])*(1+c.site%8)/8)
}
export const cityBlocked=s=>s.campaign?.city&&s.campaign.phase===3&&(s.campaign.city.fault>=0||s.home<districtTarget(s.campaign))
export function cityMultiplier(s,i){
 if(!s.campaign?.city)return 1
 const n=network(s),b=s.campaign.city
 const crew=(1+.05*n.t+.025*b.pioneers)
 return 1+(i===0?n.ore*.36:i===1?n.fuel*.51:n.port*.43+n.parks*.28+(n.climate?n.count[13]*.44:0))*crew
}
// Longest straight street, with a preference for occupied lots on either side.
export function mainStreet(n){
 let best=0,street
 for(const [dx,dz] of [[0,1],[0,-1],[1,0],[-1,0]]){
   let score=0,length=0
   for(let j=1;j<=RADIUS&&n.tiles.get(tile(j*dx,j*dz))===1;j++){
     score+=4;length=j
     for(const sign of [-1,1]){
       const x=j*dx+sign*dz,z=j*dz-sign*dx
       if(reaches(x,z)<=RADIUS&&n.tiles.get(tile(x,z))>1)score+=2
     }
   }
   if(score>best){best=score;street=[dx,dz,length]}
 }
 return street
}

