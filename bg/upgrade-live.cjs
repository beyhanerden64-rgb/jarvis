// İki gerçek kaynak ağacı. Tek kullanımlık kullanıcı profili, yerel HTTP dışında trafik yok.
'use strict';
const {chromium,webkit,devices}=require('playwright'), http=require('node:http'), fs=require('node:fs'), assert=require('node:assert/strict');
let root='onceki',offline=false;
const server=http.createServer((req,res)=>{
 if(offline){req.socket.destroy();return}
 const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
 if(name==='denetim.html'){res.writeHead(200,{'Content-Type':'text/html'});res.end('<title>Denetim</title>');return}
 if(!/^[\w.-]+$/.test(name)||!fs.existsSync(root+'/'+name)||!fs.statSync(root+'/'+name).isFile()){res.writeHead(404);res.end();return}
 const mime={html:'text/html',js:'application/javascript',css:'text/css',webmanifest:'application/manifest+json',json:'application/json',png:'image/png',svg:'image/svg+xml'};
 res.writeHead(200,{'Cache-Control':'no-store','Content-Type':mime[name.split('.').at(-1)]||'application/octet-stream'});res.end(fs.readFileSync(root+'/'+name));
});
const base='http://127.0.0.1:8000/';
const protect=async c=>{
 await c.routeWebSocket(/.*/,()=>{});
 await c.route(/^https?:\/\/(?!127\.0\.0\.1:8000\/)/,r=>r.abort());
};
const sw=(p,type)=>p.evaluate(type=>new Promise((resolve,reject)=>{
 const channel=new MessageChannel();const t=setTimeout(()=>reject(Error('Yanıt gecikti')),5000);
 channel.port1.onmessage=e=>{clearTimeout(t);resolve(e.data)};
 navigator.serviceWorker.controller.postMessage({type},[channel.port2]);
}),type);
async function upgrade(b){
 const c=await b.newContext(), p=await c.newPage();await protect(c);
 await p.goto(base+'denetim.html');
 await p.evaluate(async()=>{localStorage.setItem('denetim','sakla');await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});await navigator.serviceWorker.ready});
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
 assert.equal((await sw(p,'surum')).cur,'57.0.3');console.log('PASS LIVE ilk önbellek 57.0.3');
 root='.';
 await p.evaluate(async()=>{const r=await navigator.serviceWorker.ready;const changed=new Promise(ok=>navigator.serviceWorker.addEventListener('controllerchange',()=>ok(),{once:true}));await r.update();await changed});
 // controllerchange ilk anda gelir. activate içindeki waitUntil bitince eski önbellek bilgisi kesinleşir.
 console.log('Geçiş anı',await p.evaluate(()=>navigator.serviceWorker.controller.state),await sw(p,'surum'));
 await p.waitForFunction(()=>navigator.serviceWorker.controller?.state==='activated',null,{timeout:15000});
 console.log('Önbellekler',await p.evaluate(()=>caches.keys()));
 const v=await sw(p,'surum');console.log('Etkin sürümler',v);assert.equal(v.cur,'57.1.0');assert.equal(v.prev,'57.0.3');
 console.log('PASS LIVE 57.1.0 kuruldu, önceki önbellek korundu');
 offline=true;await c.setOffline(true);
 async function check(ver){
   const x=await c.newPage();await x.goto(base,{waitUntil:'domcontentloaded'});
   await x.waitForFunction(()=>!!window.jarvisMerkez,null,{timeout:12000});
   assert.equal(await x.evaluate(()=>APP_V),ver);
   assert.equal(await x.evaluate(()=>!!window.SaturnCore),ver==='57.1.0');
   assert.equal(await x.evaluate(()=>localStorage.getItem('denetim')),'sakla');await x.close();
   console.log('PASS LIVE çevrimdışı başlatma ve kayıt koruma',ver)
 }
 await check('57.1.0');assert((await sw(p,'sabitle')).ok);
 await check('57.0.3');assert((await sw(p,'coz')).ok);
 await check('57.1.0');await c.close()
}
async function syncTest(b,apple){
 offline=false;root='.';let box=null,writes=0;
 async function session(browser,profile){
  const c=await browser.newContext({...profile,serviceWorkers:'block'});await protect(c);
  const p=await c.newPage();await p.goto(base,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!!window.jarvisSync);
  await p.exposeFunction('kutudan',()=>box);
  await p.exposeFunction('kutuya',t=>{box=t;writes++});
  await p.evaluate(()=>{
    const secret='gecici-ortak-sinif-denemesi';
    store.set('set.syncPass',secret);
    if(document.getElementById('syncPass'))document.getElementById('syncPass').value=secret;
    if(opt('syncPass')!==secret)throw Error('Deneme anahtarı okunamadı');
    sync.readFile=async()=>window.kutudan();
    sync.writeFile=async(_,text)=>window.kutuya(text);
  });
  return p;
 }
 const a=await session(b,{}),z=await session(apple,devices['iPhone 13']);
 const add=(p,id)=>p.evaluate(id=>{items.push({id,kind:'note',title:id,text:id,created:Date.now(),mt:Date.now()});store.set('sync.pending',Date.now())},id);
 const push=p=>p.evaluate(()=>jarvisSync.push()),pull=p=>p.evaluate(()=>jarvisSync.pull());
 await add(a,'ornek-istanbul');await add(z,'ornek-izmir');await push(a);await push(z);await pull(a);
 const ids=p=>p.evaluate(()=>items.map(i=>i.id).filter(t=>String(t).startsWith('ornek-')).sort());
 for(const p of [a,z])assert.deepEqual(await ids(p),['ornek-istanbul','ornek-izmir']);
 assert(writes>=2&&box&&!box.includes('ornek-'));
 console.log('PASS LIVE iki tarayıcıda çevrimdışı kayıt birleşimi, bellek içi aktarım');
 await z.evaluate(()=>{items=items.filter(i=>i.id!=='ornek-istanbul')});await push(z);await pull(a);
 assert.deepEqual(await ids(a),['ornek-izmir']);
 console.log('PASS LIVE silinen deneme kaydı iki taraftan kalktı')
}
(async()=>{
 await new Promise(ok=>server.listen(8000,'127.0.0.1',ok));
 const b=await chromium.launch({args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
 const a=await webkit.launch();
 try{for(const fn of [upgrade,syncTest])try{await fn(b,a)}catch(e){console.error(fn.name,e);process.exitCode=1}}
 finally{await b.close();await a.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
