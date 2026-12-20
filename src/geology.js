import * as T from 'three'
import {maps} from './materials.js'
import soilImage from '../assets/surface/soil.webp'
import normalImage from '../assets/surface/soil-normal.webp'
import {rng} from './sky.js'

function tile(url){
 const t=new T.TextureLoader().load(url)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t
}
const loam=tile(soilImage),grain=tile(normalImage)

export function dust(){
 const mat=new T.MeshStandardMaterial({roughness:.91,metalness:.013,vertexColors:true})
 mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{soil:{value:loam},grain:{value:grain},rock:{value:maps.stone}})
   s.vertexShader='varying vec3 pos; varying vec3 norm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n pos=position;norm=normal;')
   s.fragmentShader='uniform sampler2D soil,grain,rock; varying vec3 pos; varying vec3 norm;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 base=pos.xz+pos.y*vec2(.16,.21);
    vec2 v=base*.118;
    mat2 spin=mat2(.71,.71,-.71,.71);
    float macro=texture2D(soil,spin*base*.012).r;
    float bed=texture2D(rock,base*.027+macro*.03).r;
    float a=texture2D(soil,v).r;
    float b=texture2D(soil,spin*v*2.74).r;
    vec2 dune=base*vec2(.26,3.19)+vec2(1.1,.15)*sin(base.x*.59+base.y*.95);
    float sand=sin(dune.y*2.+sin(dune.x*3.)+sin(dot(dune,vec2(.87,.21))))*.043;
    float grains=(a*.74+b*.26);
    float depth=length(vViewPosition);
    float closeup=1.-smoothstep(21.,96.,depth);
    float rust=clamp((macro-.43)*2.45+.52,.0,1.);
    float crust=clamp((1.-norm.y)*5.+smoothstep(133.,254.,length(pos.xz))+.24*bed,0.,1.);
    diffuseColor.rgb*=mix(vec3(.76,.62,.49),vec3(1.21,1.24,1.27),rust);
    float fleck=clamp(pow(max(.002,grains)*2.12,2.25),.24,2.);
    diffuseColor.rgb*=mix(.72, fleck, closeup*.78+.22)+sand*closeup;
    diffuseColor.rgb*=mix(1.,.314+bed*2.67,crust);
    diffuseColor.rgb*=mix(1.,.89+bed*.52,.53);
   `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec2 bump=texture2D(grain,v).rg*2.-1.;
    bump+=.21*(texture2D(grain,spin*v*2.74).rg*2.-1.);
    vec3 tU=normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz);
    vec3 tV=normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz);
    normal=normalize(normal+(tU*bump.x+tV*bump.y)*(.31+.5*closeup));
   `)
 }
 return mat
}

// Instanced, continuously displaced shapes with an exposed face and a broken top edge.
export function outcrop(detail=2,seed=31,mesa=false){
 const rock=new T.IcosahedronGeometry(1,detail)
 const p=rock.attributes.position
 for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const strata=Math.sin(y*18+2.31*x+.56*z+seed)*.046
    const s=1+Math.sin(x*5.4+y*3.17+seed)*.164+Math.sin(z*8.67+y*2.3+seed*.5)*.108+strata+
      Math.sin(x*28+z*34+seed)*.037
    const ang=(x,y)=>Math.sign(x)*Math.abs(x)**y
    const shoulder=mesa?1.-.21*y:1
    p.setXYZ(i,ang(x,.82)*s*shoulder,ang(y,mesa?.91:.78)*s+(mesa?.07*x:.21*x)+strata,ang(z,.82)*s*shoulder)
 }
 rock.computeVertexNormals()
 return rock
}
export function basalt(col=0xa96448){
 const mat=new T.MeshStandardMaterial({map:maps.stone,color:col,roughness:.92,normalMap:maps.stoneNormal,normalScale:new T.Vector2(.86,.86)})
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 strata;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n strata=position;')
  s.fragmentShader='varying vec3 strata;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float band=sin(52.*strata.y+5.*strata.x+3.*strata.z+sin(strata.x*5.));
    diffuseColor.rgb*=vec3(1.19,1.07,.96)*(1.68+.29*band+.59*strata.y);
    diffuseColor.rgb+=max(0.,strata.y)*vec3(.032,.016,.008);
  `)
 }
 return mat
}
export function stones(scene,hill){
 const o=new T.Object3D(),roll=rng(673)
 for(let k=0;k<4;k++){
   const count=[1250,1150,487,226][k]
   const field=new T.InstancedMesh(outcrop([1,2,4,7][k],k+3,k>=2),basalt([0xb76142,0xc48266,0xa55f46,0xc77851][k]),count)
   for(let i=0;i<count;i++){
     const theta=roll()*Math.PI*2,r=k<2?Math.sqrt(roll())*155:156+roll()*162
     const x=r*Math.sin(theta),z=r*Math.cos(theta)
     const size=k<2?.053+.38*roll()**3:k===2?.72+roll()**2*8:3.6+roll()**1.8*22
     o.position.set(x,hill(x,z)-size*.138,z)
     o.rotation.set((roll()-.5)*.24,theta+roll(),(roll()-.5)*.28)
     o.scale.set(size*(.91+roll()*.85),size*(k<2?.61:.93+roll()*.93),size)
     o.updateMatrix();field.setMatrixAt(i,o.matrix)
     field.setColorAt(i,new T.Color().setScalar(.57+roll()*.76))
   }
   // Cull the portion of the planet behind the player.
   const sets=Array.from({length:8},()=>[])
   for(let j=0;j<count;j++){
     field.getMatrixAt(j,o.matrix)
     const arr=o.matrix.elements
     sets[Math.floor((Math.atan2(arr[12],arr[14])+Math.PI)*4/Math.PI)%8].push(j)
   }
   const tint=new T.Color()
   for(const ids of sets){
     const tile=new T.InstancedMesh(field.geometry,field.material,ids.length)
     for(let j=0;j<ids.length;j++){
       field.getMatrixAt(ids[j],o.matrix);tile.setMatrixAt(j,o.matrix)
       field.getColorAt(ids[j],tint);tile.setColorAt(j,tint)
     }
     scene.add(tile)
   }
   field.dispose()
 }
}
export function shuttleValley(scene,dist,path){
 const rand=rng(655),o=new T.Object3D()
 const tall=new T.InstancedMesh(outcrop(7,55,true),basalt(0xaf8577),184)
 const near=new T.InstancedMesh(outcrop(5,29,true),basalt(0xd4784c),224)
 for(const set of [tall,near]){
   const far=set===tall
   for(let i=0;i<set.count;i++){
     const along=rand()*(dist+335)-112,side=i%2?1:-1
     const w=far?21+rand()*39:4+rand()*9
     let x=path(along)[0]+side*((far?122:34)+rand()*(far?104:57))
     const h=far?18+rand()*58:8+rand()**2*48
     o.position.set(x,-19,-along)
     o.rotation.set(0,rand()*3.14,.18*(rand()-.5))
     o.scale.set(w,h,w*(.7+rand()*.76));o.updateMatrix();set.setMatrixAt(i,o.matrix)
   }
   scene.add(set)
 }
 return i=>{
   near.visible=[1,2,4].includes(i)
   near.material.color.set(i===2?0xbfdcf3:i===4?0xda7256:0xb78b63)
   tall.material.color.set(i===2?0xe5fcff:i===3?0x658169:0xb9977a)
 }
}
