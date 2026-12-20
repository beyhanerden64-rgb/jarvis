'use strict';
/* SATÜRN 43.1 — AEGIS SYSTEM: DİJİTAL BAĞIŞIKLIK MOTORU (7 motorun 4.’sü — 10 işlev, tek komuta bağlı)
 *  1 SÜREKLİ SAĞLIK   — uygulama açıkken 10 dk’da bir: hata hızı, araç başarısı, bellek/depolama, API sağlığı, kasa, güvenlik → 0–100 SAĞLIK SKORU + geçmiş eğrisi
 *  2 GÜVENLİK AÇIĞI   — yapılandırma zayıflıkları: kilit, kısa PIN, şifresiz anahtar, https/CSP, otonomi genişliği, eşitleme parolası, eski sürüm… → çözüm önerisiyle
 *  3 ANOMALİ          — son 7 günün saatlik tabanına göre z-puanı: hata patlaması, araç başarısızlığı, API gecikmesi, depolama sıçraması
 *  4 YETKİSİZ ERİŞİM  — kilit + PIN deneme sınırı + sızdırma kalkanı + kritik işlemde kimlik doğrulama; YENİ: kilit açıksa uygulama 5 dk arka planda kalınca KENDİLİĞİNDEN kilitlenir
 *  5 VERİ BÜTÜNLÜĞÜ   — kritik kayıtların yapı denetimi (hasta, kasa, görev, hafıza) + SHA-256 parmak izi; beklenmeyen kayıp (%30+ kayıt düşüşü) yakalanır
 *  6 API DENETİMİ     — her servis için başarı oranı, ortalama gecikme (tarayıcı ölçümü), yetki reddi; bekçi yoklamalarıyla birleşik
 *  7 OTOMATİK KURTARMA — araç sigortası, takılan ekran/mikrofon sıfırlama, bozuk kayıt karantinası, model yedeğine geçiş (mevcut)
 *  8 YEDEK + SÜRÜM    — günlük cihaz yedeği, şifreli bulut eşitleme, bozuk güncellemede önceki sürüm (mevcut)
 *  9 AJAN YETKİ DENETİMİ — 100 katalog + özel ajanların araç kutuları, görev ağının onay kuralı, kamera/mikrofon araçları → ihlal raporu
 * 10 ACİL GÜVENLİK    — “acil güvenlik”: otonom döngüler durur + otonomi “her şeyi sor” + kamera/mikrofon/ses bekçisi kapanır + uygulama kilitlenir;
 *                       kaldırmak kimlik doğrulaması ister */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('aegis.' + k, d), set: (k, v) => store.set('aegis.' + k, v) };
  const O = () => window.jarvisOmega;
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const DAY = 864e5, H = 3600e3, nf = (x, d = 0) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: d });
  const hostOf = u => { try { return new URL(u, location.href).host; } catch { return ''; } };

  /* ---------------- 3: metrik örnekleri + anomali ---------------- */
  function sample() {
    const now = Date.now(), errs = (store.get('appErrors', []) || []).filter(e => now - (e.t || 0) < H).length;
    const ops = (typeof opLog !== 'undefined' ? opLog : []).filter(o => now - (o.t || 0) < H), fail = ops.filter(o => /başarısız/.test(o.status || '')).length;
    const res = performance.getEntriesByType?.('resource') || [], ext = res.filter(r => hostOf(r.name) && hostOf(r.name) !== location.host && r.duration > 0).slice(-200);
    let kb = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); kb += ((localStorage.getItem(k) || '').length + k.length) * 2 / 1024; } } catch {}
    return { t: now, err: errs, fail, ops: ops.length, lat: ext.length ? Math.round(ext.reduce((a, r) => a + r.duration, 0) / ext.length) : null, kb: Math.round(kb) };
  }
  function anomalies(L = S.get('metrik', []), cur = L.at(-1)) {
    if (!cur) return [];
    const base = L.filter(x => cur.t - x.t > H && cur.t - x.t < 7 * DAY), out = [];
    const chk = (k, ad, min, fmt = x => nf(x)) => { const v = base.map(x => x[k]).filter(x => x != null); if (v.length < 6 || cur[k] == null) return; const m = v.reduce((a, b) => a + b, 0) / v.length, sd = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length) || 1, z = (cur[k] - m) / sd; if (z > 3 && cur[k] - m >= min) out.push({ k, ad, z: +z.toFixed(1), v: cur[k], m, text: `${ad}: ${fmt(cur[k])} (normal ${fmt(m)}, z=${nf(z, 1)})` }); };
    chk('err', 'Saatlik hata sayısı', 3); chk('fail', 'Saatlik araç başarısızlığı', 3); chk('lat', 'Ortalama API gecikmesi (ms)', 800); chk('kb', 'Depolama (KB)', 500);
    return out;
  }

  /* ---------------- 1: sürekli sağlık ---------------- */
  function healthScore(s = sample()) {
    const parts = [], add = (ad, puan, not) => parts.push({ ad, puan: Math.max(0, Math.min(100, Math.round(puan))), not });
    add('Hatalar', 100 - s.err * 12, `${s.err} hata/saat`);
    add('Araç başarısı', s.ops ? 100 * (1 - s.fail / s.ops) : 100, s.ops ? `${s.ops - s.fail}/${s.ops}` : 'işlem yok');
    const g = store.get('grdLast', null), gr = g?.res || [], gok = gr.filter(r => r.ok).length; add('Servisler', gr.length ? 100 * gok / gr.length : 90, gr.length ? `${gok}/${gr.length} çalışıyor` : 'bekçi taraması bekleniyor');
    add('Depolama', s.kb > 4500 ? 40 : s.kb > 3500 ? 70 : 100, `${nf(s.kb)} KB`);
    const ks = window.jarvisKasa?.status?.(); add('Anahtar kasası', ks ? (ks.plain ? 60 : 100) : 80, ks ? ks.mode : '—');
    const sc = store.get('bagisik.lastScan', null); add('Güvenlik', !sc ? 90 : sc.lvl === 'TEMİZ' ? 100 : sc.lvl === 'DİKKAT' ? 75 : 40, sc ? sc.lvl : 'tarama yok');
    const h = store.get('omega.health', null); add('Sürüm sağlığı', !h ? 90 : h.ok ? 100 : 30, h ? (h.ok ? 'sağlam' : h.bad?.join('; ')) : '—');
    const A = anomalies(), an = A.length; add('Anomali', 100 - an * 25, an ? A.map(a => a.ad).join(', ') : 'yok');
    const score = Math.round(parts.reduce((a, p) => a + p.puan, 0) / parts.length);
    return { score, parts, A };
  }
  let lastRun = 0;
  async function loop(force = false) {
    if (guest() || (!force && (document.hidden || Date.now() - lastRun < 9 * 60000))) return null; lastRun = Date.now();
    const s = sample(), L = S.get('metrik', []); L.push(s); S.set('metrik', L.filter(x => Date.now() - x.t < 8 * DAY).slice(-1200));
    const hs = healthScore(s), Hh = S.get('skor', []); Hh.push({ t: s.t, s: hs.score }); S.set('skor', Hh.slice(-500));
    if (hs.A.length) { const last = S.get('anomaliT', 0); if (Date.now() - last > 3 * H) { S.set('anomaliT', Date.now()); try { note('🛡 AEGIS anomali: ' + hs.A.map(a => a.text).join(' · ')); } catch {} } const AL = S.get('anomali', []); AL.push({ t: s.t, A: hs.A.map(a => a.text) }); S.set('anomali', AL.slice(-60)); }
    if (hs.score < 50 && Date.now() - S.get('lowT', 0) > 6 * H) { S.set('lowT', Date.now()); try { note(`🛡 AEGIS: sistem sağlığı düşük (${hs.score}/100) — “aegis durumu”`); } catch {} }
    return hs;
  }
  setTimeout(() => loop(true), 40000); setInterval(() => loop(), 10 * 60000);

  /* ---------------- 2: güvenlik açığı taraması ---------------- */
  function vulnScan() {
    const V = [], add = (s, t, fix) => V.push({ s, t, fix });
    if (!lock.on()) add('orta', 'Uygulama kilidi kapalı — telefonu alan herkes hasta ve kasa verilerini görür', 'Ayarlar → Kilit: Face ID/parmak izi ya da PIN');
    else if (!store.get('lockCred', '') && store.get('lockPin', '') && S.get('pinLen', 6) <= 4) add('düşük', '4 haneli PIN kolay tahmin edilir', '6+ haneli PIN ya da biyometrik kilit');
    const ks = window.jarvisKasa?.status?.(); if (ks && ks.plain) add('yüksek', `${ks.plain} API anahtarı şifresiz duruyor`, 'Sayfayı yenile (kasa otomatik şifreler); olmazsa tarayıcıyı güncelle');
    if (location.protocol !== 'https:' && !/^(localhost|127\.)/.test(location.hostname)) add('yüksek', 'Şifresiz bağlantı (http)', 'https adresinden aç');
    if (!document.querySelector('meta[http-equiv="Content-Security-Policy"]')) add('orta', 'İçerik güvenlik politikası (CSP) yok', 'Yayın sürümünü kullan');
    const lv = store.get('set.otonomYetki', 'kayit'); if (lv === 'genis') add('düşük', 'Otonomi “geniş”: ev cihazları onaysız kontrol edilebilir', 'İstersen “otonomi kayıt” yap');
    if (window.jarvisSync?.enabled?.() && String(store.get('set.syncPass', '') || '').length < 10) add('orta', 'Eşitleme parolası kısa (<10 karakter) — şifreli yedek kaba kuvvete açık', '12+ karakterli parola');
    if (store.get('set.redact', '1') === '0') add('orta', 'Hassas veri gizleme KAPALI (TC/IBAN/kart yapay zekâya gidebilir)', 'Ayarlar → hassas veri gizleme: açık');
    const pol = store.get('policy', {}) || {}, loose = Object.entries(pol).filter(([k, v]) => v === 'serbest' && TOOLS[k]?.risky); if (loose.length) add('orta', `Kritik araçlar onaysız: ${loose.map(([k]) => k).join(', ')}`, 'Politikayı “sor” yap');
    const bk = S.get('lastIntegrity', null); if (!bk || Date.now() - bk.t > 3 * DAY) add('düşük', 'Veri bütünlüğü 3 günden uzun süredir denetlenmedi', '“veri bütünlüğü” komutu (AEGIS günlük yapar)');
    if (!window.jarvisSync?.enabled?.()) add('düşük', 'Bulut eşitleme kapalı — cihaz kaybında veri kaybı', 'Ayarlar → Bağlantı → Eşitleme');
    const att = store.get('bagisik.pin', { f: 0 }); if (att.f >= 3) add('yüksek', `${att.f} hatalı PIN denemesi kaydedildi`, 'PIN’i değiştir; telefonunu kimin kullandığını kontrol et');
    const ord = { yüksek: 0, orta: 1, düşük: 2 }; V.sort((a, b) => ord[a.s] - ord[b.s]); S.set('vuln', { t: Date.now(), n: V.length, yuksek: V.filter(v => v.s === 'yüksek').length });
    return { V, text: `🔓 GÜVENLİK AÇIĞI TARAMASI: ${V.length ? V.length + ' bulgu' : 'açık bulunamadı ✓'}\n${V.map(v => `${v.s === 'yüksek' ? '🔴' : v.s === 'orta' ? '🟠' : '⚪'} ${v.t}\n   → ${v.fix}`).join('\n')}` };
  }
  try { const f = document.getElementById('lockForm'); if (f) f.addEventListener('submit', () => { const v = document.getElementById('lockPin')?.value || ''; if (v) S.set('pinLen', v.length); }, true); } catch {}

  /* ---------------- 4: otomatik kilit ---------------- */
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    const mins = +store.get('set.autoLockMin', 5); if (!hiddenAt || !lock.on() || mins <= 0) return;
    if (Date.now() - hiddenAt >= mins * 60000) { try { lock.show(); const L = S.get('kilitLog', []); L.push({ t: Date.now(), dk: Math.round((Date.now() - hiddenAt) / 60000) }); S.set('kilitLog', L.slice(-30)); } catch {} }
    hiddenAt = 0;
  });

  /* ---------------- 5: veri bütünlüğü ---------------- */
  const CRIT = [['patients', 'hasta', x => x && typeof x === 'object' && (x.ad || x.name || x.id)], ['ledger', 'kasa', x => x && x.d && /gelir|gider/.test(x.type) && Number.isFinite(+x.amt)], ['items', 'kayıt (görev/not/hafıza)', x => x && x.kind && x.id], ['stock', 'stok', x => x && x.n != null]];
  async function sha(s) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 16); }
  async function integrity() {
    const prev = S.get('integrity', {}), cur = {}, R = [];
    for (const [k, ad, ok] of CRIT) {
      let raw = null, arr = null; try { raw = localStorage.getItem('jarvisapp.' + k); arr = raw ? JSON.parse(raw) : []; } catch { R.push({ ad, s: 'yüksek', t: `${ad} kaydı OKUNAMIYOR (bozuk JSON)` }); continue; }
      if (!Array.isArray(arr)) { R.push({ ad, s: 'yüksek', t: `${ad} kaydı liste değil (yapı bozulmuş)` }); continue; }
      const bad = arr.filter(x => !ok(x)).length, h = await sha(raw || '[]'); cur[k] = { n: arr.length, h, t: Date.now() };
      if (bad) R.push({ ad, s: 'orta', t: `${ad}: ${bad}/${arr.length} kayıtta eksik/bozuk alan` });
      const p = prev[k]; if (p && p.n >= 10 && arr.length < p.n * 0.7) R.push({ ad, s: 'yüksek', t: `${ad}: kayıt sayısı ${p.n} → ${arr.length} (BEKLENMEYEN KAYIP %${Math.round((1 - arr.length / p.n) * 100)}) — “yedekten dön” ile geri alabilirsin` });
    }
    S.set('integrity', cur); S.set('lastIntegrity', { t: Date.now(), n: R.length });
    return { R, cur, text: `🧾 VERİ BÜTÜNLÜĞÜ: ${R.length ? R.length + ' sorun' : 'sağlam ✓'}\n${CRIT.map(([k, ad]) => cur[k] ? `• ${ad}: ${cur[k].n} kayıt · parmak izi ${cur[k].h}` : '').filter(Boolean).join('\n')}${R.length ? '\n' + R.map(r => `${r.s === 'yüksek' ? '🔴' : '🟠'} ${r.t}`).join('\n') : ''}` };
  }
  setTimeout(() => { if (Date.now() - (S.get('lastIntegrity', {}).t || 0) > DAY) integrity().then(r => { if (r.R.some(x => x.s === 'yüksek')) try { note('🛡 AEGIS veri bütünlüğü: ' + r.R[0].t); } catch {} }).catch(() => {}); }, 60000);

  /* ---------------- 6: API denetimi ---------------- */
  function apiAudit() {
    const res = performance.getEntriesByType?.('resource') || [], lat = {}; res.forEach(r => { const h = hostOf(r.name); if (!h || h === location.host || !(r.duration > 0)) return; const x = lat[h] ||= { n: 0, ms: 0 }; x.n++; x.ms += r.duration; });
    const NET = window.jarvisBagisiklik?.NET || store.get('bagisik.net', {}), GH = store.get('grdHealth', {}), rows = [];
    const hosts = new Set([...Object.keys(NET), ...Object.keys(lat)]);
    for (const h of hosts) { const n = NET[h] || {}, l = lat[h]; const tot = n.n || l?.n || 0; if (!tot) continue; rows.push({ h, n: tot, ok: n.n ? 1 - (n.hata || 0) / n.n : null, ms: l ? Math.round(l.ms / l.n) : null, yetki: n.yetki || 0 }); }
    rows.sort((a, b) => b.n - a.n);
    const probes = Object.entries(GH).map(([name, x]) => ({ name, rate: (x.ok + x.fail) ? x.ok / (x.ok + x.fail) : null, last: x.last })).filter(x => x.rate != null);
    const bad = rows.filter(r => (r.ok != null && r.ok < 0.8 && r.n >= 5) || r.yetki >= 3 || (r.ms != null && r.ms > 4000));
    S.set('api', { t: Date.now(), n: rows.length, bad: bad.length });
    return { rows, bad, text: `🔌 API DENETİMİ — ${rows.length} servis\n${rows.slice(0, 10).map(r => `${bad.includes(r) ? '⚠' : '•'} ${r.h}: ${r.n} istek${r.ok != null ? ` · başarı %${Math.round(r.ok * 100)}` : ''}${r.ms != null ? ` · ort. ${nf(r.ms)} ms` : ''}${r.yetki ? ` · yetki reddi ${r.yetki}` : ''}`).join('\n') || '• henüz istek yok'}${probes.length ? `\nBEKÇİ YOKLAMALARI: ${probes.filter(p => p.last === false).map(p => p.name).join(', ') || 'hepsi son yoklamada çalışıyor ✓'} (${probes.length} kaynak)` : ''}${bad.length ? `\nSORUNLU: ${bad.map(r => r.h).join(', ')}` : ''}` };
  }

  /* ---------------- 9: ajan yetki denetimi ---------------- */
  function permAudit() {
    const C = O()?.CATALOG || [], cust = store.get('omega.agents', []) || [], V = [];
    C.forEach(a => (a.yetki || []).forEach(t => { if (!TOOLS[t]) V.push(`${a.ad}: olmayan araç “${t}”`); else if (TOOLS[t].risky || WRITE_TOOLS.has(t)) V.push(`${a.ad}: YAZMA/kritik araç “${t}”`); }));
    cust.forEach(a => (a.yetki || []).forEach(t => { if (TOOLS[t]?.risky || WRITE_TOOLS.has(t)) V.push(`özel ajan ${a.ad}: yazma aracı “${t}”`); }));
    const G = window.jarvisGorev; const samples = [['pc|dosya_sil|x', true], ['whatsapp_gonder|5551112233|selam', true], ['ortam_sesi|5', true], ['hesapla|2+2', false], ['pubmed|diz', false]];
    const gerr = G?.needsApproval ? samples.filter(([c, exp]) => G.needsApproval(c) !== exp).map(([c]) => c) : ['görev ağı yok'];
    gerr.forEach(c => V.push(`görev ağı onay kuralı beklenmedik: ${c}`));
    const lv = store.get('set.otonomYetki', 'kayit'), uyg = C.filter(a => a.rol === 'uygulayici' && (a.yetki || []).length);
    uyg.forEach(a => V.push(`uygulayıcı ${a.ad} araç taşıyor`));
    S.set('perm', { t: Date.now(), n: V.length });
    return { V, text: `🔐 AJAN YETKİ DENETİMİ: ${V.length ? V.length + ' İHLAL' : 'ihlal yok ✓'}\n• ${C.length} katalog ajanı + ${cust.length} özel ajan: yalnız okuma/hesap araçları ${V.some(v => /YAZMA|yazma/.test(v)) ? '✗' : '✓'}\n• Uygulayıcı rolü araçsız ✓ · otonom görev ağı: yazma/kritik/kamera-mikrofon adımları onaysız çalışmıyor ${gerr.length ? '✗' : '✓'}\n• Otonomi yetkisi: ${lv} (yalnız sen değiştirebilirsin)${V.length ? '\n' + V.slice(0, 8).map(v => '🔴 ' + v).join('\n') : ''}` };
  }

  /* ---------------- 10: acil güvenlik ---------------- */
  function panic() {
    const done = [];
    try { O().estop(); done.push('tüm otonom döngüler durdu'); } catch {}
    try { S.set('panicPrev', { lv: store.get('set.otonomYetki', 'kayit') }); store.set('set.otonomYetki', 'sor'); done.push('otonomi “her şeyi sor”'); } catch {}
    try { window.jarvisAlgi?.guardOff?.(); window.jarvisAlgi?.closeView?.(); done.push('kamera/mikrofon/ses bekçisi kapandı'); } catch {}
    try { if (typeof voiceSession !== 'undefined' && voiceSession.active) voiceSession.stop(''); } catch {}
    S.set('panic', { t: Date.now() }); const L = S.get('panicLog', []); L.push({ t: Date.now(), ne: 'açıldı' }); S.set('panicLog', L.slice(-20));
    try { if (lock.on()) { lock.show(); done.push('uygulama kilitlendi'); } else done.push('kilit kurulu değil (Ayarlar → Kilit önerilir)'); } catch {}
    return `🚨 ACİL GÜVENLİK AÇIK — ${done.join(' · ')}.\nYapay zekâ yine cevap verir ama hiçbir işlemi kendiliğinden yapmaz. Kaldırmak için: “acil güvenliği kaldır” (kimlik doğrulaması ister).`;
  }
  async function unpanic() {
    if (!S.get('panic', null)) return 'Acil güvenlik açık değil.';
    if (lock.on() && !(await lock.reauth())) return 'Kimlik doğrulanamadı — acil güvenlik açık kalıyor.';
    if (!lock.on() && !(await confirmAction('Acil güvenlik kaldırılsın mı? (otonom döngüler ve önceki yetki geri gelir)'))) return 'Acil güvenlik açık kalıyor.';
    try { O().unstop(); } catch {} const p = S.get('panicPrev', null); if (p) store.set('set.otonomYetki', p.lv);
    S.set('panic', null); const L = S.get('panicLog', []); L.push({ t: Date.now(), ne: 'kaldırıldı' }); S.set('panicLog', L.slice(-20));
    return '✅ Acil güvenlik kaldırıldı: otonom döngüler ve önceki yetki seviyesi geri geldi.';
  }

  /* ---------------- durum + test ---------------- */
  function status() {
    const hs = healthScore(), Hh = S.get('skor', []), spark = Hh.slice(-24).map(x => '▁▂▃▄▅▆▇█'[Math.min(7, Math.floor(x.s / 12.5))]).join('');
    return `🛡 AEGIS — DİJİTAL BAĞIŞIKLIK · SAĞLIK ${hs.score}/100 ${hs.score >= 85 ? '✓' : hs.score >= 60 ? '◐' : '⚠'}\n${hs.parts.map(p => `• ${p.ad}: ${p.puan} (${p.not})`).join('\n')}${spark ? `\n• Son ölçümler: ${spark}` : ''}\n• Acil güvenlik: ${S.get('panic', null) ? '🚨 AÇIK' : 'kapalı'} · otomatik kilit: ${lock.on() ? store.get('set.autoLockMin', 5) + ' dk' : 'kilit kurulu değil'}\nKomutlar: “güvenlik açığı taraması” · “anomali” · “veri bütünlüğü” · “api denetimi” · “ajan yetki denetimi” · “acil güvenlik” · “aegis testi”`;
  }
  async function aegisTest() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    await T(1, 'Sürekli sağlık kontrolü', async () => { const h = await loop(true); return { ok: h && h.score >= 0 && h.parts.length === 8, k: `skor ${h.score}/100 (8 bileşen) · 10 dk’da bir` }; });
    await T(2, 'Güvenlik açığı tespiti', async () => { const v = vulnScan(); return { ok: Array.isArray(v.V) && /GÜVENLİK AÇIĞI/.test(v.text), k: `${v.V.length} bulgu (${v.V.filter(x => x.s === 'yüksek').length} yüksek)` }; });
    await T(3, 'Hata ve anomali tespiti', async () => { const now = Date.now(), base = Array.from({ length: 30 }, (_, i) => ({ t: now - (i + 2) * H, err: i % 3 ? 0 : 1, fail: 0, lat: 300 + (i % 5) * 20, kb: 1000 })), cur = { t: now, err: 25, fail: 0, lat: 320, kb: 1000 }; const A = anomalies([...base, cur], cur); return { ok: A.length === 1 && A[0].k === 'err', k: `normalde ~0,3 hata/saat → 25 hata/saat: anomali yakalandı (z=${A[0]?.z})` }; });
    await T(4, 'Yetkisiz erişim engelleme', async () => ({ ok: typeof lock?.reauth === 'function' && !!window.jarvisBagisiklik?.leakCheck && window.jarvisBagisiklik.leakCheck('https://evil.example/x', {}) === null, k: `kilit ${lock.on() ? 'açık' : 'kapalı'} · otomatik kilit · PIN deneme sınırı · anahtar sızdırma kalkanı` }));
    await T(5, 'Veri bütünlüğü', async () => { const r = await integrity(); return { ok: !!r.cur.items && /VERİ BÜTÜNLÜĞÜ/.test(r.text), k: `${Object.keys(r.cur).length} kritik kayıt parmak iziyle denetlendi · ${r.R.length} sorun` }; });
    await T(6, 'API bağlantı denetimi', async () => { const a = apiAudit(); return { ok: /API DENETİMİ/.test(a.text), k: `${a.rows.length} servis · sorunlu ${a.bad.length}` }; });
    await T(7, 'Otomatik hata kurtarma', async () => ({ ok: !!window.jarvisBreaker && !!window.jarvisSentinel, k: 'araç sigortası + takılma sıfırlama + karantina + model yedeği' }));
    await T(8, 'Yedekleme ve sürüm geri yükleme', async () => ({ ok: !!TOOLS.yedekler && typeof O()?.pinBack === 'function', k: 'günlük cihaz yedeği + şifreli eşitleme + önceki sürüme dönüş' }));
    await T(9, 'Ajan yetkilerinin denetimi', async () => { const p = permAudit(); return { ok: p.V.length === 0, k: p.V.length ? p.V[0] : '100+ ajan ve görev ağı: ihlal yok' }; });
    await T(10, 'Acil durum güvenlik mekanizması', async () => { const lv0 = store.get('set.otonomYetki', 'kayit'), ca = confirmAction; let a = '', st = false, b = ''; try { a = panic(); st = O().stopped() && store.get('set.otonomYetki') === 'sor'; confirmAction = async () => true; const lk = document.getElementById('lock'); b = await unpanic(); if (lk) lk.hidden = true; } finally { confirmAction = ca; } return { ok: /ACİL GÜVENLİK AÇIK/.test(a) && st && /kaldırıldı/.test(b) && !O().stopped() && store.get('set.otonomYetki') === lv0, k: 'açıldı: döngüler durdu + yetki “sor” → kaldırıldı: eski hâle döndü ✓' }; });
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `🛡 AEGIS TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') };
  }

  Object.assign(TOOLS, {
    aegis_durumu: { d: 'aegis_durumu — dijital bağışıklık: 0–100 sağlık skoru, bileşenler, son ölçümler, acil güvenlik durumu', run: async () => { await loop(true); return status(); } },
    guvenlik_acigi: { d: 'guvenlik_acigi — yapılandırma güvenlik açıkları (kilit, PIN, anahtar, https, otonomi, parola, gizleme…) ve çözümleri', run: () => vulnScan().text },
    anomali: { d: 'anomali — son 7 günlük tabana göre hata/başarısızlık/gecikme/depolama anomalileri', run: () => { const A = anomalies(); return A.length ? '📉 ANOMALİLER\n' + A.map(a => '• ' + a.text).join('\n') : `📉 Anomali yok ✓ (${S.get('metrik', []).length} ölçüm tabanı)`; } },
    veri_butunlugu: { d: 'veri_butunlugu — hasta/kasa/görev/stok kayıtlarının yapı ve parmak izi denetimi, beklenmeyen kayıp', run: async () => (await integrity()).text },
    api_denetimi: { d: 'api_denetimi — servis başına istek, başarı oranı, gecikme, yetki reddi; bekçi yoklamaları', run: () => apiAudit().text },
    ajan_yetki_denetimi: { d: 'ajan_yetki_denetimi — tüm ajanların ve otonom görev ağının yetki ihlali denetimi', run: () => permAudit().text },
    acil_guvenlik: { d: 'acil_guvenlik — her şeyi durdurur: otonom döngüler, kamera/mikrofon, otonomi “sor”, kilit', risky: false, run: () => panic() },
    aegis_testi: { d: 'aegis_testi — dijital bağışıklık motorunun 10 işlevini sınar', run: async () => (await aegisTest()).text }
  });
  TOOL_GROUPS.push([/aegis|sağlık|güvenlik|açık|anomali|bütünlük|api|yetki|acil|saldırı|virüs|kilit/i, /^(aegis_durumu|guvenlik_acigi|anomali|veri_butunlugu|api_denetimi|ajan_yetki_denetimi|acil_guvenlik|aegis_testi)$/]);

  const _lc = localCommand;
  localCommand = t0 => {
    const f = fold(String(t0 || '').trim()).replace(/[?!.]+$/, ''); let m;
    if (/^(acil guvenlik|guvenlik kilidi|panik|beni koru)$/.test(f)) return panic(); // misafir modunda bile çalışır
    if (guest()) return _lc(t0);
    if (/^(aegis testi|bagisiklik motoru testi)$/.test(f)) return later(async () => (await aegisTest()).text, '🛡 AEGIS sınanıyor…');
    if (/^(aegis durumu|aegis|sistem sagligi|saglik skoru)$/.test(f)) return later(async () => { await loop(true); return status(); }, '🛡');
    if (/^(guvenlik acigi taramasi|guvenlik aciklari|guvenlik acigi var mi|zayifliklarim)$/.test(f)) return vulnScan().text;
    if (/^(anomali|anomali var mi|anormallik)$/.test(f)) return TOOLS.anomali.run([]);
    if (/^(veri butunlugu|verilerim saglam mi|butunluk kontrolu)$/.test(f)) return later(async () => (await integrity()).text, '🧾');
    if (/^(api denetimi|baglantilar saglam mi|servis denetimi)$/.test(f)) return apiAudit().text;
    if (/^(ajan yetki denetimi|ajan yetkileri|yetki denetimi)$/.test(f)) return permAudit().text;
    if (/^(acil guvenligi kaldir|panigi kaldir|guvenlik kilidini kaldir)$/.test(f)) return later(unpanic, '🔓 Kimlik doğrulanıyor…');
    if ((m = f.match(/^otomatik kilit (\d+) ?(?:dk|dakika)$/))) { store.set('set.autoLockMin', +m[1]); return `🔒 Uygulama ${m[1]} dk arka planda kalınca kilitlenecek${lock.on() ? '' : ' (önce Ayarlar → Kilit kur)'}.`; }
    if (/^otomatik kilidi kapat$/.test(f)) { store.set('set.autoLockMin', 0); return 'Otomatik kilit kapatıldı.'; }
    return _lc(t0);
  };

  window.jarvisAegis = { sample, anomalies, healthScore, loop, vulnScan, integrity, apiAudit, permAudit, panic, unpanic, status, aegisTest };
})();
