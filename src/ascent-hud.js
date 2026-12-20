import {full} from './panels.js'
const $=id=>document.getElementById(id)
const show=(id,value)=>{const o=$(id);if(o.textContent!==value)o.textContent=value}
export function ascentHUD(s,f,touch=false){
 const root=$('ascentHUD'),step=f.stage,g=$('engineDial'),q=$('attitude'),sign=$('commandLine')
 const powered=f.power>=f.center-.155&&f.power<=f.center+.155,lock=f.distance<=f.range
 g.hidden=step!==0;q.hidden=step!==1||f.t<.61
 $('flightDesk').hidden=step===3
 $('flightResults').hidden=step!==3
 $('flightOrder').hidden=step===3
 $('pilotKeys').hidden=step===3
 if(step===3){
   show('arrivalNumber',full(f.manifest)+' '+'人安全抵达')
   show('arrivalRank',f.stars?'★'.repeat(f.stars)+(f.stars===3?'　全线增产 42 秒':''):'自动交接完成')
   show('arrivalWork',[f.ignited?f.extra?'加座　+'+full(f.extra):'精准点火':'',f.aligned?'着陆信标　+1':'',f.signed?'双倍运力　+2 班':''].filter(Boolean).join('　 /　')||'已将乘客交给火星地勤')
   return
 }
 show('flightLabel','07   /   '+String(f.ordinal).padStart(4,'0')+'　  '+full(f.manifest)+' 人')
 show('flightElapsed',!f.lit?'T−'+(f.boot>0?(f.boot+5.7):Math.max(0,5.7-f.pre)).toFixed(1):'T+'+f.t.toFixed(1))
 show('pilotTask',[f.boot>0?'整备中':'推进器点火','轨道修正','航班交接'][step])
 let hint='',result='',ok=false
 if(!step){
   g.firstElementChild.style.left=(f.center-.155)*100+'%'
   g.lastElementChild.style.left=f.power*100+'%'
   ok=powered
   result=f.boot>0?'下一班已预留':'精准点火　·　最多加座 25%'
   hint=f.boot>0?'整备剩余 '+f.boot.toFixed(1)+' s':ok?'现在松开':touch?'按住点火，在青色区松开':'按住空格，在青色区松开'
 }else if(step===1){
   q.style.setProperty('--radius',f.range*22+'vmin')
   $('courseDot').style.transform='translate('+f.x*22+'vmin,'+(-f.y*22)+'vmin)'
   q.className=f.aligned?'locked':lock?'holding':''
   q.querySelector('b').style.setProperty('--progress',f.hold*360+'deg')
   result=f.aligned?'着陆信标已锁定':f.ignited?f.extra?'精准点火　·　加座 +'+full(f.extra):'精准点火':'常规点火'
   hint=f.t<.61?'助推器分离':f.aligned?'航线稳定，等待交接':lock?'保持航向　'+Math.floor(f.hold*100)+'%':touch?'推摇杆，把橙点移到圈内':'WASD 把橙点移到圈内'
   ok=lock||f.aligned
 }else{
   result=f.signed?'后续两班运力翻倍':'交接窗口　'+Math.max(0,8-f.t).toFixed(1)+' s'
   hint=f.signed?'火星地勤已确认':touch?'点交接，确认乘客清单':'按 E 确认乘客清单'
   ok=f.signed
 }
 show('pilotResult',result)
 sign.className=ok?'lit':''
 show('commandLine',hint)
 const ticks=root.querySelectorAll('#pilotChain i')
 for(let i=0;i<3;i++)ticks[i].className=[f.ignited,f.aligned,f.signed][i]?'hit':step===i?'now':step>i?'skip':''
}
