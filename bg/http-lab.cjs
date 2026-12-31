const http=require('node:http'),fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=p=>fs.readFileSync(p,'utf8'),sw=read('sw.js'),shell=vm.runInNewContext(sw.split("self.addEventListener")[0]+';SHELL'),base=read('index.html'), scripts=Array.from(base.matchAll(/<script[^>]+src="([^"]+)/g)).map(m=>m[1]);
console.log('Eksik',shell.filter(p=>p!=='./'&&!fs.existsSync(p.split('?')[0])),'Önbellek dışında',scripts.filter(p=>!shell.includes(p)));
const files=JSON.parse(read('paket.json'));
const icons=JSON.parse(read('manifest.webmanifest')).icons.map(i=>i.src);
const required=[...icons,'anatomi/anatomi.json','anatomi/anatomi.bin','anatomi/three-r187.module.min.js','anatomi/three-r187.core.min.js'];
assert.deepEqual(required.filter(p=>!files[p]),[], 'Paketin uygulama simgesi veya 3B kaynakları yok');
const atlas=JSON.parse(read('anatomi/anatomi.json')),binary=fs.readFileSync('anatomi/anatomi.bin');
assert(atlas.parca.length>0);
for(const {vo,vn,io,fn} of atlas.parca){
 assert(vo>=0&&vn>0&&fn>0&&vo+6*vn<=io&&io+6*fn<=binary.length);
 for(let i=io;i<io+6*fn;i+=2)assert(binary.readUInt16LE(i)<vn);
}
console.log('PASS atlas',atlas.parca.length);
const server=http.createServer((req,res)=>{
 const p=req.url.slice(1).split('?')[0]||'index.html';if(!Object.hasOwn(files,p)||!fs.existsSync(p)){res.writeHead(404);res.end();return}res.end(fs.readFileSync(p))
});
server.listen(0,'127.0.0.1',async()=>{
 try {
 const root='http://127.0.0.1:'+server.address().port+'/';
 const paths=shell.map(p=>new URL(p,root).href);assert.equal(new Set(paths).size,paths.length);
 for(let i=0;i<paths.length;i+=10)await Promise.all(paths.slice(i,i+10).map(async u=>{
 const r=await fetch(u);assert.equal(r.status,200,u);const b=Buffer.from(await r.arrayBuffer());assert.ok(b.length);const name=new URL(u).pathname.slice(1)||'index.html';
 assert.equal(require('node:crypto').createHash('sha256').update(b).digest('hex'),files[name],name);
 if(/^anatomi\/three-.*\.js$/.test(name)){
   require('node:child_process').execFileSync(process.execPath,['--input-type=module','--check'],{input:b});
 }else if(name.endsWith('.js'))new vm.Script(b.toString(),{filename:u});
 }));
 assert(required.filter(p=>p.startsWith('anatomi/')).every(p=>shell.includes(p)));
 assert(shell.includes('komut-kaydi-ozet.json')&&shell.includes('gok/gokyuzu.json'));
 assert.equal(JSON.parse(read('komut-kaydi-ozet.json')).toplam.komut,JSON.parse(read('komut-kaydi.json')).komutlar.length);
 assert(JSON.parse(read('gok/gokyuzu.json')).yildiz.length>1000);
 console.log('PASS HTTP',paths.length);assert(scripts.every(s=>shell.includes(s)&&s.endsWith('?v=58.0.16')));console.log('PASS HTML/SW',scripts.length);
 }finally{server.close()}
});
