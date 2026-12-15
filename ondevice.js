'use strict';
/* SATÜRN 52.45 — CİHAZ İÇİ KONUŞMA TANIMA (Chrome/Edge 139+ Web Speech API: available/install/processLocally)
 * Bilgisayarda Chrome sesi Google sunucusuna gönderip yazıya çeviriyordu. Türkçe dil paketi cihazda varsa (ya da indirilebiliyorsa)
 * tanıma CİHAZDA yapılır: ağ gecikmesi yok, internetsiz çalışır. Paket yoksa/hata verirse sessizce eski (bulut) tanımaya dönülür.
 * Komutlar: “cihaz içi tanıma durum / kapat / aç”. */
(() => {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const S = { get: (k, d) => store.get('ondevice.' + k, null) ?? d, set: (k, v) => store.set('ondevice.' + k, v) };
  let status = SR?.available ? 'bakılıyor' : 'desteklenmiyor', installing = false;
  const lang = () => (window.jarvisListenLang?.() || 'tr-TR');
  /* 52.46 ÇÖKME KORUMASI: bazı Chrome sürümlerinde (konuşma bileşeni olmayan) cihaz içi tanıma sorgusu sekmeyi ÖLDÜRÜYOR
   * (“No binder found for OnDeviceSpeechRecognition” → sayfa çöker, Satürn susar). Sorgudan/başlatmadan önce iz bırakılır; sayfa çökerse
   * bir sonraki açılışta iz bulunur → cihaz içi tanıma bu cihazda kalıcı kapatılır, bulut tanıma kullanılır. */
  const PEND = 'jarvisapp.ondevice.pending';
  try { const t = +localStorage.getItem(PEND) || 0; if (t) { localStorage.removeItem(PEND); if (Date.now() - t < 6 * 3600e3) { S.set('bozuk', true); status = 'bu cihazda sekmeyi çökertti → kapatıldı, bulut tanıma'; } } } catch {}
  const mark = () => { try { localStorage.setItem(PEND, String(Date.now())); } catch {} }, unmark = () => { try { localStorage.removeItem(PEND); } catch {} };
  async function check() { if (S.get('bozuk', false)) return status; mark(); try { status = await SR.available({ langs: [lang()], processLocally: true }); } catch (e) { status = 'hata: ' + e.message; } S.set('durum', status); setTimeout(unmark, 60000); return status; }
  async function install() { if (installing || !SR?.install) return; installing = true; try { if (await SR.install({ langs: [lang()], processLocally: true })) status = 'available'; } catch {} finally { installing = false; await check(); } }
  if (SR?.available) {
    /* 52.46: KENDİLİĞİNDEN SORGULAMA YOK — test tarayıcısında SR.available() sonrası ilk tanıma başlatılırken sekme öldürüldü (canlı sohbet açılırken sayfa çöktü).
     * Yalnız “cihaz içi tanıma aç” denince sorgulanır; çökerse bir sonraki açılışta kalıcı kapanır. Daha önce “available” bulunduysa hatırlanır. */
    if (S.get('durum', '') === 'available' && S.get('acik', true) && !S.get('bozuk', false)) status = 'available';
    /* indirilebiliyorsa ilk dokunuşta kur (tarayıcı kurulum için dokunuş isteyebilir; ~60 MB, bir kez) */
    addEventListener('pointerdown', () => { if (S.get('acik', true) && status === 'downloadable') install(); }, { capture: true, passive: true });
    const P = SR.prototype, os = P.start;
    if (os && !P.__od) { P.__od = true;
      P.start = function (...a) {
        try {
          if (S.get('acik', true) && status === 'available' && /^tr/i.test(this.lang || lang()) && !S.get('bozuk', false)) {
            this.processLocally = true; mark(); const um = () => setTimeout(unmark, 20000); this.addEventListener('start', um, { once: true }); this.addEventListener('error', um, { once: true }); this.addEventListener('end', um, { once: true });
            this.addEventListener('error', e => { if (/language-not-supported|service-not-allowed|not-allowed-local/.test(e.error || '')) { S.set('bozuk', true); status = 'cihazda çalışmadı → bulut'; } }, { once: true });
          }
        } catch {}
        return os.apply(this, a);
      };
    }
  }
  const _lc = localCommand;
  localCommand = t0 => {
    const f = fold(String(t0 || '')).replace(/[?!.]+$/, '').replace(/^(saturn|jarvis)[, ]+/, '').trim();
    if (/^cihaz ici tanima (durum|durumu)$/.test(f)) return `🎙 Cihaz içi konuşma tanıma: ${!SR?.available ? 'bu tarayıcı desteklemiyor (Chrome/Edge 139+ gerekir) — bulut tanıma çalışıyor' : !S.get('acik', true) ? 'KAPALI' : S.get('bozuk', false) ? 'denendi, bu cihazda çalışmadı → bulut tanıma' : status === 'available' ? 'AÇIK — Türkçe konuşma cihazda yazıya çevriliyor (hızlı, internetsiz)' : status === 'downloadable' ? 'Türkçe paket indirilebilir — ekrana bir kez dokununca kurulur' : status === 'downloading' ? 'Türkçe paket iniyor' : 'Türkçe paket bu cihazda yok (' + status + ') — bulut tanıma çalışıyor'}.`;
    if (/^cihaz ici tanima(yi)? (kapat|kapali)$/.test(f)) { S.set('acik', false); return 'Cihaz içi tanıma kapalı; Chrome’un bulut tanıması kullanılacak.'; }
    if (/^cihaz ici tanima(yi)? (ac|acik)$/.test(f)) { S.set('acik', true); S.set('bozuk', false); check().then(() => { if (status === 'downloadable') install(); }); return 'Cihaz içi tanıma açılıyor.'; }
    return _lc(t0);
  };
  window.jarvisOnDevice = { check, install, get status() { return status; } };
})();
