export const stations=[
 {id:'launch',name:'发射控制',en:'LAUNCH',x:-1.12,z:-2.7,a:.29,color:'#ff692c'},
 {id:'yard',name:'工业制造',en:'FOUNDRY',x:-5.7,z:-2.55,a:.49,color:'#ffbb43'},
 {id:'mars',name:'火星基地',en:'HABITAT',x:5.7,z:-2.55,a:-.49,color:'#44efcb'},
 {id:'grid',name:'能源中枢',en:'REACTOR',x:4.46,z:6.7,a:Math.PI+.41,color:'#54c9ff'},
 ...[[-10,7.8],[10,7.8],[-10,-3.3],[10,-3.3]].map(([x,z],i)=>({id:'file'+i,name:'文明档案',x,z,a:0,color:'#ffdb8f'}))
]

export function navigation(field=false){
 const player={x:0,z:-.69,pitch:.095,yaw:0,bob:0}
 function move(dx,dz){
   const check=(x,z)=>walkable(x,z,field)
   if(check(player.x+dx,player.z))player.x+=dx
   if(check(player.x,player.z+dz))player.z+=dz
 }
 function nearby(s){
   let best=null,min=3.21
   for(const st of stations){
     if(st.id.startsWith('file')&&s.archives.includes(+st.id.slice(-1)))continue
     const x=st.x-player.x,z=st.z-player.z,d=Math.hypot(x,z)
     if(d<min&&(d<1.43||(-x*Math.sin(player.yaw)-z*Math.cos(player.yaw))>d*.32)){
       min=d;best=st
     }
   }
   return best
 }

 return {player,move,nearby}
}
export const walkable=(x,z,field=true)=>(Math.abs(x)<11.49&&z>-4.45&&z<10.47||
     field&&((Math.abs(x)<2.67&&z>=10.32&&z<18.45)||(Math.abs(x)<6.5&&z>=18.45&&z<26.5)))&&
     (!field||!((Math.abs(x-4.1)<1.22&&Math.abs(z-1.1)<.88)||(Math.abs(x-1.73)<.85&&Math.abs(z+3.8)<.79)||(Math.abs(x+8.8)<.78&&Math.abs(z-2.15)<.8)))&&
     !stations.slice(0,4).some(a=>{
     const u=x-a.x,v=z-a.z,c=Math.cos(a.a),s=Math.sin(a.a)
     return Math.abs(u*c-v*s)<1.49&&Math.abs(u*s+v*c)<1.04
   })&&![0,4].some(a=>Math.abs(Math.abs(x)-9.48)<1.38&&Math.abs(z-a)<1.06)&&!(Math.abs(Math.abs(x)-6.85)<1.12&&Math.abs(z-9.22)<1.1)

// A short route across the deck. The player still supplies every movement
// input. The path is only consulted by the compass and voluntary navigation.
export function deckPath(){
 const step=.35,nx=67,nz=90,count=nx*nz
 const grid=new Uint8Array(count),parent=new Int32Array(count),queue=new Int32Array(count)
 const worldX=i=>(i%nx-33)*step,worldZ=i=>(Math.floor(i/nx)-13)*step
 let ready=false,prior=null,cached=null,px=Infinity,pz=Infinity
 function straight(x,z,tx,tz,stop=0){
   const dx=tx-x,dz=tz-z,d=Math.hypot(dx,dz)
   for(let k=.13;k<d-stop+.06;k+=.13)if(!walkable(x+dx*k/d,z+dz*k/d,true))return false
   return true
 }
 function route(p,a,r=2.27){
   if(!a)return null
   if(prior===a&&Math.hypot(px-p.x,pz-p.z)<.29)return cached
   prior=a;px=p.x;pz=p.z
   const tx=a[3],tz=a[5]
   const endpoint={x:tx,z:tz,turn:false}
   if(straight(px,pz,tx,tz,r))return cached=endpoint
   if(!ready){
     for(let i=0;i<count;i++)grid[i]=+walkable(worldX(i),worldZ(i),true)
     ready=true
   }
   let start=-1,nearest=5
   const base=(Math.round(pz/step)+13)*nx+33+Math.round(px/step)
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
     const id=base+i*nx+j
     if(!grid[id])continue
     const d=(worldX(id)-px)**2+(worldZ(id)-pz)**2
     if(d<nearest){nearest=d;start=id}
   }
   if(start<0)return cached=endpoint
   parent.fill(-2);parent[start]=-1;queue[0]=start
   let n=1,found=-1
   for(let i=0;i<n;i++){
     const at=queue[i],x=worldX(at),z=worldZ(at)
     if((x-tx)**2+(z-tz)**2<r*r){found=at;break}
     for(const k of [1,-1,nx,-nx]){
       const next=at+k
       if(!grid[next]||parent[next]!==-2)continue
       parent[next]=at;queue[n++]=next
     }
   }
   // Follow the furthest visible waypoint. Use the original goal for aiming
   // once the final segment is clear.
   for(let at=found;at!==-1&&at!==start;at=parent[at]){
      const x=worldX(at),z=worldZ(at)
      if(straight(px,pz,x,z))return cached={x,z,turn:true}
   }
   return cached=endpoint
 }
 return route
}
