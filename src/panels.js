import {guideContent} from './guidance.js'
import {shipName,languagePage,language,names as localeNames,english} from './locale.js'
import {wheel} from './instruments.js'
import {ships,stories,relics,TOTAL,earth,transit,free,final,rates,seats,cost,problem,cadence,houseSize} from './sim.js'
import {afterword,envelope,tree,report} from './journal.js'
import {waiting} from './campaign.js'
import {icon} from './icons.js'
export const full=n=>Math.floor(n).toLocaleString('en-US')
export function num(n){
 if(english&&n>=10000){const scale=n>=1e9?1e9:n>=1e6?1e6:1000;return Math.floor(n/scale*100)/100+(scale===1e9?'B':scale===1e6?'M':'K')}
 if(n<10000)return full(n)
 const step=n>=1e8?1e8:1e4
 const scale=n/step>=1000?1:n/step>=100?10:100
 return String(Math.floor(n/step*scale)/scale)+(step===1e8?'亿':'万')
}
export const time=n=>(n<3600?[Math.floor(n/60),Math.floor(n%60)]:[Math.floor(n/3600),Math.floor(n/60)%60,Math.floor(n%60)]).map(a=>String(a).padStart(2,'0')).join(':')
export const modeName=m=>m==='urgent'?'限时':'自由'
export const tabs=[['launch','发射','rocket'],['yard','工业','yard'],['mars','火星','planet'],['grid','能源','grid'],['log','档案','log']]
const names=['合金','燃料','科研'],icons=['metal','fuel','data'],colors=['#cfdeef','#ffba63','#73eeea']
const res=s=>[s.metal,s.fuel,s.data]
export const money=(vals,s)=>'<div class="money">'+vals.map((n,i)=>n||!s?'<span title="'+names[i]+'" style="--tint:'+colors[i]+'" class="'+(s&&res(s)[i]<n?'lack':'')+'">'+icon(icons[i])+num(n)+'</span>':'').join('')+'</div>'
export function resources(s){
 return res(s).map((n,i)=>'<div class="resource" style="--tint:'+colors[i]+'"><div>'+icon(icons[i])+'<b>'+num(n)+'</b></div><small>'+names[i]+' +'+rate(rates(s)[i])+'/s</small></div>').join('')
}
function rate(n){return n<100?n.toFixed(n<1?2:1):num(n)}
export const btn=(act,txt,cl='smallbtn',off=false)=>'<button data-act="'+act+'" class="'+cl+'" '+(off?'disabled':'')+'>'+txt+'</button>'
const prime=(act,txt)=>btn(act,txt,'primary')
const row=(act,txt)=>btn(act,txt,'rowbtn')
const note=str=>'<div class="note">'+str+'</div>'
const logrow=(ic,head,text)=>'<div class="logrow">'+icon(ic)+'<div><b>'+head+'</b><p>'+text+'</p></div></div>'
const label=(s,val)=>'<div class="setting"><span>'+s+'</span>'+val+'</div>'
const opt=(act,txt,on)=>btn(act,txt,'smallbtn'+(on?' active':''))
const flex=(...a)=>'<div class="flex">'+a.join('')+'</div>'
function offer(s,id,title,level,desc,verb='升级'){
 let lock=problem(s,id),max=['最高级','全部建成','已启用'].includes(lock)
 return '<div class="offer"><div><h3>'+title+'<small>'+level+'</small></h3><p>'+desc+'</p>'+(max?'':money(cost(s,id),s))+'</div>'+
 btn('buy-'+id,lock||verb,'smallbtn',!!lock)+'</div>'
}
const toggle=(act,on)=>opt(act,on?'已开启':'已关闭',on)
export function objective(s){
 if(final(s))return ['launch','最后一人','回到发射台，亲手点火离开地球']
 if(!s.launches)return ['launch','第一次点火','点击点火发射，送出首名乘客']
 if(!s.mars)return ['launch','飞向火星','首航已出发，等待着陆信号']
 const next=ships[s.tier+1]
 if(next&&s.mars>=next[2])return ['launch','解锁「'+next[0]+'」','研发新舰型，单次运送 '+num(next[1])+' 人']
 if(free(s)<seats(s)&&s.home<TOTAL&&!s.relay)return ['mars','扩建火星基地','剩余 '+num(free(s))+' 个床位，前往火星终端']
 if(!s.hasAuto)return ['launch','自动发射','安装无人调度，让下一班自动点火']
 if(!s.auto)return ['launch','恢复航班','启动自动发射或手动安排下一班']
 if(Math.min(...s.levels)<s.tier)return ['yard','强化生产线','提高合金、燃料与科研产量']
 if(s.tier>=2&&!s.relay)return ['mars','解锁自动扩建','让无人机提前为乘客建好住所']
 if(earth(s)<=1)return ['log','最后一班航班','等待乘客全部到达火星']
 if(s.tier>=2&&s.drive<Math.min(s.tier-1,5))return ['launch','升级引擎','缩短每班的整备时间']
 if(s.tier>=3&&s.seats<Math.min(s.tier-2,4))return ['launch','加装客舱','每次发射多运送 25% 的基础载客量']
 if(s.overclock<=0)return ['grid','校准反应堆','对准信号，让所有生产线暂时翻倍']
 return ['log',next?'下一阶段':'最终撤离',num(s.mars)+' / '+num(next?next[2]:TOTAL-1)+' 人抵达火星']
}
export const pageTitles={
 launch:['发射控制','01   /   FLIGHT CONTROL'],yard:['工业制造','02   /   FOUNDRY'],mars:['火星基地','03   /   HABITAT'],grid:['能源中枢','04   /   REACTOR'],log:['任务档案','05   /   ARCHIVE'],
 help:['下一步怎么做','MISSION GUIDE'],pause:['行动暂停','STANDBY'],settings:['系统设置','PREFERENCES'],guide:['操作指南','FIELD MANUAL'],modes:['行动模式','MISSION SELECT'],restart:['开始新行动','NEW MISSION'],erase:['确认重新开始','NEW MISSION'],result:['任务报告','MISSION REPORT'],backup:['存档管理','LOCAL DATA'],restore:['导入存档','RESTORE'],archive:['文明档案','MEMORY BANK'],tune:['信号校准','SYNCHRONIZATION']
}
function touchManual(){
 return [
   note('2087 年，地核失稳。你是赤道发射场最后一名指挥官。把 82 亿人送到火星，最后一个离开。'),
   logrow('target','移动和交互','左手推摇杆，推到底奔跑。右手滑动空白处转向。点导航对准目标，推摇杆靠近，再点互动。点归位回到发射台。'),
   logrow('rocket','现场首航','跟随发光按钮，取出燃料芯，接通管线。点导航对准火箭，按住校准。点归位再点互动，发射第一班。'),
   logrow('grid','磁力回收与救援','点瞄准，按住回收。拖动回收键能边转向边吸取。连续命中可升级工具。接到呼叫后，点导航赶到现场。'),
   logrow('rover','主动采矿','点行动，选勘探。点导航找矿，开近后点调查。长按亮点，或点瞄准再按住开采。采完六处，点熔制改装火箭。'),
   logrow('rocket','驾驶火箭','点行动，选驾驶。按住点火，进入青色区松开。用摇杆把橙点移到圈里，点交接。两星计一次出勤。也能在甲板归位后点互动快速发射。'),
   logrow('rescue','地球救援','点行动，选救援。点导航，沿线开车。停稳后点互动接人。可点改道去变电站，按住蓄能再松开，护送车队到发射场。'),
   logrow('book','八章撤离行动','点行动打开所有任务和终端。行动簿记录工程和乘客心愿，来信决定下一段航线，天赋可分配或重置。'),
   logrow('yard','建设与自动化','在工业终端升级生产线，调节工程队自动建设。收集甲板四角的金色档案可增加产量。'),
   logrow('home','亲手建设火星','首航后点基地。点左上角目标，再点标记建造。拖动铺路，双指缩放。让设施紧邻连通的道路，点步行进入街道。'),
   logrow('cell','现场接力','亲自锁定回收或开采矿脉，每区还需两次现场出勤。完成一轮回收获得电芯，可在专列、勘探车、救援和出舱时使用。'),
   logrow('descend','火星着陆','点行动，选着陆。摇杆横移，轻按制动减速。触地时距中心不超过 9 米，下降不超过 2.8、漂移不超过 2.6 米每秒。点辅助可托管，手动着陆计出勤。'),
   logrow('planet','地表调查','点导航切换勘探目标，靠近后点调查。沿路收集至少四件样本，穿过蓝色门架交付。点增压加速，归位重置路线。'),
   logrow('yard','接驳专列','点行动，选专列。点互动开门，乘客上车后按住加速。停车预测进入青色区时按住制动，停稳再点互动。越准，双倍生产越久。'),
   logrow('orbit','出舱救援','点行动，选出舱。点导航，用摇杆推进，右侧按键升降和制动。靠近太空舱点互动，再导航到蓝色救援站交接。'),
   logrow('orbit','轨道工程','第 2、4、6 章开放新设施。出舱后点工程，拖回卫星。点箭头或辅助对齐，依次锁紧三层接口，再运回货舱。'),
   logrow('orbit','领航与连击','研发白鲸号后点行动，选领航。用摇杆飞过圆环，每个环让一班运力翻倍。连续回收八次也能获得一次双倍班次。'),
   logrow('book','快捷操作','点指引查看下一步。暂停后可以拍照或切换详细仪表。在系统设置中切换触屏和键鼠，或导出存档到另一台设备。'),
   note(window.marsDesktop?'自动存档在本机。F11 或 Alt + Enter 切换全屏。离线最多推进 8 小时，不消耗限时时间。':'自动存档于本浏览器。离线最多推进 8 小时，不消耗限时时间。更换浏览器、网址或清理数据前请先导出存档。'),prime('close','知道了')
 ]
}
export function panelHTML(page,s,settings,ctx){
 if(page==='language')return languagePage()
 if(page==='wheel')return wheel(s,tabs)
 if(page==='letter')return envelope(s)
 if(page==='talent')return tree(s,ctx.focusNode)
 if(page==='journal')return report(s,ctx.chapter)
 const tab=tabs.some(([k])=>k===page)
 const [title,en]=pageTitles[page],next=ships[s.tier+1]
 const head='<header><div><div class="label">'+en+'</div><h2>'+title+'</h2></div>'+(page!=='result'?'<button class="x" data-act="close" aria-label="关闭">'+icon('close')+'</button>':'')+'</header>'
 const nav=tab?'<div class="tabs">'+tabs.map(([k,text,i])=>btn(k,icon(i)+text,k===page?'active':'')).join('')+'</div><div class="wallet">'+money(res(s))+'<small>生产运行中</small></div>':''
 const html=(...content)=>head+nav+'<div class="body">'+content.join('')+'</div>'
 switch(page){
 case 'launch':{
   const why=problem(s,'launch')
   return html(
    note(shipName(ships[s.tier][0])+'　'+full(seats(s))+' 人 / 班　·　整备 '+cadence(s)+' 秒　·　航程 8 秒'),
    final(s)?prime('returnPad','返回发射台'):'<div class="offer"><div><h3>手动点火</h3><p>可登舱 '+num(Math.min(earth(s)-1,free(s),seats(s),waiting(s)))+' 人</p>'+money(cost(s,'launch'),s)+'</div>'+btn('fire',why||'发射','smallbtn',!!why)+'</div>',
    s.launches&&s.campaign&&earth(s)>1?row('pilot','驾驶火箭　·　最多加座 25%'):'',
    next?offer(s,'ship','研发'+' '+shipName(next[0]),'T'+(s.tier+2),'单班载客 '+num(next[1])+' 人，需 '+num(next[2])+' 人抵达（已有 '+num(s.mars)+'）','研发'):note('最终舰型研制完成。请为最后一名乘客保留一枚火箭。'),
    s.campaign?.city?offer(s,'thruster','稀矿喷口','LV.'+s.campaign.city.thruster,'每级提升基础运力 22%，整备缩短 0.5 秒。稀有矿物 '+s.campaign.city.rare+' / '+(s.campaign.city.thruster+1),'熔制'):'',
    s.campaign?row('journal','地区接驳与工程队'):'',
    s.hasAuto?label('自动发射　'+(s.auto?(why||'待命'):''),toggle('auto',s.auto)):offer(s,'auto','无人调度','','资源和床位充足时自动点火。最后一班始终由你发射。','安装'),
    offer(s,'drive','引擎整备','LV.'+s.drive,'整备时间缩短 1 秒，最快 5 秒。'),
    offer(s,'seats','扩展客舱','LV.'+s.seats,'每级增加基础载客量的 25%。')
   )
 }
 case 'yard':return html(note('三条生产线独立运转。升级使对应产量提升至 2.05 倍。'),
    ...['合金熔炉','燃料精炼厂','轨道实验室'].map((name,i)=>offer(s,String(i),name,'LV.'+s.levels[i],names[i]+'每秒 +'+rate(rates(s)[i])+(s.levels[i]<12?' → +'+rate(rates(s)[i]*2.05):''))),
   s.ops?label('工程队自动建设',toggle('assisted',s.ops.assisted)):'',
   row('grid','调度能源')
 )
 case 'mars':return html(
   s.campaign?.city?prime('colony','进入火星地表建设　U'):'',
   note('火星 · '+ships[s.tier][3]+'<br>已抵达 '+full(s.mars)+'　 在途 '+full(transit(s))+'<br>空床 '+full(free(s))+' / 总床位 '+full(s.home)),
   s.campaign?.city?note('铺路连接居住舱与生命保障设施。新增住房由你选址，人口会带来更高的社区容量。'):offer(s,'home','新建居住区','+'+num(houseSize(s))+' 床','含氧气、水和食品配给。新舰型会提高单次扩建规模。','扩建'),
   s.campaign?.city?'':s.relay?note('施工无人机已上线。自动发射期间，空床不足一班时自动扩建。'):offer(s,'relay','施工无人机','','开启自动发射后，自动为下一班建造住所。','部署'),
   '<h3>火星来信</h3>',...ships.slice(1,s.tier+1).reverse().map(q=>logrow('planet',q[3],q[4])),s.tier?'':'<p>等待第一座前哨站的消息。</p>'
 )
 case 'grid':return html(
   note('切换供电优先级。选中的生产线提升 80%，其余保持基础效率。'),
   flex(...['均衡',...names].map((n,i)=>opt('focus-'+i,n,s.focus===i))),
   '<div class="offer"><div><h3>反应堆校准</h3><p>对准信号，获得一批物资及 35 秒双倍产量。'+(s.boost?'增幅剩余 '+Math.ceil(s.boost)+' 秒':'')+'</p></div>'+btn('tune',s.overclock>0?Math.ceil(s.overclock)+' 秒':'校准','smallbtn',s.overclock>0)+'</div>',
   s.mode==='urgent'?offer(s,'shield','地核稳定器','LV.'+s.shield,'每次可将撤离期限延长 3 分钟。','加固'):'',
   note('已收集 '+s.archives.length+(ctx.touch?' / 4 份文明档案。靠近甲板四角的金色存储器点互动，每份增加本次行动 12% 基础产量。':' / 4 份文明档案。靠近甲板四角的金色存储器按 E，每份永久增加本次行动 12% 基础产量。')),
   row('log','查看任务档案')
 )
 case 'log':return html(note(modeName(s.mode)+'行动　·　用时 '+time(s.time)+'　·　发射 '+s.launches+' 班<br>地球 '+full(earth(s))+'　火星 '+full(s.mars)+'　途中 '+full(transit(s))+(s.legacy?'<br>文明记忆加成 +'+s.legacy*15+'%':'')),
    '<h3>航行纪事</h3>',...stories.filter(a=>s.mars>=a[0]).reverse().map(([n,k,v])=>logrow('check',k+'　'+num(n)+' 人',v)),
    logrow('rocket','赤道发射场',ships[0][4]),'<h3>文明档案　'+s.archives.length+' / 4</h3>',
    ...relics.map(([k,v],i)=>s.archives.includes(i)?logrow('book',k,v):logrow('target','档案 0'+(i+1)+'　未收集',['背向火箭时，甲板右角','背向火箭时，甲板左角','面向火箭时，甲板左角','面向火箭时，甲板右角'][i])))
 case 'tune':return html(note(ctx.touch?'光标进入橙色窗口时点下方按钮。':'移动的光标落入橙色窗口时，按空格或点击下方按钮。'),
  '<div class="tuner"><i></i><b></b></div>',prime('sync','锁定信号'),' <p>失败后可以立即重试。校准成功后冷却 75 秒。</p>')
 case 'archive':return html(logrow('book',...relics[ctx.archive]),note('档案已装船。所有生产线基础产量 +12%。'),prime('close','继续探索'))
 case 'modes':case 'restart':return html(
   page==='restart'?note(s.ending==='safe'?'新行动将继承文明记忆。每次成功撤离可获得 15% 永久生产加成，最多 10 次。':'重新开始将替换当前行动。可先在系统设置中导出存档。'):'',
   ...[['relaxed','自由撤离',ctx.ops?'8 章，64 个地区。按自己的节奏，带最后一个人回家。':'没有倒计时，按自己的节奏迁移 82 亿人。'],['urgent','限时撤离',(ctx.ops?'10 小时':'45 分钟')+'后地核崩溃。可加固地核争取时间，暂停和离线期间不计时。']].map(([id,n,t])=>btn('mode-'+id,'<strong>'+n+'</strong><p>'+t+'</p>','choice'+(ctx.mode===id?' active':''))),
   prime(page==='modes'?'start':'erase',page==='modes'?'开始撤离':'下一步')
 )
 case 'erase':return html(note('将用新的'+modeName(ctx.mode)+'行动替换当前存档。此操作无法撤销。'),flex(btn('close','取消'),btn('new','确认开始','smallbtn danger')))
 case 'help':return html(guideContent(s,ctx.tip,settings.teaching,ctx.touch))
 case 'pause':return html(note(modeName(s.mode)+'行动　·　已保存 '+(ctx.storage?'到本机':'于本次会话')+'　·　用时 '+time(s.time)),
   prime('close','继续行动'),s.campaign?row('help','下一步怎么做'):'',row('guide','操作指南'),ctx.canPhoto?row('photo',ctx.touch?'隐藏界面拍照，轻触恢复':'隐藏界面拍照，按 F8 恢复'):'',ctx.canPhoto?row('detailed',settings.detailed?'返回简洁仪表':'显示详细仪表'):'',row('settings','系统设置'),row('restart','重新开始'),row('title','返回标题'),window.marsDesktop?row('quit','保存并退出'):'' )
 case 'guide':if(ctx.touch&&ctx.ops)return html(...touchManual())
   return html(
   note('2087 年，地核失稳。你是赤道发射场最后一名指挥官。把 82 亿人送到火星，最后一个离开。'),
   ctx.ops?logrow('rocket','现场首航','按 H 对准下一个目标，WASD 移动，靠近按 E。取燃料芯、接入管线、瞄准火箭按住左键或空格，再回控制台点火。'):logrow('rocket','发射第一班','按 E 或点击点火。乘客飞行 8 秒抵达。研发新舰型，尽早安装无人调度。'),
   ctx.ops?logrow('rover','主动采矿','M 上车，H 选矿，W 前进，靠近按 E 调查。H 瞄准亮点，按住空格开采。采完 6 处按 F 熔制，按 M 返回。手机可直接长按亮点。'):'',
   ctx.ops?logrow('rocket','驾驶火箭','首航后按 F 驾驶。按住空格，在青色区松开点火。WASD 把橙点移到圈内，按 E 交接。拿到两星算一次出勤。也可在甲板按 R 再按 E 快速发射。'):'',
   ctx.ops?logrow('rescue','地球救援','按 O 出发，H 辅助转向，按住 W 前进，停稳按 E 接人。可按 R 绕道变电站恢复电力，护送车队前往发射场。'):'',
   ctx.ops?logrow('grid','磁力回收与救援','按住左键扫过空中的残骸，连续命中有额外收益。按 Z、X、C 升级工具。工程队默认自动建设，可在工业终端关闭。响应现场呼叫可以改进舰队。'):'',
   logrow('yard','建设与自动化','升级三条生产线，扩建火星床位。'+(ctx.ops?'按 Tab 打开行动轮盘。':'右下角可远程操作终端。')+'收集甲板四角的金色档案可增加产量。'),
   logrow('target','移动和交互','WASD 移动，Shift 奔跑，拖动鼠标或方向键环顾，Q 锁定鼠标，I 切换详细仪表，F8 隐藏或恢复全部界面。靠近控制台按 E。触屏用左下摇杆和右侧滑动。'),
   logrow('book','快捷操作','F1 查看当前指引。1 至 5 打开终端，R 返回发射台，F 驾驶火箭。P 暂停，Esc 释放鼠标或关闭面板。'),
   ctx.ops?logrow('mark','八章撤离行动','按 J 查看工程。现场行动补充物资，供工程队疏散各地居民。按 B 收取章节来信。按 T 学习天赋。J 也会显示各地区的乘客心愿与纪念品，心愿可以跳过。旧版存档保留原进度，开启新行动可体验完整战役。'):'',
   ctx.ops?logrow('home','亲手建设火星','首航后按 U 或点基地。在着陆核心旁建造太阳能和居住舱，沿道路接通水、氧气、温室、矿场、燃料厂和发射场。点左上角目标定位建议地块。拖动平移，滚轮或双指缩放，点步行进入街道。'):'',
   ctx.ops?logrow('cell','现场接力','每轮亲自瞄准不同残骸。Y 对准下一件，长按回收。完成一轮获得一枚电芯。每区还需两次现场行动，详情见行动簿。电芯可在专列、火星车或出舱时按 F 使用。'):'',
   ctx.ops?logrow('descend','火星着陆','N 进入着陆舱。WASD 横移到平台，轻按空格减速。触地时偏差不超过 9 米、下降不超过 2.8、漂移不超过 2.6 米每秒。H 切换辅助驾驶。辅助着陆有物资，手动着陆可计入出勤。'):'',
   ctx.ops?logrow('rover','地表调查','驾驶火星车时用 H 选择目标。靠近冰层、遗迹或幸存者按 E 调查。送达样本还能带回矿石和冰芯。'):'',
   ctx.ops?logrow('yard','接驳专列','首航后按 K 发车。先按 E 打开车门，等乘客上车后按 W 加速。接近发射场时，根据预计停车位置按住 S 制动，停稳按 E 开门。停得越准，双倍生产时间越长。'):'',
   ctx.ops?logrow('planet','亲自驾驶火星车','首航后按 M 出发。WASD 驾驶，Shift 加速，沿金色样本前进。收集至少 4 件后经过蓝色门架。R 重置，M 返回。'):'',
   ctx.ops?logrow('orbit','轨道工程','第 2、4、6 章开放新设施。按 L 出舱，按 R 切换工程。拖回卫星，对准船坞后锁紧三层接口，再运回货舱。建成后所有航班受益。'):'',
   ctx.ops?logrow('orbit','出舱救援','首航后按 L 进入太空。按 H 面向目标，WASD 推进，空格上浮，C 下沉，Shift 制动。接近太空舱按 E 连接磁索，再按 H 转向蓝色救援站，靠近按 E 交接。L 退出。'):'',
   ctx.ops?logrow('orbit','领航与连击','研发白鲸号后，按 G 进入轨道领航。用 WASD 飞过光环，每个光环让一班火箭运力翻倍。回收时每连击 8 次也会获得一次双倍班次。'):'',
   note(window.marsDesktop?'自动存档在本机。F11 或 Alt + Enter 切换全屏。离线最多推进 8 小时，不消耗限时时间。':'自动存档于本浏览器。离线最多推进 8 小时，不消耗限时时间。更换浏览器、网址或清理数据前请先导出存档。'),prime('close','知道了'))
 case 'settings':return html(
   label('主音量　'+settings.volume+'%',slider('volume',0,100,settings.volume)),
   label('逐步指引',toggle('teaching',settings.teaching)),
   label('操作方式',flex(...[['auto','自动'],['touch','触屏'],['desktop','键鼠']].map(([k,n])=>opt('input-'+k,n,settings.input===k)))),
   label('详细仪表',toggle('detailed',settings.detailed)),
   label('环境音效',toggle('ambience',settings.ambience)),
   label('减少镜头晃动',toggle('still',settings.still)),
   label('视野　'+settings.fov+'°',slider('fov',54,90,settings.fov)),
   label('视角灵敏度　'+settings.sens+'%',slider('sens',25,200,settings.sens)),
   label('渲染质量',flex(...[['low','低'],['mid','中'],['high','高']].map(([k,n])=>opt('quality-'+k,n,settings.quality===k)))),
   label('自动调节分辨率',toggle('adaptive',settings.adaptive)),
   row('fullscreen','全屏'),row('language','语言　'+localeNames[language]),row('backup','存档管理'),'<p>火星计划　'+__BUILD__+'　 /　Three.js · MIT</p>',ctx.ops?'<p>NASA Earth Observatory · USGS Astrogeology · NASA Ames<br>Poly Haven · CC0</p>':''
 )
 case 'backup':return html(note(ctx.storage?(window.marsDesktop?'进度自动保存在用户目录 ProjectMarsPort07 下，同时保留上一份备份。':'游戏自动保存在当前浏览器。')+'导出文件可用于备份和跨设备迁移。':'本机无法写入。关闭前请务必导出存档。'),btn('export','导出存档','rowbtn',!ctx.saved),row('import','导入存档'),ctx.previous?row('previous','恢复上一次替换前的行动'):'')
 case 'restore':return html(note('导入后会替换本机的行动。已抵达火星 '+full(ctx.pending.mars)+' 人，已发射 '+ctx.pending.launches+' 班。'),flex(btn('close','取消'),btn('accept','确认导入','smallbtn danger')))
 case 'result':{
   const win=s.ending==='safe'
   return html('<h3>'+(win?'地球剩余人口':'地球失去联络')+'</h3><div class="score">'+(win?'0':full(earth(s)))+'</div>',
    note(win?'最后一枚火箭降落了。82 亿人，全员抵达。'+(s.archives.length===4?'四份档案已送入新建的地球博物馆。':''):'地核已崩溃。火星上的人们会记住每一班航船。下次行动可以优先升级生产线、引擎和地核稳定器。'),
    win&&ctx.ops&&s.campaign?.choices.length===8?prime('arrive','踏上火星　/　去看看他们的新家'):'',
    win&&s.campaign?.choices.length===8?row('ticket','保存我的纪念船票　·　PNG'):'',
    afterword(s),label('抵达火星',full(s.mars)+' 人'),label('行动用时',time(s.time)),label('发射班次',s.launches),label('文明档案',s.archives.length+' / 4'),
    s.ops?note('现场任务 '+s.ops.jobs+'　回收 '+s.ops.count+'　最高连击 '+s.ops.peak+'　领航过环 '+s.ops.gates):'',
    s.campaign?note('乘客心愿 '+s.campaign.contracts+' / 64　出舱救援 '+s.campaign.evac+'　勘探交付 '+s.campaign.rover):'',
    win?note('文明记忆　·　下次行动生产加成 +'+Math.min(10,s.legacy+1)*15+'%'):'',
    prime('restart','新的行动'),row('title','返回标题'))
 }
 }
}
function slider(k,min,max,value){return '<input aria-label="'+k+'" type="range" data-set="'+k+'" min="'+min+'" max="'+max+'" value="'+value+'">'}
