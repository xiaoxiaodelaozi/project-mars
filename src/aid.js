// Priority boarding never creates passengers. Rescue work advances the
// release of a district's existing list, up to its own boundary.
export const reliefRecord=()=>({floor:0,picked:0,shipped:0,trips:0,buses:0,packages:0,grade:0,last:0,best:0,clean:0})
export function validAid(a){
 if(!a||!Object.keys(reliefRecord()).every(k=>Number.isSafeInteger(a[k])&&a[k]>=0&&a[k]<=8200000000))return false
 return a.floor<=8199999998&&a.shipped<=a.picked&&a.picked<=a.floor&&a.buses<=a.trips&&a.packages<=a.trips*6&&a.clean<=a.trips&&a.best<=3&&a.grade<=3*a.trips&&a.grade>=a.trips&&a.last<=a.picked
}
export function releaseGroup(s,before,limit,ratio){
 const a=s.campaign.aid,amount=Math.max(0,Math.min(limit-before,Math.ceil(ratio)))
 if(!amount)return 0
 a.floor=before+amount
 a.picked+=amount
 return amount
}
export function boardGroup(s,n){
 const a=s.campaign?.aid
 if(!a)return 0
 const count=Math.min(n,a.picked-a.shipped)
 a.shipped+=count;return count
}
export const pilotRecord=()=>({flights:0,ignited:0,corrected:0,handoffs:0,perfect:0,extra:0})
export function validPilot(a){
 if(!a||!Object.keys(pilotRecord()).every(k=>Number.isSafeInteger(a[k])&&a[k]>=0&&a[k]<=8200000000))return false
 return a.perfect<=Math.min(a.ignited,a.corrected,a.handoffs)&&Math.max(a.ignited,a.corrected,a.handoffs)<=a.flights
}
