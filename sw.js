'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-58.0.13';
const SHELL = ['./', 'anatomi/three-r187.core.min.js', 'anatomi/three-r187.module.min.js', 'anatomi/anatomi.json', 'anatomi/anatomi.bin', 'icon-maskable.png', 'komut-kaydi-ozet.json', 'gok/gokyuzu.json', 'app.js?v=58.0.13', 'plus.js?v=58.0.13', 'kaynak.js?v=58.0.13', 'hud.js?v=58.0.13', 'features.js?v=58.0.13', 'control.js?v=58.0.13', 'voices.js?v=58.0.13', 'social.js?v=58.0.13', 'agent.js?v=58.0.13', 'figure.js?v=58.0.13', 'sentinel.js?v=58.0.13', 'brain.js?v=58.0.13', 'cumle.js?v=58.0.13', 'pro.js?v=58.0.13', 'ultra.js?v=58.0.13', 'klinik.js?v=58.0.13', 'live.js?v=58.0.13', 'research.js?v=58.0.13', 'research2.js?v=58.0.13', 'markets.js?v=58.0.13', 'news.js?v=58.0.13', 'imagegen.js?v=58.0.13', 'visual.js?v=58.0.13', 'research3.js?v=58.0.13', 'klinik2.js?v=58.0.13', 'forecast.js?v=58.0.13', 'picks.js?v=58.0.13', 'expert.js?v=58.0.13', 'voice2.js?v=58.0.13', 'ultron.js?v=58.0.13', 'ultron-life.js?v=58.0.13', 'guardian.js?v=58.0.13', 'uretken.js?v=58.0.13', 'gunluk.js?v=58.0.13', 'pratik.js?v=58.0.13', 'izle.js?v=58.0.13', 'video.js?v=58.0.13', 'analiz.js?v=58.0.13', 'verim.js?v=58.0.13', 'ekler.js?v=58.0.13', 'ek26.js?v=58.0.13', 'ek27.js?v=58.0.13', 'ek28.js?v=58.0.13', 'ek29.js?v=58.0.13', 'yeni.js?v=58.0.13', 'entegre.js?v=58.0.13', 'yeni2.js?v=58.0.13', 'yeni3.js?v=58.0.13', 'kahin.js?v=58.0.13', 'proaktif.js?v=58.0.13', 'hizli.js?v=58.0.13', 'zeki.js?v=58.0.13', 'akil.js?v=58.0.13', 'deha.js?v=58.0.13', 'usta.js?v=58.0.13', 'bilim35.js?v=58.0.13', 'bilim.js?v=58.0.13', 'mimar.js?v=58.0.13', 'zihin.js?v=58.0.13', 'bilim2.js?v=58.0.13', 'karusel.js?v=58.0.13', 'oztest.js?v=58.0.13', 'irade.js?v=58.0.13', 'ek30.js?v=58.0.13', 'ek31.js?v=58.0.13', 'ek32.js?v=58.0.13', 'ek33.js?v=58.0.13', 'omega.js?v=58.0.13', 'gorev.js?v=58.0.13', 'algi.js?v=58.0.13', 'iletisim.js?v=58.0.13', 'cihaz.js?v=58.0.13', 'kesif.js?v=58.0.13', 'kasa.js?v=58.0.13', 'bagisiklik.js?v=58.0.13', 'insa.js?v=58.0.13', 'ustbilis.js?v=58.0.13', 'ongoru.js?v=58.0.13', 'cortex.js?v=58.0.13', 'chronos.js?v=58.0.13', 'evrim.js?v=58.0.13', 'aegis.js?v=58.0.13', 'hivemind.js?v=58.0.13', 'ruya.js?v=58.0.13', 'metabilis.js?v=58.0.13', 'nesil.js?v=58.0.13', 'yasam.js?v=58.0.13', 'kolay.js?v=58.0.13', 'ikiz.js?v=58.0.13', 'canli.js?v=58.0.13', 'benlik.js?v=58.0.13', 'orkestra.js?v=58.0.13', 'mucit.js?v=58.0.13', 'refleks.js?v=58.0.13', 'egemen.js?v=58.0.13', 'belge.js?v=58.0.13', 'platform.js?v=58.0.13', 'medya.js?v=58.0.13', 'zaman.js?v=58.0.13', 'komuta.js?v=58.0.13', 'bakim.js?v=58.0.13', 'otonomi.js?v=58.0.13', 'cekirdek.js?v=58.0.13', 'finans-core.js?v=58.0.13', 'finans.js?v=58.0.13', 'ustun.js?v=58.0.13', 'elsiz.js?v=58.0.13', 'hiper.js?v=58.0.13', 'nexus.js?v=58.0.13', 'harita.js?v=58.0.13', 'kure.js?v=58.0.13', 'beden.js?v=58.0.13', 'asistan.js?v=58.0.13', 'beden2.js?v=58.0.13', 'kontrol.js?v=58.0.13', 'claw.js?v=58.0.13', 'anatomi3d.js?v=58.0.13', 'gecit.js?v=58.0.13', 'ekip.js?v=58.0.13', 'piton.js?v=58.0.13', 'dunya.js?v=58.0.13', 'denetim.js?v=58.0.13', 'holoprism.js?v=58.0.13', 'radyoloji.js?v=58.0.13', 'anatomi-pro.js?v=58.0.13', 'anatomi-eklem.js?v=58.0.13', 'anatomi-deger.js?v=58.0.13', 'uzman.js?v=58.0.13', 'gokyuzu.js?v=58.0.13', 'bilimhesap.js?v=58.0.13', 'odak.js?v=58.0.13', 'sade.js?v=58.0.13', 'sarki.js?v=58.0.13', 'eylem.js?v=58.0.13', 'anlam.js?v=58.0.13', 'py-isci.js', 'guvenlik.js?v=58.0.13', 'ikiz-boot.js?v=58.0.13', 'tamtarama.js?v=58.0.13', 'komutlar.js?v=58.0.13', 'kurtarma.js?v=58.0.13', 'niyet.js?v=58.0.13', 'ultron3d.js?v=58.0.13', 'beceri.js?v=58.0.13', 'soyleyis.js?v=58.0.13', 'butce.js?v=58.0.13', 'rehber.js?v=58.0.13', 'farkindalik.js?v=58.0.13', 'ruh.js?v=58.0.13', 'superzeka.js?v=58.0.13', 'gelecek.js?v=58.0.13', 'finans2.js?v=58.0.13', 'yerelses.js?v=58.0.13', 'sestrafik.js?v=58.0.13', 'run28.html', 'kum.js', 'voice-engine.js?v=58.0.13', 'audiohub.js?v=58.0.13', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=58.0.13', 'vad.js?v=58.0.13', 'denoise.js?v=58.0.13', 'ondevice.js?v=58.0.13', 'gunaydin.js?v=58.0.13', 'pilot.js?v=58.0.13', 'gelisim.js?v=58.0.13', 'tani.js?v=58.0.13', 'gozcu.js?v=58.0.13', 'yetenek.js?v=58.0.13', 'sesagi.js?v=58.0.13', 'telefon.js?v=58.0.13', 'otoacilis.js?v=58.0.13', 'karsilama.js?v=58.0.13', 'teklif.js?v=58.0.13', 'otocekirdek.js?v=58.0.13', 'sohbet.js?v=58.0.13', 'entegrasyon.js?v=58.0.13', 'kesin.js?v=58.0.13', 'gundelik.js?v=58.0.13', 'internet.js?v=58.0.13', 'sayfa.html', 'rota.js?v=58.0.13', 'rotalar.js?v=58.0.13', 'sorun.js?v=58.0.13', 'renk.js?v=58.0.13', 'sekil.js?v=58.0.13', 'kesif573.js?v=58.0.13', 'arkaplan.js?v=58.0.13', 'sahneler.js?v=58.0.13', 'dogruis.js?v=58.0.13', 'pencere.js?v=58.0.13', 'operasyon.js?v=58.0.13', 'tanrigozu.js?v=58.0.13', 'sinema.js?v=58.0.13', 'istek.js?v=58.0.13', 'yonet.js?v=58.0.13', 'iz.js?v=58.0.13', 'merkez.js?v=58.0.13', 'pusula.js?v=58.0.13', 'desk.js?v=58.0.13', 'merkez58.js?v=58.0.13'];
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
// A previous page can remain open after this worker takes control. Its
// explicitly versioned scripts must come from that version, never the new
// network file with the old query string.
function oldScriptCache(url, scopePath) {
  if (!url.pathname.startsWith(scopePath) || !url.pathname.endsWith('.js')) return null;
  const values=url.searchParams.getAll('v');
  if (values.length!==1 || !/^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(values[0])) return null;
  const name='jarvis-app-'+values[0];
  return vnum(name)<vnum(CACHE)?name:null;
}
async function exactOldScript(request, name) {
  const saved=await caches.match(request,{cacheName:name});
  return saved?.ok ? saved : new Response('Eski sürüm betiği bu cihazın yedeğinde yok; sürümler karıştırılmadı.',{status:409,headers:{'Content-Type':'text/plain; charset=utf-8'}});
}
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
        copy.text().then(t => { if (t.includes('.js?v=58.0.13"')) return caches.open(CACHE).then(c => c.put('./', new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))); }).catch(() => {});
        return r;
      } catch { return (await (await caches.open(CACHE)).match('./')) || (await caches.match('./')) || Response.error(); }
    })());
    return;
  }
  const previousScript=oldScriptCache(url,new URL('./',self.registration.scope).pathname);
  if(previousScript){e.respondWith(exactOldScript(e.request,previousScript));return;}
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
