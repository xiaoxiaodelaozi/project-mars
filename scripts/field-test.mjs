import {browser} from './browser.mjs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await browser(),err=[]
const p=await b.newPage({viewport:{width:1440,height:900}})
p.on('pageerror',e=>{err.push(e.message);console.error(e.message)})
p.on('console',m=>{if(m.type()==='error')console.error(m.text())})
const key=k=>p.keyboard.press(k)
const pause=n=>p.waitForTimeout(n)
const shot=async k=>{await pause(210);await p.screenshot({path:'output/playwright/field-'+k+'.jpg',quality:90})}
const stage=()=>p.locator('#fieldInfo').textContent()
const walk=async (dest='E  ')=>{
 await key('h');await pause(120)
 await p.keyboard.down('w')
 try{await p.waitForFunction(prefix=>document.querySelector('#waypoint span').textContent.startsWith(prefix),dest,{timeout:4600})}
 finally{await p.keyboard.up('w')}
}
try{
 await p.goto(process.env.MARS_URL||pathToFileURL(process.cwd()+'/index.html').href)
 await p.click('#start')
 await shot('start')
 console.log(await stage())
 await walk()
 await shot('rack');await key('e')
 console.log(await stage())
 await key('h');await shot('carry')
 await walk();await key('e')
 await key('h');await pause(320)
 console.log(await stage())
 await p.mouse.down();await pause(650);await shot('lock');await pause(920);await p.mouse.up()
 console.log(await stage())
 await walk();await key('e')
 await pause(500);await key('r')
 await shot('salvage')
 console.log(await stage())
 await p.keyboard.down('ArrowRight');await pause(131);await p.keyboard.up('ArrowRight')
 await p.mouse.down();await pause(480);await shot('gun');await p.mouse.up()
 await key('r');await pause(550)
 await p.waitForFunction(()=>document.querySelector('#landed').textContent==='1',null,{timeout:16000})
 await p.waitForFunction(()=>document.querySelector('#task').innerText.includes('失联'),null,{timeout:17500})
 await key('h');await shot('rescue')
 assert.deepEqual(err,[])
 console.log('Mission OK')
}catch(e){
 console.log('error',e,await p.locator('#waypoint').textContent(),await stage());await shot('fail');process.exitCode=1
}finally{await b.close()}
