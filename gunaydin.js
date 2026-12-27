'use strict';
/* SATÜRN 52.29 — GÜNÜN İLK AÇILIŞI: kendiliğinden “Merhaba Beyhan” + sesli gün raporu + yol gösterme.
 * • Telefonda ya da bilgisayarda günün ilk açılışında (05:00 sonrası) bir kez: selam, tarih, hava, randevular, gecikmiş işler,
 *   döviz/altın, gündem (sabah_brifingi) + kliniğe yol süresi + ilk randevu için “şu saatte çık” önerisi + günün önerileri.
 * • Bilgisayarda yardımcı (9.6) Satürn'ü sabah kendisi açar (?acilis=1).
 * • Tarayıcılar ilk dokunuştan önce ses çalmaya izin vermez: rapor hemen yazılır, ilk dokunuşta (ya da izin varsa hemen) sesli okunur.
 * Komutlar: “günaydın / günün raporu / rapor ver”, “kliniğe rota”, “<yer> nasıl giderim / rota <yer>”, “nöbetçi eczane”,
 *   “klinik konumu burası”, “otomatik rapor kapat / aç”. */
(() => {
  const S = { get: (k, d) => store.get('gunaydin.' + k, d ?? null), set: (k, v) => store.set('gunaydin.' + k, v) };
  const KLINIK = 'Babat Plaza, Şah Mahallesi, Cizre, Şırnak';
  const day = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });
  const hr = () => +new Date().toLocaleString('en-GB', { hour: '2-digit', hour12: false, timeZone: 'Europe/Istanbul' });
  const T = (p, ms) => Promise.race([Promise.resolve(p).catch(() => null), new Promise(r => setTimeout(() => r(null), ms))]);
  const mapsDir = (to, from) => 'https://www.google.com/maps/dir/?api=1' + (from ? '&origin=' + from : '') + '&destination=' + encodeURIComponent(to) + '&travelmode=driving';
  const mapsQ = q => 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  const say = t => { const c = String(t).replace(/\p{Extended_Pictographic}/gu, '').replace(/[•→]/g, ' '); try { voiceSession.read(c); return; } catch {} try { player.speak({ text: c, lang: 'tr-TR' }); } catch {} };
  const btn = (label, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onclick = fn; return b; };

  /* ---------- konum ve rota ---------- */
  async function geoGranted() { try { return (await navigator.permissions.query({ name: 'geolocation' })).state === 'granted'; } catch { return false; } }
  const myPos = () => new Promise(res => { try { navigator.geolocation.getCurrentPosition(p => res({ lat: p.coords.latitude, lon: p.coords.longitude }), () => res(null), { timeout: 8000, maximumAge: 600000 }); } catch { res(null); } });
  async function klinikPos() {
    const k = S.get('klinik', null); if (k) return k;
    const r = await T(fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&q=' + encodeURIComponent('Babat Plaza Cizre')).then(r => r.json()), 6000);
    const p = r?.[0] ? { lat: +r[0].lat, lon: +r[0].lon } : { lat: 37.3258, lon: 42.1914, yaklasik: true }; /* bulunamazsa Cizre merkez */
    if (!p.yaklasik) S.set('klinik', p); return p;
  }
  async function route(from, to) {
    const r = await T(fetch(`https://router.project-osrm.org/route/v1/driving/${from.lon},${from.lat};${to.lon},${to.lat}?overview=false`).then(r => r.json()), 7000);
    const x = r?.routes?.[0]; return x ? { dk: Math.max(1, Math.round(x.duration / 60)), km: x.distance / 1000 } : null;
  }
  async function klinikYolu(ask) {
    if (!ask && !(await geoGranted())) return null;
    const [me, k] = await Promise.all([myPos(), klinikPos()]); if (!me) return null;
    const d = Math.hypot((me.lat - k.lat) * 111, (me.lon - k.lon) * 88);
    if (d < 0.25) return { burada: true };
    const r = await route(me, k); return r ? { ...r, me } : null;
  }

  /* ---------- rapor ---------- */
  function ilkRandevu() {
    try { const t = day(); return (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'task' && !i.done && i.due?.slice(0, 10) === t && i.due.includes('T') && i.due.slice(11, 16) > new Date().toTimeString().slice(0, 5)).sort((a, b) => a.due.localeCompare(b.due))[0] || null; } catch { return null; }
  }
  async function build() {
    const h = hr(), sel = h < 12 ? 'Günaydın' : h < 18 ? 'İyi günler' : 'İyi akşamlar';
    let brief = String(await T((typeof TOOLS !== 'undefined' ? TOOLS : {}).sabah_brifingi?.run?.([]), 15000) || '').replace(/^Günaydın Beyhan\.\s*/, '');
    if (!brief) brief = `Bugün ${new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' })}.`;
    const L = [`${sel} Beyhan, ben Satürn. ${brief}`];
    const yol = await T(klinikYolu(false), 12000), ilk = ilkRandevu();
    if (yol?.burada) L.push('Şu an kliniktesin.');
    else if (yol) {
      L.push(`Kliniğe arabayla yaklaşık ${yol.dk} dakika, ${yol.km.toFixed(1).replace('.', ',')} kilometre.`);
      if (ilk) { const [H, M] = ilk.due.slice(11, 16).split(':').map(Number), c = new Date(); c.setHours(H, M - yol.dk - 10, 0); L.push(`İlk randevun saat ${ilk.due.slice(11, 16)}: en geç ${c.toTimeString().slice(0, 5)}'te yola çıkman yeterli.`); }
    } else if (ilk) L.push(`İlk randevun saat ${ilk.due.slice(11, 16)}: ${ilk.text}.`);
    L.push('Kliniğe rota, nöbetçi eczane, piyasa ya da haber için bana söylemen yeter. İyi bir gün geçir.');
    return { text: L.join(' '), yol };
  }
  let running = false;
  async function run(auto) {
    if (running) return; running = true;
    try {
      const { text, yol } = await build();
      const n = bubble('ai', '☀ GÜNÜN RAPORU\n' + text);
      const bar = document.createElement('div'); bar.className = 'tool';
      bar.append(btn('🔊 Dinle', () => say(text)), btn('🗺 Kliniğe rota', () => open(mapsDir(KLINIK, yol?.me ? yol.me.lat + ',' + yol.me.lon : ''), '_blank')), btn('💊 Nöbetçi eczane', () => open(mapsQ('nöbetçi eczane Cizre'), '_blank')), btn('⛽ Yakıt', () => open(mapsQ('benzin istasyonu yakınımda'), '_blank')));
      n.el.append(bar);
      const speakable = !auto || navigator.userActivation?.hasBeenActive;
      if (speakable) say(text);
      else { const go = () => { removeEventListener('pointerdown', go, true); removeEventListener('keydown', go, true); setTimeout(() => say(text), 150); }; addEventListener('pointerdown', go, true); addEventListener('keydown', go, true); try { note('🔊 Raporu sesli dinlemek için ekrana bir kez dokun.'); } catch {} }
      return text;
    } finally { running = false; }
  }

  /* ---------- günün ilk açılışı ---------- */
  const autoOn = () => S.get('oto', true);
  const due = () => autoOn() && hr() >= 5 && S.get('gun', '') !== day() && !document.hidden && !/[?&](share|k|text|url)=/.test(location.search);
  function tryAuto() {
    if (!due()) return; S.set('gun', day());
    try { store.set('lastGreet', Date.now()); } catch {} /* kısa sohbet selamı bugün bu raporun yerine geçer */
    setTimeout(() => run(true).catch(() => {}), 4500); /* hava ve piyasa şeridi dolsun */
  }
  if (due()) try { store.set('lastGreet', Date.now()); } catch {}
  setTimeout(tryAuto, 300);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(tryAuto, 800); });

  /* ---------- komutlar ---------- */
  const _lc = localCommand;
  localCommand = t0 => {
    const f = fold(String(t0 || '')).replace(/[?!.]+$/, '').replace(/^(saturn|jarvis)[, ]+/, '').trim(); let m;
    if (/^(gunaydin|gunun raporu|gunluk rapor|rapor ver|sabah raporu|bugun ne var|gunumu ozetle)$/.test(f)) { setTimeout(() => run(false), 10); return '☀ Günün raporu hazırlanıyor…'; }
    if (/^(klinige (rota|yol tarifi|nasil giderim|git)|klinik rotasi|klinige ne kadar surer)$/.test(f)) { setTimeout(async () => { const y = await klinikYolu(true); open(mapsDir(KLINIK, y?.me ? y.me.lat + ',' + y.me.lon : ''), '_blank'); const t = y?.burada ? 'Zaten kliniktesin.' : y ? `Kliniğe arabayla yaklaşık ${y.dk} dakika, ${y.km.toFixed(1).replace('.', ',')} kilometre. Rota haritada açıldı.` : 'Rota haritada açıldı.'; bubble('ai', '🗺 ' + t); say(t); }, 10); return '🗺 Rota hazırlanıyor…'; }
    if (/(rota|yol tarifi|nasil giderim)$/.test(f) && (/^(yuruyerek|yaya|bisikletle|gisesiz|ekonomik|en kisa|otoyolsuz|ucretsiz)\b/.test(f) || /^.{2,40}?['’]?(?:dan|den|tan|ten) .{2,40}['’]?(?:ya|ye|a|e|na|ne) (?:rota|yol tarifi|nasil giderim)$/.test(f))) { const r = _lc(t0); if (r != null) return r; } /* 55.8.2: “yürüyerek/gişesiz X’e” ve “A’dan B’ye” harita.js’nin işi; söz olduğu gibi yer adı sanılıyordu */
    if (/^(rota|yol tarifi)\b/.test(f) && (/^\S+ \S+d[iu](k|m|ler)?\b/.test(f) || window.jarvisDuzCumle?.(String(t0)))) return _lc(t0); /* 55.8: “rota değiştirdik” yer adı değildir */
    if ((m = f.match(/^(?:rota|yol tarifi|yol tarif et)\s+(.{2,60})$/)) || (m = f.match(/^(.{2,60}?)(?:'?[ae]|'?y[ae]|'?n[ae])?\s+(?:nasil giderim|yol tarifi|rota(?:si)?)$/))) { const yer = String(t0).replace(/^(satürn|jarvis)[, ]+/i, '').replace(/^(rota|yol tarifi|yol tarif et)\s+/i, '').replace(/\s+(nasıl giderim|yol tarifi|rota(sı)?)\s*[?!.]*$/i, ''); const yer2 = /^(rota|yol tarifi|yol tarif et)\s/i.test(String(t0).replace(/^(satürn|jarvis)[, ]+/i, '')) ? yer.trim() : yer.replace(/['’][a-zçğıöşü]+$/i, '').replace(/([aeıioöuü])y[ae]$/i, '$1').trim(); /* yer adının son harfi ek sanılıp kesilmesin (“cizre” → “cizr” hatası) */ const yer3 = (/nasil giderim$/.test(f) && !/['’]/.test(yer) ? (/[aeıioöuü]y[ae]$/i.test(yer.trim()) ? yer.trim().slice(0, -2) : yer.trim().replace(/([^aeıioöuü\s])[ae]$/i, '$1')) : yer2) || m[1]; /* “mardine nasıl giderim” → mardin */ open(mapsDir(yer3), '_blank'); return `🗺 “${yer3}” için rota haritada açıldı.`; }
    if (/^(nobetci eczane|nobetci eczaneler|en yakin eczane)$/.test(f)) { open(mapsQ('nöbetçi eczane Cizre'), '_blank'); return '💊 Nöbetçi eczaneler haritada açıldı.'; }
    if (/^klinik konumu (burasi|burada|bu)$/.test(f)) { setTimeout(async () => { const p = await myPos(); if (p) { S.set('klinik', p); bubble('ai', '📍 Klinik konumu kaydedildi; rota ve yol süresi artık buraya göre.'); } else bubble('ai', '⚠ Konum alınamadı (konum iznini aç).'); }, 10); return '📍 Konum alınıyor…'; }
    if (/^(otomatik rapor|acilis raporu|sabah raporu) (kapat|kapali)$/.test(f)) { S.set('oto', false); return 'Günün ilk açılışındaki otomatik rapor KAPALI. Açmak için “otomatik rapor aç”.'; }
    if (/^(otomatik rapor|acilis raporu|sabah raporu) (ac|acik)$/.test(f)) { S.set('oto', true); return 'Günün ilk açılışında kendiliğinden merhaba deyip raporu sesli vereceğim.'; }
    return _lc(t0);
  };
  window.jarvisGunaydin = { run, build, klinikYolu, _reset: () => S.set('gun', '') };
})();
