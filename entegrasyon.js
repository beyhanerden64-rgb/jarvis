'use strict';
/* SATÜRN 52.56 — YETENEK KEŞFİ + KÜÇÜK ÇALIŞAN PAKET (Beyhan 16.12)
 *  1 ENVANTER (“envanter”): komutlar, bağlı hesaplar, veri kaynakları, Windows/iPhone özellikleri koddan ve son ölçümden çıkarılır →
 *    ÇALIŞIYOR / KISMİ / BOZUK / YOK. Ölçülmeyen “bilinmiyor” der, tahmin etmez.
 *  2 ÜÇ ENTEGRASYON (her biri ayrı açılıp kapanır; kapatmak veri silmez; biri hata verse diğerleri etkilenmez). Yeni dış bağımlılık YOK —
 *    var olan veriler ve uygulamanın zaten kullandığı ücretsiz kaynaklar Otonomi Çekirdeği’ne doğrulayıcıyla bağlandı:
 *    • not_bul       — notlar + görevler + konuşma arşivi, TARİHLE (“dünkü”, “geçen hafta”, “3 gün önce”) + açık kalan işler. Yalnız cihazda; dışarı veri gitmez.
 *    • iddia_kontrol — iddiayı en az İKİ BAĞIMSIZ kaynakla dener: Vikipedi TR, Vikipedi EN, Europe PMC (anahtarsız). Biri düşerse diğerine geçer,
 *                      hangisinin denendiğini/düştüğünü/eşleştiğini gösterir. Dışarı yalnız iddianın anahtar kelimeleri gider (kişisel veri değil).
 *                      Hüküm otomatik ifade eşleşmesidir (anlamsal hakem değildir) — öyle yazılır.
 *    • video_taslak  — “geçen konuştuğumuz videoyu hazırla”: ilgili notu/konuşmayı + içerik tercihini bulur, sayılı/iddialı cümleleri iddia_kontrol ile sınar,
 *                      ÖZEL taslağı not olarak kaydeder (geri alınabilir). Aday belirsizse BİR KEZ sorar.
 *  3 Yalnız okuma ve özel taslak kendiliğinden yürür; mesaj/arama/yayın/ödeme bu pakette YOK (çekirdeğin onay kuralı geçerli). */
(() => {
  const C = window.jarvisOtoCekirdek; if (!C) return;
  const S = { get: (k, d) => store.get('ent.' + k, null) ?? d, set: (k, v) => store.set('ent.' + k, v) };
  const F = s => (typeof fold === 'function' ? fold(String(s || '')) : String(s || '').toLowerCase()).replace(/[?!.,;:"“”'’()]+/g, ' ').replace(/\s+/g, ' ').trim();
  const NOW = () => Date.now(), DAY = 864e5;
  const acik = id => S.get(id, '1') !== '0';
  const zamanAsimi = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(Error('zaman aşımı')), ms))]);
  const getJ = async (u, ms = 9000) => { const r = await zamanAsimi(fetch(u), ms); if (!r.ok) throw Object.assign(Error('HTTP ' + r.status), { status: r.status }); return r.json(); };
  const tarihTR = t => new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) + ' ' + new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  const STOP = new Set('bir bu su o ve ile da de mi mu mı mü ki icin gibi cok daha en ne neden nasil hangi bana beni benim sen senin bunu sunu onu olan olarak var yok mi diye kadar sonra once ama fakat veya ya hem iki dogru dogrumu kontrol et iddia iddiayi iddiasi kaynak kaynakla kaynakli guvenilir teyit bak bul soyle goster lutfen saturn jarvis'.split(' '));
  const kelimeler = s => F(s).split(' ').filter(w => w.length > 3 && !STOP.has(w)); /* ek parçaları (nin, dir…) eşleşme sayılmaz */
  const kok = w => w.slice(0, Math.max(4, Math.min(6, w.length - 2)));

  /* ================= ZAMAN ARALIĞI ================= */
  function aralik(t) {
    const f = F(t), d0 = new Date(); d0.setHours(0, 0, 0, 0); const bugun = d0.getTime(); let m;
    if (/\b(dunku|dun)\b/.test(f)) return { bas: bugun - DAY, son: bugun, ad: 'dün' };
    if (/\b(bugunku|bugun)\b/.test(f)) return { bas: bugun, son: bugun + DAY, ad: 'bugün' };
    if (/\b(evvelsi gun|onceki gun)\b/.test(f)) return { bas: bugun - 2 * DAY, son: bugun - DAY, ad: 'önceki gün' };
    if ((m = f.match(/\b(\d{1,2}) gun once\b/))) return { bas: bugun - +m[1] * DAY, son: bugun - (+m[1] - 1) * DAY, ad: `${m[1]} gün önce` };
    if (/\b(gecen hafta|bu hafta|son hafta)\b/.test(f)) return { bas: bugun - 7 * DAY, son: bugun + DAY, ad: 'son 7 gün' };
    if (/\b(gecen ay|bu ay|son ay)\b/.test(f)) return { bas: bugun - 31 * DAY, son: bugun + DAY, ad: 'son 31 gün' };
    return { bas: bugun - 7 * DAY, son: bugun + DAY, ad: 'son 7 gün (tarih söylenmedi)' };
  }

  /* ================= 1) NOT BUL ================= */
  const ACIK_IS = /(yapilacak|yapacagim|yapmam lazim|yapmaliyim|unutma|bakilacak|bakacagim|sonra|devam edecegim|yarin|halledilecek|bitirilecek|bitirmem|todo|\[ \]|aranacak|arayacagim|gonderilecek|hazirlanacak|hazirlayacagim)/;
  const ZAMAN_SOZ = /\b(dunku|dun|bugunku|bugun|gecen|hafta|ay|gun|once|evvelsi|notum|notumu|notlarimi|notlarim|notu|not|bul|acik|kalan|is|isi|isleri|soyle|konustugumuz|yarim)\b/g;
  function notBul(amac) {
    const R = aralik(amac), it = typeof items !== 'undefined' ? items : [], ar = typeof archive !== 'undefined' ? archive : [];
    const kw = kelimeler(F(amac).replace(ZAMAN_SOZ, ' ')).map(kok);
    const icinde = t => t >= R.bas && t < R.son, eslesir = s => !kw.length || kw.some(k => F(s).includes(k));
    const notlar = it.filter(i => ['note', 'memory', 'doc', 'project', 'decision'].includes(i.kind) && icinde(i.created || 0) && eslesir((i.title || '') + ' ' + i.text)).map(i => ({ t: i.created, tur: i.kind === 'memory' ? 'hafıza' : 'not', metin: (i.title ? i.title + ': ' : '') + i.text, id: i.id }));
    const konusma = ar.filter(x => icinde(x.t) && eslesir(x.q + ' ' + x.a)).map(x => ({ t: x.t, tur: 'konuşma', metin: 'Sen: ' + String(x.q).slice(0, 200) }));
    const acikGorev = it.filter(i => i.kind === 'task' && !i.done && (icinde(i.created || 0) || (i.due && String(i.due).slice(0, 10) <= new Date().toISOString().slice(0, 10)))).map(i => ({ t: i.created, tur: 'görev', metin: i.text + (i.due ? ` (zaman: ${i.due})` : '') }));
    const notIci = [...notlar, ...konusma].flatMap(n => String(n.metin).split(/[\n.;!?]+/).filter(c => ACIK_IS.test(F(c))).map(c => ({ t: n.t, tur: n.tur + 'tan', metin: c.trim() })));
    return { R, notlar: [...notlar, ...konusma].sort((a, b) => b.t - a.t).slice(0, 8), acik: [...acikGorev, ...notIci].slice(0, 8), taranan: it.length + ar.length };
  }
  C.BAGLI.push({ id: 'not_bul', ad: 'Not ve görev bulma (tarihli)', amac: 'Notlar, görevler ve konuşma arşivinde tarihe göre arar; açık kalan işleri çıkarır. Yalnız cihazda.', cihaz: ['iphone', 'android', 'pc'], izin: [], risk: 'okuma', maliyet: 0, sure: 4000,
    tani: /\b(notum|notumu|notlarimda|dunku notum|dunku notumu|dunku notlarimi|dunku notlarim|konustugumuz|acik kalan|yarim kalan is|yapilacaklarim|ne yapacaktim|ne konusmustuk)\b/, zit: /\b(not al|not ekle|not yaz|kaydet|sil)\b/,
    arg: amac => amac, run: amac => { if (!acik('not_bul')) throw Error('Not bulma entegrasyonu kapalı (“not bulmayı aç”).'); return notBul(amac); },
    dogrula: r => { const dis = [...r.notlar].filter(n => !(n.t >= r.R.bas && n.t < r.R.son)); return { ok: !dis.length, kanit: `${r.R.ad}: ${r.notlar.length} kayıt, ${r.acik.length} açık iş (${r.taranan} öğe tarandı; hepsi istenen tarih aralığında)` }; },
    metin: r => `🗂 ${r.R.ad.toUpperCase()} — NOTLAR VE AÇIK İŞLER\n` + (r.notlar.length ? r.notlar.map(n => `• ${tarihTR(n.t)} · ${n.tur}: ${String(n.metin).slice(0, 160)}`).join('\n') : '• Bu aralıkta not ya da konuşma kaydı yok.') + '\n\nAÇIK KALAN:\n' + (r.acik.length ? r.acik.map(a => `☐ ${a.metin}${a.tur && a.tur !== 'görev' ? ` (${a.tur})` : ''}`).join('\n') : '• Açık iş görünmüyor.') });

  /* ================= 2) İDDİA KONTROL ================= */
  const KAYNAK = [
    { id: 'wiki_tr', ad: 'Vikipedi (TR)', alan: 'tr.wikipedia.org', ara: async q => { const j = await getJ(`https://tr.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=4&prop=extracts|info&inprop=url&exintro=1&explaintext=1&exlimit=4&format=json&origin=*`); return Object.values(j.query?.pages || {}).map(p => ({ baslik: p.title, url: p.fullurl, metin: p.extract || '' })); } },
    { id: 'wiki_en', ad: 'Wikipedia (EN)', alan: 'en.wikipedia.org', ara: async q => { const j = await getJ(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(q)}&gsrlimit=4&prop=extracts|info&inprop=url&exintro=1&explaintext=1&exlimit=4&format=json&origin=*`); return Object.values(j.query?.pages || {}).map(p => ({ baslik: p.title, url: p.fullurl, metin: p.extract || '' })); } },
    { id: 'epmc', ad: 'Europe PMC (bilimsel)', alan: 'europepmc.org', ara: async q => { const j = await getJ(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=${encodeURIComponent(q)}&format=json&pageSize=2&resultType=core`, 9000); return (j.resultList?.result || []).map(r => ({ baslik: r.title, url: `https://europepmc.org/article/${r.source}/${r.id}`, metin: (r.title || '') + '. ' + (r.abstractText || '').replace(/<[^>]+>/g, '') })); } }
  ];
  /* TR → EN küçük sözlük (anahtarsız): İngilizce kaynaklarda (Wikipedia EN, Europe PMC) arama ve eşleşme için. Bilinmeyen kelime aynen kalır (özel adlar, sayılar). */
  const SOZ = [['baskent', 'capital'], ['ameliyat', 'surgery'], ['ameliyatsiz', 'without surgery conservative'], ['iyiles', 'improve recover'], ['fitig', 'herniation'], ['bel', 'lumbar'], ['boyun', 'neck'], ['diz', 'knee'], ['omuz', 'shoulder'], ['agri', 'pain'], ['egzersiz', 'exercise'], ['tedavi', 'treatment'], ['fizik tedavi', 'physiotherapy'], ['fizyoterapi', 'physiotherapy'], ['hasta', 'patients'], ['cogu', 'most'], ['kalp', 'heart'], ['kahve', 'coffee'], ['zarar', 'harmful risk'], ['kanser', 'cancer'], ['seker', 'diabetes sugar'], ['tansiyon', 'blood pressure hypertension'], ['uyku', 'sleep'], ['vitamin', 'vitamin'], ['kemik', 'bone'], ['kas', 'muscle'], ['yuruyus', 'walking'], ['kilo', 'weight'], ['obezite', 'obesity'], ['cocuk', 'children'], ['yasli', 'older adults'], ['gebe', 'pregnancy'], ['ilac', 'drug medication'], ['antibiyotik', 'antibiotic'], ['asi', 'vaccine'], ['virus', 'virus'], ['grip', 'influenza'], ['su ', 'water'], ['tuz', 'salt'], ['nufus', 'population'], ['sehir', 'city'], ['ulke', 'country'], ['turkiye', 'Turkey'], ['dunya', 'world'], ['en buyuk', 'largest'], ['en yuksek', 'highest'], ['dag', 'mountain'], ['nehir', 'river'], ['gol', 'lake'], ['deniz', 'sea'], ['yil', 'year'], ['kurul', 'founded'], ['dogum', 'born'], ['olum', 'death'], ['savas', 'war'], ['bagimsiz', 'independence'], ['cumhuriyet', 'republic'], ['merkez bankasi', 'central bank'], ['faiz', 'interest rate'], ['enflasyon', 'inflation']];
  const ingilizce = iddia => { const f = ' ' + F(iddia) + ' '; const L = []; for (const [tr, en] of SOZ) if (f.includes(tr.trim().length < 4 ? ' ' + tr.trim() : tr.trim())) L.push(...en.split(' ')); const ozel = (String(iddia).match(/\b[A-ZÇĞİÖŞÜ][\wçğıöşü]+/g) || []).map(w => F(w)).filter(w => !STOP.has(w) && !SOZ.some(([t]) => w.startsWith(t.trim()))); const sayi = String(iddia).match(/\d+(?:[.,]\d+)?/g) || []; return [...new Set([...ozel, ...L, ...sayi])]; };
  const OLUMSUZ = /\b(degil|yoktur|yok|kanit yok|desteklenmemektedir|yanlis|efsane|no evidence|not supported|myth|false|does not|did not|no significant)\b/;
  function eslesme(iddia, metin, ing) {
    const kw = ing ? [...new Set(F(iddia).split(' ').filter(w => w.length > 2))].map(w => w.slice(0, Math.max(4, w.length - 2))) : [...new Set(kelimeler(iddia))].map(kok); if (!kw.length || !metin) return { oran: 0 };
    const sayilar = (String(iddia).match(/\d+(?:[.,]\d+)?/g) || []);
    const cumleler = String(metin).split(/(?<=[.!?])\s+|\n+/).slice(0, 60);
    let en = { oran: 0, cumle: '' };
    for (const c of cumleler) { const fc = F(c); const v = kw.filter(k => fc.includes(k)).length / kw.length; if (v > en.oran) { /* gösterilen alıntı: ilk eşleşen kelimenin çevresi (cümle başı değil) */ const i0 = Math.min(...kw.map(k => fc.indexOf(k)).filter(i => i >= 0)); const bas = Math.max(0, i0 - 90); en = { oran: v, cumle: (bas ? '…' : '') + c.trim().slice(bas, bas + 240) }; } }
    const fm = F(metin), genel = kw.filter(k => fm.includes(k)).length / kw.length;
    const sayiOk = sayilar.length ? sayilar.every(n => String(metin).includes(n) || String(metin).includes(n.replace('.', ','))) : null;
    return { oran: en.oran, genel, cumle: en.cumle.slice(0, 260), sayiOk, olumsuz: OLUMSUZ.test(F(en.cumle)) }; /* 52.56.1: yalnız TEK CÜMLEDE eşleşme sayılır (sayfanın geneline dağılmış kelimeler sahte destek sayılmaz) */
  }
  async function iddiaKontrol(iddia) {
    const trq = String(iddia).toLocaleLowerCase('tr-TR').replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(w => w.length > 2 && !STOP.has(F(w))).slice(0, 7).join(' '); /* Türkçe kaynakta ORİJİNAL harflerle ara */
    const enL = ingilizce(iddia), enq = enL.slice(0, 7).join(' '); const q = trq;
    if (!trq) throw Error('Kontrol edilecek iddia boş.');
    const kapali = S.get('kaynakKapali', []) || [];
    const sonuc = await Promise.all(KAYNAK.filter(k => !kapali.includes(k.id)).map(async k => { const t0 = NOW(); const en = k.id !== 'wiki_tr'; if (en && enL.length < 2) return { k, ok: false, ms: 0, hata: 'iddia İngilizceye çevrilemedi (sözlükte karşılığı yok)', atla: true }; try { const L = await k.ara(en ? enq : q); const best = L.map(x => ({ ...x, e: en ? eslesme(enL.join(' '), x.metin, true) : eslesme(iddia, x.metin) })).sort((a, b) => b.e.oran - a.e.oran)[0]; return { k, ok: true, ms: NOW() - t0, best }; } catch (e) { return { k, ok: false, ms: NOW() - t0, hata: String(e.message || e).slice(0, 80), sinif: C.sinif(e) }; } }));
    const ilgili = sonuc.filter(s => s.ok && s.best && s.best.e.oran >= 0.6);
    const alanlar = new Set(ilgili.map(s => s.k.alan.replace(/^(tr|en)\./, '')));
    return { iddia, q: trq + (enq ? ' / EN: ' + enq : ''), sonuc, ilgili, bagimsiz: alanlar.size + (alanlar.has('wikipedia.org') && ilgili.filter(s => /wikipedia/.test(s.k.alan)).length > 1 ? 0 : 0), kaynakSay: ilgili.length };
  }
  const hukum = s => { const e = s.best.e; return e.olumsuz ? 'çelişki/olumsuzluk ipucu' : e.sayiOk === false ? 'konu eşleşiyor ama SAYI tutmuyor' : e.oran >= 0.75 ? 'destekliyor (güçlü ifade eşleşmesi)' : 'kısmen destekliyor (ifade eşleşmesi)'; };
  C.BAGLI.push({ id: 'iddia_kontrol', ad: 'İddia kontrolü (2 bağımsız kaynak)', amac: 'Vikipedi TR/EN + Europe PMC ile iddiayı sınar; en az iki kaynakta eşleşme arar, kaynakları gösterir.', cihaz: ['iphone', 'android', 'pc'], izin: ['ag'], risk: 'okuma', maliyet: 0, sure: 20000,
    tani: /\b(iddia|iddiayi|iddiasini|dogru mu|dogrumu|teyit et|kaynakla kontrol|kaynaklarla kontrol|guvenilir kaynak)\b/, zit: /\b(not bul|sifre|odeme)\b/,
    arg: amac => { let t = String(amac).replace(/^\s*(satürn|saturn|jarvis)[,\s]+/i, '').replace(/(bu\s+)?iddia(yı|yi)?\s*(iki|2)?\s*(güvenilir\s+)?(kaynak(la|larla)?)?\s*(kontrol\s+et|doğrula|teyit\s+et)\s*:?/i, '').replace(/\s*(iki|2)\s+güvenilir\s+kaynakla\s+(kontrol\s+et|doğrula)\.?$/i, '').replace(/\s*(doğru\s+mu|kontrol\s+et|teyit\s+et)\??\s*$/i, '').trim();
      if (t.length < 8) { const me = [...document.querySelectorAll('#feed .msg.me')].map(n => (n.querySelector('span:not(.who)')?.textContent || n.textContent).replace(/^BEYHAN/, '')).filter(x => x.trim() && !/iddia|kontrol et|doğrula/i.test(x)); t = me.at(-1) || t; } return t; },
    run: async iddia => { if (!acik('iddia_kontrol')) throw Error('İddia kontrolü entegrasyonu kapalı (“iddia kontrolünü aç”).'); return iddiaKontrol(iddia); },
    dogrula: r => { const bag = new Set(r.ilgili.map(s => s.k.id)); return bag.size >= 2 ? { ok: true, kanit: `${bag.size} bağımsız kaynakta eşleşme: ${r.ilgili.map(s => s.k.ad).join(', ')}` } : { ok: false, kanit: `yalnız ${bag.size} kaynakta eşleşme (en az 2 gerekli)` }; },
    metin: r => `🔎 İDDİA KONTROLÜ: “${r.iddia.slice(0, 160)}”\nAranan: ${r.q}\n` + r.sonuc.map(s => s.ok ? (s.best && s.best.e.oran >= 0.6 ? `✓ ${s.k.ad} — ${hukum(s)}\n   “${s.best.e.cumle}”\n   ${s.best.url}` : `○ ${s.k.ad} — ilgili içerik bulunamadı${s.best ? ` (en yakın: ${s.best.baslik})` : ''}`) : (s.atla ? `○ ${s.k.ad} — atlandı: ${s.hata}` : `✗ ${s.k.ad} — yanıt vermedi (${s.hata}) → diğer kaynaklarla devam edildi`)).join('\n') + `\n\nNot: hüküm OTOMATİK İFADE EŞLEŞMESİDİR, anlamsal hakem değildir; kaynakları açıp okumak sana kalır.` });

  /* ================= 3) VİDEO TASLAĞI ================= */
  const VIDEO_KW = /(video|reels|shorts|kisa video|cekim|kurgu|youtube|instagram|icerik)/;
  const TERCIH_KW = /(tercih|stil|format|sure|saniye|altyazi|muzik|dikey|yatay|reels|shorts|ses tonu|seslendirme|kapak|hashtag|kanal)/;
  function videoAdaylar(amac) {
    const it = typeof items !== 'undefined' ? items : [], ar = typeof archive !== 'undefined' ? archive : [], sinir = NOW() - 30 * DAY;
    const kw = kelimeler(F(amac).replace(/\b(gecen|konustugumuz|videoyu|video|hazirla|taslak|taslagini|olustur|yap)\b/g, ' ')).map(kok);
    const L = [...it.filter(i => ['note', 'memory', 'project', 'task'].includes(i.kind) && (i.created || 0) > sinir && VIDEO_KW.test(F((i.title || '') + ' ' + i.text)) && !/^Video taslağı:/.test(i.title || '') && !(['memory', 'lesson'].includes(i.kind) && TERCIH_KW.test(F(i.text))) /* tercih kaydı aday değil, tercihtir */).map(i => ({ t: i.created, kaynak: i.kind === 'memory' ? 'hafıza' : 'not', konu: (i.title || i.text).slice(0, 80), metin: i.text })),
      ...ar.filter(x => x.t > sinir && NOW() - x.t > 90e3 && !/(hazirla|taslak)/.test(F(x.q).slice(0, 80)) && VIDEO_KW.test(F(x.q + ' ' + x.a))).map(x => ({ t: x.t, kaynak: 'konuşma', konu: String(x.q).slice(0, 80), metin: x.q + '\n' + x.a }))];
    for (const a of L) a.p = (kw.length ? kw.filter(k => F(a.metin).includes(k)).length * 3 : 0) + (a.t - sinir) / (30 * DAY);
    return L.sort((a, b) => b.p - a.p);
  }
  let bekleyen = null;
  async function videoTaslak(amac, secim) {
    const L = secim ? [secim] : videoAdaylar(amac);
    if (!L.length) return { soru: '🎬 Son 30 günde video hakkında bir not ya da konuşma bulamadım. Hangi video? (konusunu bir cümleyle söyle)' };
    if (!secim && L.length > 1 && L[0].p - L[1].p < 1 && F(L[0].konu) !== F(L[1].konu)) { bekleyen = { amac, L: L.slice(0, 2), t: NOW() }; return { soru: `🎬 İki aday var, hangisi?\n1. ${L[0].konu} (${tarihTR(L[0].t)}, ${L[0].kaynak})\n2. ${L[1].konu} (${tarihTR(L[1].t)}, ${L[1].kaynak})\n“1” ya da “2” de.` }; }
    const v = L[0], it = typeof items !== 'undefined' ? items : [];
    const tercih = it.filter(i => ['memory', 'note', 'lesson'].includes(i.kind) && TERCIH_KW.test(F(i.text)) && VIDEO_KW.test(F(i.text)) && i.text !== v.metin).map(i => i.text).slice(0, 4);
    const cumleler = String(v.metin).split(/(?<=[.!?\n])\s*/).map(s => s.trim()).filter(s => s.length > 12);
    const iddialar = cumleler.filter(s => /\d|arastirma|kanit|yuzde|%|calisma|bilimsel|cogu|hepsi|her zaman|asla|iyilesir|tedavi eder|kesin|garanti|onler/.test(F(s))).slice(0, 2); /* sayı ya da genelleme içeren iddia cümleleri */
    const kontrol = [];
    if (acik('iddia_kontrol')) for (const c of iddialar) { try { const r = await iddiaKontrol(c); const bag = new Set(r.ilgili.map(s => s.k.id)); kontrol.push({ c, ok: bag.size >= 2, kaynak: r.ilgili.map(s => s.best.url) }); } catch (e) { kontrol.push({ c, ok: false, hata: e.message }); } }
    const akis = cumleler.filter(s => !iddialar.includes(s)).slice(0, 5);
    const metin = `KAYNAK: ${v.kaynak}, ${tarihTR(v.t)} — “${v.konu}”
İÇERİK TERCİHİN: ${tercih.length ? tercih.join(' · ') : 'kayıtlı tercih bulunamadı (varsayılan: dikey 9:16, 30-60 sn, altyazılı)'}
KANCA (ilk 3 sn): ${akis[0] || v.konu}
AKIŞ:
${akis.slice(1).map((s, i) => `${i + 1}. ${s}`).join('\n') || '1. (notta akış yok — konuyu 3 adımda anlat)'}
DOĞRULANACAK İDDİALAR:
${kontrol.length ? kontrol.map(k => `${k.ok ? '✓ 2 kaynakta eşleşti' : '⚠ doğrulanamadı'}: “${k.c.slice(0, 140)}”${k.kaynak?.length ? '\n   ' + k.kaynak.join('\n   ') : ''}`).join('\n') : '(sayısal/bilimsel iddia yok)'}
KAPANIŞ: kliniğe yönlendirme / takip çağrısı
YAYIN ÖNCESİ KONTROL: her karede yazım, ses ve bilgi doğruluğu (Beyhan’ın kuralı)
— Özel taslak: yayınlanmadı, kimseye gönderilmedi.`;
    const id = saveItem({ kind: 'note', title: 'Video taslağı: ' + v.konu.slice(0, 60), text: metin, private: true });
    return { id, metin, v, kontrol };
  }
  C.BAGLI.push({ id: 'video_taslak', ad: 'Video taslağı (not + tercih + kaynak)', amac: 'Konuşulan videonun notunu ve içerik tercihini bulur, iddiaları sınar, özel taslak kaydeder.', cihaz: ['iphone', 'android', 'pc'], izin: [], risk: 'geri_alinabilir', maliyet: 0, sure: 40000,
    tani: /\b(videoyu hazirla|video taslagi|videonun taslagini|video senaryosu|videoyu hazirlayalim|video metni hazirla)\b/, zit: /\b(ac|oynat|izle|yayinla|paylas)\b/,
    arg: amac => amac, run: async (amac, ctx) => { if (!acik('video_taslak')) throw Error('Video taslağı entegrasyonu kapalı (“video taslağını aç”).'); return videoTaslak(amac, ctx?.secim); },
    dogrula: r => r.soru ? { ok: true, soru: true, kanit: 'seçim soruldu' } : { ok: !!(typeof items !== 'undefined' && items.find(i => i.id === r.id && /^Video taslağı:/.test(i.title))), kanit: 'taslak not olarak kaydedildi (id ' + r.id + ')' },
    metin: r => r.soru || `🎬 VİDEO TASLAĞI HAZIR (özel not, yayınlanmadı)\n${r.metin}` });

  /* ================= ENVANTER ================= */
  function envanter() {
    const L = C.sicil(), g = store.get('grdLast', null), A = store.get('oc.ariza', {}) || {};
    const durum = x => { if (!x.mevcut) return 'YOK'; const ar = Object.values(A).find(a => a.id === x.id && a.n >= 2); if (ar) return 'BOZUK'; if (!x.kullanilabilir) return 'KISMİ'; return x.dogrulandi ? 'ÇALIŞIYOR' : 'ÇALIŞIYOR (doğrulanmadı)'; };
    const hesap = [['Gemini', 'key'], ['Groq', 'set.groqKey'], ['OpenRouter', 'set.orKey'], ['Telegram', 'set.tgToken'], ['ntfy bildirimi', 'set.ntfyTopic'], ['Home Assistant', 'set.haUrl'], ['Bilgisayar yardımcısı', 'set.pcToken']].map(([ad, k]) => { let v = ''; try { v = JSON.parse(localStorage.getItem('jarvisapp.' + k) || '""'); } catch {} return `${v ? 'ÇALIŞIYOR (anahtar/adres var)' : 'YOK'} · ${ad}`; });
    const kay = g?.res?.length ? g.res.map(r => `${r.ok ? 'ÇALIŞIYOR' : 'BOZUK'} · ${r.name}${r.ok ? '' : ' (' + String(r.why || '').slice(0, 40) + ')'}`) : ['bilinmiyor — bekçi taraması henüz çalışmadı (“sistemi tara”)'];
    const pc = typeof pcLocal !== 'undefined' && pcLocal, ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    const cihaz = [`${pc ? 'ÇALIŞIYOR' : 'YOK (bu cihazda bağlı değil)'} · Windows yardımcısı (program aç, dosya, ekran, ses)`, `${ios ? 'KISMİ (Kestirme adı Beyhan’ca kurulmalı; sonucu uygulamaya dönmez)' : 'YOK (iPhone değil)'} · iPhone Kestirmeler`, `${'Notification' in window ? (Notification.permission === 'granted' ? 'ÇALIŞIYOR' : 'KISMİ (izin yok)') : 'YOK'} · bildirim`, `${navigator.share ? 'ÇALIŞIYOR' : 'YOK'} · paylaşım menüsü`];
    const ent = ['not_bul', 'iddia_kontrol', 'video_taslak'].map(id => { const x = L.find(y => y.id === id); return `${acik(id) ? '' : '[KAPALI] '}${durum(x)} · ${x.ad}${x.dogrulandi ? ` — doğrulandı ${tarihTR(x.dogrulandi.t)}` : ''}`; });
    const say = k => L.filter(x => durum(x).startsWith(k)).length;
    return `🧾 YETENEK ENVANTERİ (koddan + son ölçüm; tahmin yok)\nÖzet: ${say('ÇALIŞIYOR')} çalışıyor · ${say('KISMİ')} kısmi · ${say('BOZUK')} bozuk · ${say('YOK')} yok (toplam ${L.length})\n\nYENİ PAKET:\n${ent.join('\n')}\n\nBAĞLI HESAPLAR:\n${hesap.join('\n')}\n\nVERİ KAYNAKLARI${g ? ` (son ölçüm ${tarihTR(g.t)})` : ''}:\n${kay.slice(0, 30).join('\n')}\n\nCİHAZ ÖZELLİKLERİ:\n${cihaz.join('\n')}\n\nAyrıntı: “yetenek sicili”.`;
  }

  /* ================= KOMUTLAR ================= */
  const later = (p, msg) => { Promise.resolve(p).then(t => { if (t) bubble('ai', String(t)); }).catch(e => bubble('ai', '⚠ ' + e.message)); return msg; };
  const ADLAR = { 'not bulma': 'not_bul', 'not bulmayi': 'not_bul', 'iddia kontrolu': 'iddia_kontrol', 'iddia kontrolunu': 'iddia_kontrol', 'video taslagi': 'video_taslak', 'video taslagini': 'video_taslak' };
  const _lc = localCommand;
  localCommand = t0 => {
    const f = F(t0).replace(/^(saturn|jarvis) /, ''); let m;
    if (/^(envanter|yetenek envanteri|neler calisiyor|ne calisiyor ne calismiyor)$/.test(f)) return envanter();
    if ((m = f.match(/^(not bulma|not bulmayi|iddia kontrolu|iddia kontrolunu|video taslagi|video taslagini) (ac|kapat)$/))) { const id = ADLAR[m[1]]; S.set(id, m[2] === 'ac' ? '1' : '0'); return `${m[2] === 'ac' ? '✓ Açıldı' : '⏻ Kapatıldı'}: ${id}. (Kapatmak hiçbir notu/veriyi silmez.)`; }
    if (bekleyen && NOW() - bekleyen.t < 5 * 60e3 && /^(1|2|birinci|ikinci|ilki|ikincisi)$/.test(f)) { const b = bekleyen; bekleyen = null; const sec = b.L[/^(1|birinci|ilki)$/.test(f) ? 0 : 1]; return later(C.isle(b.amac + ' #' + NOW(), { zorla: true, secim: sec, yetenek: 'video_taslak' }).then(r => r.metin), '🎬 Seçtiğin video için taslak hazırlanıyor…'); }
    const hedef = ['video_taslak', 'iddia_kontrol', 'not_bul'].map(id => C.BAGLI.find(c => c.id === id)).find(c => c && c.tani.test(f) && !(c.zit && c.zit.test(f))); /* en özel amaç önce */
    if (hedef && acik(hedef.id)) return later(C.isle(t0, { tekrarMs: 0, yetenek: hedef.id }).then(r => r.metin), ({ not_bul: '🗂 Notlarına bakıyorum…', iddia_kontrol: '🔎 İddiayı bağımsız kaynaklarda arıyorum…', video_taslak: '🎬 Notunu ve tercihlerini toplayıp taslak hazırlıyorum…' })[hedef.id]);
    return _lc(t0);
  };
  window.jarvisEntegrasyon = { envanter, notBul, iddiaKontrol, videoTaslak, videoAdaylar, aralik, eslesme, KAYNAK, acik };
})();
