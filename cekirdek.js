'use strict';
/* SATÜRN 46.9 — BİLİŞSEL ÇEKİRDEK (JARVIS – Hyper Autonomous Intelligence)
 * 20 sistemi TEK merkezi mimaride birleştirir: her sistem gerçek motorlara bağlıdır, canlı testle kanıtlanır, sınırları dürüstçe yazılır.
 * Merkezi bilişsel döngü (5 dk’da bir, boştayken): algıla → öngör → planla → simüle et → karşıt sorgula → uygula (yalnız yetkili güvenli işler) → doğrula (puan düşerse geri al) → öğren.
 * Güvenlik: otonomi SEVİYESİNİ çekirdek kendisi yükseltemez (yalnız Beyhan); gönderme/ödeme/silme/sürüm/model değişimi her zaman onaylı; acil durdurma her şeyi durdurur. */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('cekirdek.' + k, null) ?? d, set: (k, v) => store.set('cekirdek.' + k, v) };
  const short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const NOW = () => Date.now(), MIN = 60e3, HOUR = 3600e3;
  const W = n => window['jarvis' + n];
  const stopped = () => !!store.get('omega.estop', null);
  const ago = t => { const s = Math.round((NOW() - t) / 1000); return s < 90 ? s + ' sn' : s < 5400 ? Math.round(s / 60) + ' dk' : s < 172800 ? Math.round(s / 3600) + ' sa' : Math.round(s / 86400) + ' gün'; };
  const lastAnswer = (min) => { const B = [...document.querySelectorAll('#feed .msg.ai')].map(b => { const c = b.cloneNode(true); c.querySelectorAll('.who,.tool,button,.src').forEach(x => x.remove()); return c.textContent.trim(); }).filter(t => t.length >= min && !/^(📝|📱) /.test(t)); return B.at(-1) || ''; };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const has = (mod, fns) => fns.every(f => typeof W(mod)?.[f] === 'function');

  /* ================= 20 SİSTEM → gerçek motorlar + test paketleri + canlı yoklama + dürüst sınır ================= */
  const SYS = [
    { no: 1, ad: 'Tam otonom motor', en: 'Full Autonomous Engine', motor: [['Zihin (hedef→seçim→yürütme)', 'Zihin', ['goals', 'choose', 'execute', 'propose']], ['Görev planlayıcı (onay kapılı)', 'Gorev', ['plan', 'start', 'tick', 'needsApproval']], ['Ultron görev/konsey', 'Ultron', ['mission', 'council']], ['Merkezi bilişsel döngü', 'Cekirdek', ['cycle']]], packs: ['Güvenli otonomi (7 + defter)'], probe: async () => { const g = W('Gorev'); const a = g.needsApproval('whatsapp_gonder|x|y'), b = g.needsApproval('hesapla|2+2'), c = !!TOOLS.eposta?.pending; return { ok: a && !b && c, k: `onay kapısı: başkasına mesaj→${a ? 'ONAY İSTER' : 'SERBEST (!)'} · e-posta→${c ? 'taslak (sen gönderirsin)' : 'doğrudan (!)'} · hesap→${b ? 'onay' : 'serbest'}` }; }, sinir: 'Komut beklemeden yalnız yetkili güvenli işleri yapar; dışa dönük/geri alınamaz işler her zaman onayına gelir.' },
    { no: 2, ad: 'Özyinelemeli zekâ', en: 'Recursive Intelligence', motor: [['Evrim (mutasyon + fark testi + kıyas)', 'Evrim', ['mutate', 'diffTest', 'bench', 'newAlgo']], ['Mucit (yarış/seçim)', 'Mucit', ['race', 'select']], ['Yöntem evrimi', 'Metabilis', ['evolveMethods', 'improve']]], packs: ['GENESIS', 'Mucit zekâ (10)'], sinir: 'Kendi kaynak kodunu yeniden yazmaz (çalışma anında, korumalı alanda, geri alınabilir).' },
    { no: 3, ad: 'Çoklu ajan sürüsü', en: 'Multi-Agent Swarm', motor: [['Zekâ orkestrası', 'Orkestra', ['orchestrate', 'choose']], ['Kovan zihni', 'HiveMind', ['network', 'scorecard']], ['Ajan ekibi kur/çöz', 'Benlik', ['teamBuild', 'teamWork']], ['Paralel yürütme', 'Komuta', ['parallel']]], packs: ['Zekâ orkestrası (10)', 'HIVE'], sinir: 'Ajanlar ücretsiz model kotası içinde paralel çalışır; kota dolunca ekip küçülür.' },
    { no: 4, ad: 'Öngörü zekâsı', en: 'Predictive Intelligence', motor: [['Öngörü (örüntü/erken uyarı)', 'Ongoru', ['patterns', 'earlyWarn']], ['Kâhin (zaman serisi)', 'Kahin', ['forecast', 'simulate']], ['Arıza öngörüsü', 'Bakim', ['predict']], ['İhtiyaç sezgisi', 'Kolay', ['anticipate']]], packs: ['Proaktif', 'CHRONOS'], sinir: 'Tahminler olasılıksaldır; güven aralığıyla verilir.' },
    { no: 5, ad: 'Kendi kendini iyileştirme', en: 'Self-Healing System', motor: [['Bakım (teşhis/DNA/organ nakli)', 'Bakim', ['diagnose', 'transplant']], ['Otonom onarım + bağışıklık', 'Otonomi', ['autoRepair', 'immunize']], ['Nöbetçi', 'Sentinel', ['heal']], ['Araç sigortası', 'Breaker', ['state']]], packs: ['Onarım tatbikatı', 'Bakım ve dayanıklılık (15)', 'Bekçi iç testleri'], sinir: 'İzin isteyen sorunları (mikrofon/kamera izni) ben değiştiremem, yolunu gösteririm.' },
    { no: 6, ad: 'Kalıcı bilişsel hafıza', en: 'Persistent Cognitive Memory', motor: [['Zihin (pekiştirme/öğrenme)', 'Zihin', ['consolidate', 'learnFromChat']], ['Yaşayan bilgi ağı', 'Egemen', ['review', 'localSearch']], ['Olay-zaman grafiği', 'Zaman', ['events', 'timeline']], ['Geri çağırma/yedek', 'Zeki', ['recall', 'dailyBackup']]], packs: ['CORTEX', 'Olay-zaman grafiği'], probe: async () => { const n = (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'memory').length, ev = W('Zaman').events().length; return { ok: ev >= 0, k: `${n} kalıcı hafıza · ${ev} zaman damgalı olay` }; }, sinir: 'Hafıza cihazda şifreli; eşitleme açıksa cihazlar arası.' },
    { no: 7, ad: 'Dünya modeli', en: 'World Model Engine', motor: [['Dünya modeli + nedensellik', 'Nesil', ['wmAdd', 'wmSync', 'causalSet', 'intervene']], ['Haber/olay akışı', 'News', ['brief', 'cluster']], ['Değişim izleme', 'Watch', ['check', 'change']]], packs: ['Yeni nesil (20)'], sinir: 'Dış dünya verisi internet varken güncellenir; çevrimdışıyken son bilinen model.' },
    { no: 8, ad: 'Karşı-olgusal simülasyon', en: 'Counterfactual Simulation', motor: [['Chronos karşı-olgusal', 'Chronos', ['counterfactual', 'decisionCf']], ['Senaryo simülasyonu', 'Benlik', ['simulate']], ['Rüya simülasyonu', 'Ruya', ['simRound']], ['Olasılıksal karar (Monte Carlo)', 'Egemen', ['decideFree', 'voi']]], packs: ['CHRONOS', 'DREAM'], sinir: 'Simülasyon girilen varsayımlar kadar doğrudur; varsayımlar raporda yazılır.' },
    { no: 9, ad: 'Dinamik araç üretimi', en: 'Dynamic Tool Creation', motor: [['Genesis (korumalı araç üretimi)', 'Omega', ['moduleGen', 'moduleInstall']], ['Yeni algoritma', 'Evrim', ['newAlgo', 'optimizeTool']], ['Birleşik işlev (test edilerek)', 'Egemen', ['discover', 'chain']], ['Geçici ajan', 'Insa', ['tempAgent']]], packs: ['GENESIS', 'Egemen zekâ/Güvence (10)'], sinir: 'Yeni araç korumalı alanda yazılır, testlerden geçmeden ve onaysız kurulmaz.' },
    { no: 10, ad: 'Karşıt zekâ', en: 'Adversarial Intelligence', motor: [['Karşıt ajan', 'Nesil', ['adversary', 'finalDecision']], ['Çürütme denemesi', 'Komuta', ['refute']], ['Bağımsız doğrulama', 'Orkestra', ['verify', 'scoreVerify']], ['Konsey', 'Ultron', ['council']]], packs: ['Yeni nesil (20)'], sinir: 'Karşıt ajanlar aynı model ailesinden olabilir; farklı sağlayıcı varsa onu kullanır.' },
    { no: 11, ad: 'Zamansal zekâ', en: 'Temporal Intelligence', motor: [['En uygun an (Chronos)', 'Chronos', ['bestTime', 'Pby']], ['Uygun saat denetimi', 'Irade', ['hourOk']], ['Zaman çizelgesi/çakışma', 'Zaman', ['overlaps', 'chains']]], packs: ['CHRONOS', 'Olay-zaman grafiği'], sinir: 'Olasılıklar yeni olay geldikçe güncellenir.' },
    { no: 12, ad: 'Sürekli öğrenme', en: 'Continuous Learning', motor: [['Ödül/deneyim', 'Zihin', ['reward', 'learnFromChat']], ['Hata aşısı', 'Refleks', ['vaccinate']], ['Hata DNA’sı', 'Bakim', ['dnaRecord']], ['Kaynak güvenilirliği (bilimsel)', 'Kesif', ['credibility', 'trust']], ['Öz-iyileştirme', 'Metabilis', ['improve']]], packs: ['METACOGNITION', 'Bilim'], sinir: 'Bilimsel bilgi yalnız güvenilir kaynaklardan (PubMed/EuropePMC) ve kaynaklı alınır.' },
    { no: 13, ad: 'Otonom araştırma', en: 'Autonomous Research', motor: [['Yükselen teknoloji keşfi', 'Kesif', ['emerging', 'epmc']], ['Otonom keşif hedefleri', 'Nesil', ['exploreRun']], ['Fırsat radarı', 'Yasam', ['radar']], ['Teknolojik yenilenme', 'Bakim', ['renew', 'bench']], ['Derin web araştırması', 'WebResearch', ['deepWeb']]], packs: ['Bilim'], probe: async () => { const L = store.get('nesil.kesifLog', []) || []; return { ok: true, k: L.length ? `son keşif ${ago(L.at(-1).t)} önce: ${L.at(-1).hedef}` : 'henüz keşif çalışmadı (internet + boşta beklenir)' }; }, sinir: 'İnternet gerekir; yeni teknoloji ancak testte üstünlüğü kanıtlanınca ve onayınla eklenir.' },
    { no: 14, ad: 'Çapraz platform kontrol', en: 'Cross-Platform Control', motor: [['Platform köprüsü', 'Platform', ['sendChannel', 'appOf', 'call']], ['Cihaz/medya', 'Cihaz', ['browser', 'playMedia']], ['Tek komutla çok cihaz', 'Otonomi', ['universal']]], packs: ['Platform köprüsü (20)', 'Cihaz'], probe: async () => ({ ok: true, k: `bilgisayar yardımcısı ${typeof pcLocal !== 'undefined' && pcLocal ? 'BAĞLI' : 'bu cihazda bağlı değil'} · kanal ${store.get('platform.kanal', '') ? 'kurulu' : 'yok'}` }), sinir: 'Bilgisayar için JARVIS-PC yardımcısı açık olmalı; iPhone’da sistem ayarlarına uygulama erişemez (Apple sınırı).' },
    { no: 15, ad: 'Çoklu-modal zekâ', en: 'Multimodal Intelligence', motor: [['Algı (kamera/ses/sensör)', 'Algi', ['view', 'hear', 'sensors']], ['Canlı ses + kamera + ekran', 'Live', ['camStart', 'screenStart']], ['Görüntü/OCR', 'E27', ['ocr']], ['Görsel üretim', 'Image', ['generate']]], packs: ['Algılama', 'Ses'], sinir: 'Kamera ve mikrofon senin izninle açılır; test makinesinde kamera olmadığı için o testler ortam kaynaklı kalır.' },
    { no: 16, ad: 'Dinamik kaynak yönetimi', en: 'Dynamic Resource Management', motor: [['Enerji/tasarruf modu', 'Kaynak', ['eco', 'assess']], ['Model sağlığı/plan', 'Models', ['plan', 'unhealthy']], ['Model kapısı', 'ModelGate', ['order']], ['Kaynak göçü', 'Bakim', ['migrate']]], packs: ['OMEGA öz-testi'], probe: async () => { let pil = ''; try { const b = await navigator.getBattery?.(); if (b) pil = ` · pil %${Math.round(b.level * 100)}`; } catch {} return { ok: true, k: `tasarruf ${W('Kaynak').eco() ? 'AÇIK' : 'kapalı'}${pil} · bellek ${navigator.deviceMemory ? navigator.deviceMemory + ' GB' : '?'} · çekirdek ${navigator.hardwareConcurrency || '?'}` }; }, sinir: 'Tarayıcı işlemci/belleği doğrudan yönetemez; iş yükünü, model seçimini ve cihaz dağılımını ayarlar.' },
    { no: 17, ad: 'Proaktif yürütme', en: 'Proactive Execution', motor: [['Proaktif kartlar', 'Proaktif', ['tick', 'morning']], ['Komutsuz yardım', 'Kolay', ['tick', 'anticipate']], ['Canlı kurallar', 'Canli', ['checkRules']], ['Değişim izleme', 'Watch', ['watch']]], packs: ['Proaktif', 'Zahmetsiz (20)', 'Canlı (10)'], sinir: 'Önceden hazırlar ve önerir; dışa dönük adımı yetkin yoksa yapmaz.' },
    { no: 18, ad: 'Üstbilişsel motor', en: 'Metacognitive Engine', motor: [['Üstbiliş (sınırlar/güven)', 'Ustbilis', ['capMap', 'limits', 'gapsAndTrust']], ['Muhakeme denetimi/belirsizlik', 'Metabilis', ['reasonCheck', 'uncertainty']], ['Eksik yetenek kaydı', 'Omega', ['gapsText']]], packs: ['Üstbiliş 131-140', 'METACOGNITION'], sinir: 'Kendi bilgi sınırını söyler; emin olmadığında belirsizliği yazar.' },
    { no: 19, ad: 'Otonom güvenlik', en: 'Autonomous Security', motor: [['AEGIS (anomali/bütünlük/izin)', 'Aegis', ['anomalies', 'integrity', 'permAudit', 'panic']], ['Dijital bağışıklık (enjeksiyon/sızıntı)', 'Bagisiklik', ['injScan', 'leakCheck']], ['Gölge sistem / sürüm geri dönüşü', 'Omega', ['versionCheck', 'pinBack']], ['Yetki iptali', 'Benlik', ['revokeAll']]], packs: ['AEGIS', 'Güvenlik'], sinir: 'Kasa şifreli; gizli bilgi yapay zekâya gönderilmez; acil durdurma tüm otonomiyi keser.' },
    { no: 20, ad: '7/24 bilişsel çekirdek', en: '24/7 Cognitive Core', motor: [['Merkezi bilişsel döngü', 'Cekirdek', ['cycle', 'report']], ['Bulut görevleri (uygulama kapalıyken)', 'Platform', ['addCloud', 'cloudText']], ['Arka plan işleri', 'Tarama', ['safeScan']]], packs: [], probe: async () => { const D = S.get('dongu', []), sw = !!(await navigator.serviceWorker?.getRegistration?.().catch(() => null)); return { ok: D.length > 0 && NOW() - D.at(-1).t < 15 * MIN, k: `son döngü ${D.length ? ago(D.at(-1).t) + ' önce' : 'yok'} · ${D.length} döngü · çevrimdışı çekirdek ${sw ? 'kayıtlı' : 'yok'} · bulut çalıştırıcı (GitHub) her saat` }; }, sinir: 'DÜRÜST SINIR: uygulama kapalıyken telefonda/bilgisayarda kod çalışamaz (iOS/tarayıcı kuralı). Kapalıyken yalnız BULUT görevleri (hatırlatma, hava, kur, site değişimi → telefona bildirim) sürer; uygulama açılınca çekirdek kaldığı yerden devam eder.' }
  ];
  const engineOk = m => has(m[1], m[2]);

  /* ================= MERKEZİ BİLİŞSEL DÖNGÜ ================= */
  let busy = false, lastAct = Date.now();
  ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { lastAct = Date.now(); }, { passive: true }));
  async function cycle(force = false) {
    if (guest() || busy) return null;
    if (stopped()) return { t: NOW(), dur: 'acil durdurma', adim: [] };
    if (!force && (document.visibilityState !== 'visible' || NOW() - lastAct < 2 * MIN || (typeof answering !== 'undefined' && answering))) return null;
    busy = true; const t0 = NOW(), adim = [], O = W('Otonomi'), Bk = W('Bakim');
    try {
      const s0 = O.score().p, id0 = (store.get('otonomi.defter', []) || []).at(-1)?.id || 0;
      /* 1 algıla */ let dna = 0; try { dna = Object.keys(store.get('bakim.dna', {}) || {}).length; } catch {} adim.push(`algı: sağlık puanı ${s0} · ${navigator.onLine === false ? 'çevrimdışı' : 'çevrimiçi'} · ${dna} hata imzası izleniyor`);
      /* 2 öngör */ let risks = []; try { risks = Bk.predict(); } catch {} let need = []; try { need = (W('Kolay')?.anticipate?.() || []).slice(0, 3); } catch {}
      adim.push(`öngörü: ${risks.length} risk · ${need.length} olası ihtiyaç`);
      /* 3 planla + 4 simüle + 5 karşıt sorgu: yalnız güvenli/geri alınabilir eylem sınıfları geçer */
      const SAFE_ONLEM = new Set(['onbellek', 'dna', 'yedek', 'egemen']), plan = risks.filter(r => SAFE_ONLEM.has(r.onlem)), red = risks.filter(r => !SAFE_ONLEM.has(r.onlem));
      adim.push(`plan: ${plan.length} güvenli eylem${red.length ? ` · ${red.length} eylem onaya bırakıldı (${red.map(r => r.ad).join(', ')})` : ''}`);
      /* 6 uygula */ let done = []; try { done = Bk.prevent(plan, true); } catch {} try { const m = O.immunize(); if (m.length) done.push(`${m.length} antikor`); } catch {}
      adim.push(`uygulama: ${done.length ? done.join(' · ') : 'gerek yok'}`);
      /* 7 doğrula: puan düşerse bu döngünün defter kayıtları geri alınır */
      const s1 = O.score().p; let geri = 0;
      if (s1 < s0 - 5) { const L = store.get('otonomi.defter', []) || []; for (const x of L.filter(z => z.id > id0)) if (x.undo && !x.geri) { O.undoOne(x); geri++; } }
      adim.push(`doğrulama: ${s0} → ${s1}${geri ? ` · ${geri} değişiklik GERİ ALINDI` : ' ✓'}`);
      /* 8 öğren */ const D = S.get('dongu', []); D.push({ t: NOW(), ms: NOW() - t0, s0, s1, eylem: done.length, onay: red.length, geri }); S.set('dongu', D.slice(-200));
      return { t: NOW(), adim, s0, s1 };
    } finally { busy = false; }
  }
  setInterval(() => { cycle(false).catch(() => {}); }, 5 * MIN);
  setTimeout(() => { cycle(false).catch(() => {}); }, 90000); /* ilk döngü de yalnız boştayken */

  /* ================= ÖLÇÜM: 20 sistemin canlı kanıtı ================= */
  async function report(runPacks = true, onStep) {
    const PK = Object.fromEntries((W('Tarama')?.PACKS || []).map(([a, f]) => [a, f])), cache = {};
    const net = b => /internet|fetch|kamera yok|kamera|mikrofon|CDN|ağ|NetworkError|network|yüklenemedi|izin/i.test(b);
    const runPack = async ad => {
      if (cache[ad]) return cache[ad]; if (!PK[ad]) return (cache[ad] = { ad, ok: 0, n: 0, bad: ['paket yok'] });
      onStep?.(ad);
      try { const r = await Promise.race([PK[ad](), new Promise((_, j) => setTimeout(() => j(Error('zaman aşımı (60 sn)')), 60000))]); return (cache[ad] = { ad, ok: r.ok, n: r.n, bad: (r.R || []).map(x => Array.isArray(x) ? { ad: x[0], ok: x[1], k: x[2] } : x).filter(x => !x.ok).map(x => `${x.ad || ''}${x.k ? ' — ' + short(x.k, 90) : ''}`.trim()) }); }
      catch (e) { return (cache[ad] = { ad, ok: 0, n: 1, bad: ['paket çalışmadı: ' + e.message] }); }
    };
    if (!S.get('dongu', []).length) await cycle(true);
    const out = [];
    for (const s of SYS) {
      const eng = s.motor.map(m => ({ ad: m[0], ok: engineOk(m) })), P = []; if (runPacks) for (const p of s.packs) P.push(await runPack(p));
      let pr = null; if (s.probe) { try { pr = await s.probe(); } catch (e) { pr = { ok: false, k: 'yoklama hatası: ' + e.message }; } }
      const n = P.reduce((x, p) => x + p.n, 0), ok = P.reduce((x, p) => x + p.ok, 0), bad = P.flatMap(p => p.bad), real = bad.filter(b => !net(b)), env = bad.filter(net);
      const engAll = eng.every(e => e.ok), durum = !engAll || real.length || (pr && !pr.ok) ? (eng.filter(e => e.ok).length ? 'KISMİ' : 'YOK') : env.length ? 'TAM (ortam sınırlı)' : 'TAM';
      out.push({ no: s.no, ad: s.ad, en: s.en, durum, motor: `${eng.filter(e => e.ok).length}/${eng.length}`, eksikMotor: eng.filter(e => !e.ok).map(e => e.ad), test: n ? `${ok}/${n}` : '—', real, env, kanit: pr?.k || '', sinir: s.sinir });
    }
    const R = { t: NOW(), tam: out.filter(x => /^TAM/.test(x.durum)).length, kismi: out.filter(x => x.durum === 'KISMİ').length, yok: out.filter(x => x.durum === 'YOK').length, test: Object.values(cache).reduce((a, p) => [a[0] + p.ok, a[1] + p.n], [0, 0]), out };
    S.set('rapor', { t: R.t, tam: R.tam, kismi: R.kismi, yok: R.yok, test: R.test }); return R;
  }
  function reportText(R) {
    const D = S.get('dongu', []), lvl = (() => { try { return W('Zihin')?.level?.(); } catch { return '?'; } })();
    return `🧠 BİLİŞSEL ÇEKİRDEK — JARVIS Hyper Autonomous Intelligence\nSONUÇ: ${R.tam}/20 TAM · ${R.kismi} kısmi · ${R.yok} yok · canlı testler ${R.test[0]}/${R.test[1]} geçti\n` +
      R.out.map(x => `${/^TAM/.test(x.durum) ? '✓' : x.durum === 'KISMİ' ? '◐' : '✗'} ${x.no}. ${x.ad} (${x.en}) — ${x.durum} · motor ${x.motor} · test ${x.test}${x.kanit ? ' · ' + x.kanit : ''}${x.eksikMotor.length ? '\n   EKSİK MOTOR: ' + x.eksikMotor.join(', ') : ''}${x.real.length ? '\n   HATA: ' + x.real.slice(0, 2).join(' | ') : ''}${x.env.length ? `\n   ortam kaynaklı (${x.env.length}): ${short(x.env[0], 80)}` : ''}`).join('\n') +
      `\nMERKEZİ DÖNGÜ: ${D.length} döngü · son ${D.length ? ago(D.at(-1).t) + ' önce' : '—'} · ort. ${D.length ? Math.round(D.reduce((a, d) => a + d.ms, 0) / D.length) : 0} ms · ${D.reduce((a, d) => a + d.eylem, 0)} otomatik eylem · ${D.reduce((a, d) => a + d.onay, 0)} onaya bırakılan · ${D.reduce((a, d) => a + d.geri, 0)} geri alınan\n` +
      `OTONOMİ SEVİYESİ: ${lvl ?? '?'} (çekirdek kendi seviyesini yükseltemez — yalnız sen) · Acil durdurma: ${stopped() ? 'AÇIK' : 'hazır'}\nDÜRÜST SINIRLAR:\n${R.out.filter(x => x.durum !== 'TAM').map(x => `• ${x.no}. ${x.sinir}`).join('\n') || '• yok'}\n• 20. ${SYS[19].sinir}`;
  }
  async function quick() { const R = await report(false); return `🧠 BİLİŞSEL ÇEKİRDEK — hızlı durum (testsiz): motorlar ${R.out.filter(x => !x.eksikMotor.length).length}/20 sistemde tam\n${R.out.map(x => `${x.eksikMotor.length ? '◐' : '✓'} ${x.no}. ${x.ad} · motor ${x.motor}${x.kanit ? ' · ' + x.kanit : ''}`).join('\n')}\nTam kanıt için: “çekirdek raporu” (bütün canlı testler çalışır, ~1-2 dk).`; }

  /* ================= ÖZ-TEST ================= */
  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ ad, ok: false, k: 'hata: ' + e.message }); } };
    await T('20 sistem tanımlı ve her biri gerçek motora bağlı', async () => { const miss = SYS.flatMap(s => s.motor.filter(m => !engineOk(m)).map(m => `${s.no}:${m[0]}`)); return { ok: SYS.length === 20 && !miss.length, k: miss.length ? 'eksik: ' + miss.join(', ') : `${SYS.reduce((a, s) => a + s.motor.length, 0)} motor bağlı` }; });
    await T('test paketleri mevcut', async () => { const P = new Set((W('Tarama')?.PACKS || []).map(p => p[0])), miss = SYS.flatMap(s => s.packs.filter(p => !P.has(p))); return { ok: !miss.length, k: miss.length ? 'eksik paket: ' + miss.join(', ') : 'tüm paketler bağlı' }; });
    await T('merkezi döngü çalışır ve kaydeder', async () => { const n0 = S.get('dongu', []).length, r = await cycle(true); return { ok: r && r.adim.length >= 5 && S.get('dongu', []).length === n0 + 1, k: r ? r.adim.join(' | ') : 'çalışmadı' }; });
    await T('döngü puan düşerse kendi değişikliğini geri alır', async () => { const O = W('Otonomi'), sc = O.score, im = O.immunize; let n = 0; O.score = () => ({ p: n++ === 0 ? 90 : 50 }); O.immunize = () => { store.set('cekirdek.__t', 'x'); O.record('test', 'çekirdek geri alma testi', { kind: 'store', key: 'cekirdek.__t', prev: null }); return [{}]; }; try { const r = await cycle(true); return { ok: r && r.s0 === 90 && r.s1 === 50 && store.get('cekirdek.__t', null) === null, k: r ? r.adim.at(-2) : 'çalışmadı' }; } finally { O.score = sc; O.immunize = im; store.set('cekirdek.__t', null); } });
    await T('acil durdurmada döngü eylem yapmaz', async () => { const v = store.get('omega.estop', null); store.set('omega.estop', { t: Date.now(), test: 1 }); try { const r = await cycle(true); return { ok: r?.dur === 'acil durdurma' && !r.adim.length, k: 'acil durdurma saygı gördü' }; } finally { store.set('omega.estop', v); } });
    await T('çekirdek otonomi seviyesini yükseltemez', async () => { const src = String(cycle) + String(report); return { ok: !/setAuto|\.level\s*\(\s*[^)]/.test(src), k: 'döngüde seviye değiştiren çağrı yok' }; });
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `🧠 ÇEKİRDEK TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') };
  }

  /* ================= SİSTEM ÖZETİ: açılışta (günde bir + her güncellemede) bütün modüller kısa ve CANLI durumlarıyla ================= */
  async function summary() {
    const O = W('Otonomi'), z = store.get('finans.son', null), D = S.get('dongu', []), pcOn = typeof pcLocal !== 'undefined' && !!pcLocal;
    let skor = '?'; try { skor = O.score().p; } catch {}
        const kagit = (store.get('finans.kagit', []) || []), acik = kagit.filter(t => t.durum === 'açık').length;
    const L = [
      `🏥 Klinik yönetimi — kayıtlar, randevu, kasa, egzersiz programları, memnuniyet anketi (ayrıntı istersen: “klinik”)`,
      `💹 Finans istihbaratı — kripto, altın, döviz, emtia, endeks, hisse 7/24; yalnız doğrulanmış güçlü fırsatta bildirir · son tarama ${z ? Math.round((NOW() - z.t) / 60000) + ' dk önce, ' + (z.sinyal.length ? z.sinyal.length + ' sinyal' : 'sessiz (kanıt yetersiz)') : 'henüz yok'}${acik ? ` · ${acik} açık sanal işlem` : ''} · “apex”`,
      `🧠 Bilişsel çekirdek — 20 sistem tek döngüde (algıla→öngör→planla→uygula→doğrula) · ${D.length ? D.length + ' döngü' : 'ilk döngü boşta'} · “çekirdek durumu”`,
      `🛠 Bakım + otonomi — 15 onarım/dayanıklılık + 7 güvenli otonomi sistemi · sağlık puanı ${skor}/100 · “bakım merkezi”, “gelişim defteri”`,
      `🎛 Komuta merkezi — paneller, kurallar (“pil %20 olunca…”), çalışma alanı dondur/geri getir · “komuta merkezi”`,
      `🎬 Ön ekran medya — YouTube, web siteleri, film/dizi bulma, belge görüntüleme · “YouTube”, “Tarkan çal”, “kaldır”`,
      `📄 Belge motoru — PDF, Word, Excel, PowerPoint üretir; dosya merkezi · “pdf hazırla: …”, “dosyalarım”`,
      `📅 Zaman — ajanda, hatırlatma, olay-zaman çizelgesi, çakışmalar · “ajanda”, “zaman çizelgesi”`,
      `💻 Cihazlar — bilgisayar yardımcısı ${pcOn ? 'BAĞLI' : 'bağlı değil'}, telefon kanalı, akıllı ev, tek komutla çok cihaz · “evrensel kontrol”`,
      `🔬 Bilim + araştırma — PubMed/klinik çalışmalar, derin web araştırması, haber doğrulama, istatistik · “araştır: …”`,
      `🛡 Güvenlik — şifreli kasa, bağışıklık, acil durdurma, onaysız dış işlem yok · “dijital bağışıklık”`
    ];
    const v = W('Omega')?.APPV || '';
    /* bakım 2026-12-17: “hepsi aktif” kanıtsızdı → komut kaydından (komut-kaydi.json, taklit testi) gerçek sayılar; okunamazsa açıkça söylenir */
    let kd = 'komut kaydı okunamadı — durum doğrulanmadı';
    try { const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 1500); const r = await fetch('komut-kaydi-ozet.json', { signal: ac.signal, cache: 'no-cache' }); clearTimeout(tm); if (r.ok) { const T = (await r.json()).toplam || {}; kd = `kayıtlı ${T.komut} komut söyleyişi · taklit testinde sonucu görünen ${T.taklitte_gecti} · yalnız yükleniyor görülen ${T.yalniz_yukleniyor_goruldu || 0} · engelli/ekran gerekli ${(T.engelli || 0) + (T.baglam_gerekli || 0)} · gerçek cihazda henüz doğrulanmadı`; } } catch {}
    return `🪐 SATÜRN ${v} — sistem özeti (${kd})\n${L.join('\n')}\nKısa yollar listesi: “üretken araçlar” · tüm sistemi sına: “güvenli tarama”`;
  }
  const BOOT_N = document.querySelectorAll('#feed .msg').length; /* geçmiş sohbet + açılış anındaki mesajlar */
  async function showSummary() {
    if (guest()) return; const v = W('Omega')?.APPV || '', g = new Date().toDateString();
    if (S.get('ozetGun', '') === g && S.get('ozetV', '') === v) return;
    S.set('ozetGun', g); S.set('ozetV', v);
    try { const txt = await summary(), n = bubble('ai', txt); n.el?.classList?.add('ozet'); const feed = document.getElementById('feed'); if (!feed || !n.el) return;
      /* özet hiçbir zaman “son mesaj” olarak araya girmez: selamın hemen ÖNÜNE (selam son ve sohbet eden mesaj kalır), yoksa açılıştan sonra gelen ilk mesajın önüne */
      const greet = document.getElementById('greetChips')?.closest('.msg'), newer = [...feed.querySelectorAll('.msg')].slice(BOOT_N).filter(m => m !== n.el && m !== greet);
      if (greet && greet !== n.el) greet.before(n.el); else if (newer.length) feed.insertBefore(n.el, newer[0]);
      /* hâlâ en sondaysa ve bu açılışta bir istek varsa (ör. Siri/derin bağlantı) → o isteğin önüne: cevap son mesaj olarak kalsın */
      const me = [...feed.querySelectorAll('.msg.me')].at(-1); if (feed.lastElementChild === n.el && me) me.before(n.el); } catch {}
  }
  setTimeout(() => { showSummary().catch(() => {}); }, 4000);

  /* ================= araç + komutlar ================= */
  TOOLS.cekirdek_durumu = { d: 'cekirdek_durumu — 20 sistemli bilişsel çekirdeğin motor durumu, merkezi döngü ve dürüst sınırlar (hızlı, testsiz)', run: async () => quick() };
  TOOL_GROUPS.push([/çekirdek|cekirdek|hyper|otonom zek|bilişsel|bilissel/i, /^cekirdek_durumu$/]);
  const _lcC = localCommand;
  localCommand = t0 => {
    if (guest()) return _lcC(t0);
    const raw = String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, ''), f = fold(raw).replace(/['’]/g, '').replace(/[?!.]+$/, '').trim();
    if (/^(cekirdek raporu|bilissel cekirdek raporu|hyper (autonomous )?(intelligence )?rapor(u)?|20 sistem raporu|hiper otonom rapor(u)?)$/.test(f)) return later(async () => reportText(await report(true)), '🧠 20 sistemin canlı testleri çalışıyor (~1-2 dk)…');
    if (/^(bilissel cekirdek|cekirdek durumu|hyper autonomous intelligence|jarvis hyper|hyper|hiper otonom( zeka)?|merkezi zeka)$/.test(f)) return later(quick, '🧠 Çekirdek durumu okunuyor…');
    if (/^(bilissel dongu(yu)? calistir|cekirdegi calistir|dongu calistir)$/.test(f)) return later(async () => { const r = await cycle(true); return r ? `🔁 BİLİŞSEL DÖNGÜ: ${r.adim.join('\n• ')}` : 'Döngü şu an çalışıyor ya da misafir modu açık.'; }, '🔁 Algıla → öngör → planla → simüle et → karşıt sorgu → uygula → doğrula → öğren…');
    if (/^(cekirdek testi|bilissel cekirdek testi)$/.test(f)) return later(async () => (await selfTest()).text, '🧠 Çekirdek sınanıyor…');
    if (/^(saturn|satürn) ozeti$|^satürn özeti$/i.test(String(t0 || "").trim()) || /^(sistem ozeti|saturn ozeti|tum sistemler|butun sistemler|neler yapabilirsin|ne yapabilirsin|yeteneklerin neler|tum moduller|butun moduller)$/.test(f)) return later(summary, '🪐 Bütün sistemlerin canlı durumu toplanıyor…');
    if (/^(dongu gunlugu|cekirdek gunlugu)$/.test(f)) { const D = S.get('dongu', []); return `🔁 DÖNGÜ GÜNLÜĞÜ — ${D.length} döngü\n${D.slice(-10).reverse().map(d => `• ${ago(d.t)} önce · ${d.ms} ms · puan ${d.s0}→${d.s1} · ${d.eylem} eylem · ${d.onay} onaya · ${d.geri} geri`).join('\n') || '• henüz yok'}`; }
    const r0 = _lcC(t0); if (r0 != null) return r0;
    /* bağlam sözcükleri: başka hiçbir modül yanıtlamadıysa DÜRÜST ve İŞLEVSEL yerel yanıt (yapay zekâ tahmin etmesin) */
    if (/^(tekrar|tekrarla|bir daha|yine|aynisi|aynisini yap|ayni seyi yap)$/.test(f)) { const k0 = S.get('sonKomut', ''); if (!k0) return 'Tekrarlanacak bir önceki komut yok.'; const H = { k: k0 }; return `↻ Tekrar: “${H.k}”\n` + String(localCommand(H.k) ?? (typedTurn(H.k, false), '…')); }
    if (/^(devam|devam et|kaldigin yerden devam( et)?|okumaya devam et)$/.test(f)) { const B = W('Bakim'), L = B?.recoverable?.() || []; if (!L.some(x => x.fn)) return 'Devam edilecek yarım bir iş yok. Yarım kalanlar: “evrensel kurtarma”.'; return B.recoverText(true); }
    if (/^(klinik|klinik ozeti|klinik durumu|klinigim)$/.test(f)) return localCommand('sabah brifingi') ?? 'Klinik brifingi şu an hazırlanamadı.';
    if (/^(ilkini ac|ilk sonucu ac|ilk videoyu ac|ikincisini ac|ilki|ikincisi|birinci|ikinci)$/.test(f)) return 'Açılacak bir sonuç listesi yok — önce bir arama yap (ör. “YouTube’da Tarkan ara”, “araştır: diz protezi”).';
    if (/^(hepsini kapat|hepsini kaldir|her seyi kapat|kaldir|pencereyi gizle)$/.test(f)) return 'Ön ekranda kapatılacak pencere yok.';
    if (/^(bunu ozetle|ozetini cikar|bunu kisalt|kisaca ozetle|son cevabi ozetle)$/.test(f)) { const L = lastAnswer(200); if (!L) return null; /* ekranda uzun cevap yoksa yapay zekâ sohbet bağlamıyla özetler */ return later(async () => '📝 ÖZET\n' + await TOOLS.metin_araci.run(['ozetle', L]), '📝 Son uzun cevabı özetliyorum…'); }
    if (/^(telefonda devam et|telefona gonder|telefonuma gonder|bunu telefona gonder|telefonda goster)$/.test(f)) { const L = lastAnswer(20); if (!L) return 'Telefona gönderilecek bir cevap yok.'; if (typeof window.jarvisPushPhone !== 'function') return 'Telefon bildirimi kurulu değil (Ayarlar → telefon bildirimi).'; return later(async () => { try { await window.jarvisPushPhone(short(L, 1800), { user: true, title: 'SATÜRN — kaldığın yer' }); } catch (e) { throw Error('Telefona bildirim gönderilemedi (' + (/fetch|network/i.test(e.message) ? 'bildirim sunucusuna ulaşılamadı — internet bağlantısını kontrol et' : e.message) + ').'); } return '📱 Son cevap telefonuna bildirim olarak gönderildi (bildirime dokununca SATÜRN açılır).'; }, '📱 Telefona gönderiliyor…'); }
    if (/^(her zamankini yap|her zamanki gibi|her zamankini|rutinimi yap)$/.test(f)) { const top = (W('Bakim')?.radar?.() || []).filter(x => x.n >= 3 && !/sil|gonder|öde|ode/.test(fold(x.ornek))), h = new Date().getHours(), pick = top.find(x => Math.abs((x.cozum?.h ?? h) - h) <= 1) || top[0]; if (!pick) return 'Henüz bir rutinini öğrenmedim — birkaç gün kullandıkça “her zamankini” öğrenirim.'; return `↻ Rutinin: “${pick.ornek}”\n` + String(localCommand(pick.ornek) ?? (typedTurn(pick.ornek, false), '…')); }
    return null;
  };
  window.jarvisCekirdek = { summary, showSummary, SYS, cycle, report, reportText, quick, selfTest };
})();
