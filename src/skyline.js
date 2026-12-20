import * as T from 'three'
import {maps} from './materials.js'
import {group,box,cyl,batch,steel,ink,edge,silver,rust,tau} from './art.js'
import {rng} from './sky.js'

// Vary storey heights, blind positions and occupancy per pane. The entire skyline
// shares one façade draw, one silhouette pass and the scene's actual fog.
export function skyline(parent,sites,seed,kind='coast'){
 const rand=rng(seed),buildings=group(parent),roofs=group(buildings)
 const context={night:{value:0},sky:{value:maps.sky},coating:{value:maps.steel},sand:{value:kind==='mars'?1:0}}
 const mat=new T.ShaderMaterial({
   uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),...context},fog:true,
   vertexShader:`
   varying vec3 block,worldN,viewDir;
   varying vec2 spans;
   flat varying float seed;
   #include <fog_pars_vertex>
   void main(){
     vec4 pos=instanceMatrix*vec4(position,1.);
     vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
     vec4 globalPos=modelMatrix*pos;
     block=position;
     seed=instanceMatrix[3].x+instanceMatrix[3].z*1.7461;
     worldN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
     viewDir=globalPos.xyz-cameraPosition;
     spans=vec2(abs(normal.z)>.5?dims.x:dims.z,dims.y);
     vec4 mvPosition=viewMatrix*globalPos;
     gl_Position=projectionMatrix*mvPosition;
     #include <fog_vertex>
   }`,
   fragmentShader:`
   varying vec3 block,worldN,viewDir;
   varying vec2 spans;
   flat varying float seed;
   uniform float night,sand;
   uniform sampler2D sky,coating;
   #include <fog_pars_fragment>
   float h(vec2 v){
     vec3 p=fract(vec3(v.xyx)*vec3(.103,.108,.097));
     p+=dot(p,p.yzx+33.33);
     return fract((p.x+p.y)*p.z);
   }
   void main(){
     float identity=h(vec2(seed,1.791));
     float left=step(.49999,abs(block.z));
     vec2 p=vec2(mix(block.z,block.x,left),block.y)+.5;
     vec2 floors=max(vec2(2.),floor(spans/vec2(1.21+.81*identity,2.43+.61*identity)));
     vec2 uv=p*floors,cell=floor(uv),inset=fract(uv);
     vec2 aa=min(fwidth(uv)*.65,vec2(.18));
     vec2 delta=abs(inset-.5);
     vec2 frame=vec2(.421,.326-.048*identity);
     vec2 glass=1.-smoothstep(frame-aa,frame+aa,delta);
     float canSee=glass.x*glass.y*step(abs(worldN.y),.3);
     float pane=h(cell+seed+left*57.);
     float room=h(vec2(cell.y+seed,cell.x*.17));
     float row=h(vec2(cell.y,seed));
     float pat=texture2D(coating,uv*.23).g;
     vec3 N=normalize(worldN);
     vec3 eye=normalize(viewDir);
     vec3 d=reflect(eye,N);
     vec2 at=vec2(.665+atan(d.x,-d.z)*.159155,.5+asin(clamp(d.y,-1.,1.))*.31831);
     vec3 env=texture2D(sky,at+vec2(pane-.5,room-.5)*.01).rgb;
     float light=dot(N,normalize(vec3(-.54,.37,-.81)));
     vec3 stone=mix(vec3(.27,.33,.39),vec3(.66,.66,.62),identity*.71+sand*.29);
     stone*=.39+.47*max(0.,light)+.24*pat;
     stone*=1.-.22*smoothstep(.35,.42,delta.y);
     stone*=mix(vec3(1.),vec3(.38,.5,.72),night);
     vec3 window=mix(vec3(.114,.193,.235),vec3(.49,.61,.658),env*.82);
     window*=mix(vec3(1.),vec3(.51,.53,.67),night);
     window*=.54+.33*row+.39*pane+.33*light;
     float lit=step(.86-.23*night,pane+.17*(row-.5));
     vec3 roomLamp=mix(vec3(1.,.701,.41),vec3(.56,.814,.89),smoothstep(.26,.69,room));
     window=mix(window,roomLamp*(.65+.48*row),lit*(.6+.22*night));
     window*=.77+.23*step(inset.y,.35+.7*room);
     window+=vec3(.13,.095,.036)*lit*(1.-smoothstep(.011,.037,abs(inset.y-.73)));
     float mullion=smoothstep(.02,.064,delta.x);
     float frame2=1.-smoothstep(.008,.016,abs(p.x-.12));
     vec3 outColor=mix(stone,window*(.77+.23*mullion),canSee);
     outColor*=.63+.42*smoothstep(0.,.91,p.y);
     outColor=mix(outColor,stone*1.34,frame2*.67*step(.62,identity));
     outColor*=.82+.18*smoothstep(.018,.057,min(p.x,1.-p.x));
     if(block.y>.491)outColor=stone*1.34;
     gl_FragColor=vec4(outColor,1.);
     #include <fog_fragment>
   }`
 })
 const faces=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat,sites.length)
 const dummy=new T.Object3D()
 for(const [i,[x,y,z,w,h,d,yaw=0]] of sites.entries()){
   dummy.position.set(x,y+h/2,z);dummy.rotation.y=yaw
   dummy.scale.set(w,h,d);dummy.updateMatrix();faces.setMatrixAt(i,dummy.matrix)
   const top=group(roofs,x,y+h,z);top.rotation.y=yaw
   const tint=i%3===1?edge:steel
   if(h>6){
    box(top,tint,0,.05,0,w+.17,.23,d+.14)
    box(top,ink,w*.16,.54,0,w*.36,1.02,d*.46)
    if(i%3)box(top,tint,-w*.19,.38,d*.24,w*.28,.83,d*.26)
    if(i%4===0){
      const len=1.7+rand()*4
      cyl(top,ink,-w*.23,len*.5,-d*.19,.062,len,.041,6)
      box(top,0xff6438,-w*.23,len,-d*.19,.144,.156,.144,true)
    }
   }
   if(kind!=='coast'&&h>17){
     for(const k of [-1,1]){
       box(top,i%4?steel:silver,k*w*.49,-h*.5,0,.22,h+.61,d*1.006)
       box(top,edge,k*w*.505,-h*.47,d*.386,.22,h*.96,.56)
     }
     box(top,i%5?ink:rust,0,-2.2,0,w+.46,.46,d+.21)
     box(top,ink,0,-h*.72,0,w+.46,.43,d+.21)
   }
 }
 buildings.add(faces);batch(roofs,false)
 return (night=0,show=true)=>{buildings.visible=show;context.night.value=night}
}
export function distantPort(root){
 const r=rng(872)
 const city=[]
 for(let i=0;i<448;i++){
   const a=r()*tau,dist=111+r()*108
   const x=Math.sin(a)*dist,z=Math.cos(a)*dist
   const w=3.9+r()*9.6,h=5+r()**2.7*(23+Math.sin(a*8)*14)
   const runout=z<0&&Math.abs(x)<.39*dist
   city.push([x,-12,z,w,runout?Math.min(h,8.8+.81*Math.abs(x)*.21):h,w*(.62+r()*.61),Math.round(r()*5)*.31])
 }
 return skyline(root,city,16)
}
export function railCity(root,L,point){
 const roll=rng(801),sites=[]
 for(let i=0;i<245;i++){
   const side=i%2?1:-1,d=roll()*(L-36)-21,x=point(d)[0]+side*(24+roll()*78)
   const w=7+roll()*9, h=22+roll()**1.53*51
   sites.push([x,-18,-d,w,h,7+roll()*8,.5*Math.round(Math.sin(.021*d)*2)])
   if(i%2===0)sites.push([x+side*w*.65,-18,-d-.41*w,w*.91,h*.55,w*1.31,0])
 }
 return skyline(root,sites,72,'rail')
}
