'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-52.47';
const SHELL = ['./', 'app.js?v=52.47', 'plus.js?v=52.47', 'kaynak.js?v=52.47', 'hud.js?v=52.47', 'features.js?v=52.47', 'control.js?v=52.47', 'voices.js?v=52.47', 'social.js?v=52.47', 'agent.js?v=52.47', 'figure.js?v=52.47', 'sentinel.js?v=52.47', 'brain.js?v=52.47', 'pro.js?v=52.47', 'ultra.js?v=52.47', 'klinik.js?v=52.47', 'live.js?v=52.47', 'research.js?v=52.47', 'research2.js?v=52.47', 'markets.js?v=52.47', 'news.js?v=52.47', 'imagegen.js?v=52.47', 'visual.js?v=52.47', 'research3.js?v=52.47', 'klinik2.js?v=52.47', 'forecast.js?v=52.47', 'picks.js?v=52.47', 'expert.js?v=52.47', 'voice2.js?v=52.47', 'ultron.js?v=52.47', 'ultron-life.js?v=52.47', 'guardian.js?v=52.47', 'uretken.js?v=52.47', 'gunluk.js?v=52.47', 'pratik.js?v=52.47', 'izle.js?v=52.47', 'video.js?v=52.47', 'analiz.js?v=52.47', 'verim.js?v=52.47', 'ekler.js?v=52.47', 'ek26.js?v=52.47', 'ek27.js?v=52.47', 'ek28.js?v=52.47', 'ek29.js?v=52.47', 'yeni.js?v=52.47', 'entegre.js?v=52.47', 'yeni2.js?v=52.47', 'yeni3.js?v=52.47', 'kahin.js?v=52.47', 'proaktif.js?v=52.47', 'hizli.js?v=52.47', 'zeki.js?v=52.47', 'akil.js?v=52.47', 'deha.js?v=52.47', 'usta.js?v=52.47', 'bilim35.js?v=52.47', 'bilim.js?v=52.47', 'mimar.js?v=52.47', 'zihin.js?v=52.47', 'bilim2.js?v=52.47', 'karusel.js?v=52.47', 'oztest.js?v=52.47', 'irade.js?v=52.47', 'ek30.js?v=52.47', 'ek31.js?v=52.47', 'ek32.js?v=52.47', 'ek33.js?v=52.47', 'omega.js?v=52.47', 'gorev.js?v=52.47', 'algi.js?v=52.47', 'iletisim.js?v=52.47', 'cihaz.js?v=52.47', 'kesif.js?v=52.47', 'kasa.js?v=52.47', 'bagisiklik.js?v=52.47', 'insa.js?v=52.47', 'ustbilis.js?v=52.47', 'ongoru.js?v=52.47', 'cortex.js?v=52.47', 'chronos.js?v=52.47', 'evrim.js?v=52.47', 'aegis.js?v=52.47', 'hivemind.js?v=52.47', 'ruya.js?v=52.47', 'metabilis.js?v=52.47', 'nesil.js?v=52.47', 'yasam.js?v=52.47', 'kolay.js?v=52.47', 'ikiz.js?v=52.47', 'canli.js?v=52.47', 'benlik.js?v=52.47', 'orkestra.js?v=52.47', 'mucit.js?v=52.47', 'refleks.js?v=52.47', 'egemen.js?v=52.47', 'belge.js?v=52.47', 'platform.js?v=52.47', 'medya.js?v=52.47', 'zaman.js?v=52.47', 'komuta.js?v=52.47', 'bakim.js?v=52.47', 'otonomi.js?v=52.47', 'cekirdek.js?v=52.47', 'finans-core.js?v=52.47', 'finans.js?v=52.47', 'ustun.js?v=52.47', 'elsiz.js?v=52.47', 'hiper.js?v=52.47', 'nexus.js?v=52.47', 'harita.js?v=52.47', 'kure.js?v=52.47', 'beden.js?v=52.47', 'asistan.js?v=52.47', 'beden2.js?v=52.47', 'kontrol.js?v=52.47', 'claw.js?v=52.47', 'anatomi3d.js?v=52.47', 'gecit.js?v=52.47', 'ekip.js?v=52.47', 'piton.js?v=52.47', 'dunya.js?v=52.47', 'denetim.js?v=52.47', 'holoprism.js?v=52.47', 'gokyuzu.js?v=52.47', 'bilimhesap.js?v=52.47', 'odak.js?v=52.47', 'sade.js?v=52.47', 'sarki.js?v=52.47', 'eylem.js?v=52.47', 'anlam.js?v=52.47', 'py-isci.js', 'ikiz-boot.js?v=52.47', 'tamtarama.js?v=52.47', 'komutlar.js?v=52.47', 'kurtarma.js?v=52.47', 'niyet.js?v=52.47', 'ultron3d.js?v=52.47', 'beceri.js?v=52.47', 'soyleyis.js?v=52.47', 'butce.js?v=52.47', 'rehber.js?v=52.47', 'farkindalik.js?v=52.47', 'ruh.js?v=52.47', 'superzeka.js?v=52.47', 'gelecek.js?v=52.47', 'finans2.js?v=52.47', 'yerelses.js?v=52.47', 'sestrafik.js?v=52.47', 'run28.html', 'kum.js', 'voice-engine.js?v=52.47', 'audiohub.js?v=52.47', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=52.47', 'vad.js?v=52.47', 'denoise.js?v=52.47', 'ondevice.js?v=52.47', 'gunaydin.js?v=52.47', 'pilot.js?v=52.47', 'gelisim.js?v=52.47', 'tani.js?v=52.47', 'gozcu.js?v=52.47', 'yetenek.js?v=52.47'];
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
  /* 52.47: YEREL TÜRKÇE SES dosyaları (zerre/…: model, sözlük, motor) — bir kez inince kalıcı önbellekte; İNTERNETSİZ de çalışır.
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
        copy.text().then(t => { if (t.includes('.js?v=52.47"')) caches.open(CACHE).then(c => c.put('./', new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))); }).catch(() => {});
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
