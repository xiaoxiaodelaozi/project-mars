import {availableHub} from './orbital.js'
import {icon} from './icons.js'
import {pending,perk,available} from './campaign.js'
import {sceneMode} from './flight-controls.js'
import {earth} from './sim.js'
const $=id=>document.getElementById(id)
const key=(id,name,c='',hold='')=>'<button type="button" class="pad '+c+'" '+(hold?'data-hold="'+hold+'"':'data-act="'+id+'"')+'>'+name+'</button>'
export function touchInputs(keys,look){
 const holder=$('touchControls'),tools=$('fingers')
 const held=new Map()
 holder.prepend($('stick'))
 let stamp=''
 function release(e){
   const data=held.get(e.pointerId)
   if(!data)return
   held.delete(e.pointerId)
   if(![...held.values()].some(d=>d.key===data.key))keys.delete(data.key)
   data.el.classList.remove('pressed')
 }
 function drop(){
   for(const id of [...held.keys()])release({pointerId:id})
 }
 tools.addEventListener('pointerdown',e=>{
   const el=e.target.closest('[data-hold]')
   if(!el)return
   e.preventDefault()
   const k=el.dataset.hold
   el.setPointerCapture(e.pointerId);el.classList.add('pressed')
   held.set(e.pointerId,{el,key:k,x:e.clientX,y:e.clientY})
   keys.add(k)
 })
 tools.addEventListener('pointermove',e=>{
   const a=held.get(e.pointerId)
   if(!a||a.key!=='Space'||holder.dataset.mode!=='deck')return
   look(e.clientX-a.x,e.clientY-a.y,.0042);a.x=e.clientX;a.y=e.clientY
 })
 for(const event of ['pointerup','pointercancel','lostpointercapture'])tools.addEventListener(event,release)
 holder.addEventListener('contextmenu',e=>e.preventDefault())
 function draw(s,w,visible){
   const street=document.body.classList.contains('street')
   const mode=street?'street':sceneMode(w),town=mode==='town'||street
   holder.hidden=!visible||(!town&&(!earth(s)||!!s.ending))
   if(holder.hidden){drop();return}
   const q=s.ops,c=s.campaign,stage=q.stage,beam=w.ops.state.beam,active=stage===4&&earth(s)>1
   const mail=pending(c),pts=c?available(c):0
   const id=[mode,w.eva?.state.yard,!!w.eva?.state.mount,w.eva?.state.finish,mode==='eva'&&availableHub(c),w.pilot?.state.stage,w.pilot?.state.signed,!!w.response?.state.charging,!!w.response?.state.completed,active,stage,beam,mail,pts,perk(s,5),w.lander?.state.assist,!!w.truck?.state.drill,w.truck?.state.drill?.hit===6,!!w.truck?.state.drill?.receipt].join('/')
   if(stamp===id)return
   stamp=id;holder.dataset.mode=mode
   const center=key('touch-use','互动','use')
   const aim=key('touch-track','导航','find')
   const cell=key('touch-cell',icon('cell')+'电芯','socket')
   const back=key('touch-return',icon('go')+'返回','return')
   const hold=(k,what,kind)=>key('',what,kind,k)
   const utility=key('touch-home',icon('rocket')+'归位','home')
   const left=mode==='deck'?key('wheel',icon('dial')+'行动','menu')+utility+(stage===4?key('colony',icon('home')+'基地','surface'):'')+
     (mail?key('letter',icon('mail')+'来信','notice'):pts?key('talent',icon('talent')+' +'+pts,'notice'):''):town?'':back
   let right=''
   if(mode==='deck'){
     right=aim+(active?key('touch-lock','瞄准','lock')+hold('Space',beam?'焊接':'回收','big'):stage===2?hold('Space','校准','big'):'')+center
     if(active&&perk(s,5))right+=key('pulse','脉冲','burst')
   }else if(mode==='pilot'){
     const f=w.pilot.state
     if(f.stage===0)right=hold('Space','点火','big')
     if(f.stage===2&&!f.signed)right=key('touch-use','交接','big')
   }else if(mode==='rescue'){
     const f=w.response.state
     if(f.completed)right=key('pilot','驾驶','big')
     else right=f.charging?cell+hold('Space','蓄能','big'):aim+center+key('touch-switch','改道','lock')+hold('Space','制动','big')
   }else if(mode==='land')right=key('touch-auto',w.lander.state.assist?'手动':'辅助','find')+hold('Space','制动','big')
   else if(mode==='eva'){
      const f=w.eva.state
      right=f.mount?
       key('touch-turn-ccw','↺','ringTurn use')+key('touch-turn-cw','↻','ringTurn lock')+key('touch-track','辅助','find')+key('touch-use','锁紧','big'):
       f.finish?(availableHub(c)?key('touch-use','继续','big'):''):
       aim+center+hold('Space','上浮','lock')+hold('KeyC','下沉','big')+hold('ShiftLeft','制动','burst')+cell
      if(f.yard||availableHub(c))right+=key('touch-work',f.mount?'松开':f.yard?'救援':'工程','channel')
   }
   else if(mode==='train')right=center+hold('KeyW','加速','lock')+hold('KeyS','制动','big')+cell
   else if(mode==='rover'){
     const d=w.truck.state.drill
     if(d)right=(d.hit<6?key('touch-track','瞄准','find'):'')+key('touch-use','收臂','use')+(d.hit===6?(d.receipt||c.city.thruster>=4?'':key('touch-forge','熔制','big')):hold('Space','开采','big'))
     else right=key('touch-reset','归位','burst')+key('touch-track','导航','find')+key('touch-use','调查','use')+hold('ShiftLeft','增压','big')+cell
   }
   else if(town&&!street)right=aim+center
   // Keep a held control alive until the player releases it.
   if(held.size&&holder.dataset.rendered===mode){stamp='';return}
   drop()
   tools.innerHTML=left+right;holder.dataset.rendered=mode
   holder.classList.toggle('coupling',!!w.eva?.state.mount)
   $('stick').hidden=mode==='eva'&&(!!w.eva.state.mount||w.eva.state.finish)||mode==='train'||mode==='pilot'&&w.pilot.state.stage!==1||mode==='rescue'&&w.response.state.completed
 }
 return {draw,drop}
}
