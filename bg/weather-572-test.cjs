'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../yeni3.js'),'utf8');
const times=Array.from({length:12},(_,i)=>'2026-12-29T'+String(i).padStart(2,'0')+':00');
const series=v=>Array(12).fill(v);
const base={hourly:{time:times,precipitation:series(0),precipitation_probability:series(0),weather_code:series(0),wind_gusts_10m:series(12),temperature_2m:series(14)}};
const clean={hourly:{time:times,dust:series(12),pm10:series(24)}};
const alerts=[], data=new Map();
let weather=base,air=clean;
const env={window:{},TOOLS:{},WRITE_TOOLS:new Set(),TOOL_GROUPS:[],toolsPrompt:()=>'',localCommand:()=>null,store:{get:(k,d)=>data.get(k)??d,set:(k,v)=>data.set(k,v)},setTimeout:()=>0,setInterval:()=>0,withTimeout:p=>p,
  fetch:async u=>{const v=u.includes('air-quality')?air:weather;if(v instanceof Error)throw v;return {ok:true,json:async()=>v}},
  isoLocal:()=>times[0],now:()=>new Date(),note:t=>alerts.push(t),opt:()=>null,navigator:{},console};
vm.runInNewContext(src,env);
const run=(manual=true)=>env.window.jarvisGunluk27.weatherCheck(manual);
(async()=>{
 let n=0;const check=(label,fn)=>{fn();n++;console.log('PASS '+label)};
 let r=await run();check('tam normal veri, ölçüm değerleri ve doğru birim',()=>{assert.match(r,/olağan dışı hava yok/);assert.match(r,/12 km\/sa/);assert.match(r,/Toz 12.*PM10 24/i)});
 air=new Error('network');r=await run();check('hava kalitesi yoksa toz riski yok denmez',()=>{assert.doesNotMatch(r,/olağan dışı hava yok/);assert.match(r,/toz.*doğrulanamadı/i)});
 air={hourly:{time:times,dust:series(null),pm10:series(null)}};r=await run();check('null hava kalitesi sayısal ölçüm değildir',()=>{assert.match(r,/toz.*doğrulanamadı/i);assert.doesNotMatch(r,/NaN|Infinity|olağan dışı hava yok/)});
 air={hourly:{time:times,dust:series(120),pm10:series(75)}};weather=new Error('network');r=await run();check('hava başarısız olsa da gerçek toz uyarısı korunur',()=>{assert.match(r,/Toz taşınımı/);assert.match(r,/hava.*doğrulanamadı/i)});
 weather={hourly:{...base.hourly,wind_gusts_10m:series(62)}};r=await run();check('rüzgâr ve toz uyarısı',()=>{assert.match(r,/62 km\/sa/);assert.match(r,/Toz taşınımı/)});
 air=clean;weather={hourly:{...base.hourly,temperature_2m:series(null)}};r=await run();check('eksik sıcaklık sahte başarılı sonuç üretmez',()=>{assert.match(r,/hava.*doğrulanamadı/i);assert.doesNotMatch(r,/Infinity|NaN|olağan dışı hava yok/)});
 weather={hourly:{...base.hourly,time:times.slice(0,1)}};r=await run();check('yetersiz zaman dizisi reddedildi',()=>assert.match(r,/hava.*doğrulanamadı/i));
 weather=new Error('network');air=new Error('network');r=await run();check('iki sağlayıcı kapalı',()=>{assert.match(r,/hava.*doğrulanamadı/i);assert.match(r,/toz.*doğrulanamadı/i);assert.doesNotMatch(r,/olağan dışı hava yok/)});
 weather={hourly:{...base.hourly,wind_gusts_10m:series(62)}};air=clean;data.set('wxAlarm',{on:true});await run(false);await run(false);check('otomatik uyarı yalnız bir kez gönderilir',()=>assert.equal(alerts.length,1));
 await run(true);check('manuel sorgu ek otomatik alarm üretmez',()=>assert.equal(alerts.length,1));
 console.log('WEATHER '+n+'/'+n);
 if(process.env.LIVE==='1'){
   const hits=[];env.fetch=async u=>{let r=await fetch(u,{signal:AbortSignal.timeout(12000)});hits.push(new URL(u).hostname+'='+r.status);return r};
   const result=await run();console.log('LIVE',hits.join(' '),result);
   assert.equal(hits.length,2);assert.ok(hits.every(x=>x.endsWith('=200')));assert.doesNotMatch(result,/doğrulanamadı|NaN|Infinity/);
 }
})().catch(e=>{console.error(e);process.exitCode=1});
