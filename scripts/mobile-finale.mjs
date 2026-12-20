import {vehicleQA} from './vehicle-qa.mjs'
import {campaignRun} from './campaign-sim.mjs'
import assert from 'node:assert/strict'
if(!process.argv.includes('--touch'))process.argv.push('--touch')
const R=await vehicleQA()
const {p,evidence,verify,frames,act,click,info}=R
await verify(async()=>{
 const data=campaignRun({saveSamples:true})
 const tap=async sel=>{
    await p.locator(sel).last().evaluate(e=>e.scrollIntoView({block:'center',inline:'center',behavior:'instant'}))
    await click(sel)
 }
 await R.loadState(data.mail[0])
 await frames(6)
 await tap('#fingers [data-act=letter]')
 assert.ok(!/按 [12]/.test(await p.innerText('#panel .body')))
 await tap('[data-act=answer-0]')
 assert.equal((await info()).campaign.choices.length,1)
 await R.enter('t','talent')
 const node='.slot button.ready'
 if(!await p.locator(node).count())await tap('[data-act=respec]')
 assert.ok(Number(await R.text('.treeTop b'))>0,'free points must be visible after the reset')
 const chosen=p.locator(node).last()
 assert.ok(await chosen.count())
 const id=await chosen.getAttribute('data-act')
 const target='[data-act="'+id+'"]'
 const prev=(await info()).campaign.talents.join(',')
 await chosen.evaluate(e=>e.scrollIntoView({block:'center',inline:'center',behavior:'instant'}))
 const xy=await R.pos(target)
 await R.pad(xy);await p.waitForTimeout(485);await R.pad()
 await frames(4)
 assert.equal((await info()).campaign.talents.join(','),prev,'hold should preview only')
 assert.ok(await p.locator(target+'.selected').count())
 await tap(target)
 assert.notEqual((await info()).campaign.talents.join(','),prev)
 await tap('#panel .x')
 if(await p.isVisible('#panel .ret'))await tap('#panel .ret')
 await tap('#fingers .surface')
 await tap('[data-act=plan-walk]');await frames(5)
 await tap('.streetShot')
 assert.ok(await p.isVisible('#cityUnhide'))
 assert.ok(!await p.isVisible('#stick'))
 await tap('#cityUnhide')
 assert.ok(await p.isVisible('#stick'))
 await tap('[data-act=plan-exit]')
 await R.loadState(data.s)
 await tap('#panel [data-act=arrive]')
 await frames(5)
 await tap('#arrivalHUD .townShot')
 assert.equal(await p.isVisible('#arrivalHUD'),false)
 await p.touchscreen.tap(245,220);await frames(5)
 assert.equal(await p.isVisible('#arrivalHUD'),true)
 for(let n=0;n<8;n++){
    await act('h','touch-track')
    await R.press('w')
    for(let i=0;i<55;i++){
       await frames(2)
       if((await R.text('#arrivalCount')).includes('新的回忆'))break
    }
    await R.release('w')
    assert.ok((await R.text('#arrivalCount')).includes('新的回忆'),'reach memory '+n+' '+await R.text('#arrivalCount'))
    await act('e','touch-use')
    assert.ok((await R.text('#arrivalCount')).includes('到访 '+(n+1)+' / 8'))
    assert.ok(!/按 H|E　/.test(await R.text('#arrivalAction')))
    if(n===0||n===7)await evidence('memory-'+n)
 }
 await tap('[data-act=leaveTown]')
 assert.ok(await p.isVisible('[data-page=result]'))
 console.log('Touch-only long press, letter, street, photo and eight memories verified')
})
