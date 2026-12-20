import {browser} from './browser.mjs'
import {pathToFileURL} from 'node:url'
import {loadSave} from '../src/sim.js'
import {campaignRun} from './campaign-sim.mjs'
import assert from 'node:assert/strict'
const url=process.env.MARS_URL||pathToFileURL(process.cwd()+'/index.html').href
const b=await browser()
const errors=[]
const tags=['zh-CN','en','ja','zh-TW']
const p=await b.newPage({viewport:{width:1366,height:768},locale:'zh-CN'})
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
const saveKey='projectMars.port7.v1'
const read=async()=>loadSave(await p.evaluate(key=>localStorage.getItem(key),saveKey))
const action=async cmd=>p.click('#panel [data-act="'+cmd+'"]')
const key=k=>p.keyboard.press(k)
const splash=async lang=>{
  await p.waitForSelector('#start:visible')
  assert.equal(await p.getAttribute('html','lang'),tags[lang])
}
async function pick(lang){
 const nav=p.waitForEvent('domcontentloaded')
 await action('locale-'+lang)
 await nav
 await splash(lang)
}
async function switchInPlay(lang){
 await key('p');await action('settings');await action('language');await pick(lang)
}
async function enOnly(selector){
 const text=await p.innerText(selector)
 assert.doesNotMatch(text,/[\u3400-\u9FFF]/)
 return text
}
try{
 p.setDefaultTimeout(15500)
 await p.goto(url,{timeout:60000})
 await splash(0)
 await p.click('#localeMenu');await pick(1)
 await enOnly('#title')
 await p.click('#start')
 await key('h');await p.keyboard.down('w')
 await p.waitForFunction(()=>document.querySelector('#waypoint span').textContent.startsWith('E  '))
 await p.keyboard.up('w');await key('e')
 await p.waitForTimeout(265)
 assert.equal((await read()).ops.stage,1)
 await enOnly('#task')
 await switchInPlay(2)
 assert.equal((await read()).ops.stage,1)
 await p.click('#start')
 await p.waitForTimeout(250)
 await switchInPlay(3)
 assert.equal((await read()).ops.stage,1)
 await p.click('#start')
 await switchInPlay(0)
 assert.equal((await read()).ops.stage,1)
 await p.click('#start')
 assert.match(await p.innerText('#task'),/接入燃料管线/)
 console.log('All four languages preserved the carried fuel cell.')
 const {regions,mail}=campaignRun({saveSamples:true})
 await switchInPlay(1)
 for(const fixture of [regions[31],mail[5]]){
   await p.evaluate(([k,s])=>{s.stamp=Date.now();localStorage.setItem(k,JSON.stringify(s))},[saveKey,fixture])
   await p.reload();await splash(1);await p.click('#start')
   assert.equal((await read()).campaign.site,fixture.campaign.site)
   await p.waitForTimeout(300)
   const text=await enOnly('#fieldInfo')
   console.log('Journal',text)
   if(fixture===regions[31]){
     assert.match(text,/Chapter 4/)
     for(const hot of ['Tab','t','j','1','2','3','4','5']){
       await key(hot);await p.waitForSelector('#panel:visible')
       await enOnly('#panel');await key(hot)
     }
     await key('p');await action('title');await splash(1)
   }else{
     await key('b');await p.waitForSelector('.decision')
     await enOnly('#panel')
     await key('2')
     assert.equal((await read()).campaign.choices[5],1)
   }
 }
 await switchInPlay(2)
 const result=await read()
 assert.equal(result.campaign.choices[5],1)
 assert.deepEqual(result.campaign.records,mail[5].campaign.records)
 console.log('Cross-language chapter choice and 48 region records OK.')
 assert.deepEqual(errors,[])
}finally{await b.close()}
