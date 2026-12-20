import fs from 'node:fs'
import {browser} from './browser.mjs'
import {build} from 'esbuild'
const root='release/steam/art/'
fs.mkdirSync(root,{recursive:true})
const mark=fs.readFileSync('src/page.html','utf8').match(/<svg viewBox="0 0 458 102"[\s\S]+?<\/svg>/)[0]
const {outputFiles}=await build({entryPoints:['scripts/key-art.js'],bundle:true,loader:{'.webp':'dataurl'},write:false,format:'iife'})
const b=await browser()
const out=[
 ['header',920,430],['main',1232,706],['small',462,174],['vertical',748,896],['library-capsule',600,900],
 ['library-hero',3840,1240],['library-header',920,430],['page-background',1438,810],['library-logo',1280,405],
 ['event-header',1920,622],['event-cover',800,450]
]
try{
 const p=await b.newPage()
 const errs=[]
 p.on('pageerror',e=>{console.error(e);errs.push(e.message)})
 p.on('console',m=>{if(m.type()==='error'){console.warn(m.text());errs.push(m.text())}})
 await p.setContent(`<style>
 html,body{margin:0;overflow:hidden;color:#fff5e8}
 canvas,.vignette{position:absolute;inset:0;width:100%;height:100%}
 .vignette{background:radial-gradient(ellipse at 63% 53%,transparent 48%,#02091a74 100%)}
 #brand{position:absolute;container-type:inline-size;transform:translateY(-50%);filter:drop-shadow(0 .4vh .6vh #06142898)}
 #brand svg{display:block;width:100%}
 .type{display:flex;align-items:center;font:800 5.4cqw/1.12 Bahnschrift,Arial,sans-serif;letter-spacing:.5em;padding:.72em 0 0 .16em;gap:.89em}
 .type b{font-weight:900;color:#ff703d}
 .type:after{content:'';height:.55em;flex:1;background:repeating-linear-gradient(114deg,#ffdbb8 0 .11em,transparent .11em .34em)}
 .logo canvas,.logo .vignette{display:none}
 .logo #brand{left:0!important;top:50%!important;width:100%!important;filter:none}
 .small .type{font-size:6.2cqw}
 .page-background .vignette{background:#07132773}
 </style><canvas id="back"></canvas><canvas id="ship"></canvas><div class="vignette"></div><div id="brand">${mark}<div class="type">PROJECT <b>MARS</b></div></div>`)
 await p.addScriptTag({content:outputFiles[0].text})
 await p.waitForFunction(()=>window.loaded(),null,{timeout:12000})
 for(const [kind,width,height] of out){
   if(process.argv[2]&&process.argv[2]!==kind)continue
   await p.setViewportSize({width,height})
   const logo=kind==='library-logo'
   await p.evaluate(k=>{if(k==='library-logo'){document.body.className='logo';document.querySelector('#brand').hidden=false}else window.paint(k)},kind)
   await p.screenshot({path:root+kind+'.png',omitBackground:logo})
   console.log(kind,width,height)
 }
 if(errs.length)throw Error(errs.join())
}finally{await b.close()}
