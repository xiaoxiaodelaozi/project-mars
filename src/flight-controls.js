import {payloads,miss,drift,inZone,softApproach,SAFE_SINK,SAFE_DRIFT} from './descent.js'
import {pending} from './campaign.js'
import {icon} from './icons.js'
const $=id=>document.getElementById(id)
const clamp=(a,min,max)=>Math.max(min,Math.min(max,a))
const touch=()=>document.body.classList.contains('touch')
export const sceneMode=w=>w.pilot?.state.on?'pilot':w.response?.state.on?'rescue':w.town?.state.on?'town':w.train?.state.on?'train':w.lander?.state.on?'land':w.eva?.state.on?'eva':w.truck?.state.on?'rover':w.orbit?.flight.on?'orbit':'deck'
export function cellAction(s,w,notify,sound){
 const c=s.campaign,mode=sceneMode(w)
 if(!c?.cells){notify('每完成一轮锁定回收，获得一枚电芯。');return}
 if(mode==='train'){
  const f=w.train.state
  if(f.stage!==2||f.mag||f.remaining>178||f.remaining<Math.max(1,f.v*f.v/16.4)){
   notify('进入最后 178 米时接通磁轨，预留制动距离。');return
  }
  f.mag=true
 }else if(mode==='rover'){
   if(w.truck.state.magnet>0)return
   w.truck.state.magnet=12
 }else if(mode==='eva'){
   const f=w.eva.state
   if(f.reel>0||f.near||f.mount||f.finish)return
   w.eva.track();f.reel=7
 }else return
 c.cells--;sound.play('cell')
}
let prev=''
export function cabinStatus(s,w,mode){
 const c=s.campaign,o=$('equipmentHint')
 let message='',ability='',active=false
 if(mode==='train'){
    const f=w.train.state
    ability=f.mag?'磁轨制动中':'磁轨制动'
    active=f.mag;message=f.stage===2&&f.remaining>178?'最后 178 米可用':''
 }else if(mode==='rover'&&!w.truck.state.drill){
    const f=w.truck.state
    active=f.magnet>0
    ability=active?'磁吸 '+Math.ceil(f.magnet)+' s':'磁吸采样'
    if(f.packs)message='着陆物资　+'+Math.round(f.packs*24)+'%'
 }else if(mode==='eva'){
    active=w.eva.state.reel>0;ability=active?'正在牵引':'自动牵引'
 }else if(mode==='orbit'&&w.orbit.flight.escort)message='乘客护航　+'+Math.round(w.orbit.flight.escort*11.5)+'%'
 else if(mode==='land'&&w.lander.state.guide)message='领航信标　×'+w.lander.state.guide
 o.hidden=!message&&!ability
 if(o.hidden)return
 const txt=(ability?icon('cell')+' '+(c?.cells||0)+'　'+(active||touch()?'':'<kbd>F</kbd> ')+ability:'')+(message?'<small>'+message+'</small>':'')
 if(prev!==txt){o.innerHTML=txt;prev=txt}
}
export function landingHUD(w){
 const f=w.lander.state,h=$('landHint'),m=$('landTarget')
 const range=miss(f),v=drift(f),low=f.alt<13
 const brake=touch()?'按住制动':'按住空格'
 $('landHeight').textContent=f.alt.toFixed(1)+' m'
 $('landPayload').textContent='火星着陆　 /　'+payloads[f.payload]
 $('landSpeed').textContent='下降 '+f.down.toFixed(1)+' m/s　·　横移 '+v.toFixed(1)+' m/s'
 const inside=inZone(f),soft=softApproach(f)
 const summary=f.stars?'★'.repeat(f.stars)+'　'+(f.aided?'辅助着陆':'手动着陆'):f.recover?'正在复飞，重新对准平台':f.assist?'辅助驾驶中　·　最高两星':!inside?low?'提升高度，移向着陆区':touch()?'推摇杆，让橙点进入圆圈':'WASD 平移，让橙点进入圆圈':v>SAFE_DRIFT?'松开方向，减小横向漂移':f.down<-.2?'松开制动，恢复下降':low&&f.down>SAFE_SINK?brake+'，降至 2.8 m/s 以下':low?'保持低速，轻触制动':'已对准，降至 10 米时制动'
 h.className=f.stars||inside&&soft?'ready':low&&!soft?'danger':''
 h.textContent=summary
 const x=Number.isFinite(f.px)?f.px:0,y=Number.isFinite(f.py)?f.py:0
 m.style.left=clamp(50+x*50,16,84)+'%';m.style.top=clamp(50-y*50,21,71)+'%'
 m.className=inside?'on':''
 m.querySelector('b').textContent=range.toFixed(1)+' m'
 m.hidden=!!f.stars||f.behind
 const radar=$('landRadar'),scale=40/Math.max(27,range)
 const move=(el,x,z)=>{el.style.left=50+clamp(x*scale,-46,46)+'%';el.style.top=50+clamp(z*scale,-46,46)+'%'}
 radar.firstElementChild.style.width=18*scale+'%'
 move(radar.querySelector('em'),f.x+f.vx*1.62,f.z+f.vz*1.62)
 move(radar.querySelector('b'),f.x,f.z)
 radar.querySelector('strong').textContent=f.assist?'AUTO':f.aided?'MAN  /  ★★':'MAN'
}
