const {app,BrowserWindow,ipcMain,Menu,session}=require('electron')
const fs=require('node:fs'),path=require('node:path')
const {pathToFileURL}=require('node:url')
app.setName('Project Mars')
app.setAppUserModelId('ProjectMars.Port07')
const test=app.commandLine.hasSwitch('port07-test')
// Portable builds carry their own profile. The normal Steam payload has no
// portable module or flag and retains its existing per-user save location.
const portable=require('./package.json').portable===true
const profile=portable?require('./portable.cjs')(app):null
const root=profile?.root??(test?fs.mkdtempSync(path.join(app.getPath('temp'),'ProjectMarsQA-')):path.join(app.getPath('appData'),'ProjectMarsPort07'))
const user=process.env.SteamAppUser&&/^\d{1,20}$/.test(process.env.SteamAppUser)?process.env.SteamAppUser:'Local'
const saveDir=path.join(root,'Saves',user)
fs.mkdirSync(saveDir,{recursive:true})
app.setPath('userData',root)
const dest=path.join(saveDir,'evacuation.json')
const store=require('./save-store.cjs')(dest)
let win
if(!app.requestSingleInstanceLock())app.quit()
else{
 app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}})
 app.on('window-all-closed',()=>app.quit())
 app.whenReady().then(()=>{
  const file=path.join(__dirname,'index.html'),origin=pathToFileURL(file).href
  const valid=sender=>sender===win?.webContents&&sender.getURL().split('?')[0]===origin
  Menu.setApplicationMenu(null)
  if(profile)profile.routeDownloads(session.defaultSession)
  session.defaultSession.setPermissionRequestHandler((contents,perm,respond)=>respond(valid(contents)&&['fullscreen','pointerLock'].includes(perm)))
  session.defaultSession.webRequest.onBeforeRequest({urls:['http://*/*','https://*/*','ws://*/*','wss://*/*']},(details,cb)=>cb({cancel:true}))
  ipcMain.on('read-save',(e,backup)=>{e.returnValue=valid(e.sender)?store.read(backup):null})
  ipcMain.on('write-save',(e,raw)=>{e.returnValue=valid(e.sender)&&store.write(raw)})
  ipcMain.handle('auto-save',(e,raw)=>valid(e.sender)&&store.autosave(raw))
  ipcMain.on('quit-game',e=>{if(valid(e.sender))app.quit()})
  ipcMain.on('switch-fullscreen',e=>{if(valid(e.sender))win.setFullScreen(!win.isFullScreen())})
  win=new BrowserWindow({
   title:'火星计划 · Project Mars',show:false,width:1480,height:880,minWidth:960,minHeight:600,
   backgroundColor:'#081624',autoHideMenuBar:true,icon:path.join(__dirname,'icon.png'),
   webPreferences:{contextIsolation:true,sandbox:true,nodeIntegration:false,webSecurity:true,webviewTag:false,
    backgroundThrottling:!test,preload:path.join(__dirname,'preload.cjs'),spellcheck:false,allowRunningInsecureContent:false}
  })
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
  win.webContents.on('will-navigate',(event,url)=>{if(url.split('?')[0]!==origin)event.preventDefault()})
  win.webContents.on('before-input-event',(e,input)=>{
    if(input.type==='keyDown'&&!input.isAutoRepeat&&(input.key==='F11'||(input.alt&&input.key==='Enter'))){
     e.preventDefault();win.setFullScreen(!win.isFullScreen())
    }
  })
  if(!test)win.once('ready-to-show',()=>{win.maximize();win.show()})
  win.on('closed',()=>{win=null})
  win.loadFile(file)
 })
}
