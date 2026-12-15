'use strict';
/* SATÜRN 52.52 — KARŞILAMA EKRANI (Beyhan 16.12: “ilk açtığımda hoş geldiniz Beyhan Bey, tüm modüller görsel kartlarla ön ekranda; her sorduğumda, ihtiyaç duyduğumda”)
 *  • Her açılışta bir kez, “kartlar / ana ekran / özellikler / modülleri göster” deyince ve alt çubuktaki ▦ KARTLAR düğmesiyle açılır.
 *  • Kart durumu GERÇEK: modül yüklü değilse “yüklenmedi”, izne bağlıysa “izinle”, sayılar yalnız ölçülen değerlerden (CANLI ses süresi cihazda sayılır).
 *  • Karta dokununca o özelliğin mevcut komutu çalışır (yeni özellik kurulmaz, var olan çağrılır).
 *  • “canlı kota” → bugün modele giden ses süresi + kotanın neden dolduğu. */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const F = s => (typeof fold === 'function' ? fold(String(s || '')) : String(s || '').toLowerCase()).trim();
  const MIC = '__mic__';
  const GRUP = [
    ['🎙 Ses ve konuşma', [
      ['🎙', 'Konuşmaya başla', 'Tek dokunuş; CANLI ya da klasik', MIC],
      ['🛰', 'Konuşma ağını tara', 'Mikrofon → beyin → ses uçtan uca', 'konuşma ağını tara'],
      ['📼', 'Konuşma kara kutusu', 'Neden cevap gelmedi, nerede takıldı', 'konuşma kara kutusu'],
      ['🧠', 'Yedek beyin', 'Gemini dolunca ücretsiz yedek model', 'yedek beyni aç'],
      ['🔋', 'CANLI ses kotası', '', 'canlı kota', null, 'kota']]],
    ['🩺 Sağlık ve klinik', [
      ['🦴', '3B Anatomi', 'PRISM kas-iskelet atlası', 'anatomiyi aç', 'jarvisAnatomi'],
      ['☀', 'Klinik brifing', 'Günün klinik özeti', 'klinik'],
      ['🗂', 'Ajanda', 'Önümüzdeki 7 gün', 'ajanda']]],
    ['📈 Finans', [
      ['₿', 'Bitcoin', 'Anlık fiyat (Binance)', 'bitcoin kaç', 'jarvisFinans'],
      ['🪙', 'Altın', 'Gram / çeyrek / ons', 'altın fiyatı'],
      ['📊', 'Piyasa özeti', 'Kripto, döviz, borsa', 'piyasa özeti']]],
    ['🌍 Dünya ve gözlem', [
      ['👁', 'Tanrının Gözü', 'Açık kameralar, uydular, gece ışıkları', 'tanrının gözü', 'jarvisGozcu'],
      ['🛰', 'Uydular', 'Canlı yörüngeler', 'uyduları göster', 'jarvisGozcu'],
      ['🔭', 'Gözlemevi', 'Bu gece gökyüzü', 'gözlemevi', 'jarvisGok'],
      ['🗺', 'Harita', 'Konum ve navigasyon', 'harita', 'jarvisHarita'],
      ['🌋', 'Son depremler', 'Kandilli / USGS', 'son depremler'],
      ['⛅', 'Hava', 'Cizre ve konumun', 'hava durumu'],
      ['📰', 'Gündem', 'Tarafsız haber özeti', 'gündem']]],
    ['📷 Görme ve medya', [
      ['📷', 'Her şeyi tanı', 'Nesne, hayvan, barkod, yazı, plaka', 'bunu tanı', 'jarvisTani'],
      ['📒', 'Tanıma defteri', 'Bugün tanınanlar', 'tanıma defteri', 'jarvisTani'],
      ['🎵', 'Şarkı tanı', '12 sn dinler', 'bu şarkı ne', 'jarvisSarki'],
      ['🎧', 'Lo-fi müzik', 'Ön ekranda çalar', 'lo-fi müzik aç', 'jarvisMedya']]],
    ['🤖 Otonomi ve sistem', [
      ['🤖', 'Otonom pilot', 'Kendi kendine denetim + onarım', 'otonom pilot'],
      ['🧭', 'Güvenli otonomi', 'Onarım, bağışıklık, geri alma', 'güvenli otonomi', 'jarvisOtonomi'],
      ['🎛', 'Komuta merkezi', 'Tüm yetenekler tek panelde', 'komuta merkezi', 'jarvisKomuta'],
      ['📡', 'Gelişim radarı', 'GitHub’dan yenilik takibi', 'gelişim radarı', 'jarvisGelisim'],
      ['🩺', 'Güvenli tarama', 'Modüller + kaynaklar', 'güvenli tarama', 'jarvisTarama'],
      ['🧪', 'Kendini test et', 'Gerçek iç testler', 'kendini test et'],
      ['⚡', 'Otomatik açılış', 'Neler kendiliğinden açık', 'otomatik açılış', 'jarvisOtoAcilis']]],
    ['🔐 Senin iznine bağlı', [
      ['📞', 'Benim adıma ara', 'Her aramada onay; ücretli', 'benim adıma aramayı aç', 'jarvisTelefon', 'telefon'],
      ['👂', 'Sohbeti dinle', 'Ortamdaki konuşma (gizlilik)', 'sohbeti dinle', 'jarvisYetenek', 'izin'],
      ['🖥', 'Ekran hafızası', 'Ofis PC yardımcısı gerekir', 'ekran hafızasını aç', 'jarvisYetenek', 'izin']]]
  ];

  /* ---------- CANLI kota ölçümü (live.js cihazda sayar) ---------- */
  const kota = () => {
    const g = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10), u = store.get('live.kullanim', null);
    const ms = u && u.gun === g ? u.ms : 0, tts = u && u.gun === g ? u.tts || 0 : 0, until = store.get('live.kotaUntil', 0) || 0;
    return { dk: ms / 60000, tts, dolu: until > Date.now(), until };
  };
  const kotaSatir = () => { const k = kota(); return `${k.dolu ? '⛔ Dolu — TSİ 11:00’de yenilenir (o zamana kadar klasik yol)' : '✓ Kullanılabilir'} · bugün modele giden ses ${k.dk.toFixed(1)} dk${k.tts ? ` · ${k.tts} seslendirme` : ''}`; };
  const kotaRapor = () => `🔋 CANLI SES KOTASI\n• Durum: ${kotaSatir()}\n• Ölçüm 52.52’den itibaren bu cihazda yapılır (önceki günler ölçülmedi).\n\nNEDEN ESKİDEN DOLMUYORDU, ŞİMDİ DOLUYOR? (kodda bulunan nedenler, 52.52’de düzeltildi)\n1. 52.11’den beri CANLI açıkken, sen konuşmasan da modele saniye saniye SESSİZLİK gönderiliyordu. Google bu sesi de kotadan sayıyor.\n2. CANLI hiç kendiliğinden kapanmıyordu: uygulama arka planda ya da sen sustuğunda saatlerce açık kalabiliyordu.\n3. 14.12’de açılan tam otonom + “kendiliğinden konuş” sonrası proaktif kartlar da seslendiriliyordu. Doğal ses kotası bitince bunlar CANLI hattından okunuyor, CANLI kotasını yiyordu.\nŞİMDİ: sessizlik yalnız konuşman bittikten sonra 2,5 sn gider; CANLI 2 dk boşta kalınca ya da uygulama 45 sn arka planda kalınca kapanır; kendiliğinden konuşmalar CANLI kotasına dokunmaz (telefon sesiyle okunur).`;

  /* ---------- stil ---------- */
  const css = document.createElement('style');
  css.textContent = `
#karsilama{position:fixed;inset:0;z-index:9000;overflow:auto;background:radial-gradient(1200px 600px at 50% -10%,rgb(87 211 255 / .16),transparent 60%),rgb(3 8 13 / .94);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:var(--ink);padding:max(14px,env(safe-area-inset-top)) 14px calc(90px + env(safe-area-inset-bottom));animation:krsIn .35s ease-out}
@keyframes krsIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
#karsilama .kw{max-width:1040px;margin:0 auto}
#karsilama .kh{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin:4px 0 12px}
#karsilama .kh h1{font:700 clamp(19px,5.2vw,30px)/1.15 var(--f-display);letter-spacing:.04em;margin:0;color:var(--holo-2);text-shadow:0 0 18px rgb(87 211 255 / .45)}
#karsilama .kh p{margin:5px 0 0;color:var(--muted);font:500 12.5px var(--f-mono)}
#karsilama .kx{flex:none;width:38px;height:38px;border-radius:50%;border:1px solid var(--line-2);background:rgb(3 12 20 / .6);color:var(--ink);font-size:18px;cursor:pointer}
#karsilama .ks{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:12px}
#karsilama .ks div{background:var(--glass);border:1px solid var(--line);border-radius:10px;padding:8px 10px;font:500 11.5px var(--f-mono);color:var(--muted)}
#karsilama .ks b{display:block;color:var(--ink);font:600 12.5px var(--f-body);margin-bottom:2px}
#karsilama h2{font:600 12px var(--f-display);letter-spacing:.12em;color:var(--amber);margin:16px 2px 7px;text-transform:uppercase}
#karsilama .kg{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:9px}
#karsilama .kc{position:relative;text-align:left;cursor:pointer;background:linear-gradient(160deg,rgb(14 40 58 / .9),rgb(6 20 31 / .85));border:1px solid var(--line);border-radius:12px;padding:11px 11px 10px;color:var(--ink);min-height:104px;display:flex;flex-direction:column;gap:3px;transition:transform .15s,border-color .15s,box-shadow .15s}
#karsilama .kc:hover,#karsilama .kc:focus-visible{transform:translateY(-2px);border-color:var(--line-2);box-shadow:0 6px 22px rgb(87 211 255 / .15);outline:none}
#karsilama .kc .ki{font-size:24px;line-height:1}
#karsilama .kc .kt{font:600 13px var(--f-body);margin-top:4px}
#karsilama .kc .kd{font:400 11.5px/1.35 var(--f-body);color:var(--muted)}
#karsilama .kc .kb{position:absolute;top:8px;right:8px;font:500 9.5px var(--f-mono);letter-spacing:.05em;padding:2px 6px;border-radius:4px;border:1px solid currentColor}
#karsilama .kb.ok{color:var(--ok)} #karsilama .kb.izin{color:var(--amber)} #karsilama .kb.yok{color:var(--bad)}
#karsilama .kc.ana{border-color:var(--holo);background:linear-gradient(160deg,rgb(87 211 255 / .22),rgb(6 20 31 / .85))}
#karsilama .kf{position:fixed;left:0;right:0;bottom:0;display:flex;gap:8px;justify-content:center;padding:10px 14px calc(10px + env(safe-area-inset-bottom));background:linear-gradient(transparent,rgb(3 8 13 / .96) 35%)}
#karsilama .kf button{font:600 13px var(--f-body);padding:11px 18px;border-radius:10px;border:1px solid var(--line-2);background:rgb(3 12 20 / .7);color:var(--ink);cursor:pointer}
#karsilama .kf .bas{background:var(--holo);color:#02121c;border-color:var(--holo)}
#krsBtn{color:var(--holo-2);border-color:var(--line-2)!important} #krsBtn.yuzen{position:fixed;right:12px;top:calc(70px + env(safe-area-inset-top));z-index:60;padding:6px 10px;border-radius:8px;border:1px solid var(--line-2);background:rgb(3 12 20 / .75);font:600 11px var(--f-mono)}
:root.light #karsilama,html[data-theme=light] #karsilama{background:rgb(233 241 246 / .96)}
:root.light #karsilama .kc,html[data-theme=light] #karsilama .kc{background:var(--glass-2)}`;
  document.head.append(css);

  const mk = (tag, a = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(a)) { if (k.startsWith('on')) e[k] = v; else if (v != null) e.setAttribute(k, v); } e.append(...kids.filter(x => x != null)); return e; };
  const selam = () => { const h = new Date().getHours(); return h < 5 ? 'İyi geceler' : h < 11 ? 'Günaydın' : h < 17 ? 'İyi günler' : h < 22 ? 'İyi akşamlar' : 'İyi geceler'; };
  function rozet(g, tur) {
    if (g && !window[g]) return ['yok', 'YÜKLENMEDİ'];
    if (tur === 'telefon') { const a = (() => { try { return window.jarvisTelefon?.acik?.(); } catch { return false; } })(); return a ? ['ok', 'AÇIK · ONAYLI'] : ['izin', 'İZİNLE']; }
    if (tur === 'izin') return ['izin', 'İZİNLE'];
    if (tur === 'kota') { const k = kota(); return k.dolu ? ['yok', 'DOLU'] : ['ok', 'VAR']; }
    return ['ok', 'HAZIR'];
  }
  function beyin() {
    const has = k => { try { return !!JSON.parse(localStorage.getItem('jarvisapp.' + k) || '""'); } catch { return false; } };
    const L = []; if (has('key')) L.push('Gemini'); if (has('set.groqKey')) L.push('Groq'); if (has('set.orKey')) L.push('OpenRouter');
    if (store.get('set.yedekBeyin', '1') !== '0') L.push('yedek (anahtarsız)');
    return L.length ? L.join(' · ') : 'anahtar girilmemiş';
  }
  let open = null;
  function kapat() { open?.remove(); open = null; }
  function goster(neden = 'istek') {
    if (guest()) return false; kapat();
    const ses = document.getElementById('talkMode')?.value === 'klasik' ? 'KLASİK' : (window.jarvisVoice2?.broken?.() ? 'KLASİK (CANLI şu an yok)' : 'CANLI');
    const uy = document.getElementById('autoListen')?.value === '1';
    const tarih = new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
    const saat = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    let nMod = 0, nYuk = 0; for (const [, L] of GRUP) for (const c of L) { nMod++; if (!c[4] || window[c[4]]) nYuk++; }
    const run = cmd => () => {
      kapat();
      if (cmd === MIC) { const dinliyor = window.jarvisLive?.active?.() || (typeof recorder !== 'undefined' && recorder.active) || (typeof voiceSession !== 'undefined' && voiceSession.active); if (!dinliyor) document.getElementById('mic')?.click(); return; } /* zaten dinliyorsa mikrofona basıp KAPATMAZ */
      try { if (typeof typedTurn === 'function') typedTurn(cmd, false); else { const r = localCommand(cmd); if (r) bubble('ai', typeof r === 'string' ? r : r.text || ''); } } catch (e) { note('⚠ ' + e.message); }
    };
    const kart = ([ic, ad, ac, cmd, g, tur]) => { const [cls, txt] = rozet(g, tur); return mk('button', { type: 'button', class: 'kc' + (cmd === MIC ? ' ana' : ''), onclick: run(cmd), 'aria-label': ad + ' — ' + txt },
      mk('span', { class: 'kb ' + cls }, txt), mk('span', { class: 'ki' }, ic), mk('span', { class: 'kt' }, ad), mk('span', { class: 'kd' }, tur === 'kota' ? kotaSatir() : ac)); };
    const w = mk('div', { id: 'karsilama', role: 'dialog', 'aria-label': 'Karşılama ve modül kartları', 'data-neden': neden },
      mk('div', { class: 'kw' },
        mk('div', { class: 'kh' },
          mk('div', {}, mk('h1', {}, `${selam()}, hoş geldiniz Beyhan Bey`), mk('p', {}, `${tarih} · ${saat} · SATÜRN ${window.jarvisOtoAcilis?.ver || ''}`)),
          mk('button', { type: 'button', class: 'kx', 'aria-label': 'Kapat', onclick: kapat }, '✕')),
        mk('div', { class: 'ks' },
          mk('div', {}, mk('b', {}, '🧠 Beyin'), beyin()),
          mk('div', {}, mk('b', {}, '🎙 Konuşma'), `${ses} · “Satürn” uyandırma ${uy ? 'açık' : 'kapalı'}`),
          mk('div', {}, mk('b', {}, '🔋 CANLI kota'), kotaSatir()),
          mk('div', {}, mk('b', {}, '🧩 Modüller'), `${nYuk}/${nMod} kart hazır`)),
        ...GRUP.flatMap(([b, L]) => [mk('h2', {}, b), mk('div', { class: 'kg' }, ...L.map(kart))])),
      mk('div', { class: 'kf' },
        mk('button', { type: 'button', class: 'bas', onclick: run(MIC) }, '🎙 Konuşmaya başla'),
        mk('button', { type: 'button', onclick: kapat }, 'Sohbete dön')));
    w.addEventListener('keydown', e => { if (e.key === 'Escape') kapat(); });
    document.body.append(w); open = w; return true;
  }
  /* ▦ düğmesi: her an kartlara dön */
  const btn = mk('button', { type: 'button', id: 'krsBtn', title: 'Modül kartları', 'aria-label': 'Modül kartlarını aç', onclick: () => goster('düğme') }, '▦ KARTLAR');
  const dock = document.querySelector('.dockbar'); if (dock) dock.prepend(btn); else { btn.classList.add('yuzen'); document.body.append(btn); }
  /* konuşma başlarsa kartlar çekilir: CANLI açıldığı an ya da sen bir şey söyleyince/yazınca (sürekli dinleme tek başına kapatmaz) */
  let liveOnce = false; setInterval(() => { const a = !!window.jarvisLive?.active?.(); if (open && a && !liveOnce) kapat(); liveOnce = a; }, 500);
  try { new MutationObserver(ms => { if (open) for (const m of ms) for (const n of m.addedNodes) if (n.classList?.contains('msg') && n.classList.contains('me')) return kapat(); }).observe(document.getElementById('feed') || document.body, { childList: true, subtree: true }); } catch {}
  /* her açılışta bir kez */
  const ilk = (n = 0) => { if (guest() || store.get('set.karsilamaAcilis', '1') === '0') return; const g = document.getElementById('gate'); if (g && !g.hidden) return n < 600 && setTimeout(() => ilk(n + 1), 1000); /* şifre ekranı açıkken örtmez, açılınca gösterir */ goster('açılış'); };
  setTimeout(ilk, 1200);

  const _lc = localCommand;
  localCommand = t0 => {
    const f = F(t0).replace(/[?!.]+$/, '').replace(/^(saturn|jarvis)[, ]+/, '');
    if (/^(kartlar|kartlari goster|modul kartlari|ozellik kartlari|modulleri goster|tum modulleri goster|ana ekran|ana ekrana don|karsilama ekrani|hos geldin ekrani|ozellikler|tum ozellikler|ozellikleri goster)$/.test(f)) { setTimeout(() => goster('komut'), 30); return '▦ Modül kartları ön ekranda.'; }
    if (/^(acilista kartlari gosterme|acilista karsilama ekranini gosterme|karsilama ekranini kapat)$/.test(f)) { store.set('set.karsilamaAcilis', '0'); return '▦ Açılışta kartlar gösterilmeyecek. İstediğinde “kartlar” de ya da alt çubuktaki ▦ KARTLAR düğmesine dokun.'; }
    if (/^(acilista kartlari goster|acilista karsilama ekranini goster|karsilama ekranini ac)$/.test(f)) { store.set('set.karsilamaAcilis', '1'); return '▦ Her açılışta “Hoş geldiniz Beyhan Bey” kartları gösterilecek.'; }
    if (/^(canli kota|ses kotasi|canli ses kotasi|canli kota durumu|kota neden doldu|neden kota doldu)$/.test(f)) return kotaRapor();
    return _lc(t0);
  };
  window.jarvisKarsilama = { goster, kapat, acik: () => !!open, kota, GRUP };
})();
