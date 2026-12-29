// 57.6.3 – katalogdaki her satır için sentetik giriş, yalnızca sınıflar ve sayıların kaydı.
//   karar (yerel KOMUT / yapay zekâya düştü) · çağrılan modül · dönen metin · ANA EKRANDA gerçekten görünen panel/balon · hata/izin/anahtar engeli.
// TAKLİT ortam: dış ağ KAPALI (yalnız sahte Gemini), onay pencereleri otomatik REDDEDİLİR, window.open/paylaş yalnız kaydedilir. Gerçek cihaz testi DEĞİLDİR.
// Kullanım: node bg/komut-haritasi.cjs [başla] [bitir] [çıktı.json]   (SATURN_URL, varsayılan http://localhost:8000/)
const { open } = require('./ortak.cjs'); const fs = require('fs');
const BAS = +process.argv[2] || 0, BIT = +process.argv[3] || 1e9, OUT = process.argv[4] || 'sonuc-'+BAS+'.json', PARTI = 40;
const GUVENLI_DEGIL = /\b(sil|sifirla|temizle|kaldir|gonder|ara\b|odeme|harca|satin|yayinla|paylas|acil|panik|kapat bilgisayar|yeniden baslat|guncelle|kur\b)/; // yine de çalışır: onaylar reddedilir, dış ağ kapalı
async function sayfa() {
  return open({ctxOpts:{acceptDownloads:false}, reply: () => 'Sohbet cevabı.', setup: async ctx => {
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
  const indices=K0.map((_,i)=>i).slice(BAS,BIT), K=indices.map(i=>K0[i]); const R = []; let H = null, n = 0;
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
      await p.waitForFunction(() => !!window.jarvisSesAgi?.T, null, { timeout: 15000 }); const once = await p.evaluate(g => (window.__ttErr='',window.__done=false,window.__begin=performance.now(),{ gor: (new Function('return ' + g))()(), ai: document.querySelectorAll('#feed .msg.ai').length, ops:opLog.map(x=>x.id), ev: window.jarvisSesAgi.T.ev.length, dis: window.__dis.length, err: 0 }), gorunur.toString());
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
      const late=s.done===false || /[06]/.test(flags) || sinif==='engel_veya_hata';
      // Sadece sayılar ve durum sınıfı. Ne kullanıcı metni ne de adresler kayda girer.
      const after=async()=>p.evaluate(o=>{
         const old=new Set(o.ops), fresh=opLog.filter(x=>x.id && !old.has(x.id));
         const usage=usageOps().filter(x=>x.id && !old.has(x.id));
         const code=x=>!x?0:({'başarılı':1,'başarısız':2,'beklemede':3,'iptal':4})[opState(x.status)]||5;
         const state=fresh.at(-1), last=usage.at(-1);
         return [window.__done||false,document.querySelectorAll('#feed .msg.ai').length-o.ai,code(state),!!window.__ttErr,
           code(last),fresh.length,usage.length,fresh.filter(x=>isProbeOp(x)&&code(x)===2).length,
           usage.filter(x=>code(x)===2).length,!!state&&isProbeOp(state),
           last&&code(last)===2?['Ayrıntı gizli','Kota veya istek sınırı','İzin veya erişim sorunu','Zaman aşımı','Bağlantı sorunu','Sonuç alınamadı','Sistem kontrolünde sorun','Neden doğrulanamadı'].indexOf(opReason(last))+1:0];
      },once);
      const first=await after();
      let second=null;
      if(late||first[4]===2||first[4]===3){await p.waitForTimeout(3400);second=await after()}
      const kinds=[...new Set(s.dis.map(z=>z.split(':')[0]).filter(k=>['open','share','ws','confirm','alert','prompt','onay'].includes(k)))];
      R.push([indices[R.length],sinif,s.ai.length,s.yeniPanel.length,s.islem.length,s.dis.length,yz,s.done,flags,+s.err,hata.length,[...new Set(H.defects.slice(d0))].slice(0,6),first,second,kinds]);
      if (s.url !== '/' && !/^\/\?/.test(s.url)) { try { await H.b.close(); } catch {} H = null; n = 0; }
    } catch (e) { R.push([indices[R.length],/context was destroyed|navigat|reading 'T'|Target page, context or browser has been closed/i.test(e.message) ? 'sayfa_yenilendi' : 'cokme']); try { await H.b.close(); } catch {} H = null; n = 0; }
    if (R.length % 100 === 0) { fs.writeFileSync(OUT, JSON.stringify(R)); console.log('ilerleme', BAS + R.length); }
  }
  try { await H?.b.close(); } catch {} fs.writeFileSync(OUT, JSON.stringify(R));
  fs.writeSync(1,'DERIN63 '+require('zlib').deflateSync(JSON.stringify(R)).toString('base64')+'\n');
  if(R.length!==BIT-BAS||R.some(x=>x[1]==='cokme'||x[9]))throw Error('Eksik tur veya beklenmeyen hata');
  console.log('BITTI',BAS,R.length);process.exit(0);
})().catch(e => { console.error('ÇÖKTÜ', e.message); process.exit(1); });

