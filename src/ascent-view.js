import * as T from 'three'
import {group,box,pipe,cyl,soft,halo,batch,finishAssembly,textPanel,steel,edge,white,ink,black,ice,gold,cream,rust,silver,tau} from './art.js'
import {environment} from './materials.js'
import {mfd} from './cockpit.js'
import {sky,rng} from './sky.js'
import {planets} from './planets.js'
import {transferHub} from './space-hub.js'
const {sin,cos,max,min}=Math
const ramp=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
function consoleDeck(cam){
 const g=group(cam)
 const frame=[[.41,.72],[.89,.53],[1.25,.12],[1.17,-.41],[.71,-.68],[.34,-.71]]
 for(const d of [-1,1]){
   const q=group(g);q.scale.x=d
   for(let i=0;i<frame.length-1;i++){
     const [x,y]=frame[i],[xx,yy]=frame[i+1]
     for(const [off,size,z,c] of [[.12,.14,-1.41,steel],[.033,.057,-1.391,black],[0,.032,-1.36,silver],[-.03,.014,-1.33,ink]]){
        pipe(q,c,[x*(1+off),y*(1+off),z],[xx*(1+off),yy*(1+off),z],size)
     }
     for(let k=0;k<=5;k++)cyl(q,0x465568,x+.2*k*(xx-x),y+.2*k*(yy-y),-1.31,.011,.019,.009,6).rotation.x=Math.PI/2
   }
   pipe(q,ink,[.76,.034,-.861],[1.24,.121,-1.351],.051)
   soft(q,steel,.642,-.537,-1.011,.66,.57,.55,.031).rotation.z=.28
   const block=group(q,.528,-.312,-.752)
   block.rotation.set(-.49,-.58,.06)
   soft(block,black,0,0,0,.349,.266,.113,.023)
   for(let k=0;k<6;k++)for(let i=0;i<4;i++){
      const c=k===0&&i===0?rust:i===3?(k%2?ice:gold):k===1?white:edge
      box(block,c,-.13+k*.052,.077-i*.05,.058,.036,.032,.018,i===3||k===0)
   }
   box(q,black,.315,.451,-1.017,.48,.096,.11).rotation.z=-.21
   for(let j=0;j<6;j++)box(q,j===0?gold:ice,.245+j*.039,.437-j*.0083,-.957,.024,.012,.028,true)
 }
 soft(g,ink,0,.63,-1.045,1.24,.31,.46,.04)
 pipe(g,steel,[-.5,.682,-1.48],[.5,.682,-1.48],.061)
 soft(g,black,0,-.66,-1.06,1.52,.48,.831,.05)
 soft(g,steel,0,-.479,-.945,.879,.231,.29,.026).rotation.x=-.311
 soft(g,ink,0,-.35,-1,.31,.043,.341,.011)
 const display=mfd(cam,-.169,-.365,-.799,.289,.13,-.351,.083)
 const status=mfd(cam,.173,-.365,-.799,.289,.13,-.351,-.083)
 const lever=group(cam,-.26,-.372,-.484)
 soft(lever,ink,0,0,0,.103,.17,.09,.027)
 soft(lever,edge,0,.11,.009,.15,.08,.081,.022)
 cyl(lever,rust,.033,.121,.055,.026,.023,.026,16,true).rotation.x=Math.PI/2
 finishAssembly(batch(g,false),'tool');finishAssembly(batch(lever,false),'tool')
 return (f,t)=>{
   lever.rotation.z=-f.vx*.24;lever.rotation.x=-.21+.28*f.power+f.vy*.27
   display(t,{title:'PORT 07   /   ASCENT',code:'F'+f.ordinal,val:Math.round(f.phase*100),unit:'%',detail:'T+'+f.t.toFixed(2)+'   /   08.00',frac:f.phase,alarm:f.stage===0,bearing:f.x})
   status(t,{title:'PRIMARY',code:f.stage===0?'ARM':'TRK',val:f.stage===0?Math.round(f.power*100):f.stage<2?Math.round(f.hold*100):f.signed?'GO':'ARR',unit:'',detail:'PAX   '+f.manifest,frac:f.stage===0?f.power:f.hold,alarm:f.stage===2&&!f.signed})
 }
}
function tower(parent,d){
 const g=group(parent,d*8.66,-18,-13)
 for(let i=-4;i<=5;i++){
    const y=5.4*i
    for(const j of [-1,1]){
      const side=group(g,j*2.71,y,0)
      box(side,0x7a8188,0,0,0,.51,5.74,.52)
      box(side,black,0,1.91,-4,.74,6.79,.75)
      box(side,rust,0,.6,0,.57,.52,.59)
      pipe(side,steel,[0,-2.7,0],[0,2.7,-4],.193)
      for(const k of [-1,1])box(side,gold,.21*k,-1.15,0,.061,1.24,.62)
      box(side,cream,0,-2.45,.814,1.09,.15,.1,true)
      pipe(side,white,[0,-2.61,-.16],[-2.71*j,2.67,-.16],.14)
    }
    box(g,steel,0,y-2.72,-1.33,7.11,.42,5.67)
    box(g,ink,0,y-2.47,.71,6.79,.23,.35)
    box(g,rust,0,y-2.29,1.67,6.77,.28,.16)
    for(let k=-4;k<=4;k++)box(g,gold,k*.8,y-2.08,1.291,.049,.98,.065)
    box(g,gold,0,y-1.62,1.291,6.51,.067,.065)
    pipe(g,white,[1.78,y-2.81,-1],[1.78,y+2.81,-1],.23)
 }
 box(g,ink,0,22,1.56,5.56,4,.64)
 box(g,rust,0,23.84,1.93,5.55,.42,.25)
 textPanel(g,0,21.94,1.91,4.67,1.25,d===1?'07 / B':'07 / A')
 for(const e of [-1,1]){
   cyl(g,edge,e*2,37,0,.1,14,.077)
   box(g,0xf94e19,e*2,44,0,.26,.27,.26,true);halo(g,e*2,44,0,rust,6)
 }
 batch(g,false)
 const arm=group(parent,d*6.2,1.4,-9.97)
 box(arm,steel,-d*2,0,0,4.35,1.21,1.05)
 box(arm,0xcd4621,-d*2,0,.55,4.35,.28,.11)
 for(let n=0;n<8;n++)box(arm,ink,-d*(n*.5+.3),0,.634,.29,.26,.101)
 box(arm,cream,-d*3.9,.26,.63,.79,.11,.28,true)
 return batch(arm,false)
}
export function ascentView(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(64,1,.04,1550),updateSky=sky(scene,false)
 environment(scene,.49)
 const sun=new T.DirectionalLight(0xffddae,3.15),fill=new T.HemisphereLight(0xabcafa,0x966882,1.41)
 sun.position.set(-19,18,-2)
 const nav=new T.DirectionalLight(0x79bafb,1.04)
 nav.position.set(4,3,5)
 scene.add(cam,sun,nav,fill)
 const updateDeck=consoleDeck(cam),pad=group(scene),left=tower(pad,-1),right=tower(pad,1)
 const base=group(pad),random=rng(3901)
 for(let i=0;i<92;i++){
   const z=-88-random()*134,x=random()*400-200,h=3+random()**3*44
   box(base,i%2?steel:edge,x,-53+h/2,z,12,h,9)
   if(i%4===1){
      cyl(base,0x455060,x,h-51,z,.29,9)
      box(base,rust,x,h-46,z,.61,.67,.51,true)
   }
   if(i%2===0)for(let k=2;k<h-2;k+=4)box(base,cream,x,h-53-k,z+4.52,9.51,.4,.08,true)
 }
 box(base,ink,0,-54,-151,590,2,300)
 batch(base,false)
 const hub=transferHub(cam),planet=planets(scene),home=planet(false),mars=planet(true)
 const light=new T.PointLight(0xff874a,0,6)
 light.position.set(0,-1.3,-2.04);scene.add(light)
 const stars=new Float32Array(1070*3)
 for(let i=0;i<stars.length;i+=3){
   stars[i]=random()*1100-550;stars[i+1]=random()*700-350;stars[i+2]=-280-260*random()
 }
 const cloud=new T.BufferGeometry()
 cloud.setAttribute('position',new T.BufferAttribute(stars,3))
 const dust=new T.Points(cloud,new T.PointsMaterial({size:1.52,sizeAttenuation:false,color:0xdde9ff,transparent:true,depthWrite:false}))
 scene.add(dust)
 function draw(renderer,t,s,settings,f){
   const time=f.t,space=ramp(.83,2.78,time),swing=ramp(2.12,6.19,time),dock=ramp(4.8,8.2,time)
   const shake=settings.still?0:(1-ramp(.31,2.31,time))*(f.lit?.004:.001*f.power)+f.shock*.002
   const yaw=f.x*space*(1-dock),pitch=f.y*space*(1-dock)
   cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?77:cam.aspect>2?57:63
   cam.updateProjectionMatrix()
   cam.position.set(shake*cos(t*39),shake*sin(t*41),0)
   cam.rotation.set(.078*(1-space)+.037*pitch+shake*sin(t*47),-.157*yaw,-.096*yaw-.072*f.vx*(1-dock)+(settings.still?0:.004*cos(t*1.81)),'YXZ')
   pad.visible=time<1.68
   pad.position.y=-time*time*28
   const open=1.64*ramp(0,.59,time)
   left.rotation.y=open;right.rotation.y=-open
   light.intensity=2.31*(f.lit?1:f.power)*(1-space)*(settings.still?1:1+.21*sin(t*54))
   dust.visible=space>.04;dust.material.opacity=space*.68;dust.rotation.z=-.18*swing
   home.visible=time>1.15
   home.position.set(-124-462*swing,-731+579*ramp(1.14,3.21,time)-63*swing,-519)
   home.scale.setScalar(376-162*swing)
   home.rotation.set(.28,2.78+.71*swing,.123)
   mars.visible=time>3.21
   mars.position.set(411-368*swing,111-132*dock,-452)
   mars.scale.setScalar(27+204*ramp(3.3,8,time))
   mars.rotation.set(.24,.19+.48*swing,-.03)
   hub.g.visible=time>2
   // Project the actual transfer collar through the HUD course mark.
   const distance=204-174*dock,arc=distance*Math.tan(cam.fov*Math.PI/360)*.44*min(1,cam.aspect)
   const factor=arc*(1-ramp(5.7,7.24,time))
   hub.g.position.set(f.x*factor,f.y*factor,-distance)
   hub.g.scale.setScalar(ramp(2,3.7,time))
   hub.g.rotation.set(.24*(1-dock),-.58+.45*dock,.42-.29*dock)
   hub.update(settings.still?0:t,s.campaign?.orbital?.built)
   updateDeck(f,t)
   updateSky(cam,t,s.tier*.06,space)
   renderer.render(scene,cam)
 }
 return {draw,warm:renderer=>renderer.compileAsync(scene,cam)}
}
