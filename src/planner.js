import {mainStreet,catalog,network,guideLot,CELL,CENTER,tile,placeOf,deposit,radius,reaches,buildAt,reachable,refreshCity,recovery,districtTarget,incidents,nArchives} from './colony.js'
import {icon} from './icons.js'
import {num,full} from './panels.js'

const $=id=>document.getElementById(id),clamp=(a,l,h)=>Math.max(l,Math.min(a,h))
const fmt=n=>num(Math.floor(n))
const cityBtn=(action,title,g,label='',cls='')=>'<button class="'+cls+'" data-act="plan-'+action+'" title="'+title+'" aria-label="'+title+'">'+(g?icon(g):'')+label+'</button>'
const position=id=>placeOf(id).map(n=>n>0?'+'+n:n).join(' / ')
export const isCapital=s=>!!s.campaign?.city&&!!s.launches
function costLine(a){
 return [a[2]&&icon('metal')+a[2],a[3]&&icon('fuel')+a[3],a[4]&&icon('data')+a[4],a[8]&&'矿石 '+a[8],a[9]&&'冰芯 '+a[9],a[10]&&'档案 '+a[10]].filter(Boolean).join('　')
}
export function builder(view,callbacks){
 const f={on:false,walk:false,clean:false,brush:2,hover:-1,guide:-1,reason:'',x:0,z:0,zoom:131,angle:.49,selected:-1,pilot:{x:0,z:0,yaw:0,pitch:0,bob:0}}
 const cv=$('world'),hud=$('cityHUD')
 let s,history=[],drag,mouse=new Map(),wasPlaced=false,walked=0,oldId='',oldStatus='',oldHint='',pinch=0,lastTip='',activeRepair=0,fix=false,lastWalk=false
 const {notify,sound,save,reset,locked,exit}=callbacks
 const planKey=key=>key.startsWith('plan-')
 const inventory=(b,n)=>'<span>'+icon('metal')+fmt(s.metal)+'</span><span>'+icon('fuel')+fmt(s.fuel)+'</span><span>'+icon('data')+fmt(s.data)+'</span><span>矿石 '+b.ore+'</span><span>冰芯 '+b.ice+'</span><span>档案 '+nArchives(b)+' / 2</span>'
 function shell(){
   oldId=oldStatus=oldHint=lastWalk=''
   hud.innerHTML='<div id="cityTop"><div class="districtName"><small>ARCADIA　/　07</small><h2>火星殖民地</h2></div><div id="cityCensus"></div></div><div id="cityRes"></div>'+
    '<div id="cityModes">'+(s.ending?'':'<button data-act="help" class="planHelp" aria-label="下一步怎么做">?</button><button class="planPause" data-act="pause" aria-label="暂停">'+icon('pause')+'</button>')+cityBtn('walk','步行','walk','步行','walkSwitch')+cityBtn('hide','隐藏界面','expand','','streetShot')+cityBtn('map','返回规划','yard','规划','mapSwitch')+cityBtn('exit','返回','go','返回')+'</div>'+
    '<div id="cityView">'+cityBtn('plus','拉近视角','','+')+cityBtn('minus','拉远视角','','−')+cityBtn('rotate','旋转地图','rotate')+cityBtn('reset','回到中心','target')+cityBtn('hide','隐藏界面','expand')+'</div>'+
    '<div id="buildMark" hidden><span>+</span><small></small></div><button id="cityGoal" data-act="plan-suggest"></button><div id="cityMessage"></div><div id="cityBottom"><div id="cityTools">'+
    cityBtn('inspect','查看地块','target','<span>查看</span>')+cityBtn('undo','撤销上一次建设','undo','<span>撤销</span>')+cityBtn('remove','拆除并全额返还','remove','<span>拆除</span>')+'</div>'+
    '<div id="cityPalette">'+catalog.slice(1).map((a,j)=>cityBtn('build-'+(j+1),a[0],a[7],'<span>'+a[0]+'</span>','plot')).join('')+'</div></div>'+
    '<div id="walkTip"></div><button id="cityFix" data-act="plan-repair"></button><button id="cityUnhide" data-act="plan-hide">'+icon('expand')+'</button>'
   const fixButton=$('cityFix')
   fixButton.onpointerdown=e=>{fixButton.setPointerCapture(e.pointerId);fix=true}
   fixButton.onlostpointercapture=fixButton.onpointerup=fixButton.onpointercancel=()=>fix=false
   hud.querySelector('#cityPalette').addEventListener('wheel',e=>{
     if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.currentTarget.scrollLeft+=e.deltaY;e.preventDefault()}
   },{passive:false})
   hud.querySelectorAll('.plot').forEach((el,i)=>{
     el.onpointerenter=ev=>{if(ev.pointerType==='mouse'){f.peek=i+1;display()}}
     el.onpointerleave=()=>{f.peek=0}
   })
 }
 function refresh(){
    const n=network(s)
    f.guide=f.brush>0?guideLot(s,f,n):-1
    if(f.hover>=0)f.reason=f.brush===0?'':reachable(s,f.hover,f.brush)
    else f.reason=''
    oldId=''
 }
 function start(state){
    if(!isCapital(state))return false
    if(s!==state){history=[];Object.assign(f,{x:0,z:0,angle:.49,zoom:129})}
    s=state;reset()
    const n=network(s)
    Object.assign(f,{on:true,clean:false,walk:false,hover:-1,peek:0,selected:-1,guided:!s.ending&&callbacks.teaching()&&!s.campaign.city.lots.length,brush:s.ending?0:Math.max(0,n.goal)})
    activeRepair=0;fix=false;mouse.clear();drag=null;lastTip='';pinch=0
    shell();refresh();display()
    hud.hidden=false;document.body.classList.add('planning')
    if(s.campaign.city.fault>=0)focus(s.campaign.city.fault)
    return true
 }
 function stop(){
   hud.hidden=true;f.on=f.walk=f.clean=false;fix=false;activeRepair=0
   document.body.classList.remove('planning','street','cityPhoto');mouse.clear();drag=null
   reset()
 }
 function focus(id){
   const [x,z]=placeOf(id);f.x=x*CELL;f.z=z*CELL;f.selected=id
 }
 function switchMode(){
   f.walk=!f.walk;f.clean=false;reset();drag=null;mouse.clear();fix=false
   document.body.classList.toggle('street',f.walk)
   document.body.classList.remove('cityPhoto')
   if(f.walk){
     const n=network(s),p=f.pilot
     let x=Math.round(f.x/CELL),z=Math.round(f.z/CELL)
     if(n.tiles.has(tile(x,z))){x=0;z=0}
     Object.assign(p,{x:x*CELL,z:z*CELL+5.75,yaw:Math.PI,pitch:.025,bob:0})
     const id=s.campaign.city.fault>=0?s.campaign.city.fault:f.selected
     if(id>=0)lookAt(id)
     else if(!x&&!z){
       // Face a populated street instead of spawning against the airlock.
       const street=mainStreet(n)
       if(street){
         const [dx,dz]=street
         Object.assign(p,{x:dx*7.36+dz*2.93,z:dz*7.36-dx*2.93,yaw:Math.atan2(-dx,-dz)+.097,pitch:.071})
       }else {p.z=CELL*1.59;p.pitch=.13}
     }else {p.yaw=Math.atan2(p.x,p.z);p.pitch=.067}
   }
   display()
 }
 function select(k){
    f.brush=k;f.hover=-1;f.peek=0
    refresh();display()
    if(k>0){
      const btn=hud.querySelector('[data-act="plan-build-'+k+'"]')
      const a=btn.parentElement
      if(btn.offsetLeft<a.scrollLeft+8||btn.offsetLeft+btn.offsetWidth>a.scrollLeft+a.clientWidth-8)
        a.scrollLeft+=btn.getBoundingClientRect().left-a.getBoundingClientRect().left-a.clientWidth/2+btn.offsetWidth/2
    }
 }
 function undo(){
   const prev=history.at(-1)
   if(!prev||s.ending)return
   const [id,k]=prev,why=reachable(s,id,k)
   if(why){notify(why);return}
   if(buildAt(s,id,k)){
     history.pop();f.selected=id;refresh();display();save();sound.play('tap')
   }
 }
 function plot(id,dragging=false){
   const n=network(s),k=f.brush
   if(!f.on||id<0||dragging&&k!==1)return
   f.selected=id;f.hover=id;f.peek=0
   if(s.ending||!k){display();return}
   const b=s.campaign.city,old=n.tiles.get(id)
   if(k>0&&old!==undefined||id===CENTER){if(!dragging)display();return}
   const why=reachable(s,id,k)
   if(why){if(!dragging){notify(why,2400);sound.play('error')}return}
   const next=f.guided&&!dragging&&id===f.guide
   if(buildAt(s,id,k)){
      history.push([id,k===-1?old:-1])
      if(history.length>64)history.shift()
      sound.play(k===-1?'step':'buy')
      f.hover=-1;f.selected=id;wasPlaced=true
      refresh();display()
      if(!dragging)save()
      if(next&&network(s).goal>0&&s.home<districtTarget(s.campaign))action('plan-suggest')
      else{f.guided=false;display()}
   }
 }
 function action(id){
   if(!planKey(id)||!f.on)return false
   const q=id.slice(5)
   if(q.startsWith('build-')||q==='remove'||q==='inspect'||q==='undo')f.guided=false
   if(q==='exit'){exit();return true}
   if(q==='hide'){f.clean=!f.clean;document.body.classList.toggle('cityPhoto',f.clean);display();return true}
   if(q==='walk'||q==='map'){switchMode();return true}
   if(q==='plus'||q==='minus'){f.zoom=clamp(f.zoom*(q==='plus'?.78:1.29),34,327)}
   if(q==='rotate')f.angle+=Math.PI/2
   if(q==='reset'){f.zoom=129;f.x=f.z=0;f.angle=.49}
   if(q==='inspect')select(0)
   if(q==='remove')select(-1)
   if(q==='undo')undo()
   if(q.startsWith('build-'))select(Number(q.slice(6)))
   if(q==='suggest'){
      f.guided=true
      const n=network(s),b=s.campaign.city
      if(b.fault>=0){
        if(f.walk)lookAt(b.fault)
        else{select(0);focus(b.fault)}
      }else if(!f.walk){
        if(n.loose&&!n.route.length||!n.loose&&n.goal>0&&guideLot(s,{brush:1},n)<0){
           select(-1);notify('主干道被围住了，拆除一处建筑，给道路留出入口。')
        }else if(n.loose||n.goal>0&&guideLot(s,{brush:n.goal},n)<0)select(1)
        else select(Math.max(0,n.goal))
        if(f.guide>=0){focus(f.guide);f.selected=-1}
      }
   }
   if(q==='repair'&&f.walk&&!canRepair())lookAt(s.campaign.city.fault)
   display();return true
 }
 function lookAt(id){
   if(id<0)return
   const [x,z]=placeOf(id),p=f.pilot
   p.yaw=Math.atan2(p.x-CELL*x,p.z-CELL*z);p.pitch=.04
 }
 function canRepair(){
    const id=s.campaign.city.fault
    if(id<0||s.ending)return false
    if(!f.walk)return f.selected===id
    const [x,z]=placeOf(id)
    return Math.hypot(f.pilot.x-x*CELL,f.pilot.z-z*CELL)<11.7
 }
 function display(){
    if(!f.on)return
    if(f.hover>=0&&f.brush!==0)f.reason=reachable(s,f.hover,f.brush)
    const n=network(s),b=s.campaign.city,c=s.campaign,broken=b.fault>=0,goal=n.goal
    const current=Math.min(c.site,63)
    const id=[f.brush,b.revision,n.t,b.ore,b.ice,history.length,f.walk].join('/')
    if(id!==oldId){
       oldId=id
       for(const [i,el] of hud.querySelectorAll('.plot').entries()){
          el.classList.toggle('selected',f.brush===i+1)
          el.classList.toggle('guide',goal===i+1)
          el.classList.toggle('unavailable',s.mars<catalog[i+1][6])
       }
       hud.querySelector('[data-act="plan-inspect"]').classList.toggle('selected',f.brush===0)
       hud.querySelector('[data-act="plan-remove"]').classList.toggle('selected',f.brush===-1)
       hud.querySelector('[data-act="plan-undo"]').disabled=!history.length
       hud.classList.toggle('finished',!!s.ending)
    }
    const res=inventory(b,n)
    if(oldStatus!==res){$('cityRes').innerHTML=res;oldStatus=res}
    const census='<span>'+icon('home')+fmt(s.mars)+' / '+fmt(s.home)+'</span><span class="'+(n.powered?'':'bad')+'">'+icon('grid')+n.load+' / '+n.supply+'</span><span>'+icon('oxygen')+n.caps[1]+'</span><span>'+icon('fuel')+n.caps[2]+'</span><span>'+icon('sprout')+n.caps[3]+'</span>'
    if(lastTip!==census){$('cityCensus').innerHTML=census;lastTip=census}
    const suggestion=$('cityGoal')
    const more=goal>0&&!f.walk&&!n.loose&&guideLot(s,{brush:goal},n)<0
    const complete=!s.ending&&callbacks.teaching()&&!broken&&!n.loose&&n.powered&&s.home>=districtTarget(c)&&!f.guided
    const title=complete?'本区床位已足':broken?incidents[b.events-1]:n.loose?'道路未接通　×'+n.loose:more?'向外铺路':goal?'下一步　'+catalog[goal][0]:'基地运转正常'
    const mark=$('buildMark')
    mark.hidden=!callbacks.teaching()||f.walk||f.clean||!f.guided||f.guide<0||f.brush<1||broken
    let costHint=''
    if(!mark.hidden){
       const [x,y]=view.screen(f,f.guide)
       mark.hidden=x<22||x>innerWidth-22||y<60||y>innerHeight-44
       mark.style.left=x+'px';mark.style.top=y+'px'
       costHint=reachable(s,f.guide,f.brush)
       mark.classList.toggle('waiting',!!costHint)
       mark.lastElementChild.textContent=catalog[f.brush][0]
    }
    const info=complete?(document.body.classList.contains('touch')?'点右上角返回，继续撤离':'按 U 返回甲板，继续撤离'):costHint||(!mark.hidden?'点标记建造，或自选相邻空地':broken?'找到橙色信标，按住修复':n.loose?n.route.length?'点此定位缺口，沿虚线铺路':'需要拆除一处建筑，给道路留出入口':more?'沿着陆核心向外铺路，建筑紧邻道路':s.ending?'城市已建成':goal>0&&catalog[goal][6]>s.mars?'等待更多居民抵达':goal>0?'点此选中并定位建议地块':'本区目标　'+fmt(districtTarget(c)))
    if(lastWalk!==title+info){suggestion.innerHTML='<b>'+icon(broken?'grid':'target')+title+'</b><small>'+info+'</small>';lastWalk=title+info}
    hud.classList.toggle('enough',complete)
    suggestion.classList.toggle('warning',broken||!n.powered||!!n.loose)
    suggestion.hidden=f.walk&&!broken
    const cursor=f.hover>=0?f.hover:f.selected
    const building=cursor>=0?n.tiles.get(cursor):undefined
    const key=f.peek||(building!==undefined&&f.hover>=0&&f.brush<=0?building:f.brush===0&&building!==undefined?building:f.brush)
    const a=catalog[key]
    let titleLine='',detail='',cost=''
    if(key===-1){titleLine='拆除';detail='点选建筑，全额返还材料。'}
    else if(a&&(key>0||building===0&&f.brush===0)){
      titleLine=a[0]+'　'+(a[5]?icon('grid')+(a[5]>0?'+':'')+a[5]:'')
      detail=s.mars<a[6]?fmt(a[6])+' 人抵达后解锁':a[1]
      cost=costLine(a)
    }else{titleLine='地表勘测';detail='点选建筑查看用途，拖动地面平移。'}
    if(cursor>=0&&!n.tiles.has(cursor)&&deposit(cursor))titleLine+=(deposit(cursor)===5?'　·　冰层':'　·　矿脉')
    if(cursor>=0&&building!==undefined&&f.brush===0){
      detail+=n.connected.has(cursor)?'　已接通':'　道路未接通'
      cost=position(cursor)
    }
    const html='<div><b>'+titleLine+'</b><em>'+cost+'</em></div><span>'+detail+'</span>'
    if(html!==oldHint){$('cityMessage').innerHTML=html;oldHint=html}
    const fixBtn=$('cityFix'),can=canRepair()
    fixBtn.hidden=!can
    fixBtn.textContent='按住修复　'+Math.floor(100*activeRepair)+'%'
    fixBtn.style.setProperty('--progress',activeRepair*100+'%')
    $('walkTip').textContent=f.walk?(can?'按住修复设备':broken?'跟随橙色信标，靠近故障设施':'沿街道探索居民区'):''
 }
 function move(dx,dz){
   const p=f.pilot,n=network(s)
   const ok=(x,z)=>{
      const i=Math.round(x/CELL),j=Math.round(z/CELL)
      if(reaches(i,j)>radius(s)+1)return false
      const k=n.tiles.get(tile(i,j))
      return reaches(i,j)>9||k===undefined||k===1||Math.abs(x-i*CELL)>5.04||Math.abs(z-j*CELL)>5.04
   }
   if(ok(p.x+dx,p.z))p.x+=dx
   if(ok(p.x,p.z+dz))p.z+=dz
 }
 function update(dt,key,joy,settings){
   const sign=(a,b)=>Number(key.has(a))-Number(key.has(b))
   const x=sign('KeyD','KeyA')+joy[0],z=sign('KeyS','KeyW')+joy[1]
   const a=f.walk?f.pilot.yaw:f.angle,v=dt*(f.walk?(key.has('ShiftLeft')||Math.hypot(...joy)>.89?9:5.3):f.zoom*.49)
   const dx=(x*Math.cos(a)+z*Math.sin(a))*v,dz=(z*Math.cos(a)-x*Math.sin(a))*v
   if(f.walk){
      const p=f.pilot;move(dx,dz)
      p.yaw-=sign('ArrowRight','ArrowLeft')*dt*1.89;p.pitch=clamp(p.pitch-sign('ArrowDown','ArrowUp')*dt*1.55,-1.42,1.42)
      walked+=Math.hypot(dx,dz);p.bob=settings.still||!dx&&!dz?0:.027*Math.sin(walked*3.8)
   }else{
      const r=(radius(s)+.5)*CELL;f.x=clamp(f.x+dx,-r,r);f.z=clamp(f.z+dz,-r,r)
   }
   if(canRepair()&&(fix||key.has('KeyE'))){
     activeRepair+=dt*.76
     if(activeRepair>=1&&recovery(s)){
       activeRepair=0;fix=false;sound.play('ping');notify('设施修复，恢复移民接收');save();refresh()
     }
   }else activeRepair=0
 }
 function find(x,y){
   const [a,b]=view.project(f,x,y),i=Math.round(a/CELL),j=Math.round(b/CELL)
   return reaches(i,j)>radius(s)?-1:tile(i,j)
 }
 function cursor(x,y){
   if(!f.on||f.walk||locked())return
   f.hover=find(x,y);f.reason=f.hover>=0&&f.brush!==0?reachable(s,f.hover,f.brush):''
 }
 const distance=()=>{const [a,b]=mouse.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 function stopDrag(){
   if(wasPlaced)save()
   drag=null;wasPlaced=false;pinch=0
 }
 function pointer(type,e){
    if(!f.on||locked())return
    const x=e.clientX,y=e.clientY,id=e.pointerId
    if(type==='pointerdown'){
      if(e.button===2){select(0);return}
      cv.setPointerCapture(id);mouse.set(id,{x,y})
      if(mouse.size===2){stopDrag();pinch=distance();return}
      const hit=find(x,y)
      drag={x,y,sx:x,sy:y,id,road:f.brush===1&&hit>=0&&!network(s).tiles.has(hit)&&e.button===0,hit,moved:0}
      cursor(x,y)
    }else if(type==='pointermove'){
      if(mouse.has(id))mouse.set(id,{x,y})
      if(mouse.size>=2){
        const now=distance()
        if(pinch&&now>0)f.zoom=clamp(f.zoom*pinch/now,34,327)
        pinch=now;return
      }
      if(drag&&drag.id===id){
        const dist=Math.hypot(x-drag.sx,y-drag.sy)
        drag.moved=Math.max(drag.moved,dist)
        if(f.walk){
          f.pilot.yaw-=(x-drag.x)*.005;f.pilot.pitch=clamp(f.pilot.pitch-(y-drag.y)*.005,-1.42,1.42)
        }else if(drag.moved>5){
          if(drag.road){
            const end=find(x,y)
            if(end>=0){
              const [a,b]=placeOf(drag.hit),[i,j]=placeOf(end)
              let u=a,v=b
              plot(tile(a,b),true)
              while(u!==i||v!==j){
                if(Math.abs(i-u)>Math.abs(j-v))u+=Math.sign(i-u)
                else v+=Math.sign(j-v)
                plot(tile(u,v),true)
              }
              drag.hit=end
            }
          }else{
            const [a,b]=view.project(f,drag.x,drag.y),[m,n]=view.project(f,x,y)
            f.x+=a-m;f.z+=b-n
          }
        }
        drag.x=x;drag.y=y
      }
      cursor(x,y)
    }else{
      mouse.delete(id)
      if(drag&&drag.id===id){
        if(type==='pointerup'&&drag.moved<=6&&!f.walk&&!f.clean)plot(find(x,y))
        stopDrag()
      }
    }
 }
 cv.addEventListener('wheel',e=>{
   if(!f.on||f.walk||locked())return
   e.preventDefault()
   const a=view.project(f,e.clientX,e.clientY)
   f.zoom=clamp(f.zoom*Math.exp(e.deltaY*.00118),34,327)
   const b=view.project(f,e.clientX,e.clientY)
   f.x+=a[0]-b[0];f.z+=a[1]-b[1]
 },{passive:false})
 for(const ev of ['pointerdown','pointermove','pointerup','pointercancel'])cv.addEventListener(ev,e=>pointer(ev,e))
 function keypress(e){
   const k=e.code
   if(e.repeat)return
   if(k==='KeyU')exit()
   if(k==='Tab'||k==='KeyB'){e.preventDefault();switchMode()}
   if(k==='KeyH')action('plan-suggest')
   if(k==='F8')action('plan-hide')
   if(f.walk)return
   if(k==='KeyZ')undo()
   if(k==='KeyQ')action('plan-rotate')
   if(k==='KeyR')action('plan-reset')
   if(k==='Delete')select(-1)
   if(k==='Equal'||k==='Minus')action('plan-'+(k==='Equal'?'plus':'minus'))
   if(/^Digit[0-9]$/.test(k))select(+k.slice(-1))
 }
 return {state:f,display,start,stop,update,action,keypress,cancel(){fix=false;drag=null;mouse.clear()}}
}
