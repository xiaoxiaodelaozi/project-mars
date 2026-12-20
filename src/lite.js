import * as T from 'three'
import {field} from './field.js'
import {missions} from './missions.js'
import {instruments2D} from './compat-view.js'
import {navigation,stations} from './navigation.js'
import {earth} from './sim.js'
// Canvas renderer for embedded mobile browsers without a WebGL 2 context.
export function lite(canvas,live=null){
 const {player,move,nearby}=live||navigation(true),c=canvas.getContext('2d',{alpha:false})
 const cam=live?.cam||new T.PerspectiveCamera(60,1,.05,1450)
 const travel=live||missions(),ops=live?.ops||field(new T.Scene(),cam,player,true)
 const actions=instruments2D(c,travel,ops)
 const pi=Math.PI,tau=pi*2,sin=Math.sin,cos=Math.cos
 let W,H,F,X,Y,Z,A,B,D,J
 function resize(){
  const scale=Math.min(devicePixelRatio||1,1.5,Math.sqrt(810000/(innerWidth*innerHeight)))
  W=canvas.width=Math.ceil(innerWidth*scale);H=canvas.height=Math.ceil(innerHeight*scale)
 }
 resize()
 function project(x,y,z){
   x-=X;y-=Y;z-=Z
   const dz=-D*x-J*z,depth=dz*A+y*B
   if(depth<.08)return null
   const u=F/depth
   return [W*.5+(J*x-D*z)*u,H*.5-(y*A-dz*B)*u,u]
 }
 function line(a,b,color,w=1){
   if(!a||!b)return
   c.lineWidth=Math.max(.55,w);c.strokeStyle=color;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()
 }
 function poly(col,...pts){
   if(pts.includes(null))return
   c.fillStyle=col;c.beginPath()
   for(const q of pts)c.lineTo(q[0],q[1])
   c.closePath();c.fill()
 }
 function circle(x,y,r,col){
   c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,tau);c.fill()
 }
 function box(col,x,y,w,h){
   c.fillStyle=col;c.fillRect(x,y,w,h)
 }
 function disk(x,y,r,col){
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,col);g.addColorStop(1,'rgba(255,166,61,0)');box(g,x-r,y-r,r*2,r*2)
 }
 function object(x,y,z,fn){
   const a=project(x,y,z)
   if(!a||a[0]<-W*2||a[0]>3*W||a[2]>3*H)return
   c.save();c.translate(a[0],a[1]);c.scale(a[2],a[2]);fn();c.restore()
 }
 function ship(tier,age,t){
   const k=age!==null&&age<4.58?Math.max(0,age-.48):0,y=k*k*(4.8+k)
   object(0,-6,-46,()=>{
    box('#142337',-9,-.7,18,2);box('#8b8c8f',-9,-.92,18,.27)
    for(let i=0;i<9;i++)box('#ffcd84',i*2-8.4,-.4,1,.14)
    for(let i=0;i<8;i++){
     const y=-i*3
     line([4.8,y],[8.1,y-3],'#28334a',.18);line([8.1,y],[4.8,y-3],'#132339',.16)
     box('#12273c',4.45,y-.48,4,.49);box('#e77238',4.45,y-.36,4,.13)
     if(i%2)box('#2c394b',k?4.83:1.85,y-.45,k?1:3.44,.51)
    }
    box('#22293c',4.6,-24,.27,24);box('#162538',7.9,-24,.3,24);box('#c74c29',7.33,-24,.33,24)
    for(let j=0;j<3;j++){box('#2e394a',5+j,-26-j,.12,3+j);circle(5+j,-26-j,.12,'#ff5133')}
   })
   object(0,y-6,-46,()=>{
     c.scale(1+tier*.041,1+tier*.014)
     if(k){
       const length=8+sin(t*49)
       poly('#ff6a20',[-1.22,-.24],[0,length],[1.22,-.24])
       disk(0,.99,10,'#ff9829');poly('#ffface',[-.93,-.35],[0,length*.74],[.93,-.35])
     }
     for(const j of [-1,1]){
       poly('#152336',[0,-8],[j*3.6,-2],[j*3.6,0],[0,-1])
       if(tier>0){
         box('#dbe1e0',j*2.87-.91,-12,1.82,11)
         poly('#ec5924',[j*2.87-.91,-12],[j*2.87,-15],[j*2.87+.91,-12])
         box('#182434',j*2.87-.94,-3,1.88,2.82);box('#f25919',j*2.87-.94,-4,1.88,1)
       }
     }
     const hull=c.createLinearGradient(-2,0,2,0)
     for(const [x,col] of [[0,'#ffe3bd'],[.24,'#fff9e9'],[.7,'#e2d5cb'],[1,'#777889']])hull.addColorStop(x,col)
     box(hull,-1.87,-23,3.74,21)
     poly(hull,[-1.87,-22.93],[-1.56,-25.29],[0,-28.46],[1.56,-25.29],[1.87,-22.93])
     poly('#ff682c',[-1.02,-26.35],[0,-28.46],[1.02,-26.35])
     for(const [y,h,col] of [[-22.94,1.32,'#152239'],[-18,.93,'#172335'],[-17.2,.26,'#f56127'],[-6.9,1.45,'#eb5223'],[-5,.0+4.97,'#122239']])box(col,-1.89,y,3.78,h)
     for(let j=-2;j<=2;j++)box('#8ff6ff',j*.72-.2,-22.6,.4,.46)
     for(let j=-4;j<=4;j++)box('#364453',j*.4,-4.55,.17,3.1)
     circle(0,-14.3,.74,'#fc6221')
     poly('#fff',[-.72,-13.84],[.42,-14.98],[0,-13.66])
     c.font='bold 1px sans-serif';c.textAlign='center';c.fillStyle='#162739'
     for(let i=0;i<4;i++)c.fillText('MARS'[i],0,-12+i*1.36)
   })
 }
 function terminal(st,i,s,t){
   if(i>3&&s.archives.includes(i-4))return
   object(st.x,0,st.z,()=>{
    if(i>3){
     const dy=.1*sin(t*2)
     disk(0,-1,1.1,'#ff982b');box('#ffc860',-.2,-1.3+dy,.4,.61);box('#162637',-.166,-1.26+dy,.33,.52)
     for(let j=0;j<3;j++)box('#ffc860',-.1,-1.18+dy+j*.12,.21,.043)
     return
    }
    const col=st.color
    box('#1a293c',-.95,-1,1.9,1.1)
    for(let j=0;j<5;j++)box('#0d1926',-.67,-.62+j*.094,1.34,.05)
    const h=i?1.97:1.51,w=i?.92:.65
    box('#425065',-w-.045,-h-.04,w*2+.09,h-1+.08);box('#081c2c',-w,-h,w*2,h-1)
    box(col,-w,-h,w*2,.034)
    c.font='bold .163px sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText(st.name,0,-h+.259)
    c.font='bold .093px monospace';c.fillStyle=col;c.fillText('0'+(i+1)+'  '+st.en,0,-h+.417)
    if(i)for(let j=0;j<14;j++)box(col,-.725+j*.108,-1.19,.077,-.15-.084*sin(j*.81))
    poly('#536379',[-1,-1],[1,-1],[1.19,-.71],[-1.19,-.71]);box('#121e2e',-1.19,-.71,2.38,.15)
    for(const sign of [-1,1])for(let j=0;j<4;j++)box(j%2?'#72e1ef':'#465568',sign*.67+j*.124-.24,-.9,.094,.07)
    circle(0,-.88,.207,'#162335');circle(0,-.91,.165,col)
   })
 }
 function draw(t,s,menu,age,settings,film=0){
   if(!menu&&actions.extra(s,settings,t,film))return
   const p=player,thin=W<H,yaw=menu?(thin?.074:.15*W/H):p.yaw,pitch=menu?.07:p.pitch
   X=menu?-1.23:p.x;Y=menu?2.6:1.71+p.bob;Z=menu?-3.72:p.z
   F=H/(2*Math.tan((menu?56:settings.fov)*pi/360));A=cos(pitch);B=sin(pitch);D=sin(yaw);J=cos(yaw)
   cam.position.set(X,Y,Z);cam.rotation.set(pitch,yaw,0,'YXZ')
   cam.aspect=W/H;cam.fov=settings.fov;cam.updateProjectionMatrix();cam.updateMatrixWorld()
   const horizon=H*.5+F*B/A
   const g=c.createLinearGradient(0,horizon-H*.82,0,horizon)
   for(const [x,col] of [[0,'#0c1b35'],[.52,'#345a78'],[.83,'#ef9980'],[1,'#ffd197']])g.addColorStop(x,col)
   box(g,0,0,W,H)
   for(let i=0;i<94;i++)circle((sin(i*34.5+1)*.5+.5)*W,horizon-H*(.28+.72*(.5+.5*cos(i*232.79))),.7,'#fff8')
   object(-76,27,-202,()=>{disk(0,0,85,'#fff09c');circle(0,0,9,'#fffede')})
   object(108,92,-223,()=>{const g=c.createLinearGradient(-22,0,22,0);g.addColorStop(0,'#ffbb8c');g.addColorStop(.39,'#a86e6c');g.addColorStop(1,'#364463');circle(0,0,23,g)})
   for(let j=0;j<3;j++){
    const step=F*.085,offset=yaw*F/step
    for(let i=Math.floor(-offset)-1;i<W/step-offset+3;i++){
     const x=(i+offset)*step,y=horizon-F*(.2-j*.051+.035*cos(i+j*43)+.057*sin(i*.47+j))
     poly(['#cd8476','#915f68','#5e495c'][j],[x-step,horizon],[x,y],[x+step*2,horizon])
     poly(['#f8b282','#be7d71','#89656b'][j],[x-step,horizon],[x,y],[x-.17*step,horizon])
    }
   }
   box('#584853',0,horizon,W,Math.max(0,H-horizon))
   for(let i=0;i<90;i++){
     const a=tau*i/90
     object(118*sin(a),-12,118*cos(a),()=>{
       const h=10+6*sin(i*69)
       box(i%2?'#474359':'#544854',-4,-h,8,h)
       for(let j=1;j<h/2;j++)box('#ffd99c',-3,-h+j*1.73,5,.26)
     })
   }
   if(earth(s)>0)ship(s.tier,age,t)
   for(const j of [-1,1])object(j*14,-10,-20,()=>{
    for(let i=0;i<8;i++){
      const y=-i*2.3;line([-.49,y],[.49,y-2.3],'#182a3e',.118);line([.49,y],[-.49,y-2.3],'#182a3e',.118)
    }
    for(const a of [-1,1])box('#182233',a*.48,-18.4,.12,18.4)
    box('#132034',-1.92,-19.41,3.84,1.94)
    for(let i=0;i<5;i++)for(let k=0;k<2;k++)box('#ffe7bf',-1.75+i*.72,-19.22+k*.78,.63,.703)
   })
   box('#273a4f',0,horizon+F*.28,W,H)
   for(let j=-5;j<=11;j++)for(let i=-12;i<12;i++){
     const a=project(i,0,j),b=project(i+1,0,j),d=project(i,0,j+1)
     if(j<11)poly('#32465b',a,b,project(i+1,0,j+1),d)
     line(a,b,'#172a3f',1)
     if(j<11)line(a,d,i===2||i===-2?'#d48942':'#172a3f',1)
   }
   for(const [x,z,u,v,l] of [[-12,-5,1,0,24],[-12,11,1,0,24],[-12,-5,0,1,16],[12,-5,0,1,16]]){
    for(let j=0;j<l;j++){
     const xx=x+u*j,zz=z+v*j
     for(const h of [.56,1.04])line(project(xx,h,zz),project(xx+u,h,zz+v),h>.6?'#e8a236':'#5f7280',F*.065/Math.max(1,Math.hypot(xx-X,zz-Z)))
     if(j%2)line(project(xx,0,zz),project(xx,1.04,zz),'#162639',3)
    }
   }
   const dist=a=>(a.x-X)**2+(a.z-Z)**2
   if(!menu)for(const st of stations.slice().sort((a,b)=>dist(b)-dist(a)))terminal(st,stations.indexOf(st),s,t)
   if(!menu&&s.ops&&!film){
    for(let i=10;i<=27;i++){
     const a=project(-6,0,i),b=project(6,0,i)
     poly(i%2?'#233448':'#304255',a,b,project(6,0,i+1),project(-6,0,i+1))
     for(const d of [-1,1])line(project(d*6,.82,i),project(d*6,.82,i+1),'#e7954a',3)
    }
    actions.field(s,project,p,W,H)
   }
   if(film){
    box('rgba(5,15,29,'+Math.min(1,film/3)+')',0,0,W,H)
    for(let i=0;i<250;i++)circle((.5+.5*sin(i*7.9))*W,(.5+.5*cos(i*93+film*.07))*H,.97,'#fff8')
    const r=H*.04+H*film*.023;circle(W*.5,H*.45,r,'#e97d56');circle(W*.5+r*.3,H*.45-r*.1,r*.91,'#4c3941')
   }
 }
 if(live)return {draw,resize,surface:actions.surface}
 return Object.assign(travel,{draw,move,player,resize,nearby,lite:true,cam,ops,surface:actions.surface})
}
