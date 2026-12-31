// CI ortak sınama düzeneği (bakım 2026-12-17): SAHTE konuşma tanıma + SAHTE hoparlör (speechSynthesis) + SAHTE Gemini. GERÇEK CİHAZ/MİKROFON/SAĞLAYICI TESTİ DEĞİLDİR.
// Tarayıcı: BR=chromium|webkit|firefox, DEV=Playwright cihaz adı. Adres: SATURN_URL (varsayılan http://localhost:8000/ — dalın yerel kopyası; canlı site değil).
const pw = require('playwright');
const BR = process.env.BR || 'chromium', DEV = process.env.DEV || '';
const sse = t => 'data: ' + JSON.stringify({ candidates: [{ content: { parts: [{ text: t }] } }] }) + '\n\n';
async function open({ reply, kod, viewport = { width: 1440, height: 900 }, extra, path = '/', setup, args = [], perms, ctxOpts } = {}) {
  const b = await pw[BR].launch(BR === 'chromium' ? { args: ['--use-gl=swiftshader', '--enable-webgl', ...args] } : {});
  const ctx = await b.newContext({ ...(DEV ? pw.devices[DEV] : { viewport }), ...(perms && BR === 'chromium' ? { permissions: perms } : {}), timezoneId: 'Europe/Istanbul', locale: 'tr-TR', ...(BR === 'webkit' ? { serviceWorkers: 'block' } : {}) /* WebKit'te servis çalışanı üzerinden giden istekler sahte sunucuya yakalanmıyor → gerçek ağa çıkıyordu */, ...(ctxOpts || {}) }); /* kullanıcının saat dilimi: CI çalıştırıcısı UTC'de */ const p = await ctx.newPage();
  const errs = [], asked = [];
  p.on('pageerror', e => { errs.push(e.message); console.error('PAGEERROR TRACE', e.stack || e.message); });
  await ctx.route('https://generativelanguage.googleapis.com/**', async r => {
    if (r.request().url().includes('models?')) return r.fulfill({ status: 200, contentType: 'application/json', body: '{"models":[]}' });
    if (!r.request().postData()) { if (/generateContent/.test(r.request().url())) { asked.push('(gövde okunamadı — WebKit)'); return r.fulfill({ status: 200, contentType: 'text/event-stream', body: sse(reply ? reply('', {}) : 'Tamam.') }); } return r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); } /* WebKit akış isteğinde gövdeyi vermeyebilir: istek yine sayılır */
    const body = JSON.parse(r.request().postData()); if (!body.contents) { (global.__oddReq ||= []).push(r.request().url()); return r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); } const last = body.contents.at(-1).parts.map(x => x.text || '').join(' ');
    asked.push(last.slice(0, 80));
    await r.fulfill({ status: 200, contentType: 'text/event-stream', body: sse(reply ? reply(last, body) : 'Tamam.') });
  });
  await ctx.route(/open-meteo|binance|frankfurter|usgs|fonts\.g/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await p.addInitScript(([k, ex]) => { try { if (localStorage.getItem('jarvisapp.set.karsilamaAcilis') === null) localStorage.setItem('jarvisapp.set.karsilamaAcilis', '"0"'); } catch {}
    try { void window.localStorage; } catch { return; } // korumalı (sandbox) iframe: uygulama önizlemesi
    localStorage.setItem('jarvisapp.key', JSON.stringify('AIza' + 'x'.repeat(35)));
    localStorage.setItem('jarvisapp.set.voice', JSON.stringify('device')); if (!(ex && ex.__isimSarti)) { localStorage.setItem('jarvisapp.isimSarti.v1', 'true'); localStorage.setItem('jarvisapp.gelisim.v1', 'true'); localStorage.setItem('jarvisapp.gunaydin.oto', 'false'); localStorage.setItem('jarvisapp.canli.v1', 'true'); localStorage.setItem('jarvisapp.pilot.max.v1', 'true'); localStorage.setItem('jarvisapp.yerelses.yedek', JSON.stringify('yelda')); } /* eski davranış testleri: isim şartı kapalı başlar */ if (!(ex && ex.__yeldaKapali)) { localStorage.setItem('jarvisapp.set.deviceFallback', JSON.stringify('1')); localStorage.setItem('jarvisapp.yeldaKapali.v1', 'true'); } /* bu testler klasik seslendirme hattını cihaz sesiyle ölçer */
    localStorage.setItem('jarvisapp.set.talkMode', JSON.stringify('klasik')); // eski testler klasik dinleme yolunu sınar (CANLI: voice2.cjs)
    localStorage.setItem('jarvisapp.set.eodOn', JSON.stringify('0'));
    localStorage.setItem('jarvisapp.set.omegaAuto', JSON.stringify('0')); // OMEGA otopilotu testlerin arasına girmesin (omega.cjs kendisi açar)
    localStorage.setItem('jarvisapp.set.openGreet', JSON.stringify('0')); // açılış selamı testlerin arasına girmesin (ek29.cjs kendisi açar) // gün sonu özeti testlerin arasına girmesin (ek26.cjs kendisi açar)
    localStorage.setItem('jarvisapp.lastBrief', JSON.stringify(new Date().toISOString().slice(0, 10)));
    localStorage.setItem('jarvisapp.proLastContent', JSON.stringify(Date.now()));
    localStorage.setItem('jarvisapp.refleks.otoKapali', 'true');
    localStorage.setItem('jarvisapp.sade.on', 'false'); // eski testler tam arayüzü sınar (sade görünüm: sade.cjs)
    localStorage.setItem('jarvisapp.set.proLevel', JSON.stringify('kapali')); /* saate bağlı proaktif kartlar (17-21 yarın randevuları vb.) testlerin son balonunu bozmasın; isteyen test açar */ /* otomatik tam aktivasyon testlerin ayarlarını değiştirmesin */ /* salı/perşembe 11–16 içerik kartı testlerin son balonunu bozmasın */
    if (k) localStorage.setItem('jarvisapp.set.pcToken', JSON.stringify(k));
    if(!ex?.__matrix && localStorage.getItem('jarvisapp.set.bgOto')===null)localStorage.setItem('jarvisapp.set.bgOto','0'); // Sabit test zemini. İlk yükleme ayrı Matrix sınamasında.
    for (const [a, v] of Object.entries(ex || {})) localStorage.setItem('jarvisapp.' + a, JSON.stringify(v));
    sessionStorage.setItem('jarvis.booted', '1');
    if (!(ex && ex.__noMark)) setInterval(() => { try { window.jarvisButce?.mark?.(); } catch {} }, 1000); // sınamalar think() ile “Beyhan konuşuyor” taklidi yapar → kota bütçesi bunu kullanıcı isteği saysın (bütçe kendi testinde: butce.cjs)
    window.__spoken = []; window.__recs = [];
    const synth = { speaking: false, pending: false, paused: false, speak(u) { window.__spoken.push(u.text); this.speaking = true; const d = Math.min(4000, 30 * u.text.length); this._cur = u; u.__t = setTimeout(() => { u.onstart?.({}); u.__t2 = setTimeout(() => { this.speaking = false; u.onend?.({}); }, d); }, 20); }, cancel() { const u = this._cur; if (u) { clearTimeout(u.__t); clearTimeout(u.__t2); } this.speaking = false; }, pause() {}, resume() {}, getVoices() { return []; }, addEventListener() {}, removeEventListener() {} };
    Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
    class FakeRec { constructor() { this.continuous = false; window.__recs.push(this); } start() { if (this.on) throw new Error('already'); this.on = true; setTimeout(() => { this.onstart?.({}); this.onaudiostart?.({}); }, 5); } stop() { if (!this.on) return; this.on = false; setTimeout(() => this.onend?.({}), 5); } abort() { this.on = false; setTimeout(() => this.onend?.({}), 1); } }
    window.SpeechRecognition = window.webkitSpeechRecognition = FakeRec;
    window.__say = text => { const r = [...window.__recs].reverse().find(x => x.on); if (!r) return 'no-active'; const res = Object.assign([{ transcript: text, confidence: 0.92 }], { isFinal: true }); r.onspeechstart?.({}); r.onresult?.({ resultIndex: 0, results: [res] }); if (!r.continuous) { r.on = false; setTimeout(() => r.onend?.({}), 10); } return r.continuous ? 'cont' : 'single'; };
  }, [kod || '', extra || {}]);
  if (setup) await setup(ctx, p);
  await p.goto((process.env.SATURN_URL || 'http://localhost:8000/').replace(/\/$/, '') + path); await p.waitForTimeout(2500);
  return { b, p, errs, asked, wait: ms => p.waitForTimeout(ms), lastAI: () => p.evaluate(() => [...document.querySelectorAll('.msg.ai span:not(.who)')].at(-1)?.textContent) };
}
module.exports = { open, BR, DEV };
