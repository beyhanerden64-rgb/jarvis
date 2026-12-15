'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-52.51';
const SHELL = ['./', 'app.js?v=52.51', 'plus.js?v=52.51', 'kaynak.js?v=52.51', 'hud.js?v=52.51', 'features.js?v=52.51', 'control.js?v=52.51', 'voices.js?v=52.51', 'social.js?v=52.51', 'agent.js?v=52.51', 'figure.js?v=52.51', 'sentinel.js?v=52.51', 'brain.js?v=52.51', 'pro.js?v=52.51', 'ultra.js?v=52.51', 'klinik.js?v=52.51', 'live.js?v=52.51', 'research.js?v=52.51', 'research2.js?v=52.51', 'markets.js?v=52.51', 'news.js?v=52.51', 'imagegen.js?v=52.51', 'visual.js?v=52.51', 'research3.js?v=52.51', 'klinik2.js?v=52.51', 'forecast.js?v=52.51', 'picks.js?v=52.51', 'expert.js?v=52.51', 'voice2.js?v=52.51', 'ultron.js?v=52.51', 'ultron-life.js?v=52.51', 'guardian.js?v=52.51', 'uretken.js?v=52.51', 'gunluk.js?v=52.51', 'pratik.js?v=52.51', 'izle.js?v=52.51', 'video.js?v=52.51', 'analiz.js?v=52.51', 'verim.js?v=52.51', 'ekler.js?v=52.51', 'ek26.js?v=52.51', 'ek27.js?v=52.51', 'ek28.js?v=52.51', 'ek29.js?v=52.51', 'yeni.js?v=52.51', 'entegre.js?v=52.51', 'yeni2.js?v=52.51', 'yeni3.js?v=52.51', 'kahin.js?v=52.51', 'proaktif.js?v=52.51', 'hizli.js?v=52.51', 'zeki.js?v=52.51', 'akil.js?v=52.51', 'deha.js?v=52.51', 'usta.js?v=52.51', 'bilim35.js?v=52.51', 'bilim.js?v=52.51', 'mimar.js?v=52.51', 'zihin.js?v=52.51', 'bilim2.js?v=52.51', 'karusel.js?v=52.51', 'oztest.js?v=52.51', 'irade.js?v=52.51', 'ek30.js?v=52.51', 'ek31.js?v=52.51', 'ek32.js?v=52.51', 'ek33.js?v=52.51', 'omega.js?v=52.51', 'gorev.js?v=52.51', 'algi.js?v=52.51', 'iletisim.js?v=52.51', 'cihaz.js?v=52.51', 'kesif.js?v=52.51', 'kasa.js?v=52.51', 'bagisiklik.js?v=52.51', 'insa.js?v=52.51', 'ustbilis.js?v=52.51', 'ongoru.js?v=52.51', 'cortex.js?v=52.51', 'chronos.js?v=52.51', 'evrim.js?v=52.51', 'aegis.js?v=52.51', 'hivemind.js?v=52.51', 'ruya.js?v=52.51', 'metabilis.js?v=52.51', 'nesil.js?v=52.51', 'yasam.js?v=52.51', 'kolay.js?v=52.51', 'ikiz.js?v=52.51', 'canli.js?v=52.51', 'benlik.js?v=52.51', 'orkestra.js?v=52.51', 'mucit.js?v=52.51', 'refleks.js?v=52.51', 'egemen.js?v=52.51', 'belge.js?v=52.51', 'platform.js?v=52.51', 'medya.js?v=52.51', 'zaman.js?v=52.51', 'komuta.js?v=52.51', 'bakim.js?v=52.51', 'otonomi.js?v=52.51', 'cekirdek.js?v=52.51', 'finans-core.js?v=52.51', 'finans.js?v=52.51', 'ustun.js?v=52.51', 'elsiz.js?v=52.51', 'hiper.js?v=52.51', 'nexus.js?v=52.51', 'harita.js?v=52.51', 'kure.js?v=52.51', 'beden.js?v=52.51', 'asistan.js?v=52.51', 'beden2.js?v=52.51', 'kontrol.js?v=52.51', 'claw.js?v=52.51', 'anatomi3d.js?v=52.51', 'gecit.js?v=52.51', 'ekip.js?v=52.51', 'piton.js?v=52.51', 'dunya.js?v=52.51', 'denetim.js?v=52.51', 'holoprism.js?v=52.51', 'gokyuzu.js?v=52.51', 'bilimhesap.js?v=52.51', 'odak.js?v=52.51', 'sade.js?v=52.51', 'sarki.js?v=52.51', 'eylem.js?v=52.51', 'anlam.js?v=52.51', 'py-isci.js', 'ikiz-boot.js?v=52.51', 'tamtarama.js?v=52.51', 'komutlar.js?v=52.51', 'kurtarma.js?v=52.51', 'niyet.js?v=52.51', 'ultron3d.js?v=52.51', 'beceri.js?v=52.51', 'soyleyis.js?v=52.51', 'butce.js?v=52.51', 'rehber.js?v=52.51', 'farkindalik.js?v=52.51', 'ruh.js?v=52.51', 'superzeka.js?v=52.51', 'gelecek.js?v=52.51', 'finans2.js?v=52.51', 'yerelses.js?v=52.51', 'sestrafik.js?v=52.51', 'run28.html', 'kum.js', 'voice-engine.js?v=52.51', 'audiohub.js?v=52.51', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=52.51', 'vad.js?v=52.51', 'denoise.js?v=52.51', 'ondevice.js?v=52.51', 'gunaydin.js?v=52.51', 'pilot.js?v=52.51', 'gelisim.js?v=52.51', 'tani.js?v=52.51', 'gozcu.js?v=52.51', 'yetenek.js?v=52.51', 'sesagi.js?v=52.51', 'telefon.js?v=52.51', 'otoacilis.js?v=52.51'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
// Kararlı sürüme dönüş (madde 50): bir önceki sürümün dosyaları telefonda SAKLANIR. Yeni sürüm sağlık kontrolünden kalırsa
// uygulama SW'ye “sabitle” der → sayfa ve dosyalar önceki sürümün önbelleğinden gelir. Yeni bir sürüm yüklenince sabitleme kalkar; 3 gün sonra da kendiliğinden kalkar.
const META = 'saturn-meta';
const metaGet = async k => { try { const r = await (await caches.open(META)).match('./__meta/' + k); return r ? await r.json() : null; } catch { return null; } };
const metaSet = async (k, v) => { const c = await caches.open(META); if (v == null) await c.delete('./__meta/' + k); else await c.put('./__meta/' + k, new Response(JSON.stringify(v), { headers: { 'Content-Type': 'application/json' } })); };
const verOf = k => k.replace('jarvis-app-', '');
const vnum = v => verOf(v).split('.').map(Number).reduce((a, x, i) => a + (x || 0) / 1000 ** i, 0);
let PIN; // undefined: henüz okunmadı
const pinNow = async () => { if (PIN === undefined) { const p = await metaGet('pin'); PIN = p && Date.now() - p.t < 3 * 864e5 && await caches.has(p.cache) ? p.cache : null; } return PIN; };
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys(), cur = await metaGet('cur');
    let prev = cur && cur !== CACHE ? cur : await metaGet('prev');
    if (!prev || prev === CACHE || !keys.includes(prev)) prev = keys.filter(k => k.startsWith('jarvis-app-') && k !== CACHE).sort((a, b) => vnum(b) - vnum(a))[0] || null;
    await metaSet('cur', CACHE); await metaSet('prev', prev); await metaSet('pin', null); PIN = null;
    await Promise.all(keys.filter(k => k.startsWith('jarvis-app-') && k !== CACHE && k !== prev).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('message', e => {
  const d = e.data || {}, port = e.ports && e.ports[0], reply = x => { try { port && port.postMessage(x); } catch {} };
  if (d.type === 'surum') e.waitUntil((async () => { const prev = await metaGet('prev'); reply({ cur: verOf(CACHE), prev: prev && await caches.has(prev) ? verOf(prev) : null, pin: (await pinNow()) ? verOf(PIN) : null }); })());
  if (d.type === 'sabitle') e.waitUntil((async () => {
    const prev = await metaGet('prev');
    if (!prev || !(await caches.has(prev))) return reply({ ok: false, why: 'önceki sürüm bu cihazda saklı değil' });
    const r = await (await caches.open(prev)).match('./');
    if (!r || !(await r.text()).includes('.js?v=' + verOf(prev) + '"')) return reply({ ok: false, why: 'önceki sürümün sayfası eksik' });
    await metaSet('pin', { cache: prev, t: Date.now(), why: String(d.why || '').slice(0, 200) }); PIN = prev; reply({ ok: true, to: verOf(prev) });
  })());
  if (d.type === 'coz') e.waitUntil((async () => { await metaSet('pin', null); PIN = null; reply({ ok: true, cur: verOf(CACHE) }); })());
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  /* 52.51: YEREL TÜRKÇE SES dosyaları (zerre/…: model, sözlük, motor) — bir kez inince kalıcı önbellekte; İNTERNETSİZ de çalışır.
     Sürüm değişiminde silinmez (ayrı önbellek); önce önbellek, arka planda güncelleme. */
  if (e.request.method === 'GET' && url.origin === location.origin && /\/(zerre|vad)\//.test(url.pathname)) {
    e.respondWith((async () => {
      const c = await caches.open('saturn-zerre-files'), key = url.pathname, hit = await c.match(key);
      const net = fetch(e.request).then(r => { if (r.ok && r.status === 200) c.put(key, r.clone()).catch(() => {}); return r; }).catch(() => null);
      if (hit) { e.waitUntil(net); return hit; }
      return (await net) || new Response('', { status: 504 });
    })());
    return;
  }
  // “Paylaş → SATÜRN”: Android paylaşım menüsünden gelen metin/link/dosya önbelleğe yazılır, uygulama ?share=1 ile açılır
  if (e.request.method === 'POST' && url.origin === location.origin && url.pathname.endsWith('/share-target')) {
    e.respondWith((async () => {
      try {
        const f = await e.request.formData(), c = await caches.open('saturn-share');
        for (const k of await c.keys()) await c.delete(k);
        const meta = { title: String(f.get('title') || ''), text: String(f.get('text') || ''), url: String(f.get('url') || ''), t: Date.now(), files: [] };
        let i = 0;
        for (const file of f.getAll('files')) {
          if (!file || typeof file === 'string' || !file.size || file.size > 25e6 || i >= 10) continue;
          const k = 'f' + i++;
          await c.put('./__share/' + k, new Response(file, { headers: { 'Content-Type': file.type || 'application/octet-stream', 'X-Name': encodeURIComponent(file.name || k) } }));
          meta.files.push(k);
        }
        await c.put('./__share/meta', new Response(JSON.stringify(meta), { headers: { 'Content-Type': 'application/json' } }));
      } catch {}
      return Response.redirect(new URL('./?share=1', self.registration.scope).href, 303);
    })());
    return;
  }
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/api/')) return;
  if (e.request.mode === 'navigate') {
    e.respondWith((async () => {
      if (url.searchParams.get('surum') === 'son') { await metaSet('pin', null); PIN = null; }
      const pin = await pinNow();
      if (pin) { const hit = await (await caches.open(pin)).match('./'); if (hit) return hit; }
      try {
        const r = await fetch(e.request), copy = r.clone();
        // yalnız BU sürümün sayfası bu sürümün önbelleğine yazılır (yeni sürüm sayfası eski önbelleği kirletmesin)
        copy.text().then(t => { if (t.includes('.js?v=52.51"')) caches.open(CACHE).then(c => c.put('./', new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))); }).catch(() => {});
        return r;
      } catch { return (await (await caches.open(CACHE)).match('./')) || (await caches.match('./')) || Response.error(); }
    })());
    return;
  }
  e.respondWith((async () => {
    const pin = await pinNow();
    if (pin) { const hit = await (await caches.open(pin)).match(e.request); if (hit) return hit; }
    return (await (await caches.open(CACHE)).match(e.request)) || fetch(e.request);
  })());
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(list => (list[0] ? list[0].focus() : self.clients.openWindow('./'))));
});
