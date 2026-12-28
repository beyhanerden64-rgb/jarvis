'use strict';
// Gerçek Chromium/WebKit ve DOM, denetimli cihaz izinleri ve geç dönen kamera nesneleri.
const {open,BR,DEV}=require('./ortak.cjs'),assert=require('node:assert/strict');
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
  const press=el=>DEV?el.tap({timeout:7000}):el.click({timeout:7000});
  const start=async()=>{
   await p.evaluate(()=>{if(navigator.mediaDevices!==window.__posturMediaRef||!Object.hasOwn(navigator.mediaDevices,'getUserMedia'))throw Error('Taklit kamera sabit değil');});
   return press(box.locator('#bd2Start'));
  };
  const close=()=>press(box.getByRole('button',{name:'Kapat',exact:true}));
  const requestCount=async n=>{
   try{await p.waitForFunction(n=>__camera.length===n,n,{timeout:8000});}
   catch(e){console.error('KAMERA TANI',JSON.stringify(await p.evaluate(()=>({n:__camera?.length,closed:jarvisBeden2._exam?.closed,seq:jarvisBeden2._exam?.seq,on:jarvisBeden2.lvl.on,boxes:document.querySelectorAll('.bd2ov').length,out:document.querySelector('#bd2Out')?.textContent,mediaStable:navigator.mediaDevices===window.__posturMediaRef,ownMock:Object.hasOwn(navigator.mediaDevices,'getUserMedia'),events:window.__posturClicks,focus:document.activeElement?.id}))),h.errs);throw e;}
  };
  await p.evaluate(()=>{
   const M=function(){};M.requestPermission=()=>Promise.resolve('denied');
   Object.defineProperty(window,'DeviceMotionEvent',{value:M,writable:true,configurable:true});
   // WebKit native MediaDevices wrapper'ı test sırasında değişebiliyor/GC olabiliyor.
   // Aynı tarayıcı nesnesini güçlü referansla sabitle; test donanıma/gerçek izin ekranına düşmesin.
   const md=navigator.mediaDevices||{};
   Object.defineProperty(navigator,'mediaDevices',{value:md,configurable:true});
   window.__posturMediaRef=md;
   Object.defineProperty(md,'getUserMedia',{configurable:true,value:()=>Promise.reject(new DOMException('Test','NotAllowedError'))});
  });
  await openPanel();await start();
  await p.waitForFunction(()=>document.getElementById('bd2Out').textContent.includes('Kamera açılamadı'));
  assert.deepEqual(await p.evaluate(()=>({on:jarvisBeden2.lvl.on,t:jarvisBeden2.lvl.t})),{on:false,t:0});
  console.log('PASS '+BR+' izin reddi sensör oturumu açmadı');
  await close();
  await p.evaluate(()=>{
   DeviceMotionEvent.requestPermission=()=>Promise.resolve('granted');
   window.__camera=[];window.__stopped=[];window.__posturClicks=[];
   for(const k of ['click','touchend','pointerup'])document.addEventListener(k,e=>{window.__posturClicks.push({type:k,id:e.target?.id,text:e.target?.textContent?.slice(0,35),trusted:e.isTrusted});},true);
   Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:()=>new Promise(resolve=>{const i=__camera.length;__camera.push(()=>resolve({getTracks:()=>[{stop:()=>__stopped.push(i)}]}));})});
  });
  await openPanel();await start();await requestCount(1);
  await close();await p.evaluate(()=>__camera[0]());
  await p.waitForFunction(()=>__stopped.includes(0));
  assert.equal(await p.evaluate(()=>jarvisBeden2.lvl.on),false);
  console.log('PASS '+BR+' panel kapatıldıktan sonra geç açılan kamera durduruldu');
  await openPanel();await start();await requestCount(2);
  await openPanel();await start();await requestCount(3);
  await p.evaluate(()=>__camera[1]());await p.waitForFunction(()=>__stopped.includes(1));
  assert.equal(await p.evaluate(()=>jarvisBeden2._exam.closed),false);
  await close();await p.evaluate(()=>__camera[2]());await p.waitForFunction(()=>__stopped.includes(2));
  assert.deepEqual(await p.evaluate(()=>__stopped),[0,1,2]);
  console.log('PASS '+BR+' yeniden açma eski isteği iptal etti, yeni oturum ayrı kaldı');
  await p.evaluate(()=>{DeviceMotionEvent.requestPermission=()=>new Promise(resolve=>{window.__motionResolve=resolve;});});
  await openPanel();await start();await requestCount(4);await p.waitForFunction(()=>window.__motionResolve);
  await close();await p.evaluate(()=>{__motionResolve('granted');__camera[3]();});
  await p.waitForFunction(()=>__stopped.includes(3));
  await p.evaluate(()=>{const e=new Event('devicemotion');Object.defineProperty(e,'accelerationIncludingGravity',{value:{x:0,y:9.8,z:0}});dispatchEvent(e)});
  assert.deepEqual(await p.evaluate(()=>({on:jarvisBeden2.lvl.on,t:jarvisBeden2.lvl.t})),{on:false,t:0});
  assert.equal(await box.count(),0);
  console.log('PASS '+BR+' kapatıldıktan sonra verilen geç izin sensör dinleyicisini yeniden açmadı');
  // Aktif ve gerçek MediaStream nesnesi; donanım yerine kontrollü stop çağrısı.
  await p.evaluate(()=>{DeviceMotionEvent.requestPermission=()=>Promise.resolve('granted');
   Object.defineProperty(navigator.mediaDevices,'getUserMedia',{configurable:true,value:()=>{const stream=new MediaStream();Object.defineProperty(stream,'getTracks',{value:()=>[{stop:()=>__stopped.push(4)}]});return Promise.resolve(stream);}});
  });
  await openPanel();await start();await p.waitForFunction(()=>!!jarvisBeden2._exam.stream);
  await p.evaluate(()=>document.querySelector('.bd2ov').remove());
  await p.waitForFunction(()=>__stopped.includes(4)&&jarvisBeden2._exam.closed);
  assert.equal(await p.evaluate(()=>jarvisBeden2.lvl.on),false);
  console.log('PASS '+BR+' panel dışarıdan kaldırılınca aktif kamera durduruldu');
  const math=await p.evaluate(async()=>{const r=await jarvisBeden2.selfTest();return {ok:r.ok,n:r.n,failed:r.R.filter(x=>!x.ok).map(x=>x.ad)};});
  assert.equal(math.ok,math.n,JSON.stringify(math));
  assert.equal(h.errs.length,0,JSON.stringify(h.errs));
  console.log('PASS '+BR+' mevcut hesaplama öz-sınamaları '+math.ok+'/'+math.n+' (sentetik, klinik doğrulama değil)');
 }finally{await h.b.close()}
})().catch(e=>{console.error('FAIL',e.stack);process.exitCode=1});
