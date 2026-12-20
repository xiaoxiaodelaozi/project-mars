import {prepare,describe,i18nPlugin} from './translation.mjs'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import {build} from 'esbuild'
import {zipSync,strToU8} from 'fflate'
const read=file=>fs.readFileSync(file,'utf8')
prepare();describe()
async function bundle(){
 const plugins=[i18nPlugin()]
 return (await build({entryPoints:['src/main.js'],bundle:true,loader:{'.webp':'dataurl'},write:false,minify:true,format:'iife',plugins,define:{__BUILD__:JSON.stringify(JSON.parse(read('package.json')).version)},target:'es2017',legalComments:'inline'})).outputFiles[0].text
}
const js=await bundle()
const license=read('node_modules/three/LICENSE'),credits=read('THIRD-PARTY.md')
const page=read('src/page.html').replace('/*css*/',()=>['flight.css','hud.css','visor.css','console.css','vehicles.css','mobile.css','locales.css','controls.css','colony.css','ops.css','guidance.css','parity.css'].map(f=>read('src/'+f)).join('\n')).replace('/*js*/',()=>js.replaceAll('</script','<\\/script')).replace('<!--license-->',()=>'<!-- Three.js\n'+license+'-->')
fs.mkdirSync('release',{recursive:true})
fs.mkdirSync('output/playwright',{recursive:true})
const pictures=Array.from({length:8},(_,i)=>{
 const data=fs.readFileSync('assets/reports/'+i+'.webp')
 if(data.length<3000||data.toString('ascii',8,12)!=='WEBP')throw Error('Missing chapter '+i)
 return '.art'+i+'{background-image:url(data:image/webp;base64,'+data.toString('base64')+');background-size:cover;background-position:center}'
}).join('\n')
const retail=page.replace('</style>',()=>pictures+'</style>').replace('</head>',()=>'<!--'+credits+'-->\n</head>')
fs.writeFileSync('index.html',retail)
// Existing local files and the Windows payload keep the standalone game.
// On the website, both legacy and current entry URLs load the same index.
fs.writeFileSync('lite.html',retail)
const digest=createHash('sha256').update(retail).digest('hex')
const mark=read('src/page.html').match(/<svg viewBox="0 0 458 102"[\s\S]+?<\/svg>/)[0]
const launcher=read('src/launch.html').replace('<!--brand-->',()=>mark).replace('%VERSION%',JSON.parse(read('package.json')).version)
 .replace('%HASH%',digest).replace('%BYTES%',String(Buffer.byteLength(retail)))
if(Buffer.byteLength(launcher)>20000)throw Error('Launch page must stay small on a cold connection.')
fs.writeFileSync('play.html',launcher)
fs.writeFileSync('release/Project-Mars-web.zip',zipSync({'play.html':strToU8(launcher),'index.html':strToU8(retail),'lite.html':strToU8(launcher),'THREE-LICENSE.txt':strToU8(license),'THIRD-PARTY.md':strToU8(credits)},{level:9}))
console.log('index.html',Buffer.byteLength(retail),'bytes | release/Project-Mars-web.zip',fs.statSync('release/Project-Mars-web.zip').size,'bytes')
