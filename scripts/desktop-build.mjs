import fs from 'node:fs'
import path from 'node:path'
import {runtime,version as engine,checkRuntime,hash} from './runtime.mjs'
import {execFileSync} from 'node:child_process'
import * as exe from 'resedit'
import assert from 'node:assert/strict'
const version=JSON.parse(fs.readFileSync('package.json','utf8')).version.split('.').map(Number)
const work=path.resolve('release/windows')
checkRuntime()
assert.equal(JSON.parse(fs.readFileSync('desktop/package.json')).version,version.join('.'))
assert.equal(hash('index.html'),hash('lite.html'),'Web and mobile builds must match')
assert.ok(fs.existsSync('release/steam/art/project-mars.ico'),'Run node scripts/icon.mjs first')
const run=(...args)=>execFileSync('tar.exe',args,{windowsHide:true,stdio:'inherit'})
const mkdir=d=>fs.mkdirSync(d,{recursive:true})
mkdir(work)
const allow=new Set(execFileSync('tar.exe',['-tf',runtime],{encoding:'utf8',windowsHide:true}).trim().split(/\r?\n/))
for(const name of ['ProjectMars.exe','THIRD-PARTY.md','THREE-LICENSE.txt'])allow.add(name)
for(const name of ['main.cjs','preload.cjs','save-store.cjs','package.json','index.html','lite.html','icon.png'])allow.add('resources/app/'+name)
const files=()=>fs.readdirSync(work,{recursive:true}).map(f=>f.replaceAll('\\','/')).sort().filter(f=>{
 const stat=fs.lstatSync(work+'/'+f)
 assert.ok(!stat.isSymbolicLink(),'Symlink in distribution: '+f)
 if(stat.isDirectory())return false
 assert.ok(stat.isFile()&&allow.has(f),'Unexpected file in release/windows: '+f)
 return true
})
files()
run('-xf',runtime,'-C',work)
assert.equal(fs.readFileSync(work+'/version','utf8').trim(),engine)
fs.renameSync(work+'/electron.exe','output/runtime/electron.exe')
const asar=work+'/resources/default_app.asar'
if(fs.existsSync(asar))fs.unlinkSync(asar)
const app=work+'/resources/app'
mkdir(app)
for(const f of ['main.cjs','preload.cjs','save-store.cjs','package.json'])fs.copyFileSync('desktop/'+f,app+'/'+f)
for(const f of ['index.html','lite.html'])fs.copyFileSync(f,app+'/'+f)
fs.copyFileSync('THIRD-PARTY.md',work+'/THIRD-PARTY.md')
fs.copyFileSync('node_modules/three/LICENSE',work+'/THREE-LICENSE.txt')
fs.copyFileSync('release/steam/art/shortcut-icon.png',app+'/icon.png')
const source=exe.NtExecutable.from(fs.readFileSync('output/runtime/electron.exe'),{ignoreCert:true})
const res=exe.NtExecutableResource.from(source)
const ico=exe.Data.IconFile.from(fs.readFileSync('release/steam/art/project-mars.ico'))
const groups=exe.Resource.IconGroupEntry.fromEntries(res.entries)
assert.ok(groups.length)
for(const e of groups)exe.Resource.IconGroupEntry.replaceIconsForResource(res.entries,e.id,e.lang,ico.icons.map(x=>x.data))
const versions=exe.Resource.VersionInfo.fromEntries(res.entries)
assert.ok(versions.length)
for(const vi of versions){
 vi.setFileVersion(...version,0,1033);vi.setProductVersion(...version,0,1033)
 vi.setStringValues({lang:1033,codepage:1200},{FileDescription:'火星计划 · Project Mars',ProductName:'Project Mars',CompanyName:'',OriginalFilename:'ProjectMars.exe',InternalName:'ProjectMars',LegalCopyright:''})
 vi.outputToResourceEntries(res.entries)
}
res.outputResource(source)
fs.writeFileSync(work+'/ProjectMars.exe',Buffer.from(source.generate()))
assert.equal(hash(app+'/index.html'),hash('index.html'))
const lic=fs.readdirSync(work)
assert.ok(lic.includes('LICENSE')&&lic.includes('LICENSES.chromium.html'))
allow.delete('resources/default_app.asar')
allow.delete('electron.exe')
const paths=files()
assert.deepEqual(paths,[...allow].filter(x=>!x.endsWith('/')).sort())
mkdir('release/steam/SteamPipe')
fs.writeFileSync('release/steam/SteamPipe/payload.sha256',paths.map(f=>hash(work+'/'+f)+'  '+f).join('\n')+'\n')
console.log('Prepared Windows x64',work,paths.length,'files')
if(!process.argv.includes('--unpacked')){
 const dist=path.resolve('release/Project-Mars-Windows-x64.zip')
 run('-a','-cf',dist,'-C',work,'.')
 const list=execFileSync('tar.exe',['-tf',dist],{encoding:'utf8',windowsHide:true})
 for(const f of ['ProjectMars.exe','resources/app/index.html','resources/app/main.cjs','resources/app/save-store.cjs','LICENSES.chromium.html','THREE-LICENSE.txt'])assert.ok(list.includes(f))
 assert.doesNotMatch(list,/default_app|pilot\.json|evacuation\.json|credentials|\.git\//i)
 console.log('ZIP',fs.statSync(dist).size,hash(dist))
}
