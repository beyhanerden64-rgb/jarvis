'use strict';
/* SATÜRN 49.7 — GELİŞMİŞ ASİSTAN (önerilen 13 komut). Önce envanter çıkarıldı; VAR OLANLAR yeniden yazılmadı, buradan çağrılır:
 *   gelmeyen hastalar + WhatsApp taslağı (klinik) · seans notunu SOAP’a çevirme (klinik2 seans_notu) · yarına hazırla (kolay)
 *   alışkanlıklarımı öğren (kolay) · neyi unuttum (ongoru) · instagram planı (klinik2) · memnuniyet raporu (klinik2) · iyileşme raporu (klinik)
 * YENİ (bu modül):
 *  1 HAFTALIK KLİNİK RAPORU — son 7 gün / önceki 7 gün: seans, hasta, yeni hasta, gelmeyen, programı olmayan, kasa; her pazartesi 08:30’dan sonra
 *    uygulama ilk açıldığında kendiliğinden (haftada bir)
 *  2 İLERLEME GRAFİĞİ — hastanın ağrı (VAS) + eklem açısı (gonyometre) + otomatik postür ölçümleri tek grafikte, seanslara göre
 *  3 BUNU KURAL YAP — son verdiğin komutu zamanlı kurala çevirir (“bunu kural yap: her gün 09:00”) → var olan otomasyon motoru
 *  4 SABAH ÖZ-DENETİMİ — her gün ilk açılışta mikrofon sinyali, ses, anahtar, internet, sekme, sürüm sabitlemesi; sorun varsa TEK satır
 *  5 KULLANIM RAPORU — 30 günde hangi modül/araç kullanıldı, hangisi hiç kullanılmadı, hangisi hata verdi (yalnız ölçülen; uyutmayı ÖNERİR, kendi kapatmaz)
 *  6 SESLİ KOMUT BAŞARI ORANI — yanıt yolu ve hata belirtileri
 *  7 “gelişmiş komutlar” — 13 komutun tek listesi */
(() => {
  const S = { get: (k, d) => store.get('asistan.' + k, d ?? null), set: (k, v) => store.set('asistan.' + k, v) };
  const NOW = () => Date.now(), DAY = 864e5;
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).replace(/['’]/g, '').replace(/[^a-z0-9: ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const guest = () => !!window.jarvisUltra?.guest?.();
  const nf = (x, d = 0) => Number(x || 0).toLocaleString('tr-TR', { maximumFractionDigits: d });
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const P = () => (typeof patients !== 'undefined' ? patients : []);
  const nm = p => (typeof aiName === 'function' ? aiName(p) : p.ad);
  const findP = q => (q && typeof findPatient === 'function' ? findPatient(q) : null);
  const ymd = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const pct = (a, b) => b ? `${a >= b ? '+' : ''}${Math.round((a - b) / b * 100)}%` : (a ? 'yeni' : '—');

  /* ================= 1 HAFTALIK KLİNİK RAPORU ================= */
  function weekly(now = NOW()) {
    // Aynı yedi Türkiye takvim günü hem kasa hem seans hesabında kullanılır.
    const day = t => new Date(t).toLocaleDateString('sv-SE', {timeZone:'Europe/Istanbul'});
    const w0 = Date.parse(day(now) + 'T00:00:00+03:00') - 6 * DAY, w1 = w0 - 7 * DAY, inW = (t, a, b) => t >= a && t < b;
    const ses = (a, b) => P().reduce((n, p) => n + (p.seanslar || []).filter(s => inW(s.t, a, b)).length, 0);
    const hasta = (a, b) => P().filter(p => (p.seanslar || []).some(s => inW(s.t, a, b))).length;
    const yeni = (a, b) => P().filter(p => inW(p.created || 0, a, b)).length;
    const L = store.get('ledger', []) || [], d0 = day(w0), d1 = day(w1), dn = day(now + DAY);
    const sum = (type, a, b) => L.filter(x => x.type === type && x.d >= a && x.d < b).reduce((s, x) => s + (+x.amt || 0), 0);
    const gel = sum('gelir', d0, dn), gelO = sum('gelir', d1, d0), gid = sum('gider', d0, dn), gidO = sum('gider', d1, d0);
    let lost = []; try { lost = window.jarvisKlinik?.lostList?.(14) || []; } catch {}
    const aktif = P().filter(p => !p.taburcu && (p.seanslar || []).some(s => s.t >= now - 30 * DAY)), progYok = aktif.filter(p => !p.program);
    const s0 = ses(w0, now + 1), s1 = ses(w1, w0), h0 = hasta(w0, now + 1), h1 = hasta(w1, w0), y0 = yeni(w0, now + 1);
    const vas = []; for (const p of aktif) { const S2 = (p.seanslar || []).filter(s => Number.isFinite(s.vas)); if (S2.length >= 2) vas.push(S2[0].vas - S2.at(-1).vas); }
    const lines = [
      `• Seans: ${s0} (önceki hafta ${s1}, ${pct(s0, s1)}) · gelen hasta: ${h0} (${pct(h0, h1)}) · yeni hasta: ${y0}`,
      `• Kasa: gelir ${nf(gel)} TL (${pct(gel, gelO)}) · gider ${nf(gid)} TL (${pct(gid, gidO)}) · net ${nf(gel - gid)} TL`,
      `• Gelmeyen (14+ gün, tedavisi yarım): ${lost.length}${lost.length ? ' — ' + lost.slice(0, 5).map(x => `${nm(x.p)} ${x.gun} gün`).join(', ') : ''}`,
      `• Ev programı olmayan aktif hasta: ${progYok.length}${progYok.length ? ' — ' + progYok.slice(0, 5).map(nm).join(', ') : ''}`,
      vas.length ? `• Ağrı: ${vas.length} aktif hastada ilk→son VAS ortalama ${nf(vas.reduce((a, b) => a + b, 0) / vas.length, 1)} puan ${vas.reduce((a, b) => a + b, 0) >= 0 ? 'azaldı' : 'arttı'}` : '• Ağrı: karşılaştırılacak VAS kaydı yok',
    ];
    const todo = [lost.length && '“gelmeyen hastalar” → WhatsApp taslakları', progYok.length && 'programı olmayanlara “program kaydet”', '“yarına hazırla”'].filter(Boolean);
    S.set('haftalikSon', NOW());
    return `📊 HAFTALIK KLİNİK RAPORU — ${new Date(w0).toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'})} – ${new Date(now).toLocaleDateString('tr-TR',{timeZone:'Europe/Istanbul'})} (kayıtlardan ölçüldü)\n${lines.join('\n')}\nSıradaki iş: ${todo.join(' · ')}`;
  }
  function weeklyAuto() { const d = new Date(); if (navigator.webdriver || guest() || d.getDay() !== 1 || d.getHours() * 60 + d.getMinutes() < 510) return; if (NOW() - S.get('haftalikSon', 0) < 5 * DAY) return; try { bubble('ai', weekly()); } catch {} }

  /* ================= 2 İLERLEME GRAFİĞİ ================= */
  function progressData(p) {
    const ses = (p.seanslar || []).slice().sort((a, b) => a.t - b.t);
    const vas = ses.filter(s => Number.isFinite(s.vas)).map(s => ({ t: s.t, v: s.vas }));
    const gon = {}; for (const m of (p.olcumler || []).filter(m => m.tur === 'gonyometre' && Number.isFinite(+m.aci))) { const k = `${m.eklem || 'eklem'} ${m.taraf || ''}`.trim(); (gon[k] ||= []).push({ t: m.t, v: +m.aci }); }
    const pos = (window.jarvisBeden?.kayit?.() || []).filter(r => r.kim === p.ad && /^postür/.test(r.tur)).map(r => ({ t: r.t, omuz: r.deger?.omuz, pelvis: r.deger?.pelvis }));
    return { vas, gon, pos, n: ses.length };
  }
  function drawChart(D) {
    const W = 640, H = 260, pad = 36, c = document.createElement('canvas'); c.width = W; c.height = H; c.className = 'ytchart'; c.style.height = 'auto';
    const x = c.getContext('2d'), all = [...D.vas.map(v => v.t), ...Object.values(D.gon).flat().map(v => v.t), ...D.pos.map(v => v.t)];
    if (!all.length) return null;
    const t0 = Math.min(...all), t1 = Math.max(...all) || t0 + 1, X = t => pad + (W - 2 * pad) * ((t - t0) / Math.max(1, t1 - t0));
    x.fillStyle = '#0b1b28'; x.fillRect(0, 0, W, H); x.strokeStyle = 'rgba(87,211,255,.25)'; x.strokeRect(pad, 10, W - 2 * pad, H - 46);
    const line = (pts, Y, col, lbl, i) => { if (!pts.length) return; x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 2; x.beginPath(); pts.forEach((p, k) => { const xx = X(p.t), yy = Y(p.v); k ? x.lineTo(xx, yy) : x.moveTo(xx, yy); }); x.stroke(); pts.forEach(p => { x.beginPath(); x.arc(X(p.t), Y(p.v), 3, 0, 7); x.fill(); }); x.font = '11px sans-serif'; x.fillText(lbl, pad + 4 + i * 150, H - 20); };
    const Yvas = v => 10 + (H - 46) * (1 - v / 10);
    line(D.vas, Yvas, '#ff6b6b', 'Ağrı VAS (0–10, sol)', 0);
    const g = Object.entries(D.gon), gmax = Math.max(180, ...g.flatMap(([, v]) => v.map(p => p.v)));
    g.slice(0, 2).forEach(([k, v], i) => line(v, a => 10 + (H - 46) * (1 - a / gmax), i ? '#ffb547' : '#5fe0a0', `${k} (° / ${gmax})`, i + 1));
    x.fillStyle = '#7fa3b6'; x.font = '10px sans-serif'; x.fillText(new Date(t0).toLocaleDateString('tr-TR'), pad, H - 4); x.fillText(new Date(t1).toLocaleDateString('tr-TR'), W - pad - 60, H - 4);
    return c;
  }
  function progressChart(q) {
    const p = findP(q); if (!p) throw Error(q ? `“${q}” adlı hasta bulunamadı.` : 'Hasta adı gerekli: “ilerleme grafiği: Ali Veli”.');
    const D = progressData(p), parts = [];
    if (D.vas.length) parts.push(`Ağrı: ${D.vas[0].v} → ${D.vas.at(-1).v}/10 (${D.vas.length} ölçüm)`);
    for (const [k, v] of Object.entries(D.gon)) parts.push(`${k}: ${v[0].v}° → ${v.at(-1).v}° (${v.length} ölçüm)`);
    if (D.pos.length) { const a = D.pos[0], b = D.pos.at(-1); parts.push(`Postür (kamera): omuz ${nf(a.omuz, 1)}° → ${nf(b.omuz, 1)}° · pelvis ${nf(a.pelvis, 1)}° → ${nf(b.pelvis, 1)}° (${D.pos.length} ölçüm)`); }
    const text = `📈 İLERLEME — ${nm(p)} · ${D.n} seans\n${parts.map(x => '• ' + x).join('\n') || '• Grafik için kayıtlı ağrı/eklem/postür ölçümü yok (seans notunda VAS, “gonyometre”, “beden analizi” ile eklenir).'}`;
    const b = bubble('ai', text); const cv = drawChart(D); if (cv) b.el.append(cv); try { answerTools(b.el, text); } catch {}
    return null;
  }

  /* ================= 3 BUNU KURAL YAP ================= */
  function makeRule(when) {
    const last = String(S.get('sonKomut', '') || '').trim();
    if (!last) throw Error('Kurala çevrilecek son bir komut yok — önce komutu bir kez ver (ör. “kasa raporu”), sonra “bunu kural yap: her gün 18:00”.');
    if (!when) return `Son komutun: “${last}”. Ne zaman çalışsın? Örn: “bunu kural yap: her gün 18:00” · “her pazartesi 08:30” · “her 2 saatte bir”.`;
    if (!TOOLS.otomasyon) throw Error('otomasyon motoru yüklü değil');
    const r = TOOLS.otomasyon.run(['ekle', `${when} ${last}`]); inc('kural');
    return `⚙ Kural kuruldu: ${r}\n(“otomasyon listesi” ile görürsün; silmek: “otomasyon sil <kimlik>”)`;
  }

  /* ================= 4 SABAH ÖZ-DENETİMİ ================= */
  async function morning(force = false) {
    const K = window.jarvisKurtarma, out = [], prob = [];
    const add = (ok, t, fix) => { out.push(`${ok ? '✓' : '✗'} ${t}`); if (!ok) prob.push(fix ? `${t} → ${fix}` : t); };
    let key = false; try { key = !!JSON.parse(localStorage.getItem('jarvisapp.key') || '""'); } catch {}
    add(key, 'yapay zekâ anahtarı', 'Ayarlar’dan anahtarı gir');
    add(navigator.onLine, 'internet', 'bağlantıyı kontrol et');
    let perm = 'bilinmiyor'; try { perm = (await navigator.permissions.query({ name: 'microphone' })).state; } catch {}
    if (perm === 'denied') add(false, 'mikrofon izni', 'adres çubuğu → Mikrofon: İzin ver');
    else if (perm === 'granted' && !/iphone|ipad|ipod/i.test(navigator.userAgent)) { let s = null; try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }); const t = st.getAudioTracks()[0]; await new Promise(r => setTimeout(r, 1200)); s = !t.muted; st.getTracks().forEach(x => x.stop()); } catch {} add(s !== false, 'mikrofon ses veriyor', 'klavyedeki mikrofon tuşu / Windows Ses → Giriş'); }
    else out.push('○ mikrofon: izin henüz sorulmadı (ilk konuşmada sorulur)');
    const tr = (speechSynthesis?.getVoices?.() || []).some(v => /^tr/i.test(v.lang)); add(tr || !window.speechSynthesis, 'Türkçe cihaz sesi', 'Windows Ayarlar → Saat ve dil → Konuşma: Türkçe ses paketi');
    add(!!(window.SpeechRecognition || window.webkitSpeechRecognition), 'konuşma tanıma', 'Chrome veya Edge kullan');
    try { const n = await K?.countTabs?.(); if (n) add(n === 1, `açık SATÜRN sekmesi: ${n}`, 'fazla sekmeleri kapat'); } catch {}
    try { const F = await K?.facts?.(); if (F?.sw?.pin) add(false, `eski sürüme sabit (${F.sw.pin})`, '“sistemi kurtar”'); } catch {}
    S.set('sabah', { t: NOW(), ok: !prob.length, prob });
    if (!force) return prob.length ? `☀ Sabah denetimi: ${prob.length} sorun — ${prob.join(' · ')}` : null;
    return `☀ SABAH ÖZ-DENETİMİ (bu cihazda ölçüldü)\n${out.join('\n')}\n${prob.length ? 'YAPILACAK: ' + prob.join(' · ') : '✓ Hepsi hazır.'}`;
  }
  const auto = () => !navigator.webdriver; /* otomatik tarayıcı sınamalarında kendiliğinden rapor/not çıkarma */
  setTimeout(async () => { try { if (!auto() || document.hidden || guest() || ymd(S.get('sabah', { t: 0 }).t) === ymd(NOW()) || new Date().getHours() < 5) return; const r = await morning(false); if (r) note(r); } catch {} }, 9000);
  setTimeout(weeklyAuto, 12000);

  /* ================= 5 KULLANIM ÖLÇÜMÜ ================= */
  const U = () => S.get('kullanim', { mod: {}, arac: {}, yerel: 0, yz: 0, bas: NOW() });
  let saveT = 0, u = null; const bump = f => { u ||= U(); f(u); clearTimeout(saveT); saveT = setTimeout(() => { S.set('kullanim', u); }, 800); };
  let KAT_ = null, katIdx = new Map(); const KATf = () => { if (!KAT_) { KAT_ = window.jarvisKomutlar?.KAT || []; for (const [k, f] of KAT_) katIdx.set(fold(k), f); } return KAT_; };
  const _tt = typedTurn;
  typedTurn = async (text, voiceTurn = false) => {
    const q = String(text ?? '').trim();
    if (q && !guest() && !/^bunu (bir )?kural|^bunu her /.test(fold(q))) S.set('sonKomut', q);
    return _tt(text, voiceTurn);
  };
  const _asistanThink = think;
  think = async (text, options = {}) => {
    if (guest() || !text || options?.olcum || /^\[KESİN EMİR:/.test(text)) return _asistanThink(text, options);
    const turn = { t: NOW(), yol: 'belirsiz' };
    let yanit, hata = false;
    try {
      yanit = await _asistanThink(text, { ...options, olcum: turn });
      return yanit;
    } catch (e) { hata = true; throw e; }
    finally {
      try {
        bump(x => {
          if (turn.yol === 'yerel') {
            x.yerel++;
            const f = fold(text), mod = katIdx.get(f) || window.jarvisKomutlar?.find?.(text, 1)?.[0]?.f || 'diğer';
            const m = x.mod[mod] ||= {n:0,t:0}; m.n++; m.t = NOW();
          } else if (turn.yol === 'model') x.yz++;
          else x.belirsiz = (x.belirsiz || 0) + 1;
        });
        if (options?.voiceTurn) voiceRec(turn, hata ? 'hata' : sesDurumu(yanit));
      } catch {} // Ölçüm arızası yanıtı kesmez.
    }
  };
  function usageText() {
    const x = U(), d30 = NOW() - 30 * DAY, gun = Math.max(1, Math.round((NOW() - x.bas) / DAY));
    const mods = Object.entries(x.mod).filter(([, m]) => m.t >= d30).sort((a, b) => b[1].n - a[1].n), tools = Object.entries(x.arac).filter(([, a]) => a.t >= d30).sort((a, b) => b[1].n - a[1].n);
    const allMods = [...new Set(KATf().map(k => k[1]))], unused = allMods.filter(m => !x.mod[m] || x.mod[m].t < d30), bad = tools.filter(([, a]) => a.hata >= 2 && a.hata / a.n >= 0.3);
    return `📉 KULLANIM RAPORU — ${gun < 30 ? `ölçüm ${gun} gündür sürüyor (30 güne tamamlanınca daha anlamlı)` : 'son 30 gün'} · yalnız ölçülen\n• Komut: ${x.yerel + x.yz + (x.belirsiz || 0)} (hazır komut ${x.yerel} · model yolu ${x.yz} · diğer ${x.belirsiz || 0})\n• En çok kullanılan modüller: ${mods.slice(0, 8).map(([m, v]) => `${m} ${v.n}`).join(', ') || '—'}\n• En çok kullanılan araçlar: ${tools.slice(0, 8).map(([k, v]) => `${k} ${v.n}`).join(', ') || '—'}\n• Hata veren araçlar (≥%30): ${bad.map(([k, v]) => `${k} ${v.hata}/${v.n}`).join(', ') || 'yok'}\n• Hiç kullanılmayan modül: ${unused.length}/${allMods.length}${unused.length ? ' — ' + unused.slice(0, 25).join(', ') + (unused.length > 25 ? '…' : '') : ''}\nÖneri: 30 gün dolunca hiç kullanılmayanları uyutmayı (“modül uyut: ad”) birlikte değerlendirelim — kendiliğinden hiçbir şeyi kapatmam.`;
  }

  /* ================= 6 SESLİ KOMUT BAŞARISI ================= */
  const sim = (a, b) => { const A = new Set(a.split(' ').filter(w => w.length > 2)), B = new Set(b.split(' ').filter(w => w.length > 2)); if (!A.size || !B.size) return 0; let i = 0; for (const w of A) if (B.has(w)) i++; return i / Math.min(A.size, B.size); };
  function sesDurumu(yanit) {
    const s = String(typeof yanit === 'string' ? yanit : yanit?.text || '').trim();
    if (!s) return 'bos';
    return /^(?:⚠|❌)|anlayamadım|anlamadım|tekrar eder misin|duyamadım|tanınmadı|anlaşılmadı|komut(?:u)? (?:bulunamadı|bulamadım|yok|tanımadım)|yanıt alınamadı|başarısız/i.test(s) ? 'hata' : 'yanit';
  }
  function voiceRec(turn, durum) {
    const v = S.get('ses', []);
    // Yalnız sınıfları sakla. Eski ölçüm ve yeni seri birbirine karışmaz.
    v.push({ t: turn.t, yol: turn.yol, durum, surum: 2 });
    S.set('ses', v.slice(-300));
  }
  function voiceText() {
    const all = S.get('ses', []).filter(v => v.t >= NOW() - 30 * DAY);
    const v = all.filter(x => x.surum === 2);
    const n = key => v.filter(x => x.durum === key || x.yol === key).length;
    return [
      '🎙 SESLİ KOMUT RAPORU · son 30 gün, en fazla 300 kayıt',
      'Ölçülen sesli istek: ' + v.length + ' · önceki yöntemle kaydedilen: ' + (all.length-v.length),
      'Hazır komut: ' + n('yerel') + ' · model yolu: ' + n('model') + ' · diğer: ' + n('belirsiz'),
      'Yanıt metni: ' + n('yanit') + ' · hata belirtisi: ' + n('hata') + ' · boş veya iptal: ' + n('bos'),
      'Bu sayılar sesin doğru anlaşıldığını, duyulduğunu veya görevin tamamlandığını doğrulamaz. CANLI modun ayrı işlem yolu bu ölçüme dahil olmayabilir.'
    ].join('\n');
  }

  /* ================= 7 gelişmiş komutlar listesi ================= */
  const ADV = [['Haftalık klinik raporu', 'haftalık klinik raporu', 'yeni · pazartesi 08:30’dan sonra kendiliğinden'], ['Gelmeyen hastalar + WhatsApp taslağı', 'gelmeyen hastalar', 'vardı'], ['Hastanın ilerleme grafiği', 'ilerleme grafiği: <hasta>', 'yeni (ağrı + eklem + postür)'], ['Seans notunu sesle SOAP', 'seans notu: <hasta> <dikte>', 'vardı'], ['Yarının programı', 'yarına hazırla', 'vardı'], ['Beni tanı', 'alışkanlıklarımı öğren', 'vardı'], ['Bunu kural yap', 'bunu kural yap: her gün 18:00', 'yeni'], ['Neyi unuttum', 'neyi unuttum', 'vardı'], ['Sabah öz-denetimi', 'sabah denetimi', 'yeni · her gün ilk açılışta, sorun varsa tek satır'], ['Kullanım raporu', 'kullanım raporu', 'yeni'], ['Sesli komut başarı oranı', 'sesli komut başarısı', 'yeni'], ['Instagram içerik planı', 'instagram planı yap', 'vardı'], ['Hasta yorum/memnuniyet özeti', 'memnuniyet raporu', 'vardı']];
  const advText = () => '🚀 GELİŞMİŞ KOMUTLAR (13)\n' + ADV.map(([a, c, s], i) => `${i + 1}. ${a} — “${c}” (${s})`).join('\n');

  const M = () => S.get('olcum', {}) || {}, inc = k => { const m = M(); m[k] = (m[k] || 0) + 1; S.set('olcum', m); };
  TOOLS.haftalik_rapor = { d: 'haftalik_rapor — son 7 gün klinik raporu (seans, hasta, yeni hasta, gelmeyen, programı olmayan, kasa, ağrı değişimi; önceki haftayla kıyas)', run: () => weekly() };
  TOOLS.ilerleme_grafigi = { d: 'ilerleme_grafigi|hasta adı — ağrı + eklem açısı + postür ölçümlerini tek grafikte gösterir', run: ([q]) => { progressChart(q); return 'grafik gösterildi'; } };
  TOOLS.kullanim_raporu = { d: 'kullanim_raporu — hangi modül/araç ne kadar kullanıldı, hangisi hiç kullanılmadı, hangisi hata verdi', run: () => usageText() };
  TOOL_GROUPS.push([/haftal|rapor|ilerleme|gelişme|grafik|kullanım|kullanim|modül|modul/i, /^(haftalik_rapor|ilerleme_grafigi|kullanim_raporu)$/]);
  const _lc2 = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc2(t0);
    const raw = String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, '').replace(/[?!.]+$/, ''), f = fold(raw).replace(/:/g, ' :').replace(/\s+/g, ' '); let m;
    const g = f.replace(/ :/g, ':');
    if (/^(haftalik (klinik )?rapor(u)?|bu haftanin raporu|klinik haftalik rapor(u)?)$/.test(g)) return weekly();
    if (/^(ilerleme grafigi|ilerleme grafigini goster|gelisim grafigi)\b/.test(g)) { const q = raw.replace(/^(ilerleme grafiği|ilerleme grafiğini göster|gelişim grafiği|ilerleme grafigi|gelisim grafigi)\s*:?\s*/i, '').trim(); if (!findP(q)) return q ? `“${q}” adlı hasta bulunamadı.` : 'Hasta adı gerekli: “ilerleme grafiği: Ali Veli”.'; return later(() => { progressChart(q); return null; }, '📈 İlerleme grafiği hazırlanıyor…'); }
    if ((m = g.match(/^bunu (?:bir )?kural yap\s*:?\s*(.*)$/)) || (m = g.match(/^bunu (her .+?) yap$/))) { try { return makeRule(raw.includes(':') ? raw.split(':').slice(1).join(':').trim() : (m[1] || '')); } catch (e) { return '⚠ ' + e.message; } }
    if (/^(sabah denetimi|sabah oz denetimi|oz denetim|gunluk denetim)$/.test(g)) return later(() => morning(true), '☀ Denetleniyor…');
    if (/^(kullanim raporu|kullanim istatistigi|hangi modulleri kullaniyorum|kullanilmayan moduller)$/.test(g)) return usageText();
    if (/^(sesli komut basarisi|sesli komut basari orani|ses basari orani|beni ne kadar anliyorsun)$/.test(g)) return voiceText();
    if (/^(gelismis komutlar|gelismis ozellikler|13 komut)$/.test(g)) return advText();
    if (/^(asistan testi|gelismis komut testi)$/.test(g)) return later(async () => (await selfTest()).text, '🚀 Sınanıyor…');
    return _lc2(t0);
  };

  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k || '' }); } catch (e) { R.push({ ad, ok: false, k: e.message }); } };
    await T('haftalık rapor üretiliyor', () => { const t = weekly(); return { ok: /HAFTALIK KLİNİK RAPORU/.test(t) && /Seans:/.test(t) && /Kasa:/.test(t), k: t.split('\n')[1] }; });
    await T('ilerleme verisi (ağrı/eklem/postür)', () => { const D = progressData({ ad: '__t', seanslar: [{ t: 1, vas: 7 }, { t: 2, vas: 3 }], olcumler: [{ t: 1, tur: 'gonyometre', eklem: 'diz', aci: 90 }, { t: 2, tur: 'gonyometre', eklem: 'diz', aci: 120 }] }); return { ok: D.vas.length === 2 && D.gon['diz'].length === 2 && !!drawChart(D), k: 'VAS 2 · diz 2 · grafik çizildi' }; });
    await T('kural: otomasyon motoru bağlı', () => ({ ok: typeof TOOLS.otomasyon?.run === 'function', k: 'otomasyon|ekle' }));
    await T('kullanım ölçümü', () => { const t = usageText(); return { ok: /KULLANIM RAPORU/.test(t) && /Hiç kullanılmayan modül/.test(t), k: t.split('\n')[1] }; });
    await T('benzer ifadeleri karşılaştırma', () => ({ ok: sim('dunya haritasini ac', 'dunya haritasini acsana') >= 0.6 && sim('kasa raporu', 'hava durumu') < 0.6, k: 'benzerlik ölçütü' }));
    await T('13 gelişmiş komut', () => ({ ok: ADV.length === 13, k: ADV.filter(a => /^yeni/.test(a[2])).length + ' yeni · ' + ADV.filter(a => a[2] === 'vardı').length + ' vardı' }));
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `🚀 GELİŞMİŞ ASİSTAN TESTİ ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') };
  }
  window.jarvisAsistan = { weekly, progressData, progressChart, makeRule, morning, usageText, voiceText, advText, selfTest };
})();
