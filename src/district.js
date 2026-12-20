import * as T from 'three'
import {group,pipe,box,cyl,ball,batch,steel,ink,edge,silver,white,rust,gold,cream,ice,tau,black,canvas,panel,light,soft} from './art.js'
import {rng} from './sky.js'
const {sin,cos}=Math
const neon=0x7ae3d5,stripe=0xe76529,loam=0x826553,glass=0x204262
function drum(p,x,z,r,h,c,ring=stripe){
 const g=group(p,x,0,z)
 cyl(g,steel,0,.25,0,r+.23,.49,r+.07,20)
 cyl(g,c,0,h*.5,0,r,h,r,24)
 cyl(g,ring,0,h*.77,0,r+.055,h*.094,r+.055,24)
 cyl(g,steel,0,h-.12,0,r+.06,.28,r+.06,24)
 cyl(g,silver,0,h+.03,0,r,.1,r*.86,24)
 cyl(g,edge,0,h+.17,0,r*.51,.17,r*.51)
 cyl(g,ink,0,h+.3,0,r*.24,.12)
 for(let i=0;i<5;i++){
   const q=group(g);q.rotation.y=i*tau/5
   box(q,edge,0,h*.34,r,.11,h*.63,.136)
 }
 return g
}
function module(p,x,y,z,w,h,d,accent,roof=true){
 const g=group(p,x,y,z)
 box(g,ink,0,.31,0,w-.47,.59,d-.44)
 box(g,silver,0,h*.51,0,w,h-.37,d)
 box(g,accent,0,h-.43,0,w+.074,.36,d+.074)
 for(const k of [-1,1]){
    box(g,ink,0,h*.56,k*d*.5,w*.91,.89,.19)
    const n=Math.max(2,Math.round(w*.68))
    for(let i=0;i<n;i++)box(g,(i+1)%3?cream:glass,w*.847*((i+.5)/n-.5),h*.576,k*(d*.5+.11),w*.702/n,.56,.09,(i+1)%3!==0)
    for(let i=0;i<4;i++)box(g,edge,k*w/2,h*.53,d*((i+.5)/4-.5),.103,h*.64,.24)
    box(g,edge,k*w*.5,h-.22,0,.37,.38,d+.39)
 }
 box(g,white,0,h+.02,0,w+.27,.33,d+.19)
 if(roof){
   box(g,stone,0,h+.22,0,w*.79,.11,d*.74)
   box(g,silver,w*.21,h+.41,0,w*.271,.46,d*.63)
   for(let i=-2;i<3;i++)box(g,ink,w*.21,h+.641,d*i*.086,w*.191,.027,.138)
   cyl(g,edge,-w*.21,h+.47,0,.74,.52)
   cyl(g,black,-w*.21,h+.76,0,.614,.087)
   for(const k of [-1,1])box(g,silver,-w*.21,h+.83,0,1.09,.096,.17).rotation.y=k*.69
 }
 return g
}
const stone=0x53606a
function panels(p,x,z){
 const g=group(p,x,1.04,z)
 cyl(g,steel,0,-.03,0,.174,1.97)
 g.rotation.y=-.18
 const d=group(g,0,.77,0);d.rotation.x=-.99
 box(d,edge,0,0,0,4.1,2.69,.18)
 box(d,0x0d1b42,0,0,.103,3.93,2.51,.081)
 for(let i=-3;i<=3;i++){
   box(d,i%2?0x1c396a:0x294a87,i*.54,0,.162,.498,2.41,.06)
 }
 for(let i=-2;i<=2;i++)box(d,0xa7bbd0,0,i*.5,.203,3.87,.027,.018)
}
function dome(p,r,o){
 const ball=new T.Mesh(new T.SphereGeometry(r,32,14,0,tau,0,Math.PI/2),new T.MeshStandardMaterial({color:0x96dcdc,metalness:.15,transparent:true,roughness:.17,opacity:.26,depthWrite:false}))
 p.add(ball);ball.position.y=o
 for(let j=0;j<8;j++){
    const rib=group(p);rib.rotation.y=j*tau/8
    for(let a=0;a<8;a++){
       const p0=a*Math.PI/16,p1=(a+1)*Math.PI/16
       pipe(rib,silver,[sin(p0)*r,o+cos(p0)*r,0],[sin(p1)*r,o+cos(p1)*r,0],.053)
    }
 }
 for(let i=0;i<3;i++){
    const v=i*.425
    const band=new T.Mesh(new T.TorusGeometry(cos(v)*r,.059,5,32),new T.MeshStandardMaterial({color:0xeee8d8,metalness:.4,roughness:.45}))
    band.rotation.x=Math.PI/2;band.position.y=sin(v)*r+o;p.add(band)
 }
}
function mast(p,x,z,height){
 const g=group(p,x,0,z)
 for(const u of [-1,1])for(const v of [-1,1]){
   box(g,ink,u*.51,height/2,v*.51,.16,height,.16)
   for(let i=0;i<height-1.5;i+=1.6){
     pipe(g,steel,[u*.51,i,v*.51],[-u*.51,i+1.6,v*.51],.059)
   }
 }
 for(let i=0;i<=height;i+=2)box(g,i%4?rust:silver,0,i,0,1.31,.11,1.31)
 cyl(g,white,0,height+.99,0,.08,2.1,.046)
 cyl(g,0xff6033,0,height+2.07,0,.139,.24,.124,8,true)
}
function shrub(g,x,z,y,h){
 cyl(g,0x644432,x,y+h*.37,z,.12*h,h*.71,.05*h,6)
 for(let j=0;j<3;j++)cyl(g,[0x274d41,0x488052,0x7c9952][j],x,y+h*(.57+j*.16),z,h*(.36-j*.058),h*.59,.08*h,9)
}
function ecology(g,domeSize){
 const r=rng(663)
 for(let i=0;i<25;i++){
   const d=r()*(domeSize-1),a=i*tau/25
   shrub(g,d*sin(a),d*cos(a),.6,.94+r()*1.67)
 }
}
function road(g,mask){
 box(g,0x424852,0,.04,0,11.999,.13,11.999)
 for(let i=0;i<4;i++){
  const u=group(g);u.rotation.y=i*tau/4
  const link=mask&(1<<i)
  if(!link){
    const both=(mask&(1<<((i+2)%4)))===0
    const length=both?11.99:9.68
    box(u,0x7c858b,0,.132,4.81,length,.056,2.34)
    box(u,edge,0,.17,3.64,length,.088,.154)
    box(u,0xc79559,0,.113,3.39,length,.014,.092)
    for(let j=-2;j<=2;j++)box(u,steel,j*2.21,.164,4.83,.021,.008,2.28)
    for(const d of [-1,1])box(u,cream,d*3.29,.218,3.635,.71,.026,.068,true)
    if(i===1||i===2||mask===0){
       const x=i===2?2.93:-2.93
       cyl(u,ink,x,.45,5.4,.153,.62,.112,8)
       cyl(u,silver,x,1.96,5.4,.059,2.72,.046,8)
       box(u,steel,x,3.33,5.01,.15,.12,.92)
       box(u,cream,x,3.254,4.88,.132,.036,.58,true)
       box(u,stripe,x,.91,5.4,.151,.15,.15)
    }
  }else{
    for(const d of [-1,1])box(u,0xada89b,d*3.39,.115,4.84,.094,.016,2.28)
    for(let j=0;j<2;j++)box(u,0xdfd7b8,0,.114,2.19+j*2.76,.091,.014,1.49)
  }
 }
}
function foundation(g,k){
 box(g,0x4f4e4c,0,.014,0,11.48,.19,11.48)
 box(g,0x97918a,0,.13,0,10.98,.18,10.98)
 for(const d of [-1,1]){
    for(let i=-2;i<=2;i++)box(g,0x6f695e,i*1.91,.235,0,.034,.027,10.92)
    for(let i=-1;i<=1;i++)box(g,steel,i*2.47,.26,5.16*d,2.34,.12,.46)
    for(const e of [-1,1]){
      box(g,steel,d*5.23,.272,e*5.23,.67,.33,.67)
      box(g,k===9?gold:ice,d*5.23,.477,e*5.23,.43,.088,.43,true)
    }
 }
}
const cache=new Map()
export function structure(k,variation=0){
 const id=k+'-'+variation
 if(cache.has(id))return cache.get(id).clone(true)
 const g=new T.Group()
 if(k===1){road(g,variation);batch(g,false);cache.set(id,g);return g.clone(true)}
 foundation(g,k)
 const p=group(g,0,.21,0)
 if(!k){
    cyl(p,0x414853,0,.105,0,5.08,.18,5.08,12)
    cyl(p,white,0,.3,0,3.23,.43,2.97,12)
    cyl(p,ink,0,1.93,0,2.8,3.15,2.54,12)
    cyl(p,white,0,2.3,0,2.79,1.61,2.71,12)
    cyl(p,stripe,0,3.12,0,2.71,.45,2.71,12)
    cyl(p,glass,0,3.73,0,2.65,.87,2.65,12)
    cyl(p,white,0,4.6,0,2.87,.83,2.08,12)
    cyl(p,edge,0,5.21,0,.63,.61)
    mast(p,-3.93,-3.84,8.2)
    for(let i=0;i<4;i++){
       const q=group(p);q.rotation.y=i*tau/4
       box(q,ink,0,1.33,2.77,1.62,2.41,.71)
       box(q,rust,0,1.31,3.185,1.27,2.06,.166)
       box(q,ice,0,2.54,3.18,1.48,.17,.22,true)
       for(const d of [-1,1])pipe(q,silver,[d*1.46,1.24,2.04],[d*3.33,.21,3.66],.15)
    }
    const dish=group(p,0,5.51,0);dish.rotation.z=-.65
    cyl(dish,white,0,.233,0,.34,.85,1.7,20)
    cyl(dish,0x9c9f9f,0,.69,0,1.48,.072,1.52,20)
    cyl(dish,black,0,1,0,.077,1.35)
 }else if(k===2){
    for(const d of [-1,1])for(const z of [-3.13,0,3.13])panels(p,d*2.53,z)
    for(const a of [-1,1])box(p,ink,a*2.64,.22,0,.25,.29,9.15)
    box(p,white,0,.43,0,.95,.9,8.4)
    box(p,stripe,0,.92,0,.27,.09,7.8)
 }else if(k===3){
    const floors=1+variation
    for(let i=0;i<floors;i++){
       module(p,-1.41,3.09*i,-.86,5.85,3.08,6.73,i%2?edge:stripe,i===floors-1)
    }
    module(p,3.29,0,-1.56,2.59,3.67,5.69,ink)
    module(p,2.49,0,2.99,4.14,2.84,2.62,0xcc4424)
    box(p,ink,-1.37,1.28,3.32,2.68,2.47,2.3)
    box(p,stripe,-1.37,1.21,4.54,1.79,2.33,.35)
    box(p,cream,-1.37,2.57,4.54,2.88,.144,.28,true)
    for(let i=0;i<floors;i++)box(p,steel,1.19,1.34+3.11*i,-4,.33,2.91,.45)
 }else if(k===4||k===5||k===8){
    const col=k===5?0x267dc7:k===8?rust:0x329992
    module(p,-1.71,0,-1.34,4.72,3.87,5.91,col)
    for(let j=-1;j<=1;j++){
      const z=j*3.29,h=(k===8?6.1:4.03)-j*.46
      drum(p,2.95,z,1.327,h,k===8?0xaa4427:white,col)
      pipe(p,edge,[2.95,h+.48,z],[.67,h+.48,z],.12)
      pipe(p,edge,[.67,h+.48,z],[.67,.11,z],.12)
    }
    for(let j=0;j<3;j++)drum(p,-3.69+j*1.55,3.28,.703,2.61,silver,col)
    if(k===8)mast(p,-4.21,-4.38,8.1)
 }else if(k===6||k===12){
    cyl(p,steel,0,.29,0,4.85,.58,4.84,32)
    cyl(p,0x305341,0,.62,0,4.39,.082,4.39,32)
    if(k===12)ecology(p,4.16)
    else for(let i=-3;i<=3;i++){
      const n=(3.6-Math.abs(i)*.46)
      box(p,loam,i*.95,.79,0,.84,.37,n*2)
      for(let j=-2;j<=2;j++)cyl(p,(j+i)%2?0x709341:0x396337,i*.95,1,j*n*.385,.386,.64,.259,7)
    }
    dome(p,4.76,.67)
    box(p,ink,0,1.06,4.33,2.47,2.11,1.82)
    box(p,0x358c77,0,1,5.26,1.61,1.84,.16)
 }else if(k===7){
    for(let i=0;i<5;i++)cyl(p,0x403f3c,0,.044+i*.049,0,4.39-i*.56,.064,4.39-i*.56,12)
    for(const d of [-1,1]){
       for(const side of [-1,1])pipe(p,0xc5792b,[d*3.57,.09,side*3.6],[d*1.83,6.29,side*2],.27)
       box(p,gold,d*1.9,6.36,0,.53,.86,5.46)
    }
    box(p,steel,0,6.75,-.71,5.5,1.03,1.75)
    box(p,white,0,7.32,-.71,3.45,.55,1.52)
    cyl(p,silver,0,4.12,-.71,.211,4.65)
    cyl(p,stripe,0,1.98,-.71,.63,2.16,.85,9)
    module(p,-3.41,0,2.86,2.09,2.48,2.67,gold)
 }else if(k===9){
    cyl(p,ink,0,.32,0,4.7,.62,4.74,32)
    cyl(p,silver,0,.68,0,4.43,.19,4.43,32)
    cyl(p,ink,0,.81,0,3.78,.15,3.77,32)
    for(let j=0;j<20;j++){
      const a=j*tau/20
      box(p,j%5?gold:cream,sin(a)*4.19,.814,cos(a)*4.19,.682,.091,.24,true).rotation.y=a
    }
    mast(p,2.95,-2.45,12.13)
    for(let j=0;j<3;j++)box(p,steel,2.07,3.5+j*3.25,-1.62,2.7,.6,1.34).rotation.y=.63
    cyl(p,ink,0,1.56,0,1.14,1.51,1.32,24)
    cyl(p,white,0,6.81,0,1.32,9.24,1.32,24)
    cyl(p,ink,0,10.18,0,1.34,.66,1.34,24)
    cyl(p,white,0,12.78,0,1.32,2.83,.089,24)
    for(const d of [-1,1]){
       cyl(p,white,d*1.87,4.31,0,.546,6.38)
       cyl(p,rust,d*1.87,8.14,0,.546,1.31,.045)
       cyl(p,black,d*1.87,1.51,0,.576,1.1)
    }
    for(const y of [3.34,8.42])cyl(p,stripe,0,y,0,1.36,.38,1.36,24)
 }else if(k===10){
    drum(p,0,0,3.66,4.28,silver,0xf8a739)
    const crown=new T.Mesh(new T.SphereGeometry(3.48,24,18),new T.MeshStandardMaterial({color:0xbcbbaf,metalness:.42,roughness:.43}))
    p.add(crown);crown.position.y=4.34
    for(const d of [-1,1])drum(p,d*3.45,-3.37,1.02,6.35,white,gold)
    for(let j=0;j<6;j++)box(p,ink,j-2.54,.89,3.98,.81,1.71,1.15)
 }else if(k===11){
    module(p,0,0,0,7.12,4.86,7.59,steel)
    drum(p,0,0,2.31,9.58,silver,glass)
    cyl(p,edge,0,9.68,0,3.38,.73,3.97,24)
    cyl(p,glass,0,10.51,0,3.85,1.07,4.18,24)
    cyl(p,white,0,11.28,0,4.31,.54,3.04,24)
    mast(p,0,0,13.86)
    for(let j=0;j<11;j++){
       const a=j*tau/11
       box(p,cream,3.87*sin(a),10.34,3.87*cos(a),.21,.48,.24,true)
    }
 }else if(k===13||k===14){
    drum(p,0,0,3.81,5.32,white,steel)
    const n=k===14?6:3
    for(let i=0;i<n;i++){
       cyl(p,0xe0dfd3,0,7+i*4,0,2.17-i*.181,4,2.07-i*.181,12)
       cyl(p,glass,0,8+i*4,0,2.11-i*.181,.87,2.15-i*.181,12)
       cyl(p,k===14?cream:ice,0,8.41+i*4,0,2.26-i*.181,.098,2.26-i*.181,12,true)
    }
    if(k===14){
      cyl(p,steel,0,87.5,0,.189,124)
      cyl(p,white,0,29.52,0,2.4,1.26,1.1,12)
    }else{
      const ring=new T.Mesh(new T.TorusGeometry(4.26,.25,7,36),new T.MeshStandardMaterial({color:0x46d1dc,emissive:0x295962}))
      ring.rotation.x=Math.PI/2;p.add(ring);ring.position.y=15.6
      for(let j=0;j<4;j++){
       const a=j*tau/4;pipe(p,steel,[0,13,0],[4.26*sin(a),15.57,4.26*cos(a)],.17)
      }
    }
 }
 batch(g)
 cache.set(id,g)
 return g.clone(true)
}
export function shuttle(){
 const g=new T.Group()
 soft(g,ink,0,.49,0,1.73,.51,3.86,.14)
 soft(g,white,0,.99,0,1.87,1.1,4.15,.185)
 soft(g,ink,0,1.393,0,1.898,.786,4.13,.21)
 soft(g,white,0,1.75,0,1.93,.158,4.02,.066)
 soft(g,edge,-.13,1.86,-.58,1.29,.2,1.31,.076)
 for(let j=0;j<6;j++)box(g,steel,-.13,1.965,-.91+j*.151,1.04,.015,.063)
 for(const d of [-1,1]){
   for(const z of [-1.39,1.39]){
     cyl(g,black,d*.848,.36,z,.358,.297,.358,16).rotation.z=Math.PI/2
     cyl(g,edge,d*1.002,.36,z,.232,.035,.232,12).rotation.z=Math.PI/2
     cyl(g,ink,d*1.024,.36,z,.119,.043,.119,8).rotation.z=Math.PI/2
   }
   for(let j=0;j<4;j++)box(g,j===2?0x2f4754:glass,d*.947,1.39,-1.404+j*.934,.029,.497,.871)
   for(let j=0;j<3;j++)box(g,cream,d*.964,1.592,-1.16+j*.934,.013,.019,.23,true)
   box(g,stripe,d*.942,.921,0,.032,.117,3.86)
   box(g,edge,d*.95,.73,.72,.046,.067,.26)
   box(g,steel,d*.99,1.32,1.78,.22,.089,.061)
   box(g,black,d*1.097,1.33,1.78,.156,.269,.099)
   box(g,glass,0,1.36,d*2.067,1.54,.48,.026)
   box(g,edge,0,.566,d*2.04,1.68,.117,.165)
   box(g,cream,d*.607,.834,2.079,.44,.116,.042,true)
   box(g,0xef431c,d*.68,.809,-2.08,.19,.227,.051,true)
   box(g,0x80dee8,d*.512,.986,-2.081,.32,.036,.041,true)
 }
 box(g,ink,0,.799,2.076,.67,.22,.052)
 box(g,ice,0,.837,2.107,.46,.05,.018,true)
 box(g,steel,0,.769,-2.079,.47,.134,.039)
 return batch(g,false)
}
