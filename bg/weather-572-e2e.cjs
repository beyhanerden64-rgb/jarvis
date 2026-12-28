'use strict';
const {open}=require('./ortak.cjs'),assert=require('node:assert/strict');
const time=Array.from({length:12},(_,i)=>'2026-12-29T'+String(i).padStart(2,'0')+':00');
const s=n=>Array(12).fill(n);
(async()=>{
 let available=false,calls=0;
 const h=await open({reply:()=> 'Test yanıtı',extra:{'set.speakOn':'0','set.autoListen':'0','set.continuous':false,'set.dryRun':'1'},setup:async(ctx)=>{
   await ctx.routeWebSocket(/.*/,()=>{});
   await ctx.route('**/*',r=>/^http:\/\/localhost:8000\/|^https:\/\/generativelanguage\.googleapis\.com\//.test(r.request().url())?r.fallback():r.abort());
   await ctx.route(/^https:\/\/api\.open-meteo\.com\/v1\/forecast\?/,r=>r.fulfill({json:{hourly:{time,precipitation:s(0),precipitation_probability:s(0),weather_code:s(0),wind_gusts_10m:s(12),temperature_2m:s(10)}}}));
   await ctx.route(/^https:\/\/air-quality-api\.open-meteo\.com\/v1\/air-quality\?/,r=>{calls++;return available?r.fulfill({json:{hourly:{time,dust:s(125),pm10:s(160)}}}):r.abort()});
 }});
 try{
   const p=h.p;
   await p.evaluate(()=>typedTurn('toz var mı',false));
   await p.waitForFunction(()=>[...document.querySelectorAll('#feed .msg.ai')].some(e=>e.textContent.includes('Toz/PM10 ölçümünün tamamı doğrulanamadı')),null,{timeout:15000});
   assert.doesNotMatch(await p.locator('#feed').innerText(),/olağan dışı hava yok/);
   available=true;
   await p.evaluate(()=>typedTurn('toz taşınımı var mı',false));
   await p.waitForFunction(()=>[...document.querySelectorAll('#feed .msg.ai')].some(e=>e.textContent.includes('Toz taşınımı: Toz 125')),null,{timeout:15000});
   assert.ok(calls>=2);
   assert.deepEqual(h.errs,[]);
   console.log('PASS gerçek Chromium arayüzü: iki Türkçe komut, veri kaybı uyarısı ve riskin geri gelmesi');
 }finally{await h.b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
