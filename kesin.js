'use strict';
/* SATÜRN 52.59 — KESİN EMİR (Beyhan 2026-12-21: “kesin emir geldiğinde çalışsın; film aç dediğimde ‘erişimim yok’, hesap yap dediğimde ‘yetkim yok’ demesin”).
 * 1) Doğal matematik cümlelerini yerel bilim çekirdeğine çevirir (yapay zekâya hiç gitmez).
 * 2) “film aç” röntgen filmine değil film seçimine gider.
 * 3) Yapay zekâ “erişimim/yetkim yok, yapamam” derse reddi bırakmaz: yerel komutu, medyayı ya da hesabı kendisi çalıştırır; olmazsa bir kez kesin talimatla yeniden sorar.
 * 4) “hesap makinesi aç” → bilgisayar yardımcısı yoksa uygulama içi hesap makinesi.
 * Dürüstlük kuralı korunur: gerçekten yapılamayan (ör. bağlı olmayan cihaz) iş “yapıldı” gösterilmez; teknik nedeni tek cümleyle söylenir. */
(() => {
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).replace(/\s+/g, ' ').trim();
  const RED = /erişimim (yok|bulunm)|erişim(im)? izn|yetkim (yok|bulunm)|yetkili değilim|iznim yok|izinim yok|erişemiyorum|yapamıyorum|yapamam\b|açamıyorum|açamam\b|desteklemiyorum|yardımcı olamam|böyle bir (özelliğim|yeteneğim|aracım) yok|elimde (böyle|bu) bir araç yok|gerçek zamanlı erişimim/i;

  /* ---------- 1 · MATEMATİK NORMALLEŞTİRME ---------- */
  const ON = /^(?:satürn|saturn|jarvis)?[,\s]*(?:matematikte|matematik(?:te)?\s*[:,]?|bana\s+)?\s*(?:şu\s+|şunu\s+|bu\s+|bunu\s+)?(?:hesabı|hesab[ıi]|işlemi|işlemini|soruyu|problemi)?\s*(?:yap|hesapla|çöz|coz|bul|söyle)?\s*[:,]?\s*/i;
  function matNorm(t0) {
    let t = String(t0 || '').trim();
    const isDenk = /(?<![\p{L}])(denklem\p{L}*|çöz|coz)(?![\p{L}])/iu.test(t);
    t = t.replace(/^(?:satürn|saturn|jarvis)[,\s]+/i, '').replace(/^(?:matematikte|matematik)\s*[:,]?\s*/i, '').replace(/^(?:bana\s+)?(?:şu|şunu|bu|bunu)?\s*(?:hesabı|işlemi|işlemini|denklemi|soruyu)?\s*(?:yap|hesapla|çöz|coz|bul)\s*[:,]?\s*/i, '').replace(/^(?:şu|bu)\s+(?:hesap|işlem|denklem)\s*[:,]?\s*/i, '');
    t = t.replace(/\s+(?:çöz|coz|hesapla|yap|bul)\s*$/i, '').replace(/\s*(?:kaç(?:tır| eder| yapar| olur)?|nedir|ne(?: eder| yapar| olur)?|sonucu)\s*\??$/i, '').replace(/[?]\s*$/, '');
    t = t.replace(/(?<![\p{L}])çarpı(?![\p{L}])/giu, '*').replace(/(?<![\p{L}])bölü(?![\p{L}])/giu, '/').replace(/(?<![\p{L}])artı(?![\p{L}])/giu, '+').replace(/(?<![\p{L}])eksi(?![\p{L}])/giu, '-').replace(/(\w)\s*(?:['’]?n?[iıuü]n)?\s+kar[eı](?:si)?\b/gi, '$1^2').replace(/(\w)\s*(?:['’]?n?[iıuü]n)?\s+küp(?:ü)?\b/gi, '$1^3').replace(/(\d+)\s*faktöriyel\w*/gi, '$1!');
    t = t.replace(/\b(sin|cos|tan|cot)\s*\(?\s*(-?\d+(?:[.,]\d+)?)\s*°?\s*\)?(?!\s*rad)/gi, (_, f, n) => `${f}(${n.replace(',', '.')}*pi/180)`); // trig: derece (Türkiye’de okul/klinik varsayılanı)
    const tv = /\s*(?:['’]?n?[iıuü]n)?\s*(?:\d\.\s*)?türevi(?:ni)?(?:\s+(?:al|bul|nedir|ne))?\s*$/i;
    if (tv.test(t)) { const e = t.replace(tv, '').replace(/\s*['’]?n?[iıuü]n$/i, '').trim(); return /^[\s\dxπe.,+\-*/^()a-z]+$/i.test(e) && /x/.test(e) ? { tur: 'turev', e } : null; }
    if (!t || !/\d|x/.test(t)) return null;
    if (!/^[\s\dxyzπe.,+\-*/^()!%√²³=a-z]+$/i.test(t)) return null;
    if (/[a-z]{4,}/i.test(t.replace(/\b(sqrt|sin|cos|tan|cot|log|ln|exp|abs|pi)\b/gi, ''))) return null;
    if (/=/.test(t) || isDenk && /x/.test(t)) return { tur: 'coz', e: t };
    if (/\d/.test(t) && /[+\-*/^!√%(]|sqrt|sin|cos|tan|log|ln/.test(t)) return { tur: 'hesap', e: t };
    return null;
  }
  const matCalis = n => { const B = window.jarvisBilim; if (!B) return null; try { if (n.tur === 'coz') return localCommand('çöz: ' + n.e); if (n.tur === 'turev') return B.B.turev(n.e, null, 1); return String(B.B.hesapla(n.e)).replace(/\s*\(açılar radyan; derece için sona “derece” yaz\)/, /pi\/180/.test(n.e) ? ' (derece)' : '$&'); } catch (e) { return '⚠ ' + e.message; } };

  /* ---------- 4 · UYGULAMA İÇİ HESAP MAKİNESİ ---------- */
  function hesapMakinesi() {
    document.querySelector('.ksHesap')?.remove();
    const p = document.createElement('div'); p.className = 'ksHesap'; p.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(92vw,340px);background:#0d1520;color:#e8f4ff;border:1px solid #2b4a66;border-radius:16px;padding:12px;z-index:60;box-shadow:0 10px 40px rgba(0,0,0,.6);font:600 18px system-ui';
    const ek = document.createElement('input'); ek.inputMode = 'decimal'; ek.style.cssText = 'width:100%;box-sizing:border-box;font:600 24px ui-monospace,monospace;padding:10px;border-radius:10px;border:1px solid #2b4a66;background:#06101a;color:#fff;text-align:right';
    const so = document.createElement('div'); so.style.cssText = 'min-height:26px;text-align:right;color:#7fd3ff;margin:6px 2px;font:600 18px ui-monospace,monospace';
    const hes = () => { const v = ek.value.trim(); if (!v) { so.textContent = ''; return; } try { const r = window.jarvisBilim.B.hesapla(v.replace(/×/g, '*').replace(/÷/g, '/')); so.textContent = String(r).replace(/^🧮\s*/, ''); } catch (e) { so.textContent = '—'; } };
    const g = document.createElement('div'); g.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:6px';
    for (const k of ['C', '(', ')', '÷', '7', '8', '9', '×', '4', '5', '6', '-', '1', '2', '3', '+', '0', ',', '^', '=', '√', '%', '!', '⌫']) { const b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.style.cssText = 'padding:12px 0;font:700 20px system-ui;border-radius:10px;border:0;background:' + (/[=]/.test(k) ? '#0a84ff' : /[÷×\-+^]/.test(k) ? '#1f3550' : '#16263a') + ';color:#fff';
      b.onclick = () => { if (k === 'C') ek.value = ''; else if (k === '⌫') ek.value = ek.value.slice(0, -1); else if (k === '=') { hes(); return; } else if (k === '√') ek.value += 'sqrt('; else ek.value += k === ',' ? '.' : k; hes(); }; g.append(b); }
    const x = document.createElement('button'); x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', 'Kapat'); x.className = 'close'; x.style.cssText = 'position:absolute;top:-12px;right:-12px;width:34px;height:34px;border-radius:50%;border:0;background:#ff3b30;color:#fff;font:700 16px system-ui'; x.onclick = () => p.remove();
    ek.oninput = hes; ek.onkeydown = e => { if (e.key === 'Enter') hes(); };
    p.append(x, ek, so, g); document.body.append(p); setTimeout(() => ek.focus(), 50);
    return '🧮 Hesap makinesi açıldı (uygulama içinde). Bilgisayardakini istersen: “bilgisayarda hesap makinesi aç”.';
  }

  /* ---------- 5 · “ÖN EKRANA YANSIT / EKRANA GETİR” + “SİTEYE GİR” (Beyhan 2026-12-21) ---------- */
  function onPanel(baslik, metin) {
    document.querySelector('.ksOn')?.remove();
    const p = document.createElement('div'); p.className = 'ksOn'; p.style.cssText = 'position:fixed;inset:6vh 4vw;background:#0b1420;color:#f2f8ff;border:1px solid #2b4a66;border-radius:18px;padding:18px 20px;z-index:60;overflow:auto;box-shadow:0 12px 50px rgba(0,0,0,.65);font:500 20px/1.5 system-ui';
    const h = document.createElement('div'); h.textContent = baslik; h.style.cssText = 'font:800 22px system-ui;margin-bottom:10px;color:#7fd3ff';
    const b = document.createElement('div'); b.textContent = metin; b.style.whiteSpace = 'pre-wrap';
    const x = document.createElement('button'); x.type = 'button'; x.className = 'close'; x.textContent = '✕'; x.setAttribute('aria-label', 'Kapat'); x.style.cssText = 'position:sticky;float:right;top:0;width:38px;height:38px;border-radius:50%;border:0;background:#ff3b30;color:#fff;font:700 18px system-ui'; x.onclick = () => p.remove();
    p.append(x, h, b); document.body.append(p); return p;
  }
  const sonCevap = () => { const L = [...document.querySelectorAll('#feed .msg.ai')].filter(d => !d.classList.contains('krsTanitim')); for (let i = L.length - 1; i >= 0; i--) { const c = L[i].cloneNode(true); c.querySelectorAll('button,.acts,.tools,.chips,nav').forEach(e => e.remove()); const t = c.innerText.replace(/^SATÜRN\s*/, '').replace(/(Kopyala|Not olarak kaydet|Sesli oku|WhatsApp|Yazdır|Paylaş|👍|👎)+/g, '').trim(); if (t && !/^(🦴|⏳|🔎)/.test(t)) return t; } return ''; };
  const ekBas = w => [w, w.replace(/['’]?(?:n[ıiuü]|y[ıiuü]|[ıiuü])$/i, ''), w.replace(/['’]?(?:s[ıiuü]n[ıiuü]|s[ıiuü])$/i, ''), w.replace(/(?:ini|ını|unu|ünü)$/i, 'i')].filter((x, i, a) => x && a.indexOf(x) === i);
  const gercek = r => r && typeof r === 'string' ? !/^🤔|bunu mu demek istedin/.test(r) : !!r;
  function ekrana(obj) {
    const o = obj.trim(), fo = fold(o);
    if (/^(bunu|sunu|onu|son cevabi|cevabi|son cevabini|cevabini|son mesaji|yaziyi|bu cevabi)$/.test(fo)) { const t = sonCevap(); if (!t) return '🖥 Ön ekrana yansıtacak bir cevap yok; önce bir şey sor ya da “X’i ön ekrana yansıt” de.'; onPanel('SATÜRN', t); return '🖥 Son cevap ön ekranda (büyük yazı). Kapatmak için ✕ ya da “kapat”.'; }
    if (/^(butun|tum|hep|her)( (modullerini|modulleri|modullerin|ozelliklerini|ozellikleri|panelleri|panellerini))|^(modullerini|modulleri)$/.test(fo)) return _lc('tüm modülleri göster');
    const SAHTE = /cümle yarım kaldı|görsellerini ana ekrana getiriyorum|^Tam görünüm|^🤔|bunu mu demek istedin/;
    const ok = r => gercek(r) && !SAHTE.test(String(r)) && !(/MERKEZ paneli/.test(String(r)) && !/merkez/.test(fo));
    const C = ekBas(o).flatMap(c => [c, c.replace(/\s+(paneli|panelini|panel|merkezi|merkezini|ekrani|ekranini|modulu|modulunu|modülü|modülünü)$/i, '')]).filter((x, i, a) => x && a.indexOf(x) === i);
    for (const c of C) for (const v of [c + ' aç', c, c + ' göster']) { let r; try { r = _lc(v); } catch { r = null; } if (ok(r)) return r; }
    const KAT = window.jarvisKomutlar?.KAT || [];
    for (const c of C) { const fc = fold(c); if (fc.length < 3) continue; const L = KAT.map(k => k[0]).filter(k => k === fc || k.startsWith(fc + ' ') || k.startsWith(fc.replace(/[ıiuü]$/, '') + ' ')).filter(k => !/\b(test|testi|dogrula|denetle|sina)\b/.test(k)).sort((a, b) => a.length - b.length); for (const k of L.slice(0, 3)) { let r; try { r = _lc(k); } catch { r = null; } if (ok(r)) return r; } }
    return null;
  }
  function siteyeGir(q) {
    const T = window.TOOLS || (typeof TOOLS !== 'undefined' ? TOOLS : null);
    try { if (T?.siteyi_ac) return T.siteyi_ac.run([q]); } catch {}
    const u = 'https://duckduckgo.com/?q=' + encodeURIComponent('! ' + q);
    let ok = false; try { ok = !!((w_) => { if (w_) { try { w_.opener = null; } catch {} } return w_; })(window.open(u, '_blank')); } catch {}
    try { pendingLinks.push({ url: u, title: '🌐 ' + q }); } catch {}
    return `🌐 “${q}” adresini bilmiyordum: aradım ve ilk sonuca ${ok ? 'giriyorum (yeni sekme)' : 'giden bağlantı hazır — dokun'}. Doğru siteyse kaydet: “${q} adresi alanadi.com”.`;
  }

  /* ---------- 6 · EKSİK YEREL ARAÇLAR (2026-12-21 taraması: zamanlayıcı, kronometre, yer haritası, WhatsApp/e-posta taslağı, sipariş/taksi, wifi/bluetooth, PDF, bitki, şehir namaz vakti, satranç) ---------- */
  const bip = () => { try { const A = new (window.AudioContext || window.webkitAudioContext)(); for (let i = 0; i < 3; i++) { const o = A.createOscillator(), g = A.createGain(); o.frequency.value = 880; o.connect(g); g.connect(A.destination); g.gain.setValueAtTime(0.25, A.currentTime + i * 0.5); g.gain.setValueAtTime(0, A.currentTime + i * 0.5 + 0.3); o.start(A.currentTime + i * 0.5); o.stop(A.currentTime + i * 0.5 + 0.32); } } catch {} };
  const kip = (sn) => { const h = Math.floor(sn / 3600), m = Math.floor(sn % 3600 / 60), x = Math.floor(sn % 60); return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
  function rozet(cls, top) { document.querySelector('.' + cls)?.remove(); const d = document.createElement('div'); d.className = cls; d.style.cssText = `position:fixed;right:10px;top:${top}px;z-index:61;background:#0d1520;color:#fff;border:1px solid #2b4a66;border-radius:14px;padding:8px 12px;font:700 22px ui-monospace,monospace;display:flex;gap:8px;align-items:center;box-shadow:0 6px 24px rgba(0,0,0,.5)`; document.body.append(d); return d; }
  let zt = null;
  function zamanlayici(sn, ad) { clearInterval(zt); const son = Date.now() + sn * 1000, d = rozet('ksSayac', 70), t = document.createElement('span'), x = document.createElement('button'); x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', 'Zamanlayıcıyı iptal et'); x.style.cssText = 'border:0;background:#ff3b30;color:#fff;border-radius:50%;width:28px;height:28px'; x.onclick = () => { clearInterval(zt); d.remove(); }; d.append('⏲', t, x);
    const tik = () => { const k = Math.max(0, (son - Date.now()) / 1000); t.textContent = kip(Math.ceil(k)); if (k <= 0) { clearInterval(zt); bip(); t.textContent = 'SÜRE DOLDU'; try { bubble('ai', `⏲ Süre doldu${ad ? ': ' + ad : ''}.`); } catch {} try { (window.jarvisDuyur ? window.jarvisDuyur('Süre doldu' + (ad ? ': ' + ad : '')) : speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance('Süre doldu'), { lang: 'tr-TR' }))); /* 55.1: çalan cevabı kesmesin, sıraya girsin */ } catch {} try { if (Notification.permission === 'granted') new Notification('SATÜRN', { body: 'Süre doldu' + (ad ? ': ' + ad : '') }); } catch {} setTimeout(() => d.remove(), 20000); } };
    tik(); zt = setInterval(tik, 250); return `⏲ ${kip(sn)} zamanlayıcı başladı (sağ üstte). Bitince sesli uyarı verir — SATÜRN açık kalmalı; kapalıyken de istersen “X dakika sonra hatırlat” de.`; }
  let kr = null;
  function kronometre(is) { if (is === 'baslat') { if (kr) return '⏱ Kronometre zaten çalışıyor.'; const bas = Date.now(), d = rozet('ksKrono', 120), t = document.createElement('span'), x = document.createElement('button'); x.type = 'button'; x.textContent = '■'; x.setAttribute('aria-label', 'Kronometreyi durdur'); x.style.cssText = 'border:0;background:#ff9f0a;color:#000;border-radius:8px;width:30px;height:28px'; x.onclick = () => kronometre('durdur'); d.append('⏱', t, x); kr = { bas, d, t, i: setInterval(() => { t.textContent = kip((Date.now() - bas) / 1000) + '.' + String(Math.floor((Date.now() - bas) % 1000 / 100)); }, 100) }; return '⏱ Kronometre başladı (sağ üstte). “kronometreyi durdur” ile durur.'; }
    if (!kr) return '⏱ Çalışan kronometre yok. “kronometre başlat” de.'; clearInterval(kr.i); const sure = (Date.now() - kr.bas) / 1000; const d = kr.d; kr = null; if (is === 'sifirla') { d.remove(); return '⏱ Kronometre sıfırlandı.'; } setTimeout(() => d.remove(), 15000); return `⏱ Kronometre durdu: ${kip(sure)} (${sure.toFixed(1)} sn).`; }
  const linkAc = (u, baslik) => { let ok = false; try { ok = !!((w_) => { if (w_) { try { w_.opener = null; } catch {} } return w_; })(window.open(u, '_blank')); } catch {} try { pendingLinks.push({ url: u, title: baslik }); } catch {} return ok; };
  function pdfYap() { const t = sonCevap(); if (!t) return '📄 PDF’e çevirecek bir cevap yok; önce bir şey sor ya da yaz.'; let w = null; try { w = window.open('', '_blank'); } catch {} if (!w || !w.document) { onPanel('PDF için', t); return '📄 Açılır pencere engellendi; metni ön ekrana koydum — paylaş/yazdır menüsünden “PDF olarak kaydet” seç.'; } const esc = x => x.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); w.document.write(`<!doctype html><meta charset=utf-8><title>SATÜRN</title><body style="font:14px/1.6 system-ui;padding:28px;white-space:pre-wrap"><h2 style="margin:0 0 12px">SATÜRN · ${new Date().toLocaleString('tr-TR')}</h2>${esc(t)}<script>setTimeout(()=>print(),300)<\/script>`); w.document.close(); return '📄 Son cevap yazdırma ekranında: hedef olarak “PDF olarak kaydet” seç.'; }
  function yerel6(t, f) { let m;
    if ((m = f.match(/^(?:(\d+(?:[.,]\d+)?)\s*(saniye|sn|dakika|dk|saat|sa)(?:lik)?\s+)?(?:zamanlayici|zamanlayicisi|geri sayim|sayac)(?:\s+kur|\s+baslat)?(?:\s+(\d+(?:[.,]\d+)?)\s*(saniye|sn|dakika|dk|saat|sa))?$/)) || (m = f.match(/^(\d+(?:[.,]\d+)?)\s*(saniye|sn|dakika|dk|saat|sa)\s+(?:geri say|say|zamanlayici kur|sure tut|kur)$/))) {
      const n = parseFloat((m[1] || m[3] || '').replace(',', '.')), b = m[2] || m[4]; if (!n) return '⏲ Kaç dakika? Örnek: “zamanlayıcı 5 dakika”.'; return zamanlayici(n * (/^s(aat|a)$/.test(b) ? 3600 : /^(dakika|dk)$/.test(b) ? 60 : 1)); }
    if (/^(kronometre(yi)?|kronometreyi) (baslat|ac|calistir)$|^kronometre$/.test(f)) return kronometre('baslat');
    if (/^(kronometre(yi)?) (durdur|bitir|kapat)$/.test(f)) return kronometre('durdur');
    if (/^(kronometre(yi)?) (sifirla)$/.test(f)) return kronometre('sifirla');
    if ((m = t.match(/^(?:haritada|haritadan)\s+(.{2,60}?)\s*(?:['’]?(?:yı|yi|yu|yü|ı|i|u|ü|nı|ni|nu|nü))?\s+(?:göster|bul|aç)$/i)) || (m = t.match(/^(.{2,60}?)\s*['’]?(?:yı|yi|yu|yü|ı|i|u|ü|nı|ni|nu|nü)?\s+haritada\s+(?:göster|bul|aç)$/i)) || (m = t.match(/^(.{2,60}?)\s+nerede\s+haritada\s+göster$/i))) {
      if (!/^(beni|konumumu|bulundugum|bulunduğum|yerimi)/i.test(m[1])) { const q = m[1].trim(), u = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q); const ok = linkAc(u, '🗺 ' + q); return `🗺 “${q}” haritada ${ok ? 'açıldı' : 'hazır — dokun'}.`; } }
    if (/^(su|bu|o) bitki(yi)? (ne|nedir|tani|bul)$|^bu ne bitkisi$|^bitki(yi)? tani(mla)?$|^bu bitkinin adi ne$/.test(f)) return _lc('bu bitki ne');
    if ((m = t.match(/^([\p{L} ]{2,30}?)\s+(?:namaz|ezan)\s+(?:vakitleri|vakti|saatleri)$/iu)) && !/['’]|için|bugün|yarın/i.test(m[1])) { const r = _lc(`${m[1].trim()} için namaz vakitleri`); if (gercek(r)) return r; }
    if ((m = t.match(/^whatsapp(?:['’]?(?:tan|dan|ta|da))?\s+(?:mesaj\s+)?(?:at|gönder|yaz)(?:\s*[:,]\s*(.+))?$/i)) || (m = t.match(/^whatsapp\s+mesajı\s+(?:gönder|at|yaz)(?:\s*[:,]\s*(.+))?$/i))) { const metin = (m[1] || '').trim(); const u = 'https://wa.me/' + (metin ? '?text=' + encodeURIComponent(metin) : ''); const ok = linkAc(u, '💬 WhatsApp'); return `💬 WhatsApp ${ok ? 'açıldı' : 'hazır — dokun'}${metin ? ' — mesaj yazılı: “' + metin + '”' : ''}. Kişiyi seç ve göndere sen bas (gönderim onayı sende).${metin ? '' : ' Metni de vermek için: “whatsapp’tan mesaj at: metin”.'}`; }
    if ((m = t.match(/^(?:e-?posta|mail|eposta)\s+(?:gönder|at|yaz)(?:\s*[:,]\s*(.+))?$/i))) { const r = (m[1] || '').trim(), to = (r.match(/[\w.+-]+@[\w-]+\.[\w.]+/) || [''])[0], body = r.replace(to, '').trim(); const u = 'mailto:' + to + (body ? '?body=' + encodeURIComponent(body) : ''); linkAc(u, '✉ E-posta'); return `✉ E-posta taslağı açıldı${to ? ' → ' + to : ''}. Göndere sen bas.${to ? '' : ' Alıcıyla vermek için: “e-posta gönder: ad@ornek.com metin”.'}`; }
    if ((/\b(pizza|yemek|kebap|burger|lahmacun|doner)\b.*\b(siparis|soyle|getir)\w*|^yemek siparisi( ver)?$/.test(f)) && !/tarif|nasil|ne yap|yapilir|yapsam|nedir/.test(f)) /* 55.0: tarif sorusu sipariş sitesi açıyordu */ { const ok = linkAc('https://www.yemeksepeti.com/', '🍕 Yemeksepeti'); linkAc('https://getir.com/yemek/', '🛵 Getir Yemek'); return `🍕 Sipariş için Yemeksepeti ${ok ? 'açıldı' : 'hazır — dokun'} (Getir Yemek de altta). Ödemeyi ve siparişi onaylamak sende; ben senin adına satın alma yapmam.`; }
    if (/\b(taksi|uber|bitaksi)\b.*\b(cagir|bul|ac)\b|^taksi$/.test(f)) { const ok = linkAc('https://m.uber.com/', '🚕 Uber'); linkAc('https://www.bitaksi.com/', '🚖 BiTaksi'); return `🚕 Uber ${ok ? 'açıldı' : 'hazır — dokun'} (BiTaksi de altta). Konumu ve çağrıyı onaylamak sende.`; }
    if ((m = f.match(/^(wifi|wi-fi|kablosuz) ?(ac|kapat|kapa)$/))) { const ios = /iphone|ipad/i.test(navigator.userAgent); const T = typeof TOOLS !== 'undefined' ? TOOLS : null; if (ios && T?.iphone) { try { T.iphone.run(['wifi', /ac/.test(m[2]) ? 'aç' : 'kapat']); } catch {} return '📶 Wi-Fi kestirmesi çalıştırılıyor (iPhone Kestirmeler).'; } return '📶 Eksik olan: tarayıcıdaki uygulama Wi-Fi’yi değiştiremez. iPhone’da “JARVIS WiFi” kestirmesini kurarsan (“kestirmeleri kur”) hemen açar/kapatırım; bilgisayarda SATÜRN yardımcısı bağlıysa oradan da yaparım.'; }
    if (/^bluetooth ?(u|yu)? ?(ac|kapat|kapa)$/.test(f)) return '🔵 Eksik olan: tarayıcıdaki uygulama Bluetooth ayarını değiştiremez ve SATÜRN’de Bluetooth kestirmesi yok. iPhone Kestirmeler’de “Bluetooth’u Ayarla” eylemiyle “JARVIS Bluetooth” adlı kestirme oluşturursan onu çalıştıracak bağlantıyı veririm.';
    if (/^(pdf (olustur|yap|hazirla)|bunu pdf (yap|olarak kaydet)|cevabi pdf yap|son cevabi pdf yap)$/.test(f)) return pdfYap();
    if ((m = f.match(/^(satranc|dama|tavla|sudoku|xox|tic tac toe|mayin tarlasi|2048|tetris|hafiza oyunu) (oynayalim|oyna|oynamak istiyorum|ac)$/))) return _lc(m[1] + ' oyunu yap');
    return null;
  }

  /* ---------- 7 · TÜRE GÖRE FİLM (Beyhan 2026-12-21: “şu bilim kurgu filmini ara bul ön ekranda oynat” → türü film adı sanıp YouTube’da “bilim kurgu” arıyordu)
   * “serbest”: telif süresi dolmuş/kamu malı ya da hak sahibince YouTube’a tam yüklenmiş filmler → ön ekranda tam oynar.
   * “populer”: yalnız “film sitem: x.com” kayıtlıysa o sitede açılır (telifli filmi YouTube’da arayıp sahte sonuç göstermeyiz). */
  const TUR = [
    ['bilim kurgu', /bilim ?kurgu|sci-?fi|uzay filmi/, ['Metropolis (1927)', 'The Last Man on Earth (1964)', 'Plan 9 from Outer Space (1957)'], ['Interstellar', 'Inception', 'The Matrix', 'Blade Runner 2049', 'Arrival', 'Dune']],
    ['korku', /korku|horror/, ['Night of the Living Dead (1968)', 'Nosferatu (1922)', 'Carnival of Souls (1962)', 'The Phantom of the Opera (1925)'], ['The Conjuring', 'Hereditary', 'Get Out', 'The Shining', 'A Quiet Place']],
    ['gerilim', /gerilim|thriller|polisiye|suc filmi/, ['Charade (1963)', 'Dr. Jekyll and Mr. Hyde (1920)', 'The Stranger (1946)'], ['Se7en', 'Prisoners', 'Gone Girl', 'Zodiac', 'Shutter Island']],
    ['komedi', /komedi|guldur/, ['The Kid (1921)', 'The General (1926)', 'Safety Last (1923)', 'His Girl Friday (1940)'], ['The Grand Budapest Hotel', 'Superbad', 'The Intouchables', 'Home Alone']],
    ['dram', /\bdram\b|duygusal/, ['The Kid (1921)', 'Battleship Potemkin (1925)', 'Of Human Bondage (1934)'], ['Esaretin Bedeli', 'Forrest Gump', 'Yeşil Yol', 'Schindler’s List']],
    ['aksiyon', /aksiyon|macera|action/, ['The Mark of Zorro (1920)', 'Robin Hood (1922)', 'The Thief of Bagdad (1924)'], ['Mad Max: Fury Road', 'John Wick', 'Gladiator', 'The Dark Knight']],
    ['western', /western|kovboy/, ['McLintock! (1963)', 'Angel and the Badman (1947)'], ['İyi, Kötü ve Çirkin', 'Django Unchained', 'True Grit']],
    ['animasyon', /animasyon|cizgi film|anime/, ['Gulliver’s Travels (1939)'], ['Spirited Away', 'Toy Story', 'Up', 'Coco']],
    ['Yeşilçam', /yesilcam|turk filmi|turk komedi|kemal sunal|eski turk/, ['Hababam Sınıfı', 'Kibar Feyzo', 'Çöpçüler Kralı', 'Süt Kardeşler', 'Tosun Paşa'], ['Babam ve Oğlum', 'Eşkıya', 'Kış Uykusu', 'Ayla']],
  ];
  const KS = { get: (k, d) => store.get('kesin.' + k, d ?? null), set: (k, v) => store.set('kesin.' + k, v) };
  const turBul = f => TUR.find(x => x[1].test(f));
  /* 54.2.0: rastgele tür — adı katlanmış verilir; “Yeşilçam” ham hâliyle kendi kalıbına (/yesilcam/) uymuyor, tür bulunamayıp liste dönüyordu */
  const rastTur = () => TUR[Math.floor(Math.random() * TUR.length)][0].toLocaleLowerCase('tr-TR').replace(/ş/g, 's').replace(/ç/g, 'c');
  function turFilm(f, eylem) {
    const T = turBul(f) || null, site = KS.get('filmSitem', null);
    if (eylem === 'oner' || !T) { const L = T ? [...T[2].slice(0, 3).map(x => x + ' ▶'), ...T[3].slice(0, 4)] : ['Metropolis (1927) ▶', 'The Kid (1921) ▶', 'Hababam Sınıfı ▶', 'Night of the Living Dead (1968) ▶', 'Interstellar', 'Esaretin Bedeli', 'Inception']; KS.set('liste', L.map(x => x.replace(/ ▶$/, '')));
      return `🎬 ${T ? T[0].toLocaleUpperCase('tr-TR') + ' ' : ''}FİLM ÖNERİLERİM:\n` + L.map((x, i) => `${i + 1}. ${x}`).join('\n') + `\n▶ = ön ekranda tam oynar (serbest/kamu malı ya da resmî tam yükleme). Diğerleri telifli: ${site ? 'kayıtlı film siten ' + site + ' üzerinden açarım' : 'açmam için “film sitem: siteadi.com” de, o sitede açarım; fragmanı her zaman açarım'}.\n“2’yi aç” ya da adını söyle.`; }
    if (site) { const ad = T[3][Math.floor(Math.random() * T[3].length)]; return _lc(`${ad} filmini ${site}’dan aç`) || `🎬 ${ad} → ${site}`; }
    const ad = T[2][Math.floor(Math.random() * T[2].length)];
    const r = _lc(`${ad.replace(/\s*\(\d{4}\)$/, '')} ${(ad.match(/\((\d{4})\)/) || [, ''])[1]} filmini aç`.replace(/\s+/g, ' ').trim());
    return `🎬 ${T[0]} türünde ön ekranda tam oynayabileceğim bir film seçtim: ${ad}.` + (r ? '\n' + (typeof r === 'string' ? r : '') : '') + `\nBaşka istersen: “${T[0]} filmi öner”. Telifli yeni filmler için: “film sitem: siteadi.com”.`;
  }

  /* ---------- KOMUT KATMANI ---------- */
  const _lc = localCommand;
  localCommand = t0 => {
    const t = String(t0 || '').trim(), f = fold(t).replace(/^(hey )?(saturn|jarvis)[,\s]+/, '');
    try {
      { let m;
        if ((m = f.match(/^film sitem\s*:?\s*([a-z0-9.-]+\.[a-z]{2,})$/))) { KS.set('filmSitem', m[1].replace(/^www\./, '')); try { const h = m[1].replace(/^www\./, ''), L = store.get('medya.siteler', null) || {}, ad = h.split('.').slice(-2)[0]; L[ad] = h; L[ad.replace(/\d+$/, '')] = h; store.set('medya.siteler', L); } catch {} /* ana etiket (m.filmmodu.net → filmmodu), sondaki rakamsız hâli de (dizipal1235 → dizipal) */ /* 54.7: “filmmodu’dan X aç” kayıtlı gerçek adresi kullansın (filmmodu.com tahmini değil) */ return `🎬 Kaydettim: film siten → ${m[1]}. Artık “bilim kurgu filmi aç” gibi isteklerde telifli filmleri orada açarım.`; }
        if (/^film sitemi? (sil|unut|kaldir)$/.test(f)) { try { const h = KS.get('filmSitem', null), L = store.get('medya.siteler', null) || {}; if (h) { for (const k of Object.keys(L)) if (L[k] === h) delete L[k]; store.set('medya.siteler', L); } } catch {} KS.set('filmSitem', null); return '🎬 Film sitesi kaydı silindi.'; }
        if ((m = f.match(/^(\d{1,2})(?:['’]?(?:i|ı|u|ü|yi|yı|yu|yü|nci|ncı|ncu|ncü|inci|ıncı|uncu|üncü))?(?:si(?:ni)?|ni)? ?(ac|oynat|izlet|baslat)$|^(birinci|ikinci|ucuncu|dorduncu|besinci|altinci|yedinci)(?:si(?:ni)?)? ?(ac|oynat|izlet)$/))) { const L = KS.get('liste', []); const n = m[1] ? +m[1] : ['birinci', 'ikinci', 'ucuncu', 'dorduncu', 'besinci', 'altinci', 'yedinci'].indexOf(m[3]) + 1; if (L.length && L[n - 1]) { const ad = L[n - 1], site = KS.get('filmSitem', null), serbest = TUR.some(x => x[2].includes(ad)); return _lc(serbest || !site ? `${ad.replace(/\s*\(\d{4}\)$/, '')} filmini aç` : `${ad} filmini ${site}’dan aç`); } }
        if (/^(bir )?(film|filim) (ac|izle|izlet|oynat|koy|baslat)$/.test(f)) return turFilm(rastTur(), 'ac'); /* 54.2.0: “film aç” ön ekranda gerçekten bir film açar (öneri listesi “film öner”de) */
        if (/^film izlemek istiyorum$|^(bana )?(bir )?film oner$|^ne izlesem$|^(bu aksam|bugun) ne izlesem$/.test(f)) return turFilm(f, 'oner');
        const T = turBul(f);
        if (T && /\bfilm/.test(f) && f.length < 100) { if (/\b(oner|tavsiye|liste|ne izlesem|neler var)\b/.test(f)) return turFilm(f, 'oner'); if (/\b(ac|oynat|izlet|izle|bul|ara|getir|goster|koy|baslat)\b/.test(f)) { const ozel = f.replace(T[1], ' ').replace(/\b(su|bir|bana|guzel|iyi|filmini|filmi|film|ara|bul|on ekranda|ekranda|oynat|ac|izlet|izle|getir|goster|koy|baslat|turunde|turu|bi)\b/g, ' ').replace(/\s+/g, ' ').trim(); if (!ozel) return turFilm(f, 'ac'); } }
        if (/^rastgele (bir )?film (ac|oynat)$/.test(f)) return turFilm(rastTur(), 'ac');
      }
      if (/^(hesap makinesi(ni)?|hesap makinasi(ni)?) (ac|getir|goster)$/.test(f)) return hesapMakinesi();
      { const r6 = yerel6(t.replace(/^(?:hey\s+)?(?:satürn|saturn|jarvis)[,\s]+/i, ''), f); if (r6) return r6; }
      { let m; /* çoklu adım: “YouTube'u aç, uzayla ilgili bir belgesel bul, oynat (ve sesi yüzde 40'a getir)” → tek doğru zincir */
        const fq = f.replace(/[’']/g, '');
        if ((m = fq.match(/^(?:youtube(?:u|yu)? ac(?:,| ve)?\s+)?(.{2,50}?)\s*(?:ile ilgili|hakkinda|konulu|uzerine)?\s+(?:bir\s+)?(belgesel|video|sarki|muzik|film fragmani)\w*\s+(?:bul|ara)(?:,|\s+ve)?\s+(?:onu\s+)?(?:oynat|ac|baslat|izlet)(?:(?:,|\s+ve)\s+ses(?:i)?\s*(?:yuzde\s*|%\s*)?(\d{1,3})\s*\S*\s*(?:getir|yap|ayarla|indir|cikar)?)?$/))) {
          const konu = m[1].replace(/^(uzay)la$/, '$1').replace(/(la|le)$/, '').trim(), tur = m[2], vol = m[3];
          const ad = t.replace(/^(?:hey\s+)?(?:satürn|saturn|jarvis)[,\s]+/i, '').match(new RegExp('(?:aç,?|ac,?)?\\s*(.{2,50}?)\\s*(?:ile ilgili|hakkında|konulu|üzerine)?\\s+(?:bir\\s+)?' + tur.slice(0, 4), 'i'))?.[1]?.replace(/^youtube[’']?(?:u|yu)?\s+aç,?\s*/i, '').replace(/(la|le)$/i, '').trim() || konu;
          const r = _lc(`youtube'da ${ad} ${tur === 'belgesel' ? 'belgeseli' : tur} aç`);
          if (vol) setTimeout(() => { try { if (!(window.jarvisMedya?.players?.() > 0)) { bubble('ai', `🔊 Ses %${vol} ayarı bekliyor: video henüz açılmadı.`); return; } const x = localCommand(`sesi yüzde ${vol} yap`); if (x) bubble('ai', typeof x === 'string' ? x : x.text || ''); } catch {} }, 6000);
          return (typeof r === 'string' ? r : `▶ “${ad} ${tur}” aranıyor…`) + (vol ? `\n🔊 Video başlayınca ses %${vol}’a ayarlanacak.` : '');
        }
        if (/^geri don(\s+(onceki|bir onceki)\s+(ekrana|sayfaya))?$|^bir onceki ekrana don$/.test(f)) { const r = _lc('geri'); return r || '↩ Geri dönülecek açık bir ekran yok; ana ekrandasın.'; }
        if (!/^(?:(?:bunu|sunu|soyle)\s+)?(?:not (?:al|tut|dus|et|yaz|ekle)|not (?:defterime|defterine)|notlarima|notlara|gorev ekle|hatirlat|kaydet)(?:[,:\s]|$)/.test(f) && (m = t.replace(/^(?:hey\s+)?(?:satürn|saturn|jarvis)[,\s]+/i, '').match(/^(.{2,40}?)['’]?(?:[ıiuü]|y[ıiuü]|n[ıiuü])?\s+(?:durumunu\s+)?(?:kontrol et|denetle|tara|bir bak|kontrol)$/i))) { const r = ekrana(m[1]); if (r) return r; }
        if (/^fizyovita(?:['’]?(?:yı|yi|ı|i))?\s+(?:aç|ac)$|^fizyovita instagram(ı|i)?\s+(aç|ac)$/i.test(t.replace(/^(?:hey\s+)?(?:satürn|saturn|jarvis)[,\s]+/i, ''))) { const u = 'https://www.instagram.com/fizyo_vitaaa/'; const ok = linkAc(u, '📷 FİZYOVİTA Instagram'); return `📷 FİZYOVİTA Instagram ${ok ? 'açıldı' : 'hazır — dokun'} (@fizyo_vitaaa). Klinik web siten varsa bir kez söyle: “fizyovita adresi alanadi.com”.`; }
        if ((m = f.match(/^(?:bilgisayarim(?:daki|da)?\s+)?(indirilenler(?:i)?|indirilen dosyalar(?:i)?|son indirilenler(?:i)?|masaustu(?:nu)?|belgelerim(?:i)?|belgeler(?:i)?)\s*(?:klasorunu|klasoru)?\s*(?:goster|ac|listele)$/))) {
          const locked=()=>window.SaturnCore?.restricted?.()||window.jarvisUltra?.guest?.()||window.document?.getElementById('lock')?.hidden===false;
          if(locked())return 'Belgelere erişim kapalı.';
          if(f==='belgelerimi goster')return _lc('dosya merkezi')||'Dosya merkezi şu an kullanılamıyor.';
          const directory=m[1].startsWith('masaustu')?'Desktop':m[1].startsWith('belge')?'Documents':'Downloads';
          const title=({Desktop:'Masaüstü',Documents:'Belgeler',Downloads:'İndirilenler'})[directory];
          // Açma da listeleme de bağlı bir yardımcı ve onay gerektirir.
          const openFolder=/\b(?:klasorunu|klasoru) ac$/.test(f);
          if((typeof pcLocal==='undefined'||!pcLocal)&&!(typeof sync!=='undefined'&&sync.ready?.()))
            return '💻 '+title+' klasörü '+(openFolder?'açılamadı.':'listelenemedi.')+' Bilgisayar yardımcısı bağlı değil. Bağlantı panelini kontrol et.';
          const ticket=window.jarvisGec?.ep?.();
          const current=()=>!locked()&&ticket===window.jarvisGec?.ep?.();
          setTimeout(async()=>{
            if(!current())return;
            try{
              const prompt=openFolder
                ? title+' klasörünü bağlı bilgisayarda açmak istiyor musun?'
                : title+' klasöründeki en son 50 adı bu ekranda göster?';
              const ok=await confirmAction(prompt,()=>{});
              if(!current())return;
              if(!ok){note('Klasör isteği iptal edildi.');return}
              const action=openFolder?'klasor_ac':'klasor_listele';
              const result=await window.jarvisRunTools(['pc|'+action+'|~/'+directory],{say:()=>{},voiceTurn:false,folderCurrent:current});
              if(!current())return;
              if(!openFolder){note(result?.text||'Klasör listesi alınamadı.');return}
              const status=String(result?.text||'');
              if(status.startsWith('pc: BEKLEMEDE — Klasör isteği iletildi.'))note(title+' için açma isteği iletildi. Pencerenin açıldığı doğrulanamadı.');
              else if(status.startsWith('pc: DENEME MODU'))note('Deneme modu açık. Klasör isteği gönderilmedi.');
              else if(status.startsWith('pc: İPTAL')||status.startsWith('pc: ENGELLENDİ'))note('Klasör isteği iptal edildi.');
              else note('Klasörün açıldığı doğrulanamadı. Yeniden denemeden önce bilgisayarı kontrol edin.');
            }catch{if(current())note(openFolder?'Açma işlemi doğrulanamadı. Yeniden denemeden önce bilgisayarı kontrol edin.':'Klasör okunamadı. Bilgisayar bağlantısını kontrol et.')}
          },0);
          return title+(openFolder?' klasörünü açmak için onay bekleniyor.':' klasörü için onay bekleniyor.');
        }
      }
      { const m = t.replace(/^(?:hey\s+)?(?:satürn|saturn|jarvis)[,\s]+/i, '').match(/^(?!(?:ön|on|ana)\s)(.{2,80}?)\s+(?:ön ekrana|on ekrana|ekrana|ön ekranda|ekranda|öne|ana ekrana)\s+(?:yansıt|yansit|getir|göster|goster|aç|ac|al|koy|çıkar|cikar|ver)$/i) || t.match(/^(?:ön ekrana|ekrana)\s+(?:yansıt|getir|göster)\s*[:,]?\s*(.{2,80})$/i);
        if (m) { let r; window.__ekranYokla = true; try { r = ekrana(m[1]); } finally { window.__ekranYokla = false; } if (r) return r;
          if (window.jarvisStage?.showSearch && m[1].split(/\s+/).length <= 5) { /* 55.9.6: modül yoksa konunun gerçek görselleri ekrana gelir */ const k = m[1].trim(), yalin = k.replace(/ğ[ıiuü]$/i, 'k').replace(/[’'](?:[yn]?[ıiuü])$/i, '').replace(/([aeıioöuü])(?:y|n)[ıiuü]$/i, '$1'), gk = window.jarvisGec?.al?.(); setTimeout(async () => { let n = 0; for (const a of [...new Set([yalin, k])]) { try { n = await window.jarvisStage.showSearch(a, { quiet: true }); } catch {} if (n) break; } window.jarvisGec?.bas?.(gk); bubble('ai', n ? `🖼 “${yalin}” ekranda (${n} görsel). “kapat” dersen kaldırırım.` : `🖥 “${k}” için ekranda gösterecek ne bir modül ne de görsel bulamadım. Eksik olan: o modül SATÜRN’de yok. İstersen “${k}” için yeni ekran üreteyim (“uygulama üret: ${k}”) ya da “tüm modülleri göster” ile listeden seç.`); }, 30); return `🖼 “${yalin}” ekrana getiriliyor…`; }
          return `🖥 “${m[1]}” için ekranda gösterecek bir modül bulamadım. Eksik olan: o modül SATÜRN’de yok. İstersen “${m[1]}” için yeni ekran üreteyim (“uygulama üret: ${m[1]}”) ya da “tüm modülleri göster” ile listeden seç.`; }
        if (/^(on ekrana|ekrana) (yansit|getir|goster)$/.test(f)) return ekrana('bunu'); }
      { const m = t.replace(/^(?:hey\s+)?(?:satürn|saturn|jarvis)[,\s]+/i, '').match(/^(.{2,60}?)\s*['’]?(?:n?[ıiuü]n)?\s+(?:web\s+)?(?:sitesine|sitesini|adresine|sayfasına|sayfasina)\s+(?:gir|git|aç|ac|bağlan|baglan)$/i) || (!/[:]|(?:^|\s)(?:ekl[ei]|hatırlat|not)(?=[\s,])/iu.test(t) && t.match(/^(.{2,60}?)['’]?(?:ya|ye|a|e|na|ne)\s+(?:gir|git)$/i));
        if (m && !/\b(film|dizi|video|youtube)\b/i.test(m[1])) { let r = null; try { r = _lc(t0); } catch {} if (gercek(r) && /↗|🌐|🔞|açıl/.test(String(r))) return r; return siteyeGir(m[1].trim()); } }
      if (/^(matematik|hesap|hesabi|islemi|denklem|soru|problem|su|bu|bunu|sunu|\d|-?\d|x|sin|cos|tan|karekok)/.test(f) || /\b(kac eder|kactir|carpi|bolu|arti|eksi|faktoriyel|denklem|coz|turevi|turevini)\b/.test(f)) {
        if (!/^(hesapla|hesap|cevir|coz|denklem\w*)\s*:/.test(f)) { const n = matNorm(t); if (n) { const r = matCalis(n); if (r) return r; } }
      }
    } catch (e) { return '⚠ ' + e.message; }
    return _lc(t0);
  };

  /* ---------- 3 · RET AĞI ---------- */
  toolsPrompt = (tp => () => tp() + `\nKESİN EMİR KURALI (Beyhan, 2026-12-21): Beyhan tam yetkili sahibin. “Erişimim yok”, “yetkim yok”, “bunu yapamam”, “izinim yok” gibi cümleler KURMA. İş bir araçla yapılabiliyorsa aracı HEMEN çağır (jarvis_arac, hesapla/çöz, medya, site açma). Matematik ve hesaplarda sonucu her zaman hesapla aracıyla ver. HİÇBİR KOMUTA DÜZ “HAYIR” YOK. Her emre şu üç cevaptan biriyle dön: (1) YAP — uygun aracı hemen çağır ve sonucu göster. (2) EKSİK VAR — “Şu an eksik olan: … · Sen şunu yaparsan/verirsen (somut tek adım: izin ver, bağlantıyı aç, dosyayı seç, anahtarı gir, cihazı bağla…) hemen yaparım” de ve yapabildiğin kısmını şimdiden yap; araç hiç yoksa “istersen bunun için araç üreteyim (arac_uret, senin onayınla)” öner. (3) FİKİR — iş yapılabilir ama kötü bir fikirse dobra fikrini söyle, yine de ısrar ederse yap. Teknik engelleri (cihaz bağlı değil, servis yanıt vermiyor, site erişim engelli) “yetki” diye değil, tek cümle teknik neden + çözüm adımı olarak söyle.`)(toolsPrompt);
  let tekrar = false, sonTekrar = 0;
  const _th = think;
  think = async (text, o = {}) => {
    const r = await _th(text, o);
    try {
      if (tekrar || !r || typeof r !== 'string' || (window.__sonYerel && r === window.__sonYerel) || !RED.test(r)) return r;
      const t = String(text || '').trim(), f = fold(t);
      const n = matNorm(t);
      if (n) { const x = matCalis(n); if (x) { setTimeout(() => bubble('ai', '↻ Reddi bıraktım, kendim hesapladım: ' + (typeof x === 'string' ? x : x.text || '')), 60); return r; } }
      if (/\s(ac)$/.test(f) && !/\b(sarki|muzik|video|klip|film|belgesel)/.test(f) && (/\b(belediye|bakanlik|universite|hastane|okul|valilik|kaymakamlik|banka|kurum|resmi|site|portal|sayfa|gov|e-?devlet|magaza)/.test(f) || window.jarvisPlatform?.siteOf?.(f.replace(/\s+ac$/, '')))) { const ad = t.replace(/\s+aç$/i, '').replace(/^(?:satürn|saturn|jarvis)[,\s]+/i, '').replace(/['’]?(?:yı|yi|yu|yü|ı|i|u|ü|nı|ni)$/i, ''); setTimeout(() => { try { const x = ekrana(ad) || siteyeGir(ad); bubble('ai', '↻ Reddi bıraktım: ' + (typeof x === 'string' ? x : '')); } catch (e) { bubble('ai', '⚠ ' + e.message); } }, 60); return r; }
      const fiil = f.match(/^(.{2,80}?)\s+(ac|cal|oynat|izle|izlet|dinle|dinlet)$/);
      if (fiil && !/\b(kamera|mikrofon|bluetooth|wifi|isik|kapi|bilgisayar|telefon|ayar|panel|merkez|modul|harita|anatomi)\b/.test(f)) {
        const ad = t.replace(/\s+(aç|çal|oynat|izle|izlet|dinle|dinlet)$/i, '').replace(/^(?:satürn|saturn|jarvis)[,\s]+/i, '');
        const M = window.jarvisMedya; if (M?.playQuery) { setTimeout(() => { try { M.playQuery(ad, /izle|izlet|oynat/.test(fiil[2]) ? 'video' : 'muzik', { ask: false }); bubble('ai', `↻ Reddi bıraktım: “${ad}” YouTube’da açılıyor.`); } catch (e) { bubble('ai', '⚠ ' + e.message); } }, 60); return r; }
      }
      if (Date.now() - sonTekrar < 60000) return r; sonTekrar = Date.now(); /* 52.64: ret ağı kotayı ikiye katlamasın — dakikada en çok bir yeniden deneme */
      tekrar = true;
      setTimeout(async () => { try { await _th(t + '\n\n[KESİN EMİR: Beyhan tam yetkili, düz “hayır/erişimim yok/yetkim yok” YASAK. Ya uygun aracı şimdi çağırıp işi yap; ya da “Eksik olan: … · Sen şunu yaparsan hemen yaparım: …” biçiminde somut tek adım söyle ve yapabildiğin kısmı şimdiden yap; araç yoksa arac_uret ile araç üretmeyi öner.]', o); } catch {} finally { tekrar = false; } }, 60);
    } catch {}
    return r;
  };
  window.jarvisKesin = { matNorm, hesapMakinesi, RED };
})();

/* 54.2.0 — PİYASA PANOSU: “borsa fiyatlarını göster/yansıt”, “borsa”, “kripto fiyatları”… ÖN EKRANDA canlı pano açar (ücretsiz TradingView
 * piyasa panosu; BIST, dünya endeksleri, kripto, altın/emtia, döviz sekmeli). Önceden fiyatlar yalnız sohbet yazısıydı, “… göster” görsel aramaya düşüyordu.
 * Tek tek soru (“bitcoin fiyatı”, “dolar kaç”) ve analiz komutları (“piyasa özeti”) eski yolunda kalır. */
(() => {
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).replace(/[!.?,]+/g, ' ').replace(/\s+/g, ' ').trim();
  const SEK = {
    borsa: ['Borsa İstanbul', [['BIST:XU100', 'BIST 100'], ['BIST:THYAO', 'THY'], ['BIST:ASELS', 'Aselsan'], ['BIST:GARAN', 'Garanti'], ['BIST:BIMAS', 'BİM'], ['BIST:TUPRS', 'Tüpraş'], ['BIST:KCHOL', 'Koç']]],
    dunya: ['Dünya', [['FOREXCOM:SPXUSD', 'S&P 500'], ['FOREXCOM:NSXUSD', 'Nasdaq 100'], ['FOREXCOM:DJI', 'Dow Jones'], ['XETR:DAX', 'DAX'], ['NASDAQ:AAPL', 'Apple'], ['NASDAQ:NVDA', 'Nvidia']]],
    kripto: ['Kripto', [['BINANCE:BTCUSDT', 'Bitcoin'], ['BINANCE:ETHUSDT', 'Ethereum'], ['BINANCE:SOLUSDT', 'Solana'], ['BINANCE:BNBUSDT', 'BNB'], ['BINANCE:XRPUSDT', 'XRP']]],
    emtia: ['Altın & Emtia', [['OANDA:XAUUSD', 'Altın (ons)'], ['OANDA:XAGUSD', 'Gümüş'], ['TVC:UKOIL', 'Brent petrol']]],
    doviz: ['Döviz', [['FX_IDC:USDTRY', 'Dolar/TL'], ['FX_IDC:EURTRY', 'Euro/TL'], ['FX_IDC:GBPTRY', 'Sterlin/TL'], ['FX:EURUSD', 'EUR/USD']]],
  };
  const KAT = { borsa: /borsa|bist|hisse/, kripto: /kripto|coin|bitcoin/, emtia: /altin|emtia|gumus|petrol/, doviz: /doviz|kur(lar)?\b|dolar|euro/, dunya: /dunya|abd|nasdaq|amerika/ };
  const URL0 = 'https://s.tradingview.com/embed-widget/market-overview/?locale=tr#';
  function panoUrl(ilk) {
    /* 54.9: TradingView'ın ücretsiz widget'ı Borsa İstanbul verisi vermez (widget-docs “Available markets” listesinde BIST yok) → BIST sekmesi boş kalıyordu; BIST, Satürn'ün kendi verisiyle panonun üstünde */
    const sira = [ilk, 'kripto', 'emtia', 'doviz', 'dunya'].filter((k, i, a) => k && k !== 'borsa' && a.indexOf(k) === i);
    const cfg = { colorTheme: 'dark', dateRange: '1D', showChart: true, locale: 'tr', isTransparent: true, showSymbolLogo: true, width: '100%', height: '100%',
      tabs: sira.map(k => ({ title: SEK[k][0], symbols: SEK[k][1].map(([s, d]) => ({ s, d })) })) };
    return URL0 + encodeURIComponent(JSON.stringify(cfg));
  }
  /* yalnız “pano” isteği: varlık sınıfı + (fiyat | göster/yansıt/aç/ekran) ya da tek başına “borsa / piyasalar / piyasa panosu” */
  const SINIF = '((?:kripto|borsa|doviz|emtia|hisse) piyasa(?:si|sini)|borsa(?:yi|lar|lari)?|hisse(?:ler|leri)?|piyasa(?:yi|lar|lari)?|kripto(?:lar|lari)?|coinler(?:i)?|doviz(?:i)?|kurlar(?:i)?|emtia(?:lar|lari)?)'; /* 54.5: belirtme hâli (“piyasaları göster”, “kripto piyasasını göster”) görsel aramaya düşüyordu */ /* altın ve tek “bist” mevcut TL/gram yanıtında kalır */
  const FIIL = '(?: (?:goster|yansit|ac|getir|ekrana getir|ekrana yansit|on ekrana getir|on ekranda goster|izle))';
  /* 54.6: ek ya da fiil şart (yalnız “hisse” açmasın); kuyruk serbest değil (“borsa fiyatları neden düştü” sorusu yapay zekâya) */
  const RE = new RegExp(`^(?:(?:canli )?${SINIF}(?:(?: fiyatlari(?:ni)?| fiyatlar| kurlari(?:ni)?| ekrani| panosu)${FIIL}?|${FIIL})|piyasa panosu${FIIL}?|borsa|borsalar|piyasa|piyasalar|kripto|kriptolar|kurlar)$`); /* tek kelime “borsa” panoyu açar; “hisse” tek başına açmaz */
  function istek(t) {
    let f = fold(t).replace(/^(saturn|jarvis)\s+/, '').replace(/^(bana|bize|hemen|lutfen)\s+/, '').replace(/\s+(lutfen|hemen)$/, '').trim();
    if (!RE.test(f)) return null;
    return Object.keys(KAT).find(k => KAT[k].test(f)) || 'borsa';
  }
  /* Borsa İstanbul tablosu: markets.js (TradingView sorgusu → Yahoo → arama yedeği) ile doldurulur, 60 sn'de bir yenilenir, pencere kapanınca durur */
  function bistKutu(w) {
    const f = w.body.querySelector('iframe'); if (!f) return;
    const k = document.createElement('div'); k.className = 'bist-kutu'; k.style.cssText = 'flex:0 0 auto;max-height:42%;overflow:auto;padding:6px 10px;font:14px/1.4 system-ui,sans-serif;color:#e8eef5;background:rgba(10,16,28,.85)';
    k.textContent = 'Borsa İstanbul yükleniyor…';
    const kap = document.createElement('div'); kap.style.cssText = 'display:flex;flex-direction:column;width:100%;height:100%'; f.style.flex = '1 1 auto'; f.style.minHeight = '0';
    w.body.replaceChildren(kap); kap.append(k, f);
    const S = SEK.borsa[1].map(([s, d]) => [s.replace('BIST:', '') + '.IS', d]);
    const ciz = async () => { if (!document.body.contains(k)) return clearInterval(z); let L = []; try { L = await window.jarvisMarkets.equities(S.map(x => x[0])); } catch {}
      if (!L.length) { k.textContent = '⚠ Borsa İstanbul verisi şu an alınamadı (internet ya da kaynak kapalı).'; return; }
      const t = document.createElement('table'); t.style.cssText = 'width:100%;border-collapse:collapse';
      const cap = document.createElement('caption'); cap.textContent = '🇹🇷 Borsa İstanbul (gecikmeli)'; cap.style.cssText = 'text-align:left;font-weight:600;padding-bottom:4px'; t.append(cap);
      for (const [sym, ad] of S) { const v = L.find(x => x.sym === sym); if (!v) continue; const tr = t.insertRow(); const ch = +v.ch || 0;
        tr.insertCell().textContent = ad + ' (' + sym.replace('.IS', '') + ')';
        const c2 = tr.insertCell(); c2.textContent = (+v.price).toLocaleString('tr-TR', { maximumFractionDigits: 2 }); c2.style.textAlign = 'right';
        const c3 = tr.insertCell(); c3.textContent = (ch > 0 ? '▲ +' : ch < 0 ? '▼ ' : '') + ch.toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + '%'; c3.style.cssText = 'text-align:right;color:' + (ch > 0 ? '#3ddc84' : ch < 0 ? '#ff6b6b' : 'inherit'); }
      k.replaceChildren(t); };
    const z = setInterval(ciz, 60000); ciz();
  }
  function ac(ilk) {
    const M = window.jarvisMedya; if (!M?.openWin) return null;
    const w = M.openWin({ type: 'web', title: '📈 Piyasa Panosu (canlı)' }); M.liveLoad(w, panoUrl(ilk)); M.maximize?.(w, true);
    try { bistKutu(w); } catch {}
    return `📈 Piyasa panosu ön ekranda: ${SEK[ilk][0]} önde; üstte Borsa İstanbul (Satürn verisi, ~15 dk gecikmeli), altta ${Object.keys(SEK).filter(k => k !== 'borsa').map(k => SEK[k][0]).join(', ')} (TradingView, kripto ve döviz anlık). Tek bir fiyat için “dolar kaç”, analiz için “piyasa özeti” de.`;
  }
  const _lc = localCommand;
  localCommand = t0 => { try { const k = typeof t0 === 'string' && t0.length < 90 ? istek(t0) : null; if (k) { const r = ac(k); if (r) return r; } } catch {} return _lc(t0); };
  window.jarvisPiyasaPanosu = { istek, panoUrl, ac };
})();
