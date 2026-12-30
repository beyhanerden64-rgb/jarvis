'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-58.0.4';
const SHELL = ['./', 'anatomi/three-r187.core.min.js', 'anatomi/three-r187.module.min.js', 'anatomi/anatomi.json', 'anatomi/anatomi.bin', 'icon-maskable.png', 'komut-kaydi-ozet.json', 'gok/gokyuzu.json', 'app.js?v=58.0.4', 'plus.js?v=58.0.4', 'kaynak.js?v=58.0.4', 'hud.js?v=58.0.4', 'features.js?v=58.0.4', 'control.js?v=58.0.4', 'voices.js?v=58.0.4', 'social.js?v=58.0.4', 'agent.js?v=58.0.4', 'figure.js?v=58.0.4', 'sentinel.js?v=58.0.4', 'brain.js?v=58.0.4', 'cumle.js?v=58.0.4', 'pro.js?v=58.0.4', 'ultra.js?v=58.0.4', 'klinik.js?v=58.0.4', 'live.js?v=58.0.4', 'research.js?v=58.0.4', 'research2.js?v=58.0.4', 'markets.js?v=58.0.4', 'news.js?v=58.0.4', 'imagegen.js?v=58.0.4', 'visual.js?v=58.0.4', 'research3.js?v=58.0.4', 'klinik2.js?v=58.0.4', 'forecast.js?v=58.0.4', 'picks.js?v=58.0.4', 'expert.js?v=58.0.4', 'voice2.js?v=58.0.4', 'ultron.js?v=58.0.4', 'ultron-life.js?v=58.0.4', 'guardian.js?v=58.0.4', 'uretken.js?v=58.0.4', 'gunluk.js?v=58.0.4', 'pratik.js?v=58.0.4', 'izle.js?v=58.0.4', 'video.js?v=58.0.4', 'analiz.js?v=58.0.4', 'verim.js?v=58.0.4', 'ekler.js?v=58.0.4', 'ek26.js?v=58.0.4', 'ek27.js?v=58.0.4', 'ek28.js?v=58.0.4', 'ek29.js?v=58.0.4', 'yeni.js?v=58.0.4', 'entegre.js?v=58.0.4', 'yeni2.js?v=58.0.4', 'yeni3.js?v=58.0.4', 'kahin.js?v=58.0.4', 'proaktif.js?v=58.0.4', 'hizli.js?v=58.0.4', 'zeki.js?v=58.0.4', 'akil.js?v=58.0.4', 'deha.js?v=58.0.4', 'usta.js?v=58.0.4', 'bilim35.js?v=58.0.4', 'bilim.js?v=58.0.4', 'mimar.js?v=58.0.4', 'zihin.js?v=58.0.4', 'bilim2.js?v=58.0.4', 'karusel.js?v=58.0.4', 'oztest.js?v=58.0.4', 'irade.js?v=58.0.4', 'ek30.js?v=58.0.4', 'ek31.js?v=58.0.4', 'ek32.js?v=58.0.4', 'ek33.js?v=58.0.4', 'omega.js?v=58.0.4', 'gorev.js?v=58.0.4', 'algi.js?v=58.0.4', 'iletisim.js?v=58.0.4', 'cihaz.js?v=58.0.4', 'kesif.js?v=58.0.4', 'kasa.js?v=58.0.4', 'bagisiklik.js?v=58.0.4', 'insa.js?v=58.0.4', 'ustbilis.js?v=58.0.4', 'ongoru.js?v=58.0.4', 'cortex.js?v=58.0.4', 'chronos.js?v=58.0.4', 'evrim.js?v=58.0.4', 'aegis.js?v=58.0.4', 'hivemind.js?v=58.0.4', 'ruya.js?v=58.0.4', 'metabilis.js?v=58.0.4', 'nesil.js?v=58.0.4', 'yasam.js?v=58.0.4', 'kolay.js?v=58.0.4', 'ikiz.js?v=58.0.4', 'canli.js?v=58.0.4', 'benlik.js?v=58.0.4', 'orkestra.js?v=58.0.4', 'mucit.js?v=58.0.4', 'refleks.js?v=58.0.4', 'egemen.js?v=58.0.4', 'belge.js?v=58.0.4', 'platform.js?v=58.0.4', 'medya.js?v=58.0.4', 'zaman.js?v=58.0.4', 'komuta.js?v=58.0.4', 'bakim.js?v=58.0.4', 'otonomi.js?v=58.0.4', 'cekirdek.js?v=58.0.4', 'finans-core.js?v=58.0.4', 'finans.js?v=58.0.4', 'ustun.js?v=58.0.4', 'elsiz.js?v=58.0.4', 'hiper.js?v=58.0.4', 'nexus.js?v=58.0.4', 'harita.js?v=58.0.4', 'kure.js?v=58.0.4', 'beden.js?v=58.0.4', 'asistan.js?v=58.0.4', 'beden2.js?v=58.0.4', 'kontrol.js?v=58.0.4', 'claw.js?v=58.0.4', 'anatomi3d.js?v=58.0.4', 'gecit.js?v=58.0.4', 'ekip.js?v=58.0.4', 'piton.js?v=58.0.4', 'dunya.js?v=58.0.4', 'denetim.js?v=58.0.4', 'holoprism.js?v=58.0.4', 'radyoloji.js?v=58.0.4', 'anatomi-pro.js?v=58.0.4', 'anatomi-eklem.js?v=58.0.4', 'anatomi-deger.js?v=58.0.4', 'uzman.js?v=58.0.4', 'gokyuzu.js?v=58.0.4', 'bilimhesap.js?v=58.0.4', 'odak.js?v=58.0.4', 'sade.js?v=58.0.4', 'sarki.js?v=58.0.4', 'eylem.js?v=58.0.4', 'anlam.js?v=58.0.4', 'py-isci.js', 'guvenlik.js?v=58.0.4', 'ikiz-boot.js?v=58.0.4', 'tamtarama.js?v=58.0.4', 'komutlar.js?v=58.0.4', 'kurtarma.js?v=58.0.4', 'niyet.js?v=58.0.4', 'ultron3d.js?v=58.0.4', 'beceri.js?v=58.0.4', 'soyleyis.js?v=58.0.4', 'butce.js?v=58.0.4', 'rehber.js?v=58.0.4', 'farkindalik.js?v=58.0.4', 'ruh.js?v=58.0.4', 'superzeka.js?v=58.0.4', 'gelecek.js?v=58.0.4', 'finans2.js?v=58.0.4', 'yerelses.js?v=58.0.4', 'sestrafik.js?v=58.0.4', 'run28.html', 'kum.js', 'voice-engine.js?v=58.0.4', 'audiohub.js?v=58.0.4', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=58.0.4', 'vad.js?v=58.0.4', 'denoise.js?v=58.0.4', 'ondevice.js?v=58.0.4', 'gunaydin.js?v=58.0.4', 'pilot.js?v=58.0.4', 'gelisim.js?v=58.0.4', 'tani.js?v=58.0.4', 'gozcu.js?v=58.0.4', 'yetenek.js?v=58.0.4', 'sesagi.js?v=58.0.4', 'telefon.js?v=58.0.4', 'otoacilis.js?v=58.0.4', 'karsilama.js?v=58.0.4', 'teklif.js?v=58.0.4', 'otocekirdek.js?v=58.0.4', 'sohbet.js?v=58.0.4', 'entegrasyon.js?v=58.0.4', 'kesin.js?v=58.0.4', 'gundelik.js?v=58.0.4', 'internet.js?v=58.0.4', 'sayfa.html', 'rota.js?v=58.0.4', 'rotalar.js?v=58.0.4', 'sorun.js?v=58.0.4', 'renk.js?v=58.0.4', 'sekil.js?v=58.0.4', 'kesif573.js?v=58.0.4', 'arkaplan.js?v=58.0.4', 'sahneler.js?v=58.0.4', 'dogruis.js?v=58.0.4', 'pencere.js?v=58.0.4', 'operasyon.js?v=58.0.4', 'tanrigozu.js?v=58.0.4', 'sinema.js?v=58.0.4', 'istek.js?v=58.0.4', 'yonet.js?v=58.0.4', 'iz.js?v=58.0.4', 'merkez.js?v=58.0.4', 'pusula.js?v=58.0.4', 'desk.js?v=58.0.4', 'merkez58.js?v=58.0.4'];
// Yeni çalışan, activate olayı başlamadan da mesaj alabilir.
// Yeniden başlatılan ve zaten etkin olan çalışan kurulum beklemez.
let transition = Promise.resolve(), installed;
self.addEventListener('install', e => {
  transition = new Promise(resolve=>{ installed=resolve; });
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(url => /^(?:app|features|desk|merkez58|plus|pro|pusula|niyet|hizli|zeki|cumle|proaktif|rotalar|egemen|yeni|ultra|zihin|orkestra|komutlar|kurtarma|dogruis|kesin)\.js[?]/.test(url) ? new Request(new URL(url, self.location.href), {cache:'reload'}) : url))).then(() => self.skipWaiting()));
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
        copy.text().then(t => { if (t.includes('.js?v=58.0.4"')) return caches.open(CACHE).then(c => c.put('./', new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))); }).catch(() => {});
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
