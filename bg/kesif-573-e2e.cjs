'use strict';
const {open,BR}=require('./ortak.cjs'),a=require('node:assert/strict');
(async()=>{
 const calls=[];
 const h=await open({viewport:{width:390,height:844},extra:{__matrix:true,'set.speakOn':'0','set.autoListen':'0'},ctxOpts:{serviceWorkers:'block'},setup:async ctx=>{
   await ctx.routeWebSocket(/.*/,()=>{});
   const url=new URL(process.env.SATURN_URL||'http://localhost:8000/');
   await ctx.route('**/*',r=>{
     const u=new URL(r.request().url());
     if(u.origin===url.origin||u.hostname==='generativelanguage.googleapis.com'||!u.protocol.startsWith('http'))return r.fallback();
     if(!['www.ebi.ac.uk','api.crossref.org'].includes(u.hostname))return r.abort();
     calls.push(u.href);
     const day=new Date(Date.now()-86400000).toISOString().slice(0,10);
     const item={doi:'10.1234/sat.dv',title:'Speech recognition & test',firstPublicationDate:day};
     return r.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:u.hostname==='www.ebi.ac.uk'?{resultList:{result:[item]}}:{message:{items:[{DOI:item.doi,title:[item.title],published:{'date-parts':[day.split('-').map(Number)]}}]}}});
   });
 }});
 const p=h.p;
 try{
   const status=()=>p.evaluate(()=>jarvisArka.durum());
   await p.waitForSelector('#satDiscovery',{state:'attached',timeout:6000});
   a.equal((await status()).dakika,10);
   const gl=await p.evaluate(()=>!!document.createElement('canvas').getContext('webgl'));
   if(gl){
     await p.waitForFunction(()=>jarvisArka.durum().kare>0,null,{timeout:10000});
     a.equal((await status()).secili,'matrisyesil');
     await p.evaluate(()=>{const k='saturn.matrix.v1',s=JSON.parse(localStorage.getItem(k));s.start-=600000;localStorage.setItem(k,JSON.stringify(s))});
     await p.reload();
     await p.waitForFunction(()=>jarvisArka.durum().secili==='matrismavi'&&jarvisArka.durum().kare>0,null,{timeout:10000});
     console.log('PASS '+BR+' Matrix ilk sahne ve 10 dk sonrası yeniden açılış (saat benzetimi)');
   }
   const controls=await p.evaluate(()=>['matrix modunu kapat','matrix modunu aç','matrix modunu kapat'].map(q=>[jarvisYerelCoz(q).local,jarvisArka.durum().oto]));
   a.deepEqual(controls.map(t=>t[1]),[false,true,false],JSON.stringify(controls));
   a.ok(controls.every(t=>/Matrix döngüsü/.test(t[0])));
   a.match(await p.evaluate(()=>jarvisYerelCoz('yayın radarını aç').local),/Yayın radarı açıldı/);
   const root=p.locator('#satDiscovery');
   await root.getByRole('button',{name:'Şimdi tara'}).click({timeout:4500});
   await root.locator('li').first().waitFor({timeout:5500});
   a.equal(await root.locator('li').count(),1);
   a.match(await root.locator('small').innerText(),/Europe PMC \+ Crossref/);
   a.equal(await root.locator('a').getAttribute('href'),'https://doi.org/10.1234/sat.dv');
   a.equal(calls.filter(s=>/query.title=|TITLE_ABS/.test(s)).length,2);
   await root.locator('input').check();
   await p.reload();
   await p.waitForFunction(()=>document.querySelector('#satDiscovery li a'));
   a.equal(await root.locator('li').count(),1);
   a.equal(calls.filter(s=>/query.title=|TITLE_ABS/.test(s)).length,2);
   await p.evaluate(()=>document.querySelectorAll('#satDiscovery button')[1].click());
   a.equal(await p.evaluate(()=>sessionStorage.getItem('saturn.results.574')),null);
   a.equal(h.errs.length,0,JSON.stringify(h.errs));
   console.log('PASS '+BR+' Matrix sesli metin yolu, iki taklit kaynak, tek DOI ve görünür kaynak bağlantısı');
 }finally{await h.b.close()}
})().catch(e=>{console.error('FAIL',e.stack);process.exitCode=1})
