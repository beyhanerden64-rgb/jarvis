'use strict';
/* SATÜRN 49.1 — KURTARMA AĞI (bilgisayarda “hiç cevap vermiyor” sorununa karşı)
 * Neden: 97 modül yerel komutları (localCommand), 20+ modül düşünmeyi (think) ve yazılı komutu (typedTurn) zincirleme sarıyor.
 * Zincirdeki TEK bir modül o cihaza özgü bir veriyle hata atarsa, think() “senin mesajın” balonu çıkmadan düşüyor ve
 * temel typedTurn hatayı yutup yalnız küçük durum satırına “Yanıt alınamadı” yazıyordu → ekranda HİÇBİR cevap görünmüyordu.
 * Bu modül EN DIŞ katmandır (en son yüklenir):
 *  1 yerel komut zinciri hata atarsa → hata kaydedilir, temel yerel komutlarla devam edilir (yoksa yapay zekâya geçilir)
 *  2 düşünme zinciri ekrana hiçbir şey koymadan hata atarsa → temel düşünme yolundan yanıtlanır
 *  3 yazılı/sesli komut 9 sn içinde ekranda hiçbir iz bırakmazsa (takılma) → görünür uyarı + temel yoldan yanıt
 *  4 bir yanıt 4 dakikadan uzun “düşünüyorum”da takılırsa → durdurulur, yeni komut verilebilir
 *  5 “neden cevap vermiyorsun” / “sistem tanısı”: ölçülen durum (anahtar, internet, sürüm sabitleme, acil durdurma, misafir,
 *    konuşmacı kilidi, CANLI ses, mikrofon izni, son hatalar ve hangi dosyadan geldikleri)
 *  6 “sistemi kurtar” ve adres çubuğunda ?kurtar=1 → takılı durumları temizler (aşağıda tek tek yazılır, hepsi geri alınabilir) */
(() => {
  const S = { get: (k, d) => store.get('kurtar.' + k, d ?? null), set: (k, v) => store.set('kurtar.' + k, v) };
  const NOW = () => Date.now();
  const short = (s, n) => { s = String(s ?? ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).replace(/[’'?!.]/g, '').replace(/\s+/g, ' ').trim();
  const B = window.__base || {};
  const stat = { tur: 0, yerelHata: 0, dusunmeKurtarma: 0, komutKurtarma: 0, takilma: 0, uzunYanit: 0 };

  /* ---------- hata kaydı (yeniden açılışta da okunur) ---------- */
  // Eski veya yarım kalmış bir günlük, kurtarma katmanının yüklenmesini engellememeli.
  const errs = [];
  try {
    const saved = S.get('hatalar', []);
    if (Array.isArray(saved)) {
      for (let i = saved.length - 1; i >= 0 && errs.length < 15; i--) {
        const row = saved[i];
        if (!Number.isFinite(row?.t) || Math.abs(row.t) > 8640000000000000 || typeof row.m !== 'string') continue;
        errs.unshift({ t: row.t, m: short(row.m, 180), src: typeof row.src === 'string' ? row.src.slice(0, 60) : '' });
      }
    }
  } catch { /* Depo okunamasa da yeni olayları bellekte tut. */ }
  const srcOf = e => { const m = String(e?.stack || '').match(/\/([\w\-]+\.js)(?:\?[^:\s)]*)?:(\d+)/); return m ? m[1] + ':' + m[2] : ''; };
  function rec(m, src) { errs.push({ t: NOW(), m: short(m || '?', 180), src: String(src || '').slice(0, 60) }); while (errs.length > 25) errs.shift(); try { S.set('hatalar', errs.slice(-15)); } catch {} }
  addEventListener('error', e => { if (!e.message || /^__tatbikat/.test(e.message)) return; rec(e.message, (String(e.filename || '').split('/').pop().split('?')[0]) + (e.lineno ? ':' + e.lineno : '')); });
  addEventListener('unhandledrejection', e => { const r = e.reason; if (r?.name === 'AbortError') return; rec(r?.message || r, srcOf(r)); });
  const feedN = () => document.querySelectorAll('#feed .msg').length;
  // Açılış ve arka plan kartları komut yanıtı sayılmaz. Önceki turun gecikmiş yanıtını da ayır.
  const replyCount = () => document.querySelectorAll('#feed .msg.ai[data-tur="1"]:not(.krsTanitim):not(.gec)').length;
  const busy = () => { try { return (typeof answering !== 'undefined' && answering) || (typeof phase !== 'undefined' && (phase === 'thinking' || phase === 'speaking')); } catch { return false; } };

  /* ---------- 1 yerel komut zinciri ---------- */
  // Yalnız sonucu değiştirmeyen dar bir soru kümesinde, kesin hatadan sonra yedek yol.
  // Cevabın gecikmesi işlemin gerçekleşmediğini göstermez.
  const retryRead = text => typeof text === 'string' &&
    /^(?:saat kac|saat kac oldu|bugun gunlerden ne|bugun ayin kaci|tarih ne|merhaba|selam|nasilsin|hesapla|(?:hesapla )?[0-9]{1,8}\s*[-+*/]\s*[0-9]{1,8})$/.test(fold(text));
  const uncertain = 'İşlemin sonucunu doğrulayamadım. Tekrar çalıştırmadım. İşlem geçmişini kontrol edebilirsin.';
  let generation = 0;
  function cancelPending() { generation++; }
  const hasPanel = () => !!document.querySelector('.mw-root:not([hidden]) .mw-win, .sheet:not([hidden])');
  const inner = { lc: localCommand, th: think, tt: typedTurn };
  localCommand = text => {
    try { return inner.lc(text); }
    catch (e) {
      if (e?.name === 'AbortError') return 'İptal edildi.';
      stat.yerelHata++; rec('yerel komut zincirinde hata', srcOf(e));
      if (!retryRead(text) || e?.status || hasPanel()) return uncertain;
      if (B.localCommand && B.localCommand !== inner.lc) { try { return B.localCommand(text); } catch (e2) { rec('temel yerel komutta hata', srcOf(e2)); return uncertain; } }
      return null; /* null → yapay zekâ yanıtlar */
    }
  };

  /* ---------- 2 düşünme zinciri ---------- */
  think = async (text, o = {}) => {
    const id = generation, n0 = feedN();
    try { return await inner.th(text, o); }
    catch (e) {
      if (e?.name === 'AbortError' || o?.__kurtar || id !== generation) throw e;
      rec('düşünme zincirinde hata', srcOf(e));
      const kod = e instanceof TypeError || e instanceof ReferenceError || e instanceof SyntaxError || /is not a function|Cannot read|is not defined|undefined/.test(String(e?.message)); /* yalnız KOD hatası kurtarılır; 429/ağ hataları kendi yolunda kalır */
      if (kod && !e?.status && !o?.image && !o?.signal?.aborted && !hasPanel() && feedN() === n0 && retryRead(text) && B.think && B.think !== inner.th) {
        stat.dusunmeKurtarma++;
        return B.think(text, { ...o, __kurtar: 1 });
      }
      throw e;
    }
  };

  /* ---------- 3 yazılı/sesli komut: hata + takılma koruması ---------- */
  typedTurn = async (text, voiceTurn = false) => {
    stat.tur++;
    const id = ++generation, n0 = feedN(), replies = replyCount(), q = String(text ?? '');
    let done = false, warned = false, waiting = null;
    const guard = setTimeout(() => {
      if (done || id !== generation || replyCount() !== replies || busy() || !q.trim() || hasPanel()) return;
      stat.takilma++; warned = true;
      rec('komut 9 sn yanıtsız kaldı');
      try { waiting = bubble('ai', 'Komutun sonucu henüz gelmedi. İkinci kez çalıştırmadım.'); } catch {}
    }, 9000);
    try { return await inner.tt(text, voiceTurn); }
    catch (e) {
      if (e?.name === 'AbortError' || id !== generation) return;
      clearTimeout(guard);
      rec('komut işlenirken hata', srcOf(e));
      if (warned && waiting?.body?.isConnected) waiting.body.textContent = uncertain;
      if (!warned && !e?.status && feedN() === n0 && !hasPanel() && !busy() && B.typedTurn && B.typedTurn !== inner.tt && retryRead(q)) {
        stat.komutKurtarma++;
        try { return await B.typedTurn(q, voiceTurn); }
        catch (second) {
          if (second?.name === 'AbortError' || id !== generation) return;
          rec('temel komut yolunda hata', srcOf(second));
        }
      }
      if (!warned && feedN() === n0 && !hasPanel()) {
        try { bubble('ai', uncertain); } catch {}
      }
    } finally { done = true; clearTimeout(guard); }
  };

  /* ---------- 4 uzun takılma bekçisi ---------- */
  let ansSince = 0;
  setInterval(() => {
    let a = false; try { a = typeof answering !== 'undefined' && answering; } catch {}
    if (!a || window.jarvisUltron?.running?.()) { ansSince = 0; return; }
    if (!ansSince) ansSince = NOW();
    if (NOW() - ansSince > 240e3) { ansSince = 0; stat.uzunYanit++; rec('yanıt 4 dk takılı kaldı → durduruldu'); try { stopAll(); } catch {} try { note('⏱ Bir yanıt 4 dakikadır takılıydı; durdurdum. Yeni komut verebilirsin.'); } catch {} }
  }, 5000);

  /* ---------- 5 tanı ---------- */
  const swAsk = type => new Promise(res => {
    try { const c = navigator.serviceWorker?.controller; if (!c) return res(null); const ch = new MessageChannel(); const t = setTimeout(() => res(null), 2500); ch.port1.onmessage = e => { clearTimeout(t); res(e.data); }; c.postMessage({ type }, [ch.port2]); } catch { res(null); }
  });
  const micPerm = async () => { try { return (await navigator.permissions.query({ name: 'microphone' })).state; } catch { return 'bilinmiyor'; } };
  /* mikrofon GERÇEKTEN ses veriyor mu? (izin “verildi” olsa da Windows gizlilik ayarı / klavyedeki mikrofon-kapat tuşu / sürücü sesi sıfırlayabilir) */
  async function micSignal(ms = 1500) {
    let s, gec = false, zt; /* 55.2.1: izin verilmiş olsa da aygıt hiç yanıt vermeyebiliyor (Windows'ta görüldü) → 6 sn sonra bırak, geç gelen akışı kapat */
    try {
      const iste = navigator.mediaDevices.getUserMedia({ audio: true }); iste.then(x => { if (gec) x.getTracks().forEach(t => t.stop()); }, () => {});
      s = await Promise.race([iste, new Promise((_, no) => { zt = setTimeout(() => { gec = true; no(Object.assign(Error('zaman aşımı'), { name: 'ZamanAsimi' })); }, 6000); })]);
    } catch (e) { return { ok: false, asili: gec, neden: gec ? 'aygıt 6 sn içinde cevap vermedi' : 'açılamadı: ' + e.name }; } finally { clearTimeout(zt); }
    const t = s.getAudioTracks()[0]; await new Promise(r => setTimeout(r, ms)); const r = { ok: !t.muted && t.readyState === 'live', muted: t.muted, etiket: t.label };
    s.getTracks().forEach(x => x.stop()); return r;
  }
  const micAdvice = l => `🎙 MİKROFON SES VERMİYOR — tarayıcı izni var ama “${l || 'mikrofon'}” sistemden SIFIR ses alıyor (işletim sistemi sessize almış). SATÜRN bu yüzden seni duyamıyor. Çözüm:\n1) Klavyedeki mikrofon kapatma tuşuna bas (genelde F4/F8, üstünde 🎙 ve ışık var)\n2) Windows Ayarlar → Gizlilik ve güvenlik → Mikrofon → “Mikrofon erişimi” ve “Masaüstü uygulamalarının erişimi” AÇIK\n3) Ayarlar → Sistem → Ses → Giriş → doğru mikrofonu seç, “Mikrofonu test et” çubuğu oynamalı\nSonra sayfayı yenile ya da “mikrofonu test et” yaz.`;
  const keyOK = () => { try { return !!JSON.parse(localStorage.getItem('jarvisapp.key') || '""'); } catch { return false; } };
  const E = () => store.get('elsiz.olcum', {}) || {};
  async function facts() {
    const sekme = await countTabs(); const sw = await swAsk('surum'), m = E(); let sig = null; try { if ((await micPerm()) === 'granted') sig = await micSignal(1200); } catch {}
    let estop = null; try { estop = store.get('omega.estop', null); } catch {}
    let pendingConfirm = false; try { pendingConfirm = typeof confirmResolver !== 'undefined' && !!confirmResolver; } catch {}
    return {
      surum: (document.querySelector('script[src*="app.js?v="]')?.src.match(/v=([\d.]+)/) || [])[1] || '?',
      sw, anahtar: keyOK(), internet: navigator.onLine, estop: !!estop, misafir: !!window.jarvisUltra?.guest?.(),
      kilit: !!store.get('elsiz.kilit', false), imza: !!store.get('elsiz.sesImza', null), kilitRed: m.kilitRed || 0, kilitKabul: m.kilitKabul || 0,
      alkis: !!store.get('elsiz.alkis', false), konusma: store.get('set.talkMode', 'canli'), canli: !!window.jarvisLive?.active?.(),
      tanima: !!(window.SpeechRecognition || window.webkitSpeechRecognition), mik: await micPerm(), sinyal: sig, yanitliyor: busy(),
      onayBekliyor: pendingConfirm, sekme, dinleyen: owner, kesilme: aborts.length, pc: (() => { try { return typeof pcLocal !== 'undefined' && !!pcLocal; } catch { return false; } })(),
      depoKB: (() => { let kb = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); kb += (k.length + (localStorage.getItem(k) || '').length) * 2 / 1024; } } catch {} return Math.round(kb); })(),
      dolu: !!window.__storeFull,
    };
  }
  function problems(F) {
    const P = [];
    if (!F.anahtar) P.push(['KRİTİK', 'Bu cihazda yapay zekâ anahtarı yok → yalnız yerel komutlar yanıtlanır', 'Ayarlar → Gemini anahtarı (anahtarı sen girersin)']);
    if (!F.internet) P.push(['KRİTİK', 'İnternet yok', 'bağlantıyı kontrol et; yerel komutlar çalışır']);
    if (F.sw?.pin) P.push(['YÜKSEK', `Uygulama eski sürüme SABİTLENMİŞ (${F.sw.pin}) — yeni düzeltmeler gelmiyor`, '“sistemi kurtar” ya da adrese ?surum=son']);
    if (F.yanitliyor) P.push(['YÜKSEK', 'Bir önceki yanıt hâlâ sürüyor görünüyor', '“sistemi kurtar” (durdurur)']);
    if (F.onayBekliyor) P.push(['YÜKSEK', 'Cevaplanmamış bir onay sorusu bekliyor', '“evet” / “hayır” de ya da “sistemi kurtar”']);
    if (F.kilit && F.kilitRed >= 3 && F.kilitRed > F.kilitKabul) P.push(['YÜKSEK', `Konuşmacı kilidi sesli komutları reddediyor (ret ${F.kilitRed} · kabul ${F.kilitKabul}) — farklı mikrofonda ses imzası tutmayabilir`, '“konuşmacı kilidini kapat” ya da bu bilgisayarda “sesimi öğren”']);
    if (F.sinyal && !F.sinyal.ok) P.push(['KRİTİK', `Mikrofon izni var ama sistemden SIFIR ses geliyor (${F.sinyal.etiket || 'mikrofon'} sessizde) → SATÜRN seni duyamaz`, 'klavyedeki mikrofon tuşu / Windows Gizlilik → Mikrofon / Ses → Giriş']);
    if (F.sekme > 1) P.push(['YÜKSEK', `${F.sekme} SATÜRN sekmesi/penceresi açık — Chrome tek tanıyıcı çalıştırır; yalnız en son dokunulan dinler${F.dinleyen ? ' (bu sekme)' : ' (bu sekme DİNLEMİYOR)'}`, 'fazla sekmeleri kapat']);
    if (F.kesilme >= 5) P.push(['YÜKSEK', `Konuşma tanıma son 20 sn’de ${F.kesilme} kez kesildi (başka sekme/uygulama dinliyor)`, 'diğer sesli uygulamaları/sekmeleri kapat']);
    if (F.mik === 'denied') P.push(['YÜKSEK', 'Mikrofon izni tarayıcıda REDDEDİLMİŞ → sesli komut duyulamaz', 'adres çubuğundaki kilit simgesi → Mikrofon: İzin ver']);
    if (!F.tanima && F.konusma === 'klasik') P.push(['ORTA', 'Bu tarayıcıda konuşma tanıma yok', 'Chrome veya Edge kullan; ya da CANLI mod']);
    if (F.konusma !== 'klasik' && !F.anahtar) P.push(['ORTA', 'Konuşma modu CANLI ama anahtar yok → mikrofon klasik dinlemeye döner', '']);
    if (F.misafir) P.push(['ORTA', 'Misafir modu açık → kişisel komutlar kısıtlı', '“misafir modunu kapat”']);
    if (F.estop) P.push(['BİLGİ', 'Acil durdurma açık (yalnız otonom döngüler durur; komutların çalışır)', '“acil durdurmayı kaldır”']);
    if (F.dolu) P.push(['ORTA', 'Tarayıcı hafızası dolmuştu', '“hafızayı temizle” ya da eski sohbet arşivini sil']);
    return P;
  }
  async function diagText() {
    const F = await facts(), P = problems(F), son = errs.slice(-6).reverse();
    const files = {}; for (const e of errs) if (e.src) { const f = e.src.split(':')[0]; files[f] = (files[f] || 0) + 1; }
    return `🩺 SİSTEM TANISI (bu cihazda ölçüldü)\n• Sürüm ${F.surum}${F.sw ? ` · önbellek ${F.sw.cur}${F.sw.pin ? ` · ⚠ SABİT: ${F.sw.pin}` : ''}` : ' · servis çalışanı yok'}\n• Yapay zekâ anahtarı: ${F.anahtar ? 'var' : 'YOK'} · internet: ${F.internet ? 'var' : 'YOK'} · bilgisayar yardımcısı: ${F.pc ? 'bağlı' : 'yok'}\n• Konuşma: ${F.konusma === 'klasik' ? 'klasik' : 'CANLI'}${F.canli ? ' (açık)' : ''} · konuşma tanıma: ${F.tanima ? 'var' : 'yok'} · mikrofon izni: ${F.mik} · SATÜRN sekmesi: ${F.sekme}${F.dinleyen ? '' : ' (bu sekme dinlemiyor)'}${F.sinyal ? (F.sinyal.ok ? ' · ses sinyali: VAR' : ' · ses sinyali: YOK (sistem sessize almış)') : ''}\n• Konuşmacı kilidi: ${F.kilit ? `AÇIK (ret ${F.kilitRed}, kabul ${F.kilitKabul})` : 'kapalı'} · alkışla uyanma: ${F.alkis ? 'açık' : 'kapalı'}\n• Acil durdurma: ${F.estop ? 'açık' : 'kapalı'} · misafir: ${F.misafir ? 'açık' : 'kapalı'} · bekleyen onay: ${F.onayBekliyor ? 'VAR' : 'yok'} · depolama ${F.depoKB} KB\n• Kurtarma ağı (bu oturum): ${stat.tur} komut · yerel zincir hatası ${stat.yerelHata} · düşünme kurtarma ${stat.dusunmeKurtarma} · komut kurtarma ${stat.komutKurtarma} · takılma ${stat.takilma} · uzun yanıt ${stat.uzunYanit}\n${P.length ? 'SORUNLAR:\n' + P.map(([s, t, f]) => `• [${s}] ${t}${f ? ` → ${f}` : ''}`).join('\n') : '✓ Ölçülen bir engel yok.'}\nSON HATALAR:${son.length ? '\n' + son.map(e => `• ${new Date(e.t).toLocaleString('tr-TR')} ${e.m}${e.src ? ` (${e.src})` : ''}`).join('\n') : ' yok'}${Object.keys(files).length ? `\nHata kaynağı dosyalar: ${Object.entries(files).sort((a, b) => b[1] - a[1]).map(([f, n]) => `${f} ×${n}`).join(', ')}` : ''}\nOnarmak için: “sistemi kurtar”. Hiç yazı giremiyorsan adres: …/jarvis/?kurtar=1`;
  }

  /* ---------- 6 onarım ---------- */
  async function repair(hard = false) {
    const done = [];
    try { if (busy()) { stopAll(); done.push('takılı yanıt durduruldu'); } } catch {}
    try { if (typeof confirmResolver !== 'undefined' && confirmResolver) { confirmResolver(false); done.push('bekleyen onay sorusu “hayır” ile kapatıldı'); } } catch {}
    const sw = await swAsk('surum'); if (sw?.pin) { const r = await swAsk('coz'); if (r?.ok) done.push(`eski sürüm sabitlemesi kaldırıldı (${sw.pin} → ${r.cur}); sayfayı yenile`); }
    const F = await facts();
    if (F.konusma !== 'klasik' && (!F.anahtar || hard)) { store.set('set.talkMode', 'klasik'); const d = document.getElementById('talkMode'); if (d) d.value = 'klasik'; done.push('konuşma modu klasik dinlemeye alındı (geri: “canlı modu varsayılan yap”)'); }
    if (F.kilit && (hard || (F.kilitRed >= 3 && F.kilitRed > F.kilitKabul))) { store.set('elsiz.kilit', false); done.push('konuşmacı kilidi kapatıldı (geri: “konuşmacı kilidini aç”)'); }
    if (hard && F.alkis) { store.set('elsiz.alkis', false); done.push('alkışla uyanma kapatıldı (geri: “alkışla uyanmayı aç”)'); }
    if (F.misafir) done.push('ℹ misafir modu açık — kimlik doğrulamasıyla kapatılır: “misafir modunu kapat” (güvenlik gereği kendiliğinden kapatmıyorum)');
    S.set('sonOnarim', { t: NOW(), done });
    return `🛠 SİSTEMİ KURTAR${hard ? ' (kurtarma adresi)' : ''}\n${done.length ? done.map(d => '✓ ' + d).join('\n') : '✓ Temizlenecek takılı bir durum yoktu.'}\nAyrıntılı tanı: “neden cevap vermiyorsun”.${F.anahtar ? '' : '\n⚠ Bu cihazda yapay zekâ anahtarı yok — yalnız yerel komutlar yanıtlanır (anahtarı Ayarlar’dan sen girersin).'}`;
  }

  /* açılışta (bilgisayar/Android, izin önceden verilmişse): mikrofon sistemden sessize alınmışsa görünür uyar */
  if (!/iphone|ipad|ipod/i.test(navigator.userAgent)) setTimeout(async () => { try { if (document.hidden || (await micPerm()) !== 'granted') return; const mesgul = () => (typeof recorder !== 'undefined' && recorder.active) || (typeof voiceSession !== 'undefined' && voiceSession.active) || window.jarvisLive?.active?.() || (typeof wake !== 'undefined' && wake.rec) || (typeof answering !== 'undefined' && answering); if (mesgul()) return; /* 52.53: dinleme sürerken İKİNCİ mikrofon açılmaz (Android'de tanımayı kesip mikrofonu “gidip geldiriyordu”) */ const r = await micSignal(1500); stat.mikSessiz = r.muted ? 1 : 0; if (r.muted) { rec('mikrofon sistemden sessize alınmış: ' + (r.etiket || '')); note(micAdvice(r.etiket)); } } catch {} }, 7000);

  /* TEK DİNLEYİCİ: Chrome aynı anda yalnız BİR konuşma tanıyıcı çalıştırır. İki SATÜRN sekmesi/penceresi açıksa (ör. bilgisayar yardımcısı
   * “Hey Jarvis”te yeni sekme açtığında) ikisi 1,5 sn’de bir birbirinin dinlemesini KESİYOR (“aborted”) → ikisi de hiçbir şey duymuyordu.
   * Çözüm: en son açılan / dokunulan / öne gelen sekme dinler, diğerleri dinlemeyi bırakır. */
  const TAB = Math.random().toString(36).slice(2); let owner = true, peers = {};
  let bc = null; try { bc = new BroadcastChannel('saturn-dinleme'); } catch {}
  const claim = () => { if (!owner) { owner = true; } try { bc?.postMessage({ t: 'claim', id: TAB }); } catch {} };
  const yieldMic = () => { if (!owner) return; owner = false; stat.dinlemeDevri = (stat.dinlemeDevri || 0) + 1; try { wake.stop(); } catch {} /* 55.3: yalnız uyandırma değil, açık dinleme de bırakılır (konuşuyorsa kesilmez) */ try { if (voiceSession.active && ['starting', 'listening'].includes(voiceSession.phase)) voiceSession.stop(); } catch {} try { if (recorder.active) recorder.stop(); } catch {} try { setPhase('idle', 'Dinleme başka SATÜRN penceresinde — burada konuşmak için bir kez dokun.'); } catch {} };
  if (bc) bc.onmessage = e => { const d = e.data || {}; if (d.id === TAB) return; if (d.t === 'claim') yieldMic(); if (d.t === 'birak' && !document.hidden) owner = true; /* dinleyen sekme kapandı */ if (d.t === 'ping') bc.postMessage({ t: 'pong', id: TAB, owner }); if (d.t === 'pong') peers[d.id] = d.owner; };
  try { const oe = wake.enabled.bind(wake); wake.enabled = () => owner && oe(); } catch {}
  addEventListener('pagehide', () => { if (owner) try { bc?.postMessage({ t: 'birak', id: TAB }); } catch {} });
  addEventListener('focus', claim); document.addEventListener('visibilitychange', () => { if (!document.hidden && document.hasFocus()) claim(); }); document.addEventListener('pointerdown', claim, true);
  if (!document.hidden) claim(); /* 55.3: arka planda açılan sekme dinlemeyi çalmaz */
  const countTabs = async () => { peers = {}; try { bc?.postMessage({ t: 'ping', id: TAB }); } catch {} await new Promise(r => setTimeout(r, 400)); return 1 + Object.keys(peers).length; };
  /* tanıyıcı sürekli kesiliyorsa (başka sekme/uygulama) görünür uyar */
  let aborts = []; try { const SR = window.SpeechRecognition || window.webkitSpeechRecognition, P = SR?.prototype, os = P?.start; if (os) P.start = function () { try { this.addEventListener?.('error', ev => { if (ev.error !== 'aborted' || !owner) return; const n = NOW(); aborts = aborts.filter(t => n - t < 20000); aborts.push(n); if (aborts.length === 8) { rec('konuşma tanıma sürekli kesiliyor (başka bir sekme/uygulama mikrofonu tanıma için kullanıyor)'); try { note('🎙 Konuşma tanıma sürekli kesiliyor: başka bir SATÜRN sekmesi ya da sesli uygulama (ör. başka bir sitenin sesli yazması) aynı anda dinliyor. Fazla SATÜRN sekmelerini kapat; bu sekmeye bir kez dokun.'); } catch {} } }); } catch {} return os.apply(this, arguments); }; } catch {}

  /* ?kurtar=1 → açılışta onar ve tanıyı göster */
  try {
    const u = new URL(location.href);
    if (u.searchParams.get('kurtar') === '1') {
      u.searchParams.delete('kurtar'); history.replaceState(null, '', u.pathname + (u.search || '') + u.hash);
      setTimeout(async () => { try { bubble('ai', await repair(true)); bubble('ai', await diagText()); } catch (e) { rec('kurtarma adresi: ' + e.message, srcOf(e)); } }, 1500);
    }
  } catch {}

  /* ---------- komutlar ---------- */
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const _lc2 = localCommand;
  localCommand = text => {
    const f0 = fold(text); let f = f0; try { const v = window.jarvisKomutlar?.variants?.(text)?.[0]; if (v && fold(v) !== f && !/^_/.test(String(text).trim())) { const fv = fold(v); if (/^(neden|niye|nicin|cevap|yanit|sistem tanisi|tani koy|ariza tespiti|kurtarma modu|sistemi kurtar|takildin|takilmayi gider|mikrofon|beni duyuyor|hata kaydi|son hatalar|hata gunlugu|hata kaydini temizle|hatalari temizle)/.test(fv)) f = fv; } } catch {}
    if (/^(neden|niye|niçin|nicin) (cevap|yanit) vermiyorsun$|^(cevap|yanit) vermiyor(sun)?$|^(sistem tanisi|tani koy|ariza tespiti|neden calismiyorsun|neden calismiyor)$/.test(f)) return later(diagText, '🩺 Tanı yapılıyor…');
    if (/^(kurtarma modu|sistemi kurtar|takildin|takildin mi|takilmayi gider)$/.test(f)) return later(() => repair(false), '🛠 Onarılıyor…');
    if (/^(mikrofonu test et|mikrofon testi|mikrofonum calisiyor mu|beni duyuyor musun|beni duyuyor|mikrofonum calisiyor)$/.test(f) || /^(mikrofonum calisiyor mu|beni duyuyor musun)$/.test(f0)) return later(async () => { const r = await micSignal(1500); return r.ok ? `🎙 Mikrofon ses veriyor ✓ (${r.etiket}).` : r.muted ? micAdvice(r.etiket) : r.asili ? '🎙 Mikrofon 6 saniyede cevap vermedi (izin var). Mikrofonu kullanan başka programları ve sekmeleri kapat, mikrofonu çıkarıp tak ya da Windows Ayarlar → Sistem → Ses → Giriş’ten doğru mikrofonu seç; sonra Chrome’u kapatıp aç.' : '🎙 Mikrofon açılamadı (' + (r.neden || '?') + ') — adres çubuğundaki kilit → Mikrofon: İzin ver.'; }, '🎙 Mikrofon dinleniyor…');
    if (/^(hata kaydi|son hatalar|hata gunlugu)$/.test(f)) { const own = errs.length ? '🧾 SON HATALAR\n' + errs.slice(-10).reverse().map(e => `• ${new Date(e.t).toLocaleString('tr-TR')} ${e.m}${e.src ? ` (${e.src})` : ''}`).join('\n') : '🧾 Kayıtlı hata yok.'; let ir = ''; if (f === 'hata kaydi') try { ir = window.jarvisIrade?.faultsText?.() || ''; } catch {} return ir ? own + '\n\n' + ir : own; } // “hata kaydı” eskiden irade.js öz-onarım kaydını gösterirdi: ikisi birlikte
    if (/^(hata kaydini temizle|hatalari temizle)$/.test(f)) { errs.length = 0; S.set('hatalar', []); return '🧾 Hata kaydı temizlendi.'; }
    return _lc2(text);
  };

  /* ---------- öz-sınama ---------- */
  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k || '' }); } catch (e) { R.push({ ad, ok: false, k: e.message }); } };
    await T('temel işlevler yakalandı', async () => ({ ok: typeof B.localCommand === 'function' && typeof B.think === 'function' && typeof B.typedTurn === 'function' && B.localCommand !== localCommand, k: 'modüller sarmadan önceki yol saklı' }));
    await T('yerel zincir hatası yutulmaz, temel yola düşer', async () => {
      const o = inner.lc; inner.lc = t => { if (t === '__kurtar_test__') throw Error('sınama hatası'); return o(t); };
      try { const r = localCommand('__kurtar_test__'); const last = errs[errs.length - 1]; return { ok: r === null || typeof r === 'string', k: 'hata kaydı: ' + short(last?.m, 40) }; } finally { inner.lc = o; errs.pop(); S.set('hatalar', errs.slice(-15)); stat.yerelHata--; }
    });
    await T('tanı ölçülen alanları içerir', async () => { const t = await diagText(); return { ok: /SİSTEM TANISI/.test(t) && /anahtarı/.test(t) && /mikrofon izni/.test(t) && /Konuşmacı kilidi/.test(t), k: short(t.split('\n')[1], 60) }; });
    await T('sorun kuralları', async () => { const P = problems({ anahtar: false, internet: true, sw: { pin: '48.1' }, yanitliyor: false, onayBekliyor: false, kilit: true, kilitRed: 5, kilitKabul: 0, mik: 'denied', tanima: true, konusma: 'canli', misafir: false, estop: false, dolu: false }); const s = P.map(p => p[1]).join('|'); return { ok: /anahtarı yok/.test(s) && /SABİTLENMİŞ/.test(s) && /Konuşmacı kilidi/.test(s) && /REDDEDİLMİŞ/.test(s), k: P.length + ' sorun bulundu' }; });
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `🛟 KURTARMA AĞI ÖZ-SINAMA ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') };
  }

  window.jarvisKurtarma = { cancelPending, countTabs, owner: () => owner, diagText, repair, facts, problems, selfTest, stat, errs, inner, rec };
})();
