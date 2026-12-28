'use strict';
/* SATÜRN 49.8 — BEDEN ZEKÂSI 2 (45 maddenin bir üst düzeyi). Var olan beden.js’i (otomatik duruş, belirsizlik, koç, vücut ölçümü, rapor)
 * YENİDEN YAZMAZ; üstüne ekler:
 *  1 TAM POSTÜR MUAYENESİ — ön → yan → arka, sesli yönlendirme; kişi kadrajda + kıpırtısız + telefon düz (ivmeölçer) olunca 3-2-1 ile
 *    KENDİLİĞİNDEN çeker; her görünüm hassas modelle ölçülür (duyarlılık ± + model kararlılığı + kamera eğimi). Tek birleşik rapor.
 *  2 3B EKLEM AÇILARI — MediaPipe’ın metre cinsinden dünya noktalarından (tek kameradan MODEL TAHMİNİ) + döndürülebilir 3B iskelet
 *  3 VİDEODAN YÜRÜYÜŞ ANALİZİ — kayıtlı video dosyası kare kare: adım, kadans, sol/sağ adım süresi ve simetri indeksi, diz eğrisi grafiği
 *  4 OVERHEAD SQUAT DEĞERLENDİRMESİ (hareket kalitesi) — tekrar başına telafi hareketleri: diz içe kaçma, topuk kalkması, kollar düşmesi,
 *    yana kayma, gövde öne eğilme → telafi puanı (NASM OHSA mantığı)
 *  5 EKLEM AÇIKLIĞI RAPORU — canlı ROM kaydı AAOS normlarına göre % ve sol/sağ asimetri indeksi
 *  6 NESNE ÖLÇÜMÜ — fotoğrafta bilinen uzunlukla kalibre edip iki dokunuşla cm (± dokunma hatası; aynı düzlem şartı)
 *  7 hassas model (MediaPipe Pose “heavy”) ve arka kamera seçimi
 * YAPILAMAYAN (dürüstçe, değişmedi): SMPL-X gövde ağı (lisans + tarayıcıda çalıştırılabilir model yok), OpenSim (masaüstü benzetim),
 * LiDAR (tarayıcıya açık değil), fotoğraftan kilo/kas/yağ/su, Cobb açısı. */
(() => {
  const B = window.jarvisBeden; if (!B) return;
  const S = { get: (k, d) => store.get('beden2.' + k, d ?? null), set: (k, v) => store.set('beden2.' + k, v) };
  const NOW = () => Date.now(), R2D = 180 / Math.PI;
  const nf = (x, d = 1) => (x == null || !isFinite(x)) ? '—' : Number(x).toLocaleString('tr-TR', { maximumFractionDigits: d, minimumFractionDigits: d });
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).replace(/['’]/g, '').replace(/[?!.]+$/, '').replace(/\s+/g, ' ').trim();
  const guest = () => !!window.jarvisUltra?.guest?.();
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const findP = q => (q && typeof findPatient === 'function' ? findPatient(q) : null);
  const nm = p => (typeof aiName === 'function' ? aiName(p) : p.ad);
  const M = () => S.get('olcum', {}) || {}, inc = k => { const m = M(); m[k] = (m[k] || 0) + 1; S.set('olcum', m); };
  let lastSay = 0; const say = (t, force) => { if (!force && NOW() - lastSay < 3000) return; lastSay = NOW(); try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'tr-TR'; speechSynthesis.speak(u); } catch {} };
  const sd = a => { if (!a || a.length < 3) return Infinity; const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length); };

  /* ================= telefon eğimi (ivmeölçer) ================= */
  const lvl = { roll: null, pitch: null, t: 0, on: false };
  let levelEpoch = 0;
  const onLevel = e => { const g = e.accelerationIncludingGravity; if (!g || ![g.x,g.y,g.z].every(Number.isFinite) || Math.hypot(g.x,g.y,g.z)<0.1) return; lvl.roll = Math.abs(Math.atan2(g.x, Math.abs(g.y) || 1e-9) * R2D); lvl.pitch = Math.abs(Math.atan2(g.z, Math.hypot(g.x, g.y)) * R2D); lvl.t = NOW(); };
  function stopLevel() { ++levelEpoch; removeEventListener('devicemotion',onLevel); Object.assign(lvl,{roll:null,pitch:null,t:0,on:false}); }
  async function startLevel(current) {
    if (lvl.on) return true;
    const epoch=++levelEpoch,C=window.DeviceMotionEvent;
    if (typeof C !== 'function') return false;
    try { if (typeof C.requestPermission === 'function' && await C.requestPermission() !== 'granted') return false; } catch { return false; }
    if(epoch!==levelEpoch||!current())return false;
    addEventListener('devicemotion',onLevel);lvl.on=true;return true;
  }
  const levelOK = () => (NOW() - lvl.t > 1500) ? { ok: true, olcum: false } : { ok: lvl.roll < 1.5 && lvl.pitch < 8, olcum: true, roll: lvl.roll, pitch: lvl.pitch };

  /* ================= 3B açılar (dünya noktaları, metre; MODEL TAHMİNİ) ================= */
  function a3(a, b, c) { const v1 = [a.x - b.x, a.y - b.y, a.z - b.z], v2 = [c.x - b.x, c.y - b.y, c.z - b.z], n = Math.hypot(...v1) * Math.hypot(...v2); return n ? Math.acos(Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]) / n))) * R2D : NaN; }
  const J3 = [['Diz fleksiyonu (sol)', [23, 25, 27], x => 180 - x], ['Diz fleksiyonu (sağ)', [24, 26, 28], x => 180 - x], ['Kalça fleksiyonu (sol)', [11, 23, 25], x => 180 - x], ['Kalça fleksiyonu (sağ)', [12, 24, 26], x => 180 - x], ['Dirsek fleksiyonu (sol)', [11, 13, 15], x => 180 - x], ['Dirsek fleksiyonu (sağ)', [12, 14, 16], x => 180 - x], ['Omuz elevasyonu (sol)', [23, 11, 13], x => x], ['Omuz elevasyonu (sağ)', [24, 12, 14], x => x]];
  const joints3D = w => w ? J3.map(([ad, [a, b, c], f]) => ({ ad, deger: f(a3(w[a], w[b], w[c])) })) : [];
  function viewer3D(w) {
    const c = document.createElement('canvas'); c.width = 280; c.height = 300; c.style.cssText = 'border:1px solid var(--line-2);border-radius:8px;touch-action:none;cursor:grab;background:#08141e'; let yaw = 0.6, drag = null;
    const draw = () => { const x = c.getContext('2d'); x.clearRect(0, 0, 280, 300); const sc = 150, cx = 140, cy = 150; const P = p => { const X = p.x * Math.cos(yaw) + p.z * Math.sin(yaw); return [cx + X * sc, cy + p.y * sc]; };
      x.lineWidth = 2.5; for (const [a, b] of [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28], [27, 31], [28, 32]]) { const [ax, ay] = P(w[a]), [bx, by] = P(w[b]); x.strokeStyle = [11, 13, 15, 23, 25, 27, 31].includes(a) && [11, 13, 15, 23, 25, 27, 31].includes(b) ? '#57d3ff' : '#ffb547'; x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke(); }
      x.fillStyle = '#9fb3c2'; x.font = '10px sans-serif'; x.fillText('3B (model tahmini) · sürükle: döndür · mavi=sol', 6, 292); };
    c.onpointerdown = e => { drag = e.clientX; c.setPointerCapture(e.pointerId); }; c.onpointermove = e => { if (drag == null) return; yaw += (e.clientX - drag) / 80; drag = e.clientX; draw(); }; c.onpointerup = () => { drag = null; };
    draw(); return c;
  }

  /* ================= 1 TAM POSTÜR MUAYENESİ ================= */
  const STEPS = [{ view: 'ön', ad: 'ÖNDEN', soz: 'Kameraya dönük dur. Kollar yanda, ayaklar kalça genişliğinde, karşıya bak.' }, { view: 'yan', ad: 'YANDAN', soz: 'Şimdi sağ yanını kameraya dön.' }, { view: 'arka', ad: 'ARKADAN', soz: 'Şimdi arkanı dön.' }];
  const KEY = [11, 12, 23, 24, 25, 26, 27, 28];
  function readiness(lm, hist) {
    const why = []; const vis = Math.min(...KEY.map(i => lm[i]?.v ?? 0)); if (vis < 0.6) why.push('tüm vücut görünmüyor');
    const xs = KEY.concat([0]).map(i => lm[i]), out = xs.some(p => p && (p.y < 0.02 || p.y > 0.985 || p.x < 0.02 || p.x > 0.98)); if (out) why.push('kadraja tam sığ (biraz geri çekil)');
    const h = { x: (lm[23].x + lm[24].x) / 2, y: (lm[23].y + lm[24].y) / 2 }; hist.push(h); if (hist.length > 20) hist.shift();
    if (sd(hist.map(p => p.x)) > 0.004 || sd(hist.map(p => p.y)) > 0.004) why.push('kıpırdamadan dur');
    const L = levelOK(); if (!L.ok) why.push(`telefonu düz tut (yana ${nf(L.roll)}°, öne/arkaya ${nf(L.pitch, 0)}°)`);
    return { ok: !why.length, why, L };
  }
  async function analyzeFrame(cv, W, H, view) {
    const eng = await B.engine(B.S.get('model', 'full')); const r = await eng.detect(cv); if (!r) return null;
    const ms = B.metrics(r.lm, W, H, view), stab = await B.stability(eng, cv, W, H, view, r.lm.map(p => ({ ...p }))), js = B.joints(r.lm, W, H);
    for (const m of ms) { m.pm = B.sensitivity(r.lm, W, H, view, m.k); m.kar = stab[m.k]; m.guvenilmez = (m.kar != null && (m.birim === '°' ? m.kar > 3 : m.kar > 4)) || m.v < 0.5; }
    return { lm: r.lm, world: r.world, ms, js, j3: joints3D(r.world) };
  }
  let closeExam=null;
  function examPanel() {
    if(closeExam)closeExam();else document.querySelector('.bd2ov')?.remove();
    const st = { stream: null, live: false, step: 0, res: [], hist: [], okSince: 0, cd: 0, seq:0, closed:false };
    const box = el('div', { class: 'camera bd2ov', style: 'z-index:61;overflow:auto' }), card = el('div', { class: 'sfcard', style: 'width:min(96vw,860px);max-height:94vh;overflow:auto;background:var(--glass-2);border:1px solid var(--line-2);padding:12px' });
    const vid = el('video', { playsInline: true, muted: true, autoplay: true, style: 'display:none' }), cv = el('canvas', { id: 'bd2Cv', style: 'max-width:100%;max-height:58vh;display:block;margin:0 auto' });
    const out = el('pre', { id: 'bd2Out', class: 'muted', style: 'white-space:pre-wrap;font:12.5px var(--f-mono);margin:6px 0' }, 'Tam postür muayenesi: ön → yan → arka. Telefonu bel hizasında, DİK ve sabit koy (tripod/raf). Görüntü cihazda işlenir, saklanmaz.');
    const camSel = el('select', { id: 'bd2Cam' }, new Option('Ön kamera', 'user'), new Option('Arka kamera (önerilir)', 'environment')); camSel.value = B.S.get('kamera', 'user');
    const modSel = el('select', { id: 'bd2Model' }, new Option('Standart model', 'full'), new Option('Hassas model (yavaş, ~30 MB)', 'heavy')); modSel.value = B.S.get('model', 'full');
    const pIn = el('input', { id: 'bd2Hasta', placeholder: 'Hasta (boşsa kendin)', style: 'min-width:160px' }), consent = el('input', { type: 'checkbox', id: 'bd2Onam' });
    const res3d = el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;justify-content:center' });
    const release = stream => { try { stream?.getTracks().forEach(t => t.stop()); } catch {} };
    const current = seq => !st.closed && st.seq===seq && box.isConnected;
    const stop = () => { if(st.closed)return; ++st.seq; st.live = false; release(st.stream); st.stream = null; try { vid.srcObject=null; } catch {} stopLevel(); };
    let detachWatch=null;
    const close = () => { if(st.closed)return; stop(); st.closed=true; if(closeExam===close)closeExam=null; detachWatch?.disconnect(); removeEventListener('pagehide',close); box.remove(); };
    addEventListener('pagehide',close);
    camSel.onchange = () => B.S.set('kamera', camSel.value); modSel.onchange = () => B.S.set('model', modSel.value);
    async function start() {
      if(st.closed)return;
      stop(); const seq=st.seq; st.step = 0; st.res = []; st.hist=[];st.okSince=0;st.cd=0;res3d.innerHTML = '';
      // İzinler kullanıcı tıklamasında başlatılır; eski bir isteğin sonucu yeni oturuma yazılmaz.
      const level=startLevel(()=>current(seq));
      let stream; try {stream=await navigator.mediaDevices.getUserMedia({ video: { facingMode: camSel.value, width: { ideal: 1280 } }, audio: false });} catch (e) { if(current(seq)){out.textContent = '✗ Kamera açılamadı: ' + e.message;stop();}return; }
      if(!current(seq)){release(stream);return;}
      st.stream=stream;
      try {vid.srcObject=stream;} catch(e){if(current(seq)){out.textContent='✗ Kamera görüntüsü bağlanamadı: '+e.message;stop();}return;}
      await level;if(!current(seq))return;
      await vid.play().catch(() => {});if(!current(seq))return;
      const eng=await B.engine('lite').catch(e=>{if(current(seq))out.textContent='⚠ '+e.message;return null;});
      if(!current(seq))return;if(!eng)return stop();
      st.live=true;inc('muayene');say(STEPS[0].soz,true);loop(eng,seq);
    }
    async function loop(eng,seq) {
      if (!current(seq)||!st.live) return; const W = vid.videoWidth, H = vid.videoHeight;
      if (vid.readyState >= 2 && W) {
        if (cv.width !== W) { cv.width = W; cv.height = H; }
        const x = cv.getContext('2d'); x.drawImage(vid, 0, 0, W, H);
        let r = null; try { r = await eng.detect(vid); } catch {}
        if(!current(seq)||!st.live)return;
        const stp = STEPS[st.step];
        if (r) {
          const R = readiness(r.lm, st.hist); x.strokeStyle = R.ok ? '#5fe0a0' : '#ff6b6b'; x.lineWidth = 6; x.strokeRect(3, 3, W - 6, H - 6);
          if (R.ok) { st.okSince ||= NOW(); const left = 3 - Math.floor((NOW() - st.okSince) / 1000); if (left !== st.cd) { st.cd = left; if (left > 0) say(String(left), true); } out.textContent = `${stp.ad} (${st.step + 1}/3): hazır — ${Math.max(left, 0)}…${R.L.olcum ? ` · telefon eğimi ${nf(R.L.roll)}°` : ' · telefon eğimi ölçülemedi; cihazın düz durduğunu elle doğrula'}`;
            if (left <= 0) { const snap = document.createElement('canvas'); snap.width = W; snap.height = H; snap.getContext('2d').drawImage(vid, 0, 0, W, H); st.live = false; say('Çektim', true); out.textContent = `${stp.ad}: ölçülüyor (hassas model + kararlılık)…`;
              const A = await analyzeFrame(snap, W, H, stp.view).catch(e => ({ hata: e.message })); if(!current(seq))return; st.res.push({ view: stp.view, ad: stp.ad, ...A, egim: R.L.olcum ? R.L.roll : null }); inc('cekim');
              if (A?.world) res3d.append(viewer3D(A.world));
              st.step++; st.okSince = 0; st.hist = []; st.cd = 0;
              if (st.step >= STEPS.length) { stop(); out.textContent = examReport(st.res); say('Muayene tamamlandı', true); return; }
              say(STEPS[st.step].soz, true); st.live = true; }
          } else { st.okSince = 0; st.cd = 0; out.textContent = `${stp.ad} (${st.step + 1}/3): ${R.why.join(' · ')}`; if (R.why[0]) say(R.why[0]); }
        } else { st.okSince = 0; out.textContent = `${stp.ad} (${st.step + 1}/3): kişi görünmüyor — tüm vücut kadrajda olsun`; }
      }
      requestAnimationFrame(() => loop(eng,seq));
    }
    async function saveIt() {
      if (st.res.length < 1) return note('Önce muayeneyi tamamla.');
      const deger = {}, rows = []; for (const R of st.res) for (const m of R.ms || []) { deger[`${R.view}.${m.k}`] = +m.deger.toFixed(1); rows.push(`${R.ad} ${m.ad}: ${nf(m.deger)}${m.birim === '°' ? '°' : ' ' + m.birim}${m.pm != null ? ' ±' + nf(m.pm) : ''}${m.guvenilmez ? ' (GÜVENİLMEZ)' : ''}`); }
      const q = pIn.value.trim(), p = findP(q); if (q && !p) return note(`“${q}” adlı hasta bulunamadı.`);
      if (p) { if (!consent.checked) return note('Hasta dosyasına kayıt için “hasta onamı alındı” kutusunu işaretle.');
        if (!(await confirmAction(`Fizyoterapist onayı: ${nm(p)} için TAM POSTÜR MUAYENESİ (${st.res.length} görünüm) FİZYOVİTA hasta dosyasına kaydedilsin mi? (Görüntü kaydedilmez, yalnız sayılar.)`))) return note('Kaydedilmedi.');
        (p.olcumler ||= []).push({ t: NOW(), tur: 'postur', gorunum: 'tam', oto: true, rapor: rows.join('\n') }); p.olcumler = p.olcumler.slice(-200); if (typeof savePatients === 'function') savePatients(); B.save({ kim: p.ad, tur: 'postür-tam', deger }); note(`✓ ${nm(p)} dosyasına kaydedildi.`); }
      else { B.save({ kim: 'ben', tur: 'postür-tam', deger }); note('✓ Kişisel beden kaydına eklendi.'); }
    }
    const Bt = (t, fn, id) => el('button', { type: 'button', class: 'btn', ...(id ? { id } : {}), onclick: fn }, t);
    card.append(el('h4', {}, '🧍 TAM POSTÜR MUAYENESİ — sesli yönlendirmeli, kendiliğinden çekim'), el('div', { class: 'row' }, camSel, modSel, Bt('▶ Başlat', start, 'bd2Start'), Bt('⏹ Durdur', stop)), el('div', { class: 'row' }, pIn, el('label', { class: 'muted' }, consent, ' hasta onamı alındı'), Bt('💾 Kaydet', saveIt, 'bd2Save'), Bt('Kapat', close)), vid, cv, out, res3d);
    box.append(card); document.body.append(box);
    // Diğer panel/elsiz gezinme yolları DOM'u doğrudan kaldırabilir; kamera mutlaka serbest kalır.
    if(typeof MutationObserver==='function'){detachWatch=new MutationObserver(()=>{if(!box.isConnected)close();});detachWatch.observe(document.body,{childList:true});}
    window.jarvisBeden2._exam = st; closeExam=close; return box;
  }
  function examReport(res) {
    const L = [`📋 TAM POSTÜR MUAYENESİ — ${new Date().toLocaleString('tr-TR')} · ${B.info?.().motor || ''} [2B KAMERA ÖLÇÜMÜ]`];
    for (const R of res) {
      if (!R.ms) { L.push(`\n${R.ad}: ✗ ölçülemedi${R.hata ? ' (' + R.hata + ')' : ''}`); continue; }
      L.push(`\n${R.ad}${R.egim != null ? ` (telefon eğimi ${nf(R.egim)}° — eğim açılarına bu kadar ek belirsizlik)` : ' (telefon eğimi ölçülemedi)'}:`);
      for (const m of R.ms) L.push(`• ${m.ad}: ${nf(m.deger)}${m.birim === '°' ? '°' : ' ' + m.birim}${m.pm != null ? ` ±${nf(m.pm)}` : ''}${m.kar != null ? ` · kararlılık ±${nf(m.kar)}` : ''} — ${m.aciklama}${m.guvenilmez ? ' · ⚠ GÜVENİLMEZ' : ''}`);
      if (R.j3?.length) L.push(`  3B eklem açıları (model tahmini): ${R.j3.filter(j => isFinite(j.deger)).slice(0, 4).map(j => `${j.ad} ${nf(j.deger, 0)}°`).join(' · ')}`);
    }
    const f = res.find(r => r.view === 'ön')?.ms || [], g = k => f.find(m => m.k === k), bul = [];
    if (g('omuz') && Math.abs(g('omuz').deger) > 2 + (g('omuz').pm || 0) && !g('omuz').guvenilmez) bul.push(`omuz asimetrisi (${g('omuz').aciklama})`);
    if (g('pelvis') && Math.abs(g('pelvis').deger) > 2 + (g('pelvis').pm || 0) && !g('pelvis').guvenilmez) bul.push(`pelvis eğimi (${g('pelvis').aciklama})`);
    for (const s of ['sol', 'sağ']) { const v = g('fppa_' + s); if (v && v.deger > 8 && v.aciklama !== 'nötr' && !v.guvenilmez) bul.push(`${s} dizde ${v.aciklama} eğilimi (${nf(v.deger, 0)}°)`); }
    const y = res.find(r => r.view === 'yan')?.ms || [], bo = y.find(m => m.k === 'basOnde'); if (bo && bo.deger > 15 && !bo.guvenilmez) bul.push('baş önde postür eğilimi');
    L.push(`\nÖNE ÇIKANLAR (ölçüm belirsizliğini aşanlar): ${bul.join(' · ') || 'belirsizlik aralığını aşan sapma yok'}`, 'Tarama amaçlıdır; klinik muayenenin ve görüntülemenin yerini tutmaz. Kaydetmek için 💾.');
    return L.join('\n');
  }

  /* ================= 3 VİDEODAN YÜRÜYÜŞ ================= */
  function gaitEvents(ts, sig, minGap = 0.3) { /* ts saniye; sig: sol−sağ ayak bileği (yandan) ya da ayak bileği y; yerel uçlar */
    const rng = Math.max(...sig) - Math.min(...sig), thr = rng * 0.15, ev = [];
    for (let i = 2; i < sig.length - 2; i++) {
      const isMax = sig[i] >= sig[i - 1] && sig[i] >= sig[i + 1] && sig[i] >= sig[i - 2] && sig[i] >= sig[i + 2], isMin = sig[i] <= sig[i - 1] && sig[i] <= sig[i + 1] && sig[i] <= sig[i - 2] && sig[i] <= sig[i + 2];
      if (!isMax && !isMin) continue; const prev = ev.at(-1); const typ = isMax ? 'L' : 'R';
      if (prev && prev.typ === typ) { if ((typ === 'L' ? sig[i] > prev.v : sig[i] < prev.v)) { prev.t = ts[i]; prev.v = sig[i]; } continue; }
      if (prev && (ts[i] - prev.t < minGap || Math.abs(sig[i] - prev.v) < thr)) continue;
      ev.push({ t: ts[i], v: sig[i], typ });
    }
    return ev;
  }
  function gaitStats(ev, dur) {
    if (ev.length < 4) return null;
    const st = []; for (let i = 1; i < ev.length; i++) st.push({ typ: ev[i].typ, d: ev[i].t - ev[i - 1].t });
    const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), L = st.filter(s => s.typ === 'L').map(s => s.d), R = st.filter(s => s.typ === 'R').map(s => s.d);
    const span = ev.at(-1).t - ev[0].t, cad = (ev.length - 1) / span * 60, mL = mean(L), mR = mean(R), si = Math.abs(mL - mR) / ((mL + mR) / 2) * 100;
    return { adim: ev.length - 1, kadans: cad, solAdim: mL, sagAdim: mR, simetri: si, sure: span, toplam: dur };
  }
  async function gaitVideo(file, onProg) {
    const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.src = URL.createObjectURL(file);
    await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = () => rej(Error('video açılamadı (mp4/webm dene)')); });
    const dur = Math.min(v.duration || 0, 30); if (!(dur > 2)) throw Error('Video en az 3 saniye olmalı (en çok 30 sn incelenir).');
    const eng = await B.engine('full'), W = v.videoWidth, H = v.videoHeight, fps = 15, ts = [], d = [], yL = [], yR = [], kL = [], kR = [];
    for (let t = 0; t <= dur; t += 1 / fps) {
      v.currentTime = t; await new Promise(r => { v.onseeked = r; });
      let r = null; try { r = await eng.detect(v); } catch {} if (!r) continue;
      const g = i => ({ x: r.lm[i].x * W, y: r.lm[i].y * H });
      ts.push(t); d.push(g(27).x - g(28).x); yL.push(g(27).y); yR.push(g(28).y);
      kL.push(180 - B.angle3(g(23), g(25), g(27))); kR.push(180 - B.angle3(g(24), g(26), g(28)));
      onProg?.(t / dur);
    }
    URL.revokeObjectURL(v.src);
    if (ts.length < 20) throw Error('Videoda kişi yeterince bulunamadı — tüm vücut kadrajda, iyi ışıkta çek.');
    const bodyH = H * 0.5, rngD = Math.max(...d) - Math.min(...d), yan = rngD > bodyH * 0.12;
    const ev = yan ? gaitEvents(ts, d) : gaitEvents(ts, yL.map((y, i) => y - yR[i]));
    const s = gaitStats(ev, dur); if (!s) throw Error('Yeterli adım bulunamadı (en az 4 adım gerekli; kamera yandan, kişi kadrajı boydan geçsin ya da yürüme bandı).');
    const pk = a => { const sorted = a.filter(isFinite).slice().sort((x, y) => y - x); return sorted.slice(0, Math.max(1, Math.floor(sorted.length * 0.05))).reduce((x, y) => x + y, 0) / Math.max(1, Math.floor(sorted.length * 0.05)); };
    return { ...s, yan, kareler: ts.length, dizSol: pk(kL), dizSag: pk(kR), seri: { ts, kL, kR } };
  }
  function gaitChart(seri) {
    const W = 600, H = 200, c = document.createElement('canvas'); c.width = W; c.height = H; c.style.maxWidth = '100%'; const x = c.getContext('2d'); x.fillStyle = '#0b1b28'; x.fillRect(0, 0, W, H);
    const t1 = seri.ts.at(-1) || 1, X = t => 30 + (W - 40) * t / t1, Y = v => H - 20 - (H - 40) * Math.max(0, Math.min(90, v)) / 90;
    for (const [a, col, l, i] of [[seri.kL, '#57d3ff', 'diz fleksiyonu sol', 0], [seri.kR, '#ffb547', 'sağ', 1]]) { x.strokeStyle = col; x.lineWidth = 1.6; x.beginPath(); a.forEach((v, k) => { if (!isFinite(v)) return; k ? x.lineTo(X(seri.ts[k]), Y(v)) : x.moveTo(X(seri.ts[k]), Y(v)); }); x.stroke(); x.fillStyle = col; x.font = '11px sans-serif'; x.fillText(l, 34 + i * 130, 14); }
    x.fillStyle = '#7fa3b6'; x.fillText('0°', 6, Y(0)); x.fillText('90°', 4, Y(90) + 8); x.fillText(`${nf(t1, 0)} sn`, W - 40, H - 4); return c;
  }
  function gaitText(g) { return `🚶 VİDEODAN YÜRÜYÜŞ ANALİZİ [2B · TAHMİN] (${g.yan ? 'yandan' : 'önden/arkadan'} çekim, ${g.kareler} kare)\n• Adım: ${g.adim} (${nf(g.sure)} sn) · kadans ≈ ${nf(g.kadans, 0)} adım/dk\n• Adım süresi: sol ${nf(g.solAdim, 2)} sn · sağ ${nf(g.sagAdim, 2)} sn · simetri indeksi %${nf(g.simetri)} (${g.simetri < 10 ? 'simetrik sayılır (<%10)' : 'asimetri var'})\n• Salınım fazında en büyük diz fleksiyonu: sol ${nf(g.dizSol, 0)}° · sağ ${nf(g.dizSag, 0)}°\nÖlçülemeyen: yürüme hızı ve adım uzunluğu (mesafe kalibrasyonu yok), zemin tepki kuvvetleri (kuvvet platformu gerekir).`; }
  function gaitPanel() {
    const f = el('input', { type: 'file', accept: 'video/*', hidden: true }); document.body.append(f);
    f.onchange = async () => { const file = f.files[0]; f.remove(); if (!file) return; const b = bubble('ai', '🚶 Video inceleniyor… %0'); inc('yuruyusVideo');
      try { const g = await gaitVideo(file, p => { b.body.textContent = `🚶 Video inceleniyor… %${Math.round(p * 100)}`; }); b.body.textContent = gaitText(g); b.el.append(gaitChart(g.seri)); B.save({ kim: 'ben', tur: 'yürüyüş-video', deger: { adim: g.adim, kadans: +g.kadans.toFixed(0), simetri: +g.simetri.toFixed(1), dizSol: +g.dizSol.toFixed(0), dizSag: +g.dizSag.toFixed(0) } }); }
      catch (e) { b.body.textContent = '⚠ ' + e.message; } };
    f.click();
  }

  /* ================= 4 OVERHEAD SQUAT DEĞERLENDİRMESİ ================= */
  function ohsaCoach() {
    let base = null, reps = 0, down = false, cur = {}; const per = [];
    const P = (lm, i, W, H) => ({ x: lm[i].x * W, y: lm[i].y * H });
    return {
      step(lm, W, H) {
        const g = i => P(lm, i, W, H), sw = Math.hypot(g(11).x - g(12).x, g(11).y - g(12).y) || 1;
        const kL = 180 - B.angle3(g(23), g(25), g(27)), kR = 180 - B.angle3(g(24), g(26), g(28)), k = Math.max(kL, kR);
        if (!down && k < 15) base = { heelL: g(29).y, heelR: g(30).y, hipX: (g(23).x + g(24).x) / 2 - (g(27).x + g(28).x) / 2 };
        if (k > 60 && !down) { down = true; cur = {}; }
        if (down && base) {
          const midX = (g(23).x + g(24).x) / 2, vL = B.fppa(g(23), g(25), g(27), midX), vR = B.fppa(g(24), g(26), g(28), midX);
          if ((vL.tip === 'valgus' && vL.dev > 10) || (vR.tip === 'valgus' && vR.dev > 10)) cur.dizIce = 1;
          if (base.heelL - g(29).y > sw * 0.12 || base.heelR - g(30).y > sw * 0.12) cur.topuk = 1;
          if (g(15).y > g(0).y || g(16).y > g(0).y) cur.kollar = 1;
          const shift = ((g(23).x + g(24).x) / 2 - (g(27).x + g(28).x) / 2) - base.hipX; if (Math.abs(shift) > sw * 0.15) cur.kayma = shift > 0 ? 'görüntüde sağa' : 'görüntüde sola';
          const trunk = Math.abs(Math.atan2((g(11).x + g(12).x) / 2 - midX, (g(23).y + g(24).y) / 2 - (g(11).y + g(12).y) / 2) * R2D); if (trunk > 30) cur.govde = 1;
        }
        let msg = '';
        if (down && k < 15) { down = false; reps++; per.push(cur); msg = `${reps}`; const c = Object.keys(cur); if (c.includes('dizIce')) msg = 'Dizlerin içe kaçtı, dışarı it'; else if (c.includes('topuk')) msg = 'Topukların kalktı, ağırlığı topuğa ver'; else if (c.includes('kollar')) msg = 'Kolların öne düştü, yukarıda tut'; }
        return { say: msg, text: `🏋 OVERHEAD SQUAT DEĞERLENDİRMESİ [2B]\nKollar başın üstünde, önden çek. Tekrar: ${reps} · diz ${nf(k, 0)}°\nBu tekrarda: ${Object.keys(cur).map(x => ({ dizIce: 'diz içe', topuk: 'topuk kalkması', kollar: 'kollar düşüyor', kayma: 'yana kayma', govde: 'gövde eğilmesi' }[x])).join(', ') || '—'}` };
      },
      summary() { const S2 = ohsaScore(per); return { tur: 'ohsa', deger: { tekrar: reps, puan: S2.puan, ...S2.oran }, text: S2.text }; },
      _per: per,
    };
  }
  function ohsaScore(per) {
    const AD = { dizIce: 'Diz içe kaçma (valgus) → kalça abdüktör/dış rotator zayıflığı, addüktör gerginliği olası', topuk: 'Topuk kalkması → gastrosoleus kısalığı / ayak bileği dorsifleksiyon kısıtlılığı olası', kollar: 'Kollar öne düşme → latissimus/pektoral gerginlik, torakal ekstansiyon kısıtlılığı olası', kayma: 'Yana kayma → asimetrik yüklenme / tek taraflı kısıtlılık olası', govde: 'Gövdenin aşırı öne eğilmesi → kalça fleksör gerginliği, kor zayıflığı olası' };
    const n = per.length; if (!n) return { puan: null, oran: {}, text: '🏋 OHSA: tamamlanmış tekrar yok (en az 3 tekrar önerilir).' };
    const oran = {}, var_ = []; for (const k of Object.keys(AD)) { const c = per.filter(p => p[k]).length; oran[k] = +(c / n).toFixed(2); if (c / n >= 0.5) var_.push(k); }
    return { puan: var_.length, oran, text: `🏋 OVERHEAD SQUAT SONUCU — ${n} tekrar · telafi puanı ${var_.length}/5 (0 = ideal)\n${var_.length ? var_.map(k => `• ${AD[k]} (tekrarların %${Math.round(oran[k] * 100)}’inde)`).join('\n') : '• Tekrarların yarısından fazlasında görülen telafi hareketi yok.'}\nYorumlar OLASI nedenlerdir; kas testi ve muayene ile doğrulanmalı. [2B kamera]` };
  }
  B.EXTRA.ohsa = { ad: 'Overhead squat değerlendirmesi (hareket kalitesi)', make: ohsaCoach };

  /* ================= 5 EKLEM AÇIKLIĞI RAPORU (AAOS normları) ================= */
  const NORM = [['Omuz elevasyonu', 180], ['Dirsek fleksiyonu', 150], ['Kalça fleksiyonu', 120], ['Diz fleksiyonu', 135]];
  function romReport(rec) {
    if (!rec) return '📐 Önce canlı eklem açısı ölç: “canlı eklem açısı” → 🎥 Canlı başlat → hareketi tam yap → ⏹ Bitir.';
    const D = rec.deger || {}, rows = [];
    for (const [ad, n] of NORM) {
      const l = D[`${ad} (sol) en çok`] ?? D[`${ad} (sol; gövde–kol) en çok`], r = D[`${ad} (sağ) en çok`] ?? D[`${ad} (sağ; gövde–kol) en çok`];
      if (l == null && r == null) continue;
      const asi = l != null && r != null && Math.max(l, r) ? Math.abs(l - r) / Math.max(l, r) * 100 : null;
      rows.push(`• ${ad}: sol ${l != null ? `${l}° (%${Math.round(l / n * 100)})` : '—'} · sağ ${r != null ? `${r}° (%${Math.round(r / n * 100)})` : '—'} · norm ${n}°${asi != null ? ` · asimetri %${nf(asi, 0)}${asi > 10 ? ' ⚠' : ''}` : ''}`);
    }
    return `📐 EKLEM AÇIKLIĞI RAPORU (${new Date(rec.t).toLocaleString('tr-TR')}, canlı kamera, en büyük değerler) [2B]\n${rows.join('\n') || '• Normu tanımlı eklem için kayıt yok.'}\nNormlar: AAOS (Amerikan Ortopedi Cerrahları Akademisi) yetişkin ortalamaları; yaşa göre değişir. Asimetri >%10 ⚠. Kamera düzlem dışı hareketi ölçemez; kritik değerleri gonyometreyle doğrula.`;
  }

  /* ================= 6 NESNE ÖLÇÜMÜ ================= */
  function measure(ref, refCm, a, b, tapPx = 3) { const sc = Math.hypot(ref[0].x - ref[1].x, ref[0].y - ref[1].y) / refCm; if (!(sc > 0)) return null; const cm = Math.hypot(a.x - b.x, a.y - b.y) / sc, pm = Math.SQRT2 * tapPx / sc + cm * (Math.SQRT2 * tapPx / (sc * refCm)); return { cm, pm, sc }; }
  function objectPanel() {
    document.querySelector('.bd2obj')?.remove();
    const st = { img: null, W: 0, H: 0, pts: [], ref: null, out: [] };
    const box = el('div', { class: 'camera bd2obj', style: 'z-index:61;overflow:auto' }), card = el('div', { class: 'sfcard', style: 'width:min(96vw,760px);max-height:94vh;overflow:auto;background:var(--glass-2);border:1px solid var(--line-2);padding:12px' });
    const cv = el('canvas', { id: 'bd2ObjCv', style: 'max-width:100%;max-height:60vh;display:block;margin:0 auto;touch-action:none' }), out = el('pre', { id: 'bd2ObjOut', class: 'muted', style: 'white-space:pre-wrap;font:12.5px var(--f-mono)' }, '1) Ölçülecek nesneyle AYNI düzlemde bilinen uzunlukta bir şey koy (A4 kâğıdın uzun kenarı 29,7 cm). 2) Fotoğrafı yukarıdan/dik çek.');
    const refIn = el('input', { id: 'bd2Ref', value: '29,7', style: 'width:60px' }), file = el('input', { type: 'file', accept: 'image/*', hidden: true });
    const draw = () => { const x = cv.getContext('2d'); x.drawImage(st.img, 0, 0, st.W, st.H); x.lineWidth = Math.max(2, st.W / 300); st.pts.forEach((p, i) => { x.fillStyle = i < 2 ? '#ffb547' : '#57d3ff'; x.beginPath(); x.arc(p.x, p.y, Math.max(4, st.W / 150), 0, 7); x.fill(); }); for (let i = 0; i + 1 < st.pts.length; i += 2) { x.strokeStyle = i < 2 ? '#ffb547' : '#57d3ff'; x.beginPath(); x.moveTo(st.pts[i].x, st.pts[i].y); x.lineTo(st.pts[i + 1].x, st.pts[i + 1].y); x.stroke(); } };
    file.onchange = () => { const f = file.files[0]; file.value = ''; if (!f) return; const im = new Image(); im.onload = () => { st.img = im; st.W = im.naturalWidth; st.H = im.naturalHeight; cv.width = st.W; cv.height = st.H; st.pts = []; st.out = []; draw(); out.textContent = `Bilinen uzunluğun (${refIn.value} cm) iki ucuna dokun.`; }; im.src = URL.createObjectURL(f); };
    cv.addEventListener('pointerdown', ev => { if (!st.img) return; const r = cv.getBoundingClientRect(); st.pts.push({ x: (ev.clientX - r.left) / r.width * st.W, y: (ev.clientY - r.top) / r.height * st.H }); const n = st.pts.length; const tapPx = 3 * st.W / r.width;
      if (n === 2) out.textContent = 'Kalibre edildi. Şimdi ölçülecek nesnenin iki ucuna dokun.';
      else if (n >= 4 && n % 2 === 0) { const m = measure(st.pts.slice(0, 2), parseFloat(String(refIn.value).replace(',', '.')) || 29.7, st.pts[n - 2], st.pts[n - 1], tapPx); st.out.push(m); inc('nesne'); out.textContent = `📏 NESNE ÖLÇÜMÜ [kalibre kamera · TAHMİN]\n${st.out.map((o, i) => `${i + 1}. ${nf(o.cm)} cm ±${nf(o.pm)} cm`).join('\n')}\n± = dokunma hatası (~3 ekran pikseli) ve kalibrasyon hatası. Nesne kalibrasyon cismiyle AYNI düzlemde değilse sonuç yanlıştır (derinlik ölçülemez — LiDAR yok). Yeni ölçüm: iki uca daha dokun.`; }
      draw(); });
    const Bt = (t, fn) => el('button', { type: 'button', class: 'btn', onclick: fn }, t);
    card.append(el('h4', {}, '📏 NESNE ÖLÇÜMÜ — kalibre fotoğraf'), el('div', { class: 'row' }, Bt('📷 Fotoğraf', () => file.click()), el('span', { class: 'muted' }, 'bilinen uzunluk'), refIn, el('span', { class: 'muted' }, 'cm'), Bt('Kapat', () => box.remove())), file, cv, out);
    box.append(card); document.body.append(box); window.jarvisBeden2._obj = st; return box;
  }

  /* ================= 45 madde haritası güncellemesi (dürüst) ================= */
  const upd = (ad, d, durum) => { const r = B.MAP45.find(x => x[0] === ad); if (r) { r[1] = durum || r[1]; r[2] = d; } };
  upd('Postür ön/arka/yan', 'TAM MUAYENE: sesli yönlendirme + kendiliğinden çekim + hassas model; elle düzeltme', 'v');
  upd('Eklem açısı / ROM', 'canlı en az/en çok + AAOS normuna göre % + sol/sağ asimetri; 3B (model tahmini) açılar', 'v');
  upd('Yürüyüş analizi', 'video dosyasından adım, kadans, sol/sağ adım süresi + simetri indeksi, diz eğrisi (2B tahmin); hız ölçülemez', 'k');
  upd('Hareket kalitesi', 'Overhead squat: 5 telafi hareketi, tekrar başına, telafi puanı', 'v');
  upd('Sensör füzyonu', 'telefon ivmeölçeriyle kamera eğimi ölçülür; eğik çekim engellenir (birleşik füzyon modeli yok)', 'k');
  upd('3B yeniden yapılandırma', 'yalnız 33 noktalı 3B iskelet (tek kameradan model tahmini, döndürülebilir); yüzey/gövde ağı YOK', 'k');
  upd('Kalibrasyon', 'bilinen uzunlukla piksel→cm (duruş + NESNE ÖLÇÜMÜ, ± dokunma hatası)', 'v');
  upd('Mekânsal algı', 'algi oda tarama + kalibre fotoğrafta nesne ölçümü (aynı düzlem)', 'k');

  /* ================= komutlar ================= */
  TOOLS.postur_muayenesi = { d: 'postur_muayenesi — sesli yönlendirmeli tam postür muayenesi (ön/yan/arka, kendiliğinden çekim, hassas ölçüm, rapor)', run: () => { examPanel(); return 'Tam postür muayenesi açıldı.'; } };
  TOOLS.yuruyus_video = { d: 'yuruyus_video — kayıtlı yürüyüş videosundan adım, kadans, simetri, diz eğrisi', run: () => { gaitPanel(); return 'Video seçimi açıldı.'; } };
  TOOLS.nesne_olc = { d: 'nesne_olc — kalibre fotoğrafta nesne boyu (cm, ± hata)', run: () => { objectPanel(); return 'Nesne ölçümü açıldı.'; } };
  TOOL_GROUPS.push([/postür|postur|muayene|yürüyüş|yuruyus|video|nesne|ölç|olc|squat|rom|eklem/i, /^(postur_muayenesi|yuruyus_video|nesne_olc)$/]);
  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const f = fold(String(t0 || '').replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, ''));
    if (/^(tam postur muayenesi|postur muayenesi|tam durus muayenesi|durus muayenesi|tam postur analizi)$/.test(f)) { examPanel(); return '🧍 Tam postür muayenesi açıldı — “▶ Başlat”a dokun; seni sesle yönlendireceğim (ön → yan → arka).'; }
    if (/^(yuruyus videosu|yuruyus videosu analiz et|videodan yuruyus analizi|yuruyus videosunu analiz et)$/.test(f)) { gaitPanel(); return '🚶 Yürüyüş videosunu seç (yandan çekilmiş, 5–30 sn, tüm vücut kadrajda).'; }
    if (/^(overhead squat testi|overhead squat degerlendirmesi|hareket kalitesi testi|ohsa)$/.test(f)) { const b = B.panel('foto'); const s = b.querySelector('#bdnEx'); s.value = 'ohsa'; return '🏋 Overhead squat hazır — kolları başının üstünde tut, önden çek; “🎥 Canlı başlat”a dokun, 3–5 tekrar yap, “⏹ Bitir”.'; }
    if (/^(eklem acikligi raporu|rom raporu|eklem hareket acikligi raporu)$/.test(f)) return romReport(B.kayit().filter(r => r.tur === 'rom').at(-1));
    if (/^(nesne olc|nesneyi olc|kamerayla olc|boyut olc)$/.test(f)) { objectPanel(); return '📏 Nesne ölçümü açıldı.'; }
    if (/^(hassas beden modeli|beden modeli hassas)$/.test(f)) { B.S.set('model', 'heavy'); return '🎯 Fotoğraf ölçümleri artık hassas modelle (MediaPipe Pose heavy, ~30 MB, daha yavaş). Geri: “standart beden modeli”.'; }
    if (/^(standart beden modeli|beden modeli standart)$/.test(f)) { B.S.set('model', 'full'); return '✓ Standart beden modeli.'; }
    if (/^(beden kamerasi arka|arka kamerayla olc)$/.test(f)) { B.S.set('kamera', 'environment'); return '📷 Beden ölçümleri arka kamerayla.'; }
    if (/^(beden kamerasi on)$/.test(f)) { B.S.set('kamera', 'user'); return '📷 Beden ölçümleri ön kamerayla.'; }
    if (/^(beden zekasi 2 testi|beden2 testi|ust duzey beden testi)$/.test(f)) return later(async () => (await selfTest()).text, '🧍 Sınanıyor…');
    return _lc(t0);
  };

  /* ================= öz-sınama (bilinen geometri/sinyal) ================= */
  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k || '' }); } catch (e) { R.push({ ad, ok: false, k: e.message }); } };
    await T('3B açı: dik açı 90°, düz 180°', () => { const a = a3({ x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }), b = a3({ x: 0, y: -1, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }); return { ok: Math.abs(a - 90) < 1e-6 && Math.abs(b - 180) < 1e-6, k: `${nf(a)}° · ${nf(b)}°` }; });
    await T('yürüyüş: bilinen 1,0 Hz salınımda adım + kadans', () => { const ts = [], s = []; for (let t = 0; t <= 10; t += 1 / 15) { ts.push(t); s.push(Math.sin(2 * Math.PI * 0.9 * t) + 0.05 * Math.sin(17 * t)); } const g = gaitStats(gaitEvents(ts, s), 10); return { ok: g && Math.abs(g.kadans - 108) < 8 && g.simetri < 10, k: g ? `kadans ${nf(g.kadans, 0)} (beklenen 108) · simetri %${nf(g.simetri)}` : 'yok' }; });
    await T('yürüyüş: asimetri yakalanır (sol adım 0,5 sn, sağ 0,7 sn)', () => { const ev = []; let t = 0; for (let i = 0; i < 12; i++) { ev.push({ t, typ: i % 2 ? 'R' : 'L' }); t += i % 2 ? 0.5 : 0.7; } const g = gaitStats(ev, t); return { ok: g && g.simetri > 25 && g.simetri < 40, k: g ? `simetri %${nf(g.simetri)} (beklenen %33)` : 'yok' }; });
    await T('OHSA puanı', () => { const r = ohsaScore([{ dizIce: 1, topuk: 1 }, { dizIce: 1 }, { dizIce: 1, kollar: 1 }]); return { ok: r.puan === 1 && r.oran.dizIce === 1 && /Diz içe/.test(r.text), k: `puan ${r.puan}/5` }; });
    await T('ROM raporu: norm % + asimetri', () => { const t = romReport({ t: NOW(), deger: { 'Diz fleksiyonu (sol) en çok': 120, 'Diz fleksiyonu (sağ) en çok': 100 } }); return { ok: /sol 120° \(%89\)/.test(t) && /asimetri %17 ⚠/.test(t), k: t.split('\n')[1] }; });
    await T('nesne ölçümü: 297 px = 29,7 cm → 150 px = 15 cm', () => { const m = measure([{ x: 0, y: 0 }, { x: 297, y: 0 }], 29.7, { x: 10, y: 10 }, { x: 160, y: 10 }); return { ok: Math.abs(m.cm - 15) < 1e-9 && m.pm > 0 && m.pm < 1, k: `${nf(m.cm)} ±${nf(m.pm, 2)} cm` }; });
    await T('hazırlık denetimi: kıpırtı + kadraj', () => { const L = B.synth(); const h = []; for (let i = 0; i < 20; i++) readiness(L, h); const a = readiness(L, h); const L2 = L.map(p => ({ ...p })); L2[27] = { ...L2[27], y: 0.995 }; const b = readiness(L2, h); return { ok: a.ok && !b.ok && /kadraja/.test(b.why.join()), k: `sabit: ${a.ok ? 'hazır' : a.why} · taşan: ${b.why[0]}` }; });
    await T('45 madde haritası güncel', () => ({ ok: B.MAP45.length === 45 && /Overhead squat/.test(B.MAP45.find(x => x[0] === 'Hareket kalitesi')[2]), k: B.mapText().split('\n')[1] }));
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `🧍 BEDEN ZEKÂSI 2 TESTİ ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') };
  }
  window.jarvisBeden2 = { _examClose:()=>closeExam?.(), examPanel, examReport, analyzeFrame, readiness, joints3D, a3, viewer3D, gaitEvents, gaitStats, gaitVideo, gaitText, ohsaCoach, ohsaScore, romReport, measure, objectPanel, selfTest, lvl };
})();
