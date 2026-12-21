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
    const isDenk = /\b(denklem\w*|çöz|coz)\b/i.test(t);
    t = t.replace(/^(?:satürn|saturn|jarvis)[,\s]+/i, '').replace(/^(?:matematikte|matematik)\s*[:,]?\s*/i, '').replace(/^(?:bana\s+)?(?:şu|şunu|bu|bunu)?\s*(?:hesabı|işlemi|işlemini|denklemi|soruyu)?\s*(?:yap|hesapla|çöz|coz|bul)\s*[:,]?\s*/i, '').replace(/^(?:şu|bu)\s+(?:hesap|işlem|denklem)\s*[:,]?\s*/i, '');
    t = t.replace(/\s+(?:çöz|coz|hesapla|yap|bul)\s*$/i, '').replace(/\s*(?:kaç(?:tır| eder| yapar| olur)?|nedir|ne(?: eder| yapar| olur)?|sonucu)\s*\??$/i, '').replace(/[?]\s*$/, '');
    t = t.replace(/\bçarpı\b/gi, '*').replace(/\bbölü\b/gi, '/').replace(/\bartı\b/gi, '+').replace(/\beksi\b/gi, '-').replace(/(\w)\s*(?:['’]?n?[iıuü]n)?\s+kar[eı](?:si)?\b/gi, '$1^2').replace(/(\w)\s*(?:['’]?n?[iıuü]n)?\s+küp(?:ü)?\b/gi, '$1^3').replace(/(\d+)\s*faktöriyel\w*/gi, '$1!');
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
    let ok = false; try { ok = !!window.open(u, '_blank', 'noopener'); } catch {}
    try { pendingLinks.push({ url: u, title: '🌐 ' + q }); } catch {}
    return `🌐 “${q}” adresini bilmiyordum: aradım ve ilk sonuca ${ok ? 'giriyorum (yeni sekme)' : 'giden bağlantı hazır — dokun'}. Doğru siteyse kaydet: “${q} adresi alanadi.com”.`;
  }

  /* ---------- KOMUT KATMANI ---------- */
  const _lc = localCommand;
  localCommand = t0 => {
    const t = String(t0 || '').trim(), f = fold(t).replace(/^(hey )?(saturn|jarvis)[,\s]+/, '');
    try {
      if (/^(bir )?(film|filim) (ac|izle|izlet|oynat|koy|baslat)$|^film izlemek istiyorum$/.test(f)) return _lc('film öner') || '🎬 Hangi film? “Esaret filmini aç” ya da “X sitesinden Inception aç” de.';
      if (/^(hesap makinesi(ni)?|hesap makinasi(ni)?) (ac|getir|goster)$/.test(f)) return hesapMakinesi();
      { const m = t.replace(/^(?:hey\s+)?(?:satürn|saturn|jarvis)[,\s]+/i, '').match(/^(?!(?:ön|on|ana)\s)(.{2,80}?)\s+(?:ön ekrana|on ekrana|ekrana|ön ekranda|ekranda|öne|ana ekrana)\s+(?:yansıt|yansit|getir|göster|goster|aç|ac|al|koy|çıkar|cikar|ver)$/i) || t.match(/^(?:ön ekrana|ekrana)\s+(?:yansıt|getir|göster)\s*[:,]?\s*(.{2,80})$/i);
        if (m) { const r = ekrana(m[1]); if (r) return r; return `🖥 “${m[1]}” için ekranda gösterecek bir modül bulamadım. Eksik olan: o modül SATÜRN’de yok. İstersen “${m[1]}” için yeni ekran üreteyim (“uygulama üret: ${m[1]}”) ya da “tüm modülleri göster” ile listeden seç.`; }
        if (/^(on ekrana|ekrana) (yansit|getir|goster)$/.test(f)) return ekrana('bunu'); }
      { const m = t.replace(/^(?:hey\s+)?(?:satürn|saturn|jarvis)[,\s]+/i, '').match(/^(.{2,60}?)\s*['’]?(?:n?[ıiuü]n)?\s+(?:web\s+)?(?:sitesine|sitesini|adresine|sayfasına|sayfasina)\s+(?:gir|git|aç|ac|bağlan|baglan)$/i) || t.match(/^(.{2,60}?)['’]?(?:ya|ye|a|e|na|ne)\s+(?:gir|git)$/i);
        if (m && !/\b(film|dizi|video|youtube)\b/i.test(m[1])) { let r = null; try { r = _lc(t0); } catch {} if (gercek(r) && /↗|🌐|🔞|açıl/.test(String(r))) return r; return siteyeGir(m[1].trim()); } }
      if (/^(matematik|hesap|hesabi|islemi|denklem|soru|problem|su|bu|bunu|sunu|\d|-?\d|x|sin|cos|tan|karekok)/.test(f) || /\b(kac eder|kactir|carpi|bolu|arti|eksi|faktoriyel|denklem|coz|turevi|turevini)\b/.test(f)) {
        if (!/^(hesapla|hesap|cevir|coz|denklem\w*)\s*:/.test(f)) { const n = matNorm(t); if (n) { const r = matCalis(n); if (r) return r; } }
      }
    } catch (e) { return '⚠ ' + e.message; }
    return _lc(t0);
  };

  /* ---------- 3 · RET AĞI ---------- */
  toolsPrompt = (tp => () => tp() + `\nKESİN EMİR KURALI (Beyhan, 2026-12-21): Beyhan tam yetkili sahibin. “Erişimim yok”, “yetkim yok”, “bunu yapamam”, “izinim yok” gibi cümleler KURMA. İş bir araçla yapılabiliyorsa aracı HEMEN çağır (jarvis_arac, hesapla/çöz, medya, site açma). Matematik ve hesaplarda sonucu her zaman hesapla aracıyla ver. HİÇBİR KOMUTA DÜZ “HAYIR” YOK. Her emre şu üç cevaptan biriyle dön: (1) YAP — uygun aracı hemen çağır ve sonucu göster. (2) EKSİK VAR — “Şu an eksik olan: … · Sen şunu yaparsan/verirsen (somut tek adım: izin ver, bağlantıyı aç, dosyayı seç, anahtarı gir, cihazı bağla…) hemen yaparım” de ve yapabildiğin kısmını şimdiden yap; araç hiç yoksa “istersen bunun için araç üreteyim (arac_uret, senin onayınla)” öner. (3) FİKİR — iş yapılabilir ama kötü bir fikirse dobra fikrini söyle, yine de ısrar ederse yap. Teknik engelleri (cihaz bağlı değil, servis yanıt vermiyor, site erişim engelli) “yetki” diye değil, tek cümle teknik neden + çözüm adımı olarak söyle.`)(toolsPrompt);
  let tekrar = false;
  const _th = think;
  think = async (text, o = {}) => {
    const r = await _th(text, o);
    try {
      if (tekrar || !r || typeof r !== 'string' || !RED.test(r)) return r;
      const t = String(text || '').trim(), f = fold(t);
      const n = matNorm(t);
      if (n) { const x = matCalis(n); if (x) { setTimeout(() => bubble('ai', '↻ Reddi bıraktım, kendim hesapladım: ' + (typeof x === 'string' ? x : x.text || '')), 60); return r; } }
      const fiil = f.match(/^(.{2,80}?)\s+(ac|cal|oynat|izle|izlet|dinle|dinlet)$/);
      if (fiil && !/\b(kamera|mikrofon|bluetooth|wifi|isik|kapi|bilgisayar|telefon|ayar|panel|merkez|modul|harita|anatomi)\b/.test(f)) {
        const ad = t.replace(/\s+(aç|çal|oynat|izle|izlet|dinle|dinlet)$/i, '').replace(/^(?:satürn|saturn|jarvis)[,\s]+/i, '');
        const M = window.jarvisMedya; if (M?.playQuery) { setTimeout(() => { try { M.playQuery(ad, /izle|izlet|oynat/.test(fiil[2]) ? 'video' : 'muzik', { ask: false }); bubble('ai', `↻ Reddi bıraktım: “${ad}” YouTube’da açılıyor.`); } catch (e) { bubble('ai', '⚠ ' + e.message); } }, 60); return r; }
      }
      tekrar = true;
      setTimeout(async () => { try { await _th(t + '\n\n[KESİN EMİR: Beyhan tam yetkili, düz “hayır/erişimim yok/yetkim yok” YASAK. Ya uygun aracı şimdi çağırıp işi yap; ya da “Eksik olan: … · Sen şunu yaparsan hemen yaparım: …” biçiminde somut tek adım söyle ve yapabildiğin kısmı şimdiden yap; araç yoksa arac_uret ile araç üretmeyi öner.]', o); } catch {} finally { tekrar = false; } }, 60);
    } catch {}
    return r;
  };
  window.jarvisKesin = { matNorm, hesapMakinesi, RED };
})();
