import {resolutionBudget} from './frame-budget.js'
import {ascentView} from './ascent-view.js'
import {rescueView} from './rescue-view.js'
import {missions} from './missions.js'
import {cityView} from './city-view.js'
import {person} from './crew.js'
import {environment,qualityScale,mapsReady} from './materials.js'
import {deckWeather} from './weather.js'
import * as T from 'three'
import {group} from './art.js'
import {field} from './field.js'
import {sky,landscape} from './sky.js'
import {launchSite} from './vehicle.js'
import {port} from './port.js'
import {navigation} from './navigation.js'
import {deck} from './deck.js'
import {startCampaign} from './campaign.js'
import {freshOps} from './ops.js'
import {make,TOTAL,earth} from './sim.js'
export function world(canvas,lazy=false){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.073,1250),ground=group(scene)
 environment(scene,.58)
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.11
 const sun=new T.DirectionalLight(0xffd1a0,2.75),ambient=new T.HemisphereLight(0xb5dafa,0x996769,1.51)
 sun.position.set(-24,19,-62);sun.target.position.set(1,2,-14)
 const fill=new T.DirectionalLight(0xffdfc1,.64);fill.position.set(-22,9,21)
 const rim=new T.DirectionalLight(0x8ec8ff,.71);rim.position.set(11,12,-21)
 scene.add(sun,sun.target,ambient,rim,fill,cam)
 sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-35,right:35,top:30,bottom:-30,near:.3,far:116})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.024;sun.shadow.bias=-.00022
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 scene.fog=new T.FogExp2(0xe59781,.0068)
 const skyUpdate=sky(scene),land=landscape(ground)
 const weather=deckWeather(scene,land,sun,ambient,fill,rim)
 const portUpdate=port(ground),siteUpdate=launchSite(ground),deckUpdate=deck(ground,true)
 const {player,move,nearby}=navigation(true)
 const portrait=person(scene,0)
 const ops=field(scene,cam,player)
 const travel=missions(!lazy)
 const clamp=T.MathUtils.clamp
 let lastShadow=-1,city,truckView,pilotView
 sun.shadow.autoUpdate=false
 const surface=()=>city??=cityView()
 // Preflight uses isolated state. Real draws warm the driver’s vertex formats,
 // textures and framebuffer variants which compileAsync alone does not cover.
 async function warm(saved,settings,report){
   await mapsReady
   if(lazy||settings.quality==='low'){draw(0,saved,true,null,settings);return}
   const precompile=renderer.extensions.has('KHR_parallel_shader_compile')
   if(precompile){
      renderer.compile(scene,cam)
      ops.warm(renderer).catch(()=>{})
      for(const job of travel.prepare(renderer))job.catch(()=>{})
   }
   const sample=Object.assign(make(),{campaign:startCampaign(),ops:freshOps(true),launches:1,mars:1,tier:2,metal:9999,fuel:9999})
   sample.campaign.aid.floor=16
   const {train,lander:landing,orbit,truck,eva,response,pilot}=travel
   const stages=[
     ()=>draw(0,saved,true,null,settings),
     ()=>{sample.ops.drone=4;draw(0,sample,false,null,settings);sample.ops.stage=0;draw(.033,sample,false,null,settings);sample.ops.stage=4},
     ()=>{truck.draw(renderer,0,sample,settings)},
     ()=>{truckView=rescueView();if(response.start(sample))truckView.draw(renderer,0,sample,settings,response.state)},
     ()=>{pilotView=ascentView();if(pilot.start(sample)){pilotView.draw(renderer,0,sample,settings,pilot.state);pilot.state.t=6;pilotView.draw(renderer,6,sample,settings,pilot.state)}},
     ()=>{const a=surface(),site=saved.campaign?JSON.parse(JSON.stringify(saved)):sample
       a.draw(renderer,0,site,settings,{x:0,z:0,zoom:129,angle:.49,hover:-1,guide:-1,brush:2})},
     ()=>{train.start(sample);train.draw(renderer,0,sample,settings)},
     ()=>{eva.draw(renderer,0,sample,settings);orbit.render(renderer,0,0,settings)},
     ()=>{landing.start(sample);landing.draw(renderer,0,sample,settings)}
   ]
   for(let i=0;i<stages.length;i++){
     report(i,stages.length)
     await new Promise(r=>setTimeout(r,1))
     if(renderer.getContext().isContextLost())return
     renderer.setScissor(0,0,64,48)
     renderer.setScissorTest(true)
     try{stages[i]()}catch(err){console.warn('preflight',i,err.message)}
     finally{
       renderer.setScissorTest(false)
       for(const v of [response,pilot,train,landing])v.state.on=false
     }
   }
   report(stages.length,stages.length)
   draw(0,saved,true,null,settings)
 }
 const budget=resolutionBudget()
 function adapt(dt,enabled){if(budget.sample(dt,enabled))resize()}
 let level='high',prevAge=null,lastCast=-1,lastTier=-1
 function resize(quality=level){
   level=quality
   cam.aspect=innerWidth/innerHeight
   cam.updateProjectionMatrix()
   renderer.setPixelRatio(qualityScale(quality)*budget.factor)
   renderer.setSize(innerWidth,innerHeight,false)
   renderer.shadowMap.enabled=quality==='high'
   sun.shadow.needsUpdate=true
 }
 resize()
 function draw(t,s,menu,age,settings={},cinema=0){

   const {orbit,truck,eva,train,lander:ship,town:promenade}=travel
   if(portrait)portrait.g.visible=menu
   if(!menu&&travel.pilot.state.on){pilotView??=ascentView();pilotView.draw(renderer,t,s,settings,travel.pilot.state);return}
   if(!menu&&travel.response.state.on){truckView??=rescueView();truckView.draw(renderer,t,s,settings,travel.response.state);return}
   if(!menu&&city?.state?.on){city.draw(renderer,t,s,settings,city.state);return}
   if(ship?.state.on&&!menu){ship.draw(renderer,t,s,settings);return}
   if(train?.state.on&&!menu){train.draw(renderer,t,s,settings);return}
   if(promenade?.state.on&&!menu){promenade.draw(renderer,t,settings);return}
   if(eva&&!menu&&eva.state.on){eva.draw(renderer,t,s,settings);return}
   if(truck&&!menu&&truck.state.on){truck.draw(renderer,t,s,settings);return}
   if(orbit&&!menu&&(orbit.flight.on||cinema>=4.2)){
    orbit.render(renderer,t,cinema,settings);return
   }
   const {x,z,yaw,pitch,bob}=player,thin=cam.aspect<1
   const prog=Math.max(s.tier/10,s.mars/TOTAL),shake=age!==null&&!settings.still?Math.min(.029,.06*Math.exp(-age*.98)):0
   cam.fov=menu?(thin?66:55):settings.fov||64
   cam.updateProjectionMatrix()
   const drift=settings.still?0:Math.sin(t*.18)
   if(menu){
    const yaw=thin?.015:Math.min(.234,.068*cam.aspect)
    cam.position.set(-1.52+drift*.061,thin?3.28:4.96,-3.28)
    cam.rotation.set(thin?.086:.075,yaw+drift*.004,0,'YXZ')
    if(portrait){
      portrait.g.visible=cam.aspect>1.02
      const dz=1.52,dx=dz*.335*cam.aspect
      portrait.g.position.set(-1.52+dx*Math.cos(yaw)-dz*Math.sin(yaw),3.858,-3.28-dx*Math.sin(yaw)-dz*Math.cos(yaw))
      portrait.g.rotation.y=-1.91
      portrait.pose(settings.still?0:t*.84,false,false,0,.22)
      portrait.head.rotation.x-=.063
    }
   }else{
    cam.position.set(x,1.72+bob+shake*Math.sin(t*55),z)
    cam.rotation.set(pitch+shake*.31*Math.sin(t*46),yaw+shake*.28*Math.cos(t*63),0,'YXZ')
   }
   if(cinema){
     const lift=Math.pow(Math.max(0,cinema-2),2)
     cam.position.set(0,1.72+lift*1.83,-.42-lift*.23)
     cam.rotation.set(.05+.14*Math.sin(cinema*.6)-lift*.005,0,0,'YXZ')
   }
   // Refresh the static depth map when the rocket moves or the title changes.
   if(lastShadow!==menu||age!==null||prevAge!==null||s.tier!==lastTier){
      if(age===null||t-lastCast>.044){sun.shadow.needsUpdate=true;lastCast=t}
      lastShadow=menu;prevAge=age;lastTier=s.tier
   }
   const grade=weather?.(s,t,menu,cinema,settings)
   skyUpdate(cam,t,menu?0:prog,clamp((cinema-7)/5,0,1),grade,menu&&!thin)
   portUpdate(t,menu?0:s.tier,grade?.[0])
   deckUpdate(t,s);siteUpdate(s.tier,age,t,earth(s)===0&&!cinema)
   cam.updateMatrixWorld()
   ops?.draw(renderer,s,menu,t,cinema,settings)
   renderer.render(scene,cam)
   ops?.hands(renderer,s,menu,t,cinema,settings)
 }
 return Object.assign(travel,{resize,adapt,draw,warm,surface,player,move,nearby,renderer,cam,ops})
}
