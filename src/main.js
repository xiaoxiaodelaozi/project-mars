import {dockingHUD} from './docking-hud.js'
import {currentLesson,spotlight} from './guidance.js'
import {pilotReason} from './ascent.js'
import {ascentHUD} from './ascent-hud.js'
import {rescueHUD} from './rescue-hud.js'
import {pointAt} from './mining.js'
import {drillHUD} from './mining-ui.js'
import {cityBlocked,refreshCity,network} from './colony.js'
import {builder} from './planner.js'
import {landingHUD,cellAction,cabinStatus,sceneMode} from './flight-controls.js'
import {touchInputs} from './touch.js'
import {partsReady} from './campaign.js'
import {shipName,flightReport,applyLocale,setLanguage,language} from './locale.js'
import {flightDesk,setBrand,bindInstruments,heading,quick,instrumentInput} from './instruments.js'
import {boardingPass} from './ticket.js'
import {credit,wishes} from './wishes.js'
import {startCampaign,LIMIT_PC,upgradeTalent,reassign,chooseStory,pending,perk,waiting,available,region} from './campaign.js'
import {missionHUD,previewNode} from './journal.js'
import {letters,keepsakes} from './letters.js'
import {world} from './world.js'
import {lite} from './lite.js'
import {recoverRenderer} from './recover-renderer.js'
const touchDevice=!window.marsDesktop&&(/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches)
let portable=touchDevice
const liteWanted=new URLSearchParams(location.search).has('lite')
import {freshOps,choose,kit,job,missions,steps,exit} from './ops.js'
import {fieldHUD,floatText} from './field-ui.js'
import {audio} from './sound.js'
import {icon,initIcons} from './icons.js'
import {full,num,time,modeName,tabs,resources,btn,objective,panelHTML} from './panels.js'
import {TOTAL,make,loadSave,advance,collect,scan,buy,launch,problem,earth,transit,free,final,stories,ships,seats} from './sim.js'

const $=id=>document.getElementById(id)
const SAVE='projectMars.port7.v1',PREF=SAVE+'.options'
let slot=SAVE,restorePointer=false
const sound=audio(),settings={teaching:true,fov:64,volume:65,ambience:true,still:matchMedia('(prefers-reduced-motion: reduce)').matches,sens:100,quality:'high',adaptive:true,input:'auto'}
let s=make(),w,menu=true,page='',stack=[],offlineNotice='',alertTimer,ctx={saved:false,mode:'relaxed',storage:true,pending:null}
let age=null,launchClock=0,radio='',wireTime=0,frameTime=0,lastUI=-10,lastFrame=performance.now(),hiddenAt=0,viewTime=0,previousVolume=65
let drag=null,stick=null,joy=[0,0],walk=0,stepTimer=0,key=new Set(),cachedHTML='',syncPos=0,syncStart=0,haveLock=false
let dirty=false,mainTitle='',offscreen=false,launchHint='',lastSave=0,entered=false
const active=()=>!menu&&!s.ending&&!document.hidden&&(!page||tabs.some(a=>a[0]===page)||page==='tune')
const flying=()=>!!w?.orbit?.flight.on
const driving=()=>!!w?.truck?.state.on
const outside=()=>!!w?.eva?.state.on
const piloting=()=>!!w?.pilot?.state.on
const responding=()=>!!w?.response?.state.on
const riding=()=>!!w?.train?.state.on
let pad,city
const building=()=>!!city?.state.on
const landing=()=>!!w?.lander?.state.on
const inField=()=>piloting()||responding()||flying()||driving()||outside()||riding()||landing()||building()
const control=()=>active()&&!page&&earth(s)>0&&!inField()
const visiting=()=>!!w?.town?.state.on
const drilling=()=>!!(driving()&&w.truck.state.drill&&active()&&!page)
const canLook=()=>drilling()||visiting()||control()||outside()&&active()&&!page
function notify(str,ms=2700){
  clearTimeout(alertTimer);$('toast').textContent=str;$('toast').classList.add('show')
  alertTimer=setTimeout(()=>$('toast').classList.remove('show'),ms)
}
function storageFail(){
 if(ctx.storage)notify('无法写入浏览器，请在设置中导出存档。',5600)
 ctx.storage=false
}
function save(automatic=false){
 if(!ctx.saved)return
 s.stamp=Date.now()
 try{
  const raw=JSON.stringify(s)
  if(window.marsDesktop&&slot===SAVE){
    if(automatic===true&&window.marsDesktop.autosave)window.marsDesktop.autosave(raw).then(ok=>{if(!ok)storageFail()}).catch(storageFail)
    else if(!window.marsDesktop.writeSave(raw))throw Error('write')
  }
  else localStorage.setItem(slot,raw)
  dirty=false
 }
 catch{storageFail()}
}
function prefs(){
 document.body.classList.toggle('stillHUD',settings.still)
 try{localStorage.setItem(PREF,JSON.stringify(settings))}catch{storageFail()}
 paintSound();sound.sync(settings,true)
}
function read(){
 try{
   const opt=JSON.parse(localStorage.getItem(PREF)||'{}')
   for(const k of ['volume','fov','sens'])if(Number.isInteger(opt[k]))settings[k]=opt[k]
   settings.fov=Math.min(90,Math.max(54,settings.fov));settings.volume=Math.max(0,Math.min(100,settings.volume));settings.sens=Math.max(25,Math.min(200,settings.sens))
   for(const k of ['adaptive','ambience','still','detailed','teaching'])if(typeof opt[k]==='boolean')settings[k]=opt[k]
   if(['auto','touch','desktop'].includes(opt.input))settings.input=opt.input
   if(['low','mid','high'].includes(opt.quality))settings.quality=opt.quality
   const raw=window.marsDesktop?(window.marsDesktop.readSave()||window.marsDesktop.readSave(true)):localStorage.getItem(SAVE)||localStorage.getItem(SAVE+'.mobile')
   if(raw){
     try{s=loadSave(raw)}catch(err){
       if(!window.marsDesktop)throw err
       s=loadSave(window.marsDesktop.readSave(true));notify('已从上一个存档副本恢复进度。')
     }
     ctx.saved=true;ctx.mode=s.mode
   }
 }catch(e){
   if(e.name==='SecurityError')storageFail()
   else notify('本机存档异常，请从设置导入有效的备份。',6200)
 }
}
function verifyPrevious(){
 try{
  const raw=localStorage.getItem(slot+'.previous')
  ctx.previous=raw?loadSave(raw):null
  if(ctx.previous?.ops&&!w.ops)ctx.previous=null
 }catch{ctx.previous=null}
}
function keepPrevious(){
 if(ctx.saved)try{localStorage.setItem(slot+'.previous',JSON.stringify(s));verifyPrevious()}catch{storageFail()}
}
function offline(seconds){
 if(s.ending||earth(s)===0||seconds<2)return
 const dt=Math.min(28800,seconds),before=s.mars
 advance(s,dt,true)
 if(seconds>=15)offlineNotice='离线生产 '+time(dt)+'　·　新增抵达 '+num(s.mars-before)+' 人'
}
function paintSound(){
 const b=document.querySelector('[data-act=audio]')
 b.innerHTML=icon(settings.volume?'audio':'mute');b.title=settings.volume?'静音':'开启声音'
}
function configureInput(){
 portable=settings.input==='auto'?touchDevice:settings.input==='touch'
 document.body.classList.toggle('touch',portable)
 document.body.classList.toggle('hybrid',!portable&&touchDevice)
 if(portable&&w.ops&&!pad)pad=touchInputs(key,look)
 ctx.touch=portable
 resetKeys()
}
function toggleInstruments(){
 settings.detailed=document.body.classList.toggle('instruments')
 prefs();updateHUD()
}
function screen(){
 document.body.classList.toggle('pausedUI',!!page)
 document.body.classList.toggle('mainMenu',menu)
 $('dispatch').hidden=$('heading').hidden=!w.ops
 $('arrivalHUD').hidden=!visiting()
 $('title').hidden=!menu
 $('hud').hidden=menu||!!s.ending||earth(s)===0||inField()
 $('landHUD').hidden=menu||!!s.ending||!landing()
 $('equipmentHint').hidden=true
 pad?.draw(s,w,portable&&!menu&&!page&&(!building()||city.state.walk))
 $('ascentHUD').hidden=menu||!!s.ending||!piloting()
 $('rescueHUD').hidden=menu||!!s.ending||!responding()
 $('trainHUD').hidden=menu||!!s.ending||!riding()
 $('evaHUD').hidden=menu||!!s.ending||!outside()
 $('truckHUD').hidden=menu||!!s.ending||!driving()
 $('orbitHUD').hidden=menu||!!s.ending||!flying()
 $('tools').hidden=!!page||(!menu&&earth(s)===0)
 $('pauseButton').hidden=menu
 $('cinema').hidden=menu||earth(s)>0||!!s.ending
 $('shade').hidden=!page
 if(menu){
   $('start').querySelector('span').textContent=ctx.saved?(s.ending?'查看报告':ctx.ops&&!s.campaign?'继续旧版行动':'继续撤离'):'开始撤离'
   $('modeButton').querySelector('span').textContent=ctx.saved?(ctx.ops&&!s.campaign?'新建八章战役':'新的行动'):'行动模式'
   $('currentMode').textContent=modeName(ctx.mode)
   flightDesk(s,ctx)
 }
}
let trigger=false
function resetKeys(){
 pad?.drop();city?.cancel()
 trigger=false
 key.clear();drag=null;stick=null;joy=[0,0];$('stick').classList.remove('steering');$('stick').firstElementChild.style.transform=''
}
function unlock(){
 if(document.pointerLockElement)document.exitPointerLock()
}
function panel(force=false){
 if(!page)return
 $('panel').dataset.page=page
 ctx.canPhoto=!menu&&!!w.ops&&!building()&&!s.ending
 if(page==='help')ctx.tip=currentLesson(s,w,portable,city?.state)
 const markup=panelHTML(page,s,settings,ctx)
 if(!force&&markup===cachedHTML)return
 const p=$('panel'),body=p.querySelector('.body')
 const y=force?0:body?.scrollTop||0,x=force?0:body?.scrollLeft||0
 const focused=p.contains(document.activeElement)?document.activeElement.dataset.act:''
 p.innerHTML=markup;cachedHTML=markup
 p.querySelector('.body').scrollTo({top:y,left:x,behavior:'instant'})
 if(focused&&/^[a-z0-9-]+$/i.test(focused))p.querySelector('[data-act="'+focused+'"]')?.focus({preventScroll:true})
}
function openPage(name,remember=true){
 document.body.classList.remove('photo')
 if(!menu&&!earth(s)&&!s.ending)return
 if(name==='modes'&&ctx.saved)name='restart'
 if(page&&remember&&!tabs.some(([a])=>a===page&&tabs.some(([b])=>b===name)))stack.push(page)
 if(['talent','journal','letter'].includes(name)&&!s.campaign)return
 if(name==='letter'&&!pending(s.campaign))name='journal'
 if(name==='journal')ctx.chapter=undefined
 if(name==='restart')ctx.mode=s.mode
 if(!page){
   clearTimeout(alertTimer);$('toast').classList.remove('show')
   if(haveLock)restorePointer=true
 }
 page=name;resetKeys();unlock()
 if(page==='pause')save()
 if(page==='tune')syncStart=viewTime
 screen();panel(true)
}
function close(all=false){
 if(all)stack=[]
 if(!all&&page==='result')return
 page=stack.pop()||''
 if(!page&&s.ending&&!menu&&!all)page='result'
 screen();panel(true)
 if(!page&&restorePointer){
   restorePointer=false
   if(!menu&&!s.ending&&w.ops&&earth(s)>0&&!haveLock)lockPointer()
 }
}
function clearMissions(){
 if(!w.ops)return
 if(city?.state.on)city.stop()
 w.orbit.flight.on=false;w.truck.state.on=false;w.eva.state.on=false
 if(w.train)w.train.state.on=false
 w.response.state.on=false;w.pilot.state.on=false
 if(w.lander)w.lander.state.on=false
}
function colonyToggle(){
 if(building()){
    city.stop();save();screen();updateHUD()
    if(s.ending)openPage('result',false)
    return
 }
 if(inField()||visiting()||!s.campaign||menu)return
 if(!s.launches){notify('首航后可建设火星殖民地');return}
 if(page)close(true)
 restorePointer=false;unlock()
 if(!city){
    const view=w.surface()
    city=builder(view,{notify,sound,save,teaching:()=>settings.teaching,reset:resetKeys,locked:()=>!!page,exit:colonyToggle})
    view.state=city.state
 }
 if(city.start(s)){sound.play('start');screen()}
}
function landToggle(){
 if(!s.campaign||page||menu||s.ending)return
 if(landing()){w.lander.state.on=false;resetKeys();save();screen();return}
 if(inField())return
 if(!w.descend(s)){
    notify(pending(s.campaign)?(portable?'先点来信，确认下一条航线':'先按 B 确认下一条航线'):'首航后可驾驶着陆舱')
    return
 }
 resetKeys();screen();landingHUD(w);sound.play('start')
}
function touchAction(id){
 if(menu||page||building())return
 if(id==='touch-return'){
   if(piloting())pilotToggle()
   else if(responding())rescueToggle()
   else if(riding())trainToggle()
   else if(outside())evaToggle()
   else if(driving())driveToggle()
   else if(flying())orbitToggle()
   else if(landing())landToggle()
 }
 if(piloting()){if(id==='touch-use')pilotAction();return}
 if(responding()){
    if(id==='touch-track')w.response.track()
    if(id==='touch-use')rescueAction()
    if(id==='touch-switch')w.response.alternate()
    if(id==='touch-cell')rescuePower()
    return
 }
 if(outside()&&id==='touch-work'){useDock(true);return}
 if(outside()&&id.startsWith('touch-turn-')){w.eva.spin(id==='touch-turn-cw'?1:-1);sound.play('tap');return}
 if(id==='touch-cell'){cellAction(s,w,notify,sound);save()}
 if(id==='touch-reset'&&driving()){driveToggle();driveToggle()}
 if(id==='touch-auto'&&landing())w.lander.state.assist=!w.lander.state.assist
 if(id==='touch-forge'&&drilling())forgeNozzle()
 if(id==='touch-home'&&control())home()
 if(id==='touch-lock'&&control())w.ops.aimPart(s)
 if(id==='touch-track'){
   if(visiting())w.town.track()
   else if(outside())w.eva.track()
   else if(driving())w.truck.navigate(s)
   else if(control())track()
 }
 if(id==='touch-use'){
   if(visiting()){w.town.interact(sound);visitHUD()}
   else if(riding()){const msg=w.train.interact(s,sound);if(msg)notify(msg,2000)}
   else if(outside())useDock()
   else if(driving()){investigateSite();save()}
   else if(control())interact()
 }
}
function home(){
 resetKeys();if(w.ops)w.ops.state.assist=null
 Object.assign(w.player,{x:0,z:-.69,pitch:.095,yaw:0,bob:0})
}
function begin(fresh=false){
 lastSave=0;dirty=false;lastUI=-10;mainTitle='';launchHint=''
 if(fresh||!ctx.saved){
   const prev=s.legacy+(s.ending==='safe'?1:0)
   if(fresh)keepPrevious()
   s=make(ctx.mode);s.legacy=Math.min(10,prev);ctx.saved=true
   if(w.ops){s.campaign=startCampaign();s.clock=LIMIT_PC}
 }else if(!entered)offline((Date.now()-s.stamp)/1000)
 if(w.ops){
    if(!s.campaign&&!s.ending&&earth(s)>1){
      if(ctx.saved)keepPrevious()
      s.campaign=startCampaign();s.campaign.city.legacy=s.home
      s.clock+=LIMIT_PC-2700
      notify('旧进度已保留，后续扩建请进入火星地表。',5400)
    }
    refreshCity(s)
    s.ops??=freshOps(s.launches>0)
    w.ops.reset();clearMissions()
 }else if(s.ops&&s.ops.stage<4){s.ops.stage=4}
 document.body.classList.toggle('ops',!!w.ops)
 restorePointer=false;entered=true;menu=false;ctx.mode=s.mode;home();close(true);age=null;launchClock=0;radio='';lastFrame=performance.now()
 if(w.ops&&!s.ending&&earth(s)>0){
  w.ops.resolve(s);lockPointer()
 }
 if(earth(s)===0&&!s.ending){age=14-s.flights[0].t}
 if(s.ending)openPage('result')
 if(offlineNotice){notify(offlineNotice,4800);offlineNotice=''}
 sound.play('start');updateHUD();save()
}
function title(){
 if(w.orbit){clearMissions()}
 if(!menu)save()
 unlock();menu=true;ctx.mode=s.mode;resetKeys();close(true);age=null;document.body.classList.remove('quiet','photo')
}
function broadcast(message,limit=6){
 radio=message;wireTime=viewTime+limit
}
function orbitHUD(){
 const f=w.orbit.flight,o=w.orbit.gates[f.index]
 $('pilotScore').innerHTML='轨道领航　 /　'+Math.max(0,Math.ceil(23.67-f.t))+' s<br><b>通过 '+f.score+' / 11</b>'
 const place=(x,y)=>'left:'+(50+x*3.72)+'%;top:'+(50-y*5.9)+'%'
 $('radar').innerHTML=(o?'<i style="'+place(o.position.x,o.position.y)+'"></i>':'')+'<b style="'+place(f.x,f.y)+'"></b>'
 $('pilotMessage').textContent=f.t<2.4?'橙点是你，飞向青色圆环':f.t-f.last<1.28?f.feedback:''
}
function truckHUD(){
 const f=w.truck.state
 if(drillHUD(s,f))return
 $('sampleCount').textContent='样本　'+f.cargo+' / 13'
 $('driveSpeed').textContent=Math.round(Math.abs(f.speed)*3.6)+' km/h　　增压 '+Math.round(f.boost*100)+'%'
 $('battery').style.width=f.boost*100+'%'
 $('driveNav').innerHTML='<i style="transform:rotate('+(f.bearing||0)+'rad)">↑</i>'+(f.destName||'路线')+'　'+Math.ceil(f.navDist||0)+' m'
 $('carMessage').textContent=portable&&f.nearby>=0?(f.nearby<6?'发现矿脉　·　点调查开采':'发现信号　·　点调查'):f.nearby>=0?(f.nearby<6?'发现矿脉　·　E 调查并开采':'发现信号　·　E 调查'):f.tour>=0?(portable?'向前推摇杆，靠近后松开':'按住 W 前进，靠近后松开'):f.t-f.last<.8&&f.last>0?'样本 +1':f.cargo>=4?'驶过蓝色门架交付样本':f.distance<10?'还需要 '+(4-f.cargo)+' 个样本':portable?'先点导航，选择第一条矿脉':'先按 H，选择第一条矿脉'
}
function pilotToggle(){
 if(page||menu||s.ending||!w.pilot)return
 if(piloting()){
   w.pilot.state.on=false;resetKeys();save();screen();updateHUD()
   return
 }
 if(inField()&&!(responding()&&w.response.state.completed))return
 const why=pilotReason(s)
 if(why){notify(why);sound.play('error');return}
 if(!w.pilot.start(s))return
 if(responding())w.response.state.on=false
 resetKeys();screen();sound.play('start');ascentHUD(s,w.pilot.state,portable)
}
function pilotAction(){
 if(w.pilot.state.stage===3){pilotToggle();return}
 if(w.pilot.handoff(sound))ascentHUD(s,w.pilot.state,portable)
}
function rescueToggle(){
 if(!w.response||page||menu||s.ending)return
 if(responding()){
   w.response.state.on=false;save();resetKeys();screen();updateHUD()
   return
 }
 if(inField()||!w.response.start(s)){notify('首航后可前往地球救援');return}
 resetKeys();screen();sound.play('start');rescueHUD(s,w.response.state,portable)
}
function rescueAction(){
 if(w.response.state.completed){rescueToggle();return}
 w.response.interact(s,sound)
 if(w.response.state.completed){resetKeys();save();updateHUD()}
}
function rescuePower(){
 if(!w.response.cell(s,sound))notify('靠近变电站，消耗一枚电芯立即供电')
 else save()
}
function trainHUD(){
 const f=w.train.state,advice=$('railAdvice'),guide=$('railGuide'),pred=f.remaining-f.estimate
 $('lineName').textContent=f.name+'　/　'+f.loc
 $('railSpeed').textContent=Math.round(f.v*3.6)+' km/h'
 $('railDist').textContent='发射场　'+Math.round(Math.max(0,f.remaining))+' m　　★ '+s.campaign.stars
 guide.hidden=f.stage!==2
 const canBrake=pred<=12.5&&pred>=-12.5
 if(!guide.hidden){
   $('railPredict').textContent=Math.abs(pred)<.6?'正中站台':(pred<0?'超出 ':'提前 ')+Math.abs(pred).toFixed(1)+' m'
   guide.querySelector('em').style.left=Math.max(0,Math.min(99,50-pred))+'%'
 }
 advice.className=f.stage===2?(pred< -12.5?'warn':canBrake?'hot':''):''
 advice.textContent=f.stage===0?(portable?'点互动，开门接乘客':'E　开门接乘客'):f.stage===1?'乘客上车中　'+Math.floor(f.boarding*100)+'%':f.stage===3?'乘客下车中　'+Math.floor(f.boarding*100)+'%':f.near?(portable?'点互动，送乘客登机':'E　开门送乘客登机'):pred< -12.5?(portable?'距离不足，按住制动':'制动距离不足　·　按住 S'):canBrake?(portable?'按住制动，直到停稳':'按住 S 刹车至停稳'):pred<38?(portable?'即将到站，准备制动':'即将到站，准备按 S 制动'):f.v<1?(portable?'按住加速，驶向发射场':'W　加速出发'):'保持前进　·　停车预测进入青色区时刹车'
}
function trainToggle(){
 if(!w.board||!s.campaign||s.ending||page||menu)return
 if(riding()){w.train.state.on=false;resetKeys();save();screen();return}
 if(inField())return
 if(!s.launches||earth(s)<=1||pending(s.campaign)||s.campaign.site===64){
   notify(pending(s.campaign)?(portable?'先点来信，确认下一条航线':'先按 B 确认下一条航线'):!s.launches?'首航后可驾驶接驳专列':'所有地区都已通车');return
 }
 if(w.board(s)){resetKeys();sound.play('start');trainHUD();screen()}
}
function visitHUD(){
 const town=w.town,f=town.state,n=town.nearest(),a=town.spots[n<0?town.next():n]
 const seen=f.seen.filter(Boolean).length
 $('arrivalPlace').textContent=seen===8?'欢迎回家':a.name
 $('arrivalCount').textContent='到访 '+seen+' / 8　　'+(n<0?'距离 '+Math.ceil(Math.hypot(a.x-f.x,a.z-f.z))+' m':f.seen[n]?'已经到访':'新的回忆')
 $('arrivalRadio').textContent=f.time>0?f.msg:''
 $('arrivalAction').textContent=n<0?seen===8?'所有人都到家了':(portable?'点导航，面向「':'按 H 面向「')+a.name+'」':(portable?'点互动，聆听「':'E　聆听「')+a.name+'」'
}
function leaveTown(){
 if(!visiting())return
 w.town.state.on=false;resetKeys();unlock();openPage('result',false)
}
function evaHUD(){dockingHUD(s,w.eva,portable)}
function useDock(switching=false){
 const ev=w.eva,f=ev.state
 const prev=f.mount,turn=f.tow
 const result=switching?ev.switchMode(s,sound):ev.interact(s,sound)
 if(!switching&&result&&portable&&!f.yard){
    notify(f.tow?(turn?'靠近蓝色对接口，点互动交接':'磁索已连接，点导航转向救援站'):turn?result:'点导航，向前推摇杆接近太空舱',2200)
 }else if(result&&!f.finish&&!f.mount)notify(result,2200)
 else if(f.finish||f.mount||prev)$('toast').classList.remove('show')
 if(switching||!!prev!==!!f.mount||f.finish||turn!==f.tow)resetKeys()
 updateHUD();save()
}
function evaToggle(){
 if(!w.eva||!s.campaign||page||menu||s.ending||flying()||driving())return
 if(outside()){w.eva.state.on=false;screen();resetKeys();save();return}
 if(!w.eva.start(s)){notify('完成首航后，可出舱执行救援任务。');return}
 resetKeys();screen();sound.play('start');evaHUD()
}
function forgeNozzle(){
 const d=w.truck.state.drill
 if(!d||d.hit<6||d.receipt)return
 const result=w.truck.forge(s,sound)
 if(!d.receipt&&result)notify(result,2100)
 else $('toast').classList.remove('show')
 updateHUD();save()
}
function investigateSite(){
 const label=w.truck.investigate(s,sound)
 if(!w.truck.state.drill&&label)notify(label,4600)
 trigger=false;updateHUD()
}
function driveToggle(){
 if(!w.truck||!s.campaign||page||menu||s.ending||flying()||outside())return
 if(driving()){w.truck.state.on=false;screen();resetKeys();save();return}
 if(!w.truck.start(s)){notify('需要先完成第一次点火。');return}
 resetKeys();sound.play('start');truckHUD();screen()
}
function orbitToggle(){
 if(driving()||outside())return
 if(!w.orbit||page||menu||s.ending||!earth(s))return
 if(flying()){w.orbit.flight.on=false;screen();resetKeys();save();return}
 if(w.orbit.start(s)){
  resetKeys();sound.play('start');screen();save();orbitHUD()
 }else notify(s.tier<2?'研发白鲸号后开启轨道领航':'领航艇正在整备。')
}
function launched(manual){
 age=0;launchClock=viewTime
 if(!inField()&&(manual||s.launches<4||w.nearby(s)?.id==='launch'))sound.play('launch')
 if(manual||s.launches<4)broadcast(flightReport(s.launches,full(s.last)),4)
 if(manual&&s.campaign?.city?.thruster&&earth(s)>0)notify('改装航班　·　'+full(s.last)+' 人登机　·　'+s.cool+' s',3900)
 if(earth(s)===0){resetKeys();unlock();close(true);screen()}
 dirty=true
}
function fire(terminal=false){
 if(final(s)&&(!terminal||w.nearby(s)?.id!=='launch'&&!(w.ops?.state.near&&job(s)===exit))){notify(portable?'点归位，再点互动送自己离开':'请回到发射控制台按 E，送自己离开。');return}
 const reason=problem(s,'launch')
 if(reason){sound.play('error');notify(reason);return}
 launch(s);close(true);launched(true);save();updateHUD()
}
function lockPointer(){
 if(portable||building())return
 try{$('world').requestPointerLock()?.catch(()=>{})}catch{notify('按住鼠标拖动即可转向。')}
}
function fieldEvent(kind,value){
 if(kind==='hit'){
   floatText(value);sound.play('harvest');dirty=true
 }else if(kind==='manage'){
   broadcast(value,3);dirty=true
 }else{
   notify(value,kind==='done'?3800:2600);sound.play('ping');dirty=true
 }
}
function track(){
 if(!w.ops)return
 const a=job(s)
 if(!a){if(w.ops.aimPart(s))return;notify(portable?'点瞄准，按住回收':'按住鼠标左键，扫过空中的残骸。按 Z、X、C 升级回收器。');return}
 w.ops.resolve(s);w.ops.pointGuide()
}
function fieldInteract(){
 const f=w.ops
 if(!f)return false
 f.resolve(s)
 if(f.state.near){
   if(f.state.beam){track();notify(portable?s.ops.stage===2?'已对准，按住校准':'已对准，按住焊接':'已对准，按住空格直到圆环充满');return true}
   if(f.state.target===exit){fire(true);return true}
   const n=s.launches
   if(f.complete(s,fieldEvent)){
     if(s.launches>n)launched(true)
     save();updateHUD();return true
   }
 }
 if(s.ops.stage<4){
   track();notify(portable?'已对准，向上推摇杆靠近后点互动':'已对准，按住 W 靠近后按 E');return true
 }
 return false
}
function interact(){
 if(fieldInteract())return
 const a=w.nearby(s)
 if(!a&&s.campaign&&w.player.z>21&&s.launches&&earth(s)>1){trainToggle();return}
 if(!a){notify(portable?'靠近控制台或金色档案，点互动':'靠近控制台或金色档案，按 E 交互');return}
 if(a.id==='launch'){fire(true);return}
 if(a.id.startsWith('file')){
   const i=Number(a.id.slice(-1))
   if(collect(s,i)){ctx.archive=i;sound.play('ping');save();openPage('archive')}
   return
 }
 openPage(a.id)
}
function step(dt){
 const m=s.mars,n=s.launches,c=s.campaign,site=c?.site,phase=c?.phase
 const reserve=piloting()&&!w.pilot.state.lit||responding()&&w.response.state.completed&&w.response.state.brief<12
 advance(s,dt,false,reserve)
 if(c&&c.site!==site){
   if(building())city.display()
   const item=keepsakes[Math.floor(site/8)][site%8+1]
   notify((pending(c)?(portable?'章节完成 · 点来信':'章节完成 · 按 B 收信'):'地区疏散完成')+'　收到「'+item+'」',6500)
   sound.play('ping');save()
 }else if(c&&c.phase!==phase){
   broadcast(region(c)+' · 工程交付 '+c.phase+' / 4',5);sound.play('buy');dirty=true
 }
 if(n!==s.launches)launched(false)
 if(s.mars!==m){
   const story=stories.find(([v])=>m<v&&v<=s.mars)
   if(story){
     broadcast('<b>'+story[1]+'</b>　'+story[2],9)
     if(!s.ending)sound.play('ping')
   }else if(s.launches<=3)broadcast('火星确认收到乘客。',3)
   dirty=true
 }
 if(s.ending){
   if(w.orbit){clearMissions()}
   sound.play(s.ending==='safe'?'win':'lost');save();close(true);openPage('result');return
 }
 if(!earth(s)){
   const k=14-s.flights[0].t
   $('message').textContent=k<3?'最后一班，允许起飞。':k<7?'地球剩余人口　0':k<11?'再见，地球。':'欢迎回家，指挥官。'
 }
}
function updateHUD(){
 pad?.draw(s,w,portable&&!menu&&!page&&(!building()||city.state.walk))
 if(building()){city.display();return}
 if(portable&&inField()&&!page)spotlight(settings.teaching&&!menu&&s.ops?(currentLesson(s,w,true,city?.state)?.highlight||''):'')
 if(menu||s.ending||!earth(s))return
 cabinStatus(s,w,sceneMode(w))
 if(piloting()){ascentHUD(s,w.pilot.state,portable);return}
 if(responding()){rescueHUD(s,w.response.state,portable);return}
 if(landing()){landingHUD(w);return}
 if(riding()){trainHUD();return}
 if(outside()){evaHUD();return}
 if(driving()){truckHUD();return}
 if(flying()){orbitHUD();return}
 const detailed=document.body.classList.contains('instruments')
 if(detailed)missionHUD(s)
 if(w.ops){
   if(detailed)quick(s)
   document.body.classList.toggle('prologue',s.ops.stage<4)
   const call=$('orbitCall')
   call.hidden=s.tier<2||earth(s)<=1
   call.disabled=s.ops.orbitWait>0
   const bonus=s.ops.boostSeats?' · 双倍 '+s.ops.boostSeats+' 班':''
   call.innerHTML=(call.disabled?'领航艇整备 '+Math.ceil(s.ops.orbitWait)+' s':'<kbd>G</kbd> 轨道领航')+bonus
 }
 $('leftCount').textContent=full(earth(s));$('landed').textContent=num(s.mars);$('flying').textContent=num(transit(s))
 $('progress').style.width=s.mars/TOTAL*100+'%'
 const percentage=s.mars/TOTAL*100
 $('tally').textContent='撤离进度　'+(percentage>0&&percentage<.0001?'<0.0001':percentage>99.99&&percentage<100?'>99.99':percentage.toFixed(percentage&&percentage<.01?4:2))+'%'
 if(detailed||!w.ops)$('resources').innerHTML=resources(s)
 const [target,hint,desc]=objective(s)
 if(!w.ops&&mainTitle!==hint+desc){
   $('task').innerHTML=btn('task-'+target,'<b>'+icon('target')+hint+'</b>'+desc)
   mainTitle=hint+desc
 }
 $('wire').innerHTML=viewTime<wireTime?'<span>'+radio+'</span>':''
 const c=$('clock')
 c.innerHTML=s.mode==='urgent'?icon('time')+'地核失稳 '+time(Math.ceil(s.clock)):(s.boost>0?icon('grid')+'双倍 '+Math.ceil(s.boost)+' s':'')
 c.style.color=s.clock<180?'#ff8860':''
 fieldHUD(s,w,!page,haveLock,settings.teaching&&!detailed)
 const f=w.ops?.state,b=$('interact').firstElementChild
 if(f?.near&&f.target){
   $('interact').hidden=!!page||f.beam
   if(!f.beam){
     const text=f.target[2]
     if(launchHint!=='op'+text){b.innerHTML='<kbd>E</kbd>'+text;launchHint='op'+text}
     b.classList.add('hot')
     $('interact').lastElementChild.textContent=''
   }
   return
 }
 const a=w.ops&&s.ops.stage<4?null:w.nearby(s)
 $('interact').hidden=!a||!!page
 if(!a&&s.campaign&&w.player.z>21&&s.launches&&earth(s)>1&&!page&&!pending(s.campaign)&&s.campaign.site<64){
    $('interact').hidden=false
    if(launchHint!=='train'){b.innerHTML='<kbd>E</kbd>驾驶接驳专列';launchHint='train'}
    b.classList.add('hot')
    $('interact').lastElementChild.textContent='前往'+region(s.campaign)+'接乘客'
 }
 if(a){
   const pad=a.id==='launch',why=problem(s,'launch'),ok=pad&&!why
   const txt=pad?(why||(final(s)?'发射最后一枚火箭':'点火发射')):(a.id.startsWith('file')?'拾取文明档案':a.name)
   if(launchHint!==txt){b.innerHTML='<kbd>E</kbd>'+txt;launchHint=txt}
   b.classList.toggle('hot',ok)
   $('interact').lastElementChild.textContent=pad?(final(s)?'全员到齐，只差你了':shipName(ships[s.tier][0])+' · '+num(Math.min(earth(s)-1,seats(s),free(s),waiting(s)))+' 人'+(s.auto?' · 自动':'')):''
 }
}
function act(id){
 sound.sync(settings,true)
 if(!id)return
 if(id.startsWith('touch-')){touchAction(id);return}
 if(id.startsWith('plan-')){city?.action(id);return}
 if(id==='colony'){colonyToggle();return}
 if(id==='land'){landToggle();return}
 if(id==='aimPart'){if(control())w.ops.aimPart(s);return}
 if(id.startsWith('locale-')){
   const index=Number(id.slice(7))
   if(index===language){close();return}
   if(!menu){save();if(!ctx.storage){notify('请先导出存档');return}}
   setLanguage(index);return
 }
 if(id.startsWith('go-')&&page==='wheel'){
   const target=id.slice(3),b=$('panel').querySelector('[data-act="'+id+'"]')
   if(!b)return
   if(b.getAttribute('aria-disabled')==='true'){sound.play('error');$('wheelTip').textContent=b.dataset.tip;return}
   if(['train','eva','rover','orbit','track','colony','land','rescue','pilot'].includes(target)){close(true);act(target)}
   else openPage(target)
   return
 }
 if(!['sync','fire','interact'].includes(id))sound.play('tap')
 if(id==='arrive'&&s.ending==='safe'&&s.campaign?.choices.length===8&&w.arrive){
   resetKeys();w.arrive(s);close(true);lockPointer();visitHUD();sound.play('win');return
 }
 if(id==='photo'&&(ctx.canPhoto||visiting())){close(true);resetKeys();document.body.classList.add('photo');return}
 if(id==='leaveTown'){leaveTown();return}
 if(id==='resume-tip'){
    const suggested=ctx.tip
    close(true)
    if(!inField()&&suggested?.act&&['track','aimPart','home','colony','rover','letter','talent','rescue','pilot','launch'].includes(suggested.act))act(suggested.act)
    return
 }
 if(id==='pilot'){if(page==='launch')close(true);pilotToggle();return}
 if(id==='rescue'){rescueToggle();return}
 if(id==='train'){trainToggle();return}
 if(id==='eva'){evaToggle();return}
 if(id==='rover'){driveToggle();return}
 if(id==='pulse'){if(w.ops?.burst(s,fieldEvent)){sound.play('ping');dirty=true}return}
 if(id.startsWith('chapter-')&&s.campaign){ctx.chapter=Number(id.slice(8));panel(true);return}
 if(id==='respec'&&s.campaign){reassign(s.campaign);refreshCity(s);save();panel();return}
 if(id.startsWith('learn-')){
   if(upgradeTalent(s,Number(id.slice(6)))){refreshCity(s);save();sound.play('buy');panel()}
   return
 }
 if(id.startsWith('answer-')){
   const c=s.campaign,i=c.choices.length,choice=Number(id.slice(7))
   if(chooseStory(s,choice)){
     broadcast(letters[i][3+choice][1],13);sound.play('ping');save();close(true);updateHUD()
   }
   return
 }
 if(id==='orbit'){orbitToggle();return}
 if(id==='track'){track();return}
 if(id==='home'){home();return}
 if(id==='assisted'){s.ops.assisted=!s.ops.assisted;save();panel();return}
 if(id.startsWith('skill-')){
   const i=Number(id.slice(-1))
   if(w.ops&&choose(s.ops,i)){
    sound.play('buy');broadcast(kit[i][0]+'已升级',2.5);save();updateHUD()
   }
   return
 }
 if(id.startsWith('task-')){if(final(s)){home();return}openPage(id.slice(5));return}
 if(id.startsWith('mode-')){ctx.mode=id.slice(5);panel(true);return}
 if(id.startsWith('input-')){settings.input=id.slice(6);configureInput();prefs();screen();panel();return}
 if(id==='detailed'){toggleInstruments();panel();return}
 if(id==='adaptive'){settings.adaptive=!settings.adaptive;if(!settings.adaptive)w.adapt?.(0,false);prefs();panel();return}
 if(id.startsWith('quality-')){settings.quality=id.slice(8);prefs();w.resize(settings.quality);panel();return}
 if(id.startsWith('focus-')){s.focus=Number(id.slice(6));save();panel();return}
 if(id.startsWith('buy-')){
   const key=id.slice(4)
   if(buy(s,key)){
     sound.play('buy')
     if(key==='ship')notify(shipName(ships[s.tier][0])+' · 单班载客 '+num(seats(s))+' 人')
     save();panel()
   }else notify(problem(s,key))
   return
 }
 switch(id){
 case 'start':begin();break
 case 'new':begin(true);break
 case 'title':title();break
 case 'returnPad':home();close(true);break
 case 'interact':if(control())interact();break
 case 'fire':fire();break
 case 'auto':s.auto=!s.auto;save();panel();break
 case 'close':close();break
 case 'sync':
  if(Math.abs(syncPos-.5)<=.123){
    if(scan(s)){sound.play('ping');notify('校准成功，所有生产线 35 秒内产量翻倍。');save()}
    close(true)
  }else{sound.play('error');notify('偏离信号，再试一次。',1100)}
  break
 case 'teaching':settings.teaching=!settings.teaching;if(settings.teaching){settings.detailed=false;document.body.classList.remove('instruments')}prefs();panel();break
 case 'still':case 'ambience':settings[id]=!settings[id];prefs();panel();break
 case 'audio':
  if(settings.volume){previousVolume=settings.volume;settings.volume=0}else settings.volume=previousVolume
  prefs();break
 case 'quit':if(window.marsDesktop){if(!menu)save();window.marsDesktop.quit()}break
 case 'fullscreen':
  if(window.marsDesktop){window.marsDesktop.fullscreen();break}
  try{
    const promise=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
    promise?.catch(()=>notify('当前窗口未开放全屏，可用浏览器全屏键。'))
  }catch{notify('当前浏览器不支持网页全屏。')}
  break
 case 'ticket':{
  if(s.ending==='safe'&&s.campaign?.choices.length===8){
    boardingPass(s).toBlob(blob=>{
      if(!blob){notify('未能生成船票，请重试。');return}
      const a=document.createElement('a');a.download='ProjectMars-Port07-'+s.launches+'.png'
      a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
    },'image/png')
  }
  break
 }
 case 'previous':if(ctx.previous){ctx.pending=ctx.previous;openPage('restore')}break
 case 'export':{
   save()
   const link=document.createElement('a');link.download='ProjectMars-'+new Date().toISOString().slice(0,10)+'.json'
   link.href=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'}))
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000);break
 }
 case 'import':$('import').click();break
 case 'accept':
   keepPrevious();s=ctx.pending;ctx.saved=true;entered=true;ctx.mode=s.mode;save();title();notify('存档已导入。');break
 default:openPage(id)
 }
}
function bind(){
 // On touchscreens, holding a talent previews it without spending a point.
 let lastTalent=null,noPurchase=null
 $('panel').addEventListener('pointerdown',e=>{
   noPurchase=null;lastTalent=null
   const node=e.target.closest('.slot')
   if(!node||page!=='talent'||e.pointerType!=='touch')return
   previewNode(s,e.target,ctx)
   lastTalent={node,t:e.timeStamp,id:e.pointerId}
 },true)
 $('panel').addEventListener('pointerup',e=>{
   if(lastTalent?.id===e.pointerId&&e.timeStamp-lastTalent.t>360)noPurchase=lastTalent.node
   lastTalent=null
 },true)
 $('panel').addEventListener('contextmenu',e=>{if(page==='talent'&&portable)e.preventDefault()})
 for(const ev of ['pointerover','focusin'])$('panel').addEventListener(ev,e=>{if(page==='talent')previewNode(s,e.target,ctx)})
 document.addEventListener('click',e=>{
   const b=e.target.closest('button')
   if(noPurchase&&noPurchase.contains(b)){noPurchase=null;return}
   if(b&&!b.disabled){const id=b.dataset.act;b.blur();act(id)}
   else if(e.target===$('shade'))close()
 })
 $('import').onchange=async e=>{
  const file=e.target.files[0];if(!file)return
  try{
   if(file.size>262144)throw Error()
   ctx.pending=loadSave(await file.text())
   if(!w.ops&&ctx.pending.ops){ctx.pending=null;notify('请重新加载后导入完整战役存档。',5000);return}
   openPage('restore')
  }catch{notify('不是有效的火星计划存档，原进度已保留。')}
  e.target.value=''
 }
 $('panel').addEventListener('input',e=>{
   const k=e.target.dataset.set
   if(!k)return
   settings[k]=Number(e.target.value)
   const element=e.target.previousElementSibling
   element.textContent=element.textContent.split('　')[0]+'　'+settings[k]+(k==='fov'?'°':'%')
   prefs()
 })
 window.addEventListener('resize',()=>w.resize())
 window.addEventListener('keydown',e=>{
   const k=e.code
   if(e.ctrlKey||e.altKey||e.metaKey)return
   if(k==='F1'&&!menu&&s.campaign&&!s.ending&&earth(s)>0){
     e.preventDefault()
     if(!e.repeat){if(page==='help')close();else openPage('help')}
     return
   }
   if(instrumentInput(e,s,page,menu,act))return
   if(k==='F8'&&!menu&&!page&&w.ops&&!building()){
     e.preventDefault()
     if(!e.repeat)document.body.classList.toggle('photo')
     return
   }
   if(visiting()){
    if(!e.repeat){
     if(k==='KeyE'){w.town.interact(sound);visitHUD()}
     if(k==='KeyH')w.town.track()
     if(k==='KeyQ'){if(haveLock)unlock();else lockPointer()}
     if(k==='KeyJ'||k==='Escape'){leaveTown();return}
     key.add(k)
    }
    if(k==='Space'||k.startsWith('Arrow'))e.preventDefault()
    return
   }
   if(k==='Escape'){
    if(!e.repeat&&!haveLock){
      if(page)close()
      else if(control()||inField())openPage('pause')
    }
    return
   }
   if(page==='tune'&&k==='Space'){e.preventDefault();if(!e.repeat)act('sync');return}
   if(building()&&s.ending){city.keypress(e);key.add(k);return}
   if(menu||s.ending||!earth(s))return
   if(k==='KeyP'&&!e.repeat&&(!page||page==='pause')){if(page)close();else openPage('pause');return}
   if(building()){
     if(!page){
       if(k==='Space'||k.startsWith('Arrow')||k==='Tab')e.preventDefault()
       city.keypress(e)
       if(building())key.add(k)
     }
     return
   }
   if(piloting()){
     if(page)return
     if(k==='Space'||k==='Tab'||k.startsWith('Arrow'))e.preventDefault()
     if(!e.repeat){
       if(k==='KeyF')pilotToggle()
       else if(k==='KeyE')pilotAction()
       else key.add(k)
     }
     return
   }
   if(!e.repeat&&!page&&(control()||responding())&&k==='KeyO'){rescueToggle();return}
   if(responding()){
     if(page)return
     if(k==='Space'||k==='Tab'||k.startsWith('Arrow'))e.preventDefault()
     if(!e.repeat){
        if(k==='KeyH')w.response.track()
        if(k==='KeyE')rescueAction()
        if(k==='KeyF'){if(w.response.state.completed)pilotToggle();else rescuePower()}
        if(k==='KeyR')w.response.alternate()
        if(responding())key.add(k)
     }
     return
   }
   if(!e.repeat&&!page&&control()&&k==='KeyU'){colonyToggle();return}
   if(!e.repeat&&!page&&control()&&k==='KeyY'){w.ops.aimPart(s);return}
   if(!e.repeat&&!page&&s.campaign&&k==='KeyN'){landToggle();return}
   if(landing()){
     if(!page){
       if(!e.repeat&&k==='KeyH')w.lander.state.assist=!w.lander.state.assist
       if(k==='Space'||k.startsWith('Arrow'))e.preventDefault()
       key.add(k)
     }
     return
   }
   if(k==='KeyF'&&!e.repeat&&drilling()){if(w.truck.state.drill.hit===6)forgeNozzle();return}
   if(k==='KeyF'&&!e.repeat&&!page&&(outside()||driving()||riding())){
      cellAction(s,w,notify,sound);save();return
   }
   if(!e.repeat&&page==='letter'&&['Digit1','Digit2'].includes(k)&&pending(s.campaign)){
     act('answer-'+(k==='Digit1'?0:1));return
   }
   if(!e.repeat&&!page&&s.campaign&&k==='KeyK'){trainToggle();return}
   if(riding()){
     if(!page){
       if(k==='KeyE'&&!e.repeat){const msg=w.train.interact(s,sound);if(msg)notify(msg,2000)}
       if(k.startsWith('Arrow'))e.preventDefault()
       key.add(k)
     }
     return
   }
   if(!e.repeat&&!page&&s.campaign&&k==='KeyL'){evaToggle();return}
   if(outside()){
     if(!page){
       if(k==='Space'||k.startsWith('Arrow'))e.preventDefault()
       if(k==='KeyH'&&!e.repeat)w.eva.track()
       if(k==='KeyR'&&!e.repeat){useDock(true);return}
       if(k==='KeyE'&&!e.repeat){useDock();return}
       if(w.eva.state.mount&&['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(k)){
         if(!e.repeat){w.eva.spin(k==='KeyA'||k==='ArrowLeft'?-1:1);sound.play('tap')}
         return
       }
       if(k==='KeyQ'&&!e.repeat){if(haveLock)unlock();else lockPointer()}
       key.add(k)
     }
     return
   }
   if(!e.repeat&&!page&&s.campaign&&k==='KeyM'){driveToggle();return}
   if(driving()){
     if(k==='Space'||k.startsWith('Arrow'))e.preventDefault()
     if(!page){
      if(k==='KeyR'&&!e.repeat){driveToggle();driveToggle()}
      if(k==='KeyH'&&!e.repeat)w.truck.navigate(s)
      if(k==='KeyE'&&!e.repeat){investigateSite();save()}
      key.add(k)
     }
     return
   }
   if(!flying()&&!e.repeat&&s.campaign){
     const dest={KeyT:'talent',KeyJ:'journal',KeyB:'letter'}[k]
     if(dest&&(!page||page===dest)){
       if(page===dest)close()
       else openPage(dest)
       return
     }
     if(k==='KeyV'&&!page){act('pulse');return}
   }
   if(!page&&k==='KeyG'&&w.orbit&&!e.repeat){orbitToggle();return}
   if(flying()&&!page){key.add(k);return}
   if(/^Digit[1-5]$/.test(k)&&!e.repeat&&active()&&page!=='tune'){
     const dest=tabs[Number(k.slice(-1))-1][0]
     if(page===dest)close(true);else openPage(dest)
     return
   }
   if(page)return
   if(k==='Tab'){e.preventDefault();if(!e.repeat)openPage(w.ops?'wheel':'log');return}
   if(k==='Space'||k.startsWith('Arrow'))e.preventDefault()
   if(e.repeat)return
   key.add(k)
   if(k==='KeyE')interact()
   if(k==='KeyH')track()
   if(k==='KeyI'&&w.ops)toggleInstruments()
   if(w.ops&&['KeyZ','KeyX','KeyC'].includes(k))act('skill-'+['KeyZ','KeyX','KeyC'].indexOf(k))
   if(k==='KeyR')home()
   if(k==='KeyF'){if(s.campaign&&s.launches&&earth(s)>1)pilotToggle();else fire()}
   if(k==='KeyQ'){
     if(haveLock)unlock()
     else lockPointer()
   }
 })
 window.addEventListener('keyup',e=>key.delete(e.code))
 document.addEventListener('pointerlockchange',()=>{
   trigger=false;haveLock=document.pointerLockElement===$('world')
   $('keys').innerHTML='<kbd>WASD</kbd> 移动　'+(haveLock?'鼠标转向　<kbd>Q</kbd> 释放鼠标':'拖动视角　<kbd>Q</kbd> 锁定鼠标')
 })
 document.addEventListener('pointerlockerror',()=>notify('浏览器未开放鼠标锁定，拖动即可转向。'))
 document.addEventListener('mousemove',e=>{if(haveLock&&canLook())look(e.movementX,e.movementY,.0021)})
 const cv=$('world'),joypad=$('stick')
 cv.addEventListener('pointerdown',e=>{
   if(e.pointerType==='touch'&&document.body.classList.contains('photo')){
     document.body.classList.remove('photo');resetKeys();e.preventDefault();return
   }
   if(!canLook())return
   if(e.pointerType!=='touch'&&w.ops&&(control()||drilling())&&e.button===0)trigger=true
   if(haveLock){if(e.button===0&&!w.ops)interact();return}
   if(drilling()&&e.button===0){pointAt(w.truck.state,e.clientX,e.clientY,innerWidth,innerHeight);trigger=true}
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,d:0};cv.setPointerCapture(e.pointerId)
 })
 cv.addEventListener('pointermove',e=>{
   if(!canLook()||drag?.id!==e.pointerId||haveLock)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   if(drilling())pointAt(w.truck.state,e.clientX,e.clientY,innerWidth,innerHeight)
   else look(dx,dy,e.pointerType==='touch'?.0055:.0041)
   drag.x=e.clientX;drag.y=e.clientY;drag.d+=Math.abs(dx)+Math.abs(dy)
 })
 cv.addEventListener('pointerup',e=>{
    if(drag?.id===e.pointerId){
     trigger=false
     if(drag.d<6&&e.button===0&&w.nearby(s)&&!w.ops)interact()
     drag=null
    }
 })
 window.addEventListener('pointerup',e=>{if(!e.button&&e.pointerType!=='touch')trigger=false})
 window.addEventListener('mouseup',e=>{if(!e.button)trigger=false})
 window.addEventListener('mousedown',e=>{if(w.ops&&!e.button&&(control()||drilling())&&haveLock)trigger=true})
 cv.onpointercancel=()=>{drag=null;trigger=false}
 cv.oncontextmenu=e=>e.preventDefault()
 function aimStick(e){
   const b=joypad.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
   const r=b.width*.35,d=Math.max(r,Math.hypot(x,y))
   joy=[x/d,y/d]
   joypad.firstElementChild.style.transform='translate('+r*joy[0]+'px,'+r*joy[1]+'px)'
 }
 joypad.onpointerdown=e=>{joypad.classList.add('steering');stick=e.pointerId;joypad.setPointerCapture(stick);aimStick(e)}
 joypad.onpointermove=e=>{if(stick===e.pointerId)aimStick(e)}
 joypad.onlostpointercapture=joypad.onpointercancel=joypad.onpointerup=e=>{if(stick===e.pointerId){stick=null;joy=[0,0];joypad.classList.remove('steering');joypad.firstElementChild.style.transform=''}}
 window.addEventListener('blur',resetKeys)
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    resetKeys();hiddenAt=Date.now();offscreen=!menu&&!s.ending&&(!page||page==='tune'||tabs.some(([id])=>id===page))
    if(!menu)save()
  }else{
    if(hiddenAt&&offscreen){offline((Date.now()-hiddenAt)/1000);save();if(offlineNotice){notify(offlineNotice);offlineNotice=''}}
    lastFrame=performance.now();hiddenAt=0
  }
  sound.sync(settings)
 })
 window.addEventListener('pagehide',()=>{if(!menu)save()})
}
function look(dx,dy,k){
 if(outside()&&(w.eva.state.mount||w.eva.state.finish))return
 if(drilling()){const v=k*settings.sens*.018;w.truck.aim(dx*v,-dy*v);return}
 const p=visiting()?w.town.state:outside()?w.eva.state:w.player,f=settings.sens*.01*k
 if((dx||dy)&&p===w.player&&w.ops)w.ops.state.assist=null
 p.yaw-=dx*f;p.pitch=Math.min(1.44,Math.max(-1.39,p.pitch-dy*f))
}
function motion(dt){
 const p=visiting()?w.town.state:w.player
 const axis=(a,b)=>Number(key.has(a))-Number(key.has(b))
 look(axis('ArrowRight','ArrowLeft'),axis('ArrowDown','ArrowUp'),dt*1.9)
 const x=axis('KeyD','KeyA')+joy[0],z=axis('KeyS','KeyW')+joy[1],speed=(key.has('ShiftLeft')||key.has('ShiftRight')||portable&&Math.hypot(...joy)>.92?6.25:3.82)*(1+perk(s,18)*.12)
 if(!visiting()&&w.ops?.followGuide(s,-z,x))return
 const delta=dt*speed/Math.max(1,Math.hypot(x,z)),c=Math.cos(p.yaw),a=Math.sin(p.yaw)
 const beforeX=p.x,beforeZ=p.z
 const move=visiting()?w.town.move:w.move
 move((x*c+z*a)*delta,(z*c-x*a)*delta)
 const dist=Math.hypot(beforeX-p.x,beforeZ-p.z)
 if(dist>.001){
  walk+=dist;stepTimer-=dist
  if(stepTimer<0){sound.play('step');stepTimer=1.48}
 }
 p.bob+=((!settings.still&&dist>.001?Math.sin(walk*4.23)*.038:0)-p.bob)*Math.min(dt*20,1)
}
function frame(now){
 const elapsed=Math.max(0,(now-lastFrame)*.001)
 if(document.hidden||elapsed<=0){
   requestAnimationFrame(frame);return
 }
 lastFrame=now
 const dt=Math.min(.09,elapsed)
 if(visiting()){motion(dt);w.town.state.time-=dt}
 if(building()&&!page)city.update(dt,key,joy,settings)
 if(active()){
   const order=s.campaign?.locks.length,service=s.campaign?.service
   const sideBefore=s.campaign?.contracts
   if(w.ops&&earth(s)>0)w.ops.manage(s,Math.min(.25,elapsed),fieldEvent)
   if(control())motion(dt)
   const axis=(a,b)=>Number(key.has(a))-Number(key.has(b))
   const joyDir=(a,b,c,d,thumb)=>Math.max(-1,Math.min(1,Number(key.has(a)||key.has(b))-Number(key.has(c)||key.has(d))+thumb))
   const steer=joyDir('KeyD','ArrowRight','KeyA','ArrowLeft',joy[0]),forward=joyDir('KeyW','ArrowUp','KeyS','ArrowDown',-joy[1])
   if(piloting()){
     const result=w.pilot.update(s,dt,steer,forward,key.has('Space'),sound)
     if(result==='ignition'){age=0;launchClock=viewTime;save();resetKeys()}
     else if(result==='landed')save()
     else if(result){resetKeys();screen();save()}
   }else if(responding()){
     const f=w.response.state
     if(w.response.update(s,dt,steer,forward,key.has('Space'),sound)==='home'){resetKeys();save();screen()}
   }else if(landing()){
     const result=w.lander.update(s,dt,steer,-forward,key.has('Space'),sound)
     if(result==='landed')save()
     else if(result){resetKeys();save();screen();if(result==='done')notify('着陆成功　'+'★'.repeat(w.lander.state.stars)+'　·　勘探车已获得补给')}
   }else if(building()){
     // Placement and walking are handled independently of the live economy.
   }else if(riding()){
     const result=w.train.update(s,dt,key.has('KeyW')||key.has('ArrowUp'),key.has('KeyS')||key.has('ArrowDown'),sound)
     if(result){if(result!=='home')notify(result,4800);resetKeys();screen();save()}
   }else if(outside()){
     const axis=(a,b)=>Number(key.has(a))-Number(key.has(b))
     look(axis('ArrowRight','ArrowLeft'),axis('ArrowDown','ArrowUp'),dt*1.9)
     if(w.eva.update(s,dt,w.eva.state.mount?0:axis('KeyD','KeyA')+joy[0],axis('KeyW','KeyS')-joy[1],axis('Space','KeyC'),key.has('ShiftLeft')||key.has('ShiftRight'))){resetKeys();screen();save()}
   }else if(driving()){
     const result=w.truck.update(s,dt,steer,forward,key.has('ShiftLeft')||key.has('ShiftRight'),sound,trigger||key.has('Space'))
     if(result==='mined'){dirty=true;if(w.truck.state.drill.hit===6)save()}
     else if(result){if(result!=='home')notify('送达 '+result+' 个样本　·　下一条路线已规划');screen();save()}
   }else if(flying()){
     if(w.orbit.update(s,dt,steer,forward,sound)){
       resetKeys();screen();sound.play('ping');save();notify('轨道领航结束，通过 '+w.orbit.flight.score+' 个光环。')
     }
   }else if(w.ops&&earth(s)>0)w.ops.update(s,Math.min(.25,elapsed),control()&&(trigger||key.has('Space')),fieldEvent)
   if(s.campaign&&s.campaign.locks.length!==order&&partsReady(s.campaign)){
     notify('回收完成，电芯已装配　×'+s.campaign.cells,1900);sound.play('cell');dirty=true
   }
   if(s.campaign&&service!==s.campaign.service)dirty=true
   if(s.campaign&&s.campaign.contracts!==sideBefore){
     notify('心愿达成　·　'+wishes[s.campaign.site].memory,7600);sound.play('ping');dirty=true
   }
   viewTime+=Math.min(5,elapsed)
   step(Math.min(5,elapsed))
   if(age!==null){age=viewTime-launchClock;if(age>5)age=null}
   if(viewTime-lastSave>(dirty?1.5:5)){save(true);lastSave=viewTime}
 }
 if(page==='tune'){
   syncPos=.5-.5*Math.cos((viewTime-syncStart)*2.37)
   const pin=document.querySelector('.tuner b')
   if(pin)pin.style.left=syncPos*100+'%'
 }
 if(now-lastUI>(piloting()||responding()&&w.response.state.charging?22:drilling()?28:control()&&w.ops&&(w.ops.state.fire||w.ops.state.beam)?40:135)){
   if(visiting())visitHUD();else updateHUD()
   // Never refresh live counters beneath a finger. A completed purchase,
   // respec or settings change always redraws, even if :active lingers.
   if(tabs.some(([id])=>id===page)&&!$('panel').matches(':active'))panel()
   lastUI=now
 }
 if(!page||active()||menu)frameTime+=dt
 const cinema=!menu&&!s.ending&&earth(s)===0?14-s.flights[0].t:0
 const zone=building()?'town':landing()&&!page?'descent':visiting()?'town':menu?'title':page&&!active()?'pause':driving()||responding()?'truck':riding()?'rail':outside()?'eva':piloting()||flying()||cinema?'orbit':'deck'
 sound.atmosphere(zone,Math.min(7,Math.floor((s.campaign?.site||0)/8)),landing()?w.lander.state.thrust*28:responding()?w.response.state.v:driving()?w.truck.state.speed:riding()?w.train.state.v:0,(control()&&w.ops?.state.fire)||(drilling()&&w.truck.state.drill.laser))
 if(w.ops&&control()&&settings.detailed)heading(w.player.yaw,job(s),w.player.x,w.player.z)
 if(!menu&&!page&&!document.body.classList.contains('lite'))w.adapt?.(elapsed,settings.adaptive)
 w.draw(frameTime,s,menu,age,settings,cinema)
 requestAnimationFrame(frame)
}
try{
 applyLocale();initIcons();read();paintSound();document.body.classList.toggle('stillHUD',settings.still)
 if(window.marsDesktop){
   document.querySelector('.actions').insertAdjacentHTML('beforeend',btn('quit',icon('close')+'退出游戏','sub'))
   document.body.classList.add('desktop')
 }
 $('dock').innerHTML=tabs.map(([id,n,k],i)=>btn(id,'<sup>'+(i+1)+'</sup>'+icon(k)+n)).join('')
 const useLite=()=>{
  const cv=$('world'),fresh=cv.cloneNode(false)
  cv.parentElement.replaceChild(fresh,cv)
  document.body.classList.add('lite')
  return lite(fresh)
 }
 if(liteWanted)w=useLite()
 else{
  try{
   const cv=$('world')
   if(!cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'}))throw Error('webgl2')
   w=world(cv,touchDevice)
   recoverRenderer(cv,w,settings,()=>{if(!menu)save()},notify)
  }catch{w=useLite()}
 }
 configureInput()
 w.resize(settings.quality)
 verifyPrevious();ctx.ops=!!w.ops
 document.body.classList.toggle('pc',ctx.ops)
 if(ctx.ops)$('currentMode').title='完整战役'
 document.body.classList.toggle('instruments',!!settings.detailed)
 bindInstruments();setBrand();screen()
 const finishBoot=()=>{
   bind();$('boot').hidden=true;lastFrame=performance.now();requestAnimationFrame(frame)
 }
 if(w.warm){
   w.warm(s,settings,(i,count)=>{
     $('preflight').value=(i+1)/(count+1)
     $('checkIndex').textContent=String(i+1).padStart(2,'0')+'  /  '+String(count+1).padStart(2,'0')
   }).catch(e=>console.warn('shader warmup',e.message)).then(finishBoot)
 }else {w.draw(0,s,true,null,settings);finishBoot()}
}catch(err){
 console.error(err)
 $('boot').innerHTML='<div>发射系统未能启动，请用系统浏览器打开。</div><a href="?lite=1">切换轻量模式</a>'
}
