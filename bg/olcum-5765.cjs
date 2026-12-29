'use strict';
// Dedicated, unprivileged, disposable Edge profile. No existing browser is attached.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),a=require('node:assert/strict');
const {chromium}=require('playwright-core'),{inspect}=require('./dayaniklilik-kanit.cjs');
const sha='beef6e474a8ad5fe2ff033b041e13596a05e54db',session=crypto.randomUUID(),probe=process.argv[2]==='--probe';
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
process.chdir(__dirname);
const manifest=fs.readFileSync('paket.json');
a.equal(hash(manifest),'0c0895ec14837843b8a1820977250dfaf06545e90ae4e473c63cd64833c6ac40');
const files=new Map();
for(const [key,digest] of Object.entries(JSON.parse(manifest))){
 const bytes=fs.readFileSync(key);a.equal(hash(bytes),digest,key);files.set('/'+key,bytes);
}
a.equal(files.size,235);
const types={'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.json':'application/json','.wasm':'application/wasm','.png':'image/png','.webmanifest':'application/manifest+json','.svg':'image/svg+xml'};
let origin;
const server=http.createServer((req,res)=>{
 if(req.method!=='GET'||'http://'+req.headers.host!==origin){res.writeHead(403);return res.end()}
 const url=req.url.split('?')[0],key=url==='/'?'/index.html':url;
 if(!files.has(key)){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':types[path.extname(key)]||'application/octet-stream','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'});
 res.end(files.get(key));
});
const streams=new Map(),active=new Set(),logs=new Map();
let b;
const dir=path.join(__dirname,(probe?'KISA-':'OLCUM-')+session);
function record(h,row){
 const fd=streams.get(h),data={session,sha,hours:h,...row};
 fs.writeSync(fd,JSON.stringify(data)+'\n');fs.fsyncSync(fd);logs.get(h).push(data)
}
async function main(){
 await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
 origin='http://127.0.0.1:'+server.address().port;
 b=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-networking']});
 const ctx=await b.newContext({locale:'tr-TR',timezoneId:'Europe/Istanbul',serviceWorkers:'block'});
 await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 await ctx.routeWebSocket(/.*/,()=>{});
 await ctx.addInitScript(()=>{
   if(window.top!==window||!location.href.startsWith("http://127.0.0.1:"))return;
   for(const [k,v] of Object.entries({'set.karsilamaAcilis':'0','set.autoListen':'0','set.talkMode':'klasik','set.speakOn':'0','set.openGreet':'0','set.omegaAuto':'0','set.eodOn':'0','set.proLevel':'kapali','set.bgOto':'0','isimSarti.v1':true,'gelisim.v1':true})){
     localStorage.setItem('jarvisapp.'+k,JSON.stringify(v))
   }
   window.SpeechRecognition=window.webkitSpeechRecognition=undefined;
   if(navigator.mediaDevices)Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,writable:true,value:async()=>{throw new Error('Test profili, medya kapalı')}});
 });
 const p=await ctx.newPage();let errors=0,navigations=0;
 p.on('pageerror',error=>{errors++;console.error('PAGE',String(error.stack||error).slice(0,600))});p.on('crash',()=>errors++);p.on('framenavigated',f=>{if(f===p.mainFrame())navigations++});
 await p.goto(origin+'/');await p.waitForFunction(()=>typeof window.SaturnCore?.diagnose==='function');await p.waitForTimeout(3500);
 a.equal(navigations,1);a.equal(errors,0);
 const doc=await p.evaluate(()=>performance.timeOrigin);
 fs.mkdirSync(dir);console.log('Satürn 57.6.5 — Edge',b.version(),'235 dosya doğrulandı.',dir);
 const start=performance.now(),base=Date.now(),stamp=t=>new Date(t).toISOString();
 for(const h of (probe?[0]:[24,72])){
  streams.set(h,fs.openSync(path.join(dir,h+'.jsonl'),'wx'));logs.set(h,[]);active.add(h);
  record(h,{status:probe?'PROBE':'START',at:stamp(base),engine:b.version(),scope:'Edge, yerel tanı. Dış bağlantı, mikrofon ve kamera yok.'});
 }
 let last=start,prev=base,n=0,heap0,nodes0;
 while(active.size){
  const t=performance.now(),wall=Date.now(),elapsed=t-start,gap=t-last;
  a.ok(gap<=105000&&wall-prev<=105000&&wall>=prev&&Math.abs(wall-base-elapsed)<5000,'Oturum kesintisi veya saat farkı');
  let timer;
  const m=await Promise.race([p.evaluate(async()=>{
    const result=await window.SaturnCore.diagnose();
    if(!result.includes('Yüklenen bileşen'))throw Error('Tanı başarısız');
    return {doc:performance.timeOrigin,heap:performance.memory?.usedJSHeapSize||null,log:store.get('core.log',[]).length,nodes:document.querySelectorAll('*').length};
  }),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Tanı zaman aşımı')),30000)})]).finally(()=>clearTimeout(timer));
  a.equal(m.doc,doc);a.equal(navigations,1);a.equal(errors,0);a.ok(m.log<=80&&m.heap>0);
  if(n===30){heap0=m.heap;nodes0=m.nodes}
  if(n>=30)a.ok(m.heap<heap0+256*1024*1024&&m.nodes<=nodes0+2500,'Bellek veya DOM sınırı');
  const row={at:stamp(wall),status:probe?'PROBE_SAMPLE':'SAMPLE',n,elapsed:Math.round(elapsed),gap:Math.round(gap),ms:Math.round(performance.now()-t),...m,ok:true};
  console.log(row.at,n,'sn',Math.round(row.elapsed/1000),'heap',m.heap,'DOM',m.nodes);
  for(const h of active){
    record(h,row);
    if(probe){
      if(n>=2){record(h,{status:'PROBE_END',at:stamp(Date.now())});active.delete(h);console.log('PROBE 3/3. Gerçek 24/72 saat sonucu değildir.')}
    }else if(Math.min(elapsed,wall-base)>=h*3600000&&n>=h*60){
      const end={session,sha,hours:h,status:'END',at:row.at,finishedAt:stamp(Date.now()),samples:n+1,elapsed:row.elapsed,result:'PASS'};
      const proof=inspect([...logs.get(h),end],{sha,hours:h});a.ok(proof.pass,JSON.stringify(proof));
      record(h,end);active.delete(h);console.log('PASS',h,JSON.stringify(proof));
    }
  }
  prev=wall;last=t;n++;
  if(active.size)await p.waitForTimeout(Math.max(0,(probe?2000:60000)-(performance.now()-t)));
 }
}
main().catch(e=>{
 for(const h of active)record(h,{at:new Date().toISOString(),status:'FAIL',error:'Ölçüm tamamlanamadı'});
 console.error('Kesintisiz çalışma doğrulanamadı.',e.stack);process.exitCode=1
}).finally(async()=>{for(const fd of streams.values())fs.closeSync(fd);if(b)await b.close();server.close()});
