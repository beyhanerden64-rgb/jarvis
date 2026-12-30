'use strict';
/* SATÜRN 52.3 — NİYET KATMANI (gündelik komutlar yapay zekâya gitmeden, anında)
 * Ölçüm (9 Ara 2026, 95 gündelik cümle): “saat kaç”, “hava nasıl”, “namaz vakitleri”, “görev ekle …”, “kasa 500 gelir …”,
 * “yeni hasta ekle …”, “randevularım”, “sus”, “mikrofonu kapat”, “fenerini aç”, “25 çarpı 4” gibi en sık cümlelerin
 * yaklaşık yarısı yerel komuta değil yapay zekâya gidiyordu → kota dolunca ya da yavaşken hiç çalışmıyor, bazen yanlış araç seçiliyordu.
 * Bu katman yalnız NETLİĞİ YÜKSEK cümleleri yakalar ve doğrudan ilgili aracı çalıştırır; geri kalan her şey eskisi gibi akar. */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const mobile = () => /android|iphone|ipad|ipod/i.test(navigator.userAgent), ios = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', typeof t === 'string' ? t : t.text || ''); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const tool = async spec => { const r = await window.jarvisRunTools([spec], { say: false }); return String(r?.text || '').replace(/^[a-z_]+(?:\|[^\n:]*)?: BAŞARILI — /gm, '').replace(/^[a-z_ ·]+(?:\|[^\n:]*)?: BAŞARISIZ — /gm, '⚠ ').replace(/ \(doğru kullanım: [\s\S]*?\)(?= · |\n|$)/g, '').trim() /* 55.9: iç araç adı ve kullanım notu kullanıcıya gösterilmez */ || 'Tamam.'; };
  const T = (spec, msg) => later(async () => { const r = await tool(spec); if (typeof r !== 'string') return r; const x = r.replace(/\n?\(Tarafsız aktar;[^)]*\)/g, '').trim(); return x || (/^haber/.test(spec) ? '📰 Haber kaynaklarına şu an ulaşamadım; birazdan yeniden dene ya da “ntv aç” de.' : r); }, msg); /* 52.64: modele yazılmış iç not ekrana düşmesin */
  const pcOn = async () => !mobile() && !!opt('pcToken') && ((typeof pcLocal !== 'undefined' && pcLocal) || (typeof pcPing === 'function' && await pcPing().catch(() => false)));
  const playing = () => (window.jarvisMedya?.W || []).some(w => !w.closed && ((w.type === 'yt' && w.yt) || w.video));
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
    { const dm = l.match(/^(yarın|bugün|bu hafta|haftalık|hafta sonu)\s+(.{3,25}?['’]?(?:n?da|n?de|n?ta|n?te))\s+(hava.*)$/); if (dm) l = `${dm[2]} ${dm[1]} ${dm[3]}`; } /* 52.19: “yarın Cizre’de hava” → şehir “Yarın cizre” sanılıyordu */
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
      const text = cap(m[1].trim()); if(saveItem({ kind: 'task', text, due: '' })==null)return 'Kayıt yapılamadı. Depolama alanını kontrol edin.'; window.jarvisLogOp?.('görev', [text], 'başarılı', 'görev eklendi');
      return `✅ Görev eklendi: ${text}`;
    }
    if (/^(gorevlerim|yapilacaklar|yapilacaklarim|yapilacaklar listem|yapilacak isler|islerim)$/.test(f) && typeof items !== 'undefined') {
      const L = items.filter(i => i.kind === 'task' && !i.done).sort((a, b) => String(a.due || '9').localeCompare(String(b.due || '9')) || b.created - a.created).slice(0, 15);
      if (L.length) return '✅ YAPILACAKLAR\n' + L.map((i, n) => `${n + 1}. ${short(i.text || i.title || '', 110)}${i.due ? ' — ' + (typeof dueText === 'function' ? dueText(i.due) : i.due) : ''}`).join('\n');
    }

    /* ---- kasa / hasta / randevu ---- */
    if ((m = f.match(/^(?:kasaya\s+|kasa\s+)?(\d[\d.,]*)\s*(?:tl|lira)?\s+(gelir|gider)(?:\s+(?:ekle|yaz|gir|kaydet|olarak ekle))?\s*(.*)$/)) || (m = f.match(/^(?:kasaya\s+)?(gelir|gider)\s+(?:ekle|yaz|gir|kaydet)?\s*(\d[\d.,]*)\s*(?:tl|lira)?\s*(.*)$/))) {
      const [amt, kind, desc] = /^\d/.test(m[1]) ? [m[1], m[2], m[3]] : [m[2], m[1], m[3]];
      const descRaw = desc ? l.slice(l.length - desc.length) : '';
      return T(`kasa|${kind}|${amt.replace(/\./g, '').replace(',', '.')}|${descRaw.replace(/^(ekle|yaz|gir|kaydet)\s+/, '') || (kind === 'gelir' ? 'seans' : 'gider')}`, '💰 Kasaya yazılıyor…');
    }
    if (/^(?:yeni\s+)?hasta\s+(?:ekle|kaydet|kaydı oluştur|oluştur)$|^yeni hasta(?:\s+(?:ekle|kaydet|kaydı|kaydı aç|oluştur|aç))?$/.test(l)) return '🩺 Hastanın adını da söyle: “yeni hasta: Ayşe Yılmaz” ya da “hasta ekle Mehmet Demir”.'; /* 54.5: adsız istek “Ekle” adında hasta açıyordu */
    if ((m = l.match(/^(?:yeni\s+)?hasta\s+(?:ekle|kaydet|kaydı aç|kaydı oluştur|kaydı)[:,\s]+(.{3,60})$/)) || (m = l.match(/^yeni hasta[:,\s]+(.{3,60})$/))) return T(`hasta_ekle|${m[1].split(/\s+/).map(cap).join(' ')}`, '🩺 Hasta kaydediliyor…');
    if ((m = f.match(/^(bugunku|yarinki|bugun|yarin)?\s*(randevularim|randevular|hastalarim|hastalar|gelecek hastalar|randevularimi goster)(?: neler| kimler| ne| ne var| nedir| neler var| kimler var)?$/)) || (m = f.match(/^(bugun|yarin) (kimler gelecek|kim gelecek|hangi hastalar var|randevum var mi)$/))) return T(`randevular|${/yarin/.test(m[1] || '') ? 'yarın' : 'bugün'}`, '📋 Randevular getiriliyor…');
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
    /* ---- kalıcı hafıza: “hatırla: …” / “beni hatırla, adım …” / “unutma: …” yapay zekâya gitmeden anında kaydedilir ---- */
    if ((m = l.match(/^(?:beni |bunu |şunu |şunu da )?(?:hat[ıi]rla(?![tmy])|unutma(?![ky]))[:,]?\s+(.{3,400})$/)) && typeof saveItem === 'function') {
      const rc = String(raw || '').trim().replace(/[?!.,]+$/g, ''), tail = rc.slice(rc.length - m[1].length), bilgi = (tail.toLocaleLowerCase('tr-TR') === m[1] ? tail : m[1]).replace(/^(ki|şunu|bunu)\s+/i, '').trim(); /* büyük harfler (isimler) korunur */ const id = saveItem({ kind: 'memory', text: bilgi, src: 'komut' }); if(id==null)return 'Hafıza kaydı yapılamadı.';
      try { note('Hafızaya eklendi: ' + bilgi, () => removeItem(id)); } catch {}
      return `🧠 Kalıcı hafızaya kaydettim: “${bilgi}”. (“benim hakkımda ne biliyorsun” ile görebilirsin.)`;
    }
    /* ---- yerel hatırlatma (yapay zekâ kotası/internet olmadan da çalışır): “yarın 9'da toplantıyı hatırlat”, “hatırlat yarın 14:30 ilaç” ---- */
    if (/hat[ıi]rlat/.test(l) && !/hat[ıi]rlatma\p{L}*\s+(sil|iptal|kaldır|kaldir)|^(sil|iptal|kaldır|kaldir|vazgeç)\s/u.test(l) /* 55.0: “17:00 hatırlatmasını sil” yeni hatırlatma kuruyordu */ && !/^her\s/.test(l) /* “her gün …” tek seferlik değil, tekrarlayan iş (pro.js) */ && !/^hat[ıi]rlatma(lar)?(ım|[ıi]m[ıi]z|[ıi]|y[ıi])?(\s|$)/.test(l) && typeof saveItem === 'function') {
      const z = window.jarvisGunSaat?.(String(raw || '').trim().replace(/^(?:hey\s+)?(?:satürn|jarvis)[,\s]+/i, '')); /* 55.8: gün/tarih/saat tek yerde çözülür (cumle.js); “haftaya salı” bugüne kurulmasın */
      if (z?.hata) return '⏰ Kurmadım: ' + z.hata;
      if (z) {
        const at = z.at, txt = z.metin; if (!txt) return '⏰ Neyi hatırlatayım? Örnek: “yarın 9’da toplantıyı hatırlat”.';
        const due = `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}T${pad(at.getHours())}:${pad(at.getMinutes())}`;
        if (window.jarvisAyniGorev(txt,due))
          return '⏰ HATIRLATMA · Bu kayıt zaten var · '+(typeof dueText==='function'?dueText(due):due.replace('T',' '))+'. İkinci kez kaydetmedim.';
        if(saveItem({ kind: 'task', text: txt, due })==null)return 'Kayıt yapılamadı. Depolama alanını kontrol edin.';
        return `⏰ Hatırlatma kuruldu: ${txt} · ${typeof dueText === 'function' ? dueText(due) : due.replace('T', ' ')}`;
      }
    }
    if ((m = f.match(/^alarm (kur|ayarla|koy)\s+(.{1,40})$/))) return localCommand(m[2] + ' alarm ' + m[1]); /* “alarm kur 7:30” sırası da çalışsın */
    if ((m = f.match(/^(?:(yarin|bu aksam|bu sabah)\s+)?(?:(sabah|aksam|gece|ogleden sonra)\s+)?(?:saat\s+)?(\d{1,2})(?:[:. ](\d{2}))?(?:y?[ae]|d[ae]|t[ae])?(?:\s+icin)?\s+alarm (?:kur|ayarla|koy)$/))) {
      let h = +m[3]; const mi = +(m[4] || 0); const gb = (m[1] || '') + (m[2] || ''); if (/gece/.test(gb)) { if (h === 12) h = 0; else if (h >= 6 && h < 12) h += 12; } else if (/aksam|ogleden/.test(gb) && h < 12) h += 12; /* 54.6: gece 12 = 00:00, gece 2 = 02:00 (14:00 değil) */ if (h > 23 || mi > 59) return null;
      const now = new Date(), at = new Date(now); at.setHours(h, mi, 0, 0); if (m[1] === 'yarin' || at <= now) at.setDate(at.getDate() + 1);
      const hm = `${pad(h)}:${pad(mi)}`;
      try { startTimer(at - now, `${hm} alarmı`); } catch {}
      if (ios()) { try { TOOLS.iphone?.run?.(['alarm', hm]); } catch {} return `⏰ ${hm} için alarm: Satürn açıkken çalar. iPhone’un kendi alarmına da kurmak için ▶ kestirmeye dokun.`; }
      return `⏰ ${hm} için alarm kuruldu (Satürn açıkken çalar).`;
    }

    /* ---- hesap ---- */
    if ((m = f.match(/^(\d[\d.,]*)\s*(?:un|un|in|nin|nun|ın)?\s*yuzde\s*(\d[\d.,]*)\s*(?:i|u|si|su)?\s*(?:kac|kac eder|nedir|ne kadar)$/))) { const a = +m[1].replace(',', '.'), b = +m[2].replace(',', '.'); return `🧮 ${m[1]}’in %${m[2]}’i = ${+(a * b / 100).toFixed(4)}`; }
    if ((m = f.replace(/^(?:hesap makinesi(?:nde)?|hesapla|hesap)\s+/, '').match(/^(\d[\d.,]*(?:\s*(?:arti|eksi|carpi|bolu|x|\+|-|\*|\/)\s*\d[\d.,]*)+)\s*(?:kac|kac eder|eder|nedir|ne eder|ne kadar)?$/)) && /arti|eksi|carpi|bolu|[x+*\/-]/.test(m[1])) {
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


  /* ================= 52.4 — ikinci tur: 169 doğal cümlelik taramada yapay zekâya ya da yanlış yere gidenler ================= */
  const ASSET = { dolar: 'dolar', usd: 'dolar', euro: 'euro', avro: 'euro', eur: 'euro', sterlin: 'sterlin', pound: 'sterlin', frank: 'frank', yen: 'yen', ruble: 'ruble', riyal: 'riyal', dinar: 'dinar',
    altin: 'gram altın', 'gram altin': 'gram altın', 'ceyrek altin': 'çeyrek altın', ceyrek: 'çeyrek altın', 'yarim altin': 'yarım altın', 'tam altin': 'tam altın', 'cumhuriyet altini': 'cumhuriyet altını', ons: 'ons altın', 'ons altin': 'ons altın', gumus: 'gümüş', 'has altin': 'has altın',
    bitcoin: 'BTC', btc: 'BTC', ethereum: 'ETH', eth: 'ETH', solana: 'SOL', sol: 'SOL', xrp: 'XRP', ripple: 'XRP', doge: 'DOGE', dogecoin: 'DOGE', bnb: 'BNB', avax: 'AVAX', cardano: 'ADA', ada: 'ADA', pepe: 'PEPE', shib: 'SHIB', tron: 'TRX', ton: 'TON', sui: 'SUI',
    bist: 'BIST 100', 'bist 100': 'BIST 100', thyao: 'THYAO', aselsan: 'ASELS', asels: 'ASELS', 'turk hava yollari': 'THYAO', nasdaq: 'NASDAQ', 'sp 500': 'S&P 500', 'dow jones': 'DOW' };
  const assetOf = x => { x = String(x || '').replace(/['’]/g, '').trim().replace(/\s+/g, ' '); return ASSET[x] || ASSET[x.replace(/(nin|nun|in|un|ın)$/, '')] || null; };
  const BOLGE = { bel: 'bel', 'bel agrisi': 'bel', 'bel fitigi': 'bel', boyun: 'boyun', 'boyun fitigi': 'boyun', omuz: 'omuz', diz: 'diz', 'diz protezi': 'diz', menisku: 'diz', kalca: 'kalça', 'kalca protezi': 'kalça', ayak: 'ayak', 'ayak bilegi': 'ayak', durus: 'duruş', postur: 'duruş', sirt: 'duruş' };
  const UNIT = { inc: 'inç', inch: 'inç', cm: 'cm', santim: 'cm', santimetre: 'cm', mm: 'mm', milimetre: 'mm', m: 'm', metre: 'm', km: 'km', kilometre: 'km', mil: 'mil', feet: 'ft', ft: 'ft', ayak: 'ft', yarda: 'yarda', kg: 'kg', kilo: 'kg', kilogram: 'kg', g: 'g', gr: 'g', gram: 'g', pound: 'lb', lb: 'lb', libre: 'lb', ons: 'oz', oz: 'oz', ton: 'ton', litre: 'L', lt: 'L', l: 'L', ml: 'mL', mililitre: 'mL', galon: 'galon', fahrenheit: 'F', f: 'F', celsius: 'C', santigrat: 'C', derece: 'C', kelvin: 'K', mph: 'mph', 'km/s': 'km/sa', kmh: 'km/sa', kalori: 'kcal', kcal: 'kcal', kj: 'kJ', bar: 'bar', psi: 'psi', atm: 'atm', dakika: 'dk', saat: 'sa', saniye: 'sn', gun: 'gün', hafta: 'hafta', dönüm: 'dönüm', donum: 'dönüm', hektar: 'ha', m2: 'm2', metrekare: 'm2' };
  const unitOf = x => UNIT[String(x || '').replace(/['’]/g, '').replace(/(yi|yu|i|u|ya|ye|a|e|ta|te|da|de)$/, '')] || UNIT[String(x || '')] || null;
  const namazOf = async () => tool('namaz|');
  function intent2(l, f) {
    let m;
    /* hatırlatma / sayaç */
    if (/^(hatirlatmalarim|hatirlatmalarimi goster|hatirlatmalar|hatirlaticilarim|hatirlaticilarimi goster|hatirlaticilar|hatirlatmalari goster|hatirlatmalarimi ac|hatirlaticilarimi ac|alarm kurduklarimi goster|kurdugum alarmlari goster|alarmlarimi goster|kurdugum hatirlatmalar|sayaclarim|zamanlayicilarim|alarmlarim|kurulu alarmlar|kurdugum alarmlar)$/.test(f)) {
      const now = Date.now(), A = (typeof timers !== 'undefined' ? timers : []).map(t => `⏱ ${t.label} — ${Math.max(1, Math.round((t.end - now) / 60000))} dk kaldı`);
      const B = (typeof items !== 'undefined' ? items : []).filter(i => !i.done && i.due && dueInstant(i.due).getTime() > now - 3600e3).sort((a, b) => String(a.due).localeCompare(String(b.due))).slice(0, 12).map(i => `🔔 ${typeof dueText === 'function' ? dueText(i.due) : String(i.due).replace('T', ' ').slice(0, 16)} — ${short(i.text || i.title, 90)}`);
      return A.length || B.length ? '⏰ KURULU HATIRLATMA/SAYAÇLAR\n' + [...A, ...B].join('\n') : '⏰ Kurulu hatırlatma ya da sayaç yok.';
    }
    if (/^(hatirlatmayi|hatirlatmalari|alarmi|alarmlari|zamanlayiciyi|zamanlayicilari) (iptal et|sil|kapat|durdur)$/.test(f)) return window.__base.localCommand('sayaçları iptal et');
    if (/^sayac(ta)? (kac dakika|ne kadar) kald[i]$|^sayac ne durumda$|^kac dakika kaldi$/.test(f)) { const t = (typeof timers !== 'undefined' ? timers : [])[0]; return t ? `⏱ ${t.label}: ${Math.max(0, Math.round((t.end - Date.now()) / 60000))} dk kaldı.` : '⏱ Kurulu sayaç yok.'; }
    /* not */
    if ((m = l.match(/^(?:not defterime|not defterine|notlarıma|notlara) (?:yaz|ekle|kaydet)[:,\s]+(.{3,})$/)) || (m = l.match(/^(.{3,}?)\s+diye not (?:al|et|düş)$/))) return window.__base.localCommand('not al ' + m[1]);
    if (/^(son notum|son notumu oku|son notu oku|son aldigim not|en son notum)$/.test(f)) { const n = (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'note').at(-1); return n ? '🗒 Son not: ' + (n.text || n.title) : '🗒 Henüz not yok.'; }
    if (/^(notlarimi sil|tum notlari sil|butun notlari sil|notlari temizle)$/.test(f)) return '🗑 Bütün notlar silinsin mi? Emin isen “notları silmeyi onaylıyorum” de (geri alınamaz; önce “yedek al” diyebilirsin).';
    if (/^notlari silmeyi onayliyorum$/.test(f)) { const n = items.filter(i => i.kind === 'note').length; if(!persist(items.filter(i=>i.kind!=='note')))return 'Notlar silinemedi.'; return `🗑 ${n} not silindi.`; }
    if (/^(son notu sil|son notumu sil)$/.test(f)) { const n = items.filter(i => i.kind === 'note').at(-1); if (!n) return 'Silinecek not yok.'; if(!persist(items.filter(i=>i.id!==n.id)))return 'Son not silinemedi.'; return '🗑 Son not silindi: ' + short(n.text || n.title, 80); }
    /* görev tamamla / listele */
    if ((m = l.match(/^(?:görevimi|görevi|işi)\s+(?:tamamladım|bitirdim|yaptım)[:,\s]+(.{2,})$/)) || (m = l.match(/^(.{2,60}?)\s+(?:görevini|işini)\s+(?:tamamladım|bitirdim|yaptım|tamamla)$/)) || ((m = l.match(/^(.{2,60}?)\s+(?:tamamlandı|bitti|yapıldı)$/)) && !/seans|tedavi/.test(l) /* 55.9.1: “Ali seans yapıldı” seans kaydıdır; gelecek randevuyu tamamlandı sayıyordu */)) {
      const q = fold(m[1]).replace(/^(bu|su|o)\s+/, ''); const L = items.filter(i => i.kind === 'task' && !i.done); let matches=L.filter(i=>fold(i.text||'')===q);
      if(!matches.length)matches=L.filter(i=>fold(i.text||'').includes(q));
      if(!matches.length)matches=L.filter(i => { const W = q.split(' ').filter(w => w.length > 2); return W.length && W.every(w => fold(i.text || '').includes(w.slice(0, 5))); });
      if(matches.length>1)return 'Birden fazla görev eşleşti. Görevler listesinden seç. Hiçbirini tamamlamadım.';
      const it=matches[0];
      if (it) { if(saveItem({ ...it, done: true })==null)return 'Kayıt yapılamadı. Depolama alanını kontrol edin.'; try { const written=items.find(x=>x.id===it.id);note('Tamamlandı: ' + it.text, () => items.includes(written)&&written.done&&!!saveItem({ ...written, done: false })); } catch {} return `✅ Tamamlandı: ${it.text}`; }
      if (/tamamlandi|bitti|yapildi/.test(f)) return null; return `“${m[1]}” adında açık görev bulamadım. “görevlerim” ile listeye bakabilirsin.`;
    }
    if (/^(yapilacaklarimi goster|gorevlerimi goster|bugun neler yapmam lazim|bugun ne yapmam lazim|yapacaklarim|bekleyen islerim|acik gorevler)$/.test(f)) {
      const L = items.filter(i => i.kind === 'task' && !i.done).sort((a, b) => String(a.due || '9').localeCompare(String(b.due || '9')) || b.created - a.created).slice(0, 15);
      return L.length ? '✅ YAPILACAKLAR\n' + L.map((i, n) => `${n + 1}. ${short(i.text || '', 110)}${i.due ? ' — ' + (typeof dueText === 'function' ? dueText(i.due) : i.due) : ''}`).join('\n') + '\nTamamlamak için: “X görevini tamamladım”' : '✅ Açık görev yok. “görev ekle …” ile ekleyebilirsin.';
    }
    if (/^(yarin neler var|yarin ne yapacagim|yarinki programim|yarin programim ne)$/.test(f)) return T('randevular|yarın', '📋 Yarına bakılıyor…');
    if (/^(yedekle|yedek olustur|verilerimi yedekle|hepsini yedekle)$/.test(f)) return _lcRef('yedek al');
    if ((m = l.match(/^takvim(?:e|ime)\s+ekle[:,\s]+(.{3,})$/)) || (m = l.match(/^(.{3,}?)\s+takvim(?:e|ime)\s+ekle$/))) { const r = _lcRef(m[1] + ' hatırlat'); return r; }
    /* kasa */
    if (/^(bu ay kasa nasil|kasa nasil|kasa durumu|gelir gider tablosu|gelir gider durumu|bu ay ne kadar kazandim|bu ayki gelir|aylik gelir)$/.test(f)) return T('kasa_ozet|', '💰 Kasa özeti…');
    if ((m = f.match(/^(kira|fatura|elektrik faturasi|su faturasi|dogalgaz faturasi|internet faturasi|maas|malzeme|vergi|sgk|yemek|yakit|benzin)\s+(?:odedim|verdim|odendi)\s+(\d[\d.,]*)\s*(?:tl|lira)?$/)) || (m = f.match(/^(\d[\d.,]*)\s*(?:tl|lira)?\s+(kira|fatura|elektrik faturasi|su faturasi|dogalgaz faturasi|internet faturasi|maas|malzeme|vergi|sgk|yemek|yakit|benzin)\s+(?:odedim|verdim|odendi)$/))) {
      const [what, amt] = /^\d/.test(m[1]) ? [m[2], m[1]] : [m[1], m[2]]; return T(`kasa|gider|${amt.replace(/\./g, '').replace(',', '.')}|${what}`, '💰 Gider yazılıyor…');
    }
    if ((m = f.match(/^kasaya\s+(\d[\d.,]*)\s*(?:tl|lira)?\s+(?:ekle|yaz|gir)(?:\s+(.*))?$/))) return T(`kasa|gelir|${m[1].replace(/\./g, '').replace(',', '.')}|${m[2] || 'seans'}`, '💰 Kasaya yazılıyor…');
    /* hasta */
    if ((m = l.match(/^(.{3,40}?)['’]?(?:n[ıiuü]n|[ıiuü]n)\s+(?:dosyasını|kaydını|bilgilerini|durumunu|seanslarını)\s*(?:aç|göster|getir|bul)?$/)) || (m = l.match(/^(.{3,40}?)['’]?(?:y?[ıiuü])\s+bul$/)) || (m = l.match(/^(.{3,40}?)\s+(?:hastasını|adlı hastayı|isimli hastayı)\s+(?:bul|aç|göster)$/)) || (m = l.match(/^hasta\s+(?:bul|ara)[:,\s]+(.{3,40})$/))) {
      const ad = m[1].replace(/\s+(bey|hanım|hanim)$/i, '').trim(); if (ad.split(' ').length > 4 || /^(bunu|şunu|onu|konumu|yolu|eczane)/.test(ad) || (/bul$/.test(l) && !/^hasta/.test(l) && !findPatient(ad))) return null; /* “telefonumu/şarkı sözü bul” hasta araması değildir */
      return T(`hasta_bul|${ad}`, '🩺 Hasta dosyası açılıyor…');
    }
    if ((m = l.match(/^(.{3,40}?)\s+(?:bey|hanım)?\s*(?:seansa|tedaviye|randevusuna)\s+geldi$/)) || (m = l.match(/^(.{3,40}?)['’]?(?:n[ıiuü]n|[ıiuü]n)\s+seans[ıi]n[ıi]\s+(?:kaydet|ekle|gir)$/))) return T(`seans_ekle|${m[1].replace(/\s+(bey|hanım)$/i, '').trim()}||seans yapıldı`, '🩺 Seans kaydediliyor…');
    if ((m = f.match(/^(?:hasta programi hazirla|egzersiz programi hazirla|program hazirla|egzersiz programi|ev programi)\s+(.{2,30})$/)) || (m = f.match(/^(.{2,30}?)\s+(?:icin\s+)?(?:egzersiz programi|egzersizleri|ev programi|egzersiz oner|egzersizi)$/))) {
      if (/^(?:(?:kare|yatay|dikey|youtube) )?(?:video|reels|kisa video|shorts)\b/.test(m[1])) return null; /* “video yap: … egzersizleri” video isteğidir, program değil */
      const b = Object.keys(BOLGE).sort((a, c) => c.length - a.length).find(k => m[1].includes(k)); if (b) return T(`egzersiz_kutuphanesi|${BOLGE[b]}|orta`, '🏋 Egzersiz programı hazırlanıyor…');
    }
    if (/^(oswestry|ndi|dash|quickdash|lefs|womac)( hesapla| olcegi| skoru)?$/.test(f) && _lcRef(l) == null) return `📋 ${f.split(' ')[0].toUpperCase()} için madde puanlarını sırayla söyle, ör. “${f.split(' ')[0]} 2 1 3 0 2 1 2 3 1 2”. Hesaplayıp yorumlarım.`;
    if ((m = f.match(/^(?:vki|bmi|beden kitle indeksi)(?: hesapla)?\s+(\d{2,3}(?:[.,]\d)?)\s*(?:kg|kilo)?\s+(\d{3}|\d[.,]\d{2})\s*(?:cm|boy)?$/)) || (m = f.match(/^(?:kilom|kilo)\s+(\d{2,3})\s+(?:boyum|boy)\s+(\d{3})(?:\s+vki)?$/))) return T(`olcek|vki|${m[1].replace(',', '.')} ${m[2].replace(',', '.')}`, '📋 Hesaplanıyor…');
    /* fiyat / piyasa */
    if ((m = f.match(/^(.{2,25}?)\s+(?:kuru|fiyati|fiyatlari|kac lira|kac tl|kac dolar|kac para|ne kadar oldu|ne kadar|kac oldu|kac|kacta)$/)) || (m = f.match(/^(.{2,25}?)\s+(?:ne alemde|nasil)$/))) { const a = assetOf(m[1]); if (a) { const own = /ne alemde|nasil$/.test(f) ? null : _lcRef(l); if (own != null && !/demek istedin|olarak anladım/.test(String(own))) return own; } if (a) return /nasdaq|s&p|dow/i.test(a) ? T('borsa_tara|abd|yukselen', '📈 ABD borsası taranıyor…') : T(`fiyat|${a}`, `💱 ${a} fiyatı alınıyor…`); }
    if (assetOf(f) && f.split(' ').length <= 3 && !/^(dolar|euro|sterlin)$/.test(f) && _lcRef(l) == null) return T(`fiyat|${assetOf(f)}`, `💱 ${assetOf(f)} fiyatı alınıyor…`);
    if (/^(nasdaq nasil|abd borsasi nasil|amerikan borsasi|abd borsasi)$/.test(f)) return T('borsa_tara|abd|yukselen', '📈 ABD borsası taranıyor…');
    if (/^(kripto piyasasi nasil|kripto nasil|kripto piyasasi|coinler nasil|piyasa nasil|piyasalar nasil)$/.test(f)) return later(async () => [await tool('fiyat|BTC'), await tool('fiyat|ETH'), await tool('fiyat|SOL')].join('\n'), '🪙 Piyasa alınıyor…');
    if ((m = f.match(/^(.{2,25}?)\s+(yukselecek mi|yukselir mi|duser mi|dusecek mi|artar mi|artacak mi|ne olur|ne olacak)$/)) && assetOf(m[1]) && !/^(altin|gram altin)$/.test(m[1])) return window.__base && localCommand !== null ? (_lcRef(assetOf(m[1]).replace(/^gram altın$/, 'altın') + ' yükselir mi') ?? null) : null;
    if (/^(portfoyum nasil|portfoy durumu|portfoyum ne durumda)$/.test(f)) return _lcRef('portföyüm');
    if ((m = f.match(/^(\S{2,10}?)\s+(\d[\d.,]*)\s*(bin|k|milyon)?\s*(?:dolar|tl|lira)?\s*(?:olunca|olursa|gecince|gecerse|ustune cikinca|ustune cikarsa)\s+haber ver$/))) { const a = assetOf(m[1]); if (a) { const n = +m[2].replace(',', '.') * (m[3] === 'milyon' ? 1e6 : m[3] ? 1e3 : 1); return _lcRef(`${a} ${n} üstüne çıkarsa haber ver`); } }
    if ((m = f.match(/^(\S{2,10}?)\s+(\d[\d.,]*)\s*(bin|k|milyon)?\s*(?:dolar|tl|lira)?\s*(?:altina dusunce|altina duserse|altina inince|altina inerse)\s+haber ver$/))) { const a = assetOf(m[1]); if (a) { const n = +m[2].replace(',', '.') * (m[3] === 'milyon' ? 1e6 : m[3] ? 1e3 : 1); return _lcRef(`${a} ${n} altına inerse bildir`); } }
    /* hava / güneş / namaz */
    if ((m = l.match(/^(?:hava\s+)?(yarın|bugün)\s+(?:hava\s+)?(yağmurlu|karlı|güneşli|soğuk|sıcak|rüzgârlı|rüzgarlı|bulutlu)\s+mu$/))) return T(`hava_tahmini||${m[1]}`, '⛅ Bakıyorum…');
    if ((m = l.match(/^([a-zçğıöşü]{3,20})\s+hava\s+durumu$/)) && !/^(bugün|yarın|günlük|haftalık|anlık)$/.test(m[1])) return T(`hava_tahmini|${cap(m[1])}|bugün`, '⛅ Hava bakılıyor…');
    if (/^(sicaklik kac( derece)?|su an kac derece|simdi kac derece|hava kac derece|disarisi kac derece)$/.test(f)) return T('hava_tahmini||bugün', '🌡 Bakıyorum…');
    if (/^(gunes ne zaman batiyor|gunes kacta batiyor|gun batimi|gunes batimi ne zaman|gunes ne zaman doguyor|gunes kacta doguyor|gun dogumu)$/.test(f)) return later(namazOf, '🌅 Bakıyorum…');
    if ((m = f.match(/^(iftara|aksam ezanina|ezana|sahura|imsaka|ogle ezanina|yatsiya)\s+(?:ne kadar|kac dakika|kac saat)\s+(?:var|kaldi)$/))) return later(async () => {
      const t = await namazOf(); const key = /iftar|aksam/.test(m[1]) ? 'Akşam' : /sahur|imsak/.test(m[1]) ? 'İmsak' : /ogle/.test(m[1]) ? 'Öğle' : /yatsi/.test(m[1]) ? 'Yatsı' : null;
      const tm = key && (t.match(new RegExp(key + '\\s*:?\\s*(\\d{1,2}):(\\d{2})')) || []); if (!tm || !tm[1]) return t;
      const d = new Date(), at = new Date(d); at.setHours(+tm[1], +tm[2], 0, 0); if (at < d) at.setDate(at.getDate() + 1); const mn = Math.round((at - d) / 60000);
      return `🕌 ${key} ${tm[1]}:${tm[2]} — ${mn >= 60 ? Math.floor(mn / 60) + ' saat ' : ''}${mn % 60} dakika kaldı.`;
    }, '🕌 Hesaplanıyor…');
    if (/^(imsak|sabah|gunes|ogle|ikindi|aksam|yatsi|cuma)( namazi| ezani| vakti)? (ne zaman|kacta|saat kacta|saat kac|kacta okunacak|kacta kilinacak)$/.test(f)) return later(namazOf, '🕌 Vakitler alınıyor…');
    if (/^(ayin kaci bugun|bugun ayin kaci|ayin kaci|bugun hangi gun|hangi ayin kaci)$/.test(f)) { const d = new Date(); return `📅 Bugün ${d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}, ${DAYS[d.getDay()]}.`; }
    /* haber / deprem */
    if (/^(haberleri oku|haberler|haberleri soyle|son haberler|ne haber var|haber var mi|bugunun haberleri)$/.test(f)) return T('haber|son', '📰 Haberler alınıyor…');
    if (/^(gundemde ne var|gundem ne|gundem|turkiye gundemi|bugunun gundemi|gundemi ozetle)$/.test(f)) return T('gundem_brifing|', '📰 Gündem özetleniyor…');
    if ((m = f.match(/^(ekonomi|finans|saglik|siyaset|dunya|abd|avrupa|turkiye|spor|teknoloji) haberleri$/))) return T(`haber|${{ dunya: 'son', spor: 'son', teknoloji: 'son' }[m[1]] || m[1]}`, '📰 Haberler alınıyor…');
    if (/^(deprem oldu mu az once|az once deprem mi oldu|simdi deprem mi oldu|sallandi mi|deprem mi oldu)$/.test(f)) return T('deprem|2.5', '🌍 Son depremlere bakılıyor…');
    /* medya */
    if (/^(sonraki sarki|siradaki sarki|sarkiyi gec|sarkiyi atla|sonrakine gec|sonraki video|sonrakini cal)$/.test(f)) return playing() ? _lcRef('sonraki') : later(async () => (await pcOn()) ? '⏭ ' + await tool('pc|medya|sonraki') : '⏭ Ön ekranda çalan bir şey yok — önce “… çal” de.', '⏭');
    if (/^(onceki sarki|bir onceki sarki|onceki video|oncekine don|geri sarki)$/.test(f)) return playing() ? _lcRef('önceki') : later(async () => (await pcOn()) ? '⏮ ' + await tool('pc|medya|onceki') : '⏮ Ön ekranda çalan bir şey yok.', '⏮');
    if (/^(devam ettir|kaldigi yerden devam|muzige devam|videoya devam|devam)$/.test(f)) return _lcRef('devam et');
    if ((m = f.match(/^(?:sesi?|sesi biraz|ses biraz)\s+(ac|artir|yukselt|kis|azalt|dusur)$/)) && !(window.jarvisMedya?.W || []).some(w => !w.closed)) { const v = /ac|artir|yukselt/.test(m[1]) ? 80 : 30; return later(async () => (await pcOn()) ? '🔊 ' + await tool(`pc|ses_ayarla|${v}`) : ios() ? '🔈 iPhone’da ses seviyesini yan tuşlarla ayarla (Apple izin vermiyor).' : '🔈 Bilgisayar yardımcısı bağlı değil; “sesi 50 yap” gibi komutlar onunla çalışır.', '🔊'); } /* “ses aç/kıs” yapay zekâya gitmesin */
    if ((m = f.match(/^(?:sesi|ses seviyesini|sesi yuzde|ses)\s*(?:yuzde\s*)?(\d{1,3})\s*(?:yap|e getir|a getir|ayarla|ye ayarla|ya ayarla)?$/))) { if (playing()) { const r = _lcRef(l); if (r != null) return r; } /* ekranda film/video açıkken ses sözü onun */ const v = Math.min(100, +m[1]); return later(async () => (await pcOn()) ? '🔊 ' + await tool(`pc|ses_ayarla|${v}`) : ios() ? '🔈 iPhone’da ses seviyesini yan tuşlarla ayarla (Apple izin vermiyor).' : '🔈 Bilgisayar yardımcısı bağlı değil.', '🔊'); }
    /* sosyal */
    if (/^(kanalimin istatistikleri|kanalim nasil|youtube kanalim|youtube istatistiklerim|kac abonem var|abone sayim|youtube kanalim nasil|(?:son |en son )?(?:youtube )?videolarim(?:i)?(?: goster| getir| ac| neler)?|son (?:youtube )?videolarimi (?:goster|getir|ac)|kanalimdaki (?:son )?videolar(?:i)?(?: goster| getir)?)$/.test(f)) return T('youtube|durum', '📺 Kanal verisi alınıyor…');
    if (/^(instagram hesabim nasil|instagramim nasil|takipci sayim|kac takipcim var|instagram istatistiklerim|instagram takipcim kac)$/.test(f)) return T('instagram|durum', '📸 Hesap verisi alınıyor…');
    /* konum / kamera / ekran */
    if (/^(konum gonder|konumumu gonder|konumumu paylas|konum paylas)$/.test(f)) return T('konum', '📍 Konum alınıyor (paylaşım bağlantısı ile)…');
    if (/^(kamerayi kapat|kamerayi durdur|kamera kapat)$/.test(f)) { const r = _lcRef('kamerayı durdur'); return r ?? '📷 Açık kamera yok.'; }
    if (/^(ekranimi oku|ekranimda ne var|ekrandakini oku|ekranima bak)$/.test(f)) return _lcRef('ekrana bak');
    if (/^(pdfi ozetle|pdf i ozetle|belgeyi ozetle|dosyayi ozetle)$/.test(f)) return _lcRef('pdf özetle');
    /* bilgisayar */
    if ((m = f.match(/^bilgisayar(?:in|imin)? sesini (kis|ac|kapat|azalt|arttir)$/))) return later(async () => (await pcOn()) ? '🔊 ' + await tool(`pc|ses|${/kis|azalt/.test(m[1]) ? 'asagi' : m[1] === 'kapat' ? 'kapat' : 'yukari'}`) : '💻 Bilgisayar yardımcısı bağlı değil.', '🔊');
    if (/^(bilgisayari|bilgisayarimi|pcyi) (uyku moduna al|uyut|uykuya al)$/.test(f)) return later(async () => (await pcOn()) ? '😴 ' + await tool('pc|guc|uyku') : '💻 Bilgisayar yardımcısı bağlı değil.', '😴');
    if (/^(bilgisayari|bilgisayarimi|pcyi) yeniden baslat$/.test(f)) return '💻 Yeniden başlatmamı istiyorsan “bilgisayarı yeniden başlat onaylıyorum” de (60 sn sonra, “kapatmayı iptal et” ile durur).';
    if (/^(bilgisayari|bilgisayarimi|pcyi) yeniden baslat onayliyorum$/.test(f)) return later(async () => (await pcOn()) ? '🔄 ' + await tool('pc|guc|yeniden_baslat') : '💻 Bilgisayar yardımcısı bağlı değil.', '🔄');
    if (/^(masaustunu goster|tum pencereleri kucult|masaustune don)$/.test(f) && !mobile()) return T('pc|kisayol|win+d', '🖥');
    if ((m = l.match(/^(?:bilgisayarda\s+)?dosya\s+(?:ara|bul)[:,\s]+(.{2,60})$/)) || (m = l.match(/^(?:bilgisayarda\s+)?(.{2,60}?)\s+(?:dosyasını|adlı dosyayı)\s+(?:bul|ara)$/))) return mobile() ? null : T(`pc|dosya_ara|${m[1]}`, '🔎 Dosya aranıyor…');
    if (/^(pil durumu|pil kac|sarj kac|sarj durumu|bataryam|pil yuzde kac)$/.test(f)) return later(async () => { if (await pcOn()) return '🔋 ' + await tool('pc|pil'); try { const b = await navigator.getBattery?.(); if (b) return `🔋 %${Math.round(b.level * 100)}${b.charging ? ' (şarj oluyor)' : ''}`; } catch {} return ios() ? '🔋 iPhone pil yüzdesini web uygulamasına vermiyor; ekranın sağ üstünde görünür. Kestirme ile: “kestirme pil”.' : '🔋 Pil bilgisi alınamadı.'; }, '🔋');
    if (/^(wifi bagli mi|internet var mi|internete bagli miyim|baglanti var mi)$/.test(f)) return navigator.onLine ? '📶 İnternete bağlısın.' + (mobile() ? '' : ' (ayrıntı: “internet hızım”)') : '📵 İnternet bağlantısı yok.';
    if (/^(internet hizim|internet hizi|internetim yavas|internet yavas|internet hiz testi|baglanti testi|internetim cok yavas)$/.test(f)) return T('ag_testi', '📶 Bağlantı ölçülüyor…');
    /* telefon */
    if (/^(telefonu sessize al|sessize al telefonu|rahatsiz etmeyin modunu ac|rahatsiz etme modunu ac|odak modunu ac|telefonu sessiz moda al)$/.test(f)) return ios() ? T('iphone|odak|ac', '🔕 Kestirme hazırlanıyor…') : _lcRef('rahatsız etme');
    if ((m = f.match(/^(?:ekran\s+)?parlakli(?:gi|k)\s+(artir|arttir|azalt|dusur|yukselt|ac|kis)$/))) return ios() ? T(`iphone|parlaklik|${/artir|arttir|yukselt|ac/.test(m[1]) ? 'artir' : 'azalt'}`, '🔆 Kestirme hazırlanıyor…') : '🔆 Parlaklık için bilgisayarda “parlaklığı 70 yap” diyebilirsin.';
    if ((m = f.match(/^parlakligi\s+(\d{1,3})\s*(?:yap|e ayarla|a ayarla)?$/)) && !mobile()) return T(`pc|parlaklik|${Math.min(100, +m[1])}`, '🔆');
    /* modlar */
    if (/^(misafir modu ac|misafir modu|misafir moduna gec|misafir modunu ac)$/.test(f)) return _lcRef('misafir modunu aç');
    if (/^(acil durum|acil|imdat|ambulans cagir|ambulans)$/.test(f)) { pendingLinks.push({ url: 'tel:112', title: '📞 112 Acil' }); return '🚑 Acil bir durumdaysan hemen 112’yi ara — aşağıdaki bağlantıya dokun. Yanında biri varsa ondan da yardım iste.'; }
    if (/^(yardim et|bana yardim et|nasil kullanirim)$/.test(f)) return intent('yardım');
    if (/^(klimayi|klima|televizyonu|tvyi|tv|kombiyi|isitmayi|sogutmayi) .{0,25}(ac|kapat|ayarla|yap)$/.test(f) && !(opt('haUrl') && opt('haToken'))) return '🏠 Akıllı ev (Home Assistant) bağlı değil, bu yüzden ev cihazlarını yönetemiyorum. Kurmak için: Ayarlar → Bağlantı → Akıllı ev (adres + anahtar).';
    if (/^(hesap makinesi|hesap makinesini ac)$/.test(f)) return mobile() ? '🧮 Hesabı bana söyle: “125 çarpı 8”, “500’ün yüzde 18’i”, “karekök 144”.' : later(async () => (await pcOn()) ? '💻 ' + await tool('pc|ac|hesap makinesi') : '🧮 Hesabı bana söyle: “125 çarpı 8”.', '🧮');
    /* hesap: indirim / kdv / birim */
    if ((m = f.match(/^(?:yuzde\s*(\d[\d.,]*)\s*indirim(?:le)?\s*(\d[\d.,]*)\s*(?:tl|lira)?|(\d[\d.,]*)\s*(?:tl|lira)?\s*(?:nin|nin|un|in)?\s*yuzde\s*(\d[\d.,]*)\s*indirim(?:li)?(?:\s*hali)?)(?:\s*(?:kac|kac eder|ne kadar|nedir))?$/))) { const p = +(m[1] || m[4]).replace(',', '.'), v = +(m[2] || m[3]).replace(',', '.'); return `🧮 ${v} − %${p} = ${+(v * (1 - p / 100)).toFixed(2)} (indirim ${+(v * p / 100).toFixed(2)})`; }
    if ((m = f.match(/^(\d[\d.,]*)\s*(?:tl|lira)?\s*(?:nin|nin|un|in|liranin|tlnin)?\s*kdvsi(?:\s*(?:kac|ne kadar|nedir))?$/)) || (m = f.match(/^(\d[\d.,]*)\s*(?:tl|lira)?\s*kdv\s*(?:kac|ne kadar|hesapla)$/))) { const v = +m[1].replace(/\./g, '').replace(',', '.'); return `🧮 %20 KDV: ${+(v * 0.2).toFixed(2)} → KDV dahil ${+(v * 1.2).toFixed(2)} (KDV %10 ise ${+(v * 0.1).toFixed(2)}, %1 ise ${+(v * 0.01).toFixed(2)})`; }
    if ((m = f.match(/^(\d[\d.,]*)\s*([a-z0-9/]{1,12})\s+(?:kac|ne kadar|kac tane)\s+([a-z0-9/]{1,12})(?:\s+eder)?$/))) { const a = unitOf(m[2]), b = unitOf(m[3]); if (a && b && a !== b) return T(`birim|${m[1].replace(',', '.')}|${a}|${b}`, '📐'); }
    return null;
  }
  /* 55.9.5: yoklama komutu GERÇEKTEN çalıştırır; sonuç doluysa saklanır, aynı komut ikinci kez çalıştırılmaz (fiyat iki kez söyleniyordu) */
  let yoklama = null;
  const _lcRef = x => { try { const r = window.__niyetInner ? window.__niyetInner(x) : null; if (r != null) yoklama = r; return r; } catch { return null; } };
  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    yoklama = null; let r = null; try { r = intent(t0); } catch (e) { console.warn('[niyet]', e); }
    if (r == null) { try { const l = String(t0 || '').trim().toLocaleLowerCase('tr-TR').replace(/[?!.,]+$/g, '').replace(/^(hey\s+)?(satürn|saturn|jarvis)[,\s]+/, '').replace(/\s+(lütfen|satürn|saturn|jarvis)$/, '').replace(/^lütfen\s+/, '').trim(); r = intent2(l, fold(l).replace(/['’]/g, '')); } catch (e) { console.warn('[niyet2]', e); } }
    if (r !== null && r !== undefined) return r;
    if (yoklama != null) { const y = yoklama; yoklama = null; return y; }
    /* hitap ve nezaket ekleri (Satürn, …, lütfen) komutu bozmasın: temiz hâliyle de dene */
    let c = String(t0 || '').trim(); for (let i = 0; i < 3; i++) c = c.replace(/^(hey|hey\s+)?\s*(satürn|saturn|jarvis|satürn['’]?cüğüm)[,!.\s]+/i, '').replace(/^(lütfen|rica etsem|bakar mısın)[,\s]+/i, '').replace(/[,\s]+(lütfen|satürn|saturn|jarvis|rica etsem)[.!?]*$/i, '').trim();
    if (c && c !== String(t0 || '').trim()) {
      const polite = /^(hey\s+)?(satürn|saturn|jarvis)[^\s]*[,!.]|lütfen|rica etsem/i.test(String(t0));
      if (!polite) { const r0 = _lc(t0); if (r0 != null && !/demek istedin/.test(String(r0))) return r0; }
      const r2 = localCommand(c); if (r2 != null) return r2;
    }
    return _lc(t0);
  };
  window.__niyetInner = x => _lc(x);
  window.jarvisNiyet = { intent, intent2 };
})();

// Yalnız etkin, aynı başlıklı ve aynı dakikaya ait görevleri eşleştir.
window.jarvisAyniGorev = (txt,due) => {
  const norm = a => String(a).normalize('NFC').toLocaleLowerCase('tr-TR').trim().replace(/\s+/g,' ');
  return typeof items!=='undefined' && Array.isArray(items) && items.some(i=>
    i.kind==='task' && !i.done && i.due===due && norm(i.text)===norm(txt));
};
