import {browser} from './browser.mjs'
import {pathToFileURL} from 'node:url'
import {play} from './balance.mjs'
import {advance,TOTAL,make,launch,loadSave,earth} from '../src/sim.js'
import {freshOps} from '../src/ops.js'
import assert from 'node:assert/strict'
const {states}=play({hits:1,jobs:14})
const b=await browser()
const p=await b.newPage({viewport:{width:1440,height:810}})
const url=pathToFileURL(process.cwd()+'/index.html').href
const err=[]
p.on('pageerror',e=>{console.log(e);err.push(e.message)})
p.on('console',m=>{if(m.type()==='error')err.push(m.text())})
p.setDefaultTimeout(10000)
const ss=async k=>{await p.waitForTimeout(220);await p.screenshot({path:'output/playwright/test-'+k+'.jpg',quality:90})}
const press=k=>p.keyboard.press(k)
const read=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('projectMars.port7.v1')))
async function run(s){
 loadSave(JSON.stringify(s))
 await p.evaluate(s=>{s.stamp=Date.now();localStorage.setItem('projectMars.port7.v1',JSON.stringify(s))},s)
 await p.goto(url+'?case='+Math.random())
 await p.click('#start');await p.waitForTimeout(460)
}
try{
 await p.goto(url)
 const st=structuredClone(states[3])
 st.ops.charge=300
 await run(st)
 await ss('mid')
 const level=st.ops.rank
 await press('x');await p.waitForTimeout(300)
 assert.equal((await read()).ops.rank,level+1)
 await press('g');await p.waitForSelector('#orbitHUD:visible')
 await ss('orbit');await p.waitForTimeout(2600)
 await press('d'+'');await press('p')
 assert.match(await p.textContent('#panel'),/行动暂停/)
 await press('p');await press('g')
 await p.waitForSelector('#hud:visible')
 assert.ok((await read()).ops.gates>=1)
 console.log('Gate hit, pause/resume and skill selection OK')
 await p.keyboard.down('Space');await p.keyboard.down('ArrowLeft')
 await p.waitForTimeout(2500)
 await p.keyboard.up('ArrowLeft');await p.keyboard.up('Space')
 await press('p');const saved=await read()
 console.log('Harvested',saved.ops.count-st.ops.count)
 assert.ok(saved.ops.count>st.ops.count)
 await press('p');await press('r')
 const end=states.at(-1)
 end.mars=TOTAL-1;end.home=TOTAL;end.flights=[];end.cool=0
 await p.reload()
 await run(end)
 await ss('last')
 await press('e')
 await p.waitForSelector('#cinema:visible')
 await p.waitForTimeout(8900)
 await ss('planet')
 await p.waitForSelector('#panel .score',{timeout:12000})
 await ss('win')
 assert.equal((await read()).ending,'safe')
 await p.click('#panel [data-act=restart]');await p.click('[data-act=erase]');await p.click('[data-act=new]')
 await press('p');assert.equal((await read()).legacy,1)
 const fail=structuredClone(saved);fail.mode='urgent';fail.clock=1
 await p.reload();await run(fail);await p.waitForSelector('#panel .score')
 assert.equal((await read()).ending,'lost')
 assert.deepEqual(err,[])
 console.log('Final flight, ending, replay, time limit passed')
}finally{await b.close()}
