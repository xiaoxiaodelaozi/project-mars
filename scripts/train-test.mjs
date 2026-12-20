import {campaignRun} from './campaign-sim.mjs'
import {recorder} from './record.mjs'
import assert from 'node:assert/strict'
const data=campaignRun({saveSamples:true})
const {key,down,up,step,text,shoot,read,start,close,fast,p,errors}=await recorder(1366,768)
try{
 const s=data.regions[51]
 await start(s);await key('k')
 await fast(.55)
 await shoot('output/playwright/train-station.jpg')
 assert.equal(await p.isVisible('#trainHUD'),true)
 await key('e');await fast(2)
 await shoot('output/playwright/train-boarding.jpg')
 await fast(2)
 console.log('Train boarding',await text('#railAdvice'))
 await down('w');await fast(10.5);await shoot('output/playwright/train-window.jpg')
 await key('p');await step(4);assert.match(await text('#panel'),/暂停/)
 await key('p');await down('w')
 let braking=false
 for(let j=0;j<240;j++){
   await step(1,68)
   if((await text('#railAdvice')).startsWith('按住 S')){
      await up('w');await down('s');braking=true;break
   }
 }
 assert.ok(braking)
 await fast(4.8);await shoot('output/playwright/train-braking.jpg')
 await fast(4.1);await up('s')
 await shoot('output/playwright/train-stop.jpg')
 console.log('Brake',await text('#railPredict'),await text('#railAdvice'))
 assert.match(await text('#railAdvice'),/开门送/)
 await key('e');await fast(3.9)
 assert.ok(await p.isVisible('#hud'))
 assert.equal((await read()).campaign.trains,s.campaign.trains+1)
 assert.ok((await read()).campaign.stars>0)
 assert.deepEqual(errors,[])
 console.log('Train delivered passengers')
}catch(e){
 await shoot('output/playwright/train-error.jpg').catch(()=>{})
 console.log(await text('#railAdvice'));throw e
}finally{await close()}
