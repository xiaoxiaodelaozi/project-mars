import {vehicleQA} from './vehicle-qa.mjs'
import {campaignRun} from './campaign-sim.mjs'
import assert from 'node:assert/strict'
const R=await vehicleQA()
const {p,act,enter,start,info,frames,evidence,verify}=R
async function interrupt(){
 const supported=await p.evaluate(()=>{
    const gl=document.getElementById('world').getContext('webgl2')
    window.card=gl.getExtension('WEBGL_lose_context')
    window.card?.loseContext()
    return !!window.card
 })
 assert.ok(supported)
 await p.waitForSelector('#standbyRenderer:visible')
 await frames(8)
 assert.ok(!await p.isVisible('#title'))
}
async function restore(){
 await p.waitForTimeout(360)
 await p.evaluate(()=>window.card.restoreContext())
 await p.waitForSelector('#standbyRenderer[hidden]',{state:'attached'})
 await frames(10)
}
await verify(async()=>{
 await start(10)
 await enter('l','eva')
 await act('r','touch-work')
 await interrupt()
 await R.hold('w',34)
 await act('e','touch-use')
 await evidence('loss-tow')
 assert.ok(await p.isVisible('#evaHUD.yard'))
 assert.ok(await p.isVisible('#evaTarget.tow'))
 await restore()
 assert.ok(await p.isVisible('#evaTarget.tow'))
 await act('h','touch-track')
 await R.hold('w',51)
 await act('e','touch-use')
 assert.equal((await info()).campaign.orbital.salvaged,1)
 await act('l','touch-return')
 await act('u','colony')
 await interrupt()
 assert.ok(await p.isVisible('#cityHUD'))
 await evidence('loss-city')
 await restore()
 assert.ok(await p.isVisible('#cityHUD'))
 await act('u','plan-exit')
 const last=campaignRun({saveSamples:true}).beforeEnd
 await start(1,s=>Object.assign(s,last))
 await act('e','touch-use')
 await frames(72)
 assert.ok(await p.isVisible('#cinema'))
 await interrupt()
 await frames(135)
 assert.ok(await p.isVisible('#panel .finalLetter'))
 assert.equal((await info()).ending,'safe')
 await restore()
 assert.equal((await info()).mars,8200000000)
 assert.ok(await p.isVisible('#panel .finalLetter'))
 console.log('Recovered while towing, inside city planning and aboard last flight.')
})
