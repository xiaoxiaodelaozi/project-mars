import fs from 'node:fs'
import {browser} from './browser.mjs'
import {build} from 'esbuild'
const b=await browser(),dir='assets/reports'
fs.mkdirSync(dir,{recursive:true})
const js=(await build({entryPoints:['scripts/memory-set.js'],bundle:true,loader:{'.webp':'dataurl'},write:false,format:'iife'})).outputFiles[0].text
const error=[]
try{
 const p=await b.newPage()
 p.on('pageerror',e=>error.push(e.message))
 p.on('console',m=>{if(m.type()==='error')error.push(m.text())})
 await p.addScriptTag({content:js})
 await p.evaluate(()=>window.prepare())
 for(let i=0;i<8;i++){
  const image=await p.evaluate(i=>window.capture(i),i)
  if(error.length)throw Error(error.join('\n'))
  if(!image.startsWith('data:image/webp;base64,'))throw Error('Cannot encode WebP')
  const bytes=Buffer.from(image.split(',')[1],'base64')
  if(bytes.length<3000)throw Error('Blank postcard')
  fs.writeFileSync(dir+'/'+i+'.webp',bytes)
  console.log(i,bytes.length)
 }
}finally{await b.close()}
