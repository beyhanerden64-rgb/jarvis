// CI (57.0): CANLI konuşma ile yazılı komut AYNI motoru kullanır. SAHTE Gemini Live sunucusu + sahte mikrofon; gerçek cihaz/gerçek model kanıtı değildir.
const { open } = require('./ortak.cjs'); let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + JSON.stringify(x ?? null).slice(0, 700))); };
(async () => {
  const L = { ws: null, gelen: [] };
  const H = await open({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'], perms: ['microphone'], extra: { 'set.autoListen': '0', 'teklif.kapali': true }, ctxOpts: {serviceWorkers:'block'}, setup: async c => {
    // WebKit'te bağlam açıldıktan sonra eklenen betik ilk sekmede atlanabilir.
    // Ses kaynağını test sayfasındaki uygulama betiklerinden önce kur ve işaretle.
    const fixture=async script=>{
      // Test sunucusuna ait ayrı bir JavaScript dosyası. Belge politikası aynen kalır.
      const source='window.__fakeStart=!!navigator.mediaDevices;('+script.toString()+')();';
      await c.route(process.env.SATURN_URL+'test-input.js',r=>r.fulfill({contentType:'application/javascript',body:source}));
      await c.route(process.env.SATURN_URL,async route=>{
        const upstream=await route.fetch();
        const html=await upstream.text();
        if(!/<script/i.test(html))throw Error('Başlangıç sayfası eksik');
        const tag='<script src="./test-input.js"></script>';
        await route.fulfill({response:upstream,body:html.replace(/<script/i,()=>tag+'<script')});
      });
    };
    await require('./canli-ses-576.cjs')({addInitScript:fixture});
    await c.routeWebSocket(/BidiGenerateContent/, ws => { L.ws = ws; ws.onMessage(raw => { let m = {}; try { m = JSON.parse(raw); } catch { return; } if (m.setup) return ws.send(JSON.stringify({ setupComplete: {} })); if (!m.realtimeInput) L.gelen.push(m); }); }); } });
  const p = H.p, yolla = o => L.ws.send(JSON.stringify(o)), ses = { modelTurn: { parts: [{ inlineData: { mimeType: 'audio/pcm;rate=24000', data: Buffer.alloc(4800).toString('base64') } }] } };
  const fixture=await p.evaluate(()=>[window.__fakeStart,navigator.mediaDevices?.getUserMedia?.name,navigator.mediaDevices===window.__saturnTestDevices]);
  console.log('FIXTURE',JSON.stringify(fixture));
  if(fixture[0]!==true||!fixture[2])throw Error('Yapay ses kurulmadı');
  await p.evaluate(()=>{
    window.audioTest={injected:window.__fakeStart,device:!!navigator.mediaDevices,input:!!navigator.mediaDevices?.getUserMedia,source:!!window.AudioContext?.prototype?.createMediaStreamDestination};
    const old=AudioHub.mic,cap=AudioHub.capture;
    AudioHub.mic=async function(...args){
      try{const stream=await old.apply(this,args);audioTest.track=stream.getAudioTracks()?.[0]?.readyState;return stream}
      catch(e){audioTest.micError=String(e.message||e).slice(0,135);throw e}
    };
    AudioHub.capture=function(...args){try{return cap.apply(this,args)}catch(e){audioTest.captureError=String(e.message||e).slice(0,135);throw e}};
    addEventListener('jarvis-live-ended',()=>audioTest.end=true);
    addEventListener('jarvis-live-ariza',e=>audioTest.failure=String(e.detail?.msg||'').slice(0,110));
    // Deneme sayfasında kullanıcı etkinliği ile başlat. Tuşu komut olarak işleme.
    window.addEventListener('keydown',e=>{
      e.stopImmediatePropagation();e.preventDefault();
      audioTest.gesture=navigator.userActivation?.isActive;audioTest.key=e.isTrusted;
      window.startPending=jarvisLive.start();
    },{capture:true,once:true});
  });
  await p.keyboard.press('F8');
  await p.waitForFunction(()=>Boolean(window.startPending),null,{timeout:12000,polling:100});
  await p.evaluate(()=>window.startPending);
  console.log('START',await p.evaluate(()=>JSON.stringify({...audioTest,inputs:window.__saturnInputCalls})));
  const tracks=await p.evaluate(()=>window.__saturnTestAudio?.map(s=>[s.ac.state,s.out.stream.getAudioTracks()[0]?.readyState])||[]);
  ok('Yapay mikrofon kaynağı gerçekten kullanıldı',tracks.some(([ctx,track])=>ctx==='running'&&track==='live'),tracks);
  try {
    await p.waitForFunction(()=>jarvisLive.state()?.ready,null,{timeout:15000,polling:100});
    ok('CANLI açıldı (sahte sunucu)',true);
  } catch {
    const state=await p.evaluate(()=>({active:jarvisLive.active(),attempts:jarvisLive.state()?.attempts.map(a=>a.code),audio:AudioHub.ctx?.state,online:navigator.onLine}));
    console.log('AUDIO',await p.evaluate(()=>JSON.stringify({...audioTest,ac:window.__saturnTestAudio?.map(x=>x.ac.state)})));
    throw Error('CANLI kurulamadı '+JSON.stringify({...state,socket:!!L.ws,errors:H.errs.length}));
  }
  const tur = async (soz, { arac = '', cevap = 'Tamam, yaptım.', bekle = 1400 } = {}) => {
    const status=await p.evaluate(()=>({active:jarvisLive.active(),ready:jarvisLive.state()?.ready,track:AudioHub.stream?.getAudioTracks()[0]?.readyState}));
    if(!status.ready||status.track!=='live')throw Error('Komuttan önce ses hattı kapalı '+JSON.stringify(status));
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
