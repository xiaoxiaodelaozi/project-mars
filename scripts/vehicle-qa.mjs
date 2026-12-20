import {recorder} from './record.mjs'
import {campaignRun} from './campaign-sim.mjs'
import {loadSave} from '../src/sim.js'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
export async function vehicleQA(){
 const touch=process.argv.includes('--touch'),forceCanvas=process.argv.includes('--canvas'),portrait=process.argv.includes('--portrait')
 const lang=process.env.LANGKEY||'zh-CN',url=process.env.MARS_URL||pathToFileURL(process.cwd()+'/index.html')+'?lang='+lang
 const R=await recorder(touch?portrait?390:844:1440,touch?portrait?844:390:900,{touch,forceCanvas,url})
 const {p,cdp,key,down,up,step,shoot}=R
 const name=(touch?portrait?'portrait':'touch':'pc')+(forceCanvas?'-canvas':'')+'-'+lang
 const evidence=k=>shoot('output/playwright/'+k+'-'+name+'.jpg',92)
 const info=async()=>loadSave(JSON.stringify(await R.read()))
 const frames=async(n,dt=80)=>{while(n>0){const q=Math.min(n,12);await step(q,dt);n-=q}}
 const pos=async sel=>{const b=await p.locator(sel).last().boundingBox();assert.ok(b,'Missing '+sel);return {x:b.x+b.width/2,y:b.y+b.height/2}}
 const pad=async(pt=null)=>cdp.send('Input.dispatchTouchEvent',{type:pt?'touchStart':'touchEnd',touchPoints:pt?[pt]:[]})
 const click=async sel=>{const {x,y}=await pos(sel);if(touch)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);await step(3,74)}
 const act=async(k,id)=>{if(touch)await click('[data-act="'+id+'"]:visible');else {await key(k);await step(3,74)}}
 const press=async k=>{if(!touch)return down(k)
   const pt=await pos(k==='w'?'#stick':'[data-hold="'+k+'"]')
   if(k==='w')pt.y-=43
   await pad(pt)}
 const release=async k=>touch?pad():up(k)
 const hold=async(k,n,dt=80)=>{await press(k);await frames(n,dt);await release(k);await step(3,74)}
 const enter=async(k,id)=>{if(touch){await act('Tab','wheel');await click('[data-act="go-'+id+'"]')}else await act(k)}
 const {regions}=campaignRun({saveSamples:true})
 const start=async(i=1,prepare=()=>{})=>{const s=structuredClone(regions[i]);s.auto=false;s.ops.assisted=false;s.mode='relaxed';s.campaign.city.fault=-1;prepare(s);await R.start(s);return s}
 const fresh=async()=>{await R.start()}
 const verify=async fn=>{
   try{await fn();assert.deepEqual(R.errors,[]);console.log(name,'passed')}
   catch(err){console.log((await p.locator('body').innerText()).slice(0,600));console.error(err);await evidence('fault-'+process.argv[1].split(/[\\/]/).at(-1)).catch(()=>{});process.exitCode=1}
   finally{await R.close()}
 }
 return {...R,loadState:R.start,p,touch,forceCanvas,name,evidence,info,frames,pos,pad,click,act,press,release,hold,enter,start,verify,fresh}
}
