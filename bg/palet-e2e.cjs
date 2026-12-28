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
 console.log('PALET ctrl',await p.evaluate(()=>[jarvisPalette.isOpen(),!!document.querySelector('#satPal')]));
 await p.evaluate(()=>{document.querySelector('#satPal')?.remove();jarvisPalette.close()});
 for(let i=1;i<=60;i++){
   if([21,40,50,55].includes(i)){await p.reload();await p.waitForFunction(()=>window.jarvisMerkez&&window.jarvisPalette);await wait(1600)}
   const n=H.errs.length;
   const found=await p.evaluate(label=>{
    if(!window.__initP){
     window.__initP=1;
     const tools=window.jarvisRunTools;window.jarvisRunTools=async (calls,ctx)=>{window.__audit.push(...calls.map(x=>'araç:'+x));return {text:'SINAMA_VERISI',images:[]}};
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
    return {d,form:document.querySelector('.skillform h4')?.textContent||'',state,log:window.__audit,msg};
   },i);
   console.log('MODUL',i,JSON.stringify({found,...data,err:H.errs.slice(n).map(x=>x.slice(0,75))}));
 }
 console.log('PALET tamam',BR,labels.length);
 }finally{await H.b.close()}
})().catch(e=>{console.log('FAIL palet',e.stack.slice(0,500));process.exitCode=1});
