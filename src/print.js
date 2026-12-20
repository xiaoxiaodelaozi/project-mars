import * as T from 'three'
// A 4×4 ordered dither with the copper/blue palette of an old 15-bit frame buffer.
// Quantization runs in display space so glowing panels and shadows share a palette.
const raster=`
{
  vec2 a=mod(floor(gl_FragCoord.xy),4.);
  vec2 b=mod(a,2.);
  vec2 t=floor(a*.5);
  float lo=(b.x*2.+b.y*3.-4.*b.x*b.y);
  float hi=(t.x*2.+t.y*3.-4.*t.x*t.y);
  float grain=(4.*lo+hi+.5)/16.-.5;
  vec3 col=clamp(gl_FragColor.rgb,0.,1.);
  float value=dot(col,vec3(.28,.61,.11));
  col=mix(col*vec3(.86,.96,1.01)+vec3(.042,.048,.078),col*vec3(1.025,1.,.94),smoothstep(.16,.8,value));
  col=mix(col,vec3(value),.032);
  vec3 steps=vec3(23.,26.,22.);
  gl_FragColor.rgb=floor(col*steps+vec3(.5+.87*grain))/steps;
}`
let installed=false
export function installRaster(){
 if(installed)return
 installed=true
 T.ShaderChunk.dithering_fragment+=raster
}
export const retroMaterial=mat=>{
 const src=mat.fragmentShader
 const i=src.lastIndexOf('}')
 mat.fragmentShader=src.slice(0,i)+'\n'+raster+'\n'+src.slice(i)
 return mat
}
export function surface(mat){
 // Object-space texels retain the same pattern on a suit while a character walks.
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 texCoord07;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntexCoord07=position;')
  shader.fragmentShader='varying vec3 texCoord07;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 cell=floor(texCoord07*36.);
    vec3 p3=fract(cell*.1031);
    p3+=dot(p3,p3.zyx+31.32);
    float fleck=fract((p3.x+p3.y)*p3.z);
    float strength=1.-smoothstep(2.5,12.,length(vViewPosition));
    outgoingLight*=1.+strength*(floor(fleck*4.)*.034-.054);
    vec3 broad=floor(texCoord07*6.);
    float grime=fract(dot(broad,vec3(.381,.413,.727)));
    outgoingLight*=mix(.96,1.037,step(.48,grime));
    #include <opaque_fragment>
  `)
 }
}
export function pixelScale(quality,light=false){
 const height=innerHeight
 const base=light?266:quality==='low'?240:quality==='mid'?320:410
 return 1/Math.max(1,Math.round(height/base))
}
