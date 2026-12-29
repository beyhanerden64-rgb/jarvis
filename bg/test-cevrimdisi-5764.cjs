'use strict';
// Yalnız testte. Korunan alt çerçevede hizmet API'sine erişmek hata verebilir.
// İstisna dinleyicileri bastırılmaz. Dış ağ izinleri değiştirilmez.
async function blockRegistration(ctx){
 await ctx.addInitScript(()=>{
   let api;
   try {api=navigator.serviceWorker} catch {return}
   if(!api)return;
   Object.defineProperty(api,'register',{configurable:true,value:async()=>{
     throw new DOMException('Test profilinde kayıt kapalı','NotAllowedError');
   }});
 });
}
module.exports={blockRegistration};
if(require.main===module)(async()=>{
 const pw=require('playwright'),assert=require('node:assert/strict');
 const name=process.env.BR||'chromium',browser=await pw[name].launch();
 try{
   for(const mode of ['block','guard']){
     const ctx=await browser.newContext(mode==='block'?{serviceWorkers:'block'}:{});
     try{
       if(mode==='guard')await blockRegistration(ctx);
       const p=await ctx.newPage(),errors=[];
       p.on('pageerror',e=>errors.push(String(e.stack||e.message).slice(0,340)));
       await ctx.route('**/*',r=>r.fulfill({status:200,contentType:'text/html',body:'<!doctype html><iframe sandbox="allow-scripts" srcdoc="<p>Deneme</p>"></iframe>'}));
       await p.goto('http://localhost:8000/test-bos-sayfa');
       await p.waitForTimeout(400);
       console.log('BOS SAYFA',name,mode,errors.length,JSON.stringify(errors));
       if(mode==='guard'){
         assert.equal(errors.length,0);
         assert.equal(await p.evaluate(async()=>{
            try{await navigator.serviceWorker.register('/never.js');return false}
            catch(e){return e.name==='NotAllowedError'}
         }),true);
         assert.equal(ctx.serviceWorkers().length,0);
       }
     }finally{await ctx.close()}
   }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
