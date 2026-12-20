import * as T from 'three'
import {approach,fly,miss,drift,touchdown,softApproach,inZone} from './descent.js'
import {earth} from './sim.js'
import {pending} from './campaign.js'
import {rng} from './sky.js'
import {dust,stones} from './geology.js'
import {environment} from './materials.js'
import {canopy,mfd} from './cockpit.js'
import {pipe,light,box,soft,cyl,ball,group,panel,canvas,batch,finishAssembly,tau,ink,steel,black,white,gold,ice,cream,silver,rust,edge} from './art.js'

const {cos,sin,abs,hypot}=Math
const hill=(x,z)=>{
 const r=hypot(x,z),t=Math.min(1,Math.max(0,(r-50)/62))
 const d=.44*sin(x*.21-z*.31)+2.6*sin(x*.07+z*.11)+1.57*cos(x*.14-z*.032)+cos(x*.37+z*.04)*.27
 const mountain=.148+.064*cos(z*.019+x*.041)+.028*sin(z*.136+x*.053)+.021*sin(x*.14-z*.28)
 return t*d+Math.max(0,r-132)*mountain-.83
}
function plateau(scene){
 const r=rng(42091)
 const geo=new T.PlaneGeometry(878,878,244,244).rotateX(-Math.PI/2)
 const p=geo.attributes.position,cols=[],tone=new T.Color()
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),h=hill(x,z)
   p.setY(i,h+r()*.073)
   tone.set(0xb86744).lerp(new T.Color(0xf3ad7c),.34+.14*cos(h*.7+x*.01)+r()*.2)
   cols.push(tone.r,tone.g,tone.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals()
 const ground=new T.Mesh(geo,dust());ground.receiveShadow=true;scene.add(ground)
 stones(scene,hill)
 const yard=group(scene)
 const tile=group(yard)
 cyl(tile,ink,0,-.54,0,15,.94,14.5,64)
 cyl(tile,edge,0,-.044,0,14.48,.077,14.48,64)
 for(let j=0;j<8;j++){
   const angle=j/8*tau,g=group(yard);g.rotation.y=angle
   const core=j%2?steel:ink
   box(g,core,0,-.3,16.5,6,.91,5)
   for(const sign of [-1,1]){
     box(g,edge,sign*3,-.04,16.5,.26,.6,5.26)
     box(g,cream,sign*2.92,.32,16.6,.21,.063,4.58,true)
   }
   if(!j){
     box(g,steel,0,-.58,33,9,.16,29)
     for(let i=0;i<10;i++)box(g,cream,0,-.485,20+i*3,.11,.031,1.7)
   }
   if(j%2===1){
    const tower=group(g,0,-.8,21)
    cyl(tower,ink,0,.6,0,1.39,1.2,.92,12)
    cyl(tower,white,0,4.57,0,.25,8.34,.166)
    for(const k of [2,4,6,8])cyl(tower,rust,0,k,0,.262,.54)
    light(tower,0,8.92,0,0xff6735,.24)
    box(tower,ink,0,7.7,0,2.5,.9,.5)
    box(tower,cream,0,7.7,-.274,2.32,.75,.09,true)
   }
 }
 for(let k=0;k<72;k++){
   const g=group(tile);g.rotation.y=tau*k/72
   box(g,k%9===0?gold:white,0,.015,13.6,1.06,.04,.23)
   if(k%2===0)box(g,ice,0,.077,14.16,.64,.092,.18,true)
 }
 const surface=canvas(1536,1536,(c,w,h)=>{
   c.translate(w/2,h/2)
   c.fillStyle='#445362';c.fillRect(-w/2,-h/2,w,h)
   for(let j=-8;j<=8;j++)for(let i=-8;i<=8;i++){
      const x=i*96,y=j*96,k=r()*21
      c.fillStyle='rgb('+(65+k)+','+(77+k)+','+(85+k)+')';c.fillRect(x+1,y+1,94,94)
      c.strokeStyle='rgba(255,247,208,.26)';c.lineWidth=1
      c.strokeRect(x+2,y+2,92,92)
      c.fillStyle='#283038'
      for(const u of [6,90])for(const v of [6,90])c.fillRect(x+u,y+v,3,3)
   }
   for(const [radius,color,width] of [[739,'#e3e0d4',9],[681,'#e96a21',40],[531,'#faf1dc',13],[503,'#61cccc',17],[209,'#c1e3d7',9]]){
      c.beginPath();c.arc(0,0,radius,0,tau);c.strokeStyle=color;c.lineWidth=width;c.stroke()
   }
   for(let j=0;j<4;j++){
      c.fillStyle='#f2eddd';c.fillRect(-9,-647,18,286)
      c.fillRect(-48,-459,96,14)
      for(let i=-3;i<4;i++){c.fillStyle=i?'#ffad48':'#ffdfb3';c.fillRect(i*41-12,-626,24,42)}
      c.rotate(Math.PI/2)
   }
   c.fillStyle='#f7f0df';c.font='bold 247px Bahnschrift, sans-serif';c.textAlign='center';c.fillText('07',0,85)
   c.font='bold 56px Bahnschrift, sans-serif';c.fillText('ARCADIA   /   PORT',0,320)
   for(let j=0;j<70000;j++){
      const x=(r()-.5)*w,y=(r()-.5)*h,a=r()*.26
      c.fillStyle='rgba(32,22,19,'+a+')';c.fillRect(x,y,r()*8+.35,r()*5+.82)
   }
 })
 const mat=new T.MeshStandardMaterial({map:surface,roughness:.83,metalness:.26})
 const disk=new T.Mesh(new T.CircleGeometry(13.36,96),mat);disk.rotation.x=-Math.PI/2;disk.receiveShadow=true;scene.add(disk)
 for(let j=0;j<8;j++){
   const a=tau*(j+.5)/8,station=group(yard,37.4*sin(a),-.82,37.4*cos(a));station.rotation.y=a
   if(j%2){
    for(let i=-1;i<=1;i++){
      const g=group(station,i*6,0,0)
      cyl(g,white,0,4.4,0,2.44,8,2.44,32);ball(g,white,0,8.39,0,2.438,.96,2.438)
      for(const h of [.5,2,6.65,8.15])cyl(g,h===6.65?rust:steel,0,h,0,2.54,.38,2.54,32)
      cyl(g,steel,0,9.45,0,.63,.35)
      pipe(g,edge,[0,9.6,0],[0,9.6,4.1],.184);pipe(g,edge,[0,9.6,4.1],[0,0,4.1],.184)
    }
   }else{
    box(station,steel,0,1.7,0,14,3.5,8)
    soft(station,white,0,3.77,0,14.7,3.3,8.52,.47)
    box(station,ink,0,3.34,-4.17,14.76,1.18,.49)
    for(let i=0;i<10;i++)box(station,i%3?cream:edge,i*1.39-6.28,3.34,-4.44,1.06,.72,.09,true)
    for(let x=-5;x<7;x+=2.5){
      box(station,edge,x,5.52,0,2.48,.19,7.25)
      for(let z=-3;z<=3;z+=2)box(station,0x183665,x,5.71,z,2.38,.21,1.89)
    }
    box(station,rust,0,1.49,-4.31,3.71,2.9,.65)
    box(station,black,0,1.48,-4.6,2.53,2.84,.26)
    light(station,0,2.94,-4.81,ice,.17)
   }
   for(let i=0;i<2;i++){
    const q=group(station,-10.2-i*3.3,.73,-4.9+i*.73)
    box(q,i?steel:rust,0,0,0,2.96,2.9,6.18)
    for(let h=-2.7;h<3;h+=.57)box(q,edge,0,.11,h,3.05,2.77,.113)
   }
 }
 batch(yard)
}
function airframe(cam){
 const frame=canopy(cam),base=group(cam)
 const p=group(base)
 for(const d of [-1,1]){
   soft(p,ink,d*.546,-.553,-.823,.57,.46,.37,.062)
   soft(p,black,d*.366,-.5,-.72,.18,.19,.28,.023)
   pipe(p,steel,[.211*d,-.696,-.91],[.29*d,-.41,-.81],.026)
   soft(p,black,.29*d,-.399,-.796,.09,.134,.103,.03)
   box(p,rust,.29*d,-.38,-.744,.049,.032,.019)
   for(let k=0;k<6;k++){
     const x=d*(.424+k*.058)
     box(p,black,x,-.302,-.831,.043,.093,.095)
     box(p,k===1?gold:k===5?ice:edge,x,-.263,-.803,.029,.025,.054,k===1||k===5)
   }
 }
 box(p,steel,0,-.801,-.89,2.2,.39,.47)
 box(p,black,0,-.614,-.98,1.5,.094,.42)
 batch(p,false);finishAssembly(p,'tool')
 const a=mfd(base,-.498,-.354,-.674,.353,.154,-.43,.261)
 const b=mfd(base,.498,-.354,-.674,.353,.154,-.43,-.261)
 return (f,t,aspect)=>{
   base.scale.x=frame.scale.x=Math.min(1.16,aspect/1.49)
   a(t,{title:'ALT    /    AGL',code:'D-07',val:f.alt.toFixed(1),unit:'M',detail:'V/S   '+f.down.toFixed(2)+' M/S',frac:f.alt/154,bearing:Math.atan2(-f.x,f.z),alarm:f.down>2.8&&f.alt<17})
   b(t,{title:'THRUST',code:f.assist?'AUTO':'MAN',val:Math.round(f.thrust*100),unit:'%',detail:'DRIFT   '+drift(f).toFixed(1)+' M/S',frac:f.thrust,bearing:Math.atan2(f.vx,-f.vz),alarm:drift(f)>2.6&&f.alt<17})
 }
}
function blowback(scene){
 const r=rng(2208),geo=new T.BufferGeometry(),pos=[],vel=[]
 for(let i=0;i<1450;i++){
   const a=r()*tau
   pos.push(sin(a),r()*1.2,cos(a));vel.push(r(),r())
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('seed',new T.Float32BufferAttribute(vel,2))
 const mat=new T.ShaderMaterial({
   uniforms:{t:{value:0},power:{value:0}},
   vertexShader:`uniform float t;uniform float power;attribute vec2 seed;varying float a;
   void main(){float u=fract(t*(.45+.35*seed.y)+seed.x);
    vec3 p=position*vec3(3.+u*18.,.4+u,3.+u*18.);
    vec4 v=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*v;
    gl_PointSize=clamp((1.+seed.y)*540./max(.1,-v.z),1.,115.);
    a=power*(1.-u)*smoothstep(.01,.29,u);
   }`,
   fragmentShader:`varying float a;
    void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.96,.63,.34,a*.14*(1.-smoothstep(.0,.5,d)));}`,
   depthWrite:false,transparent:true
 })
 const cloud=new T.Points(geo,mat);scene.add(cloud);cloud.frustumCulled=false
 const shade=canvas(128,128,c=>{
   const radial=c.createRadialGradient(64,64,0,64,64,64)
   radial.addColorStop(0,'rgba(0,0,0,.82)');radial.addColorStop(.63,'rgba(0,0,0,.72)');radial.addColorStop(1,'rgba(0,0,0,0)')
   c.fillStyle=radial;c.fillRect(0,0,128,128)
 })
 const shadow=panel(scene,0,.13,0,12,12,shade,true)
 shadow.rotation.x=-Math.PI/2
 return (f,t)=>{
   cloud.position.set(f.x,.084,f.z)
   cloud.visible=f.alt<23
   mat.uniforms.t.value=t;mat.uniforms.power.value=(1.-Math.min(1,f.alt/23))*(.49+f.thrust*.68)*Math.exp(-f.touch*2.4)
   shadow.position.set(f.x+f.alt*.23,.164,f.z+f.alt*.32)
   shadow.visible=miss(f)<13&&f.alt<28
   shadow.material.opacity=Math.max(0,1-f.alt/28)*.62
 }
}
export function lander(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(73,1,.055,1180)
 const sun=new T.DirectionalLight(0xffe1bd,3.24),hem=new T.HemisphereLight(0xffe5ca,0xa16f63,1.14)
 sun.position.set(-71,63,-49);scene.add(hem,sun,sun.target,cam)
 sun.castShadow=true;sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-65,right:65,top:65,bottom:-65,near:1,far:210})
 sun.shadow.normalBias=.041;sun.shadow.bias=-.00013
 scene.background=new T.Color(0xffc18e);scene.fog=new T.FogExp2(0xe9a673,.00357);environment(scene,.36)
 plateau(scene)
 const deck=airframe(cam),plume=blowback(scene)
 const f={on:false},label=new T.Vector3()
 function start(s){
  if(f.on||!s.campaign||!s.launches||earth(s)<=1||pending(s.campaign)||s.campaign.site>=64)return false
  Object.assign(f,approach(s),{paid:false})
  return true
 }
 function update(s,dt,x,z,brake,sound){
  if(earth(s)<=1){f.on=false;return 'home'}
  const last=f.pass,done=fly(f,dt,x,z,brake)
  if(f.pass!==last)sound.play('goaround')
  if(f.stars&&!f.paid){touchdown(s,f);sound.play('touchdown');return 'landed'}
  if(done)return 'done'
 }
 function draw(renderer,t,s,settings){
  const shake=settings.still?0:Math.sin(t*53)*f.thrust*.0026
  cam.aspect=innerWidth/innerHeight
  cam.position.set(f.x,f.alt+4.67,f.z)
  const angle=.9+.579*(1-Math.min(1,f.alt/114))
  cam.rotation.set(-angle+shake+(settings.still?0:f.az*.008),0,settings.still?0:-f.ax*.014,'YXZ')
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  label.set(0,.08,0).project(cam)
  f.px=label.x;f.py=label.y;f.behind=label.z>1
  deck(f,t,cam.aspect);plume(f,t)
  renderer.render(scene,cam)
 }
 return {state:f,start,update,draw,warm:r=>r.compileAsync(scene,cam)}
}
