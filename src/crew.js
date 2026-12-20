import {helmetGear,shoulderPatch,harness,insulation} from './tailor.js'
import {finishAssembly} from './art.js'
import {env} from './materials.js'
import * as T from 'three'
import {solid,group,box,cyl,pipe,soft,cable,batch,canvas,ink,black,steel,edge,ice,tau} from './art.js'

const {sin,cos,abs,pow,sign}=Math
const shell=0xe7e0ce,rubber=0x1b2939,lining=0x435367,brass=0xd4954c,stitch=0x9ea8a8
const roster=[
 [0xd9d6c8,0xb14127,0x673a2a],[0xe66a31,0xf4e7c9,0x9d3320],[0xadc5bb,0x177272,0x35595e],
 [0xe1b15f,0x404b60,0x944422],[0xdad9cf,0x415f87,0x294361],[0xb0a694,0x9f392a,0x6e392c]
]
const parts=new Map(),cache=new Map()
let contact,glass
const expo=(u,p)=>sign(u)*pow(abs(u),p)
// Body panels have non-circular cross sections, curved seams and a slight front/back bias.
function cut(parent,color,sections,power=.78,n=24){
 const key=n+'-'+power+'-'+sections.flat().join(',')
 let geo=parts.get(key)
 if(!geo){
   const vertices=[],index=[]
   for(let k=0;k<sections.length;k++){
     const [y,w,d,z=0,x=0]=sections[k]
     for(let i=0;i<n;i++){
       const u=i*tau/n
       vertices.push(x+w*expo(sin(u),power),y,z+d*expo(cos(u),power))
       if(k){
         const a=(k-1)*n+i,b=(k-1)*n+(i+1)%n
         index.push(a,b,a+n,b,b+n,a+n)
       }
     }
   }
   const top=n*(sections.length-1)
   for(let i=1;i<n-1;i++)index.push(0,i+1,i,top,top+i,top+i+1)
   geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
   geo.setIndex(index);geo.computeVertexNormals();parts.set(key,geo)
 }
 return solid(parent,geo,color,0,0,0,1,1,1,false)
}
function band(p,c,y,w,d,h=.027,z=0,round=.78){
 return cut(p,c,[[y-h*.5,w*.97,d*.97,z],[y-h*.35,w,d,z],[y+h*.35,w,d,z],[y+h*.5,w*.97,d*.97,z]],round)
}
function hinge(p,d,x,y,z,r,c=lining){
 const axis=(offset,radius,width,paint)=>{const o=cyl(p,paint,d*(x+offset),y,z,radius,width,radius,16);o.rotation.z=Math.PI*.5}
 axis(0,r,.035,rubber);axis(.021,r*.83,.022,c);axis(.032,r*.57,.009,stitch);axis(.038,r*.25,.006,ink)
}
function visor(p){
 if(!glass){
   // A continuous, cut-back spherical shield with a hand composed reflection of the port.
   const pos=[],index=[],uv=[],uN=44,vN=18
   for(let j=0;j<=vN;j++)for(let i=0;i<=uN;i++){
     const u=i/uN*2-1,v=j/vN*2-1
     const a=u*(1.23-.19*pow(abs(v),5)),b=v*(.74-.14*u*u)+.042-.013*u*u
     pos.push(.180*sin(a)*cos(b),.192*sin(b),.064+.166*cos(a)*cos(b))
     uv.push(.5+.5*u,.5+.5*v)
     if(i<uN&&j<vN){
       const m=j*(uN+1)+i
       index.push(m,m+1,m+uN+1,m+1,m+uN+2,m+uN+1)
     }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   geo.setIndex(index);geo.computeVertexNormals()
   const mat=new T.ShaderMaterial({
    uniforms:{portReflection:{value:env}},
    vertexShader:`varying vec2 cuv;varying vec3 vn;varying vec3 vd;
    void main(){cuv=uv;vec4 v=modelViewMatrix*vec4(position,1.);vn=normalize(normalMatrix*normal);vd=-v.xyz;gl_Position=projectionMatrix*v;}`,
    fragmentShader:`uniform sampler2D portReflection;varying vec2 cuv;varying vec3 vn;varying vec3 vd;
    void main(){
     vec3 N=normalize(vn),V=normalize(vd);
     vec3 R=reflect(-V,N);
     vec2 a=cuv*2.-1.;
     float rim=max(abs(a.x),abs(a.y));
     vec3 viewDir=normalize((vec4(R,0.)*viewMatrix).xyz);
     vec2 sphereUV=vec2(fract(atan(viewDir.x,-viewDir.z)*.15915494+.668),.5+asin(clamp(viewDir.y,-1.,1.))*.31831);
     vec3 reflected=texture2D(portReflection,sphereUV).rgb;
     float fres=pow(1.-max(0.,dot(N,V)),3.);
     float h=.61*R.y+.44*a.y+.067*sin(17.*a.x);
     float x=a.x-.26*R.x;
     float gantry=(step(abs(x+.48),.024)*.28+step(abs(x-.61),.042)*.2);
     float blocks=floor(4.*sin(floor(x*21.)*315.7))*.011;
     float hull=1.-smoothstep(-.016,.006,h-.04*abs(sin(x*14.))-gantry-blocks);
     vec3 col=mix(reflected*vec3(1.45,.83,.36),vec3(.04,.076,.115),.42-.3*fres);
     col=mix(col,col*.19+vec3(.015,.022,.035),hull);
     col+=vec3(.98,.46,.12)*pow(max(0.,dot(R,normalize(vec3(-.52,.294,.76)))),65.);
     col+=.04*pow(abs(sin((.31+R.y+R.x*.29)*14.)),50.);
     col+=.6*fres*vec3(.55,.75,.90);
     col=mix(col,vec3(.025,.041,.05),smoothstep(.93,.952,rim));
     col+=vec3(.35,.245,.134)*smoothstep(.983,.997,rim);
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
    }`
   })
   glass=new T.Mesh(geo,mat)
 }
 p.add(glass.clone())
}
function helmet(p,suit,accent,alt){
 const h=group(p,0,1.605,.011)
 cut(h,shell,[[-.165,.117,.131],[-.145,.158,.157],[-.103,.173,.172],[-.04,.183,.186],[.042,.184,.183],[.102,.168,.164],[.151,.132,.133],[.179,.088,.087],[.192,.029,.029]],.96,28)
 cut(h,rubber,[[-.138,.117,.095,.062],[-.11,.152,.124,.062],[-.041,.174,.14,.062],[.079,.171,.129,.062],[.13,.143,.103,.062],[.147,.111,.084,.062]],.77,28)
 for(const d of [-1,1]){
  hinge(h,d,.169,.002,.02,.064,alt)
  const cheek=group(h,d*.14,-.097,.096)
  cheek.rotation.y=d*.58
  soft(cheek,shell,0,0,0,.068,.056,.064,.018)
  box(cheek,alt,0,.002,.033,.04,.018,.006)
  box(cheek,ice,0,-.001,.037,.028,.004,.005,true)
  const ear=group(h,d*.145,.091,-.014)
  ear.rotation.z=-d*.39
  soft(ear,accent,0,.006,0,.033,.11,.077,.014)
  soft(ear,ink,d*.012,.01,0,.017,.077,.05,.008)
  for(let j=0;j<3;j++)box(ear,stitch,d*.023,-.014+j*.017,0,.007,.005,.036)
 }
 band(h,ink,-.149,.15,.158,.016,.012,1)
 band(h,accent,-.139,.153,.162,.011,.012,1)
 soft(h,shell,0,-.129,.139,.165,.045,.062,.016)
 box(h,rubber,0,-.129,.171,.088,.017,.004)
 for(let a=-3;a<=3;a++)box(h,stitch,.011*a,-.129,.174,.003,.012,.004)
 soft(h,lining,0,.136,.107,.14,.036,.066,.012).rotation.x=-.5
 soft(h,accent,0,.148,.114,.121,.015,.063,.005).rotation.x=-.5
 box(h,ice,0,.144,.145,.055,.006,.005,true)
 for(let i=-2;i<3;i++)box(h,alt,.023*i,.011,-.184,.013,.044,.009)
 helmetGear(h)
 visor(h)
 batch(h)
 return h
}
function jacket(g,suit,accent,alt,index){
 const upper=group(g,0,.928,0),p=group(upper,0,-.928,0)
 cut(p,suit,[[.817,.129,.084,-.018],[.86,.177,.119,-.015],[.94,.181,.128,.003],[1.021,.173,.11],[1.046,.186,.126],[1.074,.181,.125],[1.165,.201,.144,.008],[1.274,.216,.148,.006],[1.337,.224,.139],[1.385,.189,.119],[1.423,.125,.097]],.76,20)
 insulation(p,suit,[[1.009,.175,.116],[1.045,.193,.125],[1.103,.191,.139],[1.165,.199,.144,.005],[1.309,.209,.156],[1.377,.2,.119],[1.407,.136,.102]],.01,51,52)
 band(p,rubber,.975,.195,.141,.086)
 band(p,stitch,.985,.198,.142,.018)
 soft(p,lining,0,.973,.146,.11,.082,.034,.009)
 box(p,brass,0,.973,.169,.055,.04,.013)
 for(const d of [-1,1]){
   const pocket=group(p,d*.176,.969,.07)
   pocket.rotation.y=d*.843
   soft(p,alt,d*.105,1.191,.144,.042,.31,.023,.009).rotation.z=-d*.22
   soft(pocket,alt,0,0,0,.119,.112,.065,.018)
   soft(pocket,suit,0,.025,.031,.113,.052,.018,.006)
   box(pocket,ink,0,.005,.046,.036,.017,.009)
   const lead=group(p,d*.142,1.334,.114)
   lead.rotation.z=-d*.137;lead.rotation.y=d*.31
   soft(lead,rubber,0,0,0,.053,.149,.036,.018)
   soft(lead,accent,0,.02,.018,.037,.105,.008,.004)
   box(lead,lining,0,-.009,.027,.066,.027,.019)
   const port=group(p,d*.135,1.096,.126)
   port.rotation.y=d*.49
   for(let j=0;j<3;j++){
     const cap=cyl(port,[ink,stitch,d>0?0x236b85:0xd35929][j],0,0,.016*j,.037-.008*j,.025,.037-.008*j,12)
     cap.rotation.x=Math.PI/2
   }
   cable(p,rubber,[[d*.162,1.099,.159],[d*.203,1.038,.136],[d*.249,1.01,-.021],[d*.231,1.088,-.166],[d*.17,1.132,-.241]],.018)
   cable(p,alt,[[d*.1,1.369,-.065],[d*.22,1.398,-.101],[d*.218,1.296,-.208],[d*.175,1.235,-.241]],.023)
 }
 soft(p,lining,0,1.234,.158,.237,.186,.049,.023)
 soft(p,shell,0,1.241,.181,.214,.158,.022,.012)
 box(p,ink,0,1.254,.194,.186,.071,.011)
 box(p,ice,-.03,1.263,.201,.104,.016,.006,true)
 for(let j=0;j<4;j++)box(p,0x5d948d,-.069+.02*j,1.239,.202,.01,.012,.006,true)
 for(let j=0;j<3;j++)box(p,[0xe55527,brass,rubber][j],-.069+.039*j,1.192,.197,.027,.016,.011)
 box(p,alt,.062,1.19,.197,.048,.019,.011)
 for(let j=0;j<4;j++)band(p,[rubber,stitch,rubber,shell][j],1.392+j*.018,.164,.154,.021,0,1)
 const pack=group(p,0,1.204,-.197)
 soft(pack,rubber,0,0,0,.345,.478,.172,.034)
 soft(pack,stitch,0,.019,-.062,.352,.413,.154,.046)
 soft(pack,suit,0,.089,-.122,.32,.254,.094,.035)
 box(pack,accent,0,.103,-.173,.305,.046,.007)
 soft(pack,rubber,0,-.104,-.138,.246,.106,.031,.02)
 for(let i=-4;i<=4;i++)box(pack,lining,i*.024,-.103,-.156,.011,.072,.016)
 box(pack,ice,.04,.037,-.17,.089,.009,.008,true)
 for(const d of [-1,1]){
  cyl(pack,lining,d*.169,-.044,-.041,.044,.328)
  for(const h of [-.182,.062])cyl(pack,accent,d*.169,h,-.041,.047,.04)
  soft(pack,rubber,d*.086,-.195,-.08,.125,.057,.14,.017)
 }
 if(index===1||index===4){
   cyl(pack,ink,.133,.264,.014,.022,.13)
   cyl(pack,steel,.133,.382,.014,.008,.173)
   cyl(pack,0xff532f,.133,.47,.014,.011,.023,.011,10,true)
 }
 harness(p)
 batch(p)
 helmet(p,suit,accent,alt).name='helmet'
 upper.name='trunk'
 return upper
}
function arm(p,d,suit,accent,alt){
 const a=group(p,d*.244,1.317-.928,.001);a.name='arm'+d
 cut(a,suit,[[-.277,.071,.077],[-.244,.083,.083],[-.223,.076,.077],[-.195,.087,.087],[-.16,.082,.088],[-.12,.092,.093],[-.074,.091,.099],[-.018,.101,.116],[.017,.101,.11],[.057,.092,.088],[.082,.061,.061],[.093,.035,.038]],.9)
 insulation(a,suit,[[-.25,.078,.08],[-.224,.083,.085],[-.19,.087,.093],[-.155,.091,.091],[-.125,.086,.096],[-.08,.1,.103],[-.044,.104,.113],[.023,.103,.115],[.06,.087,.095],[.093,.039,.043]],.009,47)
 band(a,accent,-.095,.11,.119,.033)
 band(a,alt,-.128,.101,.109,.009)
 const badge=group(a,d*.106,.002,.014)
 badge.rotation.z=d*.18
 soft(badge,alt,0,0,0,.027,.117,.142,.012)
 soft(badge,rubber,d*.015,.009,0,.015,.078,.104,.007)
 shoulderPatch(badge,d)
 for(let i=0;i<4;i++)band(a,i%2?lining:rubber,-.254-i*.019,.079,.08,.024)
 hinge(a,d,.063,-.293,0,.041)
 batch(a)
 const e=group(a,0,-.288,0);e.name='elbow'+d
 cut(e,suit,[[-.276,.058,.059],[-.224,.064,.064],[-.188,.066,.068],[-.173,.072,.069],[-.156,.065,.064],[-.118,.079,.077],[-.09,.073,.081],[-.065,.081,.081],[-.028,.068,.074],[.002,.061,.061]])
 insulation(e,suit,[[-.219,.067,.068],[-.177,.072,.076],[-.135,.076,.081],[-.092,.081,.082],[-.03,.076,.076]],.006,33,36)
 for(let i=0;i<4;i++)band(e,[rubber,accent,lining,rubber][i],-.213-.018*i,.073,.072,.021)
 soft(e,lining,d*.074,-.114,.003,.037,.123,.098,.012)
 soft(e,alt,d*.092,-.114,.003,.008,.095,.061,.004)
 if(d===1)box(e,ice,d*.099,-.092,.005,.005,.028,.034,true)
 const hand=group(e,0,-.268,.003)
 cut(hand,rubber,[[-.126,.041,.046,.012],[-.083,.051,.068,.01],[-.037,.049,.059],[0,.049,.051]])
 soft(hand,lining,.04*d,-.066,.012,.037,.092,.098,.016)
 soft(hand,alt,.057*d,-.048,.012,.011,.029,.069,.005)
 for(let j=0;j<4;j++)soft(hand,black,0,-.112+.007*Math.abs(j-1),.04-.027*j,.072,.082-.004*j,.028,.013).rotation.z=-d*.32
 soft(hand,ink,-d*.039,-.059,.054,.039,.097,.046,.017).rotation.x=-.32
 batch(e)
}
function leg(p,d,suit,accent,alt){
 const thigh=group(p,d*.102,.883,-.008);thigh.name='leg'+d
 cut(thigh,suit,[[-.367,.084,.085,.013],[-.329,.099,.104,.011],[-.304,.093,.094],[-.281,.106,.109],[-.252,.094,.103],[-.226,.108,.114],[-.136,.105,.125],[-.058,.107,.122],[.009,.106,.102],[.047,.089,.087]],.84)
 insulation(thigh,suit,[[-.351,.096,.097,.009],[-.301,.099,.113],[-.247,.106,.111],[-.143,.107,.121],[-.08,.111,.126],[-.013,.103,.109]],.009,38,32)
 band(thigh,alt,-.147,.107,.125,.031)
 soft(thigh,lining,d*.097,-.172,.005,.053,.167,.164,.025)
 soft(thigh,suit,d*.121,-.155,.005,.025,.117,.145,.012)
 soft(thigh,accent,d*.125,-.127,.005,.018,.034,.154,.008)
 for(let i=0;i<4;i++)band(thigh,i%2?lining:rubber,-.355-.018*i,.094,.098,.022,.007)
 batch(thigh)
 const knee=group(thigh,0,-.389,.013);knee.name='knee'+d
 cut(knee,suit,[[-.351,.069,.076],[-.303,.081,.081],[-.243,.079,.078],[-.223,.086,.089],[-.207,.079,.088],[-.176,.089,.095],[-.141,.083,.099,-.006],[-.088,.093,.107,-.008],[-.043,.086,.091],[.01,.076,.081]],.83)
 insulation(knee,suit,[[-.315,.088,.087],[-.265,.089,.094],[-.18,.089,.101,-.008],[-.098,.096,.105,-.011],[-.04,.09,.089]],.007,34,34)
 hinge(knee,d,.079,-.029,0,.044)
 soft(knee,rubber,0,-.028,.088,.159,.164,.063,.028)
 soft(knee,alt,0,-.018,.115,.129,.113,.046,.022)
 box(knee,accent,0,-.052,.139,.095,.011,.004)
 for(let i=0;i<3;i++)band(knee,[lining,accent,rubber][i],-.268-.028*i,.091,.094,.029)
 batch(knee)
 const boot=group(knee,0,-.377,0);boot.name='foot'+d
 cut(boot,rubber,[[-.108,.088,.149,.05],[-.072,.09,.151,.052],[-.023,.085,.14,.047],[.009,.086,.12,.029],[.047,.086,.093]],.62)
 band(boot,black,-.102,.092,.155,.03,.048,.51)
 band(boot,stitch,-.083,.091,.154,.011,.049,.53)
 for(let i=0;i<3;i++)box(boot,lining,0,-.005-i*.012,.117+.022*i,.116,.016,.022)
 soft(boot,alt,0,-.056,.174,.142,.05,.049,.016)
 batch(boot)
}
function model(which){
 if(!cache.has(which)){
   const root=new T.Group(),suit=roster[which]
   const torso=jacket(root,...suit,which)
   for(const d of [-1,1]){
     arm(torso,d,...suit)
     leg(root,d,...suit)
   }
   finishAssembly(root,'suit')
   cache.set(which,root)
 }
 return cache.get(which).clone(true)
}
export function person(p,index=0){
 const g=group(p),body=model(index%roster.length)
 g.add(body)
 // Contact planes provide stable shadows for moving crowds.
 body.traverse(o=>{if(o.isMesh)o.castShadow=false})
 if(!contact){
   const tex=canvas(128,128,ctx=>{
     const a=ctx.createRadialGradient(64,64,0,64,64,64)
     a.addColorStop(0,'rgba(4,10,21,.83)');a.addColorStop(.38,'rgba(4,10,21,.47)');a.addColorStop(1,'rgba(5,11,22,0)')
     ctx.fillStyle=a;ctx.fillRect(0,0,128,128)
   })
   contact=new T.Mesh(new T.PlaneGeometry(.92,1.36),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}))
   contact.rotation.x=-Math.PI/2;contact.position.set(0,.018,-.053)
 }
 g.add(contact.clone())
 const get=name=>body.getObjectByName(name)
 const trunk=get('trunk'),head=get('helmet')
 const sides=[-1,1].map(d=>({d,arm:get('arm'+d),elbow:get('elbow'+d),leg:get('leg'+d),knee:get('knee'+d),ankle:get('foot'+d)}))
 function pose(t,sit=false,signal=false,pace=1,look=0){
   const idle=sin(t*.54+index),step=sin(t)
   const walk=sit?0:pace
   body.position.set(.021*step*walk,sit?-.385:-.019+.015*cos(2*t)*walk,0)
   trunk.rotation.set((sit?.13:.038*walk)+.014*idle,-.093*step*walk+.06*look,.026*step*walk+.015*idle,'YXZ')
   head.rotation.set(-.03+.032*idle+(signal?-.16:0),.11*sin(t*.41+index)+look,.043*idle)
   for(const {d,arm,elbow,leg,knee,ankle} of sides){
     const phase=d*step,kick=d*cos(t),swing=walk*phase
     const flex=Math.max(0,kick),lift=walk*(.135+.61*flex)
     leg.rotation.set(sit?-1.43:-.05+.34*swing-.51*lift,.029*d,(sit?.08:.032)*d,'YXZ')
     knee.rotation.x=sit?1.36:.08+lift
     ankle.rotation.set(sit?.08:-.026-.24*swing-.18*lift,d*.09,0)
     if(signal&&d>0){
       arm.rotation.set(-.28,0,2.33+.14*cos(t))
       elbow.rotation.set(-.24,.05,.76+.47*sin(t*1.6))
     }else{
       arm.rotation.set(sit?-.36:.12-.32*swing+.022*idle,d*.045,d*(.153+.018*idle))
       elbow.rotation.set(sit?-.89:-.255-.24*Math.max(0,swing)-.035*idle,d*.04,-d*.071)
     }
   }
 }
 pose(0,false,false,0)
 return {g,pose,head,body,arms:sides}
}
