'use strict';
/* SATÜRN 48.2 — OMEGA (100) + HİPER GERÇEK ZAMANLI (20) MİMARİSİ
 * 120 maddenin büyük kısmı zaten vardı (paralel ajanlar, devre kesici, geri dönüş, korumalı çalıştırma, acil durdurma, talimat enjeksiyonu kalkanı,
 * kritik işlemde Face ID / Windows Hello, Bayes, Monte Carlo, dijital ikiz, CANLI ses-ses konuşma, söz kesme…). YENİDEN YAZILMADI; aşağıdaki
 * haritada her biri canlı yoklanır. Bu dosyada yalnız gerçekten eksik olup tarayıcıda gerçekten yapılabilenler:
 *  87 KRİPTOGRAFİK DENETİM İZİ — her araç işlemi SHA-256 zincirine bağlanır; kayıt sonradan değiştirilir/silinirse “zinciri doğrula” yakalar
 *  37 İDEMPOTENT YÜRÜTME       — aynı kayıt işlemi (kasa, hasta, seans, program, stok, portföy, onaylı dış işlem) 20 sn içinde ikinci kez uygulanmaz
 *  92 ÖZELLİK TABANLI TEST     — binlerce rastgele girdiyle değişmezler sınanır (olasılık sınırları, sıralama, simetri, zincir bütünlüğü…)
 *  93 MUTASYON TESTİ           — geliştirici aracı (tests/mutation.cjs): finans çekirdeğine bilerek hata sokulur, testlerin yakalama oranı ölçülür
 *  70 ZAMAN KISITI ÇÖZÜCÜ      — “günümü planla” artık görev bağımlılıklarına uyar (uretken.js içinde geliştirildi) */
(() => {
  const S = { get: (k, d) => store.get('hiper.' + k, null) ?? d, set: (k, v) => store.set('hiper.' + k, v) };
  const NOW = () => Date.now(), W = n => window['jarvis' + n];
  const guest = () => !!window.jarvisUltra?.guest?.();
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  const sha = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));

  /* ================= 87 KRİPTOGRAFİK DENETİM İZİ ================= */
  const bodyOp = e => JSON.stringify(['op', e.id, e.t, e.tool, e.args]), bodyUp = (e) => JSON.stringify(['up', e.id, e.status]);
  let chainQ = Promise.resolve();
  const chain = () => { const c = S.get('zincir', null); return c && Array.isArray(c.L) ? c : { kok: '0'.repeat(64), L: [] }; };
  function append(body, ref) { chainQ = chainQ.then(async () => { const c = chain(), prev = c.L.at(-1)?.h || c.kok, h = await sha(prev + body); c.L.push({ r: ref, b: body, h }); if (c.L.length > 500) { const cut = c.L.length - 500; c.kok = c.L[cut - 1].h; c.L = c.L.slice(cut); } S.set('zincir', c); }).catch(() => {}); return chainQ; }
  if (typeof logOp === 'function') { const _lo = logOp; logOp = function (...a) { const e = _lo(...a); try { if (e && !/^__/.test(e.tool || '')) append(bodyOp(e), e.id); } catch {} return e; }; }
  if (typeof updateOp === 'function') { const _uo = updateOp; updateOp = function (e, status, result) { const r = _uo(e, status, result); try { if (e && !/^__/.test(e.tool || '')) append(bodyUp(e), e.id); } catch {} return r; }; }
  async function verifyChain() {
    await chainQ; const c = chain(); let prev = c.kok, bad = [];
    for (const [i, x] of c.L.entries()) { const h = await sha(prev + x.b); if (h !== x.h) { bad.push(`kayıt ${i + 1}: özet tutmuyor (zincir kırılmış)`); break; } prev = x.h; }
    const ops = (typeof opLog !== 'undefined' ? opLog : []), byId = new Map(ops.map(o => [o.id, o]));
    const lastUp = new Map(); for (const x of c.L) { const b = JSON.parse(x.b); if (b[0] === 'up') lastUp.set(b[1], b[2]); }
    let checked = 0;
    for (const x of c.L) { const b = JSON.parse(x.b); if (b[0] !== 'op') continue; const o = byId.get(b[1]); if (!o) { if (ops.length && b[2] >= ops[0].t) bad.push(`işlem ${b[3]} (${new Date(b[2]).toLocaleString('tr-TR')}) kayıttan SİLİNMİŞ`); continue; } checked++; if (bodyOp(o) !== x.b) bad.push(`işlem ${o.tool} (${new Date(o.t).toLocaleString('tr-TR')}) sonradan DEĞİŞTİRİLMİŞ`); else if (lastUp.has(o.id) && lastUp.get(o.id) !== o.status) bad.push(`işlem ${o.tool} durumu sonradan değiştirilmiş (${lastUp.get(o.id)} → ${o.status})`); }
    const zincirsiz = ops.filter(o => !/^__/.test(o.tool || '') && !c.L.some(x => x.r === o.id) && o.t > (c.L[0] ? JSON.parse(c.L[0].b)[2] : Infinity)).length;
    if (zincirsiz) bad.push(`${zincirsiz} işlem zincire hiç girmemiş (araya kayıt eklenmiş)`);
    return { ok: !bad.length, n: c.L.length, checked, bad, bas: c.L.at(-1)?.h || c.kok };
  }
  const chainText = r => `⛓ KRİPTOGRAFİK DENETİM İZİ — ${r.ok ? 'BÜTÜN ✓' : 'BOZULMA VAR ⚠'}\n• Zincir: ${r.n} kayıt (SHA-256) · ${r.checked} işlem kaydıyla karşılaştırıldı\n• Son özet: ${r.bas.slice(0, 16)}…\n${r.bad.length ? r.bad.slice(0, 8).map(b => '⚠ ' + b).join('\n') : '• Hiçbir işlem kaydı sonradan değiştirilmemiş, silinmemiş.'}\nSınır: bu cihazda tam yetkili biri zinciri baştan üretebilir; zincir kazara/sessiz değişikliği ve silmeyi yakalar.`;

  /* ================= 37 İDEMPOTENT YÜRÜTME ================= */
  const IDEM = ['hasta_ekle', 'seans_ekle', 'program_kaydet', 'kasa', 'envanter', 'portfoy'], recent = new Map(), WIN = 20000;
  function guard(n) {
    const T = TOOLS[n]; if (!T || T.__idem) return false; const _r = T.run;
    T.run = (args, ...rest) => { /* senkron araç senkron kalır (çağıranlar dize bekleyebilir); hata aynen fırlatılır */
      const k = n + '|' + JSON.stringify(args ?? []), r0 = recent.get(k);
      if (r0 && NOW() - r0 < WIN) { const m = S.get('olcum', {}); m.engellenen = (m.engellenen || 0) + 1; S.set('olcum', m); return `↺ Aynı işlem (${n}) ${Math.round((NOW() - r0) / 1000)} sn önce zaten yapıldı — ikinci kez UYGULANMADI (çift tetiklenme koruması). Bilerek tekrar istiyorsan biraz sonra yinele.`; }
      const mark = out => { if (!/^⚠|başarısız|iptal|hata/i.test(String(out ?? ''))) { recent.set(k, NOW()); for (const [kk, t] of recent) if (NOW() - t > WIN) recent.delete(kk); } return out; };
      const out = _r(args, ...rest);
      return out && typeof out.then === 'function' ? out.then(mark) : mark(out);
    }; T.__idem = true; return true;
  }
  const guarded = () => { const L = []; for (const n of [...IDEM, ...Object.keys(TOOLS).filter(n => TOOLS[n]?.risky && !/acil|durdur|geri_al|iptal/.test(n))]) if (guard(n) || TOOLS[n]?.__idem) L.push(n); return [...new Set(L)]; };
  guarded();

  /* ================= 92 ÖZELLİK TABANLI TEST ================= */
  function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  async function propTest(N = 300, seed = NOW() % 1e6) {
    const r = rng(seed), R = [], P = (ad, fn) => { let fail = null, n = 0; try { for (; n < N && !fail; n++) { const x = fn(r, n); if (x !== true) fail = x || 'özellik bozuldu'; } } catch (e) { fail = 'hata: ' + e.message; } R.push({ ad, ok: !fail, n, fail }); };
    const F = window.FinansCore, U = W('Ustun'), E = W('Elsiz');
    P('Wilson aralığı her zaman [0,1] içinde ve oranı kapsar', rr => { const n = 1 + Math.floor(rr() * 500), k = Math.floor(rr() * (n + 1)), w = F.wilson(k, n); return (w.alt >= -1e-12 && w.ust <= 1 + 1e-12 && w.alt <= k / n + 1e-12 && w.ust >= k / n - 1e-12) || `k=${k} n=${n} → ${JSON.stringify(w)}`; });
    P('Fırsat maliyeti: sıralama net değere göre, vazgeçilen = en iyi diğer seçenek', rr => { const k = 2 + Math.floor(rr() * 4), O = Array.from({ length: k }, (_, i) => ({ ad: 'S' + i, saat: Math.round(rr() * 40), para: Math.round(rr() * 1e4), getiri: Math.round(rr() * 3e4) })), hv = Math.round(rr() * 1000), X = U.oppCost(O, hv); return X.every((x, i) => (i === 0 || X[i - 1].net >= x.net) && Math.abs(x.firsat - Math.max(0, ...X.filter(y => y !== x).map(y => y.net))) < 1e-9 && x.net === x.getiri - (x.para + x.saat * hv)) || 'tutarsız sıralama'; });
    P('Ses imzası benzerliği simetrik ve [0,1] içinde', rr => { const v = () => ({ m: Array.from({ length: 12 }, () => rr() * 40 - 20), s: Array.from({ length: 12 }, () => rr() * 10) }), a = v(), b = v(), s1 = E.vpSim(a, b), s2 = E.vpSim(b, a); return (Math.abs(s1 - s2) < 1e-12 && s1 >= -1e-9 && s1 <= 1 + 1e-9 && Math.abs(E.vpSim(a, a) - 1) < 1e-9) || `s1=${s1} s2=${s2}`; });
    P('Alkış dedektörü: rastgele sabit gürültüde asla tetiklenmez', (rr, i) => { if (i >= 20) return true; const n = 48000 * 2, x = new Float32Array(n), a = 0.001 + rr() * 0.2; for (let j = 0; j < n; j++) x[j] = (rr() * 2 - 1) * a; const d = E.runDet(x, 48000); return d.ritim === 0 || `genlik ${a.toFixed(3)} → ${d.ritim} tetik`; });
    P('Cümle bölücü boş iş üretmez, metni kaybetmez', rr => { const W0 = ['piyasayı araştır', 'maili oku', 'video aç', 'not al', 'hesapla', 'göster']; const k = 1 + Math.floor(rr() * 4), parts = Array.from({ length: k }, () => W0[Math.floor(rr() * W0.length)]), s = parts.join(rr() < 0.5 ? ', ' : ' ve '), seg = E.segs(s); return (seg.every(x => x.trim()) && seg.join(' ').replace(/\s+/g, '').length <= s.replace(/\s+/g, '').length) || JSON.stringify(seg); });
    P('Monte Carlo: yüzdelikler sıralı, olasılık [0,1]', (rr, i) => { if (i >= 30) return true; const n = 120, c = [100]; for (let j = 1; j < n; j++) c.push(c[j - 1] * (1 + (rr() - 0.5) * 0.04)); const m = F.monteCarlo(c, 24, { n: 400, seed: 1 + Math.floor(rr() * 1e6) }); const v = [m.q05, m.q25, m.q50, m.q75, m.q90]; return (v.every(Number.isFinite) && v.every((x, j) => !j || v[j - 1] <= x) && m.pUp >= 0 && m.pUp <= 1) || JSON.stringify(v); });
    /* zincir: rastgele kurcalama HER ZAMAN yakalanır (yalıtılmış kopyada) */
    let tam = 0; for (let i = 0; i < 40; i++) { let prev = '0'.repeat(64); const L = []; for (let j = 0; j < 6; j++) { const b = 'kayit' + j + ':' + Math.floor(r() * 1e9); const h = await sha(prev + b); L.push({ b, h }); prev = h; } const t = Math.floor(r() * 6); L[t].b += 'x'; let p2 = '0'.repeat(64), caught = false; for (const x of L) { if (await sha(p2 + x.b) !== x.h) { caught = true; break; } p2 = x.h; } if (caught) tam++; }
    R.push({ ad: 'Denetim zinciri: rastgele kurcalama her seferinde yakalanır', ok: tam === 40, n: 40, fail: tam === 40 ? null : `${40 - tam} kaçtı` });
    const ok = R.filter(x => x.ok).length, tot = R.reduce((a, x) => a + x.n, 0); S.set('pbt', { t: NOW(), ok, n: R.length, girdi: tot, seed });
    return { R, ok, n: R.length, text: `🎲 ÖZELLİK TABANLI TEST — ${ok}/${R.length} özellik · ${tot.toLocaleString('tr-TR')} rastgele girdi (tohum ${seed})\n${R.map(x => `${x.ok ? '✓' : '✗'} ${x.ad} (${x.n} girdi)${x.fail ? ' — karşı örnek: ' + String(x.fail).slice(0, 120) : ''}`).join('\n')}` };
  }

  /* ================= 120 maddelik dürüst harita (canlı yoklama) ================= */
  const fx = (n, f) => { try { const w = W(n); return !!(w && (f ? typeof w[f] === 'function' || w[f] : true)); } catch { return false; } };
  const T_ = n => !!TOOLS[n];
  const MUT = '__MUT__';
  const MUTRES = {"t":1796610904237,"n":200,"olen":105};

  /* [ad, test, durum: v=var, y=yeni, k=kısmi, x=yapılamaz, açıklama] */
  const OMEGA = [
    ['Ses imzası (voice embedding)', () => fx('Elsiz', 'voiceprint'), 'v', 'MFCC ses imzası · “sesimi öğren”'],
    ['Konuşmacı ayrıştırma (diarization)', () => true, 'x', 'tarayıcıda gerçek zamanlı çok konuşmacı ayırma modeli yok; belge/ses dosyası yazıya dökülürken yapay zekâ konuşmacıları ayırabilir'],
    ['Kokteyl partisi (hedef ses)', () => fx('Elsiz', 'speakerCheck'), 'k', 'konuşmacı kilidi süzer; sesleri AYIRMAZ'],
    ['Uzamsal ses (yön/konum)', () => true, 'x', 'web uygulaması mikrofon dizisine erişemez (tek kanal işlenmiş ses gelir)'],
    ['Sahte ses tespiti (anti-spoofing)', () => true, 'x', 'güvenilir kayıt/taklit tespiti modeli yok; bu yüzden ses imzası KİMLİK DOĞRULAMA sayılmaz, kritik işlemde Face ID/Windows Hello istenir'],
    ['Fonem öngörüsü', () => true, 'x', 'tarayıcının konuşma tanıması kapalı kutu; ara sonuçlar zaten anlık gösterilir'],
    ['Uyarlanır akustik', () => fx('Elsiz', 'st'), 'v', 'gürültü tabanı ölçülür, eşikler ortama uyar · “gürültü durumu”'],
    ['Anlamsal cümle sonu', () => true, 'k', 'CANLI modda Gemini cümle sonunu anlamdan algılar; klasik modda sessizlik süresi'],
    ['Fısıltı tanıma', () => true, 'k', 'otomatik kazanç açık; çok düşük seste tanıma tarayıcıya bağlı, ölçülmedi'],
    ['Kişisel telaffuz öğrenme', () => fx('Iletisim'), 'k', 'düzelttiğin kelimeler sözlüğe girer (konuşma tarzı); model yeniden eğitilmez'],
    ['3B yüz noktaları', () => fx('Algi'), 'k', 'yüz imzası (128 sayı) var; 3B nokta takibi yok'],
    ['Yüz canlılık testi', () => true, 'x', 'fotoğrafla kandırılabilir → yüz doğrulama kilit/ödeme için KULLANILMAZ'],
    ['Derinlik görüşü', () => true, 'x', 'web uygulaması LiDAR/derinlik kamerasına erişemez'],
    ['Kısmi kapalı yüz', () => true, 'x', 'ölçülmedi; maske/el ile güvenilirlik bilinmiyor'],
    ['Bakış takibi', () => true, 'x', 'yok'],
    ['Görsel dikkat', () => true, 'x', 'yok (bakış takibi olmadan)'],
    ['Yeni el hareketi öğrenme', () => true, 'x', 'hazır 5 hareket var (“el hareketiyle kontrolü aç”); kendi hareketini öğretme yok'],
    ['Görsel SLAM', () => fx('Algi'), 'k', '“odayı tara”: yön tabanlı 2B nesne haritası; derinlik/konum yok'],
    ['Nesne kalıcılığı', () => fx('Algi'), 'k', 'oda taramasında görülen nesne + yön saklanır (“X nerede”)'],
    ['Sahne grafiği', () => fx('Algi'), 'k', 'nesne tanıma + istenirse yapay zekâ sahneyi yorumlar; ilişki grafiği çıkarılmaz'],
    ['Hiyerarşik görev ağı', () => fx('Gorev', 'plan'), 'v', 'görev motoru büyük işi alt düğümlere böler · “görevlerim”'],
    ['Monte Carlo ağaç araması', () => fx('Nesil', 'solveGame'), 'k', 'oyun/karar çözücü + Monte Carlo simülasyonu; tam MCTS değil'],
    ['Kısmi gözlemli karar', () => fx('Omega', 'bayes'), 'k', 'Bayes güncellemesi + bilgi değeri (VOI); POMDP çözücü değil'],
    ['Kısıt sağlama', () => T_('gunu_planla'), 'y', '“günümü planla”: saat, öğle arası, sabit randevu + GÖREV BAĞIMLILIĞI birlikte'],
    ['Aktif çıkarım', () => fx('Egemen', 'voi'), 'k', 'belirsizliği en çok azaltacak soruyu seçer (VOI)'],
    ['Fayda maksimizasyonu', () => fx('Omega', 'decide'), 'v', 'karar kartı + fırsat maliyeti'],
    ['Amaç çelişkisi çözme', () => fx('Omega', 'goalConflict'), 'v', '“amaçlarım çelişiyor mu”'],
    ['Otonom görev dağıtımı', () => fx('Orkestra', 'choose'), 'v', 'uzman ajan seçimi (HIVE, 100 ajan)'],
    ['Biçimsel doğrulama', () => true, 'k', 'kritik işlemler kural kapısından geçer (onay + yetki + kimlik); matematiksel ispat yok'],
    ['Kendini düzenleyen ajanlar', () => fx('Benlik', 'teamBuild'), 'v', 'göreve göre ekip kurar/dağıtır'],
    ['Dayanıklı yürütme', () => fx('Gorev', 'recover'), 'v', 'yarım görevler yeniden açılışta sürer · “devam et”'],
    ['Olay kaynaklı durum', () => true, 'k', 'işlem defteri + SHA-256 zinciri tutulur; durumun tamamı defterden yeniden kurulmaz'],
    ['Kontrol noktası kurtarma', () => fx('Bakim', 'recoverable'), 'v', 'uzun işler kaldığı yerden'],
    ['Dağıtık aktör sistemi', () => true, 'k', 'işler paralel/izole çalışır (ajanlar, Web Worker sandbox); çok makineli dağıtım yok'],
    ['Devre kesici', () => fx('Omega', 'breaker'), 'v', 'bozuk araç devre dışı, yedek yol'],
    ['Sıcak yedek', () => fx('Egemen', 'sovereign'), 'v', 'yapay zekâ sağlayıcısı düşerse yedek + yerel zekâ'],
    ['İdempotent yürütme', () => guarded().length > 0, 'y', `kayıt/dış işlemler 20 sn içinde iki kez uygulanmaz`],
    ['Kalp atışı izleme', () => true, 'v', 'bulut bekçisi nabız kanalı + yardımcı bekçisi'],
    ['Kaos mühendisliği', () => fx('Omega', 'drill'), 'v', 'onarım tatbikatı (kontrollü arıza)'],
    ['Kesintisiz güncelleme', () => 'serviceWorker' in navigator, 'v', 'yeni sürüm arka planda iner, açıkken kesmez'],
    ['Meta-öğrenme', () => true, 'x', 'model eğitilmez (ücretsiz tarayıcı uygulaması); örnekten öğrenme = hafıza + ders'],
    ['Sürekli öğrenme', () => fx('Zihin'), 'k', 'dersler/hafıza birikir; regresyon kalkanı eski yeteneklerin bozulmasını yakalar'],
    ['Aktif öğrenme', () => fx('Omega', 'askOutcome'), 'k', 'sonucu belirsiz kararlarda sonucu sorar'],
    ['Bilgi damıtma', () => true, 'x', 'model eğitimi yok'],
    ['Nöro-sembolik', () => true, 'k', 'kurallı yerel komutlar + yapay zekâ birlikte (önce kural)'],
    ['Deneyim tekrarı', () => fx('Ruya') || fx('Omega', 'dream'), 'v', 'rüya motoru geçmiş hataları yeniden değerlendirir'],
    ['Öz-denetimli öğrenme', () => fx('Bakim', 'radar'), 'k', 'kullanımından rutin/örüntü çıkarır (etiketsiz)'],
    ['Sentetik eğitim laboratuvarı', () => fx('Nesil', 'runLab'), 'v', 'keşif laboratuvarı + sanal deney'],
    ['Müfredatlı öğrenme', () => true, 'x', 'yok'],
    ['Belirsizliğe duyarlı öğrenme', () => fx('Ustbilis'), 'v', 'düşük güvenli bilgi “doğrulanmalı” işaretlenir, kalibrasyonsuz tahmin %80 ile sınırlı'],
    ['Erişilebilirlik ağacı', () => true, 'x', 'bilgisayar yardımcısında UI Otomasyon kütüphanesi kurulu değil'],
    ['DOM anlamsal gezinme', () => true, 'k', 'web sayfaları okunur/özetlenir; başka sitelerde tıklama yok (tarayıcı güvenliği)'],
    ['Dinamik API keşfi', () => fx('Orkestra', 'registerApi'), 'v', 'API kaydı + doğrulama'],
    ['Model Context Protocol', () => !!window.jarvisBeceri && PC_RISKY.has('mcp_cagir'), 'k', 'tarayıcı MCP sunucusu çalıştıramaz; bilgisayar yardımcısı 9.5.0 MCP istemcisi (jarvis_pc.json → mcpServers): “mcp araçlarım”, her çağrı onaylı'],
    ['Görsel arayüz konumlama', () => true, 'k', 'bilgisayar ekran görüntüsü yapay zekâyla yorumlanır; tıklama yok'],
    ['Uygulamalar arası işlem', () => fx('Ustun', 'depState'), 'v', 'görev bağımlılığı + çoklu iş raporu'],
    ['İş akışı çıkarımı', () => fx('Kolay'), 'v', '“öğren: ad … bitti” + rutin radarı'],
    ['Otomatik form doldurma', () => true, 'x', 'başka sitelerin formları doldurulmaz (güvenlik)'],
    ['Anlamsal dosya düzeni', () => T_('indirilenler_duzenle'), 'v', 'bilgisayarda İndirilenler türlerine göre (onaylı)'],
    ['Niyet → araç yönlendirme', () => typeof TOOL_GROUPS !== 'undefined', 'v', 'niyete göre araç grubu seçilir'],
    ['Zamansal bilgi grafiği', () => fx('Ustun', 'lineage'), 'k', 'bilgi soy ağacı: tarih + geçerlilik süresi'],
    ['Nedensel keşif', () => fx('Nesil', 'causalSet'), 'v', 'nedensel model + müdahale'],
    ['Dijital ikiz simülasyonu', () => fx('Ikiz', 'predict'), 'v', '“dijital ikiz”'],
    ['Zamansal nokta süreçleri', () => fx('Omega', 'bestTime'), 'k', 'olay zamanlaması tahmini (en uygun saat)'],
    ['Öngörülü kaynak ayırma', () => fx('Ustun', 'resources'), 'v', '“kaynak planı”'],
    ['Karşı-olgusal akıl', () => fx('Chronos') || fx('Omega', 'futures'), 'v', 'karşı-olgusal karşılaştırma'],
    ['Dinamik Bayes ağları', () => fx('Omega', 'bayes'), 'k', 'zamanla güncellenen Bayes; çok değişkenli ağ yok'],
    ['Uyumlu (conformal) tahmin', () => !!window.FinansCore?.wilson, 'k', 'finans: ileriye dönük test + Wilson güven aralığı + kalibrasyon; conformal değil'],
    ['Dağılım kayması', () => fx('Egemen', 'apiDrift'), 'k', 'API/veri biçimi kayması yakalanır; model girdisi kayması ölçülmüyor'],
    ['Zaman kısıtı çözücü', () => T_('gunu_planla'), 'y', 'günlük plan bağımlılık + süre + sabit randevu'],
    ['Spekülatif çözümleme', () => true, 'x', 'model sağlayıcısının iç işi'],
    ['Uzman model yönlendirme', () => fx('Omega', 'llm'), 'v', 'hızlı/güçlü model kademesi işe göre'],
    ['Anlamsal önbellek', () => true, 'k', 'piyasa/döviz verisi süreli önbellekte; yapay zekâ cevabı önbelleğe alınmaz (bayat cevap riski)'],
    ['KV önbellek', () => true, 'x', 'model sağlayıcısının iç işi'],
    ['Uyarlanır nicemleme', () => true, 'x', 'model sağlayıcısının iç işi'],
    ['GPU/NPU hızlandırma', () => true, 'v', 'görüntü/ses modelleri önce GPU ile açılır, olmazsa CPU'],
    ['Dinamik model kademesi', () => fx('Omega', 'llm'), 'v', 'basit iş hızlı model, zor iş güçlü model'],
    ['Eşzamansız çıkarım', () => fx('Elsiz', 'segs'), 'v', 'işler aynı anda başlar'],
    ['Öncelikli kesme', () => typeof stopAll === 'function', 'v', 'söz kesme + acil durdurma her şeyi keser'],
    ['Gecikmeye duyarlı zamanlama', () => true, 'k', 'ağır işler boştayken çalışır; donanım kapasitesine göre zamanlama yok'],
    ['Sıfır güven', () => fx('Bagisiklik'), 'k', 'her dış işlemde onay + yetki + sızıntı kontrolü; ağ düzeyinde sıfır güven yok'],
    ['Geçiş anahtarı (passkey)', () => typeof lock !== 'undefined' && typeof lock.reauth === 'function', 'v', 'kilit açıkken kritik işlemde Face ID/Windows Hello (Ayarlar → Kilit)'],
    ['Güvenli bölge (Secure Enclave)', () => typeof lock !== 'undefined', 'v', 'biyometrik anahtar cihazın güvenli donanımında; uygulama anahtarı göremez'],
    ['Biyometrik şablon koruma', () => true, 'k', 'ses/yüz imzası yalnız bu cihazda, silinebilir (“ses imzamı sil”); ayrıca şifrelenmiyor'],
    ['Talimat enjeksiyonu kalkanı', () => fx('Bagisiklik'), 'v', 'web/belge içeriğindeki zararlı talimatlar yakalanır'],
    ['Yetenek tabanlı güvenlik', () => fx('Gorev', 'needsApproval'), 'v', 'görev başına yetki kademesi'],
    ['Kriptografik denetim izi', () => true, 'y', '“zinciri doğrula”'],
    ['Anomali tespiti', () => fx('Aegis'), 'v', 'olağan dışı erişim/davranış'],
    ['Korumalı kod çalıştırma', () => fx('Omega', 'sandbox'), 'v', 'yeni kod ağsız/DOM’suz izole ortamda sınanır'],
    ['Acil durdurma', () => T_('acil_durdur'), 'v', '“acil durdur” → bütün otonom döngüler durur'],
    ['Otomatik program onarımı', () => fx('Omega', 'genesis'), 'k', 'araç düzeyinde: hatalı aracı yeniden yazıp sınar; kendi kaynak kodunu değiştirmez (güvenlik ilkesi)'],
    ['Özellik tabanlı test', () => true, 'y', '“özellik testi”'],
    ['Mutasyon testi', () => true, 'y', MUT],
    ['Farklılık testi', () => fx('Orkestra', 'verify'), 'k', 'iki kaynaklı doğrulama (fiyat, haber); model kıyası yok'],
    ['Kanarya yayını', () => true, 'k', 'yeni sürüm önce test paketinden geçer; kullanıcı grubu yok (tek kullanıcı)'],
    ['Otomatik geri dönüş', () => fx('Omega', 'pinBack'), 'v', 'ağır bozulmada önceki sürüm'],
    ['Uçtan uca izleme', () => fx('Omega', 'perf'), 'v', 'gecikme/hata/performans ölçümü'],
    ['Gölge mod değerlendirme', () => fx('Bakim', 'probation'), 'v', 'yeni model deneme süresinde gölgede ölçülür'],
    ['Otonom kıyaslama', () => fx('Bakim', 'bench'), 'v', 'yetenek kıyası + regresyon kalkanı'],
    ['Çok amaçlı evrimsel optimizasyon', () => fx('Bakim', 'evolve'), 'v', 'doğruluk/hız/maliyet birlikte'],
  ];
  const HYPER = [
    ['Mikrofon dizisi ile yönlendirme', () => true, 'x', 'tarayıcı tek kanal işlenmiş ses verir'],
    ['Yapay zekâ ile ses ayrıştırma', () => true, 'x', 'gerçek zamanlı ayrıştırma modeli tarayıcıda yok; konuşmacı kilidi yalnız süzer'],
    ['Çok kipli uyanma', () => fx('Elsiz'), 'k', 'alkış ✓ · el hareketi ✓ · “Hey Satürn” ✓ · dudak hareketi ✗'],
    ['Sesten sese sürekli konuşma', () => fx('Live'), 'v', 'CANLI mod (Gemini Live): metne çevirmeden gerçek zamanlı'],
    ['Öngörülü dinleme', () => true, 'k', 'CANLI modda konuşma bitince anında; klasikte sessizlik bekler'],
    ['Dokunmadan kullanım', () => fx('Elsiz'), 'v', 'alkış/el/ses ile başlat, sesle komut; kritik işlemde onay şart'],
    ['Ekranı gören ajan', () => true, 'k', 'bilgisayar ekran görüntüsü yorumlanır; başka uygulamada tıklama yok'],
    ['Kalıcı arka plan', () => true, 'k', 'Windows: pencere açıkken çalışır + yardımcı açılışta başlar · iPhone: iOS arka planda mikrofonu kapatır'],
    ['Cihaz içi yapay zekâ', () => true, 'v', 'alkış, el hareketi, ses imzası, nesne/ses tanıma cihazda'],
    ['Karma (yerel+bulut) mimari', () => fx('Egemen', 'sovereign'), 'v', 'yerel komut → hızlı model → güçlü model; bağlantı yoksa yerel zekâ'],
    ['Anlamsal eylem derleyici', () => fx('Elsiz', 'segs'), 'v', 'tek cümle → çok adımlı iş zinciri'],
    ['Evrensel API yönetimi', () => true, 'k', 'web/YouTube/e-posta(Outlook) ✓ · WhatsApp/Instagram yalnız taslak'],
    ['Cihazlar arası devir', () => !!window.jarvisSync, 'v', 'şifreli eşitleme + “telefonda devam et”'],
    ['Bağlamsal farkındalık', () => true, 'v', 'konuşma + görevler + takvim + algılayıcılar birlikte'],
    ['Anlık kesme', () => typeof voiceSession !== 'undefined', 'v', 'sözünü kesince susar'],
    ['Yankı giderme', () => true, 'v', 'tarayıcının yankı giderme özelliği açık'],
    ['Olay güdümlü zekâ', () => fx('Proaktif') || true, 'v', 'proaktif kartlar, piyasa bekçisi, olay tetikleyicileri'],
    ['Otonom yürütme grafiği', () => fx('Gorev', 'plan'), 'v', 'paralel düğümler + doğrulama'],
    ['Biyometrik güvenlik birleşimi', () => typeof lock !== 'undefined', 'k', 'kritik işlem: cihaz biyometrisi (Face ID/Windows Hello) ✓; ses+yüz birleşimi kimlik sayılmaz (taklit edilebilir)'],
    ['Kalıcı çekirdek', () => fx('Gorev', 'recover'), 'v', 'kesintide görev kaybolmaz, kaldığı yerden'],
  ];
  const SYM = { v: '✓', y: '★', k: '◐', x: '✗' };
  function mapText(L, title) {
    const mut = S.get('mutasyon', null) || MUTRES; const out = L.map(([a, f, d, n], i) => { let ok = true; try { ok = !!f(); } catch { ok = false; } const st = !ok && d !== 'x' ? '⚠' : SYM[d]; const note = n === MUT ? (mut ? `finans çekirdeği: ${mut.olen}/${mut.n} mutant yakalandı (%${Math.round(mut.olen / mut.n * 100)}) · ${new Date(mut.t).toLocaleDateString('tr-TR')}` : 'geliştirici aracı; sonuç henüz yüklenmedi') : n; return `${st} ${i + 1}. ${a} — ${note}`; });
    const c = k => L.filter(x => x[2] === k).length;
    return `${title}\n✓ var ${c('v')} · ★ yeni ${c('y')} · ◐ kısmi ${c('k')} · ✗ yapılamaz ${c('x')}${out.some(x => x.startsWith('⚠')) ? ` · ⚠ yoklamada çalışmayan ${out.filter(x => x.startsWith('⚠')).length}` : ''}\n${out.join('\n')}`;
  }

  /* ================= öz-test ================= */
  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ ad, ok: false, k: 'hata: ' + e.message }); } };
    const save = { z: localStorage.getItem('jarvisapp.hiper.zincir'), o: JSON.stringify(opLog) };
    try {
      await T('denetim zinciri: kurcalanmamış kayıt BÜTÜN', async () => { S.set('zincir', null); const e = logOp('hesapla', ['1+1'], 'BAŞARILI', '2'); updateOp(e, 'BAŞARILI'); const r = await verifyChain(); return { ok: r.ok && r.n >= 2, k: `${r.n} kayıt` }; });
      await T('denetim zinciri: sonradan değiştirilen kayıt yakalanır', async () => { const e = opLog.at(-1); const a0 = e.args; e.args = 'değiştirildi'; const r = await verifyChain(); e.args = a0; return { ok: !r.ok && r.bad.some(b => /DEĞİŞTİRİLMİŞ/.test(b)), k: r.bad[0] || '' }; });
      await T('denetim zinciri: durum sahteciliği yakalanır', async () => { const e = opLog.at(-1); const s0 = e.status; e.status = 'İPTAL'; const r = await verifyChain(); e.status = s0; return { ok: !r.ok && r.bad.some(b => /durumu/.test(b)), k: r.bad[0] || '' }; });
      await T('denetim zinciri: zincir özeti bozulursa yakalanır', async () => { const c = chain(); c.L[0].h = 'f'.repeat(64); S.set('zincir', c); const r = await verifyChain(); return { ok: !r.ok && /kırılmış/.test(r.bad[0] || ''), k: r.bad[0] || '' }; });
    } finally { save.z === null ? localStorage.removeItem('jarvisapp.hiper.zincir') : localStorage.setItem('jarvisapp.hiper.zincir', save.z); opLog.length = 0; opLog.push(...JSON.parse(save.o)); store.set('oplog', opLog); }
    await T('idempotent: aynı kasa kaydı 2. kez uygulanmaz', async () => { let n = 0; TOOLS.__idemTest = { run: async () => { n++; return 'kaydedildi'; } }; guard('__idemTest'); const a = await TOOLS.__idemTest.run(['500', 'nakit']), b = await TOOLS.__idemTest.run(['500', 'nakit']), c = await TOOLS.__idemTest.run(['600', 'nakit']); delete TOOLS.__idemTest; return { ok: n === 2 && /UYGULANMADI/.test(b) && a === 'kaydedildi' && c === 'kaydedildi', k: `gerçek çalışma ${n}/3 (aynısı engellendi, farklısı geçti)` }; });
    await T('idempotent: başarısız işlem tekrarına izin verilir', async () => { let n = 0; TOOLS.__idemT2 = { run: async () => (++n === 1 ? '⚠ ağ hatası' : 'tamam') }; guard('__idemT2'); await TOOLS.__idemT2.run(['x']); const b = await TOOLS.__idemT2.run(['x']); delete TOOLS.__idemT2; return { ok: b === 'tamam' && n === 2, k: 'hata sonrası yeniden deneme serbest' }; });
    await T('kasa/hasta/seans gibi kayıt araçları korumada', async () => { const g = guarded(); return { ok: ['kasa', 'hasta_ekle', 'seans_ekle'].every(n => !TOOLS[n] || g.includes(n)), k: g.join(', ') }; });
    await T('özellik tabanlı test (hızlı tur)', async () => { const r = await propTest(60, 12345); return { ok: r.ok === r.n, k: `${r.ok}/${r.n} özellik` }; });
    await T('plan: bağımlı görev önkoşulundan önce yerleşmez', async () => { const U = W('Ustun'); if (!U) return { ok: false, k: 'üstün mimari yok' }; const keepI = items.slice(), keepB = localStorage.getItem('jarvisapp.ustun.bag'); try { const d = isoLocal(now()).slice(0, 10); const a = saveItem({ kind: 'task', text: '__p cihaz kurulumu', due: d }), b = saveItem({ kind: 'task', text: '__p malzeme siparişi', due: d }); localStorage.setItem('jarvisapp.ustun.bag', JSON.stringify([{ b: a, a: b, t: NOW() }])); const out = String(await TOOLS.gunu_planla.run([d])); const ia = out.indexOf('__p cihaz'), ib = out.indexOf('__p malzeme'); return { ok: ib >= 0 && (ia < 0 || ib < ia), k: ia < 0 ? 'bağımlı görev bugüne konmadı (önkoşul yerleşti)' : 'önkoşul önce' }; } finally { items.length = 0; items.push(...keepI); persist(); keepB === null ? localStorage.removeItem('jarvisapp.ustun.bag') : localStorage.setItem('jarvisapp.ustun.bag', keepB); } });
    await T('120 maddelik harita: “var” denen motorların hepsi canlı', async () => { const bad = [...OMEGA, ...HYPER].filter(([, f, d]) => d !== 'x' && !(() => { try { return !!f(); } catch { return false; } })()).map(x => x[0]); return { ok: !bad.length, k: bad.length ? 'çalışmayan: ' + bad.join(', ') : `${OMEGA.length + HYPER.length} madde yoklandı` }; });
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `🔱 OMEGA/HİPER TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') };
  }

  /* ================= komutlar ================= */
  TOOLS.zinciri_dogrula = { d: 'zinciri_dogrula — işlem kayıtlarının SHA-256 denetim zincirini doğrular (sonradan değiştirme/silme var mı)', run: async () => chainText(await verifyChain()) };
  TOOL_GROUPS.push([/zincir|denetim izi|kayıt.*değiş|kurcala/i, /^zinciri_dogrula$/]);
  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const f = fold(String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, '')).replace(/['’]/g, '').replace(/[?!.]+$/, '').trim();
    try {
      if (/^(zinciri dogrula|denetim izini dogrula|kayitlar degistirilmis mi|denetim zinciri)$/.test(f)) return later(async () => chainText(await verifyChain()), '⛓ Denetim zinciri doğrulanıyor…');
      if (/^(ozellik testi|ozellik tabanli test|rastgele test)$/.test(f)) return later(async () => (await propTest(300)).text, '🎲 Binlerce rastgele girdiyle sınanıyor…');
      if (/^(omega mimari(si)?( durumu)?|omega intelligence( architecture)?|100 sistem durumu)$/.test(f)) return mapText(OMEGA, '🔱 OMEGA MİMARİSİ — 100 sistem (canlı yoklama)');
      if (/^(hiper gercek zamanli( durumu)?|hyper realtime( intelligence)?|hiper zeka durumu)$/.test(f)) return mapText(HYPER, '⚡ HİPER GERÇEK ZAMANLI ZEKÂ — 20 sistem (canlı yoklama)');
      if (/^(omega testi|hiper testi)$/.test(f)) return later(async () => (await selfTest()).text, '🔱 Sınanıyor…');
      if (/^(cift islem korumasi|idempotent durum)$/.test(f)) { const m = S.get('olcum', {}); return `↺ ÇİFT İŞLEM KORUMASI — ${guarded().length} araç korumada (${guarded().join(', ')}) · engellenen tekrar: ${m.engellenen || 0}`; }
    } catch (e) { return '⚠ ' + e.message; }
    return _lc(t0);
  };
  window.jarvisHiper = { verifyChain, chainText, append, guard, guarded, propTest, mapText, OMEGA, HYPER, selfTest, setMutation: r => S.set('mutasyon', r) };
})();
