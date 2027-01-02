'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-58.0.20';
const SHELL = ['./', 'anatomi/three-r187.core.min.js', 'anatomi/three-r187.module.min.js', 'anatomi/anatomi.json', 'anatomi/anatomi.bin', 'icon-maskable.png', 'komut-kaydi-ozet.json', 'gok/gokyuzu.json', 'app.js?v=58.0.20', 'plus.js?v=58.0.20', 'kaynak.js?v=58.0.20', 'hud.js?v=58.0.20', 'features.js?v=58.0.20', 'control.js?v=58.0.20', 'voices.js?v=58.0.20', 'social.js?v=58.0.20', 'agent.js?v=58.0.20', 'figure.js?v=58.0.20', 'sentinel.js?v=58.0.20', 'brain.js?v=58.0.20', 'cumle.js?v=58.0.20', 'pro.js?v=58.0.20', 'ultra.js?v=58.0.20', 'klinik.js?v=58.0.20', 'live.js?v=58.0.20', 'research.js?v=58.0.20', 'research2.js?v=58.0.20', 'markets.js?v=58.0.20', 'news.js?v=58.0.20', 'imagegen.js?v=58.0.20', 'visual.js?v=58.0.20', 'research3.js?v=58.0.20', 'klinik2.js?v=58.0.20', 'forecast.js?v=58.0.20', 'picks.js?v=58.0.20', 'expert.js?v=58.0.20', 'voice2.js?v=58.0.20', 'ultron.js?v=58.0.20', 'ultron-life.js?v=58.0.20', 'guardian.js?v=58.0.20', 'uretken.js?v=58.0.20', 'gunluk.js?v=58.0.20', 'pratik.js?v=58.0.20', 'izle.js?v=58.0.20', 'video.js?v=58.0.20', 'analiz.js?v=58.0.20', 'verim.js?v=58.0.20', 'ekler.js?v=58.0.20', 'ek26.js?v=58.0.20', 'ek27.js?v=58.0.20', 'ek28.js?v=58.0.20', 'ek29.js?v=58.0.20', 'yeni.js?v=58.0.20', 'entegre.js?v=58.0.20', 'yeni2.js?v=58.0.20', 'yeni3.js?v=58.0.20', 'kahin.js?v=58.0.20', 'proaktif.js?v=58.0.20', 'hizli.js?v=58.0.20', 'zeki.js?v=58.0.20', 'akil.js?v=58.0.20', 'deha.js?v=58.0.20', 'usta.js?v=58.0.20', 'bilim35.js?v=58.0.20', 'bilim.js?v=58.0.20', 'mimar.js?v=58.0.20', 'zihin.js?v=58.0.20', 'bilim2.js?v=58.0.20', 'karusel.js?v=58.0.20', 'oztest.js?v=58.0.20', 'irade.js?v=58.0.20', 'ek30.js?v=58.0.20', 'ek31.js?v=58.0.20', 'ek32.js?v=58.0.20', 'ek33.js?v=58.0.20', 'omega.js?v=58.0.20', 'gorev.js?v=58.0.20', 'algi.js?v=58.0.20', 'iletisim.js?v=58.0.20', 'cihaz.js?v=58.0.20', 'kesif.js?v=58.0.20', 'kasa.js?v=58.0.20', 'bagisiklik.js?v=58.0.20', 'insa.js?v=58.0.20', 'ustbilis.js?v=58.0.20', 'ongoru.js?v=58.0.20', 'cortex.js?v=58.0.20', 'chronos.js?v=58.0.20', 'evrim.js?v=58.0.20', 'aegis.js?v=58.0.20', 'hivemind.js?v=58.0.20', 'ruya.js?v=58.0.20', 'metabilis.js?v=58.0.20', 'nesil.js?v=58.0.20', 'yasam.js?v=58.0.20', 'kolay.js?v=58.0.20', 'ikiz.js?v=58.0.20', 'canli.js?v=58.0.20', 'benlik.js?v=58.0.20', 'orkestra.js?v=58.0.20', 'mucit.js?v=58.0.20', 'refleks.js?v=58.0.20', 'egemen.js?v=58.0.20', 'belge.js?v=58.0.20', 'platform.js?v=58.0.20', 'medya.js?v=58.0.20', 'zaman.js?v=58.0.20', 'komuta.js?v=58.0.20', 'bakim.js?v=58.0.20', 'otonomi.js?v=58.0.20', 'cekirdek.js?v=58.0.20', 'finans-core.js?v=58.0.20', 'finans.js?v=58.0.20', 'ustun.js?v=58.0.20', 'elsiz.js?v=58.0.20', 'hiper.js?v=58.0.20', 'nexus.js?v=58.0.20', 'harita.js?v=58.0.20', 'kure.js?v=58.0.20', 'beden.js?v=58.0.20', 'asistan.js?v=58.0.20', 'beden2.js?v=58.0.20', 'kontrol.js?v=58.0.20', 'claw.js?v=58.0.20', 'anatomi3d.js?v=58.0.20', 'gecit.js?v=58.0.20', 'ekip.js?v=58.0.20', 'piton.js?v=58.0.20', 'dunya.js?v=58.0.20', 'denetim.js?v=58.0.20', 'holoprism.js?v=58.0.20', 'radyoloji.js?v=58.0.20', 'anatomi-pro.js?v=58.0.20', 'anatomi-eklem.js?v=58.0.20', 'anatomi-deger.js?v=58.0.20', 'uzman.js?v=58.0.20', 'gokyuzu.js?v=58.0.20', 'bilimhesap.js?v=58.0.20', 'odak.js?v=58.0.20', 'sade.js?v=58.0.20', 'sarki.js?v=58.0.20', 'eylem.js?v=58.0.20', 'anlam.js?v=58.0.20', 'py-isci.js', 'guvenlik.js?v=58.0.20', 'ikiz-boot.js?v=58.0.20', 'tamtarama.js?v=58.0.20', 'komutlar.js?v=58.0.20', 'kurtarma.js?v=58.0.20', 'niyet.js?v=58.0.20', 'ultron3d.js?v=58.0.20', 'beceri.js?v=58.0.20', 'soyleyis.js?v=58.0.20', 'butce.js?v=58.0.20', 'rehber.js?v=58.0.20', 'farkindalik.js?v=58.0.20', 'ruh.js?v=58.0.20', 'superzeka.js?v=58.0.20', 'gelecek.js?v=58.0.20', 'finans2.js?v=58.0.20', 'yerelses.js?v=58.0.20', 'sestrafik.js?v=58.0.20', 'run28.html', 'kum.js', 'voice-engine.js?v=58.0.20', 'audiohub.js?v=58.0.20', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=58.0.20', 'vad.js?v=58.0.20', 'denoise.js?v=58.0.20', 'ondevice.js?v=58.0.20', 'gunaydin.js?v=58.0.20', 'pilot.js?v=58.0.20', 'gelisim.js?v=58.0.20', 'tani.js?v=58.0.20', 'gozcu.js?v=58.0.20', 'yetenek.js?v=58.0.20', 'sesagi.js?v=58.0.20', 'telefon.js?v=58.0.20', 'otoacilis.js?v=58.0.20', 'karsilama.js?v=58.0.20', 'teklif.js?v=58.0.20', 'otocekirdek.js?v=58.0.20', 'sohbet.js?v=58.0.20', 'entegrasyon.js?v=58.0.20', 'kesin.js?v=58.0.20', 'gundelik.js?v=58.0.20', 'internet.js?v=58.0.20', 'sayfa.html', 'rota.js?v=58.0.20', 'rotalar.js?v=58.0.20', 'sorun.js?v=58.0.20', 'renk.js?v=58.0.20', 'sekil.js?v=58.0.20', 'kesif573.js?v=58.0.20', 'arkaplan.js?v=58.0.20', 'sahneler.js?v=58.0.20', 'dogruis.js?v=58.0.20', 'pencere.js?v=58.0.20', 'operasyon.js?v=58.0.20', 'tanrigozu.js?v=58.0.20', 'sinema.js?v=58.0.20', 'istek.js?v=58.0.20', 'yonet.js?v=58.0.20', 'iz.js?v=58.0.20', 'merkez.js?v=58.0.20', 'pusula.js?v=58.0.20', 'desk.js?v=58.0.20', 'merkez58.js?v=58.0.20'];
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
        copy.text().then(t => { if (t.includes('.js?v=58.0.20"')) return caches.open(CACHE).then(c => c.put('./', new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))); }).catch(() => {});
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
