'use strict';
/* SATÜRN 52.64 — GÜNDELİK ZEKÂ: günlük Türkçeyle söylenen hesap, geometri, istatistik, elektrik/mekanik, birim, ekran, tasarım ve otomasyon komutları.
 * Yapay zekâya gitmez → anında cevap, kota harcamaz. Ölçüm (22.12.2026): 21 matematik cümlesinin 15'i, 11 mühendislik cümlesinin 9'u modele gidiyordu.
 * Kural: yalnız cümlenin TAMAMI anlaşıldıysa cevap verir; eksik veri varsa uydurmaz, neyin eksik olduğunu söyler. */
(() => {
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşüâîû]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }[c])).replace(/\s+/g, ' ').trim();
  const ekI = x => { const s = String(x).replace(/\D/g, ''), a = +s.at(-1), b = +s.at(-2) || 0; if (a) return ['', 'i', 'si', 'ü', 'ü', 'i', 'sı', 'si', 'i', 'u'][a]; if (b) return ['', 'u', 'si', 'u', 'ı', 'si', 'ı', 'i', 'i', 'ı'][b]; return s.length > 6 ? 'u' : s.length > 3 ? 'i' : s.length > 2 ? 'ü' : 'ı'; }; /* %20’si, %10’u, %100’ü */
  const nf = (x, d = 6) => { if (!Number.isFinite(x)) return 'tanımsız'; const a = Math.abs(x); if (a && (a >= 1e15 || a < 1e-6)) return x.toExponential(4).replace('.', ','); return (+x.toPrecision(12)).toLocaleString('tr-TR', { maximumFractionDigits: a < 0.01 ? 9 : d }); };
  const p2 = x => nf(x, 2);

  /* ---------- 1 · SAYI SÖZCÜKLERİ → RAKAM ---------- */
  const BIR = { sifir: 0, bir: 1, iki: 2, uc: 3, dort: 4, bes: 5, alti: 6, yedi: 7, sekiz: 8, dokuz: 9 }, ON = { on: 10, yirmi: 20, otuz: 30, kirk: 40, elli: 50, altmis: 60, yetmis: 70, seksen: 80, doksan: 90 }, KAT = { bin: 1e3, milyon: 1e6, milyar: 1e9, trilyon: 1e12 };
  function sayilar(s) {
    const T = s.split(' '), out = [];
    for (let i = 0; i < T.length;) {
      let j = i, top = 0, cur = 0, son = null, var1 = false;
      for (; j < T.length; j++) {
        const w = T[j];
        if (/^\d+(\.\d+)?$/.test(w)) { if (son !== null && son !== 'kat') break; cur = +w; son = 'rakam'; var1 = true; }
        else if (w in ON) { if (son === 'on' || son === 'bir' || son === 'rakam') break; cur += ON[w]; son = 'on'; var1 = true; }
        else if (w in BIR) { if (son === 'bir' || son === 'rakam') break; cur += BIR[w]; son = 'bir'; var1 = true; }
        else if (w === 'yuz') { if (son === 'on' || son === 'yuz') break; cur = (cur || 1) * 100; son = 'yuz'; var1 = true; }
        else if (w in KAT) { if (son === 'kat') break; top += (cur || 1) * KAT[w]; cur = 0; son = 'kat'; var1 = true; }
        else if (w === 'bucuk' && var1) { if (son === 'kat') { const k = KAT[T[j - 1]]; top += k / 2; } else cur += 0.5; j++; if (T[j] in KAT) { top += cur * KAT[T[j]]; cur = 0; j++; } break; }
        else break;
      }
      if (var1 && !(j - i === 1 && T[i] === 'bir')) { out.push(String(top + cur)); i = j; } else { out.push(T[i]); i++; }
    }
    return out.join(' ');
  }
  /* ondalık/binlik: 1.250.000 → 1250000 · 3,5 → 3.5 · “5, 8” listesi korunur */
  const rakam = s => s.replace(/(?<![\d.,])\d{1,3}(?:\.\d{3})+(?![\d.])/g, x => x.replace(/\./g, '')).replace(/(?<![\d,])(\d+),(\d+)(?!,\d)/g, '$1.$2'); /* 55.1: “1,2,3,4 ortalaması” 1.2 ve 3.4 oluyordu */
  const EK = /(\d)\s*['’]\s*(?:nin|nun|in|un|ini|unu|sini|sunu|si|su|yi|yu|ye|ya|i|u|e|a|er|ser|ar|lik|luk|li|lu)(?= |$)/g;
  function norm(t) {
    let s = fold(t).replace(/[“”"]/g, '').replace(/[?!]+$/, '').replace(/\.$/, '').replace(/²/g, '^2').replace(/³/g, '^3').replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
    s = s.replace(/^(?:hey )?(?:saturn|jarvis)[, ]+/, '').replace(/^(?:lutfen|bana|hadi|simdi|soyle bakalim)[, ]+/, '').replace(/^(?:matematikte|matematik|fizikte|muhendislikte|geometride)[:, ]+/, '').replace(/^(?:bana )?(?:su|sunu|bu|bunu) (?:hesabi|islemi|soruyu|problemi)?\s*(?:yap|hesapla|coz)?[:, ]+/, '').replace(/^(?:hesapla|hesap yap)[:, ]+/, '').replace(/ (?:soyler misin|soyle|bulur musun|hesaplar misin|lutfen)$/, '');
    s = rakam(s).replace(EK, '$1').replace(/([a-z])['’](?=[a-z])/g, '$1').replace(/(\d)['’](?=[a-z])/g, '$1 ').replace(/\by[uü]zde\s+/g, 'yuzde ').replace(/%\s*/g, 'yuzde ');
    s = s.replace(/(\d)(volt|amper|ohm|watt|kw|metre|cm|mm|km|kg|gram|litre|derece|lira|tl|bar|psi|dis|kisi)\b/g, '$1 $2');
    return sayilar(s.replace(/\s+/g, ' ').trim());
  }
  const N = '(-?\\d+(?:\\.\\d+)?)', SOR = '(?: (?:kac|kactir|nedir|ne|ne kadar|kac eder|kac olur|ne eder|ne olur|ne kadar eder|ne kadar olur|kac yapar|bul|hesapla|kac tl|kac lira|kac para|kac tl eder|kac lira eder|kac tl olur|kac cikar|sonucu))?';
  const R = (x, f = '') => new RegExp('^' + x.replace(/#/g, N) + SOR + '$', f);
  const PARA = '(?: ?(?:tl|lira|liranin|lirayi|liraya|lirada|dolar|dolarin|euro|euronun|nin|nun|in|un))?';

  /* ---------- 2 · ÇÖZÜCÜLER ---------- */
  const ebob = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
  const asalC = n => { const L = []; let k = 2; while (k * k <= n) { let e = 0; while (n % k === 0) { n /= k; e++; } if (e) L.push([k, e]); k += k === 2 ? 1 : 2; } if (n > 1) L.push([n, 1]); return L; };
  const liste = s => (s.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  const COZ = [];
  const ek = (re, fn) => COZ.push([re, fn]);

  // — yüzde, indirim, zam, KDV
  ek(R('#' + PARA + ' yuzde #(?:i|si|u|su|ini|unu)?'), (a, b) => `${nf(a)} sayısının %${nf(b)}’${ekI(nf(b))} = ${nf(a * b / 100)}`);
  ek(R('yuzde # (?:indirimli|indirimle) #' + PARA + '(?: (?:urun|fiyat))?'), (b, a) => `${p2(a)} TL − %${nf(b)} indirim = ${p2(a * (1 - b / 100))} TL (indirim ${p2(a * b / 100)} TL)`);
  ek(R('#' + PARA + ' (?:urune |fiyata |urun )?yuzde # (?:indirim|indirimli|indirimle|indirim yap)(?: hali)?'), (a, b) => `${p2(a)} TL − %${nf(b)} indirim = ${p2(a * (1 - b / 100))} TL (indirim ${p2(a * b / 100)} TL)`);
  ek(R('#' + PARA + ' (?:maasa |fiyata |urune )?yuzde # (?:zam|zamli|artis|artir|zam yap|zamla|artarsa|artinca)(?: hali)?'), (a, b) => `${p2(a)} + %${nf(b)} artış = ${p2(a * (1 + b / 100))} (fark ${p2(a * b / 100)})`);
  ek(R('#' + PARA + ' (?:arti |uzerine )?(?:yuzde # )?kdv(?:li|si| dahil| ekle)?(?: (?:yuzde #))?'), (a, b, c) => { const k = Number.isFinite(b) ? b : Number.isFinite(c) ? c : 20; return `KDV hariç ${p2(a)} TL ise: + %${nf(k)} KDV = ${p2(a * (1 + k / 100))} TL (KDV ${p2(a * k / 100)} TL)\nKDV dahil ${p2(a)} TL ise: net ${p2(a / (1 + k / 100))} TL (KDV ${p2(a - a / (1 + k / 100))} TL)${Number.isFinite(b) || Number.isFinite(c) ? '' : ' · oran söylenmediği için %20 aldım'}`; });
  ek(R('# (?:sayisi )?#(?:nin|nun|in|un)? (?:yuzde kaci|yuzde kacidir)'), (a, b) => `${nf(a)}, ${nf(b)} sayısının %${nf(a / b * 100, 4)}’${ekI(nf(a / b * 100, 4))}`);
  ek(R('# ?(?:liradan|tlden|dan|den|tan|ten) # ?(?:liraya|tlye|a|e|ya|ye)? ?(?:cikti |indi |dustu )?(?:yuzde kac|yuzde kac artti|yuzde kac artis|yuzde kac artmis|yuzde kac degisim|yuzde kac dustu|yuzde kac azaldi)'), (a, b) => `${nf(a)} → ${nf(b)}: %${nf(Math.abs(b - a) / a * 100, 2)} ${b >= a ? 'artış' : 'azalış'}`);
  // — bölüştürme, fark
  ek(R('#' + PARA + ' # (?:kisiye|kisi arasinda|e|a|ye|ya|parcaya|esit parcaya)? ?(?:bol|bolustur|paylastir|dagit|bolunce|bolersek)'), (a, b) => `${nf(a)} ÷ ${nf(b)} = ${nf(a / b, 4)}`);
  // — istatistik (liste)
  ek(/^((?:-?\d+(?:\.\d+)?(?: ?, ?| ve | ))+-?\d+(?:\.\d+)?)(?: sayilarinin| nin| in| un)? (ortalamasi|ortalamasini|toplami|toplamini|medyani|medyanini|ortancasi|standart sapmasi|varyansi|en buyugu|en kucugu)(?: kac| nedir| bul| al| hesapla)?$/, (g, l, is) => { const L = liste(l), n = L.length, t = L.reduce((x, y) => x + y, 0), o = t / n, S = [...L].sort((x, y) => x - y), md = n % 2 ? S[n >> 1] : (S[n / 2 - 1] + S[n / 2]) / 2, v = n > 1 ? L.reduce((x, y) => x + (y - o) ** 2, 0) / (n - 1) : 0;
    const A = { ort: ['Ortalama', o], top: ['Toplam', t], med: ['Medyan', md], std: ['Standart sapma (örneklem)', Math.sqrt(v)], sta: ['Standart sapma (örneklem)', Math.sqrt(v)], var: ['Varyans (örneklem)', v], 'en ': [/buyuk|buyug/.test(is) ? 'En büyük' : 'En küçük', /buyug/.test(is) ? S[n - 1] : S[0]] }[is === 'ortancasi' ? 'med' : is.slice(0, 3)];
    return `${A[0]} = ${nf(A[1])}\n(${n} sayı · toplam ${nf(t)} · ortalama ${nf(o)} · medyan ${nf(md)})`; }, 1);
  // — sayılar kuramı
  ek(R('# (?:ile|ve) # ?(?:nin|nun|in|un)? ?(?:ebobu?|obebi?|ebobunu|en buyuk ortak boleni?)'), (a, b) => `EBOB(${a}, ${b}) = ${nf(ebob(a, b))}`);
  ek(R('# (?:ile|ve) # ?(?:nin|nun|in|un)? ?(?:ekoku?|okeki?|en kucuk ortak kati?)'), (a, b) => `EKOK(${a}, ${b}) = ${nf(a * b / ebob(a, b))}`);
  ek(R('# (?:asal mi|asal sayi mi|asal midir)'), a => { if (!Number.isInteger(a) || a < 2) return `${nf(a)} asal değildir (asal sayılar 2’den başlar).`; if (a > 1e13) return null; const L = asalC(a); return L.length === 1 && L[0][1] === 1 ? `Evet, ${nf(a)} asaldır.` : `Hayır, ${nf(a)} asal değildir: ${L.map(([p, e]) => p + (e > 1 ? '^' + e : '')).join(' × ')}`; });
  ek(R('# ?(?:nin|nun|in|un)? (?:asal carpanlari|carpanlari|asal carpanlarina ayir|carpanlarina ayir)'), a => a > 1e13 || a < 2 ? null : `${nf(a)} = ${asalC(a).map(([p, e]) => p + (e > 1 ? '^' + e : '')).join(' × ')}`);
  // — geometri
  const DR = '(?: ?(?:metre|m|cm|santim|santimetre|mm|birim))?';
  ek(R('(?:yaricapi|yari capi) #' + DR + ' olan (?:bir )?(dairenin|cemberin|kurenin) (alani|cevresi|hacmi|yuzey alani)', ''), (r, s, q) => /kure/.test(s) ? (/hacm/.test(q) ? `Küre hacmi = 4/3·π·r³ = ${nf(4 / 3 * Math.PI * r ** 3, 4)}` : `Küre yüzeyi = 4·π·r² = ${nf(4 * Math.PI * r * r, 4)}`) : /cevre/.test(q) ? `Çevre = 2·π·r = ${nf(2 * Math.PI * r, 4)}` : /alan/.test(q) ? `Alan = π·r² = ${nf(Math.PI * r * r, 4)}` : null);
  ek(R('capi #' + DR + ' olan (?:bir )?(dairenin|cemberin|kurenin) (alani|cevresi|hacmi)'), (d, s, q) => { const r = d / 2; return /kure/.test(s) ? `Küre hacmi = ${nf(4 / 3 * Math.PI * r ** 3, 4)}` : /cevre/.test(q) ? `Çevre = π·d = ${nf(Math.PI * d, 4)}` : `Alan = π·d²/4 = ${nf(Math.PI * r * r, 4)}`; });
  ek(R('(?:dik )?(?:kenarlari|kenar uzunluklari|dik kenarlari) #' + DR + ' ve #' + DR + ' olan (?:bir )?(?:dik )?ucgenin (?:hipotenusu|hipotenus)'), (a, b) => `Hipotenüs = √(${nf(a)}² + ${nf(b)}²) = ${nf(Math.hypot(a, b))}`);
  ek(R('(?:kenarlari|eni|kisa kenari) #' + DR + '(?: ve|,)?(?: boyu| uzun kenari)? #' + DR + ' olan (?:bir )?(?:dikdortgenin|odanin|alanin|arsanin|tarlanin) (alani|cevresi)'), (a, b, q) => /cevre/.test(q) ? `Çevre = 2·(${nf(a)}+${nf(b)}) = ${nf(2 * (a + b))}` : `Alan = ${nf(a)} × ${nf(b)} = ${nf(a * b)}`);
  ek(R('(?:tabani) #' + DR + '(?: ve|,)? (?:yuksekligi) #' + DR + ' olan (?:bir )?ucgenin alani'), (a, h) => `Alan = taban × yükseklik / 2 = ${nf(a * h / 2)}`);
  ek(R('(?:bir )?(?:kenari|kenar uzunlugu) #' + DR + ' olan (?:bir )?(karenin|kupun) (alani|cevresi|hacmi)'), (a, s, q) => /kup/.test(s) ? (/hacm/.test(q) ? `Hacim = a³ = ${nf(a ** 3)}` : `Yüzey = 6·a² = ${nf(6 * a * a)}`) : /cevre/.test(q) ? `Çevre = 4·a = ${nf(4 * a)}` : `Alan = a² = ${nf(a * a)}`);
  ek(R('yaricapi #' + DR + '(?: ve|,)? yuksekligi #' + DR + ' olan (?:bir )?(silindirin|koninin) hacmi'), (r, h, s) => /kon/.test(s) ? `Koni hacmi = π·r²·h/3 = ${nf(Math.PI * r * r * h / 3, 4)}` : `Silindir hacmi = π·r²·h = ${nf(Math.PI * r * r * h, 4)}`);
  ek(R('(?:karekok|kok) #'), a => a < 0 ? 'Negatif sayının gerçek karekökü yok.' : `√${nf(a)} = ${nf(Math.sqrt(a))}`);
  // — vücut kitle indeksi
  const vki = (kg, cm) => { if (cm < 3) cm *= 100; if (kg < 2 || kg > 400 || cm < 50 || cm > 260) return null; const v = kg / (cm / 100) ** 2; return `Vücut kitle indeksi = ${nf(v, 1)} kg/m² → ${v < 18.5 ? 'zayıf' : v < 25 ? 'normal' : v < 30 ? 'fazla kilolu' : v < 35 ? 'obez (1. derece)' : v < 40 ? 'obez (2. derece)' : 'obez (3. derece)'} (DSÖ yetişkin sınıfları). Kas kütlesi, gebelik ve çocuklarda tek başına yorumlanmaz.`; };
  ek(R('# (?:kilo|kg) (?:ve )?#(?: ?(?:boy|cm|santim|boyunda|boyundayim|metre))*(?: icin)? (?:(?:vucut )?kitle indeksi|(?:vucut )?kitle endeksi|vki|bmi)'), vki);
  ek(R('# (?:boy|cm|cm boy) (?:ve )?# (?:kilo|kg)(?: icin)? (?:vucut kitle indeksi|vucut kitle endeksi|vki|bmi)'), (b, k) => vki(k, b));
  // — faiz
  ek(R('#' + PARA + ' (?:yillik )?yuzde # (?:faizle|faiz ile|faiz oraniyla|bilesik faizle) # (?:yil|yilda|yil sonra)'), (a, f, y) => `Yıllık bileşik: ${p2(a * (1 + f / 100) ** y)} TL\nBasit faiz: ${p2(a * (1 + f / 100 * y))} TL\n(vergi/stopaj hariç, brüt)`);
  ek(R('# (?:yilinda dogan|dogumlu) (?:biri )?kac yasinda'), y => { const s = new Date().getFullYear(); return y < 1900 || y > s ? null : `${s - y} yaşında (bu yıl doğum günü geçtiyse; geçmediyse ${s - y - 1}).`; });

  /* ---------- 3 · MÜHENDİSLİK ---------- */
  const al = (s, re) => { const m = s.match(new RegExp(N + ' ?(?:' + re + ')(?![a-z])')); return m ? +m[1] : null; };
  function elektrik(s) {
    const D = (s.match(new RegExp(N + ' ?(?:ohm|ohmluk)?(?=[ ,]|$)', 'g')) || []).map(parseFloat);
    if (/\b(paralel|seri)\b/.test(s) && /ohm|direnc/.test(s) && D.length >= 2 && D.every(x => x > 0)) return /\bparalel\b/.test(s) ? `Paralel eşdeğer direnç = 1/(${D.map(x => '1/' + nf(x)).join(' + ')}) = ${nf(1 / D.reduce((a, x) => a + 1 / x, 0), 4)} Ω` : `Seri eşdeğer direnç = ${D.map(x => nf(x)).join(' + ')} = ${nf(D.reduce((a, x) => a + x, 0))} Ω`;
    const V = al(s, 'volt|v|voltta|voltluk'), I = al(s, 'amper|a|amperde'), O = al(s, 'ohm|ohmluk'), W0 = al(s, 'watt|w|wattlik'), KW = al(s, 'kilowatt|kw|kilovat'), W = W0 ?? (KW != null ? KW * 1000 : null);
    const say = [V, I, O, W].filter(x => x != null).length; if (say !== 2) return null;
    const q = /kac (watt|w|vat)\b|guc/.test(s) ? 'P' : /kac (amper|a)\b|akim/.test(s) ? 'I' : /kac (volt|v)\b|gerilim|voltaj/.test(s) ? 'V' : /kac ohm|direnc/.test(s) ? 'R' : null; if (!q) return null;
    let v = V, i = I, r = O, p = W;
    if (v != null && i != null) { r = v / i; p = v * i; } else if (v != null && r != null) { i = v / r; p = v * i; } else if (i != null && r != null) { v = i * r; p = v * i; } else if (v != null && p != null) { i = p / v; r = v / i; } else if (i != null && p != null) { v = p / i; r = v / i; } else { i = Math.sqrt(p / r); v = i * r; }
    const F = { P: ['Güç P = V·I', p, 'W'], I: ['Akım I', i, 'A'], V: ['Gerilim V', v, 'V'], R: ['Direnç R = V/I', r, 'Ω'] }[q];
    return `⚡ ${F[0]} = ${nf(F[1], 4)} ${F[2]}\n(V=${nf(v, 3)} V · I=${nf(i, 3)} A · R=${nf(r, 3)} Ω · P=${nf(p, 3)} W; doğru akım / güç katsayısı 1)`;
  }
  const MAL = { celik: ['çelik', 210e9], aluminyum: ['alüminyum', 70e9], ahsap: ['ahşap (çam, lif yönü)', 11e9], beton: ['beton (C30)', 32e9] };
  function mekanik(s) {
    let m;
    if (/\b(kiris|kiriste|kirisin|kirisinde|konsol|ankastre)/.test(s)) {
      const L = al(s, 'metre|m|metrelik'); let F = al(s, 'newton|n'); const kF = al(s, 'kilonewton|kn'), kg = al(s, 'kg|kilo|kiloluk'), t = al(s, 'ton|tonluk'); if (F == null) F = kF != null ? kF * 1000 : kg != null ? kg * 9.80665 : t != null ? t * 9806.65 : null;
      if ((L == null || F == null) && /(^|\s)[plei]\s*=/i.test(s) /* 55.0: t0 bu kapsamda tanımsızdı → ReferenceError, komut sessizce düşüyordu */) return null; /* “P=1000 L=2 E=…” → mühendislik modülü */
      if (L == null || F == null) return `📐 Kiriş hesabı için açıklık ve yük gerekli. Örnek: “5 metre çelik kiriş 1000 newton kesit 10x20 cm sehim”.`;
      const kon = /konsol|ankastre/.test(s), M = kon ? F * L : F * L / 4, k = s.match(/(\d+(?:\.\d+)?) ?(?:x|\*|e) ?(\d+(?:\.\d+)?) ?(cm|mm)/), ml = Object.keys(MAL).find(x => s.includes(x));
      let r = `📐 ${kon ? 'Konsol kiriş (ucunda tekil yük)' : 'Basit kiriş (ortada tekil yük)'} · L=${nf(L)} m · P=${nf(F, 1)} N\n• En büyük moment = ${kon ? 'P·L' : 'P·L/4'} = ${nf(M, 2)} N·m\n• Mesnet tepkisi = ${nf(kon ? F : F / 2, 2)} N`;
      if (k && ml) { const c = k[3] === 'cm' ? 0.01 : 0.001, b = +k[1] * c, h = +k[2] * c, I = b * h ** 3 / 12, E = MAL[ml][1], d = kon ? F * L ** 3 / (3 * E * I) : F * L ** 3 / (48 * E * I), sg = M * (h / 2) / I; r += `\n• Sehim = ${kon ? 'P·L³/(3·E·I)' : 'P·L³/(48·E·I)'} = ${nf(d * 1000, 3)} mm (L/${nf(L / d, 0)})\n• Eğilme gerilmesi = ${nf(sg / 1e6, 2)} MPa\n(${MAL[ml][0]}, E=${nf(E / 1e9)} GPa, dolu dikdörtgen kesit; kendi ağırlığı yok)`; }
      else r += `\n• Sehim için eksik olan: ${[!ml && 'malzeme (çelik/alüminyum/ahşap/beton)', !k && 'kesit (ör. 10x20 cm)'].filter(Boolean).join(' ve ')}. Şöyle söyle: “${nf(L)} metre çelik kiriş ${nf(F, 0).replace(/\./g, '')} newton kesit 10x20 cm sehim”.`;
      return r + '\n⚠ Ön hesaptır; yapı güvenliği için yetkili mühendis onayı gerekir.';
    }
    const kg = al(s, 'kg|kilo|kilogram|kiloluk|kglik'), iv = al(s, 'm/s\\^?2|m/sn\\^?2|metre/saniye kare'), n = al(s, 'newton|n'), h = al(s, 'm|metre|metreden|metrelik');
    if (/\bkuvvet/.test(s) && kg != null && iv != null) return `⚙ Kuvvet F = m·a = ${nf(kg)} × ${nf(iv)} = ${nf(kg * iv)} N`;
    if (/\bivme/.test(s) && kg != null && n != null) return `⚙ İvme a = F/m = ${nf(n / kg, 4)} m/s²`;
    if (/\bdus(en|erse|unce|er|mesi)|serbest dusme/.test(s) && h != null) { const g = 9.80665, v = Math.sqrt(2 * g * h); return `⚙ Serbest düşme (h=${nf(h)} m, hava direnci yok)\n• Çarpma hızı v = √(2gh) = ${nf(v, 2)} m/s (${nf(v * 3.6, 1)} km/sa)\n• Süre t = √(2h/g) = ${nf(Math.sqrt(2 * h / g), 2)} s`; }
    if (/kinetik enerji/.test(s) && kg != null) { const v1 = al(s, 'm/s|m/sn'), v2 = al(s, 'km/sa|km/h|km/saat'), v = v1 ?? (v2 != null ? v2 / 3.6 : null); if (v != null) return `⚙ Kinetik enerji = ½·m·v² = ${nf(kg * v * v / 2, 2)} J`; }
    if (/potansiyel enerji/.test(s) && kg != null && h != null) return `⚙ Potansiyel enerji = m·g·h = ${nf(kg * 9.80665 * h, 2)} J`;
    if (/\bdis(li|liler)?\b/.test(s) && /oran/.test(s)) { const L = liste(s).filter(x => x > 0); if (L.length === 2) { const [a, b] = L; return `⚙ Dişli oranı (${nf(a)} diş çeviren → ${nf(b)} diş çevrilen) = ${nf(b / a, 4)} : 1\n• Çıkış devri = giriş devri × ${nf(a / b, 4)}\n• Çıkış torku = giriş torku × ${nf(b / a, 4)} (kayıpsız)`; } }
    if (/\btork/.test(s)) { const kw = al(s, 'kw|kilowatt') ?? (al(s, 'hp|beygir') != null ? al(s, 'hp|beygir') * 0.7457 : null), d = al(s, 'devir|rpm|d/d'); if (kw != null && d) return `⚙ Tork = 9549·P/n = ${nf(9549.3 * kw / d, 2)} N·m`; }
    if (/\bbeton\b/.test(s) && (m = s.match(/(\d+(?:\.\d+)?) ?[x*] ?(\d+(?:\.\d+)?) ?[x*] ?(\d+(?:\.\d+)?)/))) { const v = m[1] * m[2] * m[3]; return `🏗 Beton hacmi = ${nf(+m[1])} × ${nf(+m[2])} × ${nf(+m[3])} m = ${nf(v, 3)} m³\n• %5 fire ile sipariş ≈ ${nf(v * 1.05, 2)} m³\n• Ağırlık ≈ ${nf(v * 2.4, 2)} ton (donatısız, 2,4 t/m³)`; }
    if ((m = s.match(R('# (?:km|kilometre) ?(?:yi|lik|lik yol|yolu|yol)? ?# (?:saatte|saat)(?: gid(?:en|ersem|ince|ildi))?(?: (?:aracin )?(?:hizi|hiz|ortalama hiz|ortalama hizi))?')))) return `🚗 Ortalama hız = ${nf(m[1] / m[2], 2)} km/sa`;
    if ((m = s.match(R('# (?:km|kilometre) (?:yol )?# (?:km/sa|km/h|km hizla|ile)(?: hizla)? (?:kac saat|kac saatte|ne kadar surer|kac saat surer|kac dakika)(?: gidilir)?')))) { const t = m[1] / m[2]; return `🚗 Süre = ${Math.floor(t)} sa ${Math.round((t % 1) * 60)} dk (${nf(m[2])} km/sa sabit hızla)`; }
    return null;
  }

  /* ---------- 4 · BİRİM (yaygın adlar; çekirdekte olmayanlar) ---------- */
  const U = {}; const bi = (tur, k, ...ad) => ad.forEach(a => { U[a] = [tur, k]; });
  bi('hacim', 1000, 'metrekup', 'm3', 'm^3'); bi('hacim', 1, 'litre', 'lt', 'l', 'dm3'); bi('hacim', 0.001, 'mililitre', 'ml', 'cc', 'santimetrekup', 'cm3'); bi('hacim', 3.785411784, 'galon'); bi('hacim', 0.24, 'su bardagi');
  bi('alan', 1, 'metrekare', 'm2', 'm^2'); bi('alan', 1000, 'donum', 'dekar'); bi('alan', 10000, 'hektar'); bi('alan', 1e6, 'kilometrekare', 'km2'); bi('alan', 1e-4, 'santimetrekare', 'cm2'); bi('alan', 0.09290304, 'feetkare', 'fit kare');
  bi('uzunluk', 1, 'metre', 'm'); bi('uzunluk', 1000, 'kilometre', 'km'); bi('uzunluk', 0.01, 'santim', 'santimetre', 'cm'); bi('uzunluk', 0.001, 'milimetre', 'mm'); bi('uzunluk', 1609.344, 'mil'); bi('uzunluk', 1852, 'deniz mili'); bi('uzunluk', 0.0254, 'inc', 'inch', 'parmak'); bi('uzunluk', 0.3048, 'feet', 'fit', 'ayak');
  bi('kütle', 1, 'kilo', 'kilogram', 'kg'); bi('kütle', 0.001, 'gram', 'gr', 'g'); bi('kütle', 1000, 'ton'); bi('kütle', 1e-6, 'miligram', 'mg'); bi('kütle', 0.45359237, 'libre', 'pound', 'lb'); bi('kütle', 0.028349523125, 'ons', 'oz'); bi('kütle', 0.031103477, 'troy ons');
  bi('süre', 1, 'saniye', 'sn'); bi('süre', 60, 'dakika', 'dk'); bi('süre', 3600, 'saat'); bi('süre', 86400, 'gun'); bi('süre', 604800, 'hafta');
  bi('güç', 1, 'watt', 'w'); bi('güç', 1000, 'kilowatt', 'kw'); bi('güç', 745.69987, 'hp'); bi('enerji', 1, 'joule', 'j'); bi('enerji', 1000, 'kilojoule', 'kj'); bi('enerji', 4184, 'kilokalori', 'kcal'); bi('enerji', 3.6e6, 'kwh', 'kilowatt saat');
  bi('basınç', 1e5, 'bar'); bi('basınç', 101325, 'atmosfer', 'atm'); bi('basınç', 1000, 'kilopaskal', 'kpa'); bi('basınç', 1, 'pascal', 'paskal', 'pa'); bi('basınç', 133.322, 'mmhg'); bi('hız', 1, 'm/s', 'm/sn'); bi('hız', 1 / 3.6, 'km/sa', 'km/h', 'kmh'); bi('hız', 0.514444, 'knot', 'deniz mili/saat');
  bi('veri', 1, 'mb', 'megabayt'); bi('veri', 1000, 'gb', 'gigabayt'); bi('veri', 1e6, 'tb', 'terabayt'); bi('veri', 0.001, 'kb', 'kilobayt');
  const UA = Object.keys(U).sort((a, b) => b.length - a.length).map(x => x.replace(/[.^/]/g, '\\$&')).join('|');
  const UR = new RegExp('^' + N + ' ?(' + UA + ')(?: su)? kac (' + UA + ')(?: eder| yapar| olur| dir)?$');
  const birim = s => { const m = s.match(UR); if (!m) return null; const a = U[m[2]], b = U[m[3]]; if (a[0] !== b[0]) return `📏 ${m[2]} (${a[0]}) ile ${m[3]} (${b[0]}) farklı büyüklükler; birbirine çevrilmez.`; const yz = x => ({ donum: 'dönüm', metrekup: 'metreküp', santimetrekup: 'santimetreküp', inc: 'inç', gun: 'gün', 'su bardagi': 'su bardağı', kilokalori: 'kilokalori' })[x] || x; return `📏 ${nf(+m[1])} ${yz(m[2])} = ${nf(+m[1] * a[1] / b[1])} ${yz(m[3])}`; };

  /* ---------- 5 · SÖZEL İŞLEM / DENKLEM / İNTEGRAL ---------- */
  function sozel(s) {
    let e = s.replace(/ (?:denklemini|denklemi|islemini|islemi|isleminin sonucu)(?= |$)/g, '').replace(/ (?:coz|cozer misin|cozumu|cozumu nedir)$/, '').replace(/ (?:kac eder|kac yapar|kac olur|ne eder|ne yapar|kactir|kac|nedir|yap|hesapla|sonucu|bul)$/, '');
    const x0 = /\bx\b|\dx\b/.test(e) && !/^[\d. ]+ x [\d. ]+$/.test(e);
    if (!x0) e = e.replace(/(\d) ?x ?(?=\d)/g, '$1*');
    e = e.replace(/\b([xy]|\d+(?:\.\d+)?) ?(?:in|un|nin|nun)? karesi(?:nin|ni)?\b/g, '$1^2').replace(/\b(\d*[xy]) kare(?:nin|si|sinin)?\b/g, '$1^2').replace(/\b([xy]|\d+(?:\.\d+)?) ?(?:in|un|nin|nun)? kupu(?:nun|nu)?\b/g, '$1^3').replace(/\b(\d*[xy]) kup(?:un)?\b/g, '$1^3').replace(/\b(\d+(?:\.\d+)?) ?(?:in|un|nin|nun)? kup ?koku\b/g, '($1)^(1/3)').replace(/\b(\d+(?:\.\d+)?) ?(?:in|un|nin|nun)? karekoku\b/g, 'sqrt($1)').replace(/\bkarekok (\d+(?:\.\d+)?)/g, 'sqrt($1)')
      .replace(/ (?:carpi|kere|defa) /g, '*').replace(/ bolu /g, '/').replace(/ arti /g, '+').replace(/ eksi /g, '-').replace(/ (?:uzeri|ussu) /g, '^').replace(/ (?:esittir|esit) /g, '=').replace(/^eksi (?=\d)/, '-');
    let m;
    if ((m = e.match(/^(-?\d+(?:\.\d+)?)(?: ile| ve) (-?\d+(?:\.\d+)?)(?: yi| i| u)? (topla|carp|cikar)$/))) e = m[1] + { topla: '+', carp: '*', cikar: '-' }[m[3]] + m[2];
    if ((m = e.match(/^(-?\d+(?:\.\d+)?)(?: ?(?:dan|den|tan|ten)) (-?\d+(?:\.\d+)?)(?: i| u| yi)? cikar$/))) e = m[1] + '-' + m[2];
    if ((m = e.match(/^(.+?)(?: ?(?:in|un|nin|nun))? (integralini?|turevini?)(?: al)?$/)) && /x/.test(m[1])) { const f = m[1].replace(/ /g, ''); if (!/^[\dx+\-*/^().a-z]+$/.test(f) || /[a-z]{2,}/.test(f.replace(/sin|cos|tan|exp|ln|log|sqrt/g, ''))) return null; return { yerel: (/integral/.test(m[2]) ? 'integral: ' : 'türev: ') + f }; }
    e = e.replace(/ /g, ''); const g = e.replace(/sqrt/g, '');
    if (/=/.test(e)) return /x/.test(e) && /^[\dxy.+\-*/^()=;]+$/.test(e) ? { yerel: 'çöz: ' + e } : null;
    if (!/^[\d.+\-*/^()]+$/.test(g) || !/\d/.test(g) || !(/[+*/^]|\d-/.test(g) || e !== g)) return null;
    if (/^\d+[-/.]\d+([-/.]\d+)?$/.test(s.replace(/ /g, '')) && !/ /.test(s)) return null; /* 12/05, 2026-12-22 gibi tarih yazımı */
    return { hesap: e };
  }
  let _lc = null;
  function coz(t) {
    const h = String(t || ''); if (h.length < 3 || h.length > 180 || !/\d|yüz|bin|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|\bon\b|yirmi|otuz|kırk|elli|x/i.test(h)) return null;
    if (/hatırlat|alarm|uyar|randevu|seans|ödedi|öde |gönder|mesaj|kaydet|not al|₺.*kaydı/i.test(h)) return null;
    const s = norm(h);
    for (const [re, fn] of COZ) { const m = s.match(re); if (m) { const A = m.slice(1).map(x => x === undefined ? NaN : /^-?\d+(\.\d+)?$/.test(x) ? +x : x); const r = fn.length === 3 && /ortalamasi/.test(re.source) ? fn(m[0], m[1], m[2]) : fn(...A); if (r) return '🧮 ' + r; } }
    if (!/\d/.test(s) && !/x/.test(s)) return null;
    const b = birim(s) || elektrik(s) || mekanik(s); if (b) return b;
    const z = sozel(s); if (!z) return null;
    if (z.yerel) return _lc ? _lc(z.yerel) : z.yerel;
    try { const r = window.jarvisBilim?.B.hesapla(z.hesap); return r ? String(r) : null; } catch { return null; }
  }

  /* ---------- 6 · EKRAN: “X’i göster / ön ekrana yansıt” ---------- */
  const EKRAN = /(?:\s+(?:3 ?d|3 ?b|uc boyutlu))?(?:\s+(?:modelini|modeli))?(?:\s+(?:on ekrana|on ekranda|ekrana|ekranda|ana ekrana|ana ekranda))?\s+(?:yansit|getir|goster|ac|cikar|ver)$/;
  const VUCUT = [[/^(?:insan )?(?:kemik|kemikler|kemikleri|iskelet|iskeleti|iskelet sistemi|iskelet sistemini)$/, 'sadece kemikler', 'kemik iskelet'], [/^(?:kas|kaslar|kaslari|kas sistemi|kas sistemini)$/, 'sadece kaslar göster', 'kaslar'], [/^(?:beyin|beyni|sinir sistemi|sinir sistemini)$/, 'sadece beyin göster', 'beyin'], [/^(?:damar|damarlar|damarlari|dolasim sistemi|dolasim sistemini)$/, 'sadece damarlar göster', 'damarlar'], [/^(?:organ|organlar|organlari|ic organlar|ic organlari)$/, 'sadece organlar göster', 'organlar']];
  const PARCA = /^(kalp|kalbi|akciger|akcigeri|karaciger|karacigeri|bobrek|bobregi|mide|mideyi|omurga|omurgayi|diz|dizi|omuz|omuzu|kalca|kalcayi|dalak|dalagi|kafatasi|kafatasini|femur|tibia|humerus|skapula|pelvis)$/;
  function anatomide(komut, ad) {
    const ac = _lc('anatomi aç'); let n = 0;
    const dene = () => { const P = window.jarvisAnatomi?.parca?.(); if (P && P.length > 50) { let r = null; try { r = _lc(komut); } catch {} if (typeof r === 'string' && !/^🤔/.test(r)) bubble('ai', '🧠 ' + r.replace(/^🧠\s*/, '')); else if (!r) bubble('ai', `🧠 Anatomi açık ama “${ad}” modelde ayrı seçilemedi.`); return; } if (++n < 80) setTimeout(dene, 500); else bubble('ai', '⚠ Anatomi modeli 40 sn içinde yüklenmedi (bağlantı yavaş). Yüklenince “' + komut + '” de.'); };
    setTimeout(dene, 400); return ac ? `🧠 3B anatomide ${ad} açılıyor…` : null;
  }
  function panel(baslik, satirlar) {
    document.querySelector('.ksOn')?.remove(); const S = (e, c) => { e.style.cssText = c; return e; }, mk = (t, x) => { const e = document.createElement(t); if (x != null) e.textContent = x; return e; };
    const p = S(mk('div'), 'position:fixed;inset:6vh 4vw;background:#0b1420;color:#f2f8ff;border:1px solid #2b4a66;border-radius:18px;padding:18px 20px;z-index:60;overflow:auto;box-shadow:0 12px 50px rgba(0,0,0,.65);font:500 19px/1.5 system-ui'); p.className = 'ksOn';
    const x = S(mk('button', '✕'), 'position:sticky;float:right;top:0;width:44px;height:44px;border-radius:50%;border:0;background:#ff3b30;color:#fff;font:700 18px system-ui'); x.type = 'button'; x.className = 'close'; x.setAttribute('aria-label', 'Kapat'); x.onclick = () => p.remove();
    p.append(x, S(mk('div', baslik), 'font:800 22px system-ui;margin-bottom:12px;color:#7fd3ff')); for (const l of satirlar) p.append(S(mk('div', l), 'padding:10px 0;border-bottom:1px solid #1b3146;overflow-wrap:anywhere')); document.body.append(p);
  }
  const trh = d => { const x = new Date(d); return isNaN(x) ? '' : x.toLocaleString('tr-TR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); };
  function gorevEkrani(ne) {
    const L = items.filter(i => i.kind === 'task' && !i.done).sort((a, b) => (a.due || '9').localeCompare(b.due || '9'));
    panel(ne === 'takvim' ? '📅 TAKVİM — sıradaki işler' : '✅ GÖREVLERİM', L.length ? L.slice(0, 40).map(i => (i.due ? trh(i.due) + ' — ' : '• ') + i.text) : ['Kayıtlı açık görev ya da randevu yok.', 'Eklemek için: “yarın 14’te toplantı ekle”.']);
    return `🖥 ${ne === 'takvim' ? 'Takvim' : 'Görevler'} ön ekranda (${L.length} kayıt).`;
  }
  function ekran(f) {
    f = f.replace(/^(.+?) (goster|ac|getir) (3 ?[db]|uc boyutlu)$/, '$1 $3 $2'); if (!EKRAN.test(f)) return null; const o = f.replace(EKRAN, '').replace(/^(?:bana |insan )/, '').replace(/['’]/g, '').trim();
    const modelMi = /model|\b3 ?[db]\b|uc boyutlu/.test(f), ek2 = /ekran/.test(f);
    if (modelMi || ek2) { const v = VUCUT.find(x => x[0].test(o)); if (v) return anatomide(v[1], v[2]); if (PARCA.test(o)) { const k = o.replace(/(?<=kalb|akciger|karaciger|bobreg|mide|omurga|omuz|kalca|dalag|kafatas)(yi|i|ini|u)$/, ''), ad = { kalb: 'kalp', bobreg: 'böbrek', bobrek: 'böbrek', dalag: 'dalak', kafatas: 'kafatası', kafatasi: 'kafatası', akciger: 'akciğer', karaciger: 'karaciğer', dizi: 'diz', kalca: 'kalça' }[k] || k; return anatomide(ad + ' göster', ad); } }
    if (ek2 && /^(gorevlerim|gorevlerimi|gorevler|gorevleri|yapilacaklar|yapilacaklari|yapilacaklar listesi|yapilacaklar listesini|islerimi)$/.test(o)) return gorevEkrani('gorev');
    if (/^(takvim|takvimi|takvimimi|ajanda|ajandayi|ajandami|programimi|randevularimi)$/.test(o) && ek2) return gorevEkrani('takvim');
    return null;
  }

  /* ---------- 7 · TASARIM + OTOMASYON + ARAMA ---------- */
  const GUN = ['pazar', 'pazartesi', 'sali', 'carsamba', 'persembe', 'cuma', 'cumartesi'], AY = ['ocak', 'subat', 'mart', 'nisan', 'mayis', 'haziran', 'temmuz', 'agustos', 'eylul', 'ekim', 'kasim', 'aralik'];
  function etkinlik(t) {
    const f = fold(t).replace(/['’]/g, ' ').replace(/\s+/g, ' ');
    const m = f.match(new RegExp(`^(?:takvime |takvimime )?(bugun|yarin|obur gun|(?:haftaya |bu |gelecek )?(?:${GUN.join('|')})(?: gunu)?|\\d{1,2} (?:${AY.join('|')}))(?: gunu)?(?: (sabah|ogleden sonra|ogle|aksam|gece))?(?: saat)? (\\d{1,2})(?:[:. ](\\d{2}))?(?: ?(?:da|de|ta|te|icin|ya|ye|a|e))? (.{2,80}?)(?: (?:takvime|takvimime|ajandaya))? (?:ekle|koy|yaz|olustur|planla|kaydet)$`)); if (!m) return null;
    let [, g, dl, sa, dk, ad] = m; sa = +sa; dk = +(dk || 0); if (sa > 23 || dk > 59) return null; if (/aksam|gece|ogleden/.test(dl || '') && sa < 12) sa += 12; else if (!dl) sa = window.jarvisOgle?.(sa, m[4], t) ?? sa; /* “cuma 5’te” → 17:00 */
    const d = new Date(); d.setSeconds(0, 0);
    if (g === 'yarin') d.setDate(d.getDate() + 1); else if (g === 'obur gun') d.setDate(d.getDate() + 2);
    else if (/^\d/.test(g)) { const [n, a] = g.split(' '); d.setMonth(AY.indexOf(a), +n); if (d.getDate() !== +n) return `⚠ ${g} diye bir tarih yok.`; if (d < new Date(new Date().setHours(0, 0, 0, 0))) d.setFullYear(d.getFullYear() + 1); }
    else if (g !== 'bugun') { const i = GUN.indexOf(g.replace(/^(haftaya|bu|gelecek) /, '').replace(/ gunu$/, '')); let k = (i - d.getDay() + 7) % 7; if (!k) k = 7; if (/^haftaya|^gelecek/.test(g) && k < 7 && i > d.getDay()) k += 7; d.setDate(d.getDate() + k); }
    d.setHours(sa, dk); if (d < new Date()) return `⚠ ${trh(d)} geçmişte kaldı; ileri bir saat söyle.`;
    const w = ad.split(' ').length, H = t.replace(/['’]/g, ' ').replace(/[.!?]+$/, '').replace(/\s+/g, ' ').trim().split(' '); let son = H.length - 1; if (/^(takvime|takvimime|ajandaya)$/.test(fold(H[son - 1]))) son--; const oz = H.slice(son - w, son).join(' ');
    const p = x => String(x).padStart(2, '0'), due = `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; saveItem({ kind: 'task', text: oz, due });
    return `📅 Eklendi: ${oz} — ${trh(d)}. (SATÜRN takvimi; “takvimi ekranda göster” ile görürsün.)`;
  }
  const sekme = (u, ad) => { let ok = false; try { ok = !!((w_) => { if (w_) { try { w_.opener = null; } catch {} } return w_; })(window.open(u, '_blank')); } catch {} try { pendingLinks.push({ url: u, title: ad }); } catch {} return ok ? 'açıldı' : 'hazır — dokun'; };
  function yonlendir(t, f) {
    let m;
    if ((m = t.match(/^(?:google|gugıl|internet|web)(?:['’]?\s?(?:da|de|ta|te))\s+(.{2,120}?)(?:['’](?:yı|yi|yu|yü|ı|i|u|ü))?\s+(?:ara|arat|arama yap)$/i)) || (m = t.match(/^(.{2,120}?)\s+(?:google|internet)(?:['’]?\s?(?:da|de|ta|te))\s+(?:ara|arat)$/i))) return `🔎 Google’da “${m[1]}” ${sekme('https://www.google.com/search?hl=tr&q=' + encodeURIComponent(m[1]), '🔎 ' + m[1])}.`;
    if ((m = t.match(/^(?:bana\s+)?(?:bir\s+)?(?:sunum|slayt|powerpoint)\s+(?:hazırla|yap|oluştur)\s+(.{3,160})$/i)) || (m = t.match(/^(.{3,160}?)\s+(?:sunumu|slaytı)\s+(?:hazırla|yap|oluştur)$/i))) return _lc('sunum: ' + m[1]);
    if ((m = t.match(/^(?:bana\s+)?(?:bir\s+)?(uygulama|site|web sitesi|oyun)\s+(?:yap|üret|oluştur|kodla)\s+([^:].{2,200})$/i))) return _lc((/uygulama|oyun/i.test(m[1]) ? m[1] : 'site') + ' yap: ' + m[2]);
    if ((m = t.match(/^(?:bana\s+)?(?:bir\s+)?(instagram\s+(?:postu|gönderisi|hikayesi|hikâyesi|kapağı)|instagram|post|gönderi|hikaye|hikâye|afiş|broşür|kartvizit|davetiye|logo|poster|infografik|banner)\s+(?:tasarla|yap|hazırla|çiz|oluştur)\s+(.{3,160})$/i)) && !/^:/.test(m[2])) return _lc(`${m[2].replace(/^[:,-]\s*/, '')} ${/^instagram$/i.test(m[1]) ? 'instagram gönderisi' : m[1]} tasarla`);
    if (/^(otomasyon (kur|yap|olustur|ekle)|yeni otomasyon|otomasyon)$/.test(f)) return '⚙ Ne zaman, ne yapayım? Tek cümle yeter:\n• “her sabah 8’de hava durumunu söyle”\n• “her gün akşam 9’da ilaç hatırlat”\n• “bitcoin 100 bin olunca haber ver”\n• “yarın 14’te toplantı ekle”\nKurulu olanlar: “otomasyonlarımı göster”.';
    if ((m = f.match(/^hava (bugun|yarin|haftaya|bu hafta|hafta sonu) (?:nasil|ne)(?: olacak| gidecek)?$/))) return _lc(({ bugun: 'bugün', yarin: 'yarın', 'bu hafta': 'bu hafta', haftaya: 'haftalık', 'hafta sonu': 'hafta sonu' }[m[1]]) + ' hava nasıl');
    if ((m = t.match(/^(\S{3,34})\s+(.{2,80}?)\s+(?:bak|ara|bul|arat)$/i))) { const w = m[1].replace(/['’]/g, ''); /* “sahibindenden araba bak”, “trendyol'da ayakkabı ara” */
      const u = [/n[dt][ae]n?$/i, /[dt][ae]n$/i, /[dt][ae]$/i].map(r => r.test(w) ? window.jarvisPlatform?.siteOf?.(w.replace(r, '')) : null).find(Boolean); if (u) { const h = new URL(u).hostname.replace(/^www\./, ''); return `🔎 ${h} içinde “${m[2]}” ${sekme('https://www.google.com/search?hl=tr&q=' + encodeURIComponent(m[2] + ' site:' + h), '🔎 ' + h + ': ' + m[2])}.`; } }
    if (/^(haber oku|haberleri oku|bana haber oku|haber ver|son haberler neler)$/.test(f)) return _lc('haberler');
    if (/^(gokyuzunu|gokyuzu|yildizlari|yildiz haritasini) (goster|ac|getir)$/.test(f)) return _lc('gökyüzü haritası aç');
    if ((m = t.match(/^(.{0,30}?)\s*(masa|sandalye|raf|dolap|yatak|sehpa|koltuk|kutu|aparat|stand|tezgah|sedye)\s+tasarla\s+(.{2,100})$/i))) return _lc(`${m[1]} ${m[3]} ${m[2]} tasarla`.trim());
    if (/^(tesekkurler|tesekkur ederim|sagol|sag ol|eyvallah|eline saglik)( saturn)?$/.test(f)) return 'Rica ederim Beyhan Bey.';
    if (/^(kapat|hepsini kapat|pencereyi kapat|paneli kapat|ekrani kapat)$/.test(f)) { const r = _lc(t); return r || '✓ Açık pencere ya da panel yok; ana ekrandasın.'; }
    return etkinlik(t) || ekran(f);
  }

  /* ---------- KATMAN ---------- */
  _lc = localCommand;
  localCommand = t0 => {
    const t = String(t0 || '').trim().replace(/^(?:hey\s+)?(?:satürn|saturn|jarvis)[,\s]+/iu, '').replace(/[?!.]+$/, '').trim();
    if (t && t.length <= 220) { try { const r = coz(t) || yonlendir(t, fold(t)); if (r) return r; } catch (e) { console.warn('gundelik', e); } }
    return _lc(t0);
  };
  window.jarvisGundelik = { coz, norm, hesapMi: t => { try { return !!coz(String(t).replace(/^(?:satürn|saturn|jarvis)[,\s]+/iu, '')); } catch { return false; } }, etkinlik, ekran, panel, sekme };
})();
