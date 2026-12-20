// Touch adapter for the end-to-end run. Only looks at visible buttons. All
// motion is delivered as browser touch events, including holding and dragging.
import assert from 'node:assert/strict'
export function controls(R){
 const {p,cdp,step}=R
 let held=null
 const send=async(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[{x:pt.x,y:pt.y,id:1}]:[]})
 const pos=async sel=>p.evaluate(sel=>{
   const e=Array.from(document.querySelectorAll(sel)).find(n=>n.offsetHeight&&n.offsetWidth)
   if(!e)return
   e.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'})
   const b=e.getBoundingClientRect()
   const x=b.left+b.width/2,y=b.top+b.height/2,ob=document.elementFromPoint(x,y)
   if(e.contains(ob))return {x,y}
   throw Error('Cannot touch '+sel+' at '+[x,y]+', hit '+(ob?.outerHTML||'outside').slice(0,90))
 },sel)
 const pointer=async(x,y)=>{await send('touchStart',{x,y});await send('touchEnd')}
 const tap=async sel=>{
    const pt=await pos(sel)
    assert.ok(pt,'Control is missing: '+sel)
    const old=held
    if(old)await send('touchEnd')
    await pointer(pt.x,pt.y)
    if(old)await send('touchStart',old)
 }
 const click=id=>tap('[data-act="'+id+'"]')
 const key=async k=>{
    if(k==='p'){if(await p.isVisible('#panel[data-page=pause]'))return tap('#panel .primary');return tap('#pauseButton')}
    if(k==='t'&&await p.isVisible('#panel[data-page=talent]')){
      await tap('#panel .x')
      if(await p.isVisible('#panel[data-page=wheel]'))await tap('#panel .ret')
      return
    }
    if(k==='t'&&await p.isVisible('#fingers [data-act=talent]'))return tap('#fingers [data-act=talent]')
    if(k==='b')return click('letter')
    if(k==='1'||k==='2')return click('answer-'+(Number(k)-1))
    if(k==='u')return (await p.isVisible('#cityHUD'))?click('plan-exit'):tap('#fingers .surface')
    if(k==='-')return click('plan-minus')
    if(k==='r')return (await p.isVisible('#cityHUD'))?click('plan-reset'):click('touch-home')
    if(['m','l','g','t'].includes(k)){
       if(await p.isVisible('#fingers .return'))return click('touch-return')
       await tap('#fingers .menu')
       await click('go-'+({m:'rover',l:'eva',g:'orbit',t:'talent'}[k]))
       return
    }
    const action={h:'touch-track',e:'touch-use',y:'touch-lock',f:'touch-forge',v:'pulse',z:'skill-0',x:'skill-1',c:'skill-2'}[k]
    assert.ok(action,'No touch binding for '+k)
    if(['x','z','c','v'].includes(k)&&!await p.isVisible('[data-act="'+action+'"]'))return
    await click(action)
 }
 async function down(k){
    if(k==='ArrowLeft'){
      if(!held)return
      for(let j=0;j<6;j++){
        held.x-=75
        await send('touchMove',held);await step(1,70)
      }
      return
    }
    const sel=k==='e'?'#cityFix':k==='Space'?'#fingers [data-hold="Space"]':'#stick'
    const pt=await pos(sel)
    assert.ok(pt,'Cannot hold '+k+': '+sel)
    if(k==='w')pt.y-=41
    if(k==='d')pt.x+=41
    held=pt;await send('touchStart',held)
 }
 async function up(k){if(k!=='ArrowLeft'&&held){await send('touchEnd');held=null}}
 return {key,down,up,pointer,tap}
}
