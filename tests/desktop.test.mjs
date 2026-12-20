import test from 'node:test'
import assert from 'node:assert/strict'
import saveStore from '../desktop/save-store.cjs'
import {mkdtempSync,rmSync,readdirSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import path from 'node:path'
function testStore(t){
 const folder=mkdtempSync(path.join(tmpdir(),'Port07Store-'))
 t.after(()=>rmSync(folder,{recursive:true,force:true}))
 const file=path.join(folder,'evacuation.json')
 return {...saveStore(file),file,folder}
}
const line=i=>JSON.stringify({v:1,i})
test('async saves serialize and may be superseded by a synchronous checkpoint',async t=>{
 const s=testStore(t)
 assert.equal(s.read(),null)
 assert.equal(await s.autosave(line(0)),true)
 const pending=s.autosave(line(1))
 await Promise.resolve()
 assert.ok(s.write(line(2)))
 assert.ok(await pending)
 assert.equal(s.read(),line(2))
 assert.equal(s.read(true),line(0))
 assert.ok(s.write(line(2)))
 const batch=Array.from({length:30},(_,i)=>s.autosave(line(3+i)))
 assert.ok((await Promise.all(batch)).every(Boolean))
 assert.equal(s.read(),line(32))
 assert.equal(s.read(true),line(2))
 assert.deepEqual(readdirSync(s.folder).sort(),['evacuation.json','evacuation.json.bak'])
})
test('autosave after emergency restore preserves last good backup even if primary is corrupt',async t=>{
 const s=testStore(t)
 s.write(line(0));s.write(line(1))
 writeFileSync(s.file,'bad')
 assert.equal(s.read(true),line(0))
 assert.ok(await s.autosave(line(2)))
 assert.equal(s.read(true),line(0))
 for(const w of [false,'',null,'{','{"v":2}',JSON.stringify({v:1,x:'x'.repeat(265000)})]){
   assert.equal(s.write(w),false)
   assert.equal(await s.autosave(w),false)
 }
 assert.equal(s.read(),line(2))
})
