'use strict';
/* SATÜRN 50.9 — HOLOPRISM X (PRISM anatomi motorunun üstüne; yeniden yazmadan, kancalarla). Liste maddeleri ve gerçek durumları:
 *  3/10 KALMAN HAREKET TAHMİNİ: her el noktası için sabit-hız Kalman filtresi; ölçülen gecikme kadar ileriyi tahmin eder → titreme ve gecikme azalır.
 *  4    KİŞİSEL EL HAREKETİ: “yeni hareket öğret: ad = komut” → 2 sn el şekli kaydedilir (boyut/konumdan bağımsız), sonra tanınınca komutu çalıştırır.
 *  5    FİZİK: bırakınca eylemsizlikle süzülme + sürtünme; “birleştir”de yay gibi yerine dönüş. Takip KAYBOLURSA eylemsizlik yok (model sabit).
 *  7    MEKÂNSAL SES: “buraya not koy: …” → elin/farenin gösterdiği 3B noktaya etiket iğnesi; “bunu/bunları” seçili yapılara bağlanır.
 *  8    ÇOKLU NESNE: “çoklu seçim” açıkken her seçim gruba eklenir; parça modunda grup birlikte taşınır/döner/büyür.
 *  9    UYARLANIR HASSASİYET: küçük hareketlerde ince (×0,55), büyük hareketlerde hızlı (×1,9) kontrol.
 *  11/13 BİLGİ GRAFI + İNNERVASYON: kas–sinir–kök–kemik ilişkileri (PRISM’in köken/yapışma/sinir verisinden); kökten kaslara ŞEMATİK sinir çizgileri.
 *  12   KAS LİFİ EKSENİ: kas ağının ana ekseni (PCA) → lif yönü/uzunluğu + modellenmiş kasılma animasyonu (fusiform kaslarda yaklaşık).
 *  15   EKLEM ARALIĞI: modeldeki iki kemik yüzeyi arasındaki en kısa mesafe (mm) — gerçek geometri ölçümü, hareketli temas simülasyonu DEĞİL.
 *  20   HAREKET AKTARIMI: kameradaki kişinin diz ve dirsek açısı (MediaPipe Pose) → modelin sağ diz/dirsek kemik grupları döner (kaslar deforme olmaz).
 *  23   NESNE AYIRMA: MediaPipe Interactive Segmenter (SAM 2’nin tarayıcıda çalışan karşılığı) — görüntüde tıkla, nesne maskelenir.
 *  24   MR/BT HACİM GÖRÜNTÜLEME: NIfTI (.nii/.nii.gz) → WebGL2 3B doku → GPU ışın yürütme (MIP / yüzey). DICOM klasörü için dcm2niix ile dönüştür.
 *  25   EĞİK/DİLİM KESİT: kesit düzleminin yönü, derinliği ve kalınlığı (iki düzlemli dilim); “elle kesit” modunda el ile.
 *  26   UYARLANIR AYRINTI: FPS düşerse küçük yapılar gizlenir, toparlanınca geri gelir.
 *  27   ANLAMSAL ARAMA + YAKINLAŞ: “X’e yakınlaş” → yapı bulunur, ortalanır, büyütülür, bilgisi okunur.
 *  28   ÇOKLU GÖRÜNÜM: serbest görünüm + önden/yandan/üstten eş zamanlı 4 görüntü.
 *  30   BİLİMSEL DOĞRULAMA: bilginin kaynağı + sınırlar; “anatomi bilgisini doğrula: X” → web’de bağımsız kaynaklarla (Gerçeklik doğrulayıcısı).
 *  +    MEKANİK MODEL: dişli sistemi — aynı el motoruyla döndürülür.
 * YAPILMAYANLAR (dürüst): WebXR el girişi/göz-el/LiDAR (test edilebilecek cihaz yok), ONNX+WebGPU el modeli (MediaPipe zaten GPU’da), fasya ağı
 * (doğrulanmış veri yok), FEBio/SOFA/OpenSim/MuJoCo (masaüstü/sunucu), patoloji dönüşümü ve hastaya özel ikiz (görüntü verisi gerekir),
 * Gaussian Splatting/NeRF (GPU eğitimi), ortak çalışma alanı (sunucu gerekir). */
(() => {
  const S = { get: (k, d) => store.get('holo.' + k, null) ?? d, set: (k, v) => store.set('holo.' + k, v) };
  const NOW = () => Date.now(), PN = () => performance.now();
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).replace(/['’]/g, '').replace(/\s+/g, ' ').trim();
  const guest = () => !!window.jarvisUltra?.guest?.();
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const AN = () => window.jarvisAnatomi, A = () => AN()?.A;
  const open = () => { const a = A(); return !!(a?.open && a.box?.isConnected && a.parts?.length); };
  const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35';

  /* ================= 3/10 Kalman (sabit hız) ================= */
  class Kalman { constructor(q = 0.02, r = 0.0004) { this.q = q; this.r = r; this.x = null; this.v = 0; this.P = [[1, 0], [0, 1]]; this.t = 0; }
    step(z, tMs) { if (this.x === null) { this.x = z; this.t = tMs; return z; } const dt = Math.max(1e-3, (tMs - this.t) / 1000); this.t = tMs;
      const P = this.P, q = this.q; // tahmin
      this.x += this.v * dt; const p00 = P[0][0] + dt * (P[1][0] + P[0][1]) + dt * dt * P[1][1] + q * dt ** 3 / 3, p01 = P[0][1] + dt * P[1][1] + q * dt * dt / 2, p11 = P[1][1] + q * dt;
      const k0 = p00 / (p00 + this.r), k1 = p01 / (p00 + this.r), y = z - this.x; // güncelle
      this.x += k0 * y; this.v += k1 * y; this.P = [[(1 - k0) * p00, (1 - k0) * p01], [p01 - k1 * p00, p11 - k1 * p01]]; return this.x; }
    ahead(s) { return this.x + this.v * s; } }
  const KFT = {}, KF = {}; let kalOn = S.get('kalman', true);
  const leadS = () => { const M = AN()?.M; const a = [...(M?.iMs || [])].sort((x, y) => x - y); const inf = a.length ? a[a.length >> 1] : 25; return clamp(inf + 16, 10, 80) / 1000; };
  function predict(hands, t) {
    if (!kalOn || !hands?.length) return hands; const lead = leadS();
    return hands.map((h, i) => { const k = h.side || 'h' + i; if (t - (KFT[k] || 0) > 300 || Math.hypot((KF[k]?.[0][0].x ?? h.lm[0].x) - h.lm[0].x, (KF[k]?.[0][1].x ?? h.lm[0].y) - h.lm[0].y) > 0.25) delete KF[k]; KFT[k] = t; /* 52.65: el kaybolup dönünce eski hızla sıçramasın */ const F = KF[k] ||= h.lm.map(() => [new Kalman(), new Kalman()]); return { ...h, lm: h.lm.map((p, j) => { F[j][0].step(p.x, t); F[j][1].step(p.y, t); return { x: F[j][0].ahead(lead), y: F[j][1].ahead(lead), z: p.z }; }) }; });
  }

  /* ================= 4 kişisel el hareketleri ================= */
  const norm = lm => { const w = lm[0], m = lm[9], s = Math.hypot(m.x - w.x, m.y - w.y) || 1e-6, a = Math.atan2(m.y - w.y, m.x - w.x) + Math.PI / 2, c = Math.cos(-a), sn = Math.sin(-a); return lm.flatMap(p => { const x = (p.x - w.x) / s, y = (p.y - w.y) / s; return [x * c - y * sn, x * sn + y * c]; }); };
  const dist = (a, b) => { let d = 0; for (let i = 0; i < a.length; i++) d += (a[i] - b[i]) ** 2; return Math.sqrt(d / a.length); };
  const GEST = () => S.get('jestler', []) || [];
  const rec = { on: false, buf: [], ad: '', cmd: '' }, gst = { last: '', t: 0, n: 0, cand: '' };
  function gestHook(hands) {
    if (!hands?.length) return hands; const v = norm(hands[0].lm);
    if (rec.on) { rec.buf.push(v); return hands; }
    const L = GEST(); if (!L.length) return hands;
    let best = null, bd = 9; for (const g of L) { const d = Math.min(...g.ornek.map(o => dist(o, v))); if (d < bd) { bd = d; best = g; } }
    const thr = S.get('jestEsik', 0.16);
    if (best && bd < thr) { if (gst.cand === best.ad) gst.n++; else { gst.cand = best.ad; gst.n = 1; } if (gst.n === 8 && NOW() - gst.t > 2500) { gst.t = NOW(); gst.last = best.ad; const L2 = S.get('jestLog', []); L2.push({ t: NOW(), ad: best.ad }); S.set('jestLog', L2.slice(-50)); try { AN().status?.(`✋ “${best.ad}” → ${best.cmd}`); typedTurn(best.cmd); } catch {} } }
    else { gst.cand = ''; gst.n = 0; }
    return hands;
  }
  async function teach(ad, cmd, ms = 2000) {
    if (!open()) await AN().panel(); if (!AN().HT.on) await AN().handOn();
    rec.buf = []; rec.on = true; AN().status?.(`✋ “${ad}” hareketini kameraya göster (2 sn)…`); await new Promise(r => setTimeout(r, ms)); rec.on = false;
    if (rec.buf.length < 8) throw Error(`El yeterince görülmedi (${rec.buf.length} kare).`);
    return saveGesture(ad, cmd, rec.buf);
  }
  function saveGesture(ad, cmd, buf) {
    const step = Math.max(1, Math.floor(buf.length / 12)), ornek = buf.filter((_, i) => i % step === 0).slice(0, 12);
    const L = GEST().filter(g => g.ad !== ad); L.push({ ad, cmd, ornek, t: NOW() }); S.set('jestler', L.slice(-20));
    return `✋ Kişisel hareket “${ad}” öğrenildi (${ornek.length} örnek). Bu hareketi ~0,3 sn tutunca: “${cmd}”. Liste: “hareketlerim”.`;
  }

  /* ================= 5 fizik + 9 uyarlanır hassasiyet (hedef sarmalayıcı) ================= */
  const gain = d => { const m = Math.abs(d); return d * (m < 0.004 ? 0.55 : m > 0.03 ? 1.9 : 0.55 + (m - 0.004) / 0.026 * 1.35); };
  const phys = { w: [0, 0], lostAt: 0, rotT: 0 };
  function wrapTarget() {
    const a = A(), c = a?.ctl; if (!c || c.__holo) return; c.__holo = true; const T = c.target;
    const r0 = T.rotate, p0 = T.pan, d0 = T.drag;
    T.rotate = (dx, dy, roll) => { if (CUT.hand) return; const gx = S.get('hassas', true) ? gain(dx) : dx, gy = S.get('hassas', true) ? gain(dy) : dy; phys.w = [phys.w[0] * 0.6 + gx * 0.4, phys.w[1] * 0.6 + gy * 0.4]; phys.rotT = PN(); r0(gx, gy, roll); };
    T.pan = (dx, dy) => p0(S.get('hassas', true) ? gain(dx) : dx, S.get('hassas', true) ? gain(dy) : dy);
    T.drag = (dx, dy) => d0(S.get('hassas', true) ? gain(dx) : dx, S.get('hassas', true) ? gain(dy) : dy);
    const st0 = T.status; T.status = s => { if (/takip yok/.test(s)) { phys.lostAt = PN(); phys.w = [0, 0]; } st0?.(s); };
  }
  function physHook(dt) {
    const a = A(); if (!a) return; wrapTarget(); if (!a.physics) return;
    const c = a.ctl, idle = c && c.mode === 'bos';
    // bırakınca süzülme (takip kaybıyla bitmişse yok)
    if (idle && PN() - phys.rotT < 4000 && PN() - phys.lostAt > 300 && (Math.abs(phys.w[0]) + Math.abs(phys.w[1]) > 0.0008)) { AN().rotateRoot(phys.w[0], phys.w[1], 0); const f = Math.exp(-dt / 380); phys.w = [phys.w[0] * f, phys.w[1] * f]; } else if (!idle) { /* el tutuyor */ } else phys.w = [0, 0];
    // parça fırlatma: son sürükleme hızıyla kısa kayma
    const ld = a.lastDrag; if (ld && idle && PN() - ld.t < 600 && PN() - phys.lostAt > 300) { const f = Math.exp(-(PN() - ld.t) / 160) * 0.5; for (const Q of ld.GR) Q.user.addScaledVector(ld.w, f); }
    // yay ile birleşme
    if (a.springBack) { let m = 0; const k = 1 - Math.exp(-dt / 140); for (const P of a.parts) { P.user.multiplyScalar(1 - k); P.pv.quaternion.slerp(new a.T.Quaternion(), k); P.pv.scale.setScalar(P.pv.scale.x + (1 - P.pv.scale.x) * k); m = Math.max(m, P.user.length()); } if (m < 1e-4) { a.springBack = false; for (const P of a.parts) { P.user.set(0, 0, 0); P.pv.quaternion.identity(); P.pv.scale.setScalar(1); } } }
  }

  /* ================= 26 uyarlanır ayrıntı ================= */
  const lod = { low: 0, hidden: false };
  function lodHook() {
    const a = A(), M = AN().M; if (!a?.r || !S.get('lod', true)) return; const now = PN();
    if (M.fps && M.fps < 30 && a.r.getPixelRatio() <= 0.76) { if (!lod.low) lod.low = now; else if (!lod.hidden && now - lod.low > 3000) { lod.hidden = true; for (const P of a.parts) if (P.size < 0.04 && a.sel?.id !== P.id && !a.mark.has(P.id)) P.mesh.visible = false; { const st = document.querySelector('.anatStat'); AN().status?.((st && st.textContent && !/performans/.test(st.textContent) ? st.textContent + ' · ' : '') + 'performans: küçük yapılar gizlendi (uyarlanır ayrıntı)'); } } }
    else if (M.fps > 50) { lod.low = 0; if (lod.hidden) { lod.hidden = false; for (const P of a.parts) P.mesh.visible = true; } }
  }

  /* ================= 7 mekânsal notlar ================= */
  const pins = [];
  function hitPoint() { const a = A(), T = a.T, rc = new T.Raycaster(); const hp = a.hoverPt || { x: 0.5, y: 0.45 }; rc.setFromCamera(new T.Vector2(hp.x * 2 - 1, -(hp.y * 2 - 1)), a.cam); const h = rc.intersectObjects(a.parts.filter(P => P.pv.visible).map(P => P.mesh), false)[0]; return h; }
  function label(text, col = '#ffd27a') { const T = A().T, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 512; c.height = 96; x.font = '600 34px "IBM Plex Sans",sans-serif'; const w = Math.min(500, x.measureText(text).width + 30); x.fillStyle = 'rgba(3,12,20,.82)'; x.fillRect(0, 0, w, 64); x.strokeStyle = col; x.lineWidth = 3; x.strokeRect(1.5, 1.5, w - 3, 61); x.fillStyle = col; x.fillText(text, 15, 44); const tex = new T.CanvasTexture(c); const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, depthTest: false, transparent: true })); sp.scale.set(0.32, 0.06, 1); sp.center.set(0, 0); sp.renderOrder = 10; return sp; }
  function addPin(text) {
    const a = A(), T = a.T, h = hitPoint(); if (!h) return '📍 İşaret edilen noktada yapı yok — elinle ya da fareyle bir yapının üstüne gelip tekrar söyle.';
    const P = a.byMesh.get(h.object), local = P.pv.worldToLocal(h.point.clone());
    const g = new T.Group(), dot = new T.Mesh(new T.SphereGeometry(0.006, 12, 8), new T.MeshBasicMaterial({ color: 0xffd27a, depthTest: false })); dot.renderOrder = 10; g.add(dot); const sp = label(text); sp.position.set(0.012, 0.012, 0); g.add(sp); g.position.copy(local); g.scale.setScalar(1 / (a.root.scale.x * P.pv.scale.x) * (1.75 / a.height)); P.pv.add(g);
    pins.push({ g, P, text }); const L = S.get('notlar', []); L.push({ id: P.id, p: local.toArray().map(v => +v.toFixed(4)), text }); S.set('notlar', L.slice(-40));
    return `📍 Not “${text}” → ${P.tr} üzerine iğnelendi (3B nokta). Liste: “notlarım”.`;
  }
  let pinsFor = null;
  function restorePins() { const a = A(); if (!a?.parts?.length || pinsFor === a.parts) return; pins.length = 0; pinsFor = a.parts; for (const n of S.get('notlar', [])) { const P = a.parts.find(Q => Q.id === n.id); if (!P) continue; const T = a.T, g = new T.Group(), dot = new T.Mesh(new T.SphereGeometry(0.006, 12, 8), new T.MeshBasicMaterial({ color: 0xffd27a, depthTest: false })); dot.renderOrder = 10; g.add(dot); const sp = label(n.text); sp.position.set(0.012, 0.012, 0); g.add(sp); g.position.fromArray(n.p); g.scale.setScalar(1 / a.root.scale.x * (1.75 / a.height)); P.pv.add(g); pins.push({ g, P, text: n.text }); } }

  /* ================= 11/13 bilgi grafiği + innervasyon ================= */
  const ROOT_ORDER = ['C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12', 'L1', 'L2', 'L3', 'L4', 'L5', 'S1', 'S2', 'S3', 'S4', 'S5'];
  const expandRoots = s => { const out = new Set(); for (const m of String(s).matchAll(/\b([CTLS])(\d{1,2})\s*[–-]\s*([CTLS])?(\d{1,2})/g)) { const a = ROOT_ORDER.indexOf(m[1] + m[2]), b = ROOT_ORDER.indexOf((m[3] || m[1]) + m[4]); if (a >= 0 && b >= a) for (let i = a; i <= b; i++) out.add(ROOT_ORDER[i]); } for (const m of String(s).matchAll(/\b([CTLS])(\d{1,2})\b(?!\s*[–-])/g)) if (ROOT_ORDER.includes(m[1] + m[2])) out.add(m[1] + m[2]); return [...out]; };
  const BONES = [['femur', /femur|trokanter|linea aspera|kondil|addüktör tüberkül|intertrokanterik|gluteal tüberosite/], ['tibia', /tibia|soleal|gerdy|pes anserinus/], ['fibula', /fibula/], ['patella', /patella/], ['kalça kemiği', /ilium|iliak|iskial|iskium|pubi|asetabulum|sias|siai|siap/], ['sakrum', /sakrum|koksiks|sakrotuberal/], ['kalkaneus', /kalkaneus/], ['metatars', /metatars/], ['kuneiform', /kuneiform/], ['humerus', /humerus|tüberkulum|intertüberküler|deltoid tüberositesi|epikondil/], ['skapula', /skapula|akromiyon|korakoid|glenoid|supraspinöz|infraspinöz|subskapular fossa|spina skapula/], ['klavikula', /klavikula/], ['radius', /radius/], ['ulna', /ulna|olekranon|koronoid/], ['kaburga', /kaburga|kostal/], ['omur', /omur|spinöz|transvers çıkıntı|t\d|l\d|c\d/i], ['sternum', /sternum|manubrium|ksifoid/], ['kafatası', /oksipital|mastoid|nukal/], ['metakarp', /metakarp/]];
  let GRAPH = null;
  function graph() {
    if (GRAPH) return GRAPH; const INFO = AN().INFO, G = { kas: {} };
    for (const [kas, [o, i, n, f]] of Object.entries(INFO)) { const nerve = String(n).split('(')[0].trim(), roots = expandRoots(n), kOrigin = BONES.filter(([, re]) => re.test(o)).map(b => b[0]), kIns = BONES.filter(([, re]) => re.test(i)).map(b => b[0]); G.kas[kas] = { sinir: nerve, kok: roots, koken: kOrigin, yapisma: kIns, islev: f }; }
    return (GRAPH = G);
  }
  const trOf = base => (AN().trName(base) || base);
  function graphQuery(q) {
    const G = graph(), f = fold(q); let m, hit = [];
    const root = f.toUpperCase().match(/\b([CTLS])(\d{1,2})\b/);
    if (root && /kok|sinir|segment|innerv/.test(f) || /^[clts]\d{1,2}( koku| kokunden| segmenti)?( hangi kaslar| kaslari)?$/.test(f)) { const r = root[1] + root[2]; hit = Object.entries(G.kas).filter(([, v]) => v.kok.includes(r)); return { baslik: `${r} kökünden sinir alan kaslar`, list: hit, kok: r }; }
    if ((m = f.match(/(.+?) sinir(i|in)?(in)?( hangi kaslari| kaslari| neleri| neyi)? ?(innerve eder|besler|uyarir)?/)) && !/yapis|koken/.test(f)) { const w = m[1].replace(/^(hangi kaslar )/, '').trim(); hit = Object.entries(G.kas).filter(([, v]) => fold(v.sinir).includes(w)); if (hit.length) return { baslik: `${w} siniri → kaslar`, list: hit }; }
    if ((m = f.match(/(.+?)(ya|ye|a|e)? yapisan kaslar|(.+?)(dan|den|tan|ten) koken alan kaslar/))) { const w = fold(m[1] || m[3]).replace(/(ya|ye|a|e|dan|den|tan|ten)$/, ''); const key = BONES.find(([b]) => fold(b).startsWith(w.slice(0, 4)))?.[0]; if (key) { const yap = !!m[1]; hit = Object.entries(G.kas).filter(([, v]) => (yap ? v.yapisma : v.koken).includes(key)); return { baslik: `${key} kemiğine ${yap ? 'yapışan' : 'kökenli'} kaslar`, list: hit }; } }
    return null;
  }
  const lines = [];
  function clearLines() { for (const l of lines) l.removeFromParent(); lines.length = 0; }
  function vertPart(r) { const a = A(), L = r[0], n = +r.slice(1); const ord = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'][n]; if (L === 'S') return a.parts.find(P => P.base === 'sacrum'); if (L === 'C' && n === 1) return a.parts.find(P => P.base === 'atlas'); if (L === 'C' && n === 2) return a.parts.find(P => P.base === 'axis'); if (L === 'C' && n === 8) return a.parts.find(P => P.base === 'seventh cervical vertebra'); return a.parts.find(P => P.base === `${ord} ${({ C: 'cervical', T: 'thoracic', L: 'lumbar' })[L]} vertebra`); }
  function innervation(res) {
    const a = A(), T = a.T; clearLines(); a.mark.clear();
    const muscles = res.list.flatMap(([k]) => a.parts.filter(P => P.k === 'kas' && P.s !== 'L' && (P.base === k || P.base.includes(k))));
    for (const P of muscles) a.mark.add(P.id); AN().applyLayers();
    const roots = res.kok ? [res.kok] : [...new Set(res.list.flatMap(([, v]) => v.kok))];
    for (const r of roots) { const V = vertPart(r); if (!V) continue; for (const P of muscles) { if (!graph().kas[P.base] && !Object.keys(graph().kas).some(k => P.base.includes(k) && graph().kas[k].kok.includes(r))) continue; const p1 = V.home.clone().add(V.user), p2 = P.home.clone().add(P.user), mid = p1.clone().lerp(p2, 0.5).add(new T.Vector3(0, 0, 0.06)); const curve = new T.QuadraticBezierCurve3(p1, mid, p2), geo = new T.BufferGeometry().setFromPoints(curve.getPoints(24)); const ln = new T.Line(geo, new T.LineBasicMaterial({ color: 0xffe14d, transparent: true, opacity: 0.9, depthTest: false })); ln.renderOrder = 9; a.root.add(ln); lines.push(ln); } }
    return muscles.length;
  }

  /* ================= 12 kas lifi ekseni (PCA) ================= */
  function pca(P) { const pos = P.mesh.geometry.attributes.position.array, n = pos.length / 3; let mx = 0, my = 0, mz = 0; for (let i = 0; i < n; i++) { mx += pos[i * 3]; my += pos[i * 3 + 1]; mz += pos[i * 3 + 2]; } mx /= n; my /= n; mz /= n; const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let i = 0; i < n; i++) { const d = [pos[i * 3] - mx, pos[i * 3 + 1] - my, pos[i * 3 + 2] - mz]; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) C[r][c] += d[r] * d[c] / n; } let v = [0.3, 1, 0.2]; for (let k = 0; k < 40; k++) { const w = [0, 1, 2].map(r => C[r][0] * v[0] + C[r][1] * v[1] + C[r][2] * v[2]); const L = Math.hypot(...w) || 1; v = w.map(x => x / L); } let lo = 1e9, hi = -1e9; for (let i = 0; i < n; i++) { const p = (pos[i * 3] - mx) * v[0] + (pos[i * 3 + 1] - my) * v[1] + (pos[i * 3 + 2] - mz) * v[2]; lo = Math.min(lo, p); hi = Math.max(hi, p); } return { c: [mx, my, mz], v, len: hi - lo, lo, hi }; }
  const fib = { P: null, ax: null, on: false, t0: 0, g: null };
  function fibers(P) {
    const a = A(), T = a.T; fib.g?.removeFromParent(); const ax = pca(P), g = new T.Group(), v = new T.Vector3(...ax.v), c = new T.Vector3(...ax.c), side = new T.Vector3().crossVectors(v, Math.abs(v.y) > 0.9 ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 1, 0)).normalize(), up = new T.Vector3().crossVectors(v, side).normalize(), w = P.size * 0.12;
    for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) { const o = c.clone().addScaledVector(side, i * w).addScaledVector(up, j * w * 0.8), p1 = o.clone().addScaledVector(v, ax.lo * 0.92), p2 = o.clone().addScaledVector(v, ax.hi * 0.92); const ln = new T.Line(new T.BufferGeometry().setFromPoints([p1, p2]), new T.LineBasicMaterial({ color: 0xffb0a0, transparent: true, opacity: 0.85, depthTest: false })); ln.renderOrder = 9; g.add(ln); }
    P.pv.add(g); Object.assign(fib, { P, ax, g, on: true, t0: PN() }); return ax;
  }
  function fibHook() { if (!fib.on || !fib.P) return; const P = fib.P, s = 1 - 0.12 * (0.5 - 0.5 * Math.cos((PN() - fib.t0) / 700)); const v = new (A().T.Vector3)(...fib.ax.v); P.mesh.scale.set(1 + (s - 1) * Math.abs(v.x), 1 + (s - 1) * Math.abs(v.y), 1 + (s - 1) * Math.abs(v.z)); }
  function fibStop() { if (fib.P) fib.P.mesh.scale.set(1, 1, 1); fib.g?.removeFromParent(); fib.on = false; fib.P = null; }

  /* ================= 15 eklem aralığı ================= */
  const JOINTS = { diz: ['right femur', 'right tibia'], kalca: ['right femur', 'right hip bone'], omuz: ['right humerus', 'right scapula'], dirsek: ['right humerus', 'right ulna'], 'ayak bilegi': ['right tibia', 'right talus'], patellofemoral: ['right patella', 'right femur'], 'l4 l5': ['fourth lumbar vertebra', 'fifth lumbar vertebra'] };
  function worldVerts(P) { const pos = P.mesh.geometry.attributes.position.array, o = P.home.clone().add(P.user), out = new Float32Array(pos.length); for (let i = 0; i < pos.length; i += 3) { out[i] = pos[i] + o.x; out[i + 1] = pos[i + 1] + o.y; out[i + 2] = pos[i + 2] + o.z; } return out; }
  function minGap(P1, P2) { const a = worldVerts(P1), b = worldVerts(P2), cell = 0.01, H = new Map(), key = (x, y, z) => `${Math.floor(x / cell)},${Math.floor(y / cell)},${Math.floor(z / cell)}`; for (let i = 0; i < b.length; i += 3) { const k = key(b[i], b[i + 1], b[i + 2]); (H.get(k) || H.set(k, []).get(k)).push(i); } let best = 1e9, bi = -1, bj = -1;
    for (let i = 0; i < a.length; i += 3) { const cx = Math.floor(a[i] / cell), cy = Math.floor(a[i + 1] / cell), cz = Math.floor(a[i + 2] / cell); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) { const L = H.get(`${cx + dx},${cy + dy},${cz + dz}`); if (!L) continue; for (const j of L) { const d = (a[i] - b[j]) ** 2 + (a[i + 1] - b[j + 1]) ** 2 + (a[i + 2] - b[j + 2]) ** 2; if (d < best) { best = d; bi = i; bj = j; } } } }
    return best < 1e8 ? { mm: Math.sqrt(best) * 1000, p1: [a[bi], a[bi + 1], a[bi + 2]], p2: [b[bj], b[bj + 1], b[bj + 2]] } : null; }
  function jointGap(name) {
    const a = A(), k = Object.keys(JOINTS).find(j => fold(name).includes(j.split(' ')[0])); if (!k) throw Error('Eklemler: ' + Object.keys(JOINTS).join(', '));
    const [n1, n2] = JOINTS[k], P1 = a.parts.find(P => fold(P.ad) === n1), P2 = a.parts.find(P => fold(P.ad) === n2); if (!P1 || !P2) throw Error('Modelde bu eklemin kemikleri yok.');
    const r = minGap(P1, P2); a.mark.clear(); a.mark.add(P1.id); a.mark.add(P2.id); AN().applyLayers();
    if (!r) return `🦴 ${k.toUpperCase()}: iki yüzey 1 cm’den uzak — model bu eklemde kıkırdak/aralıkla ayrık (en kısa mesafe > 10 mm).`;
    return `🦴 EKLEM ARALIĞI — ${k} (${P1.tr} ↔ ${P2.tr})\nEn kısa yüzey mesafesi: ${r.mm.toFixed(1)} mm (BodyParts3D modelinde; kıkırdak ayrı yapı olarak yok, aralık kıkırdak + eklem boşluğunu içerir)\nNot: tek bir bireyin MR/BT tabanlı modeli; hastanın ölçümü DEĞİL. Hareket sırasındaki temas simülasyonu yapılmaz.`;
  }

  /* ================= 20 hareket aktarımı (diz/dirsek) ================= */
  const RT = { on: false, pose: null, v: null, stream: null, knee: 0, elbow: 0, groups: null };
  function groups() { if (RT.groups) return RT.groups; const a = A(), T = a.T, R = P => P.s === 'R';
    const leg = a.parts.filter(P => R(P) && /tibia|fibula|talus|calcaneus|navicular|cuneiform|cuboid|metatarsal|gastrocnemius|soleus|fibularis|extensor digitorum longus|flexor digitorum longus|flexor hallucis longus|calcaneal tendon|popliteus|long plantar/.test(P.base));
    const arm = a.parts.filter(P => R(P) && /^radius$|^ulna$|scaphoid|lunate|triquetral|pisiform|trapezium|trapezoid|capitate|hamate|metacarpal|brachioradialis|flexor carpi|extensor carpi|^extensor digitorum$|flexor digitorum superficialis|flexor retinaculum/.test(P.base));
    const low = (P, frac = 0.04) => { const pos = P.mesh.geometry.attributes.position.array, ys = []; for (let i = 1; i < pos.length; i += 3) ys.push(pos[i]); ys.sort((x, y) => x - y); const lim = ys[Math.floor(ys.length * frac)]; const c = new T.Vector3(); let n = 0; for (let i = 0; i < pos.length; i += 3) if (pos[i + 1] <= lim) { c.add(new T.Vector3(pos[i], pos[i + 1], pos[i + 2])); n++; } return c.multiplyScalar(1 / n).add(P.home); };
    const fem = a.parts.find(P => fold(P.ad) === 'right femur'), hum = a.parts.find(P => fold(P.ad) === 'right humerus');
    return (RT.groups = { leg, arm, knee: low(fem), elbow: low(hum) }); }
  function pose(knee, elbow) { // derece: 0 = düz
    if (window.jarvisEklem) { RT.knee = knee; RT.elbow = elbow; window.jarvisEklem.aci(knee, elbow); return; } /* 52.65: gerçek eklem motoru */
    const a = A(), T = a.T, G = groups(), ax = new T.Vector3(1, 0, 0);
    const apply = (L, pivot, deg) => { const q = new T.Quaternion().setFromAxisAngle(ax, deg * Math.PI / 180); for (const P of L) { const v = P.home.clone().sub(pivot).applyQuaternion(q).add(pivot); P.user.copy(v.sub(P.home)); P.pv.quaternion.copy(q); } };
    apply(G.leg, G.knee, clamp(knee, 0, 150)); apply(G.arm, G.elbow, -clamp(elbow, 0, 150)); // diz bükülünce bacak geriye (−Z), dirsek bükülünce ön kol öne (+Z) RT.knee = knee; RT.elbow = elbow;
  }
  const ang = (a, b, c) => { const v1 = [a.x - b.x, a.y - b.y], v2 = [c.x - b.x, c.y - b.y], d = (v1[0] * v2[0] + v1[1] * v2[1]) / (Math.hypot(...v1) * Math.hypot(...v2) || 1); return 180 - Math.acos(clamp(d, -1, 1)) * 180 / Math.PI; };
  async function retargetOn() {
    if (!open()) await AN().panel(); const m = await import(MP + '/vision_bundle.mjs'), fs = await m.FilesetResolver.forVisionTasks(MP + '/wasm');
    const mk = d => m.PoseLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task', delegate: d }, runningMode: 'VIDEO', numPoses: 1 });
    RT.pose = await mk('GPU').catch(() => mk('CPU'));
    RT.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 } }); const v = RT.v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = RT.stream; await v.play(); RT.on = true; RT.last = -1;
    return '🦵 Hareket aktarımı açık: kameraya tüm vücudun girsin — omuz, dirsek, kalça ve dizlerini oynat, model aynı hareketi yapar (iki taraf). Kapat: “hareket aktarımını kapat”.';
  }
  function retargetOff() { RT.on = false; try { RT.stream?.getTracks().forEach(t => t.stop()); } catch {} RT.stream = null; if (window.jarvisEklem) window.jarvisEklem.sifirla(); else if (A()?.parts?.length) pose(0, 0); }
  const kfK = new Kalman(0.5, 4), kfE = new Kalman(0.5, 4);
  function rtHook() { if (!RT.on || !RT.pose || !RT.v || RT.v.readyState < 2 || RT.v.currentTime === RT.last) return; RT.last = RT.v.currentTime; let r; try { r = RT.pose.detectForVideo(RT.v, PN()); } catch { return; } const L = r.landmarks?.[0]; if (!L) return; if (window.jarvisEklem?.kamera(r.worldLandmarks?.[0], L)) return; /* 52.65: iki taraf omuz-dirsek-kalça-diz */
    // kişinin SAĞ tarafı: MediaPipe 24 kalça, 26 diz, 28 ayak bileği, 12 omuz, 14 dirsek, 16 bilek
    const vis = i => (L[i].visibility ?? 1) > 0.5; const t = PN(); let k = RT.knee, e = RT.elbow;
    if (vis(24) && vis(26) && vis(28)) k = kfK.step(ang(L[24], L[26], L[28]), t); if (vis(12) && vis(14) && vis(16)) e = kfE.step(ang(L[12], L[14], L[16]), t); pose(k, e); }

  /* ================= 23 nesne ayırma (Interactive Segmenter) ================= */
  let SEG = null;
  async function segmenter() { if (SEG) return SEG; const m = await import(MP + '/vision_bundle.mjs'), fs = await m.FilesetResolver.forVisionTasks(MP + '/wasm'); const urls = ['https://storage.googleapis.com/mediapipe-models/interactive_segmenter/magic_touch/float32/1/magic_touch.tflite', 'https://storage.googleapis.com/mediapipe-assets/tasks/testdata/vision/magic_touch.tflite']; let last; for (const u of urls) { try { SEG = await m.InteractiveSegmenter.createFromOptions(fs, { baseOptions: { modelAssetPath: u }, outputCategoryMask: true, outputConfidenceMasks: false }); return SEG; } catch (e) { last = e; } } throw Error('Ayırma modeli yüklenemedi: ' + (last?.message || last)); }
  async function segmentAt(img, x, y) { const s = await segmenter(); return new Promise((res, rej) => { try { s.segment(img, { keypoint: { x, y } }, r => { const m = r.categoryMask; if (!m) return rej(Error('maske yok')); const w = m.width, h = m.height, d = m.getAsUint8Array(), sel = d[Math.min(h - 1, Math.floor(y * h)) * w + Math.min(w - 1, Math.floor(x * w))]; let n = 0; const out = new Uint8Array(w * h); for (let i = 0; i < d.length; i++) if (d[i] === sel) { out[i] = 1; n++; } res({ w, h, mask: out, frac: n / (w * h) }); }); } catch (e) { rej(e); } }); }
  async function segPanel() {
    document.querySelector('.segov')?.remove(); const box = el('div', { class: 'camera segov', style: 'z-index:63' }), cv = el('canvas', { style: 'max-width:92vw;max-height:70vh;border:1px solid var(--line-2);cursor:crosshair' }), info = el('div', { class: 'algiStat' }, 'Görüntüde ayırmak istediğin nesneye dokun.'), row = el('div', { class: 'row' });
    const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).catch(() => null); const v = el('video', { muted: '', playsinline: '' }); let img = null;
    const close = () => { try { st?.getTracks().forEach(t => t.stop()); } catch {} box.remove(); };
    const snap = async () => { if (!st) return; v.srcObject = st; await v.play(); await new Promise(r => setTimeout(r, 400)); cv.width = v.videoWidth; cv.height = v.videoHeight; cv.getContext('2d').drawImage(v, 0, 0); img = await createImageBitmap(cv); };
    const fi = el('input', { type: 'file', accept: 'image/*', hidden: '' }); fi.onchange = async () => { const f = fi.files[0]; if (!f) return; img = await createImageBitmap(f); cv.width = img.width; cv.height = img.height; cv.getContext('2d').drawImage(img, 0, 0); };
    row.append(el('button', { class: 'btn', onclick: () => snap() }, '📷 Kare al'), el('button', { class: 'btn', onclick: () => fi.click() }, '🖼 Fotoğraf seç'), el('button', { class: 'btn', onclick: close }, 'Kapat'), fi);
    cv.onclick = async e => { if (!img) return; const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; info.textContent = 'ayrılıyor…'; try { const t0 = PN(), s = await segmentAt(img, x, y); const g = cv.getContext('2d'); g.drawImage(img, 0, 0); const id = g.getImageData(0, 0, cv.width, cv.height); for (let yy = 0; yy < cv.height; yy++) for (let xx = 0; xx < cv.width; xx++) { const mi = Math.floor(yy / cv.height * s.h) * s.w + Math.floor(xx / cv.width * s.w); const p = (yy * cv.width + xx) * 4; if (s.mask[mi]) { id.data[p] = id.data[p] * 0.5 + 40; id.data[p + 1] = id.data[p + 1] * 0.5 + 110; id.data[p + 2] = id.data[p + 2] * 0.5 + 127; } else { id.data[p] *= 0.35; id.data[p + 1] *= 0.35; id.data[p + 2] *= 0.35; } } g.putImageData(id, 0, 0); info.textContent = `✓ nesne ayrıldı: görüntünün %${(s.frac * 100).toFixed(1)}’i · ${Math.round(PN() - t0)} ms (cihaz içinde)`; } catch (er) { info.textContent = '⚠ ' + er.message; } };
    box.append(cv, info, row); document.body.append(box); if (st) await snap(); else info.textContent = 'Kamera yok — “Fotoğraf seç” ile görüntü yükle.';
    return '✂ Nesne ayırma açık: görüntüde nesneye dokun (MediaPipe Interactive Segmenter, cihaz içinde).';
  }

  /* ================= 24 MR/BT hacim (NIfTI + GPU ışın yürütme) ================= */
  async function parseNifti(buf) {
    let u8 = new Uint8Array(buf); if (u8[0] === 0x1f && u8[1] === 0x8b) { const ds = new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip')); u8 = new Uint8Array(await new Response(ds).arrayBuffer()); }
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength); let le = true; if (dv.getInt32(0, true) !== 348) { if (dv.getInt32(0, false) === 348) le = false; else throw Error('NIfTI-1 dosyası değil (yalnız .nii / .nii.gz desteklenir; DICOM için dcm2niix ile dönüştür).'); }
    const dims = [1, 2, 3].map(i => dv.getInt16(40 + i * 2, le)), type = dv.getInt16(70, le), pix = [1, 2, 3].map(i => Math.abs(dv.getFloat32(76 + i * 4, le)) || 1), off = Math.max(352, Math.round(dv.getFloat32(108, le)));
    const n = dims[0] * dims[1] * dims[2], rd = { 2: [1, (o) => dv.getUint8(o)], 4: [2, o => dv.getInt16(o, le)], 8: [4, o => dv.getInt32(o, le)], 16: [4, o => dv.getFloat32(o, le)], 64: [8, o => dv.getFloat64(o, le)], 256: [1, o => dv.getInt8(o)], 512: [2, o => dv.getUint16(o, le)] }[type];
    if (!rd) throw Error('Desteklenmeyen veri tipi: ' + type); if (off + n * rd[0] > u8.byteLength) throw Error('Dosya eksik/bozuk.');
    // en çok 192³: büyükse adımla küçült
    const st = Math.max(1, Math.ceil(Math.max(...dims) / 192)), D = dims.map(d => Math.ceil(d / st)), out = new Float32Array(D[0] * D[1] * D[2]); let k = 0;
    for (let z = 0; z < dims[2]; z += st) for (let y = 0; y < dims[1]; y += st) for (let x = 0; x < dims[0]; x += st) out[k++] = rd[1](off + ((z * dims[1] + y) * dims[0] + x) * rd[0]);
    const smp = []; for (let i = 0; i < out.length; i += Math.max(1, out.length >> 14)) smp.push(out[i]); smp.sort((a, b) => a - b); const lo = smp[Math.floor(smp.length * 0.01)], hi = smp[Math.floor(smp.length * 0.995)] || lo + 1;
    const data = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) data[i] = clamp(Math.round((out[i] - lo) / (hi - lo) * 255), 0, 255);
    return { dims: D, orig: dims, pix: pix.map(p => p * st), data, type };
  }
  const VS = `out vec3 vOrigin; out vec3 vDir; uniform vec3 camObj; void main(){ vOrigin = camObj; vDir = position - camObj; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
  const FS = `precision highp float; precision highp sampler3D; in vec3 vOrigin; in vec3 vDir; out vec4 outColor; uniform sampler3D vol; uniform float thr; uniform int mode; uniform float steps;
    vec2 hitBox(vec3 o, vec3 d){ vec3 bmin=vec3(-0.5), bmax=vec3(0.5); vec3 inv=1.0/d; vec3 t0=(bmin-o)*inv, t1=(bmax-o)*inv; vec3 tmin=min(t0,t1), tmax=max(t0,t1); return vec2(max(max(tmin.x,tmin.y),tmin.z), min(min(tmax.x,tmax.y),tmax.z)); }
    float s(vec3 p){ return texture(vol, p+0.5).r; }
    void main(){ vec3 d=normalize(vDir); vec2 b=hitBox(vOrigin,d); if(b.x>b.y) discard; b.x=max(b.x,0.0); float dt=1.0/steps; float mx=0.0; vec3 p=vOrigin+b.x*d;
      for(float t=b.x; t<b.y; t+=dt){ float v=s(p); if(mode==0){ mx=max(mx,v); } else if(v>thr){ vec3 e=vec3(dt,0,0); vec3 n=normalize(vec3(s(p-e.xyy)-s(p+e.xyy), s(p-e.yxy)-s(p+e.yxy), s(p-e.yyx)-s(p+e.yyx))); float l=0.25+0.75*max(dot(n,normalize(-d)),0.0); outColor=vec4(vec3(0.95,0.88,0.80)*l,1.0); return; } p+=d*dt; }
      if(mode==0){ if(mx<0.02) discard; outColor=vec4(vec3(mx),1.0); } else discard; }`;
  const VOL = { mesh: null, info: null };
  function showVolume(v) {
    const a = A(), T = a.T; VOL.mesh?.removeFromParent(); a.parts.forEach(P => P.pv.visible = false); a.mol?.removeFromParent();
    const tex = new T.Data3DTexture(v.data, ...v.dims); tex.format = T.RedFormat; tex.type = T.UnsignedByteType; tex.minFilter = tex.magFilter = T.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true;
    const mat = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: { vol: { value: tex }, thr: { value: 0.35 }, mode: { value: 0 }, steps: { value: 256 }, camObj: { value: new T.Vector3() } }, vertexShader: VS, fragmentShader: FS, side: T.BackSide, transparent: false });
    const ext = v.dims.map((d, i) => d * v.pix[i]), m = Math.max(...ext), mesh = new T.Mesh(new T.BoxGeometry(1, 1, 1), mat); mesh.scale.set(ext[0] / m, ext[2] / m, ext[1] / m); mesh.rotation.x = -Math.PI / 2; // NIfTI: z üst
    mesh.onBeforeRender = (r, sc, cam) => { mesh.updateMatrixWorld(); mat.uniforms.camObj.value.copy(cam.position).applyMatrix4(new T.Matrix4().copy(mesh.matrixWorld).invert()); };
    a.root.quaternion.identity(); a.root.position.set(0, 0, 0); a.root.scale.setScalar(1.3); a.root.add(mesh); VOL.mesh = mesh; VOL.info = v; VOL.mat = mat;
    return `🧊 HACİM: ${v.orig.join('×')} voksel (gösterim ${v.dims.join('×')}) · voksel ${v.pix.map(p => p.toFixed(2)).join('×')} mm · GPU ışın yürütme (MIP). “yüzey görünümü” / “MIP görünümü” · “eşik yüzde 40” · “anatomiye dön”. Aynı el/fare kontrolleriyle döndür.`;
  }
  async function loadVolume(buf) { if (!open()) await AN().panel(); const v = await parseNifti(buf); return showVolume(v); }
  function volPick() { const fi = el('input', { type: 'file', accept: '.nii,.gz,application/gzip', hidden: '' }); document.body.append(fi); fi.onchange = async () => { try { bubble('ai', await loadVolume(await fi.files[0].arrayBuffer())); } catch (e) { bubble('ai', '⚠ ' + e.message); } fi.remove(); }; fi.click(); }

  /* ================= 25 eğik / dilim kesit ================= */
  const CUT = { on: false, n: [0, -1, 0], d: 0, th: 0, hand: false };
  function applyCut() { const a = A(), T = a.T; const n = new T.Vector3(...CUT.n).normalize(); const p1 = new T.Plane(n.clone(), CUT.d), planes = [p1]; if (CUT.th > 0) planes.push(new T.Plane(n.clone().negate(), -CUT.d + CUT.th)); for (const P of a.parts) { P.mat.clippingPlanes = CUT.on ? planes : [a.clip]; P.mat.needsUpdate = true; } }
  const AXN = { ustten: [0, -1, 0], alttan: [0, 1, 0], onden: [0, 0, -1], arkadan: [0, 0, 1], yandan: [-1, 0, 0], soldan: [1, 0, 0], sagdan: [-1, 0, 0] };
  function cutHook() { if (!CUT.hand) return; const c = A()?.ctl; if (!c) return; if (c.mode === 'kavra' && c.r0) { const now = c.r0.p; if (CUT.prev) { CUT.d = clamp(CUT.d - (now.y - CUT.prev.y) * 1.5, -1, 1); const ang = (now.x - CUT.prev.x) * 3, n = CUT.n, cs = Math.cos(ang), sn = Math.sin(ang); CUT.n = [n[0] * cs - n[2] * sn, n[1], n[0] * sn + n[2] * cs]; applyCut(); } CUT.prev = { ...now }; } else CUT.prev = null; }

  /* ================= 27 yakınlaş ================= */
  function zoomTo(P) { const a = A(), T = a.T; a.root.quaternion.identity(); const s = clamp(0.55 / Math.max(P.size, 0.02), 1, 14); a.root.scale.setScalar(s); const w = P.home.clone().add(P.user).multiplyScalar(s); a.root.position.set(-w.x, -w.y, -w.z * 0.2); AN().select(P); return s; }

  /* ================= 28 çoklu görünüm ================= */
  let MV = null;
  function multiView(on) {
    const a = A(), T = a.T; if (!on) { a.renderOverride = null; a.r.setScissorTest(false); MV = null; return; }
    const cams = [[0, 0, 2.7], [2.7, 0, 0], [0, 2.7, 0.0001]].map(p => { const c = new T.PerspectiveCamera(40, 1, 0.01, 50); c.position.set(...p); c.lookAt(0, 0, 0); return c; });
    MV = cams; const names = ['ÖN', 'YAN', 'ÜST'];
    a.renderOverride = () => { const r = a.r, el2 = r.domElement, W = el2.clientWidth, H = el2.clientHeight; r.setScissorTest(true);
      const mw = Math.round(W * 0.66); r.setViewport(0, 0, mw, H); r.setScissor(0, 0, mw, H); a.cam.aspect = mw / H; a.cam.updateProjectionMatrix(); r.render(a.scene, a.cam);
      const h3 = Math.floor(H / 3); cams.forEach((c, i) => { const y = H - (i + 1) * h3; c.aspect = (W - mw) / h3; c.updateProjectionMatrix(); r.setViewport(mw, y, W - mw, h3); r.setScissor(mw, y, W - mw, h3); r.setClearColor(0x06121c, 1); r.clear(); r.render(a.scene, c); }); r.setClearColor(0, 0); r.setScissorTest(false); r.setViewport(0, 0, W, H); a.cam.aspect = W / H; a.cam.updateProjectionMatrix(); };
    return names;
  }

  /* ================= mekanik model (dişliler) ================= */
  function gearShape(T, teeth, r) { const s = new T.Shape(), ro = r * 1.12, ri = r * 0.9; for (let i = 0; i < teeth * 4; i++) { const a = i / (teeth * 4) * Math.PI * 2, rr = [ri, ro, ro, ri][i % 4]; const x = Math.cos(a) * rr, y = Math.sin(a) * rr; i ? s.lineTo(x, y) : s.moveTo(x, y); } const h = new T.Path(); h.absarc(0, 0, r * 0.25, 0, Math.PI * 2, true); s.holes.push(h); return s; }
  const GEAR = { g: null, list: [] };
  async function gears() {
    if (!open()) await AN().panel(); const a = A(), T = a.T; GEAR.g?.removeFromParent(); a.parts.forEach(P => P.pv.visible = false); a.mol?.removeFromParent(); VOL.mesh?.removeFromParent();
    const g = new T.Group(), spec = [[24, 0.3, 0xc9a227, [-0.32, 0]], [12, 0.15, 0x9fb3c8, [0.13, 0]], [18, 0.225, 0xb87333, [0.13 + 0.15 + 0.225, 0]]];
    GEAR.list = spec.map(([n, r, c, p], i) => { const m = new T.Mesh(new T.ExtrudeGeometry(gearShape(T, n, r), { depth: 0.06, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006 }), new T.MeshStandardMaterial({ color: c, metalness: 0.75, roughness: 0.32 })); m.position.set(p[0], p[1], 0); m.userData = { n, dir: i % 2 ? -1 : 1 }; g.add(m); return m; });
    a.root.quaternion.identity(); a.root.scale.setScalar(1.3); a.root.position.set(0, 0, 0); a.root.add(g); GEAR.g = g; GEAR.on = true;
    return '⚙ Mekanik model: 24-12-18 dişli zinciri (oran 2:1 ve 1:1,5). Aynı el/fare kontrolleriyle döndür/büyüt. “anatomiye dön”.';
  }
  function gearHook(dt) { if (!GEAR.on || !GEAR.g?.parent) return; const w = 0.0012 * dt; GEAR.list.forEach(m => { m.rotation.z += m.userData.dir * w * 24 / m.userData.n; }); }

  /* ================= kancaları bağla ================= */
  function attach() {
    const a = A(); if (!a || a.__holo) return; a.__holo = true; a.physics = S.get('fizik', true); a.multi = a.multi || new Set();
    (a.preHands ||= []).push((h, t) => gestHook(predict(h, t)));
    (a.frameHooks ||= []).push((dt) => { physHook(dt); lodHook(); fibHook(); rtHook(); cutHook(); gearHook(dt); restorePins(); });
  }
  setInterval(() => { try { if (A()) attach(); } catch {} }, 1000);
  addEventListener('pointermove', e => { const a = A(), cv = a?.r?.domElement; if (!cv || !open()) return; const r = cv.getBoundingClientRect(); if (e.clientX < r.left || e.clientY < r.top || e.clientX > r.right || e.clientY > r.bottom) return; a.hoverPt = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; }, { passive: true });

  /* ================= 30 kaynak ve sınırlar ================= */
  const SOURCES = `📚 HOLOPRISM — BİLGİ KAYNAKLARI VE SINIRLAR
• 3B geometri: BodyParts3D (DBCLS, CC BY-SA 2.1 JP) — tek yetişkin erkeğin MR/BT verisi; SATÜRN azaltma sapması ölçüldü (ortanca 0,49 mm, “anatomi doğruluk raporu”).
• Köken/yapışma/sinir/işlev: standart anatomi ders kitabı bilgisi (Gray’s Anatomy, Moore Klinik Anatomi) özetidir; madde madde otomatik karşılaştırma YAPILMADI → “anatomi bilgisini doğrula: <kas>” web’de bağımsız kaynaklarla sınar.
• Sinir çizgileri ŞEMATİKTİR (gerçek sinir yolu değil; modelde periferik sinir yok). Kas lif ekseni PCA yaklaşımıdır (pennat kaslarda lif açısı gösterilmez). Kasılma animasyonu modeldir, fizyolojik ölçüm değil.
• Eklem aralığı model geometrisidir, hastanın ölçümü değildir. Hareket aktarımı yalnız diz ve dirsek kemik gruplarını döndürür; kaslar deforme olmaz.
• MR/BT görüntüleme eğitim/gözden geçirme içindir, tanı amaçlı radyoloji iş istasyonu değildir.`;

  /* ================= komutlar ================= */
  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const raw = String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, ''), f = fold(raw).replace(/[.!?]+$/, ''); let m;
    if (/^(holoprism|holoprism komutlari|holoprism x)$/.test(f)) return HELP;
    if (/^(holoprism testi)$/.test(f)) return later(async () => (await selfTest()).text, '🧪 Sınanıyor…');
    if (/^(anatomi kaynaklari|kaynaklar ve sinirlar|anatomi sinirlari)$/.test(f)) return SOURCES;
    if ((m = raw.match(/^anatomi bilgisini doğrula\s*:\s*(.{3,60})$/i))) return later(async () => { await AN().loadAssets(); const k = Object.keys(AN().INFO).find(x => fold(x).includes(fold(m[1])) || fold(AN().trName(x)).includes(fold(m[1]))); if (!k) throw Error('Bu kas için kayıtlı bilgi yok.'); const I = AN().INFO[k]; const claim = `${k} muscle: origin ${I[0]}; insertion ${I[1]}; innervation ${I[2]}`; if (!window.jarvisOrkestra?.verify) throw Error('Doğrulayıcı yok.'); return await window.jarvisOrkestra.verify(claim); }, '🔎 Bağımsız kaynaklarla doğrulanıyor…');
    if ((m = raw.match(/^(?:yeni hareket öğret|yeni hareket ogret|hareket öğret)\s*:\s*(.{1,30}?)\s*=\s*(.{2,120})$/i))) return later(() => teach(m[1].trim(), m[2].trim()), `✋ “${m[1].trim()}” kaydı başlıyor — eli kameraya göster…`);
    if (/^(hareketlerim|kisisel hareketlerim|ogrendigin hareketler)$/.test(f)) { const L = GEST(); return L.length ? '✋ KİŞİSEL HAREKETLER\n' + L.map(g => `• ${g.ad} → “${g.cmd}” (${g.ornek.length} örnek)`).join('\n') + '\nSil: “hareketi sil: ad”' : 'Henüz kişisel hareket yok. Örnek: “yeni hareket öğret: yumruk = kasları gizle”.'; }
    if ((m = raw.match(/^hareketi sil\s*:\s*(.{1,30})$/i))) { const L = GEST(), n = L.length; S.set('jestler', L.filter(g => fold(g.ad) !== fold(m[1]))); return n !== GEST().length ? 'Silindi.' : 'Bulunamadı.'; }
    if (/^(kalman (ac|kapat)|tahmin (ac|kapat)|hareket tahmini (ac|kapat))$/.test(f)) { kalOn = /ac$/.test(f); S.set('kalman', kalOn); return `Hareket tahmini (Kalman) ${kalOn ? 'açık' : 'kapalı'}.`; }
    if (/^(fizik (ac|kapat)|fizik modu (ac|kapat))$/.test(f)) { const on = /ac$/.test(f); S.set('fizik', on); if (A()) A().physics = on; return `Fizik (eylemsizlik + yay) ${on ? 'açık' : 'kapalı'}.`; }
    if (/^(hassasiyet (ac|kapat)|uyarlanir hassasiyet (ac|kapat))$/.test(f)) { S.set('hassas', /ac$/.test(f)); return `Uyarlanır hassasiyet ${/ac$/.test(f) ? 'açık' : 'kapalı'}.`; }
    if (/^(hacim ac|mr ac|bt ac|mr bt ac|mr goruntusu ac|dicom ac|nifti ac)$/.test(f)) { volPick(); return '📂 .nii / .nii.gz dosyasını seç (DICOM klasörü varsa önce ücretsiz dcm2niix ile NIfTI’ye dönüştür).'; }
    if (/^(nesneyi ayir|nesne ayir|segmentasyon|goruntuyu ayir)$/.test(f)) return later(segPanel, '✂ Ayırma modeli yükleniyor…');
    if (/^(mekanik model( goster)?|disli( sistemi)?( goster)?|disliler)$/.test(f)) return later(gears, '⚙ Dişliler hazırlanıyor…');
    if (/^(hareket aktarimi|hareketimi modele aktar|hareketimi aktar)( ac)?$/.test(f)) return later(retargetOn, '🦵 Poz modeli yükleniyor…');
    if (/^hareket aktarimini kapat$/.test(f)) { retargetOff(); return 'Hareket aktarımı kapalı; model düz duruşa döndü.'; }
    if (!open()) {
      if (/^(coklu secim|coklu gorunum|eklem araligi|lif|kas lifleri|buraya not koy|kesit yonu|dilim kalinligi|elle kesit)/.test(f)) return 'Önce “anatomiyi aç” de.';
      if (/^(yuzey gorunumu|izo yuzey|mip gorunumu|maksimum yogunluk|esik yuzde \d{1,3})$/.test(f)) return 'Önce bir hacim yükle: “hacim aç” (MR/BT .nii dosyası). Bu ayar yalnız hacim açıkken çalışır.';
      return _lc(t0);
    }
    const a = A();
    if (/^(coklu secim)( ac)?$/.test(f)) { a.multiOn = true; a.multi.clear(); return '🔗 Çoklu seçim açık: seçtiğin her yapı gruba eklenir. “parça modu” ile grup birlikte döner/büyür/taşınır. Kapat: “çoklu seçimi kapat”.'; }
    if (/^coklu secimi kapat$/.test(f)) { a.multiOn = false; a.multi.clear(); a.mark.clear(); AN().applyLayers(); return 'Çoklu seçim kapalı.'; }
    if (/^(coklu gorunum)( ac)?$/.test(f)) return `🪟 Çoklu görünüm: serbest + ${multiView(true).join('/')} eş zamanlı. Kapat: “çoklu görünümü kapat”.`;
    if (/^coklu gorunumu kapat$/.test(f)) { multiView(false); return 'Tek görünüm.'; }
    if ((m = raw.match(/^buraya not koy\s*:\s*(.{1,40})$/i))) return addPin(m[1].trim());
    if (/^(notlarim|anatomi notlarim)$/.test(f)) { const L = S.get('notlar', []); return L.length ? '📍 3B NOTLAR\n' + L.map(n => `• ${AN().trName(a.parts.find(P => P.id === n.id)?.ad || n.id)}: ${n.text}`).join('\n') : 'Not yok. “buraya not koy: …”'; }
    if (/^notlari sil$/.test(f)) { for (const p of pins) p.g.removeFromParent(); pins.length = 0; S.set('notlar', []); return 'Notlar silindi.'; }
    if ((m = f.match(/^(.+?) (?:kas lifleri|lifleri|lif yonu)( goster)?$|^kas lifleri\s*:?\s*(.+)$/))) { const L = AN().find(m[1] || m[3]).filter(P => P.k === 'kas'); if (!L.length) return null; const ax = fibers(L[0]); AN().select(L[0]); return `🧵 ${L[0].tr}: ana lif ekseni (PCA) uzunluğu ≈ ${(ax.len * 100).toFixed(1)} cm · lif yönü çizildi · modellenmiş kasılma oynuyor (%12 kısalma). Not: fusiform kaslarda yaklaşık; pennat kaslarda lif açısı gösterilmez. Kapat: “lifleri kapat”.`; }
    if (/^lifleri kapat$/.test(f)) { fibStop(); return 'Lif gösterimi kapalı.'; }
    if ((m = f.match(/^eklem araligi\s*:?\s*(.+)$|^(.+?) eklem araligi$/))) return jointGap(m[1] || m[2]);
    if ((m = f.match(/^(?:innervasyon|sinir haritasi)\s*:?\s*(.+)$/)) || /\b[clts]\d{1,2}\b.*(kok|segment)|sinir(i|in)? .*kaslar|yapisan kaslar|koken alan kaslar/.test(f)) { const q = m ? m[1] : f; const r = graphQuery(q) || graphQuery(q + ' koku'); if (!r) return null; if (!r.list.length) return `${r.baslik}: kayıtlı ilişki yok.`; const n = innervation(r); return `🕸 ${r.baslik.toUpperCase()} (${r.list.length})\n` + r.list.map(([k, v]) => `• ${trOf(k)} — ${v.sinir} (${v.kok.join(', ') || '?'})`).join('\n') + `\n${n} kas işaretlendi; sinir çizgileri ŞEMATİK (omurga seviyesinden kasa). Temizle: “işaretleri temizle”.`; }
    if ((m = f.match(/^(.+?)(?:e|a|ye|ya|'?e|'?a)? yakinlas$|^(.+?)(?:e|a|ye|ya)? zoom yap$/))) { const L = AN().find(m[1] || m[2]); if (!L.length) return null; zoomTo(L[0]); return '🔍 ' + AN().info(L[0]); }
    if ((m = f.match(/^kesit yonu\s*:?\s*(ustten|alttan|onden|arkadan|yandan|soldan|sagdan)$/))) { CUT.on = true; CUT.n = AXN[m[1]]; applyCut(); return `✂ Kesit yönü: ${m[1]} · derinlik %${Math.round((CUT.d + 1) * 50)} · “kesit derinliği yüzde 40”, “dilim kalınlığı 3 cm”, “elle kesit”.`; }
    if ((m = f.match(/^kesit derinligi yuzde (\d{1,3})$/))) { CUT.on = true; CUT.d = clamp(+m[1], 0, 100) / 50 - 1; applyCut(); return `Kesit derinliği %${m[1]}.`; }
    if ((m = f.match(/^kesit acisi (-?\d{1,3}) derece$/))) { CUT.on = true; const r = +m[1] * Math.PI / 180; CUT.n = [Math.sin(r), -Math.cos(r), 0]; applyCut(); return `Kesit ${m[1]}° eğik.`; }
    if ((m = f.match(/^dilim kalinligi (\d{1,2}(?:[.,]\d)?) ?cm$/))) { CUT.on = true; CUT.th = clamp(parseFloat(m[1].replace(',', '.')), 0.2, 60) / 100 * A().root.scale.x; applyCut(); return `Dilim kalınlığı ${m[1]} cm (yalnız iki düzlem arası görünür).`; }
    if (/^(elle kesit)( ac)?$/.test(f)) { CUT.on = true; CUT.hand = true; applyCut(); return '✋✂ Elle kesit: kıstır + yukarı/aşağı = derinlik, sağa/sola = düzlem açısı. Kapat: “eğik kesiti kapat”.'; }
    if (/^(egik kesiti kapat|dilimi kapat|kesit sifirla)$/.test(f)) { CUT.on = false; CUT.hand = false; CUT.th = 0; applyCut(); return 'Eğik/dilim kesit kapalı.'; }
    if (/^(yuzey gorunumu|izo yuzey)$/.test(f) && VOL.mat) { VOL.mat.uniforms.mode.value = 1; return 'Yüzey (eşik) görünümü.'; }
    if (/^(mip gorunumu|maksimum yogunluk)$/.test(f) && VOL.mat) { VOL.mat.uniforms.mode.value = 0; return 'MIP görünümü.'; }
    if ((m = f.match(/^esik yuzde (\d{1,3})$/)) && VOL.mat) { VOL.mat.uniforms.thr.value = clamp(+m[1], 1, 99) / 100; VOL.mat.uniforms.mode.value = 1; return `Eşik %${m[1]}.`; }
    if (!VOL.mat && (/^(yuzey gorunumu|izo yuzey|mip gorunumu|maksimum yogunluk)$/.test(f) || /^esik yuzde \d{1,3}$/.test(f))) return 'Önce bir hacim yükle: “hacim aç” (MR/BT .nii dosyası). Bu ayar yalnız hacim açıkken çalışır.';
    if (/^(anatomiye don|modele don)$/.test(f)) { VOL.mesh?.removeFromParent(); VOL.mesh = null; VOL.mat = null; GEAR.g?.removeFromParent(); GEAR.on = false; }
    return _lc(t0);
  };
  const HELP = `🧠 HOLOPRISM X KOMUTLARI (anatomi açıkken)
El: “yeni hareket öğret: yumruk = kasları gizle” · “hareketlerim” · “kalman aç/kapat” · “fizik aç/kapat” · “hassasiyet aç/kapat”
Seçim: “çoklu seçim” → seç → “parça modu” · “X'e yakınlaş” · “buraya not koy: ağrı noktası” · “notlarım”
Bilgi grafiği: “L5 kökü hangi kaslar” · “femoral sinir hangi kasları” · “tibiaya yapışan kaslar” · “innervasyon: C5”
Kas/eklem: “rektus femoris kas lifleri” · “eklem aralığı: diz” (kalça, omuz, dirsek, ayak bileği, patellofemoral, L4 L5)
Kesit: “kesit yönü önden” · “kesit derinliği yüzde 40” · “kesit açısı 30 derece” · “dilim kalınlığı 3 cm” · “elle kesit”
Görünüm: “çoklu görünüm” · Hareket: “hareketimi modele aktar” (sağ diz + dirsek)
Görüntü: “hacim aç” (MR/BT .nii) · “yüzey görünümü” · “eşik yüzde 40” · “nesneyi ayır” · Mekanik: “dişli sistemi”
Bilim: “anatomi kaynakları” · “anatomi bilgisini doğrula: supraspinatus”`;

  /* ================= öz-sınama ================= */
  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k || '' }); } catch (e) { R.push({ ad, ok: false, k: e.message }); } };
    await T('Kalman: sabit hızda gecikme ham veriden küçük', () => { const k = new Kalman(); let errRaw = 0, errK = 0; for (let i = 0; i < 60; i++) { const t = i * 33, x = 0.2 + 0.0006 * t + (Math.random() - 0.5) * 0.004; k.step(x, t); const truth = 0.2 + 0.0006 * (t + 50); if (i > 20) { errRaw += Math.abs(x - truth); errK += Math.abs(k.ahead(0.05) - truth); } } return { ok: errK < errRaw * 0.75, k: `hata ${(errRaw / 39 * 1000).toFixed(1)} → ${(errK / 39 * 1000).toFixed(1)} (×1000)` }; });
    await T('kişisel hareket: boyut/konum/dönmeden bağımsız tanıma', () => { const S1 = AN().synthHand; const a = norm(S1(0.4, 0.6, 'point', 0.10, 0)), b = norm(S1(0.7, 0.4, 'point', 0.16, 0.5)), c = norm(S1(0.5, 0.5, 'open', 0.12, 0)); return { ok: dist(a, b) < 0.05 && dist(a, c) > 0.2, k: `aynı ${dist(a, b).toFixed(3)} · farklı ${dist(a, c).toFixed(3)}` }; });
    await T('uyarlanır kazanç', () => ({ ok: Math.abs(gain(0.002)) < 0.002 && Math.abs(gain(0.05)) > 0.05, k: `küçük ×${(gain(0.002) / 0.002).toFixed(2)} · büyük ×${(gain(0.05) / 0.05).toFixed(2)}` }));
    await T('kök aralığı açma (L2–L4, C5–T1)', () => { const a = expandRoots('femoral sinir (L2–L4)').join(), b = expandRoots('(C5–T1)').join(); return { ok: a === 'L2,L3,L4' && b === 'C5,C6,C7,C8,T1', k: a + ' | ' + b }; });
    await T('bilgi grafiği: L5 → kaslar, femoral → kuadriseps', async () => { await AN().loadAssets(); GRAPH = null; const r1 = graphQuery('L5 kökü hangi kaslar'), r2 = graphQuery('femoral sinir hangi kasları'); return { ok: r1?.list.length >= 8 && r2?.list.some(([k]) => k === 'rectus femoris') && r2.list.length >= 4, k: `L5: ${r1?.list.length} · femoral: ${r2?.list.length}` }; });
    await T('NIfTI çözücü (sentetik küre)', async () => { const buf = makeNifti(16); const v = await parseNifti(buf); const c = v.data[(8 * 16 + 8) * 16 + 8], e = v.data[0]; return { ok: v.dims.join() === '16,16,16' && c > 200 && e < 20, k: `merkez ${c} · köşe ${e}` }; });
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `🧪 HOLOPRISM X TESTİ ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') };
  }
  function makeNifti(N, gz = false) { const off = 352, buf = new ArrayBuffer(off + N * N * N), dv = new DataView(buf); dv.setInt32(0, 348, true); dv.setInt16(40, 3, true); dv.setInt16(42, N, true); dv.setInt16(44, N, true); dv.setInt16(46, N, true); dv.setInt16(70, 2, true); dv.setInt16(72, 8, true); for (let i = 0; i < 4; i++) dv.setFloat32(76 + i * 4, 1, true); dv.setFloat32(108, off, true); const u = new Uint8Array(buf); for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const d = Math.hypot(x - N / 2, y - N / 2, z - N / 2); u[off + (z * N + y) * N + x] = d < N * 0.35 ? 230 : 5; } return buf; }
  window.jarvisHolo = { teachFrom: (ad, cmd, hands) => saveGesture(ad, cmd, hands.map(h => norm(h))), Kalman, predict, norm, dist, teach, gain, graph, graphQuery, innervation, pca, fibers, jointGap, minGap, pose, groups, retargetOn, retargetOff, segmentAt, segPanel, parseNifti, makeNifti, loadVolume, showVolume, applyCut, CUT, zoomTo, multiView, gears, addPin, SOURCES, selfTest, RT, VOL, GEAR, fib };
})();
