// CI (55.5.0): öneri kartı açıkken yalnız GERÇEK evet/hayır kartı kapatır (kısa soru/komut yutulmaz) + ses yedeği sınırları + kaynak raporu. Dış ağ yok.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + ' · ' + JSON.stringify(x).slice(0, 330)); };
(async () => {
  const H = await open({ extra: { 'set.autoListen': '0', 'set.speakOn': '0' } }); await H.p.waitForTimeout(3500);
  const R = await H.p.evaluate(async () => {
    const dene = q => { document.getElementById('teklif')?.remove(); localStorage.removeItem('jarvis2.teklif.gun'); let ran = 0; try { jarvisTeklif.sor({ id: 'kc' + Math.random(), soru: 'Deneme önerisi?', zorla: true, run: () => ran++ }); } catch (e) { return 'HATA ' + e.message; } const acik = !!jarvisTeklif.aktif?.(); let c = jarvisYerelCoz(q).local; c = typeof c === 'string' ? c : c?.text || ''; const kart = ran ? 'evet' : /şimdilik bırakıyorum/.test(c) ? 'hayir' : 'gecti'; localCommand('hayır'); return kart; };
    const o = {}; for (const q of ['evet', 'tamam', 'evet lütfen', 'olur yap', 'tamam yap', 'evet aç', 'peki olur', 'aç', 'hayır', 'sonra', 'yok kalsın', 'şimdi değil', 'gerek yok teşekkürler', 'hayır istemiyorum', 'sonra bakarız', 'boş ver', 'sonra okunacaklar', 'peki rüzgâr nasıl oluşur', 'tamam saat kaç', 'bak saat kaç', 'yok artık daha neler', 'bak takvimime', 'aç müzik']) o[q] = dene(q);
    const k = (() => { const c = jarvisYerelCoz('veri kaynakları').local; return typeof c === 'string' ? c : c?.text || ''; });
    return { o, k: k() };
  });
  const B = { evet: ['evet', 'tamam', 'evet lütfen', 'olur yap', 'tamam yap', 'evet aç', 'peki olur', 'aç'], hayir: ['hayır', 'sonra', 'yok kalsın', 'şimdi değil', 'gerek yok teşekkürler', 'hayır istemiyorum', 'sonra bakarız', 'boş ver'], gecti: ['sonra okunacaklar', 'peki rüzgâr nasıl oluşur', 'tamam saat kaç', 'bak saat kaç', 'yok artık daha neler', 'bak takvimime', 'aç müzik'] };
  for (const [b, L] of Object.entries(B)) for (const q of L) ok(`kart açıkken “${q}” → ${b}`, R.o[q] === b, R.o[q]);
  await H.b.close();
  /* canlı deprem akışı bağlanınca rapor “undefined ms” demesin */
  { const H = await open({ extra: { 'set.autoListen': '0', 'set.speakOn': '0' }, setup: async (c, p) => { await p.addInitScript(() => { window.WebSocket = class { constructor() { this.readyState = 1; setTimeout(() => this.onopen?.({}), 20); } send() {} close() {} addEventListener() {} removeEventListener() {} }; }); await p.route(/emsc|seismicportal|usgs/, r => r.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify({ features: [{ id: 'x1', properties: { mag: 3.1, place: 'Deneme', time: Date.now() - 6e5, url: '' }, geometry: { coordinates: [42, 37, 10] } }] }) })); } });
    await H.p.waitForTimeout(3000); const t = await H.p.evaluate(async () => { try { await jarvisKure.canli?.(); } catch {} for (const q of ['canlı depremler', 'deprem katmanı', 'dünya deprem haritası']) { try { jarvisYerelCoz(q); } catch {} await new Promise(z => setTimeout(z, 1500)); } const c = jarvisYerelCoz('veri kaynakları').local; return typeof c === 'string' ? c : c?.text || ''; });
    ok('kaynak raporunda canlı akış “bağlı”, undefined yok', /✓ EMSC canlı akış/.test(t) && !/undefined|NaN/.test(t), t.split('\n').filter(x => /EMSC/.test(x)).join(' | ')); await H.b.close(); }
  /* ses yedeği: izin reddinde yerel ses başlamaz; “dur” denince beklerken başlayan yerel ses susar */
  { const H = await open({ extra: { 'set.autoListen': '0', 'set.speakOn': '1' } }); await H.p.waitForTimeout(3000);
    const s = await H.p.evaluate(async () => { const bek = z => new Promise(r => setTimeout(r, z)), o = {}, asil = jarvisYerelSes.speak, sp = speechSynthesis.speak; const L = []; jarvisYerelSes.speak = async (t, u) => { L.push(t); u.onstart?.({}); u.onend?.({}); return true; };
      for (const er of ['not-allowed', 'synthesis-failed']) { L.length = 0; speechSynthesis.speak = u => setTimeout(() => u.onerror?.({ error: er }), 10); try { voiceSession.read('Deneme cümlesi budur.'); } catch {} await bek(3000); o[er] = L.length; voiceSession.stop(); await bek(200); }
      jarvisYerelSes.speak = asil; speechSynthesis.speak = sp; return o; });
    ok('izin reddinde yerel ses denenmez, ses çökerse denenir', s['not-allowed'] === 0 && s['synthesis-failed'] > 0, s); await H.b.close(); }
  process.exit(F ? 1 : 0);
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
