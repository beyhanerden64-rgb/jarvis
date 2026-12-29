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
 try{
  const skip=require('./komut-katalog-bilinen.json').taninmaz;
  assert.equal(skip.length,6);
  const out=await p.evaluate(async words=>{
    const rows=[];
    const snapshot=()=>JSON.stringify([store.get('items',[]),store.get('ledger',[]),store.get('patients',[])]);
    const base=snapshot();
    for(const word of words){
      for(const example of [word,'Satürn, '+word,word+' lütfen']){
        const t=performance.now();
        const r=window.jarvisYerelCoz(example.replace(/^\s*Satürn[\s,]+/u,'')).local;
        const ms=performance.now()-t;
        const msg=String(typeof r==='string'?r:r?.text||'').trim();
        await new Promise(ok=>setTimeout(ok,150));
        rows.push([example,!!msg,Math.round(ms),snapshot()===base,msg.slice(0,58)]);
      }
    }
    return rows;
  },skip);
  for(const x of out)console.log('SHORT',JSON.stringify(x));
  check('18 ayrı ölçüm',out.length===18);
  check('Kasa, görev ve örnek kişi kayıtları korundu',out.every(r=>r[3]));
  check('Yakalanmayan sayfa hatası yok',!h.errs.length);
  check('Her kısa ifade için yerel çıktı var',out.every(r=>r[1]));
  check('Bağlamsız ilk üç komutta açıklama istenir',out.slice(0,9).every(r=>r[4].includes('?')));
  const context=await p.evaluate(()=>{
   const saved=localCommand;
   const calls=[];
   try{
    localCommand=q=>{calls.push(q);return 'Örnek bağlam yanıtı'};
    return ['topla','zoom','çek'].map(q=>jarvisYerelCoz(q).local);
   }finally{localCommand=saved}
  });
  check('Mevcut bağlam cevabı korunuyor',context.every(t=>t==='Örnek bağlam yanıtı'));
  const full=await p.evaluate(()=>['2 ile 3 topla','7 ile 5 topla','12 ile 9 topla'].map(q=>String(jarvisYerelCoz(q).local)));
  console.log('SUM',JSON.stringify(full));
  check('Açık sayı isteği korunuyor',full.every((t,i)=>t.includes(String([5,12,21][i]))&&!t.includes('Neyi toplayayım')));
  assert.equal(fails,0);
 }finally{await h.b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
