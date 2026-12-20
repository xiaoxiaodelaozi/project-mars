import {catalog,radius,placeOf,network,tile,deposit,CELL} from './colony.js'
import {terrainSites,veins,drillScale,drillPattern} from './mining.js'
import {earth} from './sim.js'

// Canvas presentation for browsers without WebGL2. Movement, flight, jobs,
// collision, mining, saves and all rewards still use the shared controllers.
export function instruments2D(c,travel,ops){
 let W,H,u,v,t
 const {min,max,sin,cos,PI,hypot}=Math,cyan='#81eae4',sand='#fed39b',rust='#e37642',dark='#112032'
 const fake={render(){}}
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 function sky(a,b,y=H){
  const g=c.createLinearGradient(0,0,0,max(y,1))
  g.addColorStop(0,a);g.addColorStop(1,b);rect(0,0,W,H,g)
 }
 function polygon(col,...pts){
  c.beginPath();for(const p of pts)c.lineTo(...p);c.closePath();c.fillStyle=col;c.fill()
 }
 function disk(x,y,r,color,width=0){
   if(!isFinite(r)||r<=0||r>W*200)return
   c.beginPath();c.arc(x,y,r,0,2*PI)
   if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}else{c.fillStyle=color;c.fill()}
 }
 function label(x,y,str,h,color='#fff'){
   c.font='600 '+h+'px Bahnschrift, sans-serif';c.textAlign='center';c.fillStyle=color;c.fillText(str,x,y)
 }
 function marker(x,y,r,col,kind){
   c.save();c.translate(x,y)
   if(kind!==1)c.rotate(PI*.25)
   rect(-r,-r,2*r,2*r,'#0a162ce0');rect(-r,-r,2*r,.29*r,col);rect(-r,.69*r,2*r,.29*r,col)
   disk(0,0,r*.45,col);c.restore()
 }
 function stars(dx,dy){
   sky('#040912','#161c36')
   for(let i=1;i<270;i++)disk(((sin(i*124)*17-dx/500)%1+1)%1*W,((cos(i*246)*16+dy/600)%1+1)%1*H,.55+i%3*.26,'#e8e0cd')
 }
 function visor(){
   polygon('#0a121c', [0,H],[0,H*.67],[.19*W,H*.865],[.4*W,H*.91],[.73*W,H*.87],[W,.68*H],[W,H])
   rect(u-W*.135,H*.94,W*.27,3,'#597487')
   for(let i=0;i<18;i++)rect(u+W*(i-9)*.015,H*.939,W*.005,3,i===9?rust:cyan)
 }
 function landscape(yaw,horizon,shift=0,green=false){
   sky('#553c42','#ffe6ab',horizon)
   disk((.72+.25*sin(yaw))*W,horizon-H*.24,H*.058,'#fff5df')
   for(let h=0;h<3;h++){
     const offset=sin(yaw)*W/(3-h)
     const dx=H*.13
     for(let i=Math.floor(-offset/dx)-1;i<(W-offset)/dx+1;i++){
       const x=i*dx+offset,y=horizon-H*(.24-h*.071+sin(i*78+h*9)*.07)
       polygon(['#c98769','#a45643','#8b4236'][h],[x-dx,horizon],[x,y],[x+dx*2,horizon])
       polygon('#d88053',[x-dx,horizon],[x,y],[x-.43*dx,horizon])
     }
   }
   rect(0,horizon,W,H,green?'#666948':'#bf6740')
   for(let i=0;i<110;i++){
     const n=((i*.376+shift*.008)%1+1)%1
     rect((.5+cos(i*151+yaw)*.6)*W,horizon+(H-horizon)*n*n,1+n*n*W*.054,n*2,'#71382365')
   }
 }
 function location(x,z,px,pz,a,high,y=0){
   const dx=x-px,dz=z-pz,d=sin(a)*dx-cos(a)*dz
   if(d<.55)return
   const r=H*.72/d,l=u+(cos(a)*dx+sin(a)*dz)*r
   if(l<-18*r||l>W+18*r)return
   return [l,high+y*r,r]
 }
 function block(x,y,k,kind,tag='',active=true){
   const a=k*4.58,b=k*(kind===9?18:kind===14?28:kind===3?7:5)
   const col=active?['#bcb8ac','#535263','#385478','#dfdfd8','#a9bcc4','#83aab6','#8fbb7a','#9a6238','#ca744c','#f5e8d8'][kind]||'#d2cfb6':'#af6649'
   rect(x-a,y-b,a*2,b,col);rect(x+a*.33,y-b,a*.67,b,'#041d3966')
   rect(x-a,y-b,a*2,b*.14,dark);rect(x-a,y-b*.4,a*2,b*.09,dark)
   for(let j=-2;j<=2;j++)rect(x+j*a*.31,y-b*.76,a*.16,b*.19,cyan)
   if(tag&&a>11)label(x,y-b-4,tag,min(18,9+k),'#fff8de')
 }
 function drill(d){
  const scale=drillScale(W,H)
  sky('#462721','#b15c37')
  for(let i=0;i<180;i++){
     const x=(.5+.57*cos(311*i))*W,y=(.5+.62*sin(i*74))*H,r=H*(i%7+1)*.041
     polygon(['#a55337','#8e422f','#b96141','#72342b'][i%4],[x-r,y],[x-r*.37,y-r],[x+r,y-r*.7],[x+r*.42,y+r])
     polygon('#3c1c1e55',[x+r*.42,y+r],[x-r,y],[x-r*.15,y-r*.52])
  }
  const project=([x,y])=>[u+x*scale,v-y*scale]
  const loc=p=>project(p).map((a,i)=>a/(i?H:W))
  d.aim=loc([d.x,d.y]);d.target=d.hit<6?loc(drillPattern[d.hit]):null
  for(let i=d.hit;i<6;i++){
    const [x,y]=project(drillPattern[i]),col=i===5||[3,5].includes(d.vein)?cyan:sand
    for(let j=-1;j<=1;j++){
       const a=x+j*scale*.15,h=scale*(.53-.08*Math.abs(j))
       polygon(col,[a-h*.14,y+h*.31],[a-h*.14,y-h*.37],[a+j*h*.14,y-h*.78],[a+h*.15,y-h*.39],[a+h*.16,y+h*.34])
       polygon('#e0742599',[a,y+h*.31],[a+j*h*.14,y-h*.78],[a+h*.15,y-h*.39],[a+h*.16,y+h*.34])
    }
  }
  if(d.receipt){
    const k=min(H,W)*.25,q=min(1,(d.fabricated||0)*1.58),y=v+(1-q)*k*2.85
    rect(u-k,y+k*.79,2*k,.19*k,'#3a4e63')
    for(const sign of [-1,1]){
       rect(u+k*(.75*sign-.051),y+k*.09,.102*k,k*.71,rust)
       rect(u+k*(.54*sign-.24),y+k*.13,k*.48,k*.093,'#b6c0c8')
    }
    rect(u-k*.36,y+.23*k,.72*k,.55*k,'#536c7b')
    polygon('#b76643',[u-k*.64,y-k*.61],[u+k*.64,y-k*.61],[u+k*.24,y+k*.26],[u-k*.24,y+k*.26])
    for(let i=-5;i<=5;i++){c.beginPath();c.strokeStyle='#fec184';c.moveTo(u+i*k*.112,y-k*.61);c.lineTo(u+i*k*.042,y+k*.24);c.stroke()}
    for(const [a,r,h] of [[-1,.66,.14],[0,.64,.13],[1,.56,.088]]){
      c.beginPath();c.fillStyle=a<0?'#faf6df':a?cyan:dark;c.ellipse(u,y-k*.61,r*k,h*k,0,0,Math.PI*2);c.fill()
    }
    return
  }
  if(d.laser){
    const [x,y]=project([d.x,d.y]);polygon(cyan,[W*.68,H],[W*.715,H],[x,y]);disk(x,y,13+sin(t*81)*4,'#ffffe8')
  }
 }
 function rover(s){
   const {state:f,pods,beacon}=travel.truck
   if(f.drill){drill(f.drill);return}
   const horizon=H*.41
   landscape(f.angle,horizon,f.x-f.z)
   const queue=[]
   const at=(x,z,fn)=>{const p=location(x,z,f.x,f.z,f.angle,horizon,2.5);if(p)queue.push([p,fn])}
   for(const o of pods)if(o.visible)at(o.position.x,o.position.z,(x,y,r)=>marker(x,y-r,max(3,r*.48),sand,1))
   at(beacon.position.x,beacon.position.z,(x,y,r)=>{
     for(const d of [-1,1])rect(x+d*r*5,y-7*r,.6*r,7*r,dark)
     rect(x-5*r,y-7*r,10.6*r,r,cyan)
   })
   terrainSites.forEach(([x,z,name],i)=>at(x,z,(xx,yy,r)=>{
     if(i<veins.length){
       for(let j=-2;j<=2;j++)disk(xx+r*j*1.35,yy-1.5*r,r*(1.8+.4*cos(j*2)),j%2?'#774235':'#884737')
       for(let j=-2;j<=2;j++)marker(xx+j*r,yy-(2+cos(j*4)*.6)*r,r*.31,[3,5].includes(i)?cyan:sand)
     }else block(xx,yy,r,4)
     if(i>=veins.length&&s.campaign.city.finds.includes(i-veins.length))return
     rect(xx,yy-r*7,.19*r,4*r,dark);marker(xx,yy-r*7,max(4,r*.72),i===f.tour?cyan:sand)
     if(r>5)label(xx,yy-8*r-6,name,14)
   }))
   queue.sort(([a],[b])=>a[2]-b[2]).forEach(([p,fn])=>fn(...p))
   visor()
 }
 function pilot(){
   const f=travel.pilot.state,time=f.t
   if(time<1.56){
     sky('#384766','#f4b896')
     disk(.31*W,.3*H,.061*H,'#fff5b2')
     for(const d of [-1,1]){
       const x=u+d*.39*W,y0=H*time*time*.57
       rect(x-.086*W,y0-.12*H,.172*W,H*1.2,'#253138')
       for(let i=0;i<9;i++){
         const y=y0+i*.146*H
         rect(x-.096*W,y,.192*W,.033*H,'#657475')
         rect(x-.096*W,y+.022*H,.192*W,.011*H,rust)
         for(let j=0;j<5;j++)rect(x-.069*W+j*.031*W,y+.052*H,.013*W,.009*H,sand)
       }
       rect(x+(d<0?0:-.27*W),y0+.38*H,.27*W,.039*H,rust)
     }
   }else{
     stars(-f.x*75,f.y*65)
     const z=min(1,max(0,(time-2)/4)),r=max(0,(time-4)/4)
     disk(u-W*.22-z*W*.67,v+H*.32,H*.59,'#70bae1')
     disk(u-W*.22-z*W*.67,v+H*.32,H*.578,'#153b75')
     disk(u+W*(.61-.45*z),H*.44,H*.056+z*H*.41,'#883f2a')
     disk(u+W*(.61-.45*z),H*.44,H*.056+z*H*.41,'#df8c50',2)
     if(time>2.05){
       const u2=u+f.x*min(H,W)*.22*(1-r*r),v2=v-f.y*min(H,W)*.22*(1-r*r)
       const k=H*(.01+.29*r*r)
       c.save();c.translate(u2,v2);c.rotate(-.15)
       rect(-k,0,2*k,k*.04,sand)
       for(const d of [-1,1])for(let j=0;j<3;j++){
         const x=d*k*(.53+j*.24)
         rect(x-.104*k,-k*.39,k*.208,.78*k,'#344e7f')
         for(let a=-4;a<=4;a++)rect(x-.106*k,k*a*.08,k*.212,k*.01,'#99b6c2')
       }
       disk(0,0,k*.17,sand);disk(0,0,k*.14,dark);disk(0,0,k*.1,cyan,2);c.restore()
     }
   }
   visor()
 }
 function rescue(){
   const f=travel.response.state,h=H*.41
   landscape(f.yaw,h,f.x-f.z,true)
   const list=[]
   function at(x,z,fn){const p=location(x,z,f.x,f.z,f.yaw,h,2.47);if(p)list.push([...p,fn])}
   const near=(x,z)=>location(x,z,f.x,f.z,f.yaw,h,2.47)
   rect(0,h,W,H,'#434d5d')
   for(let r=-197;r<=84;r+=6)for(const a of [-52,0,52]){
      for(const d of [-1,1]){const p=near(a+11*d,r)
      if(p)rect(p[0],p[1],p[2]*.53,p[2]*.63,sand)}
   }
   for(const d of [-1,1])for(const z of [28,-31,-92,-153]){
     for(let j=-1;j<=1;j++)at(d*26,z+j*9,(x,y,k)=>block(x,y,k*2.15,3))
     at(d*77,z,(x,y,k)=>block(x,y,k*3.7,4))
   }
   for(const b of f.barriers)at(...b,(x,y,r)=>block(x,y,.43*r,8))
   for(const b of f.crates)if(!b.taken)at(b.x,b.z,(x,y,r)=>marker(x,y-r,r*.85,sand,1))
   for(const [i,b] of [f.shelter,f.grid,f.port].entries()){
      if(i===0&&f.passengers||i===1&&f.restored)continue
      at(b.x,b.z,(x,y,k)=>{
         marker(x,y-2*k,1.4*k,i===1?sand:cyan)
         label(x,y-4.4*k,['SOS','GRID','07'][i],Math.min(34,11+k))
         if(i===0)for(let j=0;j<f.people;j++){
            const xx=x+k*(2.63+.59*j)*(1-f.board)
            disk(xx,y-1.56*k,.19*k,sand);rect(xx-k*.22,y-1.31*k,k*.44,1.29*k,j%2?rust:dark)
         }
      })
   }
   if(f.following)at(f.convoy.x,f.convoy.z,(x,y,k)=>block(x,y,k*.45,3,'BUS'))
   list.sort((a,b)=>a[2]-b[2]).forEach(([x,y,r,fn])=>fn(x,y,r))
   visor()
 }
 function eva(s,settings){
   const controller=travel.eva,f=controller.state
   controller.draw(fake,t,s,settings)
   stars(-f.yaw*141,f.pitch*280)
   disk(u+W*.53*sin(f.yaw-1.1),v+H*(.4+.5*sin(f.pitch)),H*.48,'#346c89')
   const {x,y,front}=controller.gps()
   if(f.mount){
     const m=f.mount,l=min(W,H)*.235
     disk(u,v,l*1.13,dark)
     for(let j=0;j<3;j++){
       const r=l*(1-j*.28),col=m.index===j?sand:cyan
       disk(u,v,r,'#536179',l*.22)
       for(let k=0;k<8;k++){
          const a=m.angle[j]+k*PI*.25
          disk(u+r*sin(a),v-r*cos(a),l*(k?.021:.073),k?'#172d47':m.slots[j]?j===m.index?sand:'#867568':cyan)
       }
       if(j<=m.index)disk(u,v,r+l*.118,col,2)
     }
     polygon(cyan,[u,v-l*1.13],[u-l*.094,v-l*1.29],[u+l*.094,v-l*1.29])
     visor();return
   }
   if(f.finish){
     for(const d of [-1,1])rect(u+d*W*.29-W*.167,v-H*.12,W*.335,H*.24,'#334e87')
     rect(u-W*.37,v-2,W*.74,4,sand);disk(u,v,H*.115,sand);disk(u,v,H*.092,dark)
     if(s.campaign.orbital.built>=3)disk(u,v,H*.29,sand,9)
     for(let j=0;j<s.campaign.orbital.built;j++)disk(u+23*(j-1),v+H*.15,7,cyan)
     visor();return
   }
   if(front){
     const r=H/max(f.distance,2)*.82
     if(f.tow||f.yard&&f.phase===1){
       for(const d of [-1,1])rect(x*W+d*1.5*r-2.9*r,y*H-.25*r,5.8*r,r*.47,'#40558c')
       disk(x*W,y*H,r*1.74,'#505b6e');disk(x*W,y*H,r*1.31,cyan);disk(x*W,y*H,r*1.16,dark)
     }else{
       if(f.yard&&f.phase===0)rect(x*W-3*r,y*H-r*.61,6*r,r*1.22,'#41648b')
       disk(x*W,y*H,r,'#c1bdb1');rect(x*W-r,y*H-r*.38,r*2,r*.8,dark)
       disk(x*W,y*H,r*.58,rust);disk(x*W,y*H,r*.34,cyan)
     }
   }
   visor()
 }
 function orbit(){
   const {flight:f,gates}=travel.orbit
   stars(f.x,f.y)
   disk(W*.15,H*.22,H*.14,'#c8653c')
   gates.slice().reverse().forEach(o=>{
     const p=o.position,r=H*.78/-p.z
     if(!o.visible||r<=0||!isFinite(r))return
     const x=u+(p.x-f.x)*r,y=v-(p.y-f.y)*r,a=3.16*o.scale.x*r
     disk(x,y,a,cyan,max(2,.086*a));disk(x,y,a*1.18,'#ffe2ab',max(1,a*.025))
   })
   visor()
 }
 function train(){
   const f=travel.train.state,b=H*.46
   landscape(.31*sin(f.x*.003),b,f.x,true)
   for(const d of [-1,1]){
     polygon('#2d3038',[u,b],[u+d*W*.44,H],[u+d*W*.34,H])
     polygon('#bfbeb7',[u,b],[u+d*W*.4,H],[u+d*W*.37,H])
     for(let i=19;i>=0;i--){
       const n=((i*6-f.x)%120+120)%120
       const r=H/(n+1)
       if(r>W*.2)continue
       const x=u+d*r*5
       rect(x,b-r*6,.26*r,r*9,dark);rect(x,b-4*r,d*r*4,.29*r,sand)
       if(i%2)block(x+d*5*r,b+r*2,r,3)
     }
   }
   const r=H/max(2,f.remaining+2)
   rect(u-8*r,b-r*7,16*r,.77*r,cyan)
   if(f.stage<2||f.remaining<40)for(let i=0;i<8;i++){
     const x=W*(.18+.09*i),y=H*(.55+.03*sin(i+t))
     disk(x,y,H*.021,sand);rect(x-H*.023,y+H*.021,H*.046,H*.12,i%2?rust:dark)
   }
   visor()
 }
 function land(){
   const f=travel.lander.state,k=min(H,W)*.88/(f.alt+12),x=u-f.x*k,y=v-f.z*k
   f.px=x/u-1;f.py=1-y/v;f.behind=false
   sky('#a5573c','#cb8758')
   for(let i=0;i<220;i++)disk(x+cos(i*347)*(i+15)*k,y+sin(i*347)*(i+15)*k,(i%4+1)*.35*k,'#76403496')
   disk(x,y,11*k,dark);disk(x,y,9*k,cyan,.34*k)
   for(let i=-1;i<=1;i++)rect(x+(i*3-.54)*k,y-3*k,1.08*k,6*k,sand)
   rect(x-3*k,y-.54*k,6*k,1.08*k,sand)
   visor()
 }
 function view(f){
   const a=cos(f.angle),b=sin(f.angle),r=innerHeight/f.zoom/max(1,min(1.59,.85*innerHeight/innerWidth)),skew=228/hypot(228,202)
   return {r,screen:(x,z)=>[innerWidth*.5+((x-f.x)*a-(z-f.z)*b)*r,innerHeight*.5+((x-f.x)*b+(z-f.z)*a)*r*skew],
    project:(x,y)=>{const l=(x-innerWidth*.5)/r,h=(y-innerHeight*.5)/r/skew;return [f.x+l*a+h*b,f.z+h*a-l*b]}}
 }
 const city={screen(f,id){const [x,z]=placeOf(id);return view(f).screen(x*CELL,z*CELL)},project(f,x,y){return view(f).project(x,y)}}
 function district(s,f){
   const n=network(s),po=f.pilot
   if(f.walk||travel.town?.state.on){
      const inTown=travel.town?.state.on,p=inTown?travel.town.state:po
      const y=v+H*p.pitch*.76
      landscape(-p.yaw,y,-p.z,n.climate)
      const list=[]
      const at=(x,z,k,str)=>{const pt=location(x,z,p.x,p.z,-p.yaw,y,1.85);if(pt)list.push([...pt,k,str])}
      if(inTown)travel.town.spots.forEach((b,i)=>at(b.x,b.z,3,(p.seen[i]?'✓ ':'')+b.name))
      else for(const [id,k] of n.tiles){
        const [x,z]=placeOf(id);if(k!==1)at(x*CELL,z*CELL,k,(id===s.campaign.city.fault?'⚠ ':'')+catalog[k][0])
      }
      list.sort((a,b)=>a[2]-b[2]).forEach(row=>block(...row))
      return
   }
   const {screen,r}=view(f),extent=radius(s)
   sky(n.climate?'#677653':'#b96b48',n.climate?'#a9a56b':'#d8975a')
   const list=[]
   for(let i=-extent;i<=extent;i++)for(let j=-extent;j<=extent;j++){
     const id=tile(i,j),k=n.tiles.get(id),x=i*CELL,z=j*CELL,[xx,yy]=screen(x,z)
     if(xx<-r*11||yy<-r*11||xx>W+r*11||yy>H+r*33)continue
     const col=id===f.hover?f.reason?'#ec7352':'#8deaac':n.route.includes(id)||id===f.guide?'#ffbc5b':k===1?'#4e5059':k!==undefined?'#676575':(i+j)%2?'#5a403328':'#fae6c625'
     const d=5.82
     polygon(col,screen(x-d,z-d),screen(x+d,z-d),screen(x+d,z+d),screen(x-d,z+d))
     if(k!==undefined)list.push([xx,yy,id,k])
     else if(deposit(id))marker(xx,yy,r*1.18,deposit(id)===7?sand:cyan)
   }
   for(const [x,y,id,k] of list.sort((a,b)=>a[1]-b[1])){
     if(k!==1)block(x,y+r*2,r*.83,k,'',n.connected.has(id))
     if(!f.clean){
       const live=n.connected.has(id)&&id!==s.campaign.city.fault
       if(!live)marker(x,y,r*2,rust)
       else if(k!==1&&r>2)label(x,y+3,catalog[k][0],min(17,r*2.35))
     }
   }
 }
 function extra(s,settings,time,film){
    t=time;W=innerWidth;H=innerHeight;u=W/2;v=H/2
    if(film||!(city.state?.on||travel.town?.state.on||travel.lander?.state.on||travel.train?.state.on||travel.orbit.flight.on||travel.pilot.state.on||travel.response.state.on||travel.truck.state.on||travel.eva.state.on))return false
    c.save();c.setTransform(c.canvas.width/W,0,0,c.canvas.height/H,0,0)
    if(city.state?.on||travel.town?.state.on)district(s,city.state||{})
    else if(travel.pilot.state.on)pilot()
    else if(travel.response.state.on)rescue()
    else if(travel.truck.state.on)rover(s)
    else if(travel.eva.state.on)eva(s,settings)
    else if(travel.orbit.flight.on)orbit()
    else if(travel.train?.state.on)train()
    else land()
    c.restore();return true
 }
 function field(s,project,player,w,h){
   const f=ops.state
   f.photo=document.body.classList.contains('photo')
   if(f.photo||earth(s)<=1)return
   const mission=f.target,a=mission&&project(mission[3],mission[4],mission[5])
   if(a)marker(a[0],a[1],max(4,min(32,.216*a[2])),f.near?cyan:sand)
   if(s.ops?.stage===4&&f.lift<=0){
    for(const n of ops.nodes){
      if(n.down>0)continue
      const p=project(n.at.x,n.at.y,n.at.z)
      if(!p)continue
      const r=.49*p[2]
      marker(p[0],p[1],r,['#ebe7e0',rust,cyan,'#ffbd40'][n.kind],n.kind)
      if(n.i===f.focus)disk(p[0],p[1],r*1.68,cyan,2)
    }
   }
   if(f.fire)polygon(cyan,[w*.69,h],[w*.714,h],[w*.5,h*.5])
   polygon(dark,[w*.54,h*.69],[w*.63,h*.66],[w*.93,h],[w*.68,h])
   polygon(rust,[w*.55,h*.72],[w*.6,h*.7],[w*.82,h],[w*.745,h])
 }
 return {extra,field,surface:()=>city}
}
