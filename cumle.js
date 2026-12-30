'use strict';
/* SATÜRN 55.8 — CÜMLE ÇÖZÜCÜ (cihazda, ağsız). İki iş:
 *   jarvisGunSaat(söz) → hatırlatma sözündeki gün + saat + iş. “haftaya salı 14:00”, “ayın 5’inde”, “3 gün sonra”, “8 buçukta”… Dönüş: null (saat yok) | { hata } | { at: Date, metin }
 *   jarvisDuzCumle(söz) → true: anlatma/soru cümlesi (“işe gidiyorum”, “zor mu”), komut değil. */
(() => {
  const low = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[‘`´]/g, '’').replace(/'/g, '’');
  const GUN = ['pazar', 'pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi'], AY = ['ocak', 'şubat', 'mart', 'nisan', 'mayıs', 'haziran', 'temmuz', 'ağustos', 'eylül', 'ekim', 'kasım', 'aralık'];
  const SAYI = { bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, 'on bir': 11, 'on iki': 12 }, SR = 'on bir|on iki|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on|bir';
  const n = s => SAYI[s] ?? +s, B = '(?<![\\p{L}\\p{N}])', S = '(?![\\p{L}\\p{N}])', EK = '(?:\\s?’?\\s?(?:y?[ae]|d[ae]|t[ae]))?', re = s => new RegExp(B + s + S, 'u');
  const GR = 'pazartesi|cumartesi|salı|çarşamba|perşembe|cuma|pazar', DIL = 'sabah|öğleden sonra|öğlen|öğle|akşam|gece';
  const gunBasi = (d, k) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + k);
  /* tarih kalıpları: ilk uyan alınır (“yarın pazar alışverişi”: yarın, güne baskın). f(eşleşme, şimdi) → { g: gün başı, ileri?: saat geçmişse kaç gün ekle, dil? } ya da { hata } */
  const birler = 'bir iki üç dört beş altı yedi sekiz dokuz'.split(' ');
  const onlar = 'on yirmi otuz kırk elli altmış yetmiş seksen doksan'.split(' ');
  const birim = '(?:' + birler.join('|') + ')';
  const miktar = '(?:yarım|(?:\\d+(?:[.,]\\d+)?|(?:' + onlar.join('|') + ')(?:\\s+' + birim + ')?|' + birim + '|sıfır)(?:\\s+buçuk)?)';
  // Günleri saatler için kullanılan 1–12 kalıbına göre parçalama.
  const adet = '(?:\\d{1,3}|(?:' + onlar.join('|') + ')(?:\\s+' + birim + ')?|' + birim + ')';
  const takvim = re('(?:(20\\d{2})-(\\d{1,2})-(\\d{1,2})|(\\d{1,2})([./-])(\\d{1,2})\\5(20\\d{2}))' + EK);
  const takvimGun = m => {
    const ay = Number(m[2] ?? m[6]);
    if (ay < 1 || ay > 12) return {hata:'“'+m[0].trim()+'” diye bir tarih yok.'};
    return m[1] ? tam(+m[1],+m[2]-1,+m[3],m[0]) : tam(+m[7],+m[6]-1,+m[4],m[0]);
  };
  const haftaGun = re('('+adet+')\\s+hafta\\s+(?:ve\\s+)?('+adet+')\\s+gün\\s+sonra(?:ya|sına|sı)?');
  const tekGun = re('('+adet+')\\s+(gün|hafta|ay)\\s+sonra(?:ya|sına|sı)?');
  const TARIH = [
    [takvim, takvimGun],
    [re(`(\\d{1,2})\\s+(${AY.join('|')})(?:\\s+(20\\d{2}))?(?:\\s+günü)?` + EK), (m, s) => { const a = AY.indexOf(m[2]); if (m[3]) return tam(+m[3], a, +m[1], m[0]); for (const y of [0, 1, 2, 3, 4]) { const r = tam(s.getFullYear() + y, a, +m[1], m[0]); if (!r.hata && r.g >= gunBasi(s, 0)) return { ...r, yil: true }; } return { hata: `“${m[0].trim()}” diye bir tarih yok.` }; }],
    [re('(?:bu\\s+|her\\s+)?ayın\\s+(\\d{1,2})(?:\\s?’?\\s?(?:s?[iıuü](?:n?d[ae])?|[iıuü]n[ae]))?(?:\\s+günü)?'), (m, s) => { for (let a = 0; a < 4; a++) { const r = tam(s.getFullYear(), s.getMonth() + a, +m[1], m[0]); if (!r.hata && r.g >= gunBasi(s, 0)) return { ...r, ay: true }; } return { hata: `“${m[0].trim()}” diye bir gün yok.` }; }],
    [haftaGun, (m,s) => ({g:gunBasi(s,7*deger(m[1])+deger(m[2]))})],
    [tekGun, (m, s) => { const k = deger(m[1]); if (m[2] !== 'ay') return { g: gunBasi(s, k * (m[2] === 'hafta' ? 7 : 1)) }; const son = new Date(s.getFullYear(), s.getMonth() + k + 1, 0).getDate(); return { g: new Date(s.getFullYear(), s.getMonth() + k, Math.min(s.getDate(), son)) }; }],
    [re('haftaya\\s+bugün'), (m, s) => ({ g: gunBasi(s, 7) })],
    [re('(?:öbür|ertesi)\\s+gün|yarından sonra'), (m, s) => ({ g: gunBasi(s, /ertesi/.test(m[0]) ? 1 : 2) })], [re('yarın'), (m, s) => ({ g: gunBasi(s, 1) })],
    [re('bu\\s+(akşam|gece|sabah)'), (m, s) => ({ g: gunBasi(s, 0), dil: m[1], ileri: m[1] === 'gece' ? 1 : 0, bugun: true })], [re('bugün'), (m, s) => ({ g: gunBasi(s, 0), bugun: true })],
    [re(`(?:(haftaya|gelecek hafta|önümüzdeki hafta|gelecek|önümüzdeki|bu)\\s+)?(${GR})(?:\\s+günü)?` + EK), (m, s) => { const i = GUN.indexOf(m[2]), d = s.getDay();
      if (/hafta|^gelecek/.test(m[1] || '')) return { g: gunBasi(s, ((8 - d) % 7 || 7) + (i + 6) % 7) }; /* takvim haftası pazartesi başlar (rotalar.js ile aynı) */
      const k = (i - d + 7) % 7; return /önümüzdeki/.test(m[1] || '') ? { g: gunBasi(s, k || 7) } : { g: gunBasi(s, k), ileri: 7 }; }],
    [re('(?:bu\\s+)?hafta\\s*sonu'), (m, s) => ({ g: gunBasi(s, s.getDay() === 0 ? 6 : 6 - s.getDay()), ileri: 7 })],
    [re('haftaya|gelecek hafta'), (m, s) => ({ g: gunBasi(s, 7) })]
  ];
  const tam = (y, a, g, soz) => { const d = new Date(y, a, g); return g < 1 || d.getDate() !== g ? { hata: `“${soz.trim()}” diye bir tarih yok.` } : { g: d }; };
  // Tek bir süre ifadesini tüket. “Yirmi beş”in son sözcüğünü ayrı süre sayma.
  const goreli = re('(?:(' + miktar + ')\\s*saat\\s+(?:ve\\s+)?)?(' + miktar + ')\\s*(dakika|dk|saat)\\s+(?:sonra|içinde)');
  function deger(soz) {
    if (soz === 'yarım') return 0.5;
    const a = soz.split(/\s+/), ek = a.at(-1) === 'buçuk' ? (a.pop(), 0.5) : 0;
    if (/^\d/.test(a[0])) return Number(a[0].replace(',', '.')) + ek;
    return a.reduce((sum, w) => sum + RK[w], ek);
  }
  // Tam komutu eşleştir. Sondaki “beş dakika” parçasına düşme.
  const sayacAd = '(?:bir )?(?:sayaç|sayac|zamanlayıcı|zamanlayici|geri sayım|geri sayim|alarm)(?: (?:kur|başlat|baslat|ayarla|koy|yap|aç))?';
  const sayacIsim = new RegExp('^(' + sayacAd + ') (.+)$|^(.+?) (' + sayacAd + ')$', 'u');
  // Birim sırasını, tek seferde tüketilen sayıyı ve bileşen sınırlarını doğrula.
  const parca = new RegExp('^('+miktar+') *(saat|sa|dakika|dk|saniye|sn)(?= |$)','u');
  function saniyeOku(ifade) {
    let rest = ifade.replace(/(?:lık|lik)?(?: sonra)?$/u,'').trim();
    let onceki = Infinity, toplam=0;
    while (rest) {
      if (/^(?:(?:iki|üç|dört|beş|altı|yedi|sekiz|dokuz) )?yüz /u.test(rest))
        rest=rest.replace(/^(?:(iki|üç|dört|beş|altı|yedi|sekiz|dokuz) )?yüz(?: (on|yirmi|otuz|kırk|elli|altmış|yetmiş|seksen|doksan))?(?: (bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz))?(?= (?:saat|sa|dakika|dk|saniye|sn)(?: |$))/u,(_,h,t,b)=>String(100*(RK[h]||1)+(RK[t]||0)+(RK[b]||0)));
      const m = rest.match(parca);
      if (!m) return null;
      const katsayi = {saat:3600,sa:3600,dakika:60,dk:60,saniye:1,sn:1}[m[2]];
      const n = deger(m[1]);
      if (!(katsayi < onceki) || (onceki!==Infinity && n>=60)) return null;
      toplam += n*katsayi;
      onceki = katsayi;
      rest = rest.slice(m[0].length).trim().replace(/^ve /,'');
      if (rest && !Number.isInteger(n)) return null;
    }
    const sn=Math.round(toplam);
    return Number.isSafeInteger(sn) && sn>0 && sn<=86400 && Math.abs(toplam-sn)<1e-8 ? sn : null;
  }
  window.jarvisSaniyeOku = ifade => saniyeOku(low(ifade).replace(/\s+/gu,' ').trim());
  window.jarvisSayacSuresi = t => {
    const soz = low(t).replace(/\s+/gu,' ').trim().replace(/[.!?]+$/u,'').trim()
      .replace(/^(?:hey )?(?:satürn|saturn|ayşe|ayse|jarvis)[,:]? /u,'').replace(/^lütfen | lütfen$/gu,'');
    const istek = soz.replace(/^(?:(?:bana|benim için|lütfen) ){1,3}/u,'')
      .replace(/ (?:kurar|başlatır|ayarlar|kurabilir|başlatabilir|ayarlayabilir) m[ıi]s[ıi]n(?:[ıi]z)?$/u,' kur')
      .replace(/ sonra (?:bana |beni )?(?:haber ver|uyar|söyle)$/u,' sayaç kur')
      .replace(/ (?:geri say|süre tut)$/u,' sayaç kur');
    const ad = istek.match(sayacIsim);
    if (!ad) return null;
    const ifade = ad[2] || ad[3], sn=saniyeOku(ifade);
    if (!sn) {
      // Belirsiz bir sayıyı alt katmandaki kısmi eşleşmeye bırakma.
      return /(?:saat|sa|saniye|dakika|sn|dk)(?:lık|lik)?(?: sonra)?$/u.test(ifade)
        ? {hata:'Süreyi 1 ile 86400 arasında tam saniye olacak şekilde belirt.'} : null;
    }
    const sure = sn%3600 === 0 ? sn/3600+' saat' : sn%60 === 0 ? sn/60+' dakika' : sn+' saniye';
    // Önce araç adı geliyorsa köşedeki zamanlayıcı yolunu koru.
    const text = sure+' '+(ad[1] || ad[4]);
    return {sn, text, komut:ad[1] ? ad[1]+' '+sure : text};
  };
  function sureAl(l) {
    const m = l.match(goreli);
    if (!m) return null;
    const once = l.slice(0,m.index), h = m[1] ? deger(m[1]) : 0, k = deger(m[2]);
    const dakika = h * 60 + k * (m[3] === 'saat' ? 60 : 1);
    if (/(?:[-−+]|(?:^|\s)(?:eksi|yüz|bin|virgül)|\d[.,])\s*$/u.test(once) ||
        (m[1] && (m[3] === 'saat' || !Number.isInteger(h) || k >= 60)) ||
        !Number.isSafeInteger(Math.round(dakika * 60000)) || dakika <= 0 || dakika > 999 * 60 ||
        Math.abs(dakika - Math.round(dakika)) > 1e-8)
      return {hata:'Süreyi tam dakika olarak belirtir misin?'};
    return {m, dakika: Math.round(dakika)};
  }
  function saatHatasi(l) {
    const tarih = l.match(takvim);
    if (tarih) {
      const d = takvimGun(tarih);
      if (d.hata) return d.hata;
      l = l.replace(tarih[0], ' ');
    }
    if (/(?:^|\s)\d{1,4}[./-]\d{1,2}[./-]\d{1,4}(?!\d)/u.test(l))
      return 'Tek bir tarih belirt. Örneğin 15.01.2027.';
    const gun = l.match(haftaGun) || l.match(tekGun);
    if (gun && (tarih || /(?:[-−+]|\d[.,]|(?:^|\s)(?:eksi|yüz|bin|buçuk|yarım|hafta|gün|ay|\d+|bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on|yirmi|otuz|kırk|elli|altmış|yetmiş|seksen|doksan))\s*$/u.test(l.slice(0,gun.index))))
      return 'Gün sayısını netleştirir misin?';
    const clocks = l.replace(/\b\d+[.,]\d+\s*(?:saat|dakika|dk)\s+(?:sonra|içinde)/gu,' ');
    const hm = clocks.match(/(?:^|\s)(\d{1,2})[:.](\d+)(?!\d)/u);
    if (!hm && /(?:^|\s)saat\s+\d{1,2}(?!\d)/u.test(clocks) && +clocks.match(/(?:^|\s)saat\s+(\d{1,2})(?!\d)/u)[1]>23 && !sureAl(l)) return 'Geçersiz saat.';
    if (hm) {
      const [, hh, mm] = hm;
      if (+hh > 23 || +mm > 59 || mm.length !== 2) return 'Geçersiz saat. 00:00 ile 23:59 arasında bir saat söyle.';
    }
    return '';
  }
  window.jarvisZamanKontrol = t => {
    const l = low(t);
    if (!/(?:hat[ıi]rlat|alarm|uyandır|unutturma)/u.test(l)) return '';
    return sureAl(l)?.hata || saatHatasi(l);
  };
  function zaman(soz, simdi = new Date()) {
    const ham = String(soz || '').trim(); let l = low(ham), h = ham; if (l.length !== ham.length) h = l;
    const at = m => { h = h.slice(0, m.index) + ' ' + h.slice(m.index + m[0].length); l = l.slice(0, m.index) + ' ' + l.slice(m.index + m[0].length); };
    let m, d = null, z = null;
    const rel = sureAl(l);
    if (rel?.hata) return rel;
    const hata = saatHatasi(l);
    if (hata) return {hata};
    if (rel) {
      at(rel.m);
      return {at: new Date(simdi.getTime() + rel.dakika * 60000), metin: temiz(h)};
    }
    for (const [r, f] of TARIH) if ((m = l.match(r))) { d = f(m, simdi); if (d.hata) return d; at(m); break; }
    /* saat: güçlü biçimden zayıfa. Zayıf biçim (“yarın 9 toplantı”) yalnız gün ya da gün dilimi söylendiyse sayılır. */
    const ON = `(?:(${DIL})\\s+)?(?:saat\\s+)?`, T = [
      re(ON + '(\\d{1,2})[:.](\\d{2})' + EK), re(ON + `(\\d{1,2}|${SR})\\s+(buçuk)(?:\\s?’?\\s?(?:t?[ae]))?`), re(`(?:(${DIL})\\s+)?saat\\s+(\\d{1,2}|${SR})()(?:\\s?’?\\s?(?:y?[ae]|d[ae]|t[ae]))?`),
      re(ON + '(\\d{1,2})()(?:’\\s?|\\s)?(?:y[ae]|d[ae]|t[ae]|(?<=’)[ae])'), re(`(${DIL})\\s+(\\d{1,2}|${SR})()(?:y?[ae]|d[ae]|t[ae])?`)];
    if (d) T.push(re(`()(\\d{1,2}|${SR})()(?:d[ae]|t[ae])`), re('()(\\d{1,2})()'));
    for (const r of T) if ((m = l.match(r)) && n(m[2]) <= 23 && (m[3] === 'buçuk' || +(m[3] || 0) <= 59)) break; else m = null;
    if (!m) return null;
    let s = n(m[2]); const dk = m[3] === 'buçuk' ? 30 : +(m[3] || 0), dil = m[1] || d?.dil || (l.match(re('(' + DIL + ')')) || [])[1] || '', tamSaat = m[0].trim(); at(m);
    if (!m[1] && dil && !d?.dil) { const x = l.match(re(dil)); if (x) at(x); }
    if (dil === 'gece') { if (s === 12) s = 0; else if (s >= 6 && s < 12) s += 12; } else if (/akşam|öğleden/.test(dil)) { if (s < 12) s += 12; } else if (/^öğle/.test(dil)) { if (s < 6) s += 12; } else if (!dil) s = window.jarvisOgle?.(s, String(dk), tamSaat + ' ' + l) ?? s;
    z = new Date(d ? d.g : gunBasi(simdi, 0)); z.setHours(s, dk, 0, 0);
    if (z <= simdi) {
      if (!d) z.setDate(z.getDate() + 1); else if (d.ileri) z.setDate(z.getDate() + d.ileri); else if (d.ay) { const g = z.getDate(); do z.setMonth(z.getMonth() + 1, g); while (z.getDate() !== g); } else if (d.yil) z.setFullYear(z.getFullYear() + 1);
      else return { hata: `O saat geçti (${z.toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}). İleri bir saat söyle.` };
    }
    return { at: z, metin: temiz(h) };
  }
  const temiz = s => s.replace(/\s+diye(?=\s+hat[ıi]rlat|\s*$)/giu, ' ').replace(/(^|\s)(bana|beni|lütfen)(?=\s|$)/giu, ' ').replace(/\s*hat[ıi]rlat\S*(\s+m[ıi]s[ıi]n)?\s*/iu, ' ').replace(/\s+/g, ' ').replace(/^[\s,:;-]+|[\s,:;.!?-]+$/g, '').trim();

  /* Anlatma cümlesi: 1. çoğul/tekil kişi ya da şimdiki/gelecek/-miş/-di çekimli fiille ya da “var/yok” ile bitenler; soru ekiyle bitenler. Emir kipi (“aç”, “getir”, “söyle”) hiçbirine uymaz. */
  /* Ad olan benzerler: “notlarım”, “haftanın özeti”, “parça modu”, “gelecek”. 2. kişi (“ne yapabiliyorsun”) SATÜRN’e sorulur, anlatma sayılmaz. 3. kişi geçmiş zaman yalnız sık fiillerde aranır (-dı/-ti ad tamlamasıyla karışır). */
  const AD = /^(yardım|artık|mantık|sandık|fıstık|yatırım|adım|notum|kartım|kaydım|geçmiş|yemiş|gümüş|gelecek|yiyecek|içecek|giyecek|\p{L}+l[ae]r[ıi]m)$/u;
  const FIIL = /^\p{L}{2,}(?:[ıiuü]yor(?:um|uz|lar)?|[ae]ca(?:k|ğım|ğız|klar)|[ae]ce(?:k|ğim|ğiz|kler)|[dt][ıiuü][mk]|m[ıiuü]ş(?:[ıiuü]m|[ıiuü]z|t[ıiuü]|lar|ler)?|[aeıiuü]r(?:[ıiuü]m|[ıiuü]z)|m[ae]d[ıi](?:m|k|lar|ler)?|mal[ıi]y[ıi]m|mel[ıi]y[ıi]m)$|^(?:ağrı|ol|gel|git|kal|bit|düş|et|iste|başla|bozul|kırıl|yorul|çık)[dt][ıiuü](?:lar|ler)?$/u;
  const SORU = /(?:^|\s)m[ıiuü](?:y[ıiuü]m|y[ıiuü]z|d[ıiuü]r)?$/u;
  function duz(soz) {
    const w = low(soz).replace(/[.!?…]+$/, '').trim(), L = w.split(/\s+/), son = L.at(-1) || ''; if (L.length < 2) return false;
    return SORU.test(w) || /^(var|yok|değil)$/.test(son) || (FIIL.test(son) && !AD.test(son)) || /^(tahmin et|test edelim|dur|gel|hadi)\s+bakalım|^unut gitsin|\sne demek$/.test(w);
  }
  /* ESKİ YANLIŞ HATIRLATMALAR: 55.8 öncesinde gün sözü metinde kalıp iş bugüne/yarına yazılıyordu (“haftaya salı dişçi”). Kurulduğu ana göre yeniden çözülür, doğru güne taşınır.
   * Yalnız: 55.8 öncesi kurulmuş, bitmemiş, günü kurulduğu gün/ertesi gün olan ve metni gün sözüyle BAŞLAYAN işler. Yeni zamanı geçmişte kalana ve “cuma namazı/salı pazarı” gibi adlara dokunulmaz. */
  const ONCE = Date.parse('2026-12-28T00:00:00+03:00'), p2 = x => String(x).padStart(2, '0'), yaz = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}T${p2(d.getHours())}:${p2(d.getMinutes())}`;
  function onar() {
    if (typeof items === 'undefined') return 0; const D = [], simdi = new Date();
    for (const i of items) {
      if (i.kind !== 'task' || i.done || !/T\d\d:\d\d/.test(i.due || '') || !(i.created < ONCE)) continue; const k = new Date(i.created), g = String(i.due).slice(0, 10); if (g !== yaz(k).slice(0, 10) && g !== yaz(gunBasi(k, 1)).slice(0, 10)) continue;
      let metin = String(i.text || '').trim(), due = i.due; const b = metin.match(/^buçuk(?:ta|a)?\s+(?=\S)/iu); if (b && /:00$/.test(due.slice(0, 16))) { metin = metin.slice(b[0].length); due = due.slice(0, 14) + '30'; }
      if (!new RegExp(`^(?:${GR})(?:sı|si)?\\s+(?:namaz|pazar|hutbe|selam)`, 'u').test(low(metin))) { let r = null; try { r = zaman(due.slice(11, 16) + ' ' + metin, k); } catch {} if (r && !r.hata && r.metin && r.metin !== metin && low(metin).endsWith(low(r.metin))) { metin = r.metin; due = yaz(r.at); } }
      if (metin !== i.text && new Date(due) > simdi) D.push([i, { text: i.text, due: i.due }, { text: metin, due }]);
    }
    if (!D.length) return 0; const edits=new Map(D.map(([i,,y])=>[i,{...i,...y,mt:Date.now()}]));if(!persist(items.map(i=>edits.get(i)||i)))return 0;
    try { note(`⏰ ${D.length} eski hatırlatma söylediğin güne taşındı: ${D.map(([, , y]) => `${y.text} (${typeof dueText === 'function' ? dueText(y.due) : y.due})`).join(', ')}`, () => { if(!D.every(([i])=>items.includes(edits.get(i))))return false;const undo=new Map(D.map(([i,e])=>[edits.get(i),e]));return persist(items.map(i=>undo.has(i)?{...i,...undo.get(i),mt:Date.now()}:i)); }); } catch {}
    return D.length;
  }
  setTimeout(() => { try { if (!window.jarvisUltra?.guest?.()) onar(); } catch (e) { console.warn('hatırlatma onarımı', e); } }, 3000);
  /* SÖYLENEN SAYI → RAKAM: ses tanıma “beş yüz lira”, “saat onda”, “ağrısı üç” yazınca komutlar tanınmıyordu. Yalnız komut ilk hâliyle tanınmayınca denenir (app.js yerelCoz).
   * Tek başına belirsiz sözler (bir, on, altı, yedi, yüz, kırk) ancak yanında birim ya da saat/ağrı/yüzde gibi bir söz varsa çevrilir. */
  const RK = { sıfır: 0, bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10, yirmi: 20, otuz: 30, kırk: 40, elli: 50, altmış: 60, yetmiş: 70, seksen: 80, doksan: 90, yüz: 100, bin: 1000, milyon: 1e6 };
  const RKR = new RegExp('^(' + Object.keys(RK).sort((a, b) => b.length - a.length).join('|') + '|dörd)(?:’?((?:y|s|n)?[ıiuüae]|[dt][ae]|n?[ıiuü]n|[dt][ae]n|[ae]r|l[ıiuü]k))?$', 'u');
  const BRM = /^(lira|tl|dolar|euro|avro|kuruş|saat|dakika|dakikalık|dk|saniye|gün|hafta|ay|yıl|yaş|seans|seanslık|kilo|kg|gram|litre|bardak|adet|kutu|paket|tane|derece|metre|km|kilometre|cm|santim|mil|çarpı|kere|bölü|artı|eksi|üzeri|yüzde|boy|numara|ay|tekrar|set|buçuk)/u, ONC = /^(saat|sabah|akşam|öğlen|öğle|gece|sonra|ağrı|ağrısı|vas|yüzde|çarpı|kere|bölü|artı|eksi|üzeri|kök|karekök|kasa|kasaya|ayın|yarın|bugün|pazartesi|salı|çarşamba|perşembe|cuma|cumartesi|pazar|toplam|fiyatı)$/u;
  function rakam(soz) {
    const T = String(soz || '').split(/(\s+)/), out = []; let deg = false;
    for (let i = 0; i < T.length;) {
      const L = []; let j = i, ek = '';
      while (j < T.length) { const m = low(T[j]).replace(/[.,!?]+$/, '').match(RKR); if (!m) break; const k = m[1] === 'dörd' ? 'dört' : m[1], v = RK[k], on = L.at(-1);
        if (on !== undefined && !((v < 10 && ((on >= 10 && on < 100) || on >= 100)) || (v >= 10 && v < 100 && on >= 100) || (v === 100 && (on < 10 || on >= 1000)) || v >= 1000)) break;
        L.push(v); ek = m[2] || ''; j += 2; if (ek) break; }
      if (!L.length) { out.push(T[i++]); continue; }
      let top = 0, ara = 0; for (const v of L) { if (v >= 1000) { top += (ara || 1) * v; ara = 0; } else if (v === 100) ara = (ara % 100 || 1) * 100 + (ara >= 100 ? ara - ara % 100 : 0); else ara += v; } top += ara;
      const son = j - 2, sonra = low(T[son + 2] || '').replace(/[.,!?]+$/, ''), once = low((out.filter(x => x.trim()).at(-1) || '')).replace(/’.*$/, '');
      const bag = BRM.test(sonra) || ONC.test(once), cevir = L.length > 1 || (L[0] === 1 && !ek ? /^(milyon|lira|tl)$/.test(sonra) || /^(ağrısı|ağrı|vas|çarpı|artı|bölü|eksi)$/.test(once) : bag);
      if (cevir) { out.push(top + (ek ? '’' + ek : '')); deg = true; } else for (let k = i; k <= son; k++) out.push(T[k]);
      i = son + 1;
    }
    return deg ? out.join('') : String(soz || '');
  }
  window.jarvisRakam = rakam;
  window.jarvisGunSaat = zaman; window.jarvisDuzCumle = duz; window.jarvisHatirlatOnar = onar;
})();

/* 56: ASİSTANIN ADI AYŞE. “Ayşe, saat kaç” → “Satürn, saat kaç”: ad tek yerde çevrilir, bütün modüller aynen çalışır. Ayşe adlı bir hastadan söz ediliyorsa dokunulmaz. */
window.jarvisAd = t0 => {
  const t = String(t0 ?? ''); if (!/ay[sş]e/iu.test(t)) return t0;
  const KISI = /^(?:han[ıi]m|teyze|abla|nine|yenge|karde[sş]|\p{Lu}[\p{L}]+(?:['’]|\s+(?:han[ıi]m|randevu|geldi|gelmedi|ara|için|seans|\d|öde|borç))|\d)|\b(?:randevu\S*|seans\S*|ödedi|ödeme\S*|geldi|gelmedi|gelecek|a[gğ]r[ıi]s[ıi]|hasta\S*|borcu\S*|telefonu|numaras[ıi]|do[gğ]um|muayene\S*|tedavi\S*|kontrole)\b/u;
  let m = t.match(/^\s*(?:hey\s+|canım\s+)?ay[sş]e(?:ci[gğ]im|cim|m)?(\s*[,:!.…]+\s*|\s+|$)([\s\S]*)$/iu);
  if (m) { const k = m[2].trim(); if (!k) return 'Satürn'; const vir = /[,:!]/.test(m[1]); if (KISI.test(k) || (!vir && /^(?:(?:film|dizi|şarkı|türkü)\S*\s+(?:aç|izlet|oynat|çal|bul)|adında|adlı|isimli|kim|ile|ve|için)/iu.test(k))) return t0; return 'Satürn, ' + k; }
  m = t.match(/^([\s\S]{3,}?)[,\s]+ay[sş]e(?:ci[gğ]im|cim)?\s*([.!?]*)\s*$/iu); if (m && /,\s*ay[sş]e/iu.test(t) && !KISI.test(m[1])) return 'Satürn, ' + m[1].trim() + m[2];
  return t0;
};
