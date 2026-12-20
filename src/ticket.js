import {language} from './locale.js'
import {epilogue} from './letters.js'
const two=n=>String(Math.floor(n)).padStart(2,'0')
export function boardingPass(s){
 const ending=epilogue(s),c=s.campaign
 const cv=document.createElement('canvas')
 cv.width=1600;cv.height=900
 const ctx=cv.getContext('2d')
 const paper='#f7f2e7',navy='#172d3d',muted='#536574',red='#da481f'
 const text=(str,x,y,size,col=navy,weight=600,max=1400,serif=false)=>{
   ctx.font=weight+' '+size+'px '+(serif?'Georgia,Songti SC,SimSun,serif':'Bahnschrift,Microsoft YaHei,system-ui,sans-serif')
   ctx.fillStyle=col;ctx.fillText(str,x,y,max)
 }
 const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
 const line=(x,y,X,Y,color,width=1)=>{
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
 }
 const dot=(x,y,r,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
 const gradient=ctx.createLinearGradient(0,0,1600,900)
 gradient.addColorStop(0,'#0c1e34');gradient.addColorStop(.75,'#26465d');gradient.addColorStop(1,'#aa533e')
 rect(0,0,1600,900,gradient)
 for(let i=0;i<670;i++)dot((i*813.7)%1600,(i*i*678.79)%900,.4+i%11*.11,'#eee3d272')
 ctx.save()
 ctx.beginPath();ctx.roundRect(74,72,1452,756,30);ctx.clip()
 rect(74,72,1452,756,paper);rect(74,72,1452,121,red)
 ctx.save();ctx.translate(122,104);ctx.scale(.524,.524)
 if(language===0)for(const part of document.querySelectorAll('#title h1 svg path')){
   ctx.fillStyle=paper
   ctx.fill(new Path2D(part.getAttribute('d')),part.getAttribute('fill-rule')||'nonzero')
 }
 if(language)text(['','MARS','火星計画','火星計畫'][language],0,94,108,paper,800,458)
 ctx.restore()
 text('P R O J E C T   M A R S',395,145,27,paper)
 text('最后一班　 /　 纪念船票',704,144,29,paper,600,383)
 rect(1112,72,414,756,'#132c41')
 const bg=ctx.createLinearGradient(0,145,0,757)
 bg.addColorStop(0,'#11243c');bg.addColorStop(.61,'#394969');bg.addColorStop(1,'#ed8047')
 rect(1112,72,414,756,bg)
 for(let i=0;i<273;i++)dot(1117+(i*453.81)%410,103+(i*i*79.3)%545,.5+i%6*.21,'#f7ede5b0')
 const sphere=ctx.createLinearGradient(1249,516,1498,853)
 sphere.addColorStop(0,'#ffc285');sphere.addColorStop(.27,'#ec7442');sphere.addColorStop(.62,'#a04432');sphere.addColorStop(1,'#482b3f')
 dot(1460,795,302,'#f0ae7b40');dot(1460,795,295,sphere)
 ctx.save()
 ctx.beginPath();ctx.arc(1460,795,295,0,Math.PI*2);ctx.clip()
 for(let k=0;k<25;k++){
   ctx.lineWidth=6+4*(k%4);ctx.strokeStyle=k%2?'#e75a333e':'#812d362e'
   ctx.beginPath();ctx.moveTo(1093,650+k*12);ctx.bezierCurveTo(1350,806+k*10,1330,500+k*10,1570,510+k*11);ctx.stroke()
 }
 ctx.restore()
 ctx.strokeStyle='#f9e4bf83';ctx.lineWidth=2
 for(const r of [316,330,370]){
  ctx.beginPath();ctx.arc(1460,795,r,3.18,5);ctx.stroke()
 }
 ctx.save();ctx.translate(1312,373);ctx.rotate(.56)
 const part=new Path2D('M-16 58 L-35 66 L-16 12 Q-22 -84 0 -108 Q22 -84 16 12 L35 66 L16 58 L12 76 L-12 76Z')
 ctx.fillStyle=paper;ctx.fill(part)
 rect(-16,-30,32,12,red);rect(-16,24,32,8,red);dot(0,-57,9,navy)
 ctx.fillStyle='#ff9e51';ctx.fill(new Path2D('M-11 81 L0 262 L11 81 Z'))
 ctx.fillStyle=paper;ctx.fill(new Path2D('M-5 81 L0 183 L5 81 Z'))
 ctx.restore()
 text('七号发射台',1162,143,30,paper)
 text('P O R T    0 7',1162,181,21,'#94ebdf')
 text('0 7   /   0 7',1271,758,28,paper)
 for(let y=94;y<825;y+=19)line(1111,y,1111,y+10,'#d2c6bc',2)
 ctx.restore()
 for(const y of [72,828])dot(1112,y,17,'#122b40')
 text('地球　 /　 EARTH',123,270,26,muted)
 text('火星　 /　 MARS',704,270,26,muted)
 text('地球最后一人',120,356,62,navy,800,379)
 text('全员抵达',701,356,62,navy,800,350)
 line(537,328,642,328,red,6);line(619,308,642,328,red,6);line(619,348,642,328,red,6)
 line(122,397,1052,397,'#b6b9b4',2)
 const stats=[['安全抵达','8,200,000,000'],['行动用时',[two(s.time/3600),two(s.time/60%60),two(s.time%60)].join(':')],['发射班次',s.launches.toLocaleString('en-US')],['乘客心愿',c.contracts+' / 64']]
 for(const [i,[label,val]] of stats.entries()){
   const x=[123,437,662,886][i]
   text(label,x,449,23,muted,600,190)
   text(val,x,497,38,navy,700)
 }
 line(122,533,1052,533,'#b6b9b4',2)
 text(ending.title,124,597,40,red,700)
 text(ending.voice,124,652,31,navy,500,903,true)
 let code=c.choices.reduce((a,n)=>a*2+n,0)
 text('编号　PM07–'+String(code).padStart(3,'0')+'–'+s.launches,123,766,23,muted)
 for(let i=0,x=618;x<1038;i++){
   const n=(i+17)*(code+1)*(s.launches+1)
   const w=1+Math.abs(Math.floor(Math.sin(n)*5))
   rect(x,719,w,53,navy);x+=w+3+i%3
 }
 return cv
}
