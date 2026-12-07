'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-49.5';
const SHELL = ['./', 'app.js?v=49.5', 'plus.js?v=49.5', 'kaynak.js?v=49.5', 'hud.js?v=49.5', 'features.js?v=49.5', 'control.js?v=49.5', 'voices.js?v=49.5', 'social.js?v=49.5', 'agent.js?v=49.5', 'figure.js?v=49.5', 'sentinel.js?v=49.5', 'brain.js?v=49.5', 'pro.js?v=49.5', 'ultra.js?v=49.5', 'klinik.js?v=49.5', 'live.js?v=49.5', 'research.js?v=49.5', 'research2.js?v=49.5', 'markets.js?v=49.5', 'news.js?v=49.5', 'imagegen.js?v=49.5', 'visual.js?v=49.5', 'research3.js?v=49.5', 'klinik2.js?v=49.5', 'forecast.js?v=49.5', 'picks.js?v=49.5', 'expert.js?v=49.5', 'voice2.js?v=49.5', 'ultron.js?v=49.5', 'ultron-life.js?v=49.5', 'guardian.js?v=49.5', 'uretken.js?v=49.5', 'gunluk.js?v=49.5', 'pratik.js?v=49.5', 'izle.js?v=49.5', 'video.js?v=49.5', 'analiz.js?v=49.5', 'verim.js?v=49.5', 'ekler.js?v=49.5', 'ek26.js?v=49.5', 'ek27.js?v=49.5', 'ek28.js?v=49.5', 'ek29.js?v=49.5', 'yeni.js?v=49.5', 'entegre.js?v=49.5', 'yeni2.js?v=49.5', 'yeni3.js?v=49.5', 'kahin.js?v=49.5', 'proaktif.js?v=49.5', 'hizli.js?v=49.5', 'zeki.js?v=49.5', 'akil.js?v=49.5', 'deha.js?v=49.5', 'usta.js?v=49.5', 'bilim35.js?v=49.5', 'bilim.js?v=49.5', 'mimar.js?v=49.5', 'zihin.js?v=49.5', 'bilim2.js?v=49.5', 'karusel.js?v=49.5', 'oztest.js?v=49.5', 'irade.js?v=49.5', 'ek30.js?v=49.5', 'ek31.js?v=49.5', 'ek32.js?v=49.5', 'ek33.js?v=49.5', 'omega.js?v=49.5', 'gorev.js?v=49.5', 'algi.js?v=49.5', 'iletisim.js?v=49.5', 'cihaz.js?v=49.5', 'kesif.js?v=49.5', 'kasa.js?v=49.5', 'bagisiklik.js?v=49.5', 'insa.js?v=49.5', 'ustbilis.js?v=49.5', 'ongoru.js?v=49.5', 'cortex.js?v=49.5', 'chronos.js?v=49.5', 'evrim.js?v=49.5', 'aegis.js?v=49.5', 'hivemind.js?v=49.5', 'ruya.js?v=49.5', 'metabilis.js?v=49.5', 'nesil.js?v=49.5', 'yasam.js?v=49.5', 'kolay.js?v=49.5', 'ikiz.js?v=49.5', 'canli.js?v=49.5', 'benlik.js?v=49.5', 'orkestra.js?v=49.5', 'mucit.js?v=49.5', 'refleks.js?v=49.5', 'egemen.js?v=49.5', 'belge.js?v=49.5', 'platform.js?v=49.5', 'medya.js?v=49.5', 'zaman.js?v=49.5', 'komuta.js?v=49.5', 'bakim.js?v=49.5', 'otonomi.js?v=49.5', 'cekirdek.js?v=49.5', 'finans-core.js?v=49.5', 'finans.js?v=49.5', 'ustun.js?v=49.5', 'elsiz.js?v=49.5', 'hiper.js?v=49.5', 'nexus.js?v=49.5', 'harita.js?v=49.5', 'kure.js?v=49.5', 'beden.js?v=49.5', 'ikiz-boot.js?v=49.5', 'tamtarama.js?v=49.5', 'komutlar.js?v=49.5', 'kurtarma.js?v=49.5', 'run28.html', 'kum.js', 'voice-engine.js?v=49.5', 'audiohub.js?v=49.5', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=49.5'];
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
        copy.text().then(t => { if (t.includes('.js?v=49.5"')) caches.open(CACHE).then(c => c.put('./', new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))); }).catch(() => {});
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
