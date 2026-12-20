// Included only in the standalone portable zip. Set session paths before
// Electron creates a browser window or acquires its single-instance lock.
const fs=require('node:fs')
const path=require('node:path')

module.exports=function portableProfile(app){
 try{
   const physical=fs.realpathSync.native(path.dirname(app.getPath('exe')))
   if(!/^[a-bd-z]:\\/i.test(physical))throw new Error('Extract the portable edition to a writable local drive other than C:.')
   function sub(base,name){
     const full=path.join(base,name)
     if(!fs.existsSync(full))fs.mkdirSync(full)
     const stat=fs.lstatSync(full)
     if(!stat.isDirectory()||stat.isSymbolicLink()||fs.realpathSync.native(full).toLowerCase()!==full.toLowerCase()){
       throw new Error('Use an ordinary folder without junctions for '+name)
     }
     return full
   }
   const root=sub(physical,'ProjectMarsData')
   const temp=sub(root,'Temp'),exports=sub(root,'Exports')
   const cache=sub(root,'Cache'),session=sub(root,'Session')
   const saves=sub(root,'Saves')
   sub(saves,/^\d{1,20}$/.test(process.env.SteamAppUser||'')?process.env.SteamAppUser:'Local')
   const folders={temp,appData:root,userData:root,sessionData:session,crashDumps:sub(root,'CrashDumps'),downloads:exports}
   for(const [name,value] of Object.entries(folders))app.setPath(name,value)
   app.setAppLogsPath(sub(root,'Logs'))
   for(const key of ['TEMP','TMP','TMPDIR'])process.env[key]=temp
   process.env.APPDATA=root
   process.env.LOCALAPPDATA=session
   process.env.CUDA_CACHE_PATH=sub(cache,'CUDA')
   app.commandLine.appendSwitch('disk-cache-dir',cache)
   app.commandLine.appendSwitch('user-data-dir',root)
   return {root,routeDownloads(s){
     // Only the two game exports are accepted, each with a fresh filename.
     const pending=new Set()
     s.on('will-download',(event,item,contents)=>{
       const name=item.getFilename()
       if(!item.getURL().startsWith('blob:')||!/^ProjectMars-(?:\d{4}-\d{2}-\d{2}\.json|Port07-\d+\.png)$/.test(name)){
         event.preventDefault()
         return
       }
       const {name:stem,ext}=path.parse(name)
       let file=path.join(exports,name),n=1
       while(pending.has(file)||fs.existsSync(file))file=path.join(exports,stem+'-'+(++n)+ext)
       pending.add(file)
       item.setSavePath(file)
       item.once('done',(_,state)=>{
         pending.delete(file)
         if(contents&&!contents.isDestroyed())contents.send('portable-export',state==='completed'?path.basename(file):null)
       })
     })
   }}
 }catch(e){
   require('electron').dialog.showErrorBox('火星计划 · Project Mars',
      '便携版需要完整解压到 C 盘以外的可写目录。请保留 ProjectMarsData 内的存档。\n\n'+e.message)
   app.exit(1)
   throw e
 }
}
