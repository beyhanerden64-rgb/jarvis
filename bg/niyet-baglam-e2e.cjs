// CI (bakım 2026-12-17): KOMUT EZBERLETMEME — eş anlamlı söyleyişler aynı niyete gider, kamera önizlemesinde GERÇEKTEN kare gelir,
// yarım cümle / sohbet cümlesi emir sayılmaz, “az önceki X’i getir” DOĞRU sonucu öne getirir, “onu aç” son cevaptaki öğeyi açar / tek soru sorar,
// bağlı komut sırayla işlenir, model kayıtta olmayan bir aracı çalıştıramaz. SAHTE kamera/tanıma/sağlayıcı: gerçek cihaz testi DEĞİLDİR.
const { open, BR } = require('./ortak.cjs');
const {readTurnProof}=require('./turn-proof.cjs');
const runLocal=require('node:child_process').execFileSync,path=require('node:path');
runLocal(process.execPath,['--test',path.join(__dirname,'turn-proof-test.cjs'),path.join(__dirname,'cihaz-kanit-test.cjs'),path.join(__dirname,'gec-konum-local.cjs'),path.join(__dirname,'coklu-teslim-local.cjs'),path.join(__dirname,'dogal-coklu-teslim-local.cjs'),path.join(__dirname,'guncelleme-sure-local.cjs'),path.join(__dirname,'cihaz-durum-local.cjs'),path.join(__dirname,'elsiz-durum-local.cjs'),path.join(__dirname,'pasif-tarama-local.cjs'),path.join(__dirname,'bulut-5817.cjs'),path.join(__dirname,'gorev-test.mjs')],{stdio:'inherit'});
if(BR==='chromium')runLocal(process.execPath,[path.join(__dirname,'cihaz-panel-e2e.cjs')],{stdio:'inherit'});
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 500))); };
(async () => {
  const cam = BR === 'chromium';
  const H = await open({ reply: () => 'Sohbet cevabı.', perms: cam ? ['camera', 'microphone'] : undefined, args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
    setup: async (ctx, p) => { await ctx.route('**/*', r => { const u = r.request().url(); if (/^https?:\/\/(localhost|127\.0\.0\.1)/.test(u) || /generativelanguage/.test(u)) return r.fallback(); return r.fulfill({ status: 503, body: 'taklit: dış ağ kapalı' }); });
      await ctx.addInitScript(() => { window.__opens = []; window.open = u => { window.__opens.push(String(u)); return null; }; window.confirm = () => false; }); } });
  const p = H.p; const popups = []; p.context().on('page', x => popups.push(x.url()));
  const say = async (t, ms = 2200, priorTicket = null, compound = null) => {
    const y0=H.asked.length;
    const ev=await p.evaluate(([text,prior])=>{
      const feed=document.getElementById('feed');
      window.__niyetProofBefore=new Set(feed.children);
      const start=window.jarvisSesAgi.T.ev.length;
      typedTurn(text,false).catch(()=>{});
      if(prior){window.jarvisGec.bas(prior);bubble('ai','YALITILMIŞ ESKİ İŞİN SONUCU');}
      return start;
    },[t,priorTicket]);
    await p.waitForTimeout(ms);
    const result=await p.evaluate(readTurnProof,{ev,compound});
    return {...result,yz:H.asked.length-y0,metin:result.ai.join(' || ')};
  };
  const camDurum = () => p.evaluate(async () => { const v = document.querySelector('#eylemCam video'); if (!v) return { var: false }; const t0 = v.currentTime; await new Promise(r => setTimeout(r, 700)); let kare = null; try { const c = document.createElement('canvas'); c.width = 32; c.height = 24; const g = c.getContext('2d'); g.drawImage(v, 0, 0, 32, 24); const d = g.getImageData(0, 0, 32, 24).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; kare = s; } catch {} return { var: true, w: v.videoWidth, ilerledi: v.currentTime > t0, kare, gorunur: !!v.getBoundingClientRect().width }; });

  // 1) eş anlamlılar → aynı niyet + gerçek kare
  for (const t of ['kamerayı aç', 'kamerayı getir', 'kamerayı açsana', 'kamerayı ekrana ver', 'kamerayı öne getir', 'kamerayı açar mısın']) {
    const r = await say(t, 3000); const c = cam ? await camDurum() : null;
    ok(`“${t}” → kamera açma niyeti (yerel komut, yapay zekâya gitmedi)`, r.k.some(k => k.d === 'KOMUT') && /kamera/i.test(r.metin) && !/bunu mu demek istedin/i.test(r.metin) && r.yz === 0, JSON.stringify({ k: r.k.map(k => k.d + ':' + (k.s || '')), m: r.metin, yz: r.yz }));
    if (cam) ok(`“${t}” → önizlemede GERÇEKTEN kare geldi (genişlik > 0, zaman ilerliyor, kare boş değil)`, c.var && c.w > 0 && c.ilerledi && c.kare > 0 && c.gorunur, JSON.stringify(c));
    await say('kamerayı kapat', 1200);
  }
  if (!cam) console.log('ATLANDI (WebKit: yapay kamera aygıtı yok): önizleme karesi kontrolü');
  // 2) yarım cümle ve sohbet
  let r = await say('kamerayı', 1800);
  ok('yarım cümle “kamerayı” → emir sayılmadı, kamera açılmadı, kısa soru', /yarım/.test(r.metin) && !(await p.evaluate(() => !!document.querySelector('#eylemCam'))), r.metin);
  for (const t of ['bugün kendimi çok yorgun hissediyorum', 'yeni bir kamera almayı düşünüyorum, sence hangisi iyi']) {
    r = await say(t); ok(`sohbet cümlesi emir sayılmadı: “${t}”`, r.k.some(k => /komut değil/.test(k.d)) && !r.k.some(k => k.d === 'KOMUT') && !(await p.evaluate(() => !!document.querySelector('#eylemCam'))), JSON.stringify({ k: r.k.map(k => k.d), m: r.metin }));
  }
  // 3) “az önceki X’i getir” → DOĞRU sonuç öne
  await say('aegis durumu', 2500); await say('veri bütünlüğü', 2500);
  r = await say('az önceki aegis raporunu getir', 3500);
  ok('“az önceki aegis raporunu getir” → AEGIS raporu öne geldi (veri bütünlüğü değil)', /AEGIS/.test(r.metin) && !/VERİ BÜTÜNLÜĞÜ/.test(r.metin) && r.k.some(k => k.d === 'KOMUT'), JSON.stringify({ m: r.metin.slice(0, 200), html: await p.evaluate(() => [...document.getElementById('feed').children].slice(-6).map(b => b.className + '|' + b.textContent.slice(0, 50))) }));
  { const son = await p.evaluate(() => { const b = [...document.querySelectorAll('#feed .msg.ai')].at(-1); return b.textContent.slice(0, 80); });
    ok('önceki komutun GEÇ gelen sonucu yeni sonucun üstüne (en alta) çıkmadı', /Az önceki aegis/.test(son), son); }
  r = await say('az önceki raporu getir', 3500);
  ok('“az önceki raporu getir” → en son rapor (veri bütünlüğü) öne geldi', /VERİ BÜTÜNLÜĞÜ/.test(r.metin), r.metin.slice(0, 200));
  r = await say('az önceki deprem raporunu getir', 1500);
  ok('gösterilmemiş “deprem raporu” → uydurmadı, bulamadığını söyledi', /bulamadım/.test(r.metin) && !/AEGIS|VERİ/.test(r.metin), r.metin.slice(0, 200));
  { await p.evaluate(() => typedTurn('saat kaç', false)); await p.waitForTimeout(800); const k = await p.evaluate(() => window.jarvisGec.al()); await p.evaluate(() => typedTurn('hava nasıl', false)); await p.waitForTimeout(1200);
    const g = await p.evaluate(k => { window.jarvisGec.bas(k); bubble('ai', 'ESKİ İŞİN GEÇ SONUCU'); const L = [...document.querySelectorAll('#feed .msg')]; const i = L.findIndex(x => /ESKİ İŞİN GEÇ SONUCU/.test(x.textContent)); return { sonMu: i === L.length - 1, sonrakiMe: !!L.slice(i + 1).find(x => x.classList.contains('me')), isaret: /önceki komutun sonucu/.test(L[i]?.textContent || '') }; }, k);
    ok('geç sonuç kendi komutunun arkasına, yeni emrin ÖNÜNE kondu ve işaretlendi', !g.sonMu && g.sonrakiMe && g.isaret, JSON.stringify(g)); }
  // 4) “onu aç” → son cevaptaki TEK öğe açılır
  await say('takvimi aç', 1500); await p.evaluate(() => { const b = bubble('ai', 'ARAYA GİREN HABER KARTI'); const x = document.createElement('a'); x.href = 'https://example.org/haber'; x.textContent = 'Haberi oku'; x.onclick = e => { e.preventDefault(); window.open(x.href); }; b.el.append(x); }); const p0 = popups.length + (await p.evaluate(() => window.__opens.length));
  r = await say('onu aç', 1500); const p1 = popups.length + (await p.evaluate(() => window.__opens.length));
  ok('“takvimi aç” (+ araya giren haber kartı) sonra “onu aç” → TAKVİM açıldı, haber değil (yeni pencere isteği)', /Takvim/.test(r.metin) && /açıldı/.test(r.metin) && p1 > p0 && !(await p.evaluate(() => window.__opens.some(u => /haber/.test(u)))), JSON.stringify({ m: r.metin, popups: popups.slice(-2), opens: await p.evaluate(() => window.__opens.slice(-2)) }));
  // birden çok öğe → tek kısa soru → “ikincisini aç”
  await p.evaluate(() => { window.__turAktif = true; bubble('ai', 'Seçenekler:'); window.__turAktif = false; }); /* bir emrin sonucu gibi */ await p.evaluate(() => { const b = bubble('ai', 'KENDİLİĞİNDEN GELEN KART'); const x = document.createElement('a'); x.href = 'https://example.org/kart'; x.textContent = 'Kartı aç'; b.el.append(x); }); await p.evaluate(() => { const b = [...document.querySelectorAll('#feed .msg.ai')].find(x => /Seçenekler:/.test(x.textContent)); for (const [t, u] of [['Birinci bağlantı', 'https://example.org/1'], ['İkinci bağlantı', 'https://example.org/2']]) { const a = document.createElement('a'); a.href = u; a.target = '_blank'; a.textContent = t; a.onclick = e => { e.preventDefault(); window.open(u); }; b.append(a); } });
  const priorTicket=await p.evaluate(()=>window.jarvisGec.al());
  r = await say('onu aç', 1200, priorTicket);
  ok('önceki komut gecikmeli tamamlandı: eski sonuç doğru konumda, yeni yanıta karışmadı',r.oldProof&&!r.metin.includes('YALITILMIŞ ESKİ İŞİN SONUCU'),r.metin);
  ok('iki öğe varken “onu aç” → tek kısa soru (hangisi)', /^Hangisini açayım\? 1\) Birinci bağlantı · 2\) İkinci bağlantı/.test(r.metin), r.metin);
  r = await say('ikincisini aç', 1200);
  ok('“ikincisini aç” → İKİNCİ bağlantı açıldı', /İkinci bağlantı/.test(r.metin) && (await p.evaluate(() => window.__opens.at(-1))) === 'https://example.org/2', JSON.stringify({ m: r.metin, o: await p.evaluate(() => window.__opens.slice(-1)) }));
  // 5) bağlı komut sırası
  r = await say("youtube'u aç ve son videolarımı göster", 3500, null, {root:"youtube'u aç ve son videolarımı göster",parts:["youtube'u aç","son videolarımı göster"]});
  ok('bağlı komut: iki iş de yerel komut olarak, doğru sırayla başladı; ikinci kısım yapay zekâya düşmedi', /1\. youtube'u aç[\s\S]*2\. son videolarımı göster/.test(r.metin) && /YouTube ön ekranda/.test(r.metin) && /Kanal verisi/.test(r.metin) && r.yz === 0, JSON.stringify({ m: r.metin.slice(0, 400), yz: r.yz }));
  const report=await p.evaluate(()=>{const x=store.get('elsiz.isler',[]).at(-1);return x?{n:x.n,ok:x.ok,teslim:x.teslim,yanit:x.yanit,bekliyor:x.bekliyor,onay:x.onay,girdi:x.girdi,engel:x.engel,yanit_yok:x.yanit_yok}:null;});
  ok('bağlı işte başlama/yanıt teslim sayılmadı', /İŞ YANIT RAPORU/.test(r.metin) && /dış işlemin tamamlandığını kanıtlamaz/.test(r.metin) && report?.n===2 && report.ok===0 && report.teslim===0 && report.bekliyor>=1 && ['yanit','bekliyor','onay','girdi','engel','yanit_yok'].reduce((n,k)=>n+report[k],0)===2,JSON.stringify({m:r.metin.slice(0,400),report}));
  // 6) model kayıtta olmayan aracı çalıştıramaz
  const u = await p.evaluate(async () => { try { const x = await window.jarvisRunTools(['uydurma_islev|deneme'], { say: false }); return String(x?.text || x); } catch (e) { return 'HATA ' + e.message; } });
  ok('kayıtta olmayan araç (uydurma_islev) ÇALIŞMADI, başarı denmedi', !/BAŞARILI/.test(u) && /(bilinmeyen|yok|tanımsız|BAŞARISIZ|HATA|unknown)/i.test(u), u);
  { const b = await p.evaluate(() => [bubble('ai', '⚠ HTTP 503').body.textContent, bubble('ai', '⚠ Failed to fetch dynamically imported module: https://cdn.jsdelivr.net/npm/x.js').body.textContent]);
    ok('bağlantı hatasında HANGİ bağlantının koptuğu yazıyor', /bağlantı sorunu: sunucu yanıt vermedi — servis geçici/.test(b[0]) && /bağlantı sorunu: cdn\.jsdelivr\.net yanıt vermedi/.test(b[1]), JSON.stringify(b)); }
  // Test the deployed bubble function as well as the extracted unit fixture.
  const stable=await p.evaluate(()=>{
    const G=window.jarvisGec,feed=document.getElementById('feed'),start=t=>{G.yeni();const m=bubble('me',t).el;bubble('ai',t+' başladı');return m;},late=(k,t)=>{G.bas(k);return bubble('ai',t).el;};
    const a=start('YALITILMIŞ A'),t1=G.al(),b=start('YALITILMIŞ B'),t2=G.al(),c=start('YALITILMIŞ C');
    const r1=late(t1,'YALITILMIŞ A1'),r2=late(t1,'YALITILMIŞ A2'),r3=late(t2,'YALITILMIŞ B1'),L=[...feed.children],idx=x=>L.indexOf(x);
    return idx(a)<idx(r1)&&idx(r1)<idx(r2)&&idx(r2)<idx(b)&&idx(b)<idx(r3)&&idx(r3)<idx(c)&&[r1,r2,r3].every(x=>x.classList.contains('gec'));
  });
  ok('üç eski sonuçta gerçek tarayıcı kullanıcı kimliği ve sırası doğru',stable);
  ok('sayfa hatası yok', !H.errs.length, H.errs.join(' | '));
  console.log('SONUÇ', F ? `${F} HATA` : 'HEPSİ GEÇTİ'); await H.b.close(); process.exit(F ? 1 : 0);
})().catch(e => { console.error('ÇÖKTÜ', e.message); process.exit(1); });
