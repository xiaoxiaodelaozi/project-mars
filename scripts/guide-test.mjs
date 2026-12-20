import {vehicleQA} from './vehicle-qa.mjs'
import {network} from '../src/colony.js'
import assert from 'node:assert/strict'
const R=await vehicleQA()
const {p,frames,act,click,hold,verify,evidence,info,touch}=R
await verify(async()=>{
 await R.fresh()
 const prompt=async(id,key,button='')=>{
    await frames(4)
    const instruction=await R.text(touch?'#task .lessonTouch':'#guideCue')
    console.log(id, instruction)
     if(touch&&button)assert.ok(await p.isVisible(button==='lesson'?'#task .teachControl.lesson':button==='stick'?'#stick.teachControl':'#fingers .teachControl.'+button),button+' should be lit at '+id)
    if(!touch&&key)assert.equal((await R.text('#guideCue kbd'))?.toLowerCase(),key.toLowerCase())
    if(id)await evidence('guide-'+id)
 }
 await prompt('intro','h','find')
 await act('F1','help')
 assert.ok(await p.isVisible('.lessonNow'))
 await evidence('guide-help')
 await click('.moreNow')
 await prompt('walk','w','stick')
 await hold('w',19)
 await prompt('use','e','use');await act('e','touch-use')
 assert.equal((await info()).ops.stage,1)
 await p.reload();await frames(4);await click('#start')
 await prompt('resume','h','find')
 await act('h','touch-track')
 await hold('w',15)
 await prompt('pipe','e','use');await act('e','touch-use')
 await act('h','touch-track')
 await prompt('align','','big')
 await hold('Space',21)
 if(!touch&&await p.locator('#guideCue kbd').textContent()==='R'||touch&&await p.isVisible('#fingers .home.teachControl'))await act('r','touch-home')
 await prompt('launch','e','use');await act('e','touch-use')
 assert.equal((await info()).launches,1)
 await prompt('scrap','y','lock')
 for(let i=0;i<3;i++){
   await act('y','touch-lock')
   if(i===0)await prompt('locked','','big')
   await hold('Space',7)
 }
 await prompt('drive','m','lesson')
 if(touch)await click('#task .lesson')
 else await act('m')
 assert.ok(await p.isVisible('#truckHUD'))
 await frames(4);await evidence('guide-rover')
 await act('h','touch-track')
 await hold('w',25)
 await act('e','touch-use')
 assert.ok(await p.isVisible('#drillHUD'))
 await frames(4);await evidence('guide-mine')
 for(let i=0;i<6;i++){await act('h','touch-track');await hold('Space',8)}
 await act('f','touch-forge')
 await act('m','touch-return')
 await prompt('pilot','f','lesson')
 if(touch)await click('#task .lesson')
 else await act('f')
 assert.ok(await p.isVisible('#ascentHUD'))
 await hold('Space',11)
 await frames(76)
 await act('e','touch-use')
 await frames(31)
 await act('f','touch-return')
 await prompt('build','u','surface')
 await act('u','colony')
 await frames(3)
 await evidence('guide-base')
 assert.ok(await p.isVisible('#buildMark'))
 let n=0
 for(let i=0;i<28;i++){
    if(!await p.isVisible('#buildMark'))break
    if(await p.isVisible('#buildMark.waiting')){
       console.log('waiting',await R.text('#cityGoal'));await frames(80);continue
    }
    const before=(await info()).campaign.city.lots.length
    const {x,y}=await R.pos('#buildMark')
    if(touch)await p.touchscreen.tap(x,y)
    else await p.mouse.click(x,y)
    await frames(3)
    const s=await info()
    assert.equal(s.campaign.city.lots.length,before+1,'placement '+n)
    n++
    if(n===4)await evidence('guide-building')
    if(s.home>=375)break
 }
 const s=await info()
 await evidence('guide-ready')
 console.log('accommodation',s.home,n,'buildings',s.campaign.pilot)
 assert.equal(network(s).loose,0)
 assert.ok(s.home>=375)
 await act('u','plan-exit')
 await frames(175)
 assert.ok(await p.isVisible('#task .callOffer'),'distress call should appear')
 {
   if(touch)await click('#task .callOffer');else await act('h')
   await prompt('rescue','w','stick')
   await hold('w',118)
   await prompt('arrive','e','use')
   await act('e','touch-use')
   assert.ok((await info()).ops.jobs)
 }
 await act('F1','help')
 await p.locator('[data-act=teaching]').scrollIntoViewIfNeeded();await click('[data-act=teaching]')
 await click('#panel .x')
 await frames(4)
 assert.ok(!await p.isVisible('#guideCue'))
 assert.ok(!await p.isVisible('#task .lesson'))
 assert.ok(await p.isVisible('#task'))
 await act('F1','help')
 await p.locator('[data-act=teaching]').scrollIntoViewIfNeeded();await click('[data-act=teaching]');await click('#panel .x')
 await frames(4)
 assert.ok(await p.isVisible('#task .lesson'))
})
