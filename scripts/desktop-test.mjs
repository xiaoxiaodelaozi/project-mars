import assert from 'node:assert/strict'
import path from 'node:path'
import fs from 'node:fs'
import { _electron as electron } from 'playwright'
import {loadSave} from '../src/sim.js'
import {campaignRun} from './campaign-sim.mjs'
const errors=[]
let app,p
try{
 const executablePath=path.resolve(process.env.MARS_EXE||'release/windows/ProjectMars.exe')
 const env={...process.env};delete env.ELECTRON_RUN_AS_NODE
 assert.ok(!JSON.parse(fs.readFileSync(path.join(path.dirname(executablePath),'resources/app/package.json'),'utf8')).portable,'Use portable-test.mjs for a disposable portable build')
 const folder=path.resolve('output/playwright')
 fs.mkdirSync(folder,{recursive:true})
 const work=fs.mkdtempSync(path.join(folder,'desktop-qa-'))
 const args=['--port07-test','--user-data-dir='+work,'--crash-dumps-dir='+work,'--log-file='+path.join(work,'browser.log')]
 if(env.MARS_SOFTWARE_QA==='1')args.push('--use-angle=swiftshader','--enable-unsafe-swiftshader')
 for(const key of ['TEMP','TMP','TMPDIR','APPDATA','LOCALAPPDATA'])env[key]=work
 app=await electron.launch({executablePath,args,env,timeout:60000})
 p=await app.firstWindow({timeout:45000})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const root=await app.evaluate(({app})=>app.getPath('userData'))
 assert.match(root,/ProjectMarsQA-/)
 assert.ok(root.startsWith(work+path.sep),root)
 const session=await app.evaluate(({app})=>app.getPath('sessionData'))
 assert.ok(session===work||session.startsWith(work+path.sep),session)
 p.setDefaultTimeout(60000)
 await p.waitForSelector('#start')
 console.log('Window',await p.title(),await p.evaluate(()=>[document.body.className,typeof window.marsDesktop?.readSave,typeof require,typeof process]))
 assert.ok(await p.locator('body.desktop.pc').count())
 assert.equal(await p.evaluate(()=>typeof require),'undefined')
 const read=async()=>loadSave(await p.evaluate(()=>window.marsDesktop.readSave()))
 await p.screenshot({path:'output/playwright/windows-title.jpg',quality:90})
 await p.click('#start');await p.waitForSelector('#hud:visible')
 console.log('save bridge',await app.evaluate(({BrowserWindow})=>{return [BrowserWindow.getAllWindows()[0].webContents.getURL(),process.resourcesPath]}).catch(e=>e.message),await p.evaluate(()=>[location.href,Boolean(window.marsDesktop.readSave()),document.querySelector('#toast').textContent]))
 assert.equal((await read()).campaign.site,0)
 await p.keyboard.press('h');await p.keyboard.down('w')
 await p.waitForFunction(()=>document.querySelector('#waypoint span').textContent.startsWith('E  '))
 await p.keyboard.up('w');await p.keyboard.press('e')
 await p.waitForFunction(()=>document.querySelector('#task').innerText.includes('接入管线')||document.querySelector('#task').innerText.includes('接入燃料'))
 await p.keyboard.press('p')
 assert.equal((await read()).ops.stage,1)
 const {regions}=campaignRun({saveSamples:true})
 const user=await app.evaluate(()=>process.env.SteamAppUser)
 const dest=path.join(root,'Saves',/^\d{1,20}$/.test(user)?user:'Local','evacuation.json')
 assert.ok(fs.existsSync(dest))
 assert.ok(fs.existsSync(dest+'.bak'))
 const asyncResult=await p.evaluate(async()=>{
   const current=window.marsDesktop.readSave()
   const late=JSON.parse(current);late.data+=100
   const pending=window.marsDesktop.autosave(JSON.stringify(late))
   const ok=window.marsDesktop.writeSave(current)
   const done=await pending
   return ok&&done&&window.marsDesktop.readSave()===current
 })
 assert.equal(asyncResult,true)
 assert.equal(await p.evaluate(()=>window.marsDesktop.autosave('bad')),false)
 await p.reload();await p.waitForSelector('#start')
 assert.equal(await p.innerText('#start span'),'继续撤离')
 assert.ok(await p.evaluate(raw=>window.marsDesktop.writeSave(raw),JSON.stringify(regions[40])))
 assert.ok(await p.evaluate(raw=>window.marsDesktop.writeSave(raw),JSON.stringify(regions[40])))
 fs.writeFileSync(dest,'!damaged only in isolated test directory')
 await p.reload();await p.waitForSelector('#start')
 await p.click('#start')
 assert.equal((await read()).campaign.site,40)
 assert.equal(loadSave(fs.readFileSync(dest+'.bak','utf8')).campaign.site,40)
 await p.waitForSelector('#fieldInfo:visible')
 await p.keyboard.press('t')
 await p.waitForSelector('[data-page=talent]')
 await p.screenshot({path:'output/playwright/windows-menu.jpg',quality:89})
 assert.equal(await p.locator('.talent').count(),24)
 await p.keyboard.press('t');await p.keyboard.press('m')
 await p.waitForSelector('#truckHUD:visible')
 await p.keyboard.press('m');await p.keyboard.press('l')
 await p.waitForSelector('#evaHUD:visible')
 await p.keyboard.press('l');await p.keyboard.press('g')
 await p.waitForSelector('#orbitHUD:visible')
 await p.keyboard.press('g');await p.keyboard.press('k')
 await p.waitForSelector('#trainHUD:visible')
 assert.deepEqual(errors,[])
 console.log('Windows QA passed with the packaged executable, isolated save/backup, campaign, EVA, rover, orbit and train')
} catch(e){
 console.error(e,errors)
 if(p)await p.screenshot({path:'output/playwright/windows-fail.jpg',quality:89}).catch(()=>{})
 process.exitCode=1
}finally{if(app)await app.close().catch(()=>{})}
