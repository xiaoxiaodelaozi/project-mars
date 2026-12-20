import fs from 'node:fs'
import path from 'node:path'
import {chromium} from 'playwright'
export async function browser(){
 let exe=process.env.MARS_CHROME
 if(!exe&&!fs.existsSync(chromium.executablePath())&&process.env.LOCALAPPDATA){
   const dir=path.join(process.env.LOCALAPPDATA,'ms-playwright')
   if(fs.existsSync(dir))exe=fs.readdirSync(dir).filter(s=>/^chromium-\d+$/.test(s)).sort().reverse().map(s=>path.join(dir,s,'chrome-win64','chrome.exe')).find(f=>fs.existsSync(f))
 }
 const args=['--enable-unsafe-swiftshader','--allow-file-access-from-files']
 if(process.env.MARS_SOFTWARE_QA==='1')args.push('--use-angle=swiftshader')
 return chromium.launch({executablePath:exe,args})
}
