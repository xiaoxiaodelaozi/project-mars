import {chapterName} from './locale.js'
import {availableHub,structures} from './orbital.js'
const $=id=>document.getElementById(id)
const set=(id,txt)=>{const el=$(id);if(el.textContent!==txt)el.textContent=txt}
const stageNames=['回收卫星','修复接口','运送货舱']
const targets=['失联卫星','受损接口','运输舱']
export function dockingHUD(s,eva,touch){
 const f=eva.state,{x,y,front}=eva.gps(),m=$('evaTarget'),work=f.yard,busy=work&&(f.mount||f.finish)
 const c=s.campaign,o=c.orbital,project=structures[o.built],available=availableHub(c)
 const out=!front||x<.06||x>.94||y<.1||y>.89
 m.hidden=$('evaAim').hidden=!!busy
 const hud=$('evaHUD'),action=$('evaAction'),info=$('yardStats')
 hud.classList.toggle('sealing',!!f.mount)
 hud.classList.toggle('complete',!!f.finish)
 hud.classList.toggle('yard',work)
 if(!busy){
    m.style.left=Math.min(.923,Math.max(.077,x))*100+'%'
    m.style.top=Math.min(.8,Math.max(.2,y))*100+'%'
    m.className=(f.tow?'tow ':'')+(out?'out':'')
    m.firstElementChild.style.transform='rotate('+(out?Math.atan2(y-.5,x-.5):Math.PI/4)+'rad)'
    m.lastElementChild.textContent=(work?(f.tow?'轨道船坞':targets[f.phase]):f.tow?'救援站':'太空舱')+' · '+Math.ceil(f.distance)+' m'
 }
 const label=work?(f.finish?'轨道工程':project?.[0]||'轨道补给'):'轨道救援'
 set('evaBand',label+'　 /　 '+(work?f.finish?'已完成':String(f.phase+1)+' / 3':'舱外作业'))
 const title=work?f.finish?'运输舱已对接':f.tow?'拖回船坞':stageNames[f.phase]:f.tow?'拖回对接口':'找回漂流舱'
 set('evaTitle',title)
 set('evaSpeed',f.mount?'锁紧　'+f.mount.index+' / 3　·　旋转　'+f.mount.turns:f.finish?'永久设施　'+o.built+' / 3':f.speed.toFixed(1)+' m/s　'+(work?'永久设施　'+o.built+' / 3':'已救回 '+c.evac+' 舱'))
 const use=touch?'点互动':'E',aim=touch?'点导航':'H',thrust=touch?'推摇杆':'W'
 const sw=touch?'点工程':'R　轨道工程'
 info.hidden=!!f.mount||f.tow
 const more=project?project[0]+'　·　'+project[1]:'双倍生产 75 秒'
 if(f.finish)set('yardStats',f.receipt)
 else if(work)set('yardStats',more)
 else set('yardStats',available?sw+'　 /　'+(project?.[0]||'轨道补给'):project?'轨道工程　·　'+chapterName(1+(project[2]>>3)):'请先阅读火星来信')
 let ready=f.near,prompt
 if(f.finish){
   ready=true
   prompt=available?(use+'　接收下一次作业'):(touch?'点返回，继续撤离':'L　返回甲板，继续撤离')
 }else if(f.mount){
   const r=f.mount,k=r.slots[r.index],dir=(k>4?'↻　':'↺　')+Math.min(k,8-k)
   ready=!k
   prompt=ready?(touch?'点锁紧，固定这一圈':'E　锁紧当前触点'):dir+'　'+(touch?'点箭头，将橙色触点对准顶部':'按 A 或 D，将橙色触点对准顶部')
 }else if(f.near){
   prompt=use+'　'+(work?f.tow?'交付拖挂物':f.phase===1?'接上维修夹':'连接磁索':f.tow?'交接乘客':'连接磁索')
 }else if(out)prompt=aim+'　对准目标'
 else prompt=thrust+'　'+(f.tow?(work?'送往轨道船坞':'拖往蓝色对接口'):work&&f.phase===1?'靠近顶部有灯的圆形接口':'接近目标')+'　·　'+use
 action.className=ready?'near':''
 set('evaAction',prompt)
 $('evaControls').hidden=!!busy
 $('sealControls').hidden=!f.mount
 $('equipmentHint').hidden=!!busy||!s.campaign.cells&&!f.reel||touch&&!f.reel
 hud.classList.toggle('hasCell',!$('equipmentHint').hidden&&!f.tow)
}
