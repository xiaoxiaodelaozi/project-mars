import {taskName,duration,partsNeeded,partsReady,pending,region,serviced,serviceOptions,available,blocked} from './campaign.js'
import {currentWish,progressText} from './wishes.js'
import {network,cityBlocked,districtTarget} from './colony.js'
import {icon} from './icons.js'
const $=id=>document.getElementById(id)
const baseOrder=(s,c=s.campaign)=>c.city.fault>=0||cityBlocked(s)||s.home<districtTarget(c)&&s.home<=s.mars+6
export function brief(s){
 const c=s.campaign
 if(!c||!s.launches||c.site===64||pending(c))return ''
 if(c.city.fault>=0)return '前往基地修复设备'
 if(cityBlocked(s)||s.home<districtTarget(c)&&s.home<=s.mars+6)return '基地床位不足，前往地表建设'
 if(!partsReady(c))return '手动回收 '+c.locks.length+' / '+partsNeeded(c)
 if(!serviced(c))return '现场出勤 '+c.service+' / 2'
 if(!c.energy)return '物资不足，回收或出勤补给'
 return ''
}
export function chainHint(s,touch=false){
 const c=s.campaign
 if(baseOrder(s))return touch?'点基地，沿核心铺设道路':'U　基地建设'
 if(!partsReady(c))return touch?'点瞄准，按住回收；也可驾车采矿':'Y　瞄准残骸　　 M　驾车采矿'
 if(!serviced(c))return touch?'行动 → 救援、专列或勘探':'O　救援　　 K　专列　　 M　勘探'
 if(c.packs)return 'M　着陆物资已送达，采样范围扩大'
 if(c.beacons)return 'N　轨道信标已就位，着陆无横风'
 if(c.escort&&s.tier>=2&&!s.ops.orbitWait)return 'G　乘客护航，领航环扩大'
 if(c.coolant)return '低温回收　×'+c.coolant
 if(c.cells)return '电芯　×'+c.cells
 return ''
}
let old=''
export function orders(s){
 const c=s.campaign,d=$('orders'),touch=document.body.classList.contains('touch')
 d.hidden=!c||!s.launches||c.site>=64&&!pending(c)
 if(d.hidden)return
 const mail=pending(c),progress=100*c.work/duration(c.site,c.phase)
 const task=brief(s),wish=currentWish(s)
 let next=chainHint(s,touch)
 if(touch)next=next.replace(/^[A-Z]　/,'')
 const count=icon('target')+' '+c.locks.length+'/'+partsNeeded(c)+'　'+icon('helmet')+' '+c.service+'/2'
 const guide=next?'<small class="orderHint">'+next+'</small>':''
 const meter='<div class="workbar">'+[0,1,2,3].map(i=>'<i><u style="width:'+(i<c.phase?100:i===c.phase?Math.floor(progress):0)+'%"></u></i>').join('')+'</div>'
 const head=region(c)+'　/　'+taskName(c)
 const sub=task||count
 const waiting=c.aid.picked-c.aid.shipped
 const opt=waiting?'<small class="wishFoot">'+icon('rescue')+' 提前集结　'+waiting+'</small>':wish?'<small class="wishFoot">'+(c.credit>=1?'✓ ':'◇ ')+wish.title+'　'+progressText(c,wish)+'</small>':''
 const html=mail?'<b>'+icon('mail')+' 火星来信</b><strong>阅读并选择航线</strong>':'<b>'+head+'</b>'+meter+'<strong>'+sub+'</strong>'+guide+opt
 if(html!==old){old=html;d.innerHTML=html}
 d.dataset.act=mail?'letter':baseOrder(s)?'colony':'journal'
 d.classList.toggle('actionNow',mail||blocked(c)||cityBlocked(s))
}
export function orderReport(s){
 const c=s.campaign
 return '<div class="postscript orderReport"><small>现场接力</small><h3>手动回收 '+c.locks.length+' / '+partsNeeded(c)+'　 ·　现场出勤 '+c.service+' / 2</h3><p>每轮瞄准不同残骸，或在矿脉上开采。无人机和连锁只产出资源。每个地区需要两次现场出勤，可以提前完成。</p><p>'+serviceOptions+'　采完一处矿脉也算一次。</p><p>每轮回收组装一枚电芯，可用于专列制动、舱外牵引或火星车磁吸。救援和专列送来乘客，航班升空后扩大领航环。穿环点亮信标，帮助着陆。着陆货物扩大采样范围，交付样本可冷却回收器。</p><p>地球救援　'+c.aid.trips+'　·　护送车队　'+c.aid.buses+'　·　已送登机　'+c.aid.shipped+' / '+c.aid.picked+'</p><p>驾驶火箭　'+c.pilot.flights+'　·　完美航班　'+c.pilot.perfect+'　·　加座　+'+c.pilot.extra+'</p><p>轨道工程　'+c.orbital.built+' / 3　·　卫星　'+c.orbital.salvaged+'　·　修复　'+c.orbital.patched+'　·　货舱　'+c.orbital.linked+'</p><p>电芯 '+c.cells+' / 3　·　护航 '+c.escort+'　·　信标 '+c.beacons+'　·　着陆物资 '+c.packs+'　·　冷却 '+c.coolant+'</p></div>'
}
