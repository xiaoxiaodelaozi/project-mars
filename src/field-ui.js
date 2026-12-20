import {deckLesson,paintLesson,crumbs} from './guidance.js'
import {available} from './campaign.js'
import {orders} from './orders.js'
import {chapterName,shipName} from './locale.js'
import {kit,skillReady,threshold,steps,job,exit,choose} from './ops.js'
import {earth,ships,seats} from './sim.js'
import {icon} from './icons.js'
import {num} from './panels.js'
const $=k=>document.getElementById(k)
const keys=['Z','X','C']
let stored='',last='',pulse=0,clock=0
export function floatText(info){
 const o=document.createElement('div')
 o.className='reward';o.textContent=info.label
 o.style.left=(50+info.pos.x*50)+'%';o.style.top=(50-info.pos.y*50)+'%';o.style.color='#'+info.col.toString(16).padStart(6,'0')
 $('loot').appendChild(o);setTimeout(()=>o.remove(),870)
}
export function fieldHUD(s,w,visible,locked,teaching){
 const q=s.ops,field=w.ops,shown=!!(q&&field&&visible)
 $('fieldUI').hidden=!shown
 $('aim').classList.toggle('activeAim',shown)
 if(!shown)return
 orders(s)
 const state=field.state,a=job(s),ready=skillReady(q),goal=ships[s.tier+1]?.[2]||8199999999
 const isEarly=q.stage<4
 const touch=document.body.classList.contains('touch'),city=s.campaign?.city
 const intro=!a&&city&&s.launches===1&&!q.count&&!city.veins
 const launchTip=city?.thruster&&s.launches===1&&earth(s)>1&&!s.auto
 const touchHint=()=>q.stage<4?['点导航，推摇杆靠近燃料架，再点互动','靠近注入口，点互动接通管线','点导航，按住校准','点归位，再点互动发射第一班'][q.stage]:a===exit?'点归位，再点互动送自己离开':state.beam?'点导航，按住焊接完成维修':a?.[1]
 const task=launchTip?['火箭已改装　'+num(seats(s))+' 人 / 班',touch?'点此驾驶，或归位后互动发射':'F 驾驶　·　R 归位　·　E 发射']:intro?['采矿改装火箭',touch?'点此驾驶勘探车，再点导航寻找矿脉':'M 驾驶勘探车　·　H 导航找矿']:a?[a[0],touch?touchHint():a[1]]:earth(s)===1?['等待乘客抵达','清点所有在途乘客']:q.count<10&&!s.hasAuto?['磁力回收　'+q.count+' / 10',touch?'点瞄准，按住回收。收集 10 个解锁无人调度':'按住左键扫过漂浮残骸，收集 10 个解锁无人调度']:[shipName(ships[s.tier][0])+' · '+num(seats(s))+' 人 / 班',num(s.mars)+' / '+num(goal)+' 人抵达　'+(q.jobWait>0?'下次呼叫 '+Math.ceil(q.jobWait)+' 秒':'')]
 const desc='<b>'+icon('target')+task[0]+'</b><span>'+task[1]+'</span>'
 const lesson=teaching?deckLesson(s,state,field.directionHint(),touch):null
 paintLesson(s,w,lesson,touch)
 crumbs(w,lesson?.id==='job')
 if(lesson)last=''
 if(!lesson&&last!==desc){$('task').innerHTML='<button data-act="'+(intro?'rover':launchTip?'pilot':'track')+'">'+desc+'</button>';last=desc}
 $('aim').style.opacity=state.aimed?'0':'1'
 const marker=$('waypoint')
 marker.hidden=!a||(lesson?lesson.id!=='job'||state.near&&!state.beam:!!launchTip)
 if(a){
   const xy=field.gps(a)
   const side=touch?(document.body.classList.contains('instruments')&&innerWidth>innerHeight?.305:.128):document.body.classList.contains('quiet')?.08:Math.min(.32,Math.max(.198,(innerWidth<1251?261:311)/innerWidth))
   const outside=!state.near&&(xy.x<side||xy.x>1-side||xy.y<.16||xy.y>.83||xy.behind)||state.beam&&!state.aimed&&(xy.behind||xy.x<side||xy.x>1-side||xy.y<.16||xy.y>.83)
   const posX=Math.min(1-side,Math.max(side,xy.x)),posY=Math.max(.18,Math.min(.78,xy.y))
   marker.style.left=posX*100+'%';marker.style.top=posY*100+'%'
   marker.className=(state.near?'near ':'')+(outside?'edge':'')
   marker.querySelector('i').style.transform='rotate('+(outside?Math.atan2(xy.y-.5,xy.x-.5)*180/Math.PI:45)+'deg)'
   marker.querySelector('span').textContent=outside?(xy.behind||xy.x<side||xy.x>1-side?(xy.side<0?'向左转':'向右转'):xy.y<.16?'抬头':'低头')+' · '+Math.round(xy.d)+' m':state.near?(touch?(state.beam?q.stage===2?'按住校准':'按住焊接':'互动  '+a[2]):state.beam?'按住左键':'E  '+a[2]):a[0]+' · '+Math.round(xy.d)+' m'
   if(state.beam&&state.aimed)marker.style.opacity='.18'
   else marker.style.opacity='1'
 }
 $('reticle').className=state.hot?'hot':state.aimed?'on':''
 $('reticle').style.setProperty('--pct',Math.round(state.align*100)+'%')
 const main=$('harvest')
 main.hidden=isEarly||earth(s)<=1
 if(!main.hidden&&document.body.classList.contains('instruments')){
   const count=q.rank>=15?'已满级':Math.floor(q.charge)+' / '+threshold(q)
  main.innerHTML='<div class="dial" style="--charge:'+Math.min(100,q.rank>=15?100:q.charge/threshold(q)*100)+'%"><i>'+icon('grid')+'</i><span>'+(q.rank+1)+'</span></div><div class="gauge"><div><b>磁力回收器</b><span>'+count+'</span></div><div class="cooling"><i style="width:'+Math.max(0,1-state.heat)*100+'%;background:'+(state.hot?'#ff6d47':'')+'"></i></div><div><span>'+(state.hot?'过热 · 冷却中':'聚束 '+q.power+'　连锁 '+q.chain+'　无人机 '+q.drone)+'</span><strong>'+(state.combo?'× '+state.combo:'')+'</strong></div></div>'
 }
 const k=q.rank+'-'+ready+'-'+isEarly+'-'+q.power+'-'+q.chain
 if(stored!==k){
  $('skillCards').innerHTML=(!isEarly&&ready)?'<b>回收器升级　/　任选一项</b>'+kit.map(([name,help,id],i)=>q[id]===5?'':'<button data-act="skill-'+i+'"><kbd>'+keys[i]+'</kbd><span>'+name+'　'+q[id]+' → '+(q[id]+1)+'<small>'+help+'</small></span></button>').join(''):''
  stored=k
 }
 $('skillCards').hidden=!ready||isEarly||earth(s)<=1
 $('statusLine').textContent=state.hot?'松开扳机，等待冷却':state.beam&&state.near?(state.aimed?(touch?'按住　':'按住空格　')+Math.floor(state.align*100)+'%':'将准星移到菱形信标'):state.combo>=4?'连续回收　×'+(1+Math.min(2,state.combo*.053)).toFixed(1):''
 $('fieldInfo').textContent=q.stage>=4?(q.assisted?'工程队自动建设':'手动建设')+'　·　现场任务 '+q.jobs+'　·　回收 '+q.count:'首航程序　0'+(q.stage+1)+' / 04'
 $('keys').innerHTML='<kbd>WASD</kbd> 移动　<kbd>E</kbd> 互动　<kbd>Q</kbd> '+(locked?'释放鼠标':'锁定视角')+'　<kbd>H</kbd> 导航'
 const c=s.campaign,hint=$('contextHint')
 const mail=c&&c.choices.length<Math.floor(c.site/8)
 hint.innerHTML=isEarly?'<kbd>H</kbd> 对准目标　<kbd>WASD</kbd> 移动':mail?'<kbd>B</kbd> 阅读火星来信':c&&available(c)>0?'<kbd>T</kbd> 天赋　+'+available(c):a?'<kbd>H</kbd> 对准目标　<kbd>I</kbd> 仪表':'<kbd>J</kbd> 行动簿　<kbd>I</kbd> 仪表'
 if(!isEarly&&c&&!document.body.classList.contains('instruments')){
  $('fieldInfo').textContent=mail?'本章接驳已完成':c.site<64?chapterName(1+Math.floor(c.site/8))+'　'+(c.site%8+1)+' / 8　·　物资 '+Math.ceil(c.energy):'全线通车'
 }

}
