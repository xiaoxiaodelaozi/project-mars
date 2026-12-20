// A single printable boarding pass pointing directly to the public web build.
import {browser} from './browser.mjs'
import fs from 'node:fs'
import qr from 'qrcode-generator'
import readQR from 'jsqr'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const url=process.env.MARS_SHARE_URL||'https://xiaoxiaodelaozi.github.io/project-mars-port07/play.html?v=073d3670c36c'
assert.equal(new URL(url).protocol,'https:')
const code=qr(0,'Q')
code.addData(url)
code.make()
const size=code.getModuleCount(),quiet=4,span=size+quiet*2
const cells=[]
for(let row=0;row<size;row++)for(let col=0;col<size;col++)if(code.isDark(row,col))cells.push('M'+(col+quiet)+' '+(row+quiet)+'h1v1h-1Z')
const svg='<svg aria-label="扫码进入游戏" viewBox="0 0 '+span+' '+span+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fffaf1"/><path fill="#0b1722" d="'+cells.join('')+'"/></svg>'
const art='release/steam/art/'
const embed=path=>'data:image/png;base64,'+fs.readFileSync(art+path+'.png').toString('base64')
const W=1080,H=1620
const out='release/火星计划-扫码试玩.png',work='output/playwright/pass/'
fs.mkdirSync(work,{recursive:true})
const b=await browser()
try{
 const p=await b.newPage({viewport:{width:W,height:H}})
 const stamp=embed('vertical')
 const page=`<html lang="zh-CN"><head><meta charset="utf-8"><style>
 *{box-sizing:border-box}
 body{margin:0;color:#111f2c;background:#040d19;font-family:"Microsoft YaHei","Segoe UI",sans-serif}
 main{position:absolute;inset:27px 35px 29px;overflow:hidden;border-radius:28px;background:#fff5de}
 .image{height:1020px;position:relative;background-image:url("${stamp}");background-position:50% 6%;background-size:cover}
 .image:before{content:"";position:absolute;inset:61% 0 0;background:linear-gradient(transparent,#090d18ab 58%,#050c18)}
 .strap{position:absolute;color:#ffeccc;bottom:41px;left:58px;right:55px;font-size:45px;letter-spacing:2.2px;font-weight:600;display:flex;align-items:center;justify-content:space-between}
 .stripe{font:900 23px/1.1 Consolas,monospace;letter-spacing:.17em;color:#ff8654}
 .tear{position:absolute;left:0;right:0;top:1018px;height:5px;background:repeating-linear-gradient(to right,#fff5de 0 17px,#060d17 17px 30px)}
 .tear:before,.tear:after{content:"";position:absolute;background:#040d19;border-radius:50%;height:64px;width:64px;top:-30px}
 .tear:before{left:-32px}.tear:after{right:-32px}
 .bottom{position:absolute;inset:1067px 50px 40px 58px}
 .tag,.label{font:700 24px/1.3 Consolas,monospace;letter-spacing:.16em}
 .tag{display:inline-flex;align-items:center;gap:14px}
 .tag b{font:700 24px "Microsoft YaHei",sans-serif;background:#e35220;color:white;padding:5px 15px 6px;letter-spacing:2px}
 .airports{display:flex;align-items:center;font-weight:800;letter-spacing:4px;font-size:74px;line-height:1.2;margin:28px 0 0;gap:27px}
 .airports i{position:relative;width:119px;height:4px;background:#e05525;transform:translateY(3px)}
 .airports i:after{content:"";position:absolute;right:0;top:-11px;transform:rotate(45deg);width:21px;height:21px;border:solid #e05525;border-width:5px 5px 0 0}
 .routes{display:flex;justify-content:space-between;width:447px;margin:2px 0 0;color:#46505a;font:700 30px/1.4 Bahnschrift,Arial,sans-serif;letter-spacing:.29em}
 .routes span:last-child{padding-right:9px}
 .blurb{position:absolute;bottom:71px;font-size:31px;font-weight:650;line-height:1.67;letter-spacing:.7px}
 .label{position:absolute;bottom:0;display:inline-flex;align-items:center;gap:20px;font-size:22px;color:#364852}
 .label:before{content:"";height:25px;width:86px;background:repeating-linear-gradient(109deg,#101e2a 0 4px,transparent 4px 9px)}
 .scanner{position:absolute;top:0;right:0;text-align:center;font-size:28px;font-weight:700;letter-spacing:.08em}
 .scanner svg{display:block;width:${span*7}px;height:${span*7}px;margin:0 auto 11px}
 .note{color:#485562;font-size:23px;letter-spacing:.055em;margin-top:5px}
 </style></head><body><main><div class="image"><div class="strap">第一班，只有一个座位。<span class="stripe">PORT / 07</span></div></div><div class="tear"></div>
 <div class="bottom"><div class="tag"><b>登机牌</b>BOARDING PASS</div>
 <div class="airports">地球<i></i>火星</div><div class="routes"><span>EARTH</span><span>MARS</span></div>
 <div class="blurb">开车采矿，接回受困的人。<br>亲手把 82 亿人送上火星。</div>
 <div class="label">PROJECT MARS　 07 — 0001</div>
 <div class="scanner">${svg}扫码或长按识别试玩<div class="note">手机、电脑均可直接打开</div></div></div>
 </main></body></html>`
 await p.setContent(page)
 await p.evaluate(()=>document.fonts.ready)
 assert.ok(await p.evaluate(()=>{
   const box=s=>document.querySelector(s).getBoundingClientRect()
   return box('.blurb').right+20<box('.scanner').left&&box('.scanner').bottom<box('main').bottom-12&&box('.blurb').top>box('.routes').bottom+6
 }),'Ticket type area must not overlap the code or route')
 await p.screenshot({path:out})
}finally{await b.close()}
const ff=args=>execFileSync('ffmpeg.exe',['-v','error','-nostdin','-y',...args],{windowsHide:true,maxBuffer:15000000})
for(const width of [1080,720,540,360]){
 const variant=work+'forwarded-'+width+'.jpg'
 const height=width*H/W
 ff(['-i',out,'-vf','scale='+width+':'+height+':flags=lanczos','-q:v','8','-frames:v','1',variant])
 const pixels=ff(['-i',variant,'-pix_fmt','rgba','-f','rawvideo','-frames:v','1','-'])
 const ticket=readQR(new Uint8ClampedArray(pixels),width,height)
 assert.equal(ticket?.data,url,'QR verification at '+width+'px')
 console.log('Decoded URL at',width,height,ticket.data)
}
