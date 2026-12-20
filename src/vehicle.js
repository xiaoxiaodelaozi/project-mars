import {bodywork,services} from './rigging.js'
import * as T from 'three'
import {group,box,cyl,ball,pipe,soft,batch,panel,canvas,halo,light,steel,ink,black,edge,silver,white,rust,gold,ice,cream,tau,stripe} from './art.js'
import {rng} from './sky.js'
function fin(p,angle,y=0,scale=1){
 const base=group(p,0,y,0);base.rotation.y=angle;base.scale.setScalar(scale)
 const shape=new T.Shape()
 shape.moveTo(1.36,.95);shape.lineTo(3.25,.26);shape.lineTo(3.25,1.85);shape.lineTo(1.36,6.8);shape.closePath()
 const wing=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:.24,bevelSize:.05,bevelThickness:.06,bevelSegments:1}),new T.MeshPhongMaterial({color:ink}))
 base.add(wing)
 pipe(base,rust,[3.25,.34,.11],[3.25,1.84,.11],.16)
 pipe(base,silver,[3.25,1.84,.11],[1.4,6.65,.11],.085)
}
const jitter=(()=>{
 const r=rng(2341)
 const noise=new T.DataTexture(Uint8Array.from({length:65536},()=>r()*256),256,256,T.RedFormat)
 noise.magFilter=noise.minFilter=T.LinearFilter;noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.needsUpdate=true
 return noise
})()
let plumeGeo
function exhaust(p){
 const node=group(p)
 const uniforms={clock:{value:0},flow:{value:jitter}}
 const mat=new T.ShaderMaterial({
   uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
   vertexShader:`
   varying vec2 v; varying float face;
   void main(){
     v=uv;vec4 world=modelViewMatrix*vec4(position,1.);
     face=abs(dot(normalize(normalMatrix*normal),normalize(-world.xyz)));
     gl_Position=projectionMatrix*world;
   }`,
   fragmentShader:`
   varying vec2 v; varying float face;
   uniform float clock;
   uniform sampler2D flow;
   float raw(vec2 p){return texture2D(flow,p/256.).r;}
   void main(){
     float t=1.-v.y;
     vec2 u=vec2(v.x*84.,t*14.-clock*22.);
     float density=.46*raw(u)+.31*raw(u*2.1)+.16*raw(u*4.2)+.07*raw(u*9.5);
     float shock=cos(t*41.+t*t*8.+density*1.4)*.5+.5;
     float boundary=1.-face+t*(.74+.44*density)+.1*density-.049*shock;
     float mask=1.-smoothstep(.195,.52,boundary);
     float core=1.-smoothstep(.063,.238,boundary);
     vec3 gas=mix(vec3(1.,.14,.028),vec3(1.,.595,.135),smoothstep(.2,.76,density)+.17*shock);
     gas=mix(gas,vec3(1.12,1.06,.94),core);
     gas=mix(gas,vec3(.68,.854,1.),.72*(1.-smoothstep(.0,.051,t)));
     float fade=1.-smoothstep(.73,.99,t);
     gl_FragColor=vec4(gas,(mask+.42*core+.55*density*face*(1.-t))*fade);
   }`
 })
 plumeGeo??=new T.CylinderGeometry(1.39,4.33,16,40,1,true)
 const nozzles=[[0,0],[2.91,0],[-2.91,0],[0,-2.91],[0,2.91]].map(([x,z],i)=>{
   const jet=new T.Mesh(plumeGeo,mat)
   const s=i?.57:1
   jet.scale.setScalar(s)
   jet.position.set(x,-7.98*s,z)
   node.add(jet);return jet
 })
 const glow=halo(node,0,-1,1.4,0xff8b35,24,1.31)
 halo(node,0,-1.38,.7,0xffe5a1,9,.93)
 halo(node,0,-6,1,0xff6e16,19,.62)
 const flash=new T.PointLight(0xff7629,0,33,1.42)
 flash.position.y=-1.4;node.add(flash);node.visible=false
 return (tier,flying,age,t)=>{
   node.visible=flying
   if(!flying)return
   const flick=.964+.037*Math.sin(t*58)+.05*Math.cos(t*113)
   uniforms.clock.value=t
   nozzles.forEach((o,i)=>{o.visible=!i||tier>=(i<=2?1:4)})
   const start=Math.min(1,age*3)
   node.scale.y=flick*start
   glow.material.opacity=flick*1.33;flash.intensity=flick*1050*start
 }
}
export function vessel(parent){
 const p=group(parent),core=group(p)
 const r=1.84
 function ring(bottom,top,c,rr=r,tr=rr){cyl(core,c,0,(bottom+top)/2,0,rr,top-bottom,tr,48)}
 ring(.05,1.48,black,1.52,.96)
 ring(.1,.26,edge,1.54,1.5)
 ring(1.21,2.15,steel,1.56,r)
 ring(2.15,4.8,ink)
 ring(4.8,5.15,silver)
 ring(5.15,6.36,0xa3a4a7)
 ring(6.36,17.3,white)
 ring(17.3,18,ink)
 ring(18,18.25,rust)
 ring(18.25,21.75,white)
 ring(21.75,22.73,ink)
 ring(22.73,23.9,white,r,1.77)
 ring(23.9,25.25,white,1.77,1.52)
 ring(25.25,26.65,white,1.52,1.07)
 ring(26.65,27.85,white,1.07,.49)
 ring(27.85,28.52,silver,.49,.06)
 ring(28.52,28.82,edge,.032)
 light(core,0,28.84,0,0xff5732,.084)
 for(const y of [2.3,2.58,3.6,4.5,6.4,7,9,15.9,16.3,17.25,17.92,18.45,21.69,22.76]){
   ring(y,y+.066,y===9||y===15.9?0xbbc4c9:steel,1.87)
 }
 for(let i=0;i<24;i++){
   const part=group(core);part.rotation.y=i*tau/24
   box(part,i%2?black:steel,0,3.6,1.85,.134,2.32,.14)
   if(i%3===0)box(part,ice,0,3.86,1.937,.065,.54,.03,true)
   if(i%2===0){
    soft(part,0x427a93,0,22.27,1.824,.54,.52,.065,.032)
    box(part,0xcdfdff,0,22.46,1.87,.43,.065,.02,true)
    box(part,ink,0,19.66,1.841,.28,.49,.03)
    box(part,0x76cee9,0,19.7,1.87,.17,.26,.03,true)
   }
   if(i%6===3){
    box(part,silver,0,11.05,1.87,.25,11.4,.24)
    for(const y of [6,7,9,14,16])box(part,steel,0,y,1.89,.28,.24,.28)
   }
   if(i%6===0)for(let j=0;j<5;j++)box(part,black,(j-2)*.105,16.68,1.84,.05,.29,.032)
 }
 const logo=canvas(256,1024,(c,w,h)=>{
   c.fillStyle='#172534';c.textAlign='center';c.font='900 144px Bahnschrift, sans-serif'
   for(const [i,ch] of [...'MARS'].entries())c.fillText(ch,w*.5,470+i*150)
   c.fillStyle='#f64a0b';c.beginPath();c.arc(128,178,110,0,tau);c.fill()
   c.fillStyle='#fff';c.beginPath()
   for(const [x,y] of [[10,242],[164,66],[103,244],[114,170]])c.lineTo(x,y)
   c.fill()
 })
 for(const a of [0,Math.PI]){
   const decal=group(core);decal.rotation.y=a
   panel(decal,0,13.03,1.865,.91,4.5,logo,true)
 }
 for(let i=0;i<4;i++)fin(core,i*Math.PI*.5)
 batch(core)
 bodywork(core)
 const boosters=[]
 for(let i=0;i<4;i++){
   const g=group(p);g.rotation.y=[0,Math.PI,Math.PI*.5,-Math.PI*.5][i]
   const b=group(g,2.91,0,0)
   function seg(a,h,color,r=1,r2=r){cyl(b,color,0,a+h/2,0,r,h,r2,24)}
   seg(.09,.9,black,.88,.54);seg(.89,.45,edge,.68,1)
   seg(1.34,1.8,ink);seg(3.14,.61,rust);seg(3.75,7.4,white);seg(11.15,.89,ink);seg(12.04,1.4,white,1,.78);seg(13.44,1.78,rust,.78,.03)
   for(const y of [1.66,3,4,6.05,9,11.2,12.15])seg(y,.085,edge,1.035)
   box(b,black,0,6.8,1,.24,3.67,.09);box(b,rust,0,6.75,1.05,.12,3.05,.014)
   fin(b,0,.35,.69);batch(g);boosters.push(g)
 }
 const thrust=exhaust(p)
 return (tier,age,t,departed)=>{
   const y=age===null?0:Math.max(0,age-.58)
   const flying=age!==null&&age<4.6
   p.visible=!departed&&(!flying||y<3.51)
   p.scale.set(1+tier*.038,1+tier*.016,1+tier*.038)
   p.position.y=flying?y*y*(4.9+y*1.14):0
   p.rotation.z=flying?-.009*y*y:0
   p.position.x=flying?y**3*.2:0
   for(const [i,b] of boosters.entries())b.visible=tier>=(i<2?1:4)
   thrust(tier,flying,age,t)
 }
}
export function launchSite(parent){
 const site=group(parent,0,-6.25,-46),fixed=group(site)
 cyl(fixed,steel,0,-2.75,0,11,5.1,9,12)
 cyl(fixed,ink,0,-.7,0,9.65,.94,9.5,12)
 cyl(fixed,edge,0,-.17,0,9.82,.26,9.82,12)
 cyl(fixed,black,0,-.02,0,5,.16,5,24)
 for(let i=0;i<24;i++){
   const o=group(fixed);o.rotation.y=tau*i/24
   box(o,i%2?white:rust,0,.005,6.6,.32,.065,1.6)
   box(o,cream,0,-.52,9.55,1.74,.14,.26,true)
   box(o,steel,0,-2.14,9.25,.56,2.5,.83)
   if(i%3===0)light(o,0,.22,8.85,0xff782a,.13)
 }
 const tower=group(fixed,6.2,0,-2),moving=[]
 for(const i of [-1,1])for(const j of [-1,1]){
   box(tower,i===-1?steel:ink,i*1.56,12,j*1.56,.31,24,.31)
   cyl(tower,j===1?rust:edge,i*1.28,12,j*1.24,.19,23.94)
 }
 for(let i=0;i<8;i++){
   const y=3*i
   for(let k=0;k<4;k++){
    const a=group(tower);a.rotation.y=k*Math.PI*.5
    pipe(a,steel,[-1.51,y,1.55],[1.51,y+3,1.55],.136)
    pipe(a,ink,[1.51,y,1.55],[-1.51,y+3,1.55],.114)
    box(a,0x93755a,0,y+.41,1.74,3.66,.08,.08)
    box(a,rust,0,y+.81,1.74,3.66,.08,.08)
    for(let j=-1;j<=1;j++)box(a,edge,j*1.7,y+.39,1.74,.06,.83,.06)
   }
   box(tower,ink,0,y,0,3.95,.28,3.95)
   box(tower,i%2?gold:silver,0,y+.065,1.99,3.85,.19,.06)
   box(tower,cream,0,y-.18,1.95,2.98,.074,.06,true)
   if(i%2===1){
     const q=group(site,4.74,y,-2);moving.push(q)
     box(q,steel,-1.66,0,1.52,3.66,.67,1.12)
     box(q,rust,-1.68,0,2.1,3.69,.32,.13)
     pipe(q,ink,[-.08,-2,1.5],[-3.39,0,1.5],.13)
     stripe(q,-2.75,0,2.196,1.1,.29,5)
     batch(q)
   }
 }
 box(tower,steel,0,23.8,0,4.25,.52,4.25)
 box(tower,ink,0,24.29,0,2.72,.75,2)
 for(let j=0;j<4;j++){
   const h=j===2?6:2+j*.64
   cyl(tower,edge,j-1.5,24+h/2,0,.086,h,.04)
   light(tower,j-1.5,24+h,0,0xff4827,.104)
 }
 cyl(tower,white,1.93,11.12,1.4,.37,21.6)
 for(let j=0;j<4;j++)box(tower,rust,1.93,3+j*5,1.4,.82,.43,.82)
 batch(fixed)
 services(fixed)
 const update=vessel(site),smoke=steam(site)
 return (tier,age,t,departed)=>{
   update(tier,age,t,departed)
   for(const q of moving)q.rotation.y=age===null?0:-Math.min(1,age*2,Math.max(0,5-age))*1.2
   smoke(t,age,departed)
 }
}
function steam(p){
 const rand=rng(304),count=155,geom=new T.BufferGeometry(),positions=new Float32Array(count*3),sizes=new Float32Array(count),opacity=new Float32Array(count)
 const seed=Array.from({length:count},()=>[rand(),rand(),rand(),rand(),rand()])
 geom.setAttribute('position',new T.BufferAttribute(positions,3));geom.setAttribute('size',new T.BufferAttribute(sizes,1));geom.setAttribute('opacity',new T.BufferAttribute(opacity,1))
 const mat=new T.ShaderMaterial({
   uniforms:{screen:{value:800},heat:{value:0},time:{value:0},vapor:{value:jitter}},
   transparent:true,depthWrite:false,
   vertexShader:`attribute float size,opacity;varying float a,k;uniform float screen;
    void main(){
      a=opacity;k=position.y+position.x;
      vec4 mv=modelViewMatrix*vec4(position,1.);
      gl_Position=projectionMatrix*mv;gl_PointSize=screen*size/(-mv.z);
      if(a<=.001)gl_Position=vec4(2.,2.,2.,1.);
    }`,
   fragmentShader:`
    varying float a,k;uniform float heat,time;uniform sampler2D vapor;
    float n(vec2 q){return texture2D(vapor,q/256.).r;}
    void main(){
     vec2 p=gl_PointCoord-.5;
     float d=length(p)*2.;
     if(d>1.)discard;
     vec2 uv=gl_PointCoord*4.81+vec2(.62*k+time*.71,.81*k+time*.28);
     float density=.47*n(uv)+.266*n(uv*2.3)+.153*n(uv*4.6)+.081*n(uv*9.6)+.033*n(uv*19.3);
     float cloud=(1.-smoothstep(.31,1.,d+.59*(.5-density)))*(1.-smoothstep(.81,1.,d));
     vec3 cool=mix(vec3(.204,.239,.316),vec3(1.,.92,.83),clamp(.33+.81*density-p.y*.65,0.,1.));
     vec3 warm=mix(vec3(.91,.332,.1),vec3(1.,.84,.47),density);
     gl_FragColor=vec4(mix(cool,warm,heat),cloud*a*smoothstep(.12,.63,density));
    }`
 })
 const pts=new T.Points(geom,mat);pts.frustumCulled=false;p.add(pts)
 pts.onBeforeRender=renderer=>{mat.uniforms.screen.value=renderer.domElement.height}
 return (t,age,departed)=>{
   mat.uniforms.time.value=t
   mat.uniforms.heat.value=age!==null?Math.max(0,1-age*.55):0
   for(let i=0;i<count;i++){
    const [a,b,c,d,e]=seed[i],idle=i<42
    const k=idle?(t*.29+a)%1:age===null?2:(age-b*1.27)/4.2
    const dir=i%2?1:-1
    positions[i*3]=idle?(-1.78-k*4*(b+.3)):dir*(k*18*(a+.52))
    positions[i*3+1]=idle?((i%3?4.25:15.65)+k*(c*3.1-2.4)):d*1.89+k*8*e
    positions[i*3+2]=idle?c*1.16:(c-.42)*13
    sizes[i]=idle?1.2+k*3:Math.max(0,3+k*14)
    opacity[i]=k<0||k>1||departed?0:idle?.186*(1-k)*(age===null?1:Math.max(0,1-age)):.83*(1-k)**1.17
   }
   for(const a of Object.values(geom.attributes))a.needsUpdate=true
 }
}
