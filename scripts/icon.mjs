import fs from 'node:fs'
import {browser} from './browser.mjs'
const root='release/steam/art/'
fs.mkdirSync(root,{recursive:true})
fs.mkdirSync('output/icons',{recursive:true})
const b=await browser()
const sizes=[16,24,32,48,64,128,256]
const p=await b.newPage({viewport:{width:256,height:256}})
const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">
<defs><linearGradient id="orange" x1=".31" x2=".69" y1="0" y2="1"><stop stop-color="#ff7c37"/><stop offset="1" stop-color="#dc351a"/></linearGradient></defs>
<circle cx="128" cy="128" r="125" fill="#101e32"/><circle cx="128" cy="128" r="117" fill="url(#orange)"/>
<path d="M25 202 193 24 110 236 116 136Z" fill="#fff9e6"/><path d="M116 136 193 24 110 236Z" fill="#e5e7e1"/>
</svg>`
fs.writeFileSync('output/icons/mark.svg',svg)
try{
 await p.setContent('<style>body{margin:0}svg{display:block;width:100%}</style>'+svg)
 const pngs=[]
 for(const n of sizes){
  await p.setViewportSize({width:n,height:n})
  const data=await p.screenshot({omitBackground:true})
  fs.writeFileSync('output/icons/'+n+'.png',data)
  pngs.push(data)
 }
 fs.copyFileSync('output/icons/256.png',root+'shortcut-icon.png')
 const off=6+16*sizes.length,ico=Buffer.alloc(off)
 ico.writeUInt16LE(1,2);ico.writeUInt16LE(sizes.length,4)
 let offset=off
 for(const [i,buf] of pngs.entries()){
   const pos=6+i*16
   ico[pos]=ico[pos+1]=sizes[i]%256
   ico.writeUInt16LE(1,pos+4);ico.writeUInt16LE(32,pos+6)
   ico.writeUInt32LE(buf.length,pos+8);ico.writeUInt32LE(offset,pos+12)
   offset+=buf.length
 }
 fs.writeFileSync(root+'project-mars.ico',Buffer.concat([ico,...pngs]))
 await p.setViewportSize({width:184,height:184})
 await p.evaluate(()=>{document.body.style.background='#101e32'})
 await p.screenshot({path:root+'community-icon.jpg',quality:98})
 console.log('7 Windows icon sizes, 256px PNG and 184px JPG')
}finally{await b.close()}
