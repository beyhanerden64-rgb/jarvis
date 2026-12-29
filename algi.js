'use strict';
/* SATÜRN 42 — ÇOK BOYUTLU ALGILAMA (planın 71–80. maddeleri). Hepsi ÜCRETSİZ; görüntü ve ses CİHAZ İÇİNDE işlenir, hiçbir yere gönderilmez/saklanmaz.
 *  71 Nesne tanıma        — MediaPipe EfficientDet-Lite0 (80 sınıf, Türkçe adlar); kamera ya da fotoğraf
 *  72 Gerçek zamanlı      — canlı kamerada saniyede ~4 kare, kutular + liste; “ayrıntılı sor” kareyi yapay zekâya yollar (yalnız sen basınca)
 *  73 İzinli yüz doğrulama — açık onayla 5 örnekten yüz imzası (128 sayı) yalnız bu cihazda; doğrulamada mesafe ≤ 0,5. Kilit/ödeme için DEĞİL (fotoğrafla kandırılabilir)
 *  74 Çevresel ses        — YAMNet (521 ses sınıfı): “ortamı dinle” + isteğe bağlı “ses bekçisi” (alarm, bebek ağlaması, cam kırılması, kapı…)
 *  75 Sesli komut         — mevcut ses motoru (voice2) — burada yalnız durumu raporlanır
 *  76 Ses tonu sinyalleri — perde/enerji/akıcılık ölçülür, KİŞİSEL taban çizgisiyle karşılaştırılır; “olası sinyal” der, duygu teşhisi koymaz
 *  77 Ekran analizi       — bilgisayar yardımcısı (pc ekran) — durum raporlanır
 *  78 Belge/görüntü okuma — mevcut yazı çıkarma/PDF araçları — durum raporlanır
 *  79 Sensör değerlendirme — hareket, eğim, pusula, pil, ağ, ortam ışığı, gürültü → yorum
 *  80 Ortamın dijital modeli — “odayı tara”: telefon döndürülür, her yönde görülen nesneler + ışık pusula sektörlerine işlenir; “X nerede” sorusu buradan cevaplanır.
 *     Derinlik/mesafe YOK (web uygulaması LiDAR’a erişemez) — yön tabanlı 2B model. */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('algi.' + k, d), set: (k, v) => store.set('algi.' + k, v) };
  const show = t => bubble('ai', t);
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) show(t); } catch (e) { window.jarvisGec?.bas?.(__gk); show('⚠ ' + e.message); } }, 10); return msg; };
  const pc = x => '%' + Math.round(x * 100);
  const wait = ms => new Promise(r => setTimeout(r, ms));
  async function timeout(p,ms,what) {
    let timer;
    try {return await Promise.race([p,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(what+' zaman aşımı (internet yavaş olabilir)')),ms)})])}
    finally {clearTimeout(timer)}
  }

  /* ---------------- motorlar (ilk kullanımda bir kez indirilir, sonra tarayıcı önbelleğinde) ---------------- */
  const CDN = 'https://cdn.jsdelivr.net/npm/', MP = '0.10.35', FA = '1.7.15';
  const URLS = {
    vision: `${CDN}@mediapipe/tasks-vision@${MP}/vision_bundle.mjs`, visionWasm: `${CDN}@mediapipe/tasks-vision@${MP}/wasm`,
    audio: `${CDN}@mediapipe/tasks-audio@${MP}/audio_bundle.mjs`, audioWasm: `${CDN}@mediapipe/tasks-audio@${MP}/wasm`,
    det: 'https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite0/float16/1/efficientdet_lite0.tflite',
    yamnet: 'https://storage.googleapis.com/mediapipe-models/audio_classifier/yamnet/float32/1/yamnet.tflite',
    face: `${CDN}@vladmandic/face-api@${FA}/dist/face-api.esm.js`, faceModels: `${CDN}@vladmandic/face-api@${FA}/model/`
  };
  const ENG = {
    _v: null, _a: null, _f: null, err: {},
    async vision() {
      if (this._v) return this._v;
      try {
        const m = await timeout(import(URLS.vision), 40000, 'görüntü motoru'), fs = await timeout(m.FilesetResolver.forVisionTasks(URLS.visionWasm),40000,'görüntü altyapısı');
        const mk = delegate => m.ObjectDetector.createFromOptions(fs, { baseOptions: { modelAssetPath: URLS.det, delegate }, runningMode: 'IMAGE', scoreThreshold: 0.35, maxResults: 8 });
        const d = await timeout(mk('GPU').catch(() => mk('CPU')), 60000, 'nesne modeli');
        let mode = 'IMAGE';
        const setMode = async x => { if (mode !== x) { await d.setOptions({ runningMode: x }); mode = x; } };
        this._v = { detect: async src => { const vid = src instanceof HTMLVideoElement; await setMode(vid ? 'VIDEO' : 'IMAGE'); const r = vid ? d.detectForVideo(src, performance.now()) : d.detect(src); return (r?.detections || []).map(x => ({ en: x.categories[0].categoryName, skor: x.categories[0].score, box: [x.boundingBox.originX, x.boundingBox.originY, x.boundingBox.width, x.boundingBox.height] })); } };
        delete this.err.vision; return this._v;
      } catch (e) { this.err.vision = e.message; throw Error('Nesne tanıma motoru yüklenemedi (' + e.message + '). İnternet bağlantısını kontrol et; ilk kullanımda ~5 MB indirilir.'); }
    },
    async audio() {
      if (this._a) return this._a;
      try {
        const m = await timeout(import(URLS.audio), 40000, 'ses motoru'), fs = await timeout(m.FilesetResolver.forAudioTasks(URLS.audioWasm),40000,'ses altyapısı');
        const c = await timeout(m.AudioClassifier.createFromOptions(fs, { baseOptions: { modelAssetPath: URLS.yamnet }, maxResults: 6, scoreThreshold: 0.05 }), 60000, 'ses modeli');
        this._a = { classify: (buf, sr) => (c.classify(buf, sr) || []).map(r => (r.classifications?.[0]?.categories || []).map(k => ({ en: k.categoryName, skor: k.score }))) };
        delete this.err.audio; return this._a;
      } catch (e) { this.err.audio = e.message; throw Error('Ses tanıma motoru yüklenemedi (' + e.message + '). İlk kullanımda ~4 MB indirilir.'); }
    },
    async face() {
      if (this._f) return this._f;
      try {
        const fa = await timeout(import(URLS.face), 40000, 'yüz motoru');
        /* 55.9.5: TF arka ucu hazır olmadan model çalışmaz (“backend 'wasm' has not yet been initialized”) */
        if (fa.tf) { try { await timeout(Promise.resolve(fa.tf.ready()), 20000, 'yüz arka ucu'); } catch {} if (!fa.tf.getBackend?.() || fa.tf.getBackend() === 'wasm') for (const b of ['webgl', 'cpu']) { try { if (await timeout(fa.tf.setBackend(b),20000,'yüz arka ucu')) { await timeout(fa.tf.ready(),20000,'yüz arka ucu'); break; } } catch {} } }
        await timeout(Promise.all([fa.nets.tinyFaceDetector.loadFromUri(URLS.faceModels), fa.nets.faceLandmark68Net.loadFromUri(URLS.faceModels), fa.nets.faceRecognitionNet.loadFromUri(URLS.faceModels)]), 90000, 'yüz modelleri');
        this._f = { desc: async src => { const r = await fa.detectSingleFace(src, new fa.TinyFaceDetectorOptions({ inputSize: 320, scoreThreshold: 0.5 })).withFaceLandmarks().withFaceDescriptor(); return r ? { d: Array.from(r.descriptor), skor: r.detection.score, box: [r.detection.box.x, r.detection.box.y, r.detection.box.width, r.detection.box.height] } : null; } };
        delete this.err.face; return this._f;
      } catch (e) { this.err.face = e.message; throw Error('Yüz doğrulama motoru yüklenemedi (' + e.message + '). İlk kullanımda ~7 MB indirilir.'); }
    }
  };

  // Aynı motorun eşzamanlı yüklemeleri bir kez çalışır. Hata kalıcı olarak saklanmaz.
  for (const name of ['vision','audio','face']) {
    const init=ENG[name];
    let pending;
    ENG[name]=function(){
      if(!pending)pending=init.call(ENG).finally(()=>{pending=null});
      return pending;
    };
  }

  /* ---------------- Türkçe adlar ---------------- */
  const COCO = { person: 'insan', bicycle: 'bisiklet', car: 'araba', motorcycle: 'motosiklet', airplane: 'uçak', bus: 'otobüs', train: 'tren', truck: 'kamyon', boat: 'tekne', 'traffic light': 'trafik ışığı', 'fire hydrant': 'yangın musluğu', 'stop sign': 'dur levhası', 'parking meter': 'parkmetre', bench: 'bank', bird: 'kuş', cat: 'kedi', dog: 'köpek', horse: 'at', sheep: 'koyun', cow: 'inek', elephant: 'fil', bear: 'ayı', zebra: 'zebra', giraffe: 'zürafa', backpack: 'sırt çantası', umbrella: 'şemsiye', handbag: 'el çantası', tie: 'kravat', suitcase: 'bavul', frisbee: 'frizbi', skis: 'kayak', snowboard: 'snowboard', 'sports ball': 'top', kite: 'uçurtma', 'baseball bat': 'beyzbol sopası', 'baseball glove': 'beyzbol eldiveni', skateboard: 'kaykay', surfboard: 'sörf tahtası', 'tennis racket': 'tenis raketi', bottle: 'şişe', 'wine glass': 'kadeh', cup: 'fincan', fork: 'çatal', knife: 'bıçak', spoon: 'kaşık', bowl: 'kase', banana: 'muz', apple: 'elma', sandwich: 'sandviç', orange: 'portakal', broccoli: 'brokoli', carrot: 'havuç', 'hot dog': 'sosisli', pizza: 'pizza', donut: 'donut', cake: 'pasta', chair: 'sandalye', couch: 'kanepe', 'potted plant': 'saksı bitkisi', bed: 'yatak', 'dining table': 'masa', toilet: 'klozet', tv: 'televizyon', laptop: 'dizüstü bilgisayar', mouse: 'fare', remote: 'kumanda', keyboard: 'klavye', 'cell phone': 'cep telefonu', microwave: 'mikrodalga', oven: 'fırın', toaster: 'tost makinesi', sink: 'lavabo', refrigerator: 'buzdolabı', book: 'kitap', clock: 'saat', vase: 'vazo', scissors: 'makas', 'teddy bear': 'oyuncak ayı', 'hair drier': 'saç kurutma makinesi', toothbrush: 'diş fırçası' };
  const SOUND = { Speech: 'konuşma', 'Child speech, kid speaking': 'çocuk konuşması', Conversation: 'sohbet', Laughter: 'gülme', 'Baby cry, infant cry': 'bebek ağlaması', Crying: 'ağlama', Screaming: 'çığlık', Shout: 'bağırma', Music: 'müzik', Singing: 'şarkı', Dog: 'köpek', Bark: 'köpek havlaması', Cat: 'kedi', Meow: 'miyav', Bird: 'kuş', 'Bird vocalization, bird call, bird song': 'kuş sesi', Rooster: 'horoz', Vehicle: 'taşıt', Car: 'araba', 'Vehicle horn, car horn, honking': 'korna', Truck: 'kamyon', Motorcycle: 'motosiklet', Siren: 'siren', 'Emergency vehicle': 'acil durum aracı', 'Police car (siren)': 'polis sireni', 'Ambulance (siren)': 'ambulans sireni', 'Fire engine, fire truck (siren)': 'itfaiye sireni', Alarm: 'alarm', 'Smoke detector, smoke alarm': 'duman alarmı', 'Fire alarm': 'yangın alarmı', 'Alarm clock': 'çalar saat', Telephone: 'telefon', 'Telephone bell ringing': 'telefon zili', Ringtone: 'zil sesi', Doorbell: 'kapı zili', 'Ding-dong': 'kapı zili', Knock: 'kapı vurma', Door: 'kapı', 'Glass': 'cam', 'Shatter': 'kırılma', 'Breaking': 'kırılma', Water: 'su', 'Water tap, faucet': 'musluk', Rain: 'yağmur', Wind: 'rüzgâr', Thunder: 'gök gürültüsü', Thunderstorm: 'fırtına', Silence: 'sessizlik', 'Inside, small room': 'kapalı küçük oda', 'Inside, large room or hall': 'büyük salon', Outside: 'dış mekân', 'Outside, urban or manmade': 'şehir/dış mekân', Television: 'televizyon', 'Microwave oven': 'mikrodalga', 'Blender': 'blender', 'Vacuum cleaner': 'elektrik süpürgesi', Typing: 'klavye sesi', 'Computer keyboard': 'klavye', Footsteps: 'ayak sesi', Walk: 'yürüme', Cough: 'öksürük', Sneeze: 'hapşırma', Breathing: 'nefes', Snoring: 'horlama', Clapping: 'alkış', 'Engine': 'motor', 'Air conditioning': 'klima', 'Mechanical fan': 'vantilatör', Explosion: 'patlama', Gunshot: 'silah sesi', 'Gunshot, gunfire': 'silah sesi', Noise: 'gürültü', 'White noise': 'beyaz gürültü', 'Sine wave': 'saf ton (bip)', Beep: 'bip', 'Beep, bleep': 'bip', Tick: 'tık', Clock: 'saat tıkırtısı' };
  const tr = (en, D) => D[en] || en;
  const ALERT = /Smoke detector|Fire alarm|^Alarm$|Siren|Baby cry|Glass|Shatter|Breaking|Screaming|Doorbell|Ding-dong|Knock|Gunshot|Explosion/;

  /* ---------------- yön yardımcıları (80) ---------------- */
  const DIRS = ['kuzey', 'kuzeydoğu', 'doğu', 'güneydoğu', 'güney', 'güneybatı', 'batı', 'kuzeybatı'];
  const dirName = d => d == null ? 'yön bilinmiyor' : `${DIRS[Math.round(((d % 360) + 360) % 360 / 45) % 8]} (${Math.round(((d % 360) + 360) % 360)}°)`;
  const sectorOf = d => (Math.floor(((d % 360) + 360) % 360 / 30) * 30) % 360;
  let heading = null, headingT = 0;
  const onOri = e => { const h = Number.isFinite(e.webkitCompassHeading) && e.webkitCompassHeading >= 0 && e.webkitCompassHeading <= 360 ? e.webkitCompassHeading : (e.absolute && Number.isFinite(e.alpha) && e.alpha >= 0 && e.alpha <= 360 ? 360 - e.alpha : null); if (h != null) { heading = h % 360; headingT = Date.now(); } };
  addEventListener('deviceorientationabsolute', onOri); addEventListener('deviceorientation', onOri);
  const headingNow = () => Date.now() - headingT < 3000 ? heading : null;
  // İki izin çağrısı da aynı kullanıcı etkileşiminde başlatılır; 'denied' bir hata fırlatmak zorunda değildir.
  async function askMotion(want = 'both') {
    const request = async C => {
      if (typeof C !== 'function') return 'unsupported';
      if (typeof C.requestPermission !== 'function') return 'no_prompt';
      try { const r = await C.requestPermission(); return r === 'granted' ? 'granted' : r === 'denied' ? 'denied' : 'unknown'; }
      catch (e) { return e?.name === 'NotAllowedError' ? 'interaction' : 'error'; }
    };
    const [orientation, motion] = await Promise.all([
      want === 'motion' ? null : request(window.DeviceOrientationEvent),
      want === 'orientation' ? null : request(window.DeviceMotionEvent)
    ]);
    return {orientation, motion};
  }
  const permissionLabel = x => ({granted:'izin verildi; veri henüz ölçülmedi',denied:'izin reddedildi',no_prompt:'ayrı izin isteme arayüzü yok; veri henüz doğrulanmadı',unsupported:'bu tarayıcıda desteklenmiyor',interaction:'izin için doğrudan düğmeye dokunmak gerekiyor veya tarayıcı engelledi',error:'izin isteği başarısız',unknown:'izin sonucu doğrulanamadı'})[x] || 'ölçülmedi';
  const permissionText = p => '🧭 ' + [p.orientation == null ? '' : 'Pusula: ' + permissionLabel(p.orientation),p.motion == null ? '' : 'Hareket: ' + permissionLabel(p.motion)].filter(Boolean).join(' · ');
  function permissionAction(want) {
    askMotion(want).then(r => {
      const text=permissionText(r);
      if ([r.orientation,r.motion].includes('interaction')) {
        const b=bubble('note',text), retry=el('button',{type:'button',class:'btn',onclick:()=>{retry.disabled=true;askMotion(want).then(x=>note(permissionText(x))).finally(()=>{retry.disabled=false;});}},'Sensör iznini iste');
        b.el.append(retry);
        if (typeof openDrawer === 'function') openDrawer('log');
      } else note(text);
    });
  }

  /* ---------------- görülen nesne kaydı (71/72/80) ---------------- */
  const lastSeen = {};
  function seen(dets, src = 'kamera') {
    const h = headingNow(), L = S.get('seen', []), now = Date.now(); let add = 0;
    for (const d of dets) { if (d.skor < 0.5) continue; const k = d.en; if (now - (lastSeen[k] || 0) < 5000) continue; lastSeen[k] = now; L.push({ t: now, en: k, ad: tr(k, COCO), skor: +d.skor.toFixed(2), yon: h == null ? null : Math.round(h), src }); add++; }
    if (add) S.set('seen', L.slice(-300));
  }
  function where(q) {
    const f = fold(q).replace(/^(benim|bizim)\s+/, '').replace(/(nerede|nerde|nereye|koydum|gordun|gördün|i|u|yi|yu|yı|nı|ni|nu|nü|ımı|imi|umu|ümü|m)$/g, '').trim();
    if (f.length < 3) return null;
    const L = S.get('seen', []), hit = [...L].reverse().find(x => fold(x.ad).startsWith(f) || f.startsWith(fold(x.ad)) || fold(x.en) === f);
    const rooms = S.get('odalar', []), rm = [...rooms].reverse().find(r => Object.entries(r.sektor).some(([, s]) => Object.keys(s.nesne).some(n => fold(n).startsWith(f))));
    if (!hit && !rm) return `“${q}” — kamera taramalarımda görmedim. “odayı tara” ya da “kamerayla bak” deyip etrafı göstermen yeterli.`;
    const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'az önce' : m < 60 ? m + ' dk önce' : m < 1440 ? Math.round(m / 60) + ' saat önce' : Math.round(m / 1440) + ' gün önce'; };
    const out = [];
    if (hit) out.push(`👁 “${hit.ad}” en son ${ago(hit.t)} ${hit.yon == null ? 'görüldü (pusula kapalıydı, yön yok)' : dirName(hit.yon) + ' yönünde görüldü'} · güven ${pc(hit.skor)}`);
    if (rm) { const secs = Object.entries(rm.sektor).filter(([, s]) => Object.keys(s.nesne).some(n => fold(n).startsWith(f))).map(([d]) => rm.pusula ? dirName(+d) : `${+d / 30 + 1}. bölüm`); out.push(`🗺 “${rm.ad}” modelinde: ${secs.join(', ')}`); }
    return out.join('\n') + '\n(Mesafe ölçemem — yalnız yön; web uygulaması derinlik sensörüne erişemez.)';
  }

  /* ---------------- kamera arayüzü (71/72/73/80) ---------------- */
  async function camOpen(facing = 'environment') {
    if (!navigator.mediaDevices?.getUserMedia) throw Error('Bu cihazda kamera erişimi yok.');
    try { return await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 960 } }, audio: false }); }
    catch (e) { const n = e?.name || ''; throw Error(/NotAllowed|Security/.test(n) ? 'Kamera izni verilmedi (adres çubuğu → kilit → Kamera → İzin ver).' : /NotFound|Overconstrained/.test(n) ? 'Kamera bulunamadı.' : /NotReadable/.test(n) ? 'Kamera başka bir uygulamada açık.' : 'Kamera açılamadı: ' + (e.message || n)); }
  }
  function steadyObjects(v,raw){
    const now=raw.filter(x=>typeof x?.en==='string'&&Number.isFinite(x.skor)&&x.skor>=.45&&x.skor<=1&&Array.isArray(x.box)&&x.box.length===4&&x.box.every(Number.isFinite)&&x.box[2]>0&&x.box[3]>0);
    const prev=v.frames||[];
    const stable=now.filter(({en,box:[x,y,w,h]})=>prev.some(frame=>frame.some(({en:name,box:[a,b,c,d]})=>{
      if(name!==en)return false;
      const area=Math.max(0,Math.min(x+w,a+c)-Math.max(x,a))*Math.max(0,Math.min(y+h,b+d)-Math.max(y,b));
      return area/(w*h+c*d-area)>=.25;
    })));
    v.frames=[now,...prev.slice(0,1)];
    return stable;
  }
  let VIEW = null, viewEpoch=0;
  window.addEventListener?.('pagehide',closeView);
  window.addEventListener?.('saturn-stop',closeView);
  document.addEventListener?.('visibilitychange',()=>{if(document.hidden)closeView()});
  const unsafeView=()=>guest()||document.hidden||window.SaturnCore?.restricted?.();
  function closeView() { viewEpoch++; if (!VIEW) return; VIEW.stop = true; try { VIEW.stream.getTracks().forEach(t => t.stop()); } catch {} VIEW.box.remove(); VIEW = null; }
  async function view(mode = 'nesne') {
    if (guest()) return 'Misafir modunda kamera algılama kapalı.';
    closeView();
    const stamp=viewEpoch;
    const stream = await camOpen(mode.startsWith('yuz') ? 'user' : 'environment');
    if(viewEpoch!==stamp||unsafeView()){stream.getTracks().forEach(t=>t.stop());return 'Kamera isteği iptal edildi.'}
    const v = el('video', { autoplay: true, playsinline: true, muted: true }); v.srcObject = stream;
    const cv = el('canvas', { class: 'algiCv' }), wrap = el('div', { class: 'algiWrap' }, v, cv);
    const stat = el('div', { class: 'small algiStat' }, 'Motor hazırlanıyor…'), list = el('div', { class: 'algiList' });
    const btns = el('div', { class: 'row' });
    const box = el('div', { class: 'camera algiView', id: 'algiView' }, wrap, stat, list, btns);
    document.body.append(box);
    VIEW = { box, v, cv, stream, stat, list, stop: false, mode, samples: [], t0: Date.now() };
    const V = VIEW;
    btns.append(el('button', { type: 'button', class: 'btn', onclick: () => askMotion('orientation').then(r => { stat.textContent = permissionText(r); }) }, '🧭 Pusula'));
    if (mode === 'nesne') btns.append(el('button', { type: 'button', class: 'btn', onclick: async () => { const c = document.createElement('canvas'); const k = Math.min(1, 1280 / Math.max(v.videoWidth || 1, v.videoHeight || 1)); c.width = (v.videoWidth || 640) * k; c.height = (v.videoHeight || 480) * k; c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); const b = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.85)); if(VIEW!==V||V.stop||unsafeView())return; const names = [...new Set((V.last || []).map(d => tr(d.en, COCO)))].join(', '); closeView(); await setImage(new File([b], 'kamera.jpg', { type: 'image/jpeg' }), 'Kamera'); typedTurn(`Bu görüntüde ne var? Ayrıntılı anlat.${names ? ' (Cihazdaki model şunları gördü: ' + names + ')' : ''}`, false); } }, '🔎 Ayrıntılı sor'));
    if (mode === 'oda') btns.append(el('button', { type: 'button', class: 'btn', onclick: () => { const r = roomSave(V); closeView(); show(r); } }, '💾 Modeli kaydet'));
    btns.append(el('button', { type: 'button', class: 'btn', onclick: () => closeView() }, 'Kapat'));
    try { await new Promise((res, rej) => { if (v.readyState >= 2) return res(); v.onloadeddata = res; setTimeout(() => rej(Error('Kamera görüntüsü gelmedi')), 8000); }); } catch (e) { if(VIEW===V)closeView(); return '⚠ ' + e.message; }
    if(V.stop||VIEW!==V)return 'Kamera kapandı.';
    if (mode.startsWith('yuz')) return mode === 'yuz_kaydet' ? faceEnrollLoop(V) : faceVerifyLoop(V);
    let det; try { det = await ENG.vision(); } catch (e) { if(VIEW===V)closeView(); return '⚠ ' + e.message; }
    if(V.stop||VIEW!==V)return 'Kamera kapandı.';
    stat.textContent = mode === 'oda' ? '🗺 Telefonu YAVAŞÇA kendi etrafında çevir (pusulayı aç). Bitince “Modeli kaydet”.' : '👁 Canlı nesne tanıma (cihaz içinde, saniyede ~4 kare)';
    (async () => {
      let n = 0, start;
      while (!V.stop && VIEW === V) {
        const t0 = performance.now();
        try {
          if(unsafeView()){closeView();break}
          const raw=await det.detect(v);
          if(V.stop||VIEW!==V)break;
          if(unsafeView()){closeView();break}
          const d=steadyObjects(V,raw); V.last=d; n++; start??=performance.now();
          draw(V, d); seen(d, mode === 'oda' ? 'oda taraması' : 'kamera');
          list.textContent = d.length ? d.map(x => `${tr(x.en, COCO)} ${pc(x.skor)}`).join(' · ') : 'nesne görünmüyor';
          if (mode === 'oda') roomSample(V, d);
          V.fps=(n-1)*1000/Math.max(1,performance.now()-start);
          if(n>1&&mode==='nesne')stat.textContent='Cihazda · '+V.fps.toFixed(1)+' kare/sn · Son 3 karede en az 2 eşleşme';
        } catch (e) { if(VIEW===V){closeView();show('Kamera algılama durdu.')} break; }
        await wait(Math.max(60, 250 - (performance.now() - t0)));
      }
    })();
    return mode === 'oda' ? '🗺 Oda taraması açıldı: telefonu yavaşça çevir, bitince “Modeli kaydet”.' : '👁 Canlı nesne tanıma açıldı (görüntü cihazdan çıkmaz).';
  }
  function draw(V, dets) {
    const { v, cv } = V; cv.width = v.videoWidth || 640; cv.height = v.videoHeight || 480; const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
    g.lineWidth = 3; g.font = '600 18px sans-serif';
    for (const d of dets) { const [x, y, w, h] = d.box; g.strokeStyle = '#57d3ff'; g.strokeRect(x, y, w, h); const t = `${tr(d.en, COCO)} ${pc(d.skor)}`; g.fillStyle = 'rgb(3 8 13 / .75)'; g.fillRect(x, Math.max(0, y - 24), g.measureText(t).width + 10, 24); g.fillStyle = '#dff6ff'; g.fillText(t, x + 5, Math.max(18, y - 6)); }
  }
  function luma(v) { try { const c = document.createElement('canvas'); c.width = 32; c.height = 24; const g = c.getContext('2d'); g.drawImage(v, 0, 0, 32, 24); const d = g.getImageData(0, 0, 32, 24).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; return Math.round(s / (d.length / 4)); } catch { return null; } }

  /* ---------------- 80: ortam modeli ---------------- */
  function roomSample(V, dets) { const h = headingNow(); V.samples.push({ t: Date.now(), yon: h, nesne: dets.filter(d => d.skor >= 0.45).map(d => tr(d.en, COCO)), isik: V.samples.length % 4 ? null : luma(V.v) }); }
  function buildModel(samples, ad) {
    const pus = samples.filter(s => s.yon != null).length >= samples.length * 0.6 && samples.length > 0, t0 = samples[0]?.t || Date.now(), span = Math.max(1, (samples.at(-1)?.t || t0) - t0);
    const sektor = {};
    for (const s of samples) {
      const k = pus ? (s.yon == null ? null : sectorOf(s.yon)) : Math.min(330, Math.floor((s.t - t0) / span * 12) * 30); if (k == null) continue;
      const x = sektor[k] ||= { nesne: {}, isik: [], n: 0 }; x.n++; for (const o of s.nesne) x.nesne[o] = (x.nesne[o] || 0) + 1; if (s.isik != null) x.isik.push(s.isik);
    }
    for (const x of Object.values(sektor)) { x.isik = x.isik.length ? Math.round(x.isik.reduce((a, b) => a + b, 0) / x.isik.length) : null; for (const [o, c] of Object.entries(x.nesne)) if (c < 2 && x.n > 3) delete x.nesne[o]; }
    const kapsam = pus ? Object.keys(sektor).length * 30 : null;
    return { ad: ad || 'Oda ' + new Date().toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }), t: Date.now(), pusula: pus, kapsam, sektor, ornek: samples.length };
  }
  function modelText(m) {
    const secs = Object.entries(m.sektor).sort((a, b) => +a[0] - +b[0]);
    const all = {}; secs.forEach(([, s]) => Object.entries(s.nesne).forEach(([o, c]) => all[o] = (all[o] || 0) + c));
    const lit = secs.filter(([, s]) => s.isik != null), br = lit.length ? lit.reduce((a, b) => (b[1].isik > a[1].isik ? b : a)) : null;
    return `🗺 ORTAM MODELİ — ${m.ad}\n• ${m.pusula ? `Pusulalı, ${m.kapsam}° kapsandı` : 'Pusula yok → bölümler tarama sırasına göre (1–12)'} · ${m.ornek} kare\n` +
      secs.map(([d, s]) => `• ${m.pusula ? dirName(+d) : `${+d / 30 + 1}. bölüm`}: ${Object.keys(s.nesne).join(', ') || '—'}${s.isik != null ? ` · ışık ${s.isik}/255` : ''}`).join('\n') +
      `\n• Toplam: ${Object.keys(all).length} farklı nesne (${Object.entries(all).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([o]) => o).join(', ') || 'yok'})${br ? `\n• En aydınlık yön: ${m.pusula ? dirName(+br[0]) : `${+br[0] / 30 + 1}. bölüm`}` : ''}\n(Yön tabanlı 2B model; mesafe/derinlik yok. “X nerede” diye sorabilirsin.)`;
  }
  function svgOf(m) {
    const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', '-110 -110 220 220'); s.setAttribute('width', '220'); s.setAttribute('class', 'algiMap');
    const add = (t, a) => { const e = document.createElementNS(ns, t); for (const k in a) e.setAttribute(k, a[k]); s.append(e); return e; };
    add('circle', { r: 100, fill: 'none', stroke: 'currentColor', 'stroke-opacity': '.3' }); add('circle', { r: 4, fill: 'currentColor' });
    for (const [d, x] of Object.entries(m.sektor)) { const a = (+d + 15 - 90) * Math.PI / 180, names = Object.keys(x.nesne).slice(0, 2); const tx = add('text', { x: Math.cos(a) * 72, y: Math.sin(a) * 72, 'font-size': 10, 'text-anchor': 'middle', fill: 'currentColor' }); tx.textContent = names.join(', ') || '·'; }
    if (m.pusula) { const n = add('text', { x: 0, y: -102, 'font-size': 11, 'text-anchor': 'middle', fill: 'currentColor' }); n.textContent = 'K'; }
    return s;
  }
  function roomSave(V) {
    if (V.samples.length < 3) return 'Model için yeterli kare yok — telefonu biraz daha yavaş çevir.';
    const m = buildModel(V.samples), R = S.get('odalar', []); R.push(m); S.set('odalar', R.slice(-5));
    setTimeout(() => { const b = [...document.querySelectorAll('#feed .msg.ai')].at(-1); try { b?.append(svgOf(m)); } catch {} }, 50);
    return modelText(m);
  }
  function roomText() { const R = S.get('odalar', []); if (!R.length) return 'Henüz ortam modeli yok. “odayı tara” de, telefonu yavaşça kendi etrafında çevir.'; const m = R.at(-1); setTimeout(() => { const b = [...document.querySelectorAll('#feed .msg.ai')].at(-1); try { b?.append(svgOf(m)); } catch {} }, 50); return modelText(m) + (R.length > 1 ? `\nKayıtlı diğer modeller: ${R.slice(0, -1).map(r => r.ad).join(' · ')}` : ''); }

  /* ---------------- 73: izinli yüz doğrulama (yalnız bu cihazda) ---------------- */
  const dist = (a, b) => Math.sqrt(a.reduce((s, x, i) => s + (x - b[i]) ** 2, 0));
  const TH = 0.5;
  async function faceEnrollLoop(V) {
    let f; try { f = await ENG.face(); } catch (e) { if(VIEW===V)closeView(); return '⚠ ' + e.message; }
    V.stat.textContent = '🙂 Kameraya bak; başını hafifçe sağa-sola çevir (5 örnek alınacak).';
    const got = [], boxes = [];
    for (let i = 0; i < 40 && got.length < 5 && !V.stop; i++) { const r = await f.desc(V.v).catch(() => null); if (r && r.skor > 0.6) { got.push(r.d); boxes.push(r.box); V.list.textContent = `örnek ${got.length}/5`; } await wait(300); }
    if(V.stop||VIEW!==V)return 'İptal edildi.';
    closeView();
    if (got.length < 5) return '⚠ Yüz yeterince net görünmedi (' + got.length + '/5). Işığa dön ve tekrar dene: “yüzümü kaydet”.';
    const spread = Math.max(...got.map(a => dist(a, got[0])));
    const avg = got[0].map((_, i) => got.reduce((s, a) => s + a[i], 0) / got.length);
    S.set('yuz', { d: avg.map(x => +x.toFixed(5)), n: got.length, t: Date.now(), yayilim: +spread.toFixed(3) });
    return `✓ Yüz imzan kaydedildi (5 örnek, yalnız bu cihazda; fotoğraf saklanmadı, hiçbir yere gönderilmedi).\nDoğrulamak için: “yüzümü doğrula” · silmek için: “yüz kaydımı sil”.\nNot: bu doğrulama fotoğrafla kandırılabilir; ödeme/kilit gibi riskli işlerde cihazın kendi Face ID/parmak izi kilidi kullanılmaya devam eder.`;
  }
  async function faceVerifyLoop(V) {
    const ref = S.get('yuz', null); if (!ref) { closeView(); return 'Kayıtlı yüz imzası yok. Önce açık onayınla: “yüzümü kaydet”.'; }
    let f; try { f = await ENG.face(); } catch (e) { if(VIEW===V)closeView(); return '⚠ ' + e.message; }
    V.stat.textContent = '🙂 Kameraya bak…';
    let best = null, frames = 0, moves = [];
    for (let i = 0; i < 20 && !V.stop; i++) { const r = await f.desc(V.v).catch(() => null); if (r) { frames++; const d = dist(r.d, ref.d); if (!best || d < best) best = d; moves.push(r.box[0]); if (best <= TH && frames >= 2) break; } await wait(250); }
    if(V.stop||VIEW!==V)return "İptal edildi.";
    closeView();
    const live = moves.length >= 2 && Math.max(...moves) - Math.min(...moves) > 1.5;
    const ok = best != null && best <= TH;
    const L = S.get('yuzLog', []); L.push({ t: Date.now(), ok, d: best == null ? null : +best.toFixed(3) }); S.set('yuzLog', L.slice(-30));
    return best == null ? '⚠ Yüz görünmedi — ışığa dön, tekrar dene.' : `${ok ? '✓ Yüz doğrulandı: Beyhan' : '✗ Yüz eşleşmedi'} (mesafe ${best.toFixed(2)}; eşik ${TH} — düşük = benzer)${ok && !live ? '\n⚠ Hareket algılanmadı; bu bir fotoğraf olabilir.' : ''}`;
  }

  /* ---------------- mikrofon kaydı (74/76/79) ---------------- */
  async function record(sec = 6, raw = true) {
    if (!navigator.mediaDevices?.getUserMedia) throw Error('Bu tarayıcı mikrofona izin vermiyor.');
    let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: raw ? { echoCancellation: false, noiseSuppression: false, autoGainControl: false } : true }); }
    catch (e) { throw Error(/NotAllowed|Security/.test(e?.name || '') ? 'Mikrofon izni verilmedi.' : 'Mikrofon açılamadı: ' + (e.message || e.name)); }
    const ctx = new (window.AudioContext || window.webkitAudioContext)(), src = ctx.createMediaStreamSource(s), sp = ctx.createScriptProcessor(4096, 1, 1), parts = [];
    sp.onaudioprocess = e => parts.push(new Float32Array(e.inputBuffer.getChannelData(0)));
    src.connect(sp); sp.connect(ctx.destination);
    try { if (ctx.state === 'suspended') await ctx.resume(); } catch {}
    await wait(sec * 1000);
    try { sp.disconnect(); src.disconnect(); } catch {} s.getTracks().forEach(t => t.stop()); const sr = ctx.sampleRate; try { await ctx.close(); } catch {}
    const n = parts.reduce((a, p) => a + p.length, 0), buf = new Float32Array(n); let o = 0; for (const p of parts) { buf.set(p, o); o += p.length; }
    return { buf, sr };
  }
  const rms = a => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * a[i]; return Math.sqrt(s / Math.max(1, a.length)); };
  const dbfs = a => 20 * Math.log10(Math.max(1e-6, rms(a)));
  const loudName = db => db < -55 ? 'çok sessiz' : db < -42 ? 'sessiz' : db < -30 ? 'orta' : db < -18 ? 'gürültülü' : 'çok gürültülü';

  /* 74: çevresel ses tanıma */
  function aggregate(windows) {
    const by = {}; for (const w of windows) for (const c of w) { const x = by[c.en] ||= { en: c.en, max: 0, sum: 0, n: 0 }; x.max = Math.max(x.max, c.skor); x.sum += c.skor; x.n++; }
    return Object.values(by).map(x => ({ en: x.en, ad: tr(x.en, SOUND), skor: x.max, sik: x.n / Math.max(1, windows.length) })).sort((a, b) => b.skor - a.skor);
  }
  async function hear(sec = 6) {
    if (guest()) return 'Misafir modunda mikrofon algılama kapalı.';
    const a = await ENG.audio(); const { buf, sr } = await record(sec); const db = dbfs(buf);
    const top = aggregate(a.classify(buf, sr)).filter(x => x.skor >= 0.1).slice(0, 6);
    const L = S.get('sesLog', []); L.push({ t: Date.now(), top: top.slice(0, 3).map(x => x.en), db: Math.round(db) }); S.set('sesLog', L.slice(-50));
    const alert = top.filter(x => ALERT.test(x.en) && x.skor >= 0.3);
    return `🔊 ORTAM SESLERİ (${sec} sn, cihaz içinde — ses kaydedilmedi, gönderilmedi)\n${top.length ? top.map(x => `• ${x.ad} ${pc(x.skor)}`).join('\n') : '• belirgin bir ses yok'}\n• Ses düzeyi: ${loudName(db)} (${Math.round(db)} dBFS)${alert.length ? `\n⚠ Dikkat: ${alert.map(x => x.ad).join(', ')}` : ''}`;
  }
  let guard = null;
  async function guardOn(min = 30) {
    if (guard) return '🛎 Ses bekçisi zaten açık.';
    await ENG.audio();
    guard = { until: Date.now() + min * 60000, n: 0, last: {} };
    const G = guard;
    (async () => {
      while (guard === G && Date.now() < G.until) {
        if (typeof phase !== 'undefined' && /listening|speaking|starting/.test(phase)) { await wait(4000); continue; } // sesli konuşma sırasında mikrofonu meşgul etme
        try { const { buf, sr } = await record(3); G.n++; const top = aggregate((await ENG.audio()).classify(buf, sr)).filter(x => ALERT.test(x.en) && x.skor >= 0.35);
          for (const x of top) if (Date.now() - (G.last[x.en] || 0) > 120000) { G.last[x.en] = Date.now(); note(`🛎 Ses bekçisi: ${x.ad} duyuldu (${pc(x.skor)})`); try { if (Notification?.permission === 'granted') new Notification('SATÜRN — ses bekçisi', { body: x.ad + ' duyuldu' }); } catch {} const L = S.get('bekciLog', []); L.push({ t: Date.now(), en: x.en, skor: x.skor }); S.set('bekciLog', L.slice(-50)); }
        } catch (e) { note('🛎 Ses bekçisi durdu: ' + e.message); break; }
        await wait(500);
      }
      if (guard === G) guard = null;
    })();
    return `🛎 Ses bekçisi açıldı (${min} dk, uygulama açıkken). Alarm, siren, bebek ağlaması, cam kırılması, kapı zili/vurma, çığlık duyarsam haber veririm. Ses cihazda işlenir, kaydedilmez. Kapatmak için: “ses bekçisini kapat”.`;
  }
  const guardOff = () => { if (!guard) return 'Ses bekçisi zaten kapalı.'; guard = null; return '🛎 Ses bekçisi kapatıldı.'; };

  /* 76: ses tonundan olası sinyaller — kişisel taban çizgisine göre, teşhis DEĞİL */
  function pitchOf(fr, sr) {
    const minL = Math.floor(sr / 400), maxL = Math.floor(sr / 70); let best = 0, bl = 0; const n = fr.length;
    let e0 = 0; for (let i = 0; i < n; i++) e0 += fr[i] * fr[i]; if (e0 < 1e-6) return null;
    for (let l = minL; l <= maxL && l < n / 2; l++) { let s = 0; for (let i = 0; i < n - l; i++) s += fr[i] * fr[i + l]; const c = s / e0; if (c > best) { best = c; bl = l; } }
    if (best < 0.45 || !bl) return null;
    for (const k of [2, 3]) { const l2 = Math.round(bl / k); if (l2 >= minL) { let s = 0; for (let i = 0; i < n - l2; i++) s += fr[i] * fr[i + l2]; if (s / e0 > best * 0.92) { bl = l2; break; } } } // oktav hatası düzeltme
    return sr / bl;
  }
  function prosody(buf, sr) {
    const N = 2048, H = 1024, F = [], E = [];
    for (let i = 0; i + N <= buf.length; i += H) { const fr = buf.subarray(i, i + N), db = dbfs(fr); E.push(db); F.push(db > -50 ? pitchOf(fr, sr) : null); }
    const voiced = F.filter(x => x), med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };
    const mean = a => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length), sd = a => { const m = mean(a); return Math.sqrt(mean(a.map(x => (x - m) ** 2))); };
    let onsets = 0; for (let i = 1; i < F.length; i++) if (F[i] && !F[i - 1]) onsets++;
    const act = E.filter(x => x > -50);
    return { f0: voiced.length ? Math.round(med(voiced)) : null, f0sd: voiced.length > 2 ? +(sd(voiced) / med(voiced)).toFixed(3) : null, enerji: act.length ? +mean(act).toFixed(1) : null, sesli: +(voiced.length / Math.max(1, F.length)).toFixed(2), tempo: +(onsets / (buf.length / sr)).toFixed(2), sure: +(buf.length / sr).toFixed(1) };
  }
  function toneSignals(p, base) {
    if (!p.f0 || p.sesli < 0.15) return { sinyal: 'yetersiz', text: 'Yeterince konuşma algılanmadı — ölçüm sırasında birkaç cümle konuş.' };
    if (base.length < 3) return { sinyal: 'taban', text: `Taban çizgisi oluşturuluyor (${base.length + 1}/3). Sesini birkaç farklı günde ölçünce kendi normaline göre yorum yapabilirim.` };
    const avg = k => base.reduce((a, b) => a + (b[k] || 0), 0) / base.length;
    const dP = (p.f0 - avg('f0')) / avg('f0'), dE = p.enerji - avg('enerji'), dV = (p.f0sd || 0) - avg('f0sd'), dT = p.tempo - avg('tempo');
    const ip = [`perde ${dP >= 0 ? '+' : ''}${Math.round(dP * 100)}%`, `enerji ${dE >= 0 ? '+' : ''}${dE.toFixed(1)} dB`, `tonlama ${dV >= 0 ? 'daha değişken' : 'daha düz'}`, `akış ${dT >= 0 ? 'daha hızlı' : 'daha yavaş'}`];
    let sinyal = 'olagan', text = 'Sesin kendi normal aralığında — belirgin bir sinyal yok.';
    if (dP > 0.1 && dE > 3) { sinyal = 'yuksek'; text = 'Yüksek uyarılma sinyali: heyecan, gerginlik ya da öfke ile uyumlu olabilir.'; }
    else if (dP < -0.07 && dE < -3) { sinyal = 'dusuk'; text = 'Düşük enerji sinyali: yorgunluk, durgunluk ya da üzüntü ile uyumlu olabilir.'; }
    else if (dV < -0.04 && dE < -1.5) { sinyal = 'duz'; text = 'Tekdüze ton sinyali: yorgunluk ya da isteksizlikle uyumlu olabilir.'; }
    return { sinyal, text, ip };
  }
  async function tone(sec = 6) {
    if (guest()) return 'Misafir modunda kapalı.';
    const { buf, sr } = await record(sec); const p = prosody(buf, sr), base = S.get('tonBase', []), r = toneSignals(p, base);
    if (p.f0 && p.sesli >= 0.15) { base.push({ ...p, t: Date.now() }); S.set('tonBase', base.slice(-12)); }
    return `🎙 SES TONU (${p.sure} sn, cihaz içinde — ses kaydedilmedi)\n• Perde ~${p.f0 || '—'} Hz · enerji ${p.enerji ?? '—'} dB · konuşma oranı ${pc(p.sesli)} · akış ${p.tempo}/sn\n• ${r.text}${r.ip ? `\n• Kendi normaline göre: ${r.ip.join(', ')}` : ''}\n(Bu OLASI bir sinyaldir, duygu teşhisi değildir; güven düşük-orta. Hastalık, yorgunluk, ortam gürültüsü de sesi değiştirir.)`;
  }

  /* 79: sensör değerlendirme */
  async function sensors(ms = 2500) {
    const acc = [];
    const onM = e => { const g = e.accelerationIncludingGravity; if (g && [g.x,g.y,g.z].every(Number.isFinite)) acc.push([g.x, g.y, g.z]); };
    addEventListener('devicemotion', onM);
    let light = null, sensor = null, bat = null; const done = wait(ms);
    try {
      try { if ('AmbientLightSensor' in window) { sensor = new AmbientLightSensor(); sensor.onreading = () => { if (Number.isFinite(sensor.illuminance) && sensor.illuminance >= 0) light = sensor.illuminance; }; sensor.start(); } } catch {}
      try { const b = await Promise.race([Promise.resolve().then(()=>navigator.getBattery?.()),done.then(()=>null)]); if (b && Number.isFinite(b.level) && b.level>=0 && b.level<=1) bat=b; } catch {}
      await done;
    } finally { removeEventListener('devicemotion', onM); if(sensor){try {sensor.onreading=null;sensor.stop();}catch{}} }
    const out = [], ev = [];
    if (acc.length >= 5) {
      const mag = acc.map(([x, y, z]) => Math.hypot(x, y, z)), m = mag.reduce((a, b) => a + b, 0) / mag.length, sd = Math.sqrt(mag.reduce((a, b) => a + (b - m) ** 2, 0) / mag.length);
      const [x, y, z] = acc.at(-1), tilt = Math.round(Math.acos(Math.min(1, Math.abs(z) / Math.max(0.1, Math.hypot(x, y, z)))) * 180 / Math.PI);
      out.push(`• Hareket: sarsıntı ${sd.toFixed(2)} m/s² · eğim ${tilt}°`);
      ev.push(sd < 0.05 && tilt < 10 ? 'telefon düz bir yüzeyde duruyor' : sd < 0.25 ? 'telefon elde, sabit' : sd < 2 ? 'hareket var (yürüyor olabilirsin)' : 'güçlü hareket/sarsıntı');
    } else out.push('• Hareket algılayıcısı: veri yok (iPhone’da izin gerekir: “sensör izni”; bilgisayarda bu algılayıcı yoktur)');
    const h = headingNow(); if (h != null) out.push(`• Pusula: ${dirName(h)}`);
    if (light != null) { out.push(`• Ortam ışığı: ${Math.round(light)} lx`); ev.push(light < 30 ? 'ortam karanlık' : light > 2000 ? 'çok aydınlık/güneş' : 'normal aydınlık'); }
    if (bat) { out.push(`• Pil: ${pc(bat.level)}${bat.charging ? ' (şarjda)' : ''}`); if (bat.level < 0.2 && !bat.charging) ev.push('pil düşük → canlı kamera ve ses bekçisini kısa tut'); }
    const c = navigator.connection; out.push(`• Ağ: ${navigator.onLine ? 'çevrimiçi' : 'ÇEVRİMDIŞI'}${c?.effectiveType ? ` · ${c.effectiveType}${c.downlink ? ' ~' + c.downlink + ' Mbps' : ''}` : ''}`);
    if (c && /2g|3g/.test(c.effectiveType || '')) ev.push('bağlantı yavaş → büyük modeller (kamera/ses) yavaş iner');
    if (!navigator.onLine) ev.push('çevrimdışı → yalnız daha önce indirilen algılama motorları çalışır');
    out.push(`• Ekran: ${screen.orientation?.type?.startsWith('landscape') ? 'yatay' : 'dikey'} · ${document.hidden ? 'arka planda' : 'önde'}`);
    const snap = { t: Date.now(), acc: acc.length, light, bat: bat ? bat.level : null, yorum: ev }; const L = S.get('sensorLog', []); L.push(snap); S.set('sensorLog', L.slice(-30));
    return `📡 SENSÖRLER (${ms / 1000} sn ölçüm)\n${out.join('\n')}\nDEĞERLENDİRME: ${ev.length ? ev.join('; ') : 'belirgin bir durum yok'}`;
  }

  /* ---------------- durum ve canlı test ---------------- */
  const checks = new Map();
  function selfCheck(load = true) {
    const key=!!load;
    if(!checks.has(key))checks.set(key,runCheck(key).finally(()=>checks.delete(key)));
    return checks.get(key);
  }
  async function runCheck(load) {
    const R = [];
    const T = async (no, ad, fn) => { const t0 = performance.now(); try { const r = await fn(); R.push({ no, ad, ok: r.ok, k: r.k, ms: Math.round(performance.now() - t0) }); } catch (e) { R.push({ no, ad, ok: false, k: e.message, ms: Math.round(performance.now() - t0) }); } };
    const cams = navigator.mediaDevices?.enumerateDevices ? (await timeout(navigator.mediaDevices.enumerateDevices(),10000,'cihaz listesi').catch(() => [])) : [];
    const hasCam = cams.some(d => d.kind === 'videoinput'), hasMic = cams.some(d => d.kind === 'audioinput');
    await T(71, 'Nesne tanıma', async () => { if (!load) return { ok: !!ENG._v, k: ENG._v ? 'motor yüklü' : 'ilk kullanımda yüklenecek' }; const v = await ENG.vision(); const c = document.createElement('canvas'); c.width = 64; c.height = 64; c.getContext('2d').fillRect(0, 0, 64, 64); const d = await v.detect(c); return { ok: Array.isArray(d), k: `motor çalışıyor (${hasCam ? 'kamera var' : 'kamera bulunamadı — fotoğrafla çalışır'})` }; });
    await T(72, 'Gerçek zamanlı görüntü', async () => ({ ok: hasCam && (!!ENG._v || !load), k: !hasCam ? 'kamera yok' : ENG._v ? 'canlı döngü saniyede ~4 kare (“kamerayla bak”)' : 'görüntü motoru ilk “kamerayla bak”ta yüklenecek (internet)' })); /* 52.19: motor tembel yüklenir — yüklenmemiş olması hata değil */
    await T(73, 'İzinli yüz doğrulama', async () => { if (load) await ENG.face(); const ref = S.get('yuz', null); return { ok: !!ENG._f || !load, k: `motor ${ENG._f ? 'yüklü' : 'hazır değil'} · ${ref ? 'yüz imzan kayıtlı' : 'kayıt yok (“yüzümü kaydet”)'}` }; });
    await T(74, 'Çevresel ses', async () => { if (load) { const a = await ENG.audio(); const sr = 16000, b = new Float32Array(sr); for (let i = 0; i < sr; i++) b[i] = 0.3 * Math.sin(2 * Math.PI * 440 * i / sr); const top = aggregate(a.classify(b, sr)); return { ok: top.length > 0, k: `motor çalışıyor (deneme tonu → ${top[0]?.ad || '?'}) · mikrofon ${hasMic ? 'var' : 'yok'}` }; } return { ok: !!ENG._a, k: ENG._a ? 'yüklü' : 'ilk kullanımda' }; });
    await T(75, 'Sesli komut', async () => { const ok = !!(window.SpeechRecognition || window.webkitSpeechRecognition) || !!window.jarvisVoice2; return { ok, k: ok ? 'konuşma tanıma hazır' : 'bu tarayıcıda konuşma tanıma yok' }; });
    await T(76, 'Ses tonu sinyalleri', async () => { const sr = 16000, b = new Float32Array(sr * 2); for (let i = 0; i < b.length; i++) b[i] = 0.2 * Math.sin(2 * Math.PI * 180 * i / sr); const p = prosody(b, sr); return { ok: Math.abs(p.f0 - 180) < 8, k: `perde ölçümü doğru (180 Hz deneme → ${p.f0} Hz) · taban çizgisi ${S.get('tonBase', []).length}/3` }; });
    await T(77, 'Ekran analizi', async () => ({ ok: !!TOOLS.pc, k: 'bilgisayar yardımcısı ile (“ekrana bak”) — yardımcı çalışırken' }));
    await T(78, 'Belge/görüntü okuma', async () => { const k = ['yazi_cikar', 'pdf_ozet', 'belge_tara'].filter(x => TOOLS[x]); return { ok: k.length >= 1, k: k.join(', ') || 'yok' }; });
    await T(79, 'Sensör değerlendirme', async () => ({ ok: true, k: `pusula ${headingNow() != null ? 'açık' : 'kapalı'} · pil ${navigator.getBattery ? 'okunur' : 'okunamaz'} · ışık ${'AmbientLightSensor' in window ? 'var' : 'yok'}` }));
    await T(80, 'Ortamın dijital modeli', async () => { const m = buildModel([{ t: 1, yon: 10, nesne: ['masa'], isik: 100 }, { t: 2, yon: 100, nesne: ['sandalye'], isik: 50 }, { t: 3, yon: 100, nesne: ['sandalye'], isik: 60 }]); return { ok: m.pusula && m.sektor[0] && m.sektor[90]?.nesne.sandalye === 2, k: `model kurucu çalışıyor · kayıtlı model ${S.get('odalar', []).length}` }; });
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `👁 ALGILAMA TESTİ (bu cihazda gerçek): ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}${r.ms > 1500 ? ` (${(r.ms / 1000).toFixed(1)} sn)` : ''}`).join('\n') + '\n(Görüntü ve ses cihaz içinde işlenir; ilk testte motorlar bir kez indirilir.)' };
  }

  /* ---------------- araçlar + komutlar ---------------- */
  Object.assign(TOOLS, {
    kamerayla_bak: { d: 'kamerayla_bak — canlı kamerada cihaz içi nesne tanıma (kutular + Türkçe adlar); ayrıntı için kareyi yapay zekâya yollama düğmesi', kisisel: true, run: () => view('nesne') },
    fotograf_nesne: { d: 'fotograf_nesne — son eklenen fotoğraftaki nesneleri cihaz içinde sayar', run: async () => { const img = [...document.querySelectorAll('#feed img')].at(-1); if (!img) throw Error('Önce bir fotoğraf ekle (ataç).'); const d = await (await ENG.vision()).detect(img); seen(d, 'fotoğraf'); return d.length ? '📷 Fotoğrafta: ' + d.map(x => `${tr(x.en, COCO)} ${pc(x.skor)}`).join(', ') : '📷 Tanıdığım 80 nesne türünden biri görünmüyor.'; } },
    ortam_sesi: { d: 'ortam_sesi|saniye — mikrofonla çevredeki sesleri tanır (alarm, köpek, bebek, siren, müzik, konuşma…) ve ses düzeyi', kisisel: true, run: ([s]) => hear(Math.min(15, Math.max(3, +s || 6))) },
    ses_bekcisi: { d: 'ses_bekcisi|ac/kapat|dakika — uygulama açıkken alarm/siren/bebek ağlaması/cam kırılması/kapı sesi duyunca haber verir', kisisel: true, run: ([a, m]) => /kapat|dur/.test(fold(a || '')) ? guardOff() : guardOn(Math.min(240, Math.max(5, +m || 30))) },
    ses_tonu: { d: 'ses_tonu — sesinin perde/enerji/akışını ölçer, kendi normaline göre OLASI duygu sinyali söyler (teşhis değil)', kisisel: true, run: () => tone(6) },
    sensorler: { d: 'sensorler — telefon sensörleri: hareket/eğim, pusula, pil, ağ, ortam ışığı → yorum', run: () => sensors() },
    oda_tara: { d: 'oda_tara — telefon döndürülerek odanın yön tabanlı dijital modeli çıkarılır (hangi yönde ne var, ışık)', kisisel: true, run: () => view('oda') },
    ortam_modeli: { d: 'ortam_modeli — son oda taramasının dijital modeli (yönler, nesneler, ışık)', run: () => roomText() },
    nesne_nerede: { d: 'nesne_nerede|nesne — kamera/oda taramalarında en son nerede (hangi yönde, ne zaman) görüldüğü', run: ([q]) => where(String(q || '')) || 'Neyi aradığını söyle.' },
    yuz_dogrula: { d: 'yuz_dogrula — kayıtlı yüz imzasıyla (yalnız cihazda) doğrulama', kisisel: true, run: () => view('yuz_dogrula') },
    algilama_testi: { d: 'algilama_testi — 71–80 algılama maddelerini bu cihazda gerçek motorlarla sınar', run: async () => (await selfCheck(true)).text }
  });
  TOOL_GROUPS.push([/kamera|gör|bak|nesne|ne var|ses|dinle|duy|alarm|bebek|ton|duygu|sensör|sensor|pusula|eğim|oda|ortam|nerede|nerde|yüz|algıla/i, /^(kamerayla_bak|fotograf_nesne|ortam_sesi|ses_bekcisi|ses_tonu|sensorler|oda_tara|ortam_modeli|nesne_nerede|yuz_dogrula|algilama_testi)$/]);
  const _tp = toolsPrompt;
  toolsPrompt = () => _tp() + '\nALGILAMA: kamera→kamerayla_bak, sesler→ortam_sesi, X nerede→nesne_nerede.';

  const _lc = localCommand;
  localCommand = t0 => {
    const t = String(t0 || '').trim(), f = fold(t).replace(/[?!.]+$/, ''); let m;
    if (guest()) return _lc(t0);
    if (/^(kamerayla bak|canli kamera|nesne tani|nesneleri tani|etrafima bak|ne goruyorsun|kamerada ne var)$/.test(f)) return later(() => view('nesne'), '👁 Kamera açılıyor…');
    if (/^(odayi tara|ortami tara|odanin modelini cikar|cevremi tara|odanin haritasini cikar)$/.test(f)) return later(() => view('oda'), '🗺 Oda taraması başlıyor…');
    if (/^(ortam modeli|oda modeli|odayi goster|ortam haritasi|oda haritasi)$/.test(f)) return roomText();
    if (/^(ortami dinle|cevreyi dinle|ne duyuyorsun|ortamda hangi sesler var|sesleri tani)$/.test(f)) return later(() => hear(6), '🔊 6 saniye dinliyorum (ses cihazda işlenir)…');
    if ((m = f.match(/^ses bekcisi(?:ni)? (ac|baslat)(?: (\d+) ?(?:dk|dakika))?$/))) return later(() => guardOn(+m[2] || 30), '🛎 Ses bekçisi hazırlanıyor…');
    if (/^ses bekcisi(?:ni)? (kapat|durdur)$/.test(f)) return guardOff();
    if (/^(ses tonumu (olc|degerlendir|analiz et)|sesimden duygu|sesim nasil|ses tonu)$/.test(f)) return later(() => tone(6), '🎙 6 saniye konuş (birkaç cümle) — ses cihazda işlenir…');
    if (/^(sensorler|sensorleri oku|sensor durumu|sensorleri degerlendir)$/.test(f)) return later(() => sensors(), '📡 Sensörler okunuyor…');
    if (/^(sensor izni|pusula izni|hareket izni)$/.test(f)) { permissionAction(f === 'pusula izni' ? 'orientation' : f === 'hareket izni' ? 'motion' : 'both'); return '🧭 İzin isteniyor…'; }
    if (/^(yuzumu kaydet|yuz kaydi olustur|yuzumu tanit)$/.test(f)) { const b = show('🙂 İZİNLİ YÜZ DOĞRULAMA\nYüzünden 5 örnek alıp 128 sayılık bir yüz imzası çıkaracağım. İmza YALNIZ bu cihazda saklanır; fotoğraf saklanmaz, hiçbir yere gönderilmez. İstediğin an “yüz kaydımı sil”.\nRiskli işlerde (ödeme, kilit) yine cihazın Face ID/parmak izi kilidi kullanılır.'); b.el.append(el('div', { class: 'row' }, el('button', { type: 'button', class: 'btn', onclick: e => { e.target.closest('.row').remove(); later(() => view('yuz_kaydet'), ''); } }, '✓ Onaylıyorum, kaydı başlat'))); return '🙂 Onayın bekleniyor (yukarıdaki düğme).'; }
    if (/^(yuzumu dogrula|yuz dogrula|yuz dogrulama|beni tani)$/.test(f)) return later(() => view('yuz_dogrula'), '🙂 Ön kamera açılıyor…');
    if (/^(yuz kaydimi sil|yuz imzami sil|yuzumu unut)$/.test(f)) { const had = !!S.get('yuz', null); S.set('yuz', null); S.set('yuzLog', []); return had ? '🗑 Yüz imzan bu cihazdan silindi.' : 'Kayıtlı yüz imzası yoktu.'; }
    if (/^(algilama testi|algilama durumu|sensor testi|algi testi)$/.test(f)) return later(async () => (await selfCheck(true)).text, '👁 Algılama motorları bu cihazda sınanıyor (ilk seferde indirme olur)…');
    if ((m = t.match(/^(.{2,40}?)\s*(?:nerede|nerde)(?:ydi)?\s*\??$/i)) && !/hava|deprem|eczane|nöbet|en yakın|neresi|saat/i.test(t)) { const r = where(m[1]); if (r && !/görmedim/.test(r)) return r; } // görülmediyse diğer modüllere (park yeri vb.) bırak
    return _lc(t0);
  };

  // kısayol düğmesi
  try { const mk = () => el('button', { type: 'button', onclick: () => { window.jarvisUnlock?.(); view('nesne').then(r => r && /^⚠/.test(r) && note(r)).catch(e => note('📷 ' + e.message)); } }, 'Algıla'); document.getElementById('skills')?.append(mk()); document.getElementById('mobileSkills')?.append(mk()); } catch {}

  window.jarvisAlgi = { ENG, URLS, COCO, SOUND, tr, dirName, sectorOf, buildModel, modelText, roomText, where, seen, view, closeView, hear, aggregate, guardOn, guardOff, tone, prosody, pitchOf, toneSignals, sensors, selfCheck, record, faceDist: dist, TH, headingNow, setHeading: h => { heading = h; headingT = Date.now(); } };
})();
