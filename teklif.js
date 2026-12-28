'use strict';
/* SATÜRN 52.54 — TEKLİF MOTORU (Beyhan 16.12: “içinde var olan her özelliği kendisi bana sorarak kullanmalı, ben uygun dersem kullansın”)
 *  SATÜRN durumu fark eder → SORAR (sesli + sade ekranda şeffaf cam kart) → “uygun / evet / olur / tamam” dersen ya da dokunursan VAR OLAN komutu çalıştırır.
 *  “hayır / şimdi değil / sonra” → bırakır; “bunu önerme” → o türü bir daha sormaz. Yeni özellik kurmaz, mevcut komutları çağırır.
 *  Ne zaman sorar:
 *   1 KONUŞMADAN: sen “dizim ağrıyor”, “bitcoin”, “deprem”, “yıldızlar” gibi bir şeyden söz edince, cevap bittikten sonra ilgili özelliği önerir.
 *   2 GÜNÜN SAATİNE GÖRE: sabah klinik brifing, piyasa açılışı, öğle gündemi, akşam ajanda, gece gökyüzü (her biri günde en çok bir kez).
 *   3 KEŞİF: hiç önermediği bir özelliği günde en çok bir kez tanıtır.
 *   4 PROAKTİF KARTLAR (proaktif.js: kasa eksiği, ev programı…): kartın ana işini de sesli sorar.
 *  Sınırlar: konuşma/dinleme/seslendirme sürerken sormaz; 22:00–08:00 sessiz (gece gökyüzü 22:00’ye kadar); günde en çok 8; iki soru arası en az 15 dk
 *  (konuşmaya bağlı öneri hariç); son 10 dk’da hiç etkileşim yoksa (telefon masada) sormaz. Reddettiğin tür seyrekleşir, kabul ettiğin sıklaşır.
 *  ASLA önermez: mesaj gönderme, arama, satın alma, ekran/ortam dinleme gibi izinli işler (onlar yalnız sen istersen).
 *  Komutlar: “önerileri kapat / aç”, “öneri durumu”, “öneri seviyesi az / normal / çok”. */
(() => {
  const S = { get: (k, d) => store.get('teklif.' + k, d ?? null), set: (k, v) => store.set('teklif.' + k, v) };
  const guest = () => !!window.jarvisUltra?.guest?.();
  const F = s => (typeof fold === 'function' ? fold(String(s || '')) : String(s || '').toLowerCase()).trim();
  const NOW = () => Date.now(), MIN = 60000;
  const gun = () => new Date(NOW() + 3 * 3600e3).toISOString().slice(0, 10);
  const saat = () => new Date().getHours() + new Date().getMinutes() / 60;
  const acik = () => S.get('acik', true) && !guest();
  const SEVIYE = { az: 3, normal: 8, cok: 14 }, gunluk = () => SEVIYE[S.get('seviye', 'normal')] || 8;

  /* ---------- 1) konuşmadan doğan öneriler ---------- */
  const KONU = [
    { id: 'anatomi', re: /\b(diz|bel|boyun|omuz|kalca|ayak bilegi|bilek|dirsek|sirt|kas|eklem|tendon|fitik|menisk|skolyoz)\w*/, soru: 'İstersen 3B anatomiyi açıp ilgili bölgeyi göstereyim, uygun mu?', cmd: 'anatomiyi aç', g: 'jarvisAnatomi' },
    { id: 'btc', re: /\b(bitcoin|btc|kripto|ethereum|eth\b|coin)/, soru: 'Bitcoin’in anlık fiyatına bakayım mı?', cmd: 'bitcoin kaç' },
    { id: 'altin', re: /\b(altin|gram altin|ceyrek)/, soru: 'Güncel altın fiyatlarını getireyim mi?', cmd: 'altın fiyatı' },
    { id: 'piyasa', re: /\b(dolar|euro|borsa|piyasa|bist|faiz|enflasyon)/, soru: 'Kısa bir piyasa özeti çıkarayım mı?', cmd: 'piyasa özeti' },
    { id: 'deprem', re: /\b(deprem|sallandi|sarsinti|zelzele)/, soru: 'Son depremleri listeleyeyim mi?', cmd: 'son depremler' },
    { id: 'hava', re: /\b(hava|yagmur|kar yag|firtina|sicak|soguk|sicaklik)/, soru: 'Hava durumuna bakayım mı?', cmd: 'hava durumu' },
    { id: 'gok', re: /\b(yildiz|gokyuzu|gezegen|dolunay|ay tutul|gunes tutul|meteor|takimyildiz)/, soru: 'Bu gece gökyüzünde neler olduğunu göstereyim mi?', cmd: 'gözlemevi', g: 'jarvisGok' },
    { id: 'uydu', re: /\b(uydu|uzay istasyonu|iss\b|starlink|yorunge)/, soru: 'Uyduları canlı yörüngede göstereyim mi?', cmd: 'uyduları göster', g: 'jarvisGozcu' },
    { id: 'gundem', re: /\b(haber|gundem|ne oldu|son dakika)/, soru: 'Gündemi kısaca özetleyeyim mi?', cmd: 'gündem' },
    { id: 'ajanda', re: /\b(randevu|toplanti|ajanda|takvim|yarin ne var)/, soru: 'Ajandana bakalım mı?', cmd: 'ajanda' },
    { id: 'tani', re: /\b(bu ne|ne bu|hangi hayvan|hangi bitki|tanir misin|barkod|plaka)/, soru: 'Kamerayı açıp tanıyayım mı?', cmd: 'bunu tanı', g: 'jarvisTani' },
    { id: 'sarki', re: /\b(sarki|bu ne sarkisi|hangi sarki|sarkici)/, soru: 'Çalan şarkıyı dinleyip tanıyayım mı?', cmd: 'bu şarkı ne', g: 'jarvisSarki' },
    { id: 'muzik', re: /\b(stres|rahatla|sikildim|uyuyamiyorum|odaklan|yorgunum|bunaldim)/, soru: 'Arka planda sakin bir lo-fi müzik açayım mı?', cmd: 'lo-fi müzik aç', g: 'jarvisMedya' },
    { id: 'harita', re: /\b(nerede|yol tarifi|nasil giderim|konumum|harita)/, soru: 'Haritayı açayım mı?', cmd: 'harita', g: 'jarvisHarita' },
    { id: 'kamera', re: /\b(mobese|kamera|canli yayin|tanrinin gozu)/, soru: 'Tanrının Gözü’nü açıp çevredeki açık kameraları göstereyim mi?', cmd: 'tanrının gözü', g: 'jarvisGozcu' }
  ];
  /* zaten o işi isteyen cümleye öneri yapılmaz (“bitcoin kaç” → cevap zaten geldi) */
  const ISTEK = /\b(ac|goster|kac|ne kadar|bak|getir|listele|oku|cal|baslat|soyle|nedir|tani)\b/;

  /* ---------- 2) günün saatine göre ---------- */
  const SAAT = [
    { id: 'sabah', bas: 8, son: 11, soru: 'Günaydın Beyhan Bey. Günün klinik brifingini okuyayım mı?', cmd: 'klinik' },
    { id: 'piyasaAcilis', bas: 10, son: 12.5, hafta: true, soru: 'Piyasalar açıldı. Kısa bir özet ister misiniz?', cmd: 'piyasa özeti' },
    { id: 'ogle', bas: 12.5, son: 14.5, soru: 'Öğle gündemini kısaca özetleyeyim mi?', cmd: 'gündem' },
    { id: 'aksam', bas: 18.5, son: 21, soru: 'Yarının ajandasına birlikte bakalım mı?', cmd: 'ajanda' },
    { id: 'gece', bas: 20, son: 22, soru: 'Bu gece gökyüzünde neler var, göstereyim mi?', cmd: 'gözlemevi', g: 'jarvisGok' }
  ];

  /* ---------- 3) keşif: modül kataloğundan, izinli/riskli olanlar hariç ---------- */
  const YASAK = /aramayi ac|sohbeti dinle|ekran hafizasini ac|yedek beyni ac/;
  const kesifListe = () => (window.jarvisKarsilama?.GRUP || []).flatMap(([, L]) => L).filter(([, ad, cmd, g, tur]) => typeof cmd === 'string' && !cmd.startsWith('__') && !tur && !YASAK.test(F(cmd)) && (!g || window[g])).map(([, ad, cmd]) => ({ id: 'kesif:' + F(cmd), soru: `Henüz “${ad}” özelliğini birlikte kullanmadık. Şimdi göstereyim mi?`, cmd }));

  /* ---------- öğrenme ---------- */
  const skor = id => { const s = S.get('skor', {})[id.split(':')[0]] || { a: 1, r: 1 }; return s.a / (s.a + s.r); };
  const ogren = (id, ok) => { const all = S.get('skor', {}), k = id.split(':')[0], s = all[k] || { a: 1, r: 1 }; ok ? s.a++ : s.r++; all[k] = s; S.set('skor', all); };
  const sustur = id => { const m = S.get('sus', {}); m[id.split(':')[0]] = true; S.set('sus', m); };
  const susuk = id => !!S.get('sus', {})[id.split(':')[0]];
  const bugun = () => { const d = S.get('gun', null); return d && d.g === gun() ? d : { g: gun(), n: 0, ids: [] }; };

  /* ---------- durum ---------- */
  let son = 0, aktif = null, lastAct = NOW();
  ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { lastAct = NOW(); }, { passive: true, capture: true }));
  const konusuyor = () => { try { return (typeof answering !== 'undefined' && answering) || (typeof phase !== 'undefined' && !['idle', 'error'].includes(phase)) || (typeof recorder !== 'undefined' && recorder.active) || (typeof player !== 'undefined' && player.speaking) || !!window.speechSynthesis?.speaking || !!document.querySelector('.confirmbar'); } catch { return true; } };
  const uygunAn = (konu = false) => {
    if (!acik() || document.hidden || aktif || konusuyor()) return false;
    try { const dd = store.get('oc.duraklat', null); if (dd && Date.now() - dd.at < 6 * 3600e3) return false; } catch {} /* bakım: beklemedeyken soru sormaz */
    const h = saat(); if (h >= 22 || h < 8) return false;
    const b = bugun(); if (b.n >= gunluk()) return false;
    if (!konu && (NOW() - son < 15 * MIN || NOW() - Math.max(lastAct, window.__lastUserMsg || 0) > 10 * MIN)) return false;
    return true;
  };

  /* ---------- görünüm: sade ekranda da görünen şeffaf cam kart ---------- */
  const css = document.createElement('style'); css.id = 'teklifCss';
  css.textContent = `
#teklif{position:fixed;left:14px;right:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 86px);z-index:9500;max-width:460px;margin:0 auto;padding:14px 14px 12px;border-radius:20px;color:#eaf6ff;
  background:linear-gradient(160deg,rgb(255 255 255 / .12),rgb(255 255 255 / .04));border:1px solid rgb(255 255 255 / .18);backdrop-filter:blur(16px) saturate(140%);-webkit-backdrop-filter:blur(16px) saturate(140%);
  box-shadow:0 10px 34px rgb(0 0 0 / .35),inset 0 1px 0 rgb(255 255 255 / .12);font-family:var(--f-body);animation:tkIn .45s cubic-bezier(.2,.7,.2,1) both}
@keyframes tkIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
#teklif .tk-ust{font:500 10px var(--f-mono);letter-spacing:.28em;text-transform:uppercase;opacity:.55;display:flex;align-items:center;gap:7px}
#teklif .tk-ust i{width:6px;height:6px;border-radius:50%;background:#57d3ff;box-shadow:0 0 10px #57d3ff;animation:tkNab 1.6s ease-in-out infinite}
@keyframes tkNab{50%{opacity:.35}}
#teklif p{margin:7px 0 11px;font-size:15px;line-height:1.38;font-weight:400;text-shadow:0 1px 10px rgb(0 0 0 / .5)}
#teklif .tk-b{display:flex;gap:8px;flex-wrap:wrap}
#teklif button{font:600 13px var(--f-body);padding:9px 15px;border-radius:12px;border:1px solid rgb(255 255 255 / .2);background:rgb(255 255 255 / .07);color:#eaf6ff;cursor:pointer}
#teklif button.ev{background:rgb(87 211 255 / .9);border-color:transparent;color:#03121c}
#teklif button.sus{margin-left:auto;background:none;border-color:transparent;opacity:.6;font-weight:500;padding:9px 6px}
#teklif.son{transition:opacity .4s,transform .4s;opacity:0;transform:translateY(8px)}`;
  document.head.append(css);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  /* 55.1.1: kart yazı çubuğunun HEMEN ÜSTÜNDE durur. Eskiden sabit 86px alttaydı; çubuğun yeri/boyu değişince kutuyu örtüp tıklamayı engelliyordu. Çubuk gizliyse (sade ekran) CSS'teki yer geçerli. */
  function yerlestir() {
    const k = document.getElementById('teklif'), c = document.getElementById('composer')?.getBoundingClientRect(); if (!k) return;
    k.style.bottom = c && c.height ? Math.max(0, Math.min(innerHeight - c.top + 10, innerHeight - k.offsetHeight - 8)) + 'px' : '';
  }
  addEventListener('resize', yerlestir);
  try { new ResizeObserver(yerlestir).observe(document.getElementById('composer')); } catch {}

  function kapatKart() { const k = document.getElementById('teklif'); if (k) { k.classList.add('son'); setTimeout(() => k.remove(), 420); } }
  function bitir(sonuc) {
    const t = aktif; if (!t) return; aktif = null; clearTimeout(t.timer); kapatKart();
    S.set('son', { id: t.id, soru: t.soru, sonuc, t: NOW() });
    if (sonuc === 'evet') { ogren(t.id, true); try { t.run(); } catch (e) { note('⚠ ' + e.message); } }
    else if (sonuc === 'hayir') ogren(t.id, false);
    else if (sonuc === 'sus') { ogren(t.id, false); sustur(t.id); }
    t.done?.(sonuc === 'evet');
  }
  const komut = cmd => () => { if (typeof typedTurn === 'function') typedTurn(cmd, false); else { const r = localCommand(cmd); if (r) bubble('ai', typeof r === 'string' ? r : r.text || ''); } };

  /** soru sor: { id, soru, run | cmd, konu, done } */
  function sor(o) {
    if (aktif || susuk(o.id)) return false;
    try { const dd = store.get('oc.duraklat', null); if (dd && Date.now() - dd.at < 6 * 3600e3) return false; } catch {}
    const b = bugun(); if (b.ids.includes(o.id)) return false;
    if (!o.zorla && skor(o.id) < 0.25 && Math.random() > 0.3) { b.ids.push(o.id); S.set('gun', b); return false; } // sık reddedilen tür seyrekleşir
    b.n++; b.ids.push(o.id); S.set('gun', b); son = NOW();
    const t = aktif = { ...o, run: o.run || komut(o.cmd), t0: NOW() };
    const k = document.createElement('div'); k.id = 'teklif'; k.setAttribute('role', 'alertdialog'); k.setAttribute('aria-label', 'SATÜRN önerisi');
    k.innerHTML = `<div class="tk-ust"><i></i>Satürn soruyor</div><p>${esc(o.soru)}</p><div class="tk-b"><button type="button" class="ev">${esc(o.evet || 'Uygun')}</button><button type="button" class="hy">Şimdi değil</button><button type="button" class="sus" title="Bu tür öneriyi bir daha yapma">Önerme</button></div>`;
    k.querySelector('.ev').onclick = () => bitir('evet'); k.querySelector('.hy').onclick = () => bitir('hayir'); k.querySelector('.sus').onclick = () => { bitir('sus'); note('Tamam, bu tür öneriyi bir daha yapmayacağım (“önerileri aç” ile sıfırlanır).'); };
    document.getElementById('teklif')?.remove(); document.body.append(k); yerlestir();
    t.timer = setTimeout(() => bitir('yok'), 60000);
    /* sesli sor + cevabı dinle */
    try {
      if (window.jarvisLive?.active?.()) window.jarvisLive.context?.(`Sistem notu: Beyhan’a yalnız şunu kısaca sor ve sus: “${o.soru}”. Evet/uygun derse sadece “Tamam” de; işi uygulama yapacak, sen ayrıca bir şey yapma.`, true);
      else if (typeof opt === 'function' && opt('speakOn') === '1' && typeof voiceSession !== 'undefined' && voiceSession.read) {
        voiceSession.read(o.soru, () => { setTimeout(dinle, 250); });
      }
    } catch {}
    return true;
  }
  /* soru sorulduktan sonra kısa bir süre cevabı dinler (mikrofon zaten açık değilse) — yalnız yakın zamanda etkileşim varsa */
  function dinle() {
    if (!aktif || S.get('dinle', true) === false || document.hidden || NOW() - Math.max(lastAct, window.__lastUserMsg || 0) > 10 * MIN) return;
    try {
      if (window.jarvisLive?.active?.() || (typeof recorder !== 'undefined' && recorder.active) || (typeof voiceSession !== 'undefined' && voiceSession.active)) return;
      const recOK = typeof Recognition !== 'undefined' && Recognition && typeof setting === 'function' && setting('micMode') !== 'record';
      if (recOK) voiceSession.start(); else if (typeof recorder !== 'undefined') recorder.start();
    } catch {}
  }

  /* ---------- cevabı yakala ---------- */
  const EVET = /^(evet|uygun|olur|tamam|yap|ac|goster|lutfen|tabii|tabi|kabul|isterim|hadi|peki|okey|ok|aynen|getir|bak)(?=\s|$)/; /* 54.6: “tabii’den mehmed filmini aç” — kesme işareti \b sayılınca “tabii” EVET sanılıp önceki öneri çalışıyordu */
  const HAYIR = /^(hayir|yok|istemem|istemiyorum|sonra|simdi degil|gerek yok|bosver|bos ver|vazgec|iptal|gec)(?=\s|$)/;
  const SUS = /^(bunu onerme|bu turu onerme|bir daha onerme|bunu bir daha sorma)$/;
  /* 55.5: kart açıkken “peki rüzgâr nasıl oluşur”, “tamam saat kaç” EVET; “sonra okunacaklar” HAYIR sanılıyordu (soru/komut yutuluyordu). Kesin sözler serbest, belirsiz başlangıçlar yalnız dolgu sözle sürerse karardır. */
  const EVET_KESIN = /^(evet|tabii|tabi|aynen|isterim|kabul|olur)(?=\s|$)/, HAYIR_KESIN = /^(hayir|istemem|istemiyorum|gerek yok|simdi degil)(?=\s|$)/;
  const EVET_EK = /^(evet|olur|olsun|tamam|yap|yapalim|yapabilirsin|ac|goster|getir|baslat|devam|et|onu|bunu|lutfen|hadi|bakalim|simdi|hemen|tabii|tabi|gitsin|uygun|uygundur|peki|ok|iyi|guzel|super|sag|ol|sagol|tesekkurler|tesekkur|ederim|saturn)$/;
  const HAYIR_EK = /^(hayir|yok|kalsin|bakariz|bakarim|yapariz|yaparim|konusuruz|olsun|olur|simdi|simdilik|istemiyorum|istemem|degil|gerek|lutfen|tamam|et|gec|bunu|onu|bosver|sag|ol|sagol|tesekkurler|tesekkur|ederim|saturn)$/;
  const karar = (f, bas, kesin, ek) => { const m = f.match(bas); return !!m && f.split(' ').length <= 4 && (kesin.test(f) || f.slice(m[0].length).trim().split(' ').filter(Boolean).every(w => ek.test(w))); };
  const cevap = text => {
    if (!aktif || NOW() - aktif.t0 > 70000) return null;
    const f = F(text).replace(/[?!.,]+/g, ' ').replace(/^(saturn|jarvis)\s+/, '').trim();
    // Düzeltme, öneriye ret oyu değildir. Kartı kapat ve konuşma akışına bırak.
    if (/^(?:hayir )?(?:(?:onu|bunu|sunu) )?(?:demek istemedim|kastetmedim|oyle demedim|yanlis anladin)$/.test(f.replace(/\s+/g,' '))) {
      bitir('yok'); return null;
    }
    if (SUS.test(f)) { bitir('sus'); return 'Tamam, bu tür öneriyi bir daha yapmayacağım.'; }
    if (f.split(' ').length <= 5 && EVET.test(f) && / (hayir|olmaz|istemem|istemiyorum|vazgec|vazgectim|iptal|degil|gerek yok|sonra)( |$)/.test(f)) { bitir('hayir'); return 'Peki, şimdilik bırakıyorum.'; } /* “evet ama olmaz” evet sayılıyordu */
    if (karar(f, EVET, EVET_KESIN, EVET_EK)) { const s = aktif.soru; bitir('evet'); return '✓ Tamam.' + (/\?$/.test(s) ? '' : ''); }
    if (karar(f, HAYIR, HAYIR_KESIN, HAYIR_EK)) { bitir('hayir'); return 'Peki, şimdilik bırakıyorum.'; }
    return null;
  };
  /* CANLI modda söz yerel komuttan geçmez: konuşma balonundan yakala */
  try { new MutationObserver(ms => { if (!window.jarvisLive?.active?.()) return; for (const m of ms) for (const n of m.addedNodes) if (n.classList?.contains('msg') && n.classList.contains('me')) { const t = (n.querySelector('.body')?.textContent || n.textContent || '').replace(/^BEYHAN/, ''); if (aktif) cevap(t); else if (acik()) konudan(t); } }).observe(document.getElementById('feed') || document.body, { childList: true, subtree: true }); } catch {}

  /* ---------- tetikleyiciler ---------- */
  let sonSoz = '';
  function konudan(text) {
    const f = F(text); if (!f || f.length < 4 || ISTEK.test(f) || EVET.test(f) || HAYIR.test(f)) return;
    const k = KONU.find(x => x.re.test(f) && (!x.g || window[x.g]) && !susuk(x.id)); if (!k) return;
    sonSoz = ''; let n = 0;
    const bekle = () => { if (++n > 120) return; if (!uygunAn(true)) return setTimeout(bekle, 1000); setTimeout(() => uygunAn(true) && sor({ id: k.id, soru: k.soru, cmd: k.cmd, konu: true }), 900); };
    setTimeout(bekle, 1500);
  }
  function zamanla() {
    if (!uygunAn()) return;
    const h = saat(), hafta = [1, 2, 3, 4, 5].includes(new Date().getDay()), b = bugun();
    const z = SAAT.find(x => h >= x.bas && h < x.son && (!x.hafta || hafta) && (!x.g || window[x.g]) && !b.ids.includes(x.id) && !susuk(x.id));
    if (z) return sor({ id: z.id, soru: z.soru, cmd: z.cmd });
    if (h >= 11 && h < 20 && !b.ids.some(i => i.startsWith('kesif:'))) {
      const gor = S.get('kesifGor', []), L = kesifListe().filter(x => !gor.includes(x.id) && !susuk('kesif'));
      if (L.length) { const x = L[Math.floor(Math.random() * L.length)]; S.set('kesifGor', [...gor, x.id].slice(-80)); sor({ ...x, id: x.id }); }
    }
  }
  setInterval(zamanla, 60000); setTimeout(zamanla, 45000);

  /* proaktif.js kartlarının ana işini de sesli sor */
  window.jarvisTeklif = {
    sor, durum: () => aktif && { id: aktif.id, soru: aktif.soru },
    kart(o, done) {
      const ana = (o.actions || []).find(a => a.main) || (o.actions || [])[0]; if (!ana || !acik()) return;
      const soru = String(o.text || '').replace(/\s+/g, ' ').slice(0, 220).replace(/[.!]?$/, '.') + ` “${String(ana.label).replace(/^[^\p{L}\p{N}]+/u, '')}” yapayım mı?`;
      let n = 0; const dene = () => { if (++n > 30) return; if (!uygunAn(true)) return setTimeout(dene, 20000); sor({ id: 'proaktif:' + (o.rule || 'kart'), soru, run: () => ana.run(), done, zorla: true }); };
      setTimeout(dene, 3000);
    }
  };

  const _lc = localCommand;
  localCommand = t0 => {
    const c = cevap(t0); if (c) return c;
    const f = F(t0).replace(/[?!.]+$/, '').replace(/^(saturn|jarvis)[, ]+/, '');
    if (/^(onerileri kapat|teklifleri kapat|bana bir sey onerme|soru sormayi birak)$/.test(f)) { S.set('acik', false); bitir('yok'); return 'Tamam, artık kendiliğinden öneri sormayacağım (“önerileri aç” ile geri gelir).'; }
    if (/^(onerileri ac|teklifleri ac|bana oneri sor|kendin sor)$/.test(f)) { S.set('acik', true); S.set('sus', {}); return `Tamam. Uygun gördüğüm anlarda var olan özellikleri sana sorarak kullanacağım — “uygun” dersen yaparım. (Günde en çok ${gunluk()} soru, 22:00–08:00 sessiz.)`; }
    let m; if ((m = f.match(/^oneri seviyesi (az|normal|cok)$/))) { S.set('seviye', m[1]); return `Öneri seviyesi: ${m[1]} (günde en çok ${gunluk()} soru).`; }
    if (/^(oneri durumu|teklif durumu|neden bunu onerdin|son oneri)$/.test(f)) {
      const b = bugun(), s = S.get('son', null), sus = Object.keys(S.get('sus', {}));
      return `💬 ÖNERİ MOTORU — ${acik() ? 'AÇIK' : 'KAPALI'} · seviye ${S.get('seviye', 'normal')}\n• Bugün sorulan: ${b.n}/${gunluk()}\n• Son öneri: ${s ? `“${s.soru}” → ${({ evet: 'uygun dedin, yaptım', hayir: 'şimdi değil dedin', sus: 'önerme dedin', yok: 'cevap gelmedi' })[s.sonuc] || s.sonuc}` : 'henüz yok'}\n• Susturulan türler: ${sus.length ? sus.join(', ') : 'yok'}\nNasıl çalışır: konuştuğun konuya, günün saatine ve kullanmadığın özelliklere göre SORAR; “uygun / evet” dersen var olan komutu çalıştırır. Mesaj, arama, satın alma ve dinleme işlerini asla kendisi önermez.`;
    }
    const r = _lc(t0);
    if (!r && acik()) { sonSoz = t0; setTimeout(() => sonSoz && konudan(sonSoz), 0); }
    return r;
  };
  window.jarvisTeklif.konudan = konudan;
})();
