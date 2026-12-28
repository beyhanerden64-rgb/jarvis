'use strict';
// Gerçek tarayıcı ve ürün kodu; izin sonuçları ve ivme örnekleri denetimli taklit.
const {open,BR,DEV}=require('./ortak.cjs'),assert=require('node:assert/strict');
(async()=>{
 const h=await open({extra:{'set.speakOn':'0','set.autoListen':'0','set.continuous':false},ctxOpts:{serviceWorkers:'block'},setup:async(ctx)=>{
  await ctx.routeWebSocket(/.*/,()=>{});
  await ctx.route(/^https?:\/\/(?!localhost:8000\/)/,r=>r.abort());
 }});
 const p=h.p;
 try{
  await p.waitForFunction(()=>window.jarvisAlgi&&window.jarvisMerkez);
  const notes=p.locator('#feed > .msg.note > span:not(.who)');
  const set=async (o,m)=>p.evaluate(([o,m])=>{
   window.__permCalls=[];
   for(const [k,state] of [['DeviceOrientationEvent',o],['DeviceMotionEvent',m]]){
    const C=state==='missing'?undefined:function(){};
    if(C&&state!=='no_prompt')C.requestPermission=function(){window.__permCalls.push(k);if(state==='interaction')return Promise.reject(new DOMException('Gesture','NotAllowedError'));if(state==='error')return Promise.reject(Error('test'));return Promise.resolve(state);};
    Object.defineProperty(window,k,{value:C,writable:true,configurable:true});
   }
  },[o,m]);
  const cmd=async(q,re)=>{
   const old=await notes.count();
   await p.evaluate(q=>{void typedTurn(q,false)},q);
   await p.waitForFunction(([n,s])=>[...document.querySelectorAll('#feed > .msg.note > span:not(.who)')].slice(n).some(x=>new RegExp(s,'i').test(x.textContent)),[old,re.source],{timeout:7000});
   return await notes.allTextContents();
  };
  await set('granted','denied');
  await cmd('hareket izni',/Hareket: izin reddedildi/);
  assert.deepEqual(await p.evaluate(()=>__permCalls),['DeviceMotionEvent']);
  console.log('PASS '+BR+' reddedilen izin başarım sayılmadı');
  await set('denied','granted');
  await cmd('sensör izni',/Pusula: izin reddedildi.*Hareket: izin verildi/);
  assert.deepEqual(await p.evaluate(()=>__permCalls),['DeviceOrientationEvent','DeviceMotionEvent']);
  console.log('PASS '+BR+' iki izin ayrı ve doğru raporlandı');
  await set('granted','granted');
  await cmd('pusula izni',/Pusula: izin verildi; veri henüz ölçülmedi/);
  assert.deepEqual(await p.evaluate(()=>__permCalls),['DeviceOrientationEvent']);
  console.log('PASS '+BR+' izin ölçüm kanıtı sayılmadı');
  await set('no_prompt','missing');
  await cmd('sensör izni',/Pusula: ayrı izin isteme arayüzü yok.*Hareket: bu tarayıcıda desteklenmiyor/);
  assert.deepEqual(await p.evaluate(()=>__permCalls),[]);
  console.log('PASS '+BR+' destek yok veya ayrı izin arayüzü yok');
  await set('granted','interaction');
  await cmd('hareket izni',/doğrudan düğmeye dokunmak gerekiyor/);
  const retry=p.getByRole('button',{name:'Sensör iznini iste'}).last();
  await p.evaluate(()=>DeviceMotionEvent.requestPermission=()=>Promise.resolve('granted'));
  const n=await notes.count();await (DEV?retry.tap({timeout:7000}):retry.click({timeout:7000}));
  await p.waitForFunction(n=>[...document.querySelectorAll('#feed > .msg.note > span:not(.who)')].slice(n).some(x=>x.textContent.includes('Hareket: izin verildi')) ,n,{timeout:7000});
  console.log('PASS '+BR+' kullanıcı düğmesiyle yeniden izin isteği');
  // Gerçek cihaz ölçülmedi; olayların beklenmedik ve geçerli değerlerini ürün koduna gönder.
  const sensor=await p.evaluate(async()=>{
   const e=(name,props)=>{const v=new Event(name);for(const [k,x]of Object.entries(props))Object.defineProperty(v,k,{value:x});dispatchEvent(v)};
   jarvisAlgi.setHeading(null);
   e('deviceorientation',{webkitCompassHeading:-1,absolute:false,alpha:null});
   const invalid=jarvisAlgi.headingNow();
   e('deviceorientation',{webkitCompassHeading:90,absolute:false,alpha:null});
   const valid=jarvisAlgi.headingNow();
   const x=jarvisAlgi.sensors(250);
   for(let i=0;i<6;i++)e('devicemotion',{accelerationIncludingGravity:{x:1,y:undefined,z:NaN}});
   const missing=await x;
   const y=jarvisAlgi.sensors(250);
   for(let i=0;i<6;i++)e('devicemotion',{accelerationIncludingGravity:{x:0,y:0,z:9.8}});
   const measured=await y;
   return {invalid,valid,missing,measured};
  });
  assert.equal(sensor.invalid,null);assert.equal(sensor.valid,90);
  assert.match(sensor.missing,/Hareket algılayıcısı: veri yok/);assert.doesNotMatch(sensor.missing,/NaN|Infinity/);
  assert.match(sensor.measured,/Hareket: sarsıntı 0\.00 m\/s² · eğim 0°/);
  assert.doesNotMatch(sensor.measured,/NaN|Infinity/);
  assert.equal(h.errs.length,0,JSON.stringify(h.errs));
  console.log('PASS '+BR+' geçersiz pusula/ivme ayıklandı; gerçek olay işleme ile eğim hesaplandı');
 }finally{await h.b.close()}
})().catch(e=>{console.error('FAIL',e.stack);process.exitCode=1});
