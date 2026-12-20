// Localize graphics and captions for a recording made in the matching locale.
// Preserve the verified Mandarin performances and mix across all three cuts.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {browser} from './browser.mjs'
const base='output/film141/'
const read=path=>fs.readFileSync(path,'utf8')
const config={
 en:{column:1,font:'Segoe UI',size:69,title:'Project Mars · Launch Pad 07',credit:'Gameplay footage   ·   AI-generated Mandarin dialogue',logo:'PROJECT <b>MARS</b>'},
 ja:{column:2,font:'Yu Gothic',size:67,title:'火星計画・第7発射台',credit:'ゲームプレイ映像　·　中国語音声はAI合成',logo:'火星計画'},
 'zh-TW':{column:3,font:'Microsoft JhengHei',size:66,title:'火星計畫 · 七號發射臺',credit:'實機畫面　·　AI 合成中文配音',logo:'火星計畫'}
}
export async function localizeFilm(dir,lang,tl){
 const c=config[lang]
 assert.ok(c,lang)
 assert.equal(tl.lang,lang)
 const original=JSON.parse(read(base+'timeline.json'))
 assert.equal(original.game,tl.game)
 assert.equal(original.frames,tl.frames)
 assert.deepEqual(tl.scenes,original.scenes,'All frame boundaries must match the dialogue master')
 const edits=JSON.parse(read('scripts/film-lines.json'))
 const times=JSON.parse(read(base+'subtitles.json'))
 assert.equal(times.length,edits.length)
 const captions=times.map((cue,n)=>{
    const row=edits[n]
    assert.equal(cue.id,row[0])
    const words=row[c.column]
    assert.ok(words&&!/[{}\\\r\n]/.test(words))
    assert.ok(words.length/(cue.end-cue.start)<(lang==='en'?19:13),'Check reading time: '+words)
    return {...cue,words}
 })
 const delivery=dir+'deliverables/'
 fs.mkdirSync(delivery,{recursive:true})
 // In the primary edit, all timing and screen positions have been checked
 // against the game HUD. Only the words and typeface change.
 let n=0
 const ass=read(base+'burn.ass')
   .replaceAll('Microsoft YaHei,66',c.font+','+c.size).replaceAll('Microsoft YaHei,39',c.font+',39')
   .replace(/^Dialogue:.*$/gm,row=>{
     const prefix=row.slice(0,row.indexOf('}')+1)
     if(row.includes(',Credit,'))return prefix+c.credit
     const text=captions[n++].words
     const highlight=text.replace(/8\.2 billion|one seat|15 this time|One person|82億人|一席|15人|一人|82 億人|一個座位|15 個人|一個人/,s=>'{\\1c&H77C2FF&}'+s+'{\\1c&HFAFBFF&}')
     return prefix+highlight
   })
 assert.equal(n,captions.length)
 fs.writeFileSync(dir+'burn.ass',ass)
 fs.writeFileSync(dir+'subtitles.json',JSON.stringify(captions,null,2))
 const srt=read(base+'deliverables/Project-Mars-gameplay-zh-CN.srt').replace(/^\uFEFF/,'').trim().split(/\r?\n\r?\n/)
 assert.equal(srt.length,captions.length)
 const chunks=srt.map((block,i)=>block.split(/\r?\n/).slice(0,2).concat([captions[i].words]).join('\r\n'))
 fs.writeFileSync(delivery+'Project-Mars-gameplay-'+lang+'.srt','\uFEFF'+chunks.join('\r\n\r\n')+'\r\n')
 const b=await browser()
 try{
   const p=await b.newPage({viewport:{width:1280,height:405}})
   const en=lang==='en'
   await p.setContent('<!doctype html><html lang="'+lang+'"><meta charset="utf-8"><style>*{box-sizing:border-box}body{margin:0;color:#fff4df;display:grid;place-items:center;height:100vh}main{text-align:center;transform:skewX(-7deg);font:900 '+(en?'127px/1.2 Arial Black, Arial':'210px/1.23 '+c.font)+';white-space:nowrap;letter-spacing:'+(en?'0.018em':'0.085em')+'}b{color:#ff7a44;font-weight:900}span{display:flex;align-items:center;gap:35px;height:60px;padding-left:9px;letter-spacing:.43em;font:700 48px/1 Segoe UI;letter-spacing:.32em}span:before,span:after{content:"";height:6px;background:#f77442;flex:1}</style><body><main>'+c.logo+(en?'':'<span>PROJECT MARS</span>')+'</main></body></html>')
   await p.evaluate(()=>document.fonts.ready)
   const r=await p.locator('main').boundingBox()
   assert.ok(r.width<1260&&r.height<393&&r.x>0&&Math.abs(r.y+r.height/2-202.5)<1,JSON.stringify(r))
   const widths=await p.evaluate(({captions,c})=>{
     const g=document.createElement('canvas').getContext('2d')
     g.font='bold '+c.size+'px '+c.font
     return captions.map(q=>g.measureText(q.words).width+q.words.length*1.3)
   },{c,captions})
   assert.ok(Math.max(...widths)<1680,'Caption too wide: '+captions[widths.indexOf(Math.max(...widths))].words)
   await p.screenshot({path:dir+'title.png',omitBackground:true})
 }finally{await b.close()}
 return {title:c.title,logo:dir+'title.png'}
}
