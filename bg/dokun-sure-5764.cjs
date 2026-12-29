'use strict';
// İzole profilde gerçek dışa aktarma düğmesi. Kişisel cihaz veya kalıcı veri kullanılmaz.
const {open,BR}=require('./ortak.cjs'),a=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const h=await open({extra:{'set.autoListen':'0','set.speakOn':'0','teklif.kapali':true},ctxOpts:{serviceWorkers:'allow'},setup:async (ctx,p)=>{
 await require('./test-cevrimdisi-5764.cjs').blockRegistration(ctx);
 p.on('crash',()=>console.log('SAYFA COKTU'));
 p.on('requestfailed',req=>{if(/\/(desk|pusula)\.js/.test(req.url()))console.log('SOURCE',new URL(req.url()).pathname,req.failure()?.errorText)});
 p.on('pageerror',e=>console.log('PAGE ERROR',String(e.stack||e.message).slice(0,450)));
   await ctx.routeWebSocket(/.*/,()=>{});
   await ctx.route('**/*',r=>new URL(r.request().url()).origin==='http://localhost:8000'?r.fallback():r.abort());
 }});
 try{
   const p=h.p;
   const trace=async tag=>console.log('PREP',tag,JSON.stringify(await p.evaluate(()=>({
     time:Math.round(performance.now()),hidden:document.hidden,state:document.readyState,core:!!window.SaturnCore,
     desk:!!window.SaturnDesk,route:typeof window.SaturnDesk?.route,button:!!document.getElementById('deskDuration'),
     resources:performance.getEntriesByType('resource').filter(s=>/\/(pusula|desk)\.js/.test(s.name)).map(s=>[new URL(s.name).pathname,s.transferSize])
   }))));
   await trace('load');
   try{await p.waitForFunction(()=>typeof window.SaturnDesk?.route==='function',null,{polling:200,timeout:30000})}
   catch(e){await trace('timeout');throw e}
   await trace('ready');
   const state=await p.evaluate(()=>window.SaturnDesk.route('Çalışma masasını aç'));
   a.match(state,/Çalışma masası açıldı/);
   await p.waitForTimeout(700);
   const ready=await p.locator('#deskDuration').evaluate(b=>{
     const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
     const hit=document.elementFromPoint(x,y);
     return {width:innerWidth,height:innerHeight,x,y,visible:r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth,
       target:hit?.id,own:hit===b||b.contains(hit),pulse:getComputedStyle(document.querySelector('#ultronPulse')).display};
   });
   console.log('TOUCH',JSON.stringify(ready));
   a.ok(ready.visible&&ready.own);
   const [download]=await Promise.all([p.waitForEvent('download',{timeout:12000}),p.locator('#deskDuration').tap({timeout:10000})]);
   a.match(download.suggestedFilename(),/^Saturn-Sure-57\.6\.4-\d+\.json$/);
   const data=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
   a.equal(data.reached72h,false);a.equal(data.current,true);a.equal(data.consistent,true);
   a(data.rows.length>0&&data.rows.length<60);
   const id=fs.readFileSync(__dirname+'/../pc/alan5764/izle.py','utf8').match(/RELEASE='([0-9a-f]{64})'/)[1];
   a.equal(data.release,id);
   const result=require('node:child_process').spawnSync(process.platform==='win32'?'python':'python3',['-I','-B','-X','utf8',__dirname+'/../pc/alan5764/sure_kontrol.py',await download.path()],{encoding:'utf8'});
   a.equal(result.status,1);a.match(result.stderr,/Süre veya örnek yetersiz/);
   a.deepEqual(h.errs,[]);
   console.log('EXPORT',BR,'kısa kayıt indirildi, aynı kimlik, 72 saat sayılmadı',data.rows.length);
 }finally{await h.b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
