// Portable-only addition to the sandboxed preload. The web and Steam builds
// keep their native storage instructions. No filesystem API crosses the bridge.
window.addEventListener('DOMContentLoaded',()=>{
 const panel=document.getElementById('panel')
 if(!panel)return
 const copy={
   'zh-CN':['进度和上一份备份都在游戏旁的 ProjectMarsData / Saves，导出的存档与船票在 ProjectMarsData / Exports。','已导出','导出失败，请检查目录权限和磁盘空间。'],
   'zh-TW':['進度和上一份備份都在遊戲旁的 ProjectMarsData / Saves，匯出的存檔與船票在 ProjectMarsData / Exports。','已匯出','匯出失敗，請檢查資料夾權限和磁碟空間。'],
   en:['Find saves and the previous backup in ProjectMarsData / Saves next to the game. Exported saves and boarding passes go to ProjectMarsData / Exports.','Exported','Export failed. Check folder permissions and free space.'],
   ja:['セーブと前回のバックアップはゲームと同じ場所の ProjectMarsData / Saves に、書き出したデータと搭乗券は ProjectMarsData / Exports に保存されます。','保存しました','保存できません。フォルダーの権限と空き容量を確認してください。']
 }
 const lines=()=>copy[document.documentElement.lang]||copy['zh-CN']
 let message=''
 function update(){
   if(panel.dataset.page!=='backup'){message='';return}
   const text=panel.querySelector('.note')
   if(!text||!(text.textContent.includes('ProjectMarsPort07')||text.dataset.local==='portable'))return
   const next=lines()[0]+(message?'  '+message:'')
   if(text.textContent===next)return
   text.dataset.local='portable'
   text.setAttribute('role','status')
   text.style.overflowWrap='anywhere'
   text.textContent=next
 }
 const observer=new MutationObserver(update)
 observer.observe(panel,{attributes:true,attributeFilter:['data-page'],childList:true,subtree:true})
 ipcRenderer.on('portable-export',(_,name)=>{
   if(panel.dataset.page==='backup'){
     message=name?lines()[1]+'  '+name:lines()[2]
     update()
   }
 })
 update()
})
