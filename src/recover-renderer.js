import {lite} from './lite.js'

// Keep the input canvas, player, vehicle controllers and active mission alive.
// Replacing the whole document here would drop a towed object or a flight.
export function recoverRenderer(canvas,world,settings,checkpoint,notify){
 const original={draw:world.draw,resize:world.resize,surface:world.surface}
 let stage=original,spare=null,backup=null,plan=null
 const view=()=>stage.surface()
 world.surface=()=>plan??={
    project:(...args)=>view().project(...args),
    screen:(...args)=>view().screen(...args),
    set state(state){view().state=state},
    get state(){return view().state}
 }
 function switchTo(next){
   const city=plan?.state
   stage=next
   if(city)stage.surface().state=city
   world.draw=stage.draw;world.resize=stage.resize
   world.resize(settings.quality)
 }
 canvas.addEventListener('webglcontextlost',event=>{
   event.preventDefault()
   if(stage!==original)return
   checkpoint()
   if(!spare){
      spare=document.createElement('canvas')
      spare.id='standbyRenderer';spare.setAttribute('aria-hidden','true')
      canvas.after(spare)
      backup=lite(spare,world)
   }
   spare.hidden=false
   document.body.classList.add('lite')
   switchTo(backup)
   notify('显卡连接中断，已切换兼容画面。进度保留。',3400)
 })
 canvas.addEventListener('webglcontextrestored',()=>{
   if(stage===original)return
   switchTo(original)
   spare.hidden=true
   spare.width=spare.height=1
   document.body.classList.remove('lite')
   notify('三维画面已恢复',1800)
 })
}
