import assert from 'node:assert/strict'
import {campaignRun} from './campaign-sim.mjs'
import {browser} from './browser.mjs'
import {pathToFileURL} from 'node:url'
const {s}=campaignRun({saveSamples:true})
const b=await browser(),p=await b.newPage({viewport:{width:1440,height:900}}),errors=[]
p.setDefaultTimeout(12000)
p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.warn(m.text())}})
const url=process.env.MARS_URL||pathToFileURL(process.cwd()+'/index.html').href
const ss=async id=>{await p.waitForTimeout(300);await p.screenshot({path:'output/playwright/town-'+id+'.jpg',quality:90})}
try{
 await p.goto(url,{timeout:40000})
 for(const path of [0,1]){
  s.campaign.choices=s.campaign.choices.map(n=>(n+path)%2)
  await p.evaluate(s=>localStorage.setItem('projectMars.port7.v1',JSON.stringify(s)),s)
  await p.reload()
  await p.click('#start')
  const ticket=p.waitForEvent('download');await p.click('[data-act=ticket]')
  await (await ticket).saveAs('output/playwright/ticket-'+path+'.png')
  await p.click('[data-act=arrive]')
  await p.waitForSelector('#arrivalHUD:visible');await ss('city'+path)
  for(let n=0;n<8;n++){
    await p.keyboard.press('h');await p.keyboard.down('w')
    try{await p.waitForFunction(()=>document.querySelector('#arrivalCount').textContent.includes('新的回忆'),null,{timeout:9800})}
    finally{await p.keyboard.up('w')}
    await p.keyboard.press('e')
    await p.waitForFunction(n=>document.querySelector('#arrivalCount').textContent.includes('到访 '+n+' / 8'),n+1)
    if([0,3,5,7].includes(n))await ss('landmark'+path+'-'+n)
  }
  await p.keyboard.press('j')
  await p.waitForSelector('[data-page=result]:visible')
  assert.match(await p.innerText('#panel'),/任务报告/)
  await p.click('[data-act=title]')
  console.log('8 saved decisions visited on path',path)
 }
 assert.deepEqual(errors,[])
} catch(e){console.error(e);await ss('error');process.exitCode=1}finally{await b.close()}
