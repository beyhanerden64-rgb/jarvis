'use strict';
/* SATÜRN 52.66 — DOĞRU İŞ: 52.65.2 teknik raporunda YANLIŞ iş yapan ya da boş yere yapay zekâya giden komutların kalıcı düzeltmesi.
 * 1) ACİL: “hastam bayıldı”, “nefes alamıyorum”, “112”… → hiçbir katman/kota/internet beklemeden 112 düğmesi + standart ilk yardım adımları.
 *    Kaynak: ERC/AHA temel yaşam desteği ve T.C. Sağlık Bakanlığı ilk yardım ilkeleri (özet). Arama KENDİLİĞİNDEN yapılmaz; düğmeye kullanıcı dokunur.
 * 2) Kasa, hasta listesi, kota, sürüm, konum, fotoğraf, eczane, tema, randevu, görev, yedek komutları doğru işe gider.
 * Hasta adları sohbet metnine baş harfle yazılır (sohbet geçmişi yapay zekâya gidebilir); tam ad yalnız ekrandaki pencerededir. */
(() => {
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşüâîû]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }[c])).replace(/['’]/g, '').replace(/[?!.,;:]+/g, ' ').replace(/\s+/g, ' ').trim();
  const guest = () => { try { return !!window.jarvisUltra?.guest?.(); } catch { return false; } };
  const $id = id => document.getElementById(id), G = () => window.jarvisGundelik || {};
  const tl = x => (Math.round(x * 100) / 100).toLocaleString('tr-TR', { maximumFractionDigits: 2 }) + ' TL';
  const temiz = t => String(t || '').trim().replace(/^(?:hey\s+)?(?:satürn|saturn|jarvis)[,\s]+/iu, '').replace(/[?!.]+$/, '').trim();

  /* ================= 1 · ACİL ================= */
  const KIM = '(?:hasta(?:m|miz|si|nin)?|biri(?:si)?|adam|kadin|cocuk|cocugum|annem|babam|esim|karim|kocam|dedem|ninem|babaannem|anneannem|arkadasim|kardesim|abim|ablam|oglum|kizim|bebek|bebegim|yasli|yaslinin|danisan(?:im)?|komsum)', ARA = '(?: (?:seansta|seans sirasinda|klinikte|burada|yerde|aniden|birden|su an|simdi|hala|cok|adam|kadin|biri)){0,3}';
  const K = (x, son = '') => new RegExp(`(?:^|\\s)${KIM}${ARA} (?:${x})${son}`);
  const NE = /(?:^| )(ne yapayim|ne yapmaliyim|ne yapacagim|ne yapalim|yardim et|yardim|acil|imdat|cabuk|kurtar)(?: |$)/;
  const D = {
    kalp: ['🫀 KALP DURMASI ŞÜPHESİ (tepki yok + normal nefes yok)', ['112’yi ara, telefonu hoparlöre al.', 'Sert zemine sırtüstü yatır; göğsün ortasına iki elle bastır.', 'Dakikada 100–120 bası, 5–6 cm derinlik; her basıdan sonra göğsün geri kalkmasına izin ver.', 'Eğitimin varsa 30 bası + 2 nefes; yoksa ara vermeden yalnız bası.', 'Yakında OED (şok cihazı) varsa getirt, aç, sesli yönergeyi izle. Ekip gelene kadar bırakma.']],
    bayilma: ['🚑 BAYILMA / BİLİNÇ KAYBI', ['Omuzlarına dokunup seslen; tepki var mı?', 'Başı geri it, çeneyi kaldır; en çok 10 saniye nefesine bak.', 'NORMAL NEFES YOKSA: 112’yi ara ve hemen kalp masajına başla (göğüs ortası, dakikada 100–120, 5–6 cm).', 'Nefes varsa: yan yatır (koma pozisyonu), giysisini gevşet, başından ayrılma, nefesini izle.', 'Hemen kendine gelmiyorsa, düşüp başını vurduysa, gebe/kalp/şeker hastasıysa 112’yi ara. Ağzına bir şey verme.']],
    nefes: ['🚑 NEFES DARLIĞI', ['Hemen 112’yi ara.', 'Dik oturt, öne eğilsin; yaka/kemer gevşet, pencere aç.', 'Kendi reçeteli nefes açıcısı varsa kullanmasına yardım et.', 'Boğazına bir şey kaçtıysa ve konuşamıyor/öksüremiyorsa: 5 sırt vuruşu, 5 karın basısı; sırayla sürdür.', 'Bilincini kaybeder ve normal nefes almazsa kalp masajına başla.']],
    bogulma: ['🚑 BOĞAZA CİSİM KAÇMASI', ['Öksürebiliyorsa öksürmeye devam etsin; sırtına vurma.', 'Öksüremiyor/konuşamıyorsa: öne eğ, kürek kemikleri arasına 5 kuvvetli vuruş.', 'Çıkmadıysa: arkasına geç, göbeğin üstünden 5 karın basısı (içe-yukarı). 5+5 sürdür.', '1 yaş altı bebekte karın basısı YAPMA: 5 sırt vuruşu + iki parmakla 5 göğüs basısı.', 'Çıkmıyorsa ya da bilinç kapanırsa 112 ve kalp masajı.']],
    gogus: ['🫀 GÖĞÜS AĞRISI / KALP KRİZİ ŞÜPHESİ', ['Hemen 112’yi ara; aracı kendin kullanma.', 'Hareket etme; yarı oturur dur, giysini gevşet.', 'İlaç (aspirin dahil) için 112 görevlisine sor; alerji ve kullandığın ilaçları söyle.', 'Yanında birinin kalmasını iste, kapıyı açık bıraktır.', 'Bilinç kapanır ve normal nefes durursa kalp masajı.']],
    inme: ['🧠 İNME (FELÇ) ŞÜPHESİ', ['Hemen 112’yi ara — dakikalar önemli.', 'Yüz kayması, kolda güçsüzlük, konuşma bozukluğu: biri bile yeter.', 'Belirtinin BAŞLADIĞI SAATİ not et, ekibe söyle.', 'Yiyecek, içecek, ilaç verme. Bilinç kapalı ama nefes varsa yan yatır.']],
    nobet: ['⚡ NÖBET / HAVALE', ['Çevresindeki sert eşyaları çek, başının altına yumuşak bir şey koy.', 'Tutup bastırma; ağzına HİÇBİR ŞEY sokma.', 'Süre tut. 5 dakikayı geçerse, tekrarlarsa, ilk nöbetse ya da yaralandıysa 112.', 'Kasılma bitince yan yatır, nefesini izle, yanında kal.']],
    kanama: ['🩸 CİDDİ KANAMA', ['Temiz bezle doğrudan ve kesintisiz bastır; bez ıslanırsa kaldırma, üstüne ekle.', 'Durmuyor ya da fışkırıyorsa 112’yi ara.', 'Batan cismi çıkarma; çevresinden bastır.', 'Yatır, üstünü ört; ağızdan bir şey verme.']],
    alerji: ['🚑 CİDDİ ALERJİ (ANAFİLAKSİ) ŞÜPHESİ', ['Hemen 112’yi ara.', 'Adrenalin oto-enjektörü reçeteliyse uyluğun dış yanına uygula.', 'Sırtüstü yatır, bacakları kaldır; nefesi darsa oturt.', 'Nefes durursa kalp masajına başla.']],
    zehir: ['☠ ZEHİRLENME ŞÜPHESİ', ['112’yi ara (zehir danışma: 114 UZEM).', 'Kusturma; ağızdan bir şey verme.', 'Alınan maddenin kutusunu, miktarını ve saatini hazırla.', 'Gaz/duman varsa önce sen güvende ol, açık havaya çıkar.']],
    yanik: ['🔥 YANIK', ['Isı kaynağından uzaklaş; yanığı 20 dakika akan serin (buzlu değil) suda tut.', 'Yüzük, saat, takıyı şişmeden çıkar; yapışan giysiyi çekme.', 'Diş macunu, yoğurt, yağ sürme; temiz, yapışmayan örtüyle kapat.', 'Geniş/derin yanık, yüz, el, eklem, elektrik ya da kimyasal yanıkta 112.']],
    travma: ['🚑 DÜŞME / TRAVMA', ['Kıpırdatma; baş ve boynu olduğu gibi sabit tut.', 'Bilinç kapalıysa, kusma, uyuşma, şiddetli baş/boyun/sırt ağrısı ya da şekil bozukluğu varsa 112.', 'Kanama varsa bastır; üstünü ört.', 'Normal nefes yoksa kalp masajı her şeyden önce gelir.']],
    seker: ['🍬 DÜŞÜK ŞEKER ŞÜPHESİ', ['Bilinci AÇIKSA ve yutabiliyorsa: 3–4 kesme şeker ya da yarım bardak meyve suyu.', '15 dakika sonra ölç; düzelmediyse tekrarla, sonra ara öğün.', 'Bilinci kapalıysa ağzına HİÇBİR ŞEY verme; yan yatır, 112’yi ara.']],
    elektrik: ['⚡ ELEKTRİK ÇARPMASI', ['Önce akımı kes (sigorta/fiş); kesmeden DOKUNMA.', '112’yi ara.', 'Tepki ve normal nefes yoksa kalp masajına başla; OED getirt.', 'İyi görünse de doktora gitmeli.']],
    genel: ['🚑 ACİL DURUM', ['112’yi ara; yeri, ne olduğunu, kaç kişi olduğunu söyle, telefonu kapatma.', 'Önce kendi güvenliğin.', 'Tepki ve normal nefes yoksa kalp masajı: göğüs ortası, dakikada 100–120, 5–6 cm.', 'Bana ne olduğunu yaz (ör. “bayıldı”, “kanaması var”, “boğazına kaçtı”), adımları vereyim.']]
  };
  /* bilgi sorusu, geçmiş, kurgu ve içerik üretimi acil DEĞİLDİR */
  const DEGIL = /(?:^| )(nedir|nelerdir|belirti\w*|neden\w*|nicin|niye|tedavisi|tedavi (?:plani|protokolu|yontem\w*)|egzersiz(?:i|leri|ler)?(?: programi)?(?: (?:oner|ver|yaz|hazirla|listesi|videosu)\w*)|programi|protokol\w*|makale\w*|arastir\w*|reels|video\w*|senaryo\w*|hikaye\w*|film\w*|dizi\w*|sarki\w*|oyun\w*|ruya\w*|dun|gecen|yil once|ay once|hafta once|gun once|istatistik\w*|infografik\w*|sunum\w*|post|gonderi\w*|yazi\w*|acikla|anlat|ogret|egitim\w*|gecirmis|gecirdi|oykusu|not|kaydet|hatirlat\w*|ekle)(?: |$)/;
  /* “egzersiz yaparken bayıldı”, “Ahmet bayıldı” acildir; “ürüne/şarkıya bayıldı” (beğenmek) değildir: önceki sözcük -e/-a halindeyse yalnız “ne yapayım/yardım” varsa acil say */
  function bayilan(f) {
    if (/^(az once|demin|bugun|evde|iste) bayildim( |$)/.test(f)) return true;
    const m = f.match(/^(.*?) ?(bayildi|bayiliyor|bayilmis|yere yigildi)(?: |$)/); if (!m) return false; const o = m[1].split(' ').filter(Boolean), s = o.at(-1) || ''; if (/^(herkes|millet|musteri|musteriler|takipciler|izleyenler|cok|gercekten)$/.test(s)) return false;
    return NE.test(f) || !/[ea]$/.test(s) || /(?:[dt][ea])$/.test(s);
  }
  function acil(t0) {
    const f = fold(temiz(t0)); if (!f || f.length > 160) return '';
    if (/^(acil|acil durum|imdat|ambulans|112|155|110)( (i|yi|u|yu))?( (ara|cagir|baglan|lazim|gerek))?$/.test(f) || /^(ambulans|112)(yi|i)? (ara|cagir|lazim|gerek\w*)$|^acil (yardim|ambulans)( lazim| cagir)?$/.test(f)) return 'genel';
    if (/(?:^| )(intihar edecegim|intihar etmek istiyorum|kendimi oldurmek istiyorum|kendimi oldurecegim|olmek istiyorum|yasamak istemiyorum|canima kiymak)/.test(f)) return 'destek';
    if (/(?:^| )(ilk ?yardim)(?: |$)/.test(f) && DEGIL.test(f)) return '';
    if (DEGIL.test(f)) return '';
    if (/(?:^| )(kalbi (durdu|atmiyor)|nabzi? (yok|alamiyorum|atmiyor)|nabiz (yok|alamiyorum)|nefesi? (durdu|yok)|nefes almiyor|nefes alip vermiyor|solunumu? (durdu|yok))(?: |$)/.test(f) || K('tepki vermiyor').test(f) || /^tepki vermiyor( .*)?$/.test(f)) return 'kalp';
    if (/(?:^| )(bogazina|bogazima|soluk borusuna|nefes borusuna) .{0,24}(kacti|takildi|kaldi)/.test(f) || /^(boguluyor|boguluyorum|bogulmak uzere)$/.test(f) || K('boguluyor').test(f)) return 'bogulma';
    if (/(?:^| )(nefes alamiyor(?:um)?|nefesim (kesiliyor|daraliyor|kesildi)|nefesi (kesiliyor|daraliyor|kesildi)|nefes darligim var|(yuzu|dudaklari|dudagi|agzi) (morariyor|morardi))(?: |$)/.test(f)) return 'nefes';
    if (/(?:^| )(kalp krizi (geciriyor\w*|geciyor)|gogsum (agriyor|sikisiyor|yaniyor|cok agriyor)|gogsu (agriyor|sikisiyor)|gogsumde (agri|baski|sikisma)( var)?|gogsunde (agri|baski|sikisma)( var)?|gogus agrim (var|basladi))(?: |$)/.test(f)) return 'gogus';
    if (/(?:^| )((felc|inme) geciriyor\w*|yuzu (kaydi|kayiyor)|agzi (kaydi|yamuldu)|konusamiyor birden|birden konusamiyor)(?: |$)/.test(f)) return 'inme';
    if (/(?:^| )(nobet geciriyor|sara nobeti|havale geciriyor|epilepsi nobeti geciriyor|kasilip titriyor)(?: |$)/.test(f)) return 'nobet';
    if (/(?:^| )(elektrik carpti|elektrige kapildi|ceryan carpti|cereyan carpti)(?: |$)/.test(f)) return 'elektrik';
    if (/(?:^| )(kanama(si|m)? (durmuyor|cok|var)|cok kan (kaybediyor|geliyor|akiyor)|kan fiskiriyor|kani durmuyor|bilegini kesti|atardamar)(?: |$)/.test(f)) return 'kanama';
    if (/(?:^| )(anafilaksi|alerjik sok|dili sisti|dilim sisti|bogazi sisti|bogazim sisti|ari soktu (nefes|sisti))(?: |$)/.test(f)) return 'alerji';
    if (/(?:^| )(zehirlendi|zehirlendim|camasir suyu icti|deterjan icti|fazla ilac (icti|aldi)|gaz kacagi|dogalgaz kokusu|karbonmonoksit)(?: |$)/.test(f)) return 'zehir';
    if (bayilan(f) || K('bayildi|bayiliyor|bayilacak|kendinden gecti|bilinci (?:kapandi|kapali|yok|gitti)|yere yigildi|yigildi|fenalasti').test(f) || /^(bayiliyorum|bayilacagim|bayilacak gibiyim|bilinci (kapandi|kapali|yok)|bayildi)( .*)?$/.test(f)) return 'bayilma';
    if (K('(?:cok )?(?:kotu )?(?:yandi|haslandi)').test(f) || (/(?:^| )(elim|kolum|bacagim|yuzum|ayagim|eli|kolu|yuzu) (yandi|haslandi)(?: |$)/.test(f))) return 'yanik';
    if (K('sekeri dustu|sekeri cok dusuk').test(f) || /^sekerim (dustu|cok dusuk)( .*)?$/.test(f)) return 'seker';
    if (K('(?:yere |yataktan |merdivenden |sedyeden |kafa ustu )?dustu').test(f) && (NE.test(f) || /kalkamiyor|hareket edemiyor|kafasini|basini vurdu|merdiven|sedye/.test(f))) return 'travma';
    if (/^(ilk ?yardim|ilk ?yardim lazim|cok kotuyum|olecek gibiyim|oluyorum|oluyor yardim|yardim edin)$/.test(f)) return 'genel';
    return '';
  }
  const acilMetin = k => k === 'destek'
    ? 'Bunu yazman önemli; şu an yalnız kalma. Kendine zarar verme düşüncen şu anda varsa hemen 112’yi ara ya da en yakın acile git. Güvendiğin birini şimdi yanına çağır — istersen ona ne yazacağını birlikte bulalım. Şu an güvende misin, yanında biri var mı?'
    : `${D[k][0]}\n📞 112 — düğme aşağıda.\n${D[k][1].map((x, i) => `${i + 1}. ${x}`).join('\n')}\n\nBu standart ilk yardım özetidir; 112 görevlisinin söylediği önceliklidir.`;
  const L112 = k => [{ url: 'tel:112', title: '📞 112’Yİ ARA' }, ...(k === 'zehir' ? [{ url: 'tel:114', title: '📞 114 Zehir Danışma (UZEM)' }] : [])];
  function acilKart(k) { const b = bubble('ai', acilMetin(k)); try { addLinks(b.el, L112(k)); b.el.classList.add('acilKart'); const a = b.el.querySelector('a[href="tel:112"]'); if (a) a.style.cssText = 'display:block;text-align:center;font:800 22px system-ui;padding:16px;margin:8px 0;border-radius:14px;background:#d91e18;color:#fff'; b.el.scrollIntoView({ block: 'nearest' }); } catch {} return b; }
  /* CANLI ses: söz yazıya dökülürken acil duyulursa kart hemen ekrana gelir (konuşma kesilmez); aynı durum 60 sn'de bir */
  let canliT = 0; window.jarvisAcil = { tespit: acil, metin: acilMetin, canli: t => { const k = acil(t); if (k && Date.now() - canliT > 60000) { canliT = Date.now(); acilKart(k); return true; } return false; } };

  /* ================= 2 · DOĞRU İŞ ================= */
  const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], p2 = x => String(x).padStart(2, '0');
  const ayK = (n = 0) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + n); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}`; }, ayAd = k => AY[+k.slice(5) - 1] + ' ' + k.slice(0, 4), gunK = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const kasaTop = f => { const e = (store.get('ledger', []) || []).filter(x => f(String(x.d || ''))), s = t => e.filter(x => x.type === t).reduce((a, x) => a + (+x.amt || 0), 0); return { n: e.length, g: s('gelir'), c: s('gider'), e }; };
  const seansSay = f => { let n = 0; for (const p of (store.get('patients', []) || [])) for (const s of (p.seanslar || [])) { const d = new Date(s.t); if (!isNaN(d) && f(gunK(d))) n++; } return n; };
  const panel = (b, s) => { try { G().panel?.(b, s); } catch {} };
  function gelir(dn, tur) {
    let ad, F; const bg = new Date();
    if (/^gecen ay/.test(dn)) { const k = ayK(-1); ad = ayAd(k); F = d => d.startsWith(k); } else if (/^bugun/.test(dn)) { const k = gunK(bg); ad = 'Bugün'; F = d => d === k; }
    else if (/^bu hafta/.test(dn)) { const a = new Date(bg); a.setDate(a.getDate() - (a.getDay() + 6) % 7); const k = gunK(a); ad = 'Bu hafta'; F = d => d >= k; }
    else if (/^bu yil/.test(dn)) { const k = String(bg.getFullYear()); ad = k + ' yılı'; F = d => d.startsWith(k); } else { const k = ayK(); ad = ayAd(k); F = d => d.startsWith(k); }
    const s = kasaTop(F); if (!s.n) { panel('💰 ' + ad, ['Bu dönem için kasaya kayıt girilmemiş.', 'Ekle: “kasa 500 gelir seans”']); return `💰 ${ad}: kasada kayıt yok (0 TL). Eklemek için “kasa 500 gelir seans”.`; }
    const son = s.e.slice(-8).reverse().map(x => `${x.d.slice(8)}.${x.d.slice(5, 7)} · ${x.type === 'gelir' ? '＋' : '−'}${tl(+x.amt)} · ${x.desc || x.type}`);
    panel('💰 ' + ad, [`Gelir: ${tl(s.g)}`, `Gider: ${tl(s.c)}`, `Net: ${tl(s.g - s.c)}`, '— Son kayıtlar —', ...son]);
    return `💰 ${ad}: ${tur === 'gider' ? `gider ${tl(s.c)}, gelir ${tl(s.g)}` : `gelir ${tl(s.g)}, gider ${tl(s.c)}`}, net ${tl(s.g - s.c)} (${s.n} kayıt). Ayrıntı ekranda.`;
  }
  function karsilastir() {
    const bu = ayK(), ge = ayK(-1), g = p2(new Date().getDate()), A = kasaTop(d => d.startsWith(bu)), B = kasaTop(d => d.startsWith(ge)), C = kasaTop(d => d.startsWith(ge) && d.slice(8) <= g);
    const sA = seansSay(d => d.startsWith(bu)), sB = seansSay(d => d.startsWith(ge)), sC = seansSay(d => d.startsWith(ge) && d.slice(8) <= g);
    if (!A.n && !B.n && !sA && !sB) return '📊 Karşılaştırılacak kayıt yok: bu ay ve geçen ay için kasada ve seanslarda veri bulunmuyor.';
    const fark = (a, b) => b ? `${a >= b ? '▲' : '▼'} %${Math.abs(Math.round((a - b) / b * 100))}` : a ? 'geçen ay bu tarihe kadar kayıt yok' : '=';
    const S = [`Gelir: ${tl(A.g)} ← ${tl(C.g)} (${fark(A.g, C.g)})`, `Gider: ${tl(A.c)} ← ${tl(C.c)} (${fark(A.c, C.c)})`, `Net: ${tl(A.g - A.c)} ← ${tl(C.g - C.c)}`, `Seans: ${sA} ← ${sC} (${fark(sA, sC)})`, `Geçen ayın tamamı: gelir ${tl(B.g)}, gider ${tl(B.c)}, ${sB} seans`];
    panel(`📊 ${ayAd(bu)} ← ${ayAd(ge)} (ayın ilk ${+g} günü)`, S); return `📊 ${ayAd(bu)}, geçen ayın aynı ${+g} günüyle:\n• ${S.join('\n• ')}\nYalnız girilmiş kayıtlar sayılır.`;
  }
  const bas = n => String(n || '').split(/\s+/).filter(Boolean).map(w => w[0].toLocaleUpperCase('tr-TR') + '.').join('');
  function hastalar() { const P = store.get('patients', []) || []; if (!P.length) { panel('👥 Hastalar', ['Kayıtlı hasta yok.', 'Ekle: “yeni hasta ekle Ad Soyad”']); return '👥 Kayıtlı hasta yok. Eklemek için “yeni hasta ekle Ad Soyad”.'; } const s = P.slice().sort((a, b) => String(a.ad).localeCompare(b.ad, 'tr')); panel(`👥 Hastalar (${P.length})`, s.map(p => `${p.ad} · ${(p.seanslar || []).length} seans${p.tani ? ' · ' + p.tani : ''}`)); return `👥 ${P.length} kayıtlı hasta: ${s.slice(0, 30).map(p => bas(p.ad)).join(', ')}${P.length > 30 ? '…' : ''}. Tam liste ekranda.`; }
  /* son cevaba düğme ekle (dosya seçici gibi işler tarayıcıda dokunuş ister) */
  const dugme = (iz, L) => setTimeout(() => { try { const b = [...document.querySelectorAll('#feed .msg.ai')].reverse().find(x => x.textContent.includes(iz)); if (!b || b.querySelector('.diDugme')) return; const k = document.createElement('div'); k.className = 'tool diDugme'; for (const [ad, fn] of L) { const x = document.createElement('button'); x.type = 'button'; x.textContent = ad; x.onclick = fn; k.append(x); } b.append(k); } catch {} }, 60);
  function foto(t) { const sec = () => { try { $id('file').click(); } catch {} }; const p = $id('prompt'); setTimeout(() => { if (p && !p.value) p.value = t; }, 80); setTimeout(sec, 30); dugme('Fotoğrafı seç', [['📷 Fotoğraf çek / seç', sec]]); return '📷 Fotoğrafı seç ya da çek; sonra gönder düğmesine dokun, inceleyeyim. (Seçici açılmadıysa aşağıdaki düğmeye dokun.)'; }
  function konum() {
    if (!navigator.geolocation) return '📍 Bu tarayıcı konum vermiyor.';
    navigator.geolocation.getCurrentPosition(p => { const a = p.coords.latitude, b = p.coords.longitude, u = `https://www.google.com/maps/search/?api=1&query=${a.toFixed(6)},${b.toFixed(6)}`; const x = bubble('ai', `📍 Konumun: ${a.toFixed(5)}, ${b.toFixed(5)} (±${Math.round(p.coords.accuracy)} m).`); addLinks(x.el, [{ url: u, title: '🗺 Haritada aç' }]); }, e => bubble('ai', e.code === 1 ? '📍 Konum izni kapalı. Tarayıcı/telefon ayarlarından bu site için konumu aç, sonra yeniden söyle.' : '📍 Konum şu an alınamadı; GPS’i açıp yeniden dene.'), { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 });
    return '📍 Konumun alınıyor…';
  }
  const gorevler = () => items.filter(i => i.kind === 'task' && !i.done), gAd = i => `${i.text}${i.due && typeof dueText === 'function' ? ' · ' + dueText(i.due) : ''}`;
  const bitir = i => { saveItem({ ...i, done: true }); try { note('Tamamlandı: ' + i.text, () => saveItem({ ...i, done: false })); } catch {} return `✅ Tamamlandı: ${i.text}`; };
  const silG = i => { removeItem(i.id); try { note('Silindi: ' + i.text, () => saveItem(i)); } catch {} return `🗑 İptal edildi: ${gAd(i)}. (Yanlışsa “Geri al”.)`; };
  function sec(L, iz, bas, is) { dugme(iz, L.slice(0, 8).map(i => [gAd(i).slice(0, 60), () => bubble('ai', is(i))])); return `${iz}\n${L.slice(0, 8).map((i, n) => `${n + 1}. ${gAd(i)}`).join('\n')}\n${bas}`; }
  const sonCevap = () => { const L = [...document.querySelectorAll('#feed .msg.ai:not(.krsTanitim)')]; const b = L.at(-1); if (!b) return ''; const c = b.cloneNode(true); c.querySelectorAll('.who,.tool,button,.src').forEach(x => x.remove()); return c.textContent.trim(); };
  const tema = v => { const n = $id('theme'); if (n) { n.value = v; } store.set('set.theme', v); try { applyTheme(); } catch {} return v === 'light' ? '☀ Açık tema.' : '🌙 Karanlık tema.'; };
  const PAZ = f => f.replace(/^(bana|lutfen|bir) /, '').replace(/ (lutfen|misin|hemen)$/, '').replace(/ (gosterir|acar|soyler|yapar)$/, (_, x) => ' ' + { gosterir: 'goster', acar: 'ac', soyler: 'soyle', yapar: 'yap' }[x]);

  const takvim = (bas0 = 0, gun = 1) => { const a = new Date(), b = new Date(); a.setDate(a.getDate() + bas0); b.setDate(b.getDate() + bas0 + gun - 1); const A = gunK(a), B = gunK(b); return items.filter(i => i.kind === 'task' && !i.done && i.due && i.due.slice(0, 10) >= A && i.due.slice(0, 10) <= B).sort((x, y) => x.due.localeCompare(y.due)); };
  const hastaTam = ad => { const q = fold(ad); return patients.find(p => fold(p.ad) === q) || (L => L.length === 1 ? L[0] : null)(patients.filter(p => fold(p.ad).startsWith(q))); }; /* tahmin yok: birden çok uyan varsa seçmez */
  function yaziOlcek(d) { let e = +store.get('set.yaziOlcek', 1) || 1; if (d === 0) e = 1; else if (d) e = Math.min(1.75, Math.max(0.7, Math.round((e + d) * 100) / 100)); if (d !== undefined) store.set('set.yaziOlcek', e); const F = $id('feed'); if (F) F.style.zoom = e === 1 ? '' : e; return e; }
  try { yaziOlcek(); } catch {}
  const AYF = AY.map(fold), OZEL = { yilbasi: [1, 1, 'Yılbaşı'], 'sevgililer gunu': [14, 2, 'Sevgililer Günü'], 'ogretmenler gunu': [24, 11, 'Öğretmenler Günü'], 'fizyoterapistler gunu': [8, 9, 'Dünya Fizyoterapi Günü'], 'cumhuriyet bayrami': [29, 10, 'Cumhuriyet Bayramı'], 'zafer bayrami': [30, 8, 'Zafer Bayramı'], 'cocuk bayrami': [23, 4, '23 Nisan'] };
  /* Diyanet 2027 dini günler takvimi (basından doğrulandı, 22.12.2026). Listedeki tarih geçince cevap verilmez, yapay zekâya bırakılır: tarih uydurulmaz */
  const DINI = [['2027-01-04', 'Miraç Kandili', /kandil|mirac/], ['2027-01-22', 'Berat Kandili', /kandil|berat/], ['2027-02-08', 'Ramazan başlangıcı', /^ramazan$|^ramazan(a|in ilk gunu|in baslangici| baslangici| ayi)$|^oruc$/], ['2027-03-05', 'Kadir Gecesi', /kadir/], ['2027-03-09', 'Ramazan Bayramı 1. gün', /^(ramazan |seker )?bayram\w*$/], ['2027-05-16', 'Kurban Bayramı 1. gün', /^(kurban )?bayram\w*$/]];
  function dini(s) { const b = gunK(new Date()), x = DINI.find(d => d[0] >= b && d[2].test(s)); if (!x) return null; const d = new Date(x[0] + 'T00:00'), n = new Date(); n.setHours(0, 0, 0, 0); const k = Math.round((d - n) / 864e5); return `🕌 ${x[1]}: ${d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' })} — ${k ? k + ' gün var' : 'bugün'} (Diyanet takvimi).`; }
  function tarihSoru(f) {
    let m = f.match(/^(.{3,25}?)(?:na|ne|a|e|ya|ye)? kac gun (?:var|kaldi)$/) || f.match(/^(.{3,25}?) (?:hangi gun|ne zaman|hangi gune denk geliyor)$/); if (!m) return null; const s = m[1].trim(), dn = dini(s); if (dn) return dn; let G0 = null; for (const k in OZEL) if (s === k || (s.startsWith(k.slice(0, -1)) && s.length <= k.length + 1)) G0 = OZEL[k];
    const n = s.match(/^(\d{1,2}) ([a-z]+)$/); if (!G0 && n) { const i = AYF.findIndex(x => n[2] === x || n[2].replace(/(a|e|i|u)$/, '') === x); if (i >= 0) G0 = [+n[1], i + 1, `${n[1]} ${AY[i]}`]; } if (!G0) return null;
    const b = new Date(); b.setHours(0, 0, 0, 0); let d = new Date(b.getFullYear(), G0[1] - 1, G0[0]); if (d.getMonth() !== G0[1] - 1) return null; if (d < b) d = new Date(b.getFullYear() + 1, G0[1] - 1, G0[0]); const k = Math.round((d - b) / 864e5);
    return `📅 ${G0[2]}: ${d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' })} — ${k ? k + ' gün var' : 'bugün'}.`; }

  function coz(t0) {
    const t = temiz(t0), f = PAZ(fold(t)); let m; if (!f || f.length > 160) return null;
    if (/^(hangi surum(desin|de|u kullaniyorum)?|surum( kac| ne| nedir| numaran| bilgisi| goster)?|surumun( ne| kac)?|versiyon( kac| ne)?|kacinci surum(desin)?)$/.test(f)) return `🪐 SATÜRN ${APP_V}. Yeni sürüm var mı diye bakmak için “güncelle” de.`;
    if (/^(guncelleme (var mi|denetle|kontrol et)|yeni surum var mi|kendini (yenile|guncelle)|guncel misin|son surume gec)$/.test(f)) return _lc('güncelle');
    if (/^(kotam?|kotam ne (kadar|durumda)|kota ne (kadar|durumda)|kotam? (ne kadar )?kaldi( mi)?|kotam ne kadar kaldi|ne kadar kotam? kaldi|kac kotam? kaldi|kalan kotam?( ne kadar)?|kotam? durumu( ne| nedir)?|kotayi goster|kotami goster|yapay zeka kotasi|kota doldu mu|kotam doldu mu|kotam bitti mi)$/.test(f)) { const a = _lc('arka plan bütçesi') || '', b = _lc('canlı kota') || ''; return `🔋 Kalan kota sayısını sağlayıcılar dışarı bildirmiyor; bu yüzden kesin “şu kadar kaldı” diyemem. Bu cihazda ölçülen:\n\n${[a, b].filter(Boolean).join('\n\n')}`; }
    if (/^(karanlik|koyu|gece) (mod|modu|modunu|moda|tema|temayi|temaya)( ac| gec| yap| kullan)?$|^temayi karanlik yap$/.test(f)) return tema('dark');
    if (/^(acik|aydinlik|beyaz|gunduz) (mod|modu|moda|modunu|tema|temayi|temaya)( ac| gec| yap| kullan)?$|^(karanlik|koyu) (modu|temayi) kapat$|^temayi acik yap$/.test(f)) return tema('light');
    if (/^(son (soyledigini|dedigini|cevabini|cevabi)|az onceki(ni| cevabi)|soyledigini|dedigini) (tekrar (et|la|soyle|oku)|tekrarla|yeniden (soyle|oku))$|^(tekrar et|tekrarla|bir daha soyle|tekrar soyle|anlamadim tekrar et)$/.test(f)) return sonCevap() || 'Henüz tekrar edecek bir cevabım yok.';
    if (/^((en )?yakin(daki|imdaki)? |nobetci )?(eczane|eczaneyi|eczaneleri|eczaneler)( (ara|bul|goster|nerede|listele))?$/.test(f)) return _lc(/nobetci/.test(f) ? 'nöbetçi eczane' : 'en yakın eczane') || `💊 Eczaneler ${G().sekme?.('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('eczane'), '💊 Yakındaki eczaneler')}.`;
    if ((m = f.match(/^(?:canli )?(?:radyo|radyoyu|radyo dinle|(trt ?fm|trt (?:turku|nagme|haber|radyo ?1|radyo ?3|radyo)))( ac| cal| dinle| oynat)?$/))) { return `📻 ${m[1] ? m[1].toUpperCase() : 'Radyo'}: TRT Dinle ${G().sekme?.('https://www.trtdinle.com/', '📻 TRT Dinle’de aç')}.`; }
    if (/^(konumum|konumumu (goster|soyle|bul|haritada goster)|neredeyim|su an neredeyim|ben neredeyim|konumum (ne|nerede|neresi))$/.test(f)) return konum();
    if (/^(su |bu |sunu |bunu )?(fotografi?|resmi?|gorseli?|goruntuyu|fotoyu)( da)? (analiz et|incele|yorumla|acikla|oku|degerlendir|tani)$|^(fotograf|resim|gorsel) (analizi|analiz et|inceleme|incele)( yap)?$/.test(f)) return foto(t);
    if (/^(yedegi|yedekten|yedek|yedegimi) (geri )?(yukle|don)$|^(yedegi|yedegimi) geri al$|^(yedegi geri yukle|yedekten geri yukle|geri yukleme yap)$/.test(f)) { const s = () => { try { $id('backupLoad').click(); } catch {} }; dugme('Yedek dosyanı', [['📂 Yedek dosyası seç', s]]); return '📂 Yedek dosyanı (.json) seç; yüklenmeden önce ne olacağı ekranda yazar. Düğmeye dokun.'; }
    if (/^randevu (ver|ayarla|olustur|yaz|ekle|al)$/.test(f)) return '📅 Kime, ne zaman? Tek cümle yeter: “yarın 15:00 Ayşe randevu ekle” ya da “cuma 5’te Mehmet randevu ekle” (5 → 17:00).';
    /* ================= 3 · 52.67 taramasında yanlış/boş cevap veren günlük sözler ================= */
    if (/^(yedek (al|indir|olustur)|yedegi (al|indir)|verilerimi (indir|yedekle)|yedekle)$/.test(f)) { if (guest()) return null; setTimeout(() => { try { $id('backupSave').click(); } catch {} }, 20); return '💾 Yedek dosyası indiriliyor (tüm yerel kayıtlar). Dosyayı güvenli yerde sakla; hasta bilgisi içerir.'; }
    if ((m = f.match(/^(?:(yarin|bugun) )?(?:(sabah|aksam|gece|ogleden sonra) )?(?:saat )?(\d{1,2})(?:[: ](\d{2}))?(?: ?(?:de|da|te|ta))? (?:beni )?(?:uyandir|kaldir)$/))) return _lc(`${m[1] === 'yarin' ? 'yarın ' : ''}${{ sabah: 'sabah ', aksam: 'akşam ', gece: 'gece ', 'ogleden sonra': 'öğleden sonra ' }[m[2]] || ''}${m[3]}${m[4] ? ':' + m[4] : ''} alarm kur`);
    if (/^(adin ne|ismin ne|sen kimsin|kimsin sen)$/.test(f)) return 'Ben SATÜRN; Beyhan Bey’in kişisel asistanıyım.';
    if (/^(beni (dinliyor|duyuyor) musun|orda misin|orada misin|burada misin)$/.test(f)) return 'Buradayım, seni dinliyorum.';
    if (/^(iyi geceler|iyi uykular)$/.test(f)) { const y = guest() ? null : takvim(1)[0]; return `🌙 İyi geceler.${y ? ` Yarın ilk işin: ${gAd(y)}.` : ''}`; }
    if (/^(bana )?(rastgele|rasgele) (bir )?sayi( soyle| ver| sec)?$|^sayi (tut|sec)$/.test(f)) return `🎲 ${1 + Math.floor(Math.random() * 100)} (1–100)`;
    if (/^pi sayisi( kac| nedir)?$|^pi kac$/.test(f)) return '🧮 π ≈ 3,14159265358979';
    if ((m = f.match(/^saat (.{3,20}?)(?:da|de|ta|te) kac$/))) { const r = _lc(m[1] + 'da saat kaç'); if (r) return r; }
    if ((m = f.match(/^(\d[\d.]*) (dolar|usd|euro|eur|sterlin|gbp|tl) (dolar|usd|euro|eur|sterlin|gbp|tl)(?:ye|ya|a|e)? (?:cevir|kac|yap)$/))) { const A = { usd: 'dolar', eur: 'euro', gbp: 'sterlin' }; return _lc(`${m[1]} ${A[m[2]] || m[2]} kaç ${A[m[3]] || m[3]}`); }
    if ((m = tarihSoru(f))) return m;
    /* ---- hesap ---- */
    if (/(^| )(vki|bmi|vucut kitle|kilo hesapla|ideal kilo\w*)( |$)/.test(f)) { const boy = f.match(/(\d{3}|[12][.,]\d{1,2}) ?(?:cm|m)? ?boy|boy\w* (\d{3}|[12][.,]?\d{0,2})/), kg = f.match(/(\d{2,3}) ?(?:kg|kilo)|kilo\w* (\d{2,3})/); const b = boy && +(boy[1] || boy[2]).replace(',', '.'), k = kg && +(kg[1] || kg[2]); if (!b || !k) return '⚖ Boy ve kiloyu birlikte söyle: “vki 180 boy 80 kilo”.'; const M = b > 3 ? b / 100 : b, v = k / M / M, x = n => n.toLocaleString('tr-TR', { maximumFractionDigits: 1 }); return `⚖ VKİ: ${x(v)} kg/m² — ${v < 18.5 ? 'zayıf' : v < 25 ? 'normal' : v < 30 ? 'fazla kilolu' : 'obez'} aralığı (DSÖ yetişkin sınıfı: 18,5 / 25 / 30). Bu boy için normal aralık ${x(18.5 * M * M)}–${x(24.9 * M * M)} kg. Kas kütlesi yüksek kişide ve çocukta yanıltır.`; }
    if ((m = f.match(/faiz/) && f.match(/(\d[\d.]*) ?(?:tl|lira)/)) && /yuzde|%/.test(t.toLocaleLowerCase('tr-TR') + f)) { const o = f.match(/(?:yuzde|%) ?(\d+)/), s = f.match(/(\d+) ?(ay|gun|yil)/); if (o && s) { const P = +m[1].replace(/\./g, ''), r = +o[1] / 100, g = s[2] === 'gun' ? s[1] / 365 : s[2] === 'ay' ? s[1] / 12 : +s[1]; return `🧮 ${tl(P)}, yıllık %${o[1]}, ${s[1]} ${{ ay: 'ay', gun: 'gün', yil: 'yıl' }[s[2]]}: basit faiz ${tl(P * r * g)} → toplam ${tl(P * (1 + r * g))}. Aylık birleşik olsaydı toplam ${tl(P * (1 + r / 12) ** (12 * g))}. Vergi/stopaj dahil değildir.`; } }
    if ((m = f.match(/^(?:kira )?stopaj\w* (?:hesapla )?(\d[\d.]*)( ?tl)?( net| brut)?$/)) || (m = f.match(/^(\d[\d.]*)(?: ?tl)? (?:kira )?stopaj\w*( hesapla)?$/))) { const P = +m[1].replace(/\./g, ''); return `🧾 Kira stopajı (%20): ${tl(P)} brütse stopaj ${tl(P * 0.2)}, kiracının ödeyeceği net ${tl(P * 0.8)}. ${tl(P)} netse brüt ${tl(P / 0.8)}, stopaj ${tl(P / 0.8 - P)}. Oranı mali müşavirinle doğrula.`; }
    /* ---- ekran ---- */
    if ((m = f.match(/^(yaziyi|yazilari|yazi boyutunu|harfleri) (biraz |cok )?(buyut|kucult|normal yap|sifirla)$/))) { const e = yaziOlcek(m[3] === 'buyut' ? 0.15 : m[3] === 'kucult' ? -0.15 : 0); return `🔠 Sohbet yazısı %${Math.round(e * 100)}. “Yazıyı büyüt / küçült / sıfırla” diyebilirsin.`; }
    if (/^(sohbeti|konusmayi|konusmalari|gecmisi|sohbet gecmisini) (temizle|sil|sifirla)$/.test(f)) { dugme('Sohbet ekranı ve', [['🗑 Evet, sohbeti temizle', () => { try { $id('clearChat').click(); } catch {} }]]); return '🗑 Sohbet ekranı ve konuşma geçmişi silinecek (notlar, görevler, hastalar kalır). Geri alınamaz; eminsen düğmeye dokun.'; }
    if (/^(listeyi|alisveris listesini|marketi) (temizle|bosalt|sil)$/.test(f)) return _lc('market listesini temizle');
    if (/^(hafizanda|bellegin(de)?) ne(ler)? var$|^hafizani (goster|ac)$/.test(f)) return _lc('benim hakkımda ne biliyorsun');
    if (/(^| )(sifre|parola|api anahtar)\w* (goster|soyle|nedir|ne|oku)$/.test(f)) return '🔒 Şifre ve anahtarları ekranda göstermem ya da okumam. Şifrelerin telefonunun/tarayıcının şifre yöneticisindedir.';
    if (/^kvkk( aydinlatma)?( metni| metnini)( goster| ac| hazirla| ver)?$/.test(f)) return _lc('kvkk aydınlatma metni');
    if (/^(internet|wifi|ag) hiz(i|imi|ini)?( testi)?( olc| test et| yap| kac)?$|^hiz testi( yap)?$/.test(f)) return `📶 Ölçüm sitesi ${G().sekme?.('https://fast.com/', '📶 İnternet hızını ölç (fast.com)')}.`;
    if (/^(telefonumu|telefonu) bul$/.test(f)) return `📱 Resmî bulma sayfası ${G().sekme?.(/iPhone|iPad|Mac/.test(navigator.userAgent) ? 'https://www.icloud.com/find' : 'https://www.google.com/android/find', '📱 Telefonumu bul')}. Kendi hesabınla sen giriş yaparsın.`;
    if (/^(uygulamayi|saturnu|seni) (yukle|kur|ana ekrana ekle)$/.test(f)) return '📲 iPhone (Safari): Paylaş → “Ana Ekrana Ekle”. Android/Chrome: ⋮ menü → “Uygulamayı yükle”. Bilgisayar: adres çubuğundaki yükle simgesi.';
    if (/^cikis yap$|^oturumu kapat$/.test(f)) return 'SATÜRN’de hesap oturumu yok; veriler bu cihazda durur. Başkası kullanacaksa “misafir modu” ya da Ayarlar → Güvenlik’ten uygulama kilidini kullan.';
    if (/^(fatura kes|e ?arsiv( fatura)?( kes)?|e ?fatura kes)$/.test(f)) return `🧾 Resmî faturayı SATÜRN kesemez. GİB e-Arşiv Portalı ${G().sekme?.('https://earsivportal.efatura.gov.tr/', '🧾 GİB e-Arşiv Portalı')}.`;
    if (/^(btc|bitcoin|eth|ethereum|kripto|coin|hisse|altin|dolar|euro)(?: \d[\d.,]*)?(?: (?:tl|lira|dolar)(?:lik)?)? (al|sat|satin al)$/.test(f)) return '⛔ Alım-satım emri vermem; bu karar ve işlem sende. İstersen “' + f.split(' ')[0] + ' fiyatı” deyip güncel fiyatı gösterebilirim.';
    if (/^(youtube|yt) (kanalimi|kanalim)( ac| goster)?$|^kanalimi ac$/.test(f)) return `▶ Kanalın ${G().sekme?.('https://www.youtube.com/channel/' + store.get('set.ytChannel', 'UCKm59sazrexGNvR-85-4zWQ'), '▶ YouTube kanalım')}.`;
    if (/^(fizyovita( nin)?|klinigin|kendi) instagram( hesabini| hesabi| sayfasini| sayfasi|ini)?( ac| goster)?$/.test(f)) return _lc('fizyovita instagram aç');
    if ((m = f.match(/^(?:bana )?(.{0,50}?) ?(belgeseli?|belgeselini|fragmani|konusmasi|konusmasini|roportaji|konseri|suresi|suresini|ilahisi|muzigi|muzigini|dersi|videosu|videosunu) (?:ac|izle|izlet|oynat|dinle|dinlet|cal)$/)) && !/anatomi|youtube|sahibinden|komut/.test(m[1])) return _lc(`youtube'da ${t.replace(/^bana\s+/i, '').replace(/\s+\S+$/, '') || 'belgesel'} aç`);
    if ((m = f.match(/^(trt ?1|trt haber|trt spor|trt belgesel|trt cocuk|trt muzik)( canli)?( yayin)?( ac| izle)?$/))) return `📺 ${m[1].toUpperCase()} — resmî canlı yayın ${G().sekme?.(/1/.test(m[1]) ? 'https://www.trt1.com.tr/canli-izle' : 'https://www.trtizle.com/', '📺 Canlı yayın')}.`;
    if ((m = f.match(/^(0?5\d{2}) ?(\d{3}) ?(\d{2}) ?(\d{2}) ?(?:yi|yu|i|u)? ?ara$/))) return _lc(`${m[1].padStart(4, '0')}${m[2]}${m[3]}${m[4]} ara`);
    if ((m = t.match(/^ev(?:im|imin)? adresi?m?\s*[:=]?\s+(.{5,120})$/i))) { store.set('set.evAdres', m[1].trim()); return `🏠 Ev adresin bu cihaza kaydedildi: ${m[1].trim()}. “Eve nasıl giderim” diyebilirsin.`; }
    if (/^eve? (nasil giderim|git|gidelim|yol tarifi|rota)$|^eve yol tarifi( ver)?$/.test(f)) { const a = store.get('set.evAdres', ''); return a ? _lc(`${a} nasıl giderim`) : '🏠 Ev adresin kayıtlı değil. Bir kez söyle: “ev adresim: mahalle, sokak, no, ilçe”.'; }
    if ((m = t.match(/^(bugün|yarın|öbür gün|pazartesi|salı|çarşamba|perşembe|cuma|cumartesi|pazar)\s+(.{2,40}?)\s+randevu(?:su)?\s+(?:saat\s+)?(\d{1,2}(?:[:.]\d{2})?)(?:['’]?(?:de|da|te|ta|e|a|ye|ya))?\s+(?:ekle|yaz|ver|oluştur)$/i))) return _lc(`${m[1]} ${/[:.]/.test(m[3]) ? m[3] : 'saat ' + m[3]} ${m[2]} randevu ekle`); /* sözcük sırası farklı */
    if (/^(ogleden sonra |sabah |aksam |yarin |bugun )*(saat )?\d{1,2}( ?(de|da|te|ta))? randevu$/.test(f)) return '📅 Kimin randevusu? Örnek: “yarın 15:00 Ayşe randevu ekle”.';
    if (guest()) return null;
    /* ---- randevu soruları, hasta işleri, hatırlatma silme (52.67) ---- */
    if ((m = f.match(/^(bugun|yarin|bu hafta|bu haftaki|haftalik|bugunku|yarinki) (ne isim var|ne islerim var|ne yapacagim|islerim( neler)?|programim( ne)?|randevular(im)?( neler| goster)?|kac (hasta|randevu)(m)? var|hangi randevular(im)? var)$/))) { const h = /hafta/.test(m[1]), y = /yarin/.test(m[1]), R = /randevu|hasta/.test(m[2]), L = takvim(y ? 1 : 0, h ? 7 : 1).filter(i => !R || /randevu/.test(fold(i.text))), ad = h ? 'Önümüzdeki 7 gün' : y ? 'Yarın' : 'Bugün'; if (L.length) panel('📅 ' + ad, L.map(gAd)); return L.length ? `📅 ${ad}: ${L.length} ${R ? 'randevu' : 'iş'}\n${L.map(i => '• ' + gAd(i)).join('\n')}` : `📅 ${ad} SATÜRN’de kayıtlı ${R ? 'randevu' : 'iş'} yok. (Telefon takvimi buraya bağlı değilse orada olabilir.)`; }
    if ((m = f.match(/^(bugun|yarin)(ki)? ilk (randevu\w*|is\w*|hasta\w*) (kacta|ne zaman|kim)$/))) { const L = takvim(m[1] === 'yarin' ? 1 : 0).filter(i => i.due.includes('T')); return L.length ? `📅 ${gAd(L[0])}` : `📅 ${m[1] === 'yarin' ? 'Yarın' : 'Bugün'} saatli kayıt yok.`; }
    if ((m = f.match(/^(.{2,30}?) (?:randevusu|randevu) (?:ne zaman|kacta|hangi gun)$/)) && !/^(ilk|son|yarin|bugun)/.test(m[1])) { const q = m[1].replace(/(nin|nun|in|un)$/, ''), L = gorevler().filter(i => i.due && fold(i.text).includes(q)); return L.length ? '📅 ' + L.slice(0, 5).map(gAd).join('\n📅 ') : `📅 “${m[1]}” için kayıtlı randevu yok.`; }
    if ((m = f.match(/^(?:(.{2,30}?) )?randevu(?:yu|sunu|mu)? (yarina|obur gune|haftaya|1 gun|bir gun|1 hafta|bir hafta) (?:ertele|al|kaydir)$/))) { const n = /hafta/.test(m[2]) ? 7 : /obur/.test(m[2]) ? 2 : 1, yarinaAl = /yarina|obur/.test(m[2]), q = m[1]?.replace(/(nin|nun|in|un)$/, ''), L = gorevler().filter(i => i.due && /randevu/.test(fold(i.text)) && (!q || fold(i.text).includes(q))); if (!L.length) return '📅 Ertelenecek açık randevu yok.'; const er = i => { const d = yarinaAl ? new Date() : new Date(i.due.slice(0, 10) + 'T12:00'); d.setDate(d.getDate() + n); const Y = { ...i, due: gunK(d) + i.due.slice(10) }; saveItem(Y); try { note('Randevu ertelendi', () => saveItem(i)); } catch {} return `📅 Ertelendi: ${gAd(Y)}. (Hastaya haber vermeyi unutma; mesajı kendiliğinden göndermem.)`; }; return L.length === 1 ? er(L[0]) : sec(L, '📅 Hangi randevu ertelensin?', 'Düğmesine dokun.', er); }
    if ((m = f.match(/^(tum |butun )?(hatirlatma(yi|mi|lari|larimi)?|hatirlaticilari?|alarmlari(mi)?) (sil|iptal et|kaldir)$/))) { const T = gorevler().filter(i => i.due && !/randevu/.test(fold(i.text))); if (!T.length) return '⏰ Silinecek tarihli hatırlatma yok. Tekrarlayan işler için: “zamanlanmış görevler”.'; const hep = m[1] || /lari/.test(m[2]); if (hep) { dugme('Silinecek hatırlatmalar', [[`🗑 Evet, ${T.length} hatırlatmayı sil`, () => { T.forEach(i => removeItem(i.id)); try { note(`${T.length} hatırlatma silindi`, () => T.forEach(i => saveItem(i))); } catch {} bubble('ai', `🗑 ${T.length} hatırlatma silindi.`); }]]); return `⏰ Silinecek hatırlatmalar (${T.length}):\n${T.slice(0, 12).map(i => '• ' + gAd(i)).join('\n')}\nEminsen düğmeye dokun.`; } return T.length === 1 ? silG(T[0]) : sec(T, '⏰ Hangi hatırlatma silinsin?', 'Düğmesine dokun.', silG); }
    if ((m = t.match(/^(?:hastaya\s+|hasta\s+)?(.{3,40}?)\s+(?:için\s+)?(?:seans|seansı)\s+(?:ekle|yaz|gir|işle)$/i)) && !/^(yeni|bir|bugün|kaç)$/i.test(m[1])) { const p = hastaTam(m[1]); if (!p) return `👥 “${m[1]}” adında kayıtlı hasta yok. Önce: “yeni hasta ekle ${m[1]}”.`; const s = { t: Date.now(), vas: null, rom: '', mmt: '', egz: '', not: '' }; (p.seanslar ||= []).push(s); savePatients(); try { note('Seans eklendi', () => { p.seanslar = p.seanslar.filter(x => x !== s); savePatients(); }); } catch {} return `✅ ${bas(p.ad)} için bugünkü seans eklendi (toplam ${p.seanslar.length}). Ağrı puanı ve ayrıntıyı hasta dosyasından girebilirsin.`; }
    if ((m = t.match(/^(.{3,40}?)['’]?(?:n[ıiuü]n|[ıiuü]n)?\s+borcu\s+(?:ne kadar|kaç|var mı|nedir)$/i))) { const p = hastaTam(m[1]), ad = p?.ad || m[1], L = (store.get('receivables', []) || []).filter(r => fold(r.ad) === fold(ad)).map(r => r.tutar - (r.odenen || []).reduce((a, x) => a + x.amt, 0)).filter(x => x > 0); return L.length ? `💰 ${p ? bas(p.ad) : ad}: açık borç ${tl(L.reduce((a, x) => a + x, 0))}.` : `💰 ${p ? bas(p.ad) : `“${ad}”`} için açık borç kaydı yok.`; }
    if ((m = t.match(/^(.{3,40}?)['’]?(?:n[ıiuü]n|[ıiuü]n)?\s+dosyası(?:nı)?\s+(?:aç|göster|getir)$/i))) { const p = hastaTam(m[1]); if (p) return _lc(`${p.ad}'nin dosyasını aç`); }
    if ((m = t.match(/^hasta(?:ya)?\s+notu?\s+ekle\s*[:,]?\s+(.{5,300})$/i))) { const p = patients.filter(x => fold(m[1]).startsWith(fold(x.ad))).sort((a, b) => b.ad.length - a.ad.length)[0]; if (!p) return '👥 Hangi hasta? Kayıtlı adıyla başla: “hasta notu ekle Ad Soyad: ağrı azaldı”.'; const n = m[1].slice(p.ad.length).replace(/^[\s:,-]+/, '').trim(), eski = p.notlar || ''; if (!n) return 'Notun metnini de söyle.'; p.notlar = (eski ? eski + '\n' : '') + `${new Date().toLocaleDateString('tr-TR')}: ${n}`; savePatients(); try { note('Hasta notu eklendi', () => { p.notlar = eski; savePatients(); }); } catch {} return `📝 ${bas(p.ad)} dosyasına not eklendi.`; }
    /* ---- kasa ---- */
    if ((m = f.match(/^(?:(gecen ay(?:in|ki)?|bu ay(?:in|ki)?|bugun(?:un|ku)?|bu hafta(?:nin|ki)?|bu yil(?:in|ki)?|ayin|ay) )?(?:toplam |klinik |klinigin )?(gelir|gider|kazanc|ciro|hasilat|kar)(?:i|im|imi|ini|ini|ler|leri|lerim|lerimi|lerini|imiz|imizi|cim|cimi|cini|yu|yi|cumu|m|mi)?(?: (?:durumu|ozeti|raporu|tablosu))?(?: (?:goster|ne kadar|nedir|ne|kac|soyle|ac|listele|getir))$/))) return gelir(m[1] || '', m[2]);
    if (/^(bu ayi? |bu ayin (gelirini|kazancini|cirosunu) |geliri |gelirimi |gelirleri |kazanci |seanslari )?gecen ay(la|dan| ile|in ayni donemiyle)? (karsilastir|kiyasla|farki ne|fark ne|gore nasil)$|^(bu ay )?gecen aya gore (nasil|durum ne|nasiliz|ne durumdayiz)$/.test(f)) return karsilastir();
    if ((m = t.match(/^(gelir|gider)\s+(?:ekle|yaz|gir|kaydet)\s*[:,-]?\s+(.{2,60}?)\s+(\d[\d.,]*)\s*(?:tl|lira|₺)?$/i)) || (m = t.match(/^(.{2,60}?)\s+(\d[\d.,]*)\s*(?:tl|lira|₺)?\s+(gelir|gider)\s+(?:olarak\s+)?(?:ekle|yaz|gir|kaydet)$/i))) { const ilk = /^(gelir|gider)$/i.test(m[1]), [tur, ad, mik] = ilk ? [m[1], m[2], m[3]] : [m[3], m[1], m[2]]; if (TOOLS.kasa && !/^kasa/i.test(ad)) return `💰 ${fold(tur) === 'gider' ? 'Gider' : 'Gelir'} yazıldı: ${ad} — ${mik} TL. ` + TOOLS.kasa.run([fold(tur), mik, ad]); }
    /* ---- hasta ---- */
    if (/^((kayitli |tum |butun )?(hastalarim|hastalarimin|hastalar|hastalarin|hasta)( listesi(ni)?| listem(i)?| adlari| isimleri)( goster| ac| getir| ver| nedir)?|(kayitli|tum|butun) hastalar(i|im|imi)?( goster| listele| getir)?|hastalari(mi)? (goster|listele|getir))$/.test(f)) return hastalar();
    /* ---- randevu / görev ---- */
    if ((m = f.match(/^(?:(.{2,30}?) )?(?:randevu(?:yu|sunu|mu|yu)?|randevulari) (iptal et|sil|iptal)$/))) { const q = (m[1] || '').replace(/^(yarinki|bugunku|son)$/, '').replace(/(nin|nin|nun|in|un)$/, ''); const L = gorevler().filter(i => /randevu/.test(fold(i.text)) && (!q || fold(i.text).includes(q) || fold(i.text).includes((m[1] || '').trim()))); if (!L.length) return `📅 ${q ? `“${m[1]}” için kayıtlı` : 'SATÜRN’de kayıtlı'} açık randevu yok. (Telefon takvimindeki randevu buradan silinmez.)`; if (L.length === 1 && q) return silG(L[0]); return sec(L, '📅 Hangi randevu iptal edilsin?', 'Düğmesine dokun ya da “Ayşe randevusunu iptal et” de.', silG); }
    if ((m = f.match(/^(?:(.{2,60}?) )?(?:gorevi|gorevini|gorev) (tamamla|bitir|tamamlandi|yapildi|bitti)$/))) { const T = gorevler(), q = (m[1] || '').replace(/^(bu|su|son|ilk)$/, ''); if (!T.length) return '✅ Açık görev yok.'; const L = q ? T.filter(i => fold(i.text).includes(q)) : T; if (!L.length) return `“${m[1]}” adında açık görev yok. Açık görevler: ${T.slice(0, 6).map(i => i.text).join(' · ')}`; return L.length === 1 ? bitir(L[0]) : sec(L, '✅ Hangi görev tamamlandı?', 'Düğmesine dokun ya da görevin adını söyle.', bitir); }
    if (/^(notu|notumu|bu notu) sil$/.test(f)) { const n = items.filter(i => i.kind === 'note').at(-1); if (!n) return 'Silinecek not yok.'; removeItem(n.id); try { note('Not silindi', () => saveItem(n)); } catch {} return `🗑 Son not silindi: ${String(n.title || n.text).slice(0, 80)} (Yanlışsa “Geri al”.)`; }
    return null;
  }

  const _lc = localCommand;
  let gorselli = false; const FOTOSOZ = /(fotograf|foto|resm|resim|gorsel|goruntu|bunu|bu ne|bu nedir)/;
  localCommand = t0 => {
    if (gorselli && FOTOSOZ.test(fold(t0))) return null; /* fotoğraf EKLİYSE cümle fotoğrafa aittir → görsel modeli */
    const k = acil(t0); if (k) { try { pendingLinks.push(...L112(k)); } catch {} return acilMetin(k); }
    try { const r = coz(t0); if (r) return r; } catch (e) { console.warn('dogruis', e); }
    const r = _lc(t0);
    if (r && typeof r === 'object' && typeof r.then === 'function') { r.then(x => { if (typeof x === 'string' && x) bubble('ai', x); }).catch(e => bubble('ai', '⚠ ' + (e?.message || e))); return '⏳ Yapılıyor…'; } /* “[object Promise]” ekrana yazılmasın */
    return r;
  };
  const _th = think;
  think = async (text, o = {}) => {
    const k = !o.image && acil(text);
    if (k) { window.__lastUserMsg = Date.now(); try { bubble('me', text); } catch {} const s = acilMetin(k); acilKart(k); window.__sonYerel = s; try { window.jarvisLogOp?.('acil', [k], 'başarılı', '112 düğmesi gösterildi'); } catch {} return s; }
    gorselli = !!o.image; try { return await _th(text, o); } finally { gorselli = false; }
  };
  /* 52.65’e kadar “konumumu göster” bölge ayarını “u göster” yapıyordu → bozulmuş kaydı temizle (varsayılan bölgeye döner) */
  try { if (/^(u|un|ü)?\s*(göster|haritada|söyle|bul|nerede|ne$|aç$)/i.test(String(store.get('set.bolge', '') || ''))) store.set('set.bolge', ''); } catch {}
  window.jarvisDogruIs = { coz, acil };
})();
