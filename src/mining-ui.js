import {veins} from './mining.js'
import {num} from './panels.js'
import {problem,ratedSeats,seats,cost} from './sim.js'
const $=id=>document.getElementById(id)
export function drillHUD(s,f){
 const d=f.drill,b=s.campaign.city,touch=document.body.classList.contains('touch')
 $('drillHUD').hidden=!d
 $('truckHUD').classList.toggle('dig',!!d)
 if(!d)return false
 const place=(id,pos)=>{
   const el=$(id);el.hidden=!pos||d.hit===6
   if(pos){el.style.left=pos[0]*100+'%';el.style.top=pos[1]*100+'%'}
 }
 place('drillSight',d.aim);place('drillMark',d.target)
 $('drillMark').style.setProperty('--p',Math.floor(100*d.load)+'%')
 $('drillSight').className=d.hot?'hot':d.accurate?'precise':''
 $('veinName').textContent=veins[d.vein][2]+'　'+d.hit+' / 6'
 $('drillCombo').textContent='合金 +'+num(d.metal)+'　·　稀有矿物 +'+d.rare+(d.combo>1?'　连击 ×'+d.combo:'')
 const why=problem(s,'thruster'),done=d.hit===6,ok=!why
 const timing=$('drillTiming'),gain=$('drillGain')
 const ratio=d.life/5.3
 timing.hidden=done
 timing.firstElementChild.style.transform='scaleX('+(d.combo>0?ratio:0)+')'
 timing.lastElementChild.style.transform='scaleX('+d.heat+')'
 $('drillCombo').classList.toggle('expire',!done&&ratio<.26&&d.combo>0)
 const materials=cost(s,'thruster')
 const reward=(d.precision?'精准 +35%　':'')+'+'+num(d.gain||0)
 gain.hidden=!done&&d.life<4.48
 gain.textContent=done?d.receipt||(!ok&&b.thruster>=4?'喷口已满级':'运力 '+num(seats(s))+' → '+num(ratedSeats(s,b.thruster+1))+'　·　稀有矿物 '+b.rare+' / '+(1+b.thruster)):reward
 if(done){
   const next=touch?'返回甲板':'M 返回甲板'
   const price=materials.join(' / ')
   $('drillStatus').textContent=d.receipt||b.thruster>=4?'稀矿喷口　LV.'+b.thruster+'　·　'+next:ok?((touch?'点熔制改装':'F 熔制稀矿喷口')+'　·　'+price):why+'　·　'+next
   return true
 }
 $('drillStatus').textContent=d.hot?'松开扳机，等待冷却':d.aligned?(touch?'按住亮点或开采':'按住左键或空格开采'):(touch?'长按亮点开采，或点瞄准辅助定位':'瞄准亮点按住左键　·　H 辅助定位　·　E 收臂')
 return true
}
