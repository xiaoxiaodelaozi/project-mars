import {touchPrologue,touchTerminal} from './touch-steps.mjs'
import {browser} from './browser.mjs'
import assert from 'node:assert/strict'
import http from 'node:http'
import fs from 'node:fs'
const server=http.createServer((req,res)=>{
 const pathname=req.url.split('?')[0]
 if(!['/index.html','/lite.html'].includes(pathname)){res.writeHead(204);res.end();return}
 res.setHeader('Content-Type','text/html;charset=utf-8')
 fs.createReadStream(pathname.slice(1)).pipe(res)
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const dir=process.env.MARS_URL||'http://127.0.0.1:'+server.address().port+'/'
const b=await browser()
const errors=[]
try{
 for(const [edition,width,height,webgl] of [['lite',375,667,false],['index',390,844,false],['index',360,740,true]]){
 const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:true,deviceScaleFactor:2,locale:'zh-CN'})
 p.on('pageerror',e=>errors.push(e.message))
 if(!webgl)await p.addInitScript(()=>{
   const ctx=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(name,...args){return name.startsWith('webgl')?null:ctx.call(this,name,...args)}
 })
 const dest=dir+edition+'.html?mobile=07'
 const response=await p.goto(dest,{timeout:60000})
 console.log(edition,width,response?.status(),await p.title())
 p.setDefaultTimeout(16500)
 await p.waitForSelector('#start')
 assert.equal(await p.locator('body').evaluate(e=>e.classList.contains('lite')),!webgl)
 await p.tap('#start')
 await touchPrologue(p)
 await p.waitForFunction(()=>document.querySelector('#leftCount').textContent==='8,199,999,999')
 const stick=await p.locator('#stick').boundingBox()
 assert.ok(stick)
 await p.setViewportSize({width:height,height:width})
 await p.waitForTimeout(550)
 await touchTerminal(p,'mars')
 await p.tap('#panel [data-act=yard]')
 await p.waitForFunction(()=>!document.querySelector('[data-act="buy-0"]').disabled)
 await p.tap('[data-act="buy-0"]')
 await p.tap('#panel .x')
 if(await p.locator('[data-page=wheel]').isVisible())await p.tap('.ret')
 await p.setViewportSize({width,height})
 await p.waitForFunction(()=>document.querySelector('#landed').textContent==='1')
 await p.screenshot({path:'output/playwright/mobile-'+width+'.jpg',quality:90})
 if(edition==='lite')await p.goto(dir+'index.html?cross=1');else await p.reload()
 await p.waitForSelector('#title:visible')
 assert.equal(await p.innerText('#start span'),'继续撤离')
 await p.tap('#start')
 assert.equal(await p.textContent('#landed'),'1')
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('projectMars.port7.v1')).campaign.city.legacy),16)
 await p.close()
 }
 assert.deepEqual(errors,[])
 console.log('Mobile QA passed')
}finally{console.log(errors);await b.close();server.close()}
