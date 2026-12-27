// CI (55.8.1): KOPUK BAĞLANTI DENETİMİ. Kodda okunan her window.jarvisX modülü/üyesi, çağrılan her araç ve okunan her kayıt anahtarı gerçekten var mı? Yoksa özellik sessizce hiç çalışmaz (“ekranı kilitle” bilgisayara hiç gitmiyordu). + eski yanlış hatırlatmaların onarımı.
const { open } = require('./ortak.cjs'), fs = require('fs'), path = require('path'), K = path.join(__dirname, '..');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 900))); };
const files = [...fs.readFileSync(path.join(K, 'index.html'), 'utf8').matchAll(/<script[^>]+src="([^"?]+)/g)].map(x => x[1]).filter(s => !/^https?:/.test(s)), S = files.map(f => [f, fs.readFileSync(path.join(K, f), 'utf8')]), hepsi = S.map(x => x[1]).join('\n');
const uses = {}, tools = {}, oku = {};
for (const [f, s] of S) {
  for (const m of s.matchAll(/window\.(jarvis[A-Z]\w*)(?:\?)?(?:\.(\w+))?/g)) (uses[m[1] + (m[2] ? '.' + m[2] : '')] ||= new Set()).add(f);
  for (const m of s.matchAll(/TOOLS(?:\?)?\.([a-z]\w+)/g)) (tools[m[1]] ||= new Set()).add(f);
  for (const m of s.matchAll(/store\.get\('([\w.]+)'/g)) (oku[m[1]] ||= new Set()).add(f);
}
/* çalışırken doğan ya da isteğe bağlı olanlar: kodda ataması var */
const atanir = k => new RegExp(`(?:window|globalThis)\\.${k}\\s*(?:\\|\\||\\?\\?|\\+)?=(?!=)`).test(hepsi);
const UYE = new Set(['jarvisBeden._st', 'jarvisBeden._analyze', 'jarvisBeden._render', 'jarvisBeden2._exam', 'jarvisBeden2._obj']); /* yalnız öz-test kancası; yoksa atlanır */
const ARAC = /^(has|add|delete|instagram_yorumlar|instagram_yanitla|oz_vizyon_deneme|oz_zz_evrim_t|api_yerel_manifest)$/; /* Set yöntemleri, anahtar isteyen Instagram, öz-test araçları */
const AYAR = new Set(['refleks.otoKapali', 'live.bosKapanma', 'live.gizliKapanma', 'cevrimdisi.hepCihaz']); /* elle konabilen gizli ayar: varsayılanı doğru */
(async () => {
  const H = await open({ extra: { 'set.autoListen': '0', 'set.speakOn': '0' }, setup: async (c, p) => { await p.addInitScript(t => { const D = Date, f = t - D.now(); class X extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + f); } static now() { return D.now() + f; } } window.Date = X; }, Date.parse('2026-12-27T09:00:00Z')); } });
  await H.p.waitForTimeout(5000);
  const r = await H.p.evaluate(async ([U, T]) => {
    const o = []; for (const k of U) { const [a, b] = k.split('.'), v = window[a]; if (v === undefined) o.push([a, null]); else if (b && v && /object|function/.test(typeof v) && !(b in v)) o.push([a, b]); }
    const g = (id, text, due, created) => ({ id, kind: 'task', text, due, created: Date.parse(created), done: false, title: '', mt: 0 }), c = '2026-12-27T06:00:00+03:00';
    items.splice(0, items.length, g('a', 'haftaya salı dişçi', '2026-12-27T14:00', c), g('b', 'cuma toplantı', '2026-12-28T10:00', c), g('c', 'ayın 5’inde kira', '2026-12-28T10:00', c), g('d', 'buçukta spor', '2026-12-28T08:00', c), g('e', 'cuma namazı', '2026-12-28T13:00', c), g('f', 'ilaç', '2026-12-28T09:00', c), g('g', 'salı pazarı alışverişi', '2026-12-28T09:00', c), g('h', 'cuma rapor', '2027-01-20T09:00', c), g('i', 'iki gün sonra kargo', '2026-12-28T11:00', c));
    const n = window.jarvisHatirlatOnar?.(); const it = Object.fromEntries(items.map(i => [i.id, i.due + ' ' + i.text])), n2 = window.jarvisHatirlatOnar?.(); items.splice(0, items.length);
    const lc = q => { const x = jarvisYerelCoz(q).local; return x == null ? null : String(x); }; const tah = lc('Tahmin et bakalım'), tah2 = lc('tahmin et'); let kil = ''; { const e = window.fetch; pcLocal = true; kil = lc('ekranı kilitle'); pcLocal = false; } const kil2 = lc('ekranı kilitle');
    return { o, t: T.filter(t => !(t in TOOLS)), n, n2, it, tah, tah2, kil, kil2 };
  }, [Object.keys(uses), Object.keys(tools)]);
  const kop = [...new Set(r.o.filter(([a, b]) => (b ? !UYE.has(a + '.' + b) : !atanir(a) && a !== 'jarvisSahneler' /* sahneler.js isteğe bağlı yüklenir */)).map(([a, b]) => a + (b ? '.' + b : '')))]; ok(`okunan her modül ve üyesi var (${Object.keys(uses).length})`, !kop.length, kop.map(k => k + ' ← ' + [...(uses[k] || Object.entries(uses).find(([u]) => u.startsWith(k))?.[1] || [])].join(',')).join(' | '));
  const ta = r.t.filter(t => !ARAC.test(t) && !/^__/.test(t)); ok(`çağrılan her araç var (${Object.keys(tools).length})`, !ta.length, ta);
  const yazilir = k => { const son = k.split('.').at(-1); return new RegExp(`['"\`](?:[\\w.]+\\.)?${son}['"\`]\\s*,`).test(hepsi.replace(new RegExp(`\\.get\\(['"\`][\\w.]*${son}['"\`]`, 'g'), '')) || new RegExp(`(?:KEY|K|key)\\s*=\\s*['"][\\w.]*${son}['"]`).test(hepsi); };
  const olu = Object.keys(oku).filter(k => !/^set\./.test(k) && !AYAR.has(k) && !yazilir(k)); ok(`okunan her kayıt anahtarı bir yerde yazılıyor (${Object.keys(oku).length})`, !olu.length, olu.map(k => k + ' ← ' + [...oku[k]].join(',')).join(' | '));
  ok('eski yanlış hatırlatmalar söylenen güne taşınır', r.n === 5 && r.it.a === '2026-12-29T14:00 dişçi' && r.it.b === '2027-01-01T10:00 toplantı' && r.it.c === '2027-01-05T10:00 kira' && r.it.d === '2026-12-28T08:30 spor' && r.it.i === '2026-12-29T11:00 kargo', [r.n, r.it]);
  ok('doğru olan hatırlatmalara dokunulmaz, ikinci geçiş bir şey değiştirmez', r.n2 === 0 && r.it.e === '2026-12-28T13:00 cuma namazı' && r.it.f === '2026-12-28T09:00 ilaç' && r.it.g === '2026-12-28T09:00 salı pazarı alışverişi' && r.it.h === '2027-01-20T09:00 cuma rapor', [r.n2, r.it]);
  ok('“tahmin et bakalım” sohbettir, “tahmin et” komuttur', r.tah === null && /KAHİN/.test(r.tah2 || ''), [r.tah, r.tah2]); ok('“ekranı kilitle”: bilgisayar bağlıysa oraya gider, değilse telefon açıklaması', r.kil && !/telefon ekranını kilitleyemez/.test(r.kil) && /kilitleyemez/.test(r.kil2 || ''), [r.kil, r.kil2]);
  /* GÜVENLİK: onay cevabı */
  const C = [['evet', 'e'], ['evet gönder', 'e'], ['evet Ayşe’ye gönder', 'e'], ['evet aramayı yap', 'e'], ['evet ödeme', 'e'], ['tamam', 'e'], ['tamam yap', 'e'], ['onaylıyorum', 'e'], ['olur', 'e'], ['hayır', 'h'], ['onaylamıyorum', 'h'], ['evet ama olmaz', 'h'], ['evet ama şimdi değil', 'h'], ['evet yani hayır', 'h'], ['tamam ama gönderme', 'h'], ['tamam silmeyin', 'h'], ['tamam vazgeç', 'h'], ['olur mu öyle şey', '-'], ['evet mi hayır mı', '-'], ['evet dersem ne olur', '-'], ['tamam ama önce oku', '-'], ['tamam da neden', '-']];
  const cv = await H.p.evaluate(async C => { const o = []; for (const [q] of C) { const c = confirmAction('zz_is deneme', false); c.catch(() => {}); await new Promise(r => setTimeout(r, 250)); jarvisConfirmAnswer(q); const v = await Promise.race([c.catch(() => 'x'), new Promise(r => setTimeout(() => r('-'), 200))]); o.push(v === true ? 'e' : v === false ? 'h' : '-'); if (v === '-') { jarvisConfirmAnswer('hayır'); await new Promise(r => setTimeout(r, 120)); } } return o; }, C);
  C.forEach(([q, w], i) => ok(`onay beklerken “${q}” → ${{ e: 'ONAY', h: 'RET', '-': 'karar değil, kutu açık kalır' }[w]}`, cv[i] === w, cv[i]));
  const soh = await H.p.evaluate(async Q => { window.open = () => null; const o = []; for (const q of Q) { const c = jarvisYerelCoz(q).local; if (c != null) o.push(q + ' → ' + String(c).slice(0, 80)); await new Promise(r => setTimeout(r, 40)); document.getElementById('teklif')?.remove(); } return o; }, ['Beni aramadı', 'Rüya görmek ne demek', 'Unut gitsin', 'Test edelim bakalım', 'Hasta bugün gelmedi', 'Müzik dinlemeyi severim', 'Kasa boş kaldı', 'Instagram takipçim azaldı', 'WhatsApp çökmüş', 'Mikrofon çok pahalı', 'Kapat şu konuyu', 'İptal ettiler toplantıyı', 'Alarm sesiyle uyandım', 'Bilgisayarım yavaş', 'Dosya kayboldu', 'Rapor yazmaktan nefret ediyorum', 'Bel ağrım geçmedi', 'Uçuş ertelendi', 'Kamera şakası izledim', 'Fotoğraf çektirmeyi sevmem']);
  ok('günlük sohbet cümleleri komut çalıştırmaz (2)', !soh.length, soh);
  ok('sayfa hatası yok', !H.errs.length, H.errs.slice(0, 3)); console.log(`\n${F ? F + ' HATA' : 'TÜMÜ GEÇTİ'}`); process.exit(F ? 1 : 0);
})();
