import * as T from 'three'
import {group,box,cyl,soft,pipe,batch,canvas,panel,textPanel,halo,finishAssembly,ink,steel,edge,silver,black,white,rust,ice,cream,gold,tau} from './art.js'
import {sky,rng} from './sky.js'
import {environment} from './materials.js'
import {streets} from './road.js'
import {vessel} from './vehicle.js'
import {mfd} from './cockpit.js'
import {person} from './crew.js'
import {activePoint} from './response.js'
const {sin,cos,min,max,atan2,hypot}=Math
const clamp=(v,a,b)=>max(a,min(b,v))
const teal=0x027e89
const grades=[[0,0,.08,0],[.09,.7,0,0],[.76,0,.1,1],[.23,0,.87,0],[.31,.89,0,0],[.11,0,.47,0],[.83,0,.29,.07],[.57,.15,0,0]]
function cab(cam){
 const g=group(cam)
 for(const d of [-1,1]){
    const part=group(g);part.scale.x=d
    pipe(part,black,[1.12,.92,-1.42],[1.39,-.48,-1.25],.076)
    pipe(part,steel,[1.18,.92,-1.53],[1.45,-.48,-1.36],.072)
    pipe(part,rust,[1.12,.92,-1.5],[1.32,-.31,-1.31],.037)
    box(part,black,1.23,-.76,-1.05,.28,.35,.73)
    box(part,steel,.95,-.421,-1.1,.38,.069,.62)
    box(part,edge,1.21,.54,-1.41,.08,.29,.081)
    soft(part,ink,.81,-.52,-1,.41,.192,.38,.044)
    for(let i=0;i<7;i++)box(part,edge,.71+i*.036,-.44,-.84,.017,.12,.06)
    soft(part,black,.567,-.568,-.966,.26,.27,.19,.035)
    const glass=group(part,.73,.533,-1.33)
    soft(glass,steel,0,0,0,.268,.046,.055,.011)
    for(let i=0;i<5;i++)box(glass,i%3?ice:gold,-.094+i*.047,0,.028,.036,.018,.023,true)
 }
 soft(g,black,0,.89,-1.28,3.02,.51,.47,.081)
 soft(g,ink,0,-.666,-1.1,2.91,.46,.61,.046)
 soft(g,0x30353a,0,-.513,-1.199,2.89,.093,.487,.043)
 soft(g,rust,0,-.484,-1.71,2.46,.132,1.08,.036)
 box(g,ink,0,-.415,-1.76,.79,.034,.569)
 for(let i=0;i<8;i++)box(g,edge,0,-.397,-1.95+i*.05,.773,.022,.017)
 box(g,ink,0,-.411,-2.15,2.47,.04,.45)
 for(const d of [-1,1]){
   const lamp=group(g,d*.938,-.343,-2.15)
   soft(lamp,black,0,0,0,.34,.107,.168,.033)
   for(let i=0;i<3;i++)box(lamp,d<0?gold:ice,-.084+i*.084,.041,.072,.064,.033,.029,true)
 }
 const sw=group(g,.429,-.386,-.868)
 sw.rotation.x=-.34
 soft(sw,ink,0,0,0,.23,.197,.13,.014)
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(sw,!j&&!i?rust:j===2&&i===2?gold:steel,(i-1.5)*.05,.051-j*.055,.076,.039,.034,.022,!j)
 finishAssembly(batch(g,false),'tool')
 const display=mfd(cam,.164,-.341,-.884,.328,.135,-.362,-.16)
 const wheel=group(cam,-.104,-.363,-.532)
 for(let i=0;i<36;i++){
   const a=group(wheel);a.rotation.z=tau*i/36
   cyl(a,i===0?gold:i%4===0?0x324055:black,0,.181,0,.019,.038,.019,9).rotation.z=Math.PI/2
 }
 cyl(wheel,black,0,0,0,.074,.072,.068,20).rotation.x=Math.PI/2
 for(const d of [-1,1]){
   pipe(wheel,steel,[d*.152,.012,0],[0,0,.024],.028)
   pipe(wheel,black,[d*.153,.025,0],[0,0,.037],.014)
 }
 pipe(wheel,steel,[0,-.187,0],[0,-.04,0],.022)
 box(wheel,rust,0,0,.049,.068,.013,.016)
 box(wheel,rust,0,0,.049,.015,.064,.016)
 finishAssembly(batch(wheel,false),'tool')
 const wipers=[-1,1].map(d=>{
   const h=group(cam,d*.58,-.416,-1.39)
   box(h,ink,.35,0,0,.731,.014,.019)
   box(h,edge,.46,.01,0,.49,.004,.018)
   box(h,black,.673,.03,0,.64,.014,.026)
   return batch(h,false)
 })
 return (f,t,still)=>{
   wheel.rotation.set(-.565,0,-f.turn*1.4)
   wipers.forEach((o,i)=>o.rotation.z=.042+(still?0:grades[f.chapter][2]>.4?.79-.78*cos(t*3):0))
   display(t,{title:'RESCUE   /   R'+String(f.site+1).padStart(2,'0'),code:f.following?'BUS':f.auto?'NAV':'DRV',val:Math.round(Math.abs(f.v)*3.6),unit:'KM/H',detail:'CABIN  '+f.passengers+' / '+f.people,frac:f.passengers?1:f.board,bearing:f.angle,alarm:f.impact>0||f.charging})
 }
}
function ambulance(parent){
 const body=group(parent)
 soft(body,ink,0,.74,0,2.87,1.22,6.65,.17)
 soft(body,white,0,1.87,.64,2.81,2.34,5.74,.174)
 soft(body,rust,0,1.87,-2.17,2.85,2.19,2.29,.21)
 soft(body,black,0,2.03,-3.287,2.55,1.16,.12,.05)
 box(body,steel,0,.85,-3.46,2.5,.43,.32)
 for(const d of [-1,1]){
   box(body,cream,d*1.037,.91,-3.62,.42,.213,.21,true)
   box(body,ice,d*.59,3.03,-1.99,.66,.18,.27,true)
   box(body,ink,d*1.413,2.2,0,.12,.9,5.71)
   box(body,rust,d*1.414,1.5,0,.127,.37,6)
   for(const z of [-2.31,2.31]){
     cyl(body,black,d*1.41,.566,z,.57,.39,.57,16).rotation.z=Math.PI/2
     cyl(body,silver,d*1.63,.566,z,.256,.084,.256,12).rotation.z=Math.PI/2
   }
 }
 return batch(body,false)
}
function station(parent,power){
 const g=group(parent)
 for(const d of [-1,1]){
   box(g,steel,d*3.4,2.11,0,.31,4.24,.41)
   box(g,ink,d*3.4,1.1,0,.52,1.77,.62)
   box(g,gold,d*3.4,2.68,0,.42,.7,.51,true)
 }
 box(g,power?steel:teal,0,4.45,0,8.92,.59,4.22)
 box(g,cream,0,4.08,1.92,8.46,.16,.17,true)
 box(g,ink,0,5.32,1.42,6.44,1.64,.47)
 textPanel(g,0,5.35,1.69,6.21,1.32,power?'02   /   GRID':'01   /   SOS')
 box(g,steel,0,2.11,-1.71,6.72,4,.54)
 if(power){
   for(let i=0;i<3;i++){
     const q=group(g,i*1.64-1.64)
     box(q,0x62767c,0,1.48,0,1.51,2.89,1.45)
     for(let j=0;j<11;j++)box(q,black,0,.46+j*.13,.734,1.3,.075,.13)
     box(q,ice,0,2.43,.74,.93,.25,.05,true)
     cyl(q,gold,0,3.25,0,.147,1,.24,9)
   }
 }else{
    box(g,white,0,2.59,-1.36,1.62,.49,.21,true)
    box(g,white,0,2.59,-1.36,.49,1.62,.21,true)
    box(g,teal,0,.57,-.73,5,.19,1.4)
 }
 const beam=halo(g,0,6.68,.48,power?gold:ice,5)
 box(g,power?gold:ice,0,6.63,.48,.49,.52,.42,true)
 cyl(g,steel,0,7,0,.065,7)
 batch(g)
 return {g,beam}
}
function storm(scene){
 const r=rng(8852),g=new T.BufferGeometry(),arr=new Float32Array(460*6)
 for(let i=0;i<arr.length;i+=6){
   arr[i]=arr[i+3]=r()*76-38;arr[i+1]=r()*31;arr[i+4]=arr[i+1]+.67
   arr[i+2]=arr[i+5]=r()*79-39
 }
 g.setAttribute('position',new T.BufferAttribute(arr,3))
 const mat=new T.ShaderMaterial({uniforms:{t:{value:0},snow:{value:0}},transparent:true,depthWrite:false,
 vertexShader:'uniform float t;uniform float snow;void main(){vec3 p=position;p.y=mod(p.y-t*(16.-13.*snow),31.)-7.;p.x+=sin(p.z)*t*.08-p.y*.17;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
 fragmentShader:'void main(){gl_FragColor=vec4(.78,.9,1.,.37);}'})
 const cloud=new T.LineSegments(g,mat);cloud.frustumCulled=false;scene.add(cloud)
 return (f,t,still)=>{
   cloud.visible=!still&&(f.chapter===2||grades[f.chapter][2]>.39)
   cloud.position.set(f.x,0,f.z);mat.uniforms.t.value=t%120;mat.uniforms.snow.value=Number(f.chapter===2)
 }
}
export function rescueView(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(72,1,.04,1350)
 const sun=new T.DirectionalLight(0xffd2a7,2.86)
 sun.position.set(-81,101,-121)
 sun.target.position.z=-58;sun.castShadow=true
 sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-164,right:164,bottom:-192,top:180,near:2,far:505})
 sun.shadow.normalBias=.082;sun.shadow.bias=-.00031;sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
 const ambient=new T.HemisphereLight(0xeffaff,0xbf7c56,1.26)
 scene.add(cam,sun,sun.target,ambient)
 const colors=[0xe4ab86,0xe9935d,0x779ac8,0x7f9da0,0xc07650,0xabb5bf,0x555a79,0xb47571]
 scene.fog=new T.FogExp2(0xd79276,.0068)
 environment(scene,.58)
 const seat=group(scene),grade=sky(scene),road=streets(scene),driver=cab(seat),rain=storm(scene)
 // The windshield belongs to the truck. A passenger can pass the side
 // window while the driver looks over a shoulder without rotating the cab.
 const doors=[]
 for(const side of [-1,1]){
    const door=group(seat,side*1.29,0,0)
    soft(door,steel,0,-.89,0,.12,1.07,2.11,.047)
    soft(door,rust,0,-.39,0,.17,.13,2.06,.046)
    box(door,ink,0,-.317,.01,.19,.051,2.12)
    pipe(door,black,[0,-.4,.89],[0,.78,.73],.083)
    pipe(door,edge,[-side*.076,-.38,.83],[-side*.076,.75,.71],.028)
    box(door,ink,0,.69,.04,.3,.39,2.36)
    box(door,gold,-side*.136,.523,.04,.07,.054,.26,true)
    doors.push({door,side});batch(door,false)
 }
 const reverse=new T.PerspectiveCamera(38,3.37,.11,1210)
 const image=new T.WebGLRenderTarget(384,114,{depthBuffer:true})
 image.texture.repeat.x=-1;image.texture.offset.x=1
 const mirror=group(seat,0,.421,-1.11)
 soft(mirror,black,0,0,0,.513,.166,.041,.017)
 box(mirror,steel,0,.113,0,.052,.16,.045)
 batch(mirror,false)
 const glass=panel(mirror,0,0,.023,.478,.142,image.texture)
 glass.material.toneMapped=false
 let lastMirror=-1
 const base=group(scene,0,0,-227)
 base.scale.setScalar(2.1)
 const rocket=vessel(base),dock=group(scene,0,0,-194)
 for(const d of [-1,1]){
   box(dock,ink,d*10,6.11,0,.89,12,.92)
   for(let i=0;i<10;i++)box(dock,i%2?ice:ink,d*10,2+i*.94,.1,1.11,.6,1.26,true)
   box(dock,teal,d*13,3.6,0,4,7,1.12)
 }
 box(dock,ink,0,11,0,21,2.38,1.93)
 box(dock,ice,0,12.33,0,20,.13,2.21,true)
 textPanel(dock,0,11,.99,10.45,2,'PORT  /  07')
 for(let k=-6;k<=6;k++)box(dock,ice,k*1.32,.075,24.89,.82,.041,1.13,true)
 batch(dock)
 const shelter=station(scene,false),grid=station(scene,true),bus=ambulance(scene)
 const survivors=Array.from({length:8},(_,i)=>person(scene,i))
 const objects=Array.from({length:6},(_,i)=>{
    const barrier=group(scene),crate=group(scene)
    box(barrier,0x69605c,0,.85,0,3.64,1.73,1.87)
    for(const d of [-1,1])for(let j=-2;j<3;j++)box(barrier,j%2?rust:white,j*.66,.85,d*.96,.58,1.14,.05).rotation.z=.23
    box(barrier,0xff5a22,0,1.78,0,.61,.21,.31,true)
    soft(crate,gold,0,.72,0,1.45,1.33,1.43,.12)
    for(const d of [-1,1]){
      box(crate,ink,d*.46,.72,0,.12,1.43,1.54)
      box(crate,ink,0,.72,d*.47,1.57,1.43,.14)
    }
    box(crate,cream,0,.73,0,1.54,.17,1.54,true)
    halo(crate,0,1.61,0,gold,2.74)
    return {barrier:batch(barrier),crate:batch(crate,false)}
 })
 const circle=new T.Mesh(new T.RingGeometry(13,13.48,64),new T.MeshBasicMaterial({color:ice,transparent:true,opacity:.74,depthWrite:false,side:T.DoubleSide}))
 circle.rotation.x=-Math.PI/2;scene.add(circle)
 const arrows=Array.from({length:5},()=>{
   const arrow=group(scene)
   for(const d of [-1,1])box(arrow,ice,d*.62,0,0,.34,.022,1.83,true).rotation.y=d*.81
   return batch(arrow,false)
 })
 let stamp='',quality=''
 function draw(renderer,t,s,settings,f){
   const key=f.site+':'+f.trip
   if(stamp!==key||quality!==settings.quality){
      stamp=key;quality=settings.quality
      const ch=f.chapter,night=grades[ch][0]
      scene.fog.color.set(colors[ch]);scene.fog.density=.0048+.0038*grades[ch][1]+.0017*grades[ch][2]
      sun.intensity=3.04-2.53*night;ambient.intensity=1.44-.44*night
      ambient.color.set(ch===2?0xadc9ff:0xf3f7ff)
      sun.shadow.needsUpdate=true
      road(ch)
      for(const [loc,obj] of [[f.shelter,shelter],[f.grid,grid]]){
        const side=Math.sign(loc.x)
        obj.g.position.set(loc.x+side*9.7,0,loc.z-6)
        obj.g.rotation.y=-side*.86
      }
      objects.forEach(({barrier,crate},i)=>{const a=f.barriers[i],p=f.crates[i];barrier.position.set(a[0],0,a[1]);crate.position.set(p.x,.134,p.z)})
   }
   const side=Math.sign(f.shelter.x),shift=settings.still?0:.018*sin(f.t*14)*f.v/16+f.impact*.064*sin(f.t*38)
   seat.position.set(f.x,2.51+shift,f.z);seat.rotation.set(-.075+shift*.31,-f.yaw,settings.still?0:-f.turn*.038,'YXZ')
   cam.position.copy(seat.position);cam.rotation.copy(seat.rotation)
   const stop=f.loading?Math.min(1,f.board*7,(1-f.board)*10):0
   for(const item of doors)item.door.position.z=item.side===side?stop*2.54:0
   if(stop>0){
     const face=f.yaw,angle=atan2(f.shelter.x+side*5.9-f.x,f.z-f.shelter.z+1.37)
     const lead=side*1.58,look=angle+atan2(sin(face+lead-angle),cos(face+lead-angle))*f.board
     const turn=atan2(sin(look-face),cos(look-face))
     const k=settings.still?1:stop*stop*(3-2*stop)
     cam.position.x+=k*side*.14*cos(face);cam.position.z+=k*side*.14*sin(face)
     cam.position.y+=k*.017
     cam.rotation.set(-.075-k*(.145+f.board*.291),-face-k*turn,0,'YXZ')
   }
   cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?83:71;cam.updateProjectionMatrix()
   driver(f,t,settings.still);rain(f,t,settings.still)
   grade(cam,t,.04*f.chapter,0,grades[f.chapter])
   const blink=.69+.3*sin(t*5.2)
   for(const [i,o] of objects.entries()){
      o.crate.visible=!f.crates[i].taken
      o.crate.rotation.y=settings.still?0:t*.51
   }
   shelter.beam.material.opacity=f.passengers?.09:blink
   grid.beam.material.opacity=f.restored?.07:blink
   for(let i=0;i<survivors.length;i++){
      const n=survivors[i],move=clamp((f.board-.041*i)*1.41,0,1)
      n.g.visible=!f.passengers&&i<f.people&&move<.986&&hypot(f.shelter.x-f.x,f.shelter.z-f.z)<87
      if(!n.g.visible)continue
      const x0=f.shelter.x+side*(4.6+(i%3)*1.2),z0=f.shelter.z-2.8+Math.floor(i/3)*1.43
      const x1=f.x+side*1.53*cos(f.yaw)-.84*sin(f.yaw),z1=f.z+side*1.53*sin(f.yaw)+.84*cos(f.yaw)
      n.g.position.set(x0+(x1-x0)*move,.05,z0+(z1-z0)*move);n.g.rotation.y=atan2(x1-x0,z1-z0)
      n.pose(t*6.62+i,false,!f.loading&&i<2,f.loading?1:0)
   }
   const where=activePoint(f);circle.position.set(where.x,.089,where.z)
   circle.material.color.set(f.target===1?gold:ice)
   circle.material.opacity=f.arrived?.88:blink
   const pt=f.route[0]||where,delta=atan2(pt.x-f.x,f.z-pt.z),length=hypot(pt.x-f.x,pt.z-f.z)
   arrows.forEach((item,i)=>{
     const r=8+i*5.31+((settings.still?0:t*5)%5.31)
     item.visible=r<length+1.08&&!f.arrived&&!f.completed&&!f.charging&&!f.loading
     if(item.visible){item.position.set(f.x+sin(delta)*r,.062,f.z-cos(delta)*r);item.rotation.y=-delta}
   })
   bus.position.set(f.convoy.x,.06,f.convoy.z);bus.rotation.y=-f.convoy.yaw
   rocket(s.tier,null,t,false)
   mirror.visible=f.following||f.v<-.2
   if(mirror.visible&&(lastMirror<0||t-lastMirror>.076)){
     lastMirror=t
     const target=renderer.getRenderTarget()
     seat.visible=false
     reverse.position.set(f.x-3.2*sin(f.yaw),2.86,f.z+3.2*cos(f.yaw))
     reverse.rotation.set(-.099,Math.PI-f.yaw,0,'YXZ')
     renderer.setRenderTarget(image)
     renderer.render(scene,reverse)
     renderer.setRenderTarget(target)
     seat.visible=true
   }
   renderer.render(scene,cam)
 }
 return {draw,warm:renderer=>renderer.compileAsync(scene,cam)}
}
