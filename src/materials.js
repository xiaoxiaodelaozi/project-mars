import * as T from 'three'
import dawnMap from '../assets/surface/dawn.webp'
import steelMap from '../assets/surface/steel.webp'
import bevelMap from '../assets/surface/bevel.webp'
import gripMap from '../assets/surface/grip.webp'
import clothMap from '../assets/surface/suit.webp'
import rockMap from '../assets/surface/cliff.webp'
import rockNormal from '../assets/surface/cliff-normal.webp'

const loader=new T.TextureLoader(),pending=[]
function read(name,url,repeat=true){
 let ready
 pending.push(new Promise(resolve=>{ready=resolve}))
 const texture=loader.load(url,ready,undefined,()=>ready(null))
 texture.wrapS=T.RepeatWrapping
 if(repeat)texture.wrapT=T.RepeatWrapping
 texture.anisotropy=4

 return texture
}
export const maps={
 sky:read('sky',dawnMap,false),
 steel:read('steel',steelMap),
 metalNormal:read('panel normal',bevelMap),
 grip:read('grip',gripMap),
 fabric:read('fabric',clothMap),
 stone:read('cliff',rockMap),
 stoneNormal:read('rock normal',rockNormal)
}
export const mapsReady=Promise.all(pending)
maps.stone.colorSpace=T.SRGBColorSpace
export const env=maps.sky
env.colorSpace=T.SRGBColorSpace
env.mapping=T.EquirectangularReflectionMapping
export function environment(scene,power=.64){
 scene.environment=env
 scene.environmentIntensity=power
 scene.environmentRotation.y=1.032
}
export function qualityScale(quality){
 const pixels=(quality==='high'?2.85:quality==='mid'?1.55:.76)*1e6
 return Math.min(devicePixelRatio,Math.sqrt(pixels/(innerWidth*innerHeight)))
}
export const finish=(mat,kind='machine')=>{
 const suit=kind==='suit',tool=kind==='tool'
 mat.customProgramCacheKey=()=>kind
 mat.onBeforeCompile=shader=>{
   shader.uniforms.dustMap={value:maps.steel}
   shader.uniforms.seamMap={value:maps.metalNormal}
   shader.uniforms.weaveMap={value:maps.fabric}
   shader.vertexShader='varying vec3 bodyP;varying vec3 bodyN;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n bodyP=position;bodyN=normal;')
   shader.fragmentShader=`
    varying vec3 bodyP;
    varying vec3 bodyN;
    uniform sampler2D dustMap;
    uniform sampler2D seamMap;
    uniform sampler2D weaveMap;
    vec3 detailTex(sampler2D tex,vec3 xyz,vec3 w){
      return texture2D(tex,xyz.zy).rgb*w.x+texture2D(tex,xyz.xz).rgb*w.y+texture2D(tex,xyz.xy).rgb*w.z;
    }
   `+shader.fragmentShader
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 ports=pow(abs(normalize(bodyN)),vec3(7.));
    ports/=max(.0001,dot(ports,vec3(1.)));
    vec3 texP=bodyP*${suit?'1.92':tool?'1.24':'.244'};
    float closeUp=1.-smoothstep(3.0,26.,length(vViewPosition));
    vec3 pat=detailTex(dustMap,texP,ports);
    float wear=dot(pat,vec3(.25,.55,.2));
    float paint=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));
    vec3 base=diffuseColor.rgb;
    float isRed=smoothstep(.13,.46,base.r-base.b);
    float suitFabric=${suit?'smoothstep(.12,.42,paint)':'0.'};
    float coat=smoothstep(.17,.7,paint);
    float scrape=smoothstep(.50,.67,wear);
    float panel=clamp((wear-.267)*1.93,-.6,.55);
    diffuseColor.rgb=mix(base,base*vec3(.87,.91,.97),coat*.62);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.26,.29),scrape*.77*(1.-suitFabric));
    diffuseColor.rgb*=max(.25,1.+panel*mix(1.49,.95,coat));
    diffuseColor.rgb*=mix(vec3(1.),vec3(.82,.72,.6),.29*(1.-smoothstep(.03,.27,wear)));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.55,.15))),.065+.08*isRed);
    diffuseColor.rgb+=vec3(.003,.004,.005);
   `).replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    metalnessFactor=mix(.63,.26,coat)+scrape*.31;
    metalnessFactor*=1.-suitFabric*.91;
    roughnessFactor=clamp(.44-panel*.49+coat*.04+suitFabric*.21,.27,.92);
    `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    if(closeUp>.001){
      vec3 bump=detailTex(seamMap,texP,ports)*2.-1.;
      vec3 weave=detailTex(weaveMap,texP*3.7,ports)*2.-1.;
      vec3 fine=mix(bump,weave,suitFabric);
      vec3 bit=normalize(cross(normal,abs(normal.y)<.9?vec3(0.,1.,0.):vec3(0.,0.,1.)));
      vec3 tan=cross(bit,normal);
      normal=normalize(normal+(tan*fine.x+bit*fine.y)*closeUp*(.53+.26*suitFabric));
      float pitted=texture2D(dustMap,(texP.xy+texP.zz)*11.27).g;
      diffuseColor.rgb*=1.+(pitted-.28)*closeUp*.78;
      roughnessFactor=clamp(roughnessFactor+(pitted-.28)*closeUp*.46,.19,.95);
    }
   `)
 }
 return mat
}
export function hardware(kind){
 return finish(new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.3}),kind)
}
export function plating(base){
 const grip=maps.grip
 grip.repeat.set(13,9)
 const mat=new T.MeshStandardMaterial({map:base,roughness:.57,metalness:.42,normalMap:grip,normalScale:new T.Vector2(.41,.41)})
 mat.onBeforeCompile=shader=>{
   shader.uniforms.scratch={value:maps.steel}
   shader.fragmentShader='uniform sampler2D scratch;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec3 sheet=texture2D(scratch,vMapUv*.83).rgb;
    float rub=texture2D(scratch,vMapUv*5.37).g;
    diffuseColor.rgb=mix(diffuseColor.rgb,sheet*sheet*.52,.36);
    diffuseColor.rgb*=clamp(sheet.g*2.7+.06+rub*.65,.26,1.48);
    float fade=1.-smoothstep(14.,38.,length(vViewPosition));
    float chipped=smoothstep(.39,.64,rub)*fade;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.18,.16,.14),chipped);
   `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=clamp(.75-rub*.91+(sheet.r-.32)*.4,.23,.89);
   `)
 }
 return mat
}
