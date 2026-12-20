import {campaignRun} from './campaign-sim.mjs'
import {browser} from './browser.mjs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const {regions}=campaignRun({saveSamples:true})
const url=pathToFileURL(process.cwd()+'/index.html').href
const b=await browser()
const p=await b.newPage({viewport:{width:1366,height:768}})
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.error(e)})
p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text())}})
const overlap=async()=>p.evaluate(()=>{
 const targets=['population','resources','task','route','orders','skillCards','wish','fieldInfo','dock','clock','harvest','interact','wire','orbitCall','keys','tools']
 const results=[]
 const box=id=>document.getElementById(id).getBoundingClientRect()
 for(const [i,id] of targets.entries()){
  const a=box(id)
  if(!a.width||!a.height)continue
  if(a.left<0||a.right>innerWidth+1||a.bottom>innerHeight+1)results.push(id+' off window')
  for(const k of targets.slice(i+1)){
    const b=box(k)
    if(b.width&&b.height&&Math.min(a.right,b.right)>Math.max(a.left,b.left)+1&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)+1)results.push(id+' / '+k)
  }
 }
 return results
})
try{
 await p.goto(url)
 for(let n=0;n<8;n++){
   if(n){await p.keyboard.press('p');await p.click('[data-act=title]')}
   const s=regions[n*8+1]
   await p.evaluate(a=>{a.stamp=Date.now();localStorage.setItem('projectMars.port7.v1',JSON.stringify(a))},s)
   await p.reload();await p.click('#start')
   await p.waitForTimeout(480)
   assert.ok((await p.textContent('#fieldInfo')).includes('第 '+(n+1)+' 章'))
   assert.ok(await p.isVisible('#orders'))
   console.log('chapter',n+1,await overlap())
   await p.screenshot({path:'output/playwright/ch'+(n+1)+'.jpg',quality:85})
 }
 await p.keyboard.press('i')
 for(const [width,height] of [[960,540],[960,600],[1024,768],[1280,720],[1536,864],[1920,1080],[2560,1440]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(270)
  console.log(width,height,await overlap())
  if(width===960||width===1920||width===1024)await p.screenshot({path:'output/playwright/size'+width+'-'+height+'.jpg',quality:80})
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
