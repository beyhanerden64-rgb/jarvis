const {chromium}=require("playwright");
(async()=>{
 const b=await chromium.launch({args:['--disable-dev-shm-usage']});
 const ctx=await b.newContext({locale:'tr-TR',timezoneId:'Europe/Istanbul',serviceWorkers:'block'});
 await ctx.route(/^https?:\/\/(?!localhost:8000\/)/,r=>r.abort());await ctx.routeWebSocket(/.*/,()=>{});
 const p=await ctx.newPage();
 p.on('pageerror',e=>console.log('Page error',e.name,String(e.message).replace(/https?:[^ ]+/g,'[url]').slice(0,160),String(e.stack).match(/[a-zA-Z0-9_-]+\.js(?:\?v=[0-9.]+)?:[0-9]+:[0-9]+/g)?.slice(0,8)));
 await p.addInitScript(()=>{ const orig=Storage.prototype.setItem; let prev=0;
 Storage.prototype.setItem=function(k,v){if(k==='jarvisapp.oplog'){const n=JSON.parse(v).length;if(n>prev)console.log('ADD',String(new Error().stack).match(/[a-zA-Z0-9_-]+\.js(?:\?v=[0-9.]+)?:[0-9]+:[0-9]+/g)?.slice(0,10).join(' '));prev=n}return orig.call(this,k,v)}});
 p.on('console',m=>{if(m.text().startsWith('ADD '))console.log(m.text())});

 for(let i=0;i<1;i++){
 await p.goto('http://localhost:8000/');
 for(const t of [2000,10000,38000,60000]){
 await p.waitForTimeout(t);
 console.log(i, t,await p.evaluate(()=>[document.querySelector('#hOps')?.textContent,JSON.parse(localStorage.getItem('jarvisapp.oplog')||'[]').map(x=>[x.tool,x.status,x.status==='başarısız'?String(x.result||'').replace(/[^a-zA-ZçğşüöıÇĞŞÜÖİ ]/g,'').slice(0,55):''])]));
 }
 }
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)})
