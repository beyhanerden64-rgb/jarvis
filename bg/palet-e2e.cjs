// 60 menü eylemi. İzole sayfa ve sahte hesap. Dışarı mesaj, dosya veya kamera görüntüsü çıkmaz.
'use strict';
const {open,BR}=require('./ortak.cjs');
const labels=['Haberler','Döviz · altın','Hava','Egzersiz programı','Hasta mesajı','Instagram','Tercüman','Odak 25 dk','Kripto radar','Ekranımı incele','Neredeyim?','Bilgisayar durumu','Kamera','ZOİ tahmin','Bilgisayara dosya','YouTube','Bilgisayarda yap…','Bilgisayar ekranı','Kapalıçarşı','Yeni özellikler',
 ...'MERKEZ ULTRON KAYIT GÖREV HAFIZA PROJE KLİNİK İŞLEM BAĞLANTI ZOİ SOSYAL NÖBET OTOMASYON ARAŞTIRMA GÜNDEM PİYASA GÖRSEL AYAR SİSTEM'.split(' ').map(t=>t+' paneli'),
 'Brifing','Sürekli sohbet modu','Bas-konuş modu','Tema değiştir (açık/koyu)','Arayüz seslerini aç/kapat','Ön kamerayı aç','Arka kamerayı aç','Eylem testi (15 temel komut bu cihazda)','Çalan şarkıyı tanı (12 sn dinler)','Yazım modu (klavyeyi aç/kapat)','Canlı sohbet (Gemini Live) aç/kapat','Sohbet geçmişi ve cevaplar','Sade görünüm / tam görünüm','Tam ekran / odak','Acil dur','Son depremler','Namaz vakitleri (Cizre)','Gün sonu özeti','Haftalık klinik raporu','Sohbeti indir','Yedeği indir'];
(async()=>{
 const H=await open({reply:()=> 'DENEME_MODEL',extra:{'set.autoListen':'0','set.speakOn':'0','set.continuous':false},setup:async c=>{
 await c.routeWebSocket(/.*/,()=>{});
 await c.route(/^https?:\/\/(?!localhost:8000\/|generativelanguage\.googleapis\.com\/)/,r=>r.abort());
 await c.route('https://finans.truncgil.com/**',r=>r.fulfill({json:{GRA:{Selling:22,Buying:20},USD:{Selling:11},Update_Date:'TEST'}}));
 await c.addInitScript(()=>{
   window.__audit=[];const log=x=>window.__audit.push(x);
   window.open=()=>{log('pencere');return null};
   const deny=async()=>{throw new DOMException('Sınama','NotAllowedError')};
   Object.defineProperty(navigator,'mediaDevices',{value:{enumerateDevices:async()=>[],getDisplayMedia:()=>{log('ekran');return deny()},getUserMedia:a=>{const x=a.video?.facingMode;log(x?.ideal||x||(a.video?'kamera':'ses'));return deny()}}});
   Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition:(ok,no)=>{log('konum');no({code:1,message:'İzin yok'})}}});
   const create=URL.createObjectURL.bind(URL),files=new Map();URL.createObjectURL=b=>{const u=create(b);files.set(u,b);return u};
   document.addEventListener('click',e=>{const t=e.target;if(t.matches?.('input[type=file]')){e.preventDefault();log('dosya')};if(t.download){e.preventDefault();const b=files.get(t.href);b?.text().then(s=>log('indir:'+t.download.split('.').at(-1)+':'+(s.includes('x'.repeat(35))?'anahtar':s.length>10?'dolu':'boş')))}},true);
 });
 }});
 const p=H.p,wait=H.wait;
 try{
 await p.waitForFunction(()=>window.jarvisMerkez&&window.jarvisPalette);await wait(1200);
 await p.keyboard.press('Control+k');await wait(120);
 const ctrl=await p.evaluate(()=>[jarvisPalette.isOpen(),!!document.querySelector('#satPal')]);
 console.log('PALET ctrl',ctrl);
 let fails=0;
 const verify=(k,ok)=>{if(!ok)fails++; console.log((ok?'PASS ':'FAIL ')+'palet · '+k)};
 verify('Ctrl+K yalnız ana listeyi açar',ctrl[0]&&!ctrl[1]);
 await p.keyboard.press('Control+Shift+k');await wait(100);
 verify('gelişmiş arama korunur',await p.evaluate(()=>!jarvisPalette.isOpen()&&!!document.querySelector('#satPal')));
 await p.evaluate(()=>{document.querySelector('#satPal')?.remove();jarvisPalette.close()});
 for(let i=1;i<=60;i++){
   if([21,40,50,55].includes(i)){await p.reload();await p.waitForFunction(()=>window.jarvisMerkez&&window.jarvisPalette);await wait(1600)}
   const n=H.errs.length;
   const found=await p.evaluate(label=>{
    if(!window.__initP){
     window.__initP=1;
     const tools=window.jarvisRunTools;
     window.jarvisRunTools=async (calls,ctx)=>{
       window.__audit.push(...calls.map(x=>'araç:'+x));
       if(calls[0]==='pc|ekran') return tools(calls,ctx);
       return {text:'SINAMA_VERISI'};
     };
     pcCall=async sub=>{window.__audit.push('pc:'+sub);return {text:'Ekran sınaması',image:'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',mime:'image/png'}};
     for(const k of ['deprem','namaz','youtube','konum','kripto','hava_tahmini','kapalicarsi','fiyat','haber'])if(TOOLS[k])TOOLS[k].run=async a=>{window.__audit.push('araç:'+k);return 'SINAMA_VERISI'};
     const o=typedTurn;typedTurn=function(t,...a){window.__audit.push('istek:'+String(t).slice(0,18));return o.call(this,t,...a)};
    }
    document.querySelectorAll('.skillform').forEach(v=>v.remove());$('drawerClose').click();
    window.__audit=[];window.__before=$('feed').children.length;
    $('palBtn').click();let f=[...$('palList').children].filter(v=>v.firstElementChild.textContent===label);
    if(f.length===1)f[0].click();else jarvisPalette.close();return f.length;
   },labels[i-1]);
   await wait(i>=21&&i<=39?120:[1,2,3,9,10,11,12,16,18,19,40,55,56,57,58].includes(i)?1250:480);
   const data=await p.evaluate(i=>{
    const vis=[...document.querySelectorAll('.pane:not([hidden])')].filter(x=>x.getClientRects().length);
    const d=$('drawer').classList.contains('open')?vis.map(x=>x.id+':'+x.children.length).join(','):'';
    const msg=[...$('feed').children].slice(window.__before).map(x=>x.textContent.replace(/\s+/g,' ').slice(0,56)).slice(-3);
    const state=({7:$('persona').value,8:timers.some(t=>Math.abs(t.end-Date.now()-1500000)<5000),41:continuous,42:!continuous,43:document.documentElement.dataset.theme,44:opt('sfx'),49:document.body.classList.contains('yazim'),50:$('liveBtn')?.getAttribute('aria-pressed'),52:jarvisSade.on(),53:document.body.classList.contains('focus'),54:!answering})[i];
    return {d,shot:!!document.querySelector('img.shot'),social:$('ytDurum')?.textContent||'',form:document.querySelector('.skillform h4')?.textContent||'',state,log:window.__audit,msg};
   },i);
   const {d,form,state,log,msg}=data;
   const seen=t=>log.some(s=>s.startsWith(t)), result=re=>msg.some(t=>re.test(t));
   const pane='hub ultron log tasks memory proj clinic ops link zoi social nobet auto research news market img settings system'.split(' ')[i-21];
   const ok=pane?d.startsWith('p-'+pane+':')&&Number(d.split(':')[1])>0&&!d.includes(','):{
     1:seen('istek:gündem')&&result(/GÜNDEM|gündem/),2:seen('araç:kapalicarsi')&&seen('araç:fiyat|ons'),3:seen('araç:hava_tahmini|Cizre|2 gün'),
     4:/egzersiz/.test(form),5:/WhatsApp/.test(form),6:/Instagram/.test(form),7:state==='tercuman',8:state===true,
     9:seen('araç:kripto|BTC')&&seen('araç:kripto|ETH'),10:seen('ekran')&&result(/iptal/),11:seen('araç:konum'),
     12:seen('araç:pc|sistem'),13:seen('environment'),14:d.startsWith('p-zoi:'),15:seen('dosya'),16:seen('araç:youtube|durum'),
     17:/Bilgisayar/.test(form),18:seen('pc:ekran')&&data.shot,19:result(/KAPALIÇARŞI/),20:result(/YENİ ÖZELLİK/),
     40:seen('araç:ajanda|2'),41:state===true,42:state===true,43:state==='light',44:state==='0',
     45:seen('user'),46:seen('environment'),47:result(/EYLEM TESTİ.*15/),48:seen('ses'),49:state===true,
     50:seen('ses')&&state==='false',51:d.startsWith('p-log:'),52:state===true,53:state===true,54:state===true&&result(/Acil durdurma/),
     55:seen('araç:deprem'),56:seen('araç:namaz|Cizre'),57:result(/GÜN SONU/)&&!seen('istek:'),58:result(/HAFTALIK KLİNİK RAPORU/)&&!seen('istek:'),
     59:seen('indir:md:dolu'),60:seen('indir:json:dolu')
   }[i];
   verify(i+' '+labels[i-1],found===1&&ok&&n===H.errs.length);
   console.log('MODUL',i,JSON.stringify({found,...data,err:H.errs.slice(n).map(x=>x.slice(0,75))}));
 }
 await p.reload();await p.waitForFunction(()=>window.jarvisMerkez&&window.jarvisPalette);await wait(1100);
 const checks=await p.evaluate(async()=>{
   const tap=t=>{$('palBtn').click();[...$('palList').children].find(x=>x.firstElementChild.textContent===t).click()};
   const tests={},pause=n=>new Promise(r=>setTimeout(r,n));
   tests.resume=!!SKILLS.resumeChat && SKILLS.where.label==='Neredeyim?';
   let stopped=0,finish;
   navigator.mediaDevices.getUserMedia=()=>new Promise(r=>{finish=()=>r({getTracks:()=>[{stop(){stopped++}}]})});
   tap('Ön kamerayı aç');await pause(180);tap('Acil dur');finish?.();await pause(200);
   tests.camera=stopped===1&&!jarvisEylem.isOpen();
   tap('Kamera');await pause(160);tap('Acil dur');finish?.();await pause(160);
   tests.photo=stopped===2&&!document.querySelector('.camera video');
   const today=Date.parse('2026-12-28T00:30:00+03:00');
   const ledger=store.get('ledger',[]);
   store.set('ledger',[['2026-12-21',800],['2026-12-22',2],['2026-12-28',10],['2026-12-29',100]].map(([d,amt])=>({d,amt,type:'gelir'})));
   const week=jarvisAsistan.weekly(today);store.set('ledger',ledger);
   tests.week=/gelir 12 TL/.test(week)&&/22\.12\.2026/.test(week);
   await window.jarvisBilgiOku('konum');
   tests.geo=window.__audit.includes('konum') && /Konum izni verilmedi/.test($('feed').textContent);
   const save=TOOLS.namaz.run;TOOLS.namaz.run=async([c])=>'VAKIT_SINAMA_'+c;
   await window.jarvisBilgiOku('namaz|Cizre');TOOLS.namaz.run=save;
   tests.namaz=$('feed').textContent.includes('VAKIT_SINAMA_Cizre');
   window.__audit=[];store.set('guest',true);tap('Yedeği indir');tap('Sohbeti indir');await pause(180);
   tests.guest=!window.__audit.some(t=>t.startsWith('indir:'))&&$('feed').textContent.includes('misafir modunda kapalı');
   store.set('guest',false);
   // Bu geçici tarayıcıda yapay arıza ile gerçek arızayı ayır. Günlüğün kendisi korunmalı.
   const original=opLog;
   opLog=[{tool:'__oz_doviz',status:'başarısız'},{tool:'__tst_kur_a',status:'başarısız'},{tool:'hava',status:'başarılı'},{tool:'namaz',status:'başarısız'}].map(t=>({...t,t:Date.now()}));
   renderOps();
   tests.metrics=$('metrics').textContent.includes('1/2')&&$('metrics').textContent.includes('namaz (1)')&&!$('metrics').textContent.includes('__')&&$('hOps').textContent.includes('1 hata')&&$('opsList').children.length===4;
   opLog=original;renderOps();
   // Yapay CANLI bağlantısı. Kameranın geciken izni ve eski ses oturumunun yeni konuşmaya müdahalesi.
   const sockets=[];
   window.WebSocket=class {constructor(){sockets.push(this)} close(){} send(){}};
   const mic=AudioHub.mic,capture=AudioHub.capture;
   AudioHub.capture=()=>({stop(){}});
   let rejectOld;
   AudioHub.mic=()=>new Promise((_,no)=>{rejectOld=no});
   const old=jarvisLive.start();jarvisLive.stop();
   AudioHub.mic=async()=>({});
   await jarvisLive.start();
   rejectOld(new Error('eski mikrofon'));await old;
   tests.micSession=jarvisLive.active();
   if(!jarvisLive.active())await jarvisLive.start();
   sockets.at(-1).onmessage({data:JSON.stringify({setupComplete:{}})});
   const late=jarvisLive.camStart('camera');tap('Acil dur');await pause(170);finish();
   try{await late}catch{}
   tests.liveCamera=stopped===3&&!jarvisLive.cam()&&!jarvisLive.active();
   $('talkMode').value='canli';
   const count=sockets.length;$('mic').click();
   const started=jarvisLive.active()&&sockets.length>count;
   $('estop').click();let restarted=0;
   document.addEventListener('click',e=>{if(e.target===$('mic')){restarted++;e.stopImmediatePropagation()}},true);
   await pause(1250);
   tests.noRestart=started&&!restarted&&!jarvisLive.active();
   dispatchEvent(new CustomEvent('jarvis-live-ariza',{detail:{oturumdaydi:true,msg:'geçici kesinti'}}));
   $('estop').click();await pause(800);
   tests.noDelayedRestart=!restarted;
   AudioHub.mic=mic;AudioHub.capture=capture;
   return tests;
 });
 console.log('PALET ek',JSON.stringify(checks));

 for(const [name,ok] of Object.entries(checks))verify(name,ok);
 verify('sayfada hata yok',!H.errs.length);
 if(fails)process.exitCode=1;
 console.log('PALET tamam',BR,labels.length);
 }finally{await H.b.close()}
})().catch(e=>{console.log('FAIL palet',e.stack.slice(0,500));process.exitCode=1});
