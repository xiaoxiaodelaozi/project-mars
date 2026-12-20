// Exercise real streamed responses, including a socket interruption, refused
// storage, a truncated file, a stale file and successful same-origin reuse.
import assert from 'node:assert/strict'
import {once} from 'node:events'
import http from 'node:http'
import fs from 'node:fs'
import {browser} from './browser.mjs'
import {unzipSync} from 'fflate'
const dir='output/playwright/entry/'
fs.mkdirSync(dir,{recursive:true})
const game=fs.readFileSync('index.html')
const entry=fs.readFileSync('play.html')
const distribution=unzipSync(fs.readFileSync('release/Project-Mars-web.zip'))
assert.ok(game.equals(distribution['index.html']))
for(const name of ['play.html','lite.html'])assert.ok(entry.equals(distribution[name]))
let mode='stream',requests=0,gate=()=>{}
const server=http.createServer((q,res)=>{
 const target=q.url.split('?')[0]
 const common={'content-type':'text/html; charset=utf-8','cache-control':'no-store'}
 if(target==='/demo/play.html'||target==='/demo/lite.html'){
   res.writeHead(200,common)
   res.end(Buffer.from(distribution[target.split('/').at(-1)]))
   return
 }
 if(target==='/demo/index.html'){
   requests++
   const behavior=mode
   if(behavior==='off'){res.writeHead(503,common);res.end('Offline');return}
   if(behavior==='stale'){
     const older=Buffer.from(game)
     older[1]^=1
     res.writeHead(200,common);res.end(older);return
   }
   if(behavior==='truncated'){
     res.writeHead(200,common);res.end(game.subarray(0,45000));return
   }
   res.writeHead(200,common)
   if(behavior==='stream'){
     res.write(game.subarray(0,1000000))
     gate=()=>res.end(game.subarray(1000000))
   }else if(behavior==='disconnect'){
     res.write(game.subarray(0,180000))
     setTimeout(()=>res.destroy(),180)
   }else res.end(game)
   return
 }
 if(target==='/favicon.ico'){res.writeHead(204);res.end();return}
 res.writeHead(404);res.end()
})
server.listen(0,'127.0.0.1')
await once(server,'listening')
const host='http://127.0.0.1:'+server.address().port+'/demo/'
const b=await browser()
const errors=[]
const watch=p=>{
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 p.setDefaultTimeout(65000)
 return p
}
async function load(p,lang='zh-CN',lite=false){
 await p.goto(host+'play.html'+(lite?'?lite=1&lang='+lang:'?lang='+lang),{waitUntil:'domcontentloaded'})
}
async function title(p,lang='zh-CN'){
 await p.waitForSelector('#start:visible')
 assert.equal(await p.getAttribute('html','lang'),lang)
 assert.ok(!await p.isVisible('#port'))
}
const screen=async(p,k)=>p.screenshot({path:dir+k+'.jpg',quality:91})
const retry=async(p,k)=>{
 await p.waitForSelector('#again:visible')
 assert.equal(await p.locator('#world').count(),0)
 assert.equal(await p.getAttribute('#direct','href'),host+'index.html?lang=en&lite=1')
 if(k)await screen(p,k)
}
try{
 const p=watch(await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true}))
 const begin=Date.now()
 await load(p)
 await p.waitForFunction(()=>document.getElementById('meter').value>.2)
 assert.equal(await p.textContent('#amt'),'24%')
 console.log('First 1,000,000 bytes displayed in',Date.now()-begin,'ms of local streaming')
 assert.equal(await p.evaluate(()=>window.innerWidth>=document.documentElement.scrollWidth),true)
 await screen(p,'stream-phone')
 await p.setViewportSize({width:844,height:390})
 await screen(p,'stream-wide')
 await p.setViewportSize({width:1366,height:768})
 await screen(p,'stream-desktop')
 await p.setViewportSize({width:390,height:844})
 gate()
 await title(p)
 assert.equal(requests,1)
 assert.ok(await p.locator('body.touch:not(.lite)').count())
 await p.tap('#start')
 await p.waitForSelector('#hud:visible')
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('projectMars.port7.v1'))?.campaign?.site===0)
 await screen(p,'touch-game')
 mode='off'
 await p.goto(host+'lite.html?v=7646d1b4809b',{waitUntil:'domcontentloaded'})
 await title(p)
 assert.equal(await p.innerText('#start span'),'继续撤离')
 assert.ok(await p.locator('body.touch:not(.lite)').count())
 console.log('Legacy phone URL reused the verified game and save with the main download offline')
 await p.tap('#start');await p.waitForSelector('#hud:visible')
 assert.equal(requests,1,'cache should avoid any game downloads on replay')
 await load(p,'ja',true)
 await title(p,'ja')
 assert.equal(requests,1)
 assert.ok(await p.locator('body.touch.lite').count())
 const cached=await p.evaluate(async()=>{
    const c=await caches.open((await caches.keys()).find(s=>s.startsWith('project-mars-')))
    const keys=await c.keys()
    const copy=await (await c.match(keys[0])).arrayBuffer()
    new Uint8Array(copy)[300]^=1
    await c.put(keys[0],new Response(copy))
    return [copy.byteLength,keys.length]
 })
 assert.deepEqual(cached,[game.length,1])
 mode='online'
 await load(p,'zh-TW',true)
 await title(p,'zh-TW')
 assert.equal(requests,2)
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('projectMars.port7.v1')).campaign.site),0)
 console.log('Cached replay, controls, languages, compatibility renderer, corrupt cache recovery and save OK')
 await p.close()
 const pd=watch(await b.newPage({viewport:{width:1280,height:720}}))
 await pd.addInitScript(()=>{
   Object.defineProperty(window,'caches',{get(){throw new Error('storage unavailable')}})
 })
 mode='disconnect'
 await load(pd,'en',true)
 await retry(pd,'interrupted')
 mode='truncated'
 await pd.click('#again')
 await retry(pd)
 assert.ok((await pd.textContent('#hint')).includes('verify'))
 mode='stale'
 await pd.click('#again')
 await retry(pd)
 assert.ok((await pd.textContent('#hint')).includes('verify'))
 mode='online'
 await pd.click('#again')
 await title(pd,'en')
 await pd.click('#start');await pd.waitForSelector('#hud:visible')
 console.log('No cache permission, interrupted connection, truncated and stale content, manual retry OK')
 await pd.close()
 const nocrypto=watch(await b.newPage({viewport:{width:1180,height:760}}))
 await nocrypto.addInitScript(()=>Object.defineProperty(window,'crypto',{value:undefined}))
 await load(nocrypto,'ja',true).catch(e=>{if(!/ERR_ABORTED|interrupted/.test(e.message))throw e})
 await nocrypto.waitForURL(host+'index.html?lang=ja&lite=1')
 await title(nocrypto,'ja')
 assert.deepEqual(errors,[])
 console.log('Direct fallback OK',requests,'total games fetched')
}finally{
 await b.close()
 server.closeAllConnections()
 server.close()
}
