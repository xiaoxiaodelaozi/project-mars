import {environment} from './materials.js'
import {finishAssembly} from './art.js'
import * as T from 'three'
import {insulation} from './tailor.js'
import {canvas,panel,group,box,soft,cyl,ball,pipe,batch,cable,halo,light,textPanel,stripe,steel,ink,black,edge,silver,white,rust,gold,ice,cream,tau} from './art.js'
export function canister(parent){
 const p=group(parent)
 cyl(p,rust,0,.43,0,.214,.72,.214,24)
 for(let i=0;i<8;i++){
  const a=group(p);a.rotation.y=i*tau/8
  box(a,black,0,.43,.213,.075,.38,.017)
  box(a,cream,0,.45,.223,.037,.29,.008,true)
 }
 for(const y of [.085,.177,.697,.79]){
   cyl(p,y<.11||y>.73?ink:silver,0,y,0,.236,.074,.236,24)
 }
 cyl(p,steel,0,.86,0,.168,.09,.118);cyl(p,ice,0,.924,0,.096,.051,.096,16,true)
 for(const z of [-.145,.145]){
  pipe(p,edge,[-.23,.86,z],[-.18,1.028,z],.032)
  pipe(p,edge,[.23,.86,z],[.18,1.028,z],.032)
  pipe(p,black,[.18,1.028,z],[-.18,1.028,z],.045)
 }
 return batch(p)
}
// A tight grip around the handle. The wrist and thumb stay clear of the instrument.
function glove(p,x,y,z,carry=false){
 const fore=group(p,x,y,z)
 fore.rotation.set(-.34,.1,.14)
 const sleeve=group(fore,.016,-.1,.016)
 sleeve.rotation.x=-.49
 insulation(sleeve,0xd9d4bd,[[-.51,.131,.137],[-.36,.128,.13],[-.24,.107,.116],[-.13,.115,.108],[-.04,.087,.09],[.01,.084,.085]],.009,47,40)
 for(let i=0;i<6;i++)cyl(sleeve,[steel,ink,0xce5226,edge,ink,steel][i],0,-.054+i*.015,0,.09+i%2*.004,.017,.09,36)
 soft(sleeve,steel,.009,-.154,.097,.151,.113,.036,.012)
 soft(sleeve,black,.009,-.154,.119,.122,.081,.018,.005)
 for(let i=0;i<5;i++)box(sleeve,i<3?ice:edge,-.027+i*.018,-.154,.132,.012,.04,.006,i<3)
 soft(fore,0x303b42,.046,.002,0,.114,.162,.124,.045)
 soft(fore,ink,.082,.003,.016,.058,.123,.117,.024)
 soft(fore,steel,.114,0,.021,.011,.079,.071,.004)
 for(let i=0;i<4;i++){
   const finger=group(fore,.01,.054-i*.033,-.017)
   finger.rotation.y=.09+i*.034
   soft(finger,0x25313c,.005,0,-.037,.116-.004*i,.039,.05,.018)
   soft(finger,ink,-.044,-.003,.002,.042,.036,.087,.017).rotation.y=-.18
   soft(finger,steel,-.063,-.003,-.016,.011,.027,.028,.005).rotation.y=-.18
   soft(finger,0x40484b,-.039,.001,.042,.035,.031,.033,.014)
 }
 const thumb=group(fore,.01,.031,.053)
 thumb.rotation.z=carry?-.27:-.56
 soft(thumb,ink,.02,0,0,.094,.064,.064,.03)
 soft(thumb,0x37414b,-.039,.006,-.014,.092,.05,.059,.023)
 soft(thumb,steel,-.059,.011,.006,.037,.035,.021,.01)
 return fore
}
function display(base){
 const screen=canvas(512,310,()=>{})
 screen.generateMipmaps=false;screen.minFilter=T.LinearFilter
 const lcd=panel(base,0,.03,.211,.182,.121,screen)
 lcd.material.toneMapped=false
 const ctx=screen.image.getContext('2d')
 let last=''
 return (q,heat,hot,combo,lock)=>{
   const p=lock>=0?lock:1-heat
   const value=Math.max(0,Math.min(100,Math.round(p*100)))
   const id=[value,q.rank,hot,combo,lock>=0].join('/')
   if(last===id)return
   last=id
   const fg=hot?'#ff7541':lock>=0?'#ffcf79':value<28?'#ffc474':'#82f0f6'
   ctx.fillStyle='#08151a';ctx.fillRect(0,0,512,310)
   ctx.fillStyle='#19353c';ctx.fillRect(0,0,512,67)
   ctx.fillStyle='#eef6ee';ctx.font='bold 50px Consolas,monospace'
   ctx.fillText(lock>=0?'LINK':'MAG',18,49)
   ctx.fillStyle=fg;ctx.fillText('LV '+String((q.rank||0)+1).padStart(2,'0'),332,49)
   ctx.font='bold 109px Bahnschrift,Arial,sans-serif';ctx.fillText(hot?'COOL':value+'%',13,178)
   if(combo>1&&!hot&&lock<0){ctx.font='bold 68px Consolas,monospace';ctx.fillStyle='#ffcd80';ctx.fillText('×'+combo,319,171,172)}
   for(let i=0;i<20;i++){
     ctx.fillStyle=i*5<value?fg:'#253d41'
     ctx.fillRect(18+i*24,206,18,73)
   }
   for(let i=0;i<310;i+=5){ctx.fillStyle='rgba(0,0,0,.13)';ctx.fillRect(0,i,512,1)}
   screen.needsUpdate=true
 }
}
export function rig(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.015,5)
 environment(scene,.64)
 const fill=new T.DirectionalLight(0xffdfa8,2.62);fill.position.set(-2,5,1)
 const blue=new T.DirectionalLight(0x75caff,1.6);blue.position.set(3,1,-4)
 scene.add(new T.HemisphereLight(0xc1d4ff,0x766766,1.44),fill,blue)
 const hand=group(scene)
 const base=group(hand,.386,-.321,-.775)
 base.rotation.set(.19,.315,-.065)
 glove(base,.013,-.166,.061)
 const axis=(parent,c,z,r,h,top=r,l=false)=>{
   const o=cyl(parent,c,0,0,z,r,h,top,24,l);o.rotation.x=-Math.PI/2;return o
 }
 soft(base,black,0,-.108,.019,.092,.217,.115,.023).rotation.x=-.23
 soft(base,ink,0,-.027,.027,.213,.157,.284,.045)
 axis(base,steel,-.166,.114,.335)
 axis(base,black,-.321,.118,.25)
 for(let i=0;i<9;i++)axis(base,i===5||i===6?ice:i%2?steel:ink,-.26-i*.016,.137,.014,.137,i===5||i===6)
 axis(base,edge,-.413,.145,.055)
 axis(base,black,-.45,.131,.054)
 axis(base,ice,-.481,.099,.035,.099,true)
 soft(base,rust,0,.034,-.013,.22,.171,.323,.036)
 soft(base,steel,0,.032,.131,.24,.201,.116,.034)
 soft(base,black,0,.025,.182,.203,.165,.048,.024)
 const updateLCD=display(base)
 for(const d of [-1,1]){
  for(const k of [-1,1]){
    const cap=cyl(base,edge,d*.097,.025+k*.082,.198,.007,.011,.007,10)
    cap.rotation.x=Math.PI*.5
    box(base,ink,d*.097,.025+k*.082,.205,.009,.002,.002).rotation.z=d*.47
  }
  for(let j=0;j<8;j++){
    box(base,black,d*.069,.121,-.13+j*.027,.029,.006,.013)
    box(base,j<4?gold:steel,d*.119,.069,.095+j*.011,.01,.017,.007).rotation.x=.37
  }
  pipe(base,black,[d*.097,.1,.068],[d*.097,.1,-.333],.01)
  for(const z of [.054,-.031,-.211,-.313])pipe(base,silver,[d*.098,.099,z],[d*.098,.099,z-.012],.014)
 }
 const id=canvas(400,92,c=>{
   c.fillStyle='#292924';c.fillRect(0,0,400,92)
   c.strokeStyle='#ba9664';c.lineWidth=4;c.strokeRect(4,4,392,84)
   c.fillStyle='#e8c48e';c.font='bold 55px Consolas,monospace';c.fillText('07 / MAGNET',19,65)
 })
 panel(base,0,.133,.106,.181,.038,id).rotation.x=-Math.PI/2
 soft(base,ink,0,.121,-.086,.115,.044,.226,.012)
 for(let i=0;i<6;i++)box(base,edge,0,.146,-.17+i*.033,.121,.014,.017)
 for(const side of [-1,1]){
   box(base,ink,.109*side,.022,-.008,.028,.104,.259)
   for(let i=0;i<5;i++)box(base,edge,.125*side,.026,-.108+i*.044,.014,.077,.012).rotation.x=.26
   pipe(base,edge,[.127*side,-.047,-.17],[.126*side,-.047,.11],.019)
   cable(base,black,[[side*.069,-.072,.149],[side*.13,-.115,.09],[side*.156,-.147,-.092],[side*.087,-.072,-.291]],.014)
 }
 const spinner=group(base,0,0,-.418)
 const tips=[]
 for(let i=0;i<4;i++){
   const q=group(spinner);q.rotation.z=tau*i/4+tau/8
   soft(q,steel,0,.132,-.061,.064,.075,.188,.014)
   soft(q,silver,0,.139,-.15,.069,.051,.121,.012)
   box(q,ink,0,.14,-.178,.074,.061,.043)
   box(q,ice,0,.142,-.204,.051,.04,.015,true)
   box(q,rust,0,.173,-.045,.044,.018,.133)
   tips.push(light(q,0,.139,-.209,ice,.012))
 }
 batch(spinner,false);batch(base,false)
 const muzzle=halo(base,0,0,-.598,ice,.53,.7)
 const crate=group(hand,.325,-.552,-.7)
 crate.rotation.set(.09,.22,-.168)
 const carried=canister(crate);carried.scale.setScalar(.50)
 glove(crate,.076,.485,.071,true)
 batch(crate,false)
 const label=canvas(512,130,c=>{
   c.fillStyle='#151e1d';c.fillRect(0,0,512,130)
   c.fillStyle='#f2d78d';c.font='bold 85px Bahnschrift,Arial,sans-serif';c.fillText('07  /  H₂',50,95)
   for(let i=0;i<5;i++)c.fillRect(391+16*i,30,8,72)
 })
 panel(crate,0,.231,.122,.166,.044,label)
 finishAssembly(hand,'tool')
 let recoil=0,lastT=0,draw=0,mode=''
 function drawTool(render,t,q,state,walking,carry,still){
   const fire=state.fire
   const now=carry?'cell':q.stage===0?'away':'mag',dt=Math.min(.1,Math.max(0,t-lastT))
   if(now!==mode){draw=0;mode=now}
   draw=still?1:Math.min(1,draw+dt*4.6)
   lastT=t
   if(now==='away')return
   camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
   base.visible=!carry;crate.visible=!!carry
   recoil+=(Number(fire)-recoil)*Math.min(1,dt*14)
   base.position.z=-.775+(still?0:recoil*(.025+.002*Math.sin(t*58)))
   spinner.rotation.z+=dt*(fire?4.5:.16)
   muzzle.material.opacity=recoil*.81+.09
   if(!carry)updateLCD(q,state.heat,state.hot,state.combo,state.beam?state.align:-1)
   const sway=still?0:1
   const lowering=carry?0:q.stage===3?.155:state.target&&!state.beam?.14:0
   hand.position.set(Math.max(-.15,Math.min(.093,(camera.aspect-1.5)*.162))+Math.sin(t*1.3)*.004*sway,
     -((1-draw)**2)*.32-lowering+walking*.4+.004*Math.sin(t*2.3)*sway,carry?-.18:-.265)
   hand.rotation.z=walking*.36-recoil*.018*sway
   tips.forEach(o=>o.material.opacity=.43+recoil*.6)
   render.autoClear=false;render.clearDepth();render.render(scene,camera);render.autoClear=true
 }
 drawTool.warm=renderer=>renderer.compileAsync(scene,camera)
 return drawTool
}
