'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-40.3';
const SHELL = ['./', 'app.js?v=40.3', 'plus.js?v=40.3', 'kaynak.js?v=40.3', 'hud.js?v=40.3', 'features.js?v=40.3', 'control.js?v=40.3', 'voices.js?v=40.3', 'social.js?v=40.3', 'agent.js?v=40.3', 'figure.js?v=40.3', 'sentinel.js?v=40.3', 'brain.js?v=40.3', 'pro.js?v=40.3', 'ultra.js?v=40.3', 'klinik.js?v=40.3', 'live.js?v=40.3', 'research.js?v=40.3', 'research2.js?v=40.3', 'markets.js?v=40.3', 'news.js?v=40.3', 'imagegen.js?v=40.3', 'visual.js?v=40.3', 'research3.js?v=40.3', 'klinik2.js?v=40.3', 'forecast.js?v=40.3', 'picks.js?v=40.3', 'expert.js?v=40.3', 'voice2.js?v=40.3', 'ultron.js?v=40.3', 'ultron-life.js?v=40.3', 'guardian.js?v=40.3', 'uretken.js?v=40.3', 'gunluk.js?v=40.3', 'pratik.js?v=40.3', 'izle.js?v=40.3', 'video.js?v=40.3', 'analiz.js?v=40.3', 'verim.js?v=40.3', 'ekler.js?v=40.3', 'ek26.js?v=40.3', 'ek27.js?v=40.3', 'ek28.js?v=40.3', 'ek29.js?v=40.3', 'yeni.js?v=40.3', 'entegre.js?v=40.3', 'yeni2.js?v=40.3', 'yeni3.js?v=40.3', 'kahin.js?v=40.3', 'proaktif.js?v=40.3', 'hizli.js?v=40.3', 'zeki.js?v=40.3', 'akil.js?v=40.3', 'deha.js?v=40.3', 'usta.js?v=40.3', 'bilim35.js?v=40.3', 'bilim.js?v=40.3', 'mimar.js?v=40.3', 'zihin.js?v=40.3', 'bilim2.js?v=40.3', 'karusel.js?v=40.3', 'oztest.js?v=40.3', 'irade.js?v=40.3', 'ek30.js?v=40.3', 'ek31.js?v=40.3', 'ek32.js?v=40.3', 'ek33.js?v=40.3', 'omega.js?v=40.3', 'gorev.js?v=40.3', 'run28.html', 'kum.js', 'voice-engine.js?v=40.3', 'audiohub.js?v=40.3', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=40.3'];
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
