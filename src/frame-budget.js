// A shared render budget. Never change the simulation, camera or model quality.
// Ignore navigation, shader compilation and isolated pauses. Recover slowly.
export function resolutionBudget(){
 let factor=1,elapsed=0,frames=0,good=0,bad=0
 function reset(){elapsed=0;frames=0;good=bad=0}
 return {
   get factor(){return factor},
   sample(dt,enabled){
     if(!enabled){reset();const changed=factor!==1;factor=1;return changed}
     if(dt<=0||dt>.16){reset();return false}
     elapsed+=dt;frames++
     if(elapsed<1.55)return false
     const hz=frames/elapsed
     bad=hz<27?bad+1:0
     good=hz>48?good+1:0
     elapsed=0;frames=0
     const next=bad>=2?Math.max(65,Math.round(factor*100)-12)/100:good>=5?Math.min(100,Math.round(factor*100)+6)/100:factor
     if(next===factor)return false
     factor=next;reset();return true
   }
 }
}
