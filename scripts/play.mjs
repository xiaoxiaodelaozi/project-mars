import http from 'node:http'
import fs from 'node:fs'
const port=Number(process.env.PORT||4173)
http.createServer((q,r)=>{
 const pathname=q.url.split('?')[0]
 const file=new Map([['/','index.html'],['/index.html','index.html'],['/lite.html','play.html'],['/play.html','play.html']]).get(pathname)
 if(!file)return r.writeHead(404).end()
 r.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'})
 fs.createReadStream(file).pipe(r)
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
