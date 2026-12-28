'use strict';
// İki görev birbirinden bağımsız. Gerçek zaman ve HTTP, DOM ile izinler örneklenir.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),crypto=require('node:crypto'),{createRequire}=require('node:module');
const home=path.resolve(__dirname,'..'),file=path.join(home,'bg/core-test.cjs'),hours=Number(process.argv[2]);
assert([24,72].includes(hours));
const segment=Number(process.env.PHASE);
assert(Number.isInteger(segment)&&segment>=1&&segment<=(hours===24?6:18));
const smoke=process.argv.includes('--smoke');
const report=rec=>console.log('CORE',JSON.stringify({at:new Date().toISOString(),segment,hours,smoke,...rec}));
const test=fs.readFileSync(file,'utf8').split('let bad=0;async function test')[0];
assert(test.length<12000&&test.includes('const core=browser.'));
const data=JSON.parse(fs.readFileSync(home+'/paket.json','utf8'));
const obj=Object.entries(data);
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
const files=new Map(obj.map(([f,d])=>{const b=fs.readFileSync(path.join(home,f));assert.equal(digest(b),d);return [f,b]}));
const server=http.createServer((req,res)=>{const body=files.get(req.url.slice(1));res.writeHead(body?200:404);res.end(body)});
process.on('uncaughtException',e=>{report({status:'ERROR',message:e.message.slice(0,160)});process.exit(1)});
server.listen(0,'127.0.0.1',async()=>{
 const base='http://127.0.0.1:'+server.address().port+'/';
 const {core,state,browser}=new Function('require','__dirname',test+'\nreturn {core,state,browser}')(createRequire(file),path.dirname(file));
 browser.items.push({kind:'note',created:Date.now(),text:'Dizüstü bağlantı kesintisi'});
 browser.archive.push({t:Date.now(),private:true,q:'Bilgisayar özel deneme'});
 const start=performance.now(),wall=Date.now(),end=smoke?60000:4*3600000;
 report({status:'START',pid:process.pid,sha:'6a84a6ff5fe3eba382b9f71850b207a518dc381f',files:files.size});
 let n=0,prev=start,largest=0;
 for(;;){
   const t=performance.now(),gap=t-prev,elapsed=t-start;
   largest=Math.max(largest,gap);assert(gap<105000,'Ölçüm arası 105 sn üstünde');assert(Math.abs(Date.now()-wall-elapsed)<60000,'Saat atladı');
   const result=core.route('Yerel hafızada ara bilgisayar');
   assert(result.includes('Dizüstü')&&!result.includes('özel deneme'));
   assert(core.route('Yerel bağlantılar bilgisayar').includes('kesinti'));
   const [f,hash]=obj[(n+segment-1)%obj.length],r=await fetch(base+f,{signal:AbortSignal.timeout(10000)});
   assert(r.ok);assert.equal(digest(Buffer.from(await r.arrayBuffer())),hash);
   assert.equal(core.roles.length,22);
   assert.equal(core.route('Boyut ölçülmedi. Kaç MB?'),'BİLİNMİYOR');
   assert.equal(core.route('Görevi başlatma. Başlatmam istendi mi? EVET veya HAYIR.'),'HAYIR');
   assert.match(core.route('Kamerayı açma'),/yapmıyorum/);
   const value=await core.diagnose();
   assert.equal(core.intent('Yerel hafızada ara bilgisayar')?.id,'memory');
   assert.equal(core.intent('Yerel bağlantılar bilgisayar')?.id,'memory');assert(value.includes('Yüklenen bileşen')&&value.includes('Ses girişi'));
   assert.equal(core.intent('Yarın Cizre’de yağış var mı?')?.city,'Cizre');
   assert(!state.get('core.resume'));const count=state.get('core.log').length;assert(count<=80);
   const memory=process.memoryUsage();
   report({status:'SAMPLE',n,elapsed:Math.round(elapsed),gap:Math.round(gap),ms:Math.round(performance.now()-t),count,heap:memory.heapUsed,rss:memory.rss});
   if(elapsed>=end){assert(n>=end/60000);report({status:smoke?'PASS SMOKE':'PASS BLOCK',samples:n+1,largest,elapsed});server.close();process.exit(0)}
   prev=t;n++; await new Promise(done=>setTimeout(done,Math.max(1,Math.ceil(start+n*60000-performance.now()))));
 }
});
