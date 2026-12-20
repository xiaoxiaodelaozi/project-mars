import {chapterName,flightName} from './locale.js'
import {icon} from './icons.js'
import {available,chIndex,pending,region,chapters,perk} from './campaign.js'
import {earth} from './sim.js'
const $=id=>document.getElementById(id)
const nn=n=>String(n).padStart(2,'0')
export function flightDesk(s,ctx){
 $('edition').classList.toggle('saved',ctx.saved)
 const c=s.campaign,old=ctx.saved&&!c
 $('editionLabel').textContent=ctx.ops&&!old?'八章战役':old&&ctx.ops?'旧版行动':'轻量行动'
 $('missionSave').textContent=ctx.saved?
   (s.ending?(s.ending==='safe'?'已抵达火星':'行动结束'):c?(pending(c)?'等待回信':chapterName(nn(chIndex(c)+1))+'　'+chapters[chIndex(c)].name+(c.site<64?' · '+region(c):'')):flightName(s.launches+1))+'　 /　'+nn(Math.floor(s.time/3600))+'∶'+nn(Math.floor(s.time/60)%60)
   :ctx.ops?'64 个地区　 /　单人':'单人　 /　自动保存'
}
export function setBrand(){
 const art=$('atmos')
 for(let n=0;n<30;n++){
   const i=document.createElement('i')
   i.style.cssText='left:'+(45+n*53%55)+'%;bottom:'+(n*31%41)+'%;animation-delay:-'+(n*.47)+'s;animation-duration:'+(6+n*7%11)+'s'
   art.append(i)
 }
}
const actions=[
 ['train','K','专列','train','驾驶接驳列车，接上乘客'],
 ['eva','L','出舱','helmet','飞向太空舱，接回失联的乘客'],
 ['rover','M','勘探','rover','驾驶火星车，收集地表样本'],
 ['orbit','G','领航','orbit','穿过引导环，提升后续运力'],
 ['journal','J','行动簿','book','工程进度、乘客心愿和纪念品'],
 ['talent','T','天赋','talent','升级能力或重新分配专精点'],
 ['track','H','导航','target','面向下一个目标'],
 ['letter','B','来信','mail','从火星寄回的故事'],
 ['land','N','着陆','descend','把新一批设备送到火星着陆场'],
 ['colony','U','基地','home','规划你的火星城市，铺路和接收移民'],
 ['rescue','O','救援','rescue','驾驶救援车，接回居民，护送运输队'],
 ['pilot','F','驾驶','rocket','驾驶火箭，精准点火并修正轨道']
]
export function wheel(s,tabs){
 const c=s.campaign,unlocked=s.launches>0&&earth(s)>1,letter=pending(c)
 const row=actions.map(([id,k,n,g,description],i)=>{
    const lock=!c&&[0,1,2,4,5,7,8,9,10,11].includes(i)?'新建八章战役后开放':(i<=3||i>=8)&&!unlocked?'需要先完成首航':(i===0||i===8||i===10)&&(c?.site===64&&!letter)?'所有地区都已通车':(i===0||i===8||i===10)&&letter?'先回信确认下一条线路':i===3&&s.tier<2?'研发白鲸号后开放':i===3&&s.ops.orbitWait>0?'领航艇整备中':i===7&&!letter?'章节结束时解锁来信':''
    const theta=i*2*Math.PI/actions.length-Math.PI/2
    return '<button data-act="go-'+id+'" data-tip="'+(lock||description)+'" data-key="'+k+'" class="'+(lock?'locked':i===5&&c&&available(c)||i===7&&letter?'special':'')+'" aria-disabled="'+!!lock+'" style="left:'+(50+Math.cos(theta)*40)+'%;top:'+(50+Math.sin(theta)*40)+'%">'+icon(g)+'<span><kbd>'+k+'</kbd>'+n+'</span></button>'
 }).join('')
 return '<div class="body"><div class="wheel"><div class="wheelMid"><small>PORT / 07</small><strong>现场行动</strong><span id="wheelTip">' + (document.body.classList.contains('touch')?'轻触选择行动':'使用鼠标或快捷键') + '</span></div>'+row+'</div><div class="terminalStrip">'+
 tabs.map(([k,txt,g],i)=>'<button data-act="go-'+k+'">'+icon(g)+txt+'<kbd>'+(i+1)+'</kbd></button>').join('')+
 '</div><button class="ret" data-act="close"><kbd>TAB</kbd> 返回甲板</button></div>'
}
export function instrumentInput(e,s,page,menu,act){
 const k=e.code
 if(menu&&!page){
   const options=[...document.querySelectorAll('.actions button')]
   let i=options.indexOf(document.activeElement)
   if(['KeyW','ArrowUp','KeyS','ArrowDown'].includes(k)){
      e.preventDefault()
      const d=k==='KeyW'||k==='ArrowUp'?-1:1
      options[(Math.max(0,i)+options.length+d)%options.length].focus()
      return true
   }
   if(k==='Enter'&&i<0&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)act('start');return true}
 }
 if(page!=='wheel')return false
 if(k==='Tab'||k==='KeyP'){e.preventDefault();if(!e.repeat)act('close');return true}
 const found=actions.find(a=>'Key'+a[1]===k)
 if(found&&!e.repeat){act('go-'+found[0]);return true}
 if(/^Digit[1-5]$/.test(k)&&!e.repeat){
   const target=document.querySelectorAll('.terminalStrip button')[Number(k.slice(5))-1];act(target.dataset.act);return true
 }
 return false
}
export function bindInstruments(){
 const h=$('heading').firstElementChild
 const card=['北','东北','东','东南','南','西南','西','西北']
 h.innerHTML=Array.from({length:17},(_,i)=>'<span style="left:'+(i-4)*90+'px">'+card[(i+4)%8]+'</span>').join('')
 function wheelTip(e){
    const tip=$('wheelTip')
    if(tip&&e.target.closest('[data-tip]'))tip.textContent=e.target.closest('[data-tip]').dataset.tip
 }
 for(const ev of ['pointerover','focusin'])$('panel').addEventListener(ev,wheelTip)
}
export function heading(yaw,target,x,z){
 const h=$('heading'),deg=(-yaw*180/Math.PI%360+360)%360
 h.firstElementChild.style.transform='translateX('+(-deg*2)+'px)'
 const mark=h.lastElementChild
 mark.hidden=!target
 if(target){
  const delta=(Math.atan2(target[3]-x,z-target[5])*180/Math.PI-deg+540)%360-180
  mark.style.left='calc(50% + '+Math.min(86,Math.max(-86,2*delta))+'px)'
 }
}
let last=''
export function quick(s){
 const c=s.campaign
 if(!c){$('flightKeys').hidden=true;return}
 const open=s.launches>0&&earth(s)>1&&c.site<64
 const key=(id,key,label,hot=false)=>'<button data-act="'+id+'" class="'+(hot?'new':'')+'"><kbd>'+key+'</kbd>'+label+'</button>'
 const a=available(c)
 const items=key('colony','U','基地')+key('journal','J','行动簿')+key('talent','T','天赋'+(a?' +'+a:''),!!a)+(pending(c)?key('letter','B','来信',true):open?key('rescue','O','救援')+key('train','K','专列')+key('rover','M','勘探')+key('eva','L','出舱')+key('land','N','着陆'):'')+(perk(s,5)?key('pulse','V',c.pulse?Math.ceil(c.pulse)+'s':'引力井'):'')
 const is=$('flightKeys')
 is.hidden=false
 if(last!==items){is.innerHTML=items;last=items}
}
