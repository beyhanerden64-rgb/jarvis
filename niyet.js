'use strict';
/* SATÜRN 52.3 — NİYET KATMANI (gündelik komutlar yapay zekâya gitmeden, anında)
 * Ölçüm (9 Ara 2026, 95 gündelik cümle): “saat kaç”, “hava nasıl”, “namaz vakitleri”, “görev ekle …”, “kasa 500 gelir …”,
 * “yeni hasta ekle …”, “randevularım”, “sus”, “mikrofonu kapat”, “fenerini aç”, “25 çarpı 4” gibi en sık cümlelerin
 * yaklaşık yarısı yerel komuta değil yapay zekâya gidiyordu → kota dolunca ya da yavaşken hiç çalışmıyor, bazen yanlış araç seçiliyordu.
 * Bu katman yalnız NETLİĞİ YÜKSEK cümleleri yakalar ve doğrudan ilgili aracı çalıştırır; geri kalan her şey eskisi gibi akar. */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const mobile = () => /android|iphone|ipad|ipod/i.test(navigator.userAgent), ios = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
  const later = (fn, msg) => { setTimeout(async () => { try { const t = await fn(); if (t) bubble('ai', typeof t === 'string' ? t : t.text || ''); } catch (e) { bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const tool = async spec => { const r = await window.jarvisRunTools([spec], { say: false }); return String(r?.text || '').replace(/^[a-z_]+(?:\|[^\n:]*)?: BAŞARILI — /gm, '').trim() || 'Tamam.'; };
  const T = (spec, msg) => later(() => tool(spec), msg);
  const pcOn = async () => !mobile() && !!opt('pcToken') && ((typeof pcLocal !== 'undefined' && pcLocal) || (typeof pcPing === 'function' && await pcPing().catch(() => false)));
  const playing = () => (window.jarvisMedya?.W || []).some(w => !w.closed && w.type === 'yt' && w.yt);
  const cap = s => s ? s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1) : s;
  const pad = n => String(n).padStart(2, '0');
  const DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const stripCity = c => String(c || '').replace(/['’]?(?:n?(?:da|de|ta|te))$/i, '').trim();

  function intent(raw) {
    // l: Türkçe harfli küçük, f: harfsiz (fold)
    let l = String(raw || '').trim().toLocaleLowerCase('tr-TR').replace(/[?!.,]+$/g, '').replace(/^(hey\s+)?(satürn|saturn|jarvis)[,\s]+/, '').replace(/\s+(lütfen|satürn|saturn|jarvis)$/, '').replace(/^lütfen\s+/, '').trim();
    l = l.replace(/\s+(söyler misin|söyle bakalım|söyler misiniz|söylesene)$/, '').replace(/\s+(ac[ıi]klar m[ıi]s[ıi]n)$/, '');
    const f = fold(l).replace(/['’]/g, '');
    let m;

    /* ---- saat / tarih ---- */
    if (/^(saat kac|saat kac oldu|su an saat kac|simdi saat kac|saati soyle|saat)$/.test(f)) { const d = new Date(); return `🕐 Saat ${pad(d.getHours())}:${pad(d.getMinutes())}.`; }
    if (/^(bugun gunlerden ne|bugun ne gunu|bugun hangi gun|bugunun tarihi|tarih ne|bugun ayin kaci|bugun tarih ne|hangi gundeyiz)$/.test(f)) { const d = new Date(); return `📅 Bugün ${d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}, ${DAYS[d.getDay()]}.`; }

    /* ---- hava ---- */
    if ((m = l.match(/^(?:(.{3,25}?)['’]?(?:n?da|n?de|n?ta|n?te)\s+)?(yarın|bugün|bu hafta|haftalık|hafta sonu|3 gün|üç gün)?\s*(?:hava|havalar)(?:\s+durumu)?(?:\s+(?:nasıl(?: olacak)?|ne durumda|kaç derece|nasıl görünüyor))?$/))) {
      const city = cap(stripCity(m[1] || '')) || '', g = /hafta|3 gün|üç gün/.test(m[2] || '') ? 'hafta' : (m[2] === 'yarın' ? 'yarın' : 'bugün');
      if (m[1] && /^(yarın|bugün)$/.test(m[1])) return null;
      return T(`hava_tahmini|${city}|${g}`, '⛅ Hava bakılıyor…');
    }
    if ((m = l.match(/^(?:(yarın|bugün)\s+)?(yağmur|kar|dolu)\s+(?:yağacak mı|var mı|yağar mı)$/))) return T(`hava_tahmini||${m[1] === 'yarın' ? 'yarın' : 'bugün'}`, '🌧 Yağış durumuna bakılıyor…');
    if (/^(disarisi|disari) (soguk|sicak) mi$|^(kac derece|disarida kac derece|bugun kac derece)$/.test(f)) return T('hava_tahmini||bugün', '🌡 Bakıyorum…');

    /* ---- namaz ---- */
    if ((m = l.match(/^(?:(.{3,25}?)['’]?(?:n?da|n?de|n?ta|n?te|için)\s+)?(?:namaz vakitleri|namaz vakti|ezan vakitleri|ezan saatleri|(?:sabah|öğle|ikindi|akşam|yatsı) ezanı (?:ne zaman|kaçta|saat kaçta)|ezan (?:ne zaman|kaçta)|imsak (?:ne zaman|kaçta)|iftar (?:ne zaman|kaçta|saati)|sahur (?:ne zaman|kaçta))(?: okunacak)?$/))) return T(`namaz|${cap(stripCity(m[1] || ''))}`, '🕌 Vakitler alınıyor…');

    /* ---- deprem / borsa ---- */
    if (/^(deprem var mi|son depremler|deprem oldu mu|depremler|yakinlarda deprem var mi|bugun deprem oldu mu|deprem olmus mu|en son deprem)$/.test(f)) return T('deprem|3', '🌍 Son depremlere bakılıyor…');
    if (/^(borsa nasil|borsa ne durumda|bist nasil|borsada durum ne|borsa bugun nasil|borsa yukseliyor mu)$/.test(f)) return T('borsa_tara|bist|yukselen', '📈 Borsa taranıyor…');

    /* ---- not / görev ---- */
    if ((m = l.match(/^(?:bunu|şunu|şöyle)?\s*(?:not et|not yaz|not ekle|not al|kaydet ve not al)[:,\s]+(.{3,})$/)) && !/^not al/.test(l)) return window.__base?.localCommand ? window.__base.localCommand('not al ' + m[1]) : null;
    if (/^(notlarim|notlarimi goster|notlarimi oku|notlar|aldigim notlar|son notlarim)$/.test(f)) {
      const L = (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'note').slice(-10).reverse();
      return L.length ? '🗒 SON NOTLAR\n' + L.map((i, n) => `${n + 1}. ${short(i.text || i.title || '', 120)}`).join('\n') : '🗒 Henüz not yok. “not al …” diyerek ekleyebilirsin.';
    }
    if ((m = l.match(/^(?:görev ekle|görev:|yapılacak ekle|yapılacaklara ekle|yapılacaklar listesine ekle|iş ekle|listeme ekle)[:,\s]+(.{3,})$/)) || (m = l.match(/^(.{3,80}?)\s+(?:görevini|işini)\s+ekle$/))) {
      const text = cap(m[1].trim()); saveItem({ kind: 'task', text, due: '' }); window.jarvisLogOp?.('görev', [text], 'başarılı', 'görev eklendi');
      return `✅ Görev eklendi: ${text}`;
    }
    if (/^(gorevlerim|yapilacaklar|yapilacaklarim|yapilacaklar listem|yapilacak isler|islerim)$/.test(f) && typeof items !== 'undefined') {
      const L = items.filter(i => i.kind === 'task' && !i.done).slice(-15).reverse();
      if (L.length) return '✅ YAPILACAKLAR\n' + L.map((i, n) => `${n + 1}. ${short(i.text || i.title || '', 110)}${i.due ? ' — ' + i.due : ''}`).join('\n');
    }

    /* ---- kasa / hasta / randevu ---- */
    if ((m = f.match(/^(?:kasaya\s+|kasa\s+)?(\d[\d.,]*)\s*(?:tl|lira)?\s+(gelir|gider)(?:\s+(?:ekle|yaz|gir|kaydet|olarak ekle))?\s*(.*)$/)) || (m = f.match(/^(?:kasaya\s+)?(gelir|gider)\s+(?:ekle|yaz|gir|kaydet)?\s*(\d[\d.,]*)\s*(?:tl|lira)?\s*(.*)$/))) {
      const [amt, kind, desc] = /^\d/.test(m[1]) ? [m[1], m[2], m[3]] : [m[2], m[1], m[3]];
      const descRaw = desc ? l.slice(l.length - desc.length) : '';
      return T(`kasa|${kind}|${amt.replace(/\./g, '').replace(',', '.')}|${descRaw.replace(/^(ekle|yaz|gir|kaydet)\s+/, '') || (kind === 'gelir' ? 'seans' : 'gider')}`, '💰 Kasaya yazılıyor…');
    }
    if ((m = l.match(/^(?:yeni\s+)?hasta\s+(?:ekle|kaydet|kaydı aç|kaydı oluştur|kaydı)[:,\s]+(.{3,60})$/)) || (m = l.match(/^yeni hasta[:,\s]+(.{3,60})$/))) return T(`hasta_ekle|${m[1].split(/\s+/).map(cap).join(' ')}`, '🩺 Hasta kaydediliyor…');
    if ((m = f.match(/^(bugunku|yarinki|bugun|yarin)?\s*(randevularim|randevular|hastalarim|hastalar|gelecek hastalar)(?: neler| kimler)?$/)) || (m = f.match(/^(bugun|yarin) (kimler gelecek|kim gelecek|hangi hastalar var|randevum var mi)$/))) return T(`randevular|${/yarin/.test(m[1] || '') ? 'yarın' : 'bugün'}`, '📋 Randevular getiriliyor…');
    if ((m = f.match(/^(?:(bugun|yarin|bu hafta)\s+)?(?:takvimimde ne var|takvimim|takvimimi goster|takvimde ne var|takvimimde neler var)$/))) return T(`takvim_oku|${m[1] === 'yarin' ? 'yarın' : m[1] === 'bu hafta' ? 'hafta' : 'bugün'}`, '📅 Takvim okunuyor…');
    if (/^yarin ne var$/.test(f) && window.__base) return T('randevular|yarın', '📋 Yarına bakılıyor…');

    /* ---- konuşma / mikrofon ---- */
    if (/^(sus|dur|sessiz ol|kes|yeter|tamam sus|konusmayi kes|sus artik|kes sesini|sustur|bekle)$/.test(f) && !playing()) { try { stopAll(); } catch {} return '🤫'; }
    if (/^(mikrofonu kapat|dinlemeyi (birak|kapat|durdur)|beni dinleme|dinlemeyi kes|mikrofon kapat)$/.test(f)) { try { wake.blocked = true; wake.rec?.abort?.(); wake.rec = null; recorder?.stop?.(); } catch {} return '🎙 Dinlemeyi kapattım. Yeniden açmak için mikrofona dokun ya da “dinlemeye başla” yaz.'; }
    if (/^(mikrofonu ac|dinlemeye basla|beni dinle|dinlemeyi ac|mikrofon ac)$/.test(f)) { try { wake.blocked = false; wake.start(); } catch {} return '🎙 Dinliyorum — “Satürn …” diyerek konuşabilirsin.'; }

    /* ---- ses / medya (oynatıcı yokken) ---- */
    if (/^(sesi (kis|azalt|dusur)|sesi biraz kis|sesi (ac|yukselt|arttir)|sesi biraz ac|ses(i)? kapat|sessize al)$/.test(f) && !playing()) {
      const k = /kis|azalt|dusur/.test(f) ? 'asagi' : /kapat|sessize/.test(f) ? 'kapat' : 'yukari';
      return later(async () => (await pcOn()) ? '🔊 ' + await tool(`pc|ses|${k}`) : ios() ? '🔈 iPhone’da Apple, web uygulamasının telefon sesini değiştirmesine izin vermiyor — yan tuşları kullan. (Ön ekranda video açıkken “sesi kıs” onu kısar.)' : '🔈 Ses için bilgisayar yardımcısı bağlı değil.', '🔊 Ses ayarlanıyor…');
    }
    if (/^(sarkiyi|muzigi|videoyu|filmi)? ?(durdur|duraklat)$/.test(f) && !playing() && /sarki|muzik|video|film/.test(f)) return later(async () => (await pcOn()) ? '⏯ ' + await tool('pc|medya|oynat') : '⏸ Ön ekranda çalan bir şey yok.', '⏸');
    if ((m = l.match(/^(.{2,60}?)\s+(?:dinlemek istiyorum|dinlemek isterim|dinleyelim|dinlet bana|dinletir misin)$/)) && window.__base) return localCommand(m[1] + ' çal');

    if (/^(canli modu kapat|canli moddan cik|canli modu bitir|canliyi kapat)$/.test(f) && !window.jarvisLive?.active?.()) return '🎙 Canlı mod zaten kapalı.';
    if (/^(isiklari|isigi|lambalari|lambayi|klimayi|kombiyi|prizi|perdeleri|perdeyi) (ac|kapat|yak|sondur)$/.test(f) && !(opt('haUrl') && opt('haToken'))) return '🏠 Akıllı ev (Home Assistant) bağlı değil, bu yüzden ışık/klima komutlarını uygulayamıyorum. Kurmak için: Ayarlar → Bağlantı → Akıllı ev (adres + anahtar). iPhone’da Ev uygulamasını Kestirme ile bağladıysan: “kestirme ışıkları aç”.';
    /* ---- yardım ---- */
    if (/^(yardim|neler yapabilirsin|ne yapabilirsin|neler yapiyorsun|komutlar neler|ne ise yararsin|yeteneklerin neler|nasil kullanilir|seni nasil kullanirim)$/.test(f))
      return '🪐 SIK KULLANILANLAR\n• Saat/tarih: “saat kaç”, “bugün günlerden ne”\n• Hava: “hava nasıl”, “yarın Cizre’de hava”, “yağmur yağacak mı”\n• Namaz: “akşam ezanı ne zaman”\n• Not/görev: “not al …”, “görev ekle …”, “notlarım”, “görevlerim”\n• Hatırlatma: “10 dakika sonra ilaç”, “yarın 10’da toplantıyı hatırlat”\n• Klinik: “yeni hasta ekle Ad Soyad”, “bugünkü randevularım”, “kasa 500 gelir seans”, “kasa raporu”\n• Piyasa: “dolar kaç”, “gram altın”, “bitcoin”, “borsa nasıl”\n• Medya: “Tarkan çal”, “YouTube aç / kapat”, “Inception filmini X’ten aç”, “durdur”, “sesi kıs”\n• Bilgisayar: “not defterini aç”, “chrome’u kapat”, “ekran görüntüsü al”, “bilgisayarı kilitle”\n• Ses: “sus”, “mikrofonu kapat”, “canlı moda geç”\nTüm liste: “komutlar”';

    /* ---- iPhone ---- */
    if ((m = f.match(/^(?:el )?fener(?:i|ini)? (ac|kapat|yak|sondur)$/))) { if (!ios()) return '🔦 Fener yalnız iPhone’da (Kestirmeler ile) açılır.'; return T(`iphone|fener|${/ac|yak/.test(m[1]) ? 'ac' : 'kapat'}`, '🔦 Fener kestirmesi hazırlanıyor…'); }
    if ((m = f.match(/^(?:(yarin|bu aksam|bu sabah)\s+)?(?:(sabah|aksam|gece|ogleden sonra)\s+)?(?:saat\s+)?(\d{1,2})(?:[:. ](\d{2}))?(?:y?[ae]|d[ae]|t[ae])?\s+alarm (?:kur|ayarla|koy)$/))) {
      let h = +m[3]; const mi = +(m[4] || 0); if ((/aksam|gece|ogleden/.test((m[1] || '') + (m[2] || ''))) && h < 12) h += 12; if (h > 23 || mi > 59) return null;
      const now = new Date(), at = new Date(now); at.setHours(h, mi, 0, 0); if (m[1] === 'yarin' || at <= now) at.setDate(at.getDate() + 1);
      const hm = `${pad(h)}:${pad(mi)}`;
      try { startTimer(at - now, `${hm} alarmı`); } catch {}
      if (ios()) { try { TOOLS.iphone?.run?.(['alarm', hm]); } catch {} return `⏰ ${hm} için alarm: Satürn açıkken çalar. iPhone’un kendi alarmına da kurmak için ▶ kestirmeye dokun.`; }
      return `⏰ ${hm} için alarm kuruldu (Satürn açıkken çalar).`;
    }

    /* ---- hesap ---- */
    if ((m = f.match(/^(\d[\d.,]*)\s*(?:un|un|in|nin|nun|ın)?\s*yuzde\s*(\d[\d.,]*)\s*(?:i|u|si|su)?\s*(?:kac|kac eder|nedir|ne kadar)$/))) { const a = +m[1].replace(',', '.'), b = +m[2].replace(',', '.'); return `🧮 ${m[1]}’in %${m[2]}’i = ${+(a * b / 100).toFixed(4)}`; }
    if ((m = f.match(/^(\d[\d.,]*(?:\s*(?:arti|eksi|carpi|bolu|x|\+|-|\*|\/)\s*\d[\d.,]*)+)\s*(?:kac|kac eder|eder|nedir|ne eder|ne kadar)?$/)) && /arti|eksi|carpi|bolu|[x+*\/-]/.test(m[1])) {
      const e = m[1].replace(/arti/g, '+').replace(/eksi/g, '-').replace(/carpi|x/g, '*').replace(/bolu/g, '/').replace(/(\d),(\d)/g, '$1.$2');
      return T(`hesapla|${e}`, '🧮');
    }

    if ((m = f.match(/^(?:karekok\s*(\d[\d.,]*)|(\d[\d.,]*)\s*(?:un|in|nin|nun|un)?\s*karekoku)(?:\s*(?:kac|nedir|ne kadar))?$/))) return T(`hesapla|sqrt(${(m[1] || m[2]).replace(',', '.')})`, '🧮');
    if ((m = f.match(/^(\d[\d.,]*)\s*(?:uzeri|ussu)\s*(\d[\d.,]*)(?:\s*(?:kac|kac eder|nedir))?$/))) return T(`hesapla|${m[1].replace(',', '.')}^${m[2].replace(',', '.')}`, '🧮');
    /* ---- bilgisayar ---- */
    if (/^(bilgisayari|bilgisayarimi|pcyi|ekrani) kilitle$/.test(f)) return later(async () => (await pcOn()) ? '🔒 ' + await tool('pc|kilitle') : '💻 Bilgisayar yardımcısı bağlı değil.', '🔒 Kilitleniyor…');
    if (/^(bilgisayari|bilgisayarimi|pcyi) kapat$/.test(f)) return '💻 Bilgisayarı kapatmamı istiyorsan “bilgisayarı kapat onaylıyorum” de (60 sn içinde kapanır, “kapatmayı iptal et” ile durur).';
    if (/^(bilgisayari|bilgisayarimi|pcyi) kapat onayliyorum$/.test(f)) return later(async () => (await pcOn()) ? '⏻ ' + await tool('pc|guc|kapat') : '💻 Bilgisayar yardımcısı bağlı değil.', '⏻ Kapatılıyor…');
    if (/^(kapatmayi iptal et|bilgisayar kapatmayi iptal et)$/.test(f)) return later(async () => '⏻ ' + await tool('pc|guc|iptal'), '⏻');
    if (/^(ekran goruntusu al|ekranin goruntusunu al|ekran resmi al|ss al)$/.test(f) && !mobile()) return T('pc|ekran', '📸 Ekran görüntüsü alınıyor…');
    if ((m = f.match(/^(masaustundeki|masaustu|indirilenler(?:deki)?|belgeler(?:deki)?|belgelerim(?:deki)?)\s*(?:klasorundeki\s+)?(?:dosyalari|dosyalar|klasoru|klasorunu)?\s*(goster|listele|ac)$/)) && !mobile()) {
      const dir = /masaustu/.test(m[1]) ? '~/Desktop' : /indirilen/.test(m[1]) ? '~/Downloads' : '~/Documents';
      return T(m[2] === 'ac' ? `pc|klasor_ac|${dir}` : `pc|klasor_listele|${dir}`, '📂 Bakılıyor…');
    }

    /* ---- panel / ekran kapatma ---- */
    if (/^(pencereyi|videoyu|sayfayi|oynaticiyi|filmi|sarkiyi|muzigi|hepsini|tum pencereleri|pencereleri) (kapat|kaldir)$/.test(f) && !(window.jarvisMedya?.W || []).some(w => !w.closed)) return '🪟 Ön ekranda açık pencere yok.';
    if (/^(paneli kapat|menuyu kapat|ayarlari kapat|cekmeceyi kapat|ekrani kapat|ekrani temizle)$/.test(f)) {
      let n = 0; const d = $('drawer'); if (d?.classList.contains('open')) { d.classList.remove('open'); n++; }
      document.querySelectorAll('.satov').forEach(x => { x.remove(); n++; });
      (window.jarvisMedya?.W || []).filter(w => !w.closed).forEach(w => { window.jarvisMedya.closeWin(w); n++; });
      return n ? `✕ ${n} panel/pencere kapatıldı.` : 'Açık panel ya da pencere yok.';
    }
    return null;
  }

  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    let r = null; try { r = intent(t0); } catch (e) { console.warn('[niyet]', e); }
    return r !== null && r !== undefined ? r : _lc(t0);
  };
  window.jarvisNiyet = { intent };
})();
