import {recorder} from './record.mjs'
import {campaignRun} from './campaign-sim.mjs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const R=await recorder(Number(process.env.WIDTH||1440),Number(process.env.HEIGHT||900))
const {p,key,fast,down,up,close,errors}=R
const prefix=process.env.PREFIX||'v3'
const ss=async name=>{await fast(.44);await p.waitForTimeout(225);await R.shoot('output/playwright/'+prefix+'-'+name+'.jpg',90)}
try{
 await p.goto(pathToFileURL(process.cwd()+'/index.html').href)
 if(process.env.LANGKEY){await p.evaluate(l=>localStorage.setItem('mars.locale',l),process.env.LANGKEY);await p.reload()}
 await ss('title')
 if(!process.argv.includes('--short')){
  await key('Enter');await ss('field')
  await key('Tab');await ss('dial')
  await key('Tab');await key('2');await ss('industry')
  const data=campaignRun({saveSamples:true})
  const s=data.regions[19]
  await R.start(s);await ss('mid')
  await key('i');await ss('details');await key('i')
  await key('j');await ss('journal')
  await key('j');await key('t');await ss('tree')
  await R.start(data.mail[2]);await key('b');await ss('letter')
  s.ops.jobWait=0;s.ops.jobs=0;s.ops.battery=false
  await R.start(s);await key('h');await down('w');await fast(5.62);await up('w');await key('h')
  await ss('crew')
  await key('k');await ss('train')
 }
 assert.deepEqual(errors,[])
}finally{await close()}
