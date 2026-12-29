'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-57.6.5';
const SHELL = ['./', 'anatomi/three-r187.core.min.js', 'anatomi/three-r187.module.min.js', 'anatomi/anatomi.json', 'anatomi/anatomi.bin', 'icon-maskable.png', 'komut-kaydi-ozet.json', 'gok/gokyuzu.json', 'app.js?v=57.6.5', 'plus.js?v=57.6.5', 'kaynak.js?v=57.6.5', 'hud.js?v=57.6.5', 'features.js?v=57.6.5', 'control.js?v=57.6.5', 'voices.js?v=57.6.5', 'social.js?v=57.6.5', 'agent.js?v=57.6.5', 'figure.js?v=57.6.5', 'sentinel.js?v=57.6.5', 'brain.js?v=57.6.5', 'cumle.js?v=57.6.5', 'pro.js?v=57.6.5', 'ultra.js?v=57.6.5', 'klinik.js?v=57.6.5', 'live.js?v=57.6.5', 'research.js?v=57.6.5', 'research2.js?v=57.6.5', 'markets.js?v=57.6.5', 'news.js?v=57.6.5', 'imagegen.js?v=57.6.5', 'visual.js?v=57.6.5', 'research3.js?v=57.6.5', 'klinik2.js?v=57.6.5', 'forecast.js?v=57.6.5', 'picks.js?v=57.6.5', 'expert.js?v=57.6.5', 'voice2.js?v=57.6.5', 'ultron.js?v=57.6.5', 'ultron-life.js?v=57.6.5', 'guardian.js?v=57.6.5', 'uretken.js?v=57.6.5', 'gunluk.js?v=57.6.5', 'pratik.js?v=57.6.5', 'izle.js?v=57.6.5', 'video.js?v=57.6.5', 'analiz.js?v=57.6.5', 'verim.js?v=57.6.5', 'ekler.js?v=57.6.5', 'ek26.js?v=57.6.5', 'ek27.js?v=57.6.5', 'ek28.js?v=57.6.5', 'ek29.js?v=57.6.5', 'yeni.js?v=57.6.5', 'entegre.js?v=57.6.5', 'yeni2.js?v=57.6.5', 'yeni3.js?v=57.6.5', 'kahin.js?v=57.6.5', 'proaktif.js?v=57.6.5', 'hizli.js?v=57.6.5', 'zeki.js?v=57.6.5', 'akil.js?v=57.6.5', 'deha.js?v=57.6.5', 'usta.js?v=57.6.5', 'bilim35.js?v=57.6.5', 'bilim.js?v=57.6.5', 'mimar.js?v=57.6.5', 'zihin.js?v=57.6.5', 'bilim2.js?v=57.6.5', 'karusel.js?v=57.6.5', 'oztest.js?v=57.6.5', 'irade.js?v=57.6.5', 'ek30.js?v=57.6.5', 'ek31.js?v=57.6.5', 'ek32.js?v=57.6.5', 'ek33.js?v=57.6.5', 'omega.js?v=57.6.5', 'gorev.js?v=57.6.5', 'algi.js?v=57.6.5', 'iletisim.js?v=57.6.5', 'cihaz.js?v=57.6.5', 'kesif.js?v=57.6.5', 'kasa.js?v=57.6.5', 'bagisiklik.js?v=57.6.5', 'insa.js?v=57.6.5', 'ustbilis.js?v=57.6.5', 'ongoru.js?v=57.6.5', 'cortex.js?v=57.6.5', 'chronos.js?v=57.6.5', 'evrim.js?v=57.6.5', 'aegis.js?v=57.6.5', 'hivemind.js?v=57.6.5', 'ruya.js?v=57.6.5', 'metabilis.js?v=57.6.5', 'nesil.js?v=57.6.5', 'yasam.js?v=57.6.5', 'kolay.js?v=57.6.5', 'ikiz.js?v=57.6.5', 'canli.js?v=57.6.5', 'benlik.js?v=57.6.5', 'orkestra.js?v=57.6.5', 'mucit.js?v=57.6.5', 'refleks.js?v=57.6.5', 'egemen.js?v=57.6.5', 'belge.js?v=57.6.5', 'platform.js?v=57.6.5', 'medya.js?v=57.6.5', 'zaman.js?v=57.6.5', 'komuta.js?v=57.6.5', 'bakim.js?v=57.6.5', 'otonomi.js?v=57.6.5', 'cekirdek.js?v=57.6.5', 'finans-core.js?v=57.6.5', 'finans.js?v=57.6.5', 'ustun.js?v=57.6.5', 'elsiz.js?v=57.6.5', 'hiper.js?v=57.6.5', 'nexus.js?v=57.6.5', 'harita.js?v=57.6.5', 'kure.js?v=57.6.5', 'beden.js?v=57.6.5', 'asistan.js?v=57.6.5', 'beden2.js?v=57.6.5', 'kontrol.js?v=57.6.5', 'claw.js?v=57.6.5', 'anatomi3d.js?v=57.6.5', 'gecit.js?v=57.6.5', 'ekip.js?v=57.6.5', 'piton.js?v=57.6.5', 'dunya.js?v=57.6.5', 'denetim.js?v=57.6.5', 'holoprism.js?v=57.6.5', 'radyoloji.js?v=57.6.5', 'anatomi-pro.js?v=57.6.5', 'anatomi-eklem.js?v=57.6.5', 'anatomi-deger.js?v=57.6.5', 'uzman.js?v=57.6.5', 'gokyuzu.js?v=57.6.5', 'bilimhesap.js?v=57.6.5', 'odak.js?v=57.6.5', 'sade.js?v=57.6.5', 'sarki.js?v=57.6.5', 'eylem.js?v=57.6.5', 'anlam.js?v=57.6.5', 'py-isci.js', 'guvenlik.js?v=57.6.5', 'ikiz-boot.js?v=57.6.5', 'tamtarama.js?v=57.6.5', 'komutlar.js?v=57.6.5', 'kurtarma.js?v=57.6.5', 'niyet.js?v=57.6.5', 'ultron3d.js?v=57.6.5', 'beceri.js?v=57.6.5', 'soyleyis.js?v=57.6.5', 'butce.js?v=57.6.5', 'rehber.js?v=57.6.5', 'farkindalik.js?v=57.6.5', 'ruh.js?v=57.6.5', 'superzeka.js?v=57.6.5', 'gelecek.js?v=57.6.5', 'finans2.js?v=57.6.5', 'yerelses.js?v=57.6.5', 'sestrafik.js?v=57.6.5', 'run28.html', 'kum.js', 'voice-engine.js?v=57.6.5', 'audiohub.js?v=57.6.5', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=57.6.5', 'vad.js?v=57.6.5', 'denoise.js?v=57.6.5', 'ondevice.js?v=57.6.5', 'gunaydin.js?v=57.6.5', 'pilot.js?v=57.6.5', 'gelisim.js?v=57.6.5', 'tani.js?v=57.6.5', 'gozcu.js?v=57.6.5', 'yetenek.js?v=57.6.5', 'sesagi.js?v=57.6.5', 'telefon.js?v=57.6.5', 'otoacilis.js?v=57.6.5', 'karsilama.js?v=57.6.5', 'teklif.js?v=57.6.5', 'otocekirdek.js?v=57.6.5', 'sohbet.js?v=57.6.5', 'entegrasyon.js?v=57.6.5', 'kesin.js?v=57.6.5', 'gundelik.js?v=57.6.5', 'internet.js?v=57.6.5', 'sayfa.html', 'rota.js?v=57.6.5', 'rotalar.js?v=57.6.5', 'sorun.js?v=57.6.5', 'renk.js?v=57.6.5', 'sekil.js?v=57.6.5', 'kesif573.js?v=57.6.5', 'arkaplan.js?v=57.6.5', 'sahneler.js?v=57.6.5', 'dogruis.js?v=57.6.5', 'pencere.js?v=57.6.5', 'operasyon.js?v=57.6.5', 'tanrigozu.js?v=57.6.5', 'sinema.js?v=57.6.5', 'istek.js?v=57.6.5', 'yonet.js?v=57.6.5', 'iz.js?v=57.6.5', 'merkez.js?v=57.6.5', 'pusula.js?v=57.6.5', 'desk.js?v=57.6.5'];
// Yeni çalışan, activate olayı başlamadan da mesaj alabilir.
// Yeniden başlatılan ve zaten etkin olan çalışan kurulum beklemez.
let transition = Promise.resolve(), installed;
self.addEventListener('install', e => {
  transition = new Promise(resolve=>{ installed=resolve; });
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(url => /^(?:app|features|desk|plus|ultra|zihin|orkestra|komutlar|kurtarma|dogruis|kesin)\.js[?]/.test(url) ? new Request(new URL(url, self.location.href), {cache:'reload'}) : url))).then(() => self.skipWaiting()));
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
// Chromium denetleyiciyi etkinleştirme bitmeden bağlayabilir.
self.addEventListener('activate', e => {
  transition = (async () => {
    const keys = await caches.keys(), cur = await metaGet('cur');
    let prev = cur && cur !== CACHE ? cur : await metaGet('prev');
    if (!prev || prev === CACHE || !keys.includes(prev)) prev = keys.filter(k => k.startsWith('jarvis-app-') && k !== CACHE).sort((a, b) => vnum(b) - vnum(a))[0] || null;
    await metaSet('prev', prev); await metaSet('cur', CACHE); await metaSet('pin', null); PIN = null;
    await Promise.all(keys.filter(k => k.startsWith('jarvis-app-') && k !== CACHE && k !== prev).map(k => caches.delete(k)));
    await self.clients.claim();
  })();
  if (installed) { installed(transition); installed=null; }
  e.waitUntil(transition);
});
self.addEventListener('message', e => {
  const d = e.data || {}, port = e.ports && e.ports[0], reply = x => { try { port && port.postMessage(x); } catch {} };
  if (d.type === 'surum') e.waitUntil((async () => { await transition;
    const last = await metaGet('cur');
    const prev = last && last !== CACHE ? last : await metaGet('prev');
    reply({ cur: verOf(CACHE), prev: prev && prev!==CACHE && await caches.has(prev) ? verOf(prev) : null, pin: (await pinNow()) ? verOf(PIN) : null }); })());
  if (d.type === 'sabitle') e.waitUntil((async () => { await transition;
    const prev = await metaGet('prev');
    if (!prev || !(await caches.has(prev))) return reply({ ok: false, why: 'önceki sürüm bu cihazda saklı değil' });
    const r = await (await caches.open(prev)).match('./');
    if (!r || !(await r.text()).includes('.js?v=' + verOf(prev) + '"')) return reply({ ok: false, why: 'önceki sürümün sayfası eksik' });
    await metaSet('pin', { cache: prev, t: Date.now(), why: String(d.why || '').slice(0, 200) }); PIN = prev; reply({ ok: true, to: verOf(prev) });
  })());
  if (d.type === 'coz') e.waitUntil((async () => { await transition; await metaSet('pin', null); PIN = null; reply({ ok: true, cur: verOf(CACHE) }); })());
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
        const r = await fetch(e.request);
        const root = new URL('./', self.registration.scope).pathname;
        if (url.pathname !== root && url.pathname !== root + 'index.html') return r;
        if (r.status >= 500) {
          try { const saved = await (await caches.open(CACHE)).match('./'); if (saved?.ok) return saved; } catch {}
          return r;
        }
        if (!r.ok) return r;
        const copy = r.clone();
        // yalnız BU sürümün sayfası bu sürümün önbelleğine yazılır (yeni sürüm sayfası eski önbelleği kirletmesin)
        copy.text().then(t => { if (t.includes('.js?v=57.6.5"')) return caches.open(CACHE).then(c => c.put('./', new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))); }).catch(() => {});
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
