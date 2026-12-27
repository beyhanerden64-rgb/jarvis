'use strict';
/* SATÜRN 52.12 — FARKINDALIK: SATÜRN o anki durumu (saat, ağ, pil, bugünkü işler, ön ekranda ne açık, kamera/ekran, sus kipi, son kendiliğinden bildirimler)
 * kendisi bilir. Var olanlar YENİDEN YAZILMADI (proaktif.js tarar ve kart üretir; medya.js pencereleri tutar). Burada yalnız açıklar kapatıldı:
 *  1 CANLI MODA BAĞLAM: oturum açılınca ve durum değiştikçe (en sık 2 dk'da bir) güncel durum modele “bilgi” olarak verilir — cevap ürettirmez.
 *    Böylece “ne açık?”, “bugün ne var?”, “pil kaç?” gibi sorularda tahmin etmez, bilir.
 *  2 SESLİ BİLDİRİM: proaktif kart çıktığında canlı mod açık, sus kipi kapalı ve sen konuşmuyorsan SATÜRN onu tek cümleyle SÖYLER (sessiz saatleri proaktif.js zaten uygular).
 *  3 KOMUT: “neyin farkındasın / durum özeti / şu an ne durumdayız” → aynı özet, internet gerekmeden.
 * Hasta adları modele yalnız baş harf olarak gider. Ölçülemeyen değer yazılmaz (pil API'si yoksa pil satırı yok). */
(() => {
  const IT = () => (typeof items !== 'undefined' ? items : []);
  /* hasta adları → baş harf (kayıtlı hasta listesindeki ad-soyadlar ve tek tek adları; “anonim” ayarı kapalıysa dokunmaz) */
  const ini = s => { s = String(s || ''); try { if (opt('anonym') === '0') return s; const P = (typeof patients !== 'undefined' ? patients : []).map(p => String(p.ad || '').trim()).filter(x => x.length > 2).sort((a, b) => b.length - a.length);
      const esc = x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      for (const ad of P) { s = s.replace(new RegExp('(^|[^\\p{L}])' + esc(ad) + '(?![\\p{L}])', 'giu'), (m, b) => b + initials(ad)); }
      for (const ad of P) for (const w of ad.split(/\s+/).filter(w => w.length > 2)) s = s.replace(new RegExp('(^|[^\\p{L}])' + esc(w) + '(?![\\p{L}])', 'gu'), (m, b) => b + w[0] + '.'); } catch {} return s; };
  let bat = null; navigator.getBattery?.().then(b => { bat = b; }).catch(() => {});
  const day = () => isoLocal(now()).slice(0, 10);
  function snapshot() {
    const L = [], d = new Date();
    L.push('Saat ' + d.toLocaleString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }));
    L.push(navigator.onLine ? 'İnternet: bağlı' : 'İnternet: YOK (yalnız cihaz içi komutlar)');
    if (bat) L.push(`Pil: %${Math.round(bat.level * 100)}${bat.charging ? ' (şarjda)' : ''}`);
    const T = IT().filter(i => i.kind === 'task' && !i.done), today = T.filter(i => (i.due || '').startsWith(day())).sort((a, b) => (a.due || '').localeCompare(b.due || ''));
    const late = T.filter(i => i.due && i.due.slice(0, 10) < day());
    L.push(today.length ? `Bugün ${today.length} iş/randevu: ` + today.slice(0, 6).map(i => ((i.due || '').slice(11, 16) + ' ' + ini(short(i.text, 40))).trim()).join(' · ') : 'Bugün kayıtlı iş/randevu yok');
    if (late.length) L.push(`Geciken ${late.length} iş`);
    try { const W = (window.jarvisMedya?.W || []).filter(w => !w.closed); if (W.length) L.push('Ön ekranda açık: ' + W.map(w => short(w.title || w.type, 50)).join(' · ') + (window.jarvisMedya.players?.() ? ' (oynatıcı var)' : '')); else L.push('Ön ekranda açık pencere yok'); } catch {}
    try { const c = window.jarvisLive?.cam?.(); if (c) L.push((c.kind === 'screen' ? 'Ekran paylaşımı' : 'Kamera') + ' açık — görüntüyü görüyorsun'); } catch {}
    try { if (window.jarvisLive?.state?.()?.hush) L.push('Sus kipindesin'); } catch {}
    try { const pc = opt('pcToken') ? !!pcLocal : null; if (pc != null) L.push('Bilgisayar yardımcısı: ' + (pc ? 'bağlı' : 'bağlı değil')); } catch {}
    if (recent.length) L.push('Son kendiliğinden bildirimler: ' + recent.slice(-3).map(x => short(x, 80)).join(' | '));
    return L;
  }
  const recent = [];
  const text = () => '🛰 ŞU AN FARKINDA OLDUKLARIM\n' + snapshot().map(x => '• ' + x).join('\n');
  /* 1 canlı moda bağlam */
  let lastSent = '', lastT = 0, wasReady = false;
  function push(force) {
    const L = window.jarvisLive; const ready = !!L?.state?.()?.ready; if (!ready) { wasReady = false; return false; }
    const body = snapshot().filter(x => !/^Saat /.test(x)).join('\n'), fresh = !wasReady; wasReady = true;
    if (!force && !fresh && (body === lastSent || Date.now() - lastT < 120000)) return false;
    if (L.busy?.() && !fresh && !force) return false;
    const ok = L.context(`[SATÜRN DURUM BİLGİSİ — yalnız bilgi, buna cevap verme, sesli söyleme]\n${snapshot().join('\n')}`, false);
    if (ok) { lastSent = body; lastT = Date.now(); } return ok;
  }
  setInterval(() => { try { push(false); } catch {} }, 15000);
  /* 2 proaktif kartları sesle söyle */
  const P = window.jarvisProaktif;
  if (P?.card) { const _c = P.card; P.card = function (o) { const r = _c.apply(this, arguments); if (r && o?.text) { recent.push(o.text); if (recent.length > 10) recent.shift();
      const L = window.jarvisLive; if (L?.state?.()?.ready && !L.state().hush && !L.busy?.()) L.context(`[SATÜRN BİLDİRİMİ] ${ini(o.text)}\nBunu Beyhan'a tek kısa cümleyle, doğal biçimde söyle; ayrıntı isterse anlat.`, true); } return r; }; }
  /* 3 komut */
  const _lc = localCommand;
  localCommand = t => { const f = String(t || '').toLocaleLowerCase('tr-TR').replace(/[?!.]+$/, '').replace(/^(hey\s+)?(satürn|saturn|jarvis)[,\s]+/, '').trim();
    if (/^(neyin farkındasın|neyin farkindasin|durum özeti|durum ozeti|şu an ne durumdayız|su an ne durumdayiz|farkındalık|farkindalik)$/.test(f)) { push(true); return text(); }
    return _lc(t); };
  /* 4 ÇEVRİMDIŞI SES (var olan egemen.js çevrimdışı beyni + refleks.js çevrimdışı moduna ek): Chrome'un CİHAZ İÇİ konuşma tanıması varsa
   *   internet yokken sesli komutlar cihazda tanınır. Destek yoksa öyle söylenir (uydurma yok). Ses hiçbir yere gönderilmez. */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const localSR = () => !!(SR && 'processLocally' in SR.prototype && typeof SR.available === 'function');
  if (SR?.prototype?.start) { const os = SR.prototype.start; SR.prototype.start = function (...a) { try { if (localSR() && (navigator.onLine === false || store.get('cevrimdisi.hepCihaz', false)) && store.get('cevrimdisi.ses', '') === 'hazir') this.processLocally = true; } catch {} return os.apply(this, a); }; }
  async function offlineVoice(install) {
    if (!SR) return '🎙 Bu tarayıcıda konuşma tanıma yok.';
    if (!localSR()) return '🎙 Bu tarayıcı cihaz içi (internetsiz) konuşma tanımayı desteklemiyor. İnternetsiz yazılı komutlar çalışır; sesli komut için güncel Chrome (masaüstü/Android) gerekir.';
    const o = { langs: ['tr-TR'], processLocally: true }; let st = 'unavailable'; try { st = await SR.available(o); } catch (e) { return '🎙 Cihaz içi tanıma sorgulanamadı: ' + e.message; }
    if (st === 'available') { store.set('cevrimdisi.ses', 'hazir'); return '🎙 Türkçe cihaz içi konuşma tanıma HAZIR — internet kesilince sesli komutlar cihazda tanınır.'; }
    if (st === 'unavailable') return '🎙 Bu cihazda Türkçe için cihaz içi konuşma tanıma sunulmuyor (Chrome “unavailable” dedi). İnternetsiz yazılı komutlar çalışır.';
    if (!install) return `🎙 Türkçe cihaz içi tanıma indirilebilir durumda (${st}). Kurmak için “çevrimdışı sesi kur” de (bir kez internet gerekir).`;
    try { const ok = await SR.install(o); if (ok) { store.set('cevrimdisi.ses', 'hazir'); return '🎙 Türkçe cihaz içi konuşma tanıma kuruldu.'; } return '🎙 Kurulum tamamlanmadı (tarayıcı reddetti). Bir düğmeye dokunup tekrar dene.'; } catch (e) { return '🎙 Kurulum hatası: ' + e.message; }
  }
  async function offlineText() {
    const L = []; L.push('🔌 İNTERNETSİZ ÇALIŞMA DURUMU', 'İnternet: ' + (navigator.onLine ? 'şu an bağlı' : 'YOK'));
    L.push('Uygulama kabuğu: ' + ((await caches.keys().catch(() => [])).length ? 'önbellekte (internetsiz açılır)' : 'önbellekte değil'));
    /* SR.available() bazı Chromium sürümlerinde (konuşma bileşeni olmayan) sekmeyi çökertiyor → yalnız “çevrimdışı sesi kur” denince (senin isteğinle) sorgulanır */
    L.push(!SR ? '🎙 Konuşma tanıma yok' : !localSR() ? '🎙 Bu tarayıcı internetsiz konuşma tanımayı desteklemiyor (yazılı komutlar internetsiz çalışır)' : store.get('cevrimdisi.ses', '') === 'hazir' ? '🎙 Türkçe cihaz içi konuşma tanıma HAZIR' : '🎙 Cihaz içi konuşma tanıma bu tarayıcıda var ama kurulmadı — “çevrimdışı sesi kur” de');
    try { const v = speechSynthesis.getVoices().filter(v => /^tr/i.test(v.lang) && v.localService); L.push(v.length ? `🔊 Cihaz içi Türkçe ses: ${v.length} (internetsiz konuşur)` : '🔊 Cihaz içi Türkçe ses bulunamadı — internetsiz sesli cevap olmaz, yazılı cevap olur'); } catch {}
    try { const n = window.jarvisE28 ? (await window.jarvisE28.nanoStatus()).s : 'yok'; L.push('🧠 Cihaz içi yapay zekâ (Gemini Nano): ' + n); } catch {}
    L.push('İnternetsiz çalışanlar: komutlar, hatırlatma/takvim kayıtları, hasta ve kasa kayıtları, hesap, hafıza araması, bilgi paketi. İnternet ister: canlı mod, araştırma, YouTube/film, piyasa, hava.');
    return L.join('\n');
  }
  const _lc2 = localCommand;
  localCommand = t => { const f = String(t || '').toLocaleLowerCase('tr-TR').replace(/[?!.]+$/, '').trim();
    if (/^(çevrimdışı|cevrimdisi|internetsiz) (sesi kur|ses kur|tanımayı kur|tanimayi kur)$/.test(f)) { setTimeout(async () => bubble('ai', await offlineVoice(true)), 10); return '🎙 Cihaz içi Türkçe tanıma kontrol ediliyor…'; }
    if (/^(çevrimdışı|cevrimdisi|internetsiz) (durum|durumu|mod|çalışma|calisma)$|^internetsiz ne yapabilirsin$/.test(f)) { setTimeout(async () => bubble('ai', await offlineText()), 10); return '🔌 İnternetsiz çalışma durumu ölçülüyor…'; }
    return _lc2(t); };
  window.jarvisFarkindalik = { snapshot, text, push, recent, offlineVoice, offlineText };
})();
