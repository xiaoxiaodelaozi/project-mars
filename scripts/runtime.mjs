import fs from 'node:fs'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
export const runtime='output/runtime/electron-win64.zip'
export const version='45.8.2'
const digest='995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3'
const url='https://github.com/electron/electron/releases/download/v'+version+'/electron-v'+version+'-win32-x64.zip'
export const hash=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex')
export function checkRuntime(){
 if(!fs.existsSync(runtime))throw Error('Run node scripts/runtime.mjs first, or place '+url+' at '+runtime)
 assert.equal(hash(runtime),digest,'Electron runtime checksum mismatch')
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){
 if(!fs.existsSync(runtime)){
   fs.mkdirSync('output/runtime',{recursive:true})
   const tmp=runtime+'.part'
   console.log('Fetching',url)
   execFileSync('curl.exe',['-fSL','--proto','=https','--retry','3','-o',tmp,url],{stdio:'inherit',windowsHide:true})
   assert.equal(hash(tmp),digest,'Download checksum mismatch')
   fs.renameSync(tmp,runtime)
 }
 checkRuntime()
 console.log('SHA-256 verified',version,digest)
}
