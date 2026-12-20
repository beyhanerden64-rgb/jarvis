'use strict';
/* SATÜRN · RADYOLOJİ OKUYUCU → ANATOMİDE GÖSTER (bakım 2026-12-20)
 * MR / BT / röntgen / ultrason RAPORU (fotoğraf, ekran görüntüsü, PDF) ya da GÖRÜNTÜSÜ (JPG/PNG, sıkıştırılmamış DICOM) okunur,
 * bulgular yapılandırılır ve 3B anatomide (anatomi3d.js, BodyParts3D) ilgili yapı işaretlenir: “⚠ sorun burada”.
 * Var olanı kullanır: görsel okuma = jarvisResearch.ask (kullanıcının yapay zekâ sağlayıcısı) · anatomi = jarvisAnatomi.isaretle.
 * DÜRÜSTLÜK: rapor metninden aktarılan bulgu ile görüntüden yapılan YAPAY ZEKÂ TAHMİNİ ayrı etiketlenir; güven yüzdesi üretilmez;
 *   modelde olmayan yapı (menisküs, çapraz bağ…) uydurulmaz → en yakın yapı işaretlenir ve bu açıkça yazılır. Tanı radyolog/hekimindir.
 * GİZLİLİK: görüntü/rapor KAYDEDİLMEZ (yalnız bu sekmenin belleğinde son sonuç); DICOM'dan yalnız pikseller gönderilir, hasta etiketleri gönderilmez;
 *   çıktıdaki TC/telefon biçimleri maskelenir. Görsel, okunması için kullanıcının seçtiği yapay zekâ sağlayıcısına gönderilir. */
(() => {
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/['’]/g, '').replace(/[^a-z0-9\- ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const MASK = s => String(s || '').replace(/\b\d{11}\b/g, '•••').replace(/(\+?90[\s-]?)?0?5\d{2}[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/g, '•••');
  let SON = null, sira = 0;

  /* ---------- 1 · DOSYA → görsel ---------- */
  const b64 = buf => { let s = ''; const u = new Uint8Array(buf); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
  function dicomOku(buf) {
    const dv = new DataView(buf), N = buf.byteLength, u8 = new Uint8Array(buf);
    let off = N > 132 && String.fromCharCode(u8[128], u8[129], u8[130], u8[131]) === 'DICM' ? 132 : 0;
    if (!off && !(N > 8 && dv.getUint16(0, true) === 0x0008)) throw Error('Bu dosya DICOM değil.');
    const T = {}; let ts = off ? '1.2.840.10008.1.2.1' : '1.2.840.10008.1.2', px = null;
    const str = (o, n) => new TextDecoder('latin1').decode(u8.subarray(o, o + n)).replace(/\0/g, '').trim();
    const UZUN = ['OB', 'OW', 'OF', 'SQ', 'UT', 'UN', 'OD', 'OL', 'UC', 'UR', 'OV', 'SV', 'UV'];
    let guard = 0;
    while (off + 8 <= N && guard++ < 200000) {
      const g = dv.getUint16(off, true), e = dv.getUint16(off + 2, true);
      if (g === 0xFFFE) { off += 8; continue; } /* öğe/sıra sınırları */
      let len, hdr, vr = '';
      const acik = g === 0x0002 || ts !== '1.2.840.10008.1.2', v1 = String.fromCharCode(u8[off + 4], u8[off + 5]);
      if (acik && /^[A-Z]{2}$/.test(v1)) { vr = v1; if (UZUN.includes(vr)) { len = dv.getUint32(off + 8, true); hdr = 12; } else { len = dv.getUint16(off + 6, true); hdr = 8; } }
      else { len = dv.getUint32(off + 4, true); hdr = 8; }
      const v = off + hdr, key = g.toString(16).padStart(4, '0') + e.toString(16).padStart(4, '0');
      if (len === 0xFFFFFFFF) { if (key === '7fe00010') throw Error('Bu DICOM sıkıştırılmış (kapsüllü) piksel verisi içeriyor.'); off = v; continue; }
      if (key === '00020010') ts = str(v, len);
      else if (key === '7fe00010') { px = { o: v, n: Math.min(len, N - v) }; break; }
      else if (['00280002', '00280010', '00280011', '00280100', '00280103'].includes(key)) T[key] = dv.getUint16(v, true);
      else if (['00280004', '00281050', '00281051', '00281052', '00281053'].includes(key)) T[key] = str(v, len);
      off = v + len;
    }
    if (/^1\.2\.840\.10008\.1\.2\.(4|5)|^1\.2\.840\.10008\.1\.2\.1\.99|^1\.2\.840\.10008\.1\.2\.2$/.test(ts)) throw Error(`Bu DICOM sıkıştırılmış/desteklenmeyen biçimde (aktarım sözdizimi ${ts}).`);
    const R = T['00280010'], C = T['00280011'], bits = T['00280100'] || 16, signed = T['00280103'] === 1, spp = T['00280002'] || 1, ph = String(T['00280004'] || 'MONOCHROME2');
    if (!px || !R || !C) throw Error('DICOM içinde görüntü (piksel verisi) bulunamadı.');
    const n = R * C, sl = parseFloat(T['00281053']) || 1, ic = parseFloat(T['00281052']) || 0;
    const cv = document.createElement('canvas'); cv.width = C; cv.height = R; const g2 = cv.getContext('2d'), im = g2.createImageData(C, R);
    if (spp === 3 && bits === 8) { for (let i = 0; i < n; i++) { im.data[i * 4] = u8[px.o + i * 3]; im.data[i * 4 + 1] = u8[px.o + i * 3 + 1]; im.data[i * 4 + 2] = u8[px.o + i * 3 + 2]; im.data[i * 4 + 3] = 255; } }
    else {
      const raw = bits === 16 ? (signed ? new Int16Array(buf.slice(px.o, px.o + n * 2)) : new Uint16Array(buf.slice(px.o, px.o + n * 2))) : u8.subarray(px.o, px.o + n);
      if (raw.length < n) throw Error('DICOM piksel verisi eksik.');
      const val = new Float32Array(n); let mn = Infinity, mx = -Infinity; for (let i = 0; i < n; i++) { const x = raw[i] * sl + ic; val[i] = x; if (x < mn) mn = x; if (x > mx) mx = x; }
      let wc = parseFloat(String(T['00281050'] || '').split('\\')[0]), ww = parseFloat(String(T['00281051'] || '').split('\\')[0]);
      if (!isFinite(wc) || !isFinite(ww) || ww <= 1) { wc = (mn + mx) / 2; ww = Math.max(1, mx - mn); }
      const lo = wc - ww / 2, inv = /MONOCHROME1/.test(ph);
      for (let i = 0; i < n; i++) { let y = Math.round(((val[i] - lo) / ww) * 255); y = y < 0 ? 0 : y > 255 ? 255 : y; if (inv) y = 255 - y; const k = i * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = y; im.data[k + 3] = 255; }
    }
    g2.putImageData(im, 0, 0);
    return { cv, R, C, ts };
  }
  async function kucult(src, w, h, max = 1600) { const k = Math.min(1, max / Math.max(w, h)); const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c; }
  async function gorsel(file) {
    const ad = String(file.name || ''), tip = String(file.type || '');
    if (tip === 'application/pdf' || /\.pdf$/i.test(ad)) { if (file.size > 5_000_000) throw Error('PDF çok büyük (en fazla ~5 MB).'); return { mediaType: 'application/pdf', data: b64(await file.arrayBuffer()), tur: 'PDF' }; }
    if (/\.dcm$/i.test(ad) || tip === 'application/dicom' || (!tip && !/\.(jpe?g|png|webp|heic)$/i.test(ad))) {
      const d = dicomOku(await file.arrayBuffer()); const c = await kucult(d.cv, d.C, d.R, 1024);
      return { mediaType: 'image/png', data: c.toDataURL('image/png').split(',')[1], tur: `DICOM ${d.C}×${d.R}` };
    }
    const bmp = await createImageBitmap(file).catch(() => { throw Error('Görsel açılamadı (HEIC ise JPG olarak dışa aktar).'); });
    const c = await kucult(bmp, bmp.width, bmp.height); return { mediaType: 'image/jpeg', data: c.toDataURL('image/jpeg', 0.9).split(',')[1], tur: 'görsel' };
  }

  /* ---------- 2 · OKUMA (yapay zekâ) ---------- */
  const SYS = `RADYOLOJİ OKUMA YARDIMCISI (fizyoterapiste karar desteği; tanı koymazsın).
Ekteki şey ya bir radyoloji RAPORU (yazı) ya da radyolojik GÖRÜNTÜ (MR/BT/röntgen/ultrason) ya da ikisi değildir.
Kurallar: Kişi adı, TC, protokol/hasta no, telefon, adres YAZMA. Rapor varsa YALNIZ raporda yazanı aktar, "alinti" alanına rapordan kelimesi kelimesine kısa parça koy, rapor dışı yorum ekleme (kaynak="rapor_metni").
Görüntüyse yalnız açıkça görünen bulguyu dikkatli ve belirsizliğiyle tarif et (kaynak="goruntu_yorumu"); emin değilsen yazma. Sayısal güven yüzdesi VERME.
Omurga seviyesini "L4-L5", "C5-C6" biçiminde "seviye" alanına yaz. "yapi_en" İngilizce anatomik ad (ör. "intervertebral disk", "supraspinatus", "medial meniscus", "femur").
YALNIZ JSON yaz:
{"tur":"rapor|goruntu|diger","modalite":"MR|BT|röntgen|ultrason|bilinmiyor","bolge":"","taraf":"sag|sol|iki|orta|bilinmiyor","bulgular":[{"yapi_tr":"","yapi_en":"","seviye":"","taraf":"sag|sol|orta|bilinmiyor","bulgu":"","kaynak":"rapor_metni|goruntu_yorumu","alinti":""}],"sonuc":"","okunamayan":""}`;
  const jsonOf = t => { try { return JSON.parse((String(t).match(/\{[\s\S]*\}/) || ['null'])[0]); } catch { return null; } };

  /* ---------- 3 · BULGU → 3B YAPI ---------- */
  const ORD = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
  const BOL = { C: 'cervical', T: 'thoracic', D: 'thoracic', L: 'lumbar' };
  const omur = (h, n) => h === 'S' ? 'sacrum' : h === 'C' && n === 1 ? 'atlas' : h === 'C' && n === 2 ? 'axis' : BOL[h] && ORD[n] ? `${ORD[n]} ${BOL[h]} vertebra` : null;
  const disk = (h, n) => h === 'C' && n === 2 ? 'intervertebral disk of axis' : BOL[h] && ORD[n] ? `intervertebral disk of ${ORD[n]} ${BOL[h]} vertebra` : null;
  const SOZ = [ /* [anahtar (katlanmış TR/EN), yapılar, not] */
    [/menisk|menisku|menisc/, ['femur', 'tibia'], 'menisküs 3B modelde yok → diz eklemi (femur–tibia) işaretlendi'],
    [/capraz bag|\bacl\b|\bpcl\b|cruciate/, ['femur', 'tibia'], 'çapraz bağ 3B modelde yok → diz eklemi (femur–tibia) işaretlendi'],
    [/kollateral|\bmcl\b|\blcl\b|collateral/, ['femur', 'tibia', 'fibula'], 'yan bağ 3B modelde yok → diz eklemi işaretlendi'],
    [/kondromalazi|patell/, ['patella', 'femur']],
    [/rotator/, ['supraspinatus', 'infraspinatus', 'subscapularis', 'teres minor']],
    [/supraspinat/, ['supraspinatus']], [/infraspinat/, ['infraspinatus']], [/subskapular|subscapular/, ['subscapularis']],
    [/subakromi|subacromi|impingement|sikisma sendromu/, ['scapula', 'supraspinatus'], 'akromiyon altı boşluk: skapula + supraspinatus işaretlendi (bursa modelde yok)'],
    [/biseps|biceps/, ['long head of biceps brachii']], [/klavikul|clavic|kopruck/, ['clavicle']], [/skapul|scapul|kurek kemig/, ['scapula']], [/humer/, ['humerus']],
    [/asil|achill|calcaneal tendon/, ['calcaneal tendon']], [/plantar/, ['long plantar ligament', 'calcaneus'], 'plantar fasya modelde yok → uzun plantar bağ + topuk kemiği işaretlendi'],
    [/kalkane|calcane|topuk/, ['calcaneus']], [/\btalus|astragal/, ['talus']], [/navikul|navicul/, ['navicular bone']],
    [/sakroiliak|sacroiliac/, ['sacrum', 'hip bone']], [/koksartroz|femur bas|femoral bas|femoral head|kalca eklem|hip joint|asetabul|acetabul/, ['femur', 'hip bone']],
    [/karpal tunel|carpal tunnel|median sinir/, ['flexor retinaculum of wrist'], 'median sinir modelde yok → fleksör retinakulum (karpal tünel tavanı) işaretlendi'],
    [/skafoid|scaphoid/, ['scaphoid']], [/distal radius|radius/, ['radius']], [/\bulna/, ['ulna']],
    [/lateral epikondil|lateral epicondyl|tenisci dirseg/, ['humerus', 'extensor digitorum', 'extensor carpi radialis longus'], 'ortak ekstansör tendon modelde ayrı yok → humerus + ekstansör kaslar'],
    [/medial epikondil|medial epicondyl|golfcu dirseg/, ['humerus', 'flexor carpi radialis']],
    [/piriformis/, ['piriformis']], [/gluteus medius|gluteal tendin/, ['gluteus medius']], [/iliotibial|\bitb\b/, ['iliotibial tract']],
    [/tibia/, ['tibia']], [/fibula/, ['fibula']], [/femur/, ['femur']], [/sakrum|sacrum/, ['sacrum']], [/koksiks|coccy/, ['sacrum'], 'koksiks modelde ayrı yok → sakrum işaretlendi']
  ];
  const BOLGE_DISK = [[/servikal|cervical|boyun/, 'C', [2, 3, 4, 5, 6, 7]], [/lomber|lumbar|bel\b/, 'L', [1, 2, 3, 4, 5]], [/torakal|thoracic|sirt/, 'T', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]]];
  function eslestir(b, genel) {
    const P = window.jarvisAnatomi?.parca?.() || []; if (!P.length) return { L: [], not: 'anatomi modeli yüklenmedi' };
    const taraf = (b.taraf && b.taraf !== 'bilinmiyor' ? b.taraf : genel.taraf) || '';
    const yan = /sag|right/.test(fold(taraf)) ? 'R' : /sol|left/.test(fold(taraf)) ? 'L' : null;
    const sec = adlar => { const out = []; for (const a of adlar) { const H = P.filter(p => p.base === a || p.base.endsWith(' ' + a) || p.base.startsWith(a + ' ')); const Y = yan ? H.filter(p => p.s === yan || p.s === 'M') : H.filter(p => p.s !== 'L' || !H.some(q => q.s === 'R')); out.push(...(Y.length ? Y : H)); } return [...new Set(out)]; };
    const metin = [b.seviye, b.yapi_tr, b.yapi_en, b.bulgu, b.alinti].join(' ');
    const lv = [...metin.matchAll(/\b([CTDL])\s?(\d{1,2})\s*(?:-|–|\/|ile)\s*([CTDLS])?\s?(\d{1,2})\b/gi)];
    if (lv.length) { const ad = lv.map(m => disk(m[1].toUpperCase(), +m[2])).filter(Boolean); const L = sec(ad); if (L.length) return { L, not: '' }; }
    const tek = [...metin.matchAll(/\b([CTDLS])(\d{1,2})\b\s*(?:vertebra|omur|korpus|corpus|cisim|kiri|frakt|fract)?/gi)];
    if (tek.length && /vertebra|omur|korpus|corpus|cisim|kırı|kiri|frakt|fract|kompresyon|spondil/i.test(metin)) { const L = sec(tek.map(m => omur(m[1].toUpperCase(), +m[2])).filter(Boolean)); if (L.length) return { L, not: '' }; }
    const f = fold(metin);
    for (const [re, ad, not] of SOZ) if (re.test(f)) { const L = sec(ad); if (L.length) return { L, not: not || '' }; }
    if (/disk|disc|fitik|herni|bulging|protru/.test(f)) for (const [re, h, ns] of BOLGE_DISK) if (re.test(f + ' ' + fold(genel.bolge))) { const L = sec(ns.map(n => disk(h, n))); if (L.length) return { L, not: 'seviye yazmıyor → bölgenin bütün diskleri işaretlendi' }; }
    for (const q of [b.yapi_en, b.yapi_tr]) { if (!q) continue; const L = (window.jarvisAnatomi.find((yan === 'R' ? 'sağ ' : yan === 'L' ? 'sol ' : '') + q) || []).slice(0, 6); if (L.length) return { L, not: '' }; }
    return { L: [], not: '3B modelde karşılığı bulunamadı' };
  }

  /* ---------- 4 · AKIŞ ---------- */
  async function oku(file) {
    if (!file) throw Error('Dosya seçilmedi.');
    if (!window.jarvisResearch?.ask) throw Error('Yapay zekâ okuyucusu yüklenmedi.');
    const img = await gorsel(file);
    try { setPhase('thinking', 'Radyoloji belgesi/görüntüsü okunuyor…'); } catch {}
    let raw; try { raw = await window.jarvisResearch.ask(SYS, 'Ekteki radyoloji belgesini ya da görüntüsünü oku; yalnız JSON.', 'complex', false, { mediaType: img.mediaType, data: img.data }); }
    finally { try { setPhase('idle', 'Hazır.'); } catch {} }
    const j = jsonOf(MASK(raw));
    if (!j) throw Error('Okuma sonucu anlaşılamadı; daha net bir fotoğraf/ekran görüntüsü dene.');
    const B = (Array.isArray(j.bulgular) ? j.bulgular : []).slice(0, 12).map(b => ({ ...b, bulgu: MASK(b.bulgu), alinti: MASK(b.alinti) }));
    if (j.tur === 'diger' || !B.length) { SON = null; return `🩻 Bu dosyada okunabilir bir radyoloji bulgusu bulamadım (${img.tur}).${j.okunamayan ? '\nOkunamayan: ' + MASK(j.okunamayan) : ''}\nRaporun ya da görüntünün net bir fotoğrafını/ekran görüntüsünü dene.`; }
    try { await window.jarvisAnatomi.panel(); } catch (e) { return '⚠ Anatomi açılamadı: ' + e.message; }
    const E = B.map(b => ({ b, ...eslestir(b, j) }));
    SON = { j, E, t: Date.now() }; sira = 0;
    const tum = [...new Set(E.flatMap(e => e.L))];
    const ilk = E.find(e => e.L.length);
    if (tum.length) window.jarvisAnatomi.isaretle(tum, ilk ? `${ilk.b.yapi_tr || ilk.b.yapi_en}${ilk.b.seviye ? ' ' + ilk.b.seviye : ''}: ${ilk.b.bulgu}` : '');
    const kay = b => b.kaynak === 'rapor_metni' ? 'rapor metni' : 'görüntüden yapay zekâ yorumu — doğrulanmamış';
    const satir = (e, i) => `${i + 1}) ${e.b.yapi_tr || e.b.yapi_en || 'yapı belirtilmemiş'}${e.b.seviye ? ' ' + e.b.seviye : ''}${e.b.taraf && e.b.taraf !== 'bilinmiyor' ? ' (' + e.b.taraf.replace('sag', 'sağ') + ')' : ''} — ${e.b.bulgu || '?'}\n   kaynak: ${kay(e.b)}${e.b.alinti ? ` · raporda: “${String(e.b.alinti).slice(0, 140)}”` : ''}\n   anatomide: ${e.L.length ? '⚠ işaretlendi → ' + [...new Set(e.L.map(p => p.tr))].slice(0, 4).join(', ') : '— işaretlenemedi'}${e.not ? ' · ' + e.not : ''}`;
    const gor = E.some(e => e.b.kaynak !== 'rapor_metni');
    return `🩻 RADYOLOJİ OKUMA — ${j.modalite || 'bilinmiyor'}${j.bolge ? ' · ' + j.bolge : ''} · ${j.tur === 'rapor' ? 'RAPOR' : 'GÖRÜNTÜ'} (${img.tur})\n` + E.map(satir).join('\n') +
      (j.sonuc ? `\nSonuç (rapordan): ${MASK(j.sonuc)}` : '') + (j.okunamayan ? `\nOkunamayan: ${MASK(j.okunamayan)}` : '') +
      `\n${tum.length ? '🦴 Anatomi açıldı; sorunlu yapılar işaretli. “sonraki bulgu” ile tek tek gez.' : '🦴 Bulgular 3B modelde işaretlenemedi.'}` +
      `\n⚠ Karar desteğidir, tanı değildir${gor ? '; GÖRÜNTÜ yorumları yapay zekâ tahminidir, radyolog raporuyla karşılaştır' : ''}. Görsel kaydedilmedi; okunması için yapay zekâ sağlayıcına gönderildi.`;
  }
  function goster(i) {
    if (!SON) return 'Henüz okunmuş bir radyoloji sonucu yok. “MR oku” ya da “röntgen raporunu oku” de.';
    const E = SON.E.filter(e => e.L.length); if (!E.length) return 'Son okumada anatomide işaretlenebilen bulgu yoktu.';
    const k = ((i % E.length) + E.length) % E.length, e = E[k];
    const et = `${e.b.yapi_tr || e.b.yapi_en}${e.b.seviye ? ' ' + e.b.seviye : ''}: ${e.b.bulgu}`;
    window.jarvisAnatomi.panel().then(() => window.jarvisAnatomi.isaretle(e.L, et)).catch(() => {});
    return `🦴 Bulgu ${k + 1}/${E.length}: ${et} → ${[...new Set(e.L.map(p => p.tr))].slice(0, 4).join(', ')} işaretleniyor (anatomi önde).`;
  }

  /* ---------- 5 · KOMUTLAR ---------- */
  let inp = null; const sec = () => { if (!inp) { inp = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*,application/pdf,.pdf,.dcm,application/dicom', hidden: true }); document.body.append(inp);
    inp.onchange = () => { const f = inp.files?.[0]; inp.value = ''; if (!f) return; const k = window.jarvisGec?.al?.(); try { bubble('note', `🩻 ${f.name || 'dosya'} okunuyor…`); } catch {} oku(f).then(t => { window.jarvisGec?.bas?.(k); bubble('ai', t); }).catch(e => { window.jarvisGec?.bas?.(k); bubble('ai', '⚠ Radyoloji okuma: ' + e.message); }); }; }
    try { inp.click(); } catch {} };
  const DUGME = '📂 Dosya seç';
  const ekleDugme = () => setTimeout(() => { const b = [...document.querySelectorAll('#feed .msg.ai')].at(-1); if (!b || !/RADYOLOJİ — dosya seç/.test(b.textContent) || b.querySelector('.radyoDugme')) return; const x = Object.assign(document.createElement('button'), { type: 'button', className: 'radyoDugme', textContent: DUGME }); x.onclick = sec; b.append(x); }, 60);
  const _lc = localCommand;
  localCommand = t0 => {
    const f = fold(String(t0 || '').replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, ''));
    if (/^((mr|mri|emar|mrg|rontgen|grafi|bt|tomografi|ultrason|usg|radyoloji|goruntu|goruntuleme|film|rapor|mr raporu|rontgen raporu|tomografi raporu|radyoloji raporu)(u|yu|i|yi|ni|nu|yi|yu)? (oku|yorumla|incele|degerlendir|analiz et|ac)( ve anatomide goster)?|(raporu|goruntuyu|filmi|mr i|mri) anatomide goster|radyoloji okuyucu|mr okuyucu)$/.test(f)) {
      sec(); ekleDugme(); return '🩻 RADYOLOJİ — dosya seç: rapor fotoğrafı/ekran görüntüsü, PDF rapor, görüntü (JPG/PNG) ya da sıkıştırılmamış DICOM (.dcm). Okuyup bulguları 3B anatomide işaretleyeceğim.\n(Pencere açılmadıysa aşağıdaki düğmeye dokun.)';
    }
    if (/^(sorunu|bulguyu|bulgulari|sorunlu yeri) (anatomide )?(goster|isaretle|getir)$|^(sorun nerede|sorun nerde)$/.test(f)) { const r = goster(sira); return r; }
    if (/^(sonraki bulgu|diger bulgu|bir sonraki bulgu)$/.test(f)) return goster(++sira);
    if (/^(onceki bulgu)$/.test(f)) return goster(--sira);
    const m = f.match(/^(\d{1,2}|birinci|ikinci|ucuncu|dorduncu|besinci|altinci)(?:inci|nci|uncu|ncu|unci)? ?bulgu(?:yu)? (goster|isaretle)$/); if (m) { const SO = { birinci: 1, ikinci: 2, ucuncu: 3, dorduncu: 4, besinci: 5, altinci: 6 }; return goster((sira = (SO[m[1]] || +m[1]) - 1)); }
    return _lc(t0);
  };
  /* bu modülün çıktıları sağlık verisidir: arşiv/öğrenme/iz günlükleri bunları yazmaz (plus.js, refleks.js, metabilis.js, ustbilis.js bakar) */
  window.jarvisHassas = t => /^\s*(SATÜRN\s*)?(🩻|🦴 Bulgu)/.test(String(t?.text ?? t ?? ''));
  window.jarvisRadyoloji = { oku, goster, eslestir, dicomOku, son: () => SON };
})();
