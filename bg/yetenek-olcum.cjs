const { open } = require('./ortak.cjs');
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1350"><rect width="1080" height="1350" fill="#0b3d5c"/><circle cx="540" cy="820" r="240" fill="#1fb5a8"/><text x="540" y="260" font-size="92" font-weight="700" text-anchor="middle" fill="#ffffff">DİZ AĞRISI</text><text x="540" y="370" font-size="50" text-anchor="middle" fill="#ffffff">Doğru egzersizle güçlen</text><text x="540" y="1250" font-size="42" text-anchor="middle" fill="#ffffff">FİZYOVİTA · 0530 154 6900</text></svg>';
const SEN = [
 ['yt-sarki', 'youtube’da Tarkan Kuzu Kuzu aç', 'videoyu durdur', 'videoyu devam ettir', 'videoyu kapat'],
 ['film-yt', 'Metropolis 1927 filmini aç', 'filmi kapat'],
 ['film-arsiv', 'archive.org’dan Metropolis filmini aç', 'kapat'],
 ['film-trt', 'trtizle’den Ayla filmini aç', 'hepsini kapat'],
 ['site-viki', 'wikipedia.org aç', 'aşağı kaydır', 'pencereyi kapat'],
 ['site-haber', 'trthaber.com aç', 'kapat'],
 ['site-shop', 'sahibinden.com aç', 'kapat'],
 ['gorsel', 'Cizre Ulu Camii görsellerini göster', 'kapat'],
 ['gorsel2', 'kara deliği ekranda göster', 'kapat'],
 ['borsa', 'borsa fiyatlarını ekrana yansıt', 'kapat'],
 ['haber', 'haberleri ekrana yansıt', 'kapat'],
 ['tasarim', 'diz ağrısı için instagram afişi tasarla', 'tasarımı kapat'],
 ['logo', 'FİZYOVİTA için kartvizit tasarla', 'kapat'],
 ['urun', 'diz egzersizi için ayarlı pedal aparatı tasarla', 'kapat'],
 ['grafik', 'BTC 90 gün grafiği', 'kapat'],
 ['harita', 'Cizre haritasını aç', 'haritayı kapat']];
(async () => {
  const [x, n] = process.env.PARCA.split('/').map(Number);
  for (let i = x; i < SEN.length; i += n) { const [ad, ...Q] = SEN[i];
    const H = await open({ viewport: { width: 844, height: 900 }, reply: (l, b) => /svg/i.test(JSON.stringify(b.systemInstruction || '') + l) ? SVG : 'Tamam.', extra: { 'set.autoListen': '0', 'set.speakOn': '0', yedekUyari: Date.now(), 'nicelSon': Date.now() }, perms: ['geolocation'], args: ['--autoplay-policy=no-user-gesture-required'], setup: async c => { await c.route(/open-meteo|binance|frankfurter|usgs/, r => r.continue()); } });
    await H.p.waitForTimeout(4000); await H.p.evaluate(() => { window.__W = []; window.open = u => { __W.push(String(u)); return { closed: false, focus() {}, close() {}, location: {} }; }; });
    for (const [k, q] of Q.entries()) { const r = await H.p.evaluate(async ([q, ms]) => { const f = document.getElementById('feed'), n0 = f.children.length; __W.length = 0; typedTurn(q, false).catch(() => {}); await new Promise(r => setTimeout(r, ms));
        const gor = e => { const b = e.getBoundingClientRect(); return b.width > 120 && b.height > 80 && getComputedStyle(e).visibility !== 'hidden' && b.bottom > 0; };
        return { fe: [...f.children].slice(n0 + 1).map(b => b.textContent.replace(/\s+/g, ' ').slice(0, 230)).filter(x => !/Bekçi|nicel|NİCEL|ANLIK HABER|adayları|hafiflet/.test(x)).slice(0, 4), if: [...document.querySelectorAll('iframe')].filter(gor).map(e => (e.src || 'srcdoc:' + (e.srcdoc || '').length).slice(0, 110)), vid: [...document.querySelectorAll('video')].filter(gor).map(v => [v.currentTime | 0, v.paused, (v.currentSrc || '').slice(0, 60)]), img: [...document.images].filter(e => gor(e) && e.naturalWidth > 60).length, svg: [...document.querySelectorAll('svg')].filter(e => gor(e) && e.querySelectorAll('text').length).length, pen: [...document.querySelectorAll('.mw,[class*="mwin"]')].filter(gor).length, w: __W.slice(0, 3) }; }, [q, k ? 4000 : 26000]).catch(e => ({ kop: e.message.slice(0, 90) }));
      console.log('SNR ' + JSON.stringify({ ad, q, ...r })); if (k < 2) { try { const b = await H.p.screenshot({ type: 'jpeg', quality: 38 }); console.log('RSM ' + ad + '-' + k + ' ' + b.toString('base64')); } catch (e) { console.log('RSMX ' + e.message.slice(0, 80)); } } }
    await H.b.close().catch(() => {}); }
  console.log('PASS bitti'); process.exit(0); })();
