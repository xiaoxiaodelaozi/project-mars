import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const entryOnly=process.argv[2]==='--publish-entry'
const mobileOnly=process.argv[2]==='--publish-mobile'
if(!entryOnly&&!mobileOnly&&process.argv[2]!=='--publish')throw Error('Specify --publish, --publish-entry or --publish-mobile.')
const target=process.env.MARS_PAGES_REPO
assert.match(target||'',/^[A-Za-z0-9-]+\/[A-Za-z0-9_.-]+$/,'Set MARS_PAGES_REPO to your separate Pages repository (owner/name)')
const repo='repos/'+target
function api(endpoint,data,method='POST'){
 const args=['api',repo+'/'+endpoint]
 if(data)args.push('--method',method,'--input','-')
 return JSON.parse(execFileSync('gh',args,{encoding:'utf8',input:data?JSON.stringify(data):undefined,maxBuffer:3000000,windowsHide:true}))
}
const base=api('git/ref/heads/main').object.sha
const parent=api('git/commits/'+base).tree.sha
const files=api('git/trees/'+parent).tree
const bytes=fs.readFileSync('index.html')
assert.ok(bytes.equals(fs.readFileSync('lite.html')))
const digest=createHash('sha256').update(bytes).digest('hex')
const play=fs.readFileSync('play.html','utf8')
assert.ok(play.includes(digest)&&play.includes(String(bytes.length))&&Buffer.byteLength(play)<20000)
if(entryOnly||mobileOnly){
  const id=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')
  assert.equal(files.find(f=>f.path==='index.html')?.sha,id)
  if(mobileOnly){
    const launcherId=createHash('sha1').update('blob '+Buffer.byteLength(play)+'\0').update(play).digest('hex')
    assert.equal(files.find(f=>f.path==='play.html')?.sha,launcherId)
    assert.ok([id,launcherId].includes(files.find(f=>f.path==='lite.html')?.sha))
  }
}
const tree=(mobileOnly?['lite.html']:entryOnly?['play.html','lite.html']:['index.html','lite.html','play.html']).map(path=>{
 const content=path==='index.html'?bytes.toString('utf8'):play
 assert.ok(content.includes('火星计划')&&content.length>(path==='index.html'?50000:4000)&&!content.includes('D:\\'))
 return {mode:'100644',type:'blob',path,content}
})
const result=api('git/trees',{base_tree:parent,tree})
if(result.sha===parent){console.log(base);process.exit(0)}
const commit=api('git/commits',{tree:result.sha,message:mobileOnly?'Start legacy mobile links with the same verified progress page':entryOnly?'Add download progress and validated cache for the shared game':'Update game and mobile edition',parents:[base]})
console.log(api('git/refs/heads/main',{sha:commit.sha,force:false},'PATCH').object.sha)
