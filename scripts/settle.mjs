// Test player only. Uses normal construction costs and network connectivity.
import {network,buildAt,tile,recovery,deliverOre,investigate,radius,refreshCity} from '../src/colony.js'
export function blueprint(){
 const jobs=[]
 for(let n=1;n<=4;n++)for(const side of [1,-1])jobs.push([tile(0,n*side),1])
 for(const z of [0,3,-3]){
   for(let x=1;x<=4;x++)for(const d of [1,-1])jobs.push([tile(d*x,z),1])
 }
 const palette=[2,3,4,5,6,7,8,9,2,3,3,4,6,3,10,9,5,3,6,4,3,3,11,3,4,6,5,3,10,12,3,9,3,3,5,3,13,3,3,10,14,3,4,6,9]
 const plots=[]
 for(const z of [-1,1,2,-2,4,-4])for(let x=1;x<=4;x++)for(const d of [1,-1])plots.push(tile(d*x,z))
 return [...jobs,...palette.map((k,i)=>[plots[i],k])]
}
const plan=blueprint()
export function settle(s,t){
 const b=s.campaign.city
 if(b.fault>=0)recovery(s)
 if(t%8!==0)return
 if(!b.finds.includes(2)&&t>900)investigate(s,2)
 if(!b.finds.includes(4)&&t>1600)investigate(s,4)
 if(b.sorties<6&&t>120&&t%88===0)deliverOre(s,10)
 for(const [id,k] of plan){
   if(network(s).tiles.has(id))continue
   if(!buildAt(s,id,k))break
 }
 refreshCity(s)
}
