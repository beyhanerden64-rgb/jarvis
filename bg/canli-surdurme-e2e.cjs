// CI (55.2.0): CANLI oturum sürdürme — Gemini Live belgesine göre (ai.google.dev live-api/session-management):
// sıkıştırma olmadan sesli oturum 15 dk, kameralı 2 dk; bağlantı ~10 dk'da sunucu tarafından yenilenir. Kurulum mesajı
// contextWindowCompression + sessionResumption taşımalı, sunucunun verdiği tutamaç (newHandle) saklanıp yeniden bağlanırken
// gönderilmeli (konuşma bağlamı korunur); sunucu eski tutamacı reddederse tutamaçsız yeni oturum açılmalı (takılmamalı).
// SAHTE Gemini Live (Playwright routeWebSocket) + sahte mikrofon. Gerçek cihaz testi değildir.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 400))); };
(async () => {
  const L = { socks: [], setups: [], redHandle: '', sessiz: 0 };
  const H = await open({
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'], perms: ['microphone'],
    ctxOpts:{serviceWorkers:'block'},extra:{'set.autoListen':'0','teklif.kapali':true},
    setup: async ctx => {
      await require('./canli-ses-576.cjs')(ctx);
      await ctx.routeWebSocket(/BidiGenerateContent/, ws => {
        L.socks.push(ws);
        ws.onMessage(raw => {
          let m = {}; try { m = JSON.parse(raw); } catch { return; }
          if (!m.setup) return;
          L.setups.push(m.setup);
          const h = m.setup.sessionResumption?.handle;
          if (L.sessiz > 0) { L.sessiz--; return; } /* ağ yokmuş gibi: kurulum cevapsız kalır → 9 sn bekçi */
          if (h && h === L.redHandle) { ws.close({ code: 1008, reason: 'Invalid session resumption handle' }).catch(() => {}); return; }
          ws.send(JSON.stringify({ setupComplete: {} }));
        });
      });
    },
  });
  const p = H.p, son = () => L.socks.at(-1);
  const hazir = async () => p.waitForFunction(() => window.jarvisLive?.state?.()?.ready, null, { timeout: 15000 }).then(() => true).catch(() => false);
  await p.evaluate(() => window.jarvisLive.start());
  const connected = async (from,minimum,stage) => {
    const end=Date.now()+20000;
    while(Date.now()<end && L.setups.length<from+minimum)await new Promise(done=>setTimeout(done,50));
    const ready=L.setups.length>=from+minimum && await hazir();
    if(!ready) {
      const diag=await p.evaluate(()=>({active:jarvisLive.active(),ready:jarvisLive.state()?.ready,online:navigator.onLine,
        attempts:jarvisLive.state()?.attempts?.map(a=>a.code),track:AudioHub.stream?.getAudioTracks()[0]?.readyState}));
      throw Error(stage+' '+JSON.stringify({...diag,connections:L.setups.length-from,expected:minimum}));
    }
  };
  const r1 = await hazir();
  const s1 = L.setups.at(-1) || {};
  ok('CANLI açıldı (sahte sunucu)', r1, JSON.stringify(await p.evaluate(() => window.jarvisLive.state?.())));
  ok('kurulum: bağlam sıkıştırma açık (15 dk / kameralı 2 dk sınırı kalkar)', !!s1.contextWindowCompression?.slidingWindow, JSON.stringify(Object.keys(s1)));
  ok('kurulum: oturum sürdürme istenmiş', !!s1.sessionResumption, JSON.stringify(Object.keys(s1)));
  // sunucu tutamaç verir, sonra GoAway + bağlantıyı yeniler
  son().send(JSON.stringify({ sessionResumptionUpdate: { newHandle: 'TUTAMAC-1', resumable: true } }));
  await p.waitForTimeout(200);
  son().send(JSON.stringify({ sessionResumptionUpdate: { resumable: false } })); // tutamaçsız güncelleme eskisini silmemeli
  son().send(JSON.stringify({ goAway: { timeLeft: '5s' } }));
  await p.waitForTimeout(200);
  const n1 = L.setups.length; await son().close({ code: 1000, reason: 'session reset' }).catch(() => {});
  await connected(n1,1,'Yenileme');
  const s2 = L.setups[n1] || {};
  ok('yeniden bağlanırken aynı tutamaç gönderilir (konuşma bağlamı korunur)', s2.sessionResumption?.handle === 'TUTAMAC-1', JSON.stringify(s2.sessionResumption) + ' · kurulum sayısı ' + L.setups.length);
  ok('yeniden bağlandı', await hazir(), JSON.stringify(await p.evaluate(() => window.jarvisLive.state?.())));
  // ağ kopması: ilk yeniden bağlanma denemesi zaman aşımına uğrar — bu RET değildir, geçerli tutamaç atılmamalı
  son().send(JSON.stringify({ sessionResumptionUpdate: { newHandle: 'TUTAMAC-AG', resumable: true } }));
  await p.waitForTimeout(200);
  L.sessiz = 1; const na = L.setups.length; await son().close({ code: 1001, reason: 'going away' }).catch(() => {});
  await connected(na,2,'Kesinti sonrası');
  const ag = L.setups.slice(na).map(s => s.sessionResumption?.handle || null);
  ok('ağ kopmasında zaman aşımı tutamacı silmez (bağlanınca kaldığı yerden sürer)', ag.length >= 2 && ag.at(-1) === 'TUTAMAC-AG', JSON.stringify(ag));
  // tutamaç süresi dolmuş: sunucu reddeder → tutamaçsız yeni oturum, aynı biçimle
  L.redHandle = 'TUTAMAC-2';
  son().send(JSON.stringify({ sessionResumptionUpdate: { newHandle: 'TUTAMAC-2', resumable: true } }));
  await p.waitForTimeout(200);
  const n2 = L.setups.length; await son().close({ code: 1001, reason: 'going away' }).catch(() => {});
  await connected(n2,2,'Eski oturumun reddi');
  const sonra = L.setups.slice(n2);
  ok('eski tutamaç reddedilince tutamaçsız yeni oturum açılır, takılmaz', await hazir() && sonra[0]?.sessionResumption?.handle==='TUTAMAC-2' && sonra.some(s => s.sessionResumption && !s.sessionResumption.handle && s.contextWindowCompression), JSON.stringify(sonra.map(s => s.sessionResumption || null)));
  ok('sayfa hatası yok', !H.errs.filter(e => !/serviceWorker|Service worker/.test(e)).length, H.errs.join(' ; '));
  await p.evaluate(() => window.jarvisLive.stop?.()).catch(() => {});
  await H.b.close();
  process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });
