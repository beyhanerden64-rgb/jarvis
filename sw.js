'use strict';
// SATÜRN uygulama kabuğu: arayüz çevrimdışı da açılır; /api/ istekleri asla önbelleğe alınmaz.
const CACHE = 'jarvis-app-58.0.16';
const SHELL = ['./', 'anatomi/three-r187.core.min.js', 'anatomi/three-r187.module.min.js', 'anatomi/anatomi.json', 'anatomi/anatomi.bin', 'icon-maskable.png', 'komut-kaydi-ozet.json', 'gok/gokyuzu.json', 'app.js?v=58.0.16', 'plus.js?v=58.0.16', 'kaynak.js?v=58.0.16', 'hud.js?v=58.0.16', 'features.js?v=58.0.16', 'control.js?v=58.0.16', 'voices.js?v=58.0.16', 'social.js?v=58.0.16', 'agent.js?v=58.0.16', 'figure.js?v=58.0.16', 'sentinel.js?v=58.0.16', 'brain.js?v=58.0.16', 'cumle.js?v=58.0.16', 'pro.js?v=58.0.16', 'ultra.js?v=58.0.16', 'klinik.js?v=58.0.16', 'live.js?v=58.0.16', 'research.js?v=58.0.16', 'research2.js?v=58.0.16', 'markets.js?v=58.0.16', 'news.js?v=58.0.16', 'imagegen.js?v=58.0.16', 'visual.js?v=58.0.16', 'research3.js?v=58.0.16', 'klinik2.js?v=58.0.16', 'forecast.js?v=58.0.16', 'picks.js?v=58.0.16', 'expert.js?v=58.0.16', 'voice2.js?v=58.0.16', 'ultron.js?v=58.0.16', 'ultron-life.js?v=58.0.16', 'guardian.js?v=58.0.16', 'uretken.js?v=58.0.16', 'gunluk.js?v=58.0.16', 'pratik.js?v=58.0.16', 'izle.js?v=58.0.16', 'video.js?v=58.0.16', 'analiz.js?v=58.0.16', 'verim.js?v=58.0.16', 'ekler.js?v=58.0.16', 'ek26.js?v=58.0.16', 'ek27.js?v=58.0.16', 'ek28.js?v=58.0.16', 'ek29.js?v=58.0.16', 'yeni.js?v=58.0.16', 'entegre.js?v=58.0.16', 'yeni2.js?v=58.0.16', 'yeni3.js?v=58.0.16', 'kahin.js?v=58.0.16', 'proaktif.js?v=58.0.16', 'hizli.js?v=58.0.16', 'zeki.js?v=58.0.16', 'akil.js?v=58.0.16', 'deha.js?v=58.0.16', 'usta.js?v=58.0.16', 'bilim35.js?v=58.0.16', 'bilim.js?v=58.0.16', 'mimar.js?v=58.0.16', 'zihin.js?v=58.0.16', 'bilim2.js?v=58.0.16', 'karusel.js?v=58.0.16', 'oztest.js?v=58.0.16', 'irade.js?v=58.0.16', 'ek30.js?v=58.0.16', 'ek31.js?v=58.0.16', 'ek32.js?v=58.0.16', 'ek33.js?v=58.0.16', 'omega.js?v=58.0.16', 'gorev.js?v=58.0.16', 'algi.js?v=58.0.16', 'iletisim.js?v=58.0.16', 'cihaz.js?v=58.0.16', 'kesif.js?v=58.0.16', 'kasa.js?v=58.0.16', 'bagisiklik.js?v=58.0.16', 'insa.js?v=58.0.16', 'ustbilis.js?v=58.0.16', 'ongoru.js?v=58.0.16', 'cortex.js?v=58.0.16', 'chronos.js?v=58.0.16', 'evrim.js?v=58.0.16', 'aegis.js?v=58.0.16', 'hivemind.js?v=58.0.16', 'ruya.js?v=58.0.16', 'metabilis.js?v=58.0.16', 'nesil.js?v=58.0.16', 'yasam.js?v=58.0.16', 'kolay.js?v=58.0.16', 'ikiz.js?v=58.0.16', 'canli.js?v=58.0.16', 'benlik.js?v=58.0.16', 'orkestra.js?v=58.0.16', 'mucit.js?v=58.0.16', 'refleks.js?v=58.0.16', 'egemen.js?v=58.0.16', 'belge.js?v=58.0.16', 'platform.js?v=58.0.16', 'medya.js?v=58.0.16', 'zaman.js?v=58.0.16', 'komuta.js?v=58.0.16', 'bakim.js?v=58.0.16', 'otonomi.js?v=58.0.16', 'cekirdek.js?v=58.0.16', 'finans-core.js?v=58.0.16', 'finans.js?v=58.0.16', 'ustun.js?v=58.0.16', 'elsiz.js?v=58.0.16', 'hiper.js?v=58.0.16', 'nexus.js?v=58.0.16', 'harita.js?v=58.0.16', 'kure.js?v=58.0.16', 'beden.js?v=58.0.16', 'asistan.js?v=58.0.16', 'beden2.js?v=58.0.16', 'kontrol.js?v=58.0.16', 'claw.js?v=58.0.16', 'anatomi3d.js?v=58.0.16', 'gecit.js?v=58.0.16', 'ekip.js?v=58.0.16', 'piton.js?v=58.0.16', 'dunya.js?v=58.0.16', 'denetim.js?v=58.0.16', 'holoprism.js?v=58.0.16', 'radyoloji.js?v=58.0.16', 'anatomi-pro.js?v=58.0.16', 'anatomi-eklem.js?v=58.0.16', 'anatomi-deger.js?v=58.0.16', 'uzman.js?v=58.0.16', 'gokyuzu.js?v=58.0.16', 'bilimhesap.js?v=58.0.16', 'odak.js?v=58.0.16', 'sade.js?v=58.0.16', 'sarki.js?v=58.0.16', 'eylem.js?v=58.0.16', 'anlam.js?v=58.0.16', 'py-isci.js', 'guvenlik.js?v=58.0.16', 'ikiz-boot.js?v=58.0.16', 'tamtarama.js?v=58.0.16', 'komutlar.js?v=58.0.16', 'kurtarma.js?v=58.0.16', 'niyet.js?v=58.0.16', 'ultron3d.js?v=58.0.16', 'beceri.js?v=58.0.16', 'soyleyis.js?v=58.0.16', 'butce.js?v=58.0.16', 'rehber.js?v=58.0.16', 'farkindalik.js?v=58.0.16', 'ruh.js?v=58.0.16', 'superzeka.js?v=58.0.16', 'gelecek.js?v=58.0.16', 'finans2.js?v=58.0.16', 'yerelses.js?v=58.0.16', 'sestrafik.js?v=58.0.16', 'run28.html', 'kum.js', 'voice-engine.js?v=58.0.16', 'audiohub.js?v=58.0.16', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'direct.js?v=58.0.16', 'vad.js?v=58.0.16', 'denoise.js?v=58.0.16', 'ondevice.js?v=58.0.16', 'gunaydin.js?v=58.0.16', 'pilot.js?v=58.0.16', 'gelisim.js?v=58.0.16', 'tani.js?v=58.0.16', 'gozcu.js?v=58.0.16', 'yetenek.js?v=58.0.16', 'sesagi.js?v=58.0.16', 'telefon.js?v=58.0.16', 'otoacilis.js?v=58.0.16', 'karsilama.js?v=58.0.16', 'teklif.js?v=58.0.16', 'otocekirdek.js?v=58.0.16', 'sohbet.js?v=58.0.16', 'entegrasyon.js?v=58.0.16', 'kesin.js?v=58.0.16', 'gundelik.js?v=58.0.16', 'internet.js?v=58.0.16', 'sayfa.html', 'rota.js?v=58.0.16', 'rotalar.js?v=58.0.16', 'sorun.js?v=58.0.16', 'renk.js?v=58.0.16', 'sekil.js?v=58.0.16', 'kesif573.js?v=58.0.16', 'arkaplan.js?v=58.0.16', 'sahneler.js?v=58.0.16', 'dogruis.js?v=58.0.16', 'pencere.js?v=58.0.16', 'operasyon.js?v=58.0.16', 'tanrigozu.js?v=58.0.16', 'sinema.js?v=58.0.16', 'istek.js?v=58.0.16', 'yonet.js?v=58.0.16', 'iz.js?v=58.0.16', 'merkez.js?v=58.0.16', 'pusula.js?v=58.0.16', 'desk.js?v=58.0.16', 'merkez58.js?v=58.0.16'];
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
        copy.text().then(t => { if (t.includes('.js?v=58.0.16"')) return caches.open(CACHE).then(c => c.put('./', new Response(t, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }))); }).catch(() => {});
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
