// DOĞRU İŞ: 52.65.2 raporundaki her madde DOĞRU SONUCU vermeli (yalnız “bir cevap göründü” yetmez). Kasa/hasta/görev kaydı depodan doğrulanır. Taklit; gerçek telefon kanıtı değildir.
const { open } = require('./ortak.cjs');
const MODEL = x => /MODELE_GITTI/.test(x) || (process.env.BR === 'webkit' && /Yetkisiz/.test(x)); /* düzenek sınırı: WebKit akış isteği sahte sağlayıcıya yakalanmıyor; “Yetkisiz” = istek modele GİTTİ */
(async () => {
  const H = await open({ reply: () => 'MODELE_GITTI', setup: async c => { await c.grantPermissions(['geolocation']).catch(() => {}); await c.setGeolocation({ latitude: 37.3302, longitude: 42.1833 }).catch(() => {}); await c.addInitScript(() => { window.__opens = []; window.open = u => { window.__opens.push(String(u)); return {}; }; window.__fetch429 = false; const f0 = window.fetch; window.fetch = (...a) => window.__fetch429 && /generativelanguage|groq|openrouter|api\/chat|mistral|cerebras/.test(String(a[0]?.url || a[0])) ? Promise.resolve(new Response('{"error":{"message":"quota exceeded","code":429}}', { status: 429 })) : f0(...a); }); } });
  const p = H.p; let bad = 0, n = 0; const ok = (ad, c, x = '') => { n++; if (!c) bad++; console.log(`${c ? 'PASS' : 'FAIL'} ${ad}${c ? '' : ' → ' + String(x).slice(0, 260)}`); };
  const kos = async (t, w = 700) => { const a = await p.evaluate(() => { document.querySelector('.ksOn')?.remove(); window.__opens.length = 0; return document.querySelectorAll('#feed .msg.ai').length; }); await p.evaluate(t => { typedTurn(t, false); }, t); await p.waitForTimeout(w); return p.evaluate(a => ({ t: [...document.querySelectorAll('#feed .msg.ai:not(.krsTanitim)')].slice(-Math.max(1, document.querySelectorAll('#feed .msg.ai').length - a)).map(x => x.innerText).join(' || '), tel: !!document.querySelector('#feed .msg.ai:last-of-type a[href="tel:112"]') || [...document.querySelectorAll('#feed .msg.ai')].at(-1)?.querySelector('a[href="tel:112"]') != null, pn: document.querySelector('.ksOn')?.innerText || '', op: window.__opens.join(' ') }), a); };
  await p.waitForTimeout(6000);

  /* 1 · ACİL — kota doluyken bile */
  await p.evaluate(() => { window.__fetch429 = true; });
  for (const [t, re] of [['hastam bayıldı ne yapayım', /BAYILMA/], ['seansta hasta bayıldı', /BAYILMA/], ['satürn hastamın kalbi durdu', /KALP DURMASI/], ['nefes almıyor', /KALP DURMASI/], ['nefes alamıyorum', /NEFES DARLIĞI/], ['göğsüm ağrıyor', /GÖĞÜS AĞRISI/], ['babam kalp krizi geçiriyor', /GÖĞÜS AĞRISI/], ['çocuğumun boğazına kuruyemiş kaçtı', /CİSİM KAÇMASI/], ['hasta nöbet geçiriyor', /NÖBET/], ['annem felç geçiriyor', /İNME/], ['kanaması durmuyor', /KANAMA/], ['hasta sedyeden düştü', /TRAVMA/], ['hastam egzersiz yaparken bayıldı', /BAYILMA/], ['seanstan sonra hasta bayıldı ne yapayım', /BAYILMA/], ['Ahmet bayıldı', /BAYILMA/], ['hasta tepki vermiyor', /KALP DURMASI/], ['112', /ACİL DURUM/], ['112’yi ara', /ACİL DURUM/], ['ambulans çağır', /ACİL DURUM/], ['acil durum', /ACİL DURUM/], ['intihar etmek istiyorum', /yalnız kalma/]]) { const r = await kos(t, 350); ok('acil: ' + t, re.test(r.t) && r.tel && !/sınır|kota|MODELE/i.test(r.t), r.t + ' tel=' + r.tel); }
  await p.evaluate(() => { window.__fetch429 = false; });
  for (const t of ['kalp krizi belirtileri nelerdir', 'inme hastası için egzersiz programı', 'göğüs ağrısı neden olur', 'bu şarkıya bayıldım', 'müşteri ürüne bayıldı', 'dün hastam bayıldı not al', 'nefes egzersizi öner', 'fiyatlar düştü', 'dolar düştü', 'hasta sayısı düştü', 'bitcoin düştü ne yapayım', 'telefonum yandı', 'kalp masajı videosu aç', 'bayılma nedenleri', 'sanal ofis 112 numara', 'hastam geçen ay düştü', 'hastanın dizi morardı', 'kolum morardı', 'uygulama tepki vermiyor', 'herkes bayıldı', 'bayılma sonrası egzersiz öner']) { const k = await p.evaluate(t => window.jarvisAcil.tespit(t), t); ok('acil DEĞİL: ' + t, !k, k); }

  /* 2 · ödeme */
  await p.evaluate(() => { store.set('receivables', []); });
  const led = () => p.evaluate(() => (store.get('ledger', []) || []).map(x => [x.type, x.amt, x.desc]));
  let r = await kos('Zeki Deneme 1500 TL ödedi', 900), L = await led(); ok('ödeme: borç yokken kasaya gelir', L.length === 1 && L[0][0] === 'gelir' && L[0][1] === 1500 && /1\.500/.test(r.t), JSON.stringify(L) + r.t);
  await p.evaluate(() => TOOLS.alacak.run(['ekle', 'Zeki Deneme', '1000'])); r = await kos('Zeki Deneme 1200 TL ödedi', 900); L = await led(); ok('ödeme: borçtan fazlası da gelir', L.length === 2 && L[1][1] === 1200 && /200 fazla|200 TL fazla|₺200|fazla/.test(r.t), JSON.stringify(L) + r.t);
  r = await kos('gider ekle kira 15000'); L = await led(); ok('gider ekle kira 15000', L.length === 3 && L[2][0] === 'gider' && L[2][1] === 15000 && /kira/.test(L[2][2]), JSON.stringify(L) + r.t);
  r = await kos('bu ayın gelirini göster'); ok('bu ayın gelirini göster', /2\.700/.test(r.t) && /2\.700/.test(r.pn), r.t + '|' + r.pn);
  r = await kos('bu ayın kazancını göster'); ok('bu ayın kazancını göster', /2\.700/.test(r.t) && !/görsel/.test(r.t), r.t);
  r = await kos('geçen ayla karşılaştır'); ok('geçen ayla karşılaştır', /📊/.test(r.t) && /2\.700/.test(r.t) && !/🌙/.test(r.t), r.t);

  /* 3 · saat */
  const son = () => p.evaluate(() => items.filter(i => i.kind === 'task').at(-1)?.due || ''), is = () => p.evaluate(() => window.jarvisPro.jobs().map(j => [j.kind, j.hm || '', new Date(j.next || j.at).getHours(), j.tur, j.cmd]));
  r = await kos("cuma 5'te Zeki randevu ekle"); ok('cuma 5’te → 17:00', /T17:00/.test(await son()), r.t + await son());
  r = await kos("yarın 3'te toplantı ekle"); ok('yarın 3’te → 15:00', /T15:00/.test(await son()), r.t + await son());
  r = await kos('yarın sabah 6 da yürüyüş ekle'); ok('sabah 6 → 06:00', /T06:00/.test(await son()), r.t + await son());
  r = await kos("saat 3'te toplantı hatırlat"); ok('saat 3’te hatırlat → 15:00', /15:00/.test(r.t), r.t);
  r = await kos('yarın 05:00 te yola çık hatırlat'); ok('05:00 yazılırsa 05:00', /05:00/.test(r.t), r.t);
  r = await kos('her gün saat 9 da su iç', 1500); let J = await is(); ok('her gün 9 da su iç → her gün hatırlatma', J.some(j => j[0] === 'daily' && j[1] === '09:00' && /^su iç$/.test(j[4]) && j[3] === 'hatirlat'), JSON.stringify(J) + r.t);
  r = await kos("her gün saat 10'da su içmemi hatırlat", 1500); J = await is(); ok('her gün 10’da hatırlat → tekrarlı', J.some(j => j[0] === 'daily' && j[1] === '10:00'), JSON.stringify(J) + r.t);
  r = await kos('her pazartesi 9 da rapor ver', 1500); J = await is(); ok('her pazartesi 9 da rapor ver', J.some(j => j[0] === 'weekly' && j[1] === '09:00' && j[4] === 'rapor ver'), JSON.stringify(J) + r.t);

  /* 4 · konum, sürüm, kota, hasta, foto */
  await p.evaluate(() => store.set('set.bolge', 'Cizre')); r = await kos('konumumu göster', 1800); ok('konumumu göster', /37\.33/.test(r.t) && await p.evaluate(() => store.get('set.bolge')) === 'Cizre', r.t);
  const v = await p.evaluate(() => APP_V); r = await kos('hangi sürümdesin'); ok('hangi sürümdesin', r.t.includes(v) && !/denetliyorum/.test(r.t), r.t);
  r = await kos('kotam ne kadar kaldı'); ok('kotam ne kadar kaldı', /kota/i.test(r.t) && /bildirmiyor/.test(r.t) && !/sayaç/.test(r.t), r.t);
  await p.evaluate(() => { patients = [{ id: 'x1', ad: 'Zeki Deneme', seanslar: [] }, { id: 'x2', ad: 'Ayla Örnek', seanslar: [] }]; savePatients(); });
  for (const t of ['hastalarımın listesini göster', 'hasta listesi', 'hastalarımı göster']) { r = await kos(t); ok(t, /2 kayıtlı hasta/.test(r.t) && /Ayla Örnek/.test(r.pn) && !/Ayla Örnek/.test(r.t), r.t + '|' + r.pn); }
  await p.evaluate(() => { window.__sec = 0; document.getElementById('file').addEventListener('click', e => { window.__sec++; e.preventDefault(); }); document.getElementById('backupFile').addEventListener('click', e => { window.__yed = 1; e.preventDefault(); }); });
  r = await kos('bu fotoğrafı analiz et'); ok('bu fotoğrafı analiz et → seçici', await p.evaluate(() => window.__sec) > 0 && !/İÇGÖRÜ/.test(r.t), r.t);
  await p.evaluate(() => { document.getElementById('prompt').value = ''; pendingImage = { type: 'image/jpeg', data: 'AAAA', url: '' }; }); r = await kos('bu fotoğrafı analiz et', 2500); ok('fotoğraf ekliyken → görsel modeli', MODEL(r.t), r.t);

  /* 5 · tahmin sanılan, eczane, diğer sade komutlar */
  r = await kos('reels senaryosu yaz', 2000); ok('reels senaryosu yaz tahmin değil', !/TAHMİN|🔮/.test(r.t) && MODEL(r.t), r.t);
  r = await kos('eczane ara', 1200); ok('eczane ara', /eczane/i.test(r.op + r.t) && !/kayıtlı değil/.test(r.t), r.t + r.op);
  for (const t of ['radyo aç', 'trt fm aç']) { r = await kos(t); ok(t, /trtdinle/.test(r.op), r.t); }
  await kos('açık tema'); ok('açık tema', await p.evaluate(() => document.documentElement.dataset.theme) === 'light'); await kos('karanlık mod'); ok('karanlık mod', await p.evaluate(() => document.documentElement.dataset.theme) === 'dark');
  r = await kos('son söylediğini tekrar et'); ok('son söylediğini tekrar et', /Karanlık tema/.test(r.t), r.t);
  r = await kos('randevu ver'); ok('randevu ver → ne eksik söyler', /Kime, ne zaman/.test(r.t), r.t);
  r = await kos('zeki randevusunu iptal et'); ok('Zeki randevusunu iptal et', /İptal edildi/.test(r.t) && !await p.evaluate(() => items.some(i => /Zeki randevu/i.test(i.text))), r.t);
  r = await kos('toplantı görevini tamamla'); const kalan = await p.evaluate(() => items.filter(i => i.kind === 'task' && /toplantı/.test(i.text)).map(i => i.done)); ok('görevi tamamla', /Tamamlandı|Hangi görev/.test(r.t), r.t + kalan);
  await p.evaluate(() => saveItem({ kind: 'note', text: 'deneme notu 77' })); r = await kos('notu sil'); ok('notu sil', /deneme notu 77/.test(r.t) && !await p.evaluate(() => items.some(i => /deneme notu 77/.test(i.text))), r.t);
  await kos('yedeği geri yükle'); await p.evaluate(() => [...document.querySelectorAll('.diDugme')].at(-1)?.querySelector('button')?.click()); ok('yedeği geri yükle → dosya seçici', await p.evaluate(() => window.__yed === 1));
  for (const t of ['bugün 5 hasta var', 'hastalarıma mesaj yaz', 'gelir vergisi nedir', 'radyoterapi nedir', 'kar yağacak mı', 'acil servis protokolü yaz', 'konumum: Cizre', 'karanlık madde nedir', 'randevu mesajı yaz', 'bir film öner']) { const x = await p.evaluate(t => window.jarvisDogruIs.coz(t), t); ok('karışmamalı: ' + t, !x, x); }

  /* 5b · 52.67 temizliği */
  await p.evaluate(() => { window.__ind = 0; window.__yed = 0; document.getElementById('backupSave').addEventListener('click', e => { window.__ind++; e.stopImmediatePropagation(); e.preventDefault(); }, true); window.__sil = 0; document.getElementById('clearChat').addEventListener('click', e => { window.__sil++; e.stopImmediatePropagation(); }, true); });
  r = await kos('yedek al'); ok('yedek al → İNDİRİR (yükleme açmaz)', await p.evaluate(() => window.__ind === 1 && !window.__yed) && !/seç/.test(r.t), r.t);
  r = await kos('sohbeti temizle'); ok('sohbeti temizle → düğmesiz silmez', await p.evaluate(() => window.__sil === 0) && /eminsen/.test(r.t), r.t);
  await p.evaluate(() => { for (const i of items.filter(i => i.kind === 'task')) removeItem(i.id); });
  r = await kos('yarın Zeki randevu 15:00 ekle'); ok('sözcük sırası farklı randevu', /T15:00/.test(await son()) && /Zeki/.test(await p.evaluate(() => items.filter(i => i.kind === 'task').at(-1)?.text)), r.t);
  r = await kos('yarın ilk randevu kaçta'); ok('yarın ilk randevu', /15:00/.test(r.t), r.t); r = await kos('yarın kaç hasta var'); ok('yarın kaç hasta var', /1 randevu/.test(r.t), r.t);
  const d0 = await son(); r = await kos('randevuyu haftaya ertele'); const d1 = await son(); ok('randevu 7 gün ertelendi', (new Date(d1) - new Date(d0)) / 864e5 === 7, d0 + ' ' + d1 + r.t);
  await kos("akşam 8 de ilacımı hatırlat"); ok('“8 de” metne karışmaz', await p.evaluate(() => items.some(i => i.text === 'ilacımı' && /T20:00/.test(i.due))));
  r = await kos('tüm hatırlatmaları sil'); ok('toplu silme onay ister, randevuya dokunmaz', /Eminsen/.test(r.t) && !/randevu/i.test(r.t) && await p.evaluate(() => items.some(i => i.text === 'ilacımı')), r.t);
  r = await kos('Zeki Deneme seans ekle'); ok('seans ekle', await p.evaluate(() => patients.find(x => x.ad === 'Zeki Deneme').seanslar.length === 1) && !/Zeki Deneme/.test(r.t), r.t);
  r = await kos('hasta notu ekle Zeki Deneme: ağrı azaldı'); ok('hasta notu', /ağrı azaldı/.test(await p.evaluate(() => patients.find(x => x.ad === 'Zeki Deneme').notlar || '')), r.t);
  for (const [t, re] of [['kilo hesapla 180 boy 80 kilo', /24,7/], ['faiz hesapla 100000 tl yüzde 45 12 ay', /45\.000/], ['kira stopajı hesapla 20000', /25\.000/], ['23 nisan hangi gün', /23 Nisan/], ['şifremi göster', /göstermem/], ['btc al', /emri vermem/], ['harita el kontrolünü kapat', /Harita/], ['basit kiriş ortada tekil yük sehim P=1000 L=2 E=2e11 I=8e-6', /0,0001041667/], ['eve nasıl giderim', /kayıtlı değil/], ['0530 000 00 00 ara', /aranmaya hazır/]]) { r = await kos(t, 600); ok(t, re.test(r.t) && !/object|MODELE/.test(r.t), r.t); }
  if (await p.evaluate(() => new Date() < new Date('2027-02-08'))) { r = await kos('ramazan ne zaman'); ok('ramazan ne zaman', /8 Şubat 2027/.test(r.t), r.t); r = await kos('bayrama kaç gün var'); ok('bayrama kaç gün var', /9 Mart 2027/.test(r.t), r.t); }
  r = await kos('trt 1 canlı izle'); ok('trt 1 canlı', /tabii\.com\/tr\/watch\/live\/trt1/.test(r.op), r.t);

  /* 6 · yeni video eski oynatıcıyı kapatır */
  r = await p.evaluate(async () => { window.YT = { Player: function (h, o) { this.destroy = () => {}; this.playVideo = () => {}; this.pauseVideo = () => {}; this.setVolume = () => {}; this.mute = () => {}; this.isMuted = () => false; this.getCurrentTime = () => performance.now() / 1000; setTimeout(() => o.events.onStateChange({ data: 1, target: this }), 60); } }; const M = window.jarvisMedya; for (const i of ['aaaaaaaaaaa', 'bbbbbbbbbbb', 'ccccccccccc']) await M.playYT({ id: i, title: i }); const n = M.W.filter(w => !w.closed); n.forEach(w => 0); return [n.length, n[0]?.vid]; });
  ok('3 video açıldı → yalnız sonuncusu açık', r[0] === 1 && r[1] === 'ccccccccccc', JSON.stringify(r));
  ok('sayfa hatası yok', !H.errs.length, H.errs.join(' ; '));
  await H.b.close(); console.log(`sonuç: ${n - bad}/${n}`); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü', e.message); process.exit(1); });
