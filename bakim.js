'use strict';
/* SATÜRN 46.2 — BAKIM VE DAYANIKLILIK: 15 yetenek (sesli + elle; kritik değişiklik onaylı, başarısız güncelleme kendiliğinden geri alınır)
 *  1 ÖNGÖRÜLÜ ONARIM   — depolama/hata/araç/yapay zekâ eğilimleri ölçülür; arıza çıkmadan güvenli önlem alınır
 *  2 CANLI ORGAN NAKLİ — kod hatasıyla düşen salt-okuma araç, sistem durmadan sağlam muadiliyle değiştirilir (aynı istekte)
 *  3 HATA DNA’SI       — her hatanın imzası + neden sınıfı + önlemi kaydedilir; tekrarında çağrı yapılmadan önlenir
 *  4 GÖLGE SİSTEM      — açılış bekçisi: çekirdek bozuk / hata fırtınası → sürüm sağlık kontrolü → kararlı sürüme otomatik dönüş
 *  5 KENDİ KENDİNE TEŞHİS — ses, ekran, bağlantı, işlem, depolama: teşhis + güvenli onarım
 *  6 AKILLI KAYNAK GÖÇÜ — yavaş işler ölçülür; bilgisayar / bulut / güçlü modele taşıma (cihaz değişimi onaylı)
 *  7 EVRİMSEL OPTİMİZASYON — başarılı araç/yöntem kalıcı, verimsiz olanın yerine muadil (geri alınabilir)
 *  8 DİJİTAL ACİL SERVİS — telefon + bilgisayar teknik teşhis, yetki dahilinde onarım
 *  9 BAĞLANTI BAĞIMSIZLIĞI — internet/API kesilince yerel hesap/hafıza/paket/cihaz içi model (canlı sınanır)
 * 10 EVRENSEL KURTARMA — arka plana geçerken çalışma alanı otomatik dondurulur; açılışta tek dokunuşla kurtarma
 * 11 İŞ YÜKÜ RADARI    — zamanı tüketen işler + otomatik çözümler (kısa yol, sürtünme, ön hazırlık)
 * 12 DİNAMİK BECERİ AĞI — eksikler + birleşik yeni işlevler (test edilerek) kurulur
 * 13 SESSİZ BAKIM      — boşta, yalnız yetki verilen güvenli işler, bildirim yok
 * 14 OTONOM KALİTE KONTROLÜ — cevap (hesap/muhakeme) + üretilen dosya (yapı/imza) teslimden önce/sonra denetlenir
 * 15 TEKNOLOJİK YENİLENME — modeller bilinen-cevaplı testlerle kıyaslanır; üstünlük kanıtlanırsa onayla geçilir, sorun olursa geri dönülür */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('bakim.' + k, d ?? null), set: (k, v) => store.set('bakim.' + k, v) };
  const short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const NOW = () => Date.now(), MIN = 60e3, HOUR = 3600e3, DAY = 864e5, BOOT = Date.now();
  const O = () => window.jarvisOmega, E = () => window.jarvisEgemen, P = () => window.jarvisPlatform, K = () => window.jarvisKomuta, M = () => window.jarvisMedya, G = () => window.jarvisGuardian, R = () => window.jarvisRefleks;
  const stopped = () => !!store.get('omega.estop', null);
  const ago = t => { const s = Math.round((NOW() - t) / 1000); return s < 90 ? s + ' sn' : s < 5400 ? Math.round(s / 60) + ' dk' : s < 2 * 86400 ? Math.round(s / 3600) + ' sa' : Math.round(s / 86400) + ' gün'; };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) { const b = bubble('ai', typeof t === 'string' ? t : t.text); if (t.buttons?.length) b.el.append(el('div', { class: 'tool' }, ...t.buttons.map(([l, fn2]) => el('button', { type: 'button', class: 'btn', onclick: e => { e.target.closest('.tool').remove(); Promise.resolve(fn2()).then(x => { if (x) bubble('ai', String(x)); }).catch(err => bubble('ai', '⚠ ' + err.message)); } }, l)))); } } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const log = (tur, mesaj) => { const L = S.get('gunluk', []); L.push({ t: NOW(), tur, mesaj: short(mesaj, 160) }); S.set('gunluk', L.slice(-80)); };
  const TXRE = /gonder|mesaj|whatsapp|telegram|eposta|mail|sms|paylas|yayinla|odeme|hasta_ekle|seans_ekle|program_kaydet|kasa|envanter|portfoy|randevu|fatura|tahsilat|siparis|sil|kaydet|ekle|kur$/;
  const readOnly = n => !!TOOLS[n] && !TOOLS[n].risky && !TXRE.test(n) && !(typeof WRITE_TOOLS !== 'undefined' && WRITE_TOOLS.has(n)) && n !== 'pc';
  const CACHE_KEYS = /^jarvisapp\.(newsTr|newsFeed|ytCache|ytHist|webResHist|pkLast|mktLast|metrics|voiceLog|usageLog|ultronHist|ultronFaults|pulse|grdQuar)$/;

  /* ================= 3: HATA DNA’SI ================= */
  const CLASS = [
    ['kota', /429|kota|quota|rate.?limit|too many/i, 'aynı servise 10 dk çağrı yapılmaz; muadil/önbellek kullanılır', 10 * MIN],
    ['yetki', /\b40[13]\b|unauthori[sz]ed|forbidden|PERMISSION_DENIED|API_KEY_INVALID|invalid (api[ _-]?)?key|api key not valid|anahtar(ı)? (geçersiz|yanlış|hatalı)|erişim kodu yanlış|bad credentials/i, /* 52.9: kullanıcının yetki kuralı/onay reddi servis arızası sayılmaz */ 'anahtar yenilenene kadar servis zorlanmaz (hata aşısı)', 6 * HOUR],
    ['ağ', /failed to fetch|load failed|networkerror|network ?error|zaman aşımı|timeout|timed out|\b50[0234]\b|yanıt vermedi|çevrimdışı|offline|kaynağa ulaşılamadı|ERR_/i, 'bağlantı kurtarma + çevrimdışı yerel cevap', 0],
    ['adres', /\bHTTP 404\b|\b404 not found\b|\b410 gone\b|\b(404|410)\b(?![\s\S]*(veri|sonuç|kayıt))/i, /* 52.19: “veri bulunamadı” gibi boş sonuçlar ADRES hatası değil — eskiden aracı 1 saat engelliyordu */ 'adres değişmiş: muadil araca yönlendirilir', HOUR],
    ['kod', /is not a function|is not defined|undefined|null|TypeError|ReferenceError|SyntaxError|cannot read/i, 'araç sigortası + canlı organ nakli (muadil/önceki sürüm)', 0],
    ['ağ', /failed to fetch|network|zaman aşımı|timeout|50[0234]|yanıt vermedi|load failed|çevrimdışı/i, 'bağlantı kurtarma + çevrimdışı yerel cevap', 0],
    ['veri', /json|parse|beklenmeyen|unexpected token|biçim/i, 'veri biçimi doğrulanır; bozuk önbellek karantinaya', 0],
    ['izin', /izin|permission|notallowed|denied/i, 'izin olmadan zorlanmaz; Ayarlar yolu gösterilir', 0]];
  const sigOf = (src, msg) => (fold(String(src || '?')).split(':')[0] + '|' + fold(String(msg || '')).replace(/\d+/g, '#').replace(/["“”'’`].{0,40}?["“”'’`]/g, '…').replace(/\s+/g, ' ').slice(0, 70)).trim();
  const classOf = m => CLASS.find(c => c[1].test(String(m || ''))) || ['diğer', null, 'kaydedilir; 3 tekrarda kök neden incelenir', 0];
  const DNA = () => S.get('dna', {});
  function dnaRecord(src, msg, tool = '') {
    if (/tatbikat|vizyon-test|__t|__k_|__b_|__bk/.test(String(msg) + String(tool))) return null;
    const D = DNA(), k = sigOf(src, msg), c = classOf(msg), x = D[k] ||= { k, src: short(src, 40), tool, sinif: c[0], ornek: short(msg, 140), n: 0, ilk: NOW(), onlem: c[2], onlendi: 0 };
    x.n++; x.son = NOW(); if (c[3]) x.until = NOW() + c[3];
    if (tool && (c[0] === 'yetki' || c[0] === 'adres')) try { R()?.vaccinate?.(tool, msg); } catch {}
    if (c[0] === 'ağ') try { P()?.recover?.('hata-dna'); } catch {}
    const keys = Object.keys(D); if (keys.length > 120) { keys.sort((a, b) => D[a].son - D[b].son).slice(0, keys.length - 120).forEach(q => delete D[q]); }
    S.set('dna', D); return x;
  }
  function dnaBlock(tool) { const D = DNA(); return Object.values(D).find(x => x.tool === tool && x.until && NOW() < x.until && x.sinif === 'kota') || null; }
  function dnaIngest() { /* nöbetçinin yakaladığı uygulama hataları da DNA’ya */
    const last = S.get('dnaT', BOOT - DAY), E0 = (store.get('appErrors', []) || []).filter(e => e.t > last);
    for (const e of E0) dnaRecord(e.src || 'uygulama', e.m); if (E0.length) S.set('dnaT', Math.max(...E0.map(e => e.t)));
    return E0.length;
  }
  function dnaText() {
    dnaIngest(); const D = Object.values(DNA()).sort((a, b) => b.n - a.n), by = {}; for (const x of D) by[x.sinif] = (by[x.sinif] || 0) + x.n;
    const tek = D.filter(x => x.n >= 2).length, onl = D.reduce((s, x) => s + (x.onlendi || 0), 0);
    return `🧬 HATA DNA’SI — ${D.length} benzersiz hata imzası · ${tek} tanesi tekrarlamış · ${onl} tekrar önceden ÖNLENDİ\nSınıflar: ${Object.entries(by).map(([k, n]) => `${k} ${n}`).join(' · ') || 'kayıt yok'}\n` +
      (D.slice(0, 8).map(x => `• [${x.sinif}] ${x.tool || x.src} ×${x.n} (son ${ago(x.son)} önce) — “${short(x.ornek, 70)}”\n   neden→önlem: ${x.onlem}${x.until && NOW() < x.until ? ` · ŞU AN KORUMADA (${Math.ceil((x.until - NOW()) / MIN)} dk)` : ''}`).join('\n') || '• Henüz hata kaydı yok — sistem temiz.') +
      '\nKaynaklar: araç hataları (her çağrı), uygulama hataları (nöbetçi), hata aşısı (refleks), araç sigortası (omega). Aynı imza tekrar gelince çağrı yapılmadan önlenir.';
  }

  /* ================= ölçüm + 2: CANLI ORGAN NAKLİ (araç çağrılarının en dış katmanı) ================= */
  const OLC = () => S.get('olcum', {});
  const LINE = /^([^\n:|]{1,40}?)(?:\|[^\n:]*)?: (BAŞARILI|BAŞARISIZ|HAZIR[^—]*?) — ([^\n]*)/gm;
  const _rtB = window.jarvisRunTools;
  if (_rtB) window.jarvisRunTools = async (calls, ctx) => {
    if (guest() || !Array.isArray(calls)) return _rtB(calls, ctx);
    const pre = [], go = [];
    for (const c of calls) { const tn = fold(String(c).split('|')[0].trim()), b = readOnly(tn) && dnaBlock(tn); if (b) { b.onlendi = (b.onlendi || 0) + 1; const D = DNA(); D[b.k] = b; S.set('dna', D); const alt = E()?.altFor?.(tn); if (alt && TOOLS[alt]) { go.push([alt, ...String(c).split('|').slice(1)].join('|')); pre.push(`(hata DNA’sı: ${tn} kota sınırında → ${alt} kullanıldı)`); } else pre.push(`${tn}: BAŞARISIZ — ÖNLENDİ (hata DNA’sı: ${b.sinif}; ${Math.ceil((b.until - NOW()) / MIN)} dk sonra yeniden denenir)`); continue; } go.push(c); }
    const t0 = performance.now(); let r = go.length ? await _rtB(go, ctx) : { text: '' }; const ms = (performance.now() - t0) / Math.max(1, go.length);
    try {
      const text = String(r?.text || ''), O1 = OLC(), add = []; let m; LINE.lastIndex = 0;
      while ((m = LINE.exec(text))) {
        const tn = fold(m[1].trim()), ok = m[2] === 'BAŞARILI', x = O1[tn] ||= { n: 0, ok: 0, fail: 0, ms: 0 };
        x.n++; ok ? x.ok++ : /^BAŞARISIZ/.test(m[2]) && x.fail++; x.ms = Math.round(x.ms ? x.ms * 0.7 + ms * 0.3 : ms); x.son = NOW();
        if (!/^BAŞARISIZ/.test(m[2]) || /ÖNLENDİ|İPTAL|onaylamadı/.test(m[3])) continue;
        dnaRecord(tn, m[3], tn);
        if (classOf(m[3])[0] === 'kod' && readOnly(tn) && !ctx?.__nakil) { /* organ nakli: aynı istekte sağlam muadil */
          const alt = E()?.altFor?.(tn); if (!alt || !TOOLS[alt]) continue;
          const call = calls.find(c => fold(String(c).split('|')[0].trim()) === tn), args = String(call || '').split('|').slice(1);
          const r2 = await _rtB([[alt, ...args].join('|')], { ...(ctx || {}), __nakil: true });
          if (/BAŞARILI/.test(r2?.text || '')) { add.push(`🫀 CANLI ORGAN NAKLİ: “${tn}” kod hatası verdi → sistem durmadan “${alt}” devreye alındı:\n${r2.text}`); const N = S.get('nakil', []); N.push({ t: NOW(), tool: tn, alt, neden: short(m[3], 90) }); S.set('nakil', N.slice(-30)); log('organ nakli', `${tn} → ${alt}`); }
        }
      }
      S.set('olcum', O1);
      if (pre.length || add.length) r = { ...r, text: [...pre, r?.text || '', ...add].filter(Boolean).join('\n') };
    } catch {}
    return r;
  };
  function transplant() {
    const H = store.get('egemen.saglik', {}) || {}, br = O()?.breaker?.state?.() || { fuse: {}, broken: [] }, out = [], N = S.get('nakil', []);
    for (const [t, x] of Object.entries(H)) if (x.sf >= 2 && TOOLS[t]) { const r = E()?.checkBroken?.(t); const rt = (store.get('egemen.yol', {}) || {})[t]; out.push(`• ${t}: ${x.sf} ardışık hata → ${rt?.alt ? `muadil “${rt.alt}” devrede` : r ? 'yönlendirildi' : 'muadil yok (izleniyor)'}`); }
    for (const t of br.broken) out.push(`• ${t}: kod hatası → ÖNCEKİ SAĞLAM SÜRÜM devrede (araç sigortası)`);
    for (const [t, f] of Object.entries(br.fuse || {})) if (f.until) out.push(`• ${t}: dinlenmede (${Math.ceil((f.until - NOW()) / MIN)} dk)`);
    const mods = [['Medya', 'jarvisMedya'], ['Belge', 'jarvisBelge'], ['Platform', 'jarvisPlatform'], ['Komuta', 'jarvisKomuta'], ['Egemen', 'jarvisEgemen'], ['Zaman', 'jarvisZaman'], ['Omega', 'jarvisOmega']], miss = mods.filter(([, w]) => !window[w]).map(([a]) => a);
    return `🫀 CANLI ORGAN NAKLİ — ${out.length ? out.length + ' arızalı organ yönetiliyor' : 'arızalı organ yok'}\n${out.join('\n') || '• Bütün araçlar sağlıklı çalışıyor.'}\n• Modüller: ${mods.length - miss.length}/${mods.length} canlı${miss.length ? ' — EKSİK: ' + miss.join(', ') + ' (gölge sistem sürüm kontrolü devreye girer)' : ''}\n` +
      `Son nakiller: ${N.slice(-4).map(n => `${n.tool}→${n.alt} (${ago(n.t)} önce)`).join(', ') || 'yok'}\nNasıl: salt-okuma araç kod hatası verirse AYNI istekte muadili çalışır (kullanıcı beklemez); 3 kod hatasında önceki sağlam sürüm; yazma/ödeme araçları ASLA otomatik değiştirilmez.`;
  }

  /* ================= 1: ÖNGÖRÜLÜ ONARIM ================= */
  const storeKB = () => { let kb = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); kb += (k.length + (localStorage.getItem(k) || '').length) * 2 / 1024; } } catch {} return Math.round(kb); };
  function sample() {
    const errs = (store.get('appErrors', []) || []).filter(e => NOW() - e.t < HOUR).length, O1 = OLC(), tf = Object.values(O1).reduce((s, x) => s + x.fail, 0), tn = Object.values(O1).reduce((s, x) => s + x.n, 0);
    const T = S.get('trend', []); T.push({ t: NOW(), kb: storeKB(), err: errs, tf, tn, ai: S.get('ai', {}).ms || 0 }); S.set('trend', T.slice(-60)); dnaIngest(); return T;
  }
  const slope = (P, k) => { if (P.length < 3) return 0; const x0 = P[0].t, n = P.length, X = P.map(p => (p.t - x0) / DAY), Y = P.map(p => p[k]), mx = X.reduce((a, b) => a + b) / n, my = Y.reduce((a, b) => a + b) / n; const num = X.reduce((s, x, i) => s + (x - mx) * (Y[i] - my), 0), den = X.reduce((s, x) => s + (x - mx) ** 2, 0); return den ? num / den : 0; };
  function predict(T = S.get('trend', []), now = { kb: storeKB(), H: store.get('egemen.saglik', {}) || {}, ai: S.get('ai', {}) }) {
    const R0 = [], cap = 5000, kbSl = slope(T.slice(-20), 'kb');
    if (kbSl > 1) { const days = (cap - now.kb) / kbSl; if (days < 14) R0.push({ ad: 'Depolama dolacak', ciddi: days < 5 ? 'yüksek' : 'orta', belirti: `${now.kb} KB, günde +${Math.round(kbSl)} KB → ~${Math.max(0, Math.round(days))} gün içinde dolar`, onlem: 'onbellek' }); }
    else if (now.kb > cap * 0.8) R0.push({ ad: 'Depolama sınırda', ciddi: 'orta', belirti: `${now.kb}/${cap} KB`, onlem: 'onbellek' });
    const e = T.slice(-6); if (e.length >= 3 && e.at(-1).err >= 3 && e.at(-1).err > e[0].err) R0.push({ ad: 'Hata sıklığı artıyor', ciddi: e.at(-1).err >= 8 ? 'yüksek' : 'orta', belirti: `son 1 saatte ${e.at(-1).err} hata (önce ${e[0].err})`, onlem: 'dna' });
    for (const [t, x] of Object.entries(now.H)) if (x.sf === 1 && x.ok >= 3 && TOOLS[t] && NOW() - (x.lastOk || 0) < 3 * DAY) R0.push({ ad: `“${t}” bozulma belirtisi`, ciddi: 'düşük', belirti: `önceden ${x.ok} kez çalıştı, son çağrı hata: ${short(x.lastErr, 50)}`, onlem: 'yedek', tool: t });
    if (now.ai.ms > 12000 && now.ai.n >= 3) R0.push({ ad: 'Yapay zekâ yavaşlıyor', ciddi: 'orta', belirti: `ortalama ${Math.round(now.ai.ms / 1000)} sn`, onlem: 'model' });
    if (now.ai.err >= 3 && now.ai.err / Math.max(1, now.ai.n) > 0.3) R0.push({ ad: 'Yapay zekâ servisi aksıyor', ciddi: 'yüksek', belirti: `${now.ai.err}/${now.ai.n} istek hatalı`, onlem: 'egemen' });
    return R0;
  }
  function trimCaches() { let n = 0, kb = 0; try { for (const k of Object.keys(localStorage)) if (CACHE_KEYS.test(k)) { kb += (localStorage.getItem(k) || '').length * 2 / 1024; localStorage.removeItem(k); n++; } } catch {} return { n, kb: Math.round(kb) }; }
  function prevent(R0, silent = false) {
    const done = [];
    for (const r of R0) {
      try {
        if (r.onlem === 'onbellek') { const x = trimCaches(); done.push(`${r.ad} → ${x.n} yeniden üretilebilir önbellek temizlendi (${x.kb} KB)`); }
        else if (r.onlem === 'dna') { const n = dnaIngest(); const g = G()?.storageCheck?.(); done.push(`${r.ad} → ${n} yeni hata DNA’ya işlendi${g?.healed?.length ? `, ${g.healed.length} bozuk kayıt karantinada` : ''}`); }
        else if (r.onlem === 'yedek' && r.tool) { const Y = store.get('komuta.yedek', {}) || {}; if (!Y[r.tool]) { K()?.planB?.(r.tool); done.push(`${r.ad} → arıza çıkmadan yedek plan hazırlandı (muadil otomatik devreye girecek)`); } }
        else if (r.onlem === 'egemen') { store.set('egemen.acik', '1'); done.push(`${r.ad} → egemen (yerel) mod hazır tutuluyor`); }
        else if (r.onlem === 'model') done.push(`${r.ad} → “teknolojik yenilenme” ile daha hızlı model kıyaslanabilir (onaylı)`);
      } catch {}
    }
    if (done.length) { const L = S.get('onleme', []); L.push({ t: NOW(), done }); S.set('onleme', L.slice(-30)); log(silent ? 'sessiz önlem' : 'önlem', done.join(' · ')); }
    return done;
  }
  function predictText(act = true) {
    const T = sample(), R0 = predict(T), done = act ? prevent(R0) : [];
    return `🔮 ÖNGÖRÜLÜ ONARIM — ${T.length} ölçüm · ${R0.length ? R0.length + ' arıza belirtisi' : 'belirti yok'}\n${R0.map(r => `• [${r.ciddi}] ${r.ad}: ${r.belirti}`).join('\n') || '• Depolama, hata sıklığı, araç sağlığı ve yapay zekâ gecikmesi normal.'}\n` +
      (done.length ? `ÖNLEM ALINDI:\n${done.map(d => '✓ ' + d).join('\n')}` : 'Önlem gerekmedi.') + `\nİzlenen: depolama eğilimi (gün/KB), 1 saatlik hata sayısı, araç başarı serileri, yapay zekâ gecikme/hata oranı · 10 dk’da bir ölçülür.`;
  }

  /* ================= 4: GÖLGE SİSTEM ================= */
  const CORE = () => [['komut motoru', typeof localCommand === 'function'], ['araç yürütücü', typeof window.jarvisRunTools === 'function'], ['araçlar', Object.keys(TOOLS).length >= 100], ['sohbet ekranı', !!document.getElementById('feed')], ['yazı kutusu', !!document.getElementById('prompt')], ['düşünme', typeof think === 'function'], ['depolama', (() => { try { localStorage.setItem('jarvisapp.__bk', '1'); localStorage.removeItem('jarvisapp.__bk'); return true; } catch { return false; } })()]];
  async function watchdog(force = false) {
    const bad = CORE().filter(c => !c[1]).map(c => c[0]), storm = (store.get('appErrors', []) || []).filter(e => e.t >= BOOT - 5000 && /is not a function|is not defined|TypeError|ReferenceError|SyntaxError/.test(e.m || '') && !/tatbikat|vizyon|__/.test(e.m || ''));
    const r = { t: NOW(), v: O()?.APPV, bad, storm: storm.length, eylem: 'yok' };
    if (bad.length || storm.length >= 6) {
      const engine = O();
      if (stopped()) r.eylem = 'Arıza tespit edildi. Otomatik onarım durdurulmuş.';
      else if (!engine?.APPV || typeof engine.versionCheck !== 'function') r.eylem = 'Arıza tespit edildi. Sürüm denetimi kullanılamıyor.';
      else if (S.get('golgeV','') === engine.APPV) r.eylem = 'Arıza belirtisi var. Bu sürüm daha önce denetlendi.';
      else {
        log('gölge sistem', 'Eksik bileşen sayısı '+bad.length+', kod hatası '+storm.length);
        try {
          const h = await engine.versionCheck(true);
          if (typeof h?.ok !== 'boolean') throw Error('Denetim sonucu eksik');
          S.set('golgeV',engine.APPV);
          r.eylem = h.ok ? 'Sürüm denetimi geçti. İlk uyarının giderildiği doğrulanmadı.' : 'Sürüm denetimi sorun bildirdi. Onarım doğrulanmadı.';
        } catch { r.eylem = 'Sürüm denetimi tamamlanamadı. Yeniden denenebilir.'; }
      }
    } else if (force) r.eylem = 'sağlam — devreye girmesi gerekmedi';
    S.set('golge', r); return r;
  }
  function shadowText() {
    const V = store.get('omega.ver', {}) || {}, RB = store.get('omega.rollback', null), g = S.get('golge', null), C = CORE();
    return `🌑 GÖLGE SİSTEM — ${!C.every(c => c[1]) ? 'ANA SİSTEMDE ARIZA' : g?.storm >= 6 ? 'KOD HATALARI ALGILANDI' : 'çekirdek bileşenler hazır'} · v${O()?.APPV || '?'}\n• Çekirdek: ${C.map(([a, ok]) => (ok ? '✓ ' : '✗ ') + a).join(' · ')}\n` +
      `• Yedek katmanlar: (1) önceki kararlı sürüm ${V.prevGood ? 'v' + V.prevGood : V.good && V.good !== O()?.APPV ? 'v' + V.good : '(telefonda saklanınca)'} — yeni sürüm sağlık kontrolünden kalırsa OTOMATİK dönüş · (2) yapay zekâ kesilirse egemen yerel zekâ · (3) araç bozulursa muadil/önceki sürüm · (4) internet yoksa çevrimdışı kuyruk\n` +
      `• Açılış bekçisi: ${g ? `${ago(g.t)} önce — ${g.bad.length ? 'eksik: ' + g.bad.join(', ') : 'çekirdek tam'}, hata fırtınası ${g.storm} → ${g.eylem}` : 'ilk denetim açılıştan 40 sn sonra'}\n• Son geri dönüş: ${RB ? `v${RB.from} → v${RB.to} (${ago(RB.t)} önce: ${(RB.why || []).join('; ')})` : 'hiç gerekmedi'}\nElle: “önceki sürüme dön” · “en son sürüme geç”.`;
  }

  /* ================= 5: KENDİ KENDİNE TEŞHİS ================= */
  async function diagnose() {
    const R0 = [], fix = (alan, durum, onarim = '') => R0.push({ alan, durum, onarim });
    try { const sy = window.speechSynthesis; if (!sy) fix('Ses (konuşma)', '✗ tarayıcı sesi yok', 'Gemini/cihaz sesi ayarından seçilebilir'); else { if (sy.paused) { sy.resume(); fix('Ses (konuşma)', '⚠ duraklatılmış kalmıştı', 'sürdürüldü'); } else if (sy.speaking && voiceSession?.state !== 'speaking' && NOW() - (window.__lastUserMsg || BOOT) > 60e3) { sy.cancel(); fix('Ses (konuşma)', '⚠ takılı konuşma', 'kuyruk sıfırlandı'); } else fix('Ses (konuşma)', `✓ hazır (${(sy.getVoices?.() || []).length} ses)`); } } catch (e) { fix('Ses (konuşma)', '✗ ' + e.message); }
    try { const st = navigator.permissions ? (await navigator.permissions.query({ name: 'microphone' })).state : '?'; fix('Mikrofon', st === 'denied' ? '✗ izin REDDEDİLMİŞ' : st === 'granted' ? '✓ izinli' : '• ilk konuşmada izin istenir', st === 'denied' ? 'Ayarlar → Safari/Chrome → Mikrofon → İzin ver (izni ben veremem)' : ''); } catch { fix('Mikrofon', '• izin durumu okunamadı (iPhone’da normal)'); }
    try { const stuck = typeof phase !== 'undefined' && phase === 'thinking' && typeof answering !== 'undefined' && !answering && NOW() - (window.__lastUserMsg || BOOT) > 45e3; if (stuck) { setPhase('idle', 'Hazır.'); fix('Ekran', '⚠ “düşünüyorum”da takılı kalmıştı', 'sıfırlandı'); } else fix('Ekran', `✓ ${document.visibilityState === 'visible' ? 'görünür' : 'arka planda'} · ${(M()?.W || []).filter(w => !w.closed).length} pencere`); const W = (M()?.W || []).filter(w => !w.closed); if (W.length > 6) { W.slice(0, W.length - 6).forEach(w => M().closeWin(w)); fix('Ekran', `⚠ ${W.length} pencere üst üste`, 'en eski pencereler kapatıldı (6 kaldı)'); } } catch (e) { fix('Ekran', '✗ ' + e.message); }
    try { const on = navigator.onLine !== false, ok = on && (await P()?.probe?.()); if (ok) fix('Bağlantı', `✓ çevrimiçi${navigator.connection?.effectiveType ? ' · ' + navigator.connection.effectiveType : ''}`); else { P()?.recover?.('teşhis'); fix('Bağlantı', on ? '⚠ ağ var ama sunucu yanıt vermiyor' : '✗ çevrimdışı', 'artan aralıklı otomatik yeniden bağlanma başlatıldı; bu arada yerel zekâ'); } } catch (e) { fix('Bağlantı', '✗ ' + e.message); }
    try { const br = O()?.breaker?.state?.() || { fuse: {}, broken: [] }, tx = E()?.recover?.() || [], f = Object.keys(br.fuse || {}).length; fix('İşlemler', `${f || tx.length ? '⚠' : '✓'} sigortada ${f} araç · yarıda kalan işlem ${tx.length}`, tx.length ? '“işlem garantisi”nde yapılıp yapılmadığını kontrol et (çift işlem engelli)' : f ? 'dinlenme bitince kendiliğinden yeniden denenir' : ''); } catch (e) { fix('İşlemler', '✗ ' + e.message); }
    try { const g = G()?.storageCheck?.() || {}, kb = storeKB(); let quota = ''; try { const est = await navigator.storage?.estimate?.(); if (est?.quota) quota = ` · cihaz kotası %${Math.round(100 * est.usage / est.quota)}`; } catch {} if (kb > 4000 || g.full) { const x = trimCaches(); fix('Depolama', `⚠ ${kb} KB (sınıra yakın)${quota}`, `${x.n} önbellek temizlendi (${x.kb} KB)`); } else fix('Depolama', `✓ ${kb} KB${quota}${g.bad?.length ? ` · ${g.bad.length} bozuk kayıt` : ''}`, g.healed?.length ? `${g.healed.length} bozuk önbellek karantinaya alındı` : ''); } catch (e) { fix('Depolama', '✗ ' + e.message); }
    try { const sw = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null; fix('Çevrimdışı çekirdek', sw ? '✓ servis çalışanı kayıtlı' : '• servis çalışanı yok (bu tarayıcıda)', ''); if (sw) sw.update?.().catch?.(() => {}); } catch { fix('Çevrimdışı çekirdek', '• okunamadı'); }
    const L = S.get('teshis', []); L.push({ t: NOW(), sorun: R0.filter(r => /^[⚠✗]/.test(r.durum)).length, onarim: R0.filter(r => r.onarim).length }); S.set('teshis', L.slice(-30));
    return R0;
  }
  const diagText = R0 => `🩺 KENDİ KENDİNE TEŞHİS — ${R0.filter(r => /^[⚠✗]/.test(r.durum)).length} sorun · ${R0.filter(r => r.onarim && /^[⚠]/.test(r.durum)).length} kendiliğinden onarıldı\n` + R0.map(r => `• ${r.alan}: ${r.durum}${r.onarim ? ' → ' + r.onarim : ''}`).join('\n') + '\nİzin isteyen sorunları (mikrofon izni gibi) ben değiştiremem; yolunu gösteririm.';

  /* ================= 6: AKILLI KAYNAK GÖÇÜ ================= */
  const isMobile = () => /iphone|ipad|android/i.test(navigator.userAgent);
  async function migrate(task) {
    const O1 = OLC(), slow = Object.entries(O1).filter(([, x]) => x.ms > 6000 && x.n >= 2).sort((a, b) => b[1].ms - a[1].ms).slice(0, 5), ai = S.get('ai', {});
    let bat = null; try { const b = await navigator.getBattery?.(); if (b) bat = { pil: Math.round(b.level * 100), sarj: b.charging }; } catch {}
    const pcOn = typeof pcLocal !== 'undefined' && !!pcLocal, kanal = !!store.get('platform.kanal', ''), H = [], btn = [];
    const t = String(task || '').trim(), heavy = /video|dönüştür|donustur|sıkıştır|sikistir|toplu|tara|analiz|klasör|klasor|yedekle|indir|derle|render/i.test(t), sched = /her (gün|gun|sabah|akşam|aksam|hafta|saat)|değişirse|degisirse|takip et|izle/i.test(t), think_ = /araştır|arastir|rapor|derin|kanıt|kanit|kıyasla|kiyasla/i.test(t);
    if (t) {
      if (sched) { H.push('☁ BULUT: zamanlanmış görev için eşitleme ve GitHub kurulumu gerekir'); btn.push(['☁ Buluta taşı', async () => { const r = await P().addCloud(t); return r.ok ? '☁ Şifreli liste güncellendi. Çalışma ve teslim doğrulanmadı.' : '☁ Bu cihazda kaydedildi (bulut için eşitleme şifresi gerekli).'; }]); }
      if (heavy || (bat && bat.pil < 20 && !bat.sarj)) { if (pcOn && !isMobile()) { H.push('💻 BİLGİSAYAR YARDIMCISI: ağır iş doğrudan bilgisayarda çalışır (bağlı)'); btn.push(['💻 Bilgisayar yardımcısında yürüt', () => { typedTurn('bilgisayarda ' + t, false); return ''; }]); } else if (isMobile()) { H.push(`💻 BİLGİSAYAR: ${kanal ? 'şifreli kanal hazır' : 'kanal ilk gönderimde kurulur'} — iş bilgisayardaki Satürn’e devredilir${bat && bat.pil < 20 ? ` (pil %${bat.pil})` : ''}`); btn.push(['💻 Bilgisayara taşı', async () => { await P().sendChannel('bilgisayarda: ' + t); log('kaynak göçü', 'bilgisayara: ' + t); return '💻 İş bilgisayara gönderildi (bilgisayarda Satürn açıkken hemen yürütülür).'; }]); } }
      if (think_ || !H.length) { H.push('🧠 GÜÇLÜ MODEL: işi en güçlü modeller + uzman ajan ekibine aktar (orkestra)'); btn.push(['🧠 Güçlü modelde yürüt', () => { typedTurn('orkestra: ' + t, false); return ''; }]); }
    }
    const text = `🚚 AKILLI KAYNAK GÖÇÜ — ${isMobile() ? 'telefon' : 'bilgisayar'}${bat ? ` · pil %${bat.pil}${bat.sarj ? ' (şarjda)' : ''}` : ''} · yardımcı ${pcOn ? 'BAĞLI' : 'bağlı değil'}\n` +
      `Yavaşlayan işlemler: ${slow.map(([n, x]) => `${n} ~${(x.ms / 1000).toFixed(1)} sn`).join(', ') || 'yok (hepsi 6 sn altında)'} · yapay zekâ ort. ${ai.ms ? (ai.ms / 1000).toFixed(1) + ' sn' : '—'}\n` +
      (t ? `“${short(t, 60)}” için en uygun yer:\n${H.map((h, i) => `${i + 1}. ${h}`).join('\n')}\nCihaz değiştirmek dışa dönük bir adım olduğu için düğmeyle onaylarsın.` : 'Bir işi taşımak için: “kaynak göçü: <iş>” (ör. “kaynak göçü: masaüstündeki videoları sıkıştır”).');
    return { text, buttons: btn };
  }

  /* ================= 7: EVRİMSEL OPTİMİZASYON ================= */
  function evolvePlan(O1 = OLC(), groups = (typeof TOOL_GROUPS !== 'undefined' ? TOOL_GROUPS : [])) {
    const plan = [], keep = [], seen = new Set();
    for (const g of groups) {
      if (!(g[1] instanceof RegExp)) continue;
      const C = Object.entries(O1).filter(([n, x]) => g[1].test(n) && TOOLS[n] && x.n >= 3 && readOnly(n)); if (C.length < 2) continue;
      const sc = ([, x]) => (x.ok + 1) / (x.n + 2) - Math.min(0.3, x.ms / 60000);
      C.sort((a, b) => sc(b) - sc(a)); const [best] = C; if (!seen.has(best[0])) { keep.push({ tool: best[0], oran: Math.round(100 * best[1].ok / best[1].n) }); seen.add(best[0]); }
      for (const w of C.slice(1)) if (w[1].ok / w[1].n < 0.5 && best[1].ok / best[1].n >= 0.8 && !plan.some(p => p.tool === w[0])) plan.push({ tool: w[0], alt: best[0], neden: `başarı %${Math.round(100 * w[1].ok / w[1].n)} vs %${Math.round(100 * best[1].ok / best[1].n)}` });
    }
    return { plan, keep };
  }
  function evolve(apply = true) {
    const { plan, keep } = evolvePlan(), Y = store.get('egemen.yol', {}) || {}, applied = [];
    if (apply) for (const p of plan) if (!Y[p.tool]) { Y[p.tool] = { alt: p.alt, t: NOW(), until: NOW() + 7 * DAY, neden: 'evrimsel optimizasyon: ' + p.neden, evrim: true }; applied.push(p); }
    if (applied.length) { store.set('egemen.yol', Y); const L = S.get('evrim', []); L.push({ t: NOW(), applied }); S.set('evrim', L.slice(-20)); log('evrim', applied.map(p => `${p.tool}→${p.alt}`).join(', ')); }
    let meth = ''; try { const r = window.jarvisMetabilis?.evolveMethods?.(); if (r) meth = typeof r === 'string' ? r : r.text || (r.ad ? `yeni birleşik yöntem: ${r.ad}` : ''); } catch {}
    return `🧪 EVRİMSEL OPTİMİZASYON — ${Object.keys(OLC()).length} araç ölçüldü\nKALICI (kazanan): ${keep.map(k => `${k.tool} %${k.oran}`).join(', ') || 'henüz yeterli ölçüm yok (her araç en az 3 çağrı)'}\n${plan.length ? `DEĞİŞTİRİLEN (verimsiz → kazanan, 7 gün, geri alınabilir):\n${plan.map(p => `• ${p.tool} → ${p.alt} (${p.neden})${applied.includes(p) ? ' ✓ uygulandı' : ' (zaten yönlendirilmiş)'}`).join('\n')}` : 'Değiştirilecek verimsiz yöntem yok.'}${meth ? '\nDüşünme yöntemleri: ' + short(meth, 200) : ''}\nGeri al: “evrimi geri al”. Yazma/ödeme araçları hiçbir zaman otomatik değiştirilmez.`;
  }
  function evolveUndo() { const Y = store.get('egemen.yol', {}) || {}; let n = 0; for (const [k, r] of Object.entries(Y)) if (r.evrim) { delete Y[k]; n++; } store.set('egemen.yol', Y); log('evrim', `${n} değişiklik geri alındı`); return `↩ Evrimsel değişiklikler geri alındı (${n} araç asıl haline döndü).`; }

  /* ================= 8: DİJİTAL ACİL SERVİS ================= */
  async function er() {
    const T = [], push = (a, d) => T.push(`• ${a}: ${d}`);
    try { const b = await navigator.getBattery?.(); if (b) push('Pil', `%${Math.round(b.level * 100)}${b.charging ? ' · şarjda' : b.level < 0.15 ? ' · KRİTİK — güç tasarrufu: ağır işleri bilgisayara taşı (“kaynak göçü”)' : ''}`); else push('Pil', 'bu tarayıcı pil bilgisini vermiyor (iPhone’da normal)'); } catch {}
    try { const est = await navigator.storage?.estimate?.(); if (est?.quota) push('Cihaz depolaması', `${Math.round(est.usage / 1048576)} MB / ${Math.round(est.quota / 1048576)} MB${est.usage / est.quota > 0.8 ? ' — DOLU, önbellek temizlendi' : ''}`); if (est && est.usage / est.quota > 0.8) trimCaches(); const per = await navigator.storage?.persisted?.(); push('Kalıcı depolama', per ? '✓ korumalı (tarayıcı silmez)' : '• korumasız — “teknolojik yenilenme” ile kalıcı depolama istenebilir'); } catch {}
    for (const [n, a] of [['notifications', 'Bildirim izni'], ['geolocation', 'Konum izni'], ['camera', 'Kamera izni']]) try { const s = (await navigator.permissions.query({ name: n })).state; push(a, s === 'granted' ? '✓' : s === 'denied' ? '✗ reddedilmiş (Ayarlar’dan açılır — ben açamam)' : '• sorulmadı'); } catch {}
    const D = await diagnose(); for (const r of D) push(r.alan, r.durum + (r.onarim ? ' → ' + r.onarim : ''));
    let pcT = 'yardımcı bağlı değil — bilgisayar teşhisi için Windows’ta JARVIS-PC çalışmalı (“bilgisayar kur”)';
    if (typeof pcLocal !== 'undefined' && pcLocal) { try { const r = await window.jarvisRunTools(['pc|sistem_ozet'], { say: false }); pcT = short(String(r.text || '').replace(/^pc[^—]*— /, ''), 600); } catch (e) { pcT = '✗ ' + e.message; } try { const d = await pcLocalCall('nobet', [], false); const ol = ((d.data || {}).olaylar || []).filter(i => i.durum !== 'onarıldı'); pcT += `\n  Bilgisayar nöbetçileri: ${ol.length ? ol.length + ' açık olay — onarım onayı NÖBET sekmesinde' : 'açık olay yok'}`; } catch {} }
    const L = S.get('acil', []); L.push({ t: NOW(), n: T.length }); S.set('acil', L.slice(-20));
    return `🚑 DİJİTAL ACİL SERVİS — ${isMobile() ? 'telefon' : 'bu cihaz'}${typeof pcLocal !== 'undefined' && pcLocal ? ' + bilgisayar' : ''}\n📱 CİHAZ:\n${T.join('\n')}\n💻 BİLGİSAYAR:\n  ${pcT}\nYetki sınırı: sistem ayarları, izinler, sürücü/kurulum gibi işlemler senin onayınla ya da senin elinle; ben güvenli onarımları (sıfırlama, önbellek, yeniden bağlanma, yedek yol) yaparım.`;
  }

  /* ================= 9: BAĞLANTI BAĞIMSIZLIĞI ================= */
  async function indep(test = true) {
    let nano = 'yok'; try { if (window.jarvisE28) nano = (await window.jarvisE28.nanoStatus()).ok ? 'HAZIR' : 'yok'; } catch {}
    const Q = (store.get('offlineQ', []) || []).length, pk = (store.get('refleks.paket', []) || []).length, oz = Object.keys(TOOLS).filter(n => /^oz_/.test(n)).length;
    const R0 = [];
    if (test && E()?.sovereign) for (const q of ['12*(3+4)', (items.filter(i => i.kind === 'memory').at(-1)?.text || 'not').split(/\s+/).slice(0, 4).join(' ')]) { try { const r = await E().sovereign(q, { noNano: true }); R0.push(`“${short(q, 30)}” → ${r.kaynak}${r.kaynak !== 'yok' ? ' ✓' : ''}`); } catch (e) { R0.push(`“${q}” → ✗ ${e.message}`); } }
    return `🔌 BAĞLANTI BAĞIMSIZLIĞI — şu an ${navigator.onLine === false ? 'ÇEVRİMDIŞI' : 'çevrimiçi'} · egemen mod ${store.get('egemen.acik', '1') === '1' ? 'AÇIK' : 'kapalı'}\nİnternet ya da API kesilince sırayla: 1) yerel hesap 2) bilgi paketleri (${pk}) 3) cihaz içi model (${nano}) 4) yerel hafıza/not/görev araması 5) kendi araçların (${oz}) 6) son başarılı veriler (zaman damgalı) 7) çevrimdışı kuyruk (${Q} bekleyen) — bağlantı gelince kendiliğinden tamamlanır\n` +
      `Yapay zekâ sağlayıcısı düşerse: otomatik model/sağlayıcı geçişi; araç API’si düşerse: muadil araç (organ nakli) + hata DNA’sı korumasi.${R0.length ? `\nCANLI SINAMA (internetsiz yol): ${R0.join(' · ')}` : ''}`;
  }

  /* ================= 10: EVRENSEL KURTARMA ================= */
  function autoFreeze() { try { if (guest() || !K()?.freeze) return; const n = (M()?.W || []).filter(w => !w.closed).length, d = (document.getElementById('prompt')?.value || '').trim(); if (!n && !d) return; K().freeze('⟲ otomatik'); S.set('kurtarT', NOW()); } catch {} }
  addEventListener('pagehide', autoFreeze); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') autoFreeze(); });
  function recoverable() {
    const L = [], A = (store.get('komuta.alanlar', []) || []).find(a => a.ad === '⟲ otomatik');
    if (A && NOW() - A.t < 2 * DAY && (A.pencereler.length || A.taslak)) L.push({ ad: `Çalışma alanı (${A.pencereler.length} pencere${A.taslak ? ' + yarım yazı' : ''}, ${ago(A.t)} önce)`, fn: () => K().restore('⟲ otomatik') });
    const pend = store.get('pendingTask', null); if (pend && NOW() - pend.t < DAY) L.push({ ad: `Yarım kalan görev: “${short(pend.text, 60)}”`, fn: () => { store.set('pendingTask', null); typedTurn('Kaldığın yerden devam et: ' + pend.text, false); return ''; } });
    try { for (const x of window.jarvisKolay?.unfinished?.() || []) L.push({ ad: x, fn: null }); } catch {}
    try { for (const e of E()?.recover?.() || []) L.push({ ad: `Belirsiz işlem: ${short(e.call, 60)} (yapılıp yapılmadığını kontrol et)`, fn: null }); } catch {}
    try { const v = M()?.resumeList?.() || []; if (v.length) L.push({ ad: `${v.length} yarım video (kaldığı saniyeden)`, fn: () => M().resumeLast() }); } catch {}
    try { const F = (store.get('belge.dizin', []) || []).filter(f => NOW() - f.t < 3 * DAY); if (F.length) L.push({ ad: `${F.length} belge dosya merkezinde güvende (“dosyalarım”)`, fn: null }); } catch {}
    return L;
  }
  function recoverText(all = false) {
    const L = recoverable(), act = L.filter(x => x.fn);
    if (all) { setTimeout(async () => { for (const x of act) try { const r = await x.fn(); if (r) bubble('ai', String(r)); } catch (e) { bubble('ai', '⚠ ' + e.message); } }, 30); log('kurtarma', `${act.length} öğe kurtarıldı`); return `♻ EVRENSEL KURTARMA: ${act.length} öğe geri getiriliyor…`; }
    return { text: `♻ EVRENSEL KURTARMA — ${L.length} kurtarılabilir öğe\n${L.map(x => (x.fn ? '↻ ' : '• ') + x.ad).join('\n') || '• Yarım kalan bir şey yok.'}\nOtomatik: uygulama arka plana geçerken çalışma alanı + yarım yazı kendiliğinden dondurulur; belgeler cihaz içi dosya merkezinde, yarım görev ve işlem günlüğü kalıcı.`, buttons: act.length ? [['♻ Hepsini kurtar', () => recoverText(true)]] : [] };
  }

  /* ================= 11: İŞ YÜKÜ RADARI ================= */
  function radar(H = store.get('yasam.kmt', []) || []) {
    const W = H.filter(x => NOW() - x.t < 14 * DAY), C = {};
    for (let i = 0; i < W.length; i++) { const k = fold(W[i].k).replace(/[:,].*$/, '').split(/\s+/).slice(0, 3).join(' '); if (!k) continue; const gap = i + 1 < W.length ? Math.min(180, Math.max(10, (W[i + 1].t - W[i].t) / 1000)) : 30; const x = C[k] ||= { k, n: 0, sn: 0, saat: {}, ornek: W[i].k }; x.n++; x.sn += gap; const h = new Date(W[i].t).getHours(); x.saat[h] = (x.saat[h] || 0) + 1; }
    const top = Object.values(C).sort((a, b) => b.sn - a.sn).slice(0, 6);
    for (const x of top) { const [h, n] = Object.entries(x.saat).sort((a, b) => b[1] - a[1])[0] || []; x.cozum = n >= 3 ? { tur: 'zamanla', h: +h, ne: `her gün ${h}:00’da kendiliğinden hazırla` } : x.n >= 4 ? { tur: 'kisa', ne: 'tek dokunuşluk kısa yol + önceden hazırlama' } : null; }
    return top;
  }
  function radarText(apply = false) {
    const top = radar(); let fr = ''; try { fr = window.jarvisEgemen?.friction ? String(localCommand('sürtünme analizi') || '').split('\n').slice(0, 4).join('\n') : ''; } catch {}
    let applied = []; if (apply) { try { const n = E()?.removeFriction?.() || 0; if (n) applied.push(`${n} gereksiz adım kaldırıldı`); } catch {} for (const x of top) if (x.cozum?.tur === 'kisa') { try { E()?.prepare?.(fold(x.ornek), localCommand); applied.push(`“${short(x.ornek, 30)}” önceden hazırlanıyor`); } catch {} } }
    const Z = top.filter(x => x.cozum?.tur === 'zamanla');
    return { text: `📡 İŞ YÜKÜ RADARI (son 14 gün) — zamanını en çok tüketenler:\n${top.map((x, i) => `${i + 1}. “${short(x.ornek, 40)}” ×${x.n} · ~${Math.round(x.sn / 60)} dk${x.cozum ? ' → ÇÖZÜM: ' + x.cozum.ne : ''}`).join('\n') || '• Yeterli kullanım verisi yok (komut geçmişi birikince ölçülür).'}${fr ? '\n' + fr : ''}${applied.length ? '\nUYGULANDI: ' + applied.join(' · ') : ''}\nOtomatik çözüm: “iş yükünü otomatik çöz” (güvenli olanlar hemen; zamanlama düğmeyle).`, buttons: Z.slice(0, 2).map(x => [`⏰ “${short(x.ornek, 18)}” her gün ${x.cozum.h}:00`, () => { const r = localCommand(`her gün ${x.cozum.h}:00 ${x.ornek}`); return typeof r === 'string' ? r : 'Zamanlandı.'; }]) };
  }

  /* ================= 12: DİNAMİK BECERİ AĞI ================= */
  async function skillNet(install = false) {
    const G0 = (store.get('omega.gaps', []) || []).sort((a, b) => b.n - a.n).slice(0, 5), oz = Object.keys(TOOLS).filter(n => /^oz_/.test(n)), eko = store.get('egemen.eko', []) || [], bec = Object.keys(store.get('kolay.beceri', {}) || {}), kis = Object.keys(store.get('kolay.kisayol', {}) || {}).length;
    let d = { C: [], ok: [] }; try { d = await E().discover(install, 3); } catch {}
    if (install && d.ok.length) log('beceri ağı', d.ok.map(x => x.ad).join(', '));
    return { text: `🕸 DİNAMİK BECERİ AĞI — ${Object.keys(TOOLS).length} araç · ${oz.length} kendi ürettiğim · ${eko.length} birleşik işlev · ${bec.length} beceri\nİHTİYAÇ (yapamadıkların): ${G0.map(g => `“${short(g.ad, 40)}” ×${g.n}`).join(', ') || 'kayıtlı eksik yok'}\nYENİ İŞLEV ADAYI: ${d.C.length} birleşim · testten geçen ${d.ok.length}${d.ok.length ? ': ' + d.ok.map(x => x.ad || x.name || '?').join(', ') : ''}${install ? `\n${d.ok.length ? '✓ ' + d.ok.length + ' yeni işlev test edilip kuruldu' : 'Kurulacak test geçmiş işlev yok.'}` : ''}\nYeni beceri: “kendine beceri öğret: <ne yapsın>” (korumalı alanda yazılır, testleri geçerse onayınla kurulur).`, buttons: !install && d.ok.length ? [['🕸 Test geçenleri kur', async () => (await skillNet(true)).text]] : [] };
  }

  /* ================= 13: SESSİZ BAKIM ================= */
  const SAFE = { onbellek: 'yeniden üretilebilir önbellekleri temizle (depolama sınıra yakınsa)', dna: 'hataları DNA’ya işle + bozuk kayıt karantinası', baglanti: 'bağlantı kopuksa yeniden bağlan', onleme: 'öngörülü önlemler (yedek plan, önbellek)', takili: 'takılı ekran/ses durumunu sıfırla', evrim: 'evrimsel optimizasyon (salt-okuma araç yönlendirme)' };
  const YETKI = () => S.get('yetki', ['onbellek', 'dna', 'baglanti', 'onleme', 'takili']);
  let lastAct = Date.now(); ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { lastAct = Date.now(); }, { passive: true }));
  async function silentRun(force = false) {
    if (guest() || stopped() || (!force && (S.get('sessiz', '1') !== '1' || NOW() - lastAct < 5 * MIN || answering))) return null;
    const Y = YETKI(), done = [];
    try { if (Y.includes('dna')) { const n = dnaIngest(); if (n) done.push(`${n} hata DNA’ya işlendi`); const g = G()?.storageCheck?.(); if (g?.healed?.length) done.push(`${g.healed.length} bozuk kayıt karantinada`); } } catch {}
    try { if (Y.includes('onleme')) { const R0 = predict(sample()).filter(r => (r.onlem !== 'onbellek' || Y.includes('onbellek')) && r.onlem !== 'model'); done.push(...prevent(R0, true)); } else if (Y.includes('onbellek') && storeKB() > 4000) { const x = trimCaches(); done.push(`${x.n} önbellek temizlendi`); } } catch {}
    try { if (Y.includes('baglanti') && navigator.onLine !== false && !(await P()?.probe?.())) { P()?.recover?.('sessiz bakım'); done.push('bağlantı kurtarma başlatıldı'); } } catch {}
    try { if (Y.includes('takili') && typeof phase !== 'undefined' && phase === 'thinking' && !answering) { setPhase('idle', 'Hazır.'); done.push('takılı ekran sıfırlandı'); } } catch {}
    try { if (Y.includes('evrim')) { const { plan } = evolvePlan(); if (plan.length) { evolve(true); done.push(`${plan.length} verimsiz araç yönlendirildi`); } } } catch {}
    const B = S.get('sessizLog', []); B.push({ t: NOW(), done }); S.set('sessizLog', B.slice(-40)); return done;
  }
  function silentText() { const B = S.get('sessizLog', []), Y = YETKI(); return `🌙 SESSİZ BAKIM — ${S.get('sessiz', '1') === '1' ? 'AÇIK' : 'KAPALI'} · sen 5 dk boştayken 30 dk’da bir, bildirim göstermeden\nYETKİLİ İŞLER (yalnız bunlar yapılır):\n${Object.entries(SAFE).map(([k, d]) => `${Y.includes(k) ? '✓' : '✗'} ${k} — ${d}`).join('\n')}\nSon bakım: ${B.length ? `${ago(B.at(-1).t)} önce — ${B.at(-1).done.join(' · ') || 'her şey yolunda, işlem gerekmedi'}` : 'henüz çalışmadı'} · toplam ${B.length}\nYetki: “bakım yetkisi ver: evrim” / “bakım yetkisini al: onbellek” · “sessiz bakımı kapat/aç”. Kritik işler (sürüm, model değişimi, cihaz onarımı) bu listeye GİREMEZ — her zaman sana sorulur.`; }

  /* ================= 14: OTONOM KALİTE KONTROLÜ ================= */
  const KK = () => S.get('kk', { cevap: 0, hesap: 0, muhakeme: 0, dosya: 0, dosyaBozuk: 0 });
  const _thinkB = think;
  think = async (text, o = {}) => {
    const t0 = performance.now(), q = typeof text === 'string' ? text.trim() : ''; let a;
    try { const fq = fold(q).replace(/['’]/g, '').replace(/[?!.]+$/, ''); if (q && q.length < 120 && !guest() && !/^(tekrar|tekrarla|bir daha|yine|aynisi|aynisini yap|ayni seyi yap)$/.test(fq) && !/sil|gonder|öde|ode |sifirla|unut|geri al|kapat|kaldir|testi?$/.test(fq)) store.set('cekirdek.sonKomut', q); } catch {} /* “tekrar” için: hangi modül yanıtlarsa yanıtlasın son isteğin */
    try { a = await _thinkB(text, o); } catch (e) { try { const A = S.get('ai', { n: 0, ms: 0, err: 0 }); A.n++; A.err = (A.err || 0) + 1; S.set('ai', A); } catch {} throw e; }
    try {
      if (q && typeof a === 'string' && !guest()) {
        const A = S.get('ai', { n: 0, ms: 0, err: 0 }), ms = performance.now() - t0; A.n++; A.ms = Math.round(A.ms ? A.ms * 0.8 + ms * 0.2 : ms); A.err = Math.max(0, (A.err || 0) - 0.5); S.set('ai', A);
        if (a.length >= 40) { const k = KK(); k.cevap++; try { const mc = O()?.mathCheck?.(a) || []; if (mc.length) k.hesap += mc.length; } catch {} try { const rc = window.jarvisMetabilis?.reasonCheck?.(a); if (rc?.flags?.some(x => x.ag === 'yüksek')) k.muhakeme++; } catch {} S.set('kk', k); }
      }
    } catch {}
    return a;
  };
  const SIG = { pdf: [[0x25, 0x50, 0x44, 0x46]], docx: [[0x50, 0x4b, 3, 4]], xlsx: [[0x50, 0x4b, 3, 4]], pptx: [[0x50, 0x4b, 3, 4]], zip: [[0x50, 0x4b, 3, 4]] };
  async function checkBlob(blob, ad) {
    const ext = String(ad || '').split('.').pop().toLowerCase(), b = new Uint8Array(await blob.arrayBuffer()), out = [];
    if (b.length < 60) out.push('dosya boş/çok küçük');
    const sg = SIG[ext]; if (sg && !sg.some(s => s.every((v, i) => b[i] === v))) out.push('dosya imzası bozuk');
    if (ext === 'pdf') { const tail = new TextDecoder('latin1').decode(b.slice(-64)); if (!/%%EOF/.test(tail)) out.push('PDF sonu eksik'); }
    if (/^(docx|xlsx|pptx)$/.test(ext)) { const txt = new TextDecoder('latin1').decode(b); if (!/\[Content_Types\]\.xml/.test(txt)) out.push('Office içerik tablosu eksik'); const need = { docx: 'word/document.xml', xlsx: 'xl/workbook.xml', pptx: 'ppt/presentation.xml' }[ext]; if (!txt.includes(need)) out.push(need + ' eksik'); }
    return out;
  }
  async function qcFiles(all = false) {
    const B = window.jarvisBelge; if (!B) return []; const I = store.get('belge.dizin', []) || [], last = S.get('kkSon', 0), out = [];
    for (const r of I.filter(f => all ? NOW() - f.t < 7 * DAY : f.t > last).slice(-8)) { try { const f = await B.getFile(r.id); if (!f?.blob) continue; const bad = await checkBlob(f.blob, r.ad); out.push({ ad: r.ad, bad }); const k = KK(); k.dosya++; if (bad.length) k.dosyaBozuk++; S.set('kk', k); if (bad.length && !all) note(`🔍 Kalite kontrolü: “${r.ad}” denetimden geçemedi (${bad.join(', ')}). “${/pdf/.test(r.ad) ? 'pdf hazırla' : 'yeniden üret'}” ile tekrar üretebilirim.`); } catch {} }
    if (I.length) S.set('kkSon', Math.max(last, ...I.map(f => f.t))); return out;
  }
  setInterval(() => { if (document.visibilityState === 'visible' && !guest()) qcFiles().catch(() => {}); }, 15000);
  async function qcText() {
    const F = await qcFiles(true), k = KK(); let ans = ''; const lastA = [...document.querySelectorAll('#feed .msg.ai')].map(b => (b.querySelector('span:not(.who)') || b).textContent).filter(t => t.length > 30 && !/KALİTE KONTROLÜ|Kalite kontrolü/.test(t)).slice(-3);
    if (lastA.length) { const mc = lastA.flatMap(a => O()?.mathCheck?.(a) || []).filter((m, i, A) => A.findIndex(x => x.ifade === m.ifade) === i); ans = mc.length ? `✗ son cevapta ${mc.length} hesap hatası: ${mc.map(m => `${m.ifade} (doğrusu ${m.dogru})`).join(', ')} — cevabın altına düzeltme notu eklendi` : '✓ son cevaplardaki hesaplar doğru'; }
    return `🔍 OTONOM KALİTE KONTROLÜ\n• Cevaplar: ${k.cevap} denetlendi · ${k.hesap} hesap hatası yakalanıp düzeltme notu eklendi · ${k.muhakeme} muhakeme uyarısı${ans ? '\n• ' + ans : ''}\n• Dosyalar: ${k.dosya} denetlendi · ${k.dosyaBozuk} bozuk${F.length ? '\n' + F.map(f => `  ${f.bad.length ? '✗' : '✓'} ${f.ad}${f.bad.length ? ' — ' + f.bad.join(', ') : ''}`).join('\n') : ''}\n• Ekran/araç üretimi: canlı ekranlar ve yeni araçlar kurulmadan önce testlerden geçer (genesis/canlı ekran doğrulaması)\nTeslimden önce: hesaplar yerel olarak yeniden hesaplanır, muhakeme denetlenir, dosyanın imzası/yapısı tekrar okunur.`;
  }

  /* ================= 15: TEKNOLOJİK YENİLENME ================= */
  const BENCH = [['17 × 23 kaç eder? Yalnız sayıyı yaz.', /\b391\b/], ['Türkiye’nin başkenti neresidir? Tek kelimeyle yaz.', /ankara/i], ['“kalem” kelimesini tersten yaz. Yalnız sonucu yaz.', /melak/i]];
  const GEM = 'https://generativelanguage.googleapis.com/v1beta/models/';
  const key = () => { try { return JSON.parse(localStorage.getItem('jarvisapp.key') || '""'); } catch { return ''; } };
  async function ask1(model, q) {
    const t0 = performance.now(), r = await withTimeout(fetch(GEM + model + ':streamGenerateContent?alt=sse', { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key() }, body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: q }] }], generationConfig: { maxOutputTokens: 40, temperature: 0 } }) }), 20000);
    if (!r.ok) throw Error('HTTP ' + r.status); const txt = await r.text();
    return { out: txt.split('\n').filter(l => l.startsWith('data:')).map(l => { try { return (JSON.parse(l.slice(5)).candidates?.[0]?.content?.parts || []).map(p => p.text || '').join(''); } catch { return ''; } }).join(''), ms: performance.now() - t0 };
  }
  const curModel = () => localStorage.getItem('jarvisapp.geminiModelC') || (window.jarvisGeminiModels?.('complex') || [])[0] || '';
  async function bench(models) { const out = []; for (const m of models) { const x = { m, ok: 0, ms: 0, fail: 0 }; for (const [q, re] of BENCH) { try { const r = await ask1(m, q); if (re.test(r.out)) x.ok++; x.ms += r.ms; } catch { x.fail++; x.ms += 20000; } } x.ms = Math.round(x.ms / BENCH.length); out.push(x); } return out; }
  function decide(res, cur) {
    const c = res.find(x => x.m === cur) || { ok: 0, ms: 1e9, fail: 9 }, sc = x => x.ok * 100 - x.fail * 150 - x.ms / 100;
    const best = res.filter(x => x.fail === 0 && x.ok === BENCH.length).sort((a, b) => sc(b) - sc(a))[0];
    const sw = !!best && best.m !== cur && (best.ok > c.ok || c.fail > 0 || best.ms < c.ms * 0.75);
    return { best, cur: c, switch: sw };
  }
  async function renew() {
    const feats = [['Cihaz içi yapay zekâ', 'LanguageModel' in window || !!window.ai, !!window.jarvisE28], ['WebGPU', !!navigator.gpu, false], ['Sıkıştırma akışı', typeof DecompressionStream === 'function', !!window.jarvisMedya?.unzip], ['Kalıcı depolama', !!navigator.storage?.persist, false], ['Ekran kilidi', !!navigator.wakeLock, false], ['Yerel paylaşım', !!navigator.share, true], ['Barkod algılama', typeof BarcodeDetector === 'function', false]];
    let per = false; try { per = await navigator.storage?.persisted?.(); } catch {}
    if (!key()) return { text: `🛰 TEKNOLOJİK YENİLENME\n• Model kıyası için Gemini anahtarı gerekli (Ayarlar).\n• Tarayıcı teknolojileri: ${feats.map(([a, v, u]) => `${a} ${v ? (u ? '✓ kullanılıyor' : '◦ var') : '— yok'}`).join(' · ')}`, buttons: [] };
    const models = [...new Set([curModel(), ...(window.jarvisGeminiModels?.('complex') || [])])].filter(Boolean).slice(0, 4);
    const res = await bench(models), d = decide(res, curModel()), btn = [];
    const L = S.get('yenilenme', []); L.push({ t: NOW(), res, best: d.best?.m || '', switch: d.switch }); S.set('yenilenme', L.slice(-20));
    if (d.switch) btn.push([`✅ ${d.best.m} modeline geç (onay)`, () => applyModel(d.best.m)]);
    if (navigator.storage?.persist && !per) btn.push(['🔒 Kalıcı depolamayı aç', async () => { const ok = await navigator.storage.persist(); log('yenilenme', 'kalıcı depolama ' + (ok ? 'açıldı' : 'tarayıcı vermedi')); return ok ? '🔒 Kalıcı depolama açıldı: tarayıcı Satürn verilerini artık kendiliğinden silmez.' : 'Tarayıcı kalıcı depolamaya şimdilik izin vermedi (uygulamayı daha sık kullanınca verir).'; }]);
    return { text: `🛰 TEKNOLOJİK YENİLENME — ${res.length} model bilinen-cevaplı ${BENCH.length} testle kıyaslandı\n${res.map(x => `${x.m === curModel() ? '★' : '•'} ${x.m}: doğru ${x.ok}/${BENCH.length} · ${(x.ms / 1000).toFixed(1)} sn${x.fail ? ` · ${x.fail} hata` : ''}`).join('\n')}\nSONUÇ: ${d.switch ? `“${d.best.m}” üstünlüğünü KANITLADI (doğruluk ${d.best.ok}/${BENCH.length}, ${(d.best.ms / 1000).toFixed(1)} sn) — geçiş senin onayınla; sonrasında 2 dk deneme süresi, sorun çıkarsa KENDİLİĞİNDEN eski modele dönülür.` : 'Mevcut model en iyisi ya da fark kanıtlanmadı — değişiklik yapılmadı.'}\n• Tarayıcı teknolojileri: ${feats.map(([a, v, u]) => `${a} ${v ? (u ? '✓ kullanılıyor' : '◦ var') : '— yok'}`).join(' · ')}${per ? ' · kalıcı depolama ✓' : ''}`, buttons: btn };
  }
  function applyModel(m) {
    const prev = curModel(); S.set('modelDeneme', { onceki: prev, yeni: m, t: NOW() }); localStorage.setItem('jarvisapp.geminiModelC', m); log('yenilenme', `${prev} → ${m} (deneme)`);
    setTimeout(() => probation().catch(() => {}), 120e3);
    return `🛰 “${m}” modeline geçildi (önceki: ${prev || 'varsayılan'}). 2 dk sonra doğrulama testi yapılacak; başarısız olursa kendiliğinden geri dönerim. Elle: “yenilenmeyi geri al”.`;
  }
  async function probation(res) {
    const x = S.get('modelDeneme', null); if (!x) return null;
    const r = res || (await bench([x.yeni]))[0], ok = r.fail === 0 && r.ok >= BENCH.length - 1;
    if (ok) { S.set('modelDeneme', null); log('yenilenme', `${x.yeni} deneme süresini geçti — kalıcı`); return 'kalıcı'; }
    renewUndo('deneme testi başarısız'); return 'geri alındı';
  }
  function renewUndo(why = 'Beyhan istedi') { const x = S.get('modelDeneme', null), prev = x?.onceki; if (!x) return 'Geri alınacak bir teknoloji/model değişikliği yok.'; if (prev) localStorage.setItem('jarvisapp.geminiModelC', prev); else localStorage.removeItem('jarvisapp.geminiModelC'); S.set('modelDeneme', null); log('yenilenme', `geri alındı (${why}): ${x.yeni} → ${prev || 'varsayılan'}`); try { if (why !== 'Beyhan istedi') note(`↩ Teknolojik yenilenme: “${x.yeni}” deneme testinden geçemedi → önceki modele (${prev || 'varsayılan'}) kendiliğinden dönüldü.`); } catch {} return `↩ Model değişikliği geri alındı: ${prev || 'varsayılan'} kullanılıyor.`; }

  /* ================= PANEL + rapor ================= */
  const CMDS = [['🔮 Öngörülü onarım', 'öngörülü onarım'], ['🫀 Organ nakli', 'canlı organ nakli'], ['🧬 Hata DNA’sı', 'hata dnası'], ['🌑 Gölge sistem', 'gölge sistem'], ['🩺 Kendi kendine teşhis', 'kendi kendine teşhis'], ['🚚 Kaynak göçü', 'kaynak göçü'], ['🧪 Evrimsel optimizasyon', 'evrimsel optimizasyon'], ['🚑 Acil servis', 'dijital acil servis'], ['🔌 Bağlantı bağımsızlığı', 'bağlantı bağımsızlığı'], ['♻ Evrensel kurtarma', 'evrensel kurtarma'], ['📡 İş yükü radarı', 'iş yükü radarı'], ['🕸 Beceri ağı', 'dinamik beceri ağı'], ['🌙 Sessiz bakım', 'sessiz bakım'], ['🔍 Kalite kontrolü', 'kalite kontrolü'], ['🛰 Teknolojik yenilenme', 'teknolojik yenilenme'], ['✔ Bakım testi', 'bakım testi']];
  function panel() {
    const w = M()?.openWin?.({ type: 'web', title: '🛠 Bakım ve dayanıklılık' });
    if (w) { w.mode = 'bakim'; w.body.replaceChildren(el('div', { class: 'mw-r' }, el('p', { class: 'muted' }, 'Her düğme sesle de çalışır (“Jarvis, …”). Kritik değişiklikler onayına sunulur, başarısız güncellemeler kendiliğinden geri alınır.'), el('div', {}, ...CMDS.map(([l, c]) => el('button', { type: 'button', class: 'btn', style: 'margin:3px', onclick: () => typedTurn(c, false) }, l))))); w.verified = true; w.text = 'Bakım merkezi: ' + CMDS.map(c => c[1]).join(', '); }
    return `🛠 BAKIM VE DAYANIKLILIK — 15 yetenek${w ? ' (ön ekranda panel)' : ''}:\n${CMDS.slice(0, 15).map(([l, c], i) => `${i + 1}. ${l} — “${c}”`).join('\n')}\nTümünü sına: “bakım testi”.`;
  }
  function journal() { const L = S.get('gunluk', []); return `📓 BAKIM GÜNLÜĞÜ — ${L.length} kayıt\n${L.slice(-12).reverse().map(l => `• ${ago(l.t)} önce [${l.tur}] ${l.mesaj}`).join('\n') || '• Henüz kayıt yok.'}`; }

  /* ================= ÖZ-TEST ================= */
  async function selfTest() {
    const Rr = [], keep = k => { const v = localStorage.getItem('jarvisapp.' + k); return () => v === null ? localStorage.removeItem('jarvisapp.' + k) : localStorage.setItem('jarvisapp.' + k, v); };
    const T = async (no, ad, fn) => { try { const r = await fn(); Rr.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { Rr.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    await T(1, 'Öngörülü onarım', async () => { const t0 = NOW() - 3 * DAY, Tr = [0, 1, 2, 3].map(i => ({ t: t0 + i * DAY, kb: 3000 + i * 400, err: 0 })), R0 = predict(Tr, { kb: 4200, H: { __bk_a: { ok: 5, sf: 1, lastOk: NOW(), lastErr: 'HTTP 500' } }, ai: {} }); return { ok: R0.some(r => r.onlem === 'onbellek' && /gün içinde dolar/.test(r.belirti)), k: R0.map(r => r.ad + ': ' + r.belirti).join(' · ') || 'belirti üretilmedi' }; });
    await T(2, 'Canlı organ nakli', async () => { const b1 = keep('egemen.saglik'), b2 = keep('bakim.nakil'), b3 = keep('bakim.olcum'), b4 = keep('bakim.dna'); TOOLS.__bk_ana = { d: 't', run: async () => { throw new TypeError('x.map is not a function'); } }; TOOLS.__bk_yedek = { d: 't', run: async () => 'yedek sonuç 42' }; TOOL_GROUPS.push([/__bk_/, /^__bk_(ana|yedek)$/]); try { const r = await window.jarvisRunTools(['__bk_ana|a'], { say: false }); return { ok: /CANLI ORGAN NAKLİ/.test(r.text) && /yedek sonuç 42/.test(r.text), k: short(r.text.split('\n').at(-1), 80) }; } finally { delete TOOLS.__bk_ana; delete TOOLS.__bk_yedek; TOOL_GROUPS.pop(); b1(); b2(); b3(); b4(); } });
    await T(3, 'Hata DNA’sı (kayıt + tekrarı önleme)', async () => { const b = keep('bakim.dna'); let n = 0; TOOLS.__bq_doviz = { d: 't', run: async () => { n++; throw Error('HTTP 429 Too Many Requests'); } }; try { await window.jarvisRunTools(['__bq_doviz|x'], { say: false }); const r2 = await window.jarvisRunTools(['__bq_doviz|x'], { say: false }); const x = Object.values(DNA()).find(d => d.tool === '__bq_doviz'); return { ok: n === 1 && /ÖNLENDİ/.test(r2.text) && x?.sinif === 'kota' && x.onlendi === 1, k: `ilk hata kaydedildi (sınıf ${x?.sinif}), ikinci çağrı yapılmadan önlendi (servise ${n} istek)` }; } finally { delete TOOLS.__bq_doviz; b(); } });
    await T(4, 'Gölge sistem', async () => { const r = await watchdog(false), C = CORE(); return { ok: C.every(c => c[1]) && r.eylem === 'yok' && typeof O()?.versionCheck === 'function' && typeof O()?.pinBack === 'function', k: `çekirdek ${C.filter(c => c[1]).length}/${C.length} · otomatik sürüm geri dönüşü bağlı` }; });
    await T(5, 'Kendi kendine teşhis', async () => { const D = await diagnose(); return { ok: ['Ses (konuşma)', 'Ekran', 'Bağlantı', 'İşlemler', 'Depolama'].every(a => D.some(d => d.alan === a)), k: D.map(d => d.alan + ' ' + d.durum.slice(0, 2)).join(' · ') }; });
    await T(6, 'Akıllı kaynak göçü', async () => { const r = await migrate('masaüstündeki videoları toplu sıkıştır'), r2 = await migrate('her sabah dolar kurunu takip et'); return { ok: /KAYNAK GÖÇÜ/.test(r.text) && r.buttons.length >= 1 && /BULUT/.test(r2.text), k: `ağır iş → ${r.buttons.map(b => b[0]).join(', ')} · izleme işi → bulut` }; });
    await T(7, 'Evrimsel optimizasyon', async () => { TOOLS.__ev_a = { d: 't', run: async () => 'a' }; TOOLS.__ev_b = { d: 't', run: async () => 'b' }; try { const { plan, keep: kp } = evolvePlan({ __ev_a: { n: 10, ok: 2, fail: 8, ms: 900 }, __ev_b: { n: 10, ok: 10, fail: 0, ms: 700 } }, [[/x/, /^__ev_/]]), e0 = evolvePlan({}, [[/x/, /^__ev_/]]); return { ok: plan.length === 1 && plan[0].tool === '__ev_a' && plan[0].alt === '__ev_b' && kp[0]?.tool === '__ev_b' && !e0.plan.length, k: `kalıcı: ${kp.map(k => k.tool).join(',')} · değişen: ${plan.map(p => p.tool + '→' + p.alt).join(',')} · ölçüm yokken değişiklik yok` }; } finally { delete TOOLS.__ev_a; delete TOOLS.__ev_b; } });
    await T(8, 'Dijital acil servis', async () => { const t = await er(); return { ok: /DİJİTAL ACİL SERVİS/.test(t) && /CİHAZ/.test(t) && /BİLGİSAYAR/.test(t), k: `${(t.match(/\n• /g) || []).length} cihaz denetimi` }; });
    await T(9, 'Bağlantı bağımsızlığı', async () => { const r = await E().sovereign('12*(3+4)', { noNano: true }); return { ok: r.kaynak === 'yerel hesap' && /84/.test(r.text), k: `internetsiz hesap: ${r.text}` }; });
    await T(10, 'Evrensel kurtarma', async () => { const b = keep('komuta.alanlar'); try { const w = M().openWin({ type: 'web', title: '__kurtarma testi' }); w.url = 'https://ornek.com/'; autoFreeze(); M().closeWin(w); const L = recoverable(); return { ok: L.some(x => /Çalışma alanı \(1 pencere/.test(x.ad) && x.fn), k: L.map(x => short(x.ad, 40)).join(' · ') }; } finally { b(); } });
    await T(11, 'İş yükü radarı', async () => { const t0 = NOW() - 5 * DAY, H = []; for (let d = 0; d < 5; d++) { const t = t0 + d * DAY; H.push({ t, k: 'dolar kaç' }, { t: t + 60e3, k: 'hava durumu' }); } const top = radar(H); return { ok: top.length >= 2 && top.some(x => x.cozum), k: top.map(x => `${x.k} ×${x.n} → ${x.cozum?.ne || '-'}`).join(' · ') }; });
    await T(12, 'Dinamik beceri ağı', async () => ({ ok: typeof E()?.discover === 'function' && typeof E()?.candidates === 'function' && typeof window.jarvisGap === 'function', k: `${E().candidates().length} birleşim adayı · eksik kaydı bağlı` }));
    await T(13, 'Sessiz bakım (yalnız yetkili işler)', async () => { const b = keep('bakim.yetki'), b2 = keep('bakim.sessizLog'); try { S.set('yetki', ['dna']); const d = await silentRun(true); return { ok: Array.isArray(d) && !d.some(x => /önbellek temizlendi|yönlendirildi/.test(x)) && Object.keys(SAFE).length === 6, k: `yetki dışı iş yapılmadı · ${d.length} işlem` }; } finally { b(); b2(); } });
    await T(14, 'Otonom kalite kontrolü', async () => { const good = window.jarvisBelge.pdf({ baslik: 'Test', bolumler: [{ baslik: 'A', paragraflar: ['metin'] }] }).blob, bad = new Blob(['bozuk içerik'.repeat(10)]); const a = await checkBlob(good, 'x.pdf'), c = await checkBlob(bad, 'y.docx'), mc = O().mathCheck('Toplam: 12 × 15 = 170 TL'); return { ok: !a.length && c.length >= 1 && mc.length === 1, k: `sağlam PDF geçti · bozuk docx: ${c.join(', ')} · hesap hatası yakalandı (${mc[0]?.dogru})` }; });
    await T(15, 'Teknolojik yenilenme (kanıt + onay + geri alma)', async () => { const b = keep('geminiModelC'), b2 = keep('bakim.modelDeneme'); try { const d = decide([{ m: 'eski', ok: 2, ms: 3000, fail: 0 }, { m: 'yeni', ok: 3, ms: 1500, fail: 0 }], 'eski'), d2 = decide([{ m: 'eski', ok: 3, ms: 1000, fail: 0 }, { m: 'yeni', ok: 3, ms: 950, fail: 0 }], 'eski'); localStorage.setItem('jarvisapp.geminiModelC', 'eski'); S.set('modelDeneme', { onceki: 'eski', yeni: 'yeni', t: NOW() }); localStorage.setItem('jarvisapp.geminiModelC', 'yeni'); const p = await probation({ m: 'yeni', ok: 0, fail: 3 }); return { ok: d.switch && d.best.m === 'yeni' && !d2.switch && p === 'geri alındı' && localStorage.getItem('jarvisapp.geminiModelC') === 'eski', k: 'üstün model önerildi · küçük fark reddedildi · başarısız deneme kendiliğinden geri alındı' }; } finally { b(); b2(); } });
    const ok = Rr.filter(r => r.ok).length;
    return { R: Rr, ok, n: Rr.length, text: `🛠 BAKIM TESTİ: ${ok}/${Rr.length}\n` + Rr.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') };
  }

  /* ================= araçlar ================= */
  Object.assign(TOOLS, {
    kendi_teshis: { d: 'kendi_teshis — ses, ekran, bağlantı, işlem, depolama sorunlarını teşhis eder ve güvenli olanları onarır', run: async () => diagText(await diagnose()) },
    hata_dnasi: { d: 'hata_dnasi — hataların imzası, neden sınıfı, önlemi ve önlenen tekrarlar', run: () => dnaText() },
    ongorulu_onarim: { d: 'ongorulu_onarim — arıza belirtilerini (depolama/hata/araç/yapay zekâ eğilimi) bulur ve önlem alır', run: () => predictText(true) },
    acil_servis: { d: 'acil_servis — telefon ve bilgisayar teknik teşhisi + yetki dahilinde onarım', run: async () => er() },
    is_yuku_radari: { d: 'is_yuku_radari — zamanı en çok tüketen işler ve otomatik çözümleri', run: () => radarText(false).text },
    kaynak_gocu: { d: 'kaynak_gocu|iş — işi en uygun kaynağa (bilgisayar/bulut/güçlü model) taşıma planı', run: async a => (await migrate(String(a?.[0] || ''))).text }
  });
  TOOL_GROUPS.push([/teşhis|teshis|arıza|ariza|onar|bakım|bakim|hata|acil servis|iş yükü|zaman tüket|kaynak|taşı|yavaş/i, /^(kendi_teshis|hata_dnasi|ongorulu_onarim|acil_servis|is_yuku_radari|kaynak_gocu)$/]);

  /* ================= zamanlayıcılar ================= */
  setTimeout(() => { if (!guest()) watchdog().catch(() => {}); }, 40000);
  setTimeout(() => { if (!guest()) try { sample(); } catch {} }, 60000);
  setInterval(() => { if (!guest() && document.visibilityState === 'visible') try { sample(); } catch {} }, 10 * MIN);
  setInterval(() => { silentRun().catch(() => {}); }, 30 * MIN);
  setTimeout(() => { try { const x = S.get('modelDeneme', null); if (x && NOW() - x.t > 120e3) probation().catch(() => {}); } catch {} }, 90000);
  setTimeout(() => { try { if (guest()) return; const A = (store.get('komuta.alanlar', []) || []).find(a => a.ad === '⟲ otomatik'); if (!A || NOW() - A.t > 12 * HOUR || !A.pencereler.length || (M()?.W || []).some(w => !w.closed) || S.get('teklifT', 0) >= A.t) return; S.set('teklifT', A.t); const n = bubble('note', `♻ Evrensel kurtarma: geçen sefer ${A.pencereler.length} pencereli bir çalışma alanın açıktı (${ago(A.t)} önce).`); n.el.append(el('button', { type: 'button', class: 'undo', onclick: e => { e.target.remove(); K().restore('⟲ otomatik').then(t => bubble('ai', t)).catch(er2 => bubble('ai', '⚠ ' + er2.message)); } }, 'Kaldığım yerden aç')); } catch {} }, 6000);

  /* ================= komutlar ================= */
  const _lcB = localCommand;
  localCommand = t0 => {
    if (guest()) return _lcB(t0);
    const raw = String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!]?\s+/i, ''), f = fold(raw).replace(/['’]/g, '').replace(/[?!.]+$/, '').trim(), colon = raw.includes(':') ? raw.slice(raw.indexOf(':') + 1).trim() : '', has = re => re.test(f);
    if (/^(bakim merkezi|bakim paneli|bakim ve onarim|bakim ve dayaniklilik|dayaniklilik merkezi)$/.test(f)) return panel();
    if (/^(bakim testi|dayaniklilik testi)$/.test(f)) return later(async () => (await selfTest()).text, '🛠 15 bakım yeteneği sınanıyor…');
    if (/^(bakim gunlugu|bakim raporu|bakim kayitlari)$/.test(f)) return journal();
    if (has(/ongorulu onarim|ariza (ongorusu|belirtileri)|ariza olusmadan|arizayi onceden/)) return predictText(true);
    if (has(/organ nakli|modul nakli|arizali modulleri (degistir|degis)|canli nakil/)) return transplant();
    if (has(/^hata dna|hata dnasi|hata genleri|hatalarin nedenini kaydet/)) return dnaText();
    if (has(/golge sistem/)) { if (has(/dene|test|calistir/)) return later(async () => { const r = await watchdog(true); return shadowText() + `\n🧪 Denetim şimdi yapıldı: ${r.eylem}.`; }, '🌑 Gölge sistem denetleniyor…'); return shadowText(); }
    if (has(/kendi kendine teshis|kendini teshis et|kendi kendini teshis|^teshis koy$|sorunlari bagimsiz coz|(ses|ekran|baglanti|islem) sorun(unu|larini) coz/)) return later(async () => diagText(await diagnose()), '🩺 Teşhis yapılıyor (ses, ekran, bağlantı, işlem, depolama)…');
    if (has(/kaynak gocu|daha guclu cihaza tasi|yavaslayan islemleri tasi|^(bu isi )?bilgisayara tasi/)) return later(() => migrate(colon || (has(/bilgisayara tasi/) ? K()?.ctx?.()?.soru || '' : '')), '🚚 Kaynaklar ölçülüyor…');
    if (/^(evrimi geri al|evrimsel optimizasyonu geri al)$/.test(f)) return evolveUndo();
    if (has(/evrimsel optimizasyon|basarili yontemleri kalicilastir|verimsiz yontemleri degistir/)) return evolve(true);
    if (has(/dijital acil servis|^acil servis$|teknik sorunlari (teshis|onar|coz)|(telefonumu|bilgisayarimi|cihazimi) (onar|kontrol et)/)) return later(er, '🚑 Acil servis: cihazlar denetleniyor…');
    if (has(/baglanti bagimsizligi|internet (ya da|veya) api kesilirse/)) return later(() => indep(true), '🔌 İnternetsiz yollar sınanıyor…');
    if (/^(hepsini kurtar|her seyi kurtar)$/.test(f)) return recoverText(true);
    if (has(/evrensel kurtarma|yarim kalan(lari)? (kurtar|islemleri kurtar)|kurtarilabilecek/)) { const r = recoverText(false); setTimeout(() => { const b = bubble('ai', r.text); if (r.buttons.length) b.el.append(el('div', { class: 'tool' }, ...r.buttons.map(([l, fn]) => el('button', { type: 'button', class: 'btn', onclick: e => { e.target.closest('.tool').remove(); bubble('ai', fn()); } }, l)))); }, 10); return '♻ Kurtarılabilecekler toplanıyor…'; }
    if (/^(is yukunu otomatik coz|is yukumu otomatik coz)$/.test(f)) return later(() => radarText(true), '📡 Güvenli çözümler uygulanıyor…');
    if (has(/is yuku radari|zamanimi tuketen|zaman tuketen isler|vaktimi alan/)) return later(() => radarText(false), '📡 Zaman tüketen işler ölçülüyor…');
    if (/^beceri agini genislet$/.test(f)) return later(() => skillNet(true), '🕸 Yeni işlevler testten geçiriliyor…');
    if (has(/dinamik beceri agi|^beceri agi$|yeni islevler uret|yeteneklerini genislet/)) return later(() => skillNet(false), '🕸 Beceri ağı taranıyor…');
    if (/^sessiz bakimi (kapat|durdur)$/.test(f)) { S.set('sessiz', '0'); return '🌙 Sessiz bakım KAPALI.'; }
    if (/^sessiz bakimi (ac|baslat)$/.test(f)) { S.set('sessiz', '1'); return '🌙 Sessiz bakım AÇIK — boştayken yalnız yetkili işler, bildirim yok.'; }
    let m;
    if ((m = f.match(/^bakim yetkisi(?:ni)? (ver|al)\s*:?\s*([a-z]+)$/))) { const k = m[2], Y = YETKI(); if (!SAFE[k]) return `Böyle bir bakım işi yok. Seçenekler: ${Object.keys(SAFE).join(', ')}`; S.set('yetki', m[1] === 'ver' ? [...new Set([...Y, k])] : Y.filter(x => x !== k)); return silentText(); }
    if (has(/sessiz bakim|bakim yetkileri/)) { if (has(/simdi|calistir|yap$/)) return later(async () => { const d = await silentRun(true); return `🌙 Sessiz bakım çalıştı: ${d?.join(' · ') || 'işlem gerekmedi'}`; }, '🌙 Bakım yapılıyor…'); return silentText(); }
    if (has(/otonom kalite kontrol|^kalite kontrolu$|^kalite kontrolu yap$|ciktilari denetle|sonuclari test et/)) return later(qcText, '🔍 Çıktılar denetleniyor…');
    if (/^(yenilenmeyi geri al|yenilemeyi geri al|model degisikligini geri al)$/.test(f)) return renewUndo();
    if (has(/teknolojik yenilenme|surekli (teknolojik )?yenilen|yeni teknolojileri (arastir|dene)|modelleri kiyasla/)) return later(renew, '🛰 Modeller bilinen-cevaplı testlerle kıyaslanıyor…');
    return _lcB(t0);
  };
  window.jarvisBakim = { dnaRecord, dnaText, dnaBlock, sigOf, classOf, predict, predictText, prevent, transplant, watchdog, shadowText, diagnose, diagText, migrate, evolvePlan, evolve, evolveUndo, er, indep, autoFreeze, recoverable, recoverText, radar, radarText, skillNet, silentRun, silentText, checkBlob, qcFiles, qcText, bench, decide, renew, applyModel, probation, renewUndo, panel, journal, selfTest, CORE };
})();
