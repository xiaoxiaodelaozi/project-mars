// Verify the published game, without reading a player's browser profile.
import {browser} from './browser.mjs'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const url=process.env.MARS_URL
assert.ok(url&&/\/(?:play|lite)\.html$/.test(new URL(url).pathname),'Set MARS_URL to a play.html or lite.html game entry')
const b=await browser()
const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:844,height:390},deviceScaleFactor:1.5})
const hash=x=>createHash('sha256').update(x).digest('hex')
const errors=[],bundle=[],logs=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('request',q=>{if(q.url().startsWith(new URL('index.html',url).href))bundle.push(q.url())})
p.setDefaultTimeout(240000)
const dir='output/playwright/entry/'
fs.mkdirSync(dir,{recursive:true})
const startTime=Date.now()
try{
 const go=async(entry=url)=>{
   const boot=Date.now()
   const result=await p.goto(entry,{waitUntil:'domcontentloaded',timeout:70000})
   assert.equal(result.status(),200)
   const first=Date.now()-boot
   assert.equal(hash(await result.body()),hash(fs.readFileSync('play.html')))
   await p.waitForFunction(()=>document.querySelector('#start')?.offsetHeight>0||document.querySelector('#again')?.offsetHeight>0,null,{polling:55})
   if(await p.isVisible('#again'))throw Error(await p.innerText('#port'))
   const elapsed=Date.now()-boot
   const touch=await p.evaluate(()=>({lang:document.documentElement.lang,buttons:document.body.className,has3D:!document.body.classList.contains('lite')}))
   console.log('Entry',first,'ms, menu',elapsed,'ms, requests',bundle.length,touch)
   assert.ok(touch.has3D&&touch.buttons.includes('touch'))
   logs.push({entry,first,elapsed,bundle:bundle.length,touch})
 }
 await go()
 assert.equal(bundle.length,1)
 const cached=await p.evaluate(async()=>{
   const name=(await caches.keys()).find(n=>n.startsWith('project-mars-'))
   if(!name)return null
   const hit=await caches.open(name)
   const all=await hit.keys()
   if(all.length!==1)return null
   const copy=await (await hit.match(all[0])).arrayBuffer()
   return [copy.byteLength,Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',copy)),x=>x.toString(16).padStart(2,'0')).join('')]
 })
 assert.deepEqual(cached,[fs.statSync('index.html').size,hash(fs.readFileSync('index.html'))])
 await p.tap('#start');await p.waitForSelector('#hud:visible')
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('projectMars.port7.v1'))?.campaign?.site===0)
 await p.screenshot({path:dir+'live-first.jpg',quality:93})
 await p.setViewportSize({width:390,height:844})
 const alternate=new URL(url)
 alternate.pathname=alternate.pathname.replace(/\/(play|lite)\.html$/,(_,n)=>n==='play'?'/lite.html':'/play.html')
 await go(alternate.href)
 assert.equal(bundle.length,1,'Switching game URL requested a fresh copy')
 assert.ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('projectMars.port7.v1'))?.campaign?.site===0))
 console.log('Cross-entry save verified',url,alternate.href)
 await p.tap('#start');await p.waitForSelector('#hud:visible')
 await p.screenshot({path:dir+'live-resume.jpg',quality:93})
 assert.deepEqual(errors,[])
 console.log('Shared build, mobile launch, saved progress and cached replay passed in',Date.now()-startTime,'ms')
 fs.writeFileSync(dir+'published.json',JSON.stringify({build:cached[1],runs:logs},null,2))
} finally{await b.close()}
