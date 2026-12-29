// CI (57.0): CANLI konuşma ile yazılı komut AYNI motoru kullanır. SAHTE Gemini Live sunucusu + sahte mikrofon; gerçek cihaz/gerçek model kanıtı değildir.
const { open } = require('./ortak.cjs'); let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + JSON.stringify(x ?? null).slice(0, 700))); };
(async () => {
  const L = { ws: null, gelen: [] };
  const H = await open({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'], perms: ['microphone'], extra: { 'set.autoListen': '0', 'teklif.kapali': true }, ctxOpts: {serviceWorkers:'block'}, setup: async c => {
    // Ses donanımı kurulumu ayrı test edilir. Bu test sesli komutun metin sonrası yolunu sınar.
    await c.addInitScript(()=>{
      const md=navigator.mediaDevices;
      if(md)Object.defineProperty(md,'getUserMedia',{configurable:true,value:async c=>{
        if(!c.audio||c.video)throw new Error('Yalnız test sesi');
        const ac=new AudioContext();const out=ac.createMediaStreamDestination();
        out.stream.getAudioTracks()[0].addEventListener('ended',()=>ac.close(),{once:true});
        return out.stream;
      }});
    });
    await c.routeWebSocket(/BidiGenerateContent/, ws => { L.ws = ws; ws.onMessage(raw => { let m = {}; try { m = JSON.parse(raw); } catch { return; } if (m.setup) return ws.send(JSON.stringify({ setupComplete: {} })); if (!m.realtimeInput) L.gelen.push(m); }); }); } });
  const p = H.p, yolla = o => L.ws.send(JSON.stringify(o)), ses = { modelTurn: { parts: [{ inlineData: { mimeType: 'audio/pcm;rate=24000', data: Buffer.alloc(4800).toString('base64') } }] } };
  await p.evaluate(() => jarvisLive.start());
  try {
    await p.waitForFunction(()=>jarvisLive.state()?.ready,null,{timeout:15000});
    ok('CANLI açıldı (sahte sunucu)',true);
  } catch {
    const state=await p.evaluate(()=>({active:jarvisLive.active(),attempts:jarvisLive.state()?.attempts.map(a=>a.code),audio:AudioHub.ctx?.state,online:navigator.onLine}));
    throw Error('CANLI kurulamadı '+JSON.stringify({...state,socket:!!L.ws,errors:H.errs.length}));
  }
  const tur = async (soz, { arac = '', cevap = 'Tamam, yaptım.', bekle = 1400 } = {}) => {
    const g0 = L.gelen.length, n0 = await p.evaluate(() => document.getElementById('feed').children.length); yolla({ serverContent: { inputTranscription: { text: soz } } }); await p.waitForTimeout(120);
    if (arac) { yolla({ toolCall: { functionCalls: [{ id: 'f1', name: 'jarvis_arac', args: { komut: arac } }] } }); await p.waitForTimeout(150); }
    yolla({ serverContent: { ...ses, outputTranscription: { text: cevap } } }); await p.waitForTimeout(80); yolla({ serverContent: { turnComplete: true } }); await p.waitForTimeout(bekle);
    return { g: L.gelen.slice(g0), b: await p.evaluate(n => [...document.getElementById('feed').children].slice(n).map(x => x.className.replace(/ .*?$/, '') && (/\bme\b/.test(x.className) ? 'BEN: ' : '') + x.innerText.replace(/\s+/g, ' ').slice(0, 160)), n0) };
  };
  const soylet = r => r.g.filter(m => m.clientContent?.turnComplete).map(m => m.clientContent.turns[0].parts[0].text).join(' ');
  let r = await tur('yarın saat on birde dişçiyi hatırlat'); const it = await p.evaluate(() => items.filter(i => /dişçi/.test(i.text)).map(i => i.due)); ok('sesle söylenen hatırlatma GERÇEKTEN kaydedilir (model araç çağırmasa da)', it.length === 1 && /T11:00/.test(it[0]), { it, r });
  ok('modelin uydurma “yaptım” cevabı gösterilmez, gerçek sonuç söyletilir', !/Tamam, yaptım/.test(r.b.join()) && /Gerçek sonuç: .*Hatırlatma kuruldu/.test(soylet(r)), r);
  r = await tur('kasa 300 gelir', { arac: 'komut|kasa 300 gelir' }); const ks = await p.evaluate(() => { const L = store.get('ledger', null) || store.get('kasa', null) || []; return JSON.stringify(L).split('300').length - 1; }); ok('model aynı işi araçla da isterse İKİNCİ KEZ yapılmaz', /zaten yapıldı/.test(JSON.stringify(r.g)) && ks <= 1, { ks, r });
  r = await tur('youtube’a girsene'); ok('kalıp dışı cümle CANLI’da da YouTube’u açar', await p.evaluate(() => jarvisMedya.W.some(w => !w.closed && /youtube/i.test(w.title + w.type + (w.mode || '')))), r); await p.evaluate(() => jarvisMedya.W.filter(w => !w.closed).forEach(w => jarvisMedya.closeWin(w)));
  r = await tur('kasaya 750 lira girdi bugün'); ok('“kasaya 750 lira girdi” yazılır', /750/.test(soylet(r) + r.b.join()), r);
  r = await tur('bel fıtığı neden olur sence', { cevap: 'Bel fıtığı disk basısıyla olur.' }); ok('soru modele kalır, cevabı ekranda', /disk basısıyla/.test(r.b.join()) && !soylet(r), r);
  r = await tur('saat kaç'); ok('saat gerçek saatten söylenir', /Saat \d\d:\d\d/.test(soylet(r)), r);
  r = await tur('dur'); ok('“dur” sessiz uygulanır, model konuşmaz', !soylet(r) && !/Tamam, yaptım/.test(r.b.join()), r);
  r = await tur('ayakta uzun süre kalınca belim neden ağrıyor', { cevap: 'Kas yorgunluğundan olabilir.' }); ok('komuttan sonraki soru normal cevaplanır (bastırma takılı kalmaz)', /Kas yorgunluğundan/.test(r.b.join()), r);
  for (let i = 0; i < 6; i++) { r = await tur('haberleri oku', { bekle: 700 }); } await p.waitForTimeout(1500); const tk = await p.evaluate(() => document.getElementById('feed').innerText); ok('aynı komut 6 kez söylenince engellenmez, iç uyarı ekrana sızmaz', !/ENGELLENDİ|SİSTEM NOTU/.test(tk) && !L.gelen.some(m => /ENGELLENDİ|SİSTEM NOTU/.test(JSON.stringify(m.clientContent || ''))), (tk.match(/.{60}(ENGELLENDİ|SİSTEM NOTU).{80}/) || [])[0]);
  const iz = await p.evaluate(() => jarvisIz.T.slice(-3).map(x => [x.id, x.kaynak, Object.keys(jarvisIz.metin(x) && x.a).length])); ok('her CANLI tur trace_id ile 14 aşamada izlenir', iz.length === 3 && iz.every(x => /^S[0-9a-f]{8}$/.test(x[0]) && x[1] === 'canlı' && x[2] >= 12), iz);
  ok('sayfa hatası yok', !H.errs.filter(e => !/serviceWorker|Service worker|network|fetch/i.test(e)).length, H.errs.slice(0, 3)); console.log(F ? F + ' HATA' : 'TÜMÜ GEÇTİ'); process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });
