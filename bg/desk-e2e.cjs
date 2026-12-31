'use strict';
const {open,BR}=require('./ortak.cjs'),a=require('node:assert/strict');
(async()=>{
 const h=await open({extra:{'set.speakOn':'0','set.autoListen':'0'},setup:async ctx=>{
   await ctx.routeWebSocket(/.*/,()=>{});
   await ctx.route(/^https?:\/\/(?!localhost:8000\/)/,r=>r.abort());
 }});
 const p=h.p;
 try{
  await p.waitForFunction(()=>window.SaturnDesk&&window.jarvisMerkez);
  const summary=await p.evaluate(async()=>{
    const t=Date.now()-3600000;
    const orig=opLog.slice();
    try{
      opLog=Array.from({length:15},(_,i)=>({id:'ok'+i,t:t+i,tool:'rutin',status:'başarılı'}));
      opLog.push({id:'fail',t:t+30,tool:'ses testi',status:'başarısız',args:'PRIVATE_X',result:'İzin gerekli PRIVATE_Y'});
      renderOps();
      const out=()=>document.getElementById('opReport').textContent;
      const answer=jarvisYerelCoz('Son işlem hatasını göster').local;
      const visible=out(),count=document.getElementById('hOps').textContent;
      window.jarvisUltra.setGuest(true);
      const masked=out()===''&&!document.getElementById('opsList').children.length;
      window.jarvisUltra.setGuest(false);
      const again=out()===visible;
      const normal=usageOps().length;
      await window.jarvisRunTools(['hesapla|2+3'],{ozTest:true,say:()=>{}});
      const separated=usageOps().length===normal&&opLog.at(-1).tool==='__oz_hesapla';
      return {visible,answer,count,masked,again,separated};
    }finally{opLog=orig;store.set('oplog',orig);renderOps()}
  });
  a.match(summary.count,/15 başarılı · 1 hata/);a.match(summary.visible,/ses testi · İzin/);
  a.equal(summary.answer,summary.visible);a.doesNotMatch(summary.answer,/PRIVATE/);
  a.ok(summary.masked&&summary.again&&summary.separated,JSON.stringify(summary));
  console.log('PASS '+BR+' · işlem geçmişi, yerel hata özeti, misafir ve öz test ayrımı');
  const features=await p.evaluate(()=>['Denetim panelini aç','Günlük hata raporu','Hangi kontroller kaldı?','Bugünkü planımı oku','Performans özetini göster'].map(q=>jarvisYerelCoz(q).local));
  a.match(features[0],/denetim açıldı/);
  a.ok(await p.locator('#coreRun').isVisible());
  a.match(features[1],/24 saat/);a.match(features[2],/Bekleyen/);a.match(features[3],/görev/);a.match(features[4],/ölçüm|ms/);
  console.log('PASS '+BR+' · beş yeni Türkçe komut ve görünür denetim düğmesi');
  const answer=await p.evaluate(()=>jarvisYerelCoz('Çalışma masasını aç').local);
  a.match(answer,/masası açıldı/);
  await p.waitForFunction(()=>document.getElementById('deskPane').open);
  const cmds=await p.evaluate(()=>{
    const el=n=>document.getElementById('desk'+n);
    const rows=JSON.stringify(store.get('s61.islem',[]));
    el('Track').open=true;
    el('Phrase').value='bilgisayarda sesi yüzde otuz yap';
    el('Preview').click();
    const out=el('PlanText').textContent;
    const local=jarvisYerelCoz('Ayşe, komutu önizle, yirmi beş dakika sayaç kur').local;
    const before=items.length;
    const reminder=jarvisYerelCoz('Komutu önizle, yarın 09:15 toplantıyı hatırlat').local;
    const untouched=items.length===before;
    const status=jarvisYerelCoz('Komut takibi').local;
    el('Erase').click();el('Track').open=false;
    return {out,local,status,reminder,untouched,empty:!el('Phrase').value&&!el('PlanText').textContent,
      same:rows===JSON.stringify(store.get('s61.islem',[])),active:jarvisYurut.durum().active};
  });
  a.ok(cmds.untouched);a.match(cmds.reminder,/09:15/);a.doesNotMatch(cmds.reminder,/toplantıyı/);
  a.match(cmds.out,/%30/);a.match(cmds.local,/1500 saniye/);a.match(cmds.status,/bekleyen komut yok/);
  a.ok(cmds.empty&&cmds.same&&!cmds.active,JSON.stringify(cmds));
  console.log('PASS '+BR+' · panelde ve sesli komut metninde önizleme yan etkisiz');
  await p.evaluate(()=>{document.getElementById('deskPlan').value='yerel hata ozeti';document.getElementById('deskStart').click()});
  await p.waitForFunction(()=>document.getElementById('deskOutput').textContent.includes('adım sonuç verdi'));
  a.match(await p.locator('#deskOutput').textContent(),/^3\/3/);
  a.equal(await p.locator('#deskRoles .unit').count(),22);
  const evidence=await p.evaluate(async()=>{
    const create=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;
    let file;
    URL.createObjectURL=x=>{file=x;return create.call(URL,x)};
    HTMLAnchorElement.prototype.click=function(){};
    try{
      window.dispatchEvent(new Event('pageshow'));
      document.getElementById('deskDuration').click();
      return JSON.parse(await file.text());
    }finally{URL.createObjectURL=create;HTMLAnchorElement.prototype.click=click}
  });
  a.equal(evidence.version,'58.0.13');a.equal(evidence.reached24h,false);a.equal(evidence.reached72h,false);a.ok(evidence.rows.length>0);
  a.ok(evidence.rows.every(x=>x.length===2&&x.every(Number.isFinite)));
  a.deepEqual(Object.keys(evidence).sort(),['columns','consistent','current','gapsBeforeSegment','reached24h','reached72h','release','rows','scope','seconds','version']);
  a.match(evidence.release,/^[a-f0-9]{64}$/);
  // Her değişiklikte eski kimliği sabit tutmak yerine paketin tüm dosyalarını doğrula.
  const proof=require('node:child_process').execFileSync('python3',
    ['-B','-I',require('node:path').join(__dirname,'paket-kimlik-5764.py')],{encoding:'utf8',timeout:30000}).trim();
  a.match(proof,/^ORTAK [0-9a-f]{64}$/);
  a.equal(evidence.release,proof.slice(6));
  console.log('PASS '+BR+' · süre kaydının kapsamı ve paket kimliği doğrulandı');
  await p.evaluate(()=>document.getElementById('deskDevice').click());
  await p.waitForFunction(()=>document.getElementById('deskAdvice').textContent.includes('Mikrofon izni'));
  await p.evaluate(()=>document.getElementById('deskSuggest').click());
  a.ok((await p.locator('#deskAdvice').textContent()).length>0);
  await p.evaluate(()=>document.getElementById('deskReady').click());
  await p.waitForFunction(()=>document.getElementById('deskOutput').textContent.includes('/15 ön koşul'));
  await p.evaluate(()=>{
   store.set('core.memory',true);
   store.set('core.log',Array.from({length:3},(_,i)=>({id:'voice',state:'eksik',t:Date.now()-500+i,ms:50})));
   document.querySelector('[data-pref="adaptive"]').click();
  });
  try{
   await p.waitForFunction(()=>document.getElementById('deskAuto').textContent.includes('2/2 yerel kontrol tamamlandı'),null,{timeout:10000});
   console.log('PASS bağlamsal yerel denetim 2/2');
  }catch(e){
   console.log('Otomatik denetim',h.errs.slice(-3),await p.evaluate(()=>({
     phase,answering,hidden:document.hidden,active:store.get('desk.prefs',{}).adaptive,
     panel:document.getElementById('deskPane').open,system:!document.getElementById('p-system').hidden,drawer:document.getElementById('drawer').classList.contains('open'),
     stopped:jarvisOmega.stopped(),offer:SaturnDesk.suggest()?.kind,rows:SaturnCore.historyRows().length,
     display:document.getElementById('deskAuto').textContent.slice(0,180)
   })));throw e;
  }
  await p.evaluate(()=>{
    const row=(id,t)=>({id,t,ms:10,state:'sonuç alındı'}),now=Date.now();
    const pair=n=>[row('health',now-n*86400000-10000),row('browser',now-n*86400000)];
    store.set('core.log',[...pair(2),...pair(1),row('health',now)]);
    document.querySelector('[data-pref="autoLocal"]').click();
  });
  await p.waitForFunction(()=>document.getElementById('deskAuto').textContent.includes('1/1 yerel kontrol tamamlandı'),null,{timeout:10000});
  a.equal(await p.evaluate(()=>SaturnCore.historyRows().filter(r=>r.auto&&r.id==='browser'&&r.state==='sonuç alındı').length),1);
  console.log('PASS öğrenilmiş yerel sıra yalnız bir kez çalıştı');
  await p.evaluate(()=>document.getElementById('deskLater').click());
  a.equal(await p.locator('#deskAuto').textContent(),'');
  await p.setViewportSize({width:390,height:844});
  const size=await p.evaluate(()=>{const e=document.getElementById('deskPane');return [e.clientWidth,e.scrollWidth]});
  a.ok(size[0]>120&&size[1]-size[0]<2,JSON.stringify(size));
  const extra=await p.evaluate(async()=>{
   const key=SaturnDesk.learn('pusula','yerel hata ozeti');
   const v=jarvisMerkez.canli('Kontrolüm pusula');SaturnDesk.cancel();SaturnDesk.forget(key);
   const gone=jarvisYerelCoz('Kontrolüm pusula').local;
   let hit=0;
   TOOLS.deneme_572={run:async()=>{hit++;return 'Ölçüm'}};
   try{await jarvisRunTools(['deneme_572|1','deneme_572|1'],{})}finally{delete TOOLS.deneme_572}
   return [v,gone,hit,SaturnDesk.daily()];
  });
  a.match(extra[0],/kontrol ediliyor/);a.match(extra[1],/liste/);a.equal(extra[2],1);a.match(extra[3],/24 saat/);
  const ret=await p.evaluate(()=>{
   const r=[];
   for(const v of ['cihaz hazırlık raporu','sabah kontrol listesi','yerel hata özeti','piyasa veri kontrolü','sistem sağlığı ve hata analizi']){
    r.push(jarvisMerkez.canli(v));r.push(jarvisYerelCoz('Kontrol listesini iptal et').local);
   }
   r.push(jarvisMerkez.canli('Yarım kalan kontrolleri sürdür'));return r
  });
  for(const [n,v] of ret.entries())a.match(v,n===10?/bekleyen kontrol yok/:n%2?/iptal edildi/:/kontrol ediliyor/);
  a.equal(await p.evaluate(()=>SaturnDesk.pending()),null);
  await p.evaluate(async()=>{document.getElementById('drawerClose').click();await typedTurn('Belgelerimi göster',false)});
  await p.waitForFunction(()=>[...document.querySelectorAll('#feed .msg.ai')].some(el=>el.textContent.includes('DOSYA MERKEZİ')),null,{timeout:12000});
  a.equal(await p.evaluate(()=>document.getElementById('feed').textContent.includes('Bilgisayar yardımcısına soruluyor')),false);
  console.log('PASS '+BR+' · Belgelerimi göster → DOSYA MERKEZİ');
  console.log('PASS '+BR+' · çalışma masası, mobil genişlik, 22 görev, 15 ön koşul, 7 komut, iptal');
 }finally{await h.b.close()}
})().catch(e=>{console.error('FAIL masa',e);process.exitCode=1});
