// SATÜRN 52.53 — mikrofon “gidip gelme” kalıcı çözümü: konuşma yokken mikrofon kapanıp açılmaz + yazıya çevirme Gemini'ye bağlı değil (Groq Whisper önce)
const { chromium } = require('playwright');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 400))); };
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const mk = async ({ sessiz = false, groq = true, geminiSttKota = false } = {}) => {
    const ctx = await b.newContext({ permissions: ['microphone'], viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(([sessiz, groq]) => { try { for (const [k, v] of [['set.karsilamaAcilis', '"0"'], ['sade.on', 'false'], ['gunaydin.oto', 'false'], ['canli.v1', 'true'], ['gelisim.v1', 'true'], ['isimSarti.v1', 'true'], ['pilot.max.v1', 'true'], ['oto.v1', 'true'], ['iosMic2', 'true'], ['set.micMode', '"record"'], ['set.talkMode', '"klasik"'], ['set.continuous', 'true']]) localStorage.setItem('jarvisapp.' + k, v);
      localStorage.setItem('jarvisapp.key', JSON.stringify('AIza' + 'x'.repeat(35))); if (groq) localStorage.setItem('jarvisapp.set.groqKey', JSON.stringify('gsk_test')); sessionStorage.setItem('jarvis.booted', '1');
      if (sessiz) { const g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = async c => { if (!c?.audio) return g(c); const ac = new AudioContext(), d = ac.createMediaStreamDestination(); const o = ac.createConstantSource(); o.offset.value = 0; o.connect(d); o.start(); window.__gum = (window.__gum || 0) + 1; return d.stream; }; }
      else { const g = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = async c => { window.__gum = (window.__gum || 0) + 1; return g(c); }; }
    } catch {} }, [sessiz, groq]);
    const L = { groq: 0, gemStt: 0, auth: '' };
    await ctx.route('https://api.groq.com/openai/v1/audio/transcriptions', r => { L.groq++; L.auth = r.request().headers().authorization; r.fulfill({ status: 200, contentType: 'application/json', headers: { 'Access-Control-Allow-Origin': '*' }, body: JSON.stringify({ text: 'Saat kaç?' }) }); });
    await ctx.route('https://api.groq.com/openai/v1/chat/**', r => r.fulfill({ status: 503, body: '{}' }));
    await ctx.route('https://generativelanguage.googleapis.com/**', r => { const b0 = r.request().postData() || ''; if (/yazıya dök/.test(b0)) { L.gemStt++; return geminiSttKota ? r.fulfill({ status: 429, contentType: 'application/json', body: '{"error":{"code":429}}' }) : r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ candidates: [{ content: { parts: [{ text: 'Saat kaç?' }] } }] }) }); } r.fulfill({ status: 200, contentType: 'application/json', body: '{"models":[]}' }); });
    await ctx.route(/open-meteo|binance|frankfurter|usgs|gdelt|coingecko|fonts\.g|huggingface|yahoo|jina|ntfy|er-api|truncgil|pollinations/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8080/'); await p.waitForTimeout(2500);
    return { ctx, p, L, errs };
  };
  // 1) sessiz oda, sürekli sohbet: mikrofon tek kez açılır, kapanıp açılmaz, “duyamadım” yazısı yağmuru yok, yazıya çevirmeye boş ses gitmez
  const A = await mk({ sessiz: true });
  await A.p.evaluate(() => document.getElementById('mic').click()); await A.p.waitForTimeout(25000);
  const a = await A.p.evaluate(() => ({ act: recorder.active, gum: window.__gum, notlar: [...document.querySelectorAll('.msg.note')].map(n => n.textContent).filter(t => /duyamadım|anlaşılamadı|Mikrofondan ses gelmiyor/.test(t)) }));
  ok('sessiz odada 25 sn: mikrofon açık kaldı, bir kez açıldı (gidip gelme yok)', a.act && a.gum === 1, JSON.stringify(a));
  ok('“sesini duyamadım” yazı yağmuru yok', !a.notlar.length, a.notlar.join(' | '));
  ok('konuşma yokken yazıya çevirmeye ses gönderilmedi', A.L.groq === 0 && A.L.gemStt === 0, JSON.stringify(A.L));
  ok('sayfa hatası yok (A)', !A.errs.length, A.errs.join(' | '));
  await A.ctx.close();
  // 2) konuşma → Groq Whisper ile yazıya çevrildi (Gemini kotası dolu olsa bile)
  const B = await mk({ geminiSttKota: true });
  await B.p.evaluate(() => { window.jarvisVAD = undefined; document.getElementById('mic').click(); }); await B.p.waitForTimeout(4000);
  await B.p.evaluate(() => recorder.active && recorder.finish()); await B.p.waitForTimeout(3000);
  const bq = await B.p.evaluate(() => [...document.querySelectorAll('.msg.me')].map(n => n.textContent).join(' | '));
  ok('Groq Whisper ile yazıya çevrildi, “Saat kaç?” işlendi (Gemini kotası dolu)', B.L.groq >= 1 && /Saat kaç/.test(bq) && B.L.gemStt === 0, JSON.stringify(B.L) + ' ' + bq);
  ok('anahtar başlıkta, adres satırında değil', /^Bearer gsk_test$/.test(B.L.auth || ''), B.L.auth);
  await B.ctx.close();
  // 3) Groq anahtarı yoksa Gemini ile aynen çalışır
  const C = await mk({ groq: false });
  await C.p.evaluate(() => { window.jarvisVAD = undefined; document.getElementById('mic').click(); }); await C.p.waitForTimeout(4000);
  await C.p.evaluate(() => recorder.active && recorder.finish()); await C.p.waitForTimeout(3000);
  ok('Groq yoksa Gemini ile yazıya çevirme aynen çalışıyor', C.L.gemStt >= 1 && C.L.groq === 0 && await C.p.evaluate(() => /Saat kaç/.test([...document.querySelectorAll('.msg.me')].map(n => n.textContent).join(' '))), JSON.stringify(C.L));
  await C.ctx.close();
  console.log(F ? `${F} HATA` : ' HEPSİ GEÇTİ'); await b.close(); process.exit(F ? 1 : 0);
})();
