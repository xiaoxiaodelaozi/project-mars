import * as T from 'three'
import {rng} from './sky.js'
import blue from '../assets/surface/earth.webp'
import regolith from '../assets/surface/mars.webp'

// Calibrated in display space to keep the dark side and its rim readable.
// The daytime geography comes from the Blue Marble and USGS Viking mosaics.
const surface=[blue,regolith].map(url=>{
 const a=new T.TextureLoader().load(url)
 a.wrapS=T.RepeatWrapping;a.anisotropy=4
 return a
})
const clouds=(()=>{
 const rand=rng(40102)
 const data=Uint8Array.from({length:96*96*96},()=>rand()*256)
 const v=new T.Data3DTexture(data,96,96,96)
 v.format=T.RedFormat;v.wrapS=v.wrapT=v.wrapR=T.RepeatWrapping
 v.magFilter=T.LinearFilter;v.minFilter=T.LinearMipMapLinearFilter;v.generateMipmaps=true
 v.needsUpdate=true;return v
})()
export function planets(space,rand=rng(8160)){
 const tex=new T.DataTexture(Uint8Array.from({length:65536},()=>rand()*256),256,256,T.RedFormat)
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 return function planet(red){
   const mat=new T.ShaderMaterial({
    uniforms:{clouds:{value:clouds},noise:{value:tex},red:{value:red?1:0},surface:{value:surface[Number(red)]}},
    vertexShader:`varying vec3 N;varying vec3 local;varying vec3 eye;
    void main(){
     N=normalMatrix*normal;local=normal;
     vec4 pos=modelViewMatrix*vec4(position,1.);eye=-pos.xyz;gl_Position=projectionMatrix*pos;
    }`,
    fragmentShader:`
    varying vec3 N;varying vec3 local;varying vec3 eye;
    uniform sampler2D noise,surface;
    uniform highp sampler3D clouds;
    float air(vec3 p){return texture(clouds,p/96.).r;}
    float front(vec3 v){
      mat3 m=mat3(1.68,-1.19,0.,0.,0.,2.06,-1.19,-1.68,0.);
      float f=.5*air(v);
      v=m*v+13.1;f+=.25*air(v);
      v=m*v+61.76;f+=.132*air(v);
      v=m*v+47.12;f+=.064*air(v);
      v=m*v;f+=.034*air(v);
      return f+.02*air(m*v);
    }
    uniform float red;
    float r(vec2 p){return texture2D(noise,(p+.5)/256.).x;}
    float fb(vec2 v){
      mat2 m=mat2(1.59,-1.26,1.26,1.59);
      float f=.5*r(v);
      v=m*v+13.1;f+=.25*r(v);
      v=m*v+61.76;f+=.132*r(v);
      v=m*v+47.12;f+=.064*r(v);
      v=m*v;f+=.034*r(v);
      return f+.02*r(m*v);
    }
    void main(){
      vec3 n=normalize(N),p=normalize(local),V=normalize(eye);
      vec2 uv=vec2(.514+atan(p.x,p.z)*.15915494,.5+asin(clamp(p.y,-1.,1.))*.3183099);
      vec2 gradX=dFdx(uv),gradY=dFdy(uv);
      gradX.x-=floor(gradX.x+.5);gradY.x-=floor(gradY.x+.5);
      vec3 col=textureGrad(surface,uv,gradX,gradY).rgb;
      float facing=clamp(dot(n,V),0.,1.);
      float edge=1.-facing;
      vec3 L=normalize(vec3(-.82,.54,.155));
      float lit=dot(n,L);
      float daylight=smoothstep(-.145,.24,lit);
      float sun=smoothstep(-.045,1.,lit);
      float spec=pow(max(0.,dot(reflect(-L,n),V)),65.);
      float lo=smoothstep(-.47,.27,lit);
      vec2 q=p.xz*vec2(9.,14.)+vec2(2.1,p.y*11.);
      vec3 floorColor;
      vec3 rimColor;
      if(red<.5){
        float sea=1.-smoothstep(.008,.114,col.r);
        vec3 seaColor=vec3(.014,.081,.146)+col*vec3(.53,1.,1.16)+vec3(1.,.86,.79)*spec*.64;
        col=mix(col*vec3(.88,.84,.78)+vec3(.028,.055,.088),seaColor,sea);
        // Distort the bands at several frequencies to form long, curling fronts.
        vec3 lat=p*vec3(10.,19.,10.);
        vec3 curl=vec3(front(lat*.41),front(lat*.652+65.21),front(lat*.58+137.))-.495;
        vec3 wind=lat*1.89+curl*5.82+sin(lat.y*.91+curl*3.2);
        vec3 fine=wind*1.4+front(wind)*2.45;
        float vapor=front(fine)*.84+.16*front(wind*8.13);
        vapor+=.23*(front(lat*.83)-.57)+.18*(front(wind*11.31)-.52);
        float cover=smoothstep(.461,.727,vapor)*.96;
        col*=1.-.17*smoothstep(.48,.68,front(fine+.145));
        col=mix(col,vec3(.84,.881,.92)+cover*.041,cover);
        rimColor=vec3(.148,.495,1.);
        col+=rimColor*(.064+.31*edge*edge);
        float lights=smoothstep(.686,.78,fb(q*18.1+11.7))*smoothstep(.47,.73,fb(q*2.7))*(1.-sea)*(1.-cover);
        floorColor=vec3(.004,.014,.035)+vec3(.97,.51,.15)*lights;
      }else{
        col=pow(col,vec3(.814,1.03,1.38))*vec3(1.19,.99,.91);
        col=mix(col,vec3(.84,.68,.54),smoothstep(.663,.85,fb(q*vec2(.84,2.8)))*.39);
        col+=.025*(r(q*72.)-.5);
        floorColor=vec3(.022,.013,.021);rimColor=vec3(.97,.48,.229);
      }
      col=mix(floorColor+col*.045,col*(.56+.61*pow(sun,.62)),daylight);
      col+=vec3(1.,.48,.173)*exp(-abs(lit)*14.)*.064;
      col+=rimColor*pow(edge,4.4)*(.113+.74*lo)*(1.-.33*red);
      col+=mix(vec3(.48,.79,1.),vec3(.98,.73,.52),red)*pow(edge,14.)*lo*.48;
      gl_FragColor=vec4(col,1.);
    }`
   })
   const o=new T.Mesh(new T.SphereGeometry(1,144,96),mat);space.add(o)
   return o
 }
}
