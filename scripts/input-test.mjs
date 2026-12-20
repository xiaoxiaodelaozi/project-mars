import {vehicleQA} from './vehicle-qa.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const R=await vehicleQA()
const {p,start,frames,click,verify,evidence,info,touch,name}=R
const dir='output/playwright/input/'
fs.mkdirSync(dir,{recursive:true})
async function tap(id){const sel='#panel [data-act="'+id+'"]'
 const target=p.locator(sel).last()
 assert.ok(await target.count(),'No '+id)
 await target.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
 await click(sel)
}
const pause=async()=>{if(touch)await click('#pauseButton');else{await R.key('p');await frames(3)}}
const back=async()=>click('#panel .x')
const menu=async id=>assert.ok(await p.isVisible('#panel[data-page="'+id+'"]'),id+' not open')
await verify(async()=>{
 p.setDefaultTimeout(9500)
 const s=await start(touch?27:34,s=>{s.campaign.energy=90;s.campaign.cells=3})
 await frames(6)
 await pause();await menu('pause')
 await evidence('input-pause')
 await tap('guide');await menu('guide')
 if(touch)assert.doesNotMatch(await p.innerText('#panel'),/WASD|按住? [A-Z]|Shift/)
 await back();await tap('detailed')
 await back()
 await frames(5)
 assert.ok(await p.isVisible('#hud #resources'))
 assert.ok(await p.isVisible('#hud #route'))
 assert.ok(await p.isVisible('#hud #harvest'))
 if(touch){
   for(const [x,y] of [[844,390],[390,844],[667,375],[568,320],[360,720],[1024,768]]){
     await p.setViewportSize({width:x,height:y})
     await p.waitForFunction(([x,y])=>innerWidth===x&&innerHeight===y,[x,y],{polling:25})
     await p.waitForTimeout(85)
     await frames(4)
     assert.equal(await p.locator('body.lite').count(),Number(R.forceCanvas))
     const avg=await p.evaluate(()=>{
       const src=document.querySelector('body.lite #standbyRenderer:not([hidden])')||document.querySelector('#world')
       const c=document.createElement('canvas');c.width=12;c.height=8
       const g=c.getContext('2d')
       window.stepCapture(1,50)
       g.drawImage(src,0,0,12,8)
       return g.getImageData(0,0,12,8).data.filter((v,i)=>i%4!==3).reduce((n,x)=>n+x,0)/288
     })
     assert.ok(avg>3,'Empty frame after resizing at '+x)
     await evidence('input-detail-'+x)
     for(const sel of ['#stick','#fingers .menu','#fingers .use','#fingers .find','#fingers .big','#pauseButton','#route button']){
       const loc=p.locator(sel)
       const test=await loc.evaluate(e=>{const b=e.getBoundingClientRect();return e.contains(document.elementFromPoint(b.left+b.width/2,b.top+b.height/2))})
       assert.ok(test,x+' '+sel+' obscured')
     }
   }
   await p.setViewportSize({width:844,height:390});await frames(5)
 }
 await pause();await tap('detailed');await tap('settings');await menu('settings')
 await evidence('input-settings')
 await tap('adaptive')
 await tap(touch?'input-desktop':'input-touch')
 const hasTouch=()=>p.locator('body.touch').count()
 assert.equal(!!await hasTouch(),!touch)
 await back();await back();await frames(4)
 assert.equal(await p.isVisible('#stick'),!touch)
 assert.ok(await p.isVisible('#pauseButton'))
 await click('#pauseButton')
 await tap('settings')
 await tap('input-auto');assert.equal(!!await hasTouch(),touch)
 await tap('backup');await menu('backup')
 const downloading=p.waitForEvent('download')
 await tap('export')
 const file=await downloading
 const raw=await fs.promises.readFile(await file.path(),'utf8')
 const saved=JSON.parse(raw)
 assert.equal(saved.campaign.site,s.campaign.site)
 fs.writeFileSync(dir+name+'.json',raw)
 await back();await back();await back()
 await pause();await tap('photo');assert.ok(await p.locator('body.photo').count())
 await frames(6)
 await evidence('input-photo')
 if(touch)await p.touchscreen.tap(241,180);else await R.key('F8')
 await frames(3)
 assert.equal(await p.locator('body.photo').count(),0)
 if(touch)assert.equal(await p.isVisible('#stick'),true)
 const other=dir+(touch?'pc':'touch')+'-zh-CN.json'
 if(process.argv.includes('--transfer')){
    assert.ok(fs.existsSync(other),other)
    await pause();await tap('title');await click('.actions [data-act=settings]');await tap('backup')
    await p.setInputFiles('#import',other)
    await p.waitForSelector('[data-act=accept]',{timeout:2900})
    await tap('accept')
    const current=await info(),orig=JSON.parse(fs.readFileSync(other))
    for(const k of ['mars','launches','tier','time','metal','data','fuel'])assert.equal(current[k],orig[k],k+' cross-device')
    assert.deepEqual(current.campaign,orig.campaign)
    await p.reload();await frames(3);await click('#start');await frames(3)
    assert.equal((await info()).campaign.site,orig.campaign.site)
    console.log('Transfer verified',other,name,orig.campaign.site)
 }
})
