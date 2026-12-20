import * as T from 'three'
import {rng} from './sky.js'
import {chIndex,pending} from './campaign.js'

// The chapter's weather affects the sky, artificial fill, horizon, terrain and particles together.
const grades=[
 [0,.0,.0,.0,0xc99779,0xe1dbd7,0xffc07d,4.45,.0047],
 [.05,.66,.0,.0,0xde9870,0xffcd9e,0xffc889,2.37,.012],
 [.91,.0,.0,.86,0x304c78,0x54749b,0x70afff,1.41,.007],
 [.43,.0,.84,.0,0x608594,0x87a3ad,0xd4f0ec,1.16,.012],
 [.27,1,.0,.0,0xc45c43,0xee8152,0xff793f,2.27,.0096],
 [.19,.0,.52,.13,0xb68fa7,0xcda4b5,0xffd8d5,2.02,.0081],
 [.98,.0,.05,.16,0x373258,0x585889,0x81a1ff,1.24,.0069],
 [.47,.22,.0,.0,0xab615e,0xba7e87,0xff9e6f,2.35,.0065]
]
export function deckWeather(scene,land,sun,ambient,fill,rim){
 const seed=rng(245)
 const pos=[],ends=[]
 for(let i=0;i<1050;i++){
   const x=seed(),y=seed(),z=seed()
   pos.push(x,y,z,x,y,z);ends.push(0,1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('tip',new T.Float32BufferAttribute(ends,1))
 const uniforms={chapter:{value:0},t:{value:0},tint:{value:new T.Vector3()}}
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthTest:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`attribute float tip;uniform float t,chapter;varying float a;
   void main(){
     vec3 p=position;
     bool wet=chapter==3.||chapter==5.;
     bool ember=chapter==4.;bool snow=chapter==2.;
     float yspeed=wet?1.06:snow?.103:ember?-.197:.029;
     float wind=wet?2.3:ember?1.82:snow?1.7:8.7;
     float h=fract(p.y-t*yspeed*(.84+.28*p.z));
     float x=mod(p.x*54.+t*wind+sin(t*1.77+39.*p.z)*(wet?.16:1.81),54.)-27.;
     float y=h*16.-2.;
     vec3 v=vec3(x,y,p.z*59.-30.)+vec3(-.015,wet?.41:.058,0.)*tip;
     if(chapter==1.)v.x-=.34*tip;
     vec4 mv=modelViewMatrix*vec4(v,1.);
     gl_Position=projectionMatrix*mv;
     a=smoothstep(1.4,5.6,-mv.z)*(1.-smoothstep(17.,46.,-mv.z))*smoothstep(.06,.27,h);
     a*=wet?.194:snow?.77:ember?.81:.34;
     a*=.75+.24*sin(2.3*t+position.y*125.);
   }`,
   fragmentShader:`uniform vec3 tint;varying float a;void main(){gl_FragColor=vec4(tint,a);}`
 })
 const air=new T.LineSegments(geo,mat);air.frustumCulled=false;scene.add(air)
 let last=-1
 return (s,t,menu,cinema,settings)=>{
   const c=s.campaign
   const i=!c||menu?0:pending(c)?c.choices.length:chIndex(c)
   const grade=grades[i]
   if(i!==last){
     scene.fog.color.set(grade[4]);scene.fog.density=grade[8]
     for(const m of land)m.color.set(grade[5])
     sun.color.set(grade[6]);sun.intensity=grade[7]
     ambient.intensity=.77-grade[0]*.39
     ambient.color.set(i===2||i===3?0xa9dbff:0xb5dafa)
     fill.intensity=.35-.24*grade[0]
     rim.intensity=.59+.24*grade[0]
     uniforms.chapter.value=i
     uniforms.tint.value.set(...(i===2?[.83,.95,1]:i===4||i===1?[1,.49,.18]:[.55,.79,.96]))
     last=i
   }
   air.visible=!cinema&&i>=1&&i<=5&&!settings.still&&settings.quality!=='low'
   uniforms.t.value=t
   return grade
 }
}
