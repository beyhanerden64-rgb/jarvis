'use strict';
process.env.DEV='iPhone 14 Pro';
const {open}=require('./ortak.cjs'),assert=require('node:assert/strict');
let fails=0;const check=(name,v)=>{if(!v)fails++;console.log(v?'PASS':'FAIL',name)};
(async()=>{
 const h=await open({reply:()=> 'Örnek yanıt.',extra:{'set.newsLive':'0','set.autoListen':'0','set.speakOn':'0','teklif.kapali':true},setup:async ctx=>{
   // Playwright'ın otomatik kayıt engeli sandbox içinde navigator.serviceWorker okurken hata atıyor.
   await ctx.addInitScript(()=>{try{Object.defineProperty(navigator,'serviceWorker',{value:undefined})}catch{}});
   await ctx.routeWebSocket(/.*/,()=>{});
   await ctx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===new URL(process.env.SATURN_URL).origin && !u.pathname.endsWith('/sw.js')? r.fallback() : r.fulfill({status:503,body:'test'})});
 }});
 const {p}=h;
 console.log('OPEN',h.errs.map(x=>x.slice(0,110)));
 p.on('pageerror',e=>console.log('PAGE',String(e.message).slice(0,100),String(e.stack).split('\n').slice(1,3).map(x=>x.slice(0,130))));
 p.on('console',e=>{if(e.text().startsWith('DIAG')) console.log(e.text().slice(0,320))});
 try{
 for(const [index,kind] of [[16,'items'],[22,'ledger']]){
  const r=await p.evaluate(async([index,kind])=>{
    const pause=ms=>new Promise(r=>setTimeout(r,ms)),t=()=>performance.now();
    const selected=()=>JSON.stringify([store.get('items',[]),store.get('ledger',[])]);
    const initial=selected();
    jarvisMedya.W.filter(w=>!w.closed).forEach(w=>jarvisMedya.closeWin(w));
    jarvisYerelCoz('komuta merkezi');await pause(250);
    const w=jarvisMedya.W.find(w=>!w.closed&&w.mode==='komuta');
    const b=w.body.querySelectorAll('div[style*=grid] button')[index];
    const name=b.textContent;
    b.click();await pause(150);
    const s=w.body.querySelector('.ksSor > div:not(.ksSonuc) button');
    if(!s)throw Error('Örnek seçilemedi');
    let observation=null;
    const start=t();
    const remove=Element.prototype.remove;
    Element.prototype.remove=function(...args){
      if(this.title==='Satürn dijital ikizi'){
        const child=this.contentWindow;
        const list=JSON.parse(child.localStorage.getItem('jarvisapp.'+kind)||'[]');
        const d=new Date();d.setDate(d.getDate()+1);
        const due=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+'T10:00';
        const rows=list.filter(obj=>kind==='items'?obj.kind==='task'&&obj.text==='deneme görevi'&&obj.due===due:obj.amt===200&&obj.type==='gelir'&&obj.desc==='deneme');
        observation={count:rows.length,loaded:!!child.jarvisMerkez,state:child.document.readyState};
        if(rows.length===1)changed=Math.round(t()-start);
      }
      return remove.apply(this,args);
    };
    s.click();
    const frame=()=>document.querySelector('iframe[title="Satürn dijital ikizi"]');
    await pause(250);
    bubble('ai','BAĞIMSIZ BİLDİRİM 4590');
    let progress=null,ready=null,changed=null,final=null,frameSeen=false,error=false,report=false,seen=false;
    while(t()-start<70000){
      await pause(100);
      const elapsed=Math.round(t()-start),v=w.body.querySelector('.ksSonuc'),text=v?.textContent||'';
      const child=frame()?.contentWindow;
      if(child){frameSeen=true;if(child.__IKIZ&&child.jarvisTarama) ready??=elapsed;}
      if(/açılıyor|deneniyor|Çalışıyor/.test(text))progress??=elapsed;
      if(/DİJİTAL İKİZDE DENENDİ/.test(text)&&text.includes('SONUÇ')&&text.includes('DEĞİŞECEK VERİLER')){
         if(!report)console.log('DIAG result',text.slice(0,365));
         report=true;error=/HATA:|İkizde hata|SONUÇ:\s*(?:DEĞİŞECEK|\(yapay zekâya gitti\))/.test(text);
         const rect=v.getBoundingClientRect();
         for(let y=Math.max(5,rect.top+6);y<Math.min(innerHeight-5,rect.bottom);y+=10){
          const g=document.elementFromPoint(innerWidth/2,y);
          if(g&&v.contains(g)){seen=true;break}
         }
         if(seen){final=elapsed;break}
      }
      if(frameSeen&&!child&&!report&&elapsed>38000)break;
    }
    await pause(450);
    Element.prototype.remove=remove;
    const txt=w.body.querySelector('.ksSonuc')?.textContent||'';
    const receipt = kind==='items'?txt.includes('SONUÇ: 📅 Eklendi: deneme görevi'):txt.includes('SONUÇ: Kaydedildi.')&&txt.includes('gelir 200 TL');
    const isolated = !/BAĞIMSIZ BİLDİRİM|RİSK VE PİYASA|TAHMİN KARNESİ/.test(txt)&&document.getElementById('feed').textContent.includes('BAĞIMSIZ BİLDİRİM 4590');
    return {receipt,isolated,observation,marked:txt.includes('Kopyada kayıt değişti.')&&txt.includes('Ana görev ve kasa kayıtları aynı.'),name,progress,ready,changed,final,report,seen,error,unmodified:initial===selected(),cleaned:!frame()};
  },[index,kind]);
  console.log('TWIN',JSON.stringify(r));
  check('Yalnız ilgili sonuç '+kind,r.receipt&&r.isolated);
  check('Ana görev ve kasa kayıtları aynı '+kind,r.unmodified);
  check('Kopya kapandı '+kind,r.cleaned);
  check('Hazırlık tamamlandı '+kind,r.observation?.loaded&&r.observation?.state!=='loading');
  check('Kopyada istenen değişiklik gözlendi '+kind,r.changed!==null&&r.marked);
  check('Panelde nihai rapor göründü '+kind,r.report&&r.seen&&r.final!==null&&!r.error);
 }
 check('Sayfa hatası yok',h.errs.length===0)
 assert.equal(fails,0); }finally{await h.b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
