'use strict';
/* SATÜRN 52.53 — KARŞILAMA (yeniden tasarım; Beyhan 16.12: “kartlar ilkel, ekranı kaplıyor; teknolojik, sade, şeffaf, okunabilir kartlar sade ekranda belirsin”)
 *  AÇILIŞ: gezegen sistemi görünür kalır. Üstte ince “Hoş geldiniz, Beyhan Bey” + tek satır durum, altta 6 şeffaf cam karo (çizgi ikon + tek kelime).
 *          12 sn sonra ya da ekrana dokununca kendiliğinden söner; ekranı kilitlemez (dokun-konuş çalışmaya devam eder).
 *  TÜMÜ: “kartlar / modüller / özellikler / modülleri göster” ya da “Tümü” karosu → şeffaf ızgara (yıldızlar arkada görünür), açıklama yazısı yok:
 *        ikon + ad + durum noktası (yeşil hazır · amber izinle · kırmızı yüklenmedi). Durumlar GERÇEK (modül yoksa yüklenmedi der).
 *  Karoya dokununca var olan komut çalışır. “canlı kota”: ölçülen ses süresi + kotanın neden dolduğu. “açılışta kartları gösterme / göster”. */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const F = s => (typeof fold === 'function' ? fold(String(s || '')) : String(s || '').toLowerCase()).trim();
  const MIC = '__mic__', TUMU = '__tumu__';
  /* çizgi ikonlar (24×24, stroke) — özgün, basit geometrik çizimler */
  const I = {
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>',
    radar: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="M12 12l6-6"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    kutu: '<rect x="3.5" y="6" width="17" height="12" rx="2"/><circle cx="8.5" cy="12" r="2.2"/><circle cx="15.5" cy="12" r="2.2"/><path d="M8.5 14.2h7"/>',
    beyin: '<path d="M9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-2 5.2A3 3 0 0 0 7 17.5a2.5 2.5 0 0 0 5 .5V6a2 2 0 0 0-3-1.5zM15 4.5a3 3 0 0 1 3 3 3 3 0 0 1 2 5.2 3 3 0 0 1-3 4.8 2.5 2.5 0 0 1-5 .5"/>',
    pil: '<rect x="3" y="7.5" width="16" height="9" rx="2"/><path d="M21 10.5v3M6 10.5v3M9 10.5v3"/>',
    beden: '<circle cx="12" cy="4.5" r="2"/><path d="M12 7v7M8 9.5l4-1.5 4 1.5M9.5 21l2.5-7 2.5 7"/>',
    gunes: '<circle cx="12" cy="12" r="3.5"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
    takvim: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    kripto: '<circle cx="12" cy="12" r="8.5"/><path d="M10 7.5v9M10 7.5h3a2 2 0 0 1 0 4.2h-3h3.4a2.15 2.15 0 0 1 0 4.3H10M11.5 6v1.5M11.5 16.5V18"/>',
    altin: '<path d="M4 17h7l1.5-4h-7zM12.5 17h7l-1.5-4h-7M8 13l1.5-4h5l1.5 4"/>',
    grafik: '<path d="M4 19h16M5 15l4-4 3.5 3L19 7.5"/><path d="M15 7.5h4v4"/>',
    goz: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    uydu: '<path d="M7 10l3-3 7 7-3 3z"/><path d="M5 8l2 2M14 17l2 2M3.5 20.5l3-3M16.5 6.5a3 3 0 0 1 3 3M16 3.5a6 6 0 0 1 4.5 4.5"/>',
    teleskop: '<path d="M4 13.5l12-6 1.5 3-12 6zM9.5 15l-2.5 6M11.5 14l2.5 7M17.5 7l2.5-1.2"/>',
    harita: '<path d="M9 4.5L3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5z"/><path d="M9 4.5v13M15 6.5v13"/>',
    deprem: '<path d="M2.5 12h4l2-5 3 10 2.5-7 1.5 2h6"/>',
    bulut: '<path d="M7 18.5a4 4 0 0 1-.6-8 5.5 5.5 0 0 1 10.6 1.4A3.3 3.3 0 0 1 17 18.5z"/>',
    haber: '<rect x="3.5" y="5" width="14" height="14" rx="1.5"/><path d="M17.5 9h3v8.5a1.5 1.5 0 0 1-3 0M7 9h7M7 12.5h7M7 16h4"/>',
    kamera: '<path d="M4 7.5h3.5L9 5.5h6l1.5 2H20v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    defter: '<path d="M5.5 4h11a2 2 0 0 1 2 2v14h-11a2 2 0 0 1-2-2z"/><path d="M5.5 18a2 2 0 0 1 2-2h11M9 8h6"/>',
    nota: '<path d="M9 18V5.5l10-2v12.5"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    kulaklik: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
    cip: '<rect x="6.5" y="6.5" width="11" height="11" rx="1.5"/><rect x="9.5" y="9.5" width="5" height="5"/><path d="M9.5 3.5v3M14.5 3.5v3M9.5 17.5v3M14.5 17.5v3M3.5 9.5h3M3.5 14.5h3M17.5 9.5h3M17.5 14.5h3"/>',
    pusula: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    ayar: '<path d="M5 6.5h8M17 6.5h2M5 12h2M11 12h8M5 17.5h10M19 17.5h0"/><circle cx="15" cy="6.5" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17.5" r="2"/>',
    kalkan: '<path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5-4.3-1.5-7.5-5-7.5-9.5V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    test: '<path d="M9.5 3.5h5M10.5 3.5v6L5 19a1.3 1.3 0 0 0 1.1 2h11.8a1.3 1.3 0 0 0 1.1-2l-5.5-9.5v-6M7.5 15h9"/>',
    simsek: '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>',
    telefon: '<path d="M6.5 3.5h3l1.5 4-2 1.5a11 11 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16.5 16.5 0 0 1 4.5 5.5a2 2 0 0 1 2-2z"/>',
    kulak: '<path d="M7 9a5 5 0 0 1 10 0c0 3-2.5 4-3.5 6a3 3 0 0 1-5.5-.5"/><path d="M10 9.5a2 2 0 0 1 4 0c0 1.2-1.2 1.6-1.5 2.5"/>',
    ekran: '<rect x="3" y="4.5" width="18" height="12" rx="1.5"/><path d="M8.5 20.5h7M12 16.5v4"/>',
    izgara: '<rect x="4" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.2"/>'
  };
  const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k] || I.izgara}</svg>`;
  /* [ikon, ad, komut, modül(global), tür] — komutların hepsi mevcut, yerel çalışan komutlardır */
  const GRUP = [
    ['Ses', [['mic', 'Konuş', MIC], ['radar', 'Ses ağı taraması', 'konuşma ağını tara'], ['kutu', 'Kara kutu', 'konuşma kara kutusu'], ['beyin', 'Yedek beyin', 'yedek beyni aç'], ['pil', 'CANLI kota', 'canlı kota', null, 'kota']]],
    ['Klinik', [['beden', 'Anatomi', 'anatomiyi aç', 'jarvisAnatomi'], ['gunes', 'Klinik brifing', 'klinik'], ['takvim', 'Ajanda', 'ajanda']]],
    ['Finans', [['kripto', 'Bitcoin', 'bitcoin kaç', 'jarvisFinans'], ['altin', 'Altın', 'altın fiyatı'], ['grafik', 'Piyasa', 'piyasa özeti']]],
    ['Dünya', [['goz', 'Tanrının Gözü', 'tanrının gözü', 'jarvisGozcu'], ['uydu', 'Uydular', 'uyduları göster', 'jarvisGozcu'], ['teleskop', 'Gözlemevi', 'gözlemevi', 'jarvisGok'], ['harita', 'Harita', 'harita', 'jarvisHarita'], ['deprem', 'Depremler', 'son depremler'], ['bulut', 'Hava', 'hava durumu'], ['haber', 'Gündem', 'gündem']]],
    ['Görme · Medya', [['kamera', 'Her şeyi tanı', 'bunu tanı', 'jarvisTani'], ['defter', 'Tanıma defteri', 'tanıma defteri', 'jarvisTani'], ['nota', 'Şarkı tanı', 'bu şarkı ne', 'jarvisSarki'], ['kulaklik', 'Lo-fi', 'lo-fi müzik aç', 'jarvisMedya']]],
    ['Sistem', [['cip', 'Otonom pilot', 'otonom pilot'], ['pusula', 'Güvenli otonomi', 'güvenli otonomi', 'jarvisOtonomi'], ['ayar', 'Komuta merkezi', 'komuta merkezi', 'jarvisKomuta'], ['radar', 'Gelişim radarı', 'gelişim radarı', 'jarvisGelisim'], ['kalkan', 'Güvenli tarama', 'güvenli tarama', 'jarvisTarama'], ['test', 'Öz test', 'kendini test et'], ['simsek', 'Otomatik açılış', 'otomatik açılış', 'jarvisOtoAcilis']]],
    ['İzinle', [['telefon', 'Benim adıma ara', 'benim adıma aramayı aç', 'jarvisTelefon', 'telefon'], ['kulak', 'Sohbeti dinle', 'sohbeti dinle', 'jarvisYetenek', 'izin'], ['ekran', 'Ekran hafızası', 'ekran hafızasını aç', 'jarvisYetenek', 'izin']]]
  ];
  const ONE = [['mic', 'Konuş', MIC], ['beden', 'Anatomi', 'anatomiyi aç', 'jarvisAnatomi'], ['grafik', 'Piyasa', 'piyasa özeti'], ['goz', 'Gözcü', 'tanrının gözü', 'jarvisGozcu'], ['kamera', 'Tanı', 'bunu tanı', 'jarvisTani'], ['izgara', 'Tümü', TUMU]];

  /* ---------- CANLI kota ölçümü (live.js cihazda sayar) ---------- */
  const kota = () => {
    const g = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10), u = store.get('live.kullanim', null);
    const ms = u && u.gun === g ? u.ms : 0, tts = u && u.gun === g ? u.tts || 0 : 0, until = store.get('live.kotaUntil', 0) || 0;
    return { dk: ms / 60000, tts, dolu: until > Date.now(), until };
  };
  const kotaSatir = () => { const k = kota(); return `${k.dolu ? '⛔ Dolu — TSİ 11:00’de yenilenir (o zamana kadar klasik yol)' : '✓ Kullanılabilir'} · bugün modele giden ses ${k.dk.toFixed(1)} dk${k.tts ? ` · ${k.tts} seslendirme` : ''}`; };
  const kotaRapor = () => `🔋 CANLI SES KOTASI\n• Durum: ${kotaSatir()}\n• Ölçüm 52.52’den itibaren bu cihazda yapılır (önceki günler ölçülmedi).\n\nNEDEN ESKİDEN DOLMUYORDU, ŞİMDİ DOLUYOR? (kodda bulunan nedenler, 52.52’de düzeltildi)\n1. 52.11’den beri CANLI açıkken, sen konuşmasan da modele saniye saniye SESSİZLİK gönderiliyordu. Google bu sesi de kotadan sayıyor.\n2. CANLI hiç kendiliğinden kapanmıyordu: uygulama arka planda ya da sen sustuğunda saatlerce açık kalabiliyordu.\n3. 14.12’de açılan tam otonom + “kendiliğinden konuş” sonrası proaktif kartlar da seslendiriliyordu. Doğal ses kotası bitince bunlar CANLI hattından okunuyor, CANLI kotasını yiyordu.\nŞİMDİ: sessizlik yalnız konuşman bittikten sonra 2,5 sn gider; CANLI 2 dk boşta kalınca ya da uygulama 45 sn arka planda kalınca kapanır; kendiliğinden konuşmalar CANLI kotasına dokunmaz (telefon sesiyle okunur).`;

  /* ---------- stil: cam, ince çizgi, yüksek okunurluk ---------- */
  const css = document.createElement('style'); css.id = 'krsCss';
  css.textContent = `
#krsHos{position:fixed;inset:0;z-index:40;pointer-events:none;color:#eaf6ff;font-family:var(--f-body)}
#krsHos .ust{position:absolute;left:0;right:0;top:calc(env(safe-area-inset-top,0px) + 7vh);text-align:center;padding:0 22px;animation:krsUp .9s cubic-bezier(.2,.7,.2,1) both}
#krsHos .tarih{font:500 11px var(--f-mono);letter-spacing:.32em;text-transform:uppercase;opacity:.62}
#krsHos h1{margin:10px 0 0;font-weight:300;font-size:clamp(21px,6.2vw,40px);letter-spacing:.015em;line-height:1.12;text-shadow:0 2px 24px rgb(0 0 0 / .65),0 0 1px rgb(0 0 0 / .9)}
#krsHos h1 b{font-weight:600}
#krsHos .durum{margin-top:12px;display:inline-flex;gap:14px;flex-wrap:wrap;justify-content:center;font:500 11.5px var(--f-mono);letter-spacing:.06em;opacity:.85;text-shadow:0 1px 8px rgb(0 0 0 / .8)}
#krsHos .durum i,#krsAll .ozet i,#krsAll .nok{display:inline-block;width:6px;height:6px;border-radius:50%;margin-right:6px;vertical-align:1px;background:#5fe0a0;box-shadow:0 0 8px currentColor;color:#5fe0a0}
#krsHos .durum i.am,#krsAll .ozet i.am,#krsAll .nok.am{background:#ffb547;color:#ffb547} #krsHos .durum i.kr,#krsAll .ozet i.kr,#krsAll .nok.kr{background:#ff6b6b;color:#ff6b6b}
#krsHos .alt{position:absolute;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 92px);display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;max-width:440px;margin:0 auto}
#krsHos .alt::-webkit-scrollbar{display:none}
.krsK{pointer-events:auto;width:auto;min-width:0;height:72px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;border-radius:18px;
  background:linear-gradient(160deg,rgb(255 255 255 / .11),rgb(255 255 255 / .03));border:1px solid rgb(255 255 255 / .16);color:#eaf6ff;cursor:pointer;
  backdrop-filter:blur(14px) saturate(140%);-webkit-backdrop-filter:blur(14px) saturate(140%);box-shadow:0 8px 28px rgb(0 0 0 / .28),inset 0 1px 0 rgb(255 255 255 / .12);
  font:500 10.5px var(--f-body);letter-spacing:.02em;padding:0;transition:transform .18s,background .18s,border-color .18s;animation:krsUp .7s cubic-bezier(.2,.7,.2,1) both}
.krsK svg{width:23px;height:23px;opacity:.92}
.krsK:hover,.krsK:focus-visible{transform:translateY(-2px);border-color:rgb(255 255 255 / .34);background:linear-gradient(160deg,rgb(255 255 255 / .17),rgb(255 255 255 / .05));outline:none}
.krsK:active{transform:scale(.96)}
#krsHos.son{transition:opacity .7s;opacity:0}
@keyframes krsUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
#krsAll{position:fixed;inset:0;z-index:9000;overflow:auto;color:#eaf6ff;font-family:var(--f-body);background:linear-gradient(180deg,rgb(2 6 10 / .62),rgb(2 6 10 / .42) 40%,rgb(2 6 10 / .66));
  backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);padding:calc(env(safe-area-inset-top,0px) + 18px) 16px calc(env(safe-area-inset-bottom,0px) + 28px);animation:krsFade .35s ease-out both}
@keyframes krsFade{from{opacity:0}to{opacity:1}}
#krsAll .kw{max-width:760px;margin:0 auto}
#krsAll .bas{display:flex;align-items:center;justify-content:space-between;gap:10px}
#krsAll .bas h2{margin:0;font-weight:300;font-size:22px;letter-spacing:.02em;text-shadow:0 2px 18px rgb(0 0 0 / .6)}
#krsAll .kx{width:38px;height:38px;border-radius:50%;border:1px solid rgb(255 255 255 / .2);background:rgb(255 255 255 / .06);color:#eaf6ff;font-size:17px;cursor:pointer;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
#krsAll .ozet{margin:10px 0 4px;display:flex;flex-wrap:wrap;gap:6px 14px;font:500 11px var(--f-mono);letter-spacing:.05em;opacity:.82}
#krsAll h3{margin:20px 2px 9px;font:500 10.5px var(--f-mono);letter-spacing:.3em;text-transform:uppercase;opacity:.55}
#krsAll .kg{display:grid;grid-template-columns:repeat(auto-fill,minmax(80px,1fr));gap:10px}
#krsAll .krsK{width:auto;height:86px;position:relative;font-size:11px;text-align:center;line-height:1.2;padding:0 6px}
#krsAll .krsK .nok{position:absolute;top:9px;right:9px;margin:0}
#krsAll .krsK.kr{opacity:.55}
html[data-theme=light] .krsK,:root.light .krsK{color:#0b2233;background:rgb(255 255 255 / .55);border-color:rgb(11 34 51 / .14)}
@media (prefers-reduced-motion:reduce){#krsHos .ust,.krsK,#krsAll{animation:none}}`;
  document.head.append(css);

  const mk = (tag, a = {}, html) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(a)) { if (k.startsWith('on')) e[k] = v; else if (v != null) e.setAttribute(k, v); } if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const selam = () => { const h = new Date().getHours(); return h < 5 ? 'İyi geceler' : h < 11 ? 'Günaydın' : h < 17 ? 'İyi günler' : h < 22 ? 'İyi akşamlar' : 'İyi geceler'; };
  function durumu(g, tur) {
    if (g && !window[g]) return ['kr', 'yüklenmedi'];
    if (tur === 'telefon') { let a = false; try { a = !!window.jarvisTelefon?.acik?.(); } catch {} return a ? ['', 'açık, her aramada onay'] : ['am', 'izninle açılır']; }
    if (tur === 'izin') return ['am', 'izninle açılır'];
    if (tur === 'kota') return kota().dolu ? ['kr', 'kota dolu'] : ['', 'kota var'];
    return ['', 'hazır'];
  }
  const has = k => { try { return !!JSON.parse(localStorage.getItem('jarvisapp.' + k) || '""'); } catch { return false; } };
  const beyinN = () => [has('key'), has('set.groqKey'), has('set.orKey')].filter(Boolean).length;
  const sesMod = () => document.getElementById('talkMode')?.value === 'klasik' ? 'Klasik' : (window.jarvisVoice2?.broken?.() || kota().dolu ? 'Klasik (CANLI yok)' : 'CANLI');
  const durumHtml = () => { const n = beyinN(), k = kota(); return `<span><i class="${n ? '' : 'kr'}"></i>Beyin ${n ? n + ' bağlı' : 'anahtar yok'}</span><span><i class="${/yok/.test(sesMod()) ? 'am' : ''}"></i>Ses ${esc(sesMod())}</span><span><i class="${k.dolu ? 'kr' : ''}"></i>Kota ${k.dolu ? 'dolu' : 'var'}</span>`; };

  const run = (cmd, after) => () => {
    after?.();
    if (cmd === TUMU) return tumu('karo');
    if (cmd === MIC) { const dinliyor = window.jarvisLive?.active?.() || (typeof recorder !== 'undefined' && recorder.active) || (typeof voiceSession !== 'undefined' && voiceSession.active); if (!dinliyor) document.getElementById('mic')?.click(); return; }
    try { if (typeof typedTurn === 'function') typedTurn(cmd, false); else { const r = localCommand(cmd); if (r) bubble('ai', typeof r === 'string' ? r : r.text || ''); } } catch (e) { note('⚠ ' + e.message); }
  };
  const karo = ([ic, ad, cmd, g, tur], i, after, nokta) => { const [c, t] = durumu(g, tur); const b = mk('button', { type: 'button', class: 'krsK' + (c === 'kr' ? ' kr' : ''), 'aria-label': `${ad} — ${t}`, title: `${ad} — ${t}`, style: `animation-delay:${(0.12 + Math.min(i, 12) * 0.03).toFixed(2)}s` }, (nokta ? `<span class="nok ${c}"></span>` : '') + svg(ic) + `<span>${esc(ad)}</span>`); b.onclick = run(cmd, after); return b; };

  /* ---------- açılış: hoş geldin ---------- */
  let hos = null, hosT = 0;
  function hosKapat() { if (!hos) return; const h = hos; hos = null; clearTimeout(hosT); h.classList.add('son'); setTimeout(() => h.remove(), 700); }
  function hosGoster() {
    if (guest()) return false; hosKapat(); tumKapat();
    const tarih = new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }), saat = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    const w = mk('div', { id: 'krsHos', role: 'status', 'aria-live': 'polite' }, `<div class="ust"><div class="tarih">${esc(tarih)} · ${saat}</div><h1>${selam()},<br><b>hoş geldiniz Beyhan Bey</b></h1><div class="durum">${durumHtml()}</div></div><div class="alt"></div>`);
    const alt = w.querySelector('.alt'); ONE.forEach((k, i) => alt.append(karo(k, i, hosKapat, false)));
    document.body.append(w); hos = w; hosT = setTimeout(hosKapat, 12000); return true;
  }
  /* ekranın boş bir yerine dokununca söner (dokun-konuş aynen çalışır); karoya dokunmak karonun işini yapar */
  document.addEventListener('pointerdown', e => { if (hos && !e.target.closest?.('.krsK')) hosKapat(); }, true);

  /* ---------- tümü: şeffaf modül ızgarası ---------- */
  let tum = null;
  function tumKapat() { tum?.remove(); tum = null; }
  function tumu(neden = 'istek') {
    if (guest()) return false; hosKapat(); tumKapat();
    let n = 0, y = 0; for (const [, L] of GRUP) for (const c of L) { n++; if (!c[3] || window[c[3]]) y++; }
    const w = mk('div', { id: 'krsAll', role: 'dialog', 'aria-label': 'Modüller', 'data-neden': neden }, `<div class="kw"><div class="bas"><h2>Modüller</h2><button type="button" class="kx" aria-label="Kapat">✕</button></div><div class="ozet">${durumHtml()}<span>${y}/${n} hazır</span></div></div>`);
    const kw = w.querySelector('.kw'); let i = 0;
    for (const [b, L] of GRUP) { kw.append(mk('h3', {}, esc(b))); const g = mk('div', { class: 'kg' }); for (const k of L) g.append(karo(k, i++, tumKapat, true)); kw.append(g); }
    w.querySelector('.kx').onclick = tumKapat;
    w.addEventListener('click', e => { if (e.target === w || e.target === kw) tumKapat(); });
    w.addEventListener('keydown', e => { if (e.key === 'Escape') tumKapat(); });
    document.body.append(w); tum = w; return true;
  }
  /* tam görünümde alt çubukta erişim (sade görünümde: “kartlar” de ya da açılıştaki “Tümü” karosu) */
  const btn = mk('button', { type: 'button', id: 'krsBtn', title: 'Modüller', 'aria-label': 'Modülleri aç' }, 'MODÜLLER'); btn.onclick = () => tumu('düğme');
  document.querySelector('.dockbar')?.prepend(btn);
  /* konuşma başlayınca çekilir: CANLI açıldığı an ya da sen bir şey söyleyince/yazınca */
  let liveOnce = false; setInterval(() => { const a = !!window.jarvisLive?.active?.(); if (a && !liveOnce) { hosKapat(); tumKapat(); } liveOnce = a; }, 500);
  try { new MutationObserver(ms => { if (hos || tum) for (const m of ms) for (const nd of m.addedNodes) if (nd.classList?.contains('msg') && nd.classList.contains('me')) { hosKapat(); tumKapat(); return; } }).observe(document.getElementById('feed') || document.body, { childList: true, subtree: true }); } catch {}
  /* her açılışta bir kez (şifre ekranı açıkken beklenir) */
  /* ---------- bakım 2026-12-20 · AÇILIŞ TANITIMI + EĞLENCE SORUSU (Beyhan: “ilk açıldığında kesinlikle klinik dışı özelliklerini kısaca söylesin, sonra bugün oyun/film/eğlence olarak ne yapmak istediğimi sorsun”)
   * Her uygulama açılışında BİR kez (aynı sekmede yenilemede tekrar etmez). Yalnız GERÇEKTEN yüklü modüller sayılır. Önce ekrana yazılır;
   * ses tarayıcı izin verirse hemen, vermezse (iPhone: dokunmadan ses çalınamaz) İLK DOKUNUŞTA okunur. Düğmeler var olan komutları çalıştırır. */
  const TANIT = [['jarvisMedya', '🎬 YouTube’da video, müzik ve film fragmanı bulup ön ekranda oynatırım; “dur, devam, ileri sar” derim'], ['jarvisGok', '🌌 Canlı gökyüzü haritası'], ['jarvisKure', '🌍 3B dünya haritası, deprem ve uçuş takibi'],
    ['jarvisFinans', '📈 Piyasa ve kripto takibi (salt okunur)'], ['jarvisE28', '📷 Belge tarama, barkod okuma, sesli tercüman'], ['jarvisResearch', '🔎 İnternette araştırma, haber ve hava durumu'], ['localCommand', '🎮 İstediğin küçük oyunu ya da uygulamayı hemen yaparım (“yılan oyunu yap”)'], ['jarvisPencere', '✕ Her paneli “kapat” ile kapatırım']];
  const ACIK = [['🎬 Film', 'bu akşam izleyebileceğim 5 film öner, fragmanını açabileyim'], ['▶ YouTube', 'youtube aç'], ['🎵 Müzik', 'youtubeda istedigim sarkiyi ac'], ['🎮 Oyun', 'yılan oyunu yap'], ['🌌 Gökyüzü', 'gökyüzü haritası aç'], ['🌍 Dünya', 'dünya haritasını aç']];
  let tanitildi = false, tanitSes = null;
  try { new MutationObserver(ms => { if (tanitSes) for (const m of ms) for (const nd of m.addedNodes) if (nd.classList?.contains('me')) { const u = tanitSes; tanitSes = null; try { window.speechSynthesis.cancel(); u.onend?.({}); /* bitti say: “devam et” tanıtımı okumasın */ } catch {} return; } }).observe(document.getElementById('feed'), { childList: true }); } catch {} /* ilk komutla tanıtım sesi kesilir, cevabın üstüne binmez */
  function tanit() {
    if (tanitildi || guest() || window.__turAktif || document.activeElement?.id === 'prompt' && document.getElementById('prompt').value || window.__lastUserMsg /* 52.64: Beyhan konuşmaya başladıysa tanıtım cevabın önüne geçmesin */ || store.get('set.acilisTanitim', '1') === '0') return; tanitildi = true;
    try { if (sessionStorage.getItem('krsTanit')) return; sessionStorage.setItem('krsTanit', '1'); } catch {}
    const L = TANIT.filter(([g]) => typeof window[g] !== 'undefined' || (g === 'localCommand' && typeof localCommand === 'function')).map(x => x[1]);
    const metin = `Merhaba Beyhan Bey. Kısaca neler yapabilirim (klinik dışı):\n${L.map(x => '• ' + x).join('\n')}\n\n🎉 Bugün oyun, film ya da eğlence olarak ne yapmak istersin?`;
    let b = null; try { b = bubble('ai', metin); } catch { return; }
    const sat = mk('div', { class: 'krsSecim', role: 'group', 'aria-label': 'Eğlence seçenekleri' }); for (const [ad, k] of ACIK) { const x = mk('button', { type: 'button', class: 'tool' }, esc(ad)); x.onclick = () => { try { typedTurn(k, false); } catch {} }; sat.append(x); }
    try { (b?.el || b)?.append?.(sat); } catch {}
    try { (b?.el || b)?.classList?.add('krsTanitim'); } catch {}
    const soz = `Merhaba Beyhan Bey. Kısaca: YouTube’da video, müzik ve fragman açarım; gökyüzü ve dünya haritası, haber, hava, piyasa, belge tarama ve tercüme yaparım; istersen küçük bir oyun da yaparım. Bugün oyun, film ya da eğlence olarak ne yapmak istersin?`;
    let okundu = false; const oku = () => { if (okundu || window.__lastUserMsg || window.__turAktif) return; /* 52.66: konuşmaya başladıysan tanıtım okunmaz */ try { const u = new SpeechSynthesisUtterance(soz); u.lang = 'tr-TR'; u.onstart = () => { okundu = true; tanitSes = u; }; u.onend = u.onerror = () => { tanitSes = null; }; window.speechSynthesis?.speak(u); } catch {} };
    oku(); const dok = ev => { if (ev?.target?.closest?.('#composer,.composer,#mic,#liveBtn,.livebtn,input,textarea')) return; /* yazmaya/konuşmaya giden dokunuş tanıtımı başlatmasın. 54.3.0: diğer düğmeler (sade ekranın tek komut düğmesi dahil) artık selamı yutmuyor — iPhone dokunmadan ses çaldırmadığı için çoğu zaman ilk dokunuş o düğmeydi */ let den = 0; const dene = () => { if (okundu) return; if (window.speechSynthesis?.speaking && ++den < 8) return setTimeout(dene, 250); oku(); }; setTimeout(dene, 50); }; /* 54.3.0: ilk dokunuşta ses kilidini açan boş okuma “konuşuyor” gösteriyordu → selam atlanıyordu; o bitene dek (≤2 sn) yeniden dener */ document.addEventListener('pointerdown', dok, { once: true, capture: true });
    window.jarvisKarsilama.tanitim = { metin, soz, okundu: () => okundu };
    /* bakım 2026-12-20 · HAZIR VE NAZIR: arka plan (sensörsüz) özellikleri bir kez kendiliğinden açılır — mevcut “tüm özellikleri aç” (jarvisTarama.activate) kullanılır.
     * Sürekli mikrofon/kamera kullananlar (alkışla uyanma, el hareketi, konuşmacı kilidi) kendiliğinden AÇILMAZ (pil + gizlilik); tek komutla açılır, mesajda yazar. */
    setTimeout(async () => { if (store.get('set.otoAktifEdildi', null)) return; const A = window.jarvisTarama?.activate; if (typeof A !== 'function') return; let r = ''; try { r = await A(); store.set('set.otoAktifEdildi', Date.now()); } catch (e) { r = '⚠ ' + e.message; }
      if (window.__lastUserMsg || window.jarvisMedya?.W?.some(w => !w.closed && w.mode === 'komuta')) return; /* ilk cevabın arasına girme */
      try { const b2 = bubble('ai', `⚡ Özelliklerim hazır (ilk açılışta bir kez):\n${String(r).split('\n').slice(0, 14).join('\n')}\n\n🎙 Sürekli mikrofon/kamera kullananlar pil ve gizlilik için kapalı; istersen tek komut: “alkışla uyan”, “el hareketini aç”, “konuşmacı kilidini aç”.`); b2?.el?.classList?.add('krsTanitim'); } catch {} }, 2500);
  }
  const ilk = (n = 0) => { if (guest() || store.get('set.karsilamaAcilis', '1') === '0') { setTimeout(tanit, 600); return; } const g = document.getElementById('gate'); if (g && !g.hidden) return n < 600 && setTimeout(() => ilk(n + 1), 1000); hosGoster(); setTimeout(tanit, 900); };
  setTimeout(ilk, 1400);

  const _lc = localCommand;
  localCommand = t0 => {
    const f = F(t0).replace(/[?!.]+$/, '').replace(/^(saturn|jarvis)[, ]+/, '');
    if (/^(kartlar|kartlari goster|modul kartlari|ozellik kartlari|moduller|modulleri goster|tum modulleri goster|ozellikler|tum ozellikler|ozellikleri goster)$/.test(f)) { setTimeout(() => tumu('komut'), 30); return '▦ Modüller ön ekranda.'; }
    if (/^(ana ekran|ana ekrana don|karsilama ekrani|hos geldin ekrani|karsilama)$/.test(f)) { setTimeout(hosGoster, 30); return 'Karşılama ekranı.'; }
    if (/^(acilista kartlari gosterme|acilista karsilama ekranini gosterme|karsilama ekranini kapat)$/.test(f)) { store.set('set.karsilamaAcilis', '0'); return 'Açılışta karşılama gösterilmeyecek. İstediğinde “kartlar” ya da “karşılama” de.'; }
    if (/^(acilista kartlari goster|acilista karsilama ekranini goster|karsilama ekranini ac)$/.test(f)) { store.set('set.karsilamaAcilis', '1'); return 'Her açılışta “Hoş geldiniz Beyhan Bey” karşılaması gösterilecek.'; }
    if (/^(canli kota|ses kotasi|canli ses kotasi|canli kota durumu|kota neden doldu|neden kota doldu)$/.test(f)) return kotaRapor();
    if (/^(acilista tanitim yapma|acilis tanitimini kapat)$/.test(f)) { store.set('set.acilisTanitim', '0'); return 'Açılışta özellik tanıtımı ve eğlence sorusu yapılmayacak. Geri açmak için “açılış tanıtımını aç”.'; }
    if (/^(acilis tanitimini ac|acilista tanitim yap|neler yapabilirsin|ozelliklerini anlat)$/.test(f)) { store.set('set.acilisTanitim', '1'); tanitildi = false; try { sessionStorage.removeItem('krsTanit'); } catch {} setTimeout(tanit, 50); return 'Özelliklerim aşağıda.'; }
    return _lc(t0);
  };
  window.jarvisKarsilama = { goster: tumu, hos: hosGoster, kapat: () => { hosKapat(); tumKapat(); }, acik: () => !!(hos || tum), kota, GRUP };
})();
