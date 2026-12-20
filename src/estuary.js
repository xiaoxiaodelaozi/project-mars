import * as T from 'three'
import {maps} from './materials.js'
import {rng} from './sky.js'

// Small choppy waves, a longer swell and a grazing reflection from the port.
export function water(parent,y,z=0,size=1300){
 const rand=rng(3029)
 const waves=new T.DataTexture(Uint8Array.from({length:65536},()=>rand()*256),256,256,T.RedFormat)
 waves.wrapS=waves.wrapT=T.RepeatWrapping;waves.needsUpdate=true
 waves.magFilter=T.LinearFilter;waves.minFilter=T.LinearMipMapLinearFilter;waves.generateMipmaps=true
 const uniforms={...T.UniformsUtils.clone(T.UniformsLib.fog),t:{value:0},night:{value:0},waves:{value:waves},sky:{value:maps.sky}}
 const material=new T.ShaderMaterial({
   fog:true,uniforms,
   vertexShader:`varying vec3 point;
    #include <fog_pars_vertex>
    void main(){
      point=(modelMatrix*vec4(position,1.)).xyz;
      vec4 mvPosition=viewMatrix*vec4(point,1.);
      gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
    }`,
   fragmentShader:`varying vec3 point;
    uniform sampler2D waves,sky;
    uniform float t,night;
    #include <fog_pars_fragment>
    float n(vec2 p){return texture2D(waves,p/256.).r;}
    float peak(vec2 p){
      vec2 wind=vec2(t*.78,-t*.18);
      return .53*n(p+wind)+.24*n(p*2.35-wind)+.14*n(p*5.5+wind*3.)+.09*n(p*10.79-wind*2.5);
    }
    void main(){
      vec3 view=normalize(point-cameraPosition);
      vec2 p=point.xz*vec2(.52,2.84);
      vec2 q=p+vec2(n(.24*p+t*.24),n(.13*p-.14*t));
      vec2 slope=(vec2(peak(q),peak(.87*q+63.))-.49);
      vec3 N=normalize(vec3(slope.x*.36,1.,slope.y*.65));
      vec3 R=reflect(view,N);
      float shine=smoothstep(.82,1.,1.+view.y);
      vec3 skyColor=texture2D(sky,vec2(.665+atan(R.x,-R.z)*.15915,.535+asin(clamp(R.y,-1.,1.))*.3183)).rgb;
      vec3 sea=mix(vec3(.089,.149,.193),vec3(.25,.404,.493),clamp(.65+slope.x+view.y,0.,1.));
      vec3 col=mix(sea,skyColor*vec3(.93,.87,.81),clamp(.19+.67*shine+slope.y*.64,0.,.91));
      vec3 dir=normalize(vec3(-.411,.131,-1.));
      float spot=max(dot(dir,R),0.);
      col+=vec3(1.,.81,.59)*pow(spot,370.)*2.7+vec3(.453,.219,.083)*pow(spot,21.);
      col=mix(col,col*vec3(.147,.239,.37),night);
      gl_FragColor=vec4(col,1.);
      #include <fog_fragment>
    }`
 })
 const mesh=new T.Mesh(new T.PlaneGeometry(size,size),material)
 mesh.rotation.x=-Math.PI/2;mesh.position.set(0,y,z)
 parent.add(mesh)
 return (time,night=0)=>{uniforms.t.value=time;uniforms.night.value=night}
}
