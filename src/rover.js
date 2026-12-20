import {orefield} from './orefield.js'
import {resetSurvey,trackSurvey,surveyNav,explore,aimDrill,drillTick,upgradeDrillShip,terrainSites,veins} from './mining.js'
import {deliverOre,investigate,projects} from './colony.js'
import {mfd} from './cockpit.js'
import {dust,stones} from './geology.js'
import {environment} from './materials.js'
import {planets} from './planets.js'
import {credit} from './wishes.js'
import * as T from 'three'
import {group,box,cyl,soft,ball,pipe,batch,halo,light,steel,ink,black,edge,silver,white,rust,gold,ice,cream,tau} from './art.js'
import {perk,support,chIndex,runService} from './campaign.js'
import {rng} from './sky.js'
import {unit,earth} from './sim.js'
const {sin,cos,atan2,hypot,abs}=Math,clamp=T.MathUtils.clamp
const hill=(x,z)=>sin(x*.038)*3.7+cos(z*.055)*2.6+sin((x+z)*.078)*.89+cos((x-2*z)*.031)*1.9
function cabin(cam){
 const g=group(cam)
 for(const d of [-1,1]){
   pipe(g,black,[d*.968,-.69,-1.19],[d*.793,.68,-1.12],.065)
   pipe(g,edge,[d*.921,-.69,-1.18],[d*.747,.68,-1.12],.021)
   pipe(g,rust,[d*.923,.03,-1.13],[d*.856,.415,-1.1],.055)
   box(g,ink,d*.773,-.591,-.97,.94,.203,.64)
   box(g,silver,d*.728,-.5,-1.09,.52,.065,.25)
   for(let j=0;j<8;j++)box(g,ink,d*.58+j*.026-.09,-.457,-1.03,.013,.019,.105)
   soft(g,steel,d*.436,-.481,-.807,.331,.216,.28,.041)
   const panel=group(g,d*.436,-.417,-.67)
   panel.rotation.x=-.49
   soft(panel,black,0,0,0,.264,.158,.025,.016)
   for(let i=0;i<7;i++){
     box(panel,i<5?ice:gold,i*.029-.09,.025,.018,.019,.052,.013,true)
     box(panel,edge,i*.029-.09,-.026,.018,.018,.018,.019)
   }
   pipe(g,ink,[d*.54,-.591,-.677],[d*.325,-.372,-.695],.05)
 }
 box(g,black,0,.76,-1.08,2.6,.17,.25)
 box(g,steel,0,-.692,-1.15,2.17,.19,.49)
 box(g,ink,0,-.541,-1.13,1.54,.095,.34)
 for(let k=-3;k<4;k++)box(g,k%2?ice:edge,k*.105,-.493,-1.16,.082,.016,.032,true)
 const wheel=group(cam,0,-.42,-.641)
 const rim=new T.Mesh(new T.TorusGeometry(.223,.021,9,40),new T.MeshPhongMaterial({color:ink}))
 wheel.add(rim)
 for(const k of [-1,1]){
   pipe(wheel,edge,[0,0,0],[k*.221,-.04,0],.021)
   soft(wheel,black,k*.213,.002,0,.065,.139,.069,.026)
   box(wheel,rust,k*.212,.03,.035,.051,.024,.015)
 }
 pipe(wheel,steel,[0,-.226,0],[0,0,0],.026)
 soft(wheel,black,0,0,0,.177,.115,.056,.03)
 box(wheel,ice,0,.009,.029,.085,.012,.015,true)
 batch(g,false);batch(wheel,false)
 return wheel
}
export function rover(){
 const rand=rng(2043),scene=new T.Scene(),cam=new T.PerspectiveCamera(69,1,.045,1200)
 const sun=new T.DirectionalLight(0xffd8af,2.51),ambient=new T.HemisphereLight(0xffede1,0x995244,1.43)
 sun.position.set(-140,85,68);scene.add(cam,sun,ambient)
 environment(scene,.36)
 const wheel=cabin(cam),ore=orefield(scene,cam,hill)
 const display=mfd(cam,-.469,-.345,-.711,.25,.121,-.49,.15)
 const sky=new T.Mesh(new T.SphereGeometry(771,48,32),new T.ShaderMaterial({
   side:T.BackSide,depthWrite:false,uniforms:{phase:{value:0}},
   vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 v;uniform float phase;
   void main(){
     vec3 d=normalize(v);
     float q=length(d-normalize(vec3(-.59,.29,-1.)));
     vec3 col=mix(vec3(.96,.688,.483),vec3(.117,.182,.275),smoothstep(-.055,.725,d.y));
     col=mix(col,vec3(.23,.52,.77),phase*.67*smoothstep(.0,.42,d.y));
     col+=vec3(.4,.31,.13)*exp(-q*5.)+vec3(1.,.91,.63)*smoothstep(.043,.041,q);
     float w=d.y+.007*sin(d.x*17.+d.z*.9);
     col+=.023*cos(23.*w+d.x*4.)*exp(-max(d.y,0.)*4.5);
     col+=.025*sin(w*121.+d.z*11.+2.*sin(d.x*13.))*smoothstep(.27,.03,abs(w-.23));
     col+=.007*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
     gl_FragColor=vec4(col,1.);
   }`
 }))
 scene.add(sky);sky.renderOrder=-1
 const blue=planets(scene)(false);blue.scale.setScalar(15)
 scene.fog=new T.FogExp2(0xf3a779,.0042)
 const terrain=new T.PlaneGeometry(740,740,288,288).rotateX(-Math.PI/2)
 const verts=terrain.attributes.position,cols=[]
 for(let i=0;i<verts.count;i++){
  const x=verts.getX(i),z=verts.getZ(i),y=hill(x,z),h=y+rand()*.093+Math.max(0,hypot(x,z)-188)*(.172+.069*sin(x*.062+z*.049)+.046*cos(z*.096-x*.031)+.038*cos(x*.186+z*.067)+.019*rand())
  verts.setY(i,h)
  const col=new T.Color(0xb66342).lerp(new T.Color(0xe7a274),.253+.17*cos(y*.82)+rand()*.18)
  cols.push(col.r,col.g,col.b)
 }
 terrain.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 terrain.computeVertexNormals()
 const desert=new T.Mesh(terrain,dust());scene.add(desert)
 stones(scene,hill)
 const habitat=[]
 for(let i=0;i<16;i++){
  const a=tau*i/16,r=164+rand()*12,x=sin(a)*r,z=cos(a)*r,g=group(scene,x,hill(x,z),z)
  g.rotation.y=a
  cyl(g,steel,0,.8,0,9,5,9,24)
  ball(g,i%2?white:silver,0,3.07,0,8.9,5.4,8.9)
  for(const y of [2.1,3.31])cyl(g,y>3?ice:rust,0,y,0,9.11,.36,9.11,32,y>3)
  for(let j=0;j<12;j++){
    const u=group(g);u.rotation.y=j*tau/12
    box(u,ink,0,1.05,8.94,3.45,1.31,.4)
    box(u,cream,0,1.06,9.16,2.81,.86,.18,true)
  }
  cyl(g,ink,0,9.5,0,.26,5);light(g,0,12.22,0,rust,.32)
  for(const d of [-1,1]){
   const farm=group(g,d*12,2,-4)
   cyl(farm,edge,0,-2,0,.22,5)
   const solar=group(farm,0,0,0);solar.rotation.x=-1
   box(solar,ink,0,0,0,8,5,.25)
   for(let k=-2;k<=2;k++)box(solar,0x30609a,k*1.55,0,.21,1.41,4.55,.12)
  }
  habitat.push(batch(g,false))
 }
 const beacon=group(scene)
 for(const d of [-1,1]){
   box(beacon,ink,d*5,3.4,0,.72,9,1.17)
   for(let j=0;j<5;j++)box(beacon,j%2?ice:rust,d*5,j*1.54+.76,0,.86,.38,1.25,true)
   halo(beacon,d*5,8,0,ice,4)
 }
 box(beacon,steel,0,7.3,0,11.56,.91,1.17)
 box(beacon,ice,0,7.42,0,9.93,.24,1.37,true)
 batch(beacon)
 const base=group(scene)
 const ring=new T.Mesh(new T.TorusGeometry(.976,.018,5,48),new T.MeshBasicMaterial({color:0xffef9e,transparent:true,opacity:.75}))
 base.add(ring)
 cyl(base,steel,0,0,0,.294,.68,.294,18)
 cyl(base,0xb76726,0,0,0,.301,.47,.301,18)
 for(const d of [-1,1]){
   cyl(base,edge,0,d*.36,0,.326,.12,.326,18)
   cyl(base,cream,0,d*.295,0,.342,.057,.342,20,true)
   cyl(base,ink,0,d*.464,0,.233,.089,.233,16)
   cyl(base,gold,0,d*.528,0,.11,.06,.11,16,true)
   for(let i=0;i<6;i++){
     const v=group(base);v.rotation.y=i*tau/6
     box(v,ink,0,0,.302,.089,.497,.036)
     box(v,gold,0,.032,.328,.043,.278,.021,true)
   }
 }
 halo(base,0,0,0,0xffc641,2.2,.68)
 batch(base,false)
 base.visible=false
 const pods=Array.from({length:13},()=>{const pod=base.clone(true);scene.add(pod);return pod})
 const state={on:false,x:0,z:0,t:0,speed:0,angle:0,turn:0,last:-1,cargo:0,boost:1,charging:false,round:0}
 function route(s){
   const f=state
   f.packs=s.campaign.packs||0;f.magnet=0
   const phi=f.angle+(rand()-.5)*(f.round?2.2:.5)
   let tx=f.x+sin(phi)*(94+rand()*34),tz=f.z-cos(phi)*(94+rand()*34)
   if(hypot(tx,tz)>135){tx=-f.x*.53;tz=-f.z*.53}
   const dx=tx-f.x,dz=tz-f.z,len=hypot(dx,dz),freq=1+chIndex(s.campaign)*.31
   const amp=f.round===0&&s.campaign.site<2?6:5+rand()*9
   beacon.position.set(tx,hill(tx,tz),tz);beacon.rotation.y=Math.atan2(-dx,-dz)
   pods.forEach((pod,i)=>{
     const k=(i+1)/(pods.length+1)
     const offset=sin(k*Math.PI)*sin(k*tau*freq)*amp
     const x=f.x+k*dx+offset*dz/len,z=f.z+k*dz-offset*dx/len
     pod.visible=true;pod.position.set(x,hill(x,z)+1.48,z)
     pod.rotation.y=beacon.rotation.y
   })
   f.angle=atan2(dx,-dz);f.t=0;f.cargo=0;f.last=-1
   f.round++
 }
 function start(s){
   if(state.on||!s.campaign||!s.launches||earth(s)<=1)return false
   Object.assign(state,{on:true,x:0,z:0,speed:0,angle:0,turn:0,boost:1,round:0})
   route(s);resetSurvey(state);surveyNav(state,s)
   return true
 }
 function update(s,dt,axis,throttle,nitro,sound,trigger=false){
   const f=state
   if(!f.on)return
   if(earth(s)<=1){f.on=false;return 'home'}
   f.t+=dt
   if(f.drill)return drillTick(s,f,dt,axis,throttle,trigger,sound)?'mined':null
   const sprint=nitro&&f.boost>0&&throttle>0
   f.charging=sprint
   f.boost=clamp(f.boost+(sprint?-.38:nitro?0:.16)*dt,0,1)
   // A tracked route offers gentle collision avoidance until the driver steers.
   if(axis)f.steerHold=1
   if(f.tour>=0&&!f.steerHold&&throttle>0){
     const [tx,tz]=terrainSites[f.tour],v=atan2(tx-f.x,f.z-tz)
     let avoid=0
     for(let j=0;j<terrainSites.length;j++){
       if(j===f.tour)continue
       const [x,z]=terrainSites[j],dx=x-f.x,dz=z-f.z
       const along=dx*sin(v)-dz*cos(v),across=dx*cos(v)+dz*sin(v)
       const width=j<veins.length?7.48:9.5
       if(along>0&&along<Math.min(26,hypot(tx-f.x,tz-f.z))&&abs(across)<width)
         avoid-=(across>0?1:-1)*Math.min(1.06,(width-abs(across)+1.21)/Math.max(4,along*.6))
     }
     const error=v+avoid-f.angle
     axis=clamp(atan2(sin(error),cos(error))*1.7,-.88,.88)
   }
   f.turn+=(axis-f.turn)*Math.min(1,dt*6)
   f.angle+=f.turn*dt*(1.84-.41*abs(f.speed)/28)
   const target=throttle*(sprint?24:13.5)*(1+perk(s,13)*.15)
   f.speed=clamp(f.speed+(target-f.speed)*dt*(throttle?1.78:4.4),-12,42)
   f.x+=sin(f.angle)*f.speed*dt;f.z-=cos(f.angle)*f.speed*dt
   for(let i=0;i<terrainSites.length;i++){
     const [x,z]=terrainSites[i],r=hypot(x-f.x,z-f.z),min=i<veins.length?5.57:7.34
     if(r<min&&r>0){
       f.x=x+(f.x-x)*min/r;f.z=z+(f.z-z)*min/r;f.speed*=.21
     }
   }
   const r=hypot(f.x,f.z)
   if(r>151){f.x*=151/r;f.z*=151/r;f.speed*=.67}
   f.magnet=Math.max(0,f.magnet-dt)
   const range=3.05*(1+perk(s,15)*.35+f.packs*.24)+(f.magnet>0?7:0)
   for(const pod of pods){
    pod.rotation.z=.17*sin(f.t*.92+pod.position.x);pod.rotation.y=Math.atan2(f.x-pod.position.x,f.z-pod.position.z)
    if(!pod.visible||hypot(pod.position.x-f.x,pod.position.z-f.z)>range)continue
    pod.visible=false;f.cargo++;f.last=f.t
    sound.play('harvest');s.campaign.samples++
    support(s,3,3.8);s.data+=unit(s.tier)*2
   }
   const pos=beacon.position,dist=hypot(pos.x-f.x,pos.z-f.z)
   const priority=o=>{
     const x=o.position.x-f.x,z=o.position.z-f.z
     return hypot(x,z)+(x*sin(f.angle)-z*cos(f.angle)<-.22?43:0)
   }
   const next=pods.filter(o=>o.visible).sort((a,b)=>priority(a)-priority(b))[0]
   const dest=next&&f.cargo<4?next.position:pos
   f.destName=dest===pos?'终点':'样本'
   f.navDist=hypot(dest.x-f.x,dest.z-f.z)
   const angle=atan2(dest.x-f.x,-dest.z+f.z)-f.angle
   f.bearing=atan2(sin(angle),cos(angle));f.distance=dist
   surveyNav(f,s)
   if(dist<6.51&&f.tour===-1){
     if(f.cargo>=4){
       sound.play('ping')
       credit(s,'runs');credit(s,'cargo',f.cargo)
       const c=s.campaign
       c.rover++;runService(s);deliverOre(s,f.cargo)
       if(f.packs){c.relays++;c.packs=0}
       c.coolant=Math.min(32,c.coolant+f.cargo+f.packs*3)
       s.ops.charge=Math.min(1000,s.ops.charge+f.cargo*2)
       s.ops.boostSeats=Math.min(40,s.ops.boostSeats+Math.floor(f.cargo/2))
       support(s,3,26)
       const result=f.cargo
       f.speed=0;route(s);return result
     }
     if(f.cargo<4&&next)f.bearing=atan2(sin(atan2(next.position.x-f.x,-next.position.z+f.z)-f.angle),cos(atan2(next.position.x-f.x,-next.position.z+f.z)-f.angle))
   }
 }
 function draw(render,t,s,settings){
   const f=state
   cam.aspect=innerWidth/innerHeight;cam.fov=69;cam.updateProjectionMatrix()
   const y=hill(f.x,f.z)
   const bumps=settings.still?0:Math.min(1,abs(f.speed)/20)*(.011*sin(t*17)+.007*cos(t*26))
   cam.position.set(f.x,y+2.48+bumps,f.z)
   const tilt=Math.atan2(hill(f.x+sin(f.angle)*4,f.z-cos(f.angle)*4)-y,4)
   cam.rotation.set(-.081+tilt*.77,-f.angle,settings.still?0:-.05*f.turn,'YXZ')
   wheel.rotation.z=-f.turn*.48
   display(t,{title:'ROVER   /   07',code:f.magnet>0?'MAG':'DRV',val:Math.round(abs(f.speed)*3.6),unit:'KM/H',detail:'NAV   '+Math.ceil(f.navDist||0)+' M',frac:f.boost,bearing:f.bearing,alarm:f.boost<.18})
   ore(f,t,s,settings.still)
   blue.position.set(.424,.331,-1).multiplyScalar(386).add(cam.position);blue.rotation.set(.23,t*.008,.38)
   sky.position.copy(cam.position);sky.material.uniforms.phase.value=s.campaign.site/64
   for(let i=0;i<habitat.length;i++)habitat[i].visible=i<=s.campaign.site/4
   render.render(scene,cam)
 }
 return {state,start,update,draw,pods,beacon,navigate:s=>trackSurvey(s,state),investigate:(s,sound)=>explore(s,state,sound),aim:(x,y)=>aimDrill(state,x,y),forge:(s,sound)=>upgradeDrillShip(s,state,sound),warm:r=>r.compileAsync(scene,cam)}
}
