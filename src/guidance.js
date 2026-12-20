import {availableHub} from './orbital.js'
import {job,steps,exit} from './ops.js'
import {waiting,partsReady,partsNeeded,serviced,pending,taskName,region,available,duration} from './campaign.js'
import {network,catalog,cityBlocked,districtTarget} from './colony.js'
import {earth,free,problem} from './sim.js'
import {icon} from './icons.js'

const $=id=>document.getElementById(id)
const lines=[
 ['找燃料','取出燃料芯','火箭还没有燃料。橙色补给架上有三支燃料芯。'],
 ['接管线','接入燃料管线','将手里的燃料芯装入红色注入口，给火箭供能。'],
 ['校准','锁定航线','对准火箭上的信标。持续校准，直到圆环充满。'],
 ['发射','首航点火','管线和航线都就绪了。送第一位乘客前往火星。']
]
// Choose one action that can be performed now. This is computed from the
// actual simulation each time, including after importing or resuming a save.
export function deckLesson(s,f,dir,touch=false){
 const c=s.campaign,q=s.ops,b=c?.city,a=job(s)
 if(!q||!c||!b||s.ending||!earth(s))return null
 const tip=(id,title,why,key,desktop,phone,act='',highlight='',section='下一步')=>({id,title,why,key,step:touch?phone:desktop,act,highlight,section})
 function fieldTask(){
   const stage=q.stage,first=stage<4,last=a===exit
   const label=first?'首航　'+(stage+1)+' / 4':last?'最终撤离':'甲板救援'
   const title=first?lines[stage][1]:a[0]
   const why=first?lines[stage][2]:last?'所有人都已抵达火星。只剩下你。':q.jobs?'完成呼叫，补充物资并记一次现场出勤。':'救回工程师，他会帮你自动发射。'
   const move=(key,text,mobile,action,el)=>tip('job',title,why,key,text,mobile,action,el,label)
   if((stage===3||last)&&dir&&Math.abs(dir.angle)>1.33)return move('R','返回发射控制台','点归位，返回发射控制台','home','home')
   if(f.near&&f.target===a){
     if(f.beam){
       if(!f.aimed)return move('H','对准菱形信标','点导航，对准菱形信标','track','find')
       const pct=f.align>0?'　'+Math.floor(100*f.align)+'%':''
       return move('空格',(first?'按住，完成校准':'按住，完成作业')+pct,(first?'按住校准，直到圆环充满':'按住焊接，直到圆环充满')+pct,'','big')
     }
     return move('E',a[2],'点互动，'+a[2],'interact','use')
   }
   if(stage===3||last)return move('R','返回发射控制台','点归位，返回发射控制台','home','home')
   if(!dir||dir.turn&&!f.assist||Math.abs(dir.angle)>.24)return move('H',stage===0?'转向橙色补给架':stage===1?'转向红色注入口':'转向目标','点导航，自动转向目标','track','find')
   return move('W',f.assist?'按住前进，靠近后自动停下':'按住前进，走到菱形旁','向上推左摇杆，靠近菱形','track','stick')
 }
 if(q.stage<4||a===exit||a&&f.assist===a)return fieldTask()
 if(earth(s)===1)return tip('wait','等待最后一班抵达','等所有人抵达火星，你就能发射最后一班。','','查看航班','查看航班','launch')
 if(pending(c))return tip('letter','火星来信','选择一封回信，下一条路线才会开通。','B','读信并选择','点此读信并选择','letter','notice')
 const initial=c.site===0,nonstop=c.site>=64
 function gather(){
    const n=c.locks.length,need=partsNeeded(c)
    const title=(initial&&!c.recovered&&n===0?'回收第一件残骸':'手动回收')+'　'+n+' / '+need
    const msg='瞄准不同的漂浮残骸，给工程队送零件。采矿也能补齐。'
    if(f.hot)return tip('salvage',title,msg,'','松开扳机，等待冷却','松开回收，等待冷却')
    if(f.lift>.25)return tip('salvage','首航成功','下一班需要更多零件。先用回收器收集漂浮残骸。','Y','试试锁定第一件残骸','点瞄准，锁定第一件残骸','aimPart','lock')
    if(f.focus>=0&&!c.locks.includes(f.focus))return tip('salvage',title,msg,'空格','按住，吸取发光的残骸','按住回收，吸取发光的残骸','','big')
    return tip('salvage',title,msg,'Y',n?'瞄准下一件残骸':'瞄准漂浮残骸','点瞄准，锁定下一件残骸','aimPart','lock')
 }
 const build=()=>{
   const n=network(s),goal=n.goal
   const title=b.fault>=0?'修复基地故障':n.loose?'接通道路':goal>0?'建设火星基地　·　'+catalog[goal][0]:'扩建火星基地'
   const why=b.fault>=0?'进入步行模式，前往橙色信标，按住修复。':'每个人都要有床位。按左上角的建设建议，再点闪烁地块施工。'
   return tip('city',title,why,'U','进入火星基地','点基地，开始建设','colony','surface')
 }
 if(b.fault>=0||cityBlocked(s)||free(s)===0&&s.home<8200000000||!nonstop&&s.home<districtTarget(c)&&free(s)<5)return build()
 const nextFlight=()=>tip('pilot','驾驶下一班火箭','按住点火，在青色区松开。有空床时，精准点火能多带乘客。','F','进入驾驶舱','点此进入驾驶舱','pilot')
 if(initial&&s.launches===1&&b.thruster&&waiting(s)>0&&!s.auto&&!problem({...s,cool:0},'launch'))return nextFlight()
 if(initial&&!b.veins&&!b.thruster&&c.recovered>=3&&s.launches===1)return tip('ore','去火星采矿','导航到第一条矿脉。采完 6 个亮点，用稀有矿物改装火箭。','M','驾驶勘探车','点此驾驶勘探车','rover','menu')
 if(initial&&b.veins&&b.thruster===0&&b.rare>0&&!problem(s,'thruster'))return tip('nozzle','稀矿改装火箭','你带回了稀有矿物。熔制喷口，让每班火箭载人更多。','1','打开发射终端，选择熔制','点此打开发射终端，选择熔制','launch')
 if(initial&&s.launches>=2&&s.home<districtTarget(c)&&!b.lots.length)return build()
 if(!nonstop&&!partsReady(c))return gather()
 if(!s.auto&&waiting(s)>0&&!problem({...s,cool:0},'launch')&&!s.hasAuto)return nextFlight()
 if(a&&(!s.hasAuto||!serviced(c)||q.battery))return fieldTask()
 if(!nonstop&&!serviced(c))return tip('rescue','接回等待的居民','本区需要两次出勤。完成一次接送，乘客就能提前登机。','O','驾驶地球救援车','点此驾驶地球救援车','rescue','menu')
 if(!s.auto&&s.hasAuto)return tip('auto','恢复自动发射','无人调度已解锁。打开自动发射，空床和材料充足时就能持续运人。','1','打开发射终端','点此打开发射终端','launch')
 if(!s.auto&&waiting(s)>0&&problem({...s,cool:0},'launch')==='资源不足')return tip('energy','补充发射材料','按住回收能取得合金和燃料。','Y','瞄准漂浮残骸','点瞄准，锁定下一件残骸','aimPart','lock')
 if(!nonstop&&s.home<districtTarget(c)&&(!b.lots.length||c.phase>=2))return build()
 if(!nonstop&&c.energy<10)return tip('energy','补充工程物资','回收残骸或完成一次现场行动，可以让工程队继续工作。','Y','瞄准漂浮残骸','点瞄准，锁定下一件残骸','aimPart','lock')
 if(!nonstop&&availableHub(c)&&c.orbital.built<3&&!a)return tip('yard','扩建轨道船坞','出舱后切换到工程频道，完成三次作业获得永久升级。','L','出舱，按 R 切换至工程','点此出舱，再点工程','eva','lesson','可选任务')
 if(a)return fieldTask()
 if(nonstop)return tip('last','护送最后的乘客','让剩余航班起飞。仅剩自己时，回到控制台点火。','1','查看航班','查看航班','launch')
 if(available(c)>0)return tip('talent','可学习天赋　+'+available(c),'新天赋可以加快回收、工程或航行。以后可以免费重选。','T','查看天赋','点此查看天赋','talent','notice','工程进行中')
 const work=Math.floor(100*c.work/duration(c.site,c.phase))
 return tip('working',region(c)+'　·　'+taskName(c)+' '+work+'%','工程队正在施工。你可以继续营救居民，提前为下一轮备好物资。','O','接送更多居民','点此前往救援','rescue','menu','工程进行中')
}
let prev='',tipKey='',pointer=''
const keycap=k=>k?'<kbd>'+k+'</kbd>':''
export function spotlight(el=''){
 if(pointer===el&&(!el||document.querySelector('.teachControl')))return
 pointer=el
 for(const o of document.querySelectorAll('.teachControl'))o.classList.remove('teachControl')
 if(el){
    const o=el==='lesson'?document.querySelector('#task .lesson'):el==='stick'?$('stick'):document.querySelector('#fingers .'+el)
    if(o)o.classList.add('teachControl')
 }
}
export function paintLesson(s,w,tip,touch){
 const task=$('task'),cue=$('guideCue'),help=$('helpNow')
 const on=!!tip
 document.body.classList.toggle('learning',on)
 help.hidden=!s.campaign
 if(!on){prev='';cue.hidden=true;spotlight();return}
 const q=s.ops
 const stage=q.stage,first=stage<4,field=tip.id==='job'
 const pips=first?'<span class="checkpoints">'+lines.map((a,i)=>'<em class="'+(i<stage?'done':i===stage?'now':'')+'">'+(i<stage?'✓ ':'')+a[0]+'</em>').join('')+'</span>':''
 const colors=tip.highlight==='use'||tip.highlight==='big'||tip.highlight==='stick'
 const a=job(s),call=a&&!field&&a!==exit?'<button class="callOffer" data-act="track">'+(touch?icon('rescue'):keycap('H'))+' '+a[0]+'　'+icon('go')+'</button>':''
 const html='<button class="lesson" data-act="'+(tip.act||'help')+'"><small>'+tip.section+'</small><b>'+tip.title+'</b><span class="lessonWhy">'+tip.why+'</span>'+pips+'<span class="lessonTouch">'+tip.step+'</span></button>'+call
 if(html!==prev||!task.firstElementChild?.classList.contains('lesson')){
   task.innerHTML=html;prev=html
 }
 task.classList.toggle('hasAction',!!tip.act)
 cue.hidden=touch
 if(!touch){
   const caption=keycap(tip.key)+'<span>'+tip.step+'</span>'
   if(tipKey!==caption){cue.innerHTML=caption;tipKey=caption}
   cue.className=colors?'ready':''
   cue.dataset.act=tip.act||'help'
 }
 spotlight(touch&&['pilot','rover','launch','rescue'].includes(tip.act)?'lesson':touch?tip.highlight:'')
 // The target marker already prompts nearby interaction. Do not let a
 // different terminal behind it issue a competing instruction.
 document.body.classList.toggle('lessonJob',field)
}
export function crumbs(w,show){
 const root=$('breadcrumb'),state=w.ops.state
 const dir=show&&!state.near?w.ops.directionHint():null
 root.hidden=!dir||Math.abs(dir.angle)>.75
 if(root.hidden)return
 const p=w.player,dx=dir.x-p.x,dz=dir.z-p.z
 for(let i=0;i<root.children.length;i++){
   const el=root.children[i],d=1.49+i*.81
   if(d>dir.distance-.85){el.hidden=true;continue}
   const point=w.ops.gps(['','','',p.x+dx*d/dir.distance,.46,p.z+dz*d/dir.distance])
   el.hidden=point.behind||point.y>.84||point.y<.15||point.x<.04||point.x>.96
   if(el.hidden)continue
   el.style.left=point.x*100+'%';el.style.top=point.y*100+'%'
   el.style.transform='translate(-50%,-50%) scale('+Math.max(.37,1.11-i*.119)+') rotate('+(-dir.angle)+'rad)'
 }
}

const routePlan=[
 ['点燃第一枚火箭','找燃料、接管线、锁定航线，最后回到控制台发射。'],
 ['回收工程零件','锁定漂浮残骸，再持续回收。必须是不同目标，自动采集只提供资源。'],
 ['改装火箭','导航找到矿脉，靠近调查，采完六个亮点再熔制喷口。'],
 ['让居民有家可住','从着陆核心向外铺路，接上电力、住宅、水、氧气和温室。'],
 ['接居民登机','每个地区完成两次现场行动。救援、专列、采矿或操纵火箭拿两星都可以。'],
 ['开通下一地区','每区四轮工程。每轮补足零件，留意现场出勤和床位。每章最后记得回信。']
]
export function guideContent(s,tip,enabled,touch){
 const b=s.campaign?.city,c=s.campaign
 const seen=[s.launches>0,c?.recovered>=3,b?.thruster>0,s.home>16,c?.services>=2,c?.site>0]
 const list=routePlan.map(([h,msg],i)=>'<li class="'+(seen[i]?'passed':'')+'"><i>'+(seen[i]?'✓':String(i+1).padStart(2,'0'))+'</i><div><b>'+h+'</b><p>'+msg+'</p></div></li>').join('')
 const here=tip?'<div class="lessonNow"><small>'+tip.section+'</small><h3>'+tip.title+'</h3><p>'+tip.why+'</p><button class="moreNow" data-act="resume-tip">'+(touch?'':keycap(tip.key))+tip.step+icon('arrow')+'</button></div>':''
 const explain=touch?'左下摇杆移动，滑动空白区域转向。发光的按钮就是下一步。':'鼠标转向，WASD 移动。按 H 对准目标，按 E 互动。Q 释放鼠标，R 回到控制台。'
 return here+'<p class="lessonNote">'+explain+'</p><h3>撤离路线</h3><ol class="journey">'+list+'</ol><button data-act="guide" class="rowbtn">完整操作指南'+icon('go')+'</button><button data-act="teaching" class="rowbtn">'+(enabled?'收起逐步指引':'开启逐步指引')+icon('target')+'</button>'
}
// Pausing to read never burns an ignition or handover window.
export function currentLesson(s,w,touch,city){
 if(!s.campaign||!s.ops||s.ending||!earth(s))return null
 const mode=(title,why,key,pc,phone,highlight='')=>({id:'vehicle',title,why,key,step:touch?phone:pc,act:'',section:'当前任务',highlight})
 if(city?.on){
   const n=network(s),b=s.campaign.city
   if(b.fault>=0)return mode('修复基地故障','点击步行，再点左上角的故障提示对准信标。走近设备，按住修复。','E','靠近后按住 E','靠近后按住修复')
   if(city.walk)return mode('步行参观','沿道路查看居民和建筑。返回规划可以继续建设。','Tab','返回规划','点规划，继续建设')
   return mode(n.loose?'接通道路':n.goal>0?catalog[n.goal][0]:'基地运转正常','点左上角建议选择建筑，再点闪烁地块施工。建筑紧贴道路才能运转。','H','定位建议地块','点左上角的建设建议')
 }
 if(w.truck?.state.on){
   const f=w.truck.state,d=f.drill
   if(d){
     if(d.hit===6){
       if(d.receipt||problem(s,'thruster'))return mode('矿物已运回','返回发射台，利用新材料升级火箭或继续撤离。','M','返回发射台','点返回','return')
       return mode('稀矿改装火箭','把稀有矿物熔成喷口，让每班多带乘客。','F','熔制喷口','点熔制','big')
     }
     const task='采集矿脉　'+d.hit+' / 6',why='依次开采发光的晶体。瞄准矿心能提高收益，连续命中有额外奖励。'
     return d.aligned?mode(task,why,'空格','按住，开采亮点','按住开采','big'):mode(task,why,'H','对准下一个亮点','长按亮点，或点瞄准','find')
   }
   if(f.nearby>=0)return mode('调查信号','靠近矿脉能伸出采矿臂。其他信号可能是资源、遗迹或居民。','E','调查眼前的目标','点调查','use')
   if(f.tour>=0)return mode('驶向信标','已辅助转向。靠近目标后松开油门，再开始调查。','W','按住前进，靠近后松开','向前推摇杆，靠近后松开','stick')
   return mode('寻找矿脉','先选中矿脉，车头会转向目标。再按住前进，靠近后调查。','H','选择矿脉','点导航','find')
 }
 if(w.response?.state.on){
   const f=w.response.state
   if(f.completed)return mode('接送完成','返回发射台或驾驶下一班火箭。','F','驾驶下一班','点驾驶','big')
   if(f.charging)return mode('恢复电力','按住蓄能，在青色区松开。也可以使用电芯直接恢复供电。','空格','按住空格，在青色区松开','按住蓄能，在青色区松开','big')
   if(f.loading)return mode('乘客登车中','等居民登车后再出发。想护送车队，可以改道变电站。','','等待乘客登车','等待乘客登车')
   if(f.place>=0&&Math.abs(f.v)<=3.25)return mode('救援交接','停车后开门、恢复电源或交接乘客。','E','与站点互动','点互动','use')
   return mode(f.passengers?'送回发射场':'驾车去避难所','沿蓝线驾驶，靠近后停稳再互动。改道修复变电站，能多带一支车队。',f.auto?'W':'H',f.auto?'按住前进，靠近后自动停下':'开启辅助转向',f.auto?'向前推摇杆':'点导航',f.auto?'stick':'find')
 }
 if(w.pilot?.state.on){
   const f=w.pilot.state
   if(!f.stage)return mode('推进器点火','整备结束后，按住点火，在青色区松开。错过时自动点火。','空格','按住空格，在青色区松开','按住点火，在青色区松开','big')
   if(f.stage===1)return mode('轨道修正','把橙点移入圆圈，稳定一秒。达成后，着陆时能用信标消除横风。','WASD','把橙点移到圈内','用摇杆把橙点移到圈内','stick')
   return mode('航班交接','确认乘客清单可为后续两班增加座位。来不及操作时地勤会接管。','E','确认乘客清单','点交接','big')
 }
 if(w.train?.state.on)return mode('接驳专列','开门接人，等车门关闭后加速。预计停车点进入青色区就开始制动，停稳开门。','E','开门，W 加速，S 制动','互动开门，加速后及时制动')
 if(w.eva?.state.on&&w.eva.state.yard){
   const f=w.eva.state
   if(f.finish)return mode('轨道作业完成',f.receipt,'L','返回甲板','点返回','return')
   if(f.mount){
      const locked=f.mount.slots[f.mount.index]===0
      return mode('锁紧接口','从外到内依次旋转三圈，对准顶部卡口，再锁紧。辅助对准也能完成。',locked?'E':'A / D',locked?'锁紧':'旋转，或按 H 辅助对准',locked?'点锁紧':'点箭头旋转，或点辅助',locked?'big':'')
   }
   return mode('轨道工程','拖回卫星，修复接口，最后把运输舱送入船坞。每次交付都会保存进度。',f.near?'E':'W',f.near?'连接或交接':'推进至目标',f.near?'点互动':'向前推摇杆',f.near?'use':'stick')
 }
 if(w.eva?.state.on)return mode('出舱救援','对准太空舱，推进到附近连接磁索。再次导航，回到蓝色救援站交接。','H','导航，W 推进，E 互动','点导航，推摇杆靠近后互动')
 if(w.lander?.state.on)return mode('火星着陆','把橙点移到圈内。临近地面时按住制动，下降速度低于 2.8 米每秒。','H','可开启辅助着陆','可点辅助着陆')
 if(w.orbit?.flight.on)return mode('轨道领航','把雷达上的橙点移到青色标记上，穿过前方圆环。','WASD','控制飞行方向','推摇杆控制飞行方向','stick')
 return deckLesson(s,w.ops.state,w.ops.directionHint(),touch)
}
