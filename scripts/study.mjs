import {build} from 'esbuild'
import fs from 'node:fs'
import {browser} from './browser.mjs'
const dir='output/playwright/'
fs.mkdirSync(dir,{recursive:true})
const file=(await build({stdin:{contents:`
import {world} from './src/world.js'
import {make} from './src/sim.js'
window.w=world(document.querySelector("canvas"));window.s=make();window.render=(menu,age)=>w.draw(2,s,menu,age,{still:true});render(true,null)
`,resolveDir:process.cwd()},bundle:true,write:false,format:'iife'})).outputFiles[0].text
const b=await browser()
try{
 const p=await b.newPage({viewport:{width:1280,height:720}})
 p.on('console',m=>console.log(m.text().slice(0,2000)));p.on('pageerror',e=>console.error(e))
 await p.setContent('<style>body{margin:0}canvas{display:block;width:100%;height:100%}</style><canvas></canvas>')
 await p.addScriptTag({content:file})
 for(const name of process.argv.slice(2)){
  await p.evaluate(n=>{if(n==='fire')s.tier=2;render(n==='menu',n==='fire'?1.5:null)},name)
  await p.waitForTimeout(200)
  await p.screenshot({path:dir+name+'.jpg',quality:92})
 }
 console.log(await p.evaluate(()=>w.renderer.info.render))
}finally{await b.close()}
