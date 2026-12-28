const http=require('node:http'),fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=p=>fs.readFileSync(p,'utf8'),sw=read('sw.js'),shell=vm.runInNewContext(sw.split("self.addEventListener")[0]+';SHELL'),base=read('index.html'), scripts=Array.from(base.matchAll(/<script[^>]+src="([^"]+)/g)).map(m=>m[1]);
console.log('Eksik',shell.filter(p=>p!=='./'&&!fs.existsSync(p.split('?')[0])),'Önbellek dışında',scripts.filter(p=>!shell.includes(p)));
const server=http.createServer((req,res)=>{
 const p=req.url.slice(1).split('?')[0]||'index.html';if(!/^[a-z0-9.-]+$/i.test(p)||!fs.existsSync(p)){res.writeHead(404);res.end();return}res.end(fs.readFileSync(p))
});
server.listen(0,'127.0.0.1',async()=>{
 try {
 const root='http://127.0.0.1:'+server.address().port+'/';
 const paths=shell.map(p=>new URL(p,root).href);assert.equal(new Set(paths).size,paths.length);
 for(let i=0;i<paths.length;i+=10)await Promise.all(paths.slice(i,i+10).map(async u=>{
 const r=await fetch(u);assert.equal(r.status,200,u);const b=Buffer.from(await r.arrayBuffer());assert.ok(b.length);if(u.match(/\.js(\?|$)/))new vm.Script(b.toString(),{filename:u});
 }));
 console.log('PASS HTTP',paths.length);assert(scripts.every(s=>shell.includes(s)&&s.endsWith('?v=57.2.0')));console.log('PASS HTML/SW',scripts.length);
 }finally{server.close()}
});
