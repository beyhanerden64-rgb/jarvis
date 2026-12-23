'use strict';
/* SATÜRN 52.61 — OPERASYON MERKEZİ + GÖREV SONUÇ KAYDI + BİLDİRİM ÖNCELİĞİ (Beyhan’ın 2 belgesi, 2026-12-21:
 *  MASTER §14 “her görevi SUCCESS / PARTIAL_SUCCESS / FAILED / PERMISSION_REQUIRED / UNSUPPORTED / CANCELLED ile kaydet”,
 *  §11 “yerel basit komutlarda 300 ms altı başlatma — gerçek ölçümle raporla”, §16 + PROAKTİF §18 “canlı sistem/operasyon paneli”,
 *  PROAKTİF §15 “P0–P4 bildirim önceliği”).
 * Var olan modüller YENİDEN YAZILMADI: pilot, proaktif, bekçi (guardian), bütçe, kâhin, komut kaydı yalnız OKUNUR.
 * Dürüstlük: 🟢 = “bu cihazda gerçekten başarıyla çalıştı” ya da “taklit testte geçti” AYRI gösterilir; kanıtsız hiçbir şey “doğrulandı” sayılmaz.
 * Gizlilik: kayıtta komutun yalnız ilk 60 karakteri tutulur, hasta adı kalıbı (Büyük harfli 2 kelime) baş harfe indirilir; veri cihazdan çıkmaz. */
(() => {
  const S = { get: (k, d) => store.get('ops.' + k, null) ?? d, set: (k, v) => store.set('ops.' + k, v) };
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c]));
  const gizle = t => String(t || '').slice(0, 60).replace(/\b([A-ZÇĞİÖŞÜ])[a-zçğıöşü]+\s+([A-ZÇĞİÖŞÜ])[a-zçğıöşü]+\b/g, '$1. $2.');
  const DUR = ['SUCCESS', 'PARTIAL_SUCCESS', 'FAILED', 'PERMISSION_REQUIRED', 'UNSUPPORTED', 'CANCELLED'];
  const TR = { SUCCESS: 'başarılı', PARTIAL_SUCCESS: 'kısmen / sürüyor', FAILED: 'başarısız', PERMISSION_REQUIRED: 'izin/bağlantı gerekli', UNSUPPORTED: 'desteklenmiyor', CANCELLED: 'iptal' };
  function sinifla(r) {
    const t = typeof r === 'string' ? r : (r?.text || '');
    if (!t) return 'SUCCESS';
    if (/^\s*(⚠|❌|✗)|başarısız|alınamadı|hata(sı)?[: ]|çalışmadı|yanıt vermedi|zaman aşımı/i.test(t)) return 'FAILED';
    if (/iptal (edildi|ettim)|vazgeçildi|^⏹|durdurdum/i.test(t)) return 'CANCELLED';
    if (/eksik olan|izin (ver|gerek|iste)|bağlı değil|anahtar(ı)? (gir|yok|girilmemiş)|giriş yap|kurarsan|bağlarsan|açık değil/i.test(t)) return 'PERMISSION_REQUIRED';
    if (/desteklemiyor|desteklenmiyor|yalnız (iphone|bilgisayar|chrome)|değiştiremez|bu cihazda yok/i.test(t)) return 'UNSUPPORTED';
    if (/…\s*$|aranıyor|alınıyor|hazırlanıyor|başlatılıyor|yükleniyor|bekle/i.test(t.slice(0, 160))) return 'PARTIAL_SUCCESS';
    return 'SUCCESS';
  }
  const LOG = S.get('log', []);
  let kaydetZ = null; const kaydet = () => { clearTimeout(kaydetZ); kaydetZ = setTimeout(() => S.set('log', LOG.slice(-400)), 400); };
  const HAS = /RADYOLOJ|🩻|🦴 Bulgu|bulgu|\bMR\b|\bMRI\b|röntgen|rontgen|tomografi|DICOM|hasta(nın|sı|ya)?\b|tanı(sı)?\b|epikriz|reçete|recete/i;
  function ekle(e) { try { if (window.jarvisHassas?.(e.n) || HAS.test(e.k + ' ' + e.n)) { e.k = '[hassas: içerik kaydedilmedi]'; e.n = ''; } } catch {} LOG.push(e); if (LOG.length > 500) LOG.splice(0, LOG.length - 400); kaydet(); return e; }

  /* ---- 1 · yerel komut: başlatma süresi + sonuç ---- */
  let sonYerel = null;
  const _lc = localCommand;
  let derin = 0;
  localCommand = t0 => {
    const a = performance.now(); let r, hata = null; derin++;
    try { r = _lc(t0); } catch (e) { hata = e; } finally { derin--; }
    const ust = derin === 0 && !!window.__turAktif;
    const ms = Math.round(performance.now() - a);
    if (ust && t0 && String(t0).trim()) {
      if (hata) ekle({ t: Date.now(), k: gizle(t0), yol: 'yerel', d: 'FAILED', ms, n: String(hata.message).slice(0, 120) });
      else if (r) { sonYerel = ekle({ t: Date.now(), k: gizle(t0), yol: 'yerel', d: sinifla(r), ms, n: String(typeof r === 'string' ? r : r.text || '').slice(0, 120) }); }
    }
    if (hata) throw hata; return r;
  };
  /* geç gelen sonuç (“…aranıyor” sonrası) → aynı görevi güncelle */
  try { new MutationObserver(ms => { for (const m of ms) for (const d of m.addedNodes) { if (!(d instanceof HTMLElement) || !d.classList?.contains('ai')) continue; const e = sonYerel; if (!e || e.d !== 'PARTIAL_SUCCESS' || Date.now() - e.t > 45000) continue; setTimeout(() => { const tx = (d.innerText || '').replace(/^SATÜRN\s*/, ''); if (!tx || /^…$/.test(tx)) return; const yeni = sinifla(tx); if (yeni !== 'PARTIAL_SUCCESS') { e.d = yeni; e.son = Math.round((Date.now() - e.t)); e.n = tx.slice(0, 120); kaydet(); } }, 300); } }).observe(document.getElementById('feed') || document.body, { childList: true }); } catch {}

  /* ---- 2 · yapay zekâya giden turlar ---- */
  const _th = think;
  think = async (text, o = {}) => {
    const a = performance.now(); let r, e0 = null;
    try { r = await _th(text, o); } catch (e) { e0 = e; }
    const yerel = window.__sonYerel && r === window.__sonYerel;
    if (!yerel && text && String(text).trim()) { const t = typeof r === 'string' ? r : ''; ekle({ t: Date.now(), k: gizle(text), yol: 'yz', d: e0 ? 'FAILED' : !r ? 'CANCELLED' : (window.jarvisKesin?.RED?.test(t) ? 'FAILED' : 'SUCCESS'), ms: Math.round(performance.now() - a), n: (e0 ? e0.message : t).slice(0, 120) }); }
    if (e0) throw e0; return r;
  };

  /* ---- 3 · BİLDİRİM ÖNCELİĞİ P0–P4 (kendiliğinden gelen kartlar sınıflanır; arayüz değişmez, hiçbir kart gizlenmez) ---- */
  const P = (t) => /deprem.*\bM?\s?[5-9][.,]\d|tsunami|yangın|acil|kritik|çöktü|site (kapalı|erişilemiyor)|güvenlik uyarısı|P0/i.test(t) ? 0 : /önemli|uyarı|⚠|hatırlatma|randevu|gecik|fiyat.*%\s?[5-9]|%\s?\d{2}/i.test(t) ? 1 : /günün raporu|günaydın|özet|brifing|haber/i.test(t) ? 2 : /haftalık|hafta/i.test(t) ? 3 : 4;
  const BL = S.get('bildirim', []);
  try { new MutationObserver(ms => { for (const m of ms) for (const d of m.addedNodes) { if (!(d instanceof HTMLElement) || !d.classList?.contains('ai') || d.dataset.tur !== '0') continue; setTimeout(() => { const tx = (d.innerText || '').replace(/^SATÜRN\s*/, '').slice(0, 200); if (!tx || /^…$/.test(tx)) return; const p = P(tx); d.dataset.oncelik = 'P' + p; BL.push({ t: Date.now(), p, m: (window.jarvisHassas?.(tx) || HAS.test(tx)) ? '[hassas: içerik kaydedilmedi]' : tx.slice(0, 90) }); if (BL.length > 300) BL.splice(0, BL.length - 200); S.set('bildirim', BL);
    if (p === 0 && document.visibilityState !== 'visible') { try { if (Notification.permission === 'granted') new Notification('SATÜRN · P0', { body: tx.slice(0, 140) }); } catch {} } }, 400); } }).observe(document.getElementById('feed') || document.body, { childList: true }); } catch {}
  window.jarvisBildirim = { oncelik: P, liste: () => BL.slice() };

  /* ---- 4 · istatistik ---- */
  const yuzde = (a, b) => b ? Math.round(100 * a / b) : 0;
  const pct = (L, q) => { if (!L.length) return null; const s = [...L].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * (s.length - 1) + 0.5))]; };
  function istat(saat = 24) {
    const L = LOG.filter(e => Date.now() - e.t < saat * 3600e3), Y = L.filter(e => e.yol === 'yerel'), Z = L.filter(e => e.yol === 'yz');
    const say = Object.fromEntries(DUR.map(d => [d, L.filter(e => e.d === d).length]));
    const yms = Y.map(e => e.ms);
    return { L, Y, Z, say, n: L.length, p50: pct(yms, 0.5), p95: pct(yms, 0.95), alt300: yuzde(yms.filter(x => x < 300).length, yms.length), zms: pct(Z.map(e => e.ms), 0.5) };
  }

  /* ---- 5 · OPERASYON MERKEZİ PANELİ ---- */
  async function izinler() { const o = {}; for (const n of ['microphone', 'camera', 'geolocation', 'notifications']) { try { o[n] = (await navigator.permissions.query({ name: n })).state; } catch { o[n] = 'bilinmiyor'; } } return o; }
  const IZ = { granted: 'izinli', denied: 'reddedildi', prompt: 'sorulacak', bilinmiyor: 'bilinmiyor' };
  async function rapor() {
    let K = null; try { K = (await (await fetch('komut-kaydi-ozet.json', { cache: 'no-store' })).json()); } catch {}
    const s = istat(24), z = istat(24 * 7), iz = await izinler();
    const T = K?.toplam || {};
    const pc = await (async () => { try { return await window.jarvisPlatform?.helperInfo?.(); } catch { return null; } })();
    let pilot = ''; try { pilot = String(window.jarvisPilot?.durum?.() || '').split('\n')[0].slice(0, 120); } catch {}
    let butce = ''; try { const b = window.jarvisButce?.stat?.(); if (b) butce = JSON.stringify(b).slice(0, 0); } catch {}
    let kahin = ''; try { const c = window.jarvisKahin?.scorecard?.(); kahin = typeof c === 'string' ? c.split('\n').slice(0, 2).join(' ').slice(0, 160) : ''; } catch {}
    const hatalar = [...s.L.filter(e => e.d === 'FAILED').slice(-5).map(e => `${new Date(e.t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })} · ${e.k} → ${e.n.slice(0, 70)}`)];
    try { for (const e of (window.jarvisGuardian?.errors?.() || []).slice(-3)) hatalar.push('bekçi · ' + String(e.m || e.message || e).slice(0, 80)); } catch {}
    const bl = BL.filter(b => Date.now() - b.t < 864e5), blS = [0, 1, 2, 3, 4].map(p => bl.filter(b => b.p === p).length);
    const sat = [];
    sat.push('🛰 OPERASYON MERKEZİ — ' + new Date().toLocaleString('tr-TR'));
    sat.push('', '▌YETENEKLER (komut kaydı, ' + (K?.uretildi || '?') + ', ' + (K?.ortam === 'taklit' ? 'TAKLİT test ortamı' : K?.ortam || '?') + ')');
    if (K) { sat.push(`Toplam ${T.komut} komut`); sat.push(`🟢 ${T.taklitte_gecti} taklit testte çalıştı (gerçek cihaz kanıtı DEĞİL)`); sat.push(`🟡 ${(T.baglam_gerekli || 0) + (T.yalniz_yukleniyor_goruldu || 0) + (T.kisa_kelime_sohbete || 0)} kısmen (bağlam gerekir / yalnız yüklendi / belirsiz tek kelime)`); sat.push(`🔴 ${(T.hata || 0) + (T.calistirici_yok || 0) + (T.sonuc_gorunmedi || 0)} çalışmayan`); sat.push(`⚪ ${T.engelli || 0} izin veya cihaz bekleyen (kamera, mikrofon, konum, bilgisayar yardımcısı…)`); }
    else sat.push('Komut kaydı okunamadı.');
    sat.push('', '▌BU CİHAZDA GERÇEK KULLANIM (son 24 saat)');
    if (s.n) { sat.push(`${s.n} görev · ` + DUR.filter(d => s.say[d]).map(d => `${TR[d]} ${s.say[d]}`).join(' · ')); sat.push(`Başarı oranı: %${yuzde(s.say.SUCCESS, s.n - s.say.CANCELLED)} (iptaller hariç)`); sat.push(`Yerel komut başlatma: medyan ${s.p50} ms · %95’i ${s.p95} ms · 300 ms altı: %${s.alt300} (${s.Y.length} ölçüm)`); if (s.Z.length) sat.push(`Yapay zekâ turları: ${s.Z.length} · medyan cevap ${s.zms} ms`); }
    else sat.push('Henüz kayıt yok (kayıt bu sürümle başladı).');
    if (z.n > s.n) sat.push(`Son 7 gün: ${z.n} görev · başarı %${yuzde(z.say.SUCCESS, z.n - z.say.CANCELLED)}`);
    sat.push('', '▌SON HATALAR'); sat.push(...(hatalar.length ? hatalar : ['Yok.']));
    sat.push('', '▌ARKA PLANDA'); sat.push(pilot ? 'Pilot: ' + pilot : 'Pilot: durum bilgisi yok'); sat.push(`Proaktif kurallar: ${window.jarvisProaktif?.RULES?.length ?? '?'} kayıtlı`);
    sat.push('', '▌BAĞLI CİHAZLAR VE İZİNLER'); sat.push(`Bu cihaz: ${/iphone|ipad/i.test(navigator.userAgent) ? 'iPhone/iPad' : /windows/i.test(navigator.userAgent) ? 'Windows' : /android/i.test(navigator.userAgent) ? 'Android' : 'diğer'} · ağ: ${navigator.onLine ? 'çevrimiçi' : 'ÇEVRİMDIŞI'}`); sat.push(`Bilgisayar yardımcısı: ${pc ? 'BAĞLI' : 'bağlı değil / bu cihazda yok'}`); sat.push(`Mikrofon ${IZ[iz.microphone]} · kamera ${IZ[iz.camera]} · konum ${IZ[iz.geolocation]} · bildirim ${IZ[iz.notifications]}`);
    sat.push('', '▌BİLDİRİMLER (son 24 saat, kendiliğinden gelenler)'); sat.push(`P0 kritik ${blS[0]} · P1 yüksek ${blS[1]} · P2 günlük özet ${blS[2]} · P3 haftalık ${blS[3]} · P4 kayıt ${blS[4]}`);
    sat.push('', '▌MALİYET'); sat.push('Ücretli servis açılmadı. Bugün yapay zekâya giden tur: ' + s.Z.length + ' (senin Gemini anahtarının kotasından düşer; SATÜRN ücretli servis açmaz).');
    if (kahin) { sat.push('', '▌TAHMİN BAŞARISI (Kâhin karnesi)'); sat.push(kahin); }
    sat.push('', 'Komutlar: “görev geçmişi”, “son hata ne”, “gecikme ölçümü”, “bildirim öncelikleri”.');
    return sat.join('\n');
  }
  function panel(metin) {
    document.querySelector('.opsPanel')?.remove();
    const p = document.createElement('div'); p.className = 'opsPanel'; p.style.cssText = 'position:fixed;inset:5vh 4vw;background:#07111c;color:#e8f4ff;border:1px solid #23415c;border-radius:18px;padding:16px 18px;z-index:60;overflow:auto;box-shadow:0 12px 50px rgba(0,0,0,.65);font:500 15px/1.5 ui-monospace,Menlo,monospace;white-space:pre-wrap';
    const x = document.createElement('button'); x.type = 'button'; x.className = 'close'; x.textContent = '✕'; x.setAttribute('aria-label', 'Kapat'); x.style.cssText = 'position:sticky;top:0;float:right;width:36px;height:36px;border-radius:50%;border:0;background:#ff3b30;color:#fff;font:700 16px system-ui';
    x.onclick = () => p.remove(); const b = document.createElement('div'); b.textContent = metin; p.append(x, b); document.body.append(p);
  }
  function gecmis(n = 15) { const L = LOG.slice(-n).reverse(); if (!L.length) return '📋 Görev geçmişi boş (kayıt bu sürümle başladı).'; return '📋 SON GÖREVLER\n' + L.map(e => `${new Date(e.t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })} · ${e.yol === 'yerel' ? 'yerel' : 'YZ'} · ${e.d} (${TR[e.d]}) · ${e.ms} ms · “${e.k}”`).join('\n'); }

  /* ---- 6 · YAZIM HATASI DÜZELTİCİ (MASTER §2: “yazım hatalarını, eksik cümleleri çözümlesin”) ----
   * Ölçüldü (bg/dogal-500.cjs): hatalı yazılan komutların %94’ü yerel işleyiciye ulaşmıyordu. Komut kataloğuna Damerau-Levenshtein uzaklığıyla
   * eşleştirilir; yalnız TEK ve AÇIK en iyi aday varsa ve riskli değilse çalışır (“↪ … olarak anladım”); riskliyse yalnız önerilir. */
  const asc = s => fold(s).replace(/['’]/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const DOLGU = /^(hemen|lutfen|simdi hemen|acilen|bi|bir zahmet|rica etsem|hadi|haydi|satu?rn|jarvis)\s+|\s+(lutfen|hemen|hadi|bakalim|artik)$/g;
  const RISKY = /\b(sil|temizle|sifirla|gonder|ode|odeme|transfer|satin|yayinla|paylas|kilitle|cikis|unut|fabrika|geri yukle|ara)\b/;
  function dl(a, b, max) { const m = a.length, n = b.length; if (Math.abs(m - n) > max) return max + 1; let p2 = null, p = Array.from({ length: n + 1 }, (_, j) => j); for (let i = 1; i <= m; i++) { const c = [i]; let lo = i; for (let j = 1; j <= n; j++) { let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1); c.push(v); if (v < lo) lo = v; } if (lo > max) return max + 1; p2 = p; p = c; } return p[n]; }
  function duzelt(t0) {
    const KAT = window.jarvisKomutlar?.KAT; if (!KAT?.length) return null;
    let q = asc(t0); for (let k = 0; k < 3; k++) q = q.replace(DOLGU, '').trim(); if (q.length < 6 || q.split(' ').length > 7) return null;
    const max = q.length <= 24 ? 1 : 2; /* 54.5: 2 düzeltmeye izin anlamı değiştiriyordu (“bugün ne yapsam” → “bugün ne yaptım”) */ let best = null, bd = 99, ikinci = 99;
    for (const [k] of KAT) { if (Math.abs(k.length - q.length) > max) continue; const d = dl(q, k, max); if (d < bd) { ikinci = bd; bd = d; best = k; } else if (d < ikinci && k !== best) ikinci = d; }
    if (!best || bd > max || ikinci === bd || best === q) return best === q ? { k: best, d: 0 } : null;
    return { k: best, d: bd, riskli: RISKY.test(best) };
  }
  const _lcD = localCommand;
  localCommand = t0 => {
    const r = _lcD(t0);
    const bos = !r || (typeof r === 'string' && /^🤔/.test(r));
    if (!bos || !t0 || String(t0).length > 90) return r;
    try { const D = duzelt(t0); if (D && D.d === 0) { const x = _lcD(D.k); if (x && !(typeof x === "string" && /^🤔/.test(x))) return x; }
      if (D && D.d > 0) { if (D.riskli) return `🤔 “${t0}” — “${D.k}” mi demek istedin? (riskli komut olduğu için kendiliğinden çalıştırmadım; aynen söylersen yaparım)`; const x = _lcD(D.k); if (x) return `↪ “${D.k}” olarak anladım (yazım düzeltildi).\n` + (typeof x === 'string' ? x : x.text || ''); } } catch {}
    return r;
  };
  window.jarvisDuzelt = duzelt;

  const _lc2 = localCommand;
  localCommand = t0 => {
    const f = fold(t0).replace(/^(hey )?(saturn|jarvis)[,\s]+/, '').replace(/[?!.]+$/, '').trim();
    if (/^(operasyon merkezi|operasyon merkezini ac|sistem paneli|canli panel|canli sistem paneli|kontrol paneli(ni)? ac|sistem kontrol paneli|su (an|anda) ne yapiyorsun|arka planda ne calisiyor|neler kesfettin|sistem sagligi)$/.test(f)) { setTimeout(async () => { try { const r = await rapor(); panel(r); } catch (e) { bubble('ai', '⚠ Operasyon merkezi: ' + e.message); } }, 0); return '🛰 Operasyon merkezi ön ekranda açılıyor (gerçek ölçümler).'; }
    if (/^(gorev gecmisi|son gorevler|gorev kaydi|islem gecmisi)$/.test(f)) return gecmis();
    if (/^(son hata ne|son hata|neden basarisiz oldu|ne basarisiz oldu|son hatalar)$/.test(f)) { const e = [...LOG].reverse().find(x => x.d === 'FAILED'); return e ? `⚠ Son başarısız görev: “${e.k}” (${new Date(e.t).toLocaleString('tr-TR')}, ${e.yol === 'yerel' ? 'yerel komut' : 'yapay zekâ'})\nSonuç: ${e.n}` : '✓ Kayıtta başarısız görev yok.'; }
    if (/^(gecikme olcumu|hiz olcumu|performans olcumu|tepki suresi)$/.test(f)) { const s = istat(24 * 7); return s.Y.length ? `⏱ YEREL KOMUT BAŞLATMA (son 7 gün, ${s.Y.length} gerçek ölçüm)\nMedyan ${s.p50} ms · %95’i ${s.p95} ms · 300 ms altı: %${s.alt300}\nHedef: <300 ms.${s.Z.length ? `\nYapay zekâ cevabı medyan ${s.zms} ms (${s.Z.length} tur).` : ''}` : '⏱ Henüz ölçüm yok; birkaç komut verince ölçülür.'; }
    if (/^(bildirim oncelikleri|bildirimler|son bildirimler)$/.test(f)) { const L = BL.slice(-10).reverse(); return '🔔 BİLDİRİM ÖNCELİKLERİ: P0 kritik · P1 yüksek · P2 günlük özet · P3 haftalık · P4 kayıt\n' + (L.length ? L.map(b => `P${b.p} · ${new Date(b.t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })} · ${b.m.slice(0, 70)}`).join('\n') : 'Henüz kendiliğinden gelen bildirim kaydı yok.'); }
    return _lc2(t0);
  };
  window.jarvisOps = { sinifla, istat, rapor, LOG, gecmis, DUR };
})();
