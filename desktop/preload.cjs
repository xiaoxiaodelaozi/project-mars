const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('marsDesktop',{
 readSave:(backup=false)=>ipcRenderer.sendSync('read-save',Boolean(backup)),
 autosave:text=>ipcRenderer.invoke('auto-save',text),
 writeSave:text=>ipcRenderer.sendSync('write-save',text),
 fullscreen:()=>ipcRenderer.send('switch-fullscreen'),
 quit:()=>ipcRenderer.send('quit-game')
})
