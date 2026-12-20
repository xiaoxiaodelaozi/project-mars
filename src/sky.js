import {maps} from './materials.js'
import * as T from 'three'
export function rng(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export function sky(scene,disc=true){
 const rand=rng(2909),noise=new T.DataTexture(Uint8Array.from({length:256*256},()=>rand()*256),256,256,T.RedFormat)
 noise.minFilter=noise.magFilter=T.LinearFilter;noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.needsUpdate=true
 const uniforms={disc:{value:disc},skyMap:{value:maps.sky},noise:{value:noise},time:{value:0},space:{value:0},decay:{value:0},grade:{value:new T.Vector4()},poster:{value:0}}
 const dome=new T.Mesh(new T.SphereGeometry(900,48,32),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms,
  vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
 uniform float time,space,decay,poster;
 uniform bool disc;
 uniform vec4 grade;
 uniform sampler2D noise,skyMap;
 varying vec3 v;
 float n(vec2 p){return texture2D(noise,(p+.5)/256.).r;}
 float fb(vec2 q){return n(q)*.51+n(q*2.12)*.255+n(q*4.43)*.13+n(q*9.4)*.067+n(q*19.)*.038;}
 float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
 void main(){
   vec3 d=normalize(v);
   float h=max(d.y,0.);
   float night=grade.x,dust=grade.y,rain=grade.z,aurora=grade.w;
   vec3 sun=normalize(vec3(-.411,.131,-1.));
   float dl=length(d-sun);
   float light=exp(-dl*2.5);
   vec2 stSky=vec2(fract(atan(d.x,-d.z)*.15915494+.665),.5+asin(clamp(d.y,-1.,1.))*.3183-.009);
   vec3 tex=texture2D(skyMap,stSky).rgb;
   vec3 natural=pow(tex,vec3(.4545));
   vec3 col=natural*vec3(.84,.74,.69)+vec3(.04,.055,.083);
   col*=mix(vec3(.8,.92,1.02),vec3(1.21,.91,.77),exp(-h*3.9));
   col+=vec3(.49,.23,.071)*exp(-dl*3.1);
   col=mix(col,vec3(.61,.57,.55),1.-smoothstep(-.15,.008,d.y));
   col=mix(col,col*vec3(1.,.65,.58)+vec3(.165,.035,.01),decay);
   col+=light*vec3(.18,.094,.032);
   col=mix(col,mix(vec3(.91,.25,.085),vec3(.43,.133,.091),smoothstep(.07,.56,h)),dust*.72);
   col=mix(col,mix(vec3(.23,.51,.58),vec3(.051,.116,.193),smoothstep(.01,.55,h)),rain*.82);
   col=mix(col,mix(vec3(.211,.225,.432),vec3(.014,.026,.085),smoothstep(.01,.52,h)),night);
   if(aurora>.01&&h>.0){
      float az=atan(d.x,-d.z);
      float wave=.275+.117*sin(az*4.1+time*.081)+.037*sin(az*12.6-time*.23)+.01*sin(az*32.+time*.18);
      float veil=exp(-abs(h-wave)*12.)*smoothstep(.08,.24,h);
      col+=mix(vec3(.082,.886,.66),vec3(.542,.136,.713),smoothstep(.23,.612,h))*veil*aurora*(.34+.65*fb(vec2(az*84.-time*.38,h*1.63)));
   }
   col=mix(col,vec3(.013,.028,.071),space);
   vec2 st=d.xy/(abs(d.z)+.86)*780.;
   float star=hash(floor(st));
   col+=smoothstep(.997,1.,star)*(1.-smoothstep(0.,.48,length(fract(st)-.5)))*(.14+night*.6+space*.43+.08*sin(time*1.3+star*43715.))*(smoothstep(.13,.59,h)+space+night*.65);
   if(disc){
   vec3 pd=normalize(vec3(.471-poster*.124,.443-poster*.047,-1.));
   float discRadius=.008+space*.088;float rad=length(pd-d)/discRadius;
   col+=vec3(.38,.27,.25)*.24*exp(-abs(rad-1.)*4.);
   if(rad<1.){
    vec3 xx=normalize(cross(pd,vec3(0.,1.,0.)));
    vec3 yy=cross(xx,pd);
    vec2 p=vec2(dot(d,xx),dot(d,yy))/discRadius;
    float z=sqrt(max(0.,1.-rad*rad));
    float ter=fb(p*vec2(4.,9.)+z*2.3);
    float pat=fb(p*vec2(21.,27.)+ter*6.);
    vec3 land=mix(vec3(.63,.24,.17),vec3(1.,.74,.48),smoothstep(.32,.72,ter+.38*(pat-.5)));
    float L=clamp(dot(vec3(p,z),normalize(vec3(-1.,-.36,.07))),0.,1.);
    vec3 planet=mix(vec3(.122,.144,.23),land,pow(L,.54));
    planet+=vec3(.64,.51,.4)*pow(rad,9.)*(.17+L);
    col=mix(col,mix(vec3(.93,.875,.78),planet,space),(.18+space*.81)*(1.-smoothstep(.992,1.,rad)));
   }
   }
   if(h>.005&&space<1.){
    vec2 q=d.xz/(h+.065)*vec2(1.35,3.5)+time*.004;
    float f=fb(q+fb(q*.42)*3.);
    float a=smoothstep(.47,.68,f)*(.88-smoothstep(.22,.67,h)*.78);
    vec3 cloud=mix(vec3(1.,.76,.59)+light*.23,vec3(.36,.301,.40)+light*.5,smoothstep(.48,.735,f+h*.1));
    cloud=mix(cloud,vec3(.078,.172,.27),night*.89);
    cloud=mix(cloud,vec3(.239,.346,.445),rain*.6);
    cloud=mix(cloud,vec3(.941,.292,.081),dust*.47);
    col=mix(col,cloud,min(.86,a*(.15+.51*dust+rain*.42+night*.61)+rain*.3)*(1.-space));
    col+=vec3(.98,.56,.21)*(.36*exp(-dl*7.)+.31*exp(-dl*25.))*(1.-space)*(1.-night)*(1.-rain);
    col+=mix(vec3(1.,1.,.78),vec3(.72,.88,.995),night)*(1.-smoothstep(.008,.01,dl))*(1.-space)*(1.-rain*.86);
   }
   col+=.006*(hash(gl_FragCoord.xy)-.5);
   gl_FragColor=vec4(col,1.);
  }`
 }))
 dome.renderOrder=-100;scene.add(dome)
 return (cam,t,decay,space,grade,poster)=>{
   dome.position.copy(cam.position);uniforms.time.value=t;uniforms.decay.value=decay;uniforms.space.value=space
   uniforms.grade.value.fromArray(grade||[0,0,0,0]);uniforms.poster.value=poster?1:0
 }
}
export function landscape(root){
 const V=T.Vector3,TAU=Math.PI*2,land=[],rand=rng(584934)
 const grid=new Float32Array(256*256).map(()=>rand())
 const sample=(x,y)=>grid[(x&255)*256+(y&255)]
 function noise(x,y){
    const a=Math.floor(x),b=Math.floor(y)
    const u=x-a,v=y-b,l=u*u*(3-2*u),h=v*v*(3-2*v)
    return (sample(a,b)*(1-l)+sample(a+1,b)*l)*(1-h)+(sample(a,b+1)*(1-l)+sample(a+1,b+1)*l)*h
 }
 function ridged(x,y){
    let sum=0,p=.53,z=1
    for(let octave=0;octave<7;octave++){
      const n=1-Math.abs(2*noise(x,y)-1)
      sum+=n*n*p*z
      z=Math.min(1.06,n*1.58)
      const u=x*1.51-y*1.46+19;y=x*1.46+y*1.51+34;x=u;p*=.51
    }
    return sum
 }
 for(let ridge=0;ridge<3;ridge++){
   const mesh=new T.BufferGeometry(),cols=1056,rows=29,pos=[],uv=[],colors=[],indices=[]
   const R=785-ridge*208,s=.115-ridge*.017
   for(let j=0;j<=rows;j++){
     const f=j/rows
     for(let i=0;i<=cols;i++){
       const a=i/cols*TAU
       const dir=Math.sin(a),front=-Math.cos(a)
       const radius=R*(1-f*.35)+11*noise(dir*13+ridge,front*13+ridge)
       const X=dir*radius,Z=front*radius
       const mount=ridged(.009*X+7*ridge,.009*Z)
       const lower=Math.max(0,1-f*1.16)
       const g=.27+.74*noise(2*dir+ridge,front*2)
       const w=.19+1.29*mount+.48*noise(X*.016,Z*.016)
       const Y=R*s*lower*(.46+.58*w)*(.56+.77*g)*1.09-18-f*36
       pos.push(X,Y,Z)
       uv.push(i/cols*R/11+mount*.34,Y/68+f*.49)
       const height=f*.51+ridge*.09
       colors.push(.82-height*.68,.81-height*.79,.84-height*.82)
       if(i<cols&&j<rows){
         const k=j*(cols+1)+i,l=k+cols+1
         indices.push(k,l,k+1,k+1,l,l+1)
       }
     }
   }
   mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   mesh.setIndex(indices);mesh.computeVertexNormals()
   const mat=new T.MeshStandardMaterial({vertexColors:true,map:maps.stone,normalMap:maps.stoneNormal,roughness:.97,normalScale:new T.Vector2(.87,.87),side:T.DoubleSide,fog:true})
   mat.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',`
      #ifdef USE_FOG
       float haze=1.-exp(-vFogDepth*min(.0037,.00167+.12*fogDensity));
       gl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(vec4(fogColor,1.)).rgb,haze*.89);
      #endif
     `)
   }
   // Draw only those ridges that intersect the camera frustum.
   for(let k=0;k<8;k++){
     const a=Math.floor(k*cols/8),b=Math.floor((k+1)*cols/8)
     const geo=new T.BufferGeometry(),ind=[]
     for(const [key,attr] of Object.entries(mesh.attributes))geo.setAttribute(key,attr)
     for(let j=0;j<rows;j++)for(let i=a;i<b;i++){
       const t=j*(cols+1)+i,l=t+cols+1
       ind.push(t,l,t+1,t+1,l,l+1)
     }
     geo.setIndex(ind)
     const box=new T.Box3(),pt=new T.Vector3()
     for(const i of ind)box.expandByPoint(pt.fromBufferAttribute(mesh.attributes.position,i))
     geo.boundingSphere=box.getBoundingSphere(new T.Sphere())
     root.add(new T.Mesh(geo,mat))
   }
   land.push(mat)
 }
 return land
}

