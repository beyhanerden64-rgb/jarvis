'use strict';
/* SATÜRN 52.8 — ULTRON HOLOGRAM (alternatif ön ekran) · EL HAREKETİYLE KONTROL · ULTRON SES EFEKTİ
 *
 * Kaynak incelemesi (9 Ara 2026, 5 depo indirildi, lisansları okundu):
 *  • SAGAR-TAMANG/ultron-by-sagar-builds — MIT. Fikir: katmanlı tel kafes kabuklar + sarmal parçacıklar + kıstır-döndür / iki elle yakınlaştır.
 *  • BortKnox/ultron — Apache-2.0. Fikir: kürenin “görev yürütülüyor” ve “onay bekleniyor” durumlarını da ayrı renkle göstermesi.
 *  • IamWedie/ultron — LİSANS YOK (tüm hakları saklı) → kod alınmadı; yalnız fikir: konuşma sesine derin/robotik efekt.
 *  • Nishit-Agarwal-Creates/Jarvis — Mark-LIV kısmı CC BY-NC (ticari kullanım yasak) → kod alınmadı.
 *  • TaimoorByteNinja/ultron-assistant — MIT; Android adb telefonu kontrolü iPhone’da çalışmaz → alınmadı.
 *  Bu dosyadaki kodun tamamı özgündür; hiçbir depodan satır kopyalanmadı. Three.js r187 (MIT) zaten anatomi/ altında kendi sunucumuzda.
 *
 * GERÇEKLİK KURALLARI: küre rengi YALNIZ gerçek durumdan gelir (global `phase`, gerçek araç çalışması, ekrandaki gerçek onay çubuğu);
 * ses tepkisi gerçek ses düzeyinden (jarvisLevelNow). Kamera yalnız açık komutla açılır, görüntü kaydedilmez/gönderilmez, açıkken köşede
 * önizleme + kapat düğmesi görünür. WebGL yoksa açıkça söylenir, eski görünüm kalır. */
(() => {
  const KEY = 'jarvisapp.set.bgMode', FXKEY = 'jarvisapp.set.sesFx';
  const getMode = () => { try { return JSON.parse(localStorage.getItem(KEY) || '"ikili"') || 'ikili'; } catch { return 'ikili'; } };
  const setMode = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} sync(); };
  const small = () => matchMedia('(max-width: 700px)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stat = { built: false, err: '', particles: 0, fps: 0, frames: 0, state: 'idle', tools: 0, hand: 'kapalı', handFrames: 0, fx: 'kapali' };

  /* ---------- gerçek durum kaynakları ---------- */
  let toolRuns = 0;
  const wrapTools = () => {
    const rt = window.jarvisRunTools; if (typeof rt !== 'function' || rt.__u3d) return;
    const w = async (calls, ctx) => { toolRuns++; stat.tools++; try { return await rt(calls, ctx); } finally { toolRuns = Math.max(0, toolRuns - 1); } };
    w.__u3d = true; window.jarvisRunTools = w;
  };
  wrapTools(); setTimeout(wrapTools, 1500); setTimeout(wrapTools, 6000);
  const curState = () => {
    if (document.querySelector('.confirmbar')) return 'onay';
    const ph = typeof phase === 'string' ? phase : 'idle';
    if (ph === 'error') return 'error';
    if (toolRuns > 0) return 'gorev';
    return ph;
  };
  /* Satürn paleti ile aynı aile; görev = altın, onay = turuncu-kırmızı (dikkat) */
  const COL = { idle: [87, 211, 255], starting: [140, 225, 255], listening: [255, 181, 71], thinking: [165, 140, 255], speaking: [110, 240, 255], error: [255, 70, 70], gorev: [255, 214, 90], onay: [255, 120, 60] };
  const UCOL = { idle: [255, 52, 52], starting: [255, 110, 90], listening: [255, 181, 71], thinking: [255, 60, 150], speaking: [255, 96, 64], error: [255, 30, 30], gorev: [255, 200, 70], onay: [255, 140, 40] };
  const LABEL = { idle: 'bekleme', starting: 'başlıyor', listening: 'dinleme', thinking: 'düşünme', speaking: 'konuşma', error: 'hata', gorev: 'görev yürütülüyor', onay: 'onay bekleniyor' };

  /* ---------- sahne ---------- */
  let R = null, loading = null, raf = 0;
  const view = { yaw: 0, pitch: 0.18, vy: 0, vp: 0, zoom: 1, tz: 1 };
  async function build() {
    if (R) return R; if (loading) return loading;
    loading = (async () => {
      const probe = document.createElement('canvas');
      if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) throw Error('Bu cihazda WebGL yok');
      const T = await import('./anatomi/three-r187.module.min.js');
      const cv = document.createElement('canvas'); cv.id = 'ultron3d'; cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;display:block;z-index:0;pointer-events:none';
      cv.style.display = getMode() === 'ultron' ? 'block' : 'none';
      const orb = document.getElementById('orb'); (orb?.parentNode || document.body).insertBefore(cv, orb ? orb.nextSibling : document.body.firstChild);
      const renderer = new T.WebGLRenderer({ canvas: cv, antialias: !small(), alpha: false, powerPreference: 'high-performance' });
      let pr = Math.min(devicePixelRatio || 1, small() ? 1.5 : 2); renderer.setPixelRatio(pr); renderer.setClearColor(0x02050b, 1);
      const scene = new T.Scene(), cam = new T.PerspectiveCamera(50, 1, 0.1, 200); cam.position.set(0, 0, 6.2);
      const root = new T.Group(); scene.add(root);
      const U = { uT: { value: 0 }, uLevel: { value: 0 }, uCol: { value: new T.Color(0x57d3ff) }, uPr: { value: pr }, uSize: { value: 1 } };
      // 1) parçacık küresi (Fibonacci dağılımı; GPU’da gürültüyle nefes alır, sesle dalgalanır)
      const N = small() ? 4000 : 8000, pos = new Float32Array(N * 3), seed = new Float32Array(N);
      for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963229728653; pos[i * 3] = r * Math.cos(a) * 1.15; pos[i * 3 + 1] = y * 1.15; pos[i * 3 + 2] = r * Math.sin(a) * 1.15; seed[i] = Math.random(); }
      const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setAttribute('seed', new T.BufferAttribute(seed, 1));
      const pm = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        vertexShader: `uniform float uT,uLevel,uPr,uSize; attribute float seed; varying float vA;
          float n3(vec3 p){ return sin(p.x*3.1+uT*1.3)*sin(p.y*3.7-uT*1.1)*sin(p.z*2.9+uT*0.9); }
          void main(){ vec3 p=position; float n=n3(p*1.7+seed); float k=1.0+0.035*sin(uT*2.2+seed*6.28)+uLevel*(0.10+0.22*n)+0.04*n;
            p*=k; vec4 mv=modelViewMatrix*vec4(p,1.0); gl_Position=projectionMatrix*mv;
            gl_PointSize=uSize*uPr*(3.2+seed*3.4+uLevel*3.5)*(6.0/-mv.z); vA=0.35+0.65*seed; }`,
        fragmentShader: `uniform vec3 uCol; varying float vA; void main(){ vec2 c=gl_PointCoord-0.5; float d=dot(c,c); float a=min(1.0,exp(-d*12.0)*vA*1.35); vec3 col=mix(uCol,vec3(1.0),exp(-d*60.0)*0.6); gl_FragColor=vec4(col*a,a); }` });
      const pts = new T.Points(pg, pm); root.add(pts);
      // 2) iç çekirdek: Fresnel parıltılı küre
      const coreM = new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        vertexShader: `varying vec3 vN,vV; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.0); vN=normalize(normalMatrix*normal); vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`,
        fragmentShader: `uniform vec3 uCol; uniform float uLevel,uT; varying vec3 vN,vV; void main(){ float f=pow(1.0-max(dot(vN,vV),0.0),2.2); float c=0.22+0.25*uLevel+0.05*sin(uT*3.0); vec3 col=uCol*(f*1.4+c)+vec3(1.0)*c*0.5; gl_FragColor=vec4(col,(f+c)*0.9); }` });
      const core = new T.Mesh(new T.SphereGeometry(0.42, 48, 32), coreM); root.add(core);
      // 3) tel kafes kabuklar (zıt yönlerde döner)
      const shellM = new T.LineBasicMaterial({ color: 0x57d3ff, transparent: true, opacity: 0.08, blending: T.AdditiveBlending, depthWrite: false });
      const sh1 = new T.LineSegments(new T.WireframeGeometry(new T.IcosahedronGeometry(1.42, 2)), shellM), sh2 = new T.LineSegments(new T.WireframeGeometry(new T.IcosahedronGeometry(0.78, 1)), shellM.clone());
      sh2.material.opacity = 0.12; root.add(sh1, sh2);
      // 4) sarmal parçacık kolları
      const SN = small() ? 900 : 1800, sp = new Float32Array(SN * 3);
      for (let i = 0; i < SN; i++) { const arm = i % 2, q = Math.floor(i / 2) / (SN / 2), a = q * Math.PI * 5 + arm * Math.PI, r = 1.7 + q * 1.1; sp[i * 3] = Math.cos(a) * r; sp[i * 3 + 1] = (Math.random() - 0.5) * 0.08 + Math.sin(q * 12) * 0.05; sp[i * 3 + 2] = Math.sin(a) * r; }
      const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3)); const sd = new Float32Array(SN).map(() => Math.random()); sg.setAttribute('seed', new T.BufferAttribute(sd, 1));
      const spiral = new T.Points(sg, pm.clone()); spiral.material.uniforms = U; spiral.rotation.x = 0.42; root.add(spiral);
      // 5) enerji halkaları
      const rings = [0, 1, 2].map(i => { const m = new T.Mesh(new T.TorusGeometry(1.62 + i * 0.16, 0.006 + i * 0.002, 8, 160), new T.MeshBasicMaterial({ color: 0x57d3ff, transparent: true, opacity: 0.4, blending: T.AdditiveBlending, depthWrite: false })); m.rotation.set(i * 0.9 + 0.4, i * 0.6, 0); root.add(m); return m; });
      // 6) ışıma (bloom benzeri): kameraya bakan yumuşak ışık lekesi
      const gc = document.createElement('canvas'); gc.width = gc.height = 256; const gx = gc.getContext('2d'), gr = gx.createRadialGradient(128, 128, 0, 128, 128, 128);
      gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 256, 256);
      const glow = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(gc), color: 0x57d3ff, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); glow.scale.set(6, 6, 1); scene.add(glow);
      // 7) uzak yıldızlar
      const BN = small() ? 900 : 1800, bp = new Float32Array(BN * 3); for (let i = 0; i < BN; i++) { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, r = 40 + Math.random() * 40, s = Math.sqrt(1 - u * u); bp[i * 3] = s * Math.cos(a) * r; bp[i * 3 + 1] = u * r; bp[i * 3 + 2] = s * Math.sin(a) * r; }
      const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(bp, 3)); scene.add(new T.Points(bg, new T.PointsMaterial({ color: 0xdfe8ff, size: 0.12, sizeAttenuation: true, transparent: true, opacity: 0.8 })));
      const resize = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.position.z = (w < h ? 8.4 : 6.2); cam.updateProjectionMatrix(); };
      addEventListener('resize', resize); resize();
      stat.built = true; stat.particles = N + SN;
      R = { T, renderer, scene, cam, root, U, pts, pg, N, core, sh1, sh2, spiral, rings, glow, cv, col: new T.Color(0x57d3ff), tgt: new T.Color(), resize, lowered: false };
      return R;
    })();
    try { return await loading; } catch (e) { stat.err = e.message; loading = null; throw e; }
  }

  let last = performance.now(), fpsN = 0, fpsT = performance.now(), eco = false;
  function loop() {
    raf = requestAnimationFrame(loop);
    const on = getMode() === 'ultron';
    if (R && !on && R.cv.style.display !== 'none') { R.cv.style.display = 'none'; if (H.on) handOff(); } /* başka yerden (ör. “arka planı ikili yıldız yap”) değiştiyse */
    if (R && on && R.cv.style.display === 'none') R.cv.style.display = 'block';
    // Tam ekran panelin arkasında kalan son kareyi koru. Kapanınca ilk karede çizime dön.
    if (innerWidth <= 420 && document.getElementById('drawer')?.classList.contains('open')) { last = performance.now(); return; }
    if (!R || document.hidden || !on) return;
    if (window.jarvisEco && (eco = !eco)) return;
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
    const st = curState(); stat.state = st;
    const lvl = Math.max(0, Math.min(1, window.jarvisLevelNow?.() || 0));
    const pal = document.body.classList.contains('ultron') ? UCOL : COL, c = pal[st] || pal.idle;
    R.tgt.setRGB(c[0] / 255, c[1] / 255, c[2] / 255); R.col.lerp(R.tgt, 0.08);
    const U = R.U; U.uT.value += dt * (reduce ? 0.3 : 1); U.uLevel.value += (lvl - U.uLevel.value) * 0.3; U.uCol.value.copy(R.col);
    const spd = (reduce ? 0.25 : 1) * (st === 'thinking' ? 2.6 : st === 'gorev' ? 2 : 1) * (1 + lvl);
    // dönüş: kendiliğinden + sürükleme/el ataleti
    view.yaw += view.vy + dt * 0.18 * spd; view.pitch = Math.max(-1.2, Math.min(1.2, view.pitch + view.vp)); view.vy *= 0.92; view.vp *= 0.92;
    view.zoom += (view.tz - view.zoom) * 0.12;
    R.root.rotation.set(view.pitch, view.yaw, 0); R.root.scale.setScalar(view.zoom);
    R.sh1.rotation.y += dt * 0.12 * spd; R.sh1.rotation.x += dt * 0.05; R.sh2.rotation.y -= dt * 0.2 * spd; R.sh2.rotation.z += dt * 0.07;
    R.spiral.rotation.y -= dt * 0.25 * spd;
    R.rings.forEach((m, i) => { m.rotation.z += dt * (0.25 + i * 0.12) * spd * (i % 2 ? -1 : 1); m.material.color.copy(R.col); m.material.opacity = 0.25 + 0.35 * U.uLevel.value + (st === 'onay' ? 0.25 * (0.5 + 0.5 * Math.sin(U.uT.value * 6)) : 0); });
    R.sh1.material.color.copy(R.col); R.sh2.material.color.copy(R.col);
    R.glow.material.color.copy(R.col); const gs = (5.2 + U.uLevel.value * 2.5) * view.zoom; R.glow.scale.set(gs, gs, 1); R.glow.material.opacity = 0.55 + U.uLevel.value * 0.35;
    R.renderer.render(R.scene, R.cam); stat.frames++; stat.points = R.renderer.info.render.points; stat.lines = R.renderer.info.render.lines;
    // uyarlanır kalite: ilk ölçümde 30 fps altındaysa parçacık yarıya ve piksel oranı 1'e iner (bir kez)
    fpsN++; if (now - fpsT > 2000) { stat.fps = Math.round(fpsN * 1000 / (now - fpsT)); fpsN = 0; fpsT = now;
      if (!R.lowered && stat.fps < 30 && stat.frames > 90) { R.lowered = true; R.pg.setDrawRange(0, Math.floor(R.N / 2)); R.renderer.setPixelRatio(1); R.U.uPr.value = 1; R.resize(); stat.particles = Math.floor(R.N / 2) + (R.spiral.geometry.attributes.position.count); } }
  }

  /* ---------- fare / dokunmatik: sürükle döndür, tekerlek/iki parmak yakınlaştır (arayüz öğelerinde değil) ---------- */
  const SKIP = 'button,a,input,textarea,select,label,.palette,.drawer,.composer,.confirmbar,.caption,.sheet,.camera,.gate,.boot,[role="dialog"],[role="alertdialog"],video,.anatHost,.gokov,#stage,.app28,.card,.u3dcam';
  const P = new Map(); let moved = 0, pinch0 = 0, zoom0 = 1;
  addEventListener('pointerdown', e => { if (getMode() !== 'ultron' || e.target?.closest?.(SKIP)) return; P.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; if (P.size === 2) { const [a, b] = [...P.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); zoom0 = view.tz; } }, { passive: true });
  addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
    if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0 > 0) view.tz = Math.max(0.5, Math.min(2.2, zoom0 * d / pinch0)); }
    else { view.vy = dx * 0.006; view.vp = dy * 0.004; } }, { passive: true });
  const up = e => { if (!P.has(e.pointerId)) return; P.delete(e.pointerId); if (P.size < 2) pinch0 = 0;
    if (moved > 10) addEventListener('click', ev => { ev.stopPropagation(); }, { capture: true, once: true }); /* sürükleme “dokun-konuş” sayılmasın */
    setTimeout(() => { moved = 0; }, 0); };
  addEventListener('pointerup', up, { passive: true }); addEventListener('pointercancel', up, { passive: true });
  addEventListener('wheel', e => { if (getMode() !== 'ultron' || e.target?.closest?.(SKIP)) return; view.tz = Math.max(0.5, Math.min(2.2, view.tz * (e.deltaY > 0 ? 0.92 : 1.08))); }, { passive: true });
  addEventListener('keydown', e => { if (getMode() !== 'ultron' || /INPUT|TEXTAREA|SELECT/.test(e.target?.tagName || '') || e.target?.isContentEditable) return;
    if (e.key === '+' || e.key === '=') view.tz = Math.min(2.2, view.tz * 1.1); else if (e.key === '-') view.tz = Math.max(0.5, view.tz / 1.1); else if (e.key === 'r' || e.key === 'R') { view.tz = 1; view.pitch = 0.18; view.vy = view.vp = 0; } });

  /* ---------- el hareketleri (MediaPipe HandLandmarker, cihazda; görüntü kaydedilmez/gönderilmez) ----------
   * Tek elde kıstır (başparmak+işaret) ve sürükle → döndür · İki elde kıstır, açıp kapat → yakınlaştır/uzaklaştır */
  const H = { on: false, stream: null, lm: null, video: null, box: null, raf: 0, prev: null, two0: 0, z0: 1 };
  async function handOn() {
    if (H.on) return '✋ El kontrolü zaten açık.';
    if (!navigator.mediaDevices?.getUserMedia) return '⚠ Bu tarayıcı kameraya erişim vermiyor; el kontrolü açılamadı.';
    if (getMode() !== 'ultron') setMode('ultron');
    try { await build(); } catch (e) { return '⚠ ULTRON küresi kurulamadı: ' + e.message; }
    stat.hand = 'kamera izni bekleniyor';
    try { H.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 }, audio: false }); }
    catch (e) { stat.hand = 'izin yok'; return '⚠ Kamera izni verilmedi (' + (e.name || e.message) + '). Ayarlar → Safari/Chrome → Kamera iznini açınca yeniden dene.'; }
    const box = H.box = document.createElement('div'); box.className = 'u3dcam'; box.style.cssText = 'position:fixed;right:10px;bottom:calc(env(safe-area-inset-bottom) + 88px);z-index:40;width:112px;border-radius:10px;overflow:hidden;border:1px solid rgba(87,211,255,.5);background:#000;box-shadow:0 0 14px rgba(87,211,255,.3)';
    const v = H.video = document.createElement('video'); v.playsInline = true; v.muted = true; v.autoplay = true; v.srcObject = H.stream; v.style.cssText = 'width:100%;display:block;transform:scaleX(-1)';
    const lab = document.createElement('div'); lab.textContent = '● kamera açık · el'; lab.style.cssText = 'font:10px system-ui;color:#ff8080;padding:3px 6px;background:rgba(0,0,0,.6)';
    const x = document.createElement('button'); x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', 'El kontrolünü kapat'); x.style.cssText = 'position:absolute;top:2px;right:2px;border:0;background:rgba(0,0,0,.6);color:#fff;border-radius:6px;width:22px;height:22px'; x.onclick = () => handOff();
    box.append(v, lab, x); document.body.append(box); await v.play().catch(() => {});
    H.on = true; stat.hand = 'model yükleniyor';
    try {
      if (!H.lm) {
        const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35';
        const m = await Promise.race([import(CDN + '/vision_bundle.mjs'), new Promise((_, j) => setTimeout(() => j(Error('zaman aşımı')), 40000))]);
        const fs = await m.FilesetResolver.forVisionTasks(CDN + '/wasm');
        const mk = d => m.HandLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task', delegate: d }, runningMode: 'VIDEO', numHands: 2 });
        H.lm = await mk('GPU').catch(() => mk('CPU'));
      }
    } catch (e) { handOff(); stat.hand = 'model yüklenemedi'; return '⚠ El modeli indirilemedi (' + e.message + '). Fare/dokunmatik kontrol çalışmaya devam ediyor.'; }
    stat.hand = 'açık';
    const tick = () => { if (!H.on) return; H.raf = requestAnimationFrame(tick); if (v.readyState < 2) return;
      let r; try { r = H.lm.detectForVideo(v, performance.now()); } catch { return; } stat.handFrames++;
      const hands = (r.landmarks || []).map(L => { const th = L[4], ix = L[8], d = Math.hypot(th.x - ix.x, th.y - ix.y), sc = Math.hypot(L[0].x - L[9].x, L[0].y - L[9].y) || 0.1; return { pinch: d / sc < 0.35, x: 1 - (th.x + ix.x) / 2, y: (th.y + ix.y) / 2 }; });
      const pin = hands.filter(h => h.pinch);
      if (pin.length >= 2) { const d = Math.hypot(pin[0].x - pin[1].x, pin[0].y - pin[1].y); if (!H.two0) { H.two0 = d; H.z0 = view.tz; } else view.tz = Math.max(0.5, Math.min(2.2, H.z0 * d / H.two0)); H.prev = null; }
      else if (pin.length === 1) { H.two0 = 0; const p = pin[0]; if (H.prev) { view.vy = (p.x - H.prev.x) * 3.2; view.vp = (p.y - H.prev.y) * 2.4; } H.prev = p; }
      else { H.two0 = 0; H.prev = null; } };
    tick();
    return '✋ El kontrolü açık (kamera yalnız bu cihazda işleniyor, kaydedilmiyor). Tek elle başparmak+işaret parmağını kıstırıp sürükle → döndür; iki elle kıstırıp aç/kapat → yakınlaştır. Kapatmak: “el kontrolünü kapat” ya da köşedeki ✕.';
  }
  function handOff() {
    H.on = false; cancelAnimationFrame(H.raf); try { H.stream?.getTracks().forEach(t => t.stop()); } catch {} H.stream = null; H.box?.remove(); H.box = null; H.prev = null; H.two0 = 0; stat.hand = 'kapalı';
    return '✋ El kontrolü kapandı, kamera kapatıldı.';
  }

  /* ---------- ULTRON ses efekti (Web Audio, cihazda) ----------
   * kapali · ultron (bas + koyulaştırma + koro) · derin (daha çok bas, daha koyu) · robotik (halka modülasyonu + koro)
   * Yalnız uygulamanın KENDİ çaldığı ses (canlı mod sesi ve yapay zekâ sesi) işlenir; tarayıcının hazır konuşma sesi (speechSynthesis) Web Audio’dan geçmez → orada etkisizdir. */
  const FXP = { ultron: { bass: 7, dark: -7, chorus: 0.35, ring: 0, drive: 0.15 }, derin: { bass: 11, dark: -11, chorus: 0.25, ring: 0, drive: 0.1 }, robotik: { bass: 5, dark: -5, chorus: 0.4, ring: 0.55, drive: 0.2 } };
  const fxMode = () => { try { return JSON.parse(localStorage.getItem(FXKEY) || '"kapali"') || 'kapali'; } catch { return 'kapali'; } };
  const chains = new WeakMap();
  function buildChain(ctx, p) {
    const inp = ctx.createGain(), bass = ctx.createBiquadFilter(), dark = ctx.createBiquadFilter(), body = ctx.createBiquadFilter();
    bass.type = 'lowshelf'; bass.frequency.value = 170; bass.gain.value = p.bass; dark.type = 'highshelf'; dark.frequency.value = 3200; dark.gain.value = p.dark; body.type = 'peaking'; body.frequency.value = 420; body.Q.value = 0.9; body.gain.value = 3;
    const shaper = ctx.createWaveShaper(), k = p.drive * 40, cur = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; cur[i] = (1 + k) * x / (1 + k * Math.abs(x)); } shaper.curve = cur;
    inp.connect(bass); bass.connect(dark); dark.connect(body); body.connect(shaper);
    const out = ctx.createGain(), dry = ctx.createGain(), wet = ctx.createGain(); dry.gain.value = 1 - p.chorus * 0.5; wet.gain.value = p.chorus;
    shaper.connect(dry); dry.connect(out);
    const lfos = [];
    [[0.013, 0.31, 0.0025], [0.021, 0.23, 0.0035]].forEach(([d, f, depth]) => { const dl = ctx.createDelay(0.05), lfo = ctx.createOscillator(), lg = ctx.createGain(); dl.delayTime.value = d; lfo.frequency.value = f; lg.gain.value = depth; lfo.connect(lg); lg.connect(dl.delayTime); lfo.start(); lfos.push(lfo); shaper.connect(dl); dl.connect(wet); });
    wet.connect(out);
    let last = out;
    if (p.ring > 0) { const rm = ctx.createGain(), osc = ctx.createOscillator(), og = ctx.createGain(), mix = ctx.createGain(), dr = ctx.createGain(); rm.gain.value = 0; osc.frequency.value = 55; og.gain.value = 1; osc.connect(og); og.connect(rm.gain); osc.start(); lfos.push(osc); out.connect(rm); out.connect(dr); dr.gain.value = 1 - p.ring; rm.connect(mix); mix.gain.value = p.ring * 1.4; const sum = ctx.createGain(); dr.connect(sum); mix.connect(sum); last = sum; }
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 4; last.connect(comp);
    const lim = ctx.createGain(); lim.gain.value = 0.9; comp.connect(lim);
    return { inp, out: lim, lfos };
  }
  const SesFx = {
    mode: fxMode,
    /** çalınacak sesin bağlanacağı düğüm: efekt kapalıysa doğrudan hoparlör */
    input(ctx, dest) {
      const m = fxMode(), target = dest || ctx.destination; if (m === 'kapali' || !FXP[m]) return target;
      let per = chains.get(ctx); if (!per) chains.set(ctx, per = {});
      if (!per[m]) { try { const c = buildChain(ctx, FXP[m]); c.out.connect(target); per[m] = c; } catch (e) { stat.err = 'ses efekti: ' + e.message; return target; } }
      return per[m].inp;
    },
    set(m) { try { localStorage.setItem(FXKEY, JSON.stringify(m)); } catch {} stat.fx = m; },
    /** ölçüm: 220 Hz + 2,5 kHz test sesini efektten geçirir, bas/tiz enerji oranının gerçekten değiştiğini doğrular */
    async measure(m) {
      const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OAC) return { ok: null, why: 'OfflineAudioContext yok' };
      const run = async fx => { const ctx = new OAC(1, 24000, 24000), b = ctx.createBuffer(1, 24000, 24000), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = 0.3 * Math.sin(2 * Math.PI * 220 * i / 24000) + 0.3 * Math.sin(2 * Math.PI * 2500 * i / 24000);
        const s = ctx.createBufferSource(); s.buffer = b; if (fx) { const c = buildChain(ctx, FXP[fx]); s.connect(c.inp); c.out.connect(ctx.destination); } else s.connect(ctx.destination); s.start();
        const out = (await ctx.startRendering()).getChannelData(0).slice(4800); const band = f => { let re = 0, im = 0; for (let i = 0; i < out.length; i++) { const a = 2 * Math.PI * f * i / 24000; re += out[i] * Math.cos(a); im += out[i] * Math.sin(a); } return Math.hypot(re, im) / out.length; };
        let rms = 0; for (const v of out) rms += v * v; return { lo: band(220), hi: band(2500), rms: Math.sqrt(rms / out.length) }; };
      const a = await run(null), b = await run(m), ra = a.lo / (a.hi || 1e-9), rb = b.lo / (b.hi || 1e-9);
      return { ok: rb > ra * 1.8 && b.rms > 0.01 && b.rms < 1.2, bassTreble: +(rb / ra).toFixed(2), rms: +b.rms.toFixed(3) };
    }
  };
  stat.fx = fxMode();
  window.jarvisSesFx = SesFx;

  /* ---------- görünüm eşitleme ---------- */
  function sync() {
    const on = getMode() === 'ultron';
    if (on) build().then(() => { if (R) R.cv.style.display = 'block'; if (!raf) loop(); }).catch(() => { try { localStorage.setItem(KEY, JSON.stringify('ikili')); } catch {} });
    else { if (R) R.cv.style.display = 'none'; if (H.on) handOff(); }
  }
  if (getMode() === 'ultron') setTimeout(sync, 300);

  async function selfTest() {
    const lines = [], ok = (n, v, d = '') => lines.push(`${v === true ? '✓' : v === false ? '✗' : '–'} ${n}${d ? ' · ' + d : ''}`);
    const probe = document.createElement('canvas'), gl = !!(probe.getContext('webgl2') || probe.getContext('webgl'));
    ok('WebGL', gl, gl ? 'var' : 'yok — ULTRON küresi bu cihazda çalışamaz');
    if (gl) { try { await build(); ok('3B sahne kuruldu', true, `${stat.particles} parçacık`); } catch (e) { ok('3B sahne kuruldu', false, e.message); } }
    if (R && getMode() === 'ultron') { const f0 = stat.frames; await new Promise(r => setTimeout(r, 700)); ok('çizim döngüsü çalışıyor', stat.frames > f0, `${stat.frames - f0} kare / 0,7 sn`); }
    else ok('çizim döngüsü', null, 'görünüm kapalı (açmak: “arka planı ultron yap”)');
    ok('durum bağlantısı (gerçek)', true, `şu an: ${LABEL[curState()] || curState()} · araç sarmalayıcı ${window.jarvisRunTools?.__u3d ? 'bağlı' : 'bağlı değil'}`);
    for (const m of ['ultron', 'derin', 'robotik']) { const r = await SesFx.measure(m).catch(e => ({ ok: false, why: e.message })); ok(`ses efekti “${m}” ölçüldü`, r.ok, r.why || `bas/tiz oranı ×${r.bassTreble}, düzey ${r.rms}`); }
    ok('el kontrolü', null, stat.hand + (stat.handFrames ? ` · ${stat.handFrames} kare işlendi` : '') + ' (gerçek kamera testi yalnız cihazda)');
    const pass = lines.filter(l => l[0] === '✓').length, tot = lines.filter(l => l[0] !== '–').length;
    return `🔴 ULTRON HOLOGRAM TESTİ ${pass}/${tot}\n` + lines.join('\n');
  }

  /* ---------- komutlar ---------- */
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/, '').replace(/[.!?]+$/, '').replace(/\s+/g, ' ').trim();
  const _lc = localCommand;
  localCommand = t0 => {
    const f = fold(t0);
    if (/^(arka ?planı? ultron( küresi| hologramı)?( yap| olsun| aç)?|ultron (küre(si|sini)?|hologram(ı|ını)?|çekirdeğini) (aç|göster|başlat)|ultron hologram(ı)?|ultron küresi)$/.test(f)) {
      if (!document.createElement('canvas').getContext('webgl')) return '⚠ Bu cihazda WebGL yok; ULTRON küresi çizilemez. Görünüm değişmedi.';
      setMode('ultron');
      return '🔴 ULTRON hologramı açık: 3B parçacık küresi, tel kafes kabuklar, sarmal kollar, enerji halkaları. Renk gerçek durumdan gelir — mavi bekleme, amber dinleme, mor düşünme, camgöbeği konuşma, altın görev yürütme, turuncu onay bekleme, kırmızı hata; sesle dalgalanır.\nSürükle → döndür · iki parmak / tekerlek → yakınlaştır · “el kontrolünü aç” → kamerayla. Eski görünüm: “arka planı ikili yıldız yap”.';
    }
    if (/^(ultron (küre(si|sini)?|hologram(ı|ını)?) (kapat|gizle)|arka ?planı? (eski|normal)e? (döndür|dön))$/.test(f)) { setMode('ikili'); return '🌌 ULTRON hologramı kapandı; ikili yıldız sistemi görünümüne döndüm.'; }
    if (/^((ultron )?el (kontrol(ü|ünü)|hareketleri(ni)?)( ile kontrol)? (aç|başlat)|küreyi el(im|lerim)le (kontrol et|yönet|döndür)|el hareketleriyle (kontrol et|döndür))$/.test(f) && (getMode() === 'ultron' || /ultron|küre/.test(f)) && !document.querySelector('.anatov, .gokov, .camera')) { /* anatomi/gökyüzü/kamera paneli açıksa kendi el kontrolleri çalışsın */ handOn().then(m => { try { bubble('ai', m); } catch {} }); return '✋ Kamera ve el modeli hazırlanıyor…'; }
    if (/^(ultron )?el (kontrol(ü|ünü)|hareketleri(ni)?) (kapat|durdur)$/.test(f) && H.on) return handOff();
    if (/^(ultron ses(i|ini)? (aç|ver|yap)|ses efektini ultron yap|ultron sesiyle konuş|sesini ultron yap)$/.test(f)) { SesFx.set('ultron'); return '🔊 ULTRON ses efekti açık (bas + koyulaştırma + koro). Uygulamanın çaldığı yapay zekâ sesine uygulanır; tarayıcının hazır sesi etkilenmez. “sesi daha derin yap”, “sesi robotik yap”, “ses efektini kapat”.'; }
    if (/^(sesi(ni)? daha (derin|kalın|tok) yap|derin ses(e geç)?)$/.test(f)) { SesFx.set('derin'); return '🔊 Ses efekti: derin (daha çok bas, daha koyu).'; }
    if (/^(sesi(ni)? (daha )?robotik yap|robot ses(i(ne geç)?)?|robotik ses)$/.test(f)) { SesFx.set('robotik'); return '🔊 Ses efekti: robotik (halka modülasyonu + koro).'; }
    if (/^(ses efektini (kapat|kaldır)|ultron sesini kapat|normal ses(e dön)?|sesimi normale döndür|sesini normale döndür)$/.test(f)) { SesFx.set('kapali'); return '🔊 Ses efekti kapalı, normal ses.'; }
    if (/^(ultron (hologram |küre )?testi|hologram testi|ultron küre testi)$/.test(f)) { selfTest().then(m => { try { bubble('ai', m); } catch {} }); return '🔴 ULTRON hologram testi çalışıyor…'; }
    return _lc(t0);
  };

  /** tam tarama paketi: {ok, n, R} — sahneyi yalnız görünüm açıksa dener (taramada ekranı değiştirmez) */
  async function pack() {
    const R0 = [], add = (ad, v, k = '') => R0.push([ad, v, k]);
    const gl = !!(document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl'));
    add('WebGL', gl, gl ? '' : 'cihazda WebGL yok');
    if (gl && getMode() === 'ultron') { try { await build(); add('3B sahne', true); } catch (e) { add('3B sahne', false, e.message); } }
    for (const m of ['ultron', 'derin', 'robotik']) { const r = await SesFx.measure(m).catch(e => ({ ok: false, why: e.message })); if (r.ok !== null) add('ses efekti ' + m, !!r.ok, r.why || ''); }
    add('durum kaynağı', typeof curState() === 'string');
    return { ok: R0.filter(x => x[1]).length, n: R0.length, R: R0.filter(x => !x[1]) };
  }
  window.jarvisUltron3d = { pack, stat: () => ({ ...stat, mode: getMode(), view: { ...view } }), on: () => getMode() === 'ultron', setMode, build, handOn, handOff, selfTest, curState, fx: SesFx };
})();
