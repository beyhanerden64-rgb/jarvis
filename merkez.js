'use strict';
/* SATÜRN 57.0 — MERKEZ: yazılı, klasik sesli ve CANLI konuşma için TEK karar katmanı.
 * Kök neden (28 Ara 2026 ölçümü, 221 doğal cümle): komutlar cümle KALIBIYLA eşleşiyordu; “omuz sıkışması araştır”, “yutub aç”, “kasaya 500 girdi” hiç
 * eşleşmiyor, “… hakkında video aç” video ÜRETMEYE, “X belgeseli” film aramaya gidiyordu. CANLI’da ise komut motoruna hiç uğramadan modele kalıyordu.
 * Burada cümle KAVRAMLARINA göre çözülür (sıra ve ek önemli değil), yapılandırılmış karara çevrilir, gerçekten var olan komutla doğrulanır ve aynı
 * komut motorunda çalıştırılır. Eksik bilgi varsa tek kısa soru sorulur; sıradaki cümle cevabı sayılır. Eşleşme yoksa eski akış (yapay zekâ) sürer. */
(() => {
  const guest = () => { try { return !!window.jarvisUltra?.guest?.(); } catch { return false; } };
  const F = s => fold(String(s || '')).replace(/['’‘`´]/g, ' ').replace(/[?!.,;:“”"()]+/g, ' ').replace(/\s+/g, ' ').trim();
  const M = () => window.jarvisMedya, kisa = (s, n = 60) => { s = String(s || '').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const later = (fn, msg) => { const g = window.jarvisGec?.al?.(); setTimeout(async () => { let t; try { t = await fn(); } catch (e) { t = '⚠ ' + (window.jarvisSinema?.neden?.(e.message)?.metin || e.message); } if (!t) return; window.jarvisGec?.bas?.(g); const b = bubble('ai', typeof t === 'string' ? t : t.text); if (t.links?.length) addLinks(b.el, t.links); try { window.jarvisIz?.sonuc?.(typeof t === 'string' ? t : t.text); } catch {} }, 10); return msg; };
  const D = { liste: null, bekle: null, son: null }; /* yalnız bellekte: son sonuç listesi, beklenen cevap, son karar */

  /* ---------- sözlük ---------- */
  const DOLGU = /(^|\s)(?:ya|yaa|ıı+|ii+|eee+|şey|hani|yani|acaba|lütfen|bir zahmet|zahmet olmazsa|rica etsem|hadi|haydi|bi|birazcık|biraz|bana|bize|benim için|bizim için|şöyle|şurdan|şuradan|canım|abi|kanka|kardeş|(?<!s[ae]\s)ne olur|artık|hemen|çabuk|bakalım|oldu ya)(?=\s|$|,)/giu;
  const AC = 'patlat|(?:ac|acar|acsana|acsan|aciver|acabilir|acalim|acilsin|acin|acmani|acmak|acayim|baslat\\w*|girsene|gir|girer|girelim|girebilir|getir\\w*|gidelim|gec|goster\\w*|oynat\\w*|izlet\\w*|cal|calar|calsana|calabilir|koy|koysana)';
  const BUL = /\b(bul|bulur|bulsana|buluver|bulabilir|ara|arar|listele|oner|onerir|onersene|tavsiye)\b/, IZLE = /\b(izle\w*|seyret\w*|seyred\w*)\b/, ACRE = new RegExp(`\\b${AC}\\b`);
  const URET = /\b(hazirla\w*|olustur\w*|uret\w*|cek|cekelim|duzenle\w*|kurgula\w*|montaj\w*|tasarla\w*|ozetle\w*|indir\w*|yukle\w*|paylas\w*|analiz|kapat\w*|durdur\w*|sil|yap|yapalim|yazi\w*|senaryo\w*)\b/;
  const CEKIRDEK = ['hava', 'yarın', 'bugün', 'haber', 'haberler', 'haberleri', 'dolar', 'altın', 'harita', 'haritayı', 'müzik', 'video', 'belgesel', 'hatırlat', 'randevu', 'youtube', 'instagram', 'whatsapp', 'şarkı', 'durumu', 'nasıl', 'bitcoin', 'alarm', 'hatırlatıcı', 'araştır'];
  const birFark = (a, b) => { if (a === b || Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)); return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1); };
  const GERCEK = new Set('bunun onun sunun naber haberci harika yarisi yarisma yarim yarin haber hafta havva kari sari alan salon doğar altin alti nasil masal video harita marka'.split(' '));
  function yazim(t) { /* yalnız çekirdek sözcüklerde, tek harf yanlışı; anlamlı başka sözcüğe dokunmaz */
    return String(t).replace(/\by(?:u|o)t(?:u|y)(?:b|p)e?(?=\s|$|['’])|\byout(?:b|up|ub|ube)?e?(?=\s|$|['’])/giu, 'YouTube').replace(/\p{L}{4,}/gu, w => { const f = fold(w); if (CEKIRDEK.some(c => { const k = fold(c); return k === f || k.length > 4 && f.startsWith(k); })) return w; /* çekimli doğru sözcük (“haritası”) yazım hatası değildir */ if (GERCEK.has(f) && f !== 'havva') return w; const a = CEKIRDEK.filter(c => birFark(f, fold(c))); return a.length === 1 ? a[0] : w; });
  }
  const HITAP = /^\s*(?:hey\s+)?(?:ayşe|satürn|saturn|jarvis)(?!\s*(?:gezegen|halka|uydu|hakkında|ile ilgili|belgesel|nedir|nerede|fotoğraf|resmi|resim|görüntü|videosu|yörünge))[\s,:!.]+(?=\S)|[\s,]+(?:ayşe|jarvis)\s*[?!.]*$|,\s*(?:satürn|saturn)\s*[?!.]*$/giu;
  const sade = t => String(t || '').replace(HITAP, '').replace(DOLGU, '$1').replace(DOLGU, '$1').replace(/\s+/g, ' ').replace(/^[\s,]+|[\s,?!.]+$/g, '').trim();
  /* konu = cümleden işlev sözcükleri çıkınca kalan (özgün yazımıyla) */
  const ISLEV = /^(?:patlat|anlatan|ac|acar|acsana|aciver|acabilir|acalim|acilsin|acmani|acmak|misin|musun|misiniz|bul|bulur|bulsana|bulup|ara|arar|arastir\w*|arastirma\w*|goster\w*|izle\w*|seyret\w*|seyred\w*|oynat\w*|izlet\w*|cal|calsana|getir\w*|istiyor\w*|isterim|istiyoruz|hakkinda\w*|ile|ilgili|konulu|konusunda\w*|uzerine|dair|internet\w*|webde|webden|youtube|youtubeda|youtubedan|da|de|dan|den|en|guzel|iyi|harika|turkce|bir|birkac|tane|su|sunu|bunu|onu|ve|sonra|on|ekranda|ekrana|ekran|tam|yap|video\w*|belgesel\w*|klip\w*|film\w*|oner\w*|tavsiye|et|eder|olsun|var|mi|mu|bak|bakar|baksana|incele\w*|google\w*|lazim|kaynak\w*|detayli|kapsamli|derinlemesine|yapar|yapsana|a|u|i|yi|yu)$/;
  const konu = t => sade(t).split(/\s+/).filter(w => w && !ISLEV.test(F(w).replace(/ .*$/, m => m)) && !ISLEV.test(F(w).split(' ')[0])).join(' ').replace(/['’](?:[a-zçğıöşü]{1,4})$/i, '').replace(/[,;:]+/g, '').trim();
  const sirala = f => { const m = f.match(/^(?:hayir )?(?:onu degil |bunu degil |o degil )?(?:bunu kapat |onu kapat )?(?:(\d) ?(?:inci|nci|uncu|ncu|numara)?(?:si|sini|yi|u|i)?|(birinci|ilk|ikinci|ucuncu|dorduncu|besinci|sonuncu)\w*|(diger|obur|oteki|baska)\w*|(sonraki|siradaki)\w*)(?: (?:olan\w*|video\w*|belgesel\w*|biri\w*))?(?: (?:ac|oynat|izlet|goster|olsun|istiyorum|izleyelim|acar misin|gec))?$/); if (!m) return null; if (m[3] || m[4]) return 'sonraki'; return m[1] ? +m[1] : { birinci: 1, ilk: 1, ikinci: 2, ucuncu: 3, dorduncu: 4, besinci: 5, sonuncu: -1 }[m[2]]; };

  /* ---------- video / belgesel: bul, listele, aç, doğrula ---------- */
  const oynatici = () => (M()?.W || []).filter(w => !w.closed && (w.type === 'yt' || w.video)).sort((a, b) => (b.z || 0) - (a.z || 0))[0] || null;
  const sureAd = s => s ? `${Math.floor(s / 60)} dk` : '';
  let videoSira = 0;
  const videoIptal = () => { videoSira++; };
  async function videoBul(s) {
    const q = [s.konu, s.tur === 'belgesel' ? 'belgeseli' : s.konu ? 'videosu' : '', s.turkce ? 'Türkçe' : ''].filter(Boolean).join(' '), R = await M().ytSearch(q), K = F(s.konu).split(' ').filter(x => x.length > 2);
    const p = v => { const T = F(v.title); return K.filter(k => T.includes(k.slice(0, Math.max(3, k.length - 2)))).length / Math.max(1, K.length) * 10 + (s.tur === 'belgesel' ? (/belgesel/.test(T) ? 4 : 0) + (v.sec > 900 ? 3 : v.sec && v.sec < 300 ? -5 : 0) : 0) + (/[çğışöü]/i.test(v.title) || /turkce|belgesel/.test(T) ? 3 : 0) + Math.min(3, Math.log10((v.views || 0) + 1) / 2) - (/#shorts?|\bshorts\b/i.test(v.title) || (v.sec && v.sec < 61) ? 6 : 0) - (v.live ? 2 : 0); };
    const L = R.map(v => ({ ...v, _p: p(v) })).filter(v => !K.length || K.some(k => F(v.title).includes(k.slice(0, Math.max(3, k.length - 2))))).sort((a, b) => b._p - a._p); return { q, L };
  }
  async function videoAc(v, L, tam, no) {
    if (no !== videoSira || guest()) return;
    const r = await M().playYT(v, { kind: 'video', list: L, q: D.liste?.konu || v.title, w: D.liste?.w && !D.liste.w.closed ? D.liste.w : null }), w = r.w; if (no !== videoSira || guest()) return; let ek = '';
    if (tam && w) { try { M().fullscreen(w, true); await new Promise(r => setTimeout(r, 500)); ek = document.fullscreenElement ? '\n✓ Tam ekran.' : w.el?.classList.contains('max') ? '\n⛶ Pencereyi ekranı kaplayacak kadar büyüttüm; gerçek tam ekran için tarayıcı bir dokunuş istiyor.' : '\n⚠ Tam ekran yapılamadı.'; } catch { ek = '\n⚠ Tam ekran yapılamadı.'; } }
    if (no !== videoSira || guest()) return;
    if (D.liste) D.liste.i = D.liste.L.findIndex(x => x.id === (w?.vid || v.id));
    window.jarvisMedyaKomut = Date.now(); const ad = w?.title || v.title; return { text: `▶ ${kisa(ad, 90)}${v.ch ? ' — ' + v.ch : ''}\n${r.ok ? '✓ Oynuyor (sürenin ilerlediğini ölçtüm).' : r.err ? '⚠ YouTube bu videonun burada oynatılmasına izin vermedi. Bağlantıya dokun ya da “diğerini aç” de.' : r.blocked ? '⏯ Ekranda; başlaması için bir kez dokun.' : '▶ Ekranda açıldı ama oynadığını doğrulayamadım.'}${ek}`, links: r.ok ? [] : [{ url: 'https://www.youtube.com/watch?v=' + v.id, title: '▶ YouTube’da aç' }] };
  }
  const video = s => {
    const no = ++videoSira;
    D.liste = null;
    return later(async () => {
    if (no !== videoSira || guest()) return;
    const { q, L } = await videoBul(s); if (no !== videoSira || guest()) return; if (!L.length) return `🔎 “${q}” için video bulamadım.`; D.liste = { tur: 'video', konu: s.konu, L: L.slice(0, 8), i: -1, t: Date.now() };
    if (s.kip === 'liste') { const e = M().cur?.(), w = M().ytHome('', e && !e.closed && e.belgesel ? e : null); if (w && !w.closed) { w.goster(D.liste.L, q); w.belgesel = true; D.liste.w = w; M().focus(w); M().maximize(w, true); } /* 56.0.3 isteği: sonuçlar ön ekranda */ const U = L.slice(0, 3); return `🎬 ${U.length} ${s.tur === 'belgesel' ? 'belgesel' : 'video'} buldum:\n${U.map((v, i) => `${i + 1}. ${kisa(v.title, 80)} — ${v.ch || 'YouTube'}${v.sec ? ' (' + sureAd(v.sec) + ')' : ''}`).join('\n')}\n“İkincisini aç” diyebilirsin.`; }
    return videoAc(L[0], L, s.tam, no);
  }, s.kip === 'liste' ? `🔎 ${s.konu ? '“' + kisa(s.konu, 40) + '” ' : ''}${s.tur} aranıyor…` : `🎬 ${s.konu ? '“' + kisa(s.konu, 40) + '” ' : ''}${s.tur} açılıyor…`);
  };

  /* ---------- ARAYÜZ KÖPRÜSÜ: her düğmenin adı söylenince AYNI düğme çalışır (28 Ara ölçümü: 448 düğmenin 346’sının sözlü karşılığı yoktu) ---------- */
  const ad = b => (b.getAttribute('aria-label') || b.textContent || b.title || '').replace(/\([^)]*\)/g, ' ').replace(/[^\p{L}\p{N}\s%’'&.-]/gu, ' ').replace(/\s+/g, ' ').trim();
  const BELIRSIZ = /^(durdur|duraklat|devam et|ekle|kaydet|kapat|yenile|tamam|giris|gonder|hesapla|incele|kur|kopyala|baslat|konus|surekli|ac|dur|devam|iptal|geri|ileri|kucult|buyut|tarayicida ac|ekle guncelle|algila|sagla\w*|rapor iste|takibe al|simdi tara|simdi kontrol et|cin|abd|avrupa|rusya|turkiye|bas konus)$/, TEHLIKE = /\b(sil|temizle|kaldir|sifirla|gonder|cikar|yetki\w*|anahtar\w*|kilid\w*|pin|geri yukle|yedekten|eslesme\w*|durdur|acil)\b/, DOSYA = /\b(sec|cek|yukle|indir|kopyala|ekle)\b/;
  function dugmeler() { const G = new Map(); for (const b of document.querySelectorAll('button, a.btn')) { if (b.closest('#feed, .mw-root, dialog') || b.disabled) continue; const a = ad(b), f = F(a); if (f.length < 4 || f.length > 60 || BELIRSIZ.test(f) || G.has(f)) continue; const p = b.closest('[role=tabpanel]'), t = p && (document.querySelector(`[aria-controls="${p.id}"]`) || document.getElementById(p.getAttribute('aria-labelledby') || '')); G.set(f, { b, ad: a, f, tab: t, sekme: b.getAttribute('role') === 'tab' }); } return G; }
  const FIILSIZ = f => f.replace(/\b(dugme\w*|buton\w*|sekme\w*|panel\w*)\b/g, ' ').replace(/\s+(ac|goster|bas|calistir|yap|getir|tikla|dokun|olustur|baslat|cikar|ver|acar misin|yapar misin)$/, '').replace(/\s+/g, ' ').trim(), kokle = w => w.length > 5 ? w.slice(0, Math.max(5, w.length - 2)) : w;
  function dugmeBul(f) {
    const q = FIILSIZ(f), G = dugmeler(); let x = G.get(f) || G.get(q); if (!x) { const Q = q.split(' ').map(kokle); if (Q.length >= 2) { const A = [...G.values()].filter(d => { const D2 = d.f.split(' ').map(kokle); return D2.length >= 2 && D2.length <= Q.length + 1 && Q.length <= D2.length + 1 && Q.filter(w => D2.some(z => z === w || z.startsWith(w) || w.startsWith(z))).length >= Math.max(2, Q.length); }); if (A.length === 1) x = A[0]; } } return x || null;
  }
  /* sekme ilk açılışta çizildiği için henüz sayfada olmayan düğmeler (arayüz taramasından) */
  const GEC = {"MERKEZ": ["ogrendigim tercihler", "hakkimda bildiklerin", "randevu formu baglantisi", "konseye sor", "tahmin isabeti", "script google com", "akilli evi test et"], "ULTRON": ["gorevi baslat", "surdur", "konseyi topla", "simdi onar", "simdi evrimles", "tum sistemi simdi tara"], "GÖREV": ["bildirimlere izin ver", "gunu planla", "odak 25 dk", "onam formu"], "KLİNİK": ["testler", "aylik rapor", "gelismeyenler", "instagram plani", "sabah brifingi", "yedek durumu", "yarinki hastalara hatirlat", "her aksam 20 00 otomatik", "anamnez", "degerlendirme", "seans takip", "haftalik klinik ozeti", "gelir-gider analizi"], "BAĞLANTI": ["baglantiyi dene", "esitlemeyi baslat", "bilgisayardaki son dosyalar"], "ZOİ": ["tahminleri yeniden degerlendir"], "SOSYAL": ["kanali analiz et", "senaryo yaz", "sosyal medya raporu"], "NÖBET": ["mimari simdi calistir", "yardimciyi guncelle"], "OTOMASYON": ["son 24 saatin gunlugunu simdi yaz", "bilgisayar yardimcisina bagla"], "GÜNDEM": ["son dakika", "ekonomi", "para & finans", "saglik", "siyaset & dunya", "hukumet kararlari"], "PİYASA": ["haftanin secimini hesapla", "yalniz kripto", "yalniz hisse", "kopruyu dene", "tumunu tara", "canli karne", "tum piyasayi tara", "tara yorum"], "GÖRSEL": ["tasarla", "olustur"], "AYAR": ["selami simdi goster", "sesi dene", "ses ve canli testi", "sonraki sesi dene", "belge tara pdf", "bilim laboratuvari", "podcast", "barkod qr", "zihin haritasi", "kat plani", "marka kiti", "durumu kontrol et"]};
  const gecBul = f => { const q = FIILSIZ(f); for (const s in GEC) if (GEC[s].includes(f) || GEC[s].includes(q)) return { s, f: GEC[s].includes(f) ? f : q }; return null; };
  const tam = t => { const f = F(sade(t)); return f.length > 5 && !/\b(durdur|duraklat|devam)\b/.test(f) && !(window.jarvisKomutlar?.KAT || []).some(([k]) => k === f) && !!(gecBul(f) || dugmeler().get(f)); };
  function gecBas(g) { const t = [...document.querySelectorAll('[role=tab]')].find(x => F(x.textContent).replace(/ ?\d+$/, '') === F(g.s)); if (!t) return null; return later(async () => { t.click(); for (let i = 0; i < 20; i++) { await new Promise(r => setTimeout(r, 150)); const x = dugmeler().get(g.f); if (x) return dugmeBas(x); } return `⚠ “${g.f}” düğmesini ${g.s} sekmesinde bulamadım.`; }, `🔘 ${g.s} sekmesi açılıyor…`); }
  function dugmeBas(x) {
    try { x.tab?.click(); } catch {} const yer = x.tab ? ` (${x.tab.textContent.replace(/\d+$/, '').trim()} sekmesi)` : '';
    if (TEHLIKE.test(x.f) || DOSYA.test(x.f)) { try { x.b.scrollIntoView({ block: 'center' }); x.b.focus({ preventScroll: true }); } catch {} return TEHLIKE.test(x.f) ? `🔒 “${x.ad}” geri alınamaz ya da dışarı giden bir iş${yer}. Yerini açtım; onaylıyorsan düğmeye sen dokun.` : `👆 “${x.ad}”${yer} hazır; telefon dosya ve kamera penceresini yalnız dokunuşla açıyor, düğmeye dokun.`; }
    x.b.click(); return `🔘 ${x.ad}${yer} ${x.sekme ? 'açıldı' : 'çalıştırıldı'}.`;
  }

  /* ---------- hafıza: bu konuşma ---------- */
  const balon = (k, n = 12) => [...document.querySelectorAll('#feed .msg.' + k)].slice(-n).map(b => (b.querySelector('span:not(.who)') || b).textContent.trim()).filter(Boolean);
  const DENETIM = /^(dur|devam|devam et|sus|tekrar\w*|bir daha\w*|tam ekran\w*|geri\w*|evet|hayir|tamam|kapat\w*)|konustugumuz|ne (konus|sor|dedi|dem)|az once|son (konu|sor)/;
  const sonSozler = () => { const o = new Set(), L = []; for (const x of balon('me', 40).concat().reverse()) { const f = F(x); if (!f || DENETIM.test(f) || o.has(f) || f === F(window.jarvisCurText || '')) continue; o.add(f); L.push(x); } return L; };
  const sonCevap = () => balon('ai', 8).filter(t => !/…$/.test(t) && !/^[🔁]/u.test(t) && t.length > 2).at(-1) || '';

  /* ---------- KURALLAR: once = eski motordan önce (o cümleleri yanlış işe gönderiyordu) ---------- */
  const yer = t => { const m = String(t).match(/(?:^|\s)([A-ZÇĞİÖŞÜ][\p{L}]+)(?:['’](?:de|da|te|ta|nın|nin|nun|nün|ın|in|un|ün))?(?=\s)/u); return m && !/^(Yarın|Bugün|Bana|Hava|Dışarı\p{L}*|Acaba|Hafta|Satürn|Saturn|Ayşe|Peki|Şu|Bu|Öbür|Pazar\p{L}*|Salı|Çarşamba|Perşembe|Cuma\p{L}*)$/u.test(m[1]) ? m[1] : ''; };
  const VAKIT = { sabah: '09:00', oglen: '12:00', ogle: '12:00', aksam: '19:00', gece: '21:00' };
  const PARA = { dolar: 'dolar', usd: 'dolar', euro: 'euro', avro: 'euro', sterlin: 'sterlin', altin: 'altın', 'gram altin': 'gram altın', bitcoin: 'bitcoin', btc: 'bitcoin', ethereum: 'ethereum', gumus: 'gümüş' };
  const K = [
    { id: 'youtube.ac', once: 1, arac: 'medya', bekl: 'YouTube açılır', t: f => /\byoutube\w*\b/.test(f) && (ACRE.test(f) || /\b(lazim|istiyorum)\b/.test(f)) && !f.replace(/\byoutube\w*\b/g, '').replace(ACRE, '').replace(/\b(u|yi|yu|i|a|e|ya|ye|da|de|misin|musun|bir|mi|istiyorum|lazim|on|ekranda|kanal\w*)\b/g, '').trim() && !/kanal/.test(f) ? {} : null, k: () => 'youtube aç' },
    { id: 'medya.liste.sec', once: 1, arac: 'medya', baglam: 1, bekl: 'Listeden seçilen oynar', t: f => { const n = sirala(f); if (n == null) return null; const o = window.jarvisSinema?._S?.get?.('oneri', null), l = D.liste && Date.now() - D.liste.t < 40 * 6e4 ? D.liste : null, w = oynatici(); if (o?.at && (!l || o.at > l.t) && Date.now() - o.at < 15 * 6e4 && typeof n === 'number' && n > 0) return null; if (l) return { n }; if (n === 'sonraki' && w?.cands?.length) return { n, w: 1 }; return null; },
      is: s => { const l = D.liste, w = oynatici(), L = s.w ? w.cands : l.L; let i = s.n === 'sonraki' ? (Math.max(-1, s.w || l.i < 0 ? L.findIndex(v => v.id === w?.vid) : l.i) + 1) % L.length : s.n === -1 ? Math.min(2, L.length - 1) : s.n - 1; if (!L[i]) return `🎬 Listede ${L.length} sonuç var; “birincisini aç” gibi söyle.`; const no = ++videoSira; return later(() => videoAc(L[i], L, false, no), `🎬 ${kisa(L[i].title, 70)} açılıyor…`); } },
    { id: 'medya.video', once: 1, arac: 'medya', bekl: 'İstenen konuda video oynar ya da liste gelir', t: (f, t) => {
      const g = f.replace(/\btam ekran( yap| ac)?\b/g, '').replace(/\bon ekran\w*\b/g, ''); if (!/\b(video\w*|belgesel\w*)\b/.test(g) || URET.test(g) || /\bses(i|ini)?\b|videolarim|\byoutube\w* \w* ?ac ve\b|fragman|\bfilm\w*\b|dizi|hasta|goruntulu|sitesin|\bcom\b|son izle|izledig|\bdun\b/.test(g) || window.jarvisOtoCekirdek?.yakala?.(t) || /^(bu|su|acik|son|o) (video|belgesel)|^video\w* (ac|oynat|izle)$|^videoyu/.test(g)) return null;
      const bul = BUL.test(g), ac = ACRE.test(g) || IZLE.test(g); if (!bul && !ac) return null; const tur = /belgesel/.test(g) ? 'belgesel' : 'video', k = konu(t.replace(/tam ekran\s*(yap|aç)?/gi, '').replace(/ön ekran\S*/gi, '')); if (!k && tur === 'video') return { yt: 1 };
      return { konu: k, tur, turkce: true, tam: /tam ekran/.test(f), kip: bul && !ac ? 'liste' : 'ac' }; }, is: s => s.yt ? null : video(s), k: s => s.yt ? 'youtube aç' : null },
    { id: 'medya.kapat', once: 1, arac: 'medya', baglam: 1, bekl: 'Konuşulan oynatıcı kapanır', t: f => /^(bunu|onu|sunu|kapat) ?(kapat)?$/.test(f) && f !== 'bunu' && D.liste && D.liste.i >= 0 && oynatici() ? {} : null, is: () => { const w = oynatici(), a = w.title; M().closeWin(w); return `✕ Kapatıldı: ${kisa(a, 60)}.`; } },
    { id: 'arastir.internet', once: 1, arac: 'araştırma', bekl: 'İnternette aranır, kaynaklı özet gelir', t: (f, t) => { if (!/\binternet(ten|te)\b.*\barastir\w*\b/.test(f)) return null; const k = konu(t); return k.length > 2 ? { konu: k } : null; }, is: s => { const R = window.jarvisWebResearch; if (!R?.run) return null; setTimeout(() => R.run(s.konu), 30); return '🔎 Derin araştırma: plan → çoklu internet araması → atıflı rapor (30-60 sn)…'; }, k: s => `araştır: ${s.konu}` },
    /* eş anlamlı söyleyişler (bir kez de başka 114 cümleyle ölçüldü): ortadaki sütun kabul koşulu, sağdaki var olan komut */
    ...[
      ['medya.sor', 'medya', 'Belgesel/video listelenir', (f, t) => { const m = sade(t).match(/^(.{2,50}?)\s+(?:hakkında|ile ilgili|konulu|üzerine)\s+(?:bir\s+|güzel\s+)*(belgesel|video)\p{L}*\s+(?:var mı|yok mu|öner\p{L}*)$/iu); return m && { is: () => video({ konu: konu(m[1]) || m[1], tur: F(m[2]), turkce: true, kip: 'liste' }) }; }],
      ['muzik.ruh', 'medya', 'Müzik çalar', f => { const m = f.match(/^(?:(sakin|hareketli|neseli|huzunlu|romantik|slow|dinlendirici|hafif|eglenceli)) (?:bir )?(?:sey|seyler|parca|sarki|muzik)\w* (?:cal|ac|koy|dinle)\w*$/); return m && { k: { sakin: 'sakin', hareketli: 'hareketli', neseli: 'neşeli', huzunlu: 'hüzünlü', romantik: 'romantik', slow: 'slow', dinlendirici: 'dinlendirici', hafif: 'hafif', eglenceli: 'eğlenceli' }[m[1]] + ' müzik çal' }; }],
      ['muzik.sanatci', 'medya', 'Sanatçının şarkısı çalar', (f, t) => { const m = sade(t).match(/^(.{3,40}?)['’]?(?:dan|den|tan|ten)\s+(?:bir\s+|güzel\s+)*(?:şarkı|parça|türkü|bir şeyler)\p{L}*\s+(?:al|gelsin|patlat|istiyorum|dinle|çal|aç|koy)\p{L}*$/iu); return m && { k: `${m[1]} çal` }; }],
      ['hava.soguk', 'hava', 'Hava durumu söylenir', (f, t) => { if (/\bkac derece\b/.test(f) && /\b(disari\w*|hava|bugun|su an|simdi)\b|^kac derece$/.test(f) && !/ates|vucut|firin|egim|aci/.test(f)) return { k: 'hava nasıl' }; const m = sade(t).match(/^(\p{L}{3,}?)(?:['’]?(?:da|de|ta|te))?\s+(?:hava\s+)?(?:bugün\s+)?(?:soğuk|sıcak|yağışlı|yağmurlu|karlı|güneşli)\s+m[ıiuü](?:\s+(?:bugün|şu an|şimdi))?$/iu); return m && !/^(hava|bugün|yarın|dışarı|su|çay|elim|oda|ev|yemek|kahve|çorba|deniz|burası|orası|burada|orada|klinik|salon|bu|şu|o|sence)$/iu.test(m[1]) && { k: `${m[1]}’de hava nasıl` }; }],
      ['haber.sor', 'haber', 'Güncel haberler okunur', f => (/\b(manset\w*|son gelisme\w*|son dakika\w*)\b/.test(f) && !/hasta|klinik|proje|ders|mac\b/.test(f) && f.split(' ').length <= 6 || /^(turkiye|dunya|ulke|memleket|cizre|sirnak) ?(de|da)? (bugun )?(ne|neler) (oldu|oluyor|olmus|var)( bugun)?$/.test(f) || /^haberler(i oku)?$/.test(f)) && { k: 'haberleri oku' }],
      ['yol.goster', 'harita', 'Rota haritada açılır', (f, t) => { const m = sade(t).match(/^(\p{L}{3,}(?:\s\p{L}{3,})?)['’]?(?:ya|ye|a|e)\s+(?:giden\s+)?yolu?\s+(?:göster|tarif et|aç|bul|çiz)\p{L}*$/iu) || sade(t).match(/^(\p{L}{3,})(?:['’]?(?:ya|ye|a|e))?\s+(?:kaç kilometre|kaç km|ne kadar uzak|ne kadar sürer|uzak mı)$/iu); return m && !/^(bu|şu|orası|burası|bana)$/i.test(m[1]) && !/^\d/.test(m[1]) && { k: `${m[1]} yol tarifi` }; }],
      ['alarm', 'hatırlatma', 'Belirtilen saate alarm hatırlatması kurulur', (f, t) => { if (!/\balarm\w*\b/.test(f) || /kapat|sil|iptal|sustur|klinik|calsin mi|neden/.test(f)) return null; const z = zamanAl(t.replace(/alarm\p{L}*|(?<!\p{L})(?:kur|koy|ayarla|yap)\p{L}*/giu, ' ')); if (!z || !/\d/.test(t)) return null; const d = new Date(), h = d.getHours() * 60 + d.getMinutes(), [a, b] = z.saat.split(':').map(Number); return { k: `${z.gun === 'bugün' && a * 60 + b <= h ? 'yarın' : z.gun} ${z.saat} hatırlat: ${z.metin || 'Alarm'}` }; }],
      ['hatirlat.unutturma', 'hatırlatma', 'Hatırlatma kurulur', (f, t) => { if (!/\bunutturma\b/.test(f)) return null; const z = zamanAl(t.replace(/akşama/i, 'bugün akşam').replace(/sabaha/i, 'yarın sabah').replace(/unutturma/i, ' ')); return z && z.metin && { k: `${z.gun} ${z.saat} hatırlat: ${z.metin.replace(/(may|mey)[ıi]$/i, m => /a/i.test(m) ? 'mak' : 'mek')}` }; }],
      ['gorev.yaz', 'görev', 'Görev kaydedilir', (f, t) => { const m = sade(t).match(/^(?:bunu\s+)?(?:yapılacak\p{L}*|görev\p{L}*)(?:\s+list\p{L}*)?\s+ekl[ei]\p{L}*\s*[:,]\s*(.{2,160})$/iu); return m && { is: () => { if(saveItem({ kind: 'task', text: m[1].trim() })==null)return 'Kayıt yapılamadı. Depolama alanını kontrol edin.'; return `✅ Yapılacaklara eklendi: ${m[1].trim()}.`; } }; }],
      ['gorev.sor', 'görev', 'Yapılacaklar listelenir', f => /^(bugun )?(yapmam gereken\w*|yapacaklarim|yapacak isim)( isler\w*)? (ne|neler|nedir|var mi)( var)?$/.test(f) && { k: 'görevlerim' }],
      ['not.al', 'not', 'Not kaydedilir', (f, t) => { const m = sade(t).match(/^not\s+(?:tut|düş|et|yaz)\s*[:,]?\s+(.{2,})$/iu); return m && { is: () => { if(saveItem({ kind: 'note', title: m[1].slice(0, 50), text: m[1] })==null)return 'Kayıt yapılamadı. Depolama alanını kontrol edin.'; return 'Not aldım: ' + m[1]; } }; }],
      ['kur.sor', 'döviz', 'Güncel fiyat söylenir', f => { const m = f.match(/^(gram altin|dolar|euro|avro|sterlin|altin|bitcoin|btc|ethereum|gumus)\w* (?:bugun )?(?:dustu|cikti|artti|yukseldi) mu$|^(gram altin|dolar|euro|avro|sterlin|altin|bitcoin|btc|ethereum|gumus)\w* (?:bugun )?(?:dustu|cikti|artti|yukseldi) mi$/); return m && { k: `${PARA[m[1] || m[2]]} kaç tl` }; }],
      ['borsa', 'borsa', 'Piyasa ekranı açılır', f => /^borsa\w*( bugun)?( istanbul)?( bugun)? (nasil( gidiyor)?|ne durumda|ne alemde|durumu|bak\w*)$/.test(f) && { k: 'borsa' }],
      ['bilgi.topla', 'araştırma', 'Kaynaklı özet gelir', (f, t) => { t = t.replace(/^\s*(?:bana\s+)?(?:internetten|internette|google['’]?dan|webden)\s+/iu, ''); const m = sade(t).match(/^(.{3,80}?)\s+(?:hakkında|konusunda|ile ilgili)\s+(?:bilgi|kaynak|veri)\s+(?:topla|bul|getir|derle)\p{L}*$/iu); return m && { k: `araştır: ${m[1]}` }; }],
      ['ses.sus', 'ses', 'Konuşma hemen kesilir', f => /^(iki|2|1|bir)? ?(dakika|saniye|dur)? ?(sus|sessiz ol|sus artik|kes sesini)$/.test(f) && { k: 'sus' }],
      ['ses.hiz', 'ses', 'Konuşma hızı değişir', f => /^(cok|fazla) (hizli|yavas) konusuyorsun$/.test(f) && { k: /hizli/.test(f) ? 'daha yavaş konuş' : 'daha hızlı konuş' }],
      ['yetenek.sor', 'merkez', 'Yetenek durumu gösterilir', f => /^(hangi |ne )?(konularda|neler?de|ne konularda) (yardimci olabil\w*|yardim edebil\w*)$|^marifet\w*( goster| neler| say)?$|^elinden (ne|neler) gel\w*$/.test(f) && { is: () => yetenekOzet() }],
      ['tekrar', 'hafıza', 'Son cevap yeniden söylenir', f => /^(az once|demin|son) (soyledig\w*|dedig\w*)( sey\w*)? (tekrar|bir daha|yeniden) (et|soyle|anlat)$/.test(f) && { is: () => { const c = sonCevap(); return c ? '🔁 ' + c : '🔁 Tekrar edecek bir cevabım yok.'; } }],
      ['geri.al', 'merkez', 'Son kayıt işlemi geri alınır', f => /^(vazgectim )?son (yaptigin\w*|islem\w*|kayd\w*) (geri al|iptal et)$/.test(f) && { k: 'geri al' }],
      ['duyuyor.sor', 'merkez', 'Dinlediğini söyler', f => /^beni (duyamiyor|duymuyor|isitmiyor) mu(sun)?$/.test(f) && { k: 'beni duyuyor musun' }],
      ['anatomi', 'anatomi', '3B anatomi açılır', f => { const m = f.match(/^(diz|omuz|kalca|bel|boyun|dirsek|bilek|ayak|el|sirt|kalp|omurga)\w* (goster\w* )?(3b )?anatomi\w*( ?de)?( goster\w*| ac\w*)?$/); return m && { k: `${{ kalca: 'kalça', sirt: 'sırt' }[m[1]] || m[1]} anatomisi göster` }; }],
      ['egzersiz', 'egzersiz', 'Egzersiz programı hazırlanır', (f, t) => { const m = f.match(/^(.{3,40}?) (?:icin|hastasi icin) (?:bir )?(?:egzersiz|ev) programi (?:hazirla|olustur|yaz|cikar|ver)\w*$/); if (!m) return null; const b = m[1].match(/\b(bel|boyun|omuz|diz|kalca|dirsek|bilek|ayak|sirt)\w*\b/); return b && { k: `${{ kalca: 'kalça', sirt: 'sırt' }[b[1]] || b[1]} egzersiz programı` }; }],
      ['fener', 'telefon', 'Fenerin nerede açıldığı söylenir', f => /^(flas\w*|el feneri\w*|isigi telefonun)( isigi\w*)? (ac|yak|acar misin)$/.test(f) && { k: 'feneri aç' }],
      ['mesaj.hazirla', 'whatsapp', 'Mesaj hazırlanır, göndermeyi kullanıcı yapar', (f, t) => { const m = sade(t).match(/^(\p{Lu}\p{L}+(?:\s\p{Lu}\p{L}+)?|anneme|babama|eşime|kardeşime|abime|ablama|\p{L}{3,}(?=['’]))(?:['’]?(?:ya|ye|a|e))?\s+mesaj\s+(?:at|yaz|gönder|yolla)\s*:?\s+(.{2,200})$/u); return m && { k: `${m[1]}${/^(anneme|babama|eşime|kardeşime|abime|ablama)$/.test(m[1]) ? '' : '’e'} WhatsApp’tan ${m[2]} yaz` }; }],
      ['randevu.ver', 'randevu', 'Randevu takvime yazılır', (f, t) => { const s = sade(t); if (!/\brandevu\w*\b/.test(f) || !/\b(ver|ekle|yaz|koy|olustur|ayarla)\w*\b|^randevu /.test(f) || /iptal|sil|goster|kac|kim|listele/.test(f)) return null; const z = zamanAl(s.replace(/randevu\p{L}*\s*:?|(?<!\p{L})(?:ver|ekle|yaz|koy|oluştur|ayarla)(?!\p{L})/giu, ' ')); const ad = z && z.metin.replace(/['’]\p{L}{1,3}$/u, '').trim(); return z && /\d/.test(s) && ad && /^\p{Lu}/u.test(ad) && ad.split(' ').length <= 4 ? { k: `${z.gun} saat ${z.saat}’e ${ad} için randevu oluştur` } : null; }],
      ['acil.ara', 'telefon', '112 aramaya hazır olur', f => /^(hemen )?(polis|itfaiye|jandarma|ambulans)(i|yi|yu|a|ye)? (ara|arar misin|arasana|cagir)$/.test(f) && { k: 'ambulans çağır' }],
      ['haber.konu', 'araştırma', 'Konunun haberleri aranır', (f, t) => { const m = sade(t).match(/^(.{3,50}?)\s+haberlerini\s+(?:ara|bul|araştır)\p{L}*$/iu); return m && { k: `araştır: ${m[1]} haberleri` }; }],
      ['liste.alisveris', 'liste', 'Market listesine eklenir', (f, t) => { const m = sade(t).match(/^(?:alışveriş|market)\s+listesine\s+(.{2,100}?)\s+(?:yaz|koy|ekle|at)\p{L}*$/iu); return m && { k: `listeye ${m[1].replace(/\s+ve\s+/gi, ', ')} ekle` }; }],
      ['gorev.liste', 'görev', 'Yapılacaklar listelenir', f => /^(yapilacak\w*|gorev\w*)( list\w*)? (goster|oku|ac|getir|soyle)\w*$/.test(f) && { k: 'görevlerim' }],
      ['yol.sure', 'harita', 'Rota haritada açılır', (f, t) => { const m = sade(t).match(/^(\p{L}{3,})['’]?(?:ya|ye|a|e)\s+(?:kaç\s+saat(?:te)?|ne kadar sürede|kaç dakikada)\s*(?:gid\p{L}*|sürer|var)?$/iu); return m && { k: `${m[1]} yol tarifi` }; }],
      ['film.oner', 'medya', 'Film önerileri listelenir', f => /^(bu gece|bu aksam|bugun|aksama)? ?(ne|hangi filmi) (izlesek|izlesem|izleyelim|izlesem ki|seyretsek)$/.test(f) && { k: 'film öner' }],
    ].map(([id, arac, bekl, bul]) => ({ id, once: +/^(yol.goster|gorev.yaz|gorev.liste|film.oner|yetenek.sor|haber.konu|haber.sor|acil.ara)$/.test(id), /* yalnız eski motorun YANLIŞ işe gönderdikleri önce bakılır */ arac, bekl, t: (f, t) => bul(f, t) || null, is: s => s.is ? s.is() : null, k: s => s.k || null })),
    { id: 'yetenek.goster', once: 1, arac: 'merkez', bekl: 'Yetenek durumu gösterilir', t: f => /^(?:.*\b)?(?:hangi (?:islem|is|komut|sey)\w*|neler|yetenek\w*|ozellik\w*)\b.*\b(?:yapabil\w*|goster\w*|say|soyle|listele|anlat|neler)\b/.test(f) && !/yapami|haber|gundem|oluyor|\bne(ler)? ye|^yetenekler\w*$|eksik|haftalik|telefon|cihaz ozellik/.test(f) && (/yapabil/.test(f) || /yetenek|ozellikler(in|ini)/.test(f)) && f !== 'neler yapabilirsin' ? {} : null, is: () => yetenekOzet() },
    { id: 'hafiza.konu', once: 1, arac: 'hafıza', baglam: 1, bekl: 'Bu konuşmanın son konusu söylenir', t: f => /\b(son|en son|az once|demin|once)\b.*\b(konustug\w*|konustu[km]|konusuyor\w*|konumuz)\b|\bne konusuyorduk\b|\bson konu(muz)? ne/.test(f) && !/hasta|dun|gecen|hafta|ay\b|tarih/.test(f) ? {} : null, is: () => { const L = sonSozler(); return L.length ? `🗂 Son konumuz: “${kisa(L[0], 120)}”.${L.length > 1 ? `\nOndan önce: ${L.slice(1, 4).map(x => '“' + kisa(x, 60) + '”').join(', ')}.` : ''}` : '🗂 Bu konuşmada henüz bir konu yok.'; } },
    { id: 'hafiza.sordum', once: 1, arac: 'hafıza', baglam: 1, bekl: 'Son soru söylenir', t: f => /\b(ne sordum|ne demistim|ne soyledim|son sorum)\b/.test(f) ? {} : null, is: () => { const L = sonSozler(); return L.length ? `🗂 Son söylediğin: “${kisa(L[0], 200)}”.` : '🗂 Bu konuşmada henüz bir şey sormadın.'; } },
    { id: 'hafiza.tekrar', once: 1, arac: 'hafıza', baglam: 1, bekl: 'Son cevap yeniden söylenir', t: f => /^(bir daha|tekrar|yeniden) (soyle|et|soyler misin|eder misin|anlat)$|^tekrarla(r misin)?$|^(ne dedin|az once ne dedin|duymadim|anlamadim tekrar et)$/.test(f) ? {} : null, is: () => { const s = sonCevap(); return s ? '🔁 ' + s.replace(/^🔁 /u, '') : '🔁 Tekrarlayacak bir cevap yok.'; } },
    { id: 'islem.iptal', once: 1, arac: 'merkez', baglam: 1, bekl: 'Süren iş durur, geri alınabiliyorsa geri alınır', t: f => /\b(onceki|son|az onceki|demin\w*|az once)\b.*\b(soyledig\w*|dedig\w*|istedig\w*|komut\w*|istegim\w*)\b.*\b(iptal|vazgec\w*|unut|bosver|geri al)\b/.test(f) ? {} : null, is: () => { const y = []; const q = window.jarvisSinema?.iptal?.(); if (q) y.push(`“${kisa(q, 40)}” araması durdu`); if (D.bekle) { D.bekle = null; y.push('beklediğim soru kapandı'); } let r = ''; try { r = String(_lc('son işlemi geri al') || ''); } catch {} if (/geri alındı/i.test(r)) y.push(r.replace(/^↩\s*/u, '').replace(/\.$/, '')); return y.length ? `↩ ${y.join('; ')}.` : '↩ İptal edilecek süren ya da geri alınabilir bir işlem yok.'; } },
    { id: 'hatirlat.kur', once: 1, arac: 'hatırlatma', eksik: 'neyin hatırlatılacağı', bekl: 'Belirtilen saatte hatırlatma kurulur', t: (f, t) => { if (!/\bhatirlatici\w*\b/.test(f) || !/\b(olustur\w*|kur\w*|ekle\w*|koy|yap)\b/.test(f)) return null; const raw=sade(t).replace(/(?:bir\s+)?hat[ıi]rlat[ıi]c[ıi]\p{L}*|(?<!\p{L})(?:olu[sş]tur|kur|ekle|koy|yap)(?:ar mısın|sana|uver)?(?!\p{L})/giu,' ');
        return taslakZamani(raw);
      }, is: taslakAc },
    { id: 'harita.goster', once: 1, arac: 'harita', bekl: 'Yer haritada açılır', t: (f, t) => /haritada/.test(f) && /^(?:bana|bize|hadi|ya|bi)\s/i.test(t) ? { t: sade(t) } : null, k: s => s.t },
    { id: 'ara.kisi', once: 1, arac: 'telefon', bekl: 'Kliniğin numarası aranmaya hazır olur', t: f => /^klinig(i|imizi|imi)? (ara|arar misin|arasana)$/.test(f) ? {} : null, is: () => { const r = String(_lc('klinik ara') || ''); if (r && !/kayıtlı değil/.test(r)) return r; pendingLinks.push({ url: 'tel:+905301546900', title: '📞 FİZYOVİTA 0530 154 69 00' }); return '📞 FİZYOVİTA: 0530 154 69 00. Aramak için düğmeye dokun.'; } },
    { id: 'kripto.radar', once: 1, arac: 'kripto', bekl: 'Kripto Radar taraması başlar', t: f => /^kripto radar\w*( \w)? (goster\w*|baslat|calistir|tara)$/.test(f) ? {} : null, k: () => 'Kripto Radar aç' },
    { id: 'site.youtube.kanal', once: 1, arac: 'medya', bekl: 'Kanal YouTube’da açılır', t: (f, t) => { const m = sade(t).match(/^(?:youtube(?:['’]?da|['’]?dan)?\s+)?(.{2,40}?)\s+(?:youtube\s+)?kanal[ıi]n[ıi]?\s+(?:aç|göster|getir)\S*$/i); return m && /youtube|kanal/.test(f) && !/kanal d|televizyon|\btv\b|instagram/.test(f) && /youtube/.test(f) ? { q: m[1].replace(/['’]?n[ıiuü]n$/i, '') } : null; }, k: s => `YouTube’da ${s.q} ara` },
    /* ---- eski motor boş dönünce ---- */
    { id: 'video.izle', arac: 'medya', bekl: 'YouTube açılır', t: (f, t) => /\bizle\w*|seyre\w*/.test(f) && !/film|dizi|mac\b|kamera|hasta|dun|izledi/.test(f) ? (/\bbir sey\w*|bisey|^izle/.test(f) || !konu(t) ? { bos: 1 } : { konu: konu(t), tur: 'video', turkce: true, kip: 'ac' }) : null, is: s => s.bos ? null : video(s), k: s => s.bos ? 'youtube aç' : null },
    { id: 'muzik.cal', arac: 'medya', bekl: 'Müzik çalar', t: (f, t) => { if (/\b(kapat|durdur|sil|indir|yaz|besteci|beste|uret|olustur)\w*\b/.test(f)) return null; let m = sade(t).match(/^(.{2,40}?)['’]?(?:dan|den|tan|ten|nın|nin|nun|nün|ın|in|un|ün)?\s+(?:bir\s+|güzel\s+|en sevilen\s+)*(?:şarkı|parça|müzik|türkü|ilahi)\p{L}*\s+(?:aç|çal|dinle|koy|oynat)\p{L}*/iu); if (m && konu(m[1])) return { q: konu(m[1]) || m[1] }; m = sade(t).match(/^(.{2,40}?)\s+dinle(?:yelim|t|mek istiyorum|yeyim|sene)$/i); if (m && !/^(beni|bunu|şunu|onu|sesimi|sohbeti)$/i.test(m[1])) return { q: m[1] }; return /\b(muzik|sarki|parca|turku)\w*\b/.test(f) && (ACRE.test(f) || /dinle/.test(f)) ? { q: 'müzik' } : null; }, k: s => `${s.q} çal` },
    { id: 'hava', arac: 'hava', bekl: 'Hava durumu söylenir', t: (f, t) => { if (/havale|havaalan|hava yast|hava bas|havali|havuz|uctu/.test(f)) return null; if (!/\b(hava|havalar|havanin|yagmur\w*|semsiye|yagis\w*|firtina|ruzgar\w*|sicaklik|mont\w*|kaban\w*|usur\w*|kar yag\w*|disari\w* (soguk|sicak))\b/.test(f) || !/\b(mi|mu|nasil|kac|ne|durum\w*|soyle\w*|anlat\w*|goster\w*|var|lazim|al\w*|giy\w*|yagacak|yagar|soguk|sicak|bak\w*)\b/.test(f)) return null; const g = f.match(/\b(bugun|yarin|obur gun|hafta sonu|haftaya|bu hafta|pazartesi|sali|carsamba|persembe|cuma|cumartesi|pazar|aksam)\b/), Y = { bugun: 'bugün', yarin: 'yarın', 'obur gun': 'öbür gün', sali: 'salı', carsamba: 'çarşamba', persembe: 'perşembe', aksam: 'bugün' }; return { yer: yer(' ' + t), gun: g ? Y[g[1]] || g[1] : '' }; }, k: s => `${s.gun ? s.gun + ' ' : ''}${s.yer ? s.yer + '’de ' : ''}hava nasıl` },
    { id: 'haber', arac: 'haber', bekl: 'Güncel haberler okunur', t: f => /\b(haber\w*|gundem\w*)\b/.test(f) && !/haber (ver|et)|haberim|haberdar|arastir/.test(f) || /\b(bugun|dunyada|turkiyede|ulkede|memlekette) (ne|neler) (olmus|oluyor|oldu|var)\b|^ne var ne yok (dunyada|gundemde)$/.test(f) ? { tur: (f.match(/\b(spor|ekonomi|teknoloji|saglik|bilim|dunya|magazin)\b/) || [])[1] || '' } : null, k: s => s.tur ? `${{ saglik: 'sağlık', dunya: 'dünya' }[s.tur] || s.tur} haberleri` : 'haberleri oku' },
    { id: 'arastir', arac: 'araştırma', eksik: 'konu', bekl: 'İnternette aranır, kaynaklı özet gelir', t: (f, t) => /\b(arastir\w*|arastirma)\b/.test(f) || /\binternet(te|ten)\b.*\b(bak\w*|ara\w*|bul\w*|ogren\w*)\b|\bgoogle\w* (bak|ara)\w*\b/.test(f) ? { konu: konu(t.replace(/^.*?araştır\p{L}*\s*:\s*/iu, '')) } : null, is: s => { if (s.konu && s.konu.length > 2) return null; D.bekle = { t: Date.now(), soru: 'arastir' }; return '🔎 Neyi araştırayım?'; }, k: s => s.konu ? `araştır: ${s.konu}` : null },
    { id: 'hatirlat.vakit', arac: 'hatırlatma', bekl: 'Hatırlatma kurulur', t: (f, t) => /\b(hatirlat\w*|unutturma|not dus\w*)\b/.test(f) ? zamanAl(t.replace(/(?:hatırlat\p{L}*|unutturma|not düş\p{L}*)\s*:?/giu, ' ')) : null, k: s => `${s.gun} ${s.saat} hatırlat: ${s.metin || 'Hatırlatma'}` },
    { id: 'gorev.ekle', arac: 'görev', bekl: 'Görev kaydedilir', t: (f, t) => { const m = sade(t).match(/^(?:yapılacak\p{L}*|görev\p{L}*|işlerim\p{L}*)(?:\s+list\p{L}*)?\s+(.{2,120}?)\s+(?:ekle|yaz|koy)\p{L}*$/iu); return m ? { x: m[1] } : null; }, k: s => `görev ekle: ${s.x}` },
    { id: 'randevu.gun', arac: 'randevu', bekl: 'Günün randevuları listelenir', t: f => { const m = f.match(/^(bugun|yarin) (kimler|kim|kac kisi|kac hasta) (var|gelecek|geliyor)$/); return m ? { g: m[1] } : null; }, k: s => s.g === 'yarin' ? 'yarınki randevular' : 'bugünkü randevularım' },
    { id: 'kasa.yaz', arac: 'kasa', bekl: 'Kasaya yazılır', t: f => { const m = f.match(/\bkasa\w*\b.*?\b(\d[\d .]*)\s*(?:tl|lira)?\b.*\b(gir\w*|gel\w*|ekle\w*|koy\w*|cik\w*|gider\w*|harca\w*)\b/); return m ? { n: m[1].replace(/[ .]/g, ''), y: /cik|gider|harca/.test(m[2]) ? 'gider' : 'gelir' } : null; }, k: s => `kasa ${s.n} ${s.y}` },
    { id: 'kur', arac: 'döviz', bekl: 'Güncel fiyat söylenir', t: f => { const m = f.match(/\b(gram altin|dolar|usd|euro|avro|sterlin|altin|bitcoin|btc|ethereum|gumus)\w*\b/); return m && /\b(ne kadar|kac|fiyat\w*|durum\w*|nasil|olmus|ne oldu|ne alemde|bak\w*)\b/.test(f) ? { x: PARA[m[1]] } : null; }, k: s => `${s.x} kaç` },
    { id: 'mesafe', arac: 'harita', bekl: 'Yol ve mesafe hesaplanır', t: (f, t) => { const m = sade(t).match(/^(\p{L}{3,})['’]?(?:dan|den|tan|ten|\s+ile)?[\s-]+(\p{L}{3,}?)(?:['’]?(?:ya|ye|a|e))?\s+(?:arası\s+)?(?:kaç km|kaç kilometre|kaç saat|ne kadar sürer|mesafe|arası ne kadar)/iu); return m ? { a: m[1], b: m[2] } : null; }, k: s => `${s.a}’den ${s.b}’e yol tarifi` },
    { id: 'rota.sor', arac: 'harita', eksik: 'varış yeri', bekl: 'Gidilecek yer sorulur', t: f => /^(navigasyon\w*|yol tarifi)( (ac|baslat|ver|goster))?$/.test(f) ? {} : null, is: () => { D.bekle = { t: Date.now(), soru: 'rota' }; return '🗺 Nereye gidiyoruz?'; } },
    { id: 'duyuyor', arac: 'merkez', bekl: 'Dinlediğini söyler', t: f => /^(sesim (geliyor|gidiyor|duyuluyor) mu|beni (isitiyor|duyabiliyor|anliyor) musun|orda misin|burda misin|burada misin)$/.test(f) ? {} : null, k: () => 'beni duyuyor musun' },
    { id: 'dinle', arac: 'mikrofon', bekl: 'Mikrofon açılır', t: f => /^(dinle beni|beni dinle|dinlemeye basla|dinlemeye devam et)$/.test(f) ? {} : null, k: () => 'mikrofonu aç' },
    { id: 'surekli', arac: 'mikrofon', bekl: 'Sürekli sohbet açılır ya da kapanır', t: f => { const m = f.match(/^surekli (dinleme|konusma|sohbet)\w*( modu\w*)? (ac|kapat|baslat|durdur)$/); return m ? { ac: /ac|baslat/.test(m[3]) } : null; }, is: s => { setMode(s.ac); return s.ac ? '🎙 Sürekli sohbet açık: mikrofona bir kez dokun; her cevaptan sonra yeniden dinlerim.' : '🎙 Sürekli sohbet kapandı; konuşmak için mikrofona dokun.'; } },
    { id: 'gorsel', arac: 'görsel', bekl: 'Görsel ekrana gelir', t: (f, t) => { const m = sade(t).match(/^(?:ekran[ae]?\s+|ekranda\s+)?(.{2,50}?)\s+(?:fotoğraf|foto|resm|resim|görsel)\p{L}*\s+(?:getir|göster|aç|yansıt|bul)\p{L}*$/iu); return m ? { x: m[1].replace(/^(?:bir|ekrana)\s+/i, '') } : null; }, k: s => `${s.x} fotoğrafı göster` },
    { id: 'dm', arac: 'instagram', bekl: 'Mesaj kutusu bağlantısı verilir', t: f => /^(instagram|insta)\w*( dan| da)? (mesaj|dm)\w* (bak|oku|ac|goster)\w*$/.test(f) ? {} : null, is: () => { pendingLinks.push({ url: 'https://www.instagram.com/direct/inbox/', title: '💬 Instagram mesajları' }); return '💬 Instagram mesajlarını benim okumama Instagram izin vermiyor; mesaj kutun bağlantıda hazır.'; } },
    { id: 'saat', arac: 'saat', bekl: 'Saat söylenir', t: f => /^saat kac\b/.test(f) && f.split(' ').length <= 5 && !/kala|sonra|da\b|acil|kapan|basla/.test(f) ? {} : null, k: () => 'saat kaç' },
    { id: 'sozluk.ekle', once: 1, arac: 'ses', bekl: 'Özel ad ses sözlüğüne girer', t: (f, t) => { const m = t.match(/^\s*(?:ses\s+)?sözlü[ğk]\p{L}*\s+(?:ekle|kaydet)\s*:?\s*(.{2,60})$/iu) || t.match(/^\s*(.{2,40}?)\s+(?:kelimesini|adını|ismini)\s+(?:ses\s+)?sözlü[ğk]e\s+ekle/iu); return m ? { x: m[1].trim() } : null; }, is: s => { const L = new Set(store.get('ses.sozluk', [])); s.x.split(/\s*,\s*/).forEach(x => L.add(x)); store.set('ses.sozluk', [...L].slice(-30)); return `🗣 Ses sözlüğüne eklendi: ${s.x}. Bundan sonra konuşurken bu adı daha doğru yazarım.`; } },
    { id: 'ses.kis', arac: 'ses', baglam: 1, bekl: 'Ses düzeyi değişir', t: f => { const m = f.match(/^(?:video\w* |film\w* |muzi\w* )?ses\w* (?:birazcik |biraz |bi |az |iyice )*(kis|azalt|dusur|alcalt|ac|yukselt|artir|arttir|cogalt)\w*$/); return m ? { y: /kis|azalt|dusur|alcalt/.test(m[1]) } : null; }, is: s => { const v = oynatici()?.video; if (!v) return null; v.muted = false; v.volume = Math.max(0, Math.min(1, v.volume + (s.y ? -0.2 : 0.2))); return `🔊 Ses %${Math.round(v.volume * 100)}.`; }, k: s => s.y ? 'sesi kıs' : 'sesi aç' }
  ];
  function zamanAl(t) { /* “yarın sabah elektrik faturasını ödemeyi”, “yarına: dişçiyi ara”, “yarın saat 11’e” */
    let s = sade(t).replace(/(?:^|\s)yarına(?=\s|$|:)/i, ' yarın').replace(/\s+/g, ' ').trim(); const g = s.match(/(?:^|\s)(bugün|yarın|öbür gün|pazartesi|salı|çarşamba|perşembe|cumartesi|cuma|pazar)(?=\s|$|['’:])/i), a = s.match(/(?:saat\s*)?(\d{1,2})(?:[:.](\d{2}))?\s*(?:['’]?(?:de|da|te|ta|e|a|ye|ya))?(?=\s|$)/i), v = F(s).match(/\b(sabah|oglen|ogle|aksam|gece)\b/); if (!g && !a && !v) return null;
    let sa = a ? +a[1] : null; if (sa != null && sa > 23) return null; if (sa != null && sa < 12 && sa > 0 && (v ? /aksam|ogle/.test(v[1]) || v[1] === 'gece' && sa > 6 : sa < 7)) sa += 12; /* “gece 2” 02:00, “cuma 5’te” 17:00 */ const saat = sa != null ? `${String(sa).padStart(2, '0')}:${a[2] || '00'}` : v ? VAKIT[v[1]] : '09:00';
    let m = s; if (g) m = m.replace(g[1], ' '); if (a) m = m.replace(a[0], ' '); m = m.replace(/(?:^|\s)(?:sabah|öğlen|öğle|akşam|gece|saat|günü|için|diye|de|da|beni|olduğunu)(?=\s|$)/gi, ' ').replace(/^[\s:,'’]+|[\s:,]+$/g, '').replace(/\s+/g, ' ').trim(); return { gun: (g ? g[1] : 'bugün').toLocaleLowerCase('tr-TR'), saat, metin: m };
  }

  function taslakZamani(raw) {
    // Sayıların gün, dakika ya da yıl olabileceğini ortak tarih ayrıştırıcısı belirler.
    const t=sade(raw).replace(/(?:^|\s)yarına(?=\s|$|:)/i,' yarın').trim();
    const ad=t.replace(/\s+için$/iu,'').trim();
    let z=window.jarvisGunSaat?.(t);
    if(!z) {
      // Saat söylenmeyen günler için mevcut sabah/akşam varsayımlarını koru.
      const v=F(t).match(/\b(sabah|oglen|ogle|aksam|gece)\b/);
      if(!v&&!/\b(bugun|yarin|gun|haftaya|pazartesi|sali|carsamba|persembe|cumartesi|cuma|pazar)\b/.test(F(t)))
        return {yok:1,ad:/^[\p{L}’'-]+(?: [\p{L}’'-]+){0,5}$/u.test(ad)&&!/\b(?:saat|zaman|sonra|dakika|dk|sn|saniye|icin|kac|nasil|neden|iptal|sus|dur|tamam|devam|istemiyorum|yanlis)\b/.test(F(ad))?ad:''};
      if(/\b(?:dakika|saat|saniye|dk|sn)\b/.test(F(t)))return {yok:1};
      z=window.jarvisGunSaat?.(t+' '+(v?VAKIT[v[1]]:'09:00'));
    }
    if(z?.hata)return {hata:z.hata};
    if(!z?.at)return {yok:1};
    const d=z.at,pad=n=>String(n).padStart(2,'0');
    const due=[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')+'T'+pad(d.getHours())+':'+pad(d.getMinutes());
    return {due,metin:z.metin.replace(/^(?:için)(?:\s|$)|\siçin$/giu,' ').replace(/\s+/g,' ').trim()};
  }
  const kilitli = () => guest() || window.SaturnCore?.restricted?.() || document.getElementById('lock')?.hidden===false;
  function iptalHatirlat(raw) {
    const z=taslakZamani(raw);
    if(!z.due||!z.metin||kilitli())return 'Günü, saati ve adı doğrulayamadım. Kayıt değişmedi.';
    const ad=x=>x.normalize('NFC').toLocaleLowerCase('tr-TR').trim().replace(/\s+/g,' ');
    const eslesen=()=>items.filter(i=>i.kind==='task'&&!i.done&&!i.private&&i.due===z.due&&ad(i.text)===ad(z.metin));
    const rows=eslesen();
    if(rows.length!==1||typeof confirmAction!=='function')
      return 'Tek bir eşleşme doğrulanamadı. Hiçbir hatırlatmayı değiştirmedim.';
    const row=rows[0],{id,mt,text}=row,epoch=window.jarvisGec?.ep?.(),start=Date.now();
    const gecerli=()=>!kilitli()&&epoch===window.jarvisGec?.ep?.()&&Date.now()>=start&&Date.now()-start<90000;
    const label='“'+text+'” · '+z.due.replace('T',' ');
    (async()=>{
      if(!gecerli())return;
      const ok=await confirmAction(label+' hatırlatması silinsin mi?',()=>{});
      if(!gecerli())return;
      const now=eslesen();
      if(!ok||now.length!==1||now[0]!==row||row.id!==id||row.mt!==mt||row.text!==text)
        return note('Hatırlatmayı silmedim.');
      note(persist(items.filter(i=>i!==row))?'Hatırlatmayı sildim.':'Silme kaydedilemedi.');
    })().catch(()=>note('Silme işlemi doğrulanamadı.'));
    return 'Hatırlatmayı silmek için onay bekliyorum. '+label;
  }
  function ozelHatirlat(t) {
    const s=sade(t),f=F(s);
    if(!/\bhatirlat/.test(f)||/\b(?:onizle|onizleme|deneme modu)\b/.test(f))return null;
    const sil=s.match(/^(.+?)\s+hat[ıi]rlat(?:[ıi]c[ıi]s[ıi]n[ıi]|mas[ıi]n[ıi])\s+(?:iptal et|sil|kald[ıi]r)$/iu);
    if(sil){
      D.bekle=null;
      // Yalnız başlık veya yalnız saat için var olan liste, seçim ve geri alma yolları.
      const hedef=F(sil[1]);
      if(/^(?:saat\s*)?\d{1,2}[:. ]\d{2}(?:'?(?:de|da|te|ta|deki|daki|teki|taki))?$/.test(hedef)&&/hatirlatmasini/.test(f))return null;
      if(!/\d/.test(hedef)&&!/\b(?:bugun|yarin|obur gun|saat|sabah|aksam)\b/.test(hedef))return null;
      return iptalHatirlat(sil[1]);
    }
    if(/\bhatirlat(?:icisini|masini)\b.*\b(?:sil\w*|iptal|kaldir\w*)\b/.test(f)){
      D.bekle=null;return 'İptal isteği belirsiz. Kayıt değişmedi.';
    }
    const times=s.match(/(?<![\d.])\d{1,2}[:.]\d{2}(?!\d|\.\d)/g);
    if(!times||times.length<2)return null;
    D.bekle=null;
    const ask='Gün, saat ve başlığı tek tek belirtir misin? Kayıt eklemedim.';
    if(kilitli()||times.length!==2)return ask;
    const m=s.match(/^(?:bana\s+)?(bugün|yarın|öbür gün)?\s*(?:saat\s+)?(\d{1,2}[:.]\d{2})\s+(ve|ile|değil)\s+(?:(bugün|yarın|öbür gün)\s+)?(?:saat\s+)?(\d{1,2}[:.]\d{2})\s+(arasında\s+)?(.+?)\s+hatırlat$/iu);
    if(!m||/\b(?:sil|iptal|hatirlat\w*|degil|her gun)\b/.test(F(m[7])))return ask;
    const [,day='',a,op,day2,b,range,title]=m;
    const parse=(d,h)=>taslakZamani((d+' '+h.replace('.',':')).trim()).due;
    const first=parse(day,a),second=parse(day2||day,b);
    if(!second)return ask;
    if(F(op)==='degil'&&!range)return baslikKaydet(title,second);
    if(!first||first===second||[first,second].some(x=>!(new Date(x)>new Date(Date.now()))))return ask;
    if(range||F(op)==='ile'){
      if(first>second||first.slice(0,10)!==second.slice(0,10))return ask;
      D.bekle={t:Date.now(),soru:'hatirlat',ad:title,range:[first,second]};
      return first.slice(11)+' ile '+second.slice(11)+' arasında tam olarak saat kaçta hatırlatayım? Henüz kaydetmedim.';
    }
    const dates=[first,second].filter(x=>!window.jarvisAyniGorev?.(title,x));
    if(!dates.length)return 'İki hatırlatma da zaten kayıtlı.';
    if(!hatirlatGrubu(title,dates))return 'Hatırlatmaları kaydedemedim.';
    return dates.length+' yeni hatırlatma kaydettim. '+title+' · '+dates.map(x=>x.replace('T',' ')).join(' ve ');
  }
  function taslakSaat(s,due) {
    const m=s.match(/^(?:hayır[ ,]+)?(?:(bugün|yarın|öbür gün)\s+)?(?:saat(?:i)?\s+)?(\d{1,2}[:.]\d{2})(?:['’]?(?:de|te|da|ta))?(?:\s+(?:olsun|yap|olarak değiştir))?$/iu);
    return m&&taslakZamani((m[1]||due.slice(0,10))+' '+m[2].replace('.',':'));
  }
  function taslakAc(s) {
    D.bekle=null;
    if(s.hata)return '⏰ Kurmadım: '+s.hata;
    if(s.yok){
      D.bekle={t:Date.now(),soru:'hatirlat',ad:s.ad||''};
      return s.ad?'⏰ “'+s.ad+'” için hangi gün ve saat? Henüz kaydetmedim.':'⏰ Ne zaman, neyi hatırlatayım? Örnek: “yarın 11’de dişçi”.';
    }
    if(s.metin)return baslikKaydet(s.metin,s.due);
    D.bekle={t:Date.now(),soru:'hatirlatAd',due:s.due};
    return '⏰ HATIRLATMA · '+(typeof dueText==='function'?dueText(s.due):s.due.replace('T',' '))+' için neyi hatırlatayım? Henüz kaydetmedim.';
  }
  function baslikKaydet(s,due) {
      if (guest() || window.SaturnCore?.restricted?.()) return 'Kayıt eklemedim.';
      // Başlığı komut olarak yeniden yorumlama. Sadece beklenen tarih için kayıt aç.
      if (!(new Date(due).getTime()>Date.now())) return 'O saat geçti. Kayıt eklemedim.';
      const formatted = typeof dueText==='function'?dueText(due):due.replace('T',' ');
      if (window.jarvisAyniGorev?.(s,due)) return '⏰ HATIRLATMA · '+formatted+' için bu kayıt zaten var. İkinci kez kaydetmedim.';
      if(typeof saveItem!=='function' || saveItem({kind:'task',text:s,due})==null)
        return 'Kayıt yapılamadı. Depolama alanını kontrol edin.';
      return '⏰ Hatırlatma kuruldu: '+s+' · '+formatted;
  }

  /* ---------- beklenen cevap (eksik bilgi) ---------- */
  function cevapla(t, f) {
    const b = D.bekle; if (!b) return null; D.bekle = null; if (Date.now() - b.t > 90000 || !f || /^(vazgec\w*|bosver|iptal|hayir|yok|gerek yok|tamam|sagol\w*)$/.test(f)) return /^(vazgec\w*|bosver|iptal|gerek yok)$/.test(f) ? '👍 Tamam.' : null;
    if (f.split(' ').length > 14) return null; const s = sade(t);
    if (b.soru === 'arastir' || b.soru === 'rota') {
      if (/^(dur|sus|kes|iptal et|devam et|vazgectim|kapat|sil|geri al|yeter|bos ver)$/.test(f) ||
          (/\b(ac|acar misin|oynat|baslat|kapat|gonder|sil|hatirlat|ekle|kaydet|iptal et|arastir|saat kac|hava nasil)$/.test(f) || /\b(bul|bulur musun|bulsana|buluver|ara|arar misin|listele|oner|onersene|tavsiye et|hazirla|olustur|yaz|kontrol et|denetle|tara|hesapla|hatirla|raporla|calistir|uygula|tamamla)$/.test(f) || /^(not (al|tut|et|yaz|dus)|gorev ekle)(?:[,:\s]|$)/.test(f)) ||
          window.jarvisYurut?.plan?.(t) || window.jarvisIstek?.sec?.(t) || tam(t)) return null;
      if (b.soru === 'arastir' && (window.jarvisYurut?.hassas?.(s) || window.jarvisNet?.hastaVar?.(s))) return 'Kişisel bilgi içeren sorguyu dışarı göndermedim.';
    }
    if (b.soru === 'arastir') return cal(`araştır: ${s}`); if (b.soru === 'rota') return cal(`${s.replace(/['’]?(?:ya|ye|a|e)$/i, m => /['’]/.test(m) ? '' : m)} yol tarifi`);
    if (b.soru === 'hatirlat') {
      if (/^(?:iptal et|bos ver|istemiyorum|hatirlatma|yapma|vazgectim|kaydetme)$/.test(f))return 'Hatırlatma taslağını kapattım. Kayıt eklemedim.';
      if(b.range&&!/hatirlat/.test(f)){
        const [lo,hi]=b.range,z=taslakSaat(s,lo);
        if(z?.due&&z.due>=lo&&z.due<=hi)return baslikKaydet(b.ad,z.due);
        if(/\d[:.]\d/.test(s)){D.bekle=b;return 'Aralık içinde bir saat seç. Henüz kaydetmedim.';}
        return null;
      }
      if (_deneme(t) || ACRE.test(f) || /\b(?:kac|goster|sil|iptal|hatirlat\w*)\b/.test(f) || tam(t))return null;
      const z=taslakZamani(s);
      if(z.yok && (!z.ad || b.ad || URET.test(f) || BUL.test(f) || window.jarvisYurut?.plan?.(t) || window.jarvisIstek?.sec?.(t)))return null;
      if(z.due && !z.metin && b.ad)z.metin=b.ad;
      return taslakAc(z);
    }
    if (b.soru === 'hatirlatAd') {
      if (!b.due || !s || /^(?:iptal et|bos ver|istemiyorum|hatirlatma|yapma|vazgectim|kaydetme)$/.test(f))
        return 'Hatırlatma taslağını kapattım. Kayıt eklemedim.';
      const yeni=taslakSaat(s,b.due);
      if(yeni?.due)return taslakAc({due:yeni.due});
      if(yeni||(/\d[:.]\d{2}/.test(s)&&!/hatirlat/.test(f))){D.bekle=b;return 'Saati doğrulayamadım. Kayıt eklemedim.';}
      if (_deneme(t) || ACRE.test(f) || /\b(kac|nasil|nedir|goster|dur|devam|iptal|kaldir|sil|hatirlat|kaydetme)\b/.test(f) ||
          window.jarvisYurut?.plan?.(t) || window.jarvisIstek?.sec?.(t) || tam(t)) return null;
      return baslikKaydet(s,b.due);
    }
    return null;
  }
  /* bilgi sorusu (“rüzgâr nasıl oluşur”, “altın nasıl çıkarılır”): içinde komut sözcüğü geçse de iş değil, sorudur → yapay zekâ cevaplar */
  const BILGI = f => (/\bnasil (olus\w*|yagar|calis\w*|\w+(?:il|in|ul|un)[iu]r)\b|\b(neden|niye) (?!acilm|calism|cevap|konusm|duym)\w+|\bne (demek|ise yarar)\b|\b(nasil|neden)\b.*\b(anlat\w*|acikla\w*)$/.test(f) && !/^(\w+ )?(\w+ )?hava nasil/.test(f)) && !/\b(ac|acar misin|goster|bul|arastir|izlet|oynat|dinlet|yansit|listele|oner)$|bul(ur musun|sana)$/.test(f);
  const ANLATI = f => /(?:iyorum|iyoruz|iyor|iyorlar|uyor|uyorum|erim|arim|irim|urum|orum|mem|mam|mis|mus|di|du|ti|tu|dim|dum|tim|tum|dik|duk|mistim|zor is|zor|ya|degil|kotuydu|guzeldi)$/.test(f) && !/\b(istiyor\w*|cekiyor|neydi|neymis|kimdi|ne|neler|ne kadar|kim\w*|kac|nasil|nere\w*|hangi|mi|mu|konustuk|unutma|unuttum|acil|mesaj)\b|\d|^not (tut|et|yaz|dus)\b/.test(f);
  const _deneme = t => K.some(r => { try { return !!r.t(F(sade(t)), t); } catch { return false; } });

  /* ---------- ses onarımı: YALNIZ sesli sözde, YALNIZ söylenen hâliyle hiçbir iş bulunamadıysa ve düzeltilmiş hâli gerçek bir komutsa ----------
     Tablo tahmin değil: 28 Ara 2026’da 366 Türkçe kaydın Whisper yazımından çıkarıldı (bul→bu, kıs→kız, km→keme, say→sar…). */
  const SON = [[/^(bu|bula|buğ)$/, 'bul'], [/^(ağaç|arch|watch|aş|açtı)$/, 'aç'], [/^(çağ|çaldı|çar)$/, 'çal'], [/^(kız|kis)$/, 'kıs'], [/^(sar|sahip)$/, 'say'], [/^gösterdi$/, 'göster'], [/^patlar$/, 'patlat'], [/^yas$/, 'yaz'], [/^söyledi$/, 'söyle'], [/^baktı$/, 'bak'], [/^yorumlar$/, 'yorumla']];
  const IC = [[/\bkaç\s*k[ea]m[ea]l?(?!\p{L})|(?<!\p{L})kack[ea]\p{L}*/giu, 'kaç km'], [/(?<!\p{L})kar[ea]\s?kök/giu, 'karekök'], [/(?<!\p{L})va\p{L}{0,4}\s?sa\s?p[ıi]?\s?tan(?!\p{L})/giu, 'WhatsApp’tan'], [/(?<=(?:aç|çal|bul|göster))\s+sana$/iu, 'sana'], [/(?<!\p{L})belges[iı](?:['’]?l[iı]|\s+de)(?=\s)/giu, 'belgeseli'], [/^elinde anneler/iu, 'elinden neler'], [/(?<!\p{L})şemsi['’]y[ei](?!\p{L})/giu, 'şemsiye'], [/(?<=\p{L}k)[uı]\s?m([uı])(?=\s|$)/giu, ' m$1'], [/^sistan(?=\s)/iu, 'sistem'], [/(?<!\p{L})gog+l\p{L}{0,3}['’]?\p{L}{0,3}(?!\p{L})/giu, 'Google'], [/(?<!\p{L})fahr[ea]n\p{L}*/giu, 'fahrenheit'], [/(?<!\p{L})yoğ?u?r?t\s?t[uü]b\p{L}*(?:['’]\p{L}+)?/giu, 'YouTube'], [/(?<!\p{L})hep seni(?!\p{L})/giu, 'hepsini'], [/(?<!\p{L})mere(?=\s+yorumla)/giu, 'MR'], [/(?<!\p{L})fki(?!\p{L})/giu, 'vki'], [/(?<!\p{L})dinik(?!\p{L})/giu, 'klinik'], [/(?<!\p{L})(?:satrim|satrin|saturan)(?=\s)/giu, 'Satürn'], [/(?<!\p{L})arısı(?=\s+kaç)/giu, 'arası'], [/^sorun günü$/iu, 'sorun günlüğü'], [/(?<!\p{L})andev/giu, 'randev'], [/(?<=randevu\s)var$/iu, 'ver']];
  function onar(t) {
    let s = String(t || '').trim().replace(/[.!?]+$/, ''); for (const [k, y] of IC) s = s.replace(k, y); s = s.replace(/,(?=\s*\p{L}+,?\s+kaç km)/giu, '').replace(/,\s*(?=kaç km)/giu, ' ');
    const L = s.split(/\s+/); if (L.length > 1) { const w = L.at(-1).toLocaleLowerCase('tr-TR'), e = SON.find(([k]) => k.test(w)); if (e) { L[L.length - 1] = e[1]; s = L.join(' '); } } return s;
  }
  /* ---------- öğretilen sözler: “X dediğimde Y”, “hayır, Y demek istedim” (yalnız bu cihazda; en çok 100) ---------- */
  const ogr = () => { const o = store.get('merkez.ogrenilen', null); return o && typeof o === 'object' ? o : {}; }, ogrYaz = o => { const k = Object.keys(o); for (const x of k.slice(0, Math.max(0, k.length - 100))) delete o[x]; store.set('merkez.ogrenilen', o); };
  const RISK = /\b(sil|gonder|sifirla|onayliyorum|kaldir|ode|havale)\w*\b/;
  function ogret(t, f) {
    let m = t.match(/^\s*(?:ben\s+)?[“"']?(.{2,60}?)[”"']?\s+(?:dediğimde|deyince|dersem)\s*[,:]?\s+(.{2,120}?)\s*[.!]*$/iu);
    if (m && !/\b(ne|neden|niye|kim|nasil)\b/.test(F(m[1])) && !/(mi|mu|yor|miyor)$/.test(f)) { if (RISK.test(F(m[2]))) return '🔒 Silme, gönderme ve ödeme işlerini kısayola bağlamıyorum; bunları her seferinde açıkça söylemen gerekir.'; const k = F(sade(m[1])), y = m[2].replace(/\s+yap$/i, ''); if (k.length < 2 || k === F(y)) return null; const o = ogr(); delete o[k]; o[k] = y; ogrYaz(o); return `🎓 Öğrendim: “${m[1].trim()}” dediğinde “${y}” yapacağım.`; }
    if ((m = t.match(/^\s*(?:hayır|yok|yanlış|öyle değil|onu demedim)[\s,.]+(?:onu demedim[\s,.]+)?(.{2,120}?)\s+(?:demek istedim|demek istemiştim|dedim)\s*[.!]*$/iu))) { const son = sonSozler()[0], r = ana(m[1]); if (!r || /^🤔/.test(String(r))) return null; if (son && !RISK.test(F(m[1])) && F(sade(son)) !== F(m[1])) { const o = ogr(), k = F(sade(son)); delete o[k]; o[k] = m[1]; ogrYaz(o); } return r; }
    if ((m = t.match(/^\s*öğrettiğimi unut\s*:?\s*(.{2,60})$/iu))) { const o = ogr(), k = F(sade(m[1])); if (!(k in o)) return `“${m[1]}” diye öğrettiğin bir söz yok.`; delete o[k]; ogrYaz(o); return `🧽 “${m[1]}” sözünü unuttum.`; }
    if (/^(ogrettiklerim|ogrettigim sozler|ogrettiklerimi goster)$/.test(f)) { const L = Object.entries(ogr()); return L.length ? '🎓 ÖĞRETTİKLERİN\n' + L.map(([a, b]) => `• ${a} → ${b}`).join('\n') : 'Henüz öğrettiğin bir söz yok. Örnek: “mola dediğimde müzik çal”.'; }
    return null;
  }
  let sesli = false;

  /* ---------- karar ve yürütme ---------- */
  let ic = 0; const cal = c => { ic++; try { const r = _lc(c); return r && !/^🤔/.test(String(r)) ? r : null; } finally { ic--; } };
  function karar(r, s) { return { intent: r.id, entities: Object.fromEntries(Object.entries(s).filter(([, v]) => v !== '' && v != null)), context: r.baglam ? { liste: D.liste?.L?.length || 0, oynatici: kisa(oynatici()?.title || '', 40) } : {}, selected_tool: r.arac, arguments: {}, missing_information: [], requires_confirmation: false, expected_result: r.bekl }; }
  function uygula(r, s, t) {
    const n = karar(r, s); let out = null; const c = r.k?.(s); if (r.is) out = r.is(s, t); if (out == null && c) { n.arguments = { komut: c }; out = cal(c); }
    if (D.bekle && r.eksik) n.missing_information = [r.eksik]; if (out == null || out === '') { n.selected_tool = ''; n.hata = 'araç yok ya da komut kabul edilmedi'; D.son = n; try { window.jarvisIz?.niyet?.(n, false); } catch {} return null; } /* gerçek araç şemasıyla doğrulanamadı → eski akış */
    D.son = n; try { window.jarvisIz?.niyet?.(n, true); } catch {} return out;
  }
  function dugmeYol(f) { const x = f.split(' ').length <= 8 && dugmeBul(f), g = !x && gecBul(f); if (!x && !g) return null; const y = x ? dugmeBas(x) : gecBas(g); if (y) { D.son = { intent: 'arayuz.dugme', selected_tool: 'arayüz', missing_information: [], context: {} }; try { window.jarvisIz?.niyet?.(D.son, true); } catch {} } return y; }
  function dene(t, f, once) { for (const r of K) { if (!!r.once !== once) continue; let s = null; try { s = r.t(f, t); } catch { s = null; } if (s) { const o = uygula(r, s, t); if (o != null) return o; } } return null; }
  const _lc = localCommand;
  const denk = y => { const t = yazim(y), f = F(sade(t)); return dene(t, f, true) ?? dene(t, f, false) ?? dugmeYol(f); };
  const ana = t0 => {
    if (ic || guest() || !t0 || String(t0).length > 220 || /\n/.test(String(t0))) return _lc(t0);
    const t = yazim(String(t0)), f = F(sade(t)); if (!f) return _lc(t0);
    if (/^(dur|sus|kes|yeter|iptal|iptal et|vazgectim|kapat|bunu kapat|videoyu kapat|videoyu durdur)$/.test(f)) videoIptal();
    if (/\b(?:arastirma|arastirma yapma|arama yapma|acma|oynatma|izletme|baslatma)$/.test(f) && /\b(internetten|internette|youtube|belgesel\w*|video\w*)\b/.test(f) && !/^(internetten|internette) arastirma$/.test(f)) {
      D.bekle = null; videoIptal(); return '👍 Tamam, yapmıyorum.';
    }
    { const c = cevapla(t, f); if (c) return c; } { const o = ogret(t, f); if (o) return o; const y = ogr()[f]; if (y && F(y) !== f) { const r = cal(y) || (ic === 0 ? denk(y) : null); if (r) return r; } }
const anlati = ANLATI(f) && !tam(t); /* “dün video izledim”, “müzik dinlemeyi severim” anlatıdır, istek değil */
    if (anlati && /\b(video|muzik|haber|belgesel)\w*\b/.test(f) && f.split(' ').length >= 3) return null;
    if (window.jarvisYurut?.plan?.(t0) || window.jarvisIstek?.sec?.(t0)) return _lc(t0); /* 56.0.5 istek ve 56.1 yönet modüllerinin açıkça tanıdığı söz onun işidir */
    if (BILGI(f)) return /\b(video|muzik|haber|belgesel)\w*\b/.test(f) ? null : _lc(t0);
    if (!anlati) { const o = dene(t, f, true); if (o != null) return o; }
    if (!/ /.test(f) && tam(t)) { const y = dugmeYol(f); if (y) return y; } /* tek sözcüklük düğme adı (“gelişmeyenler”) benzer komuta çevrilmez */
    const r = _lc(t0); if (r && !/^🤔/.test(String(r))) return r; /* eski kesin komutlar düğme adından önce gelir (“sohbeti temizle”, “egzersiz programı hazırla”) */ if (anlati) return r;
    const o = dene(t, f, false); if (o != null) return o;
    { const y = dugmeYol(f); if (y) return y; }
    const s = sade(t); if (F(s) !== F(t0) && s.length > 2) { const r2 = cal(s); if (r2) return r2; }
    return r;
  };
  /* “▶ Oynatılıyor.” yalnız emrin verildiğini gösterir: 2,5 sn sonra sürenin gerçekten ilerlediği ölçülür, ilerlemiyorsa düzeltilir */
  function oynadiMi() {
    const w = oynatici(); if (!w) return; const an = () => { try { return w.video ? w.video.currentTime : w.yt?.getCurrentTime?.() ?? null; } catch { return null; } }, a = an(), g = window.jarvisGec?.al?.();
    setTimeout(() => { const b = an(); let st = -1; try { st = w.video ? (w.video.paused ? 2 : 1) : w.yt?.getPlayerState?.(); } catch {} if (w.closed || (b != null && b > (a || 0)) || st === 3) return; window.jarvisGec?.bas?.(g); bubble('ai', st === 2 && b > 0 ? '⏸ Video duraklatılmış görünüyor.' : '⚠ Oynatma komutunu verdim ama video ilerlemiyor. “Diğerini aç” de ya da oynatıcıya bir kez dokun.'); }, 2500);
  }
  localCommand = t0 => {
    const r = (!ic && window.SaturnCore?.route?.(t0)) || ana(t0); if (/^(?:▶|🎬|🎵|⏯)/u.test(String(r?.text || r || ''))) window.jarvisMedyaKomut = Date.now();
    if (/^▶ Oynatılıyor\.?$/.test(String(r?.text || r || ''))) oynadiMi(); if (!sesli || ic || guest() || (r && !/^🤔/.test(String(r)))) return r;
    const s = onar(t0); if (F(s) === F(t0) || /\b(sil|gonder|sifirla|onayliyorum|kaldir|ode)\w*\b/.test(F(s))) return r;
    sesli = false; try { const x = ana(s); if (x && !/^🤔/.test(String(x))) { if (D.son) D.son.ses_onarimi = s; return x; } } finally { sesli = true; } return r;
  };

  /* ---------- CANLI: aynı motor. Dönüş: null = model cevaplasın ---------- */
  function canli(t) { window.jarvisAracTuru?.();
    const onceki = sesli;
    try { sesli = true;
    const s = String(t || '').trim(); if (!s || s.length > 220) return null; window.jarvisCurText = s; window.__lastUserMsg = Date.now(); let r = null; try { r = window.jarvisYerelCoz(s).local; } catch (e) { try { window.jarvisSorun?.yaz('canlı komut', e.message); } catch {} return null; }
    if (!r || /^🤔/.test(String(r))) return null; return typeof r === 'string' ? r : r.text || null;
    } finally { sesli = onceki; }
  }

  /* ---------- YETENEK SİCİLİ (gerçek koddan; durum bu cihazda ölçülür) ---------- */
  const getKey = () => { try { return JSON.parse(localStorage.getItem('jarvisapp.key') || '""'); } catch { return ''; } };
  const DURUM = { ACTIVE: 'ön koşullar uygun, işlem doğrulanmadı', DISCONNECTED: 'bağlantı kopuk', MISSING_PERMISSION: 'izin eksik', NOT_CONFIGURED: 'kurulmamış', BROKEN: 'bozuk', UNSUPPORTED: 'bu cihaz desteklemiyor', UNIMPLEMENTED: 'henüz yapılmamış' };
  const ios = () => /iphone|ipad/i.test(navigator.userAgent), izin = async n => { try { return (await navigator.permissions.query({ name: n })).state; } catch { return 'bilinmiyor'; } };
  const ANA = [
    { id: 'ses.dinle', ad: 'Sesle komut', fn: 'recorder / voiceSession', cihaz: 'hepsi', ornek: ['mikrofonu aç', 'beni duyuyor musun'], dogrula: 'yazıya çevrilen söz', yedek: 'yazarak komut', d: async () => { if (!navigator.mediaDevices?.getUserMedia && !window.SpeechRecognition && !window.webkitSpeechRecognition) return ['UNSUPPORTED','ses girişi bulunamadı']; const s = await izin('microphone'); return s === 'denied' ? ['MISSING_PERMISSION', 'mikrofon izni kapalı'] : ['ACTIVE', s === 'granted' ? '' : 'ilk dokunuşta izin istenir']; } },
    { id: 'ses.canli', ad: 'CANLI sohbet', fn: 'jarvisLive.start', cihaz: 'hepsi', ornek: ['canlı modu aç'], dogrula: 'sunucu kurulum onayı', yedek: 'klasik dinleme', d: () => !getKey() ? ['NOT_CONFIGURED', 'Gemini anahtarı yok'] : navigator.onLine === false ? ['DISCONNECTED', 'internet yok'] : ['ACTIVE', ''] },
    { id: 'yapayzeka', ad: 'Yapay zekâ cevabı', fn: 'think', cihaz: 'hepsi', ornek: ['bel fıtığı nedir'], dogrula: 'modelden gelen dolu cevap', yedek: 'yedek beyin + yerel komutlar', d: () => { const y = (window.jarvisSesAgi?.T?.ev || []).filter(e => e.k === 'yz').at(-1); return !getKey() ? ['NOT_CONFIGURED', 'anahtar yok; yedek beyin denenir'] : navigator.onLine === false ? ['DISCONNECTED', 'internet yok'] : y && y.st === 429 ? ['DISCONNECTED', 'son istekte kota doluydu'] : y && !(y.st >= 200 && y.st < 300) ? ['BROKEN', 'son istek başarısız: ' + (y.st || y.hata)] : ['ACTIVE', y ? 'son istek başarılı' : 'bu oturumda henüz denenmedi']; } },
    { id: 'medya', ad: 'YouTube, müzik, film', fn: 'jarvisMedya / jarvisSinema', cihaz: 'hepsi', ornek: ['uzay belgeseli bul', 'Tarkan çal'], dogrula: 'sürenin ilerlemesi', yedek: 'bağlantıyla YouTube uygulaması', d: () => navigator.onLine === false ? ['DISCONNECTED', 'internet yok'] : ['ACTIVE', ''] },
    { id: 'arastir', ad: 'İnternet araştırması', fn: 'jarvisWebResearch.run', cihaz: 'hepsi', ornek: ['omuz sıkışması araştır'], dogrula: 'kaynak bağlantıları', yedek: 'Google araması', d: () => navigator.onLine === false ? ['DISCONNECTED', 'internet yok'] : getKey() ? ['ACTIVE', ''] : ['NOT_CONFIGURED', 'özet için anahtar gerekir'] },
    { id: 'hatirlat', ad: 'Hatırlatma, görev, randevu', fn: 'saveItem', cihaz: 'hepsi', ornek: ['yarın 11’de dişçiyi hatırlat'], dogrula: 'kaydın listede olması', yedek: 'telefon takvimi', d: () => typeof Notification === 'undefined' || Notification.permission === 'denied' ? ['MISSING_PERMISSION', 'kaydeder; bildirim izni kapalı'] : ['ACTIVE', 'Satürn açıkken çalar'] },
    { id: 'harita', ad: 'Harita ve yol tarifi', fn: 'jarvisHarita', cihaz: 'hepsi', ornek: ['Mardin’e yol tarifi'], dogrula: 'haritanın açılması', yedek: 'Google/Apple Haritalar', d: async () => navigator.onLine === false ? ['DISCONNECTED', 'internet yok'] : (await izin('geolocation')) === 'denied' ? ['MISSING_PERMISSION', 'konum izni kapalı; yer adıyla çalışır'] : ['ACTIVE', ''] },
    { id: 'kamera', ad: 'Kamera', fn: 'getUserMedia', cihaz: 'hepsi', ornek: ['kamerayı aç'], dogrula: 'görüntü akışı', yedek: 'fotoğraf seçme', d: async () => !navigator.mediaDevices?.getUserMedia ? ['UNSUPPORTED', ''] : (await izin('camera')) === 'denied' ? ['MISSING_PERMISSION', 'kamera izni kapalı'] : ['ACTIVE', ''] },
    { id: 'pc', ad: 'Bilgisayar kontrolü', fn: 'pcCall', cihaz: 'Windows + yardımcı', ornek: ['bilgisayarda filmi durdur'], dogrula: 'yardımcının ölçtüğü sonuç', yedek: 'yok', d: () => { try { return pcLocal ? ['ACTIVE', 'yardımcı ' + (pcLocal.version || 'bağlı')] : ['NOT_CONFIGURED', 'yardımcı bu cihazdan görünmüyor']; } catch { return ['NOT_CONFIGURED', '']; } } },
    { id: 'ev', ad: 'Akıllı ev', fn: 'jarvisYetenek.haDo', cihaz: 'hepsi', ornek: ['salon ışığını aç'], dogrula: 'cihaz durumunun değişmesi', yedek: 'yok', d: () => { try { return store.get('yetenek.ha', null) || (typeof opt === 'function' && opt('haUrl')) ? ['ACTIVE', ''] : ['NOT_CONFIGURED', 'Home Assistant bağlı değil']; } catch { return ['NOT_CONFIGURED', '']; } } },
    { id: 'whatsapp', ad: 'WhatsApp mesajı', fn: 'whatsapp bağlantısı', cihaz: 'hepsi', ornek: ['Ahmet’e WhatsApp’tan geç kalacağım yaz'], dogrula: 'göndermeyi sen yaparsın', yedek: 'SMS', d: () => ['ACTIVE', 'mesajı hazırlar; göndere sen basarsın'] },
    { id: 'mesaj.oku', ad: 'Gelen mesajları okuma', fn: 'köprü 2', cihaz: 'hepsi', ornek: ['mesajlarımı oku'], dogrula: 'gelen kutusu', yedek: 'uygulamayı açma', d: () => (store.get('k2wa', []) || []).length ? ['ACTIVE', ''] : ['NOT_CONFIGURED', 'mesaj köprüsü kurulmamış'] },
    { id: 'pil', ad: 'Pil ve şarj bilgisi', fn: 'getBattery', cihaz: 'Chrome/Edge', ornek: ['pil yüzde kaç'], dogrula: 'okunan yüzde', yedek: 'iPhone Kestirmeler', d: () => navigator.getBattery ? ['ACTIVE', ''] : ['UNSUPPORTED', 'iPhone web uygulamasına vermiyor'] },
    { id: 'arkaplan', ad: 'Uygulama kapalıyken dinleme', fn: '—', cihaz: 'yok', ornek: [], dogrula: '—', yedek: 'Siri Kestirmesi', d: () => ios() ? ['UNSUPPORTED', 'iPhone web uygulamasına izin vermiyor'] : ['UNIMPLEMENTED', 'bilgisayarda yardımcının uyandırması var'] }
  ];
  async function yetenekler() { const R = []; for (const x of ANA) { let d = ['BROKEN', '']; try { d = await x.d(); } catch (e) { d = ['BROKEN', e.message]; } R.push({ ...x, durum: d[0], not: d[1] }); } return R; }
  function sayilar() { let k = 0, a = 0; try { k = window.jarvisKomutlar.KAT.length; } catch {} try { a = Object.keys(TOOLS).length; } catch {} return { komut: k, arac: a, niyet: K.length }; }
  function yetenekOzet() { return later(async () => { const L = await yetenekler(), n = sayilar(), s = { ACTIVE: '🟡', MISSING_PERMISSION: '🟡', NOT_CONFIGURED: '🟡', DISCONNECTED: '🟠', BROKEN: '🔴', UNSUPPORTED: '⚪', UNIMPLEMENTED: '⚪' }; return `🧭 NELER YAPABİLİYORUM (bu cihazda şu an)\n${L.map(x => `${s[x.durum]} ${x.ad}: ${DURUM[x.durum]}${x.not ? ' (' + x.not + ')' : ''}${x.durum === 'ACTIVE' && x.ornek[0] ? ` · “${x.ornek[0]}”` : ''}`).join('\n')}\n\nToplam ${n.komut.toLocaleString('tr-TR')} hazır komut ve ${n.arac} araç yüklü. Kalıp ezberlemen gerekmez, kendi cümlenle söyle.`; }, '🧭 Yeteneklerimi bu cihazda denetliyorum…'); }

  /* yapay zekâya da aynı bağlam: “bu/diğeri” ne demek bilsin */
  try { const _i = instructions; instructions = v => { const s = _i(v); if (guest()) return s; const w = oynatici(), e = [D.liste && Date.now() - D.liste.t < 40 * 6e4 ? `Son video listesi: ${D.liste.L.slice(0, 3).map((x, i) => `${i + 1}) ${kisa(x.title, 50)}`).join(' ')}` : '', w ? `Açık oynatıcı: ${kisa(w.title, 60)}` : ''].filter(Boolean); return e.length ? s + '\nGÜNCEL BAĞLAM: ' + e.join('. ') + '.' : s; }; } catch {}
  window.jarvisMerkez = { ozelHatirlat, videoIptal, kip(v, fn) {
    const onceki = sesli; try { sesli = !!v; return fn(); } finally { sesli = onceki; }
  }, onar, sesli: v => { sesli = !!v; }, tam, gecBul, dugmeler, dugmeBul, TEHLIKE, DOSYA, K, D, canli, yazim, sade, konu, F, zamanAl, yetenekler, sayilar, DURUM, coz: t => { const f = F(sade(yazim(t))); for (const o of [true, false]) for (const r of K) if (!!r.once === o) { let s = null; try { s = r.t(f, yazim(t)); } catch {} if (s) return { ...karar(r, s), arguments: { komut: r.k?.(s) || '' } }; } return null; } };
})();
