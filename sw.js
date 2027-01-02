'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-58.0.21';
const SHELL = ['./', 'anatomi/three-r187.core.min.js', 'anatomi/three-r187.module.min.js', 'anatomi/anatomi.json', 'anatomi/anatomi.bin', 'icon-maskable.png', 'komut-kaydi-ozet.json', 'gok/gokyuzu.json', 'app.js?v=58.0.21', 'plus.js?v=58.0.21', 'kaynak.js?v=58.0.21', 'hud.js?v=58.0.21', 'features.js?v=58.0.21', 'control.js?v=58.0.21', 'voices.js?v=58.0.21', 'social.js?v=58.0.21', 'agent.js?v=58.0.21', 'figure.js?v=58.0.21', 'sentinel.js?v=58.0.21', 'brain.js?v=58.0.21', 'cumle.js?v=58.0.21', 'pro.js?v=58.0.21', 'ultra.js?v=58.0.21', 'klinik.js?v=58.0.21', 'live.js?v=58.0.21', 'research.js?v=58.0.21', 'research2.js?v=58.0.21', 'markets.js?v=58.0.21', 'news.js?v=58.0.21', 'imagegen.js?v=58.0.21', 'visual.js?v=58.0.21', 'research3.js?v=58.0.21', 'klinik2.js?v=58.0.21', 'forecast.js?v=58.0.21', 'picks.js?v=58.0.21', 'expert.js?v=58.0.21', 'voice2.js?v=58.0.21', 'ultron.js?v=58.0.21', 'ultron-life.js?v=58.0.21', 'guardian.js?v=58.0.21', 'uretken.js?v=58.0.21', 'gunluk.js?v=58.0.21', 'pratik.js?v=58.0.21', 'izle.js?v=58.0.21', 'video.js?v=58.0.21', 'analiz.js?v=58.0.21', 'verim.js?v=58.0.21', 'ekler.js?v=58.0.21', 'ek26.js?v=58.0.21', 'ek27.js?v=58.0.21', 'ek28.js?v=58.0.21', 'ek29.js?v=58.0.21', 'yeni.js?v=58.0.21', 'entegre.js?v=58.0.21', 'yeni2.js?v=58.0.21', 'yeni3.js?v=58.0.21', 'kahin.js?v=58.0.21', 'proaktif.js?v=58.0.21', 'hizli.js?v=58.0.21', 'zeki.js?v=58.0.21', 'akil.js?v=58.0.21', 'deha.js?v=58.0.21', 'usta.js?v=58.0.21', 'bilim35.js?v=58.0.21', 'bilim.js?v=58.0.21', 'mimar.js?v=58.0.21', 'zihin.js?v=58.0.21', 'bilim2.js?v=58.0.21', 'karusel.js?v=58.0.21', 'oztest.js?v=58.0.21', 'irade.js?v=58.0.21', 'ek30.js?v=58.0.21', 'ek31.js?v=58.0.21', 'ek32.js?v=58.0.21', 'ek33.js?v=58.0.21', 'omega.js?v=58.0.21', 'gorev.js?v=58.0.21', 'algi.js?v=58.0.21', 'iletisim.js?v=58.0.21', 'cihaz.js?v=58.0.21', 'kesif.js?v=58.0.21', 'kasa.js?v=58.0.21', 'bagisiklik.js?v=58.0.21', 'insa.js?v=58.0.21', 'ustbilis.js?v=58.0.21', 'ongoru.js?v=58.0.21', 'cortex.js?v=58.0.21', 'chronos.js?v=58.0.21', 'evrim.js?v=58.0.21', 'aegis.js?v=58.0.21', 'hivemind.js?v=58.0.21', 'ruya.js?v=58.0.21', 'metabilis.js?v=58.0.21', 'nesil.js?v=58.0.21', 'yasam.js?v=58.0.21', 'kolay.js?v=58.0.21', 'ikiz.js?v=58.0.21', 'canli.js?v=58.0.21', 'benlik.js?v=58.0.21', 'orkestra.js?v=58.0.21', 'mucit.js?v=58.0.21', 'refleks.js?v=58.0.21', 'egemen.js?v=58.0.21', 'belge.js?v=58.0.21', 'platform.js?v=58.0.21', 'medya.js?v=58.0.21', 'zaman.js?v=58.0.21', 'komuta.js?v=58.0.21', 'bakim.js?v=58.0.21', 'otonomi.js?v=58.0.21', 'cekirdek.js?v=58.0.21', 'finans-core.js?v=58.0.21', 'finans.js?v=58.0.21', 'ustun.js?v=58.0.21', 'elsiz.js?v=58.0.21', 'hiper.js?v=58.0.21', 'nexus.js?v=58.0.21', 'harita.js?v=58.0.21', 'kure.js?v=58.0.21', 'beden.js?v=58.0.21', 'asistan.js?v=58.0.21', 'beden2.js?v=58.0.21', 'kontrol.js?v=58.0.21', 'claw.js?v=58.0.21', 'anatomi3d.js?v=58.0.21', 'gecit.js?v=58.0.21', 'ekip.js?v=58.0.21', 'piton.js?v=58.0.21', 'dunya.js?v=58.0.21', 'denetim.js?v=58.0.21', 'holoprism.js?v=58.0.21', 'radyoloji.js?v=58.0.21', 'anatomi-pro.js?v=58.0.21', 'anatomi-eklem.js?v=58.0.21', 'anatomi-deger.js?v=58.0.21', 'uzman.js?v=58.0.21', 'gokyuzu.js?v=58.0.21', 'bilimhesap.js?v=58.0.21', 'odak.js?v=58.0.21', 'sade.js?v=58.0.21', 'sarki.js?v=58.0.21', 'eylem.js?v=58.0.21', 'anlam.js?v=58.0.21', 'py-isci.js', 'guvenlik.js?v=58.0.21', 'ikiz-boot.js?v=58.0.21', 'tamtarama.js?v=58.0.21', 'komutlar.js?v=58.0.21', 'kurtarma.js?v=58.0.21', 'niyet.js?v=58.0.21', 'ultron3d.js?v=58.0.21', 'beceri.js?v=58.0.21', 'soyleyis.js?v=58.0.21', 'butce.js?v=58.0.21', 'rehber.js?v=58.0.21', 'farkindalik.js?v=58.0.21', 'ruh.js?v=58.0.21', 'superzeka.js?v=58.0.21', 'gelecek.js?v=58.0.21', 'finans2.js?v=58.0.21', 'yerelses.js?v=58.0.21', 'sestrafik.js?v=58.0.21', 'run28.html', 'kum.js', 'voice-engine.js?v=58.0.21', 'audiohub.js?v=58.0.21', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=58.0.21', 'vad.js?v=58.0.21', 'denoise.js?v=58.0.21', 'ondevice.js?v=58.0.21', 'gunaydin.js?v=58.0.21', 'pilot.js?v=58.0.21', 'gelisim.js?v=58.0.21', 'tani.js?v=58.0.21', 'gozcu.js?v=58.0.21', 'yetenek.js?v=58.0.21', 'sesagi.js?v=58.0.21', 'telefon.js?v=58.0.21', 'otoacilis.js?v=58.0.21', 'karsilama.js?v=58.0.21', 'teklif.js?v=58.0.21', 'otocekirdek.js?v=58.0.21', 'sohbet.js?v=58.0.21', 'entegrasyon.js?v=58.0.21', 'kesin.js?v=58.0.21', 'gundelik.js?v=58.0.21', 'internet.js?v=58.0.21', 'sayfa.html', 'rota.js?v=58.0.21', 'rotalar.js?v=58.0.21', 'sorun.js?v=58.0.21', 'renk.js?v=58.0.21', 'sekil.js?v=58.0.21', 'kesif573.js?v=58.0.21', 'arkaplan.js?v=58.0.21', 'sahneler.js?v=58.0.21', 'dogruis.js?v=58.0.21', 'pencere.js?v=58.0.21', 'operasyon.js?v=58.0.21', 'tanrigozu.js?v=58.0.21', 'sinema.js?v=58.0.21', 'istek.js?v=58.0.21', 'yonet.js?v=58.0.21', 'iz.js?v=58.0.21', 'merkez.js?v=58.0.21', 'pusula.js?v=58.0.21', 'desk.js?v=58.0.21', 'merkez58.js?v=58.0.21'];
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
        copy.text().then(t => { if (t.includes('.js?v=58.0.21"')) return caches.open(CACHE).then(c => c.put('./', new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))); }).catch(() => {});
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
