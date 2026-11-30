'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-40.1';
const SHELL = ['./', 'app.js?v=40.1', 'plus.js?v=40.1', 'kaynak.js?v=40.1', 'hud.js?v=40.1', 'features.js?v=40.1', 'control.js?v=40.1', 'voices.js?v=40.1', 'social.js?v=40.1', 'agent.js?v=40.1', 'figure.js?v=40.1', 'sentinel.js?v=40.1', 'brain.js?v=40.1', 'pro.js?v=40.1', 'ultra.js?v=40.1', 'klinik.js?v=40.1', 'live.js?v=40.1', 'research.js?v=40.1', 'research2.js?v=40.1', 'markets.js?v=40.1', 'news.js?v=40.1', 'imagegen.js?v=40.1', 'visual.js?v=40.1', 'research3.js?v=40.1', 'klinik2.js?v=40.1', 'forecast.js?v=40.1', 'picks.js?v=40.1', 'expert.js?v=40.1', 'voice2.js?v=40.1', 'ultron.js?v=40.1', 'ultron-life.js?v=40.1', 'guardian.js?v=40.1', 'uretken.js?v=40.1', 'gunluk.js?v=40.1', 'pratik.js?v=40.1', 'izle.js?v=40.1', 'video.js?v=40.1', 'analiz.js?v=40.1', 'verim.js?v=40.1', 'ekler.js?v=40.1', 'ek26.js?v=40.1', 'ek27.js?v=40.1', 'ek28.js?v=40.1', 'ek29.js?v=40.1', 'yeni.js?v=40.1', 'entegre.js?v=40.1', 'yeni2.js?v=40.1', 'yeni3.js?v=40.1', 'kahin.js?v=40.1', 'proaktif.js?v=40.1', 'hizli.js?v=40.1', 'zeki.js?v=40.1', 'akil.js?v=40.1', 'deha.js?v=40.1', 'usta.js?v=40.1', 'bilim35.js?v=40.1', 'bilim.js?v=40.1', 'mimar.js?v=40.1', 'zihin.js?v=40.1', 'bilim2.js?v=40.1', 'karusel.js?v=40.1', 'oztest.js?v=40.1', 'irade.js?v=40.1', 'ek30.js?v=40.1', 'ek31.js?v=40.1', 'ek32.js?v=40.1', 'ek33.js?v=40.1', 'omega.js?v=40.1', 'gorev.js?v=40.1', 'run28.html', 'kum.js', 'voice-engine.js?v=40.1', 'audiohub.js?v=40.1', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=40.1'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== 'saturn-share').map(k => caches.delete(k)))).then(() => self.clients.claim()));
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
    e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./', copy)); return r; }).catch(() => caches.match('./')));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request)));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(list => (list[0] ? list[0].focus() : self.clients.openWindow('./'))));
});
