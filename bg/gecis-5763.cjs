'use strict';
// Gerçek hizmet çalışanıyla iki sürüm. Yeni, yalıtılmış, kimliksiz yerel profil.
const {chromium}=require('playwright'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const versions=['57.6.2','57.6.3'];
let dir=path.resolve(process.argv[2]),off=false;
const server=http.createServer((req,res)=>{
 if(off){req.socket.destroy();return;}
 const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
 const f=path.resolve(dir,name);
 if(!f.startsWith(dir+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);return res.end();}
 const type={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png'}[path.extname(f)]||'application/octet-stream';
 res.writeHead(200,{'cache-control':'no-store','content-type':type});fs.createReadStream(f).pipe(res);
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port+'/';
 const browser=await chromium.launch({args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
 try{
  const c=await browser.newContext({acceptDownloads:false,locale:'tr-TR',timezoneId:'Europe/Istanbul'});
  await c.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await c.routeWebSocket(/.*/,()=>{});
  const p=await c.newPage();p.setDefaultTimeout(20000);
  const msg=type=>p.evaluate(type=>new Promise((resolve,reject)=>{
    const channel=new MessageChannel();const timer=setTimeout(()=>reject(Error('message timeout')),5000);
    channel.port1.onmessage=e=>{clearTimeout(timer);resolve(e.data)};
    navigator.serviceWorker.controller.postMessage({type},[channel.port2]);
  }),type);
  const load=async ver=>{
    const r=await p.goto(base,{waitUntil:'domcontentloaded'});a(r.ok());
    await p.waitForFunction(v=>typeof APP_V!=='undefined'&&APP_V===v&&navigator.serviceWorker.controller&&window.jarvisKomutlar?.KAT.length===2700,ver);
    const count=await p.evaluate(async v=>(await (await caches.open('jarvis-app-'+v)).keys()).length,ver);
    a(count>=207);console.log('PASS APP',ver,'cache entries',count,'offline',off);
  };
  await load(versions[0]);await p.waitForTimeout(4100);
  const end=await p.evaluate(()=>{
    startTimer(360000,'deneme');store.set('oplog',[{id:'probe63',tool:'hesapla',status:'başarısız',t:Date.now()-5000}]);
    store.set('core.memory',false);return timers.at(-1).end;
  });
  const info=async tag=>console.log('SWSTATE',tag,await msg('surum'),await p.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;return [reg.active.state,navigator.serviceWorker.controller.state,await caches.keys(),await Promise.all(['cur','prev'].map(async k=>(await(await caches.open('saturn-meta')).match('./__meta/'+k))?.json()))]}));
  await info('prior');
  dir=path.resolve(process.argv[3]);
  await p.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;await reg.update()});
  let status;
  for(let i=0;i<50;i++){await p.waitForTimeout(400);status=await msg('surum');if(status.cur==='57.6.3')break}
  await info('reported');a.equal(status.prev,versions[0]);
  await p.waitForFunction(async()=>{const reg=await navigator.serviceWorker.ready;return reg.active.state==='activated' && navigator.serviceWorker.controller?.state==='activated'});
  await p.waitForTimeout(1300);
  await info('ready');
  status=await msg('surum');
  a.equal(status.cur,versions[1]);a.equal(status.prev,versions[0]);
  off=true;
  async function verify(v){
   await load(v);
   await p.waitForFunction(x=>timers.length===1&&timers[0].end===x,end);
   const ok=await p.evaluate(()=>opLog.some(r=>r.id==='probe63'&&r.status==='başarısız')&&store.get('core.memory',true)===false);
   a(ok); console.log('PASS preserved timer deadline, preference, previous failure',v);
  }
  await verify(versions[1]);a((await msg('sabitle')).ok);
  await verify(versions[0]);a((await msg('coz')).ok);
  await verify(versions[1]);
  console.log('PASS gerçek Chromium çevrimdışı 57.6.2 → 57.6.3 → 57.6.2 → 57.6.3');
 }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1)});
