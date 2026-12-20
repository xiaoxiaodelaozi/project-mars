import fs from 'node:fs'
import path from 'node:path'
import {parse} from 'acorn'
import {Converter} from 'opencc-js'

const zh=Converter({from:'cn',to:'tw'})
const contains=x=>/[\u3400-\u9fff]/.test(x)
const escape=x=>JSON.stringify(x)
const lex=new Map()
const files=new Map()
export const translated=new Map()
if(fs.existsSync('locales'))for(const file of fs.readdirSync('locales').filter(x=>x.endsWith('.tsv'))){
  for(const line of fs.readFileSync('locales/'+file,'utf8').split(/\r?\n/)){
   if(!line||line.startsWith('#'))continue
   const [key,en,ja,tw]=line.split('\t')
   if(!key||!en||!ja)throw Error('bad locale row '+line)
   translated.set(key,[en,ja,tw||zh(key)])
  }
}
export function pieces(str){
 const bits=str.split(/(<[^<>]*>|[<>]|[\s]*　+[\s]*)/g).filter(Boolean)
 // Keep individual choice labels and accessible attributes separate from markup.
 return bits.flatMap(x=>!contains(x)?[x]:x.startsWith('<')||x.includes('aria-label=')?x.split(/([\u3400-\u9fff][^"<>]*[\u3400-\u9fff]|[\u3400-\u9fff])/).filter(Boolean):x.split(/^(\s+)|(\s+)$/g).filter(Boolean))
}
function idOf(key,file){
 if(!lex.has(key))lex.set(key,{id:lex.size,file})
 return lex.get(key).id
}
function rewrite(s,file){
 const tree=parse(s,{sourceType:'module',ecmaVersion:'latest'})
 const spans=[]
 function scan(n){
    if(!n||typeof n!=='object')return
    if(n.type==='Literal'&&typeof n.value==='string'&&contains(n.value)){
       const bits=pieces(n.value)
       const out=bits.map(x=>contains(x)?'__loc('+idOf(x,file)+')':escape(x)).join('+')
       spans.push([n.start,n.end,'('+out+')'])
    }else for(const v of Object.values(n))if(typeof v==='object')scan(v)
 }
 scan(tree)
 if(!spans.length)return s
 for(const [a,b,out] of spans.reverse())s=s.slice(0,a)+out+s.slice(b)
 return 'import {loc as __loc} from "./locale.js";\n'+s
}
export function prepare(){
 for(const file of fs.readdirSync('src').sort()){
   if(!file.endsWith('.js')||file==='locale.js')continue
   files.set(file,rewrite(fs.readFileSync('src/'+file,'utf8'),file))
 }
 const html=fs.readFileSync('src/page.html','utf8')
 for(const token of html.matchAll(/>([^<>]+)</g)){
   const k=token[1].trim()
   if(contains(k)&&!k.includes('document.')&&!k.includes('<!--'))idOf(k,'page.html')
 }
 for(const token of html.matchAll(/(?:title|aria-label|content)="([^"]+)"/g))if(contains(token[1]))idOf(token[1],'page.html')
}
export function languages(){
 const keys=[...lex.keys()]
 return [keys,...[0,1,2].map(i=>keys.map(k=>translated.get(k)?.[i]??(i===2?zh(k):k)))]
}
export function describe(){
 fs.mkdirSync('output/locale',{recursive:true})
 let groups={}
 for(const [key,{id,file}] of lex){
   if(!translated.has(key))(groups[file]??=[]).push([id,key])
 }
 const missing=Object.values(groups).flat()
 console.log(lex.size+' strings / '+missing.length+' untranslated')
 fs.writeFileSync('output/locale/missing.json',JSON.stringify(groups,null,1))
 fs.writeFileSync('output/locale/catalog.json',JSON.stringify([...lex.keys()]))
 fs.writeFileSync('output/locale/missing.txt',Object.entries(groups).map(([k,l])=>k+' '+l.map(([i,t])=>i+'='+t).join('|')).join('\n'))
}
export function i18nPlugin(){
 return { name:'strings',setup(build){
  build.onLoad({filter:/[\\/]src[\\/][\w-]+\.js$/},args=>{
    const name=path.basename(args.path)
    if(name==='locale.js'){
     const data=fs.readFileSync(args.path,'utf8')
     return {contents:data.replace('__DATA__',()=>escape(languages())),loader:'js'}
    }
    if(files.has(name))return {contents:files.get(name),loader:'js'}
  })
 }}
}
if(process.argv[1]?.endsWith('translation.mjs')){prepare();describe()}
