'use strict';
/* SATÜRN 52.10 — ARKA PLAN YAPAY ZEKÂ BÜTÇESİ (kota koruması) + SESSİZ AÇILIŞ
 * Ölçüm (13 Ara 2026, boşta açık uygulama): açılıştan sonraki ilk 3,5 dakikada Beyhan hiçbir şey sormadan 5 yapay zekâ çağrısı
 * yapıldı (merak araştırması, haber editörü, ULTRON araştırma, ULTRON evrim, fikir fabrikası). Ücretsiz Gemini kotası paylaşıldığı için
 * bu, Beyhan'ın ilk gerçek sorusunu “kota doldu (429)” hatasına düşürebiliyordu — sorunu sistemin kendisi oluşturuyordu.
 * Kural: Beyhan'ın isteği (dokunuş/klavye/konuşma, CANLI, Siri kanalı; son 2 dk) her zaman önceliklidir ve sınırsızdır.
 * Kendiliğinden yapılan (arka plan) çağrılar: açılıştan sonraki ilk 3 dk yok · en çok 6 dk'da bir · günde en çok 12 ·
 * son 10 dk içinde gerçek kota hatası (429) alındıysa hiç. Arka plan isteği en çok 60 sn sırada bekler; izin yoksa “ertelendi” (503) döner
 * — “kota” sayılmaz, böylece hata kayıtları Beyhan'ın isteklerini engellemez. */
(() => {
  const S = { get: (k, d) => store.get('butce.' + k, d), set: (k, v) => store.set('butce.' + k, v) };
  let T0 = Date.now(); const MIN = 60000;
  const CFG = () => ({ acilis: 3 * MIN, aralik: 6 * MIN, gunluk: Number(S.get('gunluk', 12)) || 12, kapali: S.get('kapali', false) });
  let lastUser = 0, lastReal = 0, last429 = 0;
  const day = () => new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
  const st = () => { const x = S.get('durum', { gun: day(), n: 0, son: 0, ertelenen: 0, gecen: 0, onPlan: 0 }); if (x.gun !== day()) { x.gun = day(); x.n = 0; x.ertelenen = 0; x.gecen = 0; x.onPlan = 0; } return x; };
  const mark = () => { lastUser = Date.now(); };
  const markReal = () => { lastReal = lastUser = Date.now(); }; /* gerçek girdi (dokunuş, tuş, konuşma) */
  /* “Beyhan istedi” yalnız GERÇEK girdiden anlaşılır: dokunuş/klavye (isTrusted), konuşma tanıma sonucu, CANLI oturum, Siri kanalı.
     Modüllerin kendi içinden çağırdığı think()/localCommand() kullanıcı isteği SAYILMAZ (ölçümde açılış işleri böyle kota harcıyordu). */
  addEventListener('pointerdown', e => { if (e.isTrusted) markReal(); }, { passive: true, capture: true });
  addEventListener('keydown', e => { if (e.isTrusted) markReal(); }, { capture: true });
  /* 52.17.1: konuşma tanıma sinyali artık özellik sarmalayıcısıyla DEĞİL olay dinleyicisiyle alınır (iPhone Safari'de sarmalayıcı güvenilir değildi →
     eller serbest sesli sorular “arka plan işi” sanılıp bekletiliyordu). Ayrıca sohbete Beyhan'ın sözü düştüğü an (me balonu) istek her zaman ön plandır. */
  { const SRc = window.SpeechRecognition || window.webkitSpeechRecognition; if (SRc?.prototype?.start && !SRc.prototype.__b2) { SRc.prototype.__b2 = true; const os = SRc.prototype.start;
    SRc.prototype.start = function (...a) { try { if (!this.__bm) { this.__bm = true; this.addEventListener('result', () => markReal()); this.addEventListener('speechstart', () => markReal()); } } catch {} return os.apply(this, a); }; } }
  const foreground = () => !!window.jarvisLive?.active?.() || Date.now() - lastUser < 120e3;
  function why() {
    const c = CFG(), x = st(), now = Date.now();
    if (c.kapali) return 'arka plan yapay zekâsı kapalı';
    if (now - T0 < c.acilis) return 'açılışın ilk 3 dakikası';
    if (now - last429 < 10 * MIN) return 'son 10 dk içinde kota hatası alındı';
    if (now - x.son < c.aralik) return 'bir önceki arka plan çağrısından bu yana 6 dk geçmedi';
    if (x.n >= c.gunluk) return `günlük arka plan sınırı (${c.gunluk}) doldu`;
    return null;
  }
  /* Kapı /api/chat düzeyinde (yapay zekâ isteklerinin ortak yolu; direct.js Gemini/Groq/OpenRouter'a buradan gider). */
  const _api = api; let apiIci = 0; /* api kapısından geçen istek bu sayaçla işaretlenir; içeride yapılan Gemini çağrısı ikinci kez sayılmaz */
  api = async (path, options = {}) => {
    if (!String(path).includes('/api/chat') || (options.method || 'GET') !== 'POST') return _api(path, options);
    let x = st();
    if (foreground()) { x.onPlan++; S.set('durum', x); }
    else {
      const end = Date.now() + 60e3; let w = why();
      while (w && Date.now() < end && !options.signal?.aborted) { await new Promise(r => setTimeout(r, 5000)); if (foreground()) { w = 'senin isteğin öncelikli'; break; } w = why(); }
      x = st();
      if (w) { x.ertelenen++; S.set('durum', x); return new Response(JSON.stringify({ error: 'Arka plan işi ertelendi (SATÜRN bütçe sırası: ' + w + ')' }), { status: 503, headers: { 'Content-Type': 'application/json', 'X-Saturn-Butce': '1' } }); }
      x.n++; x.son = Date.now(); x.gecen++; S.set('durum', x);
    }
    apiIci++; let r; try { r = await _api(path, options); } finally { apiIci--; }
    if (r.status === 429) last429 = Date.now();
    return r;
  };
  /* 53.1.2: ek26/ek27/ek28 Gemini’ye api() geçmeden doğrudan istek atıyordu → gün sonu özeti, kuyruk ve podcast kotayı kendiliğinden yiyordu.
     Aynı kapı Gemini uç noktasına giden her POST’ta da uygulanır. */
  /* Kapı, sonradan yüklenen modüllerin (sesagi.js vb.) sarmalayıcılarının DIŞINA kurulur; yoksa onlar Gemini’yi bu kapıyı görmeden gönderir. */
  const kapiKur = () => { if (window.__butceFetch) return; window.__butceFetch = 1; const _fetch = window.fetch;
  window.fetch = async function (input, init = {}) {
    const u = String(typeof input === 'string' ? input : input?.url || '');
    if (apiIci > 0 || !/generativelanguage\.googleapis\.com/.test(u) || String(init.method || 'GET').toUpperCase() !== 'POST') return _fetch.call(this, input, init);
    if (foreground()) { const x = st(); x.onPlan++; S.set('durum', x); }
    else {
      const end = Date.now() + 60e3; let w = why();
      while (w && Date.now() < end && !init.signal?.aborted) { await new Promise(r => setTimeout(r, 5000)); if (foreground()) { w = 'senin isteğin öncelikli'; break; } w = why(); }
      if (w) { const x = st(); x.ertelenen++; S.set('durum', x); return new Response(JSON.stringify({ error: { message: 'Arka plan işi ertelendi (SATÜRN bütçe sırası: ' + w + ')' } }), { status: 503, headers: { 'Content-Type': 'application/json', 'X-Saturn-Butce': '1' } }); }
      const x = st(); x.n++; x.son = Date.now(); x.gecen++; S.set('durum', x);
    }
    const r = await _fetch.call(this, input, init); if (r.status === 429) last429 = Date.now(); return r;
  }; };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => setTimeout(kapiKur, 0)); else setTimeout(kapiKur, 0);
  const text = () => { const x = st(), c = CFG(), w = why(); return `🔋 ARKA PLAN YAPAY ZEKÂ BÜTÇESİ (bugün)\n• Senin isteklerin: ${x.onPlan} çağrı (sınırsız, her zaman önce)\n• Kendiliğinden işler: ${x.gecen}/${c.gunluk} çalıştı · ${x.ertelenen} ertelendi\n• Şu an arka plan: ${c.kapali ? 'KAPALI' : w ? 'bekliyor — ' + w : 'serbest'}\nKurallar: açılışın ilk 3 dk arka plan yok; en çok 6 dk'da bir; kota hatasından sonra 10 dk ara.\n“arka plan yapay zekâsını kapat/aç” · “arka plan sınırı 20”`; };
  const _lc2 = localCommand;
  localCommand = t0 => {
    const f = String(t0 || '').toLocaleLowerCase('tr-TR').replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/, '').replace(/[.!?]+$/, '').trim(); let m;
    if (/^(arka plan (yapay zekâ|yapay zeka|ai) )?(bütçesi|bütçe durumu|kota durumu)$|^arka plan bütçesi$/.test(f)) return text();
    if (/^arka plan (yapay zekâsını|yapay zekasını|işlerini) kapat$/.test(f)) { S.set('kapali', true); return '🔋 Kendiliğinden yapılan yapay zekâ işleri kapatıldı; yalnız senin isteklerin kota kullanır. Açmak: “arka plan yapay zekâsını aç”.'; }
    if (/^arka plan (yapay zekâsını|yapay zekasını|işlerini) aç$/.test(f)) { S.set('kapali', false); return '🔋 Kendiliğinden yapılan yapay zekâ işleri açık (sınırlı: ' + CFG().gunluk + '/gün).'; }
    if ((m = f.match(/^arka plan sınırı (\d{1,3})$/))) { const n = Math.max(0, Math.min(100, +m[1])); S.set('gunluk', n); return `🔋 Günlük arka plan sınırı ${n}.`; }
    return _lc2(t0);
  };
  /* SESSİZ AÇILIŞ: ölçümde uygulama açılınca Beyhan bir şey sormadan 5-7 balon çıkıyordu (özet, selam, ULTRON kartı, öneri, öz-test sonucu…);
     sade görünümde hepsi aynı alt yazıya üst üste yazılıyordu. Açılışın ilk 5 dk'sında kendiliğinden çıkan yapay zekâ balonlarından yalnız
     İLKİ gösterilir; diğerleri “📥 bekleyen” listesine girer (kaybolmaz): “bekleyenleri göster”. Onay soruları, uyarı notları, senin isteklerinin
     cevapları bu kurala girmez. */
  const pending = []; let shownAuto = 0, pendNote = null;
  /* Katlama yalnız GERÇEKTEN kendiliğinden balonlara uygulanır: son 2 dk içinde bir konuşma turu (typedTurn/think — yazı, ses, Siri, kısayol, sınama) varsa
     balon o turun cevabı sayılır ve hemen görünür. (Kota kapısı ise yalnız gerçek girdiye bakar.) */
  let lastTurn = 0; const _tt = typedTurn; typedTurn = function (...a) { lastTurn = Date.now(); return _tt.apply(this, a); }; const _th = think; think = function (...a) { lastTurn = Date.now(); return _th.apply(this, a); };
  const _bubble = bubble;
  bubble = function (kind, text, opts) {
    if (kind === 'me') markReal(); /* Beyhan'ın sözü sohbete düştü → bu tur kesin kullanıcı isteği */
    if (window.__sinama > 0 && (kind === 'note' || kind === 'ai') && Date.now() - lastReal > 8000) { const L = S.get('sinamaLog', []); L.push({ t: Date.now(), kind, text: String(text || '').slice(0, 300) }); S.set('sinamaLog', L.slice(-60)); const el = document.createElement('div'), body = document.createElement('span'); el.append(body); body.textContent = String(text || ''); return { el, body }; } /* tam tarama sırasında sınama yan etkileri: sohbete değil, sınama kaydına */
    if (kind === 'ai' && Date.now() - T0 < 5 * MIN && !foreground() && Date.now() - lastTurn > 120e3 && !S.get('sessizKapali', false)) {
      if (shownAuto++ >= 1) {
        pending.push({ t: Date.now(), text: String(text || '') });
        try { if (pendNote?.el?.isConnected) pendNote.body.textContent = `📥 ${pending.length} kendiliğinden bildirim bekliyor — “bekleyenleri göster”.`; else pendNote = _bubble.call(this, 'note', `📥 ${pending.length} kendiliğinden bildirim bekliyor — “bekleyenleri göster”.`); } catch {}
        const el = document.createElement('div'), body = document.createElement('span'); el.className = 'msg ai'; el.append(body); body.textContent = String(text || ''); return { el, body };
      }
    }
    return _bubble.call(this, kind, text, opts);
  };
  const _lc3 = localCommand;
  localCommand = t0 => {
    const f = String(t0 || '').toLocaleLowerCase('tr-TR').replace(/[.!?]+$/, '').trim();
    if (/^(bekleyenleri göster|bekleyen (bildirimler|mesajlar)(i|ı)?( göster)?|bildirimlerim)$/.test(f)) { if (!pending.length) return '📥 Bekleyen bildirim yok.'; const L = pending.splice(0); try { pendNote?.el?.remove(); } catch {} pendNote = null; setTimeout(() => L.forEach(x => _bubble('ai', x.text)), 30); return `📥 ${L.length} bildirim:`; }
    if (/^sessiz açılışı kapat$/.test(f)) { S.set('sessizKapali', true); return 'Sessiz açılış kapalı; açılış bildirimleri yine hemen görünür.'; }
    if (/^sessiz açılışı aç$/.test(f)) { S.set('sessizKapali', false); return 'Sessiz açılış açık.'; }
    return _lc3(t0);
  };
  window.jarvisButce = { lastReal: () => lastReal, pending: () => pending.slice(), mark, why, foreground, stat: () => ({ ...st(), cfg: CFG(), simdi: why() }), text, _bootAgo: ms => { T0 = Date.now() - ms; }, _userAgo: ms => { lastUser = Date.now() - ms; } }; /* _bootAgo/_userAgo: yalnız sınama içindir */
})();
