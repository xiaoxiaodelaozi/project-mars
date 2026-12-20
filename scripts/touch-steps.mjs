import assert from 'node:assert/strict'
export async function touchPrologue(p){
 const cdp=await p.context().newCDPSession(p)
 const tap=id=>p.locator('[data-act="touch-'+id+'"]:visible').last().tap()
 const hold=async(selector,dy,wait)=>{
    const b=await p.locator(selector).boundingBox()
    assert.ok(b,selector+' visible')
    const x=b.x+b.width/2,y=b.y+b.height/2+dy*b.height
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
    try{await p.waitForFunction(wait,null,{timeout:7500})}
    finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
 }
 for(let i=0;i<2;i++){
   await tap('track');await p.waitForTimeout(190)
   await hold('#stick',-.4,()=>document.querySelector('#waypoint span').textContent.startsWith('互动  '))
   await tap('use')
   await p.waitForFunction(stage=>JSON.parse(localStorage.getItem('projectMars.port7.v1'))?.ops?.stage===stage,i+1)
 }
 await tap('track')
 await hold('[data-hold="Space"]',0,()=>document.querySelector('#task').textContent.includes('首航点火'))
 await tap('home');await tap('use')
 await p.waitForFunction(()=>document.querySelector('#leftCount').textContent==='8,199,999,999')
}
export async function touchTerminal(p,target){
 await p.tap('[data-act=wheel]:visible')
 await p.tap('[data-act="go-'+target+'"]')
}
