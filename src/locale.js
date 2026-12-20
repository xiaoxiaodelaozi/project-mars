// Dictionaries are generated from the translatable source strings and the authored TSV files.
const text=__DATA__
export const names=['简体中文','English','日本語','繁體中文']
export const tags=['zh-CN','en','ja','zh-TW']
const key='mars.locale'
function selected(){
 let match
 try{match=localStorage.getItem(key)}catch{}
 const query=new URLSearchParams(location.search).get('lang')
 if(tags.includes(query))return tags.indexOf(query)
 if(tags.includes(match))return tags.indexOf(match)
 const language=navigator.language||''
 if(/^ja/i.test(language))return 2
 if(/^zh-(tw|hk|hant|mo)/i.test(language))return 3
 return 0
}
export const language=selected(),english=language===1
export const loc=i=>text[language][i]
export const chapterName=n=>['第 '+n+' 章','Chapter '+n,'第'+n+'章','第 '+n+' 章'][language]
export const flightName=n=>['第 '+n+' 班','Flight '+n,'第'+n+'便','第 '+n+' 班'][language]
export const shipName=name=>english?name:'「'+name+'號」'.replace('號',language===3?'號':'号')
export function flightReport(n,count){
 return [
   '第 '+n+' 班已升空，'+count+' 人飞往火星。',
   'Flight '+n+' departed for Mars with '+count+(count==='1'?' passenger.':' passengers.'),
   '第'+n+'便が離陸しました。'+count+'人が火星へ向かっています。',
   '第 '+n+' 班已升空，'+count+' 人飛往火星。'
 ][language]
}
export function setLanguage(index){
 if(index===language)return true
 if(!tags[index])return false
 try{localStorage.setItem(key,tags[index])}catch{}
 const dest=new URL(location.href)
 dest.searchParams.delete('lang')
 try{if(localStorage.getItem(key)!==tags[index])dest.searchParams.set('lang',tags[index])}catch{dest.searchParams.set('lang',tags[index])}
 if(window.marsDesktop&&dest.href!==location.href){location.reload();return true}
 if(dest.href===location.href)location.reload()
 else location.replace(dest.href)
 return true
}
export function applyLocale(){
 const dict=new Map(text[0].map((k,i)=>[k,loc(i)]))
 const local=str=>dict.has(str.trim())?str.replace(str.trim(),dict.get(str.trim())):str
 document.documentElement.lang=tags[language]
 if(language){
   const iter=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
   while(iter.nextNode()){
     const el=iter.currentNode
     if(!['SCRIPT','STYLE'].includes(el.parentElement?.tagName)&&el.nodeValue.length<1000)el.nodeValue=local(el.nodeValue)
   }
   for(const attr of ['title','aria-label','content'])for(const e of document.querySelectorAll('['+attr+']'))e.setAttribute(attr,local(e.getAttribute(attr)))
   document.title=local(document.title)
 }
 const menu=document.querySelector('#localeMenu span')
 menu.lang=tags[language];menu.textContent=names[language]
 if(language){
  document.querySelector('.wordmark h1').insertAdjacentHTML('beforeend','<span class="translatedLogo">'+['','PROJECT<br><b>MARS</b>','火星計画','火星計畫'][language]+'</span>')
 }
}
export function languagePage(){
 const aux=['切换后会自动保存并回到标题页。','Your progress is saved. Changing the language returns you to the title screen.','言語を変更すると自動保存され、タイトル画面に戻ります。','切換後會自動儲存並返回標題畫面。'][language]
 const heading=['界面语言','Language','言語','介面語言'][language]
 return '<header><h2>'+heading+'</h2><button class="x" data-act="close" aria-label="'+['关闭','Close','閉じる','關閉'][language]+'">×</button></header><div class="body">'+
 names.map((name,i)=>'<button lang="'+tags[i]+'" data-act="locale-'+i+'" class="rowbtn chooseLocale '+(i===language?'current':'')+'">'+name+(i===language?'　✓':'')+'</button>').join('')+'<p>'+aux+'</p></div>'
}
