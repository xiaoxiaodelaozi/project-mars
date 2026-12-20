import {orderReport,brief} from './orders.js'
import {chapterName} from './locale.js'
import {currentWish,progressText,wishes,wishInstructions} from './wishes.js'
import {skillLimits,expertise,activityNames,available,chapters,chIndex,columns,duration,pending,perk,points,preference,rate,region,room,talents,taskName,workNames} from './campaign.js'
import {letters,keepsakes,epilogue} from './letters.js'
import {icon} from './icons.js'
const touch=()=>document.body.classList.contains('touch')
const skillHelp=(id,help)=>touch()&&id===5?'点脉冲，大范围回收，冷却 22 秒。':help
const $=k=>document.getElementById(k)
const nn=n=>('0'+n).slice(-2)
const clock=n=>[Math.floor(n/3600),Math.floor(n/60)%60,Math.floor(n)%60].map(nn).join('∶')
const phaseDots=(c,i)=>'<div class="buildDots">'+workNames[i].map((name,j)=>'<span class="'+(j<c.phase?'done':j===c.phase?'doing':'')+'">'+(j<c.phase?icon('check'):nn(j+1))+' '+name+'</span>').join('')+'</div>'
const top=(k,txt='',close='close')=>'<header><div><div class="label">'+k+'</div><h2>'+txt+'</h2></div><button class="x" data-act="'+close+'" aria-label="关闭">'+icon('close')+'</button></header>'
const placement=[[50,12],[26,37],[74,37],[26,62],[74,62],[50,87]]
const nodeTint=['#ffab71','#f8d372','#7ecbf8','#87e3cc']
const statHint=(s,id)=>{
 const [title,help,max,req,glyph]=talents[id],level=perk(s,id)
 const prereq=req!==-1&&!perk(s,req)
 return '<i>'+icon(glyph)+'</i><div><b>'+title+'　'+level+' / '+max+'</b><span>'+skillHelp(id,help)+'</span></div><small>'+(prereq?'需要先学习「'+talents[req][0]+'」':level===max?'已完全掌握':available(s.campaign)?'选择以学习　/　消耗 1 点':'未获得可用点数')+'</small>'
}
export function tree(s,selected=0){
 const c=s.campaign,unspent=available(c)
 const tree=columns.map(([name,desc,ic],col)=>{
   const skin=nodeTint[col]
   let links=''
   const cards=talents.slice(col*6,col*6+6).map(([title,help,max,req,glyph],row)=>{
     const id=col*6+row,level=perk(s,id),lock=req!==-1&&!c.talents[req],status=lock?'locked':level===max?'master':level?'learned':'',can=!lock&&level<max&&unspent
     const [x,y]=placement[row]
     if(req>=0){
       const [a,b]=placement[req%6]
       links+='<path class="'+(level?'lit':lock?'':'next')+'" d="M'+a+' '+b+' V'+(b+12)+' L'+x+' '+(y-7)+'V'+y+'"/>'
     }
     const pips=Array.from({length:max},(_,n)=>'<u class="'+(n<level?'set':'')+'"></u>').join('')
     const disabled=lock||level===max||!unspent
     return '<div class="slot" style="left:'+x+'%;top:'+y+'%" data-id="'+id+'"><button class="talent '+status+(can?' ready':'')+(id===selected?' selected':'')+'" data-act="learn-'+id+'" '+(disabled?'disabled':'')+' aria-label="'+title+' '+level+'级。'+skillHelp(id,help)+'">'+
     '<i>'+icon(glyph)+(lock?'<small>'+icon('lock')+'</small>':level===max?'<small>'+icon('check')+'</small>':'')+'</i><span>'+title+'</span><em>'+pips+'</em></button></div>'
   }).join('')
   const score=c.talents.slice(col*6,col*6+6).reduce((a,b)=>a+b,0)
   return '<section style="--tone:'+skin+'"><h3>'+icon(ic)+name+'<small>'+score+' / 12</small></h3><div class="branch"><svg viewBox="0 0 100 100" preserveAspectRatio="none">'+links+'</svg>'+cards+'</div></section>'
 }).join('')
 const xp=expertise(c),last=skillLimits[xp-1]||0,next=skillLimits[xp]
 return top('PERSONNEL　 /　 T','指挥官天赋')+'<div class="treeTop"><div>可用点数 <b>'+unspent+'</b>  /  '+points(c)+'</div><div class="xp">'+(points(c)===32?'全部点数已获得':xp>=16?'专精已满，继续完成地区':'专精经验　'+Math.floor(c.xp)+' / '+next+'<i><u style="width:'+100*(c.xp-last)/(next-last)+'%"></u></i>')+'</div><button data-act="respec">免费重置</button></div><div class="body"><div class="tree">'+tree+'</div></div><div id="talentDetail" style="--tone:'+nodeTint[Math.floor(selected/6)]+'">'+statHint(s,selected)+'</div><p class="treeGuide">'+(touch()?'长按查看能力，轻触发光节点学习。提升专精或每完成 3 个地区获得 1 点，最多 32 点。':'移动光标查看能力，选择发光节点学习。提升专精或每完成 3 个地区获得 1 点，最多 32 点。')+'</p>'
}
export function previewNode(s,target,ctx){
 const node=target.closest('.slot')
 if(!node)return
 const i=Number(node.dataset.id)
 if(ctx.focusNode===i)return
 ctx.focusNode=i
 document.querySelector('.talent.selected')?.classList.remove('selected')
 node.firstElementChild.classList.add('selected')
 const el=$('talentDetail')
 el.style.setProperty('--tone',nodeTint[Math.floor(i/6)])
 el.innerHTML=statHint(s,i)
}
function backCard(s){
 const c=s.campaign
 return '<div class="deckBox">'+[['回收',s.ops.count],['救援',s.ops.jobs],['光环',s.ops.gates],['勘探',c.rover],['出舱',c.evac],['专列',c.trains],['着陆',c.landings],['心愿',c.contracts]].map(([k,n])=>'<span>'+k+'<b>'+n+'</b></span>').join('')+'</div>'
}
function openWish(s){
 const c=s.campaign,w=currentWish(s)
 if(!w)return ''
 return '<div class="postscript"><small>乘客心愿　/　自选　　'+region(c)+'</small><h3>'+w.title+'</h3>'+
   (c.credit===1?'<p>'+w.memory+'</p>':'<p>'+w.label+'　'+progressText(c,w)+'。'+wishInstructions(w,touch())+'</p><p>在此地区工程结束前完成，获得 35 专精经验、75 秒协作和 6 班双倍运力。错过也能把所有人送走。</p>')+'</div>'
}
export function report(s,selected){
 const c=s.campaign,index=chIndex(c),at=pending(c)?c.choices.length:index,i=selected??at,h=chapters[i],here=i===at,waiting=here&&pending(c),done=c.site>=8*(i+1),field=here&&!done
 const rows=chapters.map(({name},k)=>'<button data-act="chapter-'+k+'" class="'+(i===k?'now':k<at?'done':'')+'"><small>'+nn(k+1)+'</small>'+name+(k>at?icon('lock'):k<at?icon('check'):icon('target'))+'</button>').join('')
 const what=field?region(c):done?'全线通车':'尚未抵达'
 const lands=h.where.map((loc,n)=>{
  const j=i*8+n,finished=c.site>j
  return '<div class="'+(finished?'cleared':field&&c.site===j?'current':'')+'"><small>'+nn(n+1)+'　'+loc+'</small><b>'+(finished?keepsakes[i][n+1]:field&&c.site===j?'疏散中':'—')+'</b>'+(c.marks[j]?'<p>★ '+wishes[j].memory+'</p>':'')+'</div>'
 }).join('')
 const note=c.choices[i]!==undefined?'<div class="postscript"><small>'+letters[i][0]+'</small><h3>'+letters[i][1]+'</h3><p>'+letters[i][3+c.choices[i]][1]+'</p></div>':''
 return top('J　 /　 '+clock(s.time)+'　　 '+c.site+' / 64','全球撤离计划')+'<div class="atlas"><nav class="missionNav">'+rows+'</nav><div class="body">'+
 '<div class="album art'+i+'"><div><small>'+nn(i+1)+'　 /　 '+h.build+'</small><h2>'+h.name+'</h2><span>'+what+'</span></div></div>'+
 (waiting?'<button class="primary" data-act="letter">查看章节来信</button>':field?
 phaseDots(c,index)+orderReport(s)+'<div class="dispatchInfo"><span>'+taskName(c)+'　'+Math.floor(c.work)+' / '+duration(c.site,c.phase)+'</span><span>物资 '+Math.ceil(c.energy)+' / '+room(s)+'</span><span>'+activityNames[preference(c)]+' +45%</span></div>'+openWish(s):'')+
 note+'<h3>从地球带走的东西</h3><div class="stampGrid">'+lands+'</div>'+
 '<details class="missionInfo"><summary>施工和补给</summary><p>回收、救援、领航和勘探都能补给。优先工作多获得 45% 物资。100 秒内交替工作，获得 55 秒协作加速。专列送达获得 90 秒加速。施工速度上限每秒 1.5。离线期间工程暂停。</p></details>'+
 backCard(s)+'<button class="rowbtn" data-act="talent">指挥官天赋　'+available(c)+' 点可用</button></div></div>'
}
export function envelope(s){
 const c=s.campaign,i=c.choices.length
 if(!pending(c))return report(s)
 const [sender,subject,paragraph,...choices]=letters[i]
 return top('来自火星的信　 /　'+nn(i+1)+'　　'+sender,subject)+'<div class="body"><div class="letterArt art'+i+'"></div><p class="ink">'+paragraph+'</p>'+
 choices.map(([act],n)=>'<button class="decision" data-act="answer-'+n+'"><kbd>'+(n+1)+'</kbd><b>'+act+'</b><small>'+(i===7?'最后的指令':n?'专精经验 +65 · 回收器能量 +72':'双倍生产 180 秒 · 双倍运力 8 班')+'</small></button>').join('')+'<p>'+(touch()?'轻触选项回信，这次选择会留在行动记录里。':'这次选择会留在行动记录里。按 1 或 2 回信。')+'</p></div>'
}
export function afterword(s){
 const c=s.campaign
 if(!c||s.ending!=='safe'||c.choices.length!==8)return ''
 const a=epilogue(s)
 return '<div class="finalLetter"><small>新历 0001 年　/　火星来信</small><h2>'+a.title+'</h2><p>'+a.last+'</p><p>'+a.opening+'</p><p>'+a.voice+' '+a.archive+'</p><p>「'+letters[0][3+c.choices[0]][1]+'」</p><small>林岚　·　七号台的第一位乘客</small></div>'
}
let cached=''
export function missionHUD(s){
 const c=s.campaign,route=$('route')
 route.hidden=!c
 const wish=$('wish'),w=currentWish(s)
 wish.hidden=!w||!c.site&&s.ops.count<10
 if(!c)return
 if(!wish.hidden){
  wish.innerHTML='<small>乘客心愿　 ·　'+(c.credit===1?'已完成':document.body.classList.contains('touch')?'自选':'自选　J')+'</small><b>'+w.title+'</b><span>'+(c.credit===1?w.memory:w.label+'　'+progressText(c,w))+'</span>'
 }
 const i=chIndex(c),choice=pending(c),complete=c.site===64
 const percent=Math.floor(c.work/duration(c.site,c.phase)*100)
 const r=rate(s)
 const hint=choice?(document.body.classList.contains('touch')?'点此收信，选择下一条航线':'按 B 收信，选择下一条航线'):complete?'所有接驳线已通车':!s.launches?'完成首航，开始疏散':brief(s)||(!c.energy?'物资不足，回收或出勤补给':'优先工作　'+activityNames[preference(c)]+' +45%')
 const head=choice?'来自火星的信':complete?'全境疏散':region(c)+'　/　'+taskName(c)
 const content='<button class="where" data-act="'+(choice?'letter':'journal')+'"><small>'+(choice?icon('mail')+(document.body.classList.contains('touch')?' 来信':' 来信　 B'):complete?'64 / 64':chapterName(nn(i+1))+'　'+chapters[i].name+'　 ·　'+(c.site%8+1)+' / 8')+'</small><strong>'+head+'</strong>'+
 (choice||complete?'':'<div class="quad">'+[0,1,2,3].map(j=>'<i><em style="width:'+(j<c.phase?100:j>c.phase?0:percent)+'%"></em></i>').join('')+'</div>')+
 '<span>'+hint+'</span></button>'+
 (complete||choice?'':'<div class="supply"><span>'+icon('metal')+' 物资 '+Math.ceil(c.energy)+' / '+room(s)+'</span><span>'+(c.tempo>0?'协作 '+Math.ceil(c.tempo)+'s · ':'')+r.toFixed(2)+' / s</span></div>')
 if(content!==cached){cached=content;route.innerHTML=content}
}

