'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-58.0.15';
const SHELL = ['./', 'anatomi/three-r187.core.min.js', 'anatomi/three-r187.module.min.js', 'anatomi/anatomi.json', 'anatomi/anatomi.bin', 'icon-maskable.png', 'komut-kaydi-ozet.json', 'gok/gokyuzu.json', 'app.js?v=58.0.15', 'plus.js?v=58.0.15', 'kaynak.js?v=58.0.15', 'hud.js?v=58.0.15', 'features.js?v=58.0.15', 'control.js?v=58.0.15', 'voices.js?v=58.0.15', 'social.js?v=58.0.15', 'agent.js?v=58.0.15', 'figure.js?v=58.0.15', 'sentinel.js?v=58.0.15', 'brain.js?v=58.0.15', 'cumle.js?v=58.0.15', 'pro.js?v=58.0.15', 'ultra.js?v=58.0.15', 'klinik.js?v=58.0.15', 'live.js?v=58.0.15', 'research.js?v=58.0.15', 'research2.js?v=58.0.15', 'markets.js?v=58.0.15', 'news.js?v=58.0.15', 'imagegen.js?v=58.0.15', 'visual.js?v=58.0.15', 'research3.js?v=58.0.15', 'klinik2.js?v=58.0.15', 'forecast.js?v=58.0.15', 'picks.js?v=58.0.15', 'expert.js?v=58.0.15', 'voice2.js?v=58.0.15', 'ultron.js?v=58.0.15', 'ultron-life.js?v=58.0.15', 'guardian.js?v=58.0.15', 'uretken.js?v=58.0.15', 'gunluk.js?v=58.0.15', 'pratik.js?v=58.0.15', 'izle.js?v=58.0.15', 'video.js?v=58.0.15', 'analiz.js?v=58.0.15', 'verim.js?v=58.0.15', 'ekler.js?v=58.0.15', 'ek26.js?v=58.0.15', 'ek27.js?v=58.0.15', 'ek28.js?v=58.0.15', 'ek29.js?v=58.0.15', 'yeni.js?v=58.0.15', 'entegre.js?v=58.0.15', 'yeni2.js?v=58.0.15', 'yeni3.js?v=58.0.15', 'kahin.js?v=58.0.15', 'proaktif.js?v=58.0.15', 'hizli.js?v=58.0.15', 'zeki.js?v=58.0.15', 'akil.js?v=58.0.15', 'deha.js?v=58.0.15', 'usta.js?v=58.0.15', 'bilim35.js?v=58.0.15', 'bilim.js?v=58.0.15', 'mimar.js?v=58.0.15', 'zihin.js?v=58.0.15', 'bilim2.js?v=58.0.15', 'karusel.js?v=58.0.15', 'oztest.js?v=58.0.15', 'irade.js?v=58.0.15', 'ek30.js?v=58.0.15', 'ek31.js?v=58.0.15', 'ek32.js?v=58.0.15', 'ek33.js?v=58.0.15', 'omega.js?v=58.0.15', 'gorev.js?v=58.0.15', 'algi.js?v=58.0.15', 'iletisim.js?v=58.0.15', 'cihaz.js?v=58.0.15', 'kesif.js?v=58.0.15', 'kasa.js?v=58.0.15', 'bagisiklik.js?v=58.0.15', 'insa.js?v=58.0.15', 'ustbilis.js?v=58.0.15', 'ongoru.js?v=58.0.15', 'cortex.js?v=58.0.15', 'chronos.js?v=58.0.15', 'evrim.js?v=58.0.15', 'aegis.js?v=58.0.15', 'hivemind.js?v=58.0.15', 'ruya.js?v=58.0.15', 'metabilis.js?v=58.0.15', 'nesil.js?v=58.0.15', 'yasam.js?v=58.0.15', 'kolay.js?v=58.0.15', 'ikiz.js?v=58.0.15', 'canli.js?v=58.0.15', 'benlik.js?v=58.0.15', 'orkestra.js?v=58.0.15', 'mucit.js?v=58.0.15', 'refleks.js?v=58.0.15', 'egemen.js?v=58.0.15', 'belge.js?v=58.0.15', 'platform.js?v=58.0.15', 'medya.js?v=58.0.15', 'zaman.js?v=58.0.15', 'komuta.js?v=58.0.15', 'bakim.js?v=58.0.15', 'otonomi.js?v=58.0.15', 'cekirdek.js?v=58.0.15', 'finans-core.js?v=58.0.15', 'finans.js?v=58.0.15', 'ustun.js?v=58.0.15', 'elsiz.js?v=58.0.15', 'hiper.js?v=58.0.15', 'nexus.js?v=58.0.15', 'harita.js?v=58.0.15', 'kure.js?v=58.0.15', 'beden.js?v=58.0.15', 'asistan.js?v=58.0.15', 'beden2.js?v=58.0.15', 'kontrol.js?v=58.0.15', 'claw.js?v=58.0.15', 'anatomi3d.js?v=58.0.15', 'gecit.js?v=58.0.15', 'ekip.js?v=58.0.15', 'piton.js?v=58.0.15', 'dunya.js?v=58.0.15', 'denetim.js?v=58.0.15', 'holoprism.js?v=58.0.15', 'radyoloji.js?v=58.0.15', 'anatomi-pro.js?v=58.0.15', 'anatomi-eklem.js?v=58.0.15', 'anatomi-deger.js?v=58.0.15', 'uzman.js?v=58.0.15', 'gokyuzu.js?v=58.0.15', 'bilimhesap.js?v=58.0.15', 'odak.js?v=58.0.15', 'sade.js?v=58.0.15', 'sarki.js?v=58.0.15', 'eylem.js?v=58.0.15', 'anlam.js?v=58.0.15', 'py-isci.js', 'guvenlik.js?v=58.0.15', 'ikiz-boot.js?v=58.0.15', 'tamtarama.js?v=58.0.15', 'komutlar.js?v=58.0.15', 'kurtarma.js?v=58.0.15', 'niyet.js?v=58.0.15', 'ultron3d.js?v=58.0.15', 'beceri.js?v=58.0.15', 'soyleyis.js?v=58.0.15', 'butce.js?v=58.0.15', 'rehber.js?v=58.0.15', 'farkindalik.js?v=58.0.15', 'ruh.js?v=58.0.15', 'superzeka.js?v=58.0.15', 'gelecek.js?v=58.0.15', 'finans2.js?v=58.0.15', 'yerelses.js?v=58.0.15', 'sestrafik.js?v=58.0.15', 'run28.html', 'kum.js', 'voice-engine.js?v=58.0.15', 'audiohub.js?v=58.0.15', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=58.0.15', 'vad.js?v=58.0.15', 'denoise.js?v=58.0.15', 'ondevice.js?v=58.0.15', 'gunaydin.js?v=58.0.15', 'pilot.js?v=58.0.15', 'gelisim.js?v=58.0.15', 'tani.js?v=58.0.15', 'gozcu.js?v=58.0.15', 'yetenek.js?v=58.0.15', 'sesagi.js?v=58.0.15', 'telefon.js?v=58.0.15', 'otoacilis.js?v=58.0.15', 'karsilama.js?v=58.0.15', 'teklif.js?v=58.0.15', 'otocekirdek.js?v=58.0.15', 'sohbet.js?v=58.0.15', 'entegrasyon.js?v=58.0.15', 'kesin.js?v=58.0.15', 'gundelik.js?v=58.0.15', 'internet.js?v=58.0.15', 'sayfa.html', 'rota.js?v=58.0.15', 'rotalar.js?v=58.0.15', 'sorun.js?v=58.0.15', 'renk.js?v=58.0.15', 'sekil.js?v=58.0.15', 'kesif573.js?v=58.0.15', 'arkaplan.js?v=58.0.15', 'sahneler.js?v=58.0.15', 'dogruis.js?v=58.0.15', 'pencere.js?v=58.0.15', 'operasyon.js?v=58.0.15', 'tanrigozu.js?v=58.0.15', 'sinema.js?v=58.0.15', 'istek.js?v=58.0.15', 'yonet.js?v=58.0.15', 'iz.js?v=58.0.15', 'merkez.js?v=58.0.15', 'pusula.js?v=58.0.15', 'desk.js?v=58.0.15', 'merkez58.js?v=58.0.15'];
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
        copy.text().then(t => { if (t.includes('.js?v=58.0.15"')) return caches.open(CACHE).then(c => c.put('./', new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))); }).catch(() => {});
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
