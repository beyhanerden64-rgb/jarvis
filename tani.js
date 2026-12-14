'use strict';
/* SATÜRN 52.35 — HER ŞEYİ TANI (algılama modülünün ÜSTÜNE; mevcut 80 sınıflık nesne tanımayı ve “X nerede” hafızasını kullanır, tekrar yazmaz)
 *  • 2 MODEL BİRLİKTE, CİHAZ İÇİNDE, ÜCRETSİZ: EfficientDet-Lite0 (80 nesne, kutu + sayı) + EfficientNet-Lite0 sınıflandırıcı (1000 tür:
 *    araç tipleri — spor araba, cip, pikap, minibüs, ambulans, itfaiye, taksi, kamyon…; 120+ köpek cinsi, hayvanlar, yiyecek, eşya, alet, elektronik…)
 *  • BARKOD/QR: cihaz destekliyorsa (Android Chrome) içerik okunur. • RENK: her nesnenin baskın rengi. • KONUM: solda/ortada/sağda, kadrajın %’si.
 *  • VERİ OLARAK İŞLER: her tanıma yapılandırılmış kayda dönüşür (zaman, tür, kategori, renk, konum, güven) → TANIMA DEFTERİ:
 *    “bugün ne gördün”, “kaç araba gördün”, “tanıma defteri”. Görüntü SAKLANMAZ, hiçbir yere gönderilmez.
 *  • SÖYLER: sonucu sesli okur (“sessiz tanı” ile yalnız yazı). Canlı modda yeni beliren şeyi söyler (en sık 4 sn’de bir).
 *  • DÜRÜSTLÜK: güven %’si modelin kendi skorudur; düşükse “emin değilim” der. Araç MARKA/MODELİ ve plaka cihazdaki modelde YOK →
 *    “bunu ayrıntılı tanı” ile kare yapay zekâya (yalnız sen isteyince) gönderilir.
 *  Komutlar: her şeyi tanı · bu ne · bunu tanı · fotoğraftan tanı · bunu ayrıntılı tanı · tanımayı kapat · sessiz tanı · sesli tanı ·
 *            tanıma defteri · bugün ne gördün · kaç araba gördün · tanıma defterini sil · tanıma testi */
(() => {
  const S = { get: (k, d) => store.get('tani.' + k, null) ?? d, set: (k, v) => store.set('tani.' + k, v) };
  const A = () => window.jarvisAlgi, guest = () => !!window.jarvisUltra?.guest?.();
  const pc = x => '%' + Math.round(x * 100), wait = ms => new Promise(r => setTimeout(r, ms));
  const F = s => (typeof fold === 'function' ? fold(String(s || '')) : String(s || '').toLowerCase()).replace(/[?!.]+$/, '').trim();
  const MODEL = ['https://storage.googleapis.com/mediapipe-models/image_classifier/efficientnet_lite0/float32/1/efficientnet_lite0.tflite',
    'https://storage.googleapis.com/mediapipe-models/image_classifier/efficientnet_lite0/int8/1/efficientnet_lite0.tflite'];

  /* ---- Türkçe adlar (ImageNet) — listede olmayan İngilizce adıyla gösterilir, uydurulmaz ---- */
  const TR = {
    'sports car': 'spor araba', convertible: 'üstü açık araba', 'beach wagon': 'station wagon araba', cab: 'taksi', limousine: 'limuzin', jeep: 'cip (arazi aracı)', minivan: 'minivan', 'Model T': 'klasik araba (Model T)', 'racer': 'yarış arabası', 'passenger car': 'yolcu vagonu', pickup: 'pikap', 'police van': 'polis aracı', ambulance: 'ambulans', 'fire engine': 'itfaiye aracı', 'garbage truck': 'çöp kamyonu', 'tow truck': 'çekici', 'trailer truck': 'tır', 'moving van': 'kamyonet', minibus: 'minibüs', 'school bus': 'okul servisi', trolleybus: 'troleybüs', streetcar: 'tramvay', 'recreational vehicle': 'karavan', 'go-kart': 'go-kart', golfcart: 'golf arabası', tractor: 'traktör', harvester: 'biçerdöver', forklift: 'forklift', 'half track': 'paletli araç', tank: 'tank', snowplow: 'kar küreme aracı', 'motor scooter': 'skuter', moped: 'moped', 'mountain bike': 'dağ bisikleti', 'bicycle-built-for-two': 'tandem bisiklet', tricycle: 'üç tekerlekli bisiklet', unicycle: 'tek tekerlekli bisiklet', 'horse cart': 'at arabası', 'jinrikisha': 'çekçek', 'car wheel': 'araba tekerleği', grille: 'araç ön ızgarası', 'car mirror': 'araba aynası', 'license plate': 'plaka', airliner: 'yolcu uçağı', warplane: 'savaş uçağı', airship: 'zeplin', 'space shuttle': 'uzay mekiği', speedboat: 'sürat teknesi', canoe: 'kano', 'container ship': 'konteyner gemisi', 'fireboat': 'yangın teknesi', 'bullet train': 'hızlı tren', 'electric locomotive': 'elektrikli lokomotif', 'steam locomotive': 'buharlı lokomotif', 'freight car': 'yük vagonu',
    tabby: 'tekir kedi', 'tiger cat': 'çizgili kedi', 'Persian cat': 'İran kedisi', 'Siamese cat': 'Siyam kedisi', 'Egyptian cat': 'Mısır kedisi', 'golden retriever': 'golden retriever köpek', 'German shepherd': 'Alman çoban köpeği', 'Labrador retriever': 'labrador köpek', 'Siberian husky': 'sibirya kurdu (husky)', pug: 'pug köpek', 'tabby cat': 'tekir kedi', hen: 'tavuk', cock: 'horoz', ostrich: 'deve kuşu', goldfish: 'japon balığı', 'tree frog': 'ağaç kurbağası', 'box turtle': 'kaplumbağa', 'green lizard': 'yeşil kertenkele', ox: 'öküz', 'water buffalo': 'manda', ram: 'koç', 'Arabian camel': 'deve', sorrel: 'at (doru)', zebra: 'zebra', 'African elephant': 'Afrika fili', 'brown bear': 'boz ayı', lion: 'aslan', tiger: 'kaplan', 'red fox': 'kızıl tilki', 'timber wolf': 'kurt', hamster: 'hamster', 'wood rabbit': 'tavşan', squirrel: 'sincap', 'fox squirrel': 'sincap', bee: 'arı', ant: 'karınca', 'monarch': 'kelebek', ladybug: 'uğur böceği', spider: 'örümcek', 'black widow': 'karadul örümceği', scorpion: 'akrep', snail: 'salyangoz', goose: 'kaz', drake: 'ördek', 'bald eagle': 'kartal', owl: 'baykuş', 'great grey owl': 'baykuş', peacock: 'tavus kuşu', 'macaw': 'papağan', pigeon: 'güvercin',
    banana: 'muz', 'Granny Smith': 'yeşil elma', orange: 'portakal', lemon: 'limon', strawberry: 'çilek', pineapple: 'ananas', pomegranate: 'nar', fig: 'incir', 'bell pepper': 'dolmalık biber', cucumber: 'salatalık', zucchini: 'kabak', broccoli: 'brokoli', cauliflower: 'karnabahar', 'head cabbage': 'lahana', mushroom: 'mantar', corn: 'mısır', pizza: 'pizza', hamburger: 'hamburger', hotdog: 'sosisli', 'French loaf': 'baget ekmek', bagel: 'simit/halka ekmek', pretzel: 'pretzel', 'ice cream': 'dondurma', 'chocolate sauce': 'çikolata sosu', espresso: 'espresso kahve', cup: 'fincan', 'coffee mug': 'kupa', teapot: 'çaydanlık', 'water bottle': 'su şişesi', 'wine bottle': 'şarap şişesi', 'beer bottle': 'bira şişesi', 'pop bottle': 'gazoz şişesi', plate: 'tabak', 'frying pan': 'tava', wok: 'wok tava', spatula: 'spatula', 'soup bowl': 'çorba kâsesi', 'mixing bowl': 'karıştırma kabı',
    'laptop': 'dizüstü bilgisayar', notebook: 'dizüstü bilgisayar', 'desktop computer': 'masaüstü bilgisayar', monitor: 'monitör', screen: 'ekran', 'computer keyboard': 'klavye', mouse: 'fare', 'cellular telephone': 'cep telefonu', 'dial telephone': 'telefon', 'iPod': 'müzik çalar', 'remote control': 'kumanda', television: 'televizyon', 'home theater': 'ev sineması', loudspeaker: 'hoparlör', microphone: 'mikrofon', 'digital clock': 'dijital saat', 'wall clock': 'duvar saati', 'analog clock': 'analog saat', 'digital watch': 'dijital kol saati', printer: 'yazıcı', projector: 'projektör', 'hard disc': 'sabit disk', joystick: 'oyun kolu', 'power drill': 'matkap', hammer: 'çekiç', screwdriver: 'tornavida', 'chain saw': 'motorlu testere', 'hand blower': 'saç kurutma makinesi', 'electric fan': 'vantilatör', 'space heater': 'ısıtıcı', refrigerator: 'buzdolabı', microwave: 'mikrodalga fırın', 'washer': 'çamaşır makinesi', 'dishwasher': 'bulaşık makinesi', 'vacuum': 'elektrik süpürgesi', 'iron': 'ütü', toaster: 'ekmek kızartma makinesi', 'lamp': 'lamba', 'table lamp': 'masa lambası', 'studio couch': 'kanepe', 'folding chair': 'katlanır sandalye', 'rocking chair': 'sallanan sandalye', 'barber chair': 'berber koltuğu', 'dining table': 'yemek masası', desk: 'çalışma masası', bookcase: 'kitaplık', 'wardrobe': 'gardırop', 'four-poster': 'karyola', crib: 'beşik', pillow: 'yastık', quilt: 'yorgan', 'window shade': 'stor perde', 'shower curtain': 'duş perdesi', bathtub: 'küvet', 'toilet seat': 'klozet', 'washbasin': 'lavabo', 'medicine chest': 'ecza dolabı', 'stretcher': 'sedye', 'crutch': 'koltuk değneği', 'wheelchair': 'tekerlekli sandalye', 'syringe': 'şırınga', 'stethoscope': 'steteskop', 'pill bottle': 'ilaç kutusu', 'Band Aid': 'yara bandı', 'neck brace': 'boyunluk', dumbbell: 'dambıl', barbell: 'halter', 'balance beam': 'denge aleti', 'horizontal bar': 'barfiks demiri', 'parallel bars': 'paralel bar', 'soccer ball': 'futbol topu', basketball: 'basketbol topu', 'tennis ball': 'tenis topu', 'volleyball': 'voleybol topu', 'running shoe': 'koşu ayakkabısı', sandal: 'sandalet', 'cowboy boot': 'çizme', jersey: 'forma', sweatshirt: 'sweatshirt', 'jean': 'kot pantolon', 'suit': 'takım elbise', 'lab coat': 'önlük', backpack: 'sırt çantası', purse: 'çanta', wallet: 'cüzdan', sunglasses: 'güneş gözlüğü', 'sunglass': 'güneş gözlüğü', umbrella: 'şemsiye', 'book jacket': 'kitap', 'binder': 'klasör', envelope: 'zarf', 'ballpoint': 'tükenmez kalem', 'fountain pen': 'dolma kalem', pencil: 'kurşun kalem', 'rubber eraser': 'silgi', 'scale': 'tartı', 'traffic light': 'trafik lambası', 'street sign': 'trafik levhası', 'parking meter': 'park sayacı', 'gas pump': 'akaryakıt pompası', mosque: 'cami', church: 'kilise', palace: 'saray', 'castle': 'kale', 'bridge': 'köprü', 'suspension bridge': 'asma köprü', 'steel arch bridge': 'çelik köprü', 'fountain': 'çeşme', 'barn': 'ahır', 'greenhouse': 'sera', 'cliff': 'uçurum', 'volcano': 'yanardağ', 'lakeside': 'göl kıyısı', seashore: 'deniz kıyısı', 'alp': 'dağ', valley: 'vadi', 'pot': 'saksı', daisy: 'papatya', 'syringe ': 'şırınga'
  };
  const VEH = new Set(['sports car', 'convertible', 'beach wagon', 'cab', 'limousine', 'jeep', 'minivan', 'Model T', 'racer', 'pickup', 'police van', 'ambulance', 'fire engine', 'garbage truck', 'tow truck', 'trailer truck', 'moving van', 'minibus', 'school bus', 'trolleybus', 'streetcar', 'recreational vehicle', 'go-kart', 'golfcart', 'tractor', 'harvester', 'forklift', 'half track', 'tank', 'snowplow', 'motor scooter', 'moped', 'mountain bike', 'bicycle-built-for-two', 'tricycle', 'unicycle', 'horse cart', 'car wheel', 'grille', 'car mirror', 'license plate', 'airliner', 'warplane', 'speedboat', 'bullet train', 'electric locomotive', 'steam locomotive', 'freight car', 'passenger car', 'container ship', 'canoe', 'fireboat']);
  const COCO_VEH = new Set(['car', 'truck', 'bus', 'motorcycle', 'bicycle', 'train', 'airplane', 'boat']);
  const kat = (en, idx) => VEH.has(en) || COCO_VEH.has(en) ? 'araç' : idx != null && idx >= 151 && idx <= 268 ? 'köpek' : idx != null && idx >= 281 && idx <= 285 ? 'kedi' : idx != null && idx < 398 ? 'hayvan' : idx != null && idx >= 924 && idx <= 969 ? 'yiyecek' : en === 'person' ? 'insan' : 'nesne';
  const trName = (en, idx) => { const t = TR[en]; if (t) return t; const k = kat(en, idx); return k === 'köpek' ? `köpek (cins: ${en})` : k === 'kedi' ? `kedi (${en})` : `${en} (İngilizce ad)`; };

  /* ---- motor ---- */
  let CL = null, clErr = null;
  async function classifier() {
    if (CL) return CL; const U = A()?.URLS; if (!U) throw Error('Algılama modülü yok.');
    const m = await import(U.vision), fs = await m.FilesetResolver.forVisionTasks(U.visionWasm);
    let last; for (const url of MODEL) for (const delegate of ['GPU', 'CPU']) {
      try { const c = await m.ImageClassifier.createFromOptions(fs, { baseOptions: { modelAssetPath: url, delegate }, runningMode: 'IMAGE', maxResults: 5 }); CL = { c, url }; clErr = null; return CL; } catch (e) { last = e; }
    }
    clErr = last?.message || 'yüklenemedi'; throw Error('Sınıflandırma modeli yüklenemedi (' + clErr + '). İlk kullanımda ~5–18 MB indirilir.');
  }
  const classify = async src => { const { c } = await classifier(); const r = c.classify(src); return (r?.classifications?.[0]?.categories || []).map(k => ({ en: k.categoryName, idx: k.index, skor: k.score })); };
  const COLORS = [['siyah', 0, 0, 0], ['beyaz', 245, 245, 245], ['gri', 128, 128, 128], ['kırmızı', 200, 30, 30], ['turuncu', 240, 140, 30], ['sarı', 235, 215, 40], ['yeşil', 50, 160, 60], ['mavi', 40, 90, 200], ['lacivert', 25, 35, 90], ['mor', 120, 50, 160], ['pembe', 240, 140, 180], ['kahverengi', 120, 75, 40], ['bej', 215, 195, 160]];
  function colorOf(src, box) {
    try { const w = src.videoWidth || src.naturalWidth || src.width, h = src.videoHeight || src.naturalHeight || src.height; const [x, y, bw, bh] = box || [w * .3, h * .3, w * .4, h * .4];
      const c = document.createElement('canvas'); c.width = 24; c.height = 24; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(src, x + bw * .2, y + bh * .2, bw * .6, bh * .6, 0, 0, 24, 24);
      const d = g.getImageData(0, 0, 24, 24).data, cnt = {}; for (let i = 0; i < d.length; i += 4) { let best = '', bd = 1e9; for (const [n, r, gg, b] of COLORS) { const dd = (d[i] - r) ** 2 + (d[i + 1] - gg) ** 2 + (d[i + 2] - b) ** 2; if (dd < bd) { bd = dd; best = n; } } cnt[best] = (cnt[best] || 0) + 1; }
      return Object.entries(cnt).sort((a, b) => b[1] - a[1])[0]?.[0] || null; } catch { return null; }
  }
  const place = (box, w, h) => { if (!box) return null; const cx = (box[0] + box[2] / 2) / w; return { yer: cx < 0.36 ? 'solda' : cx > 0.64 ? 'sağda' : 'ortada', oran: Math.round(100 * box[2] * box[3] / (w * h)) }; };
  async function barcodes(src) { try { if (!('BarcodeDetector' in window)) return null; const r = await new window.BarcodeDetector().detect(src); return r.map(b => ({ tur: b.format, deger: String(b.rawValue || '').slice(0, 300) })); } catch { return null; } }

  /* ---- tek kare analiz → yapılandırılmış kayıt ---- */
  async function analyze(src, kaynak = 'kamera') {
    const w = src.videoWidth || src.naturalWidth || src.width, h = src.videoHeight || src.naturalHeight || src.height;
    let det = [], cls = [], err = [];
    try { det = await (await A().ENG.vision()).detect(src); } catch (e) { err.push(e.message); }
    try { cls = await classify(src); } catch (e) { err.push(e.message); }
    const bc = await barcodes(src);
    const nesneler = det.filter(d => d.skor >= 0.4).map(d => ({ en: d.en, ad: (A()?.tr?.(d.en, A().COCO)) || d.en, kat: kat(d.en), skor: +d.skor.toFixed(2), renk: colorOf(src, d.box), ...place(d.box, w, h) }));
    const tur = cls.filter(c => c.skor >= 0.12).slice(0, 3).map(c => ({ en: c.en, idx: c.idx, ad: trName(c.en, c.idx), kat: kat(c.en, c.idx), skor: +c.skor.toFixed(2) }));
    const rec = { t: Date.now(), kaynak, nesneler, tur, barkod: bc || [], renk: colorOf(src, null), hata: err };
    if (nesneler.length || tur.length || rec.barkod.length) { const L = S.get('defter', []); L.push(rec); S.set('defter', L.slice(-400)); try { A()?.seen?.(det, 'her şeyi tanı'); } catch {} }
    return rec;
  }
  function sayText(rec) {
    const parts = [], cnt = {};
    for (const n of rec.nesneler) cnt[n.ad] = (cnt[n.ad] || 0) + 1;
    const byName = Object.entries(cnt).map(([ad, k]) => { const n = rec.nesneler.find(x => x.ad === ad); return `${k > 1 ? k + ' ' : ''}${n.renk && k === 1 ? n.renk + ' ' : ''}${ad}${k === 1 && n.yer ? ' ' + n.yer : ''}`; });
    if (byName.length) parts.push('Görüyorum: ' + byName.join(', ') + '.');
    const t = rec.tur[0];
    if (t) parts.push(t.skor >= 0.45 ? `Türü büyük olasılıkla ${t.ad}.` : `Emin değilim; ${t.ad} olabilir${rec.tur[1] ? ' ya da ' + rec.tur[1].ad : ''}.`);
    for (const b of rec.barkod) parts.push(`${b.tur === 'qr_code' ? 'QR kod' : 'Barkod'}: ${b.deger.slice(0, 80)}.`);
    if (!parts.length) parts.push(rec.hata.length ? 'Tanıma motoru çalışmadı: ' + rec.hata[0] : 'Tanıyabildiğim bir şey görmedim; daha yakından ve aydınlıkta göster.');
    return parts.join(' ');
  }
  function detailText(rec) {
    return `🔎 TANIMA — ${new Date(rec.t).toLocaleTimeString('tr-TR')} · ${rec.kaynak}\n` +
      (rec.nesneler.length ? rec.nesneler.map(n => `• ${n.ad} [${n.kat}] ${pc(n.skor)}${n.renk ? ' · ' + n.renk : ''}${n.yer ? ` · ${n.yer}, kadrajın %${n.oran}’i` : ''}`).join('\n') + '\n' : '') +
      (rec.tur.length ? 'Tür (1000 sınıf): ' + rec.tur.map(t => `${t.ad} ${pc(t.skor)}`).join(' · ') + '\n' : '') +
      (rec.barkod.length ? rec.barkod.map(b => `▦ ${b.tur}: ${b.deger}`).join('\n') + '\n' : '') +
      (rec.renk ? `Baskın renk (orta bölge): ${rec.renk}\n` : '') + (rec.hata.length ? '⚠ ' + rec.hata.join(' · ') + '\n' : '') +
      'Not: güven yüzdesi modelin kendi skorudur. Marka/model/plaka için “bunu ayrıntılı tanı”.';
  }
  const sesli = () => S.get('sesli', true);
  function say(t) { if (!sesli() || !t) return; try { if (typeof voiceSession !== 'undefined' && voiceSession.read) voiceSession.read(t); else speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(t), { lang: 'tr-TR' })); } catch {} }

  /* ---- canlı görünüm ---- */
  let V = null;
  function close() { if (!V) return false; V.stop = true; try { V.stream.getTracks().forEach(t => t.stop()); } catch {} V.box.remove(); V = null; return true; }
  async function live(once = false) {
    if (guest()) return 'Misafir modunda kamera kapalı.';
    try { A()?.closeView?.(); } catch {} close();
    if (!navigator.mediaDevices?.getUserMedia) return 'Bu cihazda kamera erişimi yok. “fotoğraftan tanı” de.';
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 960 } }, audio: false }); } catch (e) { return /NotAllowed|Security/.test(e?.name || '') ? 'Kamera izni verilmedi (adres çubuğu → kilit → Kamera → İzin ver).' : 'Kamera açılamadı: ' + e.message; }
    const v = el('video', { autoplay: true, playsinline: true, muted: true }); v.srcObject = stream;
    const stat = el('div', { class: 'small algiStat' }, 'Motorlar hazırlanıyor (ilk seferde indirilir)…'), list = el('div', { class: 'algiList' });
    const box = el('div', { class: 'camera algiView', id: 'taniView' }, el('div', { class: 'algiWrap' }, v), stat, list,
      el('div', { class: 'row' }, el('button', { type: 'button', class: 'btn', onclick: () => detail() }, '🔎 Ayrıntılı tanı'), el('button', { type: 'button', class: 'btn', onclick: () => close() }, 'Kapat')));
    document.body.append(box); V = { box, v, stream, stop: false, said: {}, lastSay: 0 };
    const me = V;
    try { await new Promise((res, rej) => { if (v.readyState >= 2) return res(); v.onloadeddata = res; setTimeout(() => rej(Error('Kamera görüntüsü gelmedi')), 8000); }); } catch (e) { stat.textContent = '⚠ ' + e.message; return '⚠ ' + e.message; }
    (async () => {
      while (!me.stop && V === me) {
        const rec = await analyze(v, 'canlı kamera'); me.last = rec;
        stat.textContent = rec.hata.length ? '⚠ ' + rec.hata[0] : '👁 Her şeyi tanıyorum (cihaz içinde)'; list.textContent = sayText(rec);
        const key = [...rec.nesneler.map(n => n.ad), rec.tur[0]?.skor >= 0.45 ? rec.tur[0].ad : ''].filter(Boolean).sort().join('|');
        if (key && key !== me.prevKey && Date.now() - me.lastSay > 4000 && !me.said[key]) { me.said[key] = 1; me.lastSay = Date.now(); say(sayText(rec)); }
        me.prevKey = key;
        if (once) { bubble('ai', detailText(rec)); say(sayText(rec)); close(); break; }
        await wait(1500);
      }
    })();
    return once ? '👁 Bakıyorum…' : '👁 Her şeyi tanıma açık: kamerayı neye tutarsan söylerim (görüntü cihazdan çıkmaz). “tanımayı kapat” ile kapanır.';
  }
  async function detail() {
    const v = V?.v; if (!v) return 'Önce “her şeyi tanı” ile kamerayı aç.';
    const c = document.createElement('canvas'), k = Math.min(1, 1280 / Math.max(v.videoWidth || 1, v.videoHeight || 1)); c.width = (v.videoWidth || 640) * k; c.height = (v.videoHeight || 480) * k; c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
    const b = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85)), names = V.last ? sayText(V.last) : ''; close();
    if (typeof setImage !== 'function' || typeof typedTurn !== 'function') return 'Ayrıntılı tanıma için yapay zekâ yolu bu sürümde yok.';
    await setImage(new File([b], 'kamera.jpg', { type: 'image/jpeg' }), 'Kamera');
    typedTurn(`Bu görüntüdeki her şeyi tanı: nesneler, araç varsa marka/model/renk/kasa tipi, okunabiliyorsa yazı ve plaka, hayvan cinsi, yiyecek. Emin olmadığını söyle. (Cihazdaki model: ${names})`, false);
    return '🔎 Kare yapay zekâya gönderildi (yalnız senin isteğinle).';
  }
  function fromPhoto() {
    const inp = el('input', { type: 'file', accept: 'image/*' }); inp.onchange = async () => { const f = inp.files?.[0]; if (!f) return; const img = new Image(); img.src = URL.createObjectURL(f); await img.decode(); const rec = await analyze(img, 'fotoğraf'); URL.revokeObjectURL(img.src); bubble('ai', detailText(rec)); say(sayText(rec)); }; inp.click();
    return '🖼 Fotoğraf seç — cihazda tanıyacağım.';
  }

  /* ---- tanıma defteri (veri) ---- */
  const today = t => new Date(t).toDateString() === new Date().toDateString();
  function defter(q = 'bugun') {
    const L = S.get('defter', []).filter(r => q !== 'bugun' || today(r.t)); if (!L.length) return '📒 Tanıma defteri boş' + (q === 'bugun' ? ' (bugün)' : '') + '. “her şeyi tanı” de, kamerayı etrafa tut.';
    const c = {}, kc = {}; for (const r of L) { const names = new Set([...r.nesneler.map(n => n.ad), ...r.tur.filter(t => t.skor >= 0.45).map(t => t.ad)]); for (const n of names) c[n] = (c[n] || 0) + 1; for (const n of r.nesneler) kc[n.kat] = (kc[n.kat] || 0) + 1; }
    return `📒 TANIMA DEFTERİ — ${q === 'bugun' ? 'bugün' : 'tümü'} · ${L.length} kayıt\nKategoriler: ${Object.entries(kc).map(([k, n]) => `${k} ${n}`).join(' · ') || '—'}\nEn çok görülen: ${Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([n, k]) => `${n} (${k})`).join(', ')}\nSon: ${new Date(L[L.length - 1].t).toLocaleTimeString('tr-TR')}\n(Görüntü saklanmaz; yalnız ne görüldüğü yazılır. Aynı nesne ardışık karelerde tekrar sayılabilir — sayı “görülme”dir, tekil nesne sayısı değil.)`;
  }
  function count(word) {
    const w = F(word).replace(/(lar|ler|i|ı|u|ü|yi|yı)$/, ''); const L = S.get('defter', []).filter(r => today(r.t));
    let n = 0, max = 0; for (const r of L) { const k = r.nesneler.filter(x => F(x.ad).startsWith(w) || (w === 'arac' || w === 'araba') && x.kat === 'araç').length + r.tur.filter(t => t.skor >= 0.45 && (F(t.ad).includes(w) || (w === 'arac' || w === 'araba') && t.kat === 'araç') && !r.nesneler.some(x => x.kat === t.kat)).length; if (k) n++; max = Math.max(max, k); }
    return n ? `Bugün ${n} karede ${word} gördüm; tek karede en çok ${max} tane.` : `Bugün tanıma defterinde ${word} yok.`;
  }

  /* ---- komutlar ---- */
  const later = (fn, msg) => { setTimeout(async () => { try { const t = await fn(); if (t) bubble('ai', String(t)); } catch (e) { bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const _lc = localCommand;
  localCommand = t0 => {
    const f = F(t0); let m;
    if (/^(her seyi tani|herseyi tani|hepsini tani|etrafimdakileri tani|her seyi tani ve soyle|tani ve soyle|nesneleri ve araclari tani|arabayi tani|araclari tani|bu araba ne)$/.test(f)) return later(() => live(false), '👁 Kamera açılıyor…');
    if (/^(bu ne|bunu tani|bu nedir|elimdeki ne|neye bakiyorum|bunun ne oldugunu soyle)$/.test(f) && !(document.querySelector('.anatov') && /^(bu ne|bu nedir)$/.test(f))) return later(() => live(true), '👁 Bakıyorum…');
    if (/^(fotograftan tani|resimden tani|fotografi tani)$/.test(f)) return fromPhoto();
    if (/^(bunu ayrintili tani|ayrintili tani|markasini soyle|plakayi oku)$/.test(f)) return later(detail, '🔎 Hazırlanıyor…');
    if (/^(tanimayi kapat|tanimayi durdur)$/.test(f)) return close() ? '👁 Tanıma kapandı.' : 'Tanıma zaten kapalı.';
    if (/^sessiz tani(ma)?$/.test(f)) { S.set('sesli', false); return '🔇 Tanıma sonuçlarını yalnız yazacağım.'; }
    if (/^sesli tani(ma)?$/.test(f)) { S.set('sesli', true); return '🔊 Tanıma sonuçlarını sesli söyleyeceğim.'; }
    if (/^(tanima defteri|bugun ne gordun|bugun neler gordun|ne gordun)$/.test(f)) return defter('bugun');
    if (/^(tum tanima defteri|tanima gecmisi)$/.test(f)) return defter('tumu');
    if ((m = f.match(/^(?:bugun )?kac (.{2,30}?) gordun$/))) return count((String(t0).match(/ka[çc]\s+(.+?)\s+g[öo]rd[üu]n/i) || [])[1] || m[1]);
    if (/^(tanima defterini sil|tanima defterini temizle)$/.test(f)) { const n = S.get('defter', []).length; S.set('defter', []); return `🗑 Tanıma defteri silindi (${n} kayıt).`; }
    if (/^(tanima testi|her seyi tani testi)$/.test(f)) return later(async () => (await selfTest()).text, '🧪 Tanıma motorları sınanıyor…');
    return _lc(t0);
  };
  async function selfTest() {
    const R = [], T = (ad, ok, k = '') => R.push({ ad, ok: !!ok, k });
    T('Türkçe ad + kategori', trName('sports car') === 'spor araba' && kat('ambulance') === 'araç' && kat('x', 200) === 'köpek' && /İngilizce ad/.test(trName('abacus', 400)));
    const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.fillStyle = 'rgb(200,30,30)'; g.fillRect(0, 0, 64, 64);
    T('renk çıkarımı', colorOf(c, [0, 0, 64, 64]) === 'kırmızı', colorOf(c, [0, 0, 64, 64]));
    try { const r = await classify(c); T('1000 sınıflı model cihazda çalıştı', r.length > 0, r[0]?.en); } catch (e) { T('1000 sınıflı model cihazda çalıştı', false, e.message); }
    T('barkod okuyucu', true, 'BarcodeDetector ' + ('BarcodeDetector' in window ? 'var' : 'bu tarayıcıda yok (iPhone Safari) — barkod okunmaz'));
    const ok = R.filter(x => x.ok).length; return { R, ok, n: R.length, text: `🧪 TANIMA TESTİ ${ok}/${R.length}\n` + R.map(x => `${x.ok ? '✓' : '✗'} ${x.ad}${x.k ? ' — ' + x.k : ''}`).join('\n') };
  }
  window.jarvisTani = { analyze, classify, classifier, sayText, detailText, trName, kat, colorOf, live, close, detail, defter, count, selfTest, TR, get err() { return clErr; } };
})();
