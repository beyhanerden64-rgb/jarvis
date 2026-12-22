'use strict';
/* SATÜRN 52.58 — PRISM ANATOMİ PRO: katman soyma + eksik kas bilgileri, hareket/biyomekanik, hasta eğitimi modu, MR/röntgen yan yana + kesit.
 * Veri: kas köken/yapışma/sinir/işlev ve normal eklem hareket açıklıkları standart anatomi/kinezyoloji bilgisidir (AAOS ortalama değerleri;
 * kaynaklar arasında ±5–10° fark olur). Model: BodyParts3D (CC BY-SA 2.1 JP) — periferik sinir, menisküs, çapraz bağ, tibialis posterior,
 * ECRB gibi yapılar modelde YOK; bunlar metinde söylenir, sahte parça çizilmez. Hareketi anatomi-eklem.js canlandırır (52.65). */
(() => {
  const AN = () => window.jarvisAnatomi;
  if (!AN()) return;
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).replace(/[’'.,!?]/g, ' ').replace(/\s+/g, ' ').trim();
  const S = { get: (k, d) => store.get('anpro.' + k, null) ?? d, set: (k, v) => store.set('anpro.' + k, v) };
  const ac = async () => { await AN().panel(); return AN().A; };

  /* ---------- 1 · EKSİK KAS BİLGİLERİ (köken, yapışma, sinir, işlev) ---------- */
  Object.assign(AN().INFO, {
    'diaphragm': ['ksifoid çıkıntı, alt 6 kaburga kıkırdağı, L1–L3 omur cisimleri (krus)', 'santral tendon', 'n. phrenicus (C3–C5)', 'ana inspirasyon kası; karın içi basıncı artırır'],
    'subscapularis': ['fossa subscapularis', 'tuberculum minus humeri', 'n. subscapularis üst ve alt (C5–C6)', 'omuz iç rotasyonu; humerus başını önden stabilize eder'],
    'supraspinatus': ['fossa supraspinata', 'tuberculum majus (üst faset)', 'n. suprascapularis (C5–C6)', 'abdüksiyonu başlatır (ilk ~15°), humerus başını glenoide bastırır'],
    'infraspinatus': ['fossa infraspinata', 'tuberculum majus (orta faset)', 'n. suprascapularis (C5–C6)', 'omuz dış rotasyonu; arka stabilizasyon'],
    'iliacus': ['fossa iliaca', 'trochanter minor (psoas ile birlikte)', 'n. femoralis (L2–L3)', 'kalça fleksiyonu'],
    'piriformis': ['sakrum ön yüzü (S2–S4)', 'trochanter majus üst kenarı', 'piriformis siniri (S1–S2)', 'kalça dış rotasyonu; kalça fleksiyondayken abdüksiyon'],
    'sartorius': ['spina iliaca anterior superior', 'tibia proksimal medial yüzü (pes anserinus)', 'n. femoralis (L2–L3)', 'kalça fleksiyon-abdüksiyon-dış rotasyonu, diz fleksiyonu'],
    'semitendinosus': ['tuber ischiadicum', 'tibia proksimal medial yüzü (pes anserinus)', 'n. ischiadicus tibial bölümü (L5–S2)', 'kalça ekstansiyonu, diz fleksiyonu, tibia iç rotasyonu'],
    'semimembranosus': ['tuber ischiadicum', 'tibia medial kondilinin arka-iç yüzü', 'n. ischiadicus tibial bölümü (L5–S2)', 'kalça ekstansiyonu, diz fleksiyonu, tibia iç rotasyonu'],
    'soleus': ['fibula başı ve proksimal arka yüz, tibia soleal çizgi', 'kalkaneus (Aşil tendonu ile)', 'n. tibialis (S1–S2)', 'ayak bileği plantar fleksiyonu (diz bükülüyken de çalışır); ayakta duruşta postür'],
    'popliteus': ['femur lateral kondili', 'tibia arka yüzü, soleal çizginin üstü', 'n. tibialis (L4–S1)', 'tam ekstansiyondaki dizin kilidini açar (tibia iç rotasyonu), diz fleksiyonu'],
    'multifidus': ['sakrum, SIPS, lomber mamiller çıkıntılar, torakal transvers ve servikal artiküler çıkıntılar', '2–4 segment yukarıdaki spinöz çıkıntılar', 'spinal sinirlerin dorsal ramusları', 'segmental omurga stabilizasyonu, ekstansiyon'],
    'sternocleidomastoid': ['manubrium sterni ve klavikula medial 1/3', 'processus mastoideus, linea nuchae superior lateral', 'n. accessorius (XI) + C2–C3', 'tek taraf: aynı tarafa lateral fleksiyon, karşı tarafa rotasyon; çift taraf: boyun fleksiyonu'],
    'coracobrachialis': ['processus coracoideus', 'humerus orta medial yüzü', 'n. musculocutaneus (C5–C7)', 'omuz fleksiyonu ve addüksiyonu'],
    'brachialis': ['humerus ön yüzünün alt yarısı', 'processus coronoideus ve tuberositas ulnae', 'n. musculocutaneus (C5–C6)', 'dirseğin ana fleksörü (her ön kol pozisyonunda)'],
    'brachioradialis': ['humerus lateral suprakondiler kenarı', 'radius stiloid çıkıntısı tabanı', 'n. radialis (C5–C6)', 'dirsek fleksiyonu (en güçlü yarı pronasyonda)'],
    'gracilis': ['pubis alt ramusu', 'tibia proksimal medial yüzü (pes anserinus)', 'n. obturatorius (L2–L3)', 'kalça addüksiyonu, diz fleksiyonu'],
  });

  /* ---------- 2 · KATMAN SOYMA ---------- */
  const SOY = ['deri', 'kas', 'damar', 'organ', 'sinir', 'bag'];
  const AD = { deri: 'deri', kas: 'kaslar', damar: 'damarlar', organ: 'organlar', sinir: 'beyin/sinir', bag: 'bağ/disk/kıkırdak' };
  async function soy() { const A = await ac(); const k = SOY.find(x => A.L[x]?.on); if (!k) return '🧅 Soyulacak katman kalmadı: yalnız kemik iskelet görünüyor. “katman geri” ya da “hepsini göster”.'; A.L[k].on = false; AN().applyLayers(); const st = S.get('soy', []); st.push(k); S.set('soy', st.slice(-8)); const kalan = SOY.filter(x => A.L[x]?.on).map(x => AD[x]); return `🧅 ${AD[k]} kaldırıldı. Görünen: ${kalan.length ? kalan.join(', ') + ', ' : ''}kemik. (“katman soy” ile devam, “katman geri” ile geri al)`; }
  async function geri() { const A = await ac(); const st = S.get('soy', []); const k = st.pop() || [...SOY].reverse().find(x => !A.L[x]?.on); S.set('soy', st); if (!k) return '🧅 Bütün katmanlar zaten açık.'; A.L[k].on = true; if (!(A.L[k].op > 0)) A.L[k].op = k === 'deri' ? 0.22 : 1; AN().applyLayers(); return `🧅 ${AD[k]} geri geldi.`; }
  async function sadece(k) { const A = await ac(); for (const x of Object.keys(A.L)) A.L[x].on = x === k || x === 'kemik'; if (!(A.L[k].op > 0)) A.L[k].op = 1; AN().applyLayers(); return `🧅 Yalnız ${AD[k] || k} + kemik görünüyor.`; }

  /* ---------- 3 · HAREKET / BİYOMEKANİK ---------- */
  const H = (eklem, hareket, rom, ag, an, not) => ({ eklem, hareket, rom, ag, an, not });
  const DEL = { on: 'clavicular part of deltoid', orta: 'acromial part of deltoid', arka: 'spinal part of deltoid' };
  const PM = ['clavicular part of pectoralis major', 'sternocostal part of pectoralis major', 'abdominal part of pectoralis major'];
  const HAM = ['long head of biceps femoris', 'short head of biceps femoris', 'semitendinosus', 'semimembranosus'];
  const QUAD = ['rectus femoris', 'vastus lateralis', 'vastus medialis', 'vastus intermedius'];
  const TRI = ['long head of triceps brachii', 'lateral head of triceps brachii', 'medial head of triceps brachii'];
  const BIC = ['long head of biceps brachii', 'short head of biceps brachii'];
  const GAS = ['medial head of gastrocnemius', 'lateral head of gastrocnemius'];
  const HAREKET = {
    'omuz|fleks': H('Omuz', 'fleksiyon (kolu öne kaldırma)', '0–180°', [DEL.on, PM[0], 'coracobrachialis', ...BIC], ['latissimus dorsi', 'teres major', DEL.arka, TRI[0]], '90° üstü skapulanın yukarı rotasyonu gerekir (trapez + serratus anterior).'),
    'omuz|ekst': H('Omuz', 'ekstansiyon (kolu geriye götürme)', '0–60°', ['latissimus dorsi', 'teres major', DEL.arka, TRI[0]], [DEL.on, PM[0], 'coracobrachialis'], ''),
    'omuz|abd': H('Omuz', 'abdüksiyon (kolu yana kaldırma)', '0–180°', ['supraspinatus', DEL.orta, 'transverse part of trapezius', 'descending part of trapezius', 'serratus anterior'], ['latissimus dorsi', 'teres major', ...PM], 'Supraspinatus ilk ~15°’yi başlatır, deltoid devam eder; skapulohumeral ritim ≈ 2:1 (glenohumeral:skapular). 60–120° arası ağrı = subakromiyal sıkışmanın klasik “ağrılı arkı”.'),
    'omuz|add': H('Omuz', 'addüksiyon (kolu gövdeye yaklaştırma)', '0–30° (fleksiyonla 0–45°)', [...PM, 'latissimus dorsi', 'teres major', 'coracobrachialis'], ['supraspinatus', DEL.orta], ''),
    'omuz|ic': H('Omuz', 'iç rotasyon', '0–70°', ['subscapularis', ...PM, 'latissimus dorsi', 'teres major', DEL.on], ['infraspinatus', 'teres minor', DEL.arka], ''),
    'omuz|dis': H('Omuz', 'dış rotasyon', '0–90°', ['infraspinatus', 'teres minor', DEL.arka], ['subscapularis', ...PM, 'latissimus dorsi', 'teres major'], 'Donuk omuzda ilk ve en çok kısıtlanan harekettir (kapsüler patern: dış rot > abd > iç rot).'),
    'dirsek|fleks': H('Dirsek', 'fleksiyon (kolu bükme)', '0–150°', [...BIC, 'brachialis', 'brachioradialis'], TRI, 'Biceps en güçlü supinasyonda, brachioradialis yarı pronasyonda; brachialis her pozisyonda.'),
    'dirsek|ekst': H('Dirsek', 'ekstansiyon (kolu düzeltme)', '150–0°', TRI, [...BIC, 'brachialis', 'brachioradialis'], ''),
    'el bilegi|fleks': H('El bileği', 'fleksiyon', '0–80°', ['flexor carpi radialis', 'humeroulnar head of flexor digitorum superficialis', 'radial head of flexor digitorum superficialis'], ['extensor carpi radialis longus', 'extensor digitorum'], 'Modelde flexor carpi ulnaris ve palmaris longus yok.'),
    'el bilegi|ekst': H('El bileği', 'ekstansiyon', '0–70°', ['extensor carpi radialis longus', 'extensor digitorum'], ['flexor carpi radialis', 'humeroulnar head of flexor digitorum superficialis'], 'Modelde ECRB (tenisçi dirseğinin asıl tendonu) ve ECU yok.'),
    'kalca|fleks': H('Kalça', 'fleksiyon (dizi göğse çekme)', '0–120°', ['psoas major', 'iliacus', 'rectus femoris', 'sartorius', 'tensor fasciae latae'], ['gluteus maximus', ...HAM], ''),
    'kalca|ekst': H('Kalça', 'ekstansiyon (bacağı geriye götürme)', '0–30°', ['gluteus maximus', ...HAM.filter(x => x !== 'short head of biceps femoris'), 'adductor magnus'], ['psoas major', 'iliacus', 'rectus femoris'], 'Biceps femoris kısa başı kalçayı geçmez; yalnız dizi büker.'),
    'kalca|abd': H('Kalça', 'abdüksiyon (bacağı yana açma)', '0–45°', ['gluteus medius', 'gluteus minimus', 'tensor fasciae latae'], ['adductor longus', 'adductor brevis', 'adductor magnus', 'gracilis'], 'Gluteus medius zayıflığı → tek ayakta karşı taraf pelvis düşer (Trendelenburg).'),
    'kalca|add': H('Kalça', 'addüksiyon (bacakları birleştirme)', '0–30°', ['adductor longus', 'adductor brevis', 'adductor magnus', 'gracilis'], ['gluteus medius', 'gluteus minimus', 'tensor fasciae latae'], ''),
    'kalca|dis': H('Kalça', 'dış rotasyon', '0–45°', ['piriformis', 'gluteus maximus', 'sartorius'], ['gluteus medius', 'gluteus minimus', 'tensor fasciae latae'], 'Modelde obturator/gemellus/quadratus femoris yok.'),
    'kalca|ic': H('Kalça', 'iç rotasyon', '0–45°', ['gluteus medius', 'gluteus minimus', 'tensor fasciae latae'], ['piriformis', 'gluteus maximus', 'sartorius'], 'Kalça artrozunda ilk kısıtlanan hareket iç rotasyondur.'),
    'diz|fleks': H('Diz', 'fleksiyon (dizi bükme)', '0–135°', [...HAM, ...GAS, 'popliteus', 'gracilis', 'sartorius'], QUAD, ''),
    'diz|ekst': H('Diz', 'ekstansiyon (dizi düzeltme)', '135–0°', QUAD, [...HAM, ...GAS], 'Son 15°’de vastus medialis önemlidir; tam ekstansiyonda tibia dışa döner (vida-ev mekanizması), popliteus bunu çözer.'),
    'ayak bilegi|dors': H('Ayak bileği', 'dorsifleksiyon (ayağı yukarı kaldırma)', '0–20°', ['tibialis anterior', 'extensor digitorum longus'], [...GAS, 'soleus'], 'Diz düzken kısıtlıysa gastroknemius, diz bükükken de kısıtlıysa soleus/eklem kaynaklıdır.'),
    'ayak bilegi|plan': H('Ayak bileği', 'plantar fleksiyon (parmak ucuna kalkma)', '0–50°', [...GAS, 'soleus', 'fibularis longus', 'fibularis brevis', 'flexor hallucis longus', 'flexor digitorum longus'], ['tibialis anterior', 'extensor digitorum longus'], 'Modelde tibialis posterior yok.'),
    'ayak bilegi|ever': H('Ayak bileği (subtalar)', 'eversiyon (taban dışa)', '0–15°', ['fibularis longus', 'fibularis brevis'], ['tibialis anterior'], ''),
    'ayak bilegi|inver': H('Ayak bileği (subtalar)', 'inversiyon (taban içe)', '0–35°', ['tibialis anterior', 'flexor digitorum longus', 'flexor hallucis longus'], ['fibularis longus', 'fibularis brevis'], 'Ana invertör tibialis posterior modelde yok. Burkulmaların çoğu inversiyonla olur.'),
    'govde|fleks': H('Gövde (lomber)', 'fleksiyon (öne eğilme)', '0–80° (parmak-yer mesafesi ile izlenir)', ['rectus abdominis', 'external oblique', 'internal oblique', 'psoas major'], ['iliocostalis lumborum', 'longissimus thoracis', 'multifidus'], ''),
    'govde|ekst': H('Gövde (lomber)', 'ekstansiyon (geriye eğilme)', '0–25°', ['iliocostalis lumborum', 'longissimus thoracis', 'multifidus', 'quadratus lumborum'], ['rectus abdominis', 'external oblique', 'internal oblique'], ''),
    'govde|rot': H('Gövde', 'rotasyon', '0–30° (lomber ~5°, çoğu torakal)', ['external oblique', 'internal oblique', 'multifidus'], [], 'Bir taraf eksternal oblik + karşı taraf internal oblik birlikte çalışır.'),
    'skapula|elev': H('Skapula', 'elevasyon (omuz silkme)', '—', ['descending part of trapezius', 'levator scapulae', 'rhomboid major'], ['ascending part of trapezius', 'pectoralis minor'], ''),
    'skapula|retr': H('Skapula', 'retraksiyon (kürekleri sıkma)', '—', ['transverse part of trapezius', 'rhomboid major'], ['serratus anterior', 'pectoralis minor'], ''),
    'skapula|prot': H('Skapula', 'protraksiyon (öne itme)', '—', ['serratus anterior', 'pectoralis minor'], ['transverse part of trapezius', 'rhomboid major'], 'Serratus anterior zayıflığında kanat skapula görülür (n. thoracicus longus).'),
    'skapula|depr': H('Skapula', 'depresyon', '—', ['ascending part of trapezius', 'pectoralis minor', 'latissimus dorsi'], ['descending part of trapezius', 'levator scapulae'], ''),
    'boyun|fleks': H('Boyun', 'fleksiyon', '0–45°', ['sternocleidomastoid'], ['descending part of trapezius'], 'Modelde derin boyun fleksörleri (longus colli) yok.'),
    'boyun|rot': H('Boyun', 'rotasyon', '0–80°', ['sternocleidomastoid', 'descending part of trapezius'], [], 'SKM dönülen tarafın KARŞISINDAKİ kastır.'),
  };
  const EKLEM = [['ayak bilegi', /ayak bilegi|ayak bilek|ayak\b|bilek eklemi \(ayak\)/], ['el bilegi', /el bilegi|el bilek|bilek/], ['omuz', /omuz/], ['dirsek', /dirsek/], ['kalca', /kalca/], ['diz', /\bdiz/], ['govde', /govde|\bbel\b|omurga|lomber/], ['skapula', /skapula|kurek kemi/], ['boyun', /boyun/]];
  const HAR = [['dors', /dorsi ?fleks|ayagi yukari|ayak ucu(nu)? yukari/], ['plan', /plantar|parmak ucuna|ayak ucuna kalk/], ['ever', /eversiyon|dis(a|) cevir|tabani disa/], ['inver', /inversiyon|tabani ice|ice burk/], ['elev', /elevasyon|silk/], ['retr', /retraksiyon|kurekleri sik|geri cek/], ['prot', /protraksiyon|one it/], ['depr', /depresyon|asagi cek/], ['abd', /abduksiyon|abduks|yana ac|yana kaldir|uzaklastir/], ['add', /adduksiyon|adduks|yaklastir|birlestir/], ['ic', /ic rotasyon|ice don|ic rot/], ['dis', /dis rotasyon|disa don|dis rot/], ['rot', /rotasyon|don(me|dur)/], ['fleks', /fleksiyon|fleks|bukme|buk|egil|one kaldir/], ['ekst', /ekstansiyon|ekst|duzelt|acma|geriye/]];
  function hareketBul(f) {
    const e = EKLEM.find(([, re]) => re.test(f)); if (!e) return null;
    for (const [h, re] of HAR) { if (!re.test(f)) continue; const k = HAREKET[e[0] + '|' + h]; if (k) return k; }
    return null;
  }
  function parcalar(baslar, yan) { return AN().parca().filter(P => baslar.includes(P.base) && (P.s === yan || P.s === 'M')); }
  async function hareket(k, yan) {
    await ac(); let L = parcalar(k.ag, yan), ayna = false; if (!L.length && yan === 'L') { L = parcalar(k.ag, 'R'); ayna = !!L.length; } const tr = b => { const P = AN().parca().find(p => p.base === b); return P ? P.tr.replace(/^(Sağ|Sol) /, '') : b; };
    if (L.length) AN().isaretle(L, `${k.eklem} ${k.hareket}\nÇalışan kaslar (kırmızı)`);
    const S1 = (yan === 'L' ? 'Sol' : 'Sağ'), E = window.jarvisEklem, c = E && (() => { const [j0, h0] = (Object.entries(HAREKET).find(([, v]) => v === k)?.[0] || '|').split('|'), j = { 'el bilegi': 'elbilegi', 'ayak bilegi': 'ayak' }[j0] || j0, m = { fleks: ['fe', 1], ekst: j === 'dirsek' || j === 'diz' ? ['fe', 1] : ['fe', -1], abd: ['ab', 1], add: ['ab', -1], ic: ['ro', 1], dis: ['ro', -1], rot: ['ro', 1], dors: ['fe', 1], plan: ['fe', -1], inver: ['ro', 1], ever: ['ro', -1] }[h0]; return m && E.DOF[j]?.[m[0]] ? { j, d: m[0], u: m[1] * E.DOF[j][m[0]][m[1] > 0 ? 1 : 3] } : null; })();
    if (c) { E.sifirla(); E.salla(c.j, c.d, yan === 'L' ? 'L' : 'R', c.u); }
    return `🦾 ${k.eklem.toLocaleUpperCase('tr-TR')} — ${k.hareket} · ${S1} taraf\nNormal açıklık: ${k.rom}\n• Agonist (kırmızı): ${[...new Set(k.ag.map(tr))].join(', ')}` + (k.an.length ? `\n• Antagonist: ${[...new Set(k.an.map(tr))].join(', ')}` : '') + (k.not ? `\n• Not: ${k.not}` : '') + (ayna ? '\n• Modelde kaslar yalnız SAĞ tarafta var; sol taraf için aynı kaslar sağda gösterildi (simetrik).' : '') + (c ? '\nModel hareketi 3 kez yapıyor. Elle oynatmak için “eklem modu aç”.' : '');
  }

  /* ---------- 4 · HASTA EĞİTİMİ MODU ---------- */
  const DS = n => `intervertebral disk of ${n} (cervical|lumbar) vertebra`;
  const HASTA = [
    { k: /bel fitig|lomber (disk|fitik|herni)|siyatik/, ad: 'Bel fıtığı', p: new RegExp(`^(fourth|fifth) lumbar vertebra$|^${DS('(fourth|fifth)')}$|^sacrum$`), t: 'Omurlarının arasında amortisör gibi çalışan yastıklar (diskler) var. Fıtıkta diskin iç kısmı geriye doğru taşar ve yanından geçen sinire baskı yapabilir; ağrının bacağa vurması bundandır. Kırmızı bölge en sık görülen yer: bel 4-5 ve 5. omur ile kuyruk sokumu arası. Fıtıkların büyük çoğunluğu ameliyatsız, egzersiz ve zamanla geriler.', u: 'İdrar/dışkı kontrolünde bozulma, kasıkta uyuşma ya da bacakta hızla artan güç kaybı olursa beklemeden acile git.' },
    { k: /boyun fitig|servikal (disk|fitik|herni)/, ad: 'Boyun fıtığı', p: new RegExp(`^(fifth|sixth|seventh) cervical vertebra$|^intervertebral disk of (fifth|sixth) cervical vertebra$`), t: 'Boyun omurlarının arasındaki yastıklardan biri kolun sinirine doğru taşmış. En sık boyun 5-6 ve 6-7 arası olur; bu yüzden ağrı ve uyuşma omuza, kola ve parmaklara gidebilir. Çoğu fizik tedavi ve egzersizle düzelir.', u: 'İki elde birden beceri kaybı, yürürken dengesizlik ya da elde belirgin güç kaybı varsa hekime hemen görün.' },
    { k: /rotator|omuz sikisma|impingement|supraspinat/, ad: 'Omuz sıkışması / rotator manşet', p: /^(supraspinatus|infraspinatus|teres minor|subscapularis|scapula|humerus)$/, t: 'Omzunu dört küçük kas bir manşet gibi sarar ve kol kemiğinin başını yuvasında tutar. Kolu yana kaldırırken bu kasların tendonu kemik çatının altında sıkışabilir ya da yıpranabilir. Kırmızı kaslar bu manşet. Doğru egzersizle tendon güçlenir, sıkışma azalır.', u: 'Düşme sonrası kolu hiç kaldıramıyorsan yırtık olabilir; görüntüleme gerekebilir.' },
    { k: /donuk omuz|frozen|adeziv kapsulit/, ad: 'Donuk omuz', p: /^(scapula|humerus|subscapularis|supraspinatus|infraspinatus)$/, t: 'Omuz ekleminin kapsülü kalınlaşıp büzüşmüş; eklem her yöne sertleşiyor, en çok da kolu dışa çevirmek zorlaşıyor. Süreci ağrılı-donma-çözülme evreleriyle aylar sürebilir ama büyük çoğunluk düzelir. Düzenli germe egzersizleri süreci kısaltır.', u: '' },
    { k: /tenisci dirseg|lateral epikondil/, ad: 'Tenisçi dirseği', p: /^(humerus|extensor carpi radialis longus|extensor digitorum|brachioradialis)$/, t: 'Dirseğin dış çıkıntısına bileği yukarı kaldıran kasların tendonu yapışır. Tekrarlayan kavrama ve bilek hareketiyle bu yapışma yeri yıpranır. Asıl etkilenen kısa ekstansör tendonu modelde ayrı parça olarak yok; komşu kaslar işaretlendi. Yük ayarı ve güçlendirme egzersizleriyle çoğu düzelir.', u: '' },
    { k: /karpal tunel|el bilegi uyusma|median sinir/, ad: 'Karpal tünel sendromu', p: /^(flexor retinaculum of wrist|scaphoid|lunate|trapezium|hamate|pisiform|capitate|trapezoid|triquetral)$/, t: 'El bileğinde kemiklerin ve üstündeki sert bir bandın (kırmızı bant) oluşturduğu dar bir tünel var. Başparmak, işaret ve orta parmağa giden sinir bu tünelden geçer; tünel daralınca sinir sıkışır, gece uyuşma ve karıncalanma yapar. Sinir modelde yok, tünelin duvarları işaretlendi.', u: 'Başparmak kökündeki kas erimeye başladıysa geç kalma, hekime görün.' },
    { k: /plantar fasi|topuk dikeni|topuk agri/, ad: 'Plantar fasiit (topuk ağrısı)', p: /^(calcaneus|long plantar ligament)$/, t: 'Ayak tabanında topuktan parmaklara uzanan kalın bir bağ dokusu var ve ayağın kemerini taşır. Topuğa yapıştığı yerde aşırı yüklenince sabah ilk adımda batan ağrı yapar. Topuk dikeni ağrının asıl sebebi değildir. Germe, uygun ayakkabı ve yük ayarıyla çoğu aylar içinde geçer.', u: '' },
    { k: /asil|achilles/, ad: 'Aşil tendinopatisi', p: /^(calcaneal tendon|soleus|medial head of gastrocnemius|lateral head of gastrocnemius|calcaneus)$/, t: 'Baldır kaslarını topuğa bağlayan vücudun en kalın tendonu Aşil tendonu. Aşırı yüklenince kalınlaşır ve ağrır. En etkili tedavi tendonu yavaş ve kademeli yükleyen egzersizlerdir; tam dinlenme tek başına iyileştirmez.', u: 'Topukta “tekme yemiş gibi” ani ağrı ve parmak ucuna kalkamama yırtık belirtisidir, hemen başvur.' },
    { k: /diz kirecl|gonartroz|diz artroz/, ad: 'Diz kireçlenmesi', p: /^(femur|tibia|patella|fibula)$/, t: 'Diz eklemindeki kemik uçlarını kaplayan kayganlaştırıcı kıkırdak zamanla incelir. Kırmızı kemikler dizi oluşturan uyluk, kaval ve diz kapağı kemikleri. Kıkırdak modelde ayrı görünmüyor. Kireçlenmede en etkili tedavi uyluk kaslarını güçlendirmek ve kilo yükünü azaltmaktır; hareket etmek eklemi besler.', u: '' },
    { k: /kalca kirecl|koksartroz|kalca artroz/, ad: 'Kalça kireçlenmesi', p: /^(femur|hip bone)$/, t: 'Uyluk kemiğinin yuvarlak başı leğen kemiğindeki yuvaya oturur. Bu yüzeylerdeki kıkırdak inceldikçe kasıkta ağrı ve özellikle bacağı içe çevirmede kısıtlılık olur. Güçlendirme ve hareket açıklığı egzersizleri ilk tedavidir.', u: '' },
    { k: /skolyoz|omurga egrilig/, ad: 'Skolyoz', p: /vertebra$|^sacrum$/, t: 'Omurga önden bakınca normalde düzdür. Skolyozda yana doğru S ya da C şeklinde eğrilir ve omurlar kendi ekseninde döner. Kırmızı bölge omurganın tamamı. Takip, egzersiz ve gerekiyorsa korse ile yönetilir; derecesi röntgenle ölçülür.', u: '' },
    { k: /piriformis/, ad: 'Piriformis sendromu', p: /^(piriformis|sacrum|femur|gluteus maximus)$/, t: 'Kalçanın derininde kuyruk sokumundan uyluk kemiğine uzanan küçük bir kas var: piriformis. Siyatik sinir bu kasın hemen altından geçer. Kas gerilip kalınlaşınca kalçada ağrı ve bacağa vuran his yapabilir. Germe ve kalça kaslarını güçlendirme ilk tedavidir.', u: '' },
    { k: /patellofemoral|diz on agri|kosucu dizi/, ad: 'Patellofemoral ağrı', p: /^(patella|femur|rectus femoris|vastus medialis|vastus lateralis|vastus intermedius)$/, t: 'Diz kapağı uyluk kemiğinin önündeki bir oluk içinde kayar. Uyluk ve kalça kasları dengesiz çalışınca diz kapağının altına binen yük artar; merdiven inerken ve uzun oturunca ön dizde ağrı olur. Kalça ve uyluk güçlendirmesi en etkili tedavidir.', u: '' },
    { k: /bel agri|bel tutul|lumbago|mekanik bel/, ad: 'Mekanik bel ağrısı', p: /^(iliocostalis lumborum|longissimus thoracis|multifidus|quadratus lumborum)$|lumbar vertebra$/, t: 'Belin çoğu ağrısı ciddi bir hastalıktan değil, bel kaslarının ve eklemlerinin aşırı yüklenmesinden olur. Kırmızı kaslar omurgayı taşıyan derin ve yüzeyel bel kasları. Yatak istirahati iyileştirmeyi geciktirir; ağrı sınırında hareket ve kademeli egzersiz en iyisidir.', u: 'Ateş, açıklanamayan kilo kaybı, gece istirahatte artan ağrı ya da idrar kontrolü bozukluğu varsa hekime görün.' },
  ];
  let ov = null;
  function hastaKart(h) { const A = AN().A; const box = A.box || A.ui?.host?.parentElement; if (!box) return; ov?.remove(); ov = document.createElement('div'); ov.className = 'anHasta'; ov.style.cssText = 'position:absolute;left:8px;right:8px;bottom:8px;max-height:46%;overflow:auto;background:rgba(255,255,255,.96);color:#111;border-radius:14px;padding:14px 16px;font:600 19px/1.45 system-ui,sans-serif;z-index:5;box-shadow:0 4px 18px rgba(0,0,0,.35)';
    const b = document.createElement('div'); b.style.cssText = 'font-size:22px;font-weight:800;margin-bottom:6px;color:#b00020'; b.textContent = h.ad; const t = document.createElement('div'); t.textContent = h.t; ov.append(b, t);
    if (h.u) { const u = document.createElement('div'); u.style.cssText = 'margin-top:8px;color:#b00020;font-size:17px'; u.textContent = '⚠ ' + h.u; ov.append(u); }
    const x = document.createElement('button'); x.type = 'button'; x.textContent = 'Kapat'; x.style.cssText = 'margin-top:10px;font-size:16px;padding:6px 14px'; x.onclick = () => hastaKapat(); ov.append(x);
    getComputedStyle(box).position === 'static' && (box.style.position = 'relative'); box.append(ov); }
  async function hastaModu(h) { const A = await ac(); A.L.deri.on = true; A.L.deri.op = 0.18; AN().applyLayers(); const L = AN().parca().filter(P => h.p.test(P.base) && P.s !== 'L'); if (L.length) AN().isaretle(L, h.ad); if (A.ui?.info) A.ui.info.hidden = true; hastaKart(h); S.set('hasta', h.ad); return `🧑‍⚕️ HASTA EĞİTİMİ — ${h.ad}\nEkranda büyük yazıyla sade anlatım ve işaretli bölge açıldı (teknik bilgi gizlendi). Hastaya ekranı gösterebilirsin. Kapatmak için “hasta modunu kapat”.`; }
  function hastaKapat() { ov?.remove(); ov = null; S.set('hasta', null); try { const i = AN().A.ui?.info; if (i && AN().A.sel) i.hidden = false; } catch {} return '🧑‍⚕️ Hasta eğitimi modu kapandı.'; }

  /* ---------- 5 · MR / RÖNTGEN YAN YANA + KESİT ---------- */
  let gUrl = null, gEl = null;
  const R = window.jarvisRadyoloji;
  if (R?.oku) { const _o = R.oku; R.oku = async function (file) { try { if (file && /^image\//.test(file.type || '')) { if (gUrl) URL.revokeObjectURL(gUrl); gUrl = URL.createObjectURL(file); } else gUrl = null; } catch {} return _o.apply(this, arguments); }; }
  function yanYana(goster = true) { const A = AN().A, box = A.box || A.ui?.host?.parentElement; gEl?.remove(); gEl = null; if (!goster) return '🩻 Görüntü kapatıldı.'; if (!gUrl) return '🩻 Yan yana gösterecek görüntü yok: önce “MR oku” deyip bir görüntü (JPG/PNG) seç. PDF raporlar ve DICOM yan yana gösterilmez.'; if (!box) return '🩻 Anatomi paneli açık değil.';
    gEl = document.createElement('div'); gEl.className = 'anGoruntu'; gEl.style.cssText = 'position:absolute;top:56px;left:8px;width:38%;max-width:360px;z-index:4;background:#000;border:2px solid #ff3b30;border-radius:10px;overflow:hidden;touch-action:none';
    const im = new Image(); im.src = gUrl; im.alt = 'Hastanın görüntüsü'; im.style.cssText = 'width:100%;display:block'; const c = document.createElement('div'); c.textContent = 'Hastanın görüntüsü · sürükle · “görüntüyü kapat”'; c.style.cssText = 'font:12px system-ui;color:#fff;padding:3px 6px;background:#b00020';
    gEl.append(c, im); let d = null; gEl.onpointerdown = e => { d = { x: e.clientX - gEl.offsetLeft, y: e.clientY - gEl.offsetTop }; gEl.setPointerCapture(e.pointerId); }; gEl.onpointermove = e => { if (d) { gEl.style.left = (e.clientX - d.x) + 'px'; gEl.style.top = (e.clientY - d.y) + 'px'; } }; gEl.onpointerup = () => { d = null; };
    getComputedStyle(box).position === 'static' && (box.style.position = 'relative'); box.append(gEl); return '🩻 Görüntü 3B anatominin yanında açıldı (sürükleyebilirsin). İşaretli yapıyla karşılaştır; “kesit bu hizada” ile modeli o seviyeden kes.'; }
  function kesitHiza(P) { const A = AN().A, T = A.T; if (!T || !P?.mesh) return null; const c = new T.Box3().setFromObject(P.mesh).getCenter(new T.Vector3()); const v = Math.max(0, Math.min(1, c.y / 1.8 + 0.5 + 0.01)); AN().setClip(v); return v; }
  async function kesit(q) { await ac(); let P = null; if (q) P = AN().parca().find(x => x.base === q && x.s !== 'L') || (AN().find(q) || [])[0]; if (!P) { const id = AN().isaretli()[0]; P = AN().parca().find(x => x.id === id); } if (!P) return '✂ Kesit için önce bir yapı işaretle ya da “kesit L4 hizasında” gibi söyle.'; const v = kesitHiza(P); return v == null ? '✂ Kesit hesaplanamadı.' : `✂ Model ${P.tr} hizasından kesildi (aksiyel düzlem; üstü gizli, MR kesitiyle karşılaştır). “kesit kapat” ile aç.`; }
  const SEV = s => { const m = fold(s).match(/^([ctl])\s?(\d{1,2})$/); if (!m) return s; const L = { c: 'cervical', t: 'thoracic', l: 'lumbar' }[m[1]], O = ['', 'first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'][+m[2]]; return O ? `${O} ${L} vertebra` : s; };

  /* ---------- 6 · KOMUTLAR ---------- */
  const _lc = localCommand;
  localCommand = t0 => {
    const raw = String(t0 || '').replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, ''); const f = fold(raw);
    try {
      if (/^((bir )?katman(i)? soy|soy|derine in|bir katman (daha )?(soy|kaldir)|katman kaldir)$/.test(f)) return later(soy);
      if (/^(katman(i)? geri( getir| al)?|bir katman geri|soymayi geri al)$/.test(f)) return later(geri);
      let m = f.match(/^(sadece|yalniz) (kaslar|kas|damarlar|damar|organlar|organ|bag(lar)?|diskler) (ve kemik(ler)? )?(goster|kalsin)$/); if (m) return later(() => sadece({ kaslar: 'kas', kas: 'kas', damarlar: 'damar', damar: 'damar', organlar: 'organ', organ: 'organ', diskler: 'bag' }[m[2]] || 'bag'));
      if (/^(hasta (egitimi )?modu(nu)? kapat|hasta ekranini kapat)$/.test(f)) return hastaKapat();
      m = f.match(/^(?:hasta (?:egitimi )?modu|hastaya anlat|hastaya goster|hasta egitimi)\s*:?\s*(.+)$|^(.+?) (?:hastaya anlat|hastaya goster|hasta modunda goster)$/);
      if (m) { const q = m[1] || m[2]; const h = HASTA.find(x => x.k.test(q)); if (h) return later(() => hastaModu(h)); return `🧑‍⚕️ “${q}” için hasta anlatımı hazır değil. Hazır olanlar: ${HASTA.map(x => x.ad).join(', ')}.`; }
      if (/^(hasta (egitimi )?konulari|hasta modu listesi)$/.test(f)) return '🧑‍⚕️ Hasta eğitimi konuları: ' + HASTA.map(x => x.ad).join(', ') + '\nÖrnek: “hasta modu: bel fıtığı”.';
      if (/^(goruntuyu|mr i|mri|rontgeni|filmi) (yan yana|anatominin yaninda|modelin yaninda) (goster|ac)$|^yan yana (goster|karsilastir)$/.test(f)) return later(async () => { await ac(); return yanYana(true); });
      if (/^(goruntuyu|mr goruntusunu|rontgeni) (kapat|gizle)$/.test(f)) return yanYana(false);
      m = f.match(/^kesit (?:bu hizada|burada|bu seviyede|(.+?) (?:hizasinda|seviyesinde|hizasindan))$/); if (m) return later(() => kesit(m[1] ? SEV(m[1]) : null));
      if (f.length < 90 && !/\b(video|film|youtube|sarki|muzik|izle|bolum|sezon|dizisi)\b/.test(f)) { const k = hareketBul(f); if (k && /(fleks|ekst|abduks|adduks|rotasyon|rot\b|dorsi|plantar|eversiyon|inversiyon|elevasyon|retraksiyon|protraksiyon|depresyon|hangi kas|calis|hareket)/.test(f)) return later(() => hareket(k, /\bsol\b/.test(f) ? 'L' : 'R')); }
    } catch (e) { return '⚠ Anatomi pro: ' + e.message; }
    return _lc(t0);
  };
  function later(fn) { const k = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); window.jarvisGec?.bas?.(k); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(k); bubble('ai', '⚠ ' + e.message); } }, 0); return '🦴 Anatomi hazırlanıyor…'; }
  window.jarvisAnatomiPro = { HAREKET, HASTA, hareketBul, soy, geri, hastaModu, hastaKapat, yanYana, kesit };
})();
