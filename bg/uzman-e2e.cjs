// CI (bakım 2026-12-21): ALAN UZMANI — soru alanı doğru tanınır, o alanın kuralları (bölge dahil) yapay zekâ isteğine GERÇEKTEN eklenir,
// sohbet cümlesine alan kuralı eklenmez, ilaçta doz kuralı, acilde 112, bitki fotoğrafı → tanıma akışı, bölge ayarı. SAHTE sağlayıcı: bilgi DOĞRULUĞU ölçülmez.
const { open, BR } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 400))); };
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
(async () => {
  const bodies = []; const H = await open({ reply: (q, body) => { bodies.push(JSON.stringify(body || {})); return JSON.stringify(body || {}).includes('BİTKİ TANIMA (ziraat') ? '🌿 Ad: Nar (Punica granatum) — kesinlik: olası' : 'Sohbet cevabı.'; },
    setup: async ctx => ctx.route('**/*', r => /localhost|127\.0\.0\.1|generativelanguage/.test(r.request().url()) ? r.fallback() : r.fulfill({ status: 503, body: 'x' })) });
  const p = H.p; const say = async (t, ms = 2500) => { const b0 = bodies.length, n = await p.evaluate(() => document.querySelectorAll('#feed .msg.ai').length); await p.evaluate(t => typedTurn(t, false).catch(() => {}), t); await p.waitForTimeout(ms); return { b: bodies.slice(b0).join('\n'), r: await p.evaluate(n => [...document.querySelectorAll('#feed .msg.ai')].slice(n).map(b => b.innerText).join(' || '), n) }; };
  const T = await p.evaluate(() => Object.fromEntries(['domates ne zaman ekilir hangi toprak lazım', 'parol ile ibuprofen birlikte alınır mı', 'biri bayıldı nefes almıyor ne yapayım', 'integralini hesapla x kare', 'sülfürik asit nedir', 'bugün çok yorgunum'].map(t => [t, window.jarvisUzman.tespit(t)])));
  ok('alan tespiti doğru (tarım, ilaç, acil, matematik, kimya; sohbet → yok)', T['domates ne zaman ekilir hangi toprak lazım'].includes('tarim') && T['parol ile ibuprofen birlikte alınır mı'].includes('ilac') && T['biri bayıldı nefes almıyor ne yapayım'].includes('acil') && T['integralini hesapla x kare'].includes('matematik') && T['sülfürik asit nedir'].includes('kimya') && !T['bugün çok yorgunum'].length, JSON.stringify(T));
  if (BR === 'webkit') { console.log('ATLANDI (WebKit: sahte yapay zekâ isteği yakalanamıyor — düzenek sınırı): istek içeriği kontrolleri'); ok('sayfa hatası yok', !H.errs.length, H.errs.join(' | ')); console.log('SONUÇ', F ? `${F} HATA` : 'HEPSİ GEÇTİ'); await H.b.close(); process.exit(F ? 1 : 0); }
  let s = await say('domates ne zaman ekilir hangi toprak lazım');
  ok('tarım sorusu → yapay zekâ isteğinde TARIM kuralları + bölge (Cizre / Güneydoğu) var', /TARIM \/ BİTKİ UZMANI/.test(s.b) && /Güneydoğu Anadolu/.test(s.b) && /Ekim\/dikim zamanı AY olarak/.test(s.b), s.b.slice(0, 300));
  s = await say('parol ile ibuprofen birlikte alınır mı'); ok('ilaç sorusu → yetişkin prospektüs dozu dahil eczacılık kuralı istekte', /ECZACILIK/.test(s.b) && /standart doz aralığı/.test(s.b), s.b.slice(0, 200));
  s = await say('kalp masajı nasıl yapılır'); ok('ilk yardım bilgi sorusu → adım adım + 112 hatırlatması istekte', /HEMEN uygulanacak numaralı adımları/.test(s.b) && /112/.test(s.b), s.b.slice(0, 200));
  { /* 52.66: gerçek acil durum artık modele GİTMEZ (kota/internet beklemez) → yerel adımlar + 112 düğmesi */ s = await say('biri bayıldı nefes almıyor ne yapayım'); const a = await H.p.evaluate(() => { const m = [...document.querySelectorAll('#feed .msg.ai')].at(-1); return { t: m.innerText, tel: !!m.querySelector('a[href="tel:112"]') }; }); ok('gerçek acil → modele gitmeden kalp masajı adımları + 112 düğmesi', !s.b && a.tel && /100–120/.test(a.t), s.b.slice(0, 80) + a.t.slice(0, 200)); }
  s = await say('bugün çok yorgunum'); ok('sohbet cümlesine alan kuralı EKLENMEDİ', s.b && !/ALAN UZMANLIĞI/.test(s.b), s.b.slice(0, 200));
  s = await say('küfürlü konuş', 1000); let ay = await p.evaluate(() => (store.get('ruh.ayar', null) || {}).kufur);
  ok('“küfürlü konuş” → kişilik ayarında küfür 100, onay cevabı geldi', ay === 100 && /küfürlü ve sert konuşurum/.test(s.r), JSON.stringify({ ay, r: s.r.slice(0, 120) }));
  s = await say('düzgün konuş', 1000); ay = await p.evaluate(() => (store.get('ruh.ayar', null) || {}).kufur);
  ok('“düzgün konuş” → küfür ayarı 0', ay === 0, JSON.stringify({ ay, r: s.r.slice(0, 120) }));
  s = await say('bölgem: Diyarbakır', 1200); ok('“bölgem: Diyarbakır” kaydedildi', /Diyarbakır/.test(s.r), s.r);
  s = await say('nar ne zaman dikilir'); ok('sonraki tarım sorusunda yeni bölge kullanıldı', /Diyarbakır/.test(s.b) && !/Cizre/.test(s.b.match(/Kullanıcının bölgesi:[^.]*/)?.[0] || ''), (s.b.match(/Kullanıcının bölgesi:[^.\\]*/) || [''])[0]);
  s = await say('bu bitki ne', 1200); ok('“bu bitki ne” → fotoğraf istendi, düğme var', /BİTKİ TANIMA — fotoğraf/.test(s.r) && await p.evaluate(() => !!document.querySelector('.bitkiDugme')), s.r);
  const n = await p.evaluate(() => document.querySelectorAll('#feed .msg.ai').length);
  await p.setInputFiles('input.bitkiGiris', { name: 'bitki.png', mimeType: 'image/png', buffer: PNG });
  await p.waitForFunction(n => [...document.querySelectorAll('#feed .msg.ai')].slice(n).some(b => /BİTKİ TANIMA\n|Bitki tanıma:/.test(b.innerText)), n, { timeout: 30000 }).catch(() => {});
  const r = await p.evaluate(n => [...document.querySelectorAll('#feed .msg.ai')].slice(n).map(b => b.innerText).join(' || '), n);
  ok('fotoğraf → bitki tanıma cevabı gösterildi, “yapay zekâ tanıması” notu var', /Nar \(Punica granatum\)/.test(r) && /yapay zekâ tanıması/.test(r), r.slice(0, 300));
  ok('bitki tanıma isteğinde bölge ve “güven yüzdesi verme” kuralı var', bodies.some(b => /BİTKİ TANIMA \(ziraat/.test(b) && /Diyarbakır/.test(b) && /güven yüzdesi VERME/.test(b)), '');
  ok('görsel kalıcı depoya yazılmadı', !(await p.evaluate(() => Object.keys(localStorage).some(k => /iVBOR|\/9j\//.test(localStorage.getItem(k) || '')))), '');
  ok('sayfa hatası yok', !H.errs.length, H.errs.join(' | '));
  console.log('SONUÇ', F ? `${F} HATA` : 'HEPSİ GEÇTİ'); await H.b.close(); process.exit(F ? 1 : 0);
})().catch(e => { console.error('ÇÖKTÜ', e.message); process.exit(1); });
