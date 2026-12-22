'use strict';
/* SATÜRN 50.2 — PRISM ANATOMİ MOTORU (gerçek zamanlı 3B anatomi · el hareketi + ses + fare/dokunmatik).
 * KAYNAKLAR VE LİSANSLAR (hepsi ücretsiz, lisansına uygun kullanıldı):
 *  • 3B model: BodyParts3D, Copyright© 2008 Life Science Integrated Database Center (DBCLS), CC BY-SA 2.1 JP — gerçek bir yetişkin erkeğin
 *    MR/BT verisinden üretilmiş, FMA kimlikli 297 yapı (github.com/Kevin-Mattheus-Moerman/BodyParts3D aynasından). SATÜRN için “vertex clustering”
 *    ile azaltıldı (türev eser, aynı lisans; anatomi/BODYPARTS3D-LICENSE.txt). Azaltma sapması her parça için ÖLÇÜLDÜ (ortanca 0,49 mm).
 *  • Three.js r187 (MIT, github.com/mrdoob/three.js) — kendi sunucumuzda (anatomi/three-r187.*.min.js, esbuild ile küçültüldü).
 *  • MediaPipe Hand Landmarker (Apache-2.0, google-ai-edge/mediapipe) — iki el, 21 nokta, CİHAZ İÇİNDE çalışır; görüntü hiçbir yere gönderilmez.
 *  • One Euro filtresi (Casiez, Roussel, Vogel, CHI 2012) ve parmak-uzanım tabanlı jest sınıflandırıcı fikri + eşikleri:
 *    hand-gesture-3d (MIT © 2026 Leonardo Carnevalli) — SATÜRN’e yeniden yazıldı. HoloHand (MIT © 2026 Tuba Khan) mimarisinden “jest → doğrulanmış
 *    niyet → sahne bağdaştırıcısı” ayrımı alındı: aynı el motoru anatomiye, moleküle ve haritaya bağlanır.
 *  • Moleküller: PubChem PUG-REST gerçek 3B konformer verisi (kamu malı, NCBI).
 * YAPILMAYANLAR (dürüstçe): BodyParts3D’de periferik sinir yok (sinir katmanı = beyin bölümleri + optik sinir). DICOM/MPR, TotalSegmentator,
 * 3D Slicer, OpenSim kas-iskelet simülasyonu masaüstü/Python araçlarıdır, tarayıcıda çalışmaz → eklenmedi. Gövde üstü “canlı bindirme” gerçek iç ölçüm DEĞİLDİR. */
(() => {
  const S = { get: (k, d) => store.get('anat.' + k, null) ?? d, set: (k, v) => store.set('anat.' + k, v) };
  const NOW = () => Date.now(), PN = () => performance.now();
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).replace(/['’]/g, '').replace(/\s+/g, ' ').trim();
  const guest = () => !!window.jarvisUltra?.guest?.();
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const BASE = 'anatomi/';

  /* ================= 1 · TÜRKÇE ADLAR + ANLAMSAL ANATOMİ ================= */
  const TR = { 'abdominal part of pectoralis major': 'büyük göğüs kası (abdominal kısım)', 'clavicular part of pectoralis major': 'büyük göğüs kası (klaviküler kısım)', 'sternocostal part of pectoralis major': 'büyük göğüs kası (sternokostal kısım)', 'acromial part of deltoid': 'deltoid (orta/akromiyal lifler)', 'clavicular part of deltoid': 'deltoid (ön/klaviküler lifler)', 'spinal part of deltoid': 'deltoid (arka/spinal lifler)', 'arch of aorta': 'aort kavsi', 'ascending aorta': 'çıkan aort', 'descending aorta': 'inen aort', 'ascending part of trapezius': 'trapez (alt/çıkan lifler)', 'transverse part of trapezius': 'trapez (orta lifler)', 'descending part of trapezius': 'trapez (üst/inen lifler)', 'body of sternum': 'sternum gövdesi', manubrium: 'manubrium sterni', 'xiphoid process': 'ksifoid çıkıntı', 'celiac artery': 'çölyak arter', cerebellum: 'beyincik (serebellum)', 'cerebral peduncle': 'beyin pedinkülü', 'white matter structure of cerebral hemisphere': 'beyin yarıküresi beyaz cevheri', 'superior frontal gyrus': 'üst frontal girus', 'middle frontal gyrus': 'orta frontal girus', 'occipital lobe': 'oksipital lob', 'optic nerve': 'optik sinir', diaphragm: 'diyafram', duodenum: 'onikiparmak bağırsağı (duodenum)', esophagus: 'yemek borusu (özofagus)', eyeball: 'göz küresi', 'flexor retinaculum of wrist': 'el bileği fleksör retinakulumu', 'frontal bone': 'alın kemiği', 'occipital bone': 'art kafa kemiği', 'sphenoid bone': 'kama kemiği (sfenoid)', 'temporal bone': 'şakak kemiği', 'parietal bone': 'yan kafa kemiği (parietal)', 'zygomatic bone': 'elmacık kemiği', maxilla: 'üst çene (maksilla)', mandible: 'alt çene (mandibula)', gallbladder: 'safra kesesi', 'humeroulnar head of flexor digitorum superficialis': 'yüzeyel parmak fleksörü (humeroulnar baş)', 'radial head of flexor digitorum superficialis': 'yüzeyel parmak fleksörü (radial baş)', 'inferior mesenteric artery': 'alt mezenterik arter', 'superior mesenteric artery': 'üst mezenterik arter', 'inferior vena cava': 'alt ana toplardamar (VCI)', 'superior vena cava': 'üst ana toplardamar (VCS)', 'lateral head of gastrocnemius': 'gastroknemius (lateral baş)', 'medial head of gastrocnemius': 'gastroknemius (medial baş)', 'lateral head of triceps brachii': 'triseps (lateral baş)', 'long head of triceps brachii': 'triseps (uzun baş)', 'medial head of triceps brachii': 'triseps (medial baş)', 'long head of biceps brachii': 'biseps brakii (uzun baş)', 'short head of biceps brachii': 'biseps brakii (kısa baş)', 'long head of biceps femoris': 'biseps femoris (uzun baş)', 'short head of biceps femoris': 'biseps femoris (kısa baş)', liver: 'karaciğer', 'upper lobe of lung': 'akciğer üst lobu', 'middle lobe of lung': 'akciğer orta lobu', 'lower lobe of lung': 'akciğer alt lobu', 'marginal branch of coronary artery': 'koroner arter marjinal dalı', 'trunk of coronary artery': 'koroner arter gövdesi', 'set of interventricular septal branches of coronary artery': 'koroner septal dallar', 'posterolateral branch of coronary artery': 'koroner posterolateral dal', 'navicular bone of foot': 'naviküler kemik (ayak)', 'pulmonary artery': 'pulmoner arter', 'pulmonary vein': 'pulmoner ven', rectum: 'rektum', sacrum: 'sakrum', skin: 'deri', spleen: 'dalak', stomach: 'mide', 'thyroid cartilage': 'tiroid kıkırdağı', trachea: 'soluk borusu (trakea)', 'urinary bladder': 'idrar kesesi', 'wall of heart': 'kalp (miyokard duvarı)', 'adductor brevis': 'kısa addüktör', 'adductor longus': 'uzun addüktör', 'adductor magnus': 'büyük addüktör', brachialis: 'brakialis', 'brachiocephalic vein': 'brakiyosefalik ven', brachioradialis: 'brakiyoradialis', 'calcaneal tendon': 'Aşil tendonu', calcaneus: 'topuk kemiği (kalkaneus)', capitate: 'kapitat kemik', clavicle: 'köprücük kemiği (klavikula)', 'common carotid artery': 'ortak karotis arter', 'common iliac artery': 'ortak iliak arter', 'common iliac vein': 'ortak iliak ven', coracobrachialis: 'korakobrakialis', 'cuboid bone': 'küboid kemik', 'extensor carpi radialis longus': 'uzun radial el bileği ekstansörü', 'extensor digitorum': 'parmak ekstansörü (el)', 'extensor digitorum longus': 'uzun parmak ekstansörü (ayak)', 'external iliac artery': 'dış iliak arter', 'external iliac vein': 'dış iliak ven', 'external oblique': 'dış oblik karın kası', femur: 'uyluk kemiği (femur)', fibula: 'fibula', 'fibularis brevis': 'peroneus (fibularis) brevis', 'fibularis longus': 'peroneus (fibularis) longus', 'flexor carpi radialis': 'radial el bileği fleksörü', 'flexor digitorum longus': 'uzun parmak fleksörü (ayak)', 'flexor hallucis longus': 'uzun başparmak fleksörü (ayak)', 'gluteus maximus': 'gluteus maksimus', 'gluteus medius': 'gluteus medius', 'gluteus minimus': 'gluteus minimus', gracilis: 'grasilis', hamate: 'hamat kemik', 'hip bone': 'kalça kemiği (os coxae)', humerus: 'pazu kemiği (humerus)', iliacus: 'iliakus', 'iliocostalis lumborum': 'iliokostalis lumborum', 'iliotibial tract': 'iliotibial bant', infraspinatus: 'infraspinatus', 'inguinal ligament': 'kasık bağı (inguinal ligament)', 'intermediate cuneiform bone': 'orta kuneiform kemik', 'internal iliac artery': 'iç iliak arter', 'internal iliac vein': 'iç iliak ven', 'internal jugular vein': 'iç juguler ven', 'internal oblique': 'iç oblik karın kası', kidney: 'böbrek', 'lateral cuneiform bone': 'lateral kuneiform kemik', 'latissimus dorsi': 'latissimus dorsi', 'levator scapulae': 'levator skapula', 'long plantar ligament': 'uzun plantar bağ', 'longissimus thoracis': 'longissimus torasis', lunate: 'lunat kemik', 'medial cuneiform bone': 'medial kuneiform kemik', multifidus: 'multifidus', patella: 'diz kapağı (patella)', 'pectoralis minor': 'küçük göğüs kası', piriformis: 'piriformis', pisiform: 'pisiform kemik', popliteus: 'popliteus', 'psoas major': 'psoas majör', 'quadratus lumborum': 'kuadratus lumborum', radius: 'radius', 'rectus abdominis': 'rektus abdominis (düz karın kası)', 'rectus femoris': 'rektus femoris', 'renal artery': 'böbrek arteri', 'renal vein': 'böbrek veni', 'rhomboid major': 'romboid majör', sartorius: 'sartorius', scaphoid: 'skafoid kemik', scapula: 'kürek kemiği (skapula)', semimembranosus: 'semimembranozus', semitendinosus: 'semitendinozus', 'serratus anterior': 'serratus anterior', soleus: 'soleus', sternocleidomastoid: 'sternokleidomastoid', 'subclavian artery': 'subklavian arter', subscapularis: 'subskapularis', supraspinatus: 'supraspinatus', talus: 'aşık kemiği (talus)', 'tensor fasciae latae': 'tensor fasya lata', 'teres major': 'teres majör', 'teres minor': 'teres minör', tibia: 'kaval kemiği (tibia)', 'tibialis anterior': 'tibialis anterior', 'transversus abdominis': 'transversus abdominis', trapezium: 'trapezium kemiği', trapezoid: 'trapezoid kemik', triquetral: 'trikuetral kemik', ulna: 'ulna', 'vastus intermedius': 'vastus intermedius', 'vastus lateralis': 'vastus lateralis', 'vastus medialis': 'vastus medialis', atlas: 'atlas (C1)', axis: 'aksis (C2)' };
  const ORD = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10, eleventh: 11, twelfth: 12 };
  const VB = { cervical: 'C', thoracic: 'T', lumbar: 'L' };
  const nextV = (L, n) => L === 'C' ? (n === 7 ? 'T1' : 'C' + (n + 1)) : L === 'T' ? (n === 12 ? 'L1' : 'T' + (n + 1)) : (n === 5 ? 'S1' : 'L' + (n + 1));
  function trName(ad) {
    const side = /\bright\b/i.test(ad) ? 'Sağ ' : /\bleft\b/i.test(ad) ? 'Sol ' : '';
    const b = ad.replace(/\b(right|left)\b ?/ig, '').trim().toLowerCase(); let m;
    if ((m = b.match(/^intervertebral disk of (\w+) (cervical|thoracic|lumbar) vertebra$/))) { const L = VB[m[2]], n = ORD[m[1]]; return `${L}${n}–${nextV(L, n)} diski`; }
    if (b === 'intervertebral disk of axis') return 'C2–C3 diski';
    if ((m = b.match(/^(\w+) (cervical|thoracic|lumbar) vertebra$/))) return `${VB[m[2]]}${ORD[m[1]]} omuru`;
    if ((m = b.match(/^(\w+) rib$/))) return `${side}${ORD[m[1]]}. kaburga`;
    if ((m = b.match(/^(\w+) costal cartilage$/))) return `${side}${ORD[m[1]]}. kaburga kıkırdağı`;
    if ((m = b.match(/^(\w+) metacarpal bone$/))) return `${side}${ORD[m[1]]}. metakarp`;
    if ((m = b.match(/^(\w+) metatarsal bone$/))) return `${side}${ORD[m[1]]}. metatars`;
    return side + (TR[b] || b);
  }
  const baseOf = ad => ad.replace(/\b(right|left)\b ?/ig, '').trim().toLowerCase();
  // Köken (O) · yapışma (I) · sinir (N, kök düzeyi) · işlev (A). Standart anatomi kaynaklarına (Gray’s Anatomy, Moore Klinik Anatomi) göre özet.
  const INFO = {
    'gluteus maximus': ['ilium arka yüzü (posterior gluteal çizgi arkası), sakrum-koksiks dorsali, sakrotuberal bağ', 'iliotibial bant + femurun gluteal tüberositesi', 'inferior gluteal sinir (L5–S2)', 'kalça ekstansiyonu ve dış rotasyonu; merdiven/çömelmeden kalkışta ana kas'],
    'gluteus medius': ['ilium dış yüzü (ön ve arka gluteal çizgiler arası)', 'büyük trokanter lateral yüzü', 'superior gluteal sinir (L4–S1)', 'kalça abdüksiyonu; tek ayak duruşunda pelvisi dengeler (zayıflığında Trendelenburg)'],
    'gluteus minimus': ['ilium dış yüzü (ön ve alt gluteal çizgiler arası)', 'büyük trokanter ön yüzü', 'superior gluteal sinir (L4–S1)', 'kalça abdüksiyonu ve iç rotasyonu'],
    piriformis: ['sakrumun ön yüzü (S2–S4)', 'büyük trokanterin üst kenarı', 'piriformis siniri (S1–S2)', 'kalça dış rotasyonu; siyatik sinirle komşuluğu klinik önemli'],
    'psoas major': ['T12–L4 omur cisimleri/diskleri ve L1–L5 transvers çıkıntılar', 'trokanter minör', 'lomber pleksus ön dalları (L1–L3)', 'kalça fleksiyonu; lomber omurgayı stabilize eder'],
    iliacus: ['iliak fossa', 'trokanter minör (psoas tendonuyla)', 'femoral sinir (L2–L3)', 'kalça fleksiyonu'],
    'tensor fasciae latae': ['SİAS ve iliak kristanın ön kısmı', 'iliotibial bant (tibia Gerdy tüberkülü)', 'superior gluteal sinir (L4–S1)', 'kalça fleksiyonu, abdüksiyonu, iç rotasyonu'],
    sartorius: ['SİAS', 'tibia proksimal medial yüzü (pes anserinus)', 'femoral sinir (L2–L3)', 'kalça fleksiyon-abdüksiyon-dış rotasyon, diz fleksiyonu'],
    'rectus femoris': ['SİAİ (düz baş) ve asetabulum üstü (yansıyan baş)', 'patella tabanı → patellar tendon → tibia tüberositesi', 'femoral sinir (L2–L4)', 'diz ekstansiyonu ve kalça fleksiyonu (iki eklemli)'],
    'vastus lateralis': ['büyük trokanter ve linea asperanın lateral dudağı', 'kuadriseps tendonu → patella → tibia tüberositesi', 'femoral sinir (L2–L4)', 'diz ekstansiyonu'],
    'vastus medialis': ['intertrokanterik çizgi ve linea asperanın medial dudağı', 'kuadriseps tendonu ve patella medial kenarı', 'femoral sinir (L2–L4)', 'diz ekstansiyonu; alt lifleri (VMO) patellanın medial hizalanmasına katkı verir'],
    'vastus intermedius': ['femur cisminin ön ve lateral yüzü', 'kuadriseps tendonu', 'femoral sinir (L2–L4)', 'diz ekstansiyonu'],
    'adductor longus': ['pubis gövdesi (pubik tüberkülün altı)', 'linea asperanın orta üçte biri', 'obturator sinir (L2–L4)', 'kalça addüksiyonu'],
    'adductor brevis': ['pubis gövdesi ve alt kolu', 'pektineal çizgi ve linea asperanın üst kısmı', 'obturator sinir (L2–L4)', 'kalça addüksiyonu'],
    'adductor magnus': ['pubis alt kolu, iskium kolu, iskial tüberosite', 'gluteal tüberosite, linea aspera, addüktör tüberkül', 'obturator sinir (L2–L4) + siyatik sinirin tibial kısmı (L4)', 'kalça addüksiyonu; hamstring kısmı kalça ekstansiyonu'],
    gracilis: ['pubis gövdesi ve alt kolu', 'tibia proksimal medial yüzü (pes anserinus)', 'obturator sinir (L2–L3)', 'kalça addüksiyonu, diz fleksiyonu'],
    'long head of biceps femoris': ['iskial tüberosite', 'fibula başı', 'siyatik sinirin tibial kısmı (L5–S2)', 'diz fleksiyonu, kalça ekstansiyonu'],
    'short head of biceps femoris': ['linea asperanın lateral dudağı', 'fibula başı', 'siyatik sinirin ortak fibular kısmı (L5–S2)', 'diz fleksiyonu; fleksiyondaki dizde tibiayı dışa döndürür'],
    semitendinosus: ['iskial tüberosite', 'tibia proksimal medial yüzü (pes anserinus)', 'siyatik sinirin tibial kısmı (L5–S2)', 'diz fleksiyonu, kalça ekstansiyonu, tibia iç rotasyonu'],
    semimembranosus: ['iskial tüberosite', 'tibia medial kondilinin arka yüzü', 'siyatik sinirin tibial kısmı (L5–S2)', 'diz fleksiyonu, kalça ekstansiyonu, tibia iç rotasyonu'],
    popliteus: ['femur lateral kondili (ve lateral menisküs)', 'tibia arka yüzü, soleal çizginin üstü', 'tibial sinir (L4–S1)', 'kilitli dizi “açar” (diz fleksiyonunun başlangıcı)'],
    'medial head of gastrocnemius': ['femur medial kondilinin arka-üst yüzü', 'Aşil tendonu ile kalkaneus', 'tibial sinir (S1–S2)', 'ayak bileği plantar fleksiyonu, diz fleksiyonu'],
    'lateral head of gastrocnemius': ['femur lateral kondilinin arka yüzü', 'Aşil tendonu ile kalkaneus', 'tibial sinir (S1–S2)', 'ayak bileği plantar fleksiyonu, diz fleksiyonu'],
    soleus: ['fibula başı ve arka yüzü üst kısmı, tibianın soleal çizgisi', 'Aşil tendonu ile kalkaneus', 'tibial sinir (S1–S2)', 'plantar fleksiyon; ayakta duruş dengesi'],
    'tibialis anterior': ['tibia lateral kondili ve lateral yüzünün üst 2/3’ü, interosseöz membran', 'medial kuneiform ve 1. metatars tabanı', 'derin fibular (peroneal) sinir (L4–L5)', 'dorsifleksiyon ve inversiyon; zayıflığında düşük ayak'],
    'fibularis longus': ['fibula başı ve lateral yüzünün üst 2/3’ü', '1. metatars tabanı ve medial kuneiform (tabandan)', 'yüzeyel fibular sinir (L5–S1)', 'eversiyon ve plantar fleksiyon; ayak arkını destekler'],
    'fibularis brevis': ['fibula lateral yüzünün alt 2/3’ü', '5. metatars tüberositesi', 'yüzeyel fibular sinir (L5–S1)', 'eversiyon'],
    'extensor digitorum longus': ['tibia lateral kondili, fibula ön yüzü, interosseöz membran', '2–5. ayak parmaklarının orta ve distal falanksları', 'derin fibular sinir (L5–S1)', 'parmak ekstansiyonu, dorsifleksiyon'],
    'flexor hallucis longus': ['fibula arka yüzünün alt 2/3’ü', 'başparmak distal falanks tabanı', 'tibial sinir (S2–S3)', 'başparmak fleksiyonu, plantar fleksiyon'],
    'flexor digitorum longus': ['tibia arka yüzü (soleal çizgi altı)', '2–5. parmakların distal falanks tabanları', 'tibial sinir (S2–S3)', 'parmak fleksiyonu, plantar fleksiyon'],
    'clavicular part of deltoid': ['klavikulanın lateral üçte biri', 'humerusun deltoid tüberositesi', 'aksiller sinir (C5–C6)', 'omuz fleksiyonu ve iç rotasyonu'],
    'acromial part of deltoid': ['akromiyon', 'humerusun deltoid tüberositesi', 'aksiller sinir (C5–C6)', 'omuz abdüksiyonu'],
    'spinal part of deltoid': ['spina skapula', 'humerusun deltoid tüberositesi', 'aksiller sinir (C5–C6)', 'omuz ekstansiyonu ve dış rotasyonu'],
    supraspinatus: ['supraspinöz fossa', 'tüberkulum majusun üst faseti', 'supraskapular sinir (C5–C6)', 'abdüksiyonu başlatır; humerus başını glenoidde tutar (rotator manşet)'],
    infraspinatus: ['infraspinöz fossa', 'tüberkulum majusun orta faseti', 'supraskapular sinir (C5–C6)', 'omuz dış rotasyonu (rotator manşet)'],
    'teres minor': ['skapula lateral kenarının üst 2/3’ü', 'tüberkulum majusun alt faseti', 'aksiller sinir (C5–C6)', 'omuz dış rotasyonu (rotator manşet)'],
    subscapularis: ['subskapular fossa', 'tüberkulum minus', 'üst ve alt subskapular sinirler (C5–C6)', 'omuz iç rotasyonu (rotator manşet)'],
    'teres major': ['skapula alt açısının arka yüzü', 'intertüberküler oluğun medial dudağı', 'alt subskapular sinir (C5–C6)', 'omuz addüksiyonu, iç rotasyonu, ekstansiyonu'],
    'latissimus dorsi': ['T7–T12 spinöz çıkıntılar, torakolomber fasya, iliak krista, alt 3–4 kaburga', 'intertüberküler oluğun tabanı', 'torakodorsal sinir (C6–C8)', 'omuz ekstansiyonu, addüksiyonu, iç rotasyonu'],
    'clavicular part of pectoralis major': ['klavikulanın medial yarısı', 'intertüberküler oluğun lateral dudağı', 'lateral ve medial pektoral sinirler (C5–T1)', 'omuz fleksiyonu, addüksiyonu, iç rotasyonu'],
    'sternocostal part of pectoralis major': ['sternum ön yüzü ve 1–6. kostal kıkırdaklar', 'intertüberküler oluğun lateral dudağı', 'lateral ve medial pektoral sinirler (C5–T1)', 'omuz addüksiyonu ve iç rotasyonu'],
    'abdominal part of pectoralis major': ['dış oblik kasın aponörozu', 'intertüberküler oluğun lateral dudağı', 'medial pektoral sinir (C8–T1)', 'omuz addüksiyonu ve iç rotasyonu'],
    'pectoralis minor': ['3–5. kaburgalar', 'korakoid çıkıntı', 'medial pektoral sinir (C8–T1)', 'skapulayı öne-aşağı çeker'],
    'serratus anterior': ['1–8(9). kaburgaların dış yüzü', 'skapula medial kenarının kostal yüzü', 'uzun torasik sinir (C5–C7)', 'skapula protraksiyonu ve yukarı rotasyonu; zayıflığında kanat skapula'],
    'descending part of trapezius': ['superior nukal çizgi, eksternal oksipital protuberans, ligamentum nuchae', 'klavikulanın lateral üçte biri', 'aksesuar sinir (KS XI) + C3–C4', 'skapula elevasyonu ve yukarı rotasyonu'],
    'transverse part of trapezius': ['C7–T3 spinöz çıkıntılar', 'akromiyon ve spina skapula', 'aksesuar sinir (KS XI) + C3–C4', 'skapula retraksiyonu'],
    'ascending part of trapezius': ['T4–T12 spinöz çıkıntılar', 'spina skapulanın medial ucu', 'aksesuar sinir (KS XI) + C3–C4', 'skapula depresyonu ve yukarı rotasyonu'],
    'rhomboid major': ['T2–T5 spinöz çıkıntılar', 'skapula medial kenarı (spina altı)', 'dorsal skapular sinir (C4–C5)', 'skapula retraksiyonu ve aşağı rotasyonu'],
    'levator scapulae': ['C1–C4 transvers çıkıntılar', 'skapula medial kenarının üst kısmı', 'dorsal skapular sinir (C5) + C3–C4', 'skapula elevasyonu'],
    'long head of biceps brachii': ['supraglenoid tüberkül', 'radius tüberositesi ve bisipital aponöroz', 'muskulokutanöz sinir (C5–C6)', 'dirsek fleksiyonu, ön kol supinasyonu'],
    'short head of biceps brachii': ['korakoid çıkıntı', 'radius tüberositesi ve bisipital aponöroz', 'muskulokutanöz sinir (C5–C6)', 'dirsek fleksiyonu, ön kol supinasyonu'],
    brachialis: ['humerus ön yüzünün alt yarısı', 'ulnanın koronoid çıkıntısı ve tüberositesi', 'muskulokutanöz sinir (C5–C6)', 'dirsek fleksiyonu (ana fleksör)'],
    coracobrachialis: ['korakoid çıkıntı', 'humerus medial yüzünün ortası', 'muskulokutanöz sinir (C5–C7)', 'omuz fleksiyonu ve addüksiyonu'],
    'long head of triceps brachii': ['infraglenoid tüberkül', 'olekranon', 'radial sinir (C6–C8)', 'dirsek ekstansiyonu, omuz ekstansiyonu'],
    'lateral head of triceps brachii': ['humerus arka yüzü (radial oluk üstü)', 'olekranon', 'radial sinir (C6–C8)', 'dirsek ekstansiyonu'],
    'medial head of triceps brachii': ['humerus arka yüzü (radial oluk altı)', 'olekranon', 'radial sinir (C6–C8)', 'dirsek ekstansiyonu'],
    brachioradialis: ['humerus lateral suprakondiler kenarının üst 2/3’ü', 'radius stiloid çıkıntısının tabanı', 'radial sinir (C5–C6)', 'dirsek fleksiyonu (ön kol orta pozisyondayken)'],
    'flexor carpi radialis': ['humerus medial epikondili', '2. (ve 3.) metakarp tabanı', 'median sinir (C6–C7)', 'el bileği fleksiyonu ve radial deviasyonu'],
    'extensor carpi radialis longus': ['humerus lateral suprakondiler kenarı', '2. metakarp tabanı (dorsal)', 'radial sinir (C6–C7)', 'el bileği ekstansiyonu ve radial deviasyonu'],
    'extensor digitorum': ['lateral epikondil (ortak ekstansör tendon)', '2–5. parmakların dorsal aponörozu', 'posterior interosseöz sinir (C7–C8)', 'parmak ve el bileği ekstansiyonu'],
    'humeroulnar head of flexor digitorum superficialis': ['medial epikondil ve koronoid çıkıntı', '2–5. parmakların orta falanksları', 'median sinir (C8–T1)', 'PIP ve el bileği fleksiyonu'],
    'radial head of flexor digitorum superficialis': ['radius ön yüzünün üst kısmı', '2–5. parmakların orta falanksları', 'median sinir (C8–T1)', 'PIP fleksiyonu'],
    'rectus abdominis': ['pubik simfiz ve pubik krista', '5–7. kostal kıkırdaklar ve ksifoid', 'T7–T12 interkostal sinirler', 'gövde fleksiyonu'],
    'external oblique': ['5–12. kaburgaların dış yüzü', 'linea alba, pubik tüberkül, iliak kristanın ön yarısı', 'T7–T12 interkostal sinirler', 'gövde fleksiyonu, karşı tarafa rotasyon'],
    'internal oblique': ['torakolomber fasya, iliak krista, inguinal bağın lateral 2/3’ü', '10–12. kaburgalar, linea alba, pubis', 'T7–T12 ve L1 (iliohipogastrik, ilioinguinal)', 'gövde fleksiyonu, aynı tarafa rotasyon'],
    'transversus abdominis': ['7–12. kostal kıkırdakların iç yüzü, torakolomber fasya, iliak krista, inguinal bağ', 'linea alba ve pubik krista', 'T7–T12 ve L1', 'karın içi basıncı artırır; lumbopelvik stabilite'],
    'quadratus lumborum': ['iliak kristanın arka kısmı, iliolomber bağ', '12. kaburga ve L1–L4 transvers çıkıntılar', 'T12–L4 ön dallar', 'gövde lateral fleksiyonu; 12. kaburgayı sabitler'],
    'iliocostalis lumborum': ['sakrum, iliak krista, torakolomber fasya', 'alt 6–7 kaburganın açıları', 'spinal sinirlerin arka dalları', 'gövde ekstansiyonu ve lateral fleksiyonu'],
    'longissimus thoracis': ['sakrum, lomber transvers ve spinöz çıkıntılar', 'T1–T12 transvers çıkıntılar ve alt kaburgalar', 'spinal sinirlerin arka dalları', 'gövde ekstansiyonu'],
    multifidus: ['sakrum, SİAP, lomber mamiller ve torasik transvers çıkıntılar', '2–4 seviye üstteki spinöz çıkıntılar', 'spinal sinirlerin arka dalları', 'segmental omurga stabilitesi ve ekstansiyon'],
    diaphragm: ['ksifoid, 7–12. kostal kıkırdaklar, L1–L3 cisimleri (krura)', 'sentral tendon', 'frenik sinir (C3–C5)', 'ana inspirasyon (soluk alma) kası'],
    sternocleidomastoid: ['manubrium (sternal baş) ve klavikulanın medial üçte biri', 'mastoid çıkıntı ve superior nukal çizgi', 'aksesuar sinir (KS XI) + C2–C3', 'tek taraflı: aynı yana eğme, karşı yana döndürme; çift taraflı: boyun fleksiyonu'],
    'calcaneal tendon': ['gastroknemius ve soleusun ortak tendonu', 'kalkaneus tüberositesinin arka yüzü', '—', 'vücudun en güçlü tendonu; plantar fleksiyonu iletir'],
    'iliotibial tract': ['iliak krista, TFL ve gluteus maksimus lifleri', 'tibia Gerdy tüberkülü', '—', 'dizi ve kalçayı lateralde stabilize eder'],
  };
  const BONE = { femur: 'vücudun en uzun ve en güçlü kemiği', patella: 'vücudun en büyük sesamoid kemiği; kuadriseps tendonu içinde', tibia: 'alt bacağın yük taşıyan kemiği', fibula: 'yük taşımaz; kas yapışmaları ve ayak bileği lateral malleolü', 'hip bone': 'ilium + iskium + pubis kaynaşımı; asetabulum kalça eklemini yapar', sacrum: 'beş sakral omurun kaynaşımı; sakroiliak eklem', humerus: 'üst kol kemiği; omuz ve dirsek eklemlerine katılır', scapula: 'kürek kemiği; glenoid omuz eklemini yapar', clavicle: 'üst ekstremiteyi gövdeye bağlayan tek kemik bağlantı', talus: 'kas yapışması olmayan kemik; ayak bileği eklemi', calcaneus: 'en büyük tarsal kemik; Aşil tendonu yapışır' };
  // Eşanlamlı ve grup aramaları (konuşma dili → yapılar)
  const GROUP = [[/kuadriseps|quadriceps|on uyluk/, /rectus femoris|vastus/], [/hamstring|arka uyluk/, /biceps femoris|semitendinosus|semimembranosus/], [/rotator manset|rotator cuff/, /supraspinatus|infraspinatus|teres minor|subscapularis/], [/baldir|calf|triceps surae/, /gastrocnemius|soleus/], [/omurga|omurlar|vertebra/, /vertebra$|atlas|axis|sacrum/], [/kaburga|gogus kafesi|kaburgalar/, /rib$|sternum|manubrium|xiphoid/], [/karin kaslari|core/, /rectus abdominis|oblique|transversus abdominis/], [/kafatasi|kafa kemikleri/, /frontal bone|occipital bone|sphenoid|temporal bone|parietal|zygomatic|maxilla|mandible/], [/akciger/, /lung/], [/pes anserinus/, /sartorius|gracilis|semitendinosus/], [/kalca kaslari|glute/, /gluteus/], [/bel kaslari|erektor|paraspinal/, /iliocostalis|longissimus|multifidus|quadratus lumborum/], [/biseps|pazu kasi/, /biceps brachii/], [/triseps/, /triceps/], [/deltoid|omuz kasi/, /deltoid/], [/gogus kasi|pektoral/, /pectoralis/], [/trapez/, /trapezius/], [/el bilegi kemikleri|karpal/, /scaphoid|lunate|triquetral|pisiform|trapezium|trapezoid|capitate|hamate/], [/ayak kemikleri|tarsal/, /talus|calcaneus|navicular|cuneiform|cuboid|metatarsal/], [/kalp|heart/, /heart|coronary/], [/beyin/, /cerebell|cerebral|gyrus|occipital lobe/], [/diz/, /patella|femur|tibia|fibula|popliteus/]];
  const PATO = [
    { k: /patellar tendin|atlet dizi|jumper/, ad: 'Patellar tendinopati', p: /^patella$|rectus femoris/, n: 'Patella alt ucu–tibia tüberositesi arasında tendon yüklenmesi; sıçrama sporlarında. Modelde patellar tendon ayrı parça değil: patella + rektus femoris işaretlendi.' },
    { k: /asil|achilles/, ad: 'Aşil tendinopatisi', p: /calcaneal tendon|gastrocnemius|soleus/, n: 'Kalkaneusun 2–6 cm üstünde orta-bölüm ya da yapışma yeri tendinopatisi; baldır kas-tendon ünitesi işaretlendi.' },
    { k: /rotator|supraspinat|omuz sikisma|impingement/, ad: 'Rotator manşet / supraspinatus patolojisi', p: /supraspinatus|infraspinatus|teres minor|subscapularis/, n: 'En sık supraspinatus tendonu etkilenir (subakromiyal alan). Rotator manşetin 4 kası işaretlendi.' },
    { k: /disk|fitik|herni|bel fitigi/, ad: 'Lomber disk hernisi (L4–L5 / L5–S1)', p: /^(fourth|fifth) lumbar vertebra$|intervertebral disk of (fourth|fifth) lumbar/, n: 'Lomber fıtıkların büyük çoğunluğu L4–L5 ve L5–S1 düzeyindedir. İlgili omurlar ve diskler işaretlendi.' },
    { k: /piriformis/, ad: 'Piriformis sendromu', p: /piriformis/, n: 'Piriformis ile siyatik sinir ilişkisi (sinir bu modelde yok). Kas işaretlendi.' },
    { k: /it bant|itb|iliotibial/, ad: 'İliotibial bant sendromu', p: /iliotibial tract|tensor fasciae/, n: 'Diz lateralinde, femur lateral epikondili üzerinde sürtünme/kompresyon; koşucularda. ITB + TFL işaretlendi.' },
    { k: /epikondil|tenisci dirsegi|tennis/, ad: 'Lateral epikondilopati (tenisçi dirseği)', p: /extensor carpi radialis longus|^extensor digitorum$/, n: 'Ortak ekstansör tendon (en çok ECRB) lateral epikondilde; ECRB bu modelde yok, komşu ekstansörler işaretlendi.' },
    { k: /trokanter|gluteal tendin/, ad: 'Gluteal tendinopati (büyük trokanter ağrısı)', p: /gluteus medius|gluteus minimus/, n: 'Gluteus medius/minimus tendonlarının büyük trokanter yapışma yeri.' },
    { k: /patellofemoral|on diz agrisi/, ad: 'Patellofemoral ağrı', p: /^patella$|vastus medialis|vastus lateralis/, n: 'Patella hizalanması ve kuadriseps dengesi; patella + vastus medialis/lateralis işaretlendi.' },
    { k: /skapular diskinezi|kanat skapula/, ad: 'Skapular diskinezi', p: /serratus anterior|trapezius|rhomboid major/, n: 'Serratus anterior ve trapezius alt/orta lifler zayıflığı; skapula stabilizatörleri işaretlendi.' },
  ];

  /* ================= 2 · EL TAKİBİ: ONE EURO + SINIFLANDIRICI + DURUM MAKİNESİ ================= */
  class OneEuro { constructor(minCutoff = 1.2, beta = 8, dCutoff = 1) { Object.assign(this, { minCutoff, beta, dCutoff, x: null, dx: 0, t: 0 }); }
    static a(c, dt) { const tau = 1 / (2 * Math.PI * c); return 1 / (1 + tau / dt); }
    filter(v, tMs) { if (this.x === null) { this.x = v; this.t = tMs; return v; } const dt = (tMs - this.t) / 1000; if (dt <= 0) return this.x; this.t = tMs; const rdx = (v - this.x) / dt; this.dx += OneEuro.a(this.dCutoff, dt) * (rdx - this.dx); const c = this.minCutoff + this.beta * Math.abs(this.dx); this.x += OneEuro.a(c, dt) * (v - this.x); return this.x; } }
  const LM = { wrist: 0, thumbTip: 4, indexMcp: 5, indexPip: 6, indexTip: 8, middleMcp: 9, middlePip: 10, middleTip: 12, ringMcp: 13, ringPip: 14, ringTip: 16, pinkyMcp: 17, pinkyPip: 18, pinkyTip: 20 };
  const dist = (a, b, asp = 1) => Math.hypot((a.x - b.x) * asp, a.y - b.y, ((a.z || 0) - (b.z || 0)) * asp);
  function features(lm, asp = 1) {
    const w = lm[0], hs = Math.max(dist(w, lm[LM.middleMcp], asp), 1e-6);
    const ext = [[LM.indexPip, LM.indexTip], [LM.middlePip, LM.middleTip], [LM.ringPip, LM.ringTip], [LM.pinkyPip, LM.pinkyTip]].map(([p, t]) => clamp((dist(lm[t], w, asp) / Math.max(dist(lm[p], w, asp), 1e-6) - 0.85) / 0.35, 0, 1));
    const up = (lm[5].y + lm[17].y) / 2 - lm[4].y, thumb = up > 0.45 * hs && dist(lm[4], lm[6], asp) > 0.35 * hs; // 👍 başparmak yumruğun belirgin üstünde
    return { ext, thumb, pinch: dist(lm[LM.thumbTip], lm[LM.indexTip], asp) / hs, reach: dist(lm[LM.indexTip], w, asp) / hs, hs, roll: Math.atan2(lm[LM.middleMcp].y - w.y, (lm[LM.middleMcp].x - w.x) * asp) };
  }
  const TH = () => ({ pinchEnter: 0.3, pinchExit: 0.45, ext: 0.5, ...(S.get('kal', null) || {}) });
  function classify(f, prev, th = TH()) {
    const st = f.ext.map(e => e >= th.ext), others = st.slice(1).some(Boolean);
    const lim = prev === 'pinch' ? th.pinchExit : th.pinchEnter;
    if (f.pinch < lim && (f.reach > 1 || others)) return { g: 'pinch', c: 0.5 + 0.5 * clamp(1 - f.pinch / lim, 0, 1) };
    if (st.every(s => !s)) return { g: f.thumb ? 'basparmak' : 'fist', c: 0.75 };
    if (st[0] && !others) return { g: 'point', c: 0.75 };
    if (st[0] && st[1] && !st[2] && !st[3]) return { g: 'iki', c: 0.75 }; // ✌ kesit
    if (st[0] && st[1] && st[2] && !st[3]) return { g: 'uc', c: 0.75 }; // üç parmak: katman
    if (st.every(Boolean)) return { g: 'open', c: 0.75 };
    return { g: 'none', c: 0 };
  }
  const pointer = (g, lm) => g === 'point' ? { x: lm[8].x, y: lm[8].y } : g === 'pinch' ? { x: (lm[4].x + lm[8].x) / 2, y: (lm[4].y + lm[8].y) / 2 } : { x: [0, 5, 9, 13, 17].reduce((s, i) => s + lm[i].x, 0) / 5, y: [0, 5, 9, 13, 17].reduce((s, i) => s + lm[i].y, 0) / 5 };
  // Sentetik el (test + demo): x,y ekran (0–1), s el boyu, roll radyan, poz open|pinch|fist|point
  function synthHand(x, y, pose = 'open', s = 0.12, roll = 0) {
    const P = []; const put = (i, u, v) => { const c = Math.cos(roll), sn = Math.sin(roll); P[i] = { x: x + (u * c - v * sn) * s, y: y + (u * sn + v * c) * s, z: 0 }; };
    put(0, 0, 0); const fx = [-0.38, -0.12, 0.12, 0.34];
    [[5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]].forEach(([m, p, d, t], k) => {
      put(m, fx[k] * (k === 1 ? 0.1 / 0.12 : 1), -1); const mx = P[m].x, my = P[m].y; void mx; void my;
      const up = pose === 'open' || (pose === 'point' && k === 0) || (pose === 'pinch' && k > 0) || (pose === 'iki' && k < 2) || (pose === 'uc' && k < 3);
      const bx = fx[k];
      if (up) { put(p, bx, -1.45); put(d, bx, -1.7); put(t, bx, -1.9); }
      else if (pose === 'pinch' && k === 0) { put(p, bx - 0.05, -1.4); put(d, bx + 0.05, -1.55); put(t, -0.62, -1.38); }
      else { put(p, bx, -1.3); put(d, bx, -1.05); put(t, bx, -0.85); }
    });
    if (pose === 'pinch') { put(1, -0.3, -0.25); put(2, -0.5, -0.55); put(3, -0.6, -0.95); put(4, -0.66, -1.3); }
    else if (pose === 'open') { put(1, -0.35, -0.2); put(2, -0.65, -0.45); put(3, -0.9, -0.6); put(4, -1.1, -0.75); }
    else if (pose === 'basparmak') { put(1, -0.35, -0.3); put(2, -0.5, -0.8); put(3, -0.55, -1.3); put(4, -0.55, -1.75); }
    else { put(1, -0.3, -0.2); put(2, -0.4, -0.5); put(3, -0.2, -0.7); put(4, 0.05, -0.75); }
    return P;
  }

  /* Evrensel el kontrol motoru: el karelerini doğrulanmış niyetlere çevirir; hedef (anatomi, molekül, harita) yalnız bu arayüzü görür:
   * target = { rotate(dx,dy,roll), scale(f), pan(dx,dy), hover(x,y), select(x,y), grab(x,y)→bool, drag(dx,dy), release(), reset(), status(s) } */
  class HandController {
    /* 52.65: (1) eller etiketle değil KONUMLA izlenir (kamera iki ele aynı “Sağ” etiketini verince eller birbirine karışıyordu) (2) jest onayı kare sayısına değil süreye bağlı → düşük FPS’te de hızlı
     * (3) jest 3B dünya noktalarından sınıflanır → el dönükken de tanınır (4) kısa kayıpta (≤220 ms) tutuş kopmaz (5) yeni jestler: ✌ kesit, üç parmak katman, iki yumruk ayır/birleştir, açık elle savurma, 👍 odak */
    constructor(target) { this.target = target; this.F = {}; this.H = {}; this.mode = 'bos'; this.lastSeen = 0; this.m = { commit: 0, flicker: 0, frames: 0, lost: 0, acts: {} }; this.bothOpenT = 0; this.cur = []; this.no = 0; }
    filt(key, lm, t) { const F = this.F[key] ||= lm.map(() => [new OneEuro(), new OneEuro(), new OneEuro()]); return lm.map((p, i) => ({ x: F[i][0].filter(p.x, t), y: F[i][1].filter(p.y, t), z: F[i][2].filter(p.z || 0, t) })); }
    act(k) { this.m.acts[k] = (this.m.acts[k] || 0) + 1; }
    esle(hands, t) { // en yakın bilek eşlemesi; aynı kişinin iki eli ayrı kimlik alır
      const iz = Object.entries(this.H).filter(([, H]) => t - H.seen < (this.omur || 500) && H.w), C = []; hands.forEach((h, i) => { for (const [k, H] of iz) { const d = Math.hypot(h.lm[0].x - H.w.x, h.lm[0].y - H.w.y); if (d < 0.3) C.push([d + (h.side && H.side && h.side !== H.side ? 0.03 : 0), i, k]); } }); C.sort((a, b) => a[0] - b[0]);
      const K = {}, dolu = new Set(); for (const [, i, k] of C) if (!(i in K) && !dolu.has(k)) { K[i] = k; dolu.add(k); } hands.forEach((h, i) => { K[i] ||= 'e' + ++this.no; }); return K; }
    update(hands, t = PN(), asp = 4 / 3) {
      this.m.frames++; const T = this.target; const ara = this.sonT ? t - this.sonT : 33; this.sonT = t; this.omur = Math.max(500, Math.min(2500, ara * 3)); // 52.65.1: yavaş cihazda (<2 kare/sn) iki kare arası “el kayboldu” sayılmasın
      // Jest kırpma: kadraj kenarındaki (%4) eller yok sayılır — yarım görünen el yanlış jest üretir
      hands = (hands || []).filter(h => { const w = h.lm[0]; return w.x > 0.04 && w.x < 0.96 && w.y > 0.04 && w.y < 0.99; }).slice(0, 2);
      if (!hands.length) { this.cur = []; if (this.mode !== 'bos' && t - this.lastSeen > Math.max(220, Math.min(900, ara * 1.5))) { this.m.lost++; this.end(); T.status?.('takip yok — model sabit'); } for (const k in this.H) if (t - this.H[k].seen > this.omur) { delete this.H[k]; delete this.F[k]; } return this.mode; }
      this.lastSeen = t; for (const k in this.H) if (t - this.H[k].seen > this.omur) { delete this.H[k]; delete this.F[k]; }
      const K = this.esle(hands, t);
      const cur = this.cur = hands.map((h, i) => {
        const key = K[i], lm = this.filt(key, h.lm, t), f2 = features(lm, asp), H = this.H[key] ||= { g: 'none', cand: 'none', n: 0, seen: t, t0: t, tc: t, iz: [] };
        let f = f2; if (h.w?.length === 21) { const f3 = features(h.w, 1); f = { ...f2, ext: f3.ext, pinch: f3.pinch * 0.6 + f2.pinch * 0.4, reach: Math.max(f3.reach, f2.reach), thumb: f3.thumb }; }
        const c = classify(f, H.g); H.seen = t; H.side = h.side; H.w = { x: h.lm[0].x, y: h.lm[0].y };
        if (c.g === H.cand) H.n++; else { if (H.n > 0 && H.n < 3 && H.cand !== H.g) this.m.flicker++; H.cand = c.g; H.n = 1; H.tc = t; }
        const bekle = c.g === 'pinch' ? 30 : H.g === 'pinch' ? 130 : /iki|uc|basparmak/.test(c.g) ? 110 : 45; // kıstırma hızlı başlar, bırakma temkinli
        if (H.cand !== H.g && H.n >= 2 && t - H.tc >= bekle) { H.g = H.cand; H.t0 = t; this.m.commit++; }
        const p = pointer(H.g, lm), a = pointer('fist', lm); H.iz.push([t, a.x, a.y]); while (H.iz.length && t - H.iz[0][0] > 260) H.iz.shift();
        return { key, lm, f, g: H.g, p, a, H };
      });
      const pin = cur.filter(h => h.g === 'pinch'), yum = cur.filter(h => h.g === 'fist');
      if (pin.length === 2) {
        const [a, b] = pin.sort((x, y) => x.key < y.key ? -1 : 1), d = Math.hypot((a.p.x - b.p.x) * asp, a.p.y - b.p.y), ang = Math.atan2(b.p.y - a.p.y, (b.p.x - a.p.x) * asp), mid = { x: (a.p.x + b.p.x) / 2, y: (a.p.y + b.p.y) / 2 };
        if (this.mode !== 'olcek') { this.end(); this.mode = 'olcek'; this.s0 = { d, ang, mid }; T.status?.('iki el: ölçek + çevirme'); }
        else { const s = this.s0; if (s.d > 0.02) T.scale?.(d / s.d); let da = ang - s.ang; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; T.rotate?.(0, 0, -da); T.pan?.(mid.x - s.mid.x, mid.y - s.mid.y); this.s0 = { d, ang, mid }; this.act('olcek'); }
        return this.mode;
      }
      if (yum.length === 2 && T.patlat) { const d = Math.hypot((yum[0].a.x - yum[1].a.x) * asp, yum[0].a.y - yum[1].a.y); if (this.mode !== 'patlat') { this.end(); this.mode = 'patlat'; this.d0 = d; T.status?.('iki yumruk: aç = parçalara ayır, yaklaştır = birleştir'); } else { T.patlat((d - this.d0) * 1.6); this.d0 = d; this.act('patlat'); } return this.mode; }
      const opens = cur.filter(h => h.g === 'open');
      if (opens.length === 2) { if (this.mode !== 'bos') this.end(); if (!this.bothOpenT) this.bothOpenT = t; else if (t - this.bothOpenT > 1000) { this.bothOpenT = t + 1e9; this.end(); T.reset?.(); this.act('sifirla'); T.status?.('iki el açık → görünüm sıfırlandı'); } return this.mode; } else this.bothOpenT = 0;
      const h = pin[0] || cur.find(x => /iki|uc|basparmak/.test(x.g)) || yum[0] || cur.find(x => x.g === 'point') || cur[0];
      if (h.g === 'pinch') {
        if (this.mode !== 'kavra' || this.k !== h.key) { this.end(); this.mode = 'kavra'; this.k = h.key; this.r0 = { p: h.p, roll: h.f.roll, hs: h.f.hs, t, moved: 0 }; this.grabbed = !!T.grab?.(h.p.x, h.p.y); T.status?.(this.grabbed ? 'tutuldu — çek' : 'kavrandı — döndür'); }
        else { const r = this.r0, dx = h.p.x - r.p.x, dy = h.p.y - r.p.y; r.moved += Math.hypot(dx, dy);
          if (this.grabbed) T.drag?.(dx, dy); else { let dr = h.f.roll - r.roll; if (dr > Math.PI) dr -= 2 * Math.PI; if (dr < -Math.PI) dr += 2 * Math.PI; T.rotate?.(dx, dy, Math.abs(dr) > 0.02 ? dr : 0); const z = h.f.hs / r.hs; if (Math.abs(z - 1) > 0.04) { T.scale?.(1 + (z - 1) * 0.6); r.hs = h.f.hs; } }
          r.p = h.p; r.roll = h.f.roll; this.act(this.grabbed ? 'tasi' : 'dondur'); }
        return this.mode;
      }
      if (this.mode === 'kavra') { const r = this.r0; if (r && t - r.t < 380 && r.moved < 0.03) { T.select?.(r.p.x, r.p.y); this.act('dokun-sec'); } this.end(); }
      if (h.g === 'iki' && T.kesit) { if (this.mode !== 'kesit') { this.end(); this.mode = 'kesit'; this.y0 = h.a.y; T.status?.('✌ kesit: elini indir/kaldır'); } else { const dy = h.a.y - this.y0; if (Math.abs(dy) > 0.002) { T.kesit(-dy * 1.5); this.y0 = h.a.y; this.act('kesit'); } } return this.mode; }
      if (h.g === 'uc' && T.katman) { if (this.mode !== 'katman') { this.end(); this.mode = 'katman'; this.y0 = h.a.y; T.status?.('üç parmak: aşağı = katman soy, yukarı = geri getir'); } else { const dy = h.a.y - this.y0; if (Math.abs(dy) > 0.09) { T.katman(dy > 0 ? 1 : -1); this.y0 = h.a.y; this.act('katman'); } } return this.mode; }
      if (h.g === 'basparmak' && T.odak) { if (this.mode !== 'odak') { this.end(); this.mode = 'odak'; this.o0 = t; } else if (t - this.o0 > 600) { this.o0 = t + 1e9; T.odak(); this.act('odak'); } return this.mode; }
      if (h.g === 'fist') { const pp = h.a; if (this.mode !== 'kaydir') { this.end(); this.mode = 'kaydir'; this.pp = pp; T.status?.('yumruk: taşı (pan)'); } else { T.pan?.(pp.x - this.pp.x, pp.y - this.pp.y); this.pp = pp; this.act('pan'); } return this.mode; }
      if (h.g === 'point') { if (this.mode !== 'isaret') { this.end(); this.mode = 'isaret'; this.dw = { p: h.p, t }; T.status?.('işaret: üzerinde 0,8 sn bekle = seç'); } T.hover?.(h.p.x, h.p.y); if (Math.hypot(h.p.x - this.dw.p.x, h.p.y - this.dw.p.y) > 0.025) this.dw = { p: h.p, t }; else if (t - this.dw.t > 800) { T.select?.(h.p.x, h.p.y); this.act('bekle-sec'); this.dw = { p: h.p, t: t + 1e9 }; } return this.mode; }
      if (this.mode !== 'bos') this.end();
      if (h.g === 'open' && T.savur && cur.length === 1 && t - (this.sv || -1e9) > 900 && t - h.H.t0 > 120) { const z = h.H.iz, a = z[0], b = z.at(-1), dx = b[1] - a[1], dy = b[2] - a[2]; if (b[0] - a[0] > 60 && Math.abs(dx) > 0.24 && Math.abs(dx) > Math.abs(dy) * 2) { this.sv = t; T.savur(Math.sign(dx)); this.act('savur'); return this.mode; } }
      T.status?.(h.g === 'open' ? 'el açık — serbest' : 'el görüldü');
      return this.mode;
    }
    bekleme(t = PN()) { return this.mode === 'isaret' && this.dw.t < t ? clamp((t - this.dw.t) / 800, 0, 1) : this.mode === 'odak' && this.o0 < t ? clamp((t - this.o0) / 600, 0, 1) : 0; }
    end() { if (this.mode === 'kavra' && this.grabbed) this.target.release?.(); this.mode = 'bos'; this.grabbed = false; }
  }
  const JEST = { pinch: '🤏', open: '✋', fist: '✊', point: '☝', iki: '✌', uc: '🖖', basparmak: '👍', none: '•' };
  /* El imleci: her el için halka + jest simgesi; seçme/odak beklemesi halkada dolar */
  function imlec() { const a = A; if (!a.box?.isConnected) return; const L = HT.on ? a.ctl?.cur || [] : []; const D = a.imlec ||= []; if (D[0] && !D[0].isConnected) D.length = 0;
    for (let i = 0; i < 2; i++) { let d = D[i]; const h = L[i]; if (!h) { if (d) d.hidden = true; continue; } if (!d) { d = D[i] = el('div', { class: 'anImlec', style: 'position:absolute;z-index:4;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;display:grid;place-items:center;font-size:24px;pointer-events:none;border:3px solid #57d3ff' }); a.ui.host.append(d); } d.hidden = false; const b = a.ctl.bekleme(), tut = h.g === 'pinch'; d.textContent = JEST[h.g] || '•'; d.style.left = (h.p.x * 100) + '%'; d.style.top = (h.p.y * 100) + '%'; d.style.borderColor = tut ? '#ffb020' : '#57d3ff'; d.style.transform = tut ? 'scale(.8)' : ''; d.style.background = b > 0 ? `conic-gradient(#34d27b ${b * 360}deg, rgb(10 30 45/.5) 0)` : 'rgb(10 30 45/.5)'; } }
  function rehber(on) { A.rehber?.remove(); A.rehber = null; if (!on || !A.box) return; const x = el('button', { type: 'button', style: 'float:right;background:none;border:0;color:#fff;font-size:18px;min-width:36px;min-height:36px', 'aria-label': 'Rehberi kapat' }, '✕'); x.onclick = () => { S.set('rehber', false); rehber(false); };
    const g = A.rehber = el('div', { class: 'anRehber', style: 'position:absolute;z-index:4;left:10px;bottom:calc(120px + env(safe-area-inset-bottom,0px));background:rgb(3 12 20/.97);border:1px solid var(--line-2);border-radius:12px;padding:10px 12px;font:14px/1.7 system-ui;color:#eaf5ff;max-width:300px' }, x); for (const t of ['🤏 kıstır-sürükle: döndür · hızlı kıstır: seç', '🤏🤏 iki elle kıstır: büyüt, çevir, taşı', '☝ 0,8 sn işaret et: seç', '✊ yumruk: taşı', '✌ indir/kaldır: kesit', '🖖 üç parmak indir: katman soy, kaldır: geri', '✊✊ aç/kapa: parçalara ayır', '✋ yana savur: 90° çevir', '👍 0,6 sn: seçileni yalnız göster / geri', '✋✋ 1 sn: sıfırla']) g.append(el('div', {}, t)); A.box.append(g); }

  /* ================= 3 · SAHNE ================= */
  const A = { T: null, meta: null, bin: null, parts: [], open: false };
  const COL = { deri: 0xd9a38a, kas: 0xb8463f, bag: 0xe9e2c9, kemik: 0xeee6d2, damar: 0xd23a3a, sinir: 0xf2d04b, organ: 0xc07a6e };
  const ORGC = [[/heart|coronary/, 0xa8323a], [/lung/, 0xe0a0a6], [/liver/, 0x7a2f25], [/kidney/, 0x8a3a2e], [/stomach|duodenum|esophagus|rectum/, 0xc9877a], [/spleen/, 0x6b2a3a], [/gallbladder/, 0x5f8a3a], [/bladder/, 0xd1b08a], [/eyeball/, 0xeeeeee], [/trachea|thyroid/, 0xd8d0c0]];
  const LAYERS = { deri: 'Deri', kas: 'Kas', bag: 'Tendon/bağ/kıkırdak', kemik: 'Kemik', damar: 'Damar', sinir: 'Sinir (MSS)', organ: 'Organ' };
  const LAYER_ORDER = { kemik: 0, bag: 0.3, organ: 0.6, damar: 0.8, sinir: 0.8, kas: 1.3, deri: 2.2 };
  const LS = () => ({ deri: { on: true, op: 0.22 }, kas: { on: true, op: 1 }, bag: { on: true, op: 1 }, kemik: { on: true, op: 1 }, damar: { on: true, op: 1 }, sinir: { on: true, op: 1 }, organ: { on: true, op: 1 }, ...(S.get('katman', {}) || {}) });

  async function loadAssets() {
    if (A.meta) return;
    const c = await (window.caches?.open('saturn-anatomi-r1').catch(() => null));
    const get = async (u, type) => { let r = c && await c.match(BASE + u).catch(() => null); if (!r) { r = await fetch(BASE + u); if (!r.ok) throw Error(u + ' indirilemedi (' + r.status + ')'); try { await c?.put(BASE + u, r.clone()); } catch {} } return type === 'json' ? r.json() : r.arrayBuffer(); };
    const [T, meta, bin] = await Promise.all([import('./' + BASE + 'three-r187.module.min.js'), get('anatomi.json', 'json'), get('anatomi.bin')]);
    A.T = T; A.meta = meta; A.bin = bin;
    const mn = meta.mn, q = meta.q;
    let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    A.geo = meta.parca.map(p => {
      const u = new Uint16Array(bin, p.vo, p.vn * 3), pos = new Float32Array(p.vn * 3);
      const b0 = [1e9, 1e9, 1e9], b1 = [-1e9, -1e9, -1e9];
      for (let i = 0; i < p.vn; i++) { const x = (u[i * 3] * q[0] + mn[0]) / 1000, y = (u[i * 3 + 1] * q[1] + mn[1]) / 1000, z = (u[i * 3 + 2] * q[2] + mn[2]) / 1000; const X = x, Y = z, Z = -y; pos[i * 3] = X; pos[i * 3 + 1] = Y; pos[i * 3 + 2] = Z; for (const [k, v] of [[0, X], [1, Y], [2, Z]]) { if (v < b0[k]) b0[k] = v; if (v > b1[k]) b1[k] = v; } }
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], b0[k]); hi[k] = Math.max(hi[k], b1[k]); }
      const c = b0.map((v, k) => (v + b1[k]) / 2); for (let i = 0; i < p.vn; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] -= c[k];
      return { p, pos, idx: new Uint16Array(bin, p.io, p.fn * 3), c, size: Math.max(b1[0] - b0[0], b1[1] - b0[1], b1[2] - b0[2]) };
    });
    A.center = lo.map((v, k) => (v + hi[k]) / 2); A.height = hi[1] - lo[1];
  }
  function colorOf(p) { if (p.k === 'damar') return /vein|vena/.test(p.ad.toLowerCase()) ? 0x3a5fd2 : 0xd23a3a; if (p.k === 'organ') { const a = p.ad.toLowerCase(); for (const [r, c] of ORGC) if (r.test(a)) return c; } return COL[p.k]; }

  function buildScene(host) {
    const T = A.T, W = host.clientWidth || innerWidth, H = host.clientHeight || innerHeight;
    const r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(W, H); r.localClippingEnabled = true; r.setClearColor(0x000000, 0);
    host.append(r.domElement); r.domElement.className = 'anatCv'; r.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none';
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(40, W / H, 0.01, 50); cam.position.set(0, 0, 2.7);
    scene.add(new T.HemisphereLight(0xffffff, 0x334455, 1.1)); const dl = new T.DirectionalLight(0xffffff, 1.6); dl.position.set(1.5, 2, 3); scene.add(dl); const dl2 = new T.DirectionalLight(0x9bd8ff, 0.5); dl2.position.set(-2, -1, -2); scene.add(dl2);
    const root = new T.Group(); scene.add(root);
    const clip = new T.Plane(new T.Vector3(0, -1, 0), 10);
    const L = LS();
    A.parts = A.geo.map(g => {
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(g.pos, 3)); geo.setIndex(new T.BufferAttribute(g.idx, 1)); geo.computeVertexNormals(); geo.computeBoundingSphere();
      const mat = new T.MeshStandardMaterial({ color: colorOf(g.p), roughness: g.p.k === 'kemik' ? 0.65 : 0.5, metalness: 0.02, side: T.DoubleSide, clippingPlanes: [clip] });
      const mesh = new T.Mesh(geo, mat), pv = new T.Group(); pv.add(mesh); root.add(pv);
      const home = new T.Vector3(g.c[0] - A.center[0], g.c[1] - A.center[1], g.c[2] - A.center[2]);
      pv.position.copy(home); mesh.userData.part = g.p.id;
      const P = { id: g.p.id, ad: g.p.ad, tr: trName(g.p.ad), base: baseOf(g.p.ad), k: g.p.k, s: g.p.s, mesh, pv, mat, home, user: new T.Vector3(), color: colorOf(g.p), e: g.p.e, e95: g.p.e95, L: g.p.L, size: g.size, fn: g.p.fn };
      return P;
    });
    A.byMesh = new Map(A.parts.map(P => [P.mesh, P]));
    Object.assign(A, { r, scene, cam, root, clip, L, explode: 0, explodeTo: 0, clipY: null, sel: null, hover: null, partMode: false, iso: null, mark: new Set() });
    applyLayers(); fit();
    return A;
  }
  function fit() { const { root } = A; root.quaternion.identity(); root.position.set(0, 0, 0); root.scale.setScalar(1.75 / A.height); A.explode = A.explodeTo = 0; for (const P of A.parts) { P.user.set(0, 0, 0); P.pv.quaternion.identity(); P.pv.scale.setScalar(1); } }
  function applyLayers() {
    for (const P of A.parts) {
      const L = A.L[P.k] || { on: true, op: 1 }, isoHide = A.iso && !A.iso.has(P.id);
      P.pv.visible = !!L.on && !isoHide; const op = L.op; P.mat.opacity = op; P.mat.transparent = op < 0.99; P.mat.depthWrite = op >= 0.6; P.mesh.renderOrder = op < 0.99 ? 2 + (LAYER_ORDER[P.k] || 0) : 0;
      const hi = A.sel?.id === P.id || A.mark.has(P.id); P.mat.color.setHex(A.mark.has(P.id) ? 0xff3b30 : P.color); P.mat.emissive.setHex(hi ? (A.mark.has(P.id) ? 0x550000 : 0x1f5f7a) : A.hover?.id === P.id ? 0x10303d : 0);
    }
    S.set('katman', A.L);
  }
  function layout() { // patlatma: parça merkezinin gövde eksenine uzaklığı + katman derinliği boyunca dışa
    const k = A.explode;
    for (const P of A.parts) { const h = P.home, rad = Math.hypot(h.x, h.z) || 1e-6, dir = { x: h.x / rad, z: h.z / rad }; const lay = LAYER_ORDER[P.k] || 0; const off = k * (0.35 + lay * 0.25); P.pv.position.set(h.x * (1 + k * 0.9) + dir.x * off * 0.25 + P.user.x, h.y * (1 + k * 0.35) + P.user.y, h.z * (1 + k * 0.9) + dir.z * off * 0.25 + P.user.z); }
  }
  const tmpV = () => new A.T.Vector2();
  function pick(nx, ny) { // nx,ny ekran 0–1
    A.hoverPt = { x: nx, y: ny };
    const T = A.T, rc = A.rc ||= new T.Raycaster(); rc.setFromCamera(tmpV().set(nx * 2 - 1, -(ny * 2 - 1)), A.cam);
    const objs = A.parts.filter(P => P.pv.visible && P.mat.opacity > 0.3).map(P => P.mesh);
    const hit = rc.intersectObjects(objs, false).find(h => A.clipY == null || h.point.y <= A.clip.constant + 1e-4);
    return hit ? A.byMesh.get(hit.object) : null;
  }
  // parça modunda hedef: çoklu seçim (A.multi) varsa grubun tamamı, yoksa seçili tek parça; grup kendi ağırlık merkezi etrafında döner/büyür
  const groupT = () => { if (!A.partMode) return null; const L = A.multi?.size ? A.parts.filter(P => A.multi.has(P.id)) : A.sel ? A.parts.filter(P => P.id === A.sel.id) : []; return L.length ? L : null; };
  const gCenter = L => { const T = A.T, c = new T.Vector3(); for (const P of L) c.add(P.home.clone().add(P.user)); return c.multiplyScalar(1 / L.length); };
  function rotateRoot(dx, dy, roll) { const T = A.T, G = groupT();
    const qs = []; if (dx) qs.push(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), dx * Math.PI * 1.8)); if (dy) qs.push(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), dy * Math.PI * 1.8)); if (roll) qs.push(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), -roll));
    if (!G) { for (const q of qs) A.root.quaternion.premultiply(q); return; }
    const c = gCenter(G); for (const q of qs) for (const P of G) { const v = P.home.clone().add(P.user).sub(c).applyQuaternion(q).add(c); P.user.copy(v.sub(P.home)); P.pv.quaternion.premultiply(q); } }
  function scaleRoot(f) { if (!isFinite(f) || f <= 0) return; const G = groupT();
    if (!G) { const base = 1.75 / A.height; A.root.scale.setScalar(clamp(A.root.scale.x * f, base * 0.25, base * 8)); return; }
    const c = gCenter(G); for (const P of G) { const s2 = clamp(P.pv.scale.x * f, 0.25, 8), k = s2 / P.pv.scale.x; P.pv.scale.setScalar(s2); const v = P.home.clone().add(P.user).sub(c).multiplyScalar(k).add(c); P.user.copy(v.sub(P.home)); } }
  function panRoot(dx, dy) { const v = 2 * Math.tan(20 * Math.PI / 180) * A.cam.position.z; A.root.position.x += dx * v * A.cam.aspect; A.root.position.y -= dy * v; }
  function info(P) {
    if (!P) return '';
    const I = INFO[P.base] || (Object.keys(INFO).sort((a, b) => b.length - a.length).find(k => P.base.includes(k)) && INFO[Object.keys(INFO).sort((a, b) => b.length - a.length).find(k => P.base.includes(k))]);
    const bn = BONE[P.base];
    return `${P.tr}\n${P.ad} · ${P.id} · ${LAYERS[P.k]}\nBoyut ≈ ${(P.L / 10).toFixed(1)} cm · model sapması ort ${P.e} mm (p95 ${P.e95})` + (I ? `\n• Köken: ${I[0]}\n• Yapışma: ${I[1]}\n• Sinir: ${I[2]}\n• İşlev: ${I[3]}` : '') + (bn ? `\n• ${bn}` : '');
  }
  function select(P, say) { if (P && A.multiOn) { A.multi ||= new Set(); A.multi.has(P.id) ? A.multi.delete(P.id) : A.multi.add(P.id); A.mark.clear(); for (const id of A.multi) A.mark.add(id); } A.sel = P || null; applyLayers(); const box = A.ui?.info; if (box) { box.textContent = P ? info(P) : ''; box.hidden = !P; } if (P) { const L = S.get('secimLog', []); L.push({ t: NOW(), id: P.id }); S.set('secimLog', L.slice(-50)); } return P; }
  function find(q) {
    const f = fold(q).replace(/^(sag|sol) /, m => m); if (!f) return [];
    const side = /^sag\b|\bsag (taraf)?$/.test(f) ? 'R' : /^sol\b/.test(f) ? 'L' : null, g = f.replace(/^(sag|sol)\s+/, '').replace(/(yi|yu|yü|i|u|ı|ü|ini|unu|ını|ünü|leri|lari|ları|nı|ni)$/, '').trim();
    for (const [re, pr] of GROUP) if (re.test(g)) return A.parts.filter(P => pr.test(P.base) && (!side || P.s === side || P.s === 'M'));
    const cand = A.parts.filter(P => (!side || P.s === side || P.s === 'M') && (fold(P.tr).includes(g) || P.base.includes(g) || fold(P.tr).replace(/\(.*\)/, '').trim() === g));
    if (cand.length) { const pref = side ? cand : cand.filter(P => P.s !== 'L'); return pref.length ? pref : cand; }
    return [];
  }
  function focusOn(list) { A.iso = null; A.mark.clear(); if (list.length > 1) for (const P of list) A.mark.add(P.id); select(list[0]); applyLayers(); }

  /* ================= 4 · PANEL + GİRDİLER ================= */
  const M = { fps: 0, frames: 0, fT: 0, rMs: [], iMs: [], e2e: [], src: '—', pr: 1, lowT: 0 };
  async function panel(opts = {}) {
    if (A.open && A.box?.isConnected) return A;
    document.querySelector('.anatov')?.remove();
    const box = el('div', { class: 'camera anatov', style: 'z-index:62;padding:0;display:block;background:radial-gradient(circle at 50% 40%,#0b2234,#02070c 75%)' });
    const host = el('div', { style: 'position:absolute;inset:0' }), vid = el('video', { muted: '', playsinline: '', style: 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scaleX(-1);opacity:.55', hidden: '' });
    const top = el('div', { style: 'position:absolute;top:calc(8px + env(safe-area-inset-top,0px));left:10px;right:10px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;z-index:3' });
    const hud = el('div', { class: 'anatHud', style: 'position:absolute;top:calc(52px + env(safe-area-inset-top,0px));right:10px;z-index:3;font:11px var(--f-mono);color:var(--holo-2);text-align:right;white-space:pre;background:rgb(3 12 20/.55);padding:6px 8px;border:1px solid var(--line)' });
    const inf = el('div', { class: 'anatInfo', hidden: '', style: 'position:absolute;left:10px;bottom:calc(64px + env(safe-area-inset-bottom,0px));z-index:3;max-width:min(520px,92vw);white-space:pre-wrap;font:12.5px/1.45 var(--f-body);background:rgb(3 12 20/.82);border:1px solid var(--line-2);padding:8px 10px' });
    const stat = el('div', { class: 'anatStat', style: 'position:absolute;left:50%;transform:translateX(-50%);bottom:calc(36px + env(safe-area-inset-bottom,0px));z-index:3;font:12px var(--f-mono);color:var(--amber)' });
    const foot = el('div', { style: 'position:absolute;left:8px;right:8px;bottom:calc(6px + env(safe-area-inset-bottom,0px));z-index:3;font:10px var(--f-mono);color:var(--muted);text-align:center' }, 'Model: BodyParts3D © 2008 DBCLS, CC BY-SA 2.1 JP (azaltılmış türev) · Three.js (MIT) · MediaPipe (Apache-2.0) · kamera görüntüsü cihazdan çıkmaz · eğitim amaçlıdır, hastanın iç yapısı değildir');
    const lc = el('canvas', { width: 160, height: 120, hidden: '', style: 'position:absolute;right:10px;bottom:calc(64px + env(safe-area-inset-bottom,0px));width:160px;height:120px;z-index:3;border:1px solid var(--line-2);background:#000a;transform:scaleX(-1)' });
    const B = (t, fn, title) => { const b = el('button', { class: 'btn', style: 'padding:4px 9px;font-size:12px', title: title || t }, t); b.onclick = fn; return b; };
    const chips = el('div', { style: 'display:flex;gap:4px;flex-wrap:wrap' });
    const drawChips = () => { chips.replaceChildren(...Object.keys(LAYERS).map(k => { const b = el('button', { class: 'mini', 'data-k': k, style: `padding:3px 7px;font-size:11px;${A.L[k]?.on ? 'color:var(--holo-2);border-color:var(--line-2)' : 'opacity:.5'}` }, LAYERS[k]); b.onclick = () => { A.L[k].on = !A.L[k].on; applyLayers(); drawChips(); }; return b; })); };
    const sl = (lab, min, max, val, fn) => { const w = el('label', { style: 'display:flex;gap:4px;align-items:center;font:11px var(--f-mono);color:var(--muted)' }, lab); const i = el('input', { type: 'range', min, max, value: val, style: 'width:90px' }); i.oninput = () => fn(+i.value); w.append(i); return w; };
    top.append(el('b', { style: 'font:700 13px var(--f-display);letter-spacing:.2em;color:var(--holo-2)' }, 'PRISM ANATOMİ'), chips,
      sl('Ayır', 0, 100, 0, v => { A.explodeTo = v / 100; }), sl('Deri', 0, 100, 22, v => { A.L.deri.op = v / 100; A.L.deri.on = v > 0; applyLayers(); drawChips(); }), sl('Kas', 0, 100, 100, v => { A.L.kas.op = v / 100; A.L.kas.on = v > 0; applyLayers(); drawChips(); }), sl('Kesit', 0, 100, 100, v => setClip(v >= 100 ? null : v / 100)),
      B('✋ El', () => toggleHands().catch(e => status('⚠ ' + e.message)), 'İki elle kontrol (cihaz içi)'), B('📷 Arka plan', () => toggleBg().catch(e => status('⚠ ' + e.message))), B('🦴 Eklem', () => { A.eklemModu = !A.eklemModu; status(A.eklemModu ? 'eklem modu: kolu, bacağı, başı tut ve çek' : 'model modu'); }, 'Uzuvları tutup oynat'), B('📋 Değerlendir', () => window.jarvisDeger?.ac()), B('Parça modu', () => { A.partMode = !A.partMode; status(A.partMode ? 'parça modu: tutulan/seçili parça ayrı döner/büyür' : 'model modu'); }), B('Birleştir', () => assemble()), B('Sıfırla', () => { fit(); A.iso = null; A.mark.clear(); select(null); }), B('✕', () => close()));
    const srch = el('input', { placeholder: 'yapı ara: patella, kuadriseps…', style: 'width:180px;padding:4px 8px;font-size:12px;background:rgb(255 255 255/.06);border:1px solid var(--line)' }); srch.onkeydown = e => { if (e.key === 'Enter') { const L = find(srch.value); if (L.length) focusOn(L); else status('bulunamadı: ' + srch.value); } }; top.append(srch);
    box.append(vid, host, top, hud, inf, stat, foot, lc); document.body.append(box);
    A.box = box; A.ui = { host, vid, hud, info: inf, stat, lc, chips }; A.open = true;
    status('model yükleniyor (~2,7 MB, ilk sefer)…');
    try { await loadAssets(); } catch (e) { status('⚠ ' + e.message); throw e; }
    if (!A.box?.isConnected) return A;
    try { buildScene(host); } catch (e) { status('⚠ WebGL açılamadı: ' + e.message); throw Error('Bu cihazda WebGL açılamadı: ' + e.message); }
    drawChips(); bindPointer(A.r.domElement); status(`${A.parts.length} yapı · fare: sürükle=döndür, tekerlek/iki parmak=büyüt, tıkla=seç · “✋ El” ile iki elle kontrol`);
    A.ctl = new HandController(anatTarget()); M.fT = PN(); M.frames = 0; A.loopId = requestAnimationFrame(loop); addEventListener('resize', onResize);
    if (opts.hands) toggleHands().catch(e => status('⚠ ' + e.message));
    return A;
  }
  function onResize() { if (!A.r || !A.box?.isConnected) return; const W = A.ui.host.clientWidth, H = A.ui.host.clientHeight; A.cam.aspect = W / H; A.cam.updateProjectionMatrix(); A.r.setSize(W, H); }
  function status(s) { if (A.ui?.stat) A.ui.stat.textContent = s; A.lastStatus = s; }
  function setClip(v) { A.clipY = v; A.clip.constant = v == null ? 10 : (v - 0.5) * 1.8; }
  function assemble() { A.explodeTo = 0; if (A.physics) { A.springBack = true; A.multi?.clear(); A.partMode = false; status('parçalar yaylanarak yerine dönüyor'); return; } for (const P of A.parts) { P.user.set(0, 0, 0); P.pv.quaternion.identity(); P.pv.scale.setScalar(1); } A.multi?.clear(); A.partMode = false; status('parçalar birleştirildi'); }
  function anatTarget() {
    return {
      rotate: (dx, dy, roll) => { M.src = 'el'; rotateRoot(dx, dy, roll); },
      scale: f => { M.src = 'el'; scaleRoot(f); },
      pan: (dx, dy) => { M.src = 'el'; panRoot(dx, dy); },
      hover: (x, y) => { if ((A.hv = (A.hv || 0) + 1) % 3) return; const P = pick(x, y); if (P?.id !== A.hover?.id) { A.hover = P; A.hoverT = NOW(); applyLayers(); if (P) status('👉 ' + P.tr); } else if (P) A.hoverT = NOW(); },
      select: (x, y) => { if (A.dokunHook?.(x, y)) return; const P = pick(x, y); select(P, true); if (P) status('seçildi: ' + P.tr); },
      grab: (x, y) => { if (A.eklemModu && !A.partMode) { const E = A.eklemTut?.(x, y); A.eklemde = !!E; return !!E; } if (!A.partMode && A.explode < 0.15) return false; const P = pick(x, y); if (!P) return false; A.grabP = P; select(P); return true; },
      drag: (dx, dy) => { if (A.eklemde) { A.eklemCek?.(dx, dy); return; } const P = A.grabP; if (!P) return; const GR = A.multi?.has(P.id) ? A.parts.filter(Q => A.multi.has(Q.id)) : [P]; const v = 2 * Math.tan(20 * Math.PI / 180) * A.cam.position.z / A.root.scale.x, T = A.T; const w = new T.Vector3(dx * v * A.cam.aspect, -dy * v, 0).applyQuaternion(A.root.quaternion.clone().invert()); for (const Q of GR) Q.user.add(w); A.lastDrag = { w, t: PN(), GR }; },
      release: () => { A.grabP = null; if (A.eklemde) { A.eklemde = false; A.eklemBirak?.(); } },
      reset: () => fit(),
      kesit: d => { const v = clamp((A.clipY ?? 1) + d, 0.02, 1); setClip(v >= 0.995 ? null : v); status(v >= 0.995 ? 'kesit kapalı' : `✌ kesit: boyun %${Math.round(v * 100)} hizası`); },
      katman: y => { const P = window.jarvisAnatomiPro; (y > 0 ? P?.soy : P?.geri)?.().then(t => status(String(t).split('.')[0])).catch(() => {}); },
      patlat: d => { A.explodeTo = clamp(A.explodeTo + d, 0, 1); status(`ayırma %${Math.round(A.explodeTo * 100)}`); },
      savur: y => { A.savur = { kalan: y * Math.PI / 2 }; status(y > 0 ? '✋ sağa çevrildi' : '✋ sola çevrildi'); },
      odak: () => { if (A.iso) { A.iso = null; applyLayers(); status('👍 bütün yapılar geri geldi'); return; } const L = A.mark.size ? A.parts.filter(P => A.mark.has(P.id)) : A.sel ? [A.sel] : []; if (!L.length) { status('👍 önce bir yapı seç'); return; } A.iso = new Set(L.map(P => P.id)); applyLayers(); status(`👍 yalnız ${L.length > 1 ? L.length + ' yapı' : L[0].tr} gösteriliyor`); },
      status: s => { if (A.lastStatus !== s) status(s); },
    };
  }
  function bindPointer(cv) {
    const pts = new Map(); let down = null, pinch0 = null;
    const nx = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
    cv.addEventListener('pointerdown', e => { cv.setPointerCapture?.(e.pointerId); pts.set(e.pointerId, nx(e)); M.src = e.pointerType === 'touch' ? 'dokunmatik' : 'fare'; if (pts.size === 1) down = { ...nx(e), t: PN(), moved: 0, shift: e.shiftKey, grab: (A.partMode || A.eklemModu || A.explode > 0.15) && !e.shiftKey ? A.ctl.target.grab(nx(e).x, nx(e).y) : false }; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), ang: Math.atan2(b.y - a.y, b.x - a.x) }; } });
    cv.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) { const p = nx(e); if ((A.hv = (A.hv || 0) + 1) % 4 === 0) { const P = pick(p.x, p.y); if (P?.id !== A.hover?.id) { A.hover = P; A.hoverT = NOW(); applyLayers(); } } return; } const p0 = pts.get(e.pointerId), p = nx(e); pts.set(e.pointerId, p);
      if (pts.size === 2 && pinch0) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y), ang = Math.atan2(b.y - a.y, b.x - a.x); if (pinch0.d > 0.01) scaleRoot(d / pinch0.d); rotateRoot(0, 0, -(ang - pinch0.ang)); pinch0 = { d, ang }; return; }
      if (!down) return; const dx = p.x - p0.x, dy = p.y - p0.y; down.moved += Math.hypot(dx, dy);
      if (down.grab) A.ctl.target.drag(dx, dy); else if (down.shift || e.buttons === 2) panRoot(dx, dy); else rotateRoot(dx, dy, 0); });
    const up = e => { pts.delete(e.pointerId); if (down && pts.size === 0) { if (down.moved < 0.01 && PN() - down.t < 500) { if (A.dokunHook?.(down.x, down.y)) { if (down.grab) A.ctl.target.release(); down = null; pinch0 = null; return; } const P = pick(down.x, down.y); select(P); if (P) status('seçildi: ' + P.tr); } if (down.grab) A.ctl.target.release(); down = null; } if (pts.size < 2) pinch0 = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('wheel', e => { e.preventDefault(); M.src = 'fare'; scaleRoot(Math.exp(-e.deltaY * 0.0012)); }, { passive: false });
    A.keyH = e => { if (!A.open || /input|textarea/i.test(document.activeElement?.tagName || '')) return; const k = e.key, s = 0.04; M.src = 'klavye'; if (k === 'ArrowLeft') rotateRoot(-s, 0, 0); else if (k === 'ArrowRight') rotateRoot(s, 0, 0); else if (k === 'ArrowUp') rotateRoot(0, -s, 0); else if (k === 'ArrowDown') rotateRoot(0, s, 0); else if (k === '+' || k === '=') scaleRoot(1.1); else if (k === '-') scaleRoot(1 / 1.1); else if (k === 'Escape') close(); else return; e.preventDefault(); };
    addEventListener('keydown', A.keyH);
  }
  const pct = (a, p) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
  function loop() {
    if (!A.open || !A.box?.isConnected) return;
    A.loopId = requestAnimationFrame(loop);
    const t0 = PN(), dt = Math.min(200, t0 - (A.lastT || t0)); A.lastT = t0;
    if (Math.abs(A.explode - A.explodeTo) > 0.001) A.explode += (A.explodeTo - A.explode) * (1 - Math.exp(-dt / 110)); else A.explode = A.explodeTo;
    layout();
    if (HT.on) handStep(); imlec();
    if (A.savur) { const a = A.savur.kalan * (1 - Math.exp(-dt / 90)); A.root.quaternion.premultiply(new A.T.Quaternion().setFromAxisAngle(new A.T.Vector3(0, 1, 0), a)); A.savur.kalan -= a; if (Math.abs(A.savur.kalan) < 0.004) { A.root.quaternion.premultiply(new A.T.Quaternion().setFromAxisAngle(new A.T.Vector3(0, 1, 0), A.savur.kalan)); A.savur = null; } }
    for (const h of A.frameHooks || []) { try { h(dt, t0); } catch {} }
    if (A.hover && NOW() - (A.hoverT || 0) > 2500) { A.hover = null; applyLayers(); }
    if (A.renderOverride) { try { A.renderOverride(); } catch { A.r.render(A.scene, A.cam); } } else A.r.render(A.scene, A.cam);
    const t1 = PN(); M.rMs.push(t1 - t0); if (M.rMs.length > 120) M.rMs.shift(); M.frames++;
    if (HT.pendingCap) { M.e2e.push(t1 - HT.pendingCap); if (M.e2e.length > 120) M.e2e.shift(); HT.pendingCap = 0; }
    if (t1 - M.fT > 1000) { M.fps = M.frames * 1000 / (t1 - M.fT); M.frames = 0; M.fT = t1;
      // uyarlanır çözünürlük: 2 sn boyunca < 40 FPS ise piksel oranını düşür (iPhone/zayıf GPU)
      if (M.fps < 40) { if (!M.lowT) M.lowT = t1; else if (t1 - M.lowT > 2000 && A.r.getPixelRatio() > 0.75) { A.r.setPixelRatio(Math.max(0.75, A.r.getPixelRatio() * 0.8)); M.lowT = 0; } } else M.lowT = 0;
      hudDraw(); }
  }
  function hudDraw() { const m = A.ctl?.m || {}; A.ui.hud.textContent = `FPS ${M.fps.toFixed(0)} · çizim ${pct(M.rMs, 0.5).toFixed(1)} ms\n` + (HT.on ? `el çıkarımı ${pct(M.iMs, 0.5).toFixed(1)} ms (p95 ${pct(M.iMs, 0.95).toFixed(0)})\nuç-uca ${pct(M.e2e, 0.5).toFixed(0)} ms · eller ${HT.n}\njest ${A.ctl.mode} · titreme ${m.flicker}/${m.commit}` : 'el takibi kapalı') + `\ngirdi: ${M.src} · çözünürlük ×${A.r.getPixelRatio().toFixed(2)}`; }

  /* ---- el takibi (MediaPipe Hand Landmarker, cihaz içi) ---- */
  const HT = { on: false, lm: null, stream: null, v: null, lastVT: -1, n: 0, feed: null, pendingCap: 0 };
  async function handOn() {
    if (HT.on) return;
    if (!navigator.mediaDevices?.getUserMedia) throw Error('Bu cihazda kamera erişimi yok.');
    const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35';
    status('el modeli yükleniyor (ilk sefer ~8 MB)…');
    if (!HT.lm) {
      const m = await Promise.race([import(CDN + '/vision_bundle.mjs'), new Promise((_, j) => setTimeout(() => j(Error('zaman aşımı')), 40000))]).catch(e => { throw Error('El modeli indirilemedi (' + e.message + ').'); });
      const fs = await m.FilesetResolver.forVisionTasks(CDN + '/wasm');
      const mk = d => m.HandLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task', delegate: d }, runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: 0.6, minHandPresenceConfidence: 0.5, minTrackingConfidence: 0.5 });
      HT.lm = await mk('GPU').catch(() => mk('CPU')); HT.mp = m;
    }
    HT.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 60 } } }).catch(e => { throw Error(e.name === 'NotAllowedError' ? 'Kamera izni verilmedi.' : 'Kamera açılamadı: ' + e.message); });
    const v = HT.v = A.ui.vid; v.srcObject = HT.stream; v.muted = true; v.playsInline = true; await v.play(); HT.on = true; A.ui.lc.hidden = false; S.set('elAcildi', (S.get('elAcildi', 0) || 0) + 1);
    if (v.requestVideoFrameCallback) { const cb = (now, md) => { if (!HT.on) return; HT.capT = md?.captureTime || md?.expectedDisplayTime || now; v.requestVideoFrameCallback(cb); }; v.requestVideoFrameCallback(cb); }
    status('✋ el kontrolü açık'); if (S.get('rehber', true)) rehber(true);
  }
  function handOff() { HT.on = false; try { HT.stream?.getTracks().forEach(t => t.stop()); } catch {} HT.stream = null; if (A.ui) { A.ui.lc.hidden = true; if (!A.bg) { A.ui.vid.hidden = true; A.ui.vid.srcObject = null; } } A.ctl?.end(); if (A.ctl) A.ctl.cur = []; rehber(false); }
  async function toggleHands() { if (HT.on) { handOff(); status('el kontrolü kapalı'); return false; } await handOn(); return true; }
  async function toggleBg() { const v = A.ui.vid; if (!v.hidden) { v.hidden = true; A.bg = false; if (!HT.on) { try { v.srcObject?.getTracks().forEach(t => t.stop()); } catch {} v.srcObject = null; } return; } if (!v.srcObject) { v.srcObject = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } }); await v.play(); } v.hidden = false; A.bg = true; status('kamera arka planı açık (görüntü cihazdan çıkmaz)'); }
  function handStep() {
    let hands = null, tCap = 0;
    if (HT.feed) { hands = HT.feed; HT.feed = null; tCap = PN(); }
    else if (HT.lm && HT.v && HT.v.readyState >= 2 && HT.v.currentTime !== HT.lastVT) {
      HT.lastVT = HT.v.currentTime; const t0 = PN(); let r; try { r = HT.lm.detectForVideo(HT.v, t0); } catch { return; } M.iMs.push(PN() - t0); if (M.iMs.length > 120) M.iMs.shift();
      tCap = HT.capT && HT.capT <= t0 ? HT.capT : t0;
      hands = (r.landmarks || []).map((lm, i) => ({ lm: lm.map(p => ({ x: 1 - p.x, y: p.y, z: p.z })), side: r.handedness?.[i]?.[0]?.categoryName || 'h' + i, w: r.worldLandmarks?.[i]?.map(p => ({ x: -p.x, y: p.y, z: p.z })) }));
      if (hands.length === 2 && hands[0].side === hands[1].side) hands[1].side += '2'; // aynı etiketli iki el süzgeçte karışmasın
      drawLm(r.landmarks || []);
    }
    if (!hands) return;
    for (const f of A.preHands || []) { try { hands = f(hands, PN()) || hands; } catch {} }
    HT.n = hands.length; A.ctl.update(hands, PN(), HT.v?.videoWidth ? HT.v.videoWidth / HT.v.videoHeight : 4 / 3); HT.pendingCap = tCap;
  }
  function drawLm(L) { const c = A.ui.lc, x = c.getContext('2d'); x.clearRect(0, 0, 160, 120); if (HT.v) try { x.globalAlpha = 0.5; x.drawImage(HT.v, 0, 0, 160, 120); x.globalAlpha = 1; } catch {} x.fillStyle = '#57d3ff'; for (const h of L) for (const p of h) x.fillRect(p.x * 160 - 1.5, p.y * 120 - 1.5, 3, 3); }
  function close() { handOff(); try { A.ui?.vid.srcObject?.getTracks().forEach(t => t.stop()); } catch {} cancelAnimationFrame(A.loopId); removeEventListener('resize', onResize); if (A.keyH) removeEventListener('keydown', A.keyH); try { A.r?.dispose(); A.r?.forceContextLoss?.(); } catch {} for (const P of A.parts) { try { P.mesh.geometry.dispose(); P.mat.dispose(); } catch {} } A.parts = []; A.box?.remove(); A.open = false; A.r = null; A.mol = null; }

  /* ---- kalibrasyon + yanlış algılama ölçümü ---- */
  async function calibrate() {
    if (!HT.on) await handOn();
    const sample = async (ms) => { const out = []; const t0 = PN(); while (PN() - t0 < ms) { await new Promise(r => setTimeout(r, 50)); const H = A.ctl?.H; const k = H && Object.keys(H)[0]; const fl = k && A.ctl.F[k]; if (fl) { const lm = fl.map(a => ({ x: a[0].x, y: a[1].x, z: a[2].x })); out.push(features(lm).pinch); } } return out; };
    status('KALİBRASYON 1/2: elini AÇIK tut (2 sn)…'); await new Promise(r => setTimeout(r, 900)); const op = await sample(2000);
    status('KALİBRASYON 2/2: baş ve işaret parmağını KISTIR (2 sn)…'); await new Promise(r => setTimeout(r, 1200)); const pi = await sample(2000);
    if (op.length < 10 || pi.length < 10) throw Error('Elin yeterince görülmedi (açık ' + op.length + ', kıstır ' + pi.length + ' örnek). Işığı artır, eli kadraja al.');
    const o = pct(op, 0.2), p = pct(pi, 0.8); if (!(o > p + 0.15)) throw Error(`Açık (${o.toFixed(2)}) ile kıstırma (${p.toFixed(2)}) ayrışmadı — tekrar dene.`);
    const kal = { pinchEnter: +(p + (o - p) * 0.35).toFixed(3), pinchExit: +(p + (o - p) * 0.55).toFixed(3), t: NOW() }; S.set('kal', kal);
    return `✋ El kalibrasyonu kaydedildi: kıstırma başlangıcı ${kal.pinchEnter} · bırakma ${kal.pinchExit} (el boyu birimi; varsayılan 0,30/0,45). Ölçülen: açık el ${o.toFixed(2)}, kıstırma ${p.toFixed(2)}.`;
  }
  async function falseTest(sec = 20) {
    if (!HT.on) await handOn();
    const c0 = { ...A.ctl.m, acts: { ...A.ctl.m.acts } }; status(`YANLIŞ ALGILAMA TESTİ: ${sec} sn boyunca elini doğal hareket ettir, KISTIRMA/YUMRUK/İŞARET yapma.`);
    const sel0 = (S.get('secimLog', []) || []).length; await new Promise(r => setTimeout(r, sec * 1000));
    const m = A.ctl.m, acts = Object.entries(m.acts).reduce((s, [k, v]) => s + (v - (c0.acts[k] || 0) > 0 && k !== 'sifirla' ? 1 : 0), 0);
    const commits = m.commit - c0.commit, flick = m.flicker - c0.flicker, frames = m.frames - c0.frames, sel = (S.get('secimLog', []) || []).length - sel0;
    const r = { t: NOW(), sn: sec, kare: frames, jestDegisimi: commits, reddedilenTitreme: flick, istenmeyenEylemTuru: acts, istenmeyenSecim: sel, dakikada: +(commits * 60 / sec).toFixed(1) };
    const L = S.get('yanlisLog', []); L.push(r); S.set('yanlisLog', L.slice(-20));
    return `🧪 YANLIŞ ALGILAMA ÖLÇÜMÜ (${sec} sn, ${frames} el karesi)\n• Kabul edilen jest değişimi: ${commits} (dakikada ${r.dakikada})\n• Kararlılık süzgecinin reddettiği titreme: ${flick}\n• Tetiklenen istenmeyen eylem türü: ${acts} · istenmeyen seçim: ${sel}\n${frames < 30 ? '⚠ Çok az kare — el kamerada görünmedi, sonuç geçersiz.' : 'Not: bu senin elin + ışığın için ölçülen gerçek değer; rakam uydurulmaz.'}`;
  }
  function perfText() { const L = S.get('yanlisLog', []) || [], k = S.get('kal', null); return `📊 PRISM ÖLÇÜMLERİ (bu cihaz, canlı)\n• FPS ${A.open ? M.fps.toFixed(0) : '— (panel kapalı)'} · çizim ortanca ${pct(M.rMs, 0.5).toFixed(1)} ms\n• El çıkarımı ortanca ${pct(M.iMs, 0.5).toFixed(1)} ms · p95 ${pct(M.iMs, 0.95).toFixed(1)} ms ${M.iMs.length ? '' : '(el takibi hiç açılmadı)'}\n• Uç-uca (kamera karesi → ekrana çizim) ortanca ${pct(M.e2e, 0.5).toFixed(0)} ms${M.e2e.length ? '' : ' (ölçüm yok)'}\n• Jest: ${A.ctl ? `${A.ctl.m.commit} kabul · ${A.ctl.m.flicker} reddedilen titreme · ${A.ctl.m.lost} takip kaybı (model sabitlendi)` : '—'}\n• Yanlış algılama testleri: ${L.length ? L.slice(-3).map(r => `${new Date(r.t).toLocaleDateString('tr-TR')} dakikada ${r.dakikada} jest, ${r.istenmeyenSecim} istenmeyen seçim`).join(' · ') : 'henüz yok — “yanlış algılama testi” de'}\n• Kalibrasyon: ${k ? `kıstır ${k.pinchEnter}/${k.pinchExit}` : 'varsayılan (0,30/0,45) — “el kalibrasyonu” de'}`; }
  function accuracyText() {
    const ps = A.meta?.parca; if (!ps) return 'Önce “anatomiyi aç” de (model yüklensin).';
    const e = ps.map(p => p.e).sort((a, b) => a - b), med = e[Math.floor(e.length / 2)], worst = [...ps].sort((a, b) => b.e - a.e).slice(0, 3);
    const P = id => ps.find(p => p.id === id), fem = P('FMA24474'), tib = P('FMA24477'), pat = P('FMA24486'), H = (A.height || 1.642) * 1000;
    return `🔬 ANATOMİK DOĞRULUK RAPORU (ölçülmüş)\nKaynak: BodyParts3D (gerçek yetişkin erkek MR/BT verisinden, FMA ontolojisiyle etiketli ${ps.length} yapı).\n• Azaltma sapması (orijinal ↔ SATÜRN modeli, iki yönlü yüzey mesafesi): ortanca ${med} mm · en kötü 3: ${worst.map(w => `${trName(w.ad)} ${w.e} mm`).join(', ')}\n• Boy ${(H / 10).toFixed(1)} cm · sağ femur ${(fem.L / 10).toFixed(1)} cm → femur/boy = %${(fem.L / H * 100).toFixed(1)} (insan ortalaması ≈ %26,7; Feldesman ve ark. 1990)\n• Sağ tibia ${(tib.L / 10).toFixed(1)} cm · patella ${(pat.L / 10).toFixed(1)} cm\n• Anlamsal bilgi (köken/yapışma/sinir/işlev): ${Object.keys(INFO).length} kas/yapı, standart anatomi kaynaklarından; her seçimde FMA kimliğiyle birlikte gösterilir.\nSınırlar: tek bir bireyin anatomisi (varyasyon yok); periferik sinir, menisküs, çapraz bağlar kaynakta yok; görsel eğitim içindir, tanı için değildir.`;
  }

  /* ================= 5 · MOLEKÜL (PubChem gerçek 3B) + HARİTA: aynı el motoru ================= */
  const MOLTR = { kafein: 'caffeine', su: 'water', glikoz: 'glucose', aspirin: 'aspirin', parasetamol: 'acetaminophen', ibuprofen: 'ibuprofen', dopamin: 'dopamine', serotonin: 'serotonin', adrenalin: 'epinephrine', kolesterol: 'cholesterol', etanol: 'ethanol', alkol: 'ethanol', metan: 'methane', amonyak: 'ammonia', karbondioksit: 'carbon dioxide', oksijen: 'oxygen', ozon: 'ozone', laktik: 'lactic acid', 'laktik asit': 'lactic acid', kreatin: 'creatine', kortizol: 'cortisol', testosteron: 'testosterone', insulin: 'insulin', melatonin: 'melatonin', nikotin: 'nicotine', morfin: 'morphine', 'atp': 'adenosine triphosphate', diklofenak: 'diclofenac', naproksen: 'naproxen' };
  function parseSDF(txt) {
    const L = txt.split(/\r?\n/), c = L[3] || '', na = +c.slice(0, 3), nb = +c.slice(3, 6); if (!(na > 0)) throw Error('SDF çözülemedi');
    const atoms = [], bonds = []; for (let i = 0; i < na; i++) { const s = L[4 + i]; atoms.push({ x: +s.slice(0, 10), y: +s.slice(10, 20), z: +s.slice(20, 30), e: s.slice(31, 34).trim() }); }
    for (let i = 0; i < nb; i++) { const s = L[4 + na + i]; bonds.push({ a: +s.slice(0, 3) - 1, b: +s.slice(3, 6) - 1, o: +s.slice(6, 9) }); }
    return { atoms, bonds };
  }
  const CPK = { H: [0xffffff, 0.31], C: [0x909090, 0.7], N: [0x3050f8, 0.65], O: [0xff0d0d, 0.6], S: [0xffff30, 1.0], P: [0xff8000, 1.0], F: [0x90e050, 0.5], Cl: [0x1ff01f, 1.0], Br: [0xa62929, 1.15], I: [0x940094, 1.4], Na: [0xab5cf2, 1.0] };
  async function molecule(name) {
    const en = MOLTR[fold(name)] || name, url = `https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/name/${encodeURIComponent(en)}/SDF?record_type=3d`;
    const r = await fetch(url); if (!r.ok) throw Error(`PubChem’de “${name}” için 3B yapı yok (${r.status}).`);
    const mol = parseSDF(await r.text()); await panel(); showMol(mol, name); return mol;
  }
  function showMol(mol, name) {
    const T = A.T; A.parts.forEach(P => P.pv.visible = false); A.mol?.removeFromParent();
    const g = new T.Group(), cx = mol.atoms.reduce((s, a) => s + a.x, 0) / mol.atoms.length, cy = mol.atoms.reduce((s, a) => s + a.y, 0) / mol.atoms.length, cz = mol.atoms.reduce((s, a) => s + a.z, 0) / mol.atoms.length;
    const sg = new T.SphereGeometry(1, 20, 14), cg = new T.CylinderGeometry(0.08, 0.08, 1, 10);
    for (const a of mol.atoms) { const [c, rr] = CPK[a.e] || [0xff69b4, 0.8], m = new T.Mesh(sg, new T.MeshStandardMaterial({ color: c, roughness: 0.4 })); m.scale.setScalar(rr * 0.45); m.position.set(a.x - cx, a.y - cy, a.z - cz); g.add(m); }
    for (const b of mol.bonds) { const A1 = mol.atoms[b.a], B1 = mol.atoms[b.b], p1 = new T.Vector3(A1.x - cx, A1.y - cy, A1.z - cz), p2 = new T.Vector3(B1.x - cx, B1.y - cy, B1.z - cz), m = new T.Mesh(cg, new T.MeshStandardMaterial({ color: 0xcccccc })); m.position.copy(p1).add(p2).multiplyScalar(0.5); m.scale.set(b.o > 1 ? 1.6 : 1, p1.distanceTo(p2), b.o > 1 ? 1.6 : 1); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p2.clone().sub(p1).normalize()); g.add(m); }
    const span = Math.max(...mol.atoms.map(a => Math.hypot(a.x - cx, a.y - cy, a.z - cz)), 1); g.scale.setScalar(0.7 / span);
    A.root.add(g); A.mol = g; A.root.quaternion.identity(); A.root.scale.setScalar(1); A.root.position.set(0, 0, 0); if (A.ui.info) { A.ui.info.textContent = `${name} — ${mol.atoms.length} atom · ${mol.bonds.length} bağ · PubChem 3B konformer (gerçek veri)\nRenk: C gri · H beyaz · O kırmızı · N mavi · S sarı`; A.ui.info.hidden = false; } status('molekül: aynı el/fare kontrolleriyle döndür, büyüt');
  }
  function anatomyBack() { A.mol?.removeFromParent(); A.mol = null; fit(); applyLayers(); select(null); }
  // Harita (kure) bağdaştırıcısı: aynı HandController haritayı sürer
  const MAPC = { on: false };
  async function mapControl(on = true) {
    if (!on) { MAPC.on = false; MAPC.stream?.getTracks().forEach(t => t.stop()); return '🗺 Harita el kontrolü kapalı.'; }
    const K = window.jarvisKure; if (!K) throw Error('Küre modülü yok.'); if (!K.K.map) { await K.panel?.(); await new Promise(r => setTimeout(r, 1500)); }
    const map = K.K.map; if (!map) throw Error('Harita açılamadı.');
    const ctl = new HandController({ rotate: (dx, dy, roll) => { map.setBearing(map.getBearing() + dx * 180 + roll * 57.3); map.setPitch(clamp(map.getPitch() + dy * 120, 0, 80)); }, scale: f => map.setZoom(clamp(map.getZoom() + Math.log2(f), 0, 20)), pan: (dx, dy) => { const c = map.getCanvas(); map.panBy([-dx * c.clientWidth, -dy * c.clientHeight], { duration: 0 }); }, reset: () => map.easeTo({ bearing: 0, pitch: 0 }) });
    const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35';
    if (!HT.lm) { const m = await import(CDN + '/vision_bundle.mjs'), fs = await m.FilesetResolver.forVisionTasks(CDN + '/wasm'); const mk = d => m.HandLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task', delegate: d }, runningMode: 'VIDEO', numHands: 2 }); HT.lm = await mk('GPU').catch(() => mk('CPU')); }
    MAPC.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 } }); const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = MAPC.stream; await v.play(); MAPC.on = true; MAPC.ctl = ctl;
    let lt = -1; const step = () => { if (!MAPC.on) return; if (v.currentTime !== lt && v.readyState >= 2) { lt = v.currentTime; try { const r = HT.lm.detectForVideo(v, PN()); ctl.update((r.landmarks || []).map((lm, i) => ({ lm: lm.map(p => ({ x: 1 - p.x, y: p.y, z: p.z })), side: r.handedness?.[i]?.[0]?.categoryName })), PN()); } catch {} } requestAnimationFrame(step); }; step();
    return '🗺 Harita el kontrolü AÇIK (aynı el motoru): kıstır-sürükle = döndür/eğ · iki el kıstır = yakınlaştır · yumruk = kaydır · iki el açık 1 sn = kuzeye döndür. Kapat: “harita el kontrolünü kapat”.';
  }

  /* ================= 6 · SES KOMUTLARI (ses + jest füzyonu) ================= */
  const LAYW = { deri: /deri(yi|si)?/, kas: /kas(lari|lar|i)?/, bag: /(tendon|bag|baglar|kikirdak)(lari|leri|i)?/, kemik: /kemik(leri|ler|i)?|iskelet(i)?/, damar: /damar(lari|lar|i)?/, sinir: /sinir(leri|ler|i)?|beyin/, organ: /organ(lari|lar|i)?/ };
  const ANATOPEN = () => A.open && A.box?.isConnected;
  function target(word) { // “bunu/şunu” → elin/farenin üstündeki yapı (2,5 sn içinde) ya da seçili yapı
    if (/^(bunu|sunu|bu|su|onu|bunun|sunun)$/.test(word)) return A.hover && NOW() - (A.hoverT || 0) < 2500 ? [A.hover] : A.sel ? [A.sel] : [];
    return find(word);
  }
  function voice(f, raw) {
    let m;
    if (/^(anatomi(yi)? kapat|prism(i)? kapat)$/.test(f)) { if (!ANATOPEN()) return 'Anatomi paneli zaten kapalı.'; close(); return 'Anatomi kapatıldı.'; }
    if (!ANATOPEN()) return null;
    if (/^(el (kontrolu|kontrolunu|takibi|takibini|hareketi|hareketleri)|eller)( ile| le)?( kontrol)?( ac| aktif et| baslat)?$|^(el|eller) (ac|aktif)$/.test(f) && !/kapat/.test(f)) return later(async () => { await handOn(); return '✋ Anatomide el kontrolü açık. Kıstır=döndür · iki el=büyüt/çevir · işaret 0,8 sn=seç · yumruk=taşı · iki el açık=sıfırla.'; }, '✋ El takibi açılıyor…');
    if (/^el (hareketi |hareketleri )?rehber(i|ini)( ac| goster)?$|^el hareketleri(ni)? (goster|neler)$/.test(f)) { S.set('rehber', true); rehber(true); return '✋ El hareketleri rehberi ekranda.'; }
    if (/^el (kontrolunu|takibini|kontrolu|takibi) kapat$/.test(f)) { handOff(); return 'El kontrolü kapatıldı.'; }
    for (const [k, re] of Object.entries(LAYW)) {
      if ((m = f.match(new RegExp('^(sadece|yalniz|yalnizca) (' + re.source + ')( goster)?$')))) { for (const kk in A.L) A.L[kk].on = kk === k; A.L[k].op = Math.max(A.L[k].op, 0.6); applyLayers(); return `Yalnız ${LAYERS[k].toLowerCase()} gösteriliyor.`; }
      if ((m = f.match(new RegExp('^(' + re.source + ') (gizle|kapat|kaldir)$')))) { A.L[k].on = false; applyLayers(); return `${LAYERS[k]} katmanı gizlendi.`; }
      if ((m = f.match(new RegExp('^(' + re.source + ') (goster|ac|getir)$')))) { A.L[k].on = true; if (A.L[k].op < 0.15) A.L[k].op = 0.6; applyLayers(); return `${LAYERS[k]} katmanı gösteriliyor.`; }
      if ((m = f.match(new RegExp('^(' + re.source + ') (seffaf|saydam|transparan)( yap)?$')))) { A.L[k].on = true; A.L[k].op = 0.25; applyLayers(); return `${LAYERS[k]} %25 opaklığa alındı.`; }
      if ((m = f.match(new RegExp('^(' + re.source + ') (opak|net|kati)( yap)?$')))) { A.L[k].on = true; A.L[k].op = 1; applyLayers(); return `${LAYERS[k]} tam opak.`; }
      if ((m = f.match(new RegExp('^(' + re.source + ') (?:opakligi |seffafligi )?yuzde (\\d{1,3})$')))) { const v = clamp(+m.at(-1), 0, 100) / 100; A.L[k].on = v > 0; A.L[k].op = /seffafligi/.test(f) ? 1 - v : v; applyLayers(); return `${LAYERS[k]} opaklığı %${Math.round(A.L[k].op * 100)}.`; }
    }
    if (/^(hepsini|tumunu|butun katmanlari) goster$/.test(f)) { for (const k in A.L) A.L[k].on = true; A.iso = null; A.mark.clear(); applyLayers(); return 'Bütün katmanlar ve yapılar gösteriliyor.'; }
    if ((m = f.match(/^(ayir|patlat|parcala|katmanlari ayir|exploded)( yuzde (\d{1,3}))?$/))) { A.explodeTo = m[3] ? clamp(+m[3], 0, 100) / 100 : 0.8; return `Katmanlar ayrılıyor (%${Math.round(A.explodeTo * 100)}). Parça modunda tek parçayı el/fare ile taşıyabilirsin.`; }
    if (/^(birlestir|topla|geri birlestir|yeniden birlestir)$/.test(f)) { assemble(); return 'Parçalar yeniden birleştirildi.'; }
    if (/^(sifirla|gorunumu sifirla|basa don)$/.test(f)) { fit(); A.iso = null; A.mark.clear(); select(null); return 'Görünüm sıfırlandı.'; }
    if ((m = f.match(/^(\d{1,3} derece )?(saga|sola|yukari|asagi) dondur$|^dondur (saga|sola|yukari|asagi)$/))) { const dir = m[2] || m[3], deg = m[1] ? parseInt(m[1]) : 30, a = deg / 324; rotateRoot(dir === 'saga' ? a : dir === 'sola' ? -a : 0, dir === 'asagi' ? a : dir === 'yukari' ? -a : 0, 0); M.src = 'ses'; return `${deg}° döndürüldü.`; }
    if ((m = f.match(/^(onden|arkadan|soldan|sagdan|yandan|ustten) (bak|goster)$/))) { const T = A.T, q = A.root.quaternion; const s = A.root.scale.x; q.identity(); const ang = { onden: [0, 0], arkadan: [0, Math.PI], soldan: [0, Math.PI / 2], sagdan: [0, -Math.PI / 2], yandan: [0, -Math.PI / 2], ustten: [Math.PI / 2, 0] }[m[1]]; q.setFromEuler(new T.Euler(ang[0], ang[1], 0)); A.root.scale.setScalar(s); return `${m[1]} görünüm.`; }
    if (/^(buyut|yakinlastir|zoom)$/.test(f)) { scaleRoot(1.35); return 'Büyütüldü.'; }
    if (/^(kucult|uzaklastir)$/.test(f)) { scaleRoot(1 / 1.35); return 'Küçültüldü.'; }
    if ((m = f.match(/^kesit (ac|kapat|yukari|asagi|yuzde (\d{1,3}))$/))) { if (m[1] === 'kapat') { setClip(null); return 'Kesit kapalı.'; } if (m[2]) { setClip(clamp(+m[2], 0, 100) / 100); return `Kesit düzlemi boyun %${m[2]} hizasında.`; } const c = A.clipY ?? 0.6; setClip(clamp(c + (m[1] === 'yukari' ? 0.08 : m[1] === 'asagi' ? -0.08 : 0), 0, 1)); return `Yatay kesit: boyun %${Math.round(A.clipY * 100)} hizası (üstü gizli).`; }
    if (/^parca modu( ac)?$/.test(f)) { A.partMode = true; return 'Parça modu: seçili/tutulan parça tek başına döner, büyür, taşınır.'; }
    if (/^parca modu(nu)? kapat$|^model modu$/.test(f)) { A.partMode = false; return 'Model modu.'; }
    if (/^(izole et|yalniz secileni goster|sadece bunu goster|bunu izole et)$/.test(f)) { const L = /bunu/.test(f) ? target('bunu') : A.mark.size ? A.parts.filter(P => A.mark.has(P.id)) : A.sel ? [A.sel] : []; if (!L.length) return 'Önce bir yapı seç ya da elinle göster.'; A.iso = new Set(L.map(P => P.id)); applyLayers(); return `${L.length} yapı izole edildi. Geri: “hepsini göster”.`; }
    if ((m = f.match(/^(?:anatomide |modelde )?(.+?) (?:nerede|goster|bul|sec|isaretle)$/)) && !/^(kamera|harita|molekul|el|ilerleme)/.test(m[1])) { const L = target(m[1]); if (!L.length) return null; focusOn(L); return L.length > 1 ? `${L.length} yapı işaretlendi: ${L.slice(0, 6).map(P => P.tr).join(', ')}${L.length > 6 ? '…' : ''}` : '👉 ' + info(L[0]); }
    if ((m = f.match(/^(.+?) (?:gizle|kaldir)$/))) { const L = target(m[1]); if (!L.length) return null; for (const P of L) P.pv.visible = false; A.iso = new Set(A.parts.filter(P => P.pv.visible).map(P => P.id)); return `${L.length} yapı gizlendi.`; }
    if ((m = f.match(/^(bu ne|bu nedir|bunun adi ne|bilgi ver|(.+?) hakkinda bilgi( ver)?)$/))) { const L = m[2] ? target(m[2]) : target('bunu'); if (!L.length) return m[2] ? null : 'Elinle/fareyle bir yapının üstüne gel ya da seç.'; select(L[0], true); return info(L[0]); }
    if ((m = f.match(/^(?:patoloji|hastalik)\s*:?\s*(.+)$|^(.+?) patolojisini goster$/))) { const q = m[1] || m[2], p = PATO.find(x => x.k.test(q)); if (!p) return `Tanımlı patolojiler: ${PATO.map(x => x.ad).join(' · ')}`; const L = A.parts.filter(P => p.p.test(P.base) && P.s !== 'L'); A.mark.clear(); L.forEach(P => A.mark.add(P.id)); select(L[0]); applyLayers(); return `🩺 ${p.ad} — ${L.length} yapı kırmızı işaretlendi.\n${p.n}\n(Eğitim amaçlı görsel işaretleme; hasta görüntüsü değildir.)`; }
    if (/^(isaretleri temizle|temizle)$/.test(f)) { A.mark.clear(); select(null); return 'İşaretler temizlendi.'; }
    if (/^(anatomiye don|modele don)$/.test(f)) { anatomyBack(); return 'Anatomi modeline dönüldü.'; }
    if (/^kamera arka plan(ini|i)? (ac|kapat)$/.test(f)) return later(async () => { await toggleBg(); return A.bg ? 'Kamera arka planı açık.' : 'Kamera arka planı kapalı.'; }, '📷');
    return null;
  }
  const HELP = `🧠 PRISM ANATOMİ KOMUTLARI
Aç/kapat: “anatomiyi aç” · “anatomiyi el kontrolüyle aç” · “anatomiyi kapat”
Katman: “kasları gizle/göster” · “deriyi şeffaf yap” · “sadece kemikler” · “kas opaklığı yüzde 40” · “hepsini göster”
Yapı: “patella göster” · “sağ kuadriseps göster” · “rotator manşet göster” · “bu ne” · “bunu gizle” · “bunu izole et” · “supraspinatus hakkında bilgi”
Hareket: “sağa döndür” · “90 derece sola döndür” · “arkadan bak” · “büyüt/küçült” · “sıfırla”
Ayırma: “ayır” · “ayır yüzde 50” · “parça modu” · “birleştir”
Kesit: “kesit aç” · “kesit yukarı/aşağı” · “kesit yüzde 30” · “kesit kapat”
Eklem: “eklem modu aç” · “sağ dizi 90 derece bük” · “sol kolu yana kaldır” · “kas gerilimini göster” · “modeli bana eşle” · “eklemleri sıfırla”
Değerlendirme: “değerlendirme panelini aç” · “sağ diz fleksiyon 95 ölçüldü” · “ağrı haritası aç” · “altında ne var” · “özel testler” · “değerlendirme raporu”
Klinik: “patoloji: aşil” · “patoloji: disk hernisi” · “işaretleri temizle”
El: “el kontrolünü aç/kapat” · “el kalibrasyonu” · “yanlış algılama testi” · “anatomi ölçümleri” · “anatomi doğruluk raporu”
Evrensel: “molekül göster: kafein” · “anatomiye dön” · “haritayı el hareketiyle kontrol et”
EL HAREKETLERİ: kıstır+sürükle=döndür (bileği çevir=eksen döndür) · iki el kıstır=büyüt/çevir/kaydır · işaret parmağı 0,8 sn=seç · hızlı kıstır-bırak=seç · yumruk=taşı · ✌ indir/kaldır=kesit · üç parmak=katman soy/geri · iki yumruk=ayır/birleştir · açık elle savur=90° çevir · 👍=yalnız seçileni göster · iki el açık 1 sn=sıfırla · el kaybolursa model SABİT kalır.`;

  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const raw = String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, ''), f = fold(raw).replace(/[.!?]+$/, ''); let m;
    if (/^((3b|3d|uc boyutlu) )?anatomi(yi|y[iı] )?( modelini| motorunu)? ?(ac|goster|baslat)$|^(3b|3d) anatomi$|^prism( anatomi)?( ac)?$|^anatomi modeli$/.test(f)) return later(async () => { await panel(); return `🧠 PRISM anatomi açık: ${A.parts.length} gerçek yapı (BodyParts3D). Fare/dokunmatik hazır; el için “el kontrolünü aç”. Komutlar: “anatomi komutları”.`; }, '🧠 3B anatomi yükleniyor…');
    if (/^anatomi(yi)? el (kontrolu|hareketi|hareketleri)(yle|yla|ile) ac$|^el hareketiyle anatomi(yi)? (ac|kontrol et)$/.test(f)) return later(async () => { await panel({ hands: false }); await handOn(); return '🧠✋ Anatomi + el kontrolü açık.'; }, '🧠 Anatomi ve el takibi açılıyor…');
    if (/^(anatomi komutlari|prism komutlari|anatomi yardim)$/.test(f)) return HELP;
    if (/^(anatomi testi|prism testi)$/.test(f)) return later(async () => (await selfTest()).text, '🧠 Sınanıyor…');
    if (/^(anatomi olcumleri|anatomi performansi|prism olcumleri|anatomi fps)$/.test(f)) return perfText();
    if (/^(anatomi dogrulugu|anatomi dogruluk raporu|anatomik dogruluk)$/.test(f)) return later(async () => { await loadAssets(); return accuracyText(); }, '🔬 Hesaplanıyor…');
    if (/^(el kalibrasyonu|eli kalibre et|el kalibre)$/.test(f)) return later(async () => { if (!ANATOPEN()) await panel(); return calibrate(); }, '✋ Kalibrasyon başlıyor — eli kameraya göster.');
    if ((m = f.match(/^yanlis algilama testi( (\d{1,2}) saniye)?$/))) return later(async () => { if (!ANATOPEN()) await panel(); return falseTest(m[2] ? clamp(+m[2], 5, 60) : 20); }, '🧪 Yanlış algılama testi başlıyor…');
    if ((m = raw.match(/^(?:molekül|molekul|molecule)\s*(?:göster|goster|aç|ac)?\s*:\s*(.{1,60})$/i)) || (m = raw.match(/^(.{1,40}?)\s+molekül(?:ünü|unu|ü)?\s+göster$/i))) return later(async () => { const mol = await molecule(m[1].trim()); return `⚛ ${m[1].trim()}: ${mol.atoms.length} atom, ${mol.bonds.length} bağ (PubChem 3B). Aynı el/fare kontrolleriyle döndür.`; }, '⚛ PubChem’den 3B yapı alınıyor…');
    if (/^harita(yi)? el (hareketi|hareketleri|kontrolu)(yle|yla|ile) (kontrol et|yonet|ac)$|^haritada el kontrolu( ac)?$/.test(f)) return later(() => mapControl(true), '🗺 Harita el kontrolü açılıyor…');
    if (/^harita el kontrolu(nu)? kapat$/.test(f)) return later(() => mapControl(false), '🗺 Harita el kontrolü kapatılıyor…');
    const v = voice(f, raw); if (v != null) { M.src = 'ses'; return v; }
    return _lc(t0);
  };

  /* ================= 7 · ÖZ-SINAMA ================= */
  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k || '' }); } catch (e) { R.push({ ad, ok: false, k: e.message }); } };
    await T('One Euro: durağanda titreme bastırılır', () => { const f = new OneEuro(); let t = 0, out = []; for (let i = 0; i < 60; i++) { t += 16; out.push(f.filter(0.5 + (i % 2 ? 0.004 : -0.004), t)); } const sd = Math.max(...out.slice(20)) - Math.min(...out.slice(20)); return { ok: sd < 0.004, k: `ham ±0.004 → süzülmüş aralık ${sd.toFixed(4)}` }; });
    await T('sınıflandırıcı: açık/kıstır/yumruk/işaret', () => { const g = ['open', 'pinch', 'fist', 'point'].map(p => classify(features(synthHand(0.5, 0.6, p)), 'none').g); return { ok: g.join() === 'open,pinch,fist,point', k: g.join(',') }; });
    await T('kıstırma histerezisi (0,38: girmez ama sürer)', () => { const f = { ext: [1, 0, 0, 0], pinch: 0.38, reach: 1.5 }; return { ok: classify(f, 'none').g !== 'pinch' && classify(f, 'pinch').g === 'pinch', k: 'giriş 0,30 · çıkış 0,45' }; });
    await T('durum makinesi: kıstır-sürükle döndürür, el kaybolunca sabit', () => { const log = []; const c = new HandController({ rotate: (dx, dy) => log.push(['r', dx, dy]), status: s => log.push(['s', s]) }); let t = 0; for (let i = 0; i < 10; i++) c.update([{ lm: synthHand(0.4 + i * 0.01, 0.6, 'pinch'), side: 'Right' }], t += 16); const rot = log.filter(x => x[0] === 'r' && x[1] > 0).length; for (let i = 0; i < 20; i++) c.update([], t += 16); const n0 = log.filter(x => x[0] === 'r').length; for (let i = 0; i < 5; i++) c.update([], t += 16); return { ok: rot >= 4 && c.mode === 'bos' && log.filter(x => x[0] === 'r').length === n0 && log.some(x => /sabit/.test(x[1] || '')), k: `${rot} döndürme · kayıpta mod=${c.mode}` }; });
    await T('iki el kıstır: uzaklaşınca büyütür', () => { let sc = 1; const c = new HandController({ scale: f => sc *= f }); let t = 0; for (let i = 0; i < 14; i++) c.update([{ lm: synthHand(0.35 - i * 0.008, 0.6, 'pinch'), side: 'Left' }, { lm: synthHand(0.65 + i * 0.008, 0.6, 'pinch'), side: 'Right' }], t += 16); return { ok: sc > 1.15, k: 'ölçek ×' + sc.toFixed(2) }; });
    await T('işaret + 0,8 sn bekleme = seçim', () => { let sel = 0; const c = new HandController({ select: () => sel++, hover() {} }); let t = 0; for (let i = 0; i < 70; i++) c.update([{ lm: synthHand(0.5, 0.6, 'point'), side: 'Right' }], t += 16); return { ok: sel === 1, k: sel + ' seçim' }; });
    await T('jest kırpma: kenardaki el yok sayılır', () => { let n = 0; const c = new HandController({ rotate: () => n++ }); let t = 0; for (let i = 0; i < 10; i++) c.update([{ lm: synthHand(0.02, 0.6, 'pinch'), side: 'Right' }], t += 16); return { ok: n === 0, k: n + ' eylem' }; });
    await T('Türkçe adlandırma (omur, disk, kaburga)', () => { const a = [trName('Fifth lumbar vertebra'), trName('Intervertebral disk of fifth lumbar vertebra'), trName('Right third rib'), trName('Right patella')]; return { ok: a.join('|') === 'L5 omuru|L5–S1 diski|Sağ 3. kaburga|Sağ diz kapağı (patella)', k: a.join(' · ') }; });
    await T('SDF çözücü (su molekülü)', () => { const sdf = 'w\n x\n\n  3  2  0  0  0  0  0  0  0  0999 V2000\n    0.0000    0.0000    0.0000 O   0  0\n    0.2774    0.8929    0.2544 H   0  0\n    0.6068   -0.2383   -0.7169 H   0  0\n  1  2  1  0\n  1  3  1  0\nM  END\n'; const m = parseSDF(sdf); return { ok: m.atoms.length === 3 && m.bonds.length === 2 && m.atoms[0].e === 'O', k: `${m.atoms.length} atom ${m.bonds.length} bağ` }; });
    await T('model dosyaları + bütünlük', async () => { await loadAssets(); const n = A.meta.parca.length, bad = A.meta.parca.filter(p => p.io + p.fn * 6 > A.bin.byteLength).length; return { ok: n > 250 && !bad && A.height > 1.5 && A.height < 1.9, k: `${n} yapı · boy ${(A.height * 100).toFixed(1)} cm · ${(A.bin.byteLength / 1e6).toFixed(1)} MB` }; });
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `🧠 PRISM ANATOMİ TESTİ ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') };
  }
  /* bakım 2026-12-20 · RADYOLOJİ BAĞLANTISI: verilen yapıları işaretle, öne getir, “sorun burada” etiketi göster (radyoloji.js kullanır) */
  function isaretle(L, etiket) { L = (L || []).filter(Boolean); if (!L.length) return []; A.multiOn = false; focusOn(L); const box = A.ui?.info; if (box && etiket) { box.textContent = '⚠ SORUN BURADA\n' + etiket + '\n— ' + [...new Set(L.map(P => P.tr))].join(', '); box.hidden = false; box.dataset.sorun = '1'; } return L.map(P => P.tr); }
  window.jarvisAnatomi = { isaretle, parca: () => A.parts, isaretli: () => [...(A.mark || [])].concat(A.sel ? [A.sel.id] : []), panel, close, find, select, info, trName, features, classify, synthHand, OneEuro, HandController, parseSDF, molecule, mapControl, calibrate, falseTest, perfText, accuracyText, selfTest, feed: hands => { if (!HT.on) { HT.on = true; HT.sim = true; } if (A.ctl) { for (const f of A.preHands || []) { try { hands = f(hands, PN()) || hands; } catch {} } HT.n = hands.length; A.ctl.update(hands, PN()); } }, stopFeed: () => { if (HT.sim) { HT.on = false; HT.sim = false; } }, A, M, HT, INFO, PATO, voice, toggleHands, pick, applyLayers, rotateRoot, scaleRoot, panRoot, setClip, fit, status, assemble, loadAssets, focusOn, handOn, BONE, LAYERS };
})();
