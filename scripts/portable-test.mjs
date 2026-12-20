// Run only the contents of the portable zip, in a new throwaway D: or E:
// directory. Never open the owner's copy or touch an existing save file.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import {setTimeout as delay} from 'node:timers/promises'
import {_electron as electron} from 'playwright'
import {loadSave} from '../src/sim.js'
const work=fs.realpathSync.native(path.resolve('output'))
assert.match(work,/^[a-bd-z]:\\/i)
const dir=fs.mkdtempSync(path.join(work,'portable-qa-'))
const data=path.join(dir,'ProjectMarsData')
const archive=path.resolve('release/Project-Mars-Portable-x64.zip')
execFileSync('tar.exe',['-xf',archive,'-C',dir],{windowsHide:true})
assert.equal(fs.existsSync(data),false)
const user=path.join(data,'Saves','Local','evacuation.json')
const exports=path.join(data,'Exports')
const env={...process.env,TEMP:dir,TMP:dir,TMPDIR:dir}
delete env.ELECTRON_RUN_AS_NODE
delete env.SteamAppUser
const errors=[]
const read=file=>loadSave(fs.readFileSync(file,'utf8'))
const files=()=>fs.readdirSync(exports).filter(f=>f.endsWith('.json')).sort()
console.log('Extracted to',dir)
for(let boot=0;boot<2;boot++){
 let app,p
 try{
   app=await electron.launch({executablePath:path.join(dir,'ProjectMars.exe'),
       env,args:['--port07-test','--use-angle=swiftshader','--enable-unsafe-swiftshader'],timeout:60000})
   p=await app.firstWindow({timeout:40000})
   p.setDefaultTimeout(45000)
   p.on('pageerror',e=>errors.push(e.message))
   const locations=await app.evaluate(({app})=>Object.fromEntries(['appData','userData','temp','sessionData','logs','crashDumps','downloads'].map(k=>[k,app.getPath(k)])))
   for(const [key,file] of Object.entries(locations)){
     assert.ok(file===data||file.startsWith(data+path.sep),key+' went to '+file)
     assert.equal(fs.realpathSync.native(file),file)
   }
   assert.equal(locations.downloads,exports)
   console.log('Paths',Object.entries(locations).map(([k,v])=>k+'='+path.relative(dir,v)).join(' '))
   await p.waitForSelector('#start')
   if(boot===0){
     assert.equal(fs.existsSync(user),false)
     await p.click('#start')
     await p.waitForSelector('#hud:visible')
     await p.keyboard.press('h')
     await p.keyboard.down('w')
     await p.waitForFunction(()=>document.querySelector('#waypoint span').textContent.startsWith('E  '))
     await p.keyboard.up('w')
     await p.keyboard.press('e')
     await p.waitForFunction(()=>/接入管线|接入燃料/.test(document.querySelector('#task').innerText))
     await p.keyboard.press('p')
     await p.waitForSelector('#panel[data-page=pause]')
     assert.equal(read(user).ops.stage,1)
     assert.ok(fs.existsSync(user+'.bak')&&read(user+'.bak').v===1)
     console.log('Checkpoint and backup exist')
   }else{
     assert.equal(await p.innerText('#start span'),'继续撤离')
     assert.equal(read(user).ops.stage,1)
     await p.click('#start')
     await p.waitForSelector('#hud:visible')
     await p.keyboard.press('p')
     await p.waitForSelector('#panel[data-page=pause]')
     await p.click('#panel [data-act=settings]')
     await p.click('#panel [data-act=backup]')
     await p.waitForSelector('#panel[data-page=backup] [data-local=portable]')
     assert.match(await p.innerText('#panel'),/ProjectMarsData \/ Exports/)
     assert.doesNotMatch(await p.innerText('#panel'),/ProjectMarsPort07/)
     assert.deepEqual(files(),[])
     for(const count of [1,2]){
       await p.click('#panel [data-act=export]')
       for(let j=0;j<120&&files().length<count;j++)await delay(100)
       assert.equal(files().length,count,'expected download count in portable Exports')
       await p.waitForFunction(n=>document.querySelector('#panel .note').textContent.includes(n),count===1?'已导出':'-2.json')
     }
     for(const f of files())assert.equal(read(path.join(exports,f)).ops.stage,1)
     await p.screenshot({path:path.join(dir,'export.jpg'),quality:90})
     console.log('Two separate verified exports',files())
   }
   assert.deepEqual(errors,[])
 }catch(e){
   console.error('Failure in portable test',boot,errors)
   if(p)await p.screenshot({path:path.join(dir,'failed.jpg')}).catch(()=>{})
   throw e
 }finally{if(app)await app.close().catch(()=>{})}
}
assert.ok(!fs.readdirSync(dir).some(f=>f.toLowerCase()==='projectmarsport07'))
assert.equal(read(user).ops.stage,1)
console.log('Portable fresh start, checkpoint, backup, process restart, UI and exports passed')
