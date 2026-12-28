// CI'da dış ağın sağlığını ayrı raporla. Dış kaynağın durumu ürün testi olarak sayılmaz.
const engine=process.env.BR||'chromium',br=require('playwright')[engine];
const assert=require('node:assert/strict');
(async()=>{
 if(!process.env.CI)return;
 const b=await br.launch();
 try{
  const p=await b.newPage({serviceWorkers:'block'});
  await p.goto('http://localhost:8000/',{waitUntil:'domcontentloaded'});
  assert(await p.evaluate(()=>!!window.jarvisYurut && !!window.jarvisNet?.karsilastir));
  const ifadeler=require('./ifadeler.cjs');
  const hatalar=await p.evaluate(L=>{
    const once=localCommand;
    try {
      // Gerçek yerel giriş ve karar katmanı. Aygıta gönderme adımını ölçüme dahil etme.
      localCommand=t=>window.jarvisYurut.plan(t)?.value||'';
      return L.filter(([t,s])=>window.jarvisYerelCoz(t).local!==s);
    } finally {localCommand=once}
  },ifadeler);
  assert.deepEqual(hatalar,[]);console.log('PASS 130 tarayıcı yönlendirmesi',engine);
  if(engine!=='chromium')return;
  const results=await p.evaluate(async()=>{
    const r=await window.jarvisNet.karsilastir('Satürn gezegeni');
    return {domains:r.rows.map(x=>x.h),read:r.rows.filter(x=>x.read).length};
  });
  console.log('GERÇEK AĞ · KAYNAK ÖLÇÜMÜ',JSON.stringify(results));
  const t=await b.newPage();
  try{
   await t.goto('https://tr.wikipedia.org/wiki/Sat%C3%BCrn',{waitUntil:'domcontentloaded',timeout:12000});
   console.log('GERÇEK AĞ · BAĞIMSIZ TARAYICI · Satürn sayfasında metin bulundu',await t.evaluate(()=>document.body.innerText.length>500&&/satürn/i.test(document.body.innerText)));
  }catch{console.log('GERÇEK AĞ · BAĞIMSIZ TARAYICI erişim doğrulanamadı');}
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
