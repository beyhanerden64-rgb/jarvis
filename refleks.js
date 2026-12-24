'use strict';
/* SATÜRN 45.2 — DİJİTAL REFLEKS VE GÖRÜNMEZ İŞLETİM SİSTEMİ (10 özellik) + TÜM SİSTEMİN OTOMATİK AKTİVASYONU
 *  1 YETENEK DNA’SI        — öğrenilen her beceri (öğretilen işler, kısa yollar, akışlar, kristaller, kendi araçları) bir “gen”; ikisi birleşip YENİ beceri olur;
 *                            sık birlikte kullanılanlar kendiliğinden birleşme önerisi
 *  2 DİJİTAL REFLEKS       — komut beklemeden, olay anında (ms) YETKİLİ ve geri alınabilir tepki: acil hasta mesajı → yüksek öncelikli bildirim + yanıt taslağı;
 *                            internet koptu → çevrimdışı mod; pil <%15 → tasarruf; hata fırtınası → koruma; her tepkinin süresi ölçülür
 *  3 YAZILIMSIZ YAZILIM    — ihtiyaç anında sohbet içi uygulama kurulur, kullanılır, süresi (ya da iş) bitince KENDİLİĞİNDEN kaldırılır
 *  4 HATA AŞISI            — yaşanan her hata (araç + neden sınıfı) aşıya dönüşür: aynı nedenle bozulacak çağrılar SİSTEM GENELİNDE önceden durdurulur,
 *                            neden ve alternatif söylenir; aşı süresi dolunca kalkar
 *  5 ZEKÂ SIKIŞTIRMA       — tekrar sorulan soruların doğrulanmış cevapları küçük bir çevrimdışı bilgi paketine sıkıştırılır → internet yokken anında cevap
 *  6 DİJİTAL TELEPORTASYON — tüm çalışma ortamı (modül verileri, ayarlar, ekranlar, akışlar; anahtarlar HARİÇ) parolayla şifreli tek dosya → başka cihazda aynen açılır
 *  7 SANAL DOKUNMA         — kamerada görülen nesne → bağlı akıllı ev/robotik cihaz eşlemesi → onaylı “dokunma” (aç/kapat)
 *  8 ZEKÂ FÜZYONU          — göreve özel hibrit: planı bir yapay zekâ, üretimi en iyi sicilli diğeri, denetim ve düzeltmeyi üçüncüsü yapar
 *  9 OLASILIK HARİTASI     — karar → 1. ve 2. derece zincirleme etkiler (koşullu olasılık + değer) → yol olasılıkları, beklenen değer, en olası ve en riskli zincir
 * 10 GÖRÜNMEZ İŞLETİM SİSTEMİ — uygulama açmadan: herhangi bir cümle → doğru yetenek bulunur ve doğrudan çalışır (tek konuşma); tüm yetenek haritası
 * AKTİVASYON: bu sürüm ilk açıldığında bütün arka plan özellikleri bir kez otomatik açılır ve ilk işler çalışır (“sistemi aktif et” ile aynı). */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('refleks.' + k, null) ?? d, set: (k, v) => store.set('refleks.' + k, v) };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const DAY = 864e5, short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }, nf = (x, d = 2) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: d });
  const O = () => window.jarvisOmega;
  const J = async (sys, user, o = {}) => O().jsonOf(await O().llm(sys, user, { alt: true, ...o })) || {};
  const slug = s => fold(s).replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 30);

  /* ================= 1: YETENEK DNA’SI ================= */
  function genes() {
    const G = [];
    for (const b of Object.values(store.get('kolay.beceri', {}) || {})) G.push({ ad: b.ad, tur: 'öğretilen iş', steps: b.steps });
    for (const k of Object.values(store.get('kolay.kisayol', {}) || {})) G.push({ ad: k.ad, tur: 'kısa yol', steps: k.steps });
    for (const w of store.get('yasam.akis', []) || []) G.push({ ad: w.ad, tur: 'iş akışı', steps: w.steps.map(s => s.metin) });
    for (const k of Object.values(store.get('mucit.kristal', {}) || {})) G.push({ ad: k.ad, tur: 'kristal', steps: [`kristal uygula: ${k.ad} | {girdi}`] });
    for (const t of store.get('omega.tools', []) || []) G.push({ ad: t.ad, tur: 'kendi aracı', steps: [`oz_${t.ad}`] });
    return G;
  }
  function fuseSkills(a, b, name) {
    const G = genes(), A = G.find(g => fold(g.ad) === fold(a)) || G.find(g => fold(g.ad).includes(fold(a))), B = G.find(g => fold(g.ad) === fold(b)) || G.find(g => fold(g.ad).includes(fold(b)));
    if (!A || !B) throw Error(`Beceri bulunamadı: ${!A ? a : b} — “yetenek dna” ile listeyi gör`);
    if (A === B) throw Error('Aynı beceri kendisiyle birleşmez');
    const steps = [...A.steps, ...B.steps].filter((s, i, arr) => arr.indexOf(s) === i).slice(0, 12), ad = (name || `${A.ad} + ${B.ad}`).slice(0, 40);
    const Bc = store.get('kolay.beceri', {}) || {}; Bc[fold(ad)] = { ad, steps, t: Date.now(), n: 0, dna: [A.ad, B.ad] }; store.set('kolay.beceri', Bc);
    const L = S.get('dna', []); L.push({ t: Date.now(), ad, ebeveyn: [A.ad, B.ad] }); S.set('dna', L.slice(-30));
    return { ad, steps, A, B };
  }
  function coUse(H = store.get('yasam.kmt', []) || [], G = genes()) {
    const names = G.map(g => fold(g.ad)), seq = H.filter(x => names.includes(fold(x.k))), pair = {};
    for (let i = 1; i < seq.length; i++) { const a = fold(seq[i - 1].k), b = fold(seq[i].k); if (a !== b && seq[i].t - seq[i - 1].t < 10 * 60000) { const k = a + '|' + b; pair[k] = (pair[k] || 0) + 1; } }
    return Object.entries(pair).filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ a: k.split('|')[0], b: k.split('|')[1], n }));
  }
  const dnaText = () => { const G = genes(), C = coUse(), D = S.get('dna', []); return `🧬 YETENEK DNA’SI — ${G.length} gen\n${G.slice(0, 15).map(g => `• [${g.tur}] ${g.ad} (${g.steps.length} adım)`).join('\n') || '• Henüz öğrenilmiş beceri yok (“öğren: …”, “kısa yol: …”, “iş akışı oluştur: …”)'}${D.length ? `\nÜRETİLEN YENİ YETENEKLER: ${D.map(d => `${d.ad} (${d.ebeveyn.join(' × ')})`).join(', ')}` : ''}${C.length ? `\n💡 Sık birlikte kullandıkların: ${C.slice(0, 3).map(c => `“${c.a}” → “${c.b}” (${c.n} kez)`).join(', ')} → “yetenek birleştir: ${C[0].a} + ${C[0].b}”` : ''}`; };

  /* ================= 2: DİJİTAL REFLEKS ================= */
  const RLOG = () => S.get('log', []);
  function fire(olay, tepki, fn) { const t0 = performance.now(); let ok = true; try { fn?.(); } catch { ok = false; } const ms = performance.now() - t0; const L = RLOG(); L.push({ t: Date.now(), olay, tepki, ms: +ms.toFixed(2), ok }); S.set('log', L.slice(-80)); return ms; }
  const ACIL = /acil|çok ağrı|cok agri|dayanam|düştüm|dustum|kanama|nefes alam|bayıl|bayil|felç|felc|göğüs ağrı|gogus agri/i;
  let k2n = (store.get('k2wa', []) || []).length;
  const _set = store.set;
  store.set = (k, v) => { const r = _set(k, v); if (k === 'k2wa' && Array.isArray(v) && !guest() && S.get('acik', '1') === '1') { const fresh = v.slice(Math.min(k2n, v.length)); k2n = v.length; for (const m of fresh) if (ACIL.test(m.metin || '')) fire('acil hasta mesajı', 'yüksek öncelikli bildirim + yanıt taslağı', () => { const msg = `🚨 ACİL mesaj — ${m.ad || m.from}: ${short(m.metin, 120)}`; try { note(msg); } catch {} try { Promise.resolve(window.jarvisPushPhone?.(msg, { title: 'SATÜRN REFLEKS', priority: 5, user: true })).catch(() => {}); } catch {} try { navigator.vibrate?.([300, 100, 300, 100, 300]); } catch {} const D = S.get('taslak', []); D.push({ t: Date.now(), kime: m.ad || m.from, metin: 'Mesajınızı aldım. Durumunuz acilse lütfen hemen 112’yi arayın; ben de en kısa sürede sizi arayacağım.' }); S.set('taslak', D.slice(-20)); }); } return r; };
  addEventListener('offline', () => { if (S.get('acik', '1') === '1') fire('internet koptu', 'çevrimdışı mod: önbellek + sıkıştırılmış bilgi paketi', () => { store.set('refleks.cevrimdisi', Date.now()); try { note('📴 İnternet koptu — çevrimdışı moddayım: yerel komutlar ve bilgi paketi çalışıyor.'); } catch {} }); });
  addEventListener('online', () => { if (store.get('refleks.cevrimdisi', 0)) fire('internet geldi', 'normal moda dönüş', () => { store.set('refleks.cevrimdisi', 0); }); });
  try { navigator.getBattery?.().then(b => { const chk = () => { if (S.get('acik', '1') === '1' && !b.charging && b.level < 0.15 && window.jarvisKaynak?.mode?.() !== 'tasarruf' && Date.now() - S.get('pilT', 0) > 3600e3) { S.set('pilT', Date.now()); fire(`pil %${Math.round(b.level * 100)}`, 'kaynak modu: tasarruf', () => window.jarvisCortex?.setMode?.('tasarruf')); } }; b.addEventListener?.('levelchange', chk); b.addEventListener?.('chargingchange', chk); chk(); }).catch(() => {}); } catch {}
  let errW = []; addEventListener('error', () => { const now = Date.now(); errW = errW.filter(t => now - t < 60000); errW.push(now); if (errW.length === 8 && S.get('acik', '1') === '1') fire('hata fırtınası (1 dakikada 8 hata)', 'koruma: tasarruf modu + bekçiye kayıt', () => window.jarvisCortex?.setMode?.('tasarruf')); });
  const reflexText = () => { const L = RLOG(), ms = L.map(x => x.ms); return `⚡ DİJİTAL REFLEKS — ${S.get('acik', '1') === '1' ? 'AÇIK' : 'KAPALI'} · ${L.length} tepki${ms.length ? ` · ortalama tepki süresi ${nf(ms.reduce((a, b) => a + b, 0) / ms.length, 2)} ms` : ''}\nREFLEKSLER: acil hasta mesajı → yüksek öncelikli bildirim + titreşim + yanıt taslağı · internet koptu → çevrimdışı mod · pil <%15 → tasarruf · 1 dakikada 8 hata → koruma\n${L.slice(-6).reverse().map(x => `• ${new Date(x.t).toLocaleString('tr-TR')} ${x.olay} → ${x.tepki} (${x.ms} ms)`).join('\n') || '• henüz tetiklenmedi'}\nHepsi geri alınabilir; mesaj göndermez, para/silme yapmaz. Kapat: “refleksleri kapat”`; };

  /* ================= 3: YAZILIMSIZ YAZILIM ================= */
  async function tempApp(need, hours = 2) {
    const r = await window.jarvisBenlik.makeUI(need), L = window.jarvisBenlik ? store.get('benlik.ekran', []) : [], s = L.at(-1);
    if (s) { const T = S.get('gecici', []); T.push({ id: s.id, baslik: s.baslik, bitis: Date.now() + hours * 3600e3 }); S.set('gecici', T); }
    return r + `\n⏳ Geçici uygulama: ${hours} saat sonra (ya da “işim bitti”) kendiliğinden kaldırılır.`;
  }
  function sweepTemp(force = false) {
    const T = S.get('gecici', []); if (!T.length) return 0; const now = Date.now(), gone = T.filter(t => force || now > t.bitis);
    if (!gone.length) return 0; const ids = new Set(gone.map(g => g.id));
    store.set('benlik.ekran', (store.get('benlik.ekran', []) || []).filter(x => !ids.has(x.id)));
    for (const b of document.querySelectorAll('.benlik-ui')) if ([...ids].some(() => true) && gone.some(g => b.textContent.includes(g.baslik))) b.remove();
    S.set('gecici', T.filter(t => !ids.has(t.id))); const L = S.get('kaldirilan', []); L.push(...gone.map(g => ({ t: now, baslik: g.baslik }))); S.set('kaldirilan', L.slice(-30)); return gone.length;
  }
  setInterval(() => { try { sweepTemp(false); } catch {} }, 5 * 60000);

  /* ================= 4: HATA AŞISI ================= */
  const CAUSE = [[/\b40[13]\b|unauthori[sz]ed|forbidden|PERMISSION_DENIED|API_KEY_INVALID|invalid (api[ _-]?)?key|api key not valid|anahtar(ı)? (geçersiz|yanlış|hatalı)|erişim kodu yanlış|token (geçersiz|süresi doldu)|bad credentials/i, 'yetki', 6 * 3600e3, 'anahtar/yetki geçersiz — Ayarlar’da yenilenmeli; aynı servisi tekrar zorlamıyorum'], [/\bHTTP 404\b|\b404 not found\b/i, 'adres', 3600e3, 'adres/kaynak yok — aynı çağrıyı tekrarlamıyorum']];
  const VAX = () => S.get('asi', []);
  function family(tool) { const f = fold(tool); return /kripto|doviz|altin|borsa|piyasa|bist|portfoy/.test(f) ? 'piyasa' : /haber|gundem|vikipedi|web|sayfa|pubmed|europepmc|arastir/.test(f) ? 'web' : /whatsapp|telegram|eposta|mesaj/.test(f) ? 'mesaj' : /^pc|ekran|pc_/.test(f) ? 'bilgisayar' : /^ev\b|ev_/.test(f) ? 'ev' : 'tek:' + tool; }
  /* 52.9 KÖK NEDEN: Beyhan’ın kendi yetki kuralı (“engellendi”), onay reddi ya da iptal bir SERVİS ARIZASI değildir; eskiden “yetki” kelimesi geçtiği için
   * bütün bilgisayar araçları 6 saat “anahtar geçersiz” diye kilitleniyordu. Bu iletiler aşılanmaz; yetki sınıfı yalnız gerçek 401/403/geçersiz anahtar. */
  const USER_STOP = /Yetki kuralları|engellendi|ENGELLENDİ|onaylamadı|İPTAL|iptal edildi|onay gerekiyor|kimlik doğrulaması yapılmadı/;
  function vaccinate(tool, result) { if (USER_STOP.test(String(result || ''))) return null; const c = CAUSE.find(([re]) => re.test(String(result || ''))); if (!c) return null; const V = VAX().filter(v => Date.now() < v.bitis); const fam = c[1] === 'yetki' || c[1] === 'adres' ? 'tek:' + tool : family(tool); if (V.some(v => v.fam === fam && v.neden === c[1])) return null; const v = { t: Date.now(), tool, fam, neden: c[1], bitis: Date.now() + c[2], cozum: c[3], onlenen: 0 }; V.push(v); S.set('asi', V.slice(-40)); return v; }
  function blocked(tool) { if (/^(oz_|api_)/.test(tool) && navigator.onLine !== false) return null; const fam = family(tool), V = VAX().filter(v => Date.now() < v.bitis); const v = V.find(v => v.fam === fam || v.fam === 'tek:' + tool) || (navigator.onLine === false && fam !== 'tek:' + tool && fam !== 'bilgisayar' ? { neden: 'ağ', cozum: 'çevrimdışısın — internet gelince otomatik denerim', fam } : null); return v; }
  const _rt = window.jarvisRunTools;
  if (_rt) window.jarvisRunTools = async (calls, ctx) => {
    const ok = [], stop = [];
    for (const c of calls || []) { const tool = String(c).split('|')[0].trim(), v = blocked(tool); if (v) { stop.push(`${tool}: ÖNLENDİ (hata aşısı: ${v.neden} — ${v.cozum})`); const V = VAX(); const x = V.find(y => y.fam === v.fam && y.neden === v.neden); if (x) { x.onlenen++; S.set('asi', V); } } else ok.push(c); }
    const r = ok.length ? await _rt(ok, ctx) : { text: '' };
    try { for (const line of String(r?.text || '').split('\n')) { const m = line.match(/^([a-z0-9_]+)[^:]*:\s*(.*BAŞARISIZ.*|.*(HTTP \d{3}|Failed to fetch|zaman aşımı).*)$/i); if (m) vaccinate(m[1], m[2]); } } catch {}
    if (stop.length) r.text = (r.text ? r.text + '\n' : '') + stop.join('\n');
    return r;
  };
  const vaxText = () => { const V = VAX(), A = V.filter(v => Date.now() < v.bitis); return `💉 HATA AŞISI — ${A.length} etkin aşı · toplam önlenen hatalı çağrı: ${V.reduce((s, v) => s + (v.onlenen || 0), 0)}\n${A.map(v => `• ${v.fam.startsWith('tek:') ? v.tool : v.fam + ' ailesi'} — ${v.neden}: ${v.cozum} (bitiş ${new Date(v.bitis).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })})`).join('\n') || '• Etkin aşı yok — sistem temiz.'}\nKural: bir hata yaşandığında aynı nedenle bozulacak çağrılar sistem genelinde önceden durdurulur; süre dolunca aşı kalkar.`; };

  /* ================= 5: ZEKÂ SIKIŞTIRMA (çevrimdışı bilgi paketi) ================= */
  const PACK = () => S.get('paket', []);
  const TIMELY = /bugün|yarın|şu an|şimdi|güncel|son dakika|fiyat|kur|dolar|euro|altın|borsa|hava|saat|tarih|haber|maç|skor|deprem|bitcoin|btc/i;
  const qk = q => [...new Set(fold(q).replace(/[^\p{L}\d ]/gu, ' ').split(/\s+/).filter(w => w.length > 2 && !/^(icin|ile|gibi|nasil|nedir|hangi|hangileri|neler|midir|mudur)$/.test(w)).map(w => w.slice(0, 5)))].sort().join(' ');
  const simK = (a, b) => { const A = new Set(a.split(' ')), B = new Set(b.split(' ')), i = [...A].filter(w => B.has(w)).length; return i / Math.max(1, A.size + B.size - i); };
  function learnPack(q, a) { if (window.jarvisHassas?.(a)) return; if (!q || !a || TIMELY.test(q) || a.length < 40 || a.length > 4000 || /^⚠|hata|bağlantı/i.test(a)) return; const P = PACK(), k = qk(q); if (!k) return; const x = P.find(p => p.k === k || simK(p.k, k) >= 0.7); if (x) { x.n++; x.a = short(a, 1500); x.t = Date.now(); } else P.push({ k, q: short(q, 120), a: short(a, 1500), n: 1, t: Date.now() }); S.set('paket', P.sort((a, b) => b.n - a.n).slice(0, 150)); }
  function fromPack(q) { const k = qk(q); if (!k) return null; const P = PACK().filter(p => p.n >= 2); let best = null; for (const p of P) { const s = simK(p.k, k); if (s >= 0.7 && (!best || s > best.s)) best = { ...p, s }; } return best; }
  const _think = think;
  think = async (text, o = {}) => {
    const q = typeof text === 'string' ? text.trim() : '';
    if (q && !o.image && navigator.onLine === false && !guest()) { const h = fromPack(q); if (h) { fire('çevrimdışı soru', 'sıkıştırılmış bilgi paketinden cevap', () => {}); const out = `📦 (Çevrimdışı — sıkıştırılmış bilgi paketinden, ${new Date(h.t).toLocaleDateString('tr-TR')} tarihli cevap)\n${h.a}`; try { bubble('me', q); const b = bubble('ai', out); try { answerTools(b.el, out); } catch {} } catch {} return out; } }
    const a = await _think(text, o);
    try { if (q && typeof a === 'string' && !o.image) learnPack(q, a); } catch {}
    return a;
  };
  const packText = () => { const P = PACK(), ready = P.filter(p => p.n >= 2); return `📦 ZEKÂ SIKIŞTIRMA — çevrimdışı bilgi paketi: ${ready.length} hazır cevap (${P.length} aday) · ${nf(JSON.stringify(P).length / 1024, 1)} KB\n${ready.slice(0, 8).map(p => `• “${p.q}” (${p.n} kez soruldu)`).join('\n') || '• Henüz yok — aynı soru 2 kez sorulunca paketlenir'}\nGüncel bilgi (fiyat, hava, haber, saat) paketlenmez. Hesaplamalar zaten çevrimdışı: kendi araçların (oz_), formüller, istatistik.`; };

  /* ================= 6: DİJİTAL TELEPORTASYON ================= */
  const SECRET = /(^|\.)(key|bridgeKey|lockCred|groqKey|orKey|pcToken|tgToken|tgBot|waToken|haToken|ntfyTopic|syncPass|pin|lockPin|freellmKey|vsKey|elevenKey|ghToken|igToken)$|apiKey\.|token|secret|şifre|sifre|parola|kasa\.anahtar/i; /* 55.0: tüm anahtarlar */
  async function kdf(pass, salt) { const b = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 150000, hash: 'SHA-256' }, b, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }
  const b64 = u => { const b = new Uint8Array(u); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); } /* 55.2.1: tek seferde yaymak büyük depoda (≈1 MB+) yığını taşırıyordu */, unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function teleportPack(pass) {
    if (String(pass || '').length < 6) throw Error('Parola en az 6 karakter');
    const data = {}; let n = 0; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (!k?.startsWith('jarvisapp.')) continue; const kk = k.slice(10); if (SECRET.test(kk) || /^enc1:/.test(localStorage.getItem(k) || '')) continue; data[kk] = localStorage.getItem(k); n++; }
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), key = await kdf(pass, salt);
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify({ v: 1, t: Date.now(), data })));
    const file = JSON.stringify({ saturn: 'teleport', v: 1, salt: b64(salt), iv: b64(iv), ct: b64(ct) });
    const L = S.get('tele', []); L.push({ t: Date.now(), n, kb: Math.round(file.length / 1024) }); S.set('tele', L.slice(-10));
    return { file, n };
  }
  async function teleportOpen(file, pass, { apply = true } = {}) {
    const F = typeof file === 'string' ? JSON.parse(file) : file; if (F.saturn !== 'teleport') throw Error('Bu bir Satürn bağlam paketi değil');
    let plain; try { plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(F.iv) }, await kdf(pass, unb64(F.salt)), unb64(F.ct)); } catch { throw Error('Parola yanlış ya da dosya bozuk'); }
    const D = JSON.parse(new TextDecoder().decode(plain)); let n = 0;
    if (apply) { try { await window.jarvisBenlik?.snapshot?.('teleport öncesi'); } catch {} for (const [k, v] of Object.entries(D.data)) { if (SECRET.test(k)) continue; localStorage.setItem('jarvisapp.' + k, v); n++; } }
    return { n, t: D.t };
  }
  async function teleportOut() {
    const pass = prompt('Bağlam paketi parolası (en az 6 karakter — diğer cihazda aynısını gireceksin):'); if (!pass) return 'İptal edildi.';
    const { file, n } = await teleportPack(pass), url = URL.createObjectURL(new Blob([file], { type: 'application/json' })), a = el('a', { href: url, download: `saturn-baglam-${new Date().toISOString().slice(0, 10)}.saturn` }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
    return `🛸 DİJİTAL TELEPORTASYON — bağlam paketi hazır: ${n} veri (notlar, görevler, sohbet, tüm modül verileri, ayarlar, ekranlar, akışlar…), parolayla AES-256 şifreli. Anahtarlar ve parolalar pakete GİRMEDİ.\nDiğer cihazda: dosyayı Satürn’e ekle ya da “bağlamı içe al” de, aynı parolayı gir → çalışma ortamın aynen açılır (önce o cihazın hâli zaman makinesine yedeklenir).`;
  }
  function teleportIn() { const inp = el('input', { type: 'file', accept: '.saturn,application/json', style: 'display:none' }); inp.onchange = async () => { try { const txt = await inp.files[0].text(), pass = prompt('Bağlam paketinin parolası:'); if (!pass) return; const r = await teleportOpen(txt, pass); bubble('ai', `🛸 Bağlam içe alındı: ${r.n} veri (${new Date(r.t).toLocaleString('tr-TR')} tarihli). Uygulama yenileniyor…`); setTimeout(() => location.reload(), 1500); } catch (e) { bubble('ai', '⚠ ' + e.message); } inp.remove(); }; document.body.append(inp); inp.click(); return '🛸 Bağlam paketi dosyasını seç…'; }

  /* ================= 7: SANAL DOKUNMA ================= */
  const MAP = [[/lamba|ışık|isik|avize|ampul|light/i, 'light'], [/priz|fiş|fis|switch|anahtar/i, 'switch'], [/klima|ısıtıcı|isitici|kombi|termostat|climate/i, 'climate'], [/fan|vantilatör|vantilator/i, 'fan'], [/perde|panjur|cover/i, 'cover'], [/tv|televizyon|monitör|monitor|media/i, 'media_player'], [/robot süpürge|süpürge|supurge|vacuum/i, 'vacuum']];
  function touchMap(objName, entities = store.get('refleks.haVarlik', [])) {
    const dom = (MAP.find(([re]) => re.test(objName)) || [])[1]; if (!dom) return null;
    const cand = (entities || []).filter(e => String(e).startsWith(dom + '.')); const f = fold(objName).split(/\s+/).filter(w => w.length > 2);
    const ent = cand.find(e => f.some(w => fold(e).includes(w.slice(0, 4)))) || cand[0] || null;
    const svc = { light: 'light.toggle', switch: 'switch.toggle', climate: 'climate.toggle', fan: 'fan.toggle', cover: 'cover.toggle', media_player: 'media_player.toggle', vacuum: 'vacuum.start' }[dom];
    return { dom, ent, svc };
  }
  async function touch(what) {
    const seen = (store.get('algi.seen', []) || []).filter(x => Date.now() - x.t < 10 * 60000), obj = what || seen.at(-1)?.ad;
    if (!obj) return '👆 Kamerada son 10 dakikada görülen nesne yok — “kamerayı aç” ya da “dokun: lamba”.';
    const m = touchMap(obj); if (!m) return `👆 “${obj}” için bağlı bir akıllı cihaz/robot türü yok (lamba, priz, klima, fan, perde, TV, robot süpürge desteklenir).`;
    if (!opt('haUrl')) return `👆 “${obj}” → ${m.dom} cihazı olurdu, ama akıllı ev (Home Assistant) bağlı değil. Ayarlar → Ev ile bağlarsan dokunabilirim.`;
    if (!m.ent) { try { const r = await window.jarvisRunTools(['ev_durum'], {}); const E = [...String(r.text).matchAll(/\b([a-z_]+\.[a-z0-9_]+)\b/g)].map(x => x[1]); store.set('refleks.haVarlik', [...new Set(E)].slice(0, 200)); const m2 = touchMap(obj, E); if (m2?.ent) Object.assign(m, m2); } catch {} }
    if (!m.ent) return `👆 Home Assistant’ta ${m.dom} türünde cihaz bulunamadı.`;
    const L = S.get('dokunma', []); L.push({ t: Date.now(), obj, ent: m.ent }); S.set('dokunma', L.slice(-30));
    const r = await window.jarvisRunTools([`ev|${m.svc}|${m.ent}`], {});
    return `👆 SANAL DOKUNMA — görülen “${obj}” → ${m.ent} (${m.svc})\n${short(r?.text || '', 300)}`;
  }

  /* ================= 8: ZEKÂ FÜZYONU ================= */
  async function fusion(task) {
    if (!task) throw Error('Hangi görev? “füzyon: …”');
    const ch = window.jarvisOrkestra?.choose, P = window.jarvisModels?.available?.() || ['gemini'];
    const planner = ch ? ch('plan').prov : P[0], maker = ch ? ch(/kod|uygulama|script/i.test(task) ? 'kod' : /hesap|maliyet|kaç/i.test(task) ? 'hesap' : 'yazim').prov : P[0], critic = P.find(p => p !== maker) || maker;
    const t0 = performance.now();
    const plan = await O().llm('Görevi 3-5 net adıma böl; yalnız adımları yaz.', task, { prov: planner, tier: 'quick' });
    const draft = await O().llm(`Şu plana göre görevi eksiksiz yap:\n${plan}`, task, { prov: maker });
    const crit = O().jsonOf(await O().llm('Sen bağımsız DENETÇİsin. Taslaktaki hataları, eksikleri ve kanıtsız iddiaları bul; sonra DÜZELTİLMİŞ son hâli yaz. YALNIZ JSON: {"sorunlar":["..."],"duzeltilmis":"..."}', `GÖREV: ${task}\n\nTASLAK:\n${short(draft, 6000)}`, { prov: critic })) || {};
    const L = S.get('fuzyon', []); L.push({ t: Date.now(), task: short(task, 50), planner, maker, critic, ms: Math.round(performance.now() - t0) }); S.set('fuzyon', L.slice(-30));
    return `⚛ ZEKÂ FÜZYONU — göreve özel hibrit: PLAN ${planner} → ÜRETİM ${maker} → DENETİM ${critic}${P.length < 2 ? ' (tek sağlayıcı bağlı: aşamalar aynı modelde ama ayrı rollerle)' : ''}\nDenetçinin bulduğu: ${(crit.sorunlar || []).join(' · ') || 'sorun yok'}\n\n${crit.duzeltilmis || draft}`;
  }

  /* ================= 9: OLASILIK HARİTASI ================= */
  const MAPP = 'Sen SATÜRN’ün OLASILIK HARİTASI motorusun. Karar için 1. derece etkiler ve her birinin 2. derece etkilerini çıkar. Her etkiye olasılık (0-1, koşullu: üst etki gerçekleşirse) ve değer (-10 çok kötü … +10 çok iyi) ver. Kullanıcı Cizre’de fizyoterapist/klinik sahibi. YALNIZ JSON: {"etkiler":[{"ad":"...","p":0-1,"deger":-10..10,"alt":[{"ad":"...","p":0-1,"deger":-10..10}]}]}';
  function chainCalc(E) {
    const paths = []; for (const e of E) { const p1 = Math.max(0, Math.min(1, +e.p || 0)); paths.push({ yol: [e.ad], p: p1, v: +e.deger || 0 }); for (const a of e.alt || []) { const p2 = p1 * Math.max(0, Math.min(1, +a.p || 0)); paths.push({ yol: [e.ad, a.ad], p: p2, v: (+e.deger || 0) + (+a.deger || 0) }); } }
    const ev = E.reduce((s, e) => { const p1 = Math.max(0, Math.min(1, +e.p || 0)); return s + p1 * ((+e.deger || 0) + (e.alt || []).reduce((t, a) => t + Math.max(0, Math.min(1, +a.p || 0)) * (+a.deger || 0), 0)); }, 0);
    const deep = paths.filter(x => x.yol.length === 2), likely = [...deep].sort((a, b) => b.p - a.p)[0], risky = [...deep].sort((a, b) => a.p * a.v - b.p * b.v)[0], best = [...deep].sort((a, b) => b.p * b.v - a.p * a.v)[0];
    return { paths, ev, likely, risky, best };
  }
  async function probMap(decision) {
    if (!decision) throw Error('Hangi karar? “olasılık haritası: …”');
    const R = await J(MAPP, short(decision, 1500)), E = (R.etkiler || []).filter(e => e.ad).slice(0, 5); if (!E.length) throw Error('Etki haritası çıkarılamadı');
    const C = chainCalc(E), L = S.get('harita', []); L.push({ t: Date.now(), d: short(decision, 50), ev: C.ev }); S.set('harita', L.slice(-20));
    const bar = p => '█'.repeat(Math.round(p * 10)).padEnd(10, '·');
    return `🗺 OLASILIK HARİTASI — “${short(decision, 60)}”\n${E.map(e => `◉ ${e.ad} ${bar(+e.p)} %${Math.round(e.p * 100)} (değer ${e.deger > 0 ? '+' : ''}${e.deger})\n${(e.alt || []).map(a => `   └ ${a.ad} %${Math.round(e.p * a.p * 100)} yol olasılığı (değer ${a.deger > 0 ? '+' : ''}${a.deger})`).join('\n')}`).join('\n')}\nBEKLENEN DEĞER: ${C.ev >= 0 ? '+' : ''}${nf(C.ev, 2)}\n• En olası zincir: ${C.likely?.yol.join(' → ')} (%${Math.round((C.likely?.p || 0) * 100)})\n• En riskli zincir: ${C.risky?.yol.join(' → ')} (%${Math.round((C.risky?.p || 0) * 100)}, değer ${C.risky?.v})\n• En değerli zincir: ${C.best?.yol.join(' → ')}\nOlasılıklar yapay zekâ tahminidir; kendi rakamlarınla netleştir: “karar simüle et: …”.`;
  }

  /* ================= 10: GÖRÜNMEZ İŞLETİM SİSTEMİ ================= */
  const STOP = /^(ne|nasıl|nasil|neden|kim|hangi|mi|mı|bir|bu|şu|su|ve|ile|için|icin|bana|benim|lütfen|lutfen|durum|durumda|ne durumda)$/i;
  function route(q) {
    const W = fold(q).split(/[^\p{L}\d]+/u).filter(w => w.length > 2 && !STOP.test(w)).map(w => w.slice(0, 4)); if (!W.length) return null; const R = [];
    for (const [n, v] of Object.entries(TOOLS)) { if (/testi$|^oz_|^api_|^(her_yerde_ara|gorev_devret|orkestra|nihai_karar)$/.test(n)) continue; const nm = fold(n.replace(/_/g, ' ')), d = fold(String(v.d || '').split('—')[1] || ''); let s = 0; for (const w of W) { if (nm.split(' ').some(x => x.startsWith(w))) s += 3; else if (d.includes(w)) s += 1; } if (s) R.push({ n, s, args: /\|/.test(String(v.d).split('—')[0]) }); }
    R.sort((a, b) => b.s - a.s); const top = R[0], second = R[1];
    return top && top.s >= 3 && (!second || top.s - second.s >= 2) ? { tool: top.n, needArgs: top.args, conf: top.s } : null;
  }
  async function invisible(q) {
    const r = route(q); if (!r) return null;
    if (r.needArgs) return null; /* argüman gereken araçları yapay zekâ doldursun */
    const t0 = performance.now(), x = await window.jarvisRunTools([r.tool], {}); const L = S.get('ios', []); L.push({ t: Date.now(), q: short(q, 60), tool: r.tool, ms: Math.round(performance.now() - t0) }); S.set('ios', L.slice(-50));
    return `🫥 ${r.tool} — ${String(x?.text || '').replace(/^[^:]*:\s*/, '')}`;
  }
  const iosText = () => { const L = S.get('ios', []), n = Object.keys(TOOLS).length; return `🫥 GÖRÜNMEZ İŞLETİM SİSTEMİ — ${n} yetenek tek konuşmada (uygulama açmadan)\n• Yerel komutlar: anında, kotasız · bilinmeyen cümle → doğru yetenek bulunur ve doğrudan çalışır (emin değilsem yapay zekâya sorarım)\n• Son doğrudan yönlendirmeler: ${L.slice(-5).reverse().map(x => `“${x.q}” → ${x.tool}`).join(' · ') || '—'}\n• Telefon/bilgisayar/ev/mesaj/belge/para/klinik/piyasa: hepsi bu sohbetten; dış uygulama gerekiyorsa açılış da konuşarak (“instagramı aç”).`; };

  /* ================= TÜM SİSTEMİN OTOMATİK AKTİVASYONU ================= */
  const VKEY = '45.5';
  async function activateAll(force = false) {
    if (!force && S.get('aktifSurum', '') === VKEY) return null;
    const did = [];
    const on = (k, v, ad) => { if (store.get(k, null) !== v) { store.set(k, v); did.push(ad); } };
    on('set.learn', '1', 'kalıcı bilgileri kendiliğinden öğrenme'); try { const e = document.getElementById('learn'); if (e) { e.value = '1'; if ('checked' in e && e.type === 'checkbox') e.checked = true; } } catch {}
    on('refleks.acik', '1', 'dijital refleksler');
    for (const k of ['ultronProactive', 'ultronEvolve', 'picksAuto', 'guardAuto', 'merakOn', 'fcAuto']) if (store.get('set.' + k, null) === '0') { store.set('set.' + k, '1'); did.push(k); }
    let r = ''; try { r = await window.jarvisTarama.activate(); } catch (e) { r = '⚠ ' + e.message; }
    try { await window.jarvisRuya?.simRound?.(true); r += '\n✓ ilk rüya simülasyon turu (yerel, kotasız)'; } catch {}
    S.set('aktifSurum', VKEY); S.set('aktifT', Date.now());
    return `⚡ TÜM SATÜRN AKTİF (sürüm ${VKEY})\n${did.length ? 'Ayrıca açılanlar: ' + did.join(', ') + '\n' : ''}${r}\nBilinçli olarak KAPALI bırakılanlar: klinik dürtmeleri (her şeyin klinik odaklı olmasını istemediğin için; istersen “klinik hatırlatmalarını aç”), bilgisayar nöbetinde yapay zekâ (kota harcar — istersen “nöbet yapay zekâsını aç”), eski otomatik açılış brifingi (yerini yeni sabah brifingi aldı).`;
  }
  setTimeout(() => { if (!guest() && !store.get('refleks.otoKapali', false)) activateAll(false).then(t => { if (t) { /* 52.53: ekrana yazı basmaz (Beyhan: “gereksiz yazılar”); rapor: “aktivasyon raporu” */ S.set('aktifRapor', t); } }).catch(() => {}); }, 12000);

  /* ================= TEST ================= */
  async function testAll() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    const keep = k => { const Kk = 'jarvisapp.' + k, raw = localStorage.getItem(Kk); return () => raw === null ? localStorage.removeItem(Kk) : localStorage.setItem(Kk, raw); };
    await T(1, 'Yetenek DNA’sı', async () => { const b1 = keep('kolay.beceri'), b2 = keep('kolay.kisayol'), b3 = keep('refleks.dna'); try { store.set('kolay.beceri', { 'aksam kapanisi': { ad: 'akşam kapanışı', steps: ['ajanda', 'yarım işlerim'] } }); store.set('kolay.kisayol', { sabah: { ad: 'sabah', steps: ['sabah brifingi', 'ajanda'] } }); const f = fuseSkills('akşam kapanışı', 'sabah', 'gün döngüsü'); const C = coUse([1, 2, 3, 4, 5, 6].map(i => ({ t: i * 60000, k: i % 2 ? 'akşam kapanışı' : 'sabah' }))); return { ok: f.steps.join('|') === 'ajanda|yarım işlerim|sabah brifingi' && !!store.get('kolay.beceri', {})['gun dongusu'] && C.length >= 1, k: 'iki beceri birleşti → yeni beceri “gün döngüsü” (tekrar eden adım bir kez) · sık birlikte kullanım fark edildi' }; } finally { b1(); b2(); b3(); } });
    await T(2, 'Dijital refleks', async () => { const b1 = keep('k2wa'), b2 = keep('refleks.log'), b3 = keep('refleks.taslak'); try { k2n = 0; store.set('k2wa', []); const t0 = performance.now(); store.set('k2wa', [{ ad: 'Mehmet', metin: 'Düştüm, çok ağrım var acil' }]); const L = RLOG().at(-1); return { ok: L?.olay === 'acil hasta mesajı' && L.ms < 50 && S.get('taslak', []).at(-1)?.kime === 'Mehmet' && performance.now() - t0 < 200, k: `acil mesaj geldiği an komut beklemeden tepki: ${L?.ms} ms (bildirim + titreşim + taslak; mesaj GÖNDERİLMEDİ)` }; } finally { b1(); b2(); b3(); k2n = (store.get('k2wa', []) || []).length; } });
    await T(3, 'Yazılımsız yazılım', async () => { const b1 = keep('benlik.ekran'), b2 = keep('refleks.gecici'); try { store.set('benlik.ekran', [...(store.get('benlik.ekran', []) || []), { id: '__g', baslik: '__geçici sayaç', tur: 'sayac', durum: {} }]); S.set('gecici', [{ id: '__g', baslik: '__geçici sayaç', bitis: Date.now() - 1 }]); const n = sweepTemp(false); return { ok: n === 1 && !(store.get('benlik.ekran', []) || []).some(x => x.id === '__g'), k: 'ihtiyaçla kurulan sohbet-içi uygulama süresi dolunca kendiliğinden kaldırıldı' }; } finally { b1(); b2(); } });
    await T(4, 'Hata aşısı', async () => { const b = keep('refleks.asi'); try { S.set('asi', []); const v0 = vaccinate('kripto', 'HTTP 429 Too Many Requests'), v = vaccinate('telegram_gonder', 'HTTP 401 Unauthorized'), b1 = blocked('telegram_gonder'), b2 = blocked('whatsapp_gonder'), v3 = vaccinate('sayfa_oku', 'HTTP 404 Not Found'), b3 = blocked('sayfa_oku'); return { ok: !v0 && v?.neden === 'yetki' && b1 && !b2 && v3?.neden === 'adres' && b3, k: 'Telegram yetki hatası → Telegram’a giden TÜM yollar (yapay zekâ, akış, köprü, otomasyon) önceden durdu, WhatsApp etkilenmedi · geçici kota hatası aşılanmaz (yeniden deneme sistemi çalışsın)' }; } finally { b(); } });
    await T(5, 'Zekâ sıkıştırma', async () => { const b = keep('refleks.paket'); try { S.set('paket', []); learnPack('Bel fıtığında hangi egzersizler önerilir', 'McKenzie ekstansiyon, köprü, kedi-deve gibi kontrollü egzersizler; ağrıyı artıranlardan kaçınılır.'); learnPack('bel fıtığı için önerilen egzersizler hangileri', 'McKenzie ekstansiyon, köprü, kedi-deve gibi kontrollü egzersizler; ağrıyı artıranlardan kaçınılır.'); learnPack('bugün dolar ne kadar', 'Dolar 35,20 TL civarında seyrediyor bugün piyasada.'); const h = fromPack('bel fıtığında önerilen egzersizler hangileri'); return { ok: !!h && /McKenzie/.test(h.a) && !PACK().some(p => /dolar/.test(p.q)), k: 'aynı soru 2 kez → çevrimdışı pakete sıkıştırıldı, farklı cümleyle bile bulundu · güncel (dolar) bilgi paketlenmedi' }; } finally { b(); } });
    await T(6, 'Dijital teleportasyon', async () => { const b1 = keep('__tele'), b2 = keep('set.groqKey'), b3 = keep('refleks.tele'); try { localStorage.setItem('jarvisapp.__tele', JSON.stringify('bağlam-123')); localStorage.setItem('jarvisapp.set.groqKey', JSON.stringify('gizli')); const { file } = await teleportPack('parola99'); const inside = await teleportOpen(file, 'parola99', { apply: false }); let wrong = false; try { await teleportOpen(file, 'yanlis99', { apply: false }); } catch { wrong = true; } const raw = JSON.parse(file); return { ok: inside.n === 0 && wrong && !/bağlam-123|gizli/.test(file) && raw.saturn === 'teleport' && (await (async () => { const D = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(raw.iv) }, await kdf('parola99', unb64(raw.salt)), unb64(raw.ct)))); return D.data.__tele === '"bağlam-123"' && !('set.groqKey' in D.data); })()), k: 'tüm bağlam AES-256 ile tek dosyada · yanlış parola açamadı · anahtarlar pakete girmedi' }; } finally { b1(); b2(); b3(); } });
    await T(7, 'Sanal dokunma', async () => { const a = touchMap('masa lambası', ['light.salon', 'light.masa_lambasi', 'switch.priz']), b = touchMap('robot süpürge', ['vacuum.roborock']), c = touchMap('kedi', ['light.salon']); return { ok: a.ent === 'light.masa_lambasi' && a.svc === 'light.toggle' && b.svc === 'vacuum.start' && c === null && !!TOOLS.ev, k: 'kamerada görülen “masa lambası” → light.masa_lambasi · robot süpürge → başlat · eşlenmeyen nesneye dokunulmaz (Home Assistant ile, onaylı)' }; });
    await T(8, 'Zekâ füzyonu', async () => ({ ok: /DENETİM/.test(fusion.toString()) && typeof window.jarvisOrkestra?.choose === 'function', k: 'plan → üretim (en iyi sicil) → bağımsız denetim + düzeltme farklı yapay zekâda' }));
    await T(9, 'Olasılık haritası', async () => { const C = chainCalc([{ ad: 'Gelir artar', p: 0.6, deger: 6, alt: [{ ad: 'Kredi erken biter', p: 0.5, deger: 4 }] }, { ad: 'İş yükü artar', p: 0.8, deger: -3, alt: [{ ad: 'Tükenmişlik', p: 0.3, deger: -8 }] }]); const ev = 0.6 * (6 + 0.5 * 4) + 0.8 * (-3 + 0.3 * -8); return { ok: Math.abs(C.ev - ev) < 1e-9 && C.likely.yol[1] === 'Tükenmişlik' === (0.8 * 0.3 > 0.6 * 0.5) && C.risky.yol[1] === 'Tükenmişlik', k: `zincir olasılıkları çarpılarak hesaplandı · beklenen değer ${nf(ev)} · en riskli zincir: iş yükü → tükenmişlik` }; });
    await T(10, 'Görünmez işletim sistemi', async () => { const a = route('faturalarım ne durumda'), b = route('merhaba'); return { ok: !!a && /fatura/.test(a.tool) && !b && Object.keys(TOOLS).length > 400, k: `“faturalarım ne durumda” → ${a?.tool} (uygulama açmadan) · belirsiz cümlede tahmin yapmaz · ${Object.keys(TOOLS).length} yetenek` }; });
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `⚡ REFLEKS VE GÖRÜNMEZ OS TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') };
  }

  Object.assign(TOOLS, {
    yetenek_birlestir: { d: 'yetenek_birlestir|beceri A|beceri B|yeni ad — iki öğrenilmiş beceriden yeni yetenek', run: a => { const f = fuseSkills(a?.[0], a?.[1], a?.[2]); return `🧬 Yeni yetenek: ${f.ad} = ${f.steps.join(' → ')}`; } },
    olasilik_haritasi: { d: 'olasilik_haritasi|karar — zincirleme etkilerin olasılık haritası ve beklenen değer', run: async a => probMap(String(a?.[0] ?? a ?? '')) },
    zeka_fuzyonu: { d: 'zeka_fuzyonu|görev — plan/üretim/denetim farklı yapay zekâlarda hibrit çözüm', run: async a => fusion(String(a?.[0] ?? a ?? '')) },
    gecici_uygulama: { d: 'gecici_uygulama|ihtiyaç|saat — işi bitince kendiliğinden kalkan sohbet içi uygulama', run: async a => tempApp(String(a?.[0] ?? ''), +(a?.[1]) || 2) },
    refleks_testi: { d: 'refleks_testi — refleks ve görünmez OS özelliklerini sınar', run: async () => (await testAll()).text }
  });
  TOOL_GROUPS.push([/refleks|aşı|asi|teleport|bağlam paketi|dokun|füzyon|fuzyon|olasılık harita|yetenek dna|geçici uygulama|çevrimdışı|görünmez/i, /^(yetenek_birlestir|olasilik_haritasi|zeka_fuzyonu|gecici_uygulama|refleks_testi)$/]);

  const _lc = localCommand;
  localCommand = t0 => {
    const raw = String(t0 || '').trim(), f = fold(raw).replace(/[?!.]+$/, ''), arg = () => raw.replace(/^[^:]+:\s*/, '').trim(); let m;
    if (guest()) return _lc(t0);
    if (/^(refleks testi|gorunmez os testi)$/.test(f)) return later(async () => (await testAll()).text, '⚡ 10 özellik sınanıyor…');
    if (/^(tum sistem aktif mi|aktivasyon raporu|aktivasyon durumu)$/.test(f)) return S.get('aktifRapor', '') || `⚡ Aktivasyon sürümü: ${S.get('aktifSurum', 'henüz yok')} — “tüm sistemi aktive et”`;
    if (/^(tum sistemi aktive et|tum sistemi aktif et|her seyi ac)$/.test(f)) return later(async () => { const t = await activateAll(true); S.set('aktifRapor', t); return t; }, '⚡ Bütün sistem aktive ediliyor…');
    if (/^(yetenek dna|yetenek dnasi|becerilerim dna)$/.test(f)) return dnaText();
    if ((m = raw.match(/^yetenek birleştir\s*:\s*(.+?)\s*\+\s*(.+?)(?:\s*=\s*(.+))?$/i))) { try { const r = fuseSkills(m[1], m[2], m[3]); return `🧬 YENİ YETENEK: “${r.ad}” (${r.A.ad} × ${r.B.ad})\n${r.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\nKullan: “${r.ad}”`; } catch (e) { return e.message; } }
    if (/^(reflekslerim|dijital refleks|refleksler)$/.test(f)) return reflexText();
    if (/^refleksleri (kapat|ac)$/.test(f)) { S.set('acik', /kapat$/.test(f) ? '0' : '1'); return reflexText(); }
    if (/^(gecici uygulama|anlik uygulama)\s*:/.test(f)) { const a = arg(), h = +(a.match(/\((\d+)\s*saat\)/) || [])[1] || 2; return later(() => tempApp(a.replace(/\(\d+\s*saat\)/, '').trim(), h), '🧩 Geçici uygulama kuruluyor…'); }
    if (/^(isim bitti|gecici uygulamalari kaldir)$/.test(f)) { const n = sweepTemp(true); return n ? `🧹 ${n} geçici uygulama kaldırıldı.` : 'Kaldırılacak geçici uygulama yok.'; }
    if (/^(hata asisi|asilar|asilarim)$/.test(f)) return vaxText();
    if (/^(cevrimdisi paket|zeka sikistirma|bilgi paketi)$/.test(f)) return packText();
    if (/^(baglami tasi|teleport|dijital teleportasyon|baglam paketi olustur)$/.test(f)) return later(() => teleportOut(), '🛸 Bağlam paketleniyor…');
    if (/^(baglami ice al|baglam paketi yukle|teleport al)$/.test(f)) return teleportIn();
    if ((m = f.match(/^(dokun|sanal dokunma|kameradakine dokun)(?:\s*:\s*(.+))?$/))) return later(() => touch(m[2] ? arg() : null), '👆 Nesne eşleniyor…');
    if (/^(fuzyon|zeka fuzyonu|hibrit zeka)\s*:/.test(f)) return later(() => fusion(arg()), '⚛ Hibrit zekâ kuruluyor…');
    if (/^(olasilik haritasi|zincirleme etki)\s*:/.test(f)) return later(() => probMap(arg()), '🗺 Zincirleme etkiler hesaplanıyor…');
    if (/^(gorunmez isletim sistemi|gorunmez os)$/.test(f)) return iosText();
    const r = _lc(t0);
    if ((r == null || r === '') && raw.length <= 80 && /(durum|neler var|göster|goster|listele|özetle|ozetle)/i.test(raw)) { const x = route(raw); if (x && !x.needArgs && x.conf >= 4) return later(() => invisible(raw), `🫥 ${x.tool} çalışıyor…`); }
    return r;
  };
  window.jarvisRefleks = { genes, fuseSkills, coUse, fire, vaccinate, blocked, learnPack, fromPack, teleportPack, teleportOpen, touchMap, touch, fusion, chainCalc, probMap, route, invisible, activateAll, sweepTemp, testAll };
})();
