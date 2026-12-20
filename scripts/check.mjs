import {touchPrologue,touchTerminal} from './touch-steps.mjs'
import {browser} from './browser.mjs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const url=process.env.MARS_URL||pathToFileURL(process.cwd()+'/index.html').href
const b=await browser(),err=[]
try{
 for(const [name,width,height,touch] of [['pc',1440,900,false],['phone',390,844,true],['wide',844,390,true]]){
  if(process.argv[2]&&process.argv[2]!==name)continue
  const p=await b.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
  p.on('pageerror',e=>{err.push(e.stack);console.error(e.message)})
  p.on('console',m=>{if(m.type()==='error')err.push(m.text())})
  p.setDefaultTimeout(14500)
  const shot=async key=>{await p.waitForTimeout(330);await p.screenshot({path:'output/playwright/'+name+'-'+key+'.jpg',quality:92})}
  await p.goto(url,{timeout:80000,waitUntil:'domcontentloaded'})
  await p.waitForTimeout(1100)
  await shot('title')
  if(err.length)throw Error(err.join())
  await p.click('#start')
  await p.waitForTimeout(300)
  await shot('play')
  if(touch)await touchPrologue(p)
  else {
   const walk=async ()=>{
    await p.keyboard.press('h');await p.keyboard.down('w')
    try{await p.waitForFunction(()=>document.querySelector('#waypoint span').textContent.startsWith('E  '))}
    finally{await p.keyboard.up('w')}
    await p.keyboard.press('e')
   }
   await walk()
   await p.waitForFunction(()=>document.querySelector('#task').textContent.includes('接入燃料'))
   await walk()
   await p.keyboard.press('h');await p.keyboard.down('Space')
   await p.waitForFunction(()=>document.querySelector('#task').textContent.includes('首航点火'));await p.keyboard.up('Space')
   await p.keyboard.press('r');await p.keyboard.press('e')
   if(await p.evaluate(()=>!!document.pointerLockElement))await p.keyboard.press('q')
  }
  await p.waitForTimeout(1420);await shot('fire')
  assert.equal(await p.textContent('#leftCount'),'8,199,999,999')
  if(touch)await touchTerminal(p,'yard');else await p.keyboard.press('2');await shot('yard')
  await p.waitForFunction(()=>!document.querySelector('[data-act="buy-0"]').disabled,null,{timeout:15500})
  await p.click('[data-act="buy-0"]')
  assert.match(await p.innerText('#panel'),/LV.1/)
  if(name==='pc'){
   await p.click('#panel [data-act=launch]');await shot('launch')
   await p.keyboard.press('Escape')
   await p.waitForFunction(()=>document.querySelector('#landed').innerText==='1',null,{timeout:15000})
   await p.keyboard.press('1')
   if(!await p.locator('#panel').innerText().then(t=>t.includes('「晨星号」')))await p.waitForFunction(()=>document.querySelector('#panel').textContent.includes('「晨星号」'),null,{timeout:22000})
   await p.keyboard.press('Escape')
   await p.keyboard.press('p')
   await p.click('#panel [data-act=settings]');await shot('settings')
   await p.reload();await p.waitForSelector('#title:visible');assert.equal(await p.innerText('#start span'),'继续撤离')
   await p.click('#start');assert.equal(await p.textContent('#landed'),'1')
   await p.keyboard.press('4');await p.click('[data-act=tune]')
   await p.waitForFunction(()=>{const el=document.querySelector('.tuner b');return el&&parseFloat(el.style.left)>42&&parseFloat(el.style.left)<55})
   await p.keyboard.press('Space');await p.waitForTimeout(200)
   console.log('tuner',await p.innerText('#toast'))
   await p.keyboard.press('Escape');await p.waitForTimeout(300)
  }
  console.log(name,await p.evaluate(()=>[document.querySelector('#leftCount').textContent,document.querySelector('#landed').textContent,document.body.scrollWidth,document.body.scrollHeight]))
  await p.close()
 }
 assert.deepEqual(err,[])
}finally{if(err.length)console.log(err);await b.close()}
