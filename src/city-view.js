import * as T from 'three'
import {group,box,cyl,pipe,batch,steel,edge,ink,white,rust,gold,ice,halo,tau,light} from './art.js'
import {mainStreet,CELL,CENTER,tile,placeOf,catalog,network,deposit,radius,reaches} from './colony.js'
import {environment} from './materials.js'
import {person} from './crew.js'
import {structure,shuttle} from './district.js'
import {dust,stones} from './geology.js'
import {rng} from './sky.js'
import {planets} from './planets.js'

const {sin,cos,abs,hypot}=Math
const hill=(x,z)=>Math.max(0,hypot(x,z)-181)*(.163+.096*cos(z*.033+x*.066)+.07*sin(z*.168+x*.028)+.032*cos(x*.14-z*.28))-.074
function plain(scene){
 const rand=rng(5248),geo=new T.PlaneGeometry(890,890,202,202).rotateX(-Math.PI*.5)
 const p=geo.attributes.position,colors=[],tone=new T.Color()
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),height=hill(x,z)
   p.setY(i,height+.035*rand())
   const t=.36+.12*cos(x*.074+z*.041)+.05*sin(z*.52+height)+rand()*.16
   tone.set(0xad502b).lerp(new T.Color(0xecad75),t);colors.push(tone.r,tone.g,tone.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 const ground=new T.Mesh(geo,dust());ground.receiveShadow=true;scene.add(ground)
 const mat=ground.material
 const rocks=group(scene)
 stones(rocks,(x,z)=>hill(x,z)-(Math.max(abs(x),abs(z))<117?.57:0))
 const turf=group(scene)
 for(let i=0;i<78;i++){
    const a=tau*rand(),r=128+rand()*22,h=rand()*4.3+1.07
    const plant=group(turf,r*cos(a),0,r*sin(a))
    for(let j=0;j<3;j++){
     const x=rand()*7-3,z=rand()*7-3
     cyl(plant,0x57382f,x,h*.46,z,.21,h,.1,6)
     for(let u=0;u<3;u++)cyl(plant,[0x254535,0x436c46,0x7c9351][u],x,h*(.71+u*.304),z,h*(.54-u*.093),h*.88,.09*h,8)
    }
 }
 batch(turf,false)
 return on=>{turf.visible=on;mat.color.set(on?0xd1e1bc:0xffffff)}
}
function markings(scene,r){
 const points=[]
 const ext=(r+.5)*CELL
 for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
   for(const d of [-1,1])for(const e of [-1,1]){
     const x=(i+.47*d)*CELL,z=(j+.47*e)*CELL
     points.push(x,.012,z,x-d*1.87,.012,z,x,.012,z,x,.012,z-e*1.87)
   }
 }
 const lines=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3)),new T.LineBasicMaterial({color:0xffe9c2,transparent:true,opacity:.61,depthWrite:false}))
 const edge=new T.LineLoop(new T.BufferGeometry().setFromPoints([[-1,-1],[-1,1],[1,1],[1,-1]].map(([x,z])=>new T.Vector3(x*ext,.027,z*ext))),new T.LineBasicMaterial({color:0xffcd8c}))
 lines.add(edge)
 for(let i=-r;i<=r;i++)for(const d of [-1,1]){
   box(lines,steel,i*CELL,.312,d*ext,.52,.63,.52);box(lines,ice,i*CELL,.717,d*ext,.47,.11,.47,true)
   box(lines,steel,d*ext,.312,i*CELL,.52,.63,.52);box(lines,gold,d*ext,.717,i*CELL,.47,.11,.47,true)
 }
 batch(lines,false)
 scene.add(lines)
 return lines
}
function cursor(parent,col){
 const g=group(parent)
 const mat=new T.MeshBasicMaterial({color:col,transparent:true,opacity:.31,depthWrite:false})
 const plane=new T.Mesh(new T.PlaneGeometry(11.83,11.83),mat);g.add(plane);plane.rotation.x=-Math.PI*.5
 const outline=new T.LineLoop(new T.BufferGeometry().setFromPoints([[-1,-1],[-1,1],[1,1],[1,-1]].map(([x,z])=>new T.Vector3(5.78*x,.11,5.78*z))),new T.LineBasicMaterial({color:col,depthTest:false,transparent:true}))
 outline.renderOrder=5;g.add(outline);g.visible=false
 return g
}
function projectLots(scene){
 const layer=group(scene),crew=group(scene),trail=group(scene)
 const stations=[],buses=[],residents=[],crews=[],scars=[]
 const model=shuttle(),gems=group(scene),signals=group(scene)
 const blocks=new Map(),terrace=new Set()
 const world=(id,y=0)=>{const [x,z]=placeOf(id);return new T.Vector3(x*CELL,y,z*CELL)}
 const spawn=(id,kind,level)=>{
    const shape=structure(kind,level)
    shape.position.copy(world(id));shape.updateMatrixWorld()
    shape.traverse(o=>{
      if(!o.isMesh)return
      const k=o.geometry.id+'-'+o.material.id
      if(!blocks.has(k))blocks.set(k,{base:o,matrices:[]})
      blocks.get(k).matrices.push(o.matrixWorld.clone())
    })
 }
 const highlight=halo(crew,0,1,0,0xff4610,28,.88)
 const pole=group(crew)
 cyl(pole,0xff7749,0,8.37,0,.105,16.66,.109,9,true)
 box(pole,0xff5314,0,17.6,0,1.29,1.29,1.29,true).rotation.z=.785
 batch(pole,false)
 let routes=[]
 let knownCity=null,grade=-1,revision=-2,pop=-1,boulevard=null,roads=[],arrival=0,landing=0
 const craft=group(crew)
 cyl(craft,white,0,3.93,0,.96,6.12,.96,20)
 cyl(craft,ink,0,1.19,0,1.15,1.13)
 cyl(craft,rust,0,5.49,0,.982,.47)
 cyl(craft,white,0,7.98,0,.97,2.21,.22,20)
 cyl(craft,0xffda9d,0,-1.21,0,.167,3.2,.85,10,true)
 halo(craft,0,.13,0,0xff872b,8,.94)
 batch(craft,false);craft.visible=false
 function refresh(s,n){
   const b=s.campaign.city
   if(knownCity===b&&grade===n.t&&revision===b.revision)return false
   knownCity=b
   grade=n.t;revision=b.revision
   for(const o of layer.children)o.dispose?.()
   layer.clear()
   blocks.clear();terrace.clear();stations.length=0;roads=[];scars.length=0
   const direction=mainStreet(n)
   boulevard=direction&&direction[2]>=2?Array.from({length:direction[2]},(_,j)=>world(tile((j+1)*direction[0],(j+1)*direction[1]),.22)):null
   for(const q of [gems,signals,trail]){for(const o of q.children)o.geometry?.dispose();q.clear()}
   for(const id of n.route){
     const [x,z]=placeOf(id)
     for(const d of [-1,1])for(const i of [-3.6,0,3.6]){
       box(trail,0xffce62,x*CELL+i,.28,z*CELL+4.95*d,1.93,.19,.47,true)
       box(trail,0xffce62,x*CELL+4.95*d,.28,z*CELL+i,.47,.19,1.93,true)
     }
   }
   if(n.route.length)batch(trail,false)
   for(const [id,k] of n.tiles){
      const [x,z]=placeOf(id)
      const mask=[tile(x,z+1),tile(x+1,z),tile(x,z-1),tile(x-1,z)].reduce((a,key,i)=>a+((n.tiles.get(key)===1||key===CENTER)&&hypot(...placeOf(key).map((v,j)=>v-[x,z][j]))<1.5?1<<i:0),0)
      const floors=k===3?Math.min(4,Math.floor((grade+(id%3)*.53)/2)):0
      spawn(id,k,k===1?mask:floors)
      if(k===3&&n.connected.has(id))terrace.add(id)
      if(k===9&&n.connected.has(id))stations.push(id)
      if(!n.connected.has(id)){
         const q=group(signals);q.position.copy(world(id,k===1?1.85:9.1))
         box(q,0xff4720,0,.4,0,4.22,.96,.8,true).rotation.z=.77
         box(q,0xff4720,0,.4,0,4.22,.96,.8,true).rotation.z=-.77
      }else if(k!==1&&id!==CENTER&&n.paths.get(id).length>2)roads.push(n.paths.get(id).slice(0,-1).map(j=>world(j,.19)))
   }
   routes=[]
   for(const [dx,dz] of [[1,0],[0,1]]){
     const lane=(x,z)=>reaches(x,z)<=9&&n.tiles.get(tile(x,z))===1&&n.connected.has(tile(x,z))
     for(const [id,k] of n.tiles){
       if(k!==1||!n.connected.has(id))continue
       const [x,z]=placeOf(id)
       if(lane(x-dx,z-dz))continue
       let len=0
       while(lane(x+(len+1)*dx,z+(len+1)*dz))len++
       if(len)routes.push({x:x*CELL,z:z*CELL,dx,dz,l:len*CELL})
     }
   }
   routes.sort((a,b)=>b.l-a.l)
   for(const {base,matrices} of blocks.values()){
     const inst=new T.InstancedMesh(base.geometry,base.material,matrices.length)
     matrices.forEach((m,i)=>inst.setMatrixAt(i,m))
     inst.receiveShadow=inst.castShadow=!!base.castShadow
     layer.add(inst)
   }
   const rand=rng(7708),r=radius(s)
   for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++){
     const id=tile(x,z),kind=deposit(id)
     if(n.tiles.has(id)||!kind)continue
     const q=group(gems,x*CELL,0,z*CELL)
     for(let j=0;j<6;j++){
       cyl(q,kind===7?0x6f4437:0xa4dddc,(rand()-.5)*6,.16,(rand()-.5)*6,.69+rand(),.62+rand()*.38,.35+.76*rand(),6)
     }
     box(q,kind===7?gold:ice,0,.69,0,1,.11,1,true).rotation.y=.785
   }
   batch(gems,false);batch(signals,false)
   pole.visible=highlight.visible=b.fault>=0
   if(b.fault>=0){pole.position.copy(world(b.fault));highlight.position.copy(world(b.fault,17.6))}
   return true
 }
 // Each vehicle follows a pair of lanes joined by semicircular turnarounds.
 // The wheelbase never crosses a building or a dead-end kerb.
 function transit({x,z,dx,dz,l},t,b){
   const r=1.49,arc=Math.PI*r
   const k=(t*5.88)%(2*(l+arc)),back=k>=l+arc
   const u=back?k-l-arc:k,a=Math.max(0,u-l)/r
   const walk=Math.min(u,l)+sin(a)*r
   const lane=cos(a)*r*(back?-1:1),d=back?l-walk:walk
   b.position.set(x+d*dx+lane*dz,.121,z+d*dz-lane*dx)
   b.rotation.y=Math.atan2(dx,dz)-a+(back?Math.PI:0)
 }
 const pt=new T.Vector3()
 function travel(points,t,o,offset){
    const l=points.length-1,len=2*l,k=(t%len+len)%len,dir=k<l?1:-1
    const u=dir===1?k:len-k,j=Math.min(l-1,Math.max(0,Math.floor(u)))
    pt.subVectors(points[j+1],points[j]).normalize().multiplyScalar(dir)
    o.position.copy(points[j]).lerp(points[j+1],u-j)
    o.position.x+=offset*pt.z;o.position.z-=offset*pt.x
    o.rotation.y=Math.atan2(pt.x,pt.z)
 }
 return (s,n,t,walking,camera,clean)=>{
   const changed=refresh(s,n)
   trail.visible=signals.visible=!walking&&!clean
   if(s.mars!==pop){
     if(pop>=0&&stations.length)arrival=t
     pop=s.mars
   }
   craft.visible=arrival>0&&t-arrival<3.8&&stations.length>0
   if(craft.visible){craft.position.copy(world(stations[0],15+(3.8-t+arrival)**2*3.5));craft.rotation.y=t*.37}
   highlight.material.opacity=.6+.36*sin(t*6)
   const passengers=Math.min(walking?12:6,s.mars,Math.ceil(Math.log10(1+s.mars)*1.8))
   const size=Math.min(10,routes.length,Math.floor(Math.log10(s.mars+1)*1.8))
   while(buses.length<size){const b=model.clone(true);buses.push(b);crew.add(b)}
   for(let i=0;i<buses.length;i++){
     const b=buses[i];b.visible=i<size
     if(b.visible)transit(routes[i],t+5.37*i,b)
   }
   while(residents.length<passengers)residents.push(person(crew,residents.length))
   for(let i=0;i<residents.length;i++){
     const p=residents[i];p.g.visible=i<passengers
     if(!p.g.visible)continue
     if(boulevard&&i<Math.min(boulevard.length+1,5))travel(boulevard,t*.117+(i+.45)*(boulevard.length-1)*.389,p.g,3.8-.28*(i%2))
     else if(roads.length)travel(roads[(i*5)%roads.length],t*.124+i*3.97,p.g,4.02)
     else{p.g.position.set(-4.91,.32,2.42*sin(i*2.7+t*.27));p.g.rotation.y=.27}
     if(p.g.position.distanceToSquared(camera.position)>85**2&&walking){p.g.visible=false;continue}
     p.pose(t*5.24+i,false,false,roads.length?.82:0)
   }
   return changed
 }
}
export function cityView(){
 const scene=new T.Scene(),map=new T.OrthographicCamera(-1,1,1,-1,.1,1450),walk=new T.PerspectiveCamera(68,1,.039,1250)
 const key=new T.DirectionalLight(0xffdec4,3.85),hemi=new T.HemisphereLight(0xe7f3fe,0xe98958,1.23)
 key.position.set(-148,167,-81);scene.add(key,key.target,hemi,map,walk)
 key.castShadow=true;key.shadow.mapSize.set(2048,2048)
 key.shadow.autoUpdate=false;key.shadow.needsUpdate=true;key.shadow.normalBias=.063;key.shadow.bias=-.00016
 Object.assign(key.shadow.camera,{left:-162,right:162,top:162,bottom:-162,near:9,far:520})
 environment(scene,.51)
 const land=plain(scene),layout=projectLots(scene)
 const world=planets(scene)(false);world.scale.setScalar(13)
 const good=cursor(scene,0x72ffdf),bad=cursor(scene,0xff683a)
 const pick=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0),pt=new T.Vector3()
 const guide=cursor(scene,0xffb457),ghost=group(scene)
 let outline,delta=0,showing=0,grade=-1,mark=0,quality=''
 const sky=new T.Mesh(new T.SphereGeometry(750,36,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{air:{value:0}},
 vertexShader:'varying vec3 pt;void main(){pt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float air;varying vec3 pt;
 void main(){vec3 n=normalize(pt);float d=length(n-normalize(vec3(-.51,.32,-.75)));
 vec3 c=mix(vec3(.96,.667,.414),vec3(.15,.163,.23),smoothstep(-.05,.73,n.y));
 c=mix(c,mix(vec3(1.,.78,.62),vec3(.067,.345,.65),smoothstep(-.06,.62,n.y)),air);
 gl_FragColor=vec4(c+vec3(.54,.36,.14)*exp(-d*4.)+vec3(.83,.67,.53)*(1.-smoothstep(.031,.034,d)),1.);}`}))
 sky.renderOrder=-1;scene.add(sky)
 function camera(f){
   const aspect=innerWidth/innerHeight
   const height=f.zoom*Math.max(1,Math.min(1.59,.85/aspect))
   Object.assign(map,{left:-aspect*height/2,right:aspect*height/2,top:height/2,bottom:-height/2})
   const up=sin(f.angle),side=cos(f.angle)
   map.position.set(f.x+up*202,228,f.z+side*202)
   map.lookAt(f.x,0,f.z)
   map.updateProjectionMatrix();map.updateMatrixWorld()
 }
 function project(f,x,y){
   camera(f);pick.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},map)
   pick.ray.intersectPlane(plane,pt)
   return [pt.x,pt.z]
 }
 function screen(f,id){
   camera(f);const [x,z]=placeOf(id);pt.set(x*CELL,0,z*CELL).project(map)
   return [(1+pt.x)*innerWidth/2,(1-pt.y)*innerHeight/2]
 }
 function marker(g,id){
   g.visible=id!==null&&id>=0
   if(!g.visible)return
   const [x,z]=placeOf(id);g.position.set(x*CELL,.34,z*CELL)
 }
 function draw(renderer,t,s,settings,f){
   const n=network(s),r=radius(s),first=f.walk
   camera(f)
   const cam=first?walk:map
   if(first){
     const p=f.pilot;walk.aspect=innerWidth/innerHeight;walk.fov=settings.fov
     walk.position.set(p.x,2.03+p.bob,p.z);walk.rotation.set(p.pitch,p.yaw,0,'YXZ');walk.updateProjectionMatrix()
   }
   if(delta!==r){
     if(outline){scene.remove(outline);outline.traverse(o=>o.geometry?.dispose())}
     delta=r;outline=markings(scene,r)
   }
   if(!scene.background)scene.background=new T.Color()
   scene.background.set(n.climate?0x88b8d1:0xeaa375)
   const density=first?.00316:.00093
   if(!scene.fog)scene.fog=new T.FogExp2(0xe4a373,density)
   scene.fog.density=density;scene.fog.color.set(n.climate?0xa0c3d7:0xe4a373)
   land(n.climate)
   sky.visible=world.visible=!!first
   sky.position.copy(cam.position);sky.material.uniforms.air.value=n.climate?.99:.05
   world.position.set(89,82,-279);world.rotation.y=t*.007
   outline.visible=!first&&!f.clean
   const changed=layout(s,n,t,first,cam,f.clean)
   if(changed||quality!==settings.quality){key.shadow.needsUpdate=true;quality=settings.quality}
   marker(good,!first&&!f.clean&&f.hover>=0&&!f.reason?f.hover:-1)
   marker(bad,!first&&!f.clean&&f.hover>=0&&f.reason?f.hover:-1)
   marker(guide,!first&&!f.clean&&f.guide>=0&&f.hover!==f.guide?f.guide:-1)
   guide.children[0].material.opacity=.24+.16*sin(t*3)
   if(showing!==f.brush){
      ghost.clear();showing=f.brush
      if(showing>1){
       const shape=structure(showing)
       shape.traverse(o=>{if(o.isMesh){o.castShadow=false;o.material=preview}})
       ghost.add(shape)
      }
   }
   ghost.visible=good.visible&&f.brush>1&&!n.tiles.has(f.hover)
   if(ghost.visible){ghost.position.copy(good.position);ghost.position.y=.24}
   renderer.render(scene,cam)
 }
 const preview=new T.MeshBasicMaterial({color:0x87ffe6,transparent:true,opacity:.29,depthWrite:false})
 return {project,screen,draw}
}
