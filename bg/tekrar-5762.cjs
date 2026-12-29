// 57.6.2 – katalogdaki her satır için sentetik giriş, yalnızca sınıflar ve sayıların kaydı.
//   karar (yerel KOMUT / yapay zekâya düştü) · çağrılan modül · dönen metin · ANA EKRANDA gerçekten görünen panel/balon · hata/izin/anahtar engeli.
// TAKLİT ortam: dış ağ KAPALI (yalnız sahte Gemini), onay pencereleri otomatik REDDEDİLİR, window.open/paylaş yalnız kaydedilir. Gerçek cihaz testi DEĞİLDİR.
// Kullanım: node bg/komut-haritasi.cjs [başla] [bitir] [çıktı.json]   (SATURN_URL, varsayılan http://localhost:8000/)
const { open } = require('./ortak.cjs'); const fs = require('fs');
const BAS = +process.argv[2] || 0, BIT = +process.argv[3] || 1e9, OUT = process.argv[4] || 'komut-haritasi.json', PARTI = 7;
const GUVENLI_DEGIL = /\b(sil|sifirla|temizle|kaldir|gonder|ara\b|odeme|harca|satin|yayinla|paylas|acil|panik|kapat bilgisayar|yeniden baslat|guncelle|kur\b)/; // yine de çalışır: onaylar reddedilir, dış ağ kapalı
async function sayfa() {
  return open({ctxOpts:{serviceWorkers:'block',acceptDownloads:false}, reply: () => 'Sohbet cevabı.', setup: async ctx => {
    await ctx.routeWebSocket(/.*/,()=>{}); await ctx.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin==='http://localhost:8000'||u.origin==='https://generativelanguage.googleapis.com')return r.fallback();return r.fulfill({status:503,body:'offline'});});
    await ctx.addInitScript(() => { window.__dis = []; const rec = (k, x) => window.__dis.push(k + ':' + String(x).slice(0, 80));
      const W0 = window.WebSocket; window.WebSocket = function (u, ...x) { if (/^wss?:\/\/(localhost|127\.0\.0\.1)/.test(String(u))) return new W0(u, ...x); rec('ws', String(u).replace(/\?.*/, '')); const f = new EventTarget(); f.readyState = 3; f.send = () => {}; f.close = () => {}; setTimeout(() => { try { f.onerror?.(new Event('error')); f.onclose?.({ code: 1006, reason: 'taklit: dış ağ kapalı' }); } catch {} }, 20); return f; }; Object.assign(window.WebSocket, { CONNECTING: 0, OPEN: 1, CLOSING: 2, CLOSED: 3 });
      window.open = (u) => { rec('open', u); return null; }; try { navigator.share = async d => rec('share', d?.url || d?.title || ''); } catch {}
      window.confirm = m => { rec('confirm', m); return false; }; window.alert = m => rec('alert', m); window.prompt = m => { rec('prompt', m); return null; };
      setTimeout(() => { try { window.confirmAction = async m => { rec('onay', m); return false; }; } catch {} }, 2000); });
  } });
}
const gorunur = () => { const out = []; for (const e of document.querySelectorAll('body *[id]')) { if (e.closest('#feed') || e.id === 'denemeIzi') continue; const r = e.getBoundingClientRect(); if (r.width < 60 || r.height < 40) continue; const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.05) continue; if (e.parentElement?.closest('[id]') && out.includes(e.parentElement.closest('[id]').id)) continue; out.push(e.id); } return out; };
(async () => {
  const K0 = await (async () => { const H = await sayfa(); const k = await H.p.evaluate(() => window.jarvisKomutlar.KAT); await H.b.close(); return k; })();
  const indices=[2675, 2635, 2564, 2523, 2451, 2411, 2396, 2394, 2393, 2392, 2391, 2390, 2389, 2388, 2387, 2386, 2385, 2384, 2383, 2372, 2340, 2300, 2258, 2256, 2255, 2254, 2253, 2252, 2251, 2250, 2249, 2248, 2228, 2186, 2145, 2115, 2034, 2002, 1983, 1982, 1981, 1980, 1979, 1963, 1922, 1911, 1909, 1901, 1900, 1899, 1894, 1893, 1892, 1891, 1889, 1872, 1871, 1849, 1828, 1827, 1810, 1789, 1788, 1787, 1735, 1696, 1665, 1624, 1584, 1551, 1511, 1471, 1439, 1399, 1393, 1392, 1391, 1359, 1326, 1286, 1246, 1214, 1174, 1134, 1100, 1060, 1020, 988, 932, 904, 903, 876, 836, 796, 764, 724, 695, 694, 693, 692, 684, 651, 611, 588, 587, 571, 539, 499, 469, 468, 467, 466, 465, 464, 463, 462, 461, 460, 459, 458, 457, 456, 455, 454, 453, 452, 451, 450, 449, 448, 447, 446, 445, 426, 385, 347, 315, 274, 230, 201, 193, 185, 161, 122, 50, 10].slice(BAS,BIT), K=indices.map(i=>K0[i]); const R = []; let H = null, n = 0;
  for (const [ph, mod] of K) {
    if (!H || n % PARTI === 0) { try { await H?.b.close(); } catch {} H = await sayfa();
        H.defects=[];
        H.p.on('pageerror',e=>{
          const m=e.message||'';
          const category=/service.?worker|sandboxed/i.test(m)?'SW/sandbox':/fetch|Load failed|NetworkError|connection/i.test(m)?'network':/permission|not allowed|denied/i.test(m)?'permission':/not defined/i.test(m)?'reference':/null|undefined/i.test(m)?'empty':/media|play|audio/i.test(m)?'media':'other';
          const loc=String(e.stack||'').match(/localhost:8000\/([a-z0-9_.-]+\.js)(?:\?[^: ]*)?:(\d+)/i);
          H.defects.push([category,String(e.name).replace(/[^a-zA-Z]/g,'').slice(0,35),loc?loc[1]+':'+loc[2]:'-'].join(' '));
        });
        await H.p.waitForFunction(() => [...document.querySelectorAll('#feed .msg.ai')].some(b => /sistem özeti/.test(b.textContent)), null, { timeout: 7000 }).catch(() => {}); await H.p.waitForTimeout(800); /* açılış özeti ilk komutun cevabı sanılmasın */ }
    n++; const p = H.p; const t0 = Date.now();
    try {
      await p.waitForFunction(() => !!window.jarvisSesAgi?.T, null, { timeout: 15000 }); const once = await p.evaluate(g => (window.__ttErr='',window.__done=false,window.__begin=performance.now(),{ gor: (new Function('return ' + g))()(), ai: document.querySelectorAll('#feed .msg.ai').length, ev: window.jarvisSesAgi.T.ev.length, dis: window.__dis.length, err: 0 }), gorunur.toString());
      const yz0 = H.asked.length, e0 = H.errs.length,d0=H.defects.length;
      await p.evaluate(t => { window.__tt = typedTurn(t, false).catch(e => { window.__ttErr = e.message; }).finally(()=>{window.__done=Math.round(performance.now()-window.__begin);}); }, ph);
      await p.waitForTimeout(1600);
      const s = await p.evaluate(([o, g]) => { const gor = (new Function('return ' + g))()(); const ai = [...document.querySelectorAll('#feed .msg.ai')].slice(o.ai).map(b => (b.querySelector('span:not(.who)') || b).textContent.replace(/Kopyala.*$/s, '').trim().slice(0, 160));
        const ev = window.jarvisSesAgi.T.ev.slice(o.ev); const k = ev.filter(e => e.k === 'karar')[0];
        return { done:window.__done, err:!!window.__ttErr, yeniPanel: gor.filter(x => !o.gor.includes(x)), kapanan: o.gor.filter(x => !gor.includes(x)), ai, karar: k ? k.d : 'kayıt yok', ozet: k?.s || '', islem: ev.filter(e => e.k === 'işlem').map(e => e.d).slice(0, 3), dis: window.__dis.slice(o.dis), url: location.pathname + location.search }; }, [once, gorunur.toString()]);
      const yz = H.asked.length - yz0, hata = H.errs.slice(e0);
      const metin = s.ai.join(' | ');
      const yalinYZ = s.ai.length && s.ai.every(x => /^(SATÜRN)?\s*Sohbet cevabı\.?$/.test(x.replace(/\s+/g, ' ').trim()));
      const sinif = hata.length ? 'sayfa_hatasi' : /kayıtlı bir .* komutu, ama şu an çalıştıracak açık/.test(metin) ? 'baglam_gerekli' : s.karar === 'kayıt yok' && s.ai.length ? (yz && yalinYZ ? 'yapay_zekaya_dustu' : yz ? 'modul_yz_ile_gorundu' : 'yerel_gorundu_ust_katman') : s.karar === 'KOMUT' ? (/(^|\| )\s*(SATÜRN)?\s*⚠|başarısız|bulunamadı|anahtar(ı|ını)? (yok|gerek|gir|ekle)|izin(i)? (ver|gerek|yok|reddedildi)|bağlantı(sı)? (yok|kur|kesildi)|kurulu değil|bağlı değil|desteklemiyor|açılamadı|erişilemedi|ulaşılamadı|yanıt alınamadı|çalışmıyor/i.test(metin + s.ozet) ? 'engel_veya_hata' : (s.yeniPanel.length || s.ai.length || s.islem.length || s.dis.length) ? 'yerel_gorundu' : 'yerel_gorunur_sonuc_yok') : yz ? 'yapay_zekaya_dustu' : 'belirsiz';
      const note=metin+' '+s.ozet;const flags=[/yükleniyor|hazırlanıyor|bekleyin|araştırıyorum|arıyorum|alınıyor|deniyorum|getiriliyor|açılıyor|başlatılıyor|taranıyor|çalışıyor…|inceliyorum|hesaplanıyor/i,/izin|erişim|onay/i,/anahtar|api key|kota/i,/bilgisayar|PC |yardımcı/i,/bağlantı|çevrimdışı|internet|ağ hatası/i,/bulunamadı|bulamadım|mevcut değil|kayıt yok/i,/⚠|hata oluştu|başarısız|yapamadım|açılamadı|bağlı değil/i,/ayarlar|etkinleştir|kurulu değil|desteklemiyor/i].map((r,i)=>r.test(note)?i:'').join('');
      R.push([indices[R.length],sinif,s.ai.length,s.yeniPanel.length,s.islem.length,s.dis.length,yz,s.done,flags,+s.err,hata.length,[...new Set(H.defects.slice(d0))].slice(0,6)]);
      if (s.url !== '/' && !/^\/\?/.test(s.url)) { try { await H.b.close(); } catch {} H = null; n = 0; }
    } catch (e) { R.push([indices[R.length],/context was destroyed|navigat|reading 'T'|Target page, context or browser has been closed/i.test(e.message) ? 'sayfa_yenilendi' : 'cokme']); try { await H.b.close(); } catch {} H = null; n = 0; }
    if (R.length % 100 === 0) { fs.writeFileSync(OUT, JSON.stringify(R)); console.log('ilerleme', BAS + R.length); }
  }
  try { await H?.b.close(); } catch {} fs.writeFileSync(OUT, JSON.stringify(R));
  fs.writeSync(1,'RETRY62 '+require('zlib').deflateSync(JSON.stringify(R)).toString('base64')+'\n');
  console.log('BITTI',BAS,R.length);process.exit(0);
})().catch(e => { console.error('ÇÖKTÜ', e.message); process.exit(1); });

