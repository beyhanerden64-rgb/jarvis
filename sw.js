'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-52.43';
const SHELL = ['./', 'app.js?v=52.43', 'plus.js?v=52.43', 'kaynak.js?v=52.43', 'hud.js?v=52.43', 'features.js?v=52.43', 'control.js?v=52.43', 'voices.js?v=52.43', 'social.js?v=52.43', 'agent.js?v=52.43', 'figure.js?v=52.43', 'sentinel.js?v=52.43', 'brain.js?v=52.43', 'pro.js?v=52.43', 'ultra.js?v=52.43', 'klinik.js?v=52.43', 'live.js?v=52.43', 'research.js?v=52.43', 'research2.js?v=52.43', 'markets.js?v=52.43', 'news.js?v=52.43', 'imagegen.js?v=52.43', 'visual.js?v=52.43', 'research3.js?v=52.43', 'klinik2.js?v=52.43', 'forecast.js?v=52.43', 'picks.js?v=52.43', 'expert.js?v=52.43', 'voice2.js?v=52.43', 'ultron.js?v=52.43', 'ultron-life.js?v=52.43', 'guardian.js?v=52.43', 'uretken.js?v=52.43', 'gunluk.js?v=52.43', 'pratik.js?v=52.43', 'izle.js?v=52.43', 'video.js?v=52.43', 'analiz.js?v=52.43', 'verim.js?v=52.43', 'ekler.js?v=52.43', 'ek26.js?v=52.43', 'ek27.js?v=52.43', 'ek28.js?v=52.43', 'ek29.js?v=52.43', 'yeni.js?v=52.43', 'entegre.js?v=52.43', 'yeni2.js?v=52.43', 'yeni3.js?v=52.43', 'kahin.js?v=52.43', 'proaktif.js?v=52.43', 'hizli.js?v=52.43', 'zeki.js?v=52.43', 'akil.js?v=52.43', 'deha.js?v=52.43', 'usta.js?v=52.43', 'bilim35.js?v=52.43', 'bilim.js?v=52.43', 'mimar.js?v=52.43', 'zihin.js?v=52.43', 'bilim2.js?v=52.43', 'karusel.js?v=52.43', 'oztest.js?v=52.43', 'irade.js?v=52.43', 'ek30.js?v=52.43', 'ek31.js?v=52.43', 'ek32.js?v=52.43', 'ek33.js?v=52.43', 'omega.js?v=52.43', 'gorev.js?v=52.43', 'algi.js?v=52.43', 'iletisim.js?v=52.43', 'cihaz.js?v=52.43', 'kesif.js?v=52.43', 'kasa.js?v=52.43', 'bagisiklik.js?v=52.43', 'insa.js?v=52.43', 'ustbilis.js?v=52.43', 'ongoru.js?v=52.43', 'cortex.js?v=52.43', 'chronos.js?v=52.43', 'evrim.js?v=52.43', 'aegis.js?v=52.43', 'hivemind.js?v=52.43', 'ruya.js?v=52.43', 'metabilis.js?v=52.43', 'nesil.js?v=52.43', 'yasam.js?v=52.43', 'kolay.js?v=52.43', 'ikiz.js?v=52.43', 'canli.js?v=52.43', 'benlik.js?v=52.43', 'orkestra.js?v=52.43', 'mucit.js?v=52.43', 'refleks.js?v=52.43', 'egemen.js?v=52.43', 'belge.js?v=52.43', 'platform.js?v=52.43', 'medya.js?v=52.43', 'zaman.js?v=52.43', 'komuta.js?v=52.43', 'bakim.js?v=52.43', 'otonomi.js?v=52.43', 'cekirdek.js?v=52.43', 'finans-core.js?v=52.43', 'finans.js?v=52.43', 'ustun.js?v=52.43', 'elsiz.js?v=52.43', 'hiper.js?v=52.43', 'nexus.js?v=52.43', 'harita.js?v=52.43', 'kure.js?v=52.43', 'beden.js?v=52.43', 'asistan.js?v=52.43', 'beden2.js?v=52.43', 'kontrol.js?v=52.43', 'claw.js?v=52.43', 'anatomi3d.js?v=52.43', 'gecit.js?v=52.43', 'ekip.js?v=52.43', 'piton.js?v=52.43', 'dunya.js?v=52.43', 'denetim.js?v=52.43', 'holoprism.js?v=52.43', 'gokyuzu.js?v=52.43', 'bilimhesap.js?v=52.43', 'odak.js?v=52.43', 'sade.js?v=52.43', 'sarki.js?v=52.43', 'eylem.js?v=52.43', 'anlam.js?v=52.43', 'py-isci.js', 'ikiz-boot.js?v=52.43', 'tamtarama.js?v=52.43', 'komutlar.js?v=52.43', 'kurtarma.js?v=52.43', 'niyet.js?v=52.43', 'ultron3d.js?v=52.43', 'beceri.js?v=52.43', 'soyleyis.js?v=52.43', 'butce.js?v=52.43', 'rehber.js?v=52.43', 'farkindalik.js?v=52.43', 'ruh.js?v=52.43', 'superzeka.js?v=52.43', 'gelecek.js?v=52.43', 'finans2.js?v=52.43', 'yerelses.js?v=52.43', 'sestrafik.js?v=52.43', 'run28.html', 'kum.js', 'voice-engine.js?v=52.43', 'audiohub.js?v=52.43', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=52.43', 'vad.js?v=52.43', 'denoise.js?v=52.43', 'gunaydin.js?v=52.43', 'pilot.js?v=52.43', 'gelisim.js?v=52.43', 'tani.js?v=52.43'];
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
  /* 52.43: YEREL TÜRKÇE SES dosyaları (zerre/…: model, sözlük, motor) — bir kez inince kalıcı önbellekte; İNTERNETSİZ de çalışır.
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
        copy.text().then(t => { if (t.includes('.js?v=52.43"')) caches.open(CACHE).then(c => c.put('./', new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))); }).catch(() => {});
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
