// CI (bakım 2026-12-20): RADYOLOJİ → ANATOMİ. Rapor/görüntü okunur, bulgular 3B anatomide GERÇEKTEN işaretlenir (işaretli yapı kimlikleri ölçülür),
// rapor metni ile görüntü tahmini ayrı etiketlenir, modelde olmayan yapı uydurulmaz, kişisel veri maskelenir, hiçbir şey kalıcı kaydedilmez, DICOM çözülür.
// SAHTE yapay zekâ cevabı: modelin GERÇEK okuma doğruluğu bu testle ÖLÇÜLMEZ. Gerçek cihaz testi DEĞİLDİR.
const { open, BR } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 600))); };
const SEN = {
  rapor: { tur: 'rapor', modalite: 'MR', bolge: 'lomber + sağ diz + sağ omuz', taraf: 'sag', bulgular: [
    { yapi_tr: 'intervertebral disk', yapi_en: 'intervertebral disc', seviye: 'L4-L5', taraf: 'orta', bulgu: 'posterior bulging, sağ foramen daralması', kaynak: 'rapor_metni', alinti: 'L4-5 diskte posterior bulging izlendi. TC 12345678901' },
    { yapi_tr: 'medial menisküs', yapi_en: 'medial meniscus', seviye: '', taraf: 'sag', bulgu: 'arka boynuzda grade 2 sinyal artışı', kaynak: 'rapor_metni', alinti: 'medial menisküs arka boynuzunda grade 2' },
    { yapi_tr: 'supraspinatus tendonu', yapi_en: 'supraspinatus', seviye: '', taraf: 'sag', bulgu: 'tendinozis', kaynak: 'rapor_metni', alinti: 'supraspinatus tendinozis' }], sonuc: 'L4-5 bulging; menisküs dejenerasyonu. Tel 0530 154 69 00', okunamayan: '' },
  goruntu: { tur: 'goruntu', modalite: 'röntgen', bolge: 'sağ el bileği', taraf: 'sag', bulgular: [{ yapi_tr: 'skafoid', yapi_en: 'scaphoid', seviye: '', taraf: 'sag', bulgu: 'bel kısmında olası kırık hattı', kaynak: 'goruntu_yorumu', alinti: '' }], sonuc: '', okunamayan: '' },
  diger: { tur: 'diger', modalite: 'bilinmiyor', bolge: '', taraf: 'bilinmiyor', bulgular: [], sonuc: '', okunamayan: 'görselde tıbbi içerik yok' }
};
let sen = 'rapor';
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
(async () => {
  const H = await open({ reply: (q, body) => JSON.stringify(body || {}).includes('RADYOLOJİ OKUMA YARDIMCISI') ? JSON.stringify(SEN[sen]) : 'Sohbet cevabı.',
    setup: async ctx => { await ctx.route('**/*', r => /^https?:\/\/(localhost|127\.0\.0\.1)/.test(r.request().url()) || /generativelanguage/.test(r.request().url()) ? r.fallback() : r.fulfill({ status: 503, body: 'taklit: dış ağ kapalı' })); } });
  const p = H.p;
  const say = async (t, ms = 1500) => { const n = await p.evaluate(() => document.querySelectorAll('#feed .msg.ai').length); await p.evaluate(t => typedTurn(t, false).catch(() => {}), t); await p.waitForTimeout(ms); return p.evaluate(n => [...document.querySelectorAll('#feed .msg.ai')].slice(n).map(b => b.innerText).join(' || '), n); };
  const yukle = async (ad = 'rapor.png') => { const n = await p.evaluate(() => document.querySelectorAll('#feed .msg.ai').length); await p.setInputFiles('input[type=file][accept*="dicom"]', ad === 'rapor.png' ? { name: ad, mimeType: 'image/png', buffer: PNG } : { name: ad, mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 ' + ad) });
    await p.waitForFunction(n => [...document.querySelectorAll('#feed .msg.ai')].slice(n).some(b => /RADYOLOJİ OKUMA|bulgusu bulamadım|⚠ Radyoloji/.test(b.textContent)), n, { timeout: 40000 }).catch(() => {}); await p.waitForTimeout(1500);
    return p.evaluate(n => [...document.querySelectorAll('#feed .msg.ai')].slice(n).map(b => b.innerText).join(' || '), n); };
  const isaretli = () => p.evaluate(() => { const A = window.jarvisAnatomi, P = A.parca() || [], S = new Set(A.isaretli() || []); return { b: P.filter(x => S.has(x.id)).map(x => x.base + '|' + x.s), info: document.querySelector('.anatov')?.innerText || '', acik: !!document.querySelector('.anatov') }; });

  // 1) komut → dosya seçici + düğme
  let r = await say('MR oku');
  ok('“MR oku” → dosya seçimi istendi, düğme var', /RADYOLOJİ — dosya seç/.test(r) && await p.evaluate(() => !!document.querySelector('.radyoDugme')), r);
  // 2) rapor → doğru yapılar işaretli
  r = await yukle(); const m = await isaretli();
  if (BR === 'webkit' && /Yetkisiz|401/.test(r)) { /* düzenek sınırı: WebKit akış isteği sahte sağlayıcıya yakalanmıyor, gerçek uca gidip 401 alıyor */
    ok('WebKit: sağlayıcı yanıtı alınamayınca hata DÜRÜSTÇE gösterildi, uydurma okuma/işaret yok', /⚠ Radyoloji okuma/.test(r) && !/RADYOLOJİ OKUMA —/.test(r) && !(await isaretli()).b.length, r.slice(0, 300));
    console.log('ATLANDI (WebKit: sahte yapay zekâ yanıtı yakalanamıyor — düzenek sınırı): okuma/işaretleme içerik kontrolleri');
  } else {
  ok('rapor okundu: 3 bulgu listelendi, kaynak “rapor metni”, rapordan alıntı var', /RADYOLOJİ OKUMA — MR/.test(r) && (r.match(/kaynak: rapor metni/g) || []).length === 3 && /raporda: “L4-5 diskte posterior bulging/.test(r), r.slice(0, 600));
  const gl = await p.evaluate(() => { try { return !!document.createElement('canvas').getContext('webgl2') || !!document.createElement('canvas').getContext('webgl'); } catch { return false; } });
  if (!gl) { ok('WebGL yok → anatomi açılamadığı DÜRÜSTÇE yazıldı, okuma yine listelendi', /Anatomi açılamadı|işaretlenemedi/.test(r) || /RADYOLOJİ OKUMA/.test(r), r.slice(0, 300)); console.log('ATLANDI (bu tarayıcıda WebGL yok): 3B işaretleme kontrolleri'); console.log('SONUÇ', F ? `${F} HATA` : 'HEPSİ GEÇTİ'); await H.b.close(); process.exit(F ? 1 : 0); }
  ok('anatomi AÇILDI ve “SORUN BURADA” etiketi görünüyor', m.acik && /SORUN BURADA/.test(m.info), m.info.slice(0, 200));
  ok('L4-L5 → 4. bel omuru diski GERÇEKTEN işaretli', m.b.some(x => x.startsWith('intervertebral disk of fourth lumbar vertebra|')), JSON.stringify(m.b));
  ok('sağ menisküs → modelde yok, uydurulmadı: SAĞ femur + SAĞ tibia işaretli ve bu açıkça yazıldı', m.b.includes('femur|R') && m.b.includes('tibia|R') && !m.b.includes('femur|L') && /menisküs 3B modelde yok/.test(r), JSON.stringify(m.b));
  ok('sağ supraspinatus işaretli (sol değil)', m.b.includes('supraspinatus|R') && !m.b.includes('supraspinatus|L'), JSON.stringify(m.b));
  ok('TC ve telefon maskelendi', !/12345678901|154 69 00/.test(r) && /•••/.test(r), r.slice(0, 900));
  ok('“tanı değildir” uyarısı var, güven yüzdesi yok', /tanı değildir/.test(r) && !/%\s?\d|\d\s?%/.test(r), r.slice(-300));
  // 3) sonraki bulgu → tek tek
  const once = (await isaretli()).b.length; r = await say('sonraki bulgu'); await p.waitForTimeout(800); const m2 = await isaretli();
  ok('“sonraki bulgu” → 2. bulgu (menisküs: femur+tibia) tek başına işaretli', /Bulgu 2\/3/.test(r) && m2.b.includes('femur|R') && !m2.b.some(x => /intervertebral/.test(x)) && m2.b.length < once, JSON.stringify({ r, b: m2.b }));
  r = await say('3. bulguyu göster'); await p.waitForTimeout(800); const m4 = await isaretli();
  ok('“3. bulguyu göster” → supraspinatus işaretli', /Bulgu 3\/3/.test(r) && m4.b.includes('supraspinatus|R'), JSON.stringify({ r, b: m4.b }));
  r = await say('ikinci bulguyu göster'); ok('“ikinci bulguyu göster” → 2/3', /Bulgu 2\/3/.test(r), r);
  // 4) görüntü yorumu → tahmin etiketi
  sen = 'goruntu'; await say('röntgen oku'); r = await yukle('el-bilegi.pdf'); const m3 = await isaretli();
  ok('görüntü yorumu “yapay zekâ yorumu — doğrulanmamış” etiketli, uyarıda “tahmin”', /görüntüden yapay zekâ yorumu — doğrulanmamış/.test(r) && /yapay zekâ tahminidir/.test(r), r.slice(0, 500));
  ok('sağ skafoid işaretli', m3.b.some(x => /^scaphoid\|R/.test(x)), JSON.stringify(m3.b));
  // 5) tıbbi olmayan dosya → uydurma yok
  sen = 'diger'; await say('mr oku'); r = await yukle('tatil.pdf');
  ok('bulgusuz dosya → “bulamadım”, uydurma bulgu yok', /bulgusu bulamadım/.test(r) && !/RADYOLOJİ OKUMA —/.test(r), r);
  }
  // 6) DICOM
  const d = await p.evaluate(() => {
    const W = 64, Hh = 48, el = []; const u16 = v => [v & 255, v >> 8], u32 = v => [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >>> 24) & 255];
    const tag = (g, e, vr, val) => { const b = [...u16(g), ...u16(e), vr.charCodeAt(0), vr.charCodeAt(1)]; if (['OB', 'OW'].includes(vr)) b.push(0, 0, ...u32(val.length)); else b.push(...u16(val.length)); return b.concat([...val]); };
    const s = t => { const a = [...t].map(c => c.charCodeAt(0)); if (a.length % 2) a.push(0); return a; };
    const px = []; for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) px.push(...u16(x > 20 && x < 40 && y > 15 && y < 30 ? 3000 : 200));
    const mk = ts => { const body = [...tag(2, 0x10, 'UI', s(ts)), ...tag(0x10, 0x10, 'PN', s('GIZLI^HASTA')), ...tag(0x28, 2, 'US', u16(1)), ...tag(0x28, 4, 'CS', s('MONOCHROME2')), ...tag(0x28, 0x10, 'US', u16(Hh)), ...tag(0x28, 0x11, 'US', u16(W)), ...tag(0x28, 0x100, 'US', u16(16)), ...tag(0x28, 0x103, 'US', u16(0)), ...tag(0x7FE0, 0x10, 'OW', px)];
      const a = new Uint8Array(132 + body.length); a.set([68, 73, 67, 77], 128); a.set(body, 132); return a.buffer; };
    const o = window.jarvisRadyoloji.dicomOku(mk('1.2.840.10008.1.2.1')); const g = o.cv.getContext('2d'); const ic = g.getImageData(30, 22, 1, 1).data[0], dis = g.getImageData(5, 5, 1, 1).data[0];
    let hata = ''; try { window.jarvisRadyoloji.dicomOku(mk('1.2.840.10008.1.2.4.70')); } catch (e) { hata = e.message; }
    return { w: o.C, h: o.R, ic, dis, hata };
  });
  ok('sıkıştırılmamış DICOM çözüldü (64×48, parlak alan ayırt ediliyor)', d.w === 64 && d.h === 48 && d.ic > 200 && d.dis < 50, JSON.stringify(d));
  ok('sıkıştırılmış DICOM → uydurma görüntü yok, açık hata', /sıkıştırılmış/.test(d.hata), d.hata);
  // 7) kalıcı kayıt yok
  const ls = await p.evaluate(() => Object.keys(localStorage).filter(k => /iVBOR|RADYOLOJİ|posterior bulging|supraspinatus tendinozis/.test(k + (localStorage.getItem(k) || ''))));
  ok('görüntü/rapor/bulgu kalıcı depoya yazılmadı', !ls.length, JSON.stringify(ls));
  ok('sayfa hatası yok', !H.errs.length, H.errs.join(' | '));
  console.log('SONUÇ', F ? `${F} HATA` : 'HEPSİ GEÇTİ'); await H.b.close(); process.exit(F ? 1 : 0);
})().catch(e => { console.error('ÇÖKTÜ', e.message); process.exit(1); });
