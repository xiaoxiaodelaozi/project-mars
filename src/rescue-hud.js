import {xRoad,zRoad,reliefLines,activePoint} from './response.js'
import {icon} from './icons.js'
import {num,full} from './panels.js'
const $=id=>document.getElementById(id)
const cyan='#86f6ea',paper='#f9eed6',accent='#ffb965'
export function diagram(cv,f){
 const g=cv.getContext('2d')
 g.clearRect(0,0,292,406)
 const x=a=>146+a*1.97,y=b=>285+b*1.29
 function road(w,col,pts){
   g.lineJoin='round';g.beginPath();g.lineWidth=w;g.strokeStyle=col
   for(const a of pts)g.lineTo(x(a.x),y(a.z))
   g.stroke()
 }
 function pin(a,r,col,tag){
   g.fillStyle=col;g.beginPath();g.arc(x(a.x),y(a.z),r,0,6.29);g.fill()
   if(tag){
     g.fillStyle='#081928';g.font='bold 21px Arial';g.textAlign='center';g.textBaseline='middle'
     g.fillText(tag,x(a.x),y(a.z)+1)
   }
 }
 for(const i of xRoad)road(21,'#435467',[{x:i,z:i?56:84},{x:i,z:-183}])
 for(const j of zRoad)road(19,'#435467',[{x:-57,z:j},{x:57,z:j}])
 for(const a of f.barriers)pin({x:a[0],z:a[1]},4,'#e77154')
 road(4,cyan,[f,...f.route])
 for(const q of f.crates)if(!q.taken)pin(q,4,accent)
 if(!f.passengers)pin(f.shelter,17,cyan,'+')
 if(!f.restored)pin(f.grid,17,accent,'ϟ')
 pin(f.port,18,paper,'07')
 if(f.following)pin(f.convoy,10,'#f5ca5e')
 const target=activePoint(f)
 g.lineWidth=2;g.strokeStyle=paper;g.beginPath();g.arc(x(target.x),y(target.z),22,0,6.3);g.stroke()
 g.save();g.translate(x(f.x),y(f.z));g.rotate(f.yaw)
 g.fillStyle='#ff8546';g.lineWidth=3;g.strokeStyle='#fff7da'
 g.beginPath();g.moveTo(0,-16);g.lineTo(12,12);g.lineTo(0,8);g.lineTo(-12,12);g.closePath();g.fill();g.stroke();g.restore()
}
let receipt='',previous=''
export function rescueHUD(s,f,touch=false){
 const [risk,station,radio]=reliefLines[f.chapter]
 const hud=$('rescueHUD')
 hud.classList.toggle('done',f.completed)
 if(f.completed){
   const {queue,grade,alloy,fuel,data,clean,convoy,skilled}=f.summary
   const text='<small>'+icon('rescue')+'　'+f.loc+'　/　'+'★'.repeat(grade)+'</small><strong>'+(queue?'提前集结　+'+full(queue)+' 人':'接驳通道已恢复')+'</strong>'+
   '<span>'+f.passengers+' 人已接回'+(convoy?'　·　运输队抵达':'')+(clean?'　·　无碰撞':'')+(skilled?'　·　手动驾驶':'')+'</span><p>'+radio+'</p>'+
   '<div>'+icon('metal')+' +'+num(alloy)+'　'+icon('fuel')+' +'+num(fuel)+'　'+icon('data')+' +'+num(data)+'</div>'+
   '<span>双倍运力　'+2*grade+' 班</span><em>'+(touch?'点驾驶护送，或点返回':'F 驾驶火箭　·　E 返回发射台')+'</em>'
   if(text!==receipt){$('handoff').innerHTML=text;receipt=text}
   return
 }
 $('rescueRegion').textContent=f.loc+'　/　'+risk
 $('rescueGoal').textContent=[station,'变电站','发射场'][f.target]
 $('rescueTeam').textContent='乘客 '+f.passengers+' / '+f.people+'　·　物资 '+f.boxes+' / 6'
 $('rescueVitals').textContent=Math.round(Math.abs(f.v)*3.6)+' km/h'+(f.auto?'　·　导航辅助':'')+(f.following?'　运输车 '+Math.ceil(f.convoy.distance)+' m':'')
 $('routePin').firstElementChild.style.transform='rotate('+f.angle+'rad)'
 $('routePin').lastElementChild.textContent=Math.ceil(f.clearance)+' m'
 $('routePin').hidden=f.loading||f.charging||f.place!==-1
 const use=touch?'点互动':'E',keys=$('roadKeys')
 const k=f.charging?'<kbd>F</kbd> 接入电芯　×'+s.campaign.cells:'<kbd>W S</kbd> 驾驶　<kbd>A D</kbd> 转向　<kbd>空格</kbd> 制动　<kbd>R</kbd> 改道　<kbd>H</kbd> 导航　<kbd>O</kbd> 返回'
 if(previous!==k){keys.innerHTML=k;previous=k}
 const h=$('dispatchHint'),g=$('generator')
 g.hidden=!f.charging
 if(f.charging){
   g.querySelector('i').style.left=(f.goal-.142)*100+'%'
   g.querySelector('b').style.left=Math.min(1,f.sync)*100+'%'
 }
 const parking=Math.abs(f.v)>3.25
 let tip=f.auto?(touch?'向前推摇杆，松手减速':'按 W 前进，靠近后自动制动'):f.passengers&&!f.restored&&f.target===2?(touch?'直达发射场，或点改道救援车队':'直达发射场　·　R 绕行救援车队'):f.target===1?'恢复电力，带运输车一起撤离':f.following&&f.convoy.distance>22?'减速等候运输车':touch?'沿箭头驾驶，点导航辅助转向':'沿箭头驾驶　·　H 辅助转向'
 if(f.line>0)tip=f.log
 if(f.place>=0&&!(f.line>0&&f.place===2))tip=parking?(touch?'按住制动，停稳后互动':'按住空格制动，停稳后按 E'):use+'　'+['打开车门，接回居民','接通电源','交接乘客'][f.place]
 if(f.loading)tip='居民登车中　'+Math.floor(f.board*100)+'%'
 if(f.charging)tip=f.over?'松开，重新蓄能':f.peak?'进入青色区时松开':f.attempts?'再试一次，备用电源已就绪':touch?'按住蓄能，在青色区松开':'按住空格，在青色区松开'
 h.textContent=tip;h.className=f.place>=0&&!parking?'ready':f.impact>0?'warn':''
 diagram($('streets'),f)
}
