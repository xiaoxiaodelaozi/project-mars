import {browser} from './browser.mjs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {campaignRun} from './campaign-sim.mjs'
import {loadSave} from '../src/sim.js'
import {reassign,points} from '../src/campaign.js'
const data=campaignRun({saveSamples:true})
const b=await browser(),errs=[],p=await b.newPage({viewport:{width:1440,height:900}})
p.setDefaultTimeout(12000)
p.on('pageerror',e=>{errs.push(e.message);console.error(e)})
p.on('console',m=>{if(m.type()==='error'){errs.push(m.text());console.error(m.text())}})
const url=process.env.MARS_URL||pathToFileURL(process.cwd()+'/index.html').href
const wait=n=>p.waitForTimeout(n)
const ss=async key=>{await wait(230);await p.screenshot({path:'output/playwright/demo-'+key+'.jpg',quality:91})}
const key=k=>p.keyboard.press(k)
const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('projectMars.port7.v1')))
async function run(state){
 const valid=loadSave(JSON.stringify(state))
 await p.evaluate(s=>{s.stamp=Date.now();localStorage.setItem('projectMars.port7.v1',JSON.stringify(s))},valid)
 await p.goto(url,{timeout:55000});await p.click('#start');await wait(500)
}
const driveTo=async selector=>{
 await key('h');await wait(130)
 await p.keyboard.down('w')
 try{await p.waitForSelector(selector,{timeout:13000})}
 finally{await p.keyboard.up('w')}
}
try{
 await p.goto(url,{timeout:65000})
 const r=data.regions[1]
 await run(r)
 await ss('mid');await key('l');await p.waitForSelector('#evaHUD:visible');await ss('space')
 await driveTo('#evaAction.near')
 await ss('pod');await key('e');await wait(420)
 await driveTo('#evaAction.near')
 await ss('station');await key('e');await wait(380)
 await key('l');assert.equal((await save()).campaign.evac,r.campaign.evac+1)
 console.log('Capsule returned')
 await key('m');await p.waitForSelector('#truckHUD:visible');await ss('mars')
 await p.keyboard.down('w')
 try{
   await p.waitForFunction(()=>Number(document.querySelector('#sampleCount').textContent.match(/[0-9]+/)[0])>=2,null,{timeout:7500})
   await ss('road')
   await p.waitForFunction(()=>document.querySelector('#toast').textContent.includes('送达'),null,{timeout:14000})
 }finally{await p.keyboard.up('w')}
 await key('m')
 assert.ok((await save()).campaign.rover>r.campaign.rover)
 console.log('Mars delivery complete')
 await key('j');await ss('journal')
 assert.match(await p.innerText('#panel'),/心愿/)
 await key('j');await wait(420);await key('t');await ss('talents')
 assert.equal(await p.locator('.talent').count(),24)
 await p.click('[data-act=respec]')
 await p.click('[data-act=learn-0]');assert.equal((await save()).campaign.talents[0],1)
 await key('t');await wait(460)
 await key('p')
 console.log('Talent, respec, journal passed. Available points',points(r.campaign))
 await p.reload();await run(data.mail[0])
 await key('b');await ss('letter')
 assert.equal(await p.locator('.decision').count(),2)
 await key('2');await wait(300)
 assert.deepEqual((await save()).campaign.choices,[1])
 await key('p');await p.reload()
 await run(data.beforeEnd);await ss('end');await key('e')
 await p.waitForSelector('#cinema:visible');await wait(9000);await ss('last')
 await p.waitForSelector('#panel .finalLetter',{timeout:15000});await ss('letter-end')
 assert.equal((await save()).ending,'safe')
 console.log('Personalized final letter received')
 assert.deepEqual(errs,[])
} catch(e){
 console.error(e)
 console.log(await p.evaluate(()=>[document.body.className,document.querySelector('#evaTitle').innerText,document.querySelector('#sampleCount').innerText,document.querySelector('#carMessage').innerText,document.querySelector('#toast').innerText]))
 await ss('failure');process.exitCode=1
}finally{await b.close()}
