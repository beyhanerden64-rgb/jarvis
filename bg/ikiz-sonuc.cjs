'use strict';
process.env.DEV='iPhone 14 Pro';
const {open}=require('./ortak.cjs'),assert=require('node:assert/strict');
let fails=0;const check=(name,v)=>{if(!v)fails++;console.log(v?'PASS':'FAIL',name)};
(async()=>{
 const h=await open({ctxOpts:{serviceWorkers:'block'},reply:()=> 'Örnek yanıt.',extra:{'set.newsLive':'0','set.autoListen':'0','set.speakOn':'0','teklif.kapali':true},setup:async ctx=>{
   await ctx.routeWebSocket(/.*/,()=>{});
   await ctx.route('**/*',r=>{const u=new URL(r.request().url());return u.origin===new URL(process.env.SATURN_URL).origin? r.fallback() : r.fulfill({status:503,body:'test'})});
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
    const start=t();s.click();
    const frame=()=>document.querySelector('iframe[title="Satürn dijital ikizi"]');
    let progress=null,ready=null,changed=null,final=null,frameSeen=false,error=false,report=false,seen=false;
    while(t()-start<55000){
      await pause(100);
      const elapsed=Math.round(t()-start),v=w.body.querySelector('.ksSonuc'),text=v?.textContent||'';
      const child=frame()?.contentWindow;
      if(child){frameSeen=true;if(child.__IKIZ&&child.jarvisTarama){
          if(!ready){
            ready=elapsed;
            const orig=child.localCommand;
            child.localCommand=(q,...args)=>{
             const answer=orig(q,...args);
             if(/deneme/i.test(q))console.log('DIAG cmd',q.slice(0,80),typeof answer,String(answer).slice(0,120));
             return answer;
            }
          }
          const list=JSON.parse(child.localStorage.getItem('jarvisapp.'+kind)||'[]');
          if(!changed&&list.length&&kind==='items'){
           const shape=list.map(obj=>[obj.kind,(obj.text||'').slice(0,50),obj.due]);if(window.__shape!==JSON.stringify(shape)){window.__shape=JSON.stringify(shape);console.log('DIAG items',window.__shape)}
          }
          if(list.some(obj=>kind==='items'?obj.kind==='task'&&/deneme/i.test(obj.text):JSON.stringify(obj).includes('200')&&/deneme/i.test(JSON.stringify(obj))))changed??=elapsed;
      }}
      if(/açılıyor|deneniyor|Çalışıyor/.test(text))progress??=elapsed;
      if(/DİJİTAL İKİZDE DENENDİ/.test(text)&&text.includes('SONUÇ')&&text.includes('DEĞİŞECEK VERİLER')){
         if(!report)console.log('DIAG result',text.split('SONUÇ:').at(-1).slice(0,235));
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
    return {name,progress,ready,changed,final,report,seen,error,unmodified:initial===selected(),cleaned:!frame()};
  },[index,kind]);
  console.log('TWIN',JSON.stringify(r));
  check('Ana görev ve kasa kayıtları aynı '+kind,r.unmodified);
  check('Kopya kapandı '+kind,r.cleaned);
  check('Hazırlık tamamlandı '+kind,r.ready!==null);
  check('Kopyada istenen değişiklik gözlendi '+kind,r.changed!==null);
  check('Panelde nihai rapor göründü '+kind,r.report&&r.seen&&r.final!==null&&!r.error);
 }
 check('Sayfa hatası yok',h.errs.length===0)
 assert.equal(fails,0); }finally{await h.b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
