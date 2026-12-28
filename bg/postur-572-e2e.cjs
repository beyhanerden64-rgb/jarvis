'use strict';
// Gerçek Chromium/WebKit ve DOM, denetimli cihaz izinleri ve geç dönen kamera nesneleri.
const {open,BR}=require('./ortak.cjs'),assert=require('node:assert/strict');
(async()=>{
 const h=await open({extra:{'set.speakOn':'0','set.autoListen':'0','set.continuous':false},ctxOpts:{serviceWorkers:'block'},setup:async ctx=>{
  await ctx.routeWebSocket(/.*/,()=>{});
  await ctx.route(/^https?:\/\/(?!localhost:8000\/)/,r=>r.abort());
 }});
 const p=h.p;
 try{
  await p.waitForFunction(()=>window.jarvisBeden2);
  const box=p.locator('.bd2ov');
  const openPanel=()=>p.evaluate(()=>{jarvisBeden2.examPanel();});
  const start=()=>box.locator('#bd2Start').click({timeout:7000});
  const close=()=>box.getByRole('button',{name:'Kapat',exact:true}).click({timeout:7000});
  await p.evaluate(()=>{
   const M=function(){};M.requestPermission=()=>Promise.resolve('denied');
   Object.defineProperty(window,'DeviceMotionEvent',{value:M,writable:true,configurable:true});
   if(!navigator.mediaDevices)Object.defineProperty(navigator,'mediaDevices',{value:{},configurable:true});
   Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:()=>Promise.reject(new DOMException('Test','NotAllowedError'))});
  });
  await openPanel();await start();
  await p.waitForFunction(()=>document.getElementById('bd2Out').textContent.includes('Kamera açılamadı'));
  assert.deepEqual(await p.evaluate(()=>({on:jarvisBeden2.lvl.on,t:jarvisBeden2.lvl.t})),{on:false,t:0});
  console.log('PASS '+BR+' izin reddi sensör oturumu açmadı');
  await close();
  await p.evaluate(()=>{
   DeviceMotionEvent.requestPermission=()=>Promise.resolve('granted');
   window.__camera=[];window.__stopped=[];
   Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:()=>new Promise(resolve=>{const i=__camera.length;__camera.push(()=>resolve({getTracks:()=>[{stop:()=>__stopped.push(i)}]}));})});
  });
  await openPanel();await start();await p.waitForFunction(()=>__camera.length===1);
  await close();await p.evaluate(()=>__camera[0]());
  await p.waitForFunction(()=>__stopped.includes(0));
  assert.equal(await p.evaluate(()=>jarvisBeden2.lvl.on),false);
  console.log('PASS '+BR+' panel kapatıldıktan sonra geç açılan kamera durduruldu');
  await openPanel();await start();await p.waitForFunction(()=>__camera.length===2);
  await openPanel();await start();await p.waitForFunction(()=>__camera.length===3);
  await p.evaluate(()=>__camera[1]());await p.waitForFunction(()=>__stopped.includes(1));
  assert.equal(await p.evaluate(()=>jarvisBeden2._exam.closed),false);
  await close();await p.evaluate(()=>__camera[2]());await p.waitForFunction(()=>__stopped.includes(2));
  assert.deepEqual(await p.evaluate(()=>__stopped),[0,1,2]);
  console.log('PASS '+BR+' yeniden açma eski isteği iptal etti, yeni oturum ayrı kaldı');
  await p.evaluate(()=>{DeviceMotionEvent.requestPermission=()=>new Promise(resolve=>{window.__motionResolve=resolve;});});
  await openPanel();await start();await p.waitForFunction(()=>__camera.length===4&&window.__motionResolve);
  await close();await p.evaluate(()=>{__motionResolve('granted');__camera[3]();});
  await p.waitForFunction(()=>__stopped.includes(3));
  await p.evaluate(()=>{const e=new Event('devicemotion');Object.defineProperty(e,'accelerationIncludingGravity',{value:{x:0,y:9.8,z:0}});dispatchEvent(e)});
  assert.deepEqual(await p.evaluate(()=>({on:jarvisBeden2.lvl.on,t:jarvisBeden2.lvl.t})),{on:false,t:0});
  assert.equal(await box.count(),0);
  console.log('PASS '+BR+' kapatıldıktan sonra verilen geç izin sensör dinleyicisini yeniden açmadı');
  const math=await p.evaluate(async()=>{const r=await jarvisBeden2.selfTest();return {ok:r.ok,n:r.n,failed:r.R.filter(x=>!x.ok).map(x=>x.ad)};});
  assert.equal(math.ok,math.n,JSON.stringify(math));
  assert.equal(h.errs.length,0,JSON.stringify(h.errs));
  console.log('PASS '+BR+' mevcut hesaplama öz-sınamaları '+math.ok+'/'+math.n+' (sentetik, klinik doğrulama değil)');
 }finally{await h.b.close()}
})().catch(e=>{console.error('FAIL',e.stack);process.exitCode=1});
