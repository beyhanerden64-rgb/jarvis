// CI (55.1.1): KONUŞMA HATTI — onay cevabı, kısa cevabın iki kez okunması, eski turun yeni turu öldürmesi, yarıda kopan cevap,
// kod bloğunun okunması, cihaz sesinde Türkçe bozulma. SAHTE hoparlör + SAHTE Gemini (ortak.cjs). Gerçek cihaz testi değildir.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 300))); };
const sse = t => 'data: ' + JSON.stringify({ candidates: [{ content: { parts: [{ text: t }] } }] }) + '\n\n';
const lastOf = r => { try { return JSON.parse(r.request().postData() || '{}').contents.at(-1).parts.map(x => x.text || '').join(' '); } catch { return ''; } };
(async () => {
  const H = await open({
    extra: { 'set.speakOn': '1' },
    reply: q => (/KISA-SORU/.test(q) ? 'Evet.' : /HIZLI-SORU/.test(q) ? 'Merhaba Beyhan, fotosentez ışıkla besin üretimidir.' : 'Tamam.'),
    setup: async (ctx, pg) => {
      await pg.route(/generativelanguage\.googleapis\.com.*generatecontent/i, async r => {
        const q = lastOf(r); (global.__iz ||= []).push(r.request().url().replace(/key=[^&]+/, 'key=X').slice(-70) + ' :: ' + q.slice(0, 40));
        if (/YAVAS-SORU/.test(q)) { await new Promise(z => setTimeout(z, 2500)); try { await r.fulfill({ status: 200, contentType: 'text/event-stream', body: sse('Yavaş cevap.') }); } catch {} return; }
        if (/KOPUK-SORU/.test(q)) return r.fulfill({ status: 200, contentType: 'text/event-stream', body: sse('Birinci cümle burada. İkinci parça da ') + 'data: ' + JSON.stringify({ error: { code: 500, message: 'x' } }) + '\n\n' });
        return r.fallback();
      });
    },
  });
  const R = await H.p.evaluate(async () => {
    const o = {}, bek = ms => new Promise(z => setTimeout(z, ms));
    // K1: onay sorusuna “yapma / onaylama / kabul etme” HAYIR demektir
    o.onay = [];
    for (const [s, beklenen] of [['Yapma', false], ['onaylama', false], ['kabul etme', false], ['Evet', true], ['yap', true], ['tamam yap', true], ['Evet.', true], ['Evet, yap', true], ['Tamam!', true], ['Hayır.', false], ['Yapma!', false], ['Durdur.', false], ['tamam yapma', false], ['Olur mu?', 'bekliyor']]) {
      const p = confirmAction('Test kaydı silinsin mi?'); await bek(60); window.jarvisConfirmAnswer(s); const g = await Promise.race([p, bek(500).then(() => 'bekliyor')]); if (g === 'bekliyor') window.jarvisConfirmAnswer('hayır'); await p.catch(() => {}); o.onay.push([s, g, beklenen]);
    }
    // K4: kısa cevap bir kez okunmalı
    window.__spoken.length = 0; await typedTurn('KISA-SORU lütfen kısaca cevap ver', true); await bek(1500); o.kisa = window.__spoken.join(' | ');
    // K2: cevap sürerken gelen YENİ soru seslendirilmeli; eski tur yeni turu durdurmamalı
    window.__spoken.length = 0; const a = typedTurn('YAVAS-SORU osmanlı tarihinin ayrıntılı özetini çıkar', true); await bek(400);
    await typedTurn('HIZLI-SORU fotosentezi tek cümleyle açıkla', true); await a.catch(() => {}); await bek(2500); o.yeni = window.__spoken.join(' | ');
    // K3: yarıda kopan cevapta alınan kısım sonuna kadar okunmalı (çalan ses kesilmemeli)
    window.__spoken.length = 0; await typedTurn('KOPUK-SORU kuantum dolanıklığını açıkla', true); await bek(2500); o.kopuk = window.__spoken.join(' | ');
    // Ö6: kod bloğu satır satır okunmamalı
    window.__spoken.length = 0; { const s = voiceSession.readStream(); s.push('Örnek:\n```js\nconst x = 1;\n'); await bek(50); s.push('let y = 2;\n```\nBitti.\n'); s.finish(); } await bek(2500); o.kod = window.__spoken.join(' | ');
    // Ö7: cihaz sesi Türkçe kelimeleri bozmamalı
    o.konus = window.jarvisVoice2?.speakable?.('3 gün sonra 5 müşteri geldi, saat 14.30da, 2 göz kontrolü, telefon 0530-154-6900, skor 3-2') || '';
    // Ö9: yankı — son söylenenin parçası soru sayılmaz; kullanıcının yeni sorusu sayılır
    if (voiceSession.sozKaydet) { voiceSession.sozKaydet('Hava açık ve güneşli. Yarın yağmur var.');
      o.yanki = [voiceSession.yankiMi('açık ve güneşli'), voiceSession.yankiMi('evet'), voiceSession.yankiMi('yarın hava nasıl olacak'),
        (voiceSession.sozKaydet('Saat 9 için hatırlatma kurayım mı? Ya da başka bir saat mi olsun?'), voiceSession.yankiMi('hatırlatma kur')), voiceSession.yankiMi('başka bir saat'), voiceSession.yankiMi('yarın saat 10'), voiceSession.yankiMi('ya da başka bir saat mi olsun')]; } else o.yanki = 'yankı koruması yok';
    // Ö4: “Bu ne?” gibi tam cümlelerde bekleme yok; “… ve” ile biten sözde bekleme var
    o.durak = ['Bu ne', 'Kim o', 'Ben de', 'Bilmem ki', 'bunu al ve'].map(x => JarvisLiveDictation.endPause(1000, x) > 1000);
    // M3: yerel ses sayı okuma
    o.yerel = window.jarvisYerelSes?.normalize?.('oran 0,05 ve 50% düştü, sıcaklık -5') || '';
    // M5: sayıyla biten cümle akışta sınır sayılır
    o.take = JarvisVoice.take('Bugün ayın 24. Yarın tatil');
    // Ö1: sürekli sohbette anlamsız/boş tek tur oturumu bitirmez
    try { continuous = true; voiceSession.start(); await bek(400); const n0 = window.__recs.length; window.__say('abone olun'); await bek(1200);
      o.dongu = { aktif: voiceSession.active, faz: voiceSession.phase, yeniTanima: window.__recs.length > n0 };
      // duyuru (süre doldu / araştırma özeti) sürekli sohbette dinlerken okunmalı ve dinleme sürmeli
      await bek(300); window.__spoken.length = 0; const n1 = window.__recs.length; window.jarvisDuyur('Süre doldu deneme'); await bek(2500);
      o.duyuru = { soz: window.__spoken.join(' | '), aktif: voiceSession.active, yeniTanima: window.__recs.length > n1 };
      // MDN: “aborted” (tarayıcı/iPhone dinlemeyi kesti) ve tek “network” hatası geçicidir — sürekli sohbet sürmeli
      o.tanHata = [];
      for (const er of ['aborted', 'network']) { await bek(300); const r = [...window.__recs].reverse().find(x => x.on); const n = window.__recs.length; if (r) { r.on = false; r.onerror?.({ error: er }); r.onend?.({}); } await bek(er === 'network' ? 2000 : 900); o.tanHata.push([er, !!r, voiceSession.active, window.__recs.length > n]); }
      voiceSession.stop(); continuous = false; } catch (e) { o.dongu = o.dongu || { hata: e.message }; o.duyuru = { hata: e.message }; }
    // MDN: seçili ses cihazda yoksa (voice-unavailable) parça varsayılan sesle yeniden okunmalı, atlanmamalı
    try { const sp = speechSynthesis.speak.bind(speechSynthesis); let ilk = true; speechSynthesis.speak = u => { if (ilk) { ilk = false; setTimeout(() => u.onerror?.({ error: 'voice-unavailable' }), 10); return; } sp(u); };
      window.__spoken.length = 0; const st = voiceSession.readStream(); st.push('Sesim değişti ama okuyorum.'); st.finish(); await bek(2000); speechSynthesis.speak = sp; o.sesYok = window.__spoken.join(' | '); } catch (e) { o.sesYok = 'HATA ' + e.message; }
    return o;
  });
  ok('yankı: kendi son cümlesi soru sayılmaz, “evet” ve yeni soru sayılır', JSON.stringify(R.yanki) === '[true,false,false,false,false,false,true]', JSON.stringify(R.yanki));
  ok('“Bu ne / Kim o / Ben de / Bilmem ki” beklemeden gider, “… ve” bekler', JSON.stringify(R.durak) === '[false,false,false,false,true]', JSON.stringify(R.durak));
  ok('yerel ses: “sıfır virgül sıfır beş”, “yüzde elli”, “eksi beş”', /sıfır virgül sıfır beş/.test(R.yerel) && /yüzde/.test(R.yerel) && /eksi beş/.test(R.yerel), R.yerel);
  ok('“Bugün ayın 24.” akışta cümle sonu sayılır', R.take === 'Bugün ayın 24. ', JSON.stringify(R.take));
  ok('sürekli sohbette duyuru okunur ve dinleme sürer', /Süre doldu deneme/.test(R.duyuru?.soz) && R.duyuru.aktif && R.duyuru.yeniTanima, JSON.stringify(R.duyuru));
  ok('tanıma “aborted / network” hatası sürekli sohbeti bitirmez', (R.tanHata || []).length === 2 && R.tanHata.every(([, r, a, y]) => r && a && y), JSON.stringify(R.tanHata));
  ok('seçili ses yoksa parça varsayılan sesle yeniden okunur', /Sesim değişti/.test(R.sesYok), R.sesYok || '(okunmadı)');
  ok('sürekli sohbette anlamsız tek tur dinlemeyi bitirmez', R.dongu.aktif && R.dongu.yeniTanima, JSON.stringify(R.dongu));
  ok('onay: “yapma / onaylama / kabul etme” = HAYIR, “evet / yap” = EVET', R.onay.every(([, g, b]) => g === b), JSON.stringify(R.onay));
  ok('kısa cevap (“Evet.”) bir kez okunur', (R.kisa.match(/Evet/g) || []).length === 1, R.kisa);
  ok('cevap sürerken gelen yeni soru seslendirilir', /Merhaba Beyhan/.test(R.yeni), R.yeni || '(hiç ses yok)');
  ok('yarıda kopan cevapta alınan kısım sonuna kadar okunur', /İkinci parça/.test(R.kopuk), R.kopuk || '(hiç ses yok)');
  ok('kod bloğu sesli okunmaz, öncesi/sonrası okunur', !/const|let y/.test(R.kod) && /Örnek/.test(R.kod) && /Bitti/.test(R.kod), R.kod);
  ok('cihaz sesi: “gün/müşteri/göz” bozulmaz, saat ve telefon “ile … arası” olmaz', !/gram|metre/.test(R.konus) && !/14,30/.test(R.konus) && !/0530 ile|154 ile/.test(R.konus), R.konus);
  if (F) console.log('İSTEKLER: ' + (global.__iz || []).join('\n  '));
  ok('sayfa hatası yok', !H.errs.filter(e => !/serviceWorker/.test(e)).length, H.errs.join(' ; '));
  await H.b.close();
  process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });
