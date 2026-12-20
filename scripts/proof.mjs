import fs from 'node:fs'
import {browser} from './browser.mjs'
const folder=process.argv[2]||'output/footage/',match=process.argv[3]||'preview-'
const files=fs.readdirSync(folder).filter(n=>n.startsWith(match)&&n.endsWith('.jpg')).sort()
const b=await browser()
try{
 const p=await b.newPage({viewport:{width:1320,height:Math.ceil(files.length/3)*275}})
 await p.setContent('<style>body{background:#222;margin:0;display:grid;grid-template-columns:repeat(3,440px);color:#fff}figure{margin:0;height:275px;font:16px Arial}img{width:440px;display:block}</style>'+files.map(n=>'<figure><img src="data:image/jpeg;base64,'+fs.readFileSync(folder+n,'base64')+'">'+n+'</figure>').join(''))
 await p.screenshot({path:'output/playwright/proof.jpg',quality:89})
}finally{await b.close()}
