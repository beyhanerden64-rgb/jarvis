'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-57.4.0';
const SHELL = ['./', 'icon-maskable.png', 'komut-kaydi-ozet.json', 'gok/gokyuzu.json', 'app.js?v=57.4.0', 'plus.js?v=57.4.0', 'kaynak.js?v=57.4.0', 'hud.js?v=57.4.0', 'features.js?v=57.4.0', 'control.js?v=57.4.0', 'voices.js?v=57.4.0', 'social.js?v=57.4.0', 'agent.js?v=57.4.0', 'figure.js?v=57.4.0', 'sentinel.js?v=57.4.0', 'brain.js?v=57.4.0', 'cumle.js?v=57.4.0', 'pro.js?v=57.4.0', 'ultra.js?v=57.4.0', 'klinik.js?v=57.4.0', 'live.js?v=57.4.0', 'research.js?v=57.4.0', 'research2.js?v=57.4.0', 'markets.js?v=57.4.0', 'news.js?v=57.4.0', 'imagegen.js?v=57.4.0', 'visual.js?v=57.4.0', 'research3.js?v=57.4.0', 'klinik2.js?v=57.4.0', 'forecast.js?v=57.4.0', 'picks.js?v=57.4.0', 'expert.js?v=57.4.0', 'voice2.js?v=57.4.0', 'ultron.js?v=57.4.0', 'ultron-life.js?v=57.4.0', 'guardian.js?v=57.4.0', 'uretken.js?v=57.4.0', 'gunluk.js?v=57.4.0', 'pratik.js?v=57.4.0', 'izle.js?v=57.4.0', 'video.js?v=57.4.0', 'analiz.js?v=57.4.0', 'verim.js?v=57.4.0', 'ekler.js?v=57.4.0', 'ek26.js?v=57.4.0', 'ek27.js?v=57.4.0', 'ek28.js?v=57.4.0', 'ek29.js?v=57.4.0', 'yeni.js?v=57.4.0', 'entegre.js?v=57.4.0', 'yeni2.js?v=57.4.0', 'yeni3.js?v=57.4.0', 'kahin.js?v=57.4.0', 'proaktif.js?v=57.4.0', 'hizli.js?v=57.4.0', 'zeki.js?v=57.4.0', 'akil.js?v=57.4.0', 'deha.js?v=57.4.0', 'usta.js?v=57.4.0', 'bilim35.js?v=57.4.0', 'bilim.js?v=57.4.0', 'mimar.js?v=57.4.0', 'zihin.js?v=57.4.0', 'bilim2.js?v=57.4.0', 'karusel.js?v=57.4.0', 'oztest.js?v=57.4.0', 'irade.js?v=57.4.0', 'ek30.js?v=57.4.0', 'ek31.js?v=57.4.0', 'ek32.js?v=57.4.0', 'ek33.js?v=57.4.0', 'omega.js?v=57.4.0', 'gorev.js?v=57.4.0', 'algi.js?v=57.4.0', 'iletisim.js?v=57.4.0', 'cihaz.js?v=57.4.0', 'kesif.js?v=57.4.0', 'kasa.js?v=57.4.0', 'bagisiklik.js?v=57.4.0', 'insa.js?v=57.4.0', 'ustbilis.js?v=57.4.0', 'ongoru.js?v=57.4.0', 'cortex.js?v=57.4.0', 'chronos.js?v=57.4.0', 'evrim.js?v=57.4.0', 'aegis.js?v=57.4.0', 'hivemind.js?v=57.4.0', 'ruya.js?v=57.4.0', 'metabilis.js?v=57.4.0', 'nesil.js?v=57.4.0', 'yasam.js?v=57.4.0', 'kolay.js?v=57.4.0', 'ikiz.js?v=57.4.0', 'canli.js?v=57.4.0', 'benlik.js?v=57.4.0', 'orkestra.js?v=57.4.0', 'mucit.js?v=57.4.0', 'refleks.js?v=57.4.0', 'egemen.js?v=57.4.0', 'belge.js?v=57.4.0', 'platform.js?v=57.4.0', 'medya.js?v=57.4.0', 'zaman.js?v=57.4.0', 'komuta.js?v=57.4.0', 'bakim.js?v=57.4.0', 'otonomi.js?v=57.4.0', 'cekirdek.js?v=57.4.0', 'finans-core.js?v=57.4.0', 'finans.js?v=57.4.0', 'ustun.js?v=57.4.0', 'elsiz.js?v=57.4.0', 'hiper.js?v=57.4.0', 'nexus.js?v=57.4.0', 'harita.js?v=57.4.0', 'kure.js?v=57.4.0', 'beden.js?v=57.4.0', 'asistan.js?v=57.4.0', 'beden2.js?v=57.4.0', 'kontrol.js?v=57.4.0', 'claw.js?v=57.4.0', 'anatomi3d.js?v=57.4.0', 'gecit.js?v=57.4.0', 'ekip.js?v=57.4.0', 'piton.js?v=57.4.0', 'dunya.js?v=57.4.0', 'denetim.js?v=57.4.0', 'holoprism.js?v=57.4.0', 'radyoloji.js?v=57.4.0', 'anatomi-pro.js?v=57.4.0', 'anatomi-eklem.js?v=57.4.0', 'anatomi-deger.js?v=57.4.0', 'uzman.js?v=57.4.0', 'gokyuzu.js?v=57.4.0', 'bilimhesap.js?v=57.4.0', 'odak.js?v=57.4.0', 'sade.js?v=57.4.0', 'sarki.js?v=57.4.0', 'eylem.js?v=57.4.0', 'anlam.js?v=57.4.0', 'py-isci.js', 'guvenlik.js?v=57.4.0', 'ikiz-boot.js?v=57.4.0', 'tamtarama.js?v=57.4.0', 'komutlar.js?v=57.4.0', 'kurtarma.js?v=57.4.0', 'niyet.js?v=57.4.0', 'ultron3d.js?v=57.4.0', 'beceri.js?v=57.4.0', 'soyleyis.js?v=57.4.0', 'butce.js?v=57.4.0', 'rehber.js?v=57.4.0', 'farkindalik.js?v=57.4.0', 'ruh.js?v=57.4.0', 'superzeka.js?v=57.4.0', 'gelecek.js?v=57.4.0', 'finans2.js?v=57.4.0', 'yerelses.js?v=57.4.0', 'sestrafik.js?v=57.4.0', 'run28.html', 'kum.js', 'voice-engine.js?v=57.4.0', 'audiohub.js?v=57.4.0', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=57.4.0', 'vad.js?v=57.4.0', 'denoise.js?v=57.4.0', 'ondevice.js?v=57.4.0', 'gunaydin.js?v=57.4.0', 'pilot.js?v=57.4.0', 'gelisim.js?v=57.4.0', 'tani.js?v=57.4.0', 'gozcu.js?v=57.4.0', 'yetenek.js?v=57.4.0', 'sesagi.js?v=57.4.0', 'telefon.js?v=57.4.0', 'otoacilis.js?v=57.4.0', 'karsilama.js?v=57.4.0', 'teklif.js?v=57.4.0', 'otocekirdek.js?v=57.4.0', 'sohbet.js?v=57.4.0', 'entegrasyon.js?v=57.4.0', 'kesin.js?v=57.4.0', 'gundelik.js?v=57.4.0', 'internet.js?v=57.4.0', 'sayfa.html', 'rota.js?v=57.4.0', 'rotalar.js?v=57.4.0', 'sorun.js?v=57.4.0', 'renk.js?v=57.4.0', 'sekil.js?v=57.4.0', 'kesif573.js?v=57.4.0', 'arkaplan.js?v=57.4.0', 'sahneler.js?v=57.4.0', 'dogruis.js?v=57.4.0', 'pencere.js?v=57.4.0', 'operasyon.js?v=57.4.0', 'tanrigozu.js?v=57.4.0', 'sinema.js?v=57.4.0', 'istek.js?v=57.4.0', 'yonet.js?v=57.4.0', 'iz.js?v=57.4.0', 'merkez.js?v=57.4.0', 'pusula.js?v=57.4.0', 'desk.js?v=57.4.0'];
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
  /* 52.56.3: YEREL TÜRKÇE SES dosyaları (zerre/…: model, sözlük, motor) — bir kez inince kalıcı önbellekte; İNTERNETSİZ de çalışır.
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
  if (e.request.mode === 'navigate' && !url.pathname.endsWith('/sayfa.html')) {
    e.respondWith((async () => {
      if (url.searchParams.get('surum') === 'son') { await metaSet('pin', null); PIN = null; }
      const pin = await pinNow();
      if (pin) { const hit = await (await caches.open(pin)).match('./'); if (hit) return hit; }
      try {
        const r = await fetch(e.request), copy = r.clone();
        // yalnız BU sürümün sayfası bu sürümün önbelleğine yazılır (yeni sürüm sayfası eski önbelleği kirletmesin)
        copy.text().then(t => { if (t.includes('.js?v=57.4.0"')) caches.open(CACHE).then(c => c.put('./', new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))); }).catch(() => {});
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
