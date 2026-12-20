const fs=require('node:fs')
const io=fs.promises

// Explicit saves (checkpoints, imports, closing the window) are durable before
// returning. A pending autosave cannot replace a newer checkpoint or its backup.
module.exports=function saveStore(path){
 let epoch=0,tail=Promise.resolve(),recovering=false
 const valid=raw=>{
   try{return typeof raw==='string'&&raw.length<=262144&&JSON.parse(raw)?.v===1}
   catch{return false}
 }
 const read=(backup=false)=>{
   if(backup)recovering=true
   try{return fs.readFileSync(path+(backup?'.bak':''),'utf8')}catch{return null}
 }
 const opts={encoding:'utf8',flush:true}
 const write=raw=>{
   if(!valid(raw))return false
   try{
     fs.writeFileSync(path+'.tmp',raw,opts)
     if(!recovering&&fs.existsSync(path)){
       fs.copyFileSync(path,path+'.bak.tmp')
       fs.renameSync(path+'.bak.tmp',path+'.bak')
     }
     fs.renameSync(path+'.tmp',path)
     epoch++;recovering=false
     return true
   }catch{return false}
 }
 const autosave=raw=>{
   if(!valid(raw))return Promise.resolve(false)
   const seq=++epoch
   tail=tail.then(async()=>{
     if(epoch!==seq)return true
     const tmp=path+'.auto.tmp',bak=path+'.auto.bak.tmp'
     try{
       await io.writeFile(tmp,raw,opts)
       if(seq!==epoch)return true
       let copied=false
       if(!recovering){
         try{await io.copyFile(path,bak);copied=true}
         catch(e){if(e.code!=='ENOENT')throw e}
       }
       // No await between the revision check and the two atomic replacements.
       if(seq!==epoch)return true
       if(copied&&!recovering)fs.renameSync(bak,path+'.bak')
       fs.renameSync(tmp,path)
       recovering=false
       return true
     }catch{return false}
     finally{
       if(seq!==epoch)await Promise.allSettled([io.unlink(tmp),io.unlink(bak)])
     }
   }).catch(()=>false)
   return tail
 }
 return {read,write,autosave}
}
