/* SATÜRN ışık huzmeleri — sağdan sola akan, sese ve duruma tepki veren ışık akışı + holografik çekirdek halkaları.
 * Okur: global `phase` (idle | starting | listening | thinking | speaking | error). Sağlar: jarvisAvatarLevel(v), jarvisLevelNow(). */
(function beams() {
  const canvas = document.getElementById('orb');
  const hud = document.getElementById('hud2d');
  const g = canvas.getContext('2d'), hg = hud.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let small = matchMedia('(max-width: 700px)').matches;
  let level = 0, target = 0, t = 0, W = 0, H = 0, dpr = 1, ecoSkip = false, pointerY = 0;
  window.jarvisAvatarLevel = v => { target = Math.max(0, Math.min(1, Number(v) || 0)); };
  window.jarvisLevelNow = () => level;
  const getPhase = () => (typeof phase === 'string' ? phase : 'idle');
  const COLORS = { idle: [87, 211, 255], starting: [140, 225, 255], listening: [255, 181, 71], thinking: [160, 150, 255], speaking: [110, 240, 255], error: [255, 100, 100] };
  const UCOL = { idle: [255, 52, 52], starting: [255, 110, 90], listening: [255, 181, 71], thinking: [255, 60, 150], speaking: [255, 96, 64], error: [255, 220, 80] };
  let col = [87, 211, 255], think = 0, speak = 0, listen = 0;
  const mix = (a, b, f) => a + (b - a) * f;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; // ~[-1,1], centre-weighted

  /* ---------- beams ---------- */
  let beams = [];
  function makeBeam(anyX) {
    const lane = gauss();                        // vertical position around the centre band
    const near = 1 - Math.min(1, Math.abs(lane)); // 1 at the centre band
    return {
      x: anyX ? rnd(0, 1.3) : rnd(1.02, 1.5),     // in screen widths
      lane, near,
      len: rnd(0.08, 0.45) * (0.6 + near * 0.8),  // in screen widths
      v: rnd(0.0018, 0.0065) * (0.7 + near * 0.6),
      w: rnd(0.6, 2.4) * (0.7 + near * 0.9),
      a: rnd(0.25, 0.85) * (0.4 + near * 0.6),
      warm: Math.random() < 0.18,                 // a few amber beams
      ph: rnd(0, Math.PI * 2), f: rnd(0.6, 1.8)
    };
  }
  function resize() {
    small = matchMedia('(max-width: 700px)').matches;
    dpr = Math.min(2, devicePixelRatio || 1);
    W = canvas.width = hud.width = Math.round(innerWidth * dpr);
    H = canvas.height = hud.height = Math.round(innerHeight * dpr);
    const n = small ? 70 : 150;
    beams = Array.from({ length: n }, () => makeBeam(true));
  }
  addEventListener('resize', resize); resize();
  addEventListener('pointermove', e => { pointerY = (e.clientY / innerHeight - 0.5); }, { passive: true });

  const sadeOn = () => document.body.classList.contains('sade');
  const centre = () => [W / 2, H * (sadeOn() ? 0.47 : small ? 0.34 : 0.4)];

  let uClr = false;
  function frame() {
    requestAnimationFrame(frame);
    // Tam ekran panelin arkasında kalan son kareyi koru. Kapanınca ilk karede çizime dön.
    if (innerWidth <= 420 && document.getElementById('drawer')?.classList.contains('open')) return;
    if (document.hidden) return;
    if (window.jarvisEco && (ecoSkip = !ecoSkip)) return;
    { const n = performance.now(); if (n - (frame.son || 0) < 30) return; frame.son = n; if (document.querySelector('.mw.max:not(.min), #arkaGal') || (innerWidth <= 760 && document.querySelector('.mw:not(.min)'))) return; } /* 53.1: 30 kare/sn; film/sayfa ekranı kaplarken arkada çizim YOK (telefonda donma/ısınma) */
    t += reduce ? 0.004 : 0.016; /* kare yarıya indi, hareket hızı aynı */
    const ph = getPhase();
    t += reduce ? 0.004 : 0.016;
    if (ph === 'speaking') target = Math.max(target * 0.9, 0.3 + 0.5 * Math.abs(Math.sin(t * 11) * Math.sin(t * 4.3)));
    else if (ph !== 'listening') target *= 0.92;
    level = mix(level, target, 0.25);
    const PAL = document.body.classList.contains('ultron') ? UCOL : COLORS;
    col = col.map((v, i) => mix(v, (PAL[ph] || PAL.idle)[i], 0.05));
    think = mix(think, ph === 'thinking' ? 1 : 0, 0.05);
    speak = mix(speak, ph === 'speaking' ? 1 : 0, 0.08);
    listen = mix(listen, ph === 'listening' || ph === 'starting' ? 1 : 0, 0.08);

    const [cx, cy] = centre();
    if (bgMode() === 'ultron' || bgMode().startsWith('sahne:')) { if (!uClr) { g.clearRect(0, 0, W, H); hg.clearRect(0, 0, W, H); uClr = true; } return; } /* 52.8: ULTRON 3B küresi (ultron3d.js) kendi WebGL tuvalinde çizer */
    uClr = false;
    if (bgMode() === 'ikili') { drawBinary(ph, cx, cy); if (!sadeOn()) drawHud(ph, cx, cy); return; }
    const band = H * (small ? 0.2 : 0.26);              // vertical spread of the beams
    const speedK = (reduce ? 0.25 : 1) * (1 + level * 2.2 + think * 1.6);
    g.clearRect(0, 0, W, H);
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    // soft horizontal glow along the band
    const glow = g.createLinearGradient(0, cy - band, 0, cy + band);
    glow.addColorStop(0, `rgba(${col},0)`); glow.addColorStop(0.5, `rgba(${col.map(Math.round)},${0.05 + level * 0.08})`); glow.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = glow; g.fillRect(0, cy - band, W, band * 2);

    for (const b of beams) {
      b.x -= b.v * speedK;
      if (b.x + b.len < -0.05) Object.assign(b, makeBeam(false));
      // voice turns the centre band into a living waveform; thinking pulls beams toward the centre line
      const wave = Math.sin(b.x * 9 * b.f + t * 5 + b.ph) * (level * 0.55 + listen * 0.12) * b.near;
      const lane = b.lane * (1 - think * 0.55) + wave * 0.35 + pointerY * 0.15 * (1 - b.near);
      const y = cy + lane * band;
      const x1 = b.x * W, x2 = (b.x + b.len) * W;
      const c = b.warm ? [255, 181, 71] : col.map(Math.round);
      const a = Math.min(1, b.a * (0.55 + level * 0.9 + speak * 0.2 + think * 0.25));
      const gr = g.createLinearGradient(x1, 0, x2, 0);
      gr.addColorStop(0, `rgba(${c},${a})`); gr.addColorStop(0.12, `rgba(${c},${a * 0.6})`); gr.addColorStop(1, `rgba(${c},0)`);
      g.strokeStyle = gr; g.lineWidth = b.w * dpr * (1 + level * 0.6 * b.near);
      g.beginPath(); g.moveTo(x1, y);
      // slight curvature so beams look like streaming light, not lines
      g.quadraticCurveTo((x1 + x2) / 2, y + Math.sin(t * 2 + b.ph) * band * 0.04 * b.near, x2, y + lane * band * 0.02);
      g.stroke();
      // bright head
      if (b.near > 0.5 || b.warm) { g.fillStyle = `rgba(${c},${Math.min(1, a * 1.2)})`; g.beginPath(); g.arc(x1, y, b.w * dpr * 1.1, 0, Math.PI * 2); g.fill(); }
    }
    // centre line flare
    const flare = g.createRadialGradient(cx, cy, 0, cx, cy, band * (0.7 + level * 0.6));
    flare.addColorStop(0, `rgba(${col.map(Math.round)},${0.16 + level * 0.3})`); flare.addColorStop(1, `rgba(${col.map(Math.round)},0)`);
    g.fillStyle = flare; g.beginPath(); g.ellipse(cx, cy, band * 2.4, band * (0.55 + level * 0.4), 0, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = 'source-over';
    drawHud(ph, cx, cy);
  }


  /* ---------- İKİLİ YILDIZ SİSTEMİ (varsayılan arka plan) ----------
   * Ortada kendi ekseninde dönen halkalı gezegen; çevresinde 3B eğik yörüngede birbirini dolanan iki parlak yıldız (sarı-turuncu + mavi-beyaz),
   * yıldızlar arası madde akışı, hafif bulutsu, titreşen yıldız alanı. Tepki: ses düzeyi → yıldız koronası/parlama + gezegen atmosferi titreşimi
   * + konuşurken dalga halkaları; dinlerken amber, düşünürken mor ve hızlanan yörünge; dokununca anında şok dalgası. */
  const bgMode = () => { try { return JSON.parse(localStorage.getItem('jarvisapp.set.bgMode') || '"ikili"') || 'ikili'; } catch { return 'ikili'; } };
  window.jarvisBgMode = () => bgMode();
  let neb = null, tex = null, ringTex = null, sky = [], ripples = [], orbit = 0, spinP = 0, burst = 0, px = 0, py = 0;
  addEventListener('pointerdown', e => { if (bgMode() !== 'ikili' || e.target.closest?.('button,input,textarea,select,a,.drawer,.card,.composer')) return; ripples.push({ r: 0, a: 0.9, x: e.clientX * dpr, y: e.clientY * dpr }); burst = 1; }, { passive: true });
  addEventListener('pointermove', e => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; }, { passive: true });
  /* yıldız rengi ↔ yüzey sıcaklığı (O/B mavi-beyaz → G sarı → K/M turuncu-kırmızı), görülme sıklığına göre ağırlıklı */
  const TEMP = ['160,190,255', '185,205,255', '215,225,255', '235,240,255', '248,247,255', '255,250,240', '255,244,220', '255,236,200', '255,226,180', '255,212,160', '255,196,140', '255,178,120'];
  const SKS = {};
  /* yıldız ışığı sprite’ı: Gauss çekirdek (beyaz-sıcak merkez) + renkli ışık saçılması (hale); kırınımlı sürümü ayrı */
  function skySprite(ci, spikes) {
    const key = ci + (spikes ? 's' : ''); if (SKS[key]) return SKS[key];
    const N = spikes ? 192 : 64, h = N / 2, cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d'), col = TEMP[ci];
    c.globalCompositeOperation = 'lighter';
    let gr = c.createRadialGradient(h, h, 0, h, h, h); gr.addColorStop(0, `rgba(${col},0.55)`); gr.addColorStop(0.08, `rgba(${col},0.32)`); gr.addColorStop(0.25, `rgba(${col},0.08)`); gr.addColorStop(1, `rgba(${col},0)`); c.fillStyle = gr; c.fillRect(0, 0, N, N);
    const cr = spikes ? N * 0.045 : N * 0.12; gr = c.createRadialGradient(h, h, 0, h, h, cr); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, `rgba(${col},0.9)`); gr.addColorStop(1, `rgba(${col},0)`); c.fillStyle = gr; c.beginPath(); c.arc(h, h, cr, 0, Math.PI * 2); c.fill();
    if (spikes) for (const [a, L, al] of [[0, 0.9, 0.5], [Math.PI / 2, 0.9, 0.5], [Math.PI / 4, 0.35, 0.12], [-Math.PI / 4, 0.35, 0.12]]) { const dx = Math.cos(a) * h * L, dy = Math.sin(a) * h * L, gx = c.createLinearGradient(h - dx, h - dy, h + dx, h + dy); gx.addColorStop(0, `rgba(${col},0)`); gx.addColorStop(0.5, `rgba(255,255,255,${al})`); gx.addColorStop(1, `rgba(${col},0)`); c.strokeStyle = gx; c.lineWidth = 1.1; c.beginPath(); c.moveTo(h - dx, h - dy); c.lineTo(h + dx, h + dy); c.stroke(); }
    return (SKS[key] = cv);
  }
  function buildBinary() {
    // bulutsu: büyük yumuşak lekeler, bir kez çizilir
    neb = document.createElement('canvas'); neb.width = Math.round(W * 1.2); neb.height = Math.round(H * 1.2); const n = neb.getContext('2d');
    const hues = [[110, 60, 200], [40, 140, 210], [200, 60, 160], [30, 90, 170], [150, 80, 220]];
    for (let i = 0; i < (small ? 14 : 24); i++) { const x = rnd(0, neb.width), y = rnd(0, neb.height), r = rnd(0.12, 0.45) * Math.max(W, H), c = hues[i % hues.length], gr = n.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${c},${rnd(0.03, 0.07)})`); gr.addColorStop(0.5, `rgba(${c},${rnd(0.012, 0.03)})`); /* 52.7: uzay koyu kalsın (gri pus yok) */ gr.addColorStop(1, `rgba(${c},0)`); n.fillStyle = gr; n.fillRect(0, 0, neb.width, neb.height); }
    /* 52.7 GERÇEKÇİ GÖKYÜZÜ — Samanyolu kuşağı (yaygın ışık + toz şeritleri) ve binlerce sönük yıldız, bir kez çizilir.
     * Yıldız sayısı parlaklığa göre üstel artar (gerçek kadir dağılımı: sönük yıldız çok, parlak az); renk yüzey sıcaklığından. */
    const NW = neb.width, NH = neb.height, bA = -0.52, bc = Math.cos(bA), bs = Math.sin(bA), bx0 = NW * 0.5, by0 = NH * 0.5, BW = Math.max(NW, NH) * 0.13;
    const along = (x, y) => ((x - bx0) * bc + (y - by0) * bs) / Math.hypot(NW, NH);  // kuşak boyunca konum (-0.5…0.5)
    n.save(); n.translate(bx0, by0); n.rotate(bA); n.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (small ? 70 : 130); i++) { const u = rnd(-0.6, 0.6) * Math.hypot(NW, NH), v = (Math.random() + Math.random() + Math.random() - 1.5) * BW * 0.9, r = rnd(0.5, 1.6) * BW, core = Math.exp(-Math.pow(u / (Math.hypot(NW, NH) * 0.22), 2)); const w = 0.005 + core * 0.010, c = Math.random() < 0.6 ? '205,200,220' : '235,215,185'; const gr = n.createRadialGradient(u, v, 0, u, v, r); gr.addColorStop(0, `rgba(${c},${w})`); gr.addColorStop(1, `rgba(${c},0)`); n.fillStyle = gr; n.beginPath(); n.ellipse(u, v, r * 1.8, r * 0.7, 0, 0, Math.PI * 2); n.fill(); }
    n.globalCompositeOperation = 'source-over';
    for (let i = 0; i < (small ? 40 : 75); i++) { const u = rnd(-0.6, 0.6) * Math.hypot(NW, NH), v = (Math.random() - 0.5) * BW * 0.7, r = rnd(0.15, 0.55) * BW, gr = n.createRadialGradient(u, v, 0, u, v, r); gr.addColorStop(0, `rgba(4,3,8,${rnd(0.18, 0.34)})`); gr.addColorStop(1, 'rgba(4,3,8,0)'); n.fillStyle = gr; n.beginPath(); n.ellipse(u, v, r * rnd(1.5, 3.2), r * 0.5, rnd(-0.25, 0.25), 0, Math.PI * 2); n.fill(); }
    n.restore();
    const NF = small ? 2600 : 5200;
    for (let i = 0; i < NF; i++) {
      let x = rnd(0, NW), y = rnd(0, NH); if (Math.random() < 0.55) { const u = rnd(-0.6, 0.6) * Math.hypot(NW, NH), v = (Math.random() + Math.random() + Math.random() - 1.5) * BW * 1.1; x = bx0 + u * bc - v * bs; y = by0 + u * bs + v * bc; }
      const m = Math.pow(Math.random(), 2.6), c = TEMP[(Math.random() * TEMP.length) | 0], r = (0.55 + m * 1.1) * dpr;
      n.fillStyle = `rgba(${c},${0.10 + m * 0.55})`; n.beginPath(); n.arc(x, y, r, 0, Math.PI * 2); n.fill();
    }
    void along;
    // gezegen dokusu: Satürn tonlarında türbülanslı bulut kuşakları (değer gürültüsü ile), bir kez üretilir
    const TW = 1024, TH = 512, nz = (() => { const P = new Float32Array(4096).map(() => Math.random()); const v = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, h = (i, j) => P[((i & 63) * 64 + (j & 63)) & 4095], sx = xf * xf * (3 - 2 * xf), sy = yf * yf * (3 - 2 * yf); return (h(xi, yi) * (1 - sx) + h(xi + 1, yi) * sx) * (1 - sy) + (h(xi, yi + 1) * (1 - sx) + h(xi + 1, yi + 1) * sx) * sy; }; return (x, y, o = 4) => { let a = 0, f = 1, m = 0.5; for (let i = 0; i < o; i++) { a += v(x * f, y * f) * m; f *= 2.03; m *= 0.5; } return a; }; })();
    const PAL = [[226, 205, 165], [205, 178, 132], [232, 214, 178], [186, 156, 112], [214, 190, 146], [168, 140, 102], [222, 200, 158], [196, 170, 128], [150, 136, 118], [132, 128, 124]];
    const flat = document.createElement('canvas'); flat.width = TW; flat.height = TH; const fx = flat.getContext('2d'), id = fx.createImageData(TW, TH), D = id.data;
    for (let y = 0; y < TH; y++) { const lat = (y / TH) * 2 - 1; for (let xx = 0; xx < TW; xx++) {
      const u = xx / TW * 64, turb = (nz(u * 0.9, y / TH * 40) - 0.5) * (0.6 + 0.9 * Math.abs(Math.sin(lat * 9))), w = lat * 7.5 + turb * 0.35 + (nz(u * 0.15, y / TH * 6, 2) - 0.5) * 0.25;
      const bi = Math.abs(w) * 1.0 + 3.5, i0 = Math.floor(bi) % (PAL.length - 2), fr = bi - Math.floor(bi), c0 = Math.abs(lat) > 0.86 ? PAL[8 + (Math.abs(lat) > 0.94 ? 1 : 0)] : PAL[i0], c1 = PAL[(i0 + 1) % (PAL.length - 2)], ff = fr * fr * (3 - 2 * fr);
      const fine = 0.92 + nz(u * 3, y / TH * 160, 3) * 0.16, k = (y * TW + xx) * 4;
      D[k] = (c0[0] * (1 - ff) + c1[0] * ff) * fine; D[k + 1] = (c0[1] * (1 - ff) + c1[1] * ff) * fine; D[k + 2] = (c0[2] * (1 - ff) + c1[2] * ff) * fine; D[k + 3] = 255; } }
    fx.putImageData(id, 0, 0);
    for (const [sx0, sy0, rw, rh, c] of [[690, 318, 30, 11, '250,240,220'], [240, 196, 12, 5, '245,232,205'], [470, 300, 9, 4, '170,140,100']]) { const sg = fx.createRadialGradient(sx0, sy0, 0, sx0, sy0, rw); sg.addColorStop(0, `rgba(${c},.85)`); sg.addColorStop(0.6, `rgba(${c},.35)`); sg.addColorStop(1, `rgba(${c},0)`); fx.fillStyle = sg; fx.beginPath(); fx.ellipse(sx0, sy0, rw, rh, 0, 0, Math.PI * 2); fx.fill(); }
    // enlem izdüşümü (küre: kutuplara doğru bantlar sıkışır) — satır y' ↔ v∈[-1.3,1.3], φ = asin(v); yatay 2 kat (dönüşte kesintisiz sarma)
    tex = document.createElement('canvas'); tex.width = TW * 2; tex.height = TH; const x = tex.getContext('2d');
    for (let y = 0; y < TH; y++) { const v = Math.max(-1, Math.min(1, (y / TH) * 2.6 - 1.3)), sy = Math.min(TH - 1, Math.round((Math.asin(v) / Math.PI + 0.5) * (TH - 1))); x.drawImage(flat, 0, sy, TW, 1, 0, y, TW, 1); x.drawImage(flat, 0, sy, TW, 1, TW, y, TW, 1); }
    tex.tw = TW;
    // halka dokusu: C (soluk iç) · B (parlak, yoğun) · Cassini boşluğu · A · Encke boşluğu — ince yapılı, yarı saydam
    ringTex = document.createElement('canvas'); ringTex.width = ringTex.height = 1024; const rc = ringTex.getContext('2d'), RH = 512;
    for (let r = 0; r < RH; r++) { const q = r / RH; if (q < 0.55) continue; let al = 0, col = '214,196,160';
      if (q < 0.66) { al = 0.10 + 0.06 * Math.sin(q * 400); col = '150,140,128'; } else if (q < 0.80) { al = 0.55 + 0.22 * Math.sin(q * 310) * Math.sin(q * 77); col = '226,208,172'; } else if (q < 0.828) { al = 0.03; } else if (q < 0.985) { al = 0.38 + 0.1 * Math.sin(q * 520); col = '206,190,158'; if (Math.abs(q - 0.95) < 0.004) al = 0.02; } else al = 0;
      al *= 0.8 + nz(q * 300, 3, 2) * 0.4; if (al <= 0) continue; rc.strokeStyle = `rgba(${col},${Math.min(0.9, al)})`; rc.lineWidth = 1.3; rc.beginPath(); rc.arc(RH, RH, r, 0, Math.PI * 2); rc.stroke();
      if (q > 0.66 && q < 0.985 && Math.random() < 0.35) { rc.strokeStyle = `rgba(${Math.random() < 0.5 ? '255,245,225' : '120,105,90'},${rnd(0.05, 0.16)})`; rc.lineWidth = 0.6; rc.beginPath(); rc.arc(RH, RH, r + 0.5, 0, Math.PI * 2); rc.stroke(); } } /* ince halkacıklar (gerçek halkaların yüzlerce ince şeridi) */
    /* parlak (canlı, ışıldayan) yıldızlar: kadir dağılımı + sıcaklık rengi; en parlakların teleskop kırınım ışınları var */
    sky = Array.from({ length: small ? 170 : 300 }, () => { const m = Math.pow(Math.random(), 3.4); return { x: Math.random(), y: Math.random(), z: Math.random(), m, s: 1.1 + m * 4.6, ph: rnd(0, 6.3), f: rnd(0.6, 2.2), ci: (Math.random() * TEMP.length) | 0 }; }).sort((a, b) => a.m - b.m);
  }
  addEventListener('resize', () => { neb = null; });
  /* Gerçekçi yıldız: önceden çizilmiş korona (düzensiz ışınsal akıntılar), granülasyonlu yüzey (yavaş döner), kenar kararması,
   * yumuşak ışık taşması (bloom) ve ince, uzun kırınım ışınları. Sprite’lar bir kez üretilir → her karede ucuz. */
  const SPR = {};
  function starSprites(key, core, halo) {
    if (SPR[key]) return SPR[key];
    const N = 256, cor = document.createElement('canvas'), sur = document.createElement('canvas'); cor.width = cor.height = N; sur.width = sur.height = N;
    const c = cor.getContext('2d'), h = N / 2;
    // korona: farklı uzunlukta yüzlerce ince ışınsal akıntı
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 420; i++) { const a = Math.random() * Math.PI * 2, L = h * (0.32 + Math.pow(Math.random(), 2.2) * 0.68), w = 0.6 + Math.random() * 2.2; const gr = c.createLinearGradient(h, h, h + Math.cos(a) * L, h + Math.sin(a) * L); gr.addColorStop(0, `rgba(${halo},0.10)`); gr.addColorStop(0.35, `rgba(${halo},0.035)`); gr.addColorStop(1, `rgba(${halo},0)`); c.strokeStyle = gr; c.lineWidth = w; c.beginPath(); c.moveTo(h, h); c.lineTo(h + Math.cos(a) * L, h + Math.sin(a) * L); c.stroke(); }
    let gr = c.createRadialGradient(h, h, 0, h, h, h); gr.addColorStop(0, `rgba(${core},0.9)`); gr.addColorStop(0.18, `rgba(${halo},0.45)`); gr.addColorStop(0.45, `rgba(${halo},0.10)`); gr.addColorStop(1, `rgba(${halo},0)`); c.fillStyle = gr; c.fillRect(0, 0, N, N);
    // yüzey: granülasyon (konveksiyon hücreleri) + lekeler, sonra kenar kararması
    const u = sur.getContext('2d'); u.fillStyle = `rgb(${core})`; u.fillRect(0, 0, N, N);
    for (let i = 0; i < 1400; i++) { const x = Math.random() * N, y = Math.random() * N, r = 2 + Math.random() * 6, l = Math.random() < 0.5; u.fillStyle = l ? 'rgba(255,255,255,0.10)' : `rgba(${halo},0.16)`; u.beginPath(); u.arc(x, y, r, 0, Math.PI * 2); u.fill(); }
    for (let i = 0; i < 5; i++) { u.fillStyle = 'rgba(60,20,0,0.25)'; u.beginPath(); u.arc(Math.random() * N, N * (0.3 + Math.random() * 0.4), 3 + Math.random() * 5, 0, Math.PI * 2); u.fill(); }
    return (SPR[key] = { cor, sur });
  }
  function star(x, y, rad, core, halo, flick) {
    const k = 1 + flick * 0.8, sp = starSprites(core + '|' + halo, core, halo), TAU = Math.PI * 2;
    // geniş bloom (gökyüzünü aydınlatan ışık)
    let gr = g.createRadialGradient(x, y, 0, x, y, rad * 12 * k); gr.addColorStop(0, `rgba(${halo},0.75)`); gr.addColorStop(0.1, `rgba(${halo},0.38)`); gr.addColorStop(0.35, `rgba(${halo},0.12)`); gr.addColorStop(1, `rgba(${halo},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad * 12 * k, 0, TAU); g.fill();
    // korona: yavaş dönen iki kat, ses/titreşimle nabız
    for (let j = 0; j < 2; j++) { const R = rad * (j ? 5.2 : 3.6) * k * (1 + Math.sin(t * (2 + j) + x) * 0.03); g.save(); g.translate(x, y); g.rotate(t * (j ? -0.03 : 0.05)); g.globalAlpha = j ? 0.55 : 0.9; g.drawImage(sp.cor, -R, -R, R * 2, R * 2); g.restore(); }
    g.globalAlpha = 1;
    // yıldız diski: granülasyonlu yüzey + kenar kararması + beyaz-sıcak merkez
    g.save(); g.globalCompositeOperation = 'source-over'; g.beginPath(); g.arc(x, y, rad, 0, TAU); g.clip();
    const o = (t * 6) % (rad * 2); g.drawImage(sp.sur, x - rad - o, y - rad, rad * 2, rad * 2); g.drawImage(sp.sur, x + rad - o, y - rad, rad * 2, rad * 2);
    gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.45, `rgba(${core},0.35)`); gr.addColorStop(0.85, `rgba(${halo},0.15)`); gr.addColorStop(1, 'rgba(40,10,0,0.55)');
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); g.restore();
    g.globalCompositeOperation = 'lighter';
    // kromosfer parıltısı (disk kenarı) + fışkırmalar
    g.strokeStyle = `rgba(${halo},${0.55 + flick * 0.4})`; g.lineWidth = Math.max(1, rad * 0.08); g.beginPath(); g.arc(x, y, rad * 1.02, 0, TAU); g.stroke();
    for (let i = 0; i < 3; i++) { const a = t * 0.11 + i * 2.1 + x * 0.001, h = rad * (0.25 + 0.15 * Math.sin(t * 1.3 + i) + flick * 0.3); g.strokeStyle = `rgba(${halo},${0.35 + flick * 0.3})`; g.lineWidth = Math.max(1, rad * 0.05); g.beginPath(); g.arc(x + Math.cos(a) * rad, y + Math.sin(a) * rad, h, a - 1.9, a + 1.9); g.stroke(); }
    // ince, uzun kırınım ışınları (teleskop görüntüsü gibi) — yatay en uzun
    const spike = (a, L, w, al) => { const gx = g.createLinearGradient(x - Math.cos(a) * L, y - Math.sin(a) * L, x + Math.cos(a) * L, y + Math.sin(a) * L); gx.addColorStop(0, `rgba(${halo},0)`); gx.addColorStop(0.5, `rgba(255,255,255,${al})`); gx.addColorStop(1, `rgba(${halo},0)`); g.strokeStyle = gx; g.lineWidth = w; g.beginPath(); g.moveTo(x - Math.cos(a) * L, y - Math.sin(a) * L); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); };
    spike(0, rad * 8 * k, Math.max(1.4, rad * 0.07), 0.85); spike(Math.PI / 2, rad * 5 * k, Math.max(1.2, rad * 0.05), 0.7);
    spike(Math.PI / 4, rad * 3.5 * k, Math.max(1, rad * 0.03), 0.3); spike(-Math.PI / 4, rad * 3.5 * k, Math.max(1, rad * 0.03), 0.3);
  }
  function drawBinary(ph, cx, cy) {
    if (!neb) buildBinary();
    const TAU = Math.PI * 2, spd = reduce ? 0.2 : 1;
    burst *= 0.94;
    orbit += (0.0045 + think * 0.012 + level * 0.006 + burst * 0.03) * spd; spinP += (0.0009 + level * 0.002 + burst * 0.004) * spd;
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#02050b'; g.fillRect(0, 0, W, H);
    // bulutsu (yavaş sürüklenme + imleç paralaksı)
    g.globalAlpha = 0.85 + level * 0.15; g.drawImage(neb, -W * 0.1 + Math.sin(t * 0.03) * W * 0.03 - px * 30 * dpr, -H * 0.1 + Math.cos(t * 0.025) * H * 0.03 - py * 30 * dpr); g.globalAlpha = 1;
    g.globalCompositeOperation = 'lighter';
    // parlak yıldızlar: gerçekçi ışıldama (atmosferik titreşim küçük ve düzensiz), parlaklık ve boyut kadire göre; sese hafif tepki
    for (const s of sky) { const tw = 0.82 + 0.18 * Math.sin(t * s.f * 2.3 + s.ph) * Math.sin(t * s.f * 0.71 + s.ph * 1.7) + level * 0.25 * s.z; const x = (s.x - px * 0.02 * s.z) * W, y = (s.y - py * 0.02 * s.z) * H, big = s.m > 0.68, R = s.s * dpr * (big ? 7.5 : 4.2) * (0.92 + tw * 0.12) * (1 + level * 0.15 * s.z); g.globalAlpha = Math.min(1, (0.55 + s.m * 0.6) * tw); g.drawImage(skySprite(s.ci, big), x - R, y - R, R * 2, R * 2); }
    g.globalAlpha = 1;
    const base = Math.min(W, H), sz = sadeOn() ? (W < H ? 1.22 : 1.12) : 1, pr = base * (small ? 0.102 : 0.092) * sz * (1 + level * 0.04 + Math.sin(t * 40) * level * 0.012);
    const rx = Math.min(W * (sadeOn() ? 0.46 : 0.42), base * (small ? 0.5 : 0.46) * sz), ry = rx * 0.26, tilt = -0.18 + Math.sin(t * 0.07) * 0.04;
    const jit = () => (Math.random() - 0.5) * level * 3 * dpr; // ses titreşimi
    const S = [0, Math.PI].map((o, i) => { const a = orbit + o, ex = Math.cos(a) * rx * (i ? 1.08 : 0.92), ey = Math.sin(a) * ry * (i ? 1.08 : 0.92), z = Math.sin(a); return { x: cx + ex * Math.cos(tilt) - ey * Math.sin(tilt) + jit(), y: cy + ex * Math.sin(tilt) + ey * Math.cos(tilt) + jit(), z, i }; });
    const LIGHT = [[255, 176, 90], [130, 185, 255]], CORE = [[255, 240, 205], [225, 240, 255]];
    const tint = ph === 'listening' ? [255, 181, 71] : ph === 'thinking' ? [170, 140, 255] : ph === 'error' ? [255, 90, 90] : ph === 'speaking' ? [120, 240, 255] : null;
    // yörünge izi
    g.strokeStyle = `rgba(${col.map(Math.round)},${0.08 + think * 0.1})`; g.lineWidth = dpr; g.beginPath(); g.ellipse(cx, cy, rx, ry, tilt, 0, TAU); g.stroke();
    // yıldızlar arası madde akışı (Roche taşması), gezegenin arkasından geçer
    const flow = (front) => { const [a, b] = S; const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2 - ry * 0.9; g.strokeStyle = `rgba(255,190,150,${0.06 + level * 0.12})`; g.lineWidth = (2 + level * 4) * dpr; g.setLineDash([6 * dpr, 10 * dpr]); g.lineDashOffset = -t * 60; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(mx, front ? my + ry * 1.8 : my, b.x, b.y); g.stroke(); g.setLineDash([]); };
    const drawStar = s => { const fl = level * (s.i ? 0.55 : 0.75) + Math.abs(Math.sin(t * (s.i ? 9 : 7) + s.i)) * 0.06 + burst * 0.5; const sc = 1 + s.z * 0.18; star(s.x, s.y, pr * (s.i ? 0.76 : 0.95) * sc, CORE[s.i].join(','), (tint && s.i ? tint : LIGHT[s.i]).join(','), fl); };
    const back = S.filter(s => s.z < 0), front = S.filter(s => s.z >= 0);
    flow(false); back.forEach(drawStar);
    // halka: dokulu, yarı saydam (arka yarı gezegenin arkasında, ön yarı önünde)
    const ringTilt = 0.32, rr = pr * 2.3, SQ = 0.27;
    // ışık yönleri: her yıldız için 3B birim vektör (ekran düzlemi + derinlik)
    const Ls = S.map(s0 => { const dx = s0.x - cx, dy = s0.y - cy, d = Math.hypot(dx, dy) || 1, lz = Math.max(-0.97, Math.min(0.97, s0.z * 0.85)), lat = Math.sqrt(1 - lz * lz); return { x: dx / d * lat, y: dy / d * lat, z: lz, i: s0.i }; });
    /* 52.7 halka: dokulu, yarı saydam; ana yıldızın aksi yönünde GEZEGENİN HALKAYA DÜŞEN GÖLGESİ (gerçek Satürn fotoğraflarındaki koyu kama)
       + ışık tarafında hafif ileri saçılma parlaması. Arka yarı gezegenin arkasında, ön yarı önünde. */
    const ring = back => { g.save(); g.translate(cx, cy); g.rotate(ringTilt); g.beginPath(); g.rect(-rr * 1.1, back ? -rr : 0, rr * 2.2, rr); g.clip(); g.scale(1, SQ); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.92 + level * 0.08; g.drawImage(ringTex, -rr, -rr, rr * 2, rr * 2); g.globalAlpha = 1;
      const L = Ls[0], cr = Math.cos(-ringTilt), sr = Math.sin(-ringTilt); let dx = L.x * cr - L.y * sr, dy = (L.x * sr + L.y * cr) / SQ; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
      g.beginPath(); g.arc(0, 0, rr * 0.99, 0, TAU); g.arc(0, 0, rr * 0.55, 0, TAU, true); g.clip();
      const ang = Math.atan2(-dy, -dx), shL = rr * (1.05 + Math.max(0, L.z) * 0.6); g.save(); g.rotate(ang); const sg = g.createLinearGradient(0, -pr * 1.05, 0, pr * 1.05); sg.addColorStop(0, 'rgba(2,3,8,0)'); sg.addColorStop(0.12, 'rgba(2,3,8,0.72)'); sg.addColorStop(0.88, 'rgba(2,3,8,0.72)'); sg.addColorStop(1, 'rgba(2,3,8,0)'); g.fillStyle = sg; g.fillRect(0, -pr * 1.05, shL, pr * 2.1); g.restore();
      g.globalCompositeOperation = 'lighter'; const lx = dx * rr * 0.8, ly = dy * rr * 0.8, lg = g.createRadialGradient(lx, ly, 0, lx, ly, rr * 0.7); lg.addColorStop(0, `rgba(${LIGHT[0]},${0.10 + level * 0.06})`); lg.addColorStop(1, `rgba(${LIGHT[0]},0)`); g.fillStyle = lg; g.fillRect(-rr, -rr, rr * 2, rr * 2);
      g.restore(); };
    ring(true);
    // gezegen atmosfer ışıması (ince, faza göre renkli)
    g.globalCompositeOperation = 'source-over';
    const ac = tint || [236, 214, 172], /* Satürn’ün soluk altın pusu (bekleme); fazda renk değişir */ atm = g.createRadialGradient(cx, cy, pr * 0.96, cx, cy, pr * (1.22 + level * 0.3));
    atm.addColorStop(0, `rgba(${ac},${0.28 + level * 0.3})`); atm.addColorStop(1, `rgba(${ac},0)`); g.fillStyle = atm; g.beginPath(); g.arc(cx, cy, pr * (1.22 + level * 0.3), 0, TAU); g.fill();
    // küre: dönen bulut kuşakları (boylam izdüşümlü dikey şeritler, halka eğimiyle kavisli)
    g.save(); g.beginPath(); g.arc(cx, cy, pr, 0, TAU); g.clip();
    g.fillStyle = 'rgb(190,165,125)'; g.fillRect(cx - pr, cy - pr, pr * 2, pr * 2);
    g.translate(cx, cy); g.rotate(ringTilt);
    const TWd = tex.tw, off = (spinP * 0.6 % 1) * TWd, NS = small ? 36 : 56;
    for (let k = 0; k < NS; k++) { const u0 = -1 + 2 * k / NS, u1 = -1 + 2 * (k + 1) / NS, um = (u0 + u1) / 2, l0 = Math.asin(u0), l1 = Math.asin(u1), sx0 = off + (l0 / (2 * Math.PI) + 0.25) * TWd, sw = (l1 - l0) / (2 * Math.PI) * TWd, sh = -SQ * Math.sqrt(1 - um * um) * pr; g.drawImage(tex, sx0, 0, Math.max(0.5, sw), tex.height, u0 * pr - 0.5, -pr * 1.3 + sh, (u1 - u0) * pr + 1, pr * 2.6); }
    // halkanın gezegene düşen gölgesi (ince koyu kuşak)
    { const rs = g.createLinearGradient(0, pr * 0.07, 0, pr * 0.25); rs.addColorStop(0, 'rgba(20,14,8,0)'); rs.addColorStop(0.35, 'rgba(20,14,8,0.42)'); rs.addColorStop(0.55, 'rgba(20,14,8,0.18)'); rs.addColorStop(0.7, 'rgba(20,14,8,0.36)'); rs.addColorStop(1, 'rgba(20,14,8,0)'); g.fillStyle = rs; g.beginPath(); g.ellipse(0, pr * 0.16, pr * 1.05, pr * 0.09, 0, 0, TAU); g.fill(); } /* halka gölgesi: Cassini boşluğundan sızan ışıkla iki kuşak */
    g.rotate(-ringTilt); g.translate(-cx, -cy);
    // aydınlanma: ana yıldızın gölge yarıküresi (gerçek sonlandırıcı eğrisi) + karşı yıldızın renkli dolgu ışığı
    const hemi = (L, lit) => { const ang = Math.atan2(L.y, L.x), z = L.z; g.save(); g.translate(cx, cy); g.rotate(ang); g.beginPath(); if (lit) { g.arc(0, 0, pr, -Math.PI / 2, Math.PI / 2, false); g.ellipse(0, 0, Math.abs(z) * pr + 0.01, pr, 0, Math.PI / 2, -Math.PI / 2, z < 0); } else { g.arc(0, 0, pr, -Math.PI / 2, Math.PI / 2, true); g.ellipse(0, 0, Math.abs(z) * pr + 0.01, pr, 0, Math.PI / 2, -Math.PI / 2, z < 0); } g.closePath(); g.restore(); };
    const L0 = Ls[0], L1 = Ls[1];
    hemi(L0, false); g.fillStyle = 'rgba(2,3,10,0.92)'; g.fill();
    // sonlandırıcıyı yumuşat: ışık ekseni boyunca ince geçiş
    { const xt = -L0.z, ax = L0.x / (Math.hypot(L0.x, L0.y) || 1), ay = L0.y / (Math.hypot(L0.x, L0.y) || 1), p0 = xt - 0.24, p1 = xt + 0.24, lg = g.createLinearGradient(cx + ax * p0 * pr, cy + ay * p0 * pr, cx + ax * p1 * pr, cy + ay * p1 * pr); lg.addColorStop(0, 'rgba(2,3,10,0)'); lg.addColorStop(0.45, 'rgba(2,3,10,0.45)'); lg.addColorStop(1, 'rgba(2,3,10,0)'); g.fillStyle = lg; g.fillRect(cx - pr, cy - pr, pr * 2, pr * 2); }
    g.globalCompositeOperation = 'lighter';
    hemi(L1, true); g.fillStyle = `rgba(${LIGHT[1]},${0.13 + level * 0.12})`; g.fill(); /* karşı yıldızın dolgu ışığı: gece yüzü düz gri değil, hafif mavimsi */ hemi(L1, true); g.save(); g.clip(); { const ax1 = Math.atan2(L1.y, L1.x), sx1 = cx + Math.cos(ax1) * pr * 0.75, sy1 = cy + Math.sin(ax1) * pr * 0.75, gl = g.createRadialGradient(sx1, sy1, 0, sx1, sy1, pr * 1.1); gl.addColorStop(0, `rgba(${LIGHT[1]},0.22)`); gl.addColorStop(1, `rgba(${LIGHT[1]},0)`); g.fillStyle = gl; g.fillRect(cx - pr, cy - pr, pr * 2, pr * 2); } g.restore();
    hemi(L0, true); g.fillStyle = `rgba(${LIGHT[0]},${0.07 + level * 0.1 + burst * 0.1})`; g.fill();
    g.globalCompositeOperation = 'source-over';
    // kenar kararması
    const limb = g.createRadialGradient(cx, cy, pr * 0.55, cx, cy, pr); limb.addColorStop(0, 'rgba(0,0,0,0)'); limb.addColorStop(0.8, 'rgba(0,0,6,0.22)'); limb.addColorStop(1, 'rgba(0,0,8,0.6)'); g.fillStyle = limb; g.fillRect(cx - pr, cy - pr, pr * 2, pr * 2);
    g.restore();
    // aydınlık kenarda ince atmosfer çizgisi
    g.globalCompositeOperation = 'lighter';
    { const a0 = Math.atan2(L0.y, L0.x); g.strokeStyle = `rgba(${ac},${0.35 + level * 0.4})`; g.lineWidth = (1.2 + level * 2.5) * dpr; g.beginPath(); g.arc(cx, cy, pr * (1.005 + Math.sin(t * 30) * level * 0.012), a0 - 1.25, a0 + 1.25); g.stroke(); }
    ring(false); // halka (ön yarı)
    flow(true); front.forEach(drawStar);
    // konuşurken dalga halkaları + dokunma şok dalgaları
    if (ph === 'speaking' && level > 0.25 && Math.random() < level * 0.25) ripples.push({ r: pr, a: 0.5 * level, x: cx, y: cy });
    ripples = ripples.filter(rp => (rp.r += (4 + level * 6) * dpr, rp.a *= 0.965) > 0.02).slice(-24);
    for (const rp of ripples) { g.strokeStyle = `rgba(${(tint || col).map(Math.round)},${rp.a})`; g.lineWidth = 2 * dpr; g.beginPath(); g.ellipse(rp.x, rp.y, rp.r, rp.r * (rp.x === cx ? 0.55 : 1), rp.x === cx ? ringTilt : 0, 0, TAU); g.stroke(); }
    g.globalCompositeOperation = 'source-over';
  }

  /* ---------- holographic core rings (centre) ---------- */
  const RING_TEXT = ' J.A.R.V.I.S  ·  FİZYOVİTA  ·  CİZRE 37.33°K 42.19°D  ·  KİŞİSEL ASİSTAN  ·  IŞIK ÇEKİRDEĞİ  ·';
  const hex = () => Math.floor(Math.random() * 0xffffff).toString(16).toUpperCase().padStart(6, '0');
  let hexRows = Array.from({ length: 9 }, hex), hexT = 0;
  const spec = new Float32Array(120);
  function drawHud(ph, hx, hy) {
    hg.clearRect(0, 0, W, H);
    if (window.jarvisEco && small) return;
    let R = Math.min(W, H) * (small ? 0.2 : 0.155);
    const maxR = Math.min(W / 2 - 8 * dpr, hy - (small ? 70 : 46) * dpr) / 1.72;
    if (R > maxR) R = maxR;
    const c = a => `rgba(${col.map(Math.round)},${a})`, am = a => `rgba(255,181,71,${a})`;
    const TAU = Math.PI * 2, spin = reduce ? 0.2 : 1;
    hg.save(); hg.globalCompositeOperation = 'lighter';
    const ring = (r, a, w = 1) => { hg.strokeStyle = c(a); hg.lineWidth = w * dpr; hg.beginPath(); hg.arc(hx, hy, r, 0, TAU); hg.stroke(); };
    const arc = (r, a0, a1, style, w) => { hg.strokeStyle = style; hg.lineWidth = w * dpr; hg.beginPath(); hg.arc(hx, hy, r, a0, a1); hg.stroke(); };
    const binary = bgMode() === 'ikili';
    // dark lens so text stays readable over the beams
    if (!binary) { const lens = hg.createRadialGradient(hx, hy, 0, hx, hy, R);
    lens.addColorStop(0, c(0.10 + level * 0.15)); lens.addColorStop(0.7, c(0.03)); lens.addColorStop(1, c(0));
    hg.fillStyle = lens; hg.beginPath(); hg.arc(hx, hy, R, 0, TAU); hg.fill();
    // inner core: pulsing rings
    for (let i = 0; i < 3; i++) ring(R * (0.25 + i * 0.12 + level * 0.06 * (i + 1)), 0.35 - i * 0.08, 1.2);
    hg.fillStyle = c(0.75 + level * 0.25); hg.beginPath(); hg.arc(hx, hy, R * (0.07 + level * 0.05), 0, TAU); hg.fill(); }
    // circular voice spectrum
    for (let i = 0; i < spec.length; i++) {
      const n = Math.abs(Math.sin(i * 0.37 + t * 7.3) * Math.sin(i * 0.11 - t * 3.1)) * (0.35 + level * 1.4) + (ph === 'thinking' ? 0.15 * Math.abs(Math.sin(i * 0.5 + t * 12)) : 0);
      spec[i] += (n - spec[i]) * 0.35;
    }
    hg.lineWidth = 2 * dpr;
    for (let i = 0; i < spec.length; i++) {
      const a = (i / spec.length) * TAU - Math.PI / 2, len = (3 + spec[i] * R * 0.22) * (ph === 'idle' ? 0.45 : 1);
      hg.strokeStyle = ph === 'listening' ? am(0.35 + spec[i] * 0.5) : c(0.3 + spec[i] * 0.55);
      hg.beginPath(); hg.moveTo(hx + Math.cos(a) * R * 1.03, hy + Math.sin(a) * R * 1.03); hg.lineTo(hx + Math.cos(a) * (R * 1.03 + len), hy + Math.sin(a) * (R * 1.03 + len)); hg.stroke();
    }
    ring(R, 0.55, 1.2);
    // degree scale
    const rot1 = t * 0.05 * spin, rS = R * 1.3;
    hg.strokeStyle = c(0.45); hg.lineWidth = dpr; hg.beginPath();
    for (let i = 0; i < 180; i++) { const a = rot1 + (i / 180) * TAU, l = i % 15 === 0 ? 9 : i % 5 === 0 ? 5 : 2.5; hg.moveTo(hx + Math.cos(a) * rS, hy + Math.sin(a) * rS); hg.lineTo(hx + Math.cos(a) * (rS - l * dpr), hy + Math.sin(a) * (rS - l * dpr)); }
    hg.stroke();
    if (!small) { hg.fillStyle = c(0.6); hg.font = `${8 * dpr}px "Share Tech Mono", monospace`; hg.textAlign = 'center'; hg.textBaseline = 'middle'; for (let d = 0; d < 360; d += 30) { const a = rot1 + (d / 360) * TAU; hg.fillText(String(d).padStart(3, '0'), hx + Math.cos(a) * (rS + 9 * dpr), hy + Math.sin(a) * (rS + 9 * dpr)); } }
    // voice-level arc + thinking arcs
    arc(R * 1.17, -Math.PI / 2, -Math.PI / 2 + TAU * Math.min(1, level * 1.15), am(0.85), 3);
    arc(R * 1.17, 0, TAU, c(0.12), 3);
    const th = t * (ph === 'thinking' ? 2.6 : 0.6) * spin;
    for (let k = 0; k < 2; k++) arc(R * 1.47, th + k * Math.PI, th + k * Math.PI + 0.7, am(0.55), 2.5);
    // segmented ring
    const rot2 = -t * 0.18 * spin, rT = R * 1.4;
    [[0, 1.35], [1.6, 2.5], [2.75, 4.3], [4.6, 5.9]].forEach(([s, e]) => { arc(rT, rot2 + s, rot2 + e, c(0.22), 7); arc(rT, rot2 + e - 0.06, rot2 + e, c(0.9), 7); });
    // dashed ring
    hg.setLineDash([2 * dpr, 7 * dpr]); hg.lineDashOffset = -t * 40 * spin; ring(R * 1.53, 0.6, 1.4); hg.setLineDash([]);
    // ring text
    if (!small) {
      const rTx = R * 1.62, txt = RING_TEXT.repeat(2), step = TAU / txt.length, rot3 = t * 0.07 * spin;
      hg.fillStyle = c(0.55); hg.font = `${8.5 * dpr}px "Share Tech Mono", monospace`; hg.textAlign = 'center'; hg.textBaseline = 'middle';
      for (let i = 0; i < txt.length; i++) { const a = rot3 + i * step; hg.save(); hg.translate(hx + Math.cos(a) * rTx, hy + Math.sin(a) * rTx); hg.rotate(a + Math.PI / 2); hg.fillText(txt[i], 0, 0); hg.restore(); }
    }
    // outer hairline + markers + crosshair
    const rO = R * (small ? 1.6 : 1.7); ring(rO, 0.25, 1);
    hg.fillStyle = c(0.85);
    for (let k = 0; k < 4; k++) { const a = t * 0.3 * spin + k * Math.PI / 2; hg.save(); hg.translate(hx + Math.cos(a) * rO, hy + Math.sin(a) * rO); hg.rotate(a); hg.beginPath(); hg.moveTo(5 * dpr, 0); hg.lineTo(-3 * dpr, -4 * dpr); hg.lineTo(-3 * dpr, 4 * dpr); hg.closePath(); hg.fill(); hg.restore(); }
    hg.strokeStyle = c(0.7); hg.lineWidth = 1.4 * dpr; hg.beginPath();
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; hg.moveTo(hx + Math.cos(a) * (rO + 4 * dpr), hy + Math.sin(a) * (rO + 4 * dpr)); hg.lineTo(hx + Math.cos(a) * (rO + 16 * dpr), hy + Math.sin(a) * (rO + 16 * dpr)); }
    hg.stroke();
    // tilted orbitals
    for (let k = 0; k < 2; k++) {
      const tilt = (k ? -0.42 : 0.42) + Math.sin(t * 0.2 + k) * 0.05, rx = R * (1.9 - k * 0.2), ry = R * 0.3;
      hg.strokeStyle = c(0.22); hg.lineWidth = dpr; hg.beginPath(); hg.ellipse(hx, hy, rx, ry, tilt, 0, TAU); hg.stroke();
      const a = t * (0.5 + k * 0.25) * spin + k * 2, ex = Math.cos(a) * rx, ey = Math.sin(a) * ry, front = Math.sin(a) > 0;
      hg.fillStyle = k ? am(front ? 0.95 : 0.35) : c(front ? 0.95 : 0.35); hg.beginPath(); hg.arc(hx + ex * Math.cos(tilt) - ey * Math.sin(tilt), hy + ex * Math.sin(tilt) + ey * Math.cos(tilt), (front ? 3.2 : 2) * dpr, 0, TAU); hg.fill();
    }
    // side data
    if (!small) {
      if ((hexT += 1) % 9 === 0) { hexRows.shift(); hexRows.push(hex()); }
      hg.font = `${9 * dpr}px "Share Tech Mono", monospace`; hg.textAlign = 'right'; hg.textBaseline = 'alphabetic';
      const lx = hx - rO - 26 * dpr, ly = hy + R * 0.2, rx = hx + rO + 26 * dpr;
      hexRows.forEach((h, i) => { hg.fillStyle = c(0.15 + i * 0.07); hg.fillText('0x' + h, lx, ly + i * 12 * dpr); });
      for (let i = 0; i < 6; i++) { const v = Math.min(1, spec[i * 17] * 1.2); hg.fillStyle = c(0.12); hg.fillRect(rx, ly + i * 12 * dpr - 7 * dpr, 70 * dpr, 6 * dpr); hg.fillStyle = i % 3 === 2 ? am(0.75) : c(0.7); hg.fillRect(rx, ly + i * 12 * dpr - 7 * dpr, 70 * dpr * v, 6 * dpr); }
      hg.textAlign = 'left'; hg.fillStyle = c(0.7);
      const st = { idle: 'BEKLEMEDE', starting: 'BAŞLATIYOR', listening: 'DİNLİYOR', thinking: 'ANALİZ', speaking: 'YANITLIYOR', error: 'HATA' }[ph] || ph;
      [`DURUM  ${st}`, `SES    ${String(Math.round(level * 100)).padStart(3, '0')}`, `HUZME  ${beams.length}`, `AKIŞ   ${(1 + level * 2.2 + think * 1.6).toFixed(1)}x`].forEach((s, i) => hg.fillText(s, rx, hy - R * 0.75 + i * 13 * dpr));
      hg.textAlign = 'right';
      ['ÇEKİRDEK ' + (60 + Math.round(level * 40)) + '%', 'SES MOTORU ' + (typeof setting === 'function' && setting('voice') === 'natural' ? 'DOĞAL' : 'CİHAZ'), 'BAĞ ' + (navigator.onLine ? 'ÇEVRİMİÇİ' : 'YOK')].forEach((s, i) => hg.fillText(s, lx, hy - R * 0.75 + i * 13 * dpr));
    }
    hg.restore();
  }

  requestAnimationFrame(frame);
})();
/* Arka plan seçimi (sesli/yazılı): “arka planı ikili yıldız yap” · “arka planı ışık huzmesi yap” */
(() => {
  const _lc = localCommand;
  localCommand = t0 => {
    const f = String(t0 || '').toLocaleLowerCase('tr-TR').replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/, '').replace(/[.!?]+$/, '').trim();
    const set = v => { localStorage.setItem('jarvisapp.set.bgMode', JSON.stringify(v)); };
    if (/^(arka ?planı? (ikili yıldız|yıldız sistemi|gezegen)( yap| aç| olsun)?|ikili yıldız( sistemi)?( arka ?planı)?( aç)?)$/.test(f)) { set('ikili'); return '🌌 Arka plan: ikili yıldız sistemi — ortada dönen halkalı gezegen, iki parlak yıldız, hafif bulutsu. Sese ve dokunuşa anında tepki verir.'; }
    if (/^(arka ?planı? (ışık huzmesi|huzme|eski)( yap| aç| olsun)?|eski arka ?plan(a dön)?)$/.test(f)) { set('huzme'); return '✨ Arka plan: ışık huzmeleri.'; }
    return _lc(t0);
  };
})();
