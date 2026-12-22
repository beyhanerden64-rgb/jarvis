'use strict';
/* SATÜRN 53 — ARKA PLAN YÖNETİCİSİ. “Hey Satürn, arka planını değiştir” → sıradaki sahne. 17 özgün 3B/gölgelendirici sahne (sahneler.js) + iki eski görünüm.
 * Mimari: yönetici (bu dosya, küçük) ↔ sahne tanımları (sahneler.js, ilk kullanımda yüklenir) ↔ tek WebGL tuvali. Seçim cihazda saklanır (set.bgMode = "sahne:<id>").
 * Pil: 30 kare/sn sınırı, ölçüme göre çözünürlük ayarı, sayfa gizliyken/tasarrufta durma, “hareketi azalt” açıksa tek kare. Ölçülen kare hızı durum() ile okunur. */
(() => {
  const KEY = 'jarvisapp.set.bgMode', oku = () => { try { return JSON.parse(localStorage.getItem(KEY) || '"ikili"') || 'ikili'; } catch { return 'ikili'; } }, yaz = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };
  const SAHNE = /^sahne:/, azalt = matchMedia('(prefers-reduced-motion: reduce)');
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşüâîû]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }[c])).replace(/['’]/g, '').replace(/[?!.,;:]+/g, ' ').replace(/\s+/g, ' ').trim();
  const ESKI = [{ id: 'ikili', ad: 'İkili Yıldız', soz: 'ikili yildiz|yildiz sistemi' }, { id: 'ultron', ad: 'Ultron Küresi', soz: 'ultron|ultron kuresi' }];
  let S = null, yuk = null, cv = null, gl = null, tampon = null, prog = null, U = {}, aktif = null, raf = 0, olcek = 0.75, son = 0, t0 = performance.now(), kare = 0, kareT = 0, fps = 0, duzey = 0, imlec = [0, 0], im2 = [0, 0], hata = '', yavas = 0, parlak = 0.85;
  try { parlak = Math.min(1, Math.max(0.3, +JSON.parse(localStorage.getItem('jarvisapp.set.bgParlak') || '0.85') || 0.85)); } catch {}

  function yukle() { if (window.jarvisSahneler) return Promise.resolve(S = window.jarvisSahneler); return yuk ||= new Promise((ok, no) => { const s = document.createElement('script'), v = (document.querySelector('script[src*="arkaplan.js"]')?.src.split('?')[1]) || ''; s.src = 'sahneler.js' + (v ? '?' + v : ''); s.onload = () => (S = window.jarvisSahneler) ? ok(S) : no(Error('sahne dosyası boş')); s.onerror = () => { yuk = null; no(Error('sahne dosyası yüklenemedi (bağlantı)')); }; document.head.append(s); }); }
  function derle(g, sah) { const mk = (t, x) => { const h = g.createShader(t); g.shaderSource(h, x); g.compileShader(h); return h; }; const v = mk(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'), f = mk(g.FRAGMENT_SHADER, S.kaynak(sah)), P = g.createProgram(); g.attachShader(P, v); g.attachShader(P, f); g.bindAttribLocation(P, 0, 'a'); g.linkProgram(P); const ok = g.getProgramParameter(P, g.LINK_STATUS), log = ok ? '' : (g.getShaderInfoLog(f) || g.getProgramInfoLog(P) || 'bağlanamadı'); g.deleteShader(v); g.deleteShader(f); if (!ok) { g.deleteProgram(P); throw Error(`“${sah.ad}” bu ekran kartında çizilemedi${log ? ' (' + String(log).slice(0, 80) + ')' : ''}`); } return P; }
  function hazirla(g) { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); return b; }
  const yerler = (g, P) => Object.fromEntries(['R', 'M', 'T', 'S', 'K'].map(n => [n, g.getUniformLocation(P, n)]));
  function ciz(g, u, w, h, t, s, m, k) { g.viewport(0, 0, w, h); g.uniform2f(u.R, w, h); g.uniform2f(u.M, m[0], m[1]); g.uniform1f(u.T, t); g.uniform1f(u.S, s); g.uniform1f(u.K, k); g.drawArrays(g.TRIANGLES, 0, 3); }

  function tuval() {
    if (cv) return cv; cv = document.createElement('canvas'); cv.id = 'arkaCv'; cv.setAttribute('aria-hidden', 'true'); cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100%;z-index:0;pointer-events:none;opacity:0;transition:opacity .7s ease';
    gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); if (!gl) { cv = null; throw Error('Bu cihazda WebGL yok; canlı arka plan çizilemez.'); }
    const orb = document.getElementById('orb'); (orb?.parentNode || document.body).insertBefore(cv, orb ? orb.nextSibling : document.body.firstChild); tampon = hazirla(gl);
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); prog = null; }); cv.addEventListener('webglcontextrestored', () => { try { tampon = hazirla(gl); if (aktif) kur(aktif); } catch (e) { hata = e.message; } });
    return cv;
  }
  function boy() { if (!cv) return; const d = Math.min(devicePixelRatio || 1, 1.5) * olcek, k = Math.min(1, 1500 / Math.max(innerWidth * d, innerHeight * d)); const w = Math.max(2, Math.round(innerWidth * d * k)), h = Math.max(2, Math.round(innerHeight * d * k)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } }
  function kur(sah) { const P = derle(gl, sah); if (prog) gl.deleteProgram(prog); prog = P; gl.useProgram(P); U = yerler(gl, P); aktif = sah; }

  function dongu(now) {
    raf = requestAnimationFrame(dongu);
    if (!SAHNE.test(oku())) { durdur(); return; } /* başka görünüm seçildi */
    if (document.hidden || !prog || document.querySelector('.mw.max:not(.min)') || (innerWidth <= 760 && document.querySelector('.mw:not(.min)'))) { kareT = 0; return; }
    const ara = window.jarvisEco ? 100 : 32; if (azalt.matches && kare > 1 && now - son < 60000) return; if (now - son < ara) return;
    const dt = Math.min(0.1, (now - son) / 1000); son = now;
    const ph = (typeof phase === 'string' ? phase : 'idle'), T = (now - t0) / 1000 + 12, hedef = ph === 'speaking' ? 0.55 + 0.45 * Math.abs(Math.sin(T * 7.3) * Math.sin(T * 3.1)) : ph === 'thinking' ? 0.6 : ph === 'listening' ? 0.4 : 0;
    duzey += (hedef - duzey) * Math.min(1, dt * 5); im2[0] += (imlec[0] - im2[0]) * 0.06; im2[1] += (imlec[1] - im2[1]) * 0.06;
    boy(); ciz(gl, U, cv.width, cv.height, T, duzey, im2, parlak); kare++;
    if (!kareT) { kareT = now; kareN = 0; } else if (++kareN && now - kareT > 3000) { fps = kareN / ((now - kareT) / 1000); kareT = now; kareN = 0; if (!window.jarvisEco) { if (fps < 20 && olcek > 0.3) { olcek = Math.max(0.3, olcek * 0.75); } else if (fps > 28 && olcek < 0.75 && ++yavas > 6) { olcek = Math.min(0.75, olcek * 1.15); yavas = 0; } } } /* yavaş cihazda çözünürlük kendiliğinden düşer */
  }
  let kareN = 0;
  function durdur() { cancelAnimationFrame(raf); raf = 0; if (cv) cv.style.opacity = '0'; document.body.classList.remove('arkaSahne'); }
  async function ac(id) {
    await yukle(); const sah = S.liste.find(x => x.id === id); if (!sah) throw Error('Böyle bir arka plan yok.'); tuval(); boy(); cv.style.opacity = '0'; await new Promise(r => setTimeout(r, aktif && raf ? 260 : 0)); kur(sah); hata = ''; kare = 0; son = 0; yaz('sahne:' + id); document.body.classList.add('arkaSahne'); cv.style.opacity = '1'; if (!raf) raf = requestAnimationFrame(dongu); return sah;
  }
  const eski = id => { yaz(id); if (raf) durdur(); try { window.jarvisUltron3d?.setMode?.(id === 'ultron' ? 'ultron' : 'ikili'); } catch {} return ESKI.find(x => x.id === id); };
  const simdiki = () => { const m = oku(); return SAHNE.test(m) ? m.slice(6) : m; };
  const hepsi = () => [...(S?.liste || []), ...ESKI];
  let sira = Promise.resolve();
  const gec = fn => (sira = sira.catch(() => {}).then(fn)); /* art arda “değiştir” denirse sırayla işlenir */
  async function degistir(yon = 1) { return gec(async () => { await yukle(); const L = S.liste, i = L.findIndex(x => x.id === simdiki()); for (let n = 1; n <= L.length; n++) { const x = L[((i < 0 ? (yon > 0 ? -1 : 0) : i) + yon * n + L.length * 2) % L.length]; try { return await ac(x.id); } catch (e) { hata = e.message; if (/WebGL|yüklenemedi/.test(e.message)) throw e; } } throw Error(hata || 'Arka plan değiştirilemedi.'); }); }
  const rastgele = () => gec(async () => { await yukle(); const L = S.liste.filter(x => x.id !== simdiki()); return ac(L[Math.floor(Math.random() * L.length)].id); });
  const bul = q => hepsi().find(x => fold(x.ad) === q || x.soz.split('|').includes(q)) || hepsi().find(x => x.soz.split('|').some(w => q.includes(w) && w.length > 3));

  /* ---- galeri ---- */
  const kucuk = {}; let gal = null;
  const galKapat = () => { gal?.remove(); gal = null; };
  async function galeri() {
    await yukle(); galKapat(); const el0 = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; };
    if (!document.getElementById('arkaStil')) { const st = el0('style'); st.id = 'arkaStil'; st.textContent = '#arkaGal{position:fixed;inset:0;z-index:90;display:flex;flex-direction:column;background:rgb(2 8 14/.93);color:#e8f6ff;padding:max(12px,env(safe-area-inset-top)) 14px 14px}#arkaGal header{display:flex;align-items:center;gap:10px;margin-bottom:10px}#arkaGal h2{flex:1;margin:0;font:700 17px system-ui}#arkaGal .ag{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;align-content:start;grid-auto-rows:max-content}#arkaGal button{min-height:44px;cursor:pointer;color:inherit;font:600 13px system-ui;border:1px solid rgb(120 200 255/.3);border-radius:12px;background:rgb(16 40 58/.7)}#arkaGal .ak{display:flex;flex-direction:column;padding:0;overflow:hidden;text-align:left;min-width:0}#arkaGal .ak span{display:block;padding:8px 10px}#arkaGal .ak i{display:block;width:100%;height:96px;flex:none;background:#06121c center/cover}#arkaGal .ak[aria-pressed=true]{border-color:#5fe0ff;box-shadow:0 0 0 2px #5fe0ff}'; document.head.append(st); }
    gal = el0('div'); gal.id = 'arkaGal'; gal.setAttribute('role', 'dialog'); gal.setAttribute('aria-label', 'Arka planlar'); const hd = el0('header'), r = el0('button', '', '🎲 Rastgele'), x = el0('button', '', '✕ Kapat'); r.type = x.type = 'button'; r.onclick = () => rastgele().then(isaret).catch(() => {}); x.onclick = galKapat; hd.append(el0('h2', '', `Arka planlar (${hepsi().length})`), r, x); const g = el0('div', 'ag'); gal.append(hd, g); document.body.append(gal);
    const isaret = () => gal?.querySelectorAll('.ak').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.id === simdiki())));
    for (const s of hepsi()) { const b = el0('button', 'ak'); b.type = 'button'; b.dataset.id = s.id; const i = el0('i'); if (!S.liste.includes(s)) i.style.backgroundImage = s.id === 'ultron' ? 'radial-gradient(circle at 50% 50%,#7fb8ff 0 6%,#2458c8 22%,#0a1a44 38%,#050a18 60%)' : 'radial-gradient(circle at 22% 55%,#dff0ff 0 7%,#3f8cff 14%,transparent 34%),radial-gradient(circle at 78% 45%,#fff3d6 0 9%,#ffab3d 17%,transparent 40%),linear-gradient(#070a16,#0b0d1c)'; else if (kucuk[s.id]) i.style.backgroundImage = `url(${kucuk[s.id]})`; b.append(i, el0('span', '', s.ad)); b.onclick = () => gec(() => S.liste.includes(s) ? ac(s.id) : eski(s.id)).then(isaret).catch(e => { b.lastChild.textContent = '⚠ ' + e.message; }); g.append(b); } isaret(); x.focus();
    /* küçük resimler: cihazda gerçek sahneden bir kare çizilir (dosya indirilmez) */
    (async () => { const c = document.createElement('canvas'); c.width = 240; c.height = 150; const k = c.getContext('webgl', { preserveDrawingBuffer: true, antialias: false, depth: false }); if (!k) return; hazirla(k); for (const s of S.liste) { if (!gal) break; if (kucuk[s.id]) continue; try { const P = derle(k, s); k.useProgram(P); ciz(k, yerler(k, P), 240, 150, 31.7, 0.1, [0, 0], 1); kucuk[s.id] = c.toDataURL('image/jpeg', 0.8); k.deleteProgram(P); const i = gal?.querySelector(`[data-id="${s.id}"] i`); if (i) i.style.backgroundImage = `url(${kucuk[s.id]})`; } catch {} await new Promise(r => setTimeout(r, 30)); } k.getExtension('WEBGL_lose_context')?.loseContext(); })();
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && gal) galKapat(); });
  addEventListener('pointermove', e => { imlec = [(e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2]; }, { passive: true });

  /* ---- kendiliğinden değişme (yalnız istenirse) ---- */
  let oto = 0; const otoKur = dk => { clearInterval(oto); oto = 0; try { localStorage.setItem('jarvisapp.set.bgOto', JSON.stringify(dk || 0)); } catch {} if (dk) oto = setInterval(() => { if (!document.hidden && !window.jarvisEco) degistir(1).catch(() => {}); }, dk * 60000); };
  const parla = d => { parlak = Math.min(1, Math.max(0.3, Math.round((parlak + d) * 100) / 100)); try { localStorage.setItem('jarvisapp.set.bgParlak', JSON.stringify(parlak)); } catch {} return parlak; };

  const sonra = (p, bas) => { p.then(x => bubble('ai', `🌌 Arka plan: ${x.ad}. Sıradaki için “arka planını değiştir”, hepsi için “arka planlar”.`)).catch(e => bubble('ai', '⚠ ' + e.message)); return bas; };
  const R = window.jarvisRota, A = 'arka ?plan(?:i|in|ini|inin|imi|larini|lari)?';
  R.ekle({ id: 'arka.degistir', grup: 'Arka plan', ornek: ['arka planını değiştir', 'başka arka plan aç'], kalip: [new RegExp(`^(?:su |bu |hemen )?${A} (?:degistir|yenile|baska yap|degissin|degistirir misin)$`), /^(baska|yeni|farkli|siradaki|sonraki) (bir )?arka ?plan(i)?( ac| yap| koy| olsun| goster)?$/], is: () => sonra(degistir(1), '🌌 Arka plan değişiyor…') });
  R.ekle({ id: 'arka.onceki', grup: 'Arka plan', ornek: ['önceki arka plan'], kalip: /^(onceki|bir onceki) arka ?plan(a don|i ac| yap)?$/, is: () => sonra(degistir(-1), '🌌 Arka plan değişiyor…') });
  R.ekle({ id: 'arka.rastgele', grup: 'Arka plan', ornek: ['rastgele arka plan'], kalip: /^(rastgele|rasgele|surpriz) (bir )?arka ?plan(i)?( ac| yap| sec| koy)?$/, is: () => sonra(rastgele(), '🎲 Arka plan seçiliyor…') });
  R.ekle({ id: 'arka.galeri', grup: 'Arka plan', ornek: ['arka planlar', 'arka plan galerisi'], kalip: /^(arka ?planlar(i|im|imi)?( goster| listele| neler| ac)?|arka ?plan (galerisi|listesi|sec|secenekleri)(ni)?( ac| goster)?)$/, is: () => { galeri().catch(e => bubble('ai', '⚠ ' + e.message)); return '🖼 Arka plan galerisi ekranda; dokunduğun hemen uygulanır.'; } });
  R.ekle({ id: 'arka.parlak', grup: 'Arka plan', ornek: ['arka planı karart', 'arka planı aydınlat'], kalip: new RegExp(`^${A} (?:biraz |daha )?(karart|koyulastir|kis|aydinlat|parlat|ac artik)$`), is: m => { const v = parla(/karart|koyu|kis/.test(m[1]) ? -0.2 : 0.2); return `🔆 Arka plan parlaklığı %${Math.round(v * 100)}.${SAHNE.test(oku()) ? '' : ' (Yeni sahnelerde geçerli.)'}`; } });
  R.ekle({ id: 'arka.oto', grup: 'Arka plan', ornek: ['arka plan 5 dakikada bir değişsin', 'arka plan otomatik değişmesin'], kalip: [new RegExp(`^${A} (?:her )?(\\d{1,3}) (?:dk|dakika)(?:da bir)? (?:degissin|degistir)$`), new RegExp(`^${A} (otomatik|kendiliginden) (degissin|degismesin)$`)], is: m => { const kapa = m[2] === 'degismesin', dk = kapa ? 0 : /^\d/.test(m[1]) ? Math.max(1, +m[1]) : 10; otoKur(dk); return dk ? `🔁 Arka plan ${dk} dakikada bir değişecek. Durdurmak: “arka plan otomatik değişmesin”.` : '🔁 Arka plan artık kendiliğinden değişmeyecek.'; } });
  R.ekle({ id: 'arka.eski', grup: 'Arka plan', ornek: ['arka planı eski haline getir', 'arka planı kapat'], kalip: new RegExp(`^${A} (?:eski haline (?:getir|dondur)|eski hali|varsayilan(?: yap)?|sifirla|normale? (?:yap|don|dondur)|kapat|kaldir)$`), is: () => { eski('ikili'); return '🌌 Arka plan: İkili Yıldız (ilk görünüm).'; } });
  R.ekle({ id: 'arka.sec', grup: 'Arka plan', ornek: ['arka planı kara delik yap', 'arka plan kuzey ışıkları', 'neon şehir arka planı'], kalip: [new RegExp(`^${A} (?:olarak )?(.{3,30}?)(?: (?:yap|olsun|ac|koy|sec|sahnesi yap))?$`), /^(.{3,30}?) arka ?plan(?:i|ini)?(?: (?:yap|ac|koy|sec|olsun))?$/], kosul: m => !!bulOn(m[1]), is: m => { const q = m[1]; return sonra(gec(async () => { await yukle(); const x = bul(q); if (!x) throw Error('Bu adda arka plan bulamadım; “arka planlar” de.'); return S.liste.includes(x) ? ac(x.id) : eski(x.id); }), '🌌 Arka plan hazırlanıyor…'); } });
  /* sahne dosyası yüklenmeden de adı tanıyabilmek için söz listesi (testte sahneler.js ile eşleştiği denetlenir) */
  const SOZ = 'kara delik|olay ufku|kuzey isiklari|aurora|kutup isiklari|bulutsu|nebula|isik hizi|hiper uzay|yildiz gecidi|warp|neon sehir|siber sehir|siberpunk|cyberpunk|gelecek sehri|retro|neon gun batimi|synthwave|neon izgara|halkali dev|halkali gezegen|saturn|dev gezegen|dna|dna sarmali|genom|noral ag|sinir agi|yapay zeka agi|beyin agi|petek|hologram petek|altigen|hexagon|reaktor|enerji reaktoru|enerji cekirdegi|hud|zaman tuneli|solucan deligi|tunel|dijital yagmur|kod yagmuru|matris|matrix|derin okyanus|okyanus|deniz alti|biyoluminesans|kristal|kristal evren|kaleydoskop|fraktal|gunes|gunes firtinasi|yildiz yuzeyi|kuantum|kuantum alani|parcacik denizi|ikili yildiz|yildiz sistemi|ultron|ultron kuresi'.split('|');
  const bulOn = q => SOZ.includes(q);

  window.jarvisArka = { degistir, rastgele, sec: id => gec(async () => { await yukle(); return ESKI.some(x => x.id === id) ? eski(id) : ac(id); }), galeri, galKapat, yukle, SOZ, durum: () => ({ secili: simdiki(), calisiyor: !!raf, kare, fps: Math.round(fps * 10) / 10, olcek, cozunurluk: cv ? [cv.width, cv.height] : null, parlak, oto: !!oto, hata }) };
  /* telefon: ⚡ düğmesi yazının üstüne biniyordu → düğme sırasına alınır */
  const simsek = () => { const b = document.getElementById('satBolt'), c = document.getElementById('composer'); if (!b || !c) return; const dar = innerWidth <= 760; if (dar && b.parentElement !== c) { b.type = 'button'; c.insertBefore(b, document.getElementById('send')); } else if (!dar && b.parentElement === c) document.body.append(b); }; setTimeout(simsek, 1500); addEventListener('resize', simsek);
  if (SAHNE.test(oku())) setTimeout(() => ac(simdiki()).catch(e => { hata = e.message; yaz('ikili'); }), 400);
  try { const o = +JSON.parse(localStorage.getItem('jarvisapp.set.bgOto') || '0'); if (o) otoKur(o); } catch {}
})();
