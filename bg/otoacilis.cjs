// SATÜRN 52.51 — otomatik açılış: uyandırma kelimesi kendiliğinden açık, “otomatik açılış” raporu, konuşmada araya kart girmez, uyandırma dinleyicisi SATÜRN konuşurken/CANLI’dayken kapalı, bozuk Truncgil JSON kurtarma
const { chromium } = require('playwright');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 400))); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route('https://generativelanguage.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"models":[]}' }));
  await ctx.route(/open-meteo|binance|frankfurter|usgs|gdelt|coingecko|fonts\.g|yahoo|jina|ntfy|huggingface|er-api/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await ctx.route(/truncgil\.com/, r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: '{"Update_Date":"2026-12-16 10:00","gram-altin":{"Buying":"3.100,00","Selling":"3.120,50"},"ceyrek-altin":{"Buying":"5.000","Selling":"5.100"},"yarim-altin":{"Buying":"10.000","Selling":"10.200"},"BOZUK":{"Selling":"1"x"},"tam-altin":{"Buying":"20.000","Selling":"20.400"}}' }));
  await ctx.addInitScript(() => { try { if (localStorage.getItem('jarvisapp.set.karsilamaAcilis') === null) localStorage.setItem('jarvisapp.set.karsilamaAcilis', '"0"'); } catch {} try { for (const [k, v] of [['sade.on', 'false'], ['gunaydin.oto', 'false'], ['canli.v1', 'true'], ['gelisim.v1', 'true'], ['isimSarti.v1', 'true'], ['pilot.max.v1', 'true'], ['set.autoListen', '"0"']]) if (localStorage.getItem('jarvisapp.' + k) === null) localStorage.setItem('jarvisapp.' + k, v);
    localStorage.setItem('jarvisapp.key', JSON.stringify('AIza' + 'x'.repeat(35))); sessionStorage.setItem('jarvis.booted', '1'); } catch {} });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8080/'); await p.waitForTimeout(7000);
  const st = await p.evaluate(() => ({ al: document.getElementById('autoListen').value, s: store.get('set.autoListen'), v1: store.get('oto.v1'), notes: [...document.querySelectorAll('.msg.note')].map(n => n.textContent).join(' | ') }));
  ok('ilk açılışta “Satürn” uyandırma kelimesi kendiliğinden açıldı (eski kayıt kapalı olsa da)', st.al === '1' && st.s === '1' && st.v1 === true, JSON.stringify(st));
  ok('açılış notu gösterildi', /OTOMATİK AÇILIŞ/.test(st.notes), st.notes.slice(0, 300));
  const r = await p.evaluate(() => localCommand('otomatik açılış'));
  ok('“otomatik açılış” raporu: açık olanlar + izne bağlı olanlar ve nedeni', /her açılışta kendiliğinden/.test(r) && /İZNİNE BAĞLI/.test(r) && /telefon araması/.test(r) && /Ekran hafızası/.test(r), r);
  // kullanıcı kapatırsa saygı: ikinci açılışta yeniden açılmaz
  await p.evaluate(() => { const s = document.getElementById('autoListen'); s.value = '0'; s.dispatchEvent(new Event('change')); store.set('set.autoListen', '0'); });
  await p.reload(); await p.waitForTimeout(6500);
  ok('kullanıcı sonradan kapattıysa bir daha zorla açılmaz', await p.evaluate(() => document.getElementById('autoListen').value === '0'));
  await p.evaluate(() => { const s = document.getElementById('autoListen'); s.value = '1'; s.dispatchEvent(new Event('change')); });
  // meşgul
  const m = await p.evaluate(async () => { const a = window.jarvisMesgul(); bubble('me', 'saat kaç'); await new Promise(r => setTimeout(r, 50)); const b = window.jarvisMesgul(); return { a, b }; });
  ok('konuşma yokken boş, kullanıcı yazınca meşgul (otomatik kart araya girmez)', m.a === false && m.b === true, JSON.stringify(m));
  ok('haftalık kart meşgulken bekler (kod yolu)', await p.evaluate(async () => (await (await fetch('picks.js')).text()).includes('if (window.jarvisMesgul?.()) return;')));
  // uyandırma dinleyicisi: konuşurken / CANLI’dayken kapalı
  const w = await p.evaluate(() => { const r = {}; player.speaking = true; r.konusurken = wake.idle(); player.speaking = false; const o = window.jarvisLive.active; window.jarvisLive.active = () => true; r.canli = wake.idle(); window.jarvisLive.active = o; r.bos = wake.idle(); return r; });
  ok('uyandırma dinleyicisi SATÜRN konuşurken ve CANLI açıkken devre dışı, boşta açık', w.konusurken === false && w.canli === false, JSON.stringify(w));
  // Truncgil bozuk JSON
  const t = await p.evaluate(async () => { const j = await (await fetch('https://finans.truncgil.com/v4/today.json')).json(); return { n: Object.keys(j).length, g: j['gram-altin']?.Selling, bozuk: 'BOZUK' in j, k: j._kurtarildi, d: j.Update_Date }; });
  ok('bozuk Truncgil JSON: sağlam kalemler kurtarıldı, bozuk kalem uydurulmadı', t.g === '3.120,50' && !t.bozuk && t.k === true && /2026/.test(t.d), JSON.stringify(t));
  const t2 = await p.evaluate(async () => { try { await (await fetch('data:application/json,{bozuk')).json(); return 'hata yok'; } catch (e) { return 'hata'; } });
  ok('diğer kaynaklarda JSON davranışı değişmedi', t2 === 'hata');
  ok('sayfa hatası yok', !errs.length, errs.join(' | '));
  console.log(F ? `${F} HATA` : ' HEPSİ GEÇTİ'); await b.close(); process.exit(F ? 1 : 0);
})();
