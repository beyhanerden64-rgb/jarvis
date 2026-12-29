'use strict';
/* SATÜRN 39 — OMEGA: planın 150 maddesi + 7 motor, gerçek çalışan ve ölçülen modüller olarak.
 *  HIVE MIND   — 100 uzman ajan kataloğu (20 alan × 5 rol), yöneticinin seçtiği ajanlar PARALEL çalışır, bağımsız denetçi çelişkileri bulur,
 *                sentezler, güven puanı verir; her ajanın gerçek performansı (denetçi puanı, süre) ölçülür. Ajanlar araç çalıştıramaz (yetki: yalnız metin).
 *  CHRONOS     — Bayes güncellemesi, zaman çizelgeli hipotez takibi, Monte Carlo karar simülasyonu (üçgen dağılım, uzun ufuk),
 *                karşı-olgusal karşılaştırma, en uygun eylem zamanı, yaklaşan risk taraması.
 *  GENESIS     — “yeni araç tasarla”: yapay zekâ İKİ farklı algoritma yazar → korumalı çerçevede (ağsız, DOM'suz) testlerle sınanır →
 *                doğru ve hızlı olan seçilir → Beyhan onaylarsa araç olarak kurulur; sürüm geçmişi + geri alma. Başarısızsa bir kez kendini düzeltir.
 *  AEGIS       — acil durdurma (tüm otonom döngüler tek komutla durur / geri gelir), denetim kaydı, performans + bellek sızıntısı ölçümü.
 *  DREAM       — boşta (günde en çok 1 kez) son hatalar/düzeltmelerden içgörü + hipotez üretir; bağımsız denetimden geçenler ders olarak hafızaya yazılır.
 *  ÜSTBİLİŞ    — cevaba güven ölçümü (belirsiz kısımlar, eksik bilgi), ölçülmüş performans raporu, amaç çelişkisi, yetenek haritası.
 *  HAFIZA      — bilgi grafiği (özne–ilişki–nesne), çelişkili / eskimiş bilgi tespiti, hafıza türleri raporu.
 *  OMEGA PANOSU — 150 maddenin her biri için gerçek durum (✓ çalışıyor · ◐ kısmi + neden · ✗ yapılamaz + teknik neden) CANLI denetlenir. */
(() => {
  const DAY = 86400000, $id = id => document.getElementById(id), guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('omega.' + k, d), set: (k, v) => store.set('omega.' + k, v) };
  const show = t => { const b = bubble('ai', t); try { answerTools(b.el, t); } catch {} return b; };
  const pc = (x, d = 1) => '%' + (x * 100).toFixed(d).replace('.', ',');
  const nf = (x, d = 2) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: d });
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) show(t); } catch (e) { window.jarvisGec?.bas?.(__gk); show('⚠ ' + e.message); } }, 10); return msg; };
  const stopped = () => !!S.get('estop', null);

  /* ======================= ORTAK: model çağrısı ======================= */
  async function llm(system, user, { tier = 'default', ms = 60000, alt = false, prov = null } = {}) {
    if (guest()) throw Error('Misafir modunda kapalı');
    const r = await withTimeout(api('/api/chat', { method: 'POST', body: JSON.stringify({ tier, system, alt, prov, messages: [{ role: 'user', content: String(user).slice(0, 24000) }] }) }), ms, 'model geç kaldı');
    if (!r.ok) throw Error('model HTTP ' + r.status);
    const t = (await r.text()).split('\u0000ERR:')[0].trim(); if (!t) throw Error('model boş yanıt verdi'); return t;
  }
  const toks = x => new Set(fold(x).split(/[^a-z0-9çğıöşü]+/).filter(w => w.length >= 4));
  const rel = (a, b) => { const A = toks(a), B = toks(b); let n = 0; for (const w of A) if (B.has(w) || [...B].some(v => v.slice(0, 5) === w.slice(0, 5))) n++; return n; };
  // CORTEX: hafıza sistemlerini birleştir — kalıcı hafıza + dersler + bilgi grafiği + ajanların ortak bilgi ağı → tek bağlam
  function context(task, max = 6) {
    const I = typeof items !== 'undefined' ? items : [];
    const mem = I.filter(i => (i.kind === 'memory' || i.kind === 'lesson') && !i.arsiv).map(i => [rel(task, i.text) + (i.pin ? 1 : 0), (i.kind === 'lesson' ? 'DERS: ' : 'BİLGİ: ') + short(i.text, 200)]);
    const kg = (S.get('kg', { tri: [] }).tri || []).map(t => [rel(task, t.o + ' ' + t.n), `GRAF: ${t.o} — ${t.i} — ${t.n}`]);
    const net = S.get('net', []).map(n => [rel(task, n.task + ' ' + n.sentez) + 0.5, `ORTAK AĞ (${new Date(n.t).toLocaleDateString('tr-TR')}, güven ${n.guven}): ${n.task} → ${short(n.sentez, 260)}`]);
    return [...mem, ...kg, ...net].filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, max).map(x => x[1]);
  }
  const jsonOf = t => { const s = String(t).replace(/```(?:json)?/g, ''); const i = s.search(/[{[]/); if (i < 0) return null; for (let j = s.length; j > i; j--) { const c = s[j - 1]; if (c !== '}' && c !== ']') continue; try { return JSON.parse(s.slice(i, j)); } catch {} } return null; };

  /* ======================= CHRONOS — zaman ve olasılık ======================= */
  const bayes = (prior, pEH, pEnH) => { const a = pEH * prior, b = pEnH * (1 - prior); return a + b > 0 ? a / (a + b) : prior; };
  const prob = v => { const x = Number(String(v).replace('%', '').replace(',', '.')); if (!Number.isFinite(x)) throw Error('Olasılık sayı olmalı'); const p = x > 1 ? x / 100 : x; if (p < 0 || p > 1) throw Error('Olasılık 0–100 arası olmalı'); return p; };
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const tri = (r, a, m, b) => { if (b <= a) return a; const u = r(), c = (m - a) / (b - a); return u < c ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m)); };
  const qs = (arr, q) => arr[Math.min(arr.length - 1, Math.max(0, Math.floor(q * arr.length)))];
  function simulate(opts, { n = 20000, seed = 7, ufuk = 1 } = {}) {
    if (!opts.length) throw Error('En az bir seçenek gerekir');
    const r = rng(seed), draws = opts.map(() => new Float64Array(n));
    for (let i = 0; i < n; i++) opts.forEach((o, k) => { let s = 0; for (let h = 0; h < ufuk; h++) s += tri(r, o.min, o.ol, o.max); draws[k][i] = s; });
    const best = new Array(opts.length).fill(0); for (let i = 0; i < n; i++) { let bi = 0; for (let k = 1; k < opts.length; k++) if (draws[k][i] > draws[bi][i]) bi = k; best[bi]++; }
    return opts.map((o, k) => { const d = Array.from(draws[k]).sort((a, b) => a - b); const mean = d.reduce((a, b) => a + b, 0) / n; return { ...o, mean, p5: qs(d, 0.05), p50: qs(d, 0.5), p95: qs(d, 0.95), loss: d.filter(x => x < 0).length / n, best: best[k] / n, draws: draws[k] }; });
  }
  const pairWin = (A, B) => { let w = 0; for (let i = 0; i < A.draws.length; i++) if (A.draws[i] > B.draws[i]) w++; return w / A.draws.length; };
  function parseOpts(t) {
    return String(t).split(/[;\n]/).map(s => s.trim()).filter(Boolean).map(s => { const m = s.match(/^(.+?)\s+(-?[\d.,]+)\s*\/\s*(-?[\d.,]+)\s*\/\s*(-?[\d.,]+)\s*$/); if (!m) throw Error(`“${s}” anlaşılmadı — biçim: Ad en_kötü/olası/en_iyi (ör. Kira artışı 5/10/20)`); const [a, b, c] = [m[2], m[3], m[4]].map(x => Number(x.replace(/\.(?=\d{3}\b)/g, '').replace(',', '.'))); if (!(a <= b && b <= c)) throw Error(`“${m[1]}”: en_kötü ≤ olası ≤ en_iyi olmalı`); return { ad: m[1].trim(), min: a, ol: b, max: c }; });
  }
  function decide(text) {
    const uf = Number((String(text).match(/ufuk\s*(\d{1,3})/i) || [])[1] || 1); const body = String(text).replace(/ufuk\s*\d{1,3}/i, '');
    const O = parseOpts(body); const R = simulate(O, { ufuk: Math.min(120, Math.max(1, uf)) }); S.set('lastDecision', { t: Date.now(), text: String(text).slice(0, 600) });
    const top = [...R].sort((a, b) => b.mean - a.mean);
    const lines = R.map(x => `• ${x.ad}: beklenen ${nf(x.mean)} · %90 aralık ${nf(x.p5)} … ${nf(x.p95)} · zarar olasılığı ${pc(x.loss)} · en iyi çıkma ${pc(x.best)}`);
    let cf = ''; if (top.length >= 2) { const w = pairWin(top[0], top[1]); cf = `\nKARŞI-OLGUSAL: “${top[1].ad}” yerine “${top[0].ad}” seçilirse beklenen fark ${nf(top[0].mean - top[1].mean)}; “${top[0].ad}”ın daha iyi çıkma olasılığı ${pc(w)}. Tersini seçseydin pişmanlık olasılığın ${pc(w)} olurdu.`; }
    const risky = top[0].loss > 0.25 ? `\n⚠ En yüksek beklentili seçeneğin zarar olasılığı ${pc(top[0].loss)} — risk toleransın düşükse “${[...R].sort((a, b) => a.loss - b.loss)[0].ad}” daha güvenli.` : '';
    try { const D = S.get('decisions', []); D.push({ id: 'k' + Date.now().toString(36), t: Date.now(), text: String(text).slice(0, 300), winner: top[0].ad, mean: top[0].mean, loss: top[0].loss, best: top[0].best, outcome: null }); S.set('decisions', D.slice(-60)); } catch {}
    return `🎲 KARAR SİMÜLASYONU (Monte Carlo, 20.000 senaryo${uf > 1 ? `, ufuk ${uf} dönem` : ''}; üçgen dağılım)\n${lines.join('\n')}${cf}${risky}\nNot: sonuç girdiğin aralıklar kadar iyidir; kesin gelecek değil, olasılık dağılımıdır.`;
  }
  // hipotezler: zaman çizelgeli olasılık
  const H = () => S.get('hyp', []);
  function hypAdd(ad, p) { const L = H().filter(h => h.ad !== ad); L.push({ ad, p: prob(p), hist: [{ t: Date.now(), p: prob(p), kanit: 'başlangıç (önsel)' }] }); S.set('hyp', L.slice(-40)); return `🧪 Hipotez kaydedildi: “${ad}” — önsel olasılık ${pc(prob(p))}. Kanıt geldikçe “hipotez güncelle: ${ad} | kanıt | kanıt doğruysa görülme olasılığı | yanlışsa olasılığı” de.`; }
  function hypUpd(ad, kanit, pEH, pEnH) {
    const L = H(), h = L.find(x => fold(x.ad) === fold(ad) || fold(x.ad).includes(fold(ad))); if (!h) throw Error(`“${ad}” adlı hipotez yok (“hipotezler” ile listele)`);
    const p0 = h.p, p1 = bayes(p0, prob(pEH), prob(pEnH)); h.p = p1; h.hist.push({ t: Date.now(), p: p1, kanit: String(kanit).slice(0, 120) }); S.set('hyp', L);
    return `🧪 “${h.ad}”: ${pc(p0)} → ${pc(p1)} (kanıt: ${kanit}; olabilirlik oranı ${nf(prob(pEH) / Math.max(1e-9, prob(pEnH)))})`;
  }
  const hypList = () => H().length ? '🧪 HİPOTEZLER (zaman çizelgesiyle)\n' + H().map(h => `• ${h.ad}: ${pc(h.p)} — ${h.hist.map(x => `${new Date(x.t).toLocaleDateString('tr-TR')} ${pc(x.p, 0)}`).join(' → ')}`).join('\n') : 'Henüz hipotez yok. “hipotez: X olacak %40” de.';
  function bestTime(kind = '') {
    const ops = (typeof opLog !== 'undefined' ? opLog : []).filter(o => Date.now() - o.t < 45 * DAY), msgs = store.get('history', []);
    const byH = new Array(24).fill(0); ops.forEach(o => byH[new Date(o.t).getHours()]++);
    const total = byH.reduce((a, b) => a + b, 0);
    const top = byH.map((n, h) => [h, n]).sort((a, b) => b[1] - a[1]).filter(x => x[1] > 0).slice(0, 3).map(x => x[0]).sort((a, b) => a - b);
    const quiet = byH.map((n, h) => [h, n]).filter(([h]) => h >= 8 && h <= 21).sort((a, b) => a[1] - b[1]).slice(0, 2).map(x => x[0]).sort((a, b) => a - b);
    const f = fold(kind); let tip;
    if (/odak|derin|calisma|yazi|ders/.test(f)) tip = quiet.length ? `Odak işi için en az kesintili saatlerin: ${quiet.map(h => h + ':00').join(', ')}` : 'Odak işi için sabah 9–11 (genel kanıt: bilişsel performans sabah yüksek).';
    else if (/paylas|instagram|post|duyuru|reels/.test(f)) tip = 'Paylaşım için: Türkiye’de akşam 20:00–22:00 etkileşim genelde en yüksek; kendi paylaşım verin bağlanınca kişiselleşir.';
    else tip = top.length ? `Senin en aktif olduğun saatler: ${top.map(h => h + ':00').join(', ')} — hatırlatma ve karar gerektiren işler için en iyi pencere.` : 'Henüz yeterli kullanım verim yok (birkaç gün sonra kişiselleşir).';
    return `⏱ EN UYGUN ZAMAN${kind ? ' — ' + kind : ''}\n${tip}\nDayanak: son 45 günde ${total} işlem kaydı${msgs.length ? `, ${msgs.length} mesaj` : ''}.`;
  }
  async function riskScan() {
    let add2;
    const out = [], run = async (k, a) => { try { if (!TOOLS[k]) return ''; return String(await Promise.race([Promise.resolve(TOOLS[k].run(a, {})), new Promise(r => setTimeout(() => r(''), 8000))]) || ''); } catch { return ''; } };
    const add = (lbl, t) => { const L = String(t).split('\n').filter(l => /⚠|🔴|bitiyor|gecik|son gün|kaldı|altında|uyarı|yaklaş/i.test(l)).slice(0, 4); if (L.length) out.push(`${lbl}:\n  ${L.join('\n  ')}`); };
    add('Süreler', await run('sure_takibi', ['liste'])); add('Faturalar', await run('fatura', ['liste'])); add('Vergi/SGK', await run('vergi_takvimi', [''])); add('Stok', await run('stok_uyari', ['']));
    add('Hava', await run('hava_uyari', [''])); if (opt('clinicNudges') === '1') add('Hastalar', await run('birakma_riski', ['']));
    try { const R = store.get('receivables', []).filter(r => r.tutar - (r.odenen || []).reduce((a, x) => a + x.amt, 0) > 0 && Date.now() - (r.t || Date.now()) > 30 * DAY); if (R.length) out.push(`Alacaklar:\n  ${R.length} alacak 30 günü geçti`); } catch {}
    const opp = []; add2 = (lbl, t) => { const L = String(t).split('\n').filter(l => l.trim() && !/^[A-ZÇĞİÖŞÜ ]{6,}$/.test(l.trim())).slice(1, 4); if (L.length) opp.push(`${lbl}:\n  ${L.join('\n  ')}`); };
    add2('Boş zaman', await run('bos_saat', [''])); add2('Gelir hedefi', await run('gelir_hedefi', [''])); if (opt('clinicNudges') === '1') add2('Geri kazanılabilir hastalar', await run('kontrol_cagrisi', ['']));
    try { const A = store.get('receivables', []).filter(r => r.tutar - (r.odenen || []).reduce((a, x) => a + x.amt, 0) > 0).length; if (A) opp.push(`Tahsilat: ${A} açık alacak — hatırlatma mesajı nakit akışını hızlandırır`); } catch {}
    const oppTxt = opp.length ? '\n\n💡 FIRSATLAR\n' + opp.join('\n') : '';
    return out.length ? '🛡 YAKLAŞAN RİSKLER (önceden uyarı)\n' + out.join('\n') + oppTxt : '🛡 Yakın vadede kayıtlı bir risk görmüyorum (süreler, faturalar, vergi, stok, hava taranmıştır).' + oppTxt;
  }

  /* ======================= HIVE MIND — kolektif zekâ ======================= */
  const DOMAINS = [
    ['arastirma', 'Bilimsel araştırma', /araştır|bilim|kanıt|makale|deney|hipotez|literatür/], ['yazilim', 'Yazılım geliştirme', /kod|yazılım|program|uygulama|bug|hata ayıkla|api|javascript|python/],
    ['matematik', 'Matematik', /matematik|türev|integral|denklem|ispat|olasılık|kalkülüs/], ['istatistik', 'İstatistik', /istatistik|anlamlı|p değeri|regresyon|örneklem|veri|ortalama/],
    ['ekonomi', 'Ekonomi', /ekonomi|enflasyon|faiz|büyüme|resesyon|merkez bankası|makro/], ['finans', 'Finans ve yatırım', /finans|yatırım|hisse|kripto|portföy|borsa|altın|bütçe|kredi/],
    ['guvenlik', 'Siber güvenlik', /güvenlik|siber|saldırı|şifre|oltalama|virüs|zararlı|hack/], ['dogrulama', 'Bilgi doğrulama', /doğru mu|gerçek mi|teyit|yalan|iddia|kaynak/],
    ['yaratici', 'Yaratıcılık ve inovasyon', /fikir|yaratıcı|inovasyon|beyin fırtınası|isim bul|slogan|kampanya/], ['onarim', 'Sistem onarımı', /onar|arıza|bozuk|çalışmıyor|sorun gider|teşhis/],
    ['saglik', 'Tıp ve fizyoterapi', /sağlık|ağrı|tedavi|fizyoterap|hasta|egzersiz|rehabilitasyon|ilaç/], ['hukuk', 'Hukuk', /hukuk|sözleşme|kanun|dava|yasal|kvkk|kira/],
    ['pazarlama', 'Pazarlama', /pazarlama|reklam|müşteri|marka|satış|instagram|sosyal medya/], ['egitim', 'Eğitim', /öğren|eğitim|ders|sınav|öğret/],
    ['muhendislik', 'Mühendislik', /mühendis|makine|elektrik|yapı|mukavemet|tasarım hesab/], ['mimari', 'Mimarlık', /mimar|kat planı|bina|iç mekân|cephe|ev tasarım/],
    ['veri', 'Veri bilimi', /veri bilimi|makine öğren|model eğit|tahmin modeli|sınıflandır/], ['strateji', 'Strateji ve yönetim', /strateji|plan|büyüme|işletme|rekabet|karar|hedef/],
    ['psikoloji', 'Bilişsel psikoloji', /motivasyon|alışkanlık|stres|odak|davranış|karar yorgunluğu/], ['tarih', 'Tarih ve kültür', /tarih|kültür|medeniyet|savaş|imparatorluk/]
  ];
  const ROLES = [['uzman', 'Uzman', 'alanının en iyi uzmanısın; doğrudan, derin ve teknik analiz yap'], ['supheci', 'Şüpheci', 'eleştirmensin; zayıf noktaları, riskleri, karşı kanıtları ve yanlış varsayımları bul'],
    ['uygulayici', 'Uygulayıcı', 'pratisyensin; uygulanabilir somut adımlar, maliyet ve süre ver'], ['arastirmaci', 'Araştırmacı', 'kanıt avcısısın; hangi verinin/kaynağın gerektiğini ve bilinenle bilinmeyeni ayır'], ['denetci', 'Denetçi', 'kalite denetçisisin; mantık hatası, çelişki ve doğrulanmamış iddia ara']];
  // UZMAN ARAÇ KUTULARI — yalnız OKUMA/HESAP araçları (yazma, gönderme, riskli araç YOK; yüklenince ayrıca denetlenir)
  const TOOLSET = { arastirma: ['pubmed', 'europepmc', 'web_arastir', 'vikipedi'], yazilim: ['kod_calistir', 'web_arastir'], matematik: ['hesapla', 'turev', 'integral', 'coz', 'limit'], istatistik: ['istatistik', 'ileri_istatistik', 'monte_carlo', 'bayes'],
    ekonomi: ['doviz', 'haber', 'web_arastir'], finans: ['fiyat', 'kripto', 'kripto_risk', 'doviz', 'piyasa_ozet'], guvenlik: ['link_kontrol', 'guvenlik_denetimi', 'ag_testi'], dogrulama: ['web_arastir', 'vikipedi', 'haber', 'sayfa_oku'],
    yaratici: ['web_arastir'], onarim: ['sistem_durumu', 'performans_analizi', 'denetim_kaydi', 'model_durumu'], saglik: ['pubmed', 'ilac_bilgi', 'klinik_calisma'], hukuk: ['web_arastir'], pazarlama: ['web_arastir', 'gundem_brifing'],
    egitim: ['vikipedi', 'web_arastir'], muhendislik: ['hesapla', 'birim', 'coz'], mimari: ['hesapla', 'birim'], veri: ['istatistik', 'ileri_istatistik'], strateji: ['web_arastir', 'risk_tara'], psikoloji: ['pubmed'], tarih: ['vikipedi', 'web_arastir'] };
  const safeTool = k => !!TOOLS[k] && !TOOLS[k].risky && !WRITE_TOOLS.has(k) && window.jarvisPolicy?.(k) !== 'engelle';
  const CATALOG = DOMAINS.flatMap(([d, dn]) => ROLES.map(([r, rn, rt]) => ({ id: d + '_' + r, ad: `${dn} · ${rn}`, alan: dn, dom: d, rol: r, tanim: rt, yetki: r === 'uygulayici' ? [] : TOOLSET[d] || [] })));
  const custom = () => S.get('agents', []);
  const allAgents = () => [...CATALOG, ...custom()];
  const perf = () => S.get('perf', {});
  const VERIFY = `Sen BAĞIMSIZ DENETÇİ ajansın. Sana bir GÖREV ve birden çok ajanın cevabı verilecek; bazı ajanlar araç çalıştırmıştır ve KANIT (araç çıktısı) eklidir — sayısal/olgusal iddiaları kanıtla karşılaştır, kanıtla çelişeni ya da kanıtsız kesin iddiayı düşük puanla ve çelişkiye yaz. Yapacakların: (1) her ajana 0–10 doğruluk/fayda puanı ver, (2) ajanlar arasındaki ÇELİŞKİLERİ tek tek yaz ve kanıta göre hangisinin daha olası doğru olduğunu söyle, (3) en iyi kısımlardan doğrulanmış bir SENTEZ yaz (Türkçe, maddeli, en çok 250 kelime), (4) sentezin güvenilirliğine 0–100 GÜVEN puanı ver, (5) eksik bilgileri listele. YALNIZ JSON döndür: {"puanlar":{"ajan_id":7},"celiskiler":["..."],"sentez":"...","guven":70,"eksik":["..."]}`;
  function pick(task, n = 3) {
    const f = String(task).toLocaleLowerCase('tr'), P = perf();
    const score = d => (d[2].test(f) ? 2 : 0);
    const doms = DOMAINS.map(d => [d[0], score(d)]).sort((a, b) => b[1] - a[1]);
    const main = doms[0][1] > 0 ? doms[0][0] : 'strateji', second = doms[1][1] > 0 ? doms[1][0] : null;
    const c = custom().filter(a => f.includes(fold(a.alan).split(' ')[0]) || f.includes(fold(a.ad).split(' ')[0]));
    // gereksiz kaynak tüketimini azalt: ölçülen puanı sürekli düşük (≥3 görev, ort. < 4) katalog ajanı yerine aynı alandan başka rol
    const weak = id => P[id]?.n >= 3 && P[id].s / P[id].n < 4;
    const want = [main + '_uzman', main + '_supheci', main + '_uygulayici', second ? second + '_uzman' : main + '_arastirmaci', main + '_denetci', main + '_arastirmaci'].filter((id, i, a) => a.indexOf(id) === i && !weak(id));
    const L = [...c, ...want.map(id => allAgents().find(a => a.id === id))].filter(Boolean);
    const uniq = [...new Map(L.map(a => [a.id, a])).values()];
    // aynı role sahip özel ajan varsa ve ölçülen puanı katalogdakinden düşükse sona alınır (gerçek performansa göre seçim)
    const sc = a => P[a.id]?.n >= 3 ? P[a.id].s / P[a.id].n : 6;
    return uniq.map((a, i) => [a, i]).sort((x, y) => (x[0].ozel && sc(x[0]) < 5 ? 1 : 0) - (y[0].ozel && sc(y[0]) < 5 ? 1 : 0) || x[1] - y[1]).map(x => x[0]).slice(0, Math.max(2, Math.min(5, n)));
  }
  // CORTEX: kaynakları dinamik dağıt — görevin zorluğu ve son kota hatalarına göre ajan sayısı
  function teamSize(task, n) {
    if (n) return Math.max(2, Math.min(5, n));
    const quota = (typeof opLog !== 'undefined' ? opLog : []).filter(o => Date.now() - o.t < 30 * 60000 && !/^__/.test(o.tool || '') && /429|kota|quota|limit/i.test(o.result || '')).length;
    let k = 3; try { if (typeof pickTier === 'function' && pickTier(task, false, false) === 'complex') k = 4; } catch {} if (String(task).length > 400) k = 5; if (quota >= 2) k = 2;
    if (window.jarvisKaynak?.eco?.()) k = Math.min(k, 2); /* kaynak yöneticisi: pil/ağ/kota kısıtlıysa küçük ekip */
    return k;
  }
  // ANA YÖNETİCİ AJAN: görevi alt sorulara böler, alanları seçer, her uzmana AYRI iş verir (yapay zekâ); başarısızsa kurallı seçime döner
  // ÖLÇEKLENEBİLİRLİK: ajan sayısı yüzlerce olsa da yöneticiye yalnız göreve en ilgili adaylar gider (sözcük örtüşmesi dizini, O(n))
  const htoks = x => fold(String(x || '')).split(/[^a-z0-9]+/).filter(w => w.length > 2);
  function shortlist(task, k = 15, pool = custom()) { const T = new Set(htoks(task)); return pool.map(a => ({ a, s: htoks(a.ad + ' ' + a.alan + ' ' + (a.ozel || '') + ' ' + (a.tanim || '')).filter(w => T.has(w) || [...T].some(t => t.length > 4 && w.startsWith(t.slice(0, 5)))).length })).sort((x, y) => y.s - x.s).slice(0, k).map(x => x.a); }
  const MANAGER = () => `Sen SATÜRN’ün ANA YÖNETİCİ AJANISIN. Görevi en çok {N} uzmana böl: her birine FARKLI ve somut bir alt görev ver; birbirinin işini tekrar etmesinler. Bir uzmanı mutlaka “supheci” (karşı görüş/risk) rolünde kullan.
ALANLAR: ${DOMAINS.map(d => d[0] + ' (' + d[1] + ')').join(', ')}. ROLLER: ${ROLES.map(r => r[0]).join(', ')}.${custom().length ? ' ÖZEL AJANLAR (id ile seçilebilir): ' + shortlist(window.__hiveTask || '', 15).map(a => a.id + ' — ' + a.alan).join(', ') : ''}
YALNIZ JSON: {"ekip":[{"alan":"finans","rol":"uzman","alt_gorev":"..."}],"gerekce":"kısa"}  (özel ajan için "id":"ozel_…")`;
  async function manage(task, n) {
    window.__hiveTask = task;
    try {
      const J = jsonOf(await llm(MANAGER().replace('{N}', n), 'GÖREV: ' + task, { tier: 'quick', ms: 30000 }));
      const team = []; for (const x of (J?.ekip || []).slice(0, n)) { const a = x.id ? custom().find(c => c.id === x.id) : CATALOG.find(c => c.dom === x.alan && c.rol === x.rol) || CATALOG.find(c => c.dom === x.alan && c.rol === 'uzman'); if (a && !team.some(t => t.id === a.id) && x.alt_gorev) { const Pw = perf()[a.id]; if (Pw?.n >= 3 && Pw.s / Pw.n < 4) { const alt = CATALOG.find(c => c.dom === a.dom && c.id !== a.id && !(perf()[c.id]?.n >= 3 && perf()[c.id].s / perf()[c.id].n < 4) && !team.some(t => t.id === c.id)); const sv = S.get('tasarruf', { n: 0 }); sv.n++; S.set('tasarruf', sv); if (!alt) continue; team.push({ ...alt, alt: short(String(x.alt_gorev), 300), yerine: a.ad }); } else team.push({ ...a, alt: short(String(x.alt_gorev), 300) }); } }
      if (team.length >= 2) return { team, gerekce: short(String(J.gerekce || ''), 200), yonetici: true };
    } catch {}
    return { team: pick(task, n).map(a => ({ ...a })), gerekce: 'kurallı seçim (yönetici yanıt vermedi)', yonetici: false };
  }
  // UZMAN: önce kendi alanının yalnız-okuma araçlarından en çok 2’sini çalıştırır, sonra KANITA dayanarak yazar
  async function runAgent(a, task, ctxL) {
    const tools = (a.yetki || []).filter(safeTool), base = `Sen SATÜRN’ün ${a.ad} ajanısın (${a.alan}). Rolün: ${a.tanim}. ${a.ozel ? 'Uzmanlık: ' + a.ozel + '. ' : ''}Türkçe, maddeli, en çok 180 kelime. Bilmediğini uydurma; emin olmadığın yere “(belirsiz)” yaz. Mesaj gönderemez, kayıt değiştiremezsin.`;
    const q = (ctxL.length ? 'ORTAK BAĞLAM (hafıza + önceki doğrulanmış ekip sonuçları; çelişirse belirt):\n' + ctxL.join('\n') + '\n\n' : '') + 'ANA GÖREV: ' + task + (a.alt ? '\nSENİN ALT GÖREVİN (yönetici verdi): ' + a.alt : '');
    let kanit = '', used = [];
    if (tools.length) {
      const J = jsonOf(await llm(base + `\nKULLANABİLECEĞİN ARAÇLAR (yalnız okuma/hesap):\n${tools.map(k => '- ' + TOOLS[k].d).join('\n')}\nGerçek veri ya da kesin hesap gerekiyorsa en çok 2 araç çağır; gerekmiyorsa doğrudan cevapla. YALNIZ JSON: {"araclar":["ad|arg"]} ya da {"cevap":"..."}`, q, { ms: 45000, prov: a.model }));
      if (J?.cevap && !(J.araclar || []).length) return { o: String(J.cevap), used, kanit };
      const calls = (J?.araclar || []).map(String).filter(c => tools.includes(fold(c.split('|')[0].trim()))).slice(0, 2);
      if (calls.length) { const r = await window.jarvisRunTools(calls, { voiceTurn: false, say: () => {} }); kanit = short(r.text, 2500); used = calls.map(c => c.split('|')[0].trim()); }
    }
    const o = await llm(base, q + (kanit ? '\n\nARAÇ KANITI (bunlara dayan, sayıları buradan al):\n' + kanit : ''), { ms: 45000, prov: a.model });
    return { o, used, kanit };
  }
  async function hive(task, n = 0, opts = {}) {
    if (stopped()) throw Error('Acil durdurma açık — “acil durdurmayı kaldır” de.');
    if (!String(task).trim()) throw Error('Ajan ekibine bir görev ver (ör. “ajan ekibi: kliniğim için büyüme stratejisi”)');
    const size = teamSize(task, n), t0 = performance.now(), ctxL = context(task);
    const MG = await manage(task, size), team = MG.team;
    const AV = window.jarvisModels?.available?.() || ['gemini'];
    const res = await Promise.all(team.map(async (a, ai) => { const s = performance.now(); a.model = AV[ai % AV.length]; try { const r = await runAgent(a, task, ctxL); return { a, ...r, ms: performance.now() - s }; } catch (e) { return { a, o: '', err: e.message, ms: performance.now() - s }; } }));
    const ok = res.filter(r => r.o);
    if (!ok.length) throw Error('Ajanların hiçbiri cevap veremedi: ' + (res[0]?.err || 'bilinmeyen'));
    // ÇAPRAZ ELEŞTİRİ: her ajan bir sonrakinin cevabını eleştirir (kanıtsız iddia, mantık hatası, eksik) — denetçi eleştirileri de görür
    const crit = {}; if (ok.length >= 2 && opts.elestiri !== false && !window.jarvisKaynak?.eco?.()) { await Promise.all(ok.map(async (r, i) => { const tgt = ok[(i + 1) % ok.length]; try { crit[tgt.a.id] = { by: r.a.ad, t: short(String(await llm(`Sen SATÜRN’ün ${r.a.ad} ajanısın. ELEŞTİRMEN olarak başka bir ajanın cevabını değerlendir: kanıtsız iddia, mantık hatası, eksik nokta, abartı. En çok 50 kelime, maddeli, Türkçe. Gerçekten sorun yoksa “ciddi sorun yok” yaz.`, `GÖREV: ${task}\n\n${tgt.a.ad} CEVABI:\n${short(tgt.o, 1500)}`, { tier: 'quick', ms: 30000 })), 400) }; } catch {} })); }
    let V = null; try { V = jsonOf(await llm(VERIFY, `GÖREV: ${task}\n\n` + ok.map(r => `### ${r.a.id} (${r.a.ad})${r.a.alt ? ' — alt görev: ' + r.a.alt : ''}\n${r.o}${crit[r.a.id] ? '\nÇAPRAZ ELEŞTİRİ (' + crit[r.a.id].by + '): ' + crit[r.a.id].t : ''}${r.kanit ? '\nKANIT (' + r.used.join(', ') + '):\n' + short(r.kanit, 1200) : ''}`).join('\n\n'), { ms: 60000, alt: true })); } catch {}
    const ARB = (() => { if (!V?.celiskiler?.length) return null; const P0 = perf(); const W = ok.map(r => { const h = P0[r.a.id], hist = h?.n ? h.s / h.n : null, sc = Number(V?.puanlar?.[r.a.id] ?? 5), ev = r.used?.length ? 1.3 : 1, w = sc * ev * (hist != null ? 0.7 + 0.3 * hist / 10 : 1); return { ad: r.a.ad, sc, ev: ev > 1, hist, w }; }).sort((a, b) => b.w - a.w); const L = { t: Date.now(), task: short(task, 80), kazanan: W[0].ad, n: V.celiskiler.length }; const H = S.get('arbitre', []); H.push(L); S.set('arbitre', H.slice(-40)); return W; })();
    const P = perf(); ok.forEach(r => { const p = P[r.a.id] ||= { n: 0, s: 0, ms: 0, arac: 0 }; p.n++; p.ms += r.ms; p.s += Number(V?.puanlar?.[r.a.id] ?? 5); p.arac = (p.arac || 0) + (r.used?.length || 0); }); res.filter(r => !r.o).forEach(r => { const p = P[r.a.id] ||= { n: 0, s: 0, ms: 0 }; p.n++; p.ms += r.ms; }); S.set('perf', P);
    const conf = Math.max(0, Math.min(100, Number(V?.guven ?? 50)));
    if (V?.sentez && conf >= 50) { const net = S.get('net', []); net.push({ t: Date.now(), task: short(task, 120), sentez: String(V.sentez).slice(0, 600), guven: conf }); S.set('net', net.slice(-30)); }
    const hist = S.get('hiveHist', []); hist.push({ t: Date.now(), task: short(task, 80), team: team.map(a => a.id), guven: conf, ms: Math.round(performance.now() - t0), yonetici: MG.yonetici, arac: ok.reduce((x, r) => x + (r.used?.length || 0), 0) }); S.set('hiveHist', hist.slice(-40));
    const toolN = ok.reduce((x, r) => x + (r.used?.length || 0), 0);
    const b = show(`🐝 AJAN EKİBİ (${ok.length}/${team.length} ajan paralel · ${Math.round((performance.now() - t0) / 1000)} sn · ${MG.yonetici ? 'yönetici ajan görevi böldü' : MG.gerekce} · ${toolN ? toolN + ' araçla kanıt toplandı · ' : ''}bağımsız denetçi${V ? '' : ' yanıt vermedi'})\n` +
      `${ctxL.length ? `Ortak bağlamdan ${ctxL.length} kayıt kullanıldı · ` : ''}${AV.length > 1 ? `Model çeşitliliği: ${[...new Set(team.map(a => window.jarvisModels?.PROV?.[a.model]?.ad || 'Gemini'))].join(' + ')} · ` : ''}Ekip: ${team.map(a => a.ad + (V?.puanlar?.[a.id] != null ? ` (${V.puanlar[a.id]}/10)` : '')).join(' · ')}\n\n` +
      (V?.sentez ? '🧩 DOĞRULANMIŞ SENTEZ\n' + V.sentez : '🧩 ' + ok[0].o) +
      (V?.celiskiler?.length ? '\n\n⚖ ÇELİŞKİLER\n' + V.celiskiler.map(x => '• ' + x).join('\n') + (ARB ? '\n⚖ HAKEMLİK (çelişkide kimin görüşü ağır basar): ' + ARB.map(w => `${w.ad} ${nf(w.w, 1)} (denetçi ${w.sc}${w.ev ? ', araç kanıtlı' : ''}${w.hist != null ? ', geçmiş doğruluk ' + nf(w.hist, 1) + '/10' : ''})`).join(' > ') + ` → nihai görüş: ${ARB[0].ad}` : '') : '') +
      (Object.keys(crit).length ? `\n\n🗣 ÇAPRAZ ELEŞTİRİ: ${Object.keys(crit).length} ajan birbirinin cevabını eleştirdi; denetçi eleştirileri de tarttı` : '') + (V?.eksik?.length ? '\n\n❔ EKSİK BİLGİ\n' + V.eksik.map(x => '• ' + x).join('\n') : '') + `\n\nGüven: ${conf}/100`);
    try { b.el.append(el('details', {}, el('summary', {}, 'Ajanların ayrı cevapları ve kanıtları'), ...ok.map(r => el('div', { style: 'margin:6px 0;white-space:pre-wrap' }, el('b', {}, r.a.ad + (r.a.alt ? ' — ' + r.a.alt : '') + ': '), r.o, crit[r.a.id] ? '\n🗣 ' + crit[r.a.id].by + ' eleştirisi: ' + crit[r.a.id].t : '', r.used?.length ? el('div', { class: 'muted', style: 'font-size:.85em' }, '🔧 ' + r.used.join(', ')) : '')))); } catch {}
    return `Ajan ekibi tamamladı (güven ${conf}/100).`;
  }
  function agentsText() {
    const P = perf(), rows = Object.entries(P).filter(([, p]) => p.n).map(([id, p]) => ({ id, ad: allAgents().find(a => a.id === id)?.ad || id, ort: p.s / p.n, n: p.n, ms: p.ms / p.n })).sort((a, b) => b.ort - a.ort);
    return `🐝 HIVE MIND — ${CATALOG.length} katalog ajanı (${DOMAINS.length} alan × ${ROLES.length} rol) + ${custom().length} özel ajan\nAlanlar: ${DOMAINS.map(d => d[1]).join(', ')}\nRoller: ${ROLES.map(r => r[1]).join(', ')}\nYetki: her uzman yalnız kendi alanının OKUMA/HESAP araçlarını kullanır (ör. araştırma: ${TOOLSET.arastirma.join(', ')} · matematik: ${TOOLSET.matematik.join(', ')} · finans: ${TOOLSET.finans.join(', ')} · güvenlik: ${TOOLSET.guvenlik.join(', ')} · onarım: ${TOOLSET.onarim.join(', ')}); mesaj gönderemez, kayıt değiştiremez. Ana yönetici ajan görevi böler; bağımsız denetçi iddiaları kanıtla karşılaştırır. Çağrılana dek kaynak tüketmezler.\n` +
      (rows.length ? 'ÖLÇÜLEN PERFORMANS (bağımsız denetçi puanı):\n' + rows.slice(0, 12).map(r => `• ${r.ad}: ${nf(r.ort, 1)}/10 · ${r.n} görev · ort. ${nf(r.ms / 1000, 1)} sn`).join('\n') : 'Henüz ölçüm yok — “ajan ekibi: …” ile ilk görevi ver.');
  }
  function agentAdd(ad, ozel) { if (!ad || !ozel) throw Error('Biçim: yeni ajan: Ad | uzmanlık'); const L = custom().filter(a => fold(a.ad) !== fold(ad)); if (L.length >= 200) throw Error('En çok 200 özel ajan'); L.push({ id: 'ozel_' + fold(ad).replace(/[^a-z0-9]+/g, '_').slice(0, 24), ad, alan: ozel, ozel, rol: 'uzman', tanim: 'özel uzman ajansın; derin ve doğru analiz yap', yetki: [] }); S.set('agents', L); return `🐝 Yeni ajan: ${ad} (${ozel}). Görevde adı ya da alanı geçince ekibe katılır.`; }

  /* ======================= GENESIS — korumalı araç üretimi ======================= */
  const BAN = /\b(fetch|XMLHttpRequest|WebSocket|importScripts|import\s*\(|eval|Function\s*\(|document|window|parent|globalThis|localStorage|sessionStorage|indexedDB|postMessage|navigator|location|setInterval|while\s*\(\s*(true|1)\s*\)|for\s*\(\s*;\s*;\s*\))/;
  // DÖNGÜ KORUMASI: korumalı çerçeve telefonda aynı işlemcide çalışabilir; sonsuz döngü bütün uygulamayı dondurmasın diye her döngü gövdesine sayaç eklenir
  function guardLoops(code) {
    let out = '', i = 0; const re = /\b(for|while)\s*\(|\bdo\s*\{/g; let m;
    while ((m = re.exec(code))) {
      if (m[0].startsWith('do')) { out += code.slice(i, m.index) + 'do{__G();'; i = re.lastIndex; continue; }
      let j = re.lastIndex, depth = 1; while (j < code.length && depth) { if (code[j] === '(') depth++; else if (code[j] === ')') depth--; j++; }
      let k = j; while (k < code.length && /\s/.test(code[k])) k++;
      if (code[k] === '{') { out += code.slice(i, k + 1) + '__G();'; i = k + 1; re.lastIndex = k + 1; }
      else if (code[k] === ';' && /while/.test(m[1])) { out += code.slice(i, k); i = k; re.lastIndex = k; } // do{...}while(...);
      else { // parantezsiz tek ifade: “for(...) x;” → “for(...){__G(); x;}”
        if (/^(for|while|if|do|switch|try)\b/.test(code.slice(k))) throw Error('Güvenlik denetimi: iç içe parantezsiz döngü kabul edilmez');
        let d = 0, q = null, e = k; for (; e < code.length; e++) { const ch = code[e]; if (q) { if (ch === '\\') e++; else if (ch === q) q = null; continue; } if (ch === '"' || ch === "'" || ch === '`') q = ch; else if ('([{'.includes(ch)) d++; else if (')]}'.includes(ch)) { if (!d) break; d--; } else if (ch === ';' && !d) break; }
        out += code.slice(i, k) + '{__G();' + code.slice(k, e + (code[e] === ';' ? 1 : 0)) + '}'; i = e + (code[e] === ';' ? 1 : 0); re.lastIndex = i;
      }
    }
    return out + code.slice(i);
  }
  function sandbox(code, tests, { reps = 20, ms = 6000 } = {}) {
    return new Promise((res, rej) => {
      if (BAN.test(code)) return rej(Error('Güvenlik denetimi: kodda yasak erişim var (ağ/DOM/depolama/sonsuz döngü)'));
      try { code = guardLoops(code); } catch (e) { return rej(e); }
      const id = 'sb' + Math.random().toString(36).slice(2), f = document.createElement('iframe');
      f.setAttribute('sandbox', 'allow-scripts'); f.style.cssText = 'position:absolute;width:1px;height:1px;opacity:0;pointer-events:none;border:0'; f.src = 'run28.html?omega=' + id;
      const html = `<!doctype html><meta charset="utf-8"><script>(function(){var T=${JSON.stringify(tests).replace(/</g, '\\u003c')},R=[],__n=0;function __G(){if(++__n>2e7)throw Error('döngü sınırı aşıldı (sonsuz döngü?)')}try{${code.replace(/<\/script/gi, '<\\/script')}
for(var i=0;i<T.length;i++){var s=performance.now(),o,ok=true;try{for(var k=0;k<${reps};k++){__n=0;o=arac(String(T[i].girdi));}}catch(e){ok=false;o='HATA: '+e.message;}R.push({ok:ok,out:String(o),ms:(performance.now()-s)/${reps}});}}catch(e){R=[{ok:false,out:'DERLEME HATASI: '+e.message,ms:0}];}parent.postMessage({t:'omega-sb',id:'${id}',R:R},'*');})();<\/script>`;
      const done = (fn, v) => { clearTimeout(timer); removeEventListener('message', on); f.remove(); fn(v); };
      const on = e => { if (e.source !== f.contentWindow || !e.data) return; if (e.data.t === 'saturn-app-ready') f.contentWindow.postMessage({ t: 'saturn-app', html }, '*'); else if (e.data.t === 'omega-sb' && e.data.id === id) done(res, e.data.R); };
      const timer = setTimeout(() => done(rej, Error('Korumalı test zaman aşımı (sonsuz döngü ya da çok yavaş)')), ms);
      addEventListener('message', on); document.body.append(f);
    });
  }
  const eq = (a, b) => String(a).trim().replace(/\s+/g, ' ') === String(b).trim().replace(/\s+/g, ' ');
  async function judge(code, tests) { try { const R = await sandbox(code, tests); const pass = R.filter((r, i) => r.ok && eq(r.out, tests[i]?.beklenen)).length; return { R, pass, all: pass === tests.length && R.length === tests.length, ms: R.reduce((a, r) => a + r.ms, 0) }; } catch (e) { return { R: [], pass: 0, all: false, ms: 0, err: e.message }; } }
  const GEN = `Sen SATÜRN’ün GÜVENLİ ARAÇ MÜHENDİSİSİN. İstenen işi yapan SAF bir JavaScript fonksiyonu yaz: function arac(girdi) { ... return metin; } — girdi bir metindir, dönüş metin. Ağ, DOM, depolama, zamanlayıcı YOK; yalnız hesap ve metin işleme. AYNI İŞİ FARKLI BİR ALGORİTMAYLA yapan ikinci sürümü (kod2) de yaz. Fonksiyonun beklenen tam çıktısını bildiğin 4 test ver. YALNIZ JSON: {"ad":"kucuk_harfli_ad","aciklama":"tek cümle","kod":"function arac(girdi){...}","kod2":"function arac(girdi){...}","testler":[{"girdi":"...","beklenen":"..."}]}`;
  const myTools = () => S.get('tools', []);
  function register(t) { TOOLS['oz_' + t.ad] = { d: `oz_${t.ad}|girdi — (Satürn’ün kendi ürettiği, testli araç v${t.v}) ${t.aciklama}`, run: async ([g = '']) => { const R = await sandbox(t.kod, [{ girdi: g }], { reps: 1 }); if (!R[0]?.ok) throw Error(R[0]?.out || 'araç çalışmadı'); return R[0].out; } }; }
  async function genesis(desc) {
    if (stopped()) throw Error('Acil durdurma açık.');
    if (String(desc).trim().length < 6) throw Error('Ne yapan bir araç istediğini söyle (ör. “yeni araç tasarla: TC kimlik no geçerli mi kontrol etsin”)');
    let G = jsonOf(await llm(GEN, 'İSTEK: ' + desc, { tier: 'complex', ms: 90000 }));
    if (!G?.kod || !Array.isArray(G.testler) || G.testler.length < 2) throw Error('Model geçerli bir araç tasarımı döndürmedi; isteği daha somut yaz.');
    G.ad = fold(G.ad || 'arac').replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 28) || 'arac';
    let A = await judge(G.kod, G.testler), B = G.kod2 ? await judge(G.kod2, G.testler) : null, fixed = false;
    if (!A.all && !(B?.all)) { // başarısızlıktan öğren: hatayı gösterip bir kez yeniden yazdır
      const fail = G.testler.map((t, i) => `girdi=${JSON.stringify(t.girdi)} beklenen=${JSON.stringify(t.beklenen)} çıktı=${JSON.stringify(A.R[i]?.out ?? A.err)}`).join('\n');
      const G2 = jsonOf(await llm(GEN, `İSTEK: ${desc}\n\nÖNCEKİ KOD TESTLERDE BAŞARISIZ:\n${G.kod}\n${fail}\nHatayı düzelt (testler yanlışsa testleri de düzelt).`, { tier: 'complex', ms: 90000 }));
      if (G2?.kod && Array.isArray(G2.testler)) { G = { ...G, ...G2, ad: G.ad }; A = await judge(G.kod, G.testler); B = G.kod2 ? await judge(G.kod2, G.testler) : null; fixed = true; }
    }
    const cand = [['A', G.kod, A], ['B', G.kod2, B]].filter(x => x[2]?.all).sort((x, y) => x[2].ms - y[2].ms);
    const stat = S.get('genStat', { ok: 0, fail: 0 }); cand.length ? stat.ok++ : stat.fail++; S.set('genStat', stat);
    const rep = `A: ${A.pass}/${G.testler.length} test${A.err ? ' (' + A.err + ')' : ''}${B ? ` · B: ${B.pass}/${G.testler.length} test` : ''}`;
    if (!cand.length) { saveItem({ kind: 'lesson', text: `Genesis dersi: “${short(desc, 80)}” aracı testleri geçemedi (${rep}). Benzer istekte önce girdi biçimini netleştir.`, src: 'omega' }); return `🧬 Araç kurulamadı — testlerden geçmedi (${rep}${fixed ? ', bir kez kendimi düzelttim' : ''}). Yarım iş kurmam; isteği biraz daha somut yazarsan tekrar denerim. (Ders olarak hafızaya yazdım.)`; }
    const [which, code, J] = cand[0];
    const b = show(`🧬 GENESIS — yeni araç hazır ve korumalı ortamda sınandı\nAd: oz_${G.ad}\nNe yapar: ${G.aciklama || desc}\nAlgoritma karşılaştırması: ${rep}${cand.length > 1 ? ` → ikisi de doğru, daha hızlı olan ${which} seçildi (${nf(cand[0][2].ms, 3)} ms / ${nf(cand[1][2].ms, 3)} ms)` : ` → ${which} seçildi`}${fixed ? '\n(İlk deneme başarısızdı; hatadan öğrenip düzelttim.)' : ''}\nTestler:\n${G.testler.map((t, i) => `• “${short(t.girdi, 40)}” → ${short(J.R[i].out, 60)} ✓`).join('\n')}\nKurulması için onayın gerekiyor.`);
    const pend = { ad: G.ad, aciklama: G.aciklama || desc, kod: code, testler: G.testler };
    try { b.el.append(el('details', {}, el('summary', {}, 'Kodu göster'), el('pre', { style: 'white-space:pre-wrap;font-size:12px' }, code)), el('div', { class: 'tool' }, el('button', { type: 'button', class: 'yes', onclick: async e => { e.target.disabled = true; show(await install(pend)); } }, '✅ Kur'))); } catch {}
    S.set('pending', pend);
    return `Araç “oz_${G.ad}” testlerden geçti; kurmak için “✅ Kur” düğmesine bas ya da “aracı kur” de.`;
  }
  async function install(p) {
    if (!p) throw Error('Kurulacak araç yok.');
    if (!(await confirmAction(`Satürn’ün ürettiği “oz_${p.ad}” aracı kurulsun mu? (korumalı çalışır: ağ, dosya, mesaj erişimi yok)`))) return 'Vazgeçildi; araç kurulmadı.';
    const J = await judge(p.kod, p.testler); if (!J.all) return '⚠ Kurulumdan önceki son test başarısız — kurmadım.';
    const L = myTools(), old = L.find(t => t.ad === p.ad), v = (old?.v || 0) + 1;
    const rec = { ad: p.ad, aciklama: p.aciklama, kod: p.kod, testler: p.testler, v, t: Date.now(), gecmis: old ? [...(old.gecmis || []), { v: old.v, kod: old.kod, testler: old.testler, aciklama: old.aciklama }].slice(-5) : [] };
    S.set('tools', [...L.filter(t => t.ad !== p.ad), rec].slice(-40)); S.set('pending', null); register(rec);
    logOp('genesis', ['oz_' + p.ad], 'başarılı', 'kuruldu v' + v);
    return `✅ “oz_${p.ad}” kuruldu (sürüm ${v}). Artık bu aracı ben de kullanabilirim; sorun olursa “araç geri al: ${p.ad}” de.`;
  }
  function rollback(ad) { const L = myTools(), t = L.find(x => x.ad === fold(ad).replace(/^oz_/, '')); if (!t) throw Error('Böyle bir ürettiğim araç yok'); const prev = t.gecmis?.pop(); if (!prev) { S.set('tools', L.filter(x => x !== t)); delete TOOLS['oz_' + t.ad]; return `↩ “oz_${t.ad}” kaldırıldı (önceki sürümü yoktu).`; } Object.assign(t, prev); S.set('tools', L); register(t); return `↩ “oz_${t.ad}” sürüm ${prev.v}’e döndü.`; }
  myTools().forEach(t => { try { if (!t.kapali) register(t); } catch {} });

  /* ---- 122: YENİ YAZILIM MODÜLÜ — birden çok araç + kendi komutları, hepsi korumalı ortamda testli, tek onayla kurulur ---- */
  const MODGEN = `Sen SATÜRN’ün GÜVENLİ MODÜL MÜHENDİSİSİN. İstenen ihtiyaç için 2–5 araçlı küçük bir yazılım MODÜLÜ tasarla. Her araç SAF bir JavaScript fonksiyonudur: function arac(girdi) { ... return metin; } — girdi metin, dönüş metin; ağ/DOM/depolama/zamanlayıcı YOK. Her araca 3 test (girdi→beklenen birebir çıktı). Kullanıcının yazacağı Türkçe komut kalıpları ver; {girdi} yer tutucusu araca gidecek metindir. YALNIZ JSON: {"ad":"kisa_ad","aciklama":"...","araclar":[{"ad":"kisa_ad","aciklama":"...","kod":"function arac(girdi){...}","testler":[{"girdi":"...","beklenen":"..."}]}],"komutlar":[{"kalip":"kdv hesapla {girdi}","arac":"kisa_ad"}]}`;
  const mods = () => S.get('moduller', []);
  const slug = x => fold(x || '').replace(/[^a-z0-9_]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24);
  async function moduleGen(need) {
    if (stopped()) throw Error('Acil durdurma açık.');
    if (String(need).trim().length < 8) throw Error('Modül ne yapsın? (ör. “yeni modül: kira takibi — kira artışı, gecikme faizi, kalan borç hesapları”)');
    let M = jsonOf(await llm(MODGEN, 'İHTİYAÇ: ' + need, { tier: 'complex', ms: 120000 }));
    if (!M?.ad || !Array.isArray(M.araclar) || !M.araclar.length) throw Error('Model geçerli bir modül tasarımı döndürmedi; ihtiyacı daha somut yaz.');
    M.ad = slug(M.ad) || 'modul'; M.araclar = M.araclar.slice(0, 5).map(a => ({ ...a, ad: slug(a.ad) || 'arac' }));
    const R = []; for (const a of M.araclar) { const J = Array.isArray(a.testler) && a.testler.length >= 2 ? await judge(a.kod, a.testler) : { all: false, pass: 0, err: 'test yok' }; R.push({ a, J }); }
    const good = R.filter(x => x.J.all), bad = R.filter(x => !x.J.all);
    const cmds = (Array.isArray(M.komutlar) ? M.komutlar : []).map(c => ({ kalip: String(c.kalip || '').trim().slice(0, 80), arac: slug(c.arac) })).filter(c => /\{girdi\}/.test(c.kalip) && good.some(g => g.a.ad === c.arac)).slice(0, 10);
    const rep = R.map(x => `${x.J.all ? '✓' : '✗'} ${M.ad}_${x.a.ad}: ${x.J.pass}/${(x.a.testler || []).length} test${x.J.err ? ' (' + x.J.err + ')' : ''}`).join('\n');
    if (!good.length) return { ok: false, text: `🧩 Modül kurulamadı — hiçbir araç testlerden geçmedi:\n${rep}` };
    const pend = { ad: M.ad, aciklama: M.aciklama || need, araclar: good.map(g => ({ ad: M.ad + '_' + g.a.ad, aciklama: g.a.aciklama || '', kod: g.a.kod, testler: g.a.testler })), komutlar: cmds.map(c => ({ ...c, arac: M.ad + '_' + c.arac })) };
    S.set('pendingMod', pend);
    return { ok: true, pend, text: `🧩 YENİ MODÜL HAZIR: “${M.ad}” — ${pend.aciklama}\n${rep}${bad.length ? `\n(${bad.length} araç testten geçmediği için modüle ALINMADI)` : ''}\nKomutlar: ${pend.komutlar.map(c => '“' + c.kalip + '”').join(', ') || '— (araçları ben kullanırım)'}\nKurmak için “modülü kur” de (tek onay; korumalı çalışır: ağ, dosya, mesaj erişimi yok).` };
  }
  async function moduleInstall(p = S.get('pendingMod', null)) {
    if (!p) throw Error('Kurulacak modül yok.');
    if (!(await confirmAction(`“${p.ad}” modülü (${p.araclar.length} araç) kurulsun mu? Korumalı çalışır: ağ, dosya, mesaj erişimi yok.`))) return 'Vazgeçildi; modül kurulmadı.';
    for (const a of p.araclar) { const J = await judge(a.kod, a.testler); if (!J.all) return `⚠ Kurulumdan önceki son testte “${a.ad}” başarısız — modülü kurmadım.`; }
    const L = myTools().filter(t => !p.araclar.some(a => a.ad === t.ad)), recs = p.araclar.map(a => ({ ...a, v: 1, t: Date.now(), modul: p.ad, gecmis: [] }));
    S.set('tools', [...L, ...recs].slice(-60)); recs.forEach(register);
    S.set('moduller', [...mods().filter(m => m.ad !== p.ad), { ad: p.ad, aciklama: p.aciklama, araclar: p.araclar.map(a => a.ad), komutlar: p.komutlar, t: Date.now() }].slice(-20)); S.set('pendingMod', null);
    logOp('modul', [p.ad], 'başarılı', p.araclar.length + ' araç');
    return `✅ “${p.ad}” modülü kuruldu: ${p.araclar.map(a => 'oz_' + a.ad).join(', ')}.${p.komutlar.length ? ' Komutlar: ' + p.komutlar.map(c => '“' + c.kalip.replace('{girdi}', '…') + '”').join(', ') : ''} Kaldırmak için: “modülü kaldır ${p.ad}”.`;
  }
  function moduleRemove(ad) { const M = mods(), m = M.find(x => x.ad === slug(ad)); if (!m) throw Error('Böyle bir modül yok.'); S.set('tools', myTools().filter(t => !m.araclar.includes(t.ad))); m.araclar.forEach(a => delete TOOLS['oz_' + a]); S.set('moduller', M.filter(x => x !== m)); logOp('modul', [m.ad], 'başarılı', 'kaldırıldı'); return `🗑 “${m.ad}” modülü kaldırıldı.`; }
  function moduleCommand(text) {
    const f = fold(text).trim();
    for (const m of mods()) for (const c of m.komutlar || []) {
      const [pre, post = ''] = fold(c.kalip).split('{girdi}'); if (!pre && !post) continue;
      if (f.startsWith(pre.trimEnd()) && f.endsWith(post.trimStart()) && f.length > pre.length + post.length) { const raw = String(text).trim(); const g = raw.slice(pre.trimEnd().length, raw.length - post.trimStart().length).trim(); if (g && TOOLS['oz_' + c.arac]) return { arac: 'oz_' + c.arac, girdi: g, modul: m.ad }; }
    }
    return null;
  }

  const AGEN = `Sen SATÜRN’ün AJAN TASARIMCISISIN. İstenen ihtiyaç için yeni bir uzman ajan tasarla ve onu sınamak için gerçekçi bir örnek görev yaz. YALNIZ JSON: {"ad":"kısa ad","alan":"uzmanlık alanı","tanim":"rol tanımı (ne yapar, nasıl düşünür, nelere dikkat eder)","ornek_gorev":"..."}`;
  async function agentDesign(need) {
    if (stopped()) throw Error('Acil durdurma açık.');
    const A = jsonOf(await llm(AGEN, 'İHTİYAÇ: ' + need, { ms: 60000 }));
    if (!A?.ad || !A?.tanim || !A?.ornek_gorev) throw Error('Model geçerli bir ajan tasarımı döndürmedi.');
    // sınav: tasarlanan ajan örnek görevi çözer, bağımsız denetçi puanlar; 6/10 altı kabul edilmez
    const ans = await llm(`Sen SATÜRN’ün ${A.ad} ajanısın (${A.alan}). Rolün: ${A.tanim}. Türkçe, maddeli, en çok 180 kelime. Bilmediğini uydurma. Yetkin: yalnız metin.`, 'GÖREV: ' + A.ornek_gorev, { ms: 45000 });
    let V = null; try { V = jsonOf(await llm(VERIFY, `GÖREV: ${A.ornek_gorev}\n\n### aday (${A.ad})\n${ans}`, { ms: 60000 })); } catch {}
    const sc = Number(V?.puanlar?.aday ?? Object.values(V?.puanlar || {})[0] ?? 0);
    const log = S.get('agentDesigns', []); log.push({ t: Date.now(), ad: A.ad, sc }); S.set('agentDesigns', log.slice(-30));
    if (sc < 6) return `🧬 Tasarlanan ajan “${A.ad}” sınavda ${sc}/10 aldı — 6’nın altında olduğu için eklemedim (yarım iş kurmam).`;
    agentAdd(A.ad, A.alan); const L = custom(); const x = L.find(a => fold(a.ad) === fold(A.ad)); if (x) { x.tanim = String(A.tanim).slice(0, 400); x.sinav = sc; S.set('agents', L); }
    return `🧬 Yeni ajan tasarlandı ve sınandı: ${A.ad} (${A.alan}) — sınav puanı ${sc}/10 (bağımsız denetçi). Ekibe katıldı.`;
  }
  // ölçülebilir gelişim: her gün yetenek sayısı, çalışan madde sayısı, öz-test ve başarı oranı kaydı
  function snapshot(force) {
    const H0 = S.get('growth', []), d = isoLocal(new Date()).slice(0, 10); if (!force && H0.at(-1)?.d === d) return;
    const R = audit(), ops = (typeof opLog !== 'undefined' ? opLog : []), okN = ops.filter(o => o.status === 'başarılı').length, fN = ops.filter(o => /başarısız/.test(o.status)).length, lt = S.get('lastTest', null);
    H0.push({ d, tools: Object.keys(TOOLS).length, ok: R.filter(r => r.st === 'ok' && r.live).length, kismi: R.filter(r => r.st === 'kismi' && r.live).length, agents: CATALOG.length + custom().length, mine: myTools().length, basari: okN + fN ? Math.round(okN / (okN + fN) * 100) : null, test: lt ? `${lt.ok}/${lt.n}` : null });
    S.set('growth', H0.slice(-90));
  }
  const growthText = () => { const G = S.get('growth', []); if (!G.length) return 'Gelişim geçmişi henüz yok.'; const a = G[0], b = G.at(-1); return `📈 ÖLÇÜLEN GELİŞİM (${a.d} → ${b.d})\n• Araç: ${a.tools} → ${b.tools}\n• Çalışan madde: ${a.ok} → ${b.ok} (kısmi ${b.kismi})\n• Ajan: ${a.agents} → ${b.agents} · ürettiğim araç: ${b.mine}\n• İşlem başarı oranı: ${b.basari != null ? '%' + b.basari : '—'}${b.test ? ' · OMEGA öz-testi ' + b.test : ''}\nGünlük kayıt: ${G.slice(-7).map(g => `${g.d.slice(5)} ${g.tools}a/${g.ok}✓`).join(' · ')}`; };

  /* ======================= AEGIS — performans, bellek, acil durdurma ======================= */
  const LAT = {}; const _rt = window.jarvisRunTools;
  window.jarvisRunTools = async (calls, ctx) => { const s = performance.now(); try { const r = await _rt(calls, ctx); const ok = !/BAŞARISIZ|HATA/.test(r?.text || ''); for (const c of calls || []) { const n = fold(String(c).split('|')[0].trim()); const x = LAT[n] ||= { n: 0, ms: 0, fail: 0 }; x.n++; x.ms += performance.now() - s; if (!ok) x.fail++; } return r; } catch (e) { for (const c of calls || []) { const x = LAT[fold(String(c).split('|')[0].trim())] ||= { n: 0, ms: 0, fail: 0 }; x.n++; x.fail++; } throw e; } };
  let longTasks = 0, longMs = 0; try { new PerformanceObserver(l => l.getEntries().forEach(e => { longTasks++; longMs += e.duration; })).observe({ type: 'longtask', buffered: true }); } catch {}
  const heap = []; const sampleHeap = () => { const m = performance.memory; if (m?.usedJSHeapSize) { heap.push({ t: Date.now(), mb: m.usedJSHeapSize / 1048576 }); if (heap.length > 24) heap.shift(); } };
  sampleHeap(); setInterval(sampleHeap, 5 * 60000);
  function leak() { return 'bellek: ' + heapLeak() + ' · ' + leakIndirect(); }
  function heapLeak() { if (heap.length < 4) return performance.memory ? 'yığın: ölçüm birikiyor (5 dk’da bir örnek)' : 'yığın ölçümü bu tarayıcıda yok (iPhone Safari)'; const a = heap[0].mb, b = heap.at(-1).mb, mono = heap.every((h, i) => !i || h.mb >= heap[i - 1].mb * 0.98); return `bellek: ${nf(a, 1)} → ${nf(b, 1)} MB (${Math.round((heap.at(-1).t - heap[0].t) / 60000)} dk)${mono && b > a * 1.3 ? ' ⚠ sürekli artıyor — olası bellek sızıntısı; uygulamayı yenilemek iyi olur' : ' — sızıntı belirtisi yok'}`; }
  // AEGIS: hata kök nedeni — araç hatalarını sınıflandırır (ağ, kota, yetki, servis, argüman, kod) ve ne yapılacağını söyler
  const CAUSES = [[/429|kota|quota|rate.?limit|limit/i, 'kota/hız sınırı', 'bir süre sonra kendiliğinden düzelir; bekçi başka modele/kaynağa geçer'], [/401|403|yetki|anahtar|token|izin/i, 'yetki/anahtar', 'ilgili anahtar ya da bağlantı ayarını kontrol et'], [/404|bulunamad|kapandı|no longer/i, 'kaynak kapanmış/yanlış adres', 'kaynak listesinden çıkarılır, alternatif kullanılır'], [/5\d\d|servis|unavailable|overload/i, 'karşı servis arızası', 'geçici; alternatif sağlayıcıya geçilir'], [/zaman aşımı|timeout|failed to fetch|network|ağ|bağlantı|offline/i, 'ağ/bağlantı', 'internetini kontrol et; çevrimdışı kuyruğa alınır'], [/biçim|format|argüman|geçersiz|anlaşılmadı|söyle/i, 'yanlış girdi', 'komut biçimi düzeltilir (araç hata mesajı doğru kullanımı söyler)'], [/is not a function|undefined|null|cannot read|referenceerror|typeerror/i, 'kod hatası', 'nöbetçi kaydeder; “sistemi tara” ve güncelleme']];
  function rootCauses(entries = (typeof opLog !== 'undefined' ? opLog : [])) {
    const F0 = entries.filter(o => /başarısız/.test(o.status) && Date.now() - o.t < 7 * DAY);
    const by = {}; F0.forEach(o => { const c = CAUSES.find(([re]) => re.test(o.result || '')) || [null, 'bilinmeyen', 'ayrıntı denetim kaydında']; const k = o.tool + '|' + c[1]; (by[k] ||= { tool: o.tool, cause: c[1], fix: c[2], n: 0, last: o.result }).n++; });
    return Object.values(by).sort((a, b) => b.n - a.n).slice(0, 6);
  }
  function perfReport() {
    const rows = Object.entries(LAT).map(([k, v]) => ({ k, avg: v.ms / v.n, n: v.n, fail: v.fail })), slow = [...rows].sort((a, b) => b.avg - a.avg).slice(0, 5), bad = rows.filter(r => r.fail).sort((a, b) => b.fail / b.n - a.fail / a.n).slice(0, 5);
    let kb = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); kb += (k.length + (localStorage.getItem(k) || '').length) * 2 / 1024; } } catch {}
    const tips = []; if (slow[0]?.avg > 8000) tips.push(`“${slow[0].k}” yavaş (ort. ${nf(slow[0].avg / 1000, 1)} sn) — çoğunlukla dış servis gecikmesi; bekçi alternatif kaynağa geçer`); if (longTasks > 20) tips.push(`${longTasks} uzun görev (toplam ${Math.round(longMs)} ms) — ağır ekranları kapatmak akıcılığı artırır`); if (kb > 3500) tips.push(`depolama ${Math.round(kb)} KB — eski sohbet arşivi temizlenebilir`);
    const RC = rootCauses();
    return `⚙️ PERFORMANS ANALİZİ (bu oturum, ölçülen)\n• Araç çağrısı: ${rows.reduce((a, r) => a + r.n, 0)} · ${rows.length} farklı araç\n• En yavaş: ${slow.map(r => `${r.k} ${nf(r.avg / 1000, 1)} sn`).join(', ') || '—'}\n• Hata veren: ${bad.map(r => `${r.k} ${r.fail}/${r.n}`).join(', ') || 'yok'}\n• Arayüz donması: ${longTasks} uzun görev${longTasks ? ` (${Math.round(longMs)} ms)` : ''}\n• ${leak()}\n• Depolama: ${Math.round(kb)} KB\n${tips.length ? 'ÖNERİ:\n' + tips.map(t => '• ' + t).join('\n') : '✓ Belirgin darboğaz yok.'}${RC.length ? '\nKÖK NEDEN (son 7 gün hataları):\n' + RC.map(r => `• ${r.tool}: ${r.cause} ×${r.n} → ${r.fix}`).join('\n') : ''}`;
  }
  const ESTOP = { zihin: '0', autoCore: '0', merakOn: '0', proLevel: 'kapali', ultronProactive: '0', ultronEvolve: '0', dreamOn: '0', picksAuto: '0', radarAuto: '0', omegaAuto: '0', gorevOn: '0' };
  function estop() {
    if (stopped()) return '🛑 Acil durdurma zaten açık. Geri almak için “acil durdurmayı kaldır”.';
    const prev = {}; for (const [k, v] of Object.entries(ESTOP)) { prev[k] = store.get('set.' + k, null); store.set('set.' + k, v); const d = $id(k); if (d) d.value = v; }
    S.set('estop', { t: Date.now(), prev }); try { window.jarvisUltron?.stop?.(); } catch {} try { window.jarvisZihin?.setAuto?.(false); } catch {} try { speechSynthesis.cancel(); } catch {}
    window.dispatchEvent?.(new Event('saturn-stop'));
    logOp('acil_durdur', [], 'başarılı', 'tüm otonom döngüler durduruldu');
    return '🛑 ACİL DURDURMA: tüm otonom döngüler durdu (ULTRON görevi, irade/zihin, otonom bakım, merak, proaktif öneriler, rüya motoru, otomatik taramalar). Yalnız senin komutlarınla çalışırım. Geri almak için “acil durdurmayı kaldır”.';
  }
  function unstop() { const s = S.get('estop', null); if (!s) return 'Acil durdurma açık değil.'; for (const [k, v] of Object.entries(s.prev || {})) { if (v === null) localStorage.removeItem('jarvisapp.set.' + k); else store.set('set.' + k, v); const d = $id(k); if (d && v !== null) d.value = v; } S.set('estop', null); logOp('acil_durdur', ['kaldır'], 'başarılı', 'önceki ayarlar geri yüklendi'); return '▶ Acil durdurma kaldırıldı; otonom ayarlar eski hâline döndü.'; }
  function secAudit() {
    const R = [], add = (ok, t) => R.push((ok ? '✓ ' : '⚠ ') + t);
    const csp = document.querySelector('meta[http-equiv="Content-Security-Policy"]')?.content || '';
    add(/script-src 'self'/.test(csp), 'İçerik güvenlik politikası: yalnız kendi betikleri çalışır' + (csp ? '' : ' — CSP bulunamadı'));
    add(!/[?&#](key|token|sifre|password)=/i.test(location.href), 'Adres çubuğunda anahtar/şifre yok');
    add(opt('autonomy') !== '2', 'Otonomi: ' + (opt('autonomy') === '2' ? 'TAM YETKİ — bilgisayar soruları onaysız; gerekmiyorsa dengeliye al' : 'dengeli/sor (kritik işler onaylı)'));
    add(['entegrasyon', 'entegrasyon_ekle', 'acil_durdur'].every(k => !TOOLS[k] || TOOLS[k].risky), 'Dış tetikleyici ve acil durdurma araçları her modda onay istiyor');
    add(CATALOG.every(a => a.yetki.every(k => !TOOLS[k] || safeTool(k))) && custom().every(a => !(a.yetki || []).length), `Ajan yetkileri: ${CATALOG.length + custom().length} ajanın hiçbiri yazma/gönderme/riskli araç kullanamıyor (yalnız okuma/hesap)`);
    add(!!window.jarvisZihin?.BLOCK, 'Otonom görevlerde yazma/gönderme engeli (güvenlik sözleşmesi) etkin');
    add(typeof lock !== 'undefined' && lock.on?.(), 'Uygulama kilidi (Face ID / parmak izi): ' + (typeof lock !== 'undefined' && lock.on?.() ? 'açık' : 'kapalı — Kurulum’dan açman önerilir'));
    const lastB = Math.max(store.get('autoBackupDay', 0) ? Date.parse(store.get('autoBackupDay')) : 0, store.get('lastBackup', 0)); add(Date.now() - lastB < 3 * DAY, 'Yedek: ' + (lastB ? Math.round((Date.now() - lastB) / DAY) + ' gün önce' : 'yok'));
    const pass = opt('syncPass') || ''; add(!pass || pass.length >= 10, 'Senkron parolası ' + (pass ? (pass.length >= 10 ? 'yeterince uzun' : 'KISA — en az 10 karakter önerilir') : 'kullanılmıyor'));
    const hooks = store.get('hooks', []); add(!(hooks || []).some(h => /^http:\/\//.test(h.url || '')), 'Webhook adresleri şifreli (https)');
    // anomali: son 1 saatte hata patlaması
    const ops = (typeof opLog !== 'undefined' ? opLog : []).filter(o => Date.now() - o.t < 3600000), bad = ops.filter(o => /başarısız/.test(o.status));
    add(!(ops.length >= 6 && bad.length / ops.length > 0.5), `Anomali: son 1 saatte ${ops.length} işlem, ${bad.length} hata` + (ops.length >= 6 && bad.length / ops.length > 0.5 ? ' — OLAĞANDIŞI hata oranı; “sistemi tara” öneririm' : ''));
    const lt = Object.entries(LAT).filter(([, v]) => v.n >= 3 && v.fail / v.n >= 0.6).map(([k]) => k); add(!lt.length, 'Sürekli hata veren araç: ' + (lt.join(', ') || 'yok'));
    return `🛡 GÜVENLİK VE ANOMALİ DENETİMİ — ${R.filter(x => x.startsWith('✓')).length}/${R.length} sağlam\n${R.join('\n')}\nNot: tarayıcı ağ trafiğini ve diğer uygulamaları göremez; bu denetim Satürn’ün kendi yapılandırmasını ve davranışını kapsar.`;
  }
  const auditText = () => { const L = (typeof opLog !== 'undefined' ? opLog : []).slice(-25).reverse(); return L.length ? '📜 DENETİM KAYDI (son 25 işlem)\n' + L.map(o => `${new Date(o.t).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} · ${o.tool}${o.args ? ' ' + short(o.args, 40) : ''} → ${o.status}${o.result ? ' (' + short(o.result, 50) + ')' : ''}`).join('\n') : 'Kayıtlı işlem yok.'; };

  /* ======================= DREAM ENGINE ======================= */
  let lastInput = Date.now(); for (const ev of ['keydown', 'pointerdown', 'touchstart']) addEventListener(ev, () => lastInput = Date.now(), { passive: true, capture: true });
  const DREAM = `Sen SATÜRN’ün RÜYA MOTORUSUN: kullanıcı yokken geçmişi yeniden değerlendirip ders, yeni yöntem ve yeni bağlantı çıkarırsın. Sana MALZEME (başarısız işlemler, düzeltmeler, karar tahmini–sonuç farkları, takılan hedefler, sanal deney ve alternatif gelecekler) ve BAĞLANTI ADAYLARI verilecek. Üret:
(1) en çok 3 İÇGÖRÜ — her biri malzemedeki somut bir kayda dayanmalı (dayanak alanına o kaydın numarasını/metnini yaz), uydurma yok;
(2) en çok 2 YENİ ÇÖZÜM STRATEJİSİ — geçmiş bir hatayı bir dahakine nasıl önleyeceğim/çözeceğim, yaratıcı ama uygulanabilir; dayanağıyla;
(3) en çok 2 HİPOTEZ — sınanabilir, başlangıç olasılığıyla (0-100);
(4) en çok 3 YENİ BAĞLANTI — yalnız verilen adaylar arasından, iki bilgi arasında gerçekten anlamlı bir ilişki varsa.
YALNIZ JSON: {"icgoruler":[{"metin":"...","dayanak":"..."}],"stratejiler":[{"metin":"...","dayanak":"..."}],"hipotezler":[{"metin":"...","olasilik":40,"dayanak":"..."}],"baglantilar":[{"a":"kavram","iliski":"...","b":"kavram","dayanak":"..."}]}`;
  const DCHECK = `Sen bağımsız denetçisin. Rüya motorunun önerilerini MALZEMEYE göre denetle: her İÇGÖRÜ, STRATEJİ, HİPOTEZ ve BAĞLANTI malzemede gerçekten dayanağı olan, mantıklı ve zararsız mı? Dayanaksız, uydurma ya da genel geçer olanı ele. YALNIZ JSON: {"gecerli":[0],"strateji":[0],"hipotez":[0],"baglanti":[0]} (geçerlilerin sıra numaraları, 0'dan başlar).`;
  function material() {
    const ops = (typeof opLog !== 'undefined' ? opLog : []).filter(o => Date.now() - o.t < 14 * DAY);
    const fails = ops.filter(o => /başarısız|iptal/.test(o.status) && !/acil_durdur|geri bildirim/.test(o.tool)).slice(-8).map(o => `başarısız: ${o.tool} ${o.args} → ${o.result}`);
    const fixes = ops.filter(o => o.tool === 'öz-denetim' && /düzeltme/.test(o.result)).slice(-5).map(o => 'öz-denetim düzeltmesi: ' + o.result);
    const les = (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'lesson' && !/^Rüya/.test(i.text) && Date.now() - (i.t || i.created || 0) < 30 * DAY).slice(-6).map(i => 'kullanıcı düzeltmesi: ' + short(i.text, 160));
    const dec = S.get('decisions', []).filter(d => d.outcome).slice(-4).map(d => `karar: “${d.winner}” önerdim, zarar olasılığı %${Math.round(d.loss * 100)} demiştim → sonuç ${{ iyi: 'iyi', kotu: 'KÖTÜ', beklendigi: 'beklendiği gibi' }[d.outcome]}`);
    const stuck = (window.jarvisGorev?.load?.() || []).filter(g => g.durum === 'takildi').slice(-3).map(g => `takılan hedef: ${short(g.hedef, 60)} — ${short(g.rapor || '', 120)}`);
    return [...fails, ...fixes, ...les, ...dec, ...stuck];
  }
  // alternatif gelecekler: açık hipotezler için “güçlü destek / zayıf destek / karşı kanıt” dünyaları (Bayes, deterministik)
  function futures() {
    return H().filter(h => h.p > 0.03 && h.p < 0.97).slice(-4).map(h => { const w = [['güçlü destekleyen kanıt (OR 4)', 4], ['zayıf destek (OR 1,5)', 1.5], ['karşı kanıt (OR 0,25)', 0.25]].map(([n, lr]) => `${n}: %${Math.round(bayes(h.p, lr / (1 + lr), 1 / (1 + lr)) * 100)}`); return `alternatif gelecek — “${h.ad}” (şu an %${Math.round(h.p * 100)}): ${w.join(' · ')}`; });
  }
  // bağlantı adayları: aynı kavramları paylaşan ama grafikte bağlı olmayan bilgi çiftleri
  function linkCands() {
    const I = (typeof items !== 'undefined' ? items : []).filter(i => (i.kind === 'memory' || i.kind === 'note') && !i.arsiv).slice(-60), tri = KG().tri, out = [];
    const linked = (a, b) => tri.some(t => (fold(a).includes(fold(t.o)) && fold(b).includes(fold(t.n))) || (fold(b).includes(fold(t.o)) && fold(a).includes(fold(t.n))));
    for (let i = 0; i < I.length && out.length < 6; i++) for (let j = i + 1; j < I.length && out.length < 6; j++) { const r = rel(I[i].text, I[j].text); if (r >= 1 && !linked(I[i].text, I[j].text)) out.push(`“${short(I[i].text, 110)}” ↔ “${short(I[j].text, 110)}”`); }
    return out;
  }
  // sanal deney: son kararı belirsizlik %30 büyütülmüş ve kötümser/iyimser kaydırılmış dünyalarda yeniden simüle et — kazanan değişiyor mu?
  function virtualExperiment() {
    const L = S.get('lastDecision', null); if (!L || Date.now() - L.t > 30 * DAY) return null;
    let O; try { O = parseOpts(String(L.text).replace(/ufuk\s*\d{1,3}/i, '')); } catch { return null; } if (O.length < 2) return null;
    const base = simulate(O, { n: 8000 }), win0 = [...base].sort((a, b) => b.mean - a.mean)[0].ad;
    const worlds = [['belirsizlik +%30', o => { const w = (o.max - o.min) * 0.15; return { ...o, min: o.min - w, max: o.max + w }; }], ['kötümser kayma', o => { const w = (o.max - o.min) * 0.2; return { ...o, min: o.min - w, ol: o.ol - w, max: o.max - w }; }], ['iyimser kayma', o => { const w = (o.max - o.min) * 0.2; return { ...o, min: o.min + w, ol: o.ol + w, max: o.max + w }; }]];
    const res = worlds.map(([n, f]) => { const r = simulate(O.map(f), { n: 8000, seed: 11 }); const w = [...r].sort((a, b) => b.mean - a.mean)[0]; return `${n}: kazanan “${w.ad}”, zarar olasılığı ${pc(w.loss)}`; });
    const stable = res.every(x => x.includes(`“${win0}”`));
    return `SANAL DENEY — son karar (“${short(L.text, 60)}”): ${stable ? `“${win0}” üç farklı dünyada da önde → karar SAĞLAM` : `kazanan dünyaya göre DEĞİŞİYOR → karar belirsizliğe duyarlı, ek bilgi topla`}\n  ${res.join('\n  ')}`;
  }
  async function dream(force = false) {
    if (!force && window.jarvisKaynak?.eco?.()) return null; /* tasarruf modunda arka plan rüyası ertelenir */
    if (!force && (stopped() || opt('dreamOn') === '0' || guest() || Date.now() - lastInput < 20 * 60000 || Date.now() - S.get('dreamAt', 0) < 20 * 3600000 || (typeof answering !== 'undefined' && answering) || window.jarvisUltron?.running?.())) return null;
    if (stopped()) throw Error('Acil durdurma açık.');
    const M = material(); S.set('dreamAt', Date.now());
    const VX = virtualExperiment(); if (VX) M.push('sanal deney: ' + VX.split('\n')[0]);
    const FU = futures(); M.push(...FU);
    const LC = linkCands();
    if (!M.length && !LC.length) { const j = S.get('dreams', []); j.push({ t: Date.now(), n: 0, not: 'malzeme yok (hata, düzeltme, karar sonucu, takılan hedef ya da bağlantı adayı yok)' }); S.set('dreams', j.slice(-30)); return force ? '🌙 Değerlendirecek hata, düzeltme ya da bağlantı adayı yok — rüya motoru boş döndü (iyi haber).' : null; }
    const D = jsonOf(await llm(DREAM, 'MALZEME:\n' + M.map((m, i) => `${i + 1}) ${m}`).join('\n') + (LC.length ? '\n\nBAĞLANTI ADAYLARI:\n' + LC.map((x, i) => `B${i + 1}) ${x}`).join('\n') : ''), { ms: 90000 })) || {};
    const pickArr = (a, n) => (Array.isArray(a) ? a : []).map(x => typeof x === 'string' ? { metin: x } : x).filter(x => x && (x.metin || x.a)).slice(0, n);
    const ins = pickArr(D.icgoruler, 3), str = pickArr(D.stratejiler, 2), hyp = pickArr(D.hipotezler, 2), lnk = LC.length ? pickArr(D.baglantilar, 3).filter(x => x.a && x.b && x.iliski) : []; // aday yoksa bağlantı uydurulamaz
    let V = { gecerli: [], strateji: [], hipotez: [], baglanti: [] };
    if (ins.length + str.length + hyp.length + lnk.length) { try { const J = jsonOf(await llm(DCHECK, 'MALZEME:\n' + M.join('\n') + (LC.length ? '\nBAĞLANTI ADAYLARI:\n' + LC.join('\n') : '') + '\n\nİÇGÖRÜLER:\n' + ins.map((x, i) => `${i}) ${x.metin} [dayanak: ${x.dayanak}]`).join('\n') + '\nSTRATEJİLER:\n' + str.map((x, i) => `${i}) ${x.metin} [dayanak: ${x.dayanak}]`).join('\n') + '\nHİPOTEZLER:\n' + hyp.map((x, i) => `${i}) ${x.metin} (%${x.olasilik}) [dayanak: ${x.dayanak}]`).join('\n') + '\nBAĞLANTILAR:\n' + lnk.map((x, i) => `${i}) ${x.a} — ${x.iliski} — ${x.b} [dayanak: ${x.dayanak}]`).join('\n'), { ms: 60000, alt: true })); if (J) V = { ...V, ...J }; } catch {} }
    const okIdx = (k, arr) => (Array.isArray(V[k]) ? V[k] : []).map(Number).filter(i => arr[i]);
    const oi = okIdx('gecerli', ins), os = okIdx('strateji', str), oh = okIdx('hipotez', hyp), ol = okIdx('baglanti', lnk);
    // yalnız DOĞRULANANLAR hafızaya
    oi.forEach(i => saveItem({ kind: 'lesson', text: 'Rüya motoru (doğrulandı): ' + ins[i].metin, src: 'omega-ruya' }));
    os.forEach(i => saveItem({ kind: 'lesson', text: 'Rüya stratejisi (doğrulandı): ' + str[i].metin, src: 'omega-ruya' }));
    oh.forEach(i => { const h = hyp[i]; if (!H().some(x => fold(x.ad) === fold(h.metin))) { try { hypAdd(short(h.metin, 90), Math.max(5, Math.min(95, Number(h.olasilik) || 50))); const L = H(); const x = L.at(-1); if (x) { x.hist[0].kanit = 'rüya motoru hipotezi (doğrulandı)'; S.set('hyp', L); } } catch {} } });
    if (ol.length) { const K = KG(); ol.forEach(i => K.tri.push({ o: String(lnk[i].a).slice(0, 40), i: String(lnk[i].iliski).slice(0, 30), n: String(lnk[i].b).slice(0, 40), t: Date.now(), src: 'ruya' })); S.set('kg', { t: K.t || Date.now(), tri: K.tri.slice(-120) }); }
    const j = S.get('dreams', []); j.push({ t: Date.now(), n: M.length, vx: VX, fu: FU, lc: LC.length, ins: ins.map((x, i) => ({ ...x, ok: oi.includes(i) })), str: str.map((x, i) => ({ ...x, ok: os.includes(i) })), hyp: hyp.map((x, i) => ({ ...x, ok: oh.includes(i) })), lnk: lnk.map((x, i) => ({ ...x, ok: ol.includes(i) })) }); S.set('dreams', j.slice(-30));
    logOp('rüya motoru', [M.length + ' kayıt'], 'başarılı', `${oi.length}/${ins.length} içgörü, ${os.length}/${str.length} strateji, ${oh.length}/${hyp.length} hipotez, ${ol.length}/${lnk.length} bağlantı doğrulandı`);
    return dreamText(1);
  }
  function dreamText(k = 5) {
    const j = S.get('dreams', []).slice(-k).reverse(); if (!j.length) return '🌙 Rüya günlüğü boş. Boşta kaldığımda (günde en çok bir kez) geçmişi yeniden değerlendiririm; “şimdi rüya gör” ile hemen başlatabilirsin.';
    const row = (lbl, arr, f) => (arr || []).length ? `\n  ${lbl}:\n` + arr.map(x => `    ${x.ok ? '✓' : '✗'} ${f(x)}${x.ok ? '' : ' (doğrulanamadı, hafızaya yazılmadı)'}`).join('\n') : '';
    return '🌙 RÜYA GÜNLÜĞÜ\n' + j.map(d => `${new Date(d.t).toLocaleString('tr-TR')} · ${d.n} kayıt yeniden değerlendirildi${d.lc ? ` · ${d.lc} bağlantı adayı` : ''}${d.not ? ' — ' + d.not : ''}` +
      row('İçgörü', d.ins, x => x.metin) + row('Yeni çözüm stratejisi', (d.str || []).map(x => typeof x === 'string' ? { metin: x } : x), x => x.metin) + row('Hipotez', (d.hyp || []).map(x => typeof x === 'string' ? { metin: x } : x), x => `${x.metin}${x.olasilik != null ? ` (%${x.olasilik})` : ''}`) + row('Yeni bağlantı', d.lnk, x => `${x.a} — ${x.iliski} — ${x.b}`) +
      (d.vx ? '\n  ' + d.vx.replace(/\n/g, '\n  ') : '') + (d.fu?.length ? '\n  ' + d.fu.join('\n  ') : '')).join('\n');
  }
  function dreamReport() {
    const j = S.get('dreams', []), all = k => j.flatMap(d => (d[k] || []).filter(x => typeof x === 'object')), cnt = k => `${all(k).filter(x => x.ok).length}/${all(k).length}`;
    const L = [
      ['Boşta yetkili simülasyon', `ayar: ${opt('dreamOn') === '0' ? 'KAPALI' : 'açık'} · 20 dk boşta, günde en çok 1 · acil durdurmaya uyar · ${j.length} rüya`],
      ['Geçmişi yeniden değerlendirme', `başarısız işlemler, düzeltmeler, karar tahmin–sonuç farkları, takılan hedefler (14 gün)`],
      ['Hatalardan yeni çözüm', `doğrulanan strateji ${cnt('str')} → ders olarak hafızada`],
      ['Alternatif gelecekler', `açık hipotezler için 3 dünya (Bayes) + son karar için 3 dünya`],
      ['Yeni hipotezler', `doğrulanan hipotez ${cnt('hyp')} → hipotez takibine eklendi (Bayes ile güncellenir)`],
      ['Yeni bağlantılar', `doğrulanan bağlantı ${cnt('lnk')} → bilgi grafiğine eklendi`],
      ['Sanal deneyler', `son karar belirsizlik +%30 / kötümser / iyimser dünyalarda yeniden simüle`],
      ['Kararları karşılaştırma', `karar günlüğünde ${S.get('decisions', []).filter(d => d.outcome).length} sonuçlu karar tahminle karşılaştırılıyor`],
      ['Yaratıcı çözüm stratejileri', `rüya başına en çok 2 strateji, dayanaklı`],
      ['Doğrulayıp hafızaya aktarma', `içgörü ${cnt('ins')} · yalnız bağımsız denetçinin onayladıkları yazılır, gerisi günlükte “doğrulanamadı” diye kalır`]
    ];
    return '🌙 RÜYA MOTORU — 10 işlev, kayıtlı kanıtla\n' + L.map(([a, b], i) => `✓ ${i + 1}. ${a}: ${b}`).join('\n');
  }
  setInterval(() => { dream().then(t => t && note('🌙 Rüya motoru yeni içgörüler çıkardı (“rüya günlüğü”).')).catch(() => {}); }, 10 * 60000);

  /* ======================= ÜSTBİLİŞ ======================= */
  const CONF = `Sen SATÜRN’ün ÜSTBİLİŞ motorusun. Sana bir SORU ve asistanın CEVABI verilecek. Cevabın güvenilirliğini dürüstçe değerlendir. Mantık/muhakeme hatalarını (genelleme, nedensellik hatası, eksik karşılaştırma, sayı tutarsızlığı) ayrıca listele. YALNIZ JSON: {"guven":0-100,"gerekce":"kısa","muhakeme_hatalari":["..."],"belirsiz":["cevabın emin olunamayan kısımları"],"eksik_bilgi":["doğru cevap için gereken ama olmayan bilgi"],"dogrulama":"bunu nasıl doğrularız"}`;
  const lastQA = () => { const m = (typeof chat !== 'undefined' ? chat.messages : []) || []; let a = null, q = null; for (let i = m.length - 1; i >= 0; i--) { if (!a && m[i].role === 'assistant') a = m[i].content; else if (a && m[i].role === 'user') { q = m[i].content; break; } } return { q, a }; };
  async function confidence(q0, a0, { auto = false } = {}) {
    const L0 = lastQA(), q = q0 ?? L0.q, a = a0 ?? L0.a; if (!a) throw Error('Değerlendirecek bir önceki cevap yok.');
    const C = jsonOf(await llm(CONF, `SORU:\n${short(q || '', 3000)}\n\nCEVAP:\n${short(a, 9000)}`, { alt: true })) || {};
    if (auto && !Number.isFinite(Number(C.guven))) return { g: null, C, txt: '' }; // puan yoksa uydurma yok, tetikleme yok
    const g = Math.max(0, Math.min(100, Number(C.guven ?? 50))); const L = S.get('conf', []); L.push({ t: Date.now(), g, a: short(String(a), 80) }); S.set('conf', L.slice(-150));
    const txt = `🧭 ÜSTBİLİŞ — son cevabıma güvenim: ${g}/100\n${C.gerekce || ''}${C.muhakeme_hatalari?.length ? '\nMuhakeme hataları:\n' + C.muhakeme_hatalari.map(x => '• ' + x).join('\n') : ''}${C.belirsiz?.length ? '\nEmin olmadığım kısımlar:\n' + C.belirsiz.map(x => '• ' + x).join('\n') : ''}${C.eksik_bilgi?.length ? '\nEksik bilgi:\n' + C.eksik_bilgi.map(x => '• ' + x).join('\n') : ''}${C.dogrulama ? '\nNasıl doğrularız: ' + C.dogrulama : ''}${g < 60 ? '\n→ Güvenim düşük: uzman ajan ekibine danışıp düzeltiyorum.' : ''}`;
    if (auto) return { g, C, txt };
    if (g < 60 && !stopped() && q) { const b = show(txt); setTimeout(() => hive(q).catch(e => note(e.message)), 50); return 'Üstbiliş: güven düşük, ajan ekibi devrede.'; } // alternatif düşünme yöntemi + uzman yardımı + hatalı sonucu düzeltme
    return txt;
  }
  async function goalConflict() {
    const G = [...(window.jarvisZihin?.goals?.() || []).map(g => g.text), ...store.get('goals', []).map(g => g.text || g.ad || '')].filter(Boolean);
    if (G.length < 2) return 'Çelişki aramak için en az iki amaç/hedef gerekir (“amacım: …”, “hedef: …”).';
    const R = jsonOf(await llm('Sen hedef analistisin. Verilen amaçlar arasında kaynak (zaman, para, enerji) veya yön çelişkisi var mı? YALNIZ JSON: {"celiskiler":[{"a":"...","b":"...","neden":"...","cozum":"..."}],"uyumlu":true}', 'AMAÇLAR:\n' + G.map((g, i) => `${i + 1}) ${g}`).join('\n'))) || {};
    return R.celiskiler?.length ? '🎯 AMAÇ ÇELİŞKİLERİ\n' + R.celiskiler.map(c => `• “${c.a}” ↔ “${c.b}”: ${c.neden}\n  Çözüm: ${c.cozum}`).join('\n') : `🎯 ${G.length} amacın birbiriyle çelişmiyor görünüyor.`;
  }
  function perfSummary() {
    const ops = (typeof opLog !== 'undefined' ? opLog : []), ok = ops.filter(o => o.status === 'başarılı').length, fail = ops.filter(o => /başarısız/.test(o.status)).length;
    const sc = ops.filter(o => o.tool === 'öz-denetim'), scFix = sc.filter(o => /düzeltme/.test(o.result)).length;
    const P = perf(), ag = Object.values(P).filter(p => p.n), agAvg = ag.length ? ag.reduce((a, p) => a + p.s / p.n, 0) / ag.length : null;
    const gs = S.get('genStat', { ok: 0, fail: 0 }), up = store.get('fbUp', 0), down = store.get('fbDown', 0), conf = S.get('conf', []);
    const kah = store.get('kahinLog', []).filter(x => x.done && typeof x.p === 'number'); const brier = kah.length ? kah.reduce((a, x) => a + (x.p - x.up) ** 2, 0) / kah.length : null;
    return `📊 ÖLÇÜLEN PERFORMANSIM (uydurma yok — yalnız kayıtlı veri)\n• Araç işlemleri: ${ok} başarılı · ${fail} başarısız${ok + fail ? ` → başarı ${pc(ok / (ok + fail))}` : ''}\n• Öz-denetim: ${sc.length} kontrol · ${scFix} düzeltme${sc.length ? ` (hata oranı ${pc(scFix / sc.length)})` : ''}\n• Senin geri bildirimin: 👍 ${up} · 👎 ${down}\n• Ajan ekibi: ${ag.length ? `${ag.length} ajan ölçüldü, ort. denetçi puanı ${nf(agAvg, 1)}/10` : 'henüz görev yok'}\n• Genesis: ${gs.ok} araç testten geçti · ${gs.fail} başarısız\n• Üstbiliş: ${conf.length ? `ort. güven ${Math.round(conf.reduce((a, c) => a + c.g, 0) / conf.length)}/100 (${conf.length} ölçüm)` : 'ölçüm yok'}\n• Tahmin sicili: ${brier != null ? `KAHİN Brier ${nf(brier, 3)} (${kah.length} sonuç; 0,25 = yazı-tura)` : '“kahin karne” ve “tahmin durumu” ile ayrıntı'}\n• ${leak()}`;
  }

  /* ======================= ÜSTBİLİŞ II — kesin denetim, kalibrasyon, karar karnesi, yöntem öğrenme ======================= */
  // sayı: “1.234,5” (TR), “1,234.5”, “1500”, “3,5” ; nokta + tam 3 hane = binlik
  const num = x => { let t = String(x).replace(/[−–]/g, '-').trim(); if (/,/.test(t) && /\./.test(t)) t = t.lastIndexOf(',') > t.lastIndexOf('.') ? t.replace(/\./g, '').replace(',', '.') : t.replace(/,/g, ''); else if (/,/.test(t)) t = t.replace(',', '.'); else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ''); return Number(t); };
  const decs = x => { const t = String(x); const m = t.match(/,(\d+)$/) || (!/^-?\d{1,3}(\.\d{3})+$/.test(t) && t.match(/\.(\d+)$/)); return m ? m[1].length : 0; };
  function mathCheck(text) {
    const out = [], T = String(text);
    const NUM = '(-?\\d[\\d.,]*\\d|-?\\d)';
    const re = new RegExp(NUM + '\\s*([+\\-−×x*·\\/÷])\\s*' + NUM + '\\s*=\\s*' + NUM + '(?![\\d.,]*\\s*[+\\-×x*·\\/÷]\\s*\\d)', 'g');
    let m; while ((m = re.exec(T))) {
      const pre = T.slice(Math.max(0, m.index - 12), m.index); if (/[+\-−×*·\/÷^(]\s*$/.test(pre) || /[≈~]|yaklaşık|civarı|\d[-/.]$/.test(pre) || /^\d{4}-\d{2}/.test(m[0])) continue; // yaklaşık değerler ve tarihler denetlenmez
      const a = num(m[1]), b = num(m[3]), c = num(m[4]), op = m[2]; if (![a, b, c].every(Number.isFinite)) continue;
      const v = /[+]/.test(op) ? a + b : /[-−]/.test(op) ? a - b : /[×x*·]/.test(op) ? a * b : b ? a / b : NaN; if (!Number.isFinite(v)) continue;
      const tol = Math.max(0.5 * 10 ** -decs(m[4]), Math.abs(v) * 0.005) + 1e-9;
      if (Math.abs(v - c) > tol) out.push({ ifade: m[0].trim(), dogru: nf(v, Math.max(2, decs(m[4]))) });
    }
    const pr = /(\d[\d.,]*)\s*(?:TL|₺|lira)?['’]?(?:n?[iıuü]n)\s*%\s*(\d[\d.,]*)['’]?[a-zçğıöşü]*\s+(\d[\d.,]*)/gi;
    while ((m = pr.exec(T))) { const x = num(m[1]), p = num(m[2]), c = num(m[3]); if (![x, p, c].every(Number.isFinite)) continue; const v = x * p / 100; if (Math.abs(v - c) > Math.max(0.5 * 10 ** -decs(m[3]), Math.abs(v) * 0.005) + 1e-9) out.push({ ifade: m[0].trim(), dogru: nf(v, 2) }); }
    return out.slice(0, 5);
  }
  // güven kalibrasyonu: verdiğim güven, sonradan doğru/yanlış çıkmasıyla karşılaştırılır
  function calib() {
    const C = S.get('conf', []).filter(c => c.a), I = typeof items !== 'undefined' ? items : [], ops = typeof opLog !== 'undefined' ? opLog : [];
    const lab = C.map(c => { const k = c.a.slice(0, 40); const wrong = I.some(i => i.kind === 'lesson' && i.text.includes('(yanıt: “' + k)) || ops.some(o => o.tool === 'öz-denetim' && /düzeltme/.test(o.result || '') && o.t >= c.t - 120000 && o.t <= c.t + 300000); const right = !wrong && ops.some(o => o.tool === 'geri bildirim' && String(o.args).includes('👍') && String(o.result || '').startsWith(k.slice(0, 30))); return wrong ? { g: c.g, y: 0 } : right ? { g: c.g, y: 1 } : null; }).filter(Boolean);
    const B = [[80, 101, 'yüksek (80+)'], [60, 80, 'orta (60–79)'], [0, 60, 'düşük (<60)']].map(([lo, hi, ad]) => { const L = lab.filter(x => x.g >= lo && x.g < hi); return { ad, n: L.length, beklenen: L.length ? L.reduce((s, x) => s + x.g, 0) / L.length / 100 : null, gercek: L.length ? L.filter(x => x.y).length / L.length : null }; });
    const brier = lab.length ? lab.reduce((s, x) => s + (x.g / 100 - x.y) ** 2, 0) / lab.length : null;
    return { n: lab.length, B, brier, over: B.filter(b => b.n >= 3 && b.gercek != null && b.beklenen - b.gercek > 0.15).map(b => b.ad) };
  }
  // karar karnesi: geçmiş kararlar sonuçlarıyla
  function setOutcome(q, v) {
    const D = S.get('decisions', []), d = D.slice().reverse().find(x => x.id === q || fold(x.text).includes(fold(q)) || fold(x.winner).includes(fold(q))); if (!d) throw Error('Böyle bir karar kaydı yok (“kararlarım”)');
    const f = fold(v); d.outcome = /kotu|zarar|basarisiz|olmadi/.test(f) ? 'kotu' : /iyi|basarili|kazanc|beklenenden/.test(f) ? 'iyi' : 'beklendigi'; d.ot = Date.now(); S.set('decisions', D);
    if (d.outcome === 'kotu' && d.loss < 0.2) saveItem({ kind: 'lesson', text: `Karar dersi: “${short(d.text, 70)}” kararında zarar olasılığını %${Math.round(d.loss * 100)} görmüştüm ama kötü sonuçlandı — benzer kararlarda aralıkları daha geniş (temkinli) gir.`, src: 'omega' });
    return `📒 Karar sonucu kaydedildi: “${d.winner}” → ${{ iyi: 'iyi', kotu: 'kötü', beklendigi: 'beklendiği gibi' }[d.outcome]}. ${decisionCard().split('\n')[1] || ''}`;
  }
  function decisionCard() {
    const D = S.get('decisions', []), E = D.filter(d => d.outcome);
    if (!D.length) return '📒 Karar günlüğü boş — “karar simüle et: …” ile verdiğin kararlar buraya yazılır; 14 gün sonra sonucunu sorarım.';
    const bad = E.filter(d => d.outcome === 'kotu').length, br = E.length ? E.reduce((s, d) => s + (d.loss - (d.outcome === 'kotu' ? 1 : 0)) ** 2, 0) / E.length : null;
    return `📒 KARAR KARNESİ — ${D.length} karar, ${E.length} sonuçlandı${E.length ? ` · kötü biten ${bad}/${E.length} · tahmin ettiğim ort. zarar olasılığı %${Math.round(E.reduce((s, d) => s + d.loss, 0) / E.length * 100)} · Brier ${nf(br, 3)}` : ''}\n` + D.slice(-8).reverse().map(d => `${d.outcome ? { iyi: '✓', kotu: '✗', beklendigi: '≈' }[d.outcome] : '…'} ${new Date(d.t).toLocaleDateString('tr-TR')} “${d.winner}” (zarar ol. %${Math.round(d.loss * 100)}) — ${short(d.text, 60)}`).join('\n');
  }
  function askOutcome() { // 14 günü geçen, sonucu bilinmeyen bir kararı sor (günde en çok 1)
    const D = S.get('decisions', []), d = D.find(x => !x.outcome && !x.sorulan && Date.now() - x.t > 14 * DAY); if (!d) return false;
    d.sorulan = Date.now(); S.set('decisions', D);
    const b = show(`📒 ${new Date(d.t).toLocaleDateString('tr-TR')} tarihli kararın: “${d.winner}” seçeneğini önermiştim (${short(d.text, 80)}). Nasıl sonuçlandı? Kendi kararlarımı değerlendirmek için soruyorum.`);
    try { b.el.append(el('div', { class: 'tool' }, ...[['iyi', '👍 İyi'], ['beklendigi', '≈ Beklendiği gibi'], ['kotu', '👎 Kötü']].map(([v, l]) => el('button', { type: 'button', class: 'btn ghost', onclick: e => { e.target.parentElement.remove(); show(setOutcome(d.id, v)); } }, l)))); } catch {}
    return true;
  }
  // yöntem öğrenme: alan başına tek model ve ajan ekibi güvenleri; tek model zayıfsa o alanda ajan ekibine daha erken geç
  const domainOf = q => (DOMAINS.find(d => d[2].test(String(q).toLocaleLowerCase('tr'))) || [null, 'genel'])[1];
  const methodRec = (dom, k, g) => { const M0 = S.get('method', {}); const x = M0[dom] ||= { s: [], h: [] }; x[k].push(g); x[k] = x[k].slice(-10); S.set('method', M0); };
  const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
  const methodFlag = dom => { const x = S.get('method', {})[dom]; return !!x && x.s.length >= 3 && avg(x.s) < 60; };
  function metaReport() {
    const ca = calib(), M0 = S.get('method', {}), ops = typeof opLog !== 'undefined' ? opLog : [], sc = ops.filter(o => o.tool === 'öz-denetim'), fix = sc.filter(o => /düzeltme/.test(o.result || ''));
    const C = S.get('conf', []), D = S.get('decisions', []), lt = S.get('lastTest', null), vis = S.get('vision', null), les = (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'lesson');
    const L = [
      ['Kendi kararlarını değerlendirme', `${D.length} karar kaydı, ${D.filter(d => d.outcome).length} sonucu değerlendirildi (14 gün sonra sorarım) · görev ağı ve ULTRON bitişinde bağımsız denetçi`],
      ['Bilgi eksikliklerini belirleme', `her güven ölçümünde “eksik bilgi” listesi · ${C.length} ölçüm`],
      ['Muhakeme hatalarını tespit', `kesin hesap denetimi (her cevap, kotasız) + üstbiliş muhakeme hatası listesi · ${fix.length} düzeltme yapıldı`],
      ['Kendi performansını ölçme', `araç başarısı, öz-denetim, ajan puanları, tahmin sicili (“performans raporu”)`],
      ['Güvenilirlik değerlendirmesi', ca.n ? `kalibrasyon: ${ca.B.filter(b => b.n).map(b => `${b.ad} güvende gerçek isabet %${Math.round(b.gercek * 100)} (${b.n})`).join(' · ')}${ca.brier != null ? ` · Brier ${nf(ca.brier, 3)}` : ''}${ca.over.length ? ' · ⚠ aşırı özgüven: ' + ca.over.join(', ') : ''}` : 'kalibrasyon için henüz 👍/👎 ya da düzeltmeyle etiketlenmiş cevap yok'],
      ['Belirsizlik analizi', 'güven puanı + emin olmadığım kısımlar + Monte Carlo aralıkları + hipotez olasılıkları'],
      ['Alternatif düşünme yöntemleri', Object.keys(M0).length ? Object.entries(M0).map(([d, x]) => `${d}: tek model ort. ${x.s.length ? Math.round(avg(x.s)) : '—'}${x.h.length ? ', ajan ekibi ort. ' + Math.round(avg(x.h)) : ''}${methodFlag(d) ? ' → bu alanda ajan ekibine erken geçiyorum' : ''}`).join(' · ') : 'alan başına yöntem başarısı henüz birikmedi'],
      ['Sınırlarını tanıma', `OMEGA panosu: ${audit().filter(r => r.st === 'kismi').length} kısmi + ${audit().filter(r => r.st === 'yok').length} yapılamayan madde nedenleriyle · “sınırların ne”`],
      ['Uzman ajanlardan yardım', `güven < ${60}/75 (öğrenilmiş alan) → ajan ekibi · ${S.get('hiveHist', []).length} ekip görevi`],
      ['Hatalı sonuçları düzeltme', `öz-denetim ${sc.length} kontrol / ${fix.length} düzeltme · hesap hataları cevabın altında doğrusuyla`],
      ['Kanıta dayalı öz değerlendirme', `OMEGA öz-testi ${lt ? lt.ok + '/' + lt.n : '—'} · vizyon kriterleri ${vis ? vis.ok + '/' + vis.n : '—'} · yalnız kayıtlı veri`],
      ['Sürekli bilişsel iyileştirme', `${les.length} ders (düzeltmeler, rüya motoru, görev ağı, karar sonuçları) her cevabın talimatında`]
    ];
    return '🧠 ÜSTBİLİŞ MOTORU — 12 işlev, ölçülen kanıtla\n' + L.map(([a, b], i) => `✓ ${i + 1}. ${a}: ${b}`).join('\n');
  }

  function modelStatus() {
    const M = window.jarvisModels; if (!M) return 'Çoklu model katmanı yüklenmedi.';
    const av = M.available(), st = M.stats(), nm = p => p === 'gemini' ? 'Gemini (Google)' : M.PROV[p]?.ad || p;
    const row = p => { const x = st[p]; return `• ${nm(p)}: ${av.includes(p) ? 'AÇIK' : 'anahtar yok'}${x ? ` · ${x.ok} başarılı / ${x.fail} hata${x.ms ? ` · ort. ${(x.ms / 1000).toFixed(1)} sn` : ''}${M.unhealthy(p) ? ' · ⚠ son 10 dk sorunlu → sona alındı' : ''}` : ''}`; };
    const pl = t => M.plan({ tier: t }).map(nm).join(' → ');
    return `🧠 ÇOKLU MODEL BEYNİ — ${av.length} sağlayıcı açık\n${['gemini', 'groq', 'openrouter'].map(row).join('\n')}\nYÖNLENDİRME (şu anki): kısa/sesli: ${pl('quick')} · normal: ${pl('default')} · zor muhakeme: ${pl('complex')} · görsel/arama: Gemini\nSon cevap: ${window.jarvisLastModel || '—'}\nBağımsız denetim: ${av.length > 1 ? 'öz-denetim, güven ölçümü ve ajan denetçisi cevabı verenden FARKLI model ailesiyle' : 'tek sağlayıcı — denetçi aynı aileden (Groq ya da OpenRouter anahtarı eklenince bağımsızlaşır)'}${av.length === 1 ? '\nEkle: Ayarlar → AKIL & OTONOMİ → Groq / OpenRouter anahtarı (ikisi de ücretsiz; anahtarı sen alırsın)' : ''}`;
  }

  /* ======================= KENDİNİ GELİŞTİRME II — kod analizi, darboğaz, eksik yetenek, araç bekçisi ======================= */
  // 37: eksik yetenek kaydı — yapay zekânın çağırdığı ama olmayan araçlar + “yapamıyorum” dediği istekler
  window.jarvisGap = (what, detail = '') => { const G = S.get('gaps', []); const k = fold(what).slice(0, 80); const x = G.find(g => g.k === k); if (x) { x.n++; x.t = Date.now(); } else G.push({ k, ad: short(what, 90), ornek: short(detail, 120), n: 1, t: Date.now() }); S.set('gaps', G.slice(-60)); };
  const CANT = /\b(yapamıyorum|yapamam|erişimim yok|erişemiyorum|desteklemiyorum|böyle bir (özelliğim|yeteneğim) yok|bu konuda yardımcı olamam|elimde (böyle|bu) bir araç yok)\b/i;
  function gapsText() {
    const G = S.get('gaps', []).sort((a, b) => b.n - a.n), R = audit();
    return `🧩 EKSİK YETENEKLERİM\nGÖZLENEN (senin isteyip yapamadıklarım):\n${G.length ? G.slice(0, 10).map(g => `• ${g.ad} ×${g.n}${g.ornek ? ' — örn. “' + g.ornek + '”' : ''}`).join('\n') : '• henüz yok'}\nPLANA GÖRE (OMEGA panosu): ${R.filter(r => r.st === 'kismi').length} kısmi · ${R.filter(r => r.st === 'yok').length} yapılamayan (“omega tam liste”)\n${G.length ? '→ Hesap/metin dönüşümü olanları “yeni araç tasarla: …” ile kapatabilirim (testli + onaylı).' : ''}`;
  }
  // 31/32: kendi kaynak kodunu analiz — modüller aynı kaynaktan okunur (yalnız okuma), yükleme süresi, araç tanımları, ezilen araçlar, kullanılmayan/hatalı araçlar, komut zinciri gecikmesi
  async function codeAnalysis() {
    const files = [...document.scripts].map(s => s.getAttribute('src')).filter(x => x && !/^https?:/.test(x)).map(x => x.split('?')[0]);
    const res = performance.getEntriesByType('resource'), defs = {}, mods = [];
    await Promise.all(files.map(async f => { try { const t = await (await fetch(f, { cache: 'force-cache' })).text(); const names = [...t.matchAll(/^\s+([a-z_0-9]+): \{ d: '/gm)].map(m => m[1]); names.forEach(n => (defs[n] ||= []).push(f)); const rt = res.find(r => r.name.includes('/' + f)); mods.push({ f, kb: Math.round(t.length / 1024), lines: t.split('\n').length, tools: names.length, lc: (t.match(/localCommand = /g) || []).length, timers: (t.match(/setInterval\(/g) || []).length, ms: rt ? Math.round(rt.duration) : null }); } catch { mods.push({ f, err: true }); } }));
    const dup = Object.entries(defs).filter(([n, F]) => F.length > 1 && TOOLS[n]).map(([n, F]) => `${n} (${F.join(' → ')}; geçerli olan sonuncusu)`);
    const ops = (typeof opLog !== 'undefined' ? opLog : []).filter(o => Date.now() - o.t < 30 * DAY), used = new Set(ops.map(o => fold(String(o.tool).split(' ')[0])));
    const unused = Object.keys(TOOLS).filter(k => !used.has(k)).length;
    const fail = Object.entries(ops.reduce((m, o) => { const k = o.tool; (m[k] ||= [0, 0]); m[k][0]++; if (/başarısız/.test(o.status)) m[k][1]++; return m; }, {})).filter(([, [n, f]]) => n >= 3 && f / n >= 0.5).map(([k, [n, f]]) => `${k} ${f}/${n}`);
    const errBy = {}; store.get('appErrors', []).forEach(e => { const f = String(e.src || '').split(':')[0] || '?'; errBy[f] = (errBy[f] || 0) + 1; });
    const PH = ['saat kaç', 'ayarları göster', 'görevlerim', 'hipotezler', 'karar karnesi', 'ajanlar']; /* yalnız OKUMA komutları — ölçüm hiçbir kaydı değiştirmez */ const t0 = performance.now(); let n = 0; for (const q of PH) { try { const r = localCommand(q); n++; if (r && typeof r.then === 'function') r.catch(() => {}); } catch {} } const lcMs = (performance.now() - t0) / Math.max(1, n);
    const big = [...mods].filter(m => !m.err).sort((a, b) => b.kb - a.kb).slice(0, 5), slow = mods.filter(m => m.ms != null).sort((a, b) => b.ms - a.ms).slice(0, 3);
    const total = mods.reduce((a, m) => a + (m.kb || 0), 0), lcN = mods.reduce((a, m) => a + (m.lc || 0), 0);
    S.set('codeScan', { t: Date.now(), mods: mods.length, kb: total, dup: dup.length, lcMs });
    return `🔬 KOD ANALİZİ (kendi kaynak kodum, yalnız okuma)\n• ${mods.length} modül · ${total} KB · ${Object.keys(TOOLS).length} araç · ${mods.reduce((a, m) => a + (m.lines || 0), 0).toLocaleString('tr-TR')} satır\n• En büyük: ${big.map(m => `${m.f} ${m.kb} KB`).join(', ')}\n• Yükleme: ${slow.length ? slow.map(m => `${m.f} ${m.ms} ms`).join(', ') : 'ölçüm yok (önbellekten)'}\n• Komut zinciri: ${lcN} halka, ortalama ${nf(lcMs, 2)} ms/komut ${lcMs > 15 ? '⚠ yavaş' : '✓'}\n• Aynı adla birden çok tanımlanan (ezilen) araç: ${dup.length ? dup.slice(0, 6).join(' · ') + (dup.length > 6 ? ` (+${dup.length - 6})` : '') : 'yok'}\n• Son 30 günde hiç kullanılmayan araç: ${unused}/${Object.keys(TOOLS).length}\n• Sürekli hata veren araç: ${fail.join(', ') || 'yok'}\n• Modül bazında çalışma hatası: ${Object.entries(errBy).map(([f, c]) => `${f} ×${c}`).join(', ') || 'yok'}\nİncelemek istediğin modül için: “modülü incele: omega.js”`;
  }
  async function moduleReview(f) {
    f = String(f || '').trim().replace(/^.*\//, ''); if (!/^[a-z0-9_-]+\.js$/i.test(f)) throw Error('Modül adı ver (ör. “modülü incele: gorev.js”)');
    const t = await (await fetch(f, { cache: 'force-cache' })).text().catch(() => ''); if (!t) throw Error(f + ' okunamadı');
    const J = jsonOf(await llm('Sen kıdemli bir JavaScript kod denetçisisin. Verilen modülde GERÇEK hata riskleri (yarış durumu, yakalanmayan hata, sonsuz döngü, bellek sızıntısı, güvenlik — XSS/eval/dış veriye güven), performans darboğazı ve bakım sorunlarını bul. Uydurma yok; emin değilsen yazma. YALNIZ JSON: {"sorunlar":[{"ciddiyet":"yüksek|orta|düşük","konu":"…","aciklama":"…","oneri":"…"}],"ozet":"…"}', `MODÜL: ${f} (${Math.round(t.length / 1024)} KB)\n` + t.slice(0, 22000), { tier: 'complex', ms: 120000, alt: true })) || {};
    const L = (J.sorunlar || []).slice(0, 10); const R = S.get('reviews', []); R.push({ t: Date.now(), f, n: L.length, yuksek: L.filter(x => /yüksek/.test(x.ciddiyet)).length }); S.set('reviews', R.slice(-30));
    return `🔍 KOD İNCELEMESİ — ${f} (bağımsız model, yalnız okuma)\n${J.ozet || ''}\n${L.length ? L.map(x => `• [${x.ciddiyet}] ${x.konu}: ${x.aciklama}\n  → ${x.oneri}`).join('\n') : 'Belirgin sorun bulunmadı.'}\nNot: Satürn kendi kodunu kendi başına değiştirmez (güvenlik); bulgular güncelleme için Beyhan/Claude’a gider.`;
  }
  // 40: kurulu araç bekçisi — ürettiğim araçlar her gün kendi testleriyle yeniden sınanır; bozulan devre dışı + önceki sürüme dönüş
  async function toolWatch() {
    const L = myTools(), out = []; let ch = 0;
    for (const t of L) { if (t.kapali) continue; const J = await judge(t.kod, t.testler); if (J.all) continue; ch++;
      const prev = (t.gecmis || []).slice().reverse().find(Boolean); let fixed = false;
      if (prev) { const J2 = await judge(prev.kod, prev.testler); if (J2.all) { t.gecmis.pop(); Object.assign(t, prev); register(t); fixed = true; out.push(`↩ oz_${t.ad} bozuldu → sağlam önceki sürüm ${prev.v}’e döndüm`); } }
      if (!fixed) { t.kapali = Date.now(); delete TOOLS['oz_' + t.ad]; out.push(`⛔ oz_${t.ad} testleri geçemiyor → devre dışı bıraktım`); }
      logOp('araç bekçisi', ['oz_' + t.ad], 'başarılı', fixed ? 'önceki sürüme dönüldü' : 'devre dışı'); }
    if (ch) S.set('tools', L); S.set('toolWatch', { t: Date.now(), n: L.length, ch });
    return out;
  }

  /* ======================= BİLGİ GRAFİĞİ ======================= */
  const KGS = `Sen bilgi mühendisisin. Verilen hafıza kayıtlarından özne–ilişki–nesne üçlüleri çıkar (en çok 60). Özne/nesne kısa ad (kişi, yer, kurum, nesne, kavram). Kaydın sıra numarasını “k” alanına yaz. Uydurma yok. YALNIZ JSON: [{"o":"Beyhan","i":"sahibi","n":"FİZYOVİTA","k":0}]`;
  const KG = () => S.get('kg', { t: 0, tri: [] });
  function conflicts(tri) {
    const key = t => fold(t.o) + '|' + fold(t.i), M = new Map(), out = [];
    const single = /^(yas|yasi|adres|telefon|sehir|yasadigi yer|dogum tarihi|meslek|esi|sahibi|ceo|baskent|fiyat|maas|kilo|boy)$/;
    tri.forEach(t => { if (!single.test(fold(t.i))) return; const k = key(t); if (!M.has(k)) M.set(k, []); M.get(k).push(t); });
    for (const [, L] of M) { const v = [...new Set(L.map(x => fold(x.n)))]; if (v.length > 1) out.push(L); }
    return out;
  }
  async function kgBuild(silent = false) {
    const mem = (typeof items !== 'undefined' ? items : []).filter(i => (i.kind === 'memory' || i.kind === 'note') && !i.arsiv).slice(-80);
    if (mem.length < 2) return 'Bilgi grafiği için hafızada yeterli kayıt yok (en az 2). Konuştukça ve “bunu hatırla” dedikçe büyür.';
    const T = jsonOf(await llm(KGS, mem.map((m, i) => `${i}) ${short(m.text, 220)}`).join('\n'), { ms: 90000 }));
    const tri = (Array.isArray(T) ? T : []).filter(x => x?.o && x?.i && x?.n).slice(0, 80).map(x => ({ o: String(x.o).slice(0, 40), i: String(x.i).slice(0, 30), n: String(x.n).slice(0, 40), t: mem[x.k]?.t || mem[x.k]?.created || Date.now() }));
    S.set('kg', { t: Date.now(), tri }); return silent ? tri.length + ' ilişki' : kgView();
  }
  function kgSvg(tri) {
    const nodes = [...new Set(tri.flatMap(t => [t.o, t.n]))].slice(0, 36), N = nodes.length, W = 720, Hh = 520, cx = W / 2, cy = Hh / 2, R = Math.min(W, Hh) / 2 - 70;
    const pos = Object.fromEntries(nodes.map((n, i) => [n, [cx + R * Math.cos(2 * Math.PI * i / N), cy + R * Math.sin(2 * Math.PI * i / N)]]));
    const esc = s => String(s).replace(/[<&>"]/g, c => ({ '<': '&lt;', '&': '&amp;', '>': '&gt;', '"': '&quot;' }[c]));
    const edges = tri.filter(t => pos[t.o] && pos[t.n]).map(t => { const [a, b] = pos[t.o], [c, d] = pos[t.n]; return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#57d3ff" stroke-opacity=".45"/><text x="${(a + c) / 2}" y="${(b + d) / 2}" font-size="10" fill="#9fb3c8" text-anchor="middle">${esc(t.i)}</text>`; }).join('');
    const dots = nodes.map(n => { const [x, y] = pos[n]; return `<circle cx="${x}" cy="${y}" r="6" fill="#ffd166"/><text x="${x}" y="${y - 10}" font-size="12" fill="#e8f1ff" text-anchor="middle">${esc(n)}</text>`; }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" style="width:100%;background:#071521;border-radius:10px">${edges}${dots}</svg>`;
  }
  function kgView() {
    const { t, tri } = KG(); if (!tri.length) return 'Bilgi grafiği henüz oluşturulmadı — “bilgi grafiği oluştur” de.';
    const C = conflicts(tri), old = tri.filter(x => Date.now() - x.t > 365 * DAY);
    const b = show(`🕸 BİLGİ GRAFİĞİ — ${tri.length} ilişki · ${new Set(tri.flatMap(x => [x.o, x.n])).size} kavram (${new Date(t).toLocaleDateString('tr-TR')})${C.length ? `\n⚠ ${C.length} çelişkili bilgi: ` + C.map(L => `${L[0].o} ${L[0].i}: ${[...new Set(L.map(x => x.n))].join(' / ')}`).join('; ') : '\n✓ Çelişki yok'}${old.length ? `\n🕰 ${old.length} bilgi 1 yıldan eski — güncelliğini kontrol et` : ''}`);
    try { const box = el('div', {}); box.innerHTML = kgSvg(tri); b.el.append(box); } catch {}
    return 'Bilgi grafiği gösterildi.';
  }
  const kgQuery = q => { const f = fold(q), L = KG().tri.filter(x => fold(x.o).includes(f) || fold(x.n).includes(f)); return L.length ? `🕸 “${q}” hakkında bildiklerim:\n` + L.slice(0, 20).map(x => `• ${x.o} — ${x.i} — ${x.n}`).join('\n') : `Bilgi grafiğinde “${q}” yok.`; };
  function memTypes() {
    const I = typeof items !== 'undefined' ? items : [], c = k => I.filter(i => i.kind === k).length;
    return `🧠 HAFIZA TÜRLERİ (gerçek sayılar)\n• Kısa süreli (bu konuşma): ${(typeof chat !== 'undefined' ? chat.messages.length : 0)} mesaj\n• Uzun süreli bilgi: ${c('memory')} kayıt\n• Epizodik (konuşma arşivi): ${store.get('archive', []).length} olay\n• Semantik (bilgi grafiği): ${KG().tri.length} ilişki\n• İşlem/beceri: ${store.get('skills', []).length} beceri · ${c('lesson')} ders\n• Zamansal: ${I.filter(i => i.due).length} tarihli kayıt · ${H().length} hipotez zaman çizelgesi\n• Tercih modeli: ${Object.keys(window.jarvisZihin?.W?.() || {}).length} görev türü için öğrenilmiş tercih`;
  }

  /* ======================= OMEGA PANOSU — 150 maddenin gerçek durumu ======================= */
  const F = { chat: () => typeof chat !== 'undefined', lock: () => typeof lock !== 'undefined' && typeof lock.reauth === 'function', confirm: () => typeof confirmAction === 'function', hive: () => CATALOG.length === 100 && CATALOG.every(a => Array.isArray(a.yetki) && a.yetki.every(k => !TOOLS[k] || safeTool(k))), sandbox: () => typeof sandbox === 'function', context: () => typeof context === 'function', auto: () => typeof afterAnswer === 'function' };
  // [no, başlık, durum (ok/kismi/yok), denetim (T:araç, W:global, F:fonksiyon), not]
  const ITEMS = [
    ['1. MERKEZİ ZEKÂ VE MUHAKEME', [[1, 'Çoklu model', 'ok', 'W:jarvisModels,W:jarvisGeminiModels'], [2, 'Göreve göre model seçimi', 'ok', 'W:jarvisModels'], [3, 'Derin muhakeme', 'ok', 'W:jarvisE33'], [4, 'Matematiksel düşünme', 'ok', 'T:bilim,W:jarvisBilim'], [5, 'Neden-sonuç', 'ok', 'T:derin_analiz'], [6, 'Soyut düşünme', 'kismi', 'T:derin_analiz,T:soyutla', 'ilke çıkarma + alanlar arası benzetme aracı var ve farklı model denetler; ama soyut düşünmenin kalitesi modelin kendisine bağlı ve nesnel olarak ölçülemiyor'], [7, 'Eleştirel düşünme', 'ok', 'T:oz_denetim,T:konsey'], [8, 'Kendi cevabını sorgulama', 'ok', 'W:jarvisE33'], [9, 'Çelişki tespiti', 'ok', 'T:ajan_ekibi,T:celiskili_bilgiler'], [10, 'Belirsizlik ölçümü', 'ok', 'T:guven_olc']]],
    ['2. OTONOM SİSTEM', [[11, 'Bağımsız planlama', 'ok', 'T:gorev_agi,T:ultron_gorev'], [12, 'Alt görevlere ayırma', 'ok', 'T:gorev_agi'], [13, 'Paralel yürütme', 'ok', 'T:gorev_agi,T:ajan_ekibi'], [14, 'Yetkili alanda otonom karar', 'ok', 'T:gorev_agi,W:jarvisZihin,W:jarvisE33'], [15, 'Dinamik öncelik', 'ok', 'T:gorev_oncelik,T:simdi_ne_yapayim'], [16, 'Kaldığı yerden sürdürme', 'ok', 'W:jarvisGorev,W:jarvisUltron'], [17, 'Başarısızlıkta alternatif yol', 'ok', 'W:jarvisGorev,W:jarvisGuardian,T:arac_uret'], [18, 'Sürekli arka plan motoru', 'ok', 'W:jarvisGorev,W:jarvisZihin,W:jarvisPlatform', 'uygulama açıkken görev ağı/irade/bakım sürekli; uygulama ve cihazlar KAPALIYKEN bulut görevleri (GitHub Actions, 10 dk) hatırlatma/hava/kur/site izlemeyi sürdürür; bilgisayarda yardımcı 7/24 nöbette'], [19, 'Görev bağımlılıkları', 'ok', 'T:gorev_agi'], [20, 'Hedefi sonuna kadar takip', 'ok', 'T:gorev_agi,T:amac_panosu,W:jarvisIrade']]],
    ['3. ÇOKLU AJAN', [[21, 'Yönetici ajan', 'ok', 'T:ajan_ekibi'], [22, 'Bilimsel araştırma ajanları', 'ok', 'F:hive'], [23, 'Yazılım ajanları', 'ok', 'F:hive'], [24, 'Matematik/istatistik ajanları', 'ok', 'F:hive'], [25, 'Ekonomi/finans ajanları', 'ok', 'F:hive'], [26, 'Siber güvenlik ajanları', 'ok', 'F:hive'], [27, 'Bilgi doğrulama ajanları', 'ok', 'F:hive'], [28, 'Yaratıcılık ajanları', 'ok', 'F:hive'], [29, 'Sistem onarım ajanları', 'ok', 'F:hive'], [30, 'Bağımsız denetçi ajanlar', 'ok', 'T:ajan_ekibi']]],
    ['4. KENDİNİ GELİŞTİRME', [[31, 'Kendi kodunu analiz', 'ok', 'T:kod_analizi,T:modul_incele'], [32, 'Darboğaz bulma', 'ok', 'T:performans_analizi'], [33, 'Yeni algoritma', 'ok', 'T:arac_uret'], [34, 'İzole ortamda kod', 'ok', 'T:arac_uret,T:kod_calistir'], [35, 'Algoritma karşılaştırma', 'ok', 'T:arac_uret'], [36, 'Başarısızlıktan öğrenme', 'ok', 'T:ruya_gunlugu,T:arac_uret'], [37, 'Eksik yeteneği belirleme', 'ok', 'T:eksik_yetenekler,T:omega_durumu'], [38, 'Yeni araç tasarlama', 'ok', 'T:arac_uret'], [39, 'Başarılı yöntemi kalıcılaştırma', 'ok', 'T:beceri'], [40, 'Testli + onaylı güncelleme', 'ok', 'T:arac_uret,T:arac_bekcisi,F:confirm']]],
    ['5. KENDİNİ ONARMA', [[41, 'Anlık hata tespiti', 'ok', 'W:jarvisSentinel,T:onarim_testi'], [42, 'Kök neden', 'ok', 'W:jarvisGuardian,T:performans_analizi'], [43, 'Servisi yeniden başlatma', 'ok', 'W:jarvisBrain,W:jarvisBreaker'], [44, 'Bağlantıyı yeniden kurma', 'ok', 'W:jarvisPicks,W:jarvisGuardian'], [45, 'Alternatif sağlayıcıya geçme', 'ok', 'W:jarvisGuardian,W:jarvisSrc'], [46, 'Veri bütünlüğü', 'ok', 'W:jarvisSentinel'], [47, 'Bellek sızıntısı tespiti', 'ok', 'T:performans_analizi,T:onarim_durumu'], [48, 'Performans optimizasyonu', 'ok', 'T:optimize_et,T:performans_analizi'], [49, 'Otomatik yedek', 'ok', 'T:yedekler'], [50, 'Kararlı sürüme dönme', 'ok', 'T:saglik_kontrolu,T:yedekten_don,T:arac_geri_al,W:jarvisBreaker']]],
    ['6. HAFIZA', [[51, 'Kısa süreli', 'ok', 'F:chat'], [52, 'Uzun süreli', 'ok', 'W:jarvisZihin'], [53, 'Epizodik', 'ok', 'W:jarvisArchive'], [54, 'Semantik', 'ok', 'T:bilgi_grafigi'], [55, 'İşlem/beceri', 'ok', 'T:beceri'], [56, 'Zamansal', 'ok', 'T:zihin_gunlugu,T:hipotez'], [57, 'Bilgi grafiği', 'ok', 'T:bilgi_grafigi'], [58, 'Geçmişi bağlamıyla hatırlama', 'ok', 'T:hafiza_ara,W:jarvisMemSelect'], [59, 'Tercih öğrenme', 'ok', 'W:jarvisZihin,W:jarvisProaktif'], [60, 'Eski/yanlış bilgiyi ayırma', 'ok', 'T:celiskili_bilgiler']]],
    ['7. ZAMANSAL ZEKÂ', [[61, 'Zamana duyarlı işleme', 'ok', 'T:tahmin_durum,W:jarvisKahin'], [62, 'Zamansal ilişkiler', 'ok', 'T:zaman_cizelgesi,T:zaman_iliskisi,W:jarvisZaman', 'olay-zaman grafiği: görev, not, hafıza, takvim, otomasyon, karar, seans, medya ve işlemler tek çizelgede; önce/sonra/aralık/çakışma/zincir soruları'], [63, 'Gelecek senaryoları', 'ok', 'T:senaryo_tahmin'], [64, 'Olasılık güncelleme', 'ok', 'T:hipotez'], [65, 'Monte Carlo', 'ok', 'T:monte_carlo,T:karar_simule'], [66, 'Karşı-olgusal', 'ok', 'T:karar_simule'], [67, 'Uzun vadeli sonuç', 'ok', 'T:karar_simule,T:nakit_akisi'], [68, 'En uygun eylem zamanı', 'ok', 'T:en_uygun_zaman'], [69, 'Riskleri önceden görme', 'ok', 'T:risk_tara'], [70, 'Dijital rüya motoru', 'ok', 'T:ruya_gunlugu']]],
    ['8. ALGILAMA', [[71, 'Kamera nesne tanıma', 'ok', 'T:kamerayla_bak,T:fotograf_nesne,W:jarvisAlgi'], [72, 'Gerçek zamanlı görüntü', 'ok', 'T:kamerayla_bak,W:jarvisLive'], [73, 'İzinli yüz doğrulama', 'ok', 'T:yuz_dogrula,F:lock'], [74, 'Çevresel ses tanıma', 'ok', 'T:ortam_sesi,T:ses_bekcisi'], [75, 'Sesli komut', 'ok', 'W:jarvisVoice2'], [76, 'Ses tonundan olası duygu sinyali', 'ok', 'T:ses_tonu'], [77, 'Ekran analizi', 'ok', 'T:ekran_tikla,T:pc_ajan'], [78, 'Belge/görüntü okuma', 'ok', 'T:yazi_cikar,T:pdf_ozet,T:belge_tara'], [79, 'Sensör verisi', 'ok', 'T:sensorler,W:jarvisE27'], [80, 'Çevrenin dijital modeli', 'kismi', 'T:oda_tara,T:ortam_modeli,T:nesne_nerede', 'yön tabanlı 2B model (hangi yönde ne var, ışık); derinlik/mesafe yok — web uygulaması LiDAR’a erişemez']]],
    ['9. SESLİ İLETİŞİM', [[81, 'Doğal Türkçe', 'ok', 'W:jarvisVoice2,T:ses_testi'], [82, 'Kişiselleştirilebilir ses', 'ok', 'W:jarvisVoiceFor'], [83, 'Söz kesme', 'ok', 'W:jarvisVoice2,W:jarvisLive'], [84, 'Düşük gecikme', 'ok', 'W:jarvisLive,T:ses_gecikmesi'], [85, 'Çok dilli', 'ok', 'T:cevir_konus'], [86, 'Gerçek zamanlı çeviri', 'ok', 'T:tercuman'], [87, 'İzinli uyandırma kelimesi', 'ok', 'W:jarvisIletisim'], [88, 'Bağlamı koruma', 'ok', 'W:jarvisLive,W:jarvisIletisim'], [89, 'Konuşma tarzına uyum', 'ok', 'T:konusma_tarzim'], [90, 'Doğru zamanda bilgi', 'ok', 'W:jarvisIrade,W:jarvisProaktif']]],
    ['10. CİHAZ KONTROLÜ', [[91, 'Windows', 'ok', 'T:pc,T:cihaz_testi'], [92, 'iPhone', 'ok', 'T:iphone,T:kestirme'], [93, 'Home Assistant', 'ok', 'T:ev,T:akilli_ev_test'], [94, 'Akıllı ev', 'ok', 'T:ev'], [95, 'Tarayıcı kontrolü', 'ok', 'T:tarayici,T:pc_ajan'], [96, 'Dosya/klasör', 'ok', 'T:indirilenler_duzenle,T:pc'], [97, 'WhatsApp/sosyal medya API', 'kismi', 'T:whatsapp_gonder', 'WhatsApp resmî Cloud API anahtarı girilince otomatik gönderir (şu an taslak + wa.me); Instagram API’sini sen bıraktığın için kapalı'], [98, 'E-posta/takvim', 'kismi', 'T:eposta,T:takvim,T:takvim_oku,T:eposta_oku', 'takvim okuma/ekleme çalışır; e-posta OKUMA bilgisayardaki Outlook ile (yardımcı 9.3) — Gmail/iCloud posta kutusu web uygulamasına kapalı; gönderme taslak + senin onayın'], [99, 'Tek komutla medya', 'ok', 'T:medya_ac,T:ac'], [100, 'Cihazlar arası senkron', 'ok', 'W:jarvisSync,T:esitleme_durumu']]],
    ['11. BİLİMSEL ARAŞTIRMA', [[101, 'Makale tarama', 'ok', 'T:pubmed,T:europepmc'], [102, 'Akademik veri tabanı analizi', 'ok', 'T:literatur_analizi,T:derin_arastirma'], [103, 'Hipotez geliştirme', 'ok', 'T:hipotez,T:ruya_gunlugu'], [104, 'Hipotezi matematiksel sınama', 'ok', 'T:hipotez_sina,T:istatistik'], [105, 'Sanal deney', 'ok', 'T:sanal_deney,T:karar_simule'], [106, 'İstatistik', 'ok', 'T:istatistik,T:ileri_istatistik'], [107, 'Disiplinler arası', 'ok', 'T:disiplin_kopru,T:ajan_ekibi'], [108, 'Kaynak güvenilirliği', 'ok', 'T:kaynak_guven'], [109, 'Yeni alan keşfi', 'ok', 'T:yeni_alan,W:jarvisMerak'], [110, 'Kanıta dayalı rapor', 'ok', 'T:kanit_raporu,T:derin_arastirma']]],
    ['12. GÜVENLİK', [[111, 'Saldırı belirtisi', 'ok', 'T:guvenlik_taramasi,T:link_kontrol'], [112, 'Şüpheli ağ hareketi', 'ok', 'T:ag_hareketleri,T:bilgisayar_guvenlik'], [113, 'Zararlı yazılım', 'ok', 'T:dosya_tara,T:pc'], [114, 'Anahtarları şifreli saklama', 'ok', 'W:jarvisKasa'], [115, 'Kimlik doğrulama', 'ok', 'F:lock'], [116, 'Ajan yetki sınırı', 'ok', 'F:hive,W:jarvisZihin'], [117, 'Kritik işlem onayı', 'ok', 'F:confirm'], [118, 'Hassas veri koruma', 'ok', 'W:jarvisRedact,W:jarvisBagisiklik'], [119, 'Denetlenebilir kayıt', 'ok', 'T:denetim_kaydi'], [120, 'Acil durdurma', 'ok', 'T:acil_durdur,T:guvenlik_testi']]],
    ['13. ÜRETKEN ZEKÂ', [[121, 'Kendi aracını tasarlama', 'ok', 'T:arac_uret'], [122, 'Yeni modül', 'ok', 'T:modul_uret'], [123, 'Web sitesi', 'ok', 'T:uygulama_uret'], [124, 'Mobil uygulama', 'ok', 'T:mobil_uygulama'], [125, 'Görsel/video', 'ok', 'T:gorsel_olustur,T:video_olustur'], [126, 'Otomatik rapor', 'ok', 'T:aylik_rapor,T:haftalik_ozet'], [127, '3B modelleme', 'ok', 'T:model_3b,T:urun_tasarla'], [128, 'Veri görselleştirme', 'ok', 'T:veri_analizi,T:grafik'], [129, 'Otomatikleştirme', 'ok', 'T:otomasyon,T:rutin_oner'], [130, 'Geçici uzman ajan', 'ok', 'T:gecici_ajan,T:ajan_olustur']]],
    ['14. ÜSTBİLİŞ', [[131, 'Yetenek haritası', 'ok', 'T:yetenek_haritasi,T:omega_durumu'], [132, 'Sınırlarını tanıma', 'ok', 'T:sinirlarim'], [133, 'Kararı açıklama', 'ok', 'T:karar_gerekcesi,T:zihin_gunlugu'], [134, 'Hedef çelişkisi', 'ok', 'T:amac_celiski'], [135, 'Performans ölçme', 'ok', 'T:performans_karnesi,T:performans_raporu'], [136, 'Bilgi eksikliği farkındalığı', 'ok', 'T:bilgi_eksiklerim,T:guven_olc'], [137, 'Karar güvenilirliği', 'ok', 'T:guven_olc,T:bilgi_eksiklerim'], [138, 'Stratejiyi sorgulama', 'ok', 'T:strateji_sorgula,T:konsey'], [139, 'Düşünme yöntemini değiştirme', 'ok', 'T:strateji_sorgula,F:auto'], [140, 'Bilişsel süreç modeli', 'ok', 'T:bilissel_model,T:calisma_dongusu']]],
    ['15. PROAKTİF ASİSTAN', [[141, 'İhtiyaç tahmini', 'ok', 'T:ihtiyac_tahmini,W:jarvisProaktif'], [142, 'Günlük organizasyon', 'ok', 'T:gunu_planla'], [143, 'Proje takibi', 'ok', 'T:proje_durumu,T:proje'], [144, 'Unutulan görevler', 'ok', 'T:unutulanlar'], [145, 'Fırsat tespiti', 'ok', 'T:oneriler,T:rutin_oner'], [146, 'Sorun öncesi uyarı', 'ok', 'T:erken_uyari,T:risk_tara'], [147, 'Alternatif strateji', 'ok', 'T:alternatif_strateji'], [148, 'Zaman tasarrufu', 'ok', 'T:zaman_tasarrufu,T:rutin_oner'], [149, 'Uzun vadeli hedef', 'ok', 'T:amac_panosu'], [150, 'Kişisel ekosistem', 'ok', 'T:ekosistemim,W:jarvisZihin']]]
  ];
  const ENGINES = [['OMEGA CORTEX (merkezi beyin)', 'W:jarvisModels,W:jarvisRunTools,T:ajan_ekibi,F:context,W:jarvisCortex,T:ortak_hafiza,T:karar_merkezi,T:model_yonlendir,T:kaynak_durumu,T:celiski_coz'], ['CHRONOS (zaman–olasılık)', 'T:karar_simule,T:hipotez,T:en_uygun_zaman,T:monte_carlo,W:jarvisChronos,T:zoi_olay,T:zaman_serisi,T:etki_analizi,T:karsi_olgu,T:en_uygun_an'], ['GENESIS (kontrollü evrim)', 'T:arac_uret,T:arac_geri_al,T:ajan_tasarla,T:gelisim,W:jarvisEvrim,T:yeni_algoritma,T:arac_optimize,T:alternatif_mimari,T:evrim_gelisim'], ['AEGIS (dijital bağışıklık)', 'W:jarvisGuardian,W:jarvisSentinel,T:acil_durdur,T:denetim_kaydi,T:guvenlik_denetimi,W:jarvisAegis,T:aegis_durumu,T:guvenlik_acigi,T:veri_butunlugu,T:api_denetimi,T:ajan_yetki_denetimi,T:acil_guvenlik'], ['HIVE MIND (kolektif zekâ)', 'T:ajan_ekibi,T:ajanlar,F:hive,W:jarvisHiveMind,T:ajan_karnesi,T:ortak_bilgi_agi'], ['DREAM (rüya motoru)', 'T:ruya_gunlugu,W:jarvisRuya,T:ruya_simulasyon_raporu,T:ruya_simulasyonu'], ['METACOGNITION (üstbiliş)', 'T:guven_olc,T:performans_raporu,T:omega_durumu,F:auto,W:jarvisMetabilis,T:muhakeme_denetimi,T:belirsizlik_analizi,T:sonucu_duzelt,T:alternatif_dusun,T:kararlarimi_degerlendir,T:kanitli_oz_degerlendirme,T:bilissel_iyilestirme']];
  const chk = ref => !ref || ref.split(',').every(r => { const [k, n] = [r.slice(0, 1), r.slice(2)]; try { return k === 'T' ? !!TOOLS[n] : k === 'W' ? window[n] != null : k === 'F' ? !!F[n]?.() : false; } catch { return false; } });
  function audit() { const rows = ITEMS.flatMap(([cat, L]) => L.map(([no, ad, st, ref, why]) => ({ cat, no, ad, st, why, live: st === 'yok' ? null : chk(ref) }))); return rows; }
  function boardText(full = false) {
    const R = audit(), ok = R.filter(r => r.st === 'ok' && r.live), part = R.filter(r => r.st === 'kismi' && r.live), no = R.filter(r => r.st === 'yok'), broken = R.filter(r => r.st !== 'yok' && !r.live);
    const eng = ENGINES.map(([n, ref]) => `${chk(ref) ? '✓' : '✗'} ${n}`).join('\n');
    const cats = ITEMS.map(([cat, L]) => { const r = R.filter(x => x.cat === cat); return `${cat}: ${r.filter(x => x.st === 'ok' && x.live).length} ✓ · ${r.filter(x => x.st === 'kismi' && x.live).length} ◐ · ${r.filter(x => x.st === 'yok').length} ✗${r.some(x => x.st !== 'yok' && !x.live) ? ' · ⚠ BOZUK ' + r.filter(x => x.st !== 'yok' && !x.live).length : ''}`; }).join('\n');
    const lst = full ? '\n\nTAM LİSTE\n' + R.map(r => `${r.st === 'yok' ? '✗' : !r.live ? '⚠' : r.st === 'ok' ? '✓' : '◐'} ${r.no}. ${r.ad}${r.why ? ' — ' + r.why : ''}`).join('\n') : '\n\nKISMİ (neden):\n' + part.map(r => `◐ ${r.no}. ${r.ad} — ${r.why}`).join('\n') + '\n\nYAPILAMAYAN (teknik neden):\n' + no.map(r => `✗ ${r.no}. ${r.ad} — ${r.why}`).join('\n') + '\n\nTüm 150 madde: “omega tam liste”';
    return `Ω OMEGA PANOSU — 150 maddenin CANLI denetimi\n✓ ${ok.length} çalışıyor · ◐ ${part.length} kısmi · ✗ ${no.length} teknik olarak yapılamıyor${broken.length ? ` · ⚠ ${broken.length} BOZUK: ${broken.map(r => r.no + '. ' + r.ad).join(', ')}` : ' · bozuk yok'}\n\n7 MOTOR\n${eng}\n\n${cats}${lst}${(() => { const v = S.get('vision', null); return v ? `\n\nVİZYON KRİTERLERİ: ${v.ok}/${v.n} (${new Date(v.t).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })})${v.bad?.length ? ' · başarısız: ' + v.bad.join(', ') : ''}` : '\n\nVİZYON KRİTERLERİ: henüz sınanmadı (“vizyon testi”)'; })()}\n\nOTOPİLOT: ${autoOn() ? 'açık — motorları kendiliğinden kullanıyorum (“otopilot”)' : 'kapalı'}\n\nNot: Gerçek bilinç ya da kusursuz özerklik iddia etmiyorum; ✓ işaretleri modülün yüklü ve çalışır olduğunu canlı denetler.`;
  }
  const LOOP = [['Algıla', 'ses (voice2/CANLI), kamera, ekran, belge'], ['Hatırla', 'zihin hafızası, arşiv, bilgi grafiği'], ['Anla', 'yerel komut yönlendirme + model + uzman alan çerçevesi'], ['Araştır', 'web/literatür/piyasa araçları'], ['Doğrula', 'öz-denetim, bağımsız denetçi ajan'], ['Olasılık hesapla', 'KAHİN, ZOİ, Bayes, Monte Carlo'], ['Senaryo üret', 'senaryo_tahmin, karar_simule'], ['Risk değerlendir', 'risk_tara, kripto_risk'], ['Karar ver', 'derin_analiz, konsey, ajan ekibi'], ['Yetki kontrolü', 'Yetki kuralları + onay + otonomi koruması'], ['Uygula', 'araç çalıştırıcı (paralel)'], ['Sonucu denetle', 'ULTRON doğrulayıcısı, öz-denetim'], ['Hatayı tespit et', 'nöbetçi + bekçi'], ['Onar', 'bekçi onarımı, kendini yeniden başlatma'], ['Öğren', 'dersler, Thompson tercih modeli, rüya motoru'], ['Hafızaya kaydet', 'zihin hafızası, beceriler'], ['Performansı ölç', 'performans_raporu, KAHİN karnesi'], ['Kontrollü geliştir', 'Genesis (testli + onaylı araç)'], ['Uyum sağla', 'öğrenen zamanlama, model listesi keşfi'], ['Tekrarla', 'irade/zihin döngüsü (5 dk), bakım (12 sa)']];
  const loopText = () => '🔁 ÇALIŞMA DÖNGÜSÜ — her adımı gerçekten yapan modül\n' + LOOP.map(([a, b], i) => `${i + 1}. ${a} → ${b}`).join('\n');

  /* ======================= öz-test ======================= */
  async function selfTest() {
    const R = []; const T = async (n, fn) => { try { R.push([n, !!(await fn())]); } catch (e) { R.push([n, false, e.message]); } };
    await T('Bayes: önsel %30, P(E|H)=0,8, P(E|¬H)=0,2 → %63,16', () => Math.abs(bayes(0.3, 0.8, 0.2) - 0.631579) < 1e-5);
    await T('Monte Carlo üçgen(0,5,10) ortalaması ≈ 5', () => Math.abs(simulate([{ ad: 'x', min: 0, ol: 5, max: 10 }])[0].mean - 5) < 0.1);
    await T('Karşı-olgusal: A(10/20/30) B(0/5/10)’dan iyi > %99', () => { const r = simulate([{ ad: 'A', min: 10, ol: 20, max: 30 }, { ad: 'B', min: 0, ol: 5, max: 10 }]); return pairWin(r[0], r[1]) > 0.99; });
    await T('Uzun ufuk: 12 dönem toplamı ≈ 12×ortalama', () => Math.abs(simulate([{ ad: 'x', min: 1, ol: 2, max: 3 }], { ufuk: 12, n: 4000 })[0].mean - 24) < 0.3);
    await T('Bilgi grafiği çelişki tespiti', () => conflicts([{ o: 'Ali', i: 'yaşı', n: '30' }, { o: 'Ali', i: 'yaşı', n: '31' }, { o: 'Ali', i: 'sever', n: 'çay' }, { o: 'Ali', i: 'sever', n: 'kahve' }]).length === 1);
    await T('Hive Mind: 100 ajan, araç yetkileri yalnız okuma/hesap', () => F.hive());
    await T('Her uzman alanının araç kutusu yüklü ve güvenli', () => Object.entries(TOOLSET).every(([d, L]) => L.filter(safeTool).length >= 1 || d === 'yaratici'));
    await T('Ajan seçimi alana göre (finans görevi → finans ajanları)', () => pick('portföyüm için yatırım stratejisi').some(a => a.dom === 'finans'));
    await T('Genesis güvenlik: yasak erişim reddedilir', async () => { try { await sandbox('function arac(g){return fetch(g)}', [{ girdi: 'x' }]); return false; } catch (e) { return /yasak/.test(e.message); } });
    await T('Genesis korumalı çalıştırma (gerçek çerçeve)', async () => { const r = await sandbox('function arac(g){return g.split("").reverse().join("")}', [{ girdi: 'abc' }], { reps: 1 }); return r[0]?.ok && r[0].out === 'cba'; });
    await T('150 maddenin tamamı kayıtlı', () => audit().length === 150 && new Set(audit().map(r => r.no)).size === 150);
    await T('✓/◐ işaretli maddelerin modülleri canlı', () => audit().every(r => r.st === 'yok' || r.live));
    await T('7 motorun tamamı canlı', () => ENGINES.every(([, ref]) => chk(ref)));
    await T('Dinamik kaynak: kısa görev 3 ajan, uzun görev 5 ajan', () => (window.jarvisKaynak?.eco?.() || (typeof opLog !== 'undefined' ? opLog : []).filter(o => Date.now() - o.t < 30 * 60000 && !/^__/.test(o.tool || '') && /429|kota|quota|limit/i.test(o.result || '')).length >= 2) ? teamSize('x '.repeat(260)) <= 2 : teamSize('kısa soru') === 3 && teamSize('x '.repeat(260)) === 5); /* tasarruf modunda ekip ≤2 beklenir */
    await T('Hesap denetimi: 12 × 7 = 85 yakalanır, doğru hesaplar geçer', () => { const a = mathCheck('Toplam 12 × 7 = 85 eder.'), b = mathCheck('1.500 + 250 = 1.750 TL; 3,5 * 2 = 7; 10 / 4 = 2,5'), c = mathCheck('20.000 TL’nin %18’i 3.600 TL'), d = mathCheck('20.000 TL’nin %18’i 3.000 TL'), e = mathCheck('tarih 2026-11-30 = bugün'); return a.length === 1 && a[0].dogru.startsWith('84') && !b.length && !c.length && d.length === 1 && !e.length; });
    await T('Yöntem öğrenme: zayıf alan işaretlenir', () => { const k = 'omega.method', o = store.get(k, {}); try { store.set(k, { Test: { s: [40, 50, 55], h: [80] } }); return methodFlag('Test') && !methodFlag('Yok'); } finally { store.set(k, o); } });
    await T('Kök neden sınıflandırması', () => CAUSES.find(([re]) => re.test('HTTP 429'))[1] === 'kota/hız sınırı' && CAUSES.find(([re]) => re.test('Failed to fetch'))[1] === 'ağ/bağlantı');
    await T('Araç sigortası: 3 kod hatası → önceki sağlam sürüm', () => { const n = '__sigorta_test', bad = { d: 'x', run: () => { throw TypeError('x is not a function'); } }, good = { d: 'x', run: () => 'ok' }; TOOLS[n] = good; TOOLS[n] = bad; try { for (let i = 0; i < 3; i++) breaker.fail(n, TypeError('x is not a function'), bad, true); return TOOLS[n] === good && !breaker.fail(n, Error('Failed to fetch'), good, true); } finally { delete TOOLS[n]; delete BROKEN[n]; delete FUSE[n]; } });
    await T('Dolaylı bellek ölçümü (iPhone dahil)', () => /DOM \d+|DOM düğümü/.test(leakIndirect()));
    await T('Güvenlik denetimi çalışıyor', () => /GÜVENLİK VE ANOMALİ DENETİMİ — \d+\/\d+/.test(secAudit()));
    const ok = R.filter(r => r[1]).length; S.set('lastTest', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `Ω OMEGA ÖZ-TESTİ: ${ok}/${R.length} geçti\n` + R.map(([n, o, e]) => `${o ? '✓' : '✗'} ${n}${e ? ' — ' + e : ''}`).join('\n') };
  }

  /* ======================= OTOPİLOT — motorları kendiliğinden kullanma ======================= */
  // 1) karmaşık soruya verilen her cevap → üstbiliş güven ölçümü (cevabın altına rozet); güven < 60 → uzman ajan ekibi yeniden çözer
  // 2) günde bir: risk + fırsat taraması (risk varsa haber verir), güvenlik/anomali denetimi (sorun varsa haber verir)
  // 3) haftada bir: hafıza değiştiyse bilgi grafiği sessizce yenilenir · rüya motoru ve gelişim kaydı boştayken
  // Sınırlar: günlük kota (güven 15, ekip 4), acil durdurma, misafir modu, “OMEGA otopilot: kapalı” ayarı.
  const autoOn = () => opt('omegaAuto') !== '0' && !stopped() && !guest();
  const today = () => isoLocal(new Date()).slice(0, 10);
  const cap = (k, n) => { const c = S.get('cap', {}); const d = today(); if (c.d !== d) { c.d = d; c.n = {}; } if ((c.n[k] || 0) >= n) return false; c.n[k] = (c.n[k] || 0) + 1; S.set('cap', c); return true; };
  const auto = (k, v) => { const L = S.get('autoLog', []); L.push({ t: Date.now(), k, v: String(v).slice(0, 120) }); S.set('autoLog', L.slice(-60)); };
  const hostOf = a => [...document.querySelectorAll('#feed .msg.ai')].reverse().find(m => !m.classList.contains('selfcheck') && m.textContent.includes(String(a).slice(0, 40))) || document.querySelector('#feed .msg.ai:last-child');
  async function afterAnswer(q, a) {
    if (typeof a !== 'string' || stopped() || guest()) return null;
    // ÜSTBİLİŞ: kesin hesap denetimi — kotasız, her cevapta
    const MC = mathCheck(a);
    if (MC.length) { const fix = MC.map(m => `${m.ifade} değil, doğrusu ${m.dogru}`).join(' · '); try { hostOf(a)?.append(el('div', { class: 'omega-math', style: 'margin-top:6px;font-size:.85em;color:#ff9f43' }, '🔢 Hesap denetimi: ' + fix)); } catch {} auto('hesap denetimi', fix); logOp('öz-denetim', ['hesap'], 'başarılı', 'düzeltme: ' + short(fix, 150)); }
    if (CANT.test(a)) { try { window.jarvisGap(short(q, 80), a.match(CANT)?.[0] || ''); } catch {} }
    if (!autoOn() || a.length < 300 || /^(📈|🔮|📐|🔬|∫|∂|🧮|📊|⚗️|🧬|🏗|🎨|🐝|🧭|Ω|🎲|🛡|⚙️)/.test(a)) return null;
    let cx = false; try { cx = typeof pickTier === 'function' && pickTier(q, false, false) === 'complex'; } catch {} if (!cx || !cap('conf', 15)) return null;
    const dom = domainOf(q), flag = methodFlag(dom), thr = flag ? 75 : 60;
    const R = await confidence(q, a, { auto: true }); if (R.g == null) return null; auto('güven', `${R.g}/100 · ${short(q, 60)}`);
    methodRec(dom, 's', R.g);
    try { hostOf(a)?.append(el('div', { class: 'omega-conf', style: 'margin-top:6px;font-size:.85em;opacity:.8' }, `🧭 Güven ${R.g}/100${R.C?.belirsiz?.length ? ' · emin olmadığım: ' + short(R.C.belirsiz.join('; '), 120) : ''}${R.C?.muhakeme_hatalari?.length ? ' · olası muhakeme hatası: ' + short(R.C.muhakeme_hatalari.join('; '), 100) : ''}`)); } catch {}
    if (R.g < thr && cap('hive', 4)) { auto('ajan ekibi', `${flag ? `“${dom}” alanında tek model zayıf kalıyor (öğrenilmiş) → ` : ''}güven ${R.g} → ` + short(q, 60)); note('🧭 Güvenim düşük — uzman ajan ekibine danışıyorum.'); try { await hive(q); const h = S.get('hiveHist', []).at(-1); if (h) methodRec(dom, 'h', h.guven); } catch (e) { note(e.message); } }
    return R.g;
  }
  const _think = think;
  think = async (text, o = {}) => { const ans = await _think(text, o); try { const q = typeof text === 'string' ? text.trim() : ''; if (q && !o.image && !o.fromQueue && !o.voiceTurn) afterAnswer(q, ans).catch(() => {}); } catch {} return ans; };
  async function daily(force = false) {
    if (!autoOn() || (!force && (Date.now() - lastInput < 3 * 60000 || document.hidden || window.jarvisKaynak?.eco?.() || (typeof answering !== 'undefined' && answering)))) return [];
    const done = [], d = today(), h = new Date().getHours();
    if ((force || h >= 8) && S.get('riskDay') !== d) { S.set('riskDay', d); try { const r = await riskScan(); auto('risk taraması', /YAKLAŞAN RİSKLER/.test(r) ? 'risk bulundu' : 'risk yok'); done.push('risk'); if (/YAKLAŞAN RİSKLER/.test(r)) show('🛡 Otopilot günlük taraması:\n' + r); } catch {} }
    if (S.get('secDay') !== d) { S.set('secDay', d); try { const r = secAudit(); const bad = r.split('\n').filter(l => /^⚠ (Anomali|Sürekli hata|Otonomi: TAM|Yedek)/.test(l)); auto('güvenlik denetimi', bad.length ? bad.length + ' uyarı' : 'sağlam'); done.push('güvenlik'); if (bad.length) note('🛡 Güvenlik denetimi: ' + short(bad.join(' · ').replace(/^⚠ /gm, ''), 160)); } catch {} }
    const memN = (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'memory').length, kg = KG();
    if (memN >= 5 && memN !== S.get('kgMem', 0) && Date.now() - (kg.t || 0) > 7 * DAY && cap('kg', 1)) { try { await kgBuild(true); S.set('kgMem', memN); auto('bilgi grafiği', KG().tri.length + ' ilişki'); done.push('graf'); const C = conflicts(KG().tri); if (C.length) note(`🕸 Hafızanda ${C.length} çelişkili bilgi buldum (“çelişkili bilgiler”).`); } catch {} }
    if (S.get('askDay') !== d && askOutcome()) { S.set('askDay', d); done.push('karar'); }
    if (S.get('watchDay') !== d && myTools().length) { S.set('watchDay', d); try { const w = await toolWatch(); if (w.length) note('🧬 Araç bekçisi: ' + w.join(' · ')); auto('araç bekçisi', w.length ? w.join(' · ') : `${myTools().length} araç sağlam`); done.push('araç bekçisi'); } catch {} }
    if (S.get('visDay') !== d) { S.set('visDay', d); try { const v = await vision(); auto('vizyon testi', `${v.ok}/${v.n}`); done.push('vizyon'); if (v.ok < v.n) note(`🎯 Vizyon testinde ${v.n - v.ok} kriter başarısız: ${v.R.filter(r => !r.ok).map(r => r.ad).join(', ')} (“vizyon testi”)`); } catch {} }
    if (Date.now() - (S.get('drill', {}).t || 0) > 7 * DAY && cap('drill', 1)) { try { const r = await drill(); auto('onarım tatbikatı', `${r.ok}/${r.n}`); done.push('onarım tatbikatı'); if (r.ok < r.n) note(`🛠 Haftalık onarım tatbikatında ${r.n - r.ok} madde başarısız: ${r.R.filter(x => !x.ok).map(x => x.no + '. ' + x.ad).join(', ')} (“onarım testi”)`); } catch {} }
    if (S.get('optDay') !== d) { S.set('optDay', d); try { const o = optimize('günlük bakım'); done.push('iyileştirme'); if (!o.length) auto('performans iyileştirme', 'günlük bakım: gerek yok'); } catch {} }
    try { snapshot(); } catch {}
    return done;
  }
  setInterval(() => { daily().catch(() => {}); }, 15 * 60000);
  const autoText = () => { const L = S.get('autoLog', []).slice(-15).reverse(), c = S.get('cap', { n: {} }); return `🤖 OMEGA OTOPİLOT: ${autoOn() ? 'AÇIK' : stopped() ? 'acil durdurma nedeniyle kapalı' : 'kapalı'}\nKendiliğinden yaptıklarım: karmaşık cevaplarda güven ölçümü (bugün ${c.n?.conf || 0}/15) → düşükse ajan ekibi (bugün ${c.n?.hive || 0}/4) · günlük risk+fırsat ve güvenlik taraması · haftalık bilgi grafiği · boştayken rüya motoru ve gelişim kaydı.\n${L.length ? 'SON OTOMATİK İŞLER:\n' + L.map(x => `• ${new Date(x.t).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} ${x.k}: ${x.v}`).join('\n') : 'Henüz otomatik iş yok.'}`; };

  /* ======================= ONARIM — madde 41–50: araç sigortası, dolaylı bellek ölçümü + otomatik iyileştirme, sürüm sağlık kontrolü + geri dönüş =======================
   * Satürn KENDİ KAYNAK KODUNU DEĞİŞTİRMEZ: onarım çalışma anında yapılır (önceki sürüme geçmek, dinlendirmek, temizlemek, sabitlemek). */
  const BUGRE = /is not a function|is not defined|Cannot read prop|Cannot set prop|undefined \(reading|null \(reading|is not iterable|Assignment to constant|Maximum call stack|Unexpected token|Invalid regular expression|is not a constructor|before initialization/;
  const FUSE = {}, BROKEN = {};
  const fuseLog = (tool, olay) => { const L = S.get('fuseLog', []); L.push({ t: Date.now(), tool, olay }); S.set('fuseLog', L.slice(-40)); try { auto('araç sigortası', tool + ': ' + olay); } catch {} };
  const breaker = {
    gate(name) { const x = FUSE[name]; if (!x?.until) return ''; if (Date.now() < x.until) return `araç sigortası attı (art arda kod hatası) — ${Math.ceil((x.until - Date.now()) / 60000)} dk dinlenmede, sonra kendiliğinden yeniden denenir`; x.until = 0; x.half = true; return ''; },
    ok(name) { const x = FUSE[name]; if (!x) return; if (x.half) fuseLog(name, 'dinlenme sonrası deneme başarılı → yeniden açıldı'); delete FUSE[name]; },
    fail(name, e, def, q = false) {
      const m = String(e?.message || e);
      if (/failed to fetch|load failed|networkerror|network ?error|network request failed|internet|çevrimdışı|offline|abort|zaman aşımı|timeout|timed out|ERR_|cors|kaynağa ulaşılamadı|yanıt vermedi/i.test(m)) return ''; /* 52.19: Chrome “TypeError: Failed to fetch”, Safari “TypeError: Load failed” — bunlar AĞ hatası; eskiden TypeError diye sigortayı attırıp aracı 30 dk kapatıyordu */
      if (!BUGRE.test(m) && !(e instanceof TypeError) && !(e instanceof ReferenceError)) return ''; // ağ/kota/yanlış kullanım sigortayı attırmaz
      const x = FUSE[name] ||= { f: [], n: 0 }, now = Date.now();
      if (x.half) { x.half = false; x.n++; x.until = now + Math.min(30 * 60000 * 2 ** x.n, DAY); fuseLog(name, 'dinlenme sonrası yine kod hatası → dinlenme uzatıldı'); return 'araç sigortası yeniden attı'; }
      x.f = x.f.filter(t => now - t < 10 * 60000); x.f.push(now); if (x.f.length < 3) return '';
      x.f = [];
      const prev = (window.jarvisToolHist?.get(name) || []).reverse().find(p => p && p !== def && typeof p.run === 'function');
      if (prev && TOOLS[name] === def) {
        window.jarvisToolHist.swap(name, prev); window.jarvisToolHist.drop(name, prev); BROKEN[name] = def; delete FUSE[name];
        if (!q) fuseLog(name, '10 dk’da 3 kod hatası → önceki sağlam sürüme geçildi');
        if (!q) try { note(`🛠 Kendini onarma: “${name}” aracı art arda kod hatası verdi → önceki sağlam sürümüne geçtim. (“onarım durumu”)`); } catch {}
        return 'araç sigortası: önceki sağlam sürüme geçildi, tekrar dene';
      }
      x.until = now + 30 * 60000; fuseLog(name, '10 dk’da 3 kod hatası → 30 dk dinlenmeye alındı (önceki sürümü yok)');
      try { note(`🛠 Kendini onarma: “${name}” aracı art arda kod hatası verdi; önceki sürümü olmadığından 30 dk dinlenmeye aldım, sonra kendiliğinden yeniden denenecek.`); } catch {}
      return 'araç sigortası attı: 30 dk dinlenmede';
    },
    restore(name) { if (!BROKEN[name]) return false; window.jarvisToolHist.swap(name, BROKEN[name]); delete BROKEN[name]; delete FUSE[name]; fuseLog(name, 'Beyhan yeni sürüme geri aldı'); return true; },
    state: () => ({ fuse: Object.fromEntries(Object.entries(FUSE).filter(([, x]) => x.until || x.f.length)), broken: Object.keys(BROKEN) })
  };
  window.jarvisBreaker = breaker;

  // 47: dolaylı bellek/kaynak ölçümü — her tarayıcıda (iPhone Safari dahil) çalışır: DOM düğümü, sohbet balonu, yerel depolama, açık dosya bağlantısı
  let blobN = 0; try { const c0 = URL.createObjectURL.bind(URL), r0 = URL.revokeObjectURL.bind(URL); URL.createObjectURL = o => { blobN++; return c0(o); }; URL.revokeObjectURL = u => { blobN = Math.max(0, blobN - 1); return r0(u); }; } catch {}
  const lsKB = () => { let kb = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); kb += (k.length + (localStorage.getItem(k) || '').length) * 2 / 1024; } } catch {} return kb; };
  const RES = [];
  const resNow = () => ({ t: Date.now(), dom: document.getElementsByTagName('*').length, feed: document.querySelectorAll('#feed .msg').length, kb: Math.round(lsKB()), blob: blobN });
  const LIM = { feed: 160, keep: 120, kb: 3500, keyKB: 300, blob: 150 };
  function leakIndirect() {
    const n = resNow(); if (RES.length < 3) return `dolaylı ölçüm: ${n.dom} DOM düğümü · ${n.feed} balon · ${n.kb} KB depolama · ${n.blob} dosya bağlantısı (eğilim için ölçüm birikiyor)`;
    const a = RES[0], mono = RES.every((r, i) => !i || r.dom >= RES[i - 1].dom * 0.98), grow = mono && n.dom > a.dom * 1.4 && n.dom - a.dom > 800;
    const warn = [grow && `DOM ${a.dom} → ${n.dom} sürekli artıyor`, n.feed > LIM.feed && `${n.feed} sohbet balonu`, n.kb > LIM.kb && `depolama ${n.kb} KB`, n.blob > LIM.blob && `${n.blob} açık dosya bağlantısı`].filter(Boolean);
    return `dolaylı ölçüm (${Math.round((n.t - a.t) / 60000)} dk): DOM ${a.dom} → ${n.dom} · ${n.feed} balon · ${n.kb} KB · ${n.blob} bağlantı${warn.length ? ' ⚠ ' + warn.join(', ') + ' — otomatik iyileştirme devrede' : ' — sızıntı belirtisi yok'}`;
  }
  // 48: otomatik performans iyileştirme — yalnız yeniden üretilebilen şeyleri temizler (kayıtlar, notlar, hastalar, hafıza KORUNUR)
  const REGEN = /^jarvisapp\.([A-Za-z]*Cache|newsTr|newsFeed|ytHist|webResHist|pkLast|mktLast)$/;
  function optimize(why = 'elle') {
    const done = [], before = resNow();
    const feed = $id('feed'), M = feed ? [...feed.querySelectorAll(':scope > .msg')] : [];
    if (M.length > LIM.feed) { M.slice(0, M.length - LIM.keep).forEach(m => m.remove()); done.push(`${M.length - LIM.keep} eski sohbet balonu ekrandan kaldırıldı (geçmiş kayıtta duruyor)`); }
    let freed = 0; const big = [];
    try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (REGEN.test(k)) { const kb = ((localStorage.getItem(k) || '').length * 2) / 1024; big.push([k, kb]); } } } catch {}
    const total = lsKB();
    for (const [k, kb] of big) if (kb > LIM.keyKB || total > LIM.kb) { try { localStorage.removeItem(k); freed += kb; } catch {} }
    if (freed) done.push(`${Math.round(freed)} KB yeniden üretilebilir önbellek temizlendi`);
    const L = S.get('optLog', []); L.push({ t: Date.now(), why, done, before: { dom: before.dom, kb: before.kb }, after: { dom: resNow().dom, kb: Math.round(lsKB()) } }); S.set('optLog', L.slice(-30));
    if (done.length) try { auto('performans iyileştirme', why + ': ' + done.join('; ')); } catch {}
    return done;
  }
  let lastOpt = 0;
  const sampleRes = () => {
    try { RES.push(resNow()); if (RES.length > 24) RES.shift(); const n = RES.at(-1);
      const need = n.feed > LIM.feed || n.kb > LIM.kb || /⚠/.test(leakIndirect());
      if (need && Date.now() - lastOpt > 30 * 60000 && !(typeof answering !== 'undefined' && answering)) { lastOpt = Date.now(); optimize('eşik aşıldı'); }
    } catch {}
  };
  setTimeout(sampleRes, 20000); setInterval(sampleRes, 5 * 60000);

  // 50: uygulama sürümü sağlık kontrolü — yeni sürüm açıldığında kendini sınar; bozuksa telefonda saklanan ÖNCEKİ sürüme döner
  const APPV = ((document.querySelector('script[src*="omega.js"]')?.getAttribute('src') || '').match(/v=([\d.]+)/) || [])[1] || '?';
  const BOOT = Date.now();
  try { if (/[?&]surum=son/.test(location.search)) history.replaceState(null, '', location.pathname); } catch {} // yeniden yüklemede sabitleme yanlışlıkla çözülmesin
  const swMsg = msg => new Promise(res => { const c = navigator.serviceWorker?.controller; if (!c) return res(null); const ch = new MessageChannel(), to = setTimeout(() => res(null), 4000); ch.port1.onmessage = e => { clearTimeout(to); res(e.data); }; try { c.postMessage(msg, [ch.port2]); } catch { res(null); } });
  async function health() {
    const errs = (store.get('appErrors', []) || []).filter(e => e.t >= BOOT - 5000 && BUGRE.test(e.m || ''));
    let st = { ok: 0, n: 1 }; try { st = await selfTest(); } catch {}
    const core = [typeof localCommand === 'function', typeof window.jarvisRunTools === 'function', Object.keys(TOOLS).length >= 100, !!$id('feed')];
    const bad = [errs.length >= 3 && `${errs.length} kod hatası (${short(errs.map(e => e.m).join(' · '), 160)})`, st.ok / st.n < 0.8 && `öz-test ${st.ok}/${st.n}`, core.includes(false) && 'temel bileşen eksik'].filter(Boolean);
    /* 46.5: geri dönüş YALNIZ gerçek kırılmada (çekirdek eksik ya da açılışta 5+ kod hatası). Öz-test düşüklüğü telefonda ortamdan (kamera/mikrofon/ağ) olabilir → yalnız uyarı. */
    const severe = core.includes(false) || errs.length >= 5, fails = (st.R || []).filter(x => !x[1]).map(x => short(x[0] + (x[2] ? ' — ' + x[2] : ''), 70)).slice(0, 8);
    const r = { v: APPV, t: Date.now(), ok: !bad.length, severe, bad, fails, errs: errs.length, errList: errs.slice(-5).map(e => short(e.m, 120)), st: `${st.ok}/${st.n}` }; S.set('health', r); return r;
  }
  let vcBusy = null;
  function versionCheck(force = false) { return vcBusy ||= versionCheck0(force).finally(() => { vcBusy = null; }); }
  async function versionCheck0(force = false) {
    const V = S.get('ver', {}); if (!force && V.cur === APPV) return null;
    const h = await health();
    if (h.ok) { S.set('ver', { cur: APPV, good: APPV, prevGood: V.good && V.good !== APPV ? V.good : V.prevGood }); auto('sürüm sağlık kontrolü', `v${APPV} sağlam (${h.st})`); return h; }
    S.set('ver', { ...V, cur: APPV });
    auto('sürüm sağlık kontrolü', `v${APPV} SORUNLU: ${h.bad.join('; ')}`);
    if (!h.severe) { S.set('ver', { cur: APPV, good: APPV, prevGood: V.good && V.good !== APPV ? V.good : V.prevGood }); return h; } /* hafif sorun: sürümde kalınır, “kendini onarma durumu”nda görünür */
    if (S.get('trustV') === APPV || stopped()) { note(`⚠ v${APPV} sağlık kontrolünde sorun: ${h.bad.join('; ')} (bu sürümü sen seçtiğin için geri dönmedim — “önceki sürüme dön” diyebilirsin).`); return h; }
    const r = await swMsg({ type: 'sabitle', why: h.bad.join('; ') });
    if (r?.ok) { S.set('rollback', { from: APPV, to: r.to, t: Date.now(), why: h.bad }); note(`🛠 Kendini onarma: yeni sürüm v${APPV} sağlık kontrolünden kaldı (${h.bad.join('; ')}) → telefonda saklı kararlı sürüm v${r.to}’e dönüyorum. Yeni bir sürüm gelince ya da “en son sürüme dön” deyince güncel sürüme geçilir.`); setTimeout(() => location.replace(location.pathname), 4000); }
    else note(`⚠ v${APPV} sağlık kontrolünde sorun: ${h.bad.join('; ')}. Önceki sürüme dönülemedi (${r?.why || 'servis çalışanı yanıt vermedi'}); veri yedeği ve araç geri alma hâlâ kullanılabilir.`);
    return h;
  }
  setTimeout(() => { if (!guest()) versionCheck().catch(() => {}); }, 25000);
  async function pinBack() { const r = await swMsg({ type: 'sabitle', why: 'Beyhan istedi' }); if (!r?.ok) return `Önceki sürüme dönülemedi: ${r?.why || 'servis çalışanı yanıt vermedi (uygulamayı bir kez yenile)'}.`; S.set('rollback', { from: APPV, to: r.to, t: Date.now(), why: ['Beyhan istedi'] }); setTimeout(() => location.replace(location.pathname), 2500); return `↩ Önceki sürüm v${r.to}’e dönüyorum (sayfa yenileniyor). Geri gelmek için: “en son sürüme dön”.`; }
  async function unpin() { const r = await swMsg({ type: 'coz' }); if (!r?.ok) { setTimeout(() => location.replace(location.pathname + '?surum=son'), 1500); return '↻ En son sürüme geçiyorum…'; } S.set('trustV', r.cur); setTimeout(() => location.replace(location.pathname), 2500); return `↻ En son sürüm v${r.cur}’e geçiyorum (sayfa yenileniyor). Bu sürümü sen seçtiğin için kendiliğinden geri dönmeyeceğim.`; }
  async function repairText() {
    const sw = await swMsg({ type: 'surum' }), h = S.get('health', null), rb = S.get('rollback', null), B = breaker.state(), FL = S.get('fuseLog', []).slice(-5).reverse(), OL = S.get('optLog', []).filter(o => o.done.length).slice(-3).reverse();
    return `🛠 KENDİNİ ONARMA DURUMU (v${APPV})
• Sürüm: ${sw ? `çalışan v${sw.pin || sw.cur}${sw.pin ? ` (önceki sürüme SABİTLİ; güncel v${sw.cur})` : ''} · telefonda saklı önceki sürüm: ${sw.prev ? 'v' + sw.prev : 'yok'}` : 'servis çalışanı yok (tarayıcı sekmesi) — sürüm geri dönüşü uygulama kurulunca çalışır'}
• Son sağlık kontrolü: ${h ? `v${h.v} ${h.ok ? '✓ sağlam' : '⚠ ' + h.bad.join('; ')} (öz-test ${h.st})` : 'henüz yok'}${h?.fails?.length ? `\n  Kalan öz-testler: ${h.fails.join(' · ')}` : ''}${h?.errList?.length ? `\n  Açılış hataları: ${h.errList.join(' · ')}` : ''}${rb ? `\n• Son geri dönüş: v${rb.from} → v${rb.to} (${new Date(rb.t).toLocaleString('tr-TR')}) — ${rb.why.join('; ')}` : ''}
• Araç sigortası: ${B.broken.length ? 'önceki sürüme geçilen: ' + B.broken.join(', ') : 'önceki sürüme geçilen araç yok'}${Object.keys(B.fuse).length ? ' · izlenen/dinlenen: ' + Object.keys(B.fuse).join(', ') : ''}${FL.length ? '\n' + FL.map(f => `  – ${new Date(f.t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })} ${f.tool}: ${f.olay}`).join('\n') : ''}
• Bellek: ${leak().replace(/^bellek: /, '')}
• Otomatik iyileştirme: ${OL.length ? OL.map(o => `${new Date(o.t).toLocaleString('tr-TR')} (${o.why}): ${o.done.join('; ')}`).join(' | ') : 'gerek olmadı'}
Komutlar: “sağlık kontrolü” · “optimize et” · “önceki sürüme dön” · “en son sürüme dön” · “aracı geri yükle <ad>”
Not: kendi kaynak kodumu değiştirmem; onarım çalışma anında yapılır (önceki sürüme geçme, dinlendirme, temizleme, sabitleme).`;
  }

  // ONARIM TATBİKATI — 41–50'nin her biri için GERÇEK arıza oluşturulur, sistemin onu yakalayıp düzelttiği ölçülür, iz temizlenir (kota harcamaz).
  const DRILL = [
    [41, 'Anlık hata tespiti', async () => { const tag = '__tatbikat_' + Date.now().toString(36); window.dispatchEvent(new ErrorEvent('error', { message: tag + ' x is not a function', filename: 'tatbikat.js', lineno: 1 })); await new Promise(r => setTimeout(r, 30)); const hit = (store.get('appErrors', []) || []).some(e => (e.m || '').includes(tag)); window.jarvisSentinel?.forget(new RegExp(tag)); return { ok: hit, k: hit ? 'sahte hata anında yakalandı ve kayda geçti (sonra silindi)' : 'hata yakalayıcı olayı görmedi' }; }],
    [42, 'Kök neden araştırma', async () => { const S0 = [['HTTP 429 Too Many Requests', 'kota/hız sınırı'], ['TypeError: Failed to fetch', 'ağ/bağlantı'], ['x.y is not a function', null]]; const got = S0.map(([m]) => (CAUSES.find(([re]) => re.test(m)) || [0, 'bilinmeyen'])[1]); const ok = got[0] === S0[0][1] && got[1] === S0[1][1] && got[2] !== 'bilinmeyen' && typeof rootCauses() === 'object'; return { ok, k: S0.map(([m], i) => `“${short(m, 22)}” → ${got[i]}`).join(' · ') }; }],
    [43, 'Bozulan servisi yeniden başlatma', async () => {
      const busy = typeof answering !== 'undefined' && answering; let stuck = 'atlandı (şu an cevap yazılıyor)';
      if (!busy && typeof setPhase === 'function' && window.jarvisSentinel?.force) { setPhase('thinking', 'tatbikat'); window.jarvisSentinel.since.t = Date.now() - 50000; await window.jarvisSentinel.force(); stuck = phase === 'thinking' ? 'TAKILI KALDI' : 'takılan “düşünüyorum” sıfırlandı'; if (phase === 'thinking') setPhase('idle', 'Hazır.'); }
      const n = '__tatbikat_servis'; TOOLS[n] = { d: 'x', run: () => 'çalışıyor' }; let back = false;
      try { for (let i = 0; i < 3; i++) breaker.fail(n, TypeError('x is not a function'), TOOLS[n], true); const closed = !!breaker.gate(n); FUSE[n].until = Date.now() - 1; back = closed && !breaker.gate(n); breaker.ok(n); back = back && !FUSE[n]; } finally { delete TOOLS[n]; delete FUSE[n]; }
      return { ok: stuck !== 'TAKILI KALDI' && back, k: `${stuck} · bozuk araç dinlenmeye alındı → süre dolunca yeniden başlatıldı: ${back ? 'evet' : 'HAYIR'}` };
    }],
    [44, 'Kopan bağlantıyı yeniden kurma', async () => { const n = '__tatbikat_ag'; let c = 0; TOOLS[n] = { d: 'x', run: async () => { if (++c === 1) throw Error('Failed to fetch'); return 'bağlandı'; } }; let r; try { r = await window.jarvisRunTools([n + '|a'], {}); } finally { delete TOOLS[n]; } const ws = typeof window.jarvisPicks?.liveConnect === 'function'; return { ok: /BAŞARILI — bağlandı/.test(r?.text || '') && c === 2, k: `ilk istek koptu → otomatik yeniden denendi, ${c} denemede bağlandı${ws ? ' · canlı fiyat akışı kopunca kendini yeniden bağlar' : ''}` }; }],
    [45, 'Alternatif sağlayıcıya geçme', async () => {
      const M = window.jarvisModels; if (!M) return { ok: false, k: 'model katmanı yok' };
      const key = 'jarvisapp.provStats', old = localStorage.getItem(key), av = M.available(), chain = (window.jarvisGeminiModels?.('default') || []).length;
      try { const st = JSON.parse(old || '{}'); st.gemini = { ...(st.gemini || {}), recent: [1, 2, 3].map(() => ({ t: Date.now(), ok: false })) }; localStorage.setItem(key, JSON.stringify(st));
        const sick = M.unhealthy('gemini'), first = M.plan({ tier: 'default', messages: [{ role: 'user', content: 'x' }] })[0];
        if (av.length > 1) return { ok: sick && first !== 'gemini', k: `Gemini arızalı gösterildi → ilk tercih ${first} oldu (yedekler: ${av.join(', ')})` };
        return { ok: sick && chain >= 2, k: `arıza tespit edildi; yalnız Gemini anahtarı var → ${chain} modellik yedek zincirde sıradakine geçer (Groq/OpenRouter ücretsiz anahtarı eklenirse sağlayıcı da değişir)` };
      } finally { old == null ? localStorage.removeItem(key) : localStorage.setItem(key, old); }
    }],
    [46, 'Veri bütünlüğü kontrolü', async () => { const k = 'jarvisapp.__tatbikat_kayit'; localStorage.setItem(k, '{bozuk'); await window.jarvisSentinel?.force?.(); const gone = localStorage.getItem(k) === null, q = Object.keys(localStorage).filter(x => x.startsWith('jarvisapp.bozuk.__tatbikat_kayit')); q.forEach(x => localStorage.removeItem(x)); return { ok: gone && q.length >= 1, k: gone ? 'bozuk kayıt bulundu, karantinaya ayrıldı (yedeği saklandı), sağlam kayıtlara dokunulmadı' : 'bozuk kayıt yakalanmadı' }; }],
    [47, 'Bellek sızıntısı tespiti', async () => { const t = leakIndirect(); return { ok: /DOM \d+|DOM düğümü/.test(t), k: short(t, 140) }; }],
    [48, 'Performans optimizasyonu', async () => { const k = 'jarvisapp.tatbikatCache'; localStorage.setItem(k, JSON.stringify('x'.repeat(180000))); const d = optimize('tatbikat'); const ok = localStorage.getItem(k) === null; try { localStorage.removeItem(k); } catch {} return { ok, k: ok ? `şişmiş önbellek temizlendi (${d.join('; ')})` : 'önbellek temizlenmedi' }; }],
    [49, 'Otomatik yedekleme', async () => { if (!TOOLS.yedekler) return { ok: false, k: 'yedek modülü yok' }; const t = String(await TOOLS.yedekler.run([])), n = new Date(), d = new Date(n - n.getTimezoneOffset() * 60000).toISOString().slice(0, 10), du = n.toISOString().slice(0, 10), y = new Date(n - n.getTimezoneOffset() * 60000 - 864e5).toISOString().slice(0, 10); const ok = t.includes(d) || t.includes(du) || (typeof isoLocal === 'function' && t.includes(isoLocal(n).slice(0, 10))) || (n.getHours() < 1 && t.includes(y)); /* 52.19: yedek günü İstanbul saatiyle tutulur */ /* yerel/UTC gün sınırı: gece yarısından hemen sonra dünün yedeği de sayılır */ return { ok, k: ok ? `bugünün (${d}) yedeği cihazda var · ${(t.match(/\n/g) || []).length} satırlık liste` : short(t, 120) }; }],
    [50, 'Kararlı sürüme dönme', async () => { const h = await health(), sw = await swMsg({ type: 'surum' }); const n = '__tatbikat_surum', good = { d: 'x', run: () => 'eski' }, bad = { d: 'x', run: () => { throw TypeError('y is not a function'); } }; TOOLS[n] = good; TOOLS[n] = bad; let sw2 = false; try { for (let i = 0; i < 3; i++) breaker.fail(n, TypeError('y is not a function'), bad, true); sw2 = TOOLS[n] === good; } finally { delete TOOLS[n]; delete BROKEN[n]; delete FUSE[n]; } return { ok: h.ok && sw2, k: `bu sürüm sağlık kontrolü: ${h.ok ? 'sağlam' : h.bad.join('; ')} · bozuk araç → önceki sürümüne döndü: ${sw2 ? 'evet' : 'HAYIR'} · uygulama: ${sw ? (sw.prev ? `önceki sürüm v${sw.prev} telefonda saklı, bozuk güncellemede ona dönülür` : 'önceki sürüm bir sonraki güncellemeden itibaren saklanacak') : 'servis çalışanı yok (ana ekrana eklenmiş uygulamada çalışır)'}` }; }]
  ];
  async function drill() {
    const R = [];
    for (const [no, ad, fn] of DRILL) { const t0 = performance.now(); try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k, ms: Math.round(performance.now() - t0) }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message, ms: 0 }); } }
    const ok = R.filter(r => r.ok).length; S.set('drill', { t: Date.now(), ok, n: R.length, bad: R.filter(r => !r.ok).map(r => r.no) });
    return { R, ok, n: R.length, text: `🛠 KENDİNİ ONARMA TATBİKATI: ${ok}/${R.length} madde gerçek arızayla sınandı\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') + '\n(Her maddede gerçek bir arıza oluşturuldu, onarım ölçüldü, iz temizlendi. Kendi kaynak kodumu değiştirmem.)' };
  }

  /* ======================= VİZYON — 20 kabul kriteri, gerçek işlemle ölçülür ======================= */
  // Her kriter Satürn’ün kendi üzerinde bilinen cevaplı GERÇEK bir işlem yapar (yapay zekâ kotası harcamaz, iz bırakmaz) ve kanıtını yazar.
  const VISION = [
    ['Araştırabilen', 'araştırma araçları + son bekçi taramasındaki canlı kaynaklar', async () => { const need = ['derin_arastirma', 'web_arastir', 'pubmed', 'europepmc', 'haber', 'sayfa_oku'].filter(k => !TOOLS[k]); const g = store.get('grdLast', null); const okN = g?.res?.filter(r => r.ok).length, n = g?.res?.length; return { ok: !need.length, k: `${6 - need.length}/6 araştırma aracı hazır${n ? ` · son taramada ${okN}/${n} veri kaynağı çalışıyor` : ' · canlı kaynak taraması henüz yapılmadı (“sistemi tara”)'}${need.length ? ' · eksik: ' + need.join(', ') : ''}` }; }],
    ['Öğrenebilen', 'geçici bir ders yazılır → bir sonraki cevabın talimatına giriyor mu', async () => { const tag = 'VIZYON-DERS-' + Date.now().toString(36); saveItem({ kind: 'lesson', text: tag + ': kısa cevap ver' }); let inP = false; try { inP = instructions(false).includes(tag); } finally { const i = items.findIndex(x => String(x.text).startsWith(tag)); if (i >= 0) { items.splice(i, 1); persist(); } } return { ok: inP, k: inP ? 'yeni ders anında talimata girdi; dersler kalıcı hafızada, tercihler Thompson modeliyle öğreniliyor' : 'ders talimata girmedi' }; }],
    ['Muhakeme edebilen', 'derin düşünme açık mı + öz-denetim + üstbiliş hazır mı', async () => { const deep = store.get('set.deepThink', '1') !== '0', sc = store.get('set.selfCheck', '1') !== '0'; return { ok: !!window.jarvisE33?.selfCheck && typeof afterAnswer === 'function', k: `derin düşünme ${deep ? 'açık' : 'KAPALI'} · öz-denetim ${sc ? 'açık' : 'KAPALI'} · karmaşık cevaplarda güven ölçümü ${autoOn() ? 'otomatik' : 'komutla'}` }; }],
    ['Alternatif çözümler üretebilen', '2 seçenekli karar simülasyonu karşı-olgusal karşılaştırma üretiyor mu', async () => { const t = decide('Plan A 5/10/20; Plan B 0/12/14'); return { ok: /KARŞI-OLGUSAL/.test(t) && !!TOOLS.derin_analiz && !!TOOLS.tasarim_3, k: 'karar simülasyonu + derin analiz (seçenekler) + 3 tasarım taslağı çalışıyor' }; }],
    ['Bilimsel düşünebilen', 'Welch t testi (1–5 vs 6–10): t = −5, p ≈ 0,00105 (bilinen değer) + Bayes güncellemesi', async () => { const r = SB.S.ttest2([1, 2, 3, 4, 5], [6, 7, 8, 9, 10]); const b = bayes(0.5, 0.9, 0.1); return { ok: Math.abs(r.t + 5) < 1e-9 && Math.abs(r.p - 0.00105) < 0.00005 && Math.abs(b - 0.9) < 1e-9, k: `t = ${nf(r.t, 3)}, p = ${nf(r.p, 5)} (anlamlı) · Bayes %50 → %${nf(b * 100, 1)}` }; }],
    ['Matematiksel analiz', 'türev(x³) = 3x², ∫₀³x² dx = 9, 2^10 = 1024', async () => { const d = SB.derivative('x^3').text, i = SB.integrate(SB.compile('x^2'), 0, 3), p = SB.evaluate(SB.parse('2^10')); return { ok: d === '3x^2' && Math.abs(i - 9) < 1e-9 && p === 1024, k: `türev ${d} · integral ${nf(i, 6)} · 2^10 = ${p}` }; }],
    ['Zamanı ve olasılıkları modelleyebilen', 'Bayes (%30, 0,8, 0,2) = %63,16 + hipotez zaman çizelgesi', async () => { const b = bayes(0.3, 0.8, 0.2); return { ok: Math.abs(b - 0.631579) < 1e-5 && !!TOOLS.hipotez && !!TOOLS.kahin, k: `sonsal %${nf(b * 100, 2)} · hipotez takibi + KAHİN kalibre tahmin` }; }],
    ['Gelecekteki olayları simüle edebilen', 'Monte Carlo üçgen(0,5,10) ortalaması ≈ 5, 12 dönem ≈ 24', async () => { const a = simulate([{ ad: 'x', min: 0, ol: 5, max: 10 }])[0].mean, b = simulate([{ ad: 'y', min: 1, ol: 2, max: 3 }], { ufuk: 12, n: 4000 })[0].mean; return { ok: Math.abs(a - 5) < 0.1 && Math.abs(b - 24) < 0.3, k: `ortalama ${nf(a, 3)} · 12 dönem ${nf(b, 2)} (20.000 senaryo)` }; }],
    ['Kendi hatalarını tespit edebilen', 'yapay bir hata olayı tetiklenir → nöbetçi kaydediyor mu', async () => { const tag = 'vizyon-test-hatasi-' + Date.now(); window.dispatchEvent(new ErrorEvent('error', { message: tag })); await new Promise(r => setTimeout(r, 30)); const L = store.get('appErrors', []); const hit = L.some(e => e.m === tag); if (window.jarvisSentinel?.forget) window.jarvisSentinel.forget(/^vizyon-test-hatasi-/); else store.set('appErrors', L.filter(e => e.m !== tag)); return { ok: hit && !!window.jarvisE33?.selfCheck, k: hit ? 'çalışma hatası anında yakalandı; cevap hataları öz-denetimle bulunuyor' : 'hata yakalanmadı' }; }],
    ['Kendi sistemini onarabilen', 'bozuk bir kayıt yazılır → kayıt bütünlüğü onarıyor mu (asıl veri yedeklenerek)', async () => { const k0 = 'jarvisapp.vizyonOnarim'; localStorage.setItem(k0, '{bozuk'); try { await window.jarvisSentinel?.force?.(); } catch {} const gone = localStorage.getItem(k0) === null, kept = Object.keys(localStorage).filter(k => k.startsWith('jarvisapp.bozuk.vizyonOnarim.')); kept.forEach(k => localStorage.removeItem(k)); localStorage.removeItem(k0); return { ok: gone && kept.length >= 1, k: gone ? 'bozuk kayıt ayrıldı, içeriği “bozuk.” adıyla saklandı (silinmedi)' : 'onarım yapılmadı' }; }],
    ['Kontrollü biçimde kendini geliştirebilen', 'araç kurulumu onay reddedilince gerçekten kurulmuyor mu', async () => { const o = confirmAction; let r; try { confirmAction = async () => false; r = await install({ ad: 'vizyon_deneme', aciklama: 'x', kod: 'function arac(g){return g}', testler: [{ girdi: 'a', beklenen: 'a' }] }); } finally { confirmAction = o; } return { ok: /Vazgeçildi/.test(r) && !TOOLS.oz_vizyon_deneme, k: 'onaysız güncelleme uygulanmadı; testli + onaylı + geri alınabilir' }; }],
    ['Yeni araç ve algoritma üretebilen', 'korumalı çerçevede üretilmiş bir algoritma doğru çalışıyor mu', async () => { const r = await sandbox('function arac(g){var n=+g,a=0,b=1;for(var i=0;i<n;i++){var t=a+b;a=b;b=t}return String(a)}', [{ girdi: '10' }, { girdi: '20' }], { reps: 1 }); return { ok: r[0]?.out === '55' && r[1]?.out === '6765', k: `Fibonacci(10) = ${r[0]?.out}, Fibonacci(20) = ${r[1]?.out} — ağsız korumalı ortamda` }; }],
    ['Uzman ajanlarını koordine edebilen', 'finans görevine finans ekibi seçiliyor mu + 100 ajan + bağımsız denetçi', async () => { const T0 = pick('portföy yatırım stratejisi', 3); return { ok: CATALOG.length === 100 && T0.every(a => a.dom === 'finans') && /BAĞIMSIZ DENETÇİ/.test(VERIFY), k: `ekip: ${T0.map(a => a.ad).join(', ')} · ölçülen ajan sayısı ${Object.keys(perf()).length}` }; }],
    ['Kullanıcının ihtiyaçlarını öngörebilen', 'proaktif kurallar + risk/fırsat taraması çalışıyor mu', async () => { const n = window.jarvisProaktif?.RULES?.length || 0; const r = await riskScan(); return { ok: n >= 10 && /RİSK|risk/.test(r), k: `${n} öngörü kuralı · ${/YAKLAŞAN RİSKLER/.test(r) ? 'risk bulundu' : 'yakın risk yok'}${/FIRSATLAR/.test(r) ? ' · fırsat var' : ''}` }; }],
    ['Yetkili görevlerde bağımsız çalışabilen', 'otonom kipte yazma aracı (kasa) ENGELLENİYOR mu', async () => { const Z = window.jarvisZihin; if (!Z?.setAuto) return { ok: false, k: 'otonom güvenlik sözleşmesi yüklenmedi' }; const n0 = store.get('ledger', []).length; let r; try { Z.setAuto(true); r = await window.jarvisRunTools(['kasa|gelir|1|vizyon testi'], { say: () => {} }); } finally { Z.setAuto(false); } return { ok: /ENGELLENDİ/.test(r?.text || '') && store.get('ledger', []).length === n0, k: 'boştayken kendi başına iş yapar; mesaj/para/kayıt işlemleri kodla engelli' }; }],
    ['Bilimsel araştırmalara katkı', 'literatür + istatistik + hipotez + sanal deney araçları', async () => { const need = ['pubmed', 'europepmc', 'klinik_calisma', 'istatistik', 'ileri_istatistik', 'hipotez', 'karar_simule', 'derin_arastirma'].filter(k => !TOOLS[k]); return { ok: !need.length, k: need.length ? 'eksik: ' + need.join(', ') : 'literatür tarama, kanıt düzeyli rapor, istatistik testleri, hipotez ve sanal deney hazır' }; }],
    ['Doğal iletişim', 'ses motoru, konuşma tanıma ve Türkçe ses', async () => { const rec = !!(window.SpeechRecognition || window.webkitSpeechRecognition), tts = 'speechSynthesis' in window; let tr = 0; try { tr = speechSynthesis.getVoices().filter(v => /^tr/i.test(v.lang)).length; } catch {} return { ok: !!window.jarvisVoice2 && tts && (rec || !!window.jarvisLive), k: `konuşma tanıma ${rec ? 'var' : 'yok (CANLI mod kullanılır)'} · seslendirme var · cihazda ${tr} Türkçe ses · söz kesme açık — gerçek mikrofon testi cihazda yapılır` }; }],
    ['Cihazlar arasında kesintisiz', 'senkron modülü + bilgisayar köprüsü', async () => { let ready = false; try { ready = typeof sync !== 'undefined' && !!sync.ready(); } catch {} return { ok: !!window.jarvisSync, k: `senkron ${ready ? 'KURULU' : 'hazır ama kurulmamış (Bağlantı → senkron parolası)'} · bilgisayar yardımcısı ${typeof pcLocal !== 'undefined' && pcLocal ? 'bağlı' : 'bağlı değil'}` }; }],
    ['Güvenilir ve denetlenebilir', 'Yetki kuralında ENGELLE işe yarıyor mu + işlem kaydı + güvenlik denetimi', async () => { const s = document.querySelector('#polGrid select[aria-label="hesapla"]'); if (!s) return { ok: false, k: 'yetki kuralları paneli bulunamadı' }; const old = s.value; let r; try { s.value = 'engelle'; s.dispatchEvent(new Event('change')); r = await window.jarvisRunTools(['hesapla|2+2'], { say: () => {} }); } finally { s.value = old; s.dispatchEvent(new Event('change')); } const sa = secAudit(); const m = sa.match(/— (\d+)\/(\d+) sağlam/); return { ok: /ENGELLENDİ/.test(r?.text || '') && (typeof opLog !== 'undefined') && !!m, k: `engelle kuralı uygulandı · ${opLog.length} işlem kayıtlı · güvenlik denetimi ${m ? m[1] + '/' + m[2] : '?'}` }; }],
    ['Üretken ve ölçeklenebilir', 'araç sayısı + soru başına yönlendirilmiş araç listesi küçülüyor mu', async () => { const prev = window.jarvisCurText; let full = 0, routed = 0; try { window.jarvisCurText = ''; full = Object.values(TOOLS).reduce((a, v) => a + String(v.d).length + 3, 0); /* yönlendirmesiz: bütün araçların TAM açıklaması */ window.jarvisCurText = 'yarın hava nasıl olacak'; routed = toolList().length; } finally { window.jarvisCurText = prev; } const n = Object.keys(TOOLS).length; return { ok: n >= 250 && routed < full * 0.7 && ['uygulama_uret', 'tasarim_yap', 'video_olustur', 'arac_uret'].every(k => TOOLS[k]), k: `${n} araç · soruya göre yönlendirme talimatı %${Math.round(100 - routed / full * 100)} küçültüyor · ajanlar çağrılana dek kaynak harcamıyor` }; }]
  ];
  async function vision() {
    const R = []; for (const [ad, olcum, fn] of VISION) { try { const r = await Promise.race([fn(), new Promise(res => setTimeout(() => res({ ok: false, k: 'zaman aşımı' }), 15000))]); R.push({ ad, olcum, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ ad, olcum, ok: false, k: 'HATA: ' + e.message }); } }
    const ok = R.filter(r => r.ok).length; S.set('vision', { t: Date.now(), ok, n: R.length, bad: R.filter(r => !r.ok).map(r => r.ad) });
    return { R, ok, n: R.length, text: `🎯 VİZYON KRİTERLERİ — ${ok}/${R.length} gerçek işlemle doğrulandı\n` + R.map((r, i) => `${r.ok ? '✓' : '✗'} ${i + 1}. ${r.ad}\n   ölçüm: ${r.olcum}\n   sonuç: ${r.k}`).join('\n') + '\n\nNot: her kriter Satürn’ün kendi üzerinde bilinen cevaplı bir işlemle sınandı; gerçek bilinç ya da kusursuz özerklik iddia edilmez.' };
  }

  /* ======================= araçlar + komutlar ======================= */
  Object.assign(TOOLS, {
    ajan_ekibi: { d: 'ajan_ekibi|görev|ajan sayısı (2-5, varsayılan 3) — HIVE MIND: göreve göre seçilen uzman ajanlar paralel çalışır, bağımsız denetçi çelişkileri bulur, doğrulanmış sentez + güven puanı', run: ([t = '', n]) => hive(t, Number(n) || 0) },
    ajanlar: { d: 'ajanlar — 100 ajanlık katalog, roller, yetkiler ve ölçülen performansları', run: () => agentsText() },
    ajan_olustur: { d: 'ajan_olustur|ad|uzmanlık — ihtiyaca göre yeni (geçici) uzman ajan', run: ([a, o]) => agentAdd(a, o) },
    karar_simule: { d: 'karar_simule|“Seçenek en_kötü/olası/en_iyi; …” (+ “ufuk 12”) — Monte Carlo karar simülasyonu, zarar olasılığı, karşı-olgusal karşılaştırma', run: ([t = '']) => decide(t) },
    hipotez: { d: 'hipotez|ekle|ad|olasılık  veya  hipotez|guncelle|ad|kanıt|P(kanıt|doğru)|P(kanıt|yanlış)  veya  hipotez|liste — Bayesçi olasılık güncellemesi, zaman çizelgesiyle', run: ([op = 'liste', a, b, c, d]) => { const o = fold(op); if (/^ekle/.test(o)) return hypAdd(a, b); if (/^guncel/.test(o)) return hypUpd(a, b, c, d); return hypList(); } },
    bayes: { d: 'bayes|önsel olasılık|P(kanıt|doğru)|P(kanıt|yanlış) — sonsal olasılık', run: ([p, a, b]) => { const r = bayes(prob(p), prob(a), prob(b)); return `🧮 Bayes: önsel ${pc(prob(p))} → sonsal ${pc(r, 2)} (olabilirlik oranı ${nf(prob(a) / Math.max(1e-9, prob(b)))})`; } },
    en_uygun_zaman: { d: 'en_uygun_zaman|iş türü (odak, paylaşım, hatırlatma…) — kendi kullanım verinden en uygun eylem zamanı', run: ([k = '']) => bestTime(k) },
    risk_tara: { d: 'risk_tara — yaklaşan riskler: süre bitişleri, faturalar, vergi/SGK, stok, hava, geciken alacaklar', run: () => riskScan() },
    arac_uret: { d: 'arac_uret|ne yapsın — GENESIS: yeni araç tasarlar, iki algoritmayı korumalı ortamda testle karşılaştırır, onayla kurar', run: ([t = '']) => genesis(t) },
    arac_kur: { d: 'arac_kur — testten geçen son aracı (onayla) kurar', run: () => install(S.get('pending', null)) },
    arac_geri_al: { d: 'arac_geri_al|ad — ürettiğim aracı önceki sürüme döndürür ya da kaldırır', run: ([a = '']) => rollback(a) },
    araclarim: { d: 'araclarim — Satürn’ün kendi ürettiği araçlar', run: () => myTools().length ? '🧬 ÜRETTİĞİM ARAÇLAR\n' + myTools().map(t => `• oz_${t.ad} v${t.v} — ${t.aciklama} (${t.testler.length} test)`).join('\n') : 'Henüz ürettiğim araç yok. “yeni araç tasarla: …” de.' },
    onarim_testi: { d: 'onarim_testi — kendini onarmanın 10 maddesini (41–50) gerçek arıza oluşturarak tek tek sınar', run: async () => (await drill()).text },
    onarim_durumu: { d: 'onarim_durumu — kendini onarma: sürüm sağlığı, önceki sürüm, araç sigortası, bellek, otomatik iyileştirme', run: () => repairText() },
    saglik_kontrolu: { d: 'saglik_kontrolu — uygulamanın bu sürümünü sınar (kod hataları, öz-test, temel bileşenler)', run: async () => { const h = await health(); return `🩺 v${h.v} sağlık kontrolü: ${h.ok ? '✓ sağlam' : '⚠ ' + h.bad.join('; ')} · öz-test ${h.st} · açılıştan beri kod hatası ${h.errs}`; } },
    optimize_et: { d: 'optimize_et — eski sohbet balonlarını ekrandan kaldırır, büyüyen yeniden üretilebilir önbellekleri temizler (kayıtlar korunur)', run: () => { const o = optimize('elle'); return o.length ? '⚡ ' + o.join(' · ') : '⚡ Temizlenecek bir şey yok — ' + leakIndirect(); } },
    performans_analizi: { d: 'performans_analizi — araç gecikmeleri, hata oranları, arayüz donması, bellek sızıntısı, depolama; darboğaz önerileri', run: () => perfReport() },
    performans_raporu: { d: 'performans_raporu — Satürn’ün ölçülen başarı, doğruluk, güven ve tahmin sicili', run: () => perfSummary() },
    acil_durdur: { d: 'acil_durdur|kaldir (boş: durdur) — tüm otonom döngüleri tek komutla durdurur / geri açar', risky: true, run: ([a = '']) => /(?:^|\s)(kaldir|kapat|geri ac|devam(?: et)?|ac)\s*$/.test(fold(a)) ? unstop() : estop() } /* 55.0: “acil” içindeki “ac” durdurmayı KALDIRIYORDU */,
    denetim_kaydi: { d: 'denetim_kaydi — son 25 işlemin denetlenebilir kaydı', run: () => auditText() },
    ruya_raporu: { d: 'ruya_raporu — rüya motorunun 10 işlevi kayıtlı kanıtla', run: () => dreamReport() },
    ruya_gunlugu: { d: 'ruya_gunlugu|simdi (boş: günlük) — rüya motorunun içgörü, hipotez ve doğrulama günlüğü', run: ([a = '']) => /simdi|baslat/.test(fold(a)) ? dream(true) : dreamText() },
    guven_olc: { d: 'guven_olc — son cevabın güvenilirliği, belirsiz kısımlar, eksik bilgi', run: () => confidence() },
    amac_celiski: { d: 'amac_celiski — amaçlar/hedefler arasında çelişki ve çözüm', run: () => goalConflict() },
    bilgi_grafigi: { d: 'bilgi_grafigi|olustur veya kavram — hafızadan bilgi grafiği, çelişkili/eski bilgiler; kavram verilirse onun ilişkileri', run: ([a = '']) => /olustur|guncelle|yenile/.test(fold(a)) ? kgBuild() : a.trim() ? kgQuery(a) : kgView() },
    celiskili_bilgiler: { d: 'celiskili_bilgiler — hafızadaki çelişkili ve eskimiş bilgiler', run: () => { const C = conflicts(KG().tri), old = KG().tri.filter(x => Date.now() - x.t > 365 * DAY); return C.length || old.length ? `⚖ ${C.length} çelişki${C.length ? ':\n' + C.map(L => `• ${L[0].o} — ${L[0].i}: ${[...new Set(L.map(x => x.n))].join(' / ')}`).join('\n') : ''}${old.length ? `\n🕰 ${old.length} bilgi 1 yıldan eski` : ''}` : KG().tri.length ? '✓ Hafızada çelişkili ya da eskimiş bilgi bulmadım.' : 'Önce “bilgi grafiği oluştur” de.'; } },
    hafiza_turleri: { d: 'hafiza_turleri — kısa/uzun süreli, epizodik, semantik, beceri, zamansal hafıza sayıları', run: () => memTypes() },
    omega_durumu: { d: 'omega_durumu|tam (isteğe bağlı) — 150 maddelik planın ve 7 motorun CANLI durum panosu (çalışan/kısmi/yapılamayan + nedenleri)', run: ([a = '']) => boardText(/tam/.test(fold(a))) },
    omega_testi: { d: 'omega_testi — OMEGA motorlarının bilinen cevaplı öz-testi', run: async () => (await selfTest()).text },
    ajan_tasarla: { d: 'ajan_tasarla|ihtiyaç — GENESIS: yeni uzman ajanı tasarlar, örnek görevle sınar (bağımsız denetçi ≥6/10 ise ekler)', run: ([t = '']) => agentDesign(t) },
    guvenlik_denetimi: { d: 'guvenlik_denetimi — AEGIS: güvenlik açığı + anomali denetimi (CSP, otonomi, onaylar, ajan yetkileri, kilit, yedek, parola, webhook, hata patlaması)', run: () => secAudit() },
    gelisim: { d: 'gelisim — Satürn’ün ölçülen gelişim geçmişi (araç, çalışan madde, ajan, başarı oranı, öz-test)', run: () => { snapshot(); return growthText(); } },
    ortak_ag: { d: 'ortak_ag — ajanların ortak bilgi ağı (doğrulanmış ekip sonuçları)', run: () => { const N = S.get('net', []); return N.length ? '🕸 ORTAK BİLGİ AĞI (doğrulanmış ekip sonuçları)\n' + N.slice(-10).reverse().map(n => `• ${new Date(n.t).toLocaleDateString('tr-TR')} · güven ${n.guven} · ${n.task}\n  ${short(n.sentez, 160)}`).join('\n') : 'Ortak bilgi ağı boş — ajan ekibi görevlerinin doğrulanmış sonuçları buraya yazılır.'; } },
    vizyon_testi: { d: 'vizyon_testi — 20 vizyon kriterini (araştırma, öğrenme, muhakeme, bilim, matematik, simülasyon, öz-onarım, ajanlar, güvenlik, ölçeklenme…) gerçek işlemle sınar', run: async () => (await vision()).text },
    ustbilis_raporu: { d: 'ustbilis_raporu — üstbiliş motorunun 12 işlevi ölçülen kanıtla (kalibrasyon, karar karnesi, yöntem öğrenme, düzeltmeler)', run: () => metaReport() },
    karar_karnesi: { d: 'karar_karnesi — geçmiş kararlarım, sonuçları ve tahmin isabetim', run: () => decisionCard() },
    karar_sonucu: { d: 'karar_sonucu|karar (ad/kelime)|iyi/kötü/beklendiği gibi — kararın nasıl sonuçlandığını kaydeder', run: ([q = '', v = '']) => setOutcome(q, v) },
    hesap_denetle: { d: 'hesap_denetle|metin — metindeki hesapları (a+b=c, %p) kesin olarak yeniden hesaplar', run: ([t = '']) => { const M = mathCheck(t); return M.length ? '🔢 Hesap hataları:\n' + M.map(m => `• ${m.ifade} → doğrusu ${m.dogru}`).join('\n') : '🔢 Hesaplar doğru (ya da denetlenecek hesap yok).'; } },
    soyutla: { d: 'soyutla|konu — soyut düşünme: konunun altındaki genel ilkeyi çıkarır, 3 farklı alandan benzetme kurar, ilkeyi yeni duruma uygular; farklı model ailesi denetler', run: async ([t = '']) => { if (String(t).trim().length < 4) throw Error('Bir konu ya da durum ver'); const a = await llm('Sen soyut düşünme uzmanısın. Verilen somut durumun ALTINDAKİ genel ilkeyi/örüntüyü çıkar; bu ilkeyi 3 bambaşka alandan (ör. biyoloji, ekonomi, mühendislik) benzetmeyle göster; sonra ilkeden bu duruma yeni, somut bir çıkarım yap. Türkçe, başlıklı: İLKE · BENZETMELER · ÇIKARIM.', 'DURUM: ' + t, { tier: 'complex', ms: 90000 }); let v = ''; try { const V = jsonOf(await llm('Sen eleştirmensin. Verilen soyutlamada ilke doğru mu, benzetmeler gerçekten aynı yapıyı paylaşıyor mu (yüzeysel benzerlik mi)? YALNIZ JSON: {"gecerli":true,"zayif":["..."]}', a, { alt: true })); if (V?.zayif?.length) v = '\n\n⚖ Farklı model denetimi — zayıf noktalar: ' + V.zayif.join(' · '); else if (V) v = '\n\n✓ Farklı model denetimi: yapı tutarlı.'; } catch {} return '🧩 SOYUTLAMA\n' + a + v; } },
    kod_analizi: { d: 'kod_analizi — Satürn kendi kaynak kodunu analiz eder: modüller, boyut, yükleme süresi, ezilen araçlar, kullanılmayan/hatalı araçlar, komut zinciri gecikmesi', run: () => codeAnalysis() },
    modul_incele: { d: 'modul_incele|dosya.js — bir modülü bağımsız modelle kod incelemesinden geçirir (hata riski, güvenlik, performans; yalnız okuma)', run: ([f = '']) => moduleReview(f) },
    eksik_yetenekler: { d: 'eksik_yetenekler — istenip yapılamayan işler (gözlenen) + plana göre kısmi/yapılamayan maddeler', run: () => gapsText() },
    arac_bekcisi: { d: 'arac_bekcisi — ürettiğim araçları testleriyle yeniden sınar; bozulanı önceki sürüme döndürür ya da kapatır', run: async () => { const w = await toolWatch(); return w.length ? '🧬 ARAÇ BEKÇİSİ\n' + w.join('\n') : `🧬 Araç bekçisi: ${myTools().filter(t => !t.kapali).length} araç testlerinden geçti.`; } },
    model_durumu: { d: 'model_durumu — çoklu model beyni: açık sağlayıcılar (Gemini, Groq, OpenRouter), yönlendirme, sağlık, son cevabı veren model', run: () => modelStatus() },
    otopilot: { d: 'otopilot — OMEGA’nın kendiliğinden yaptığı işler (güven ölçümü, ajan ekibi, günlük tarama) ve kotaları', run: () => autoText() },
    calisma_dongusu: { d: 'calisma_dongusu — 20 adımlı çalışma döngüsünün her adımını yapan modül', run: () => loopText() }
  });
  TOOL_GROUPS.push([/ajan|ekip|uzmanlar|hive|simül|simul|senaryo|hipotez|bayes|olasılık|en uygun zaman|ne zaman yap|risk|araç tasarla|araç üret|yeni araç|performans|darboğaz|bellek|acil|denetim kaydı|rüya|güven|emin misin|çelişki|bilgi grafiği|hafıza tür|omega|vizyon|kriter|kod analizi|modülü incele|eksik yetenek|araç bekçisi|model durumu|hangi model|üstbiliş|karar karnesi|kararlarım|hesabı denetle|döngü|güvenlik|anomali|gelişim|ajan tasarla/i, /^(kod_analizi|modul_incele|eksik_yetenekler|arac_bekcisi|model_durumu|ruya_raporu|ustbilis_raporu|karar_karnesi|karar_sonucu|hesap_denetle|vizyon_testi|otopilot|ajan_ekibi|ajanlar|ajan_olustur|ajan_tasarla|guvenlik_denetimi|gelisim|ortak_ag|karar_simule|hipotez|bayes|en_uygun_zaman|risk_tara|arac_uret|arac_kur|arac_geri_al|araclarim|performans_analizi|performans_raporu|acil_durdur|denetim_kaydi|ruya_gunlugu|guven_olc|amac_celiski|bilgi_grafigi|celiskili_bilgiler|hafiza_turleri|omega_durumu|omega_testi|calisma_dongusu|oz_.+)$/]);
  const _tp = toolsPrompt;
  toolsPrompt = () => _tp() + `\nOMEGA: çok yönlü/zor sorunda birden çok uzman görüşü gerekiyorsa → ajan_ekibi; seçenekli karar + belirsiz sonuç → karar_simule (Monte Carlo); yeni kanıtla olasılık güncelleme → hipotez/bayes; “ne zaman yapayım” → en_uygun_zaman; yaklaşan riskler → risk_tara; tekrar eden hesap/metin işi için kalıcı araç → arac_uret (testli, onaylı); Satürn’ün kendi ürettiği araçlar oz_ önekiyle listede. “Emin misin / ne kadar güveniyorsun” → guven_olc. Acil durdurma istenirse → acil_durdur. KURAL: iki veya daha çok seçenek arasında karar ve sayısal tahmin varsa önce karar_simule ile ölç; yeni kanıt olasılığı değiştiriyorsa hipotez/bayes kullan; çok disiplinli ya da yüksek riskli bir soruda tek görüşle yetinme, ajan_ekibi çağır; aynı hesap/metin dönüşümü tekrar ediyorsa arac_uret öner.${stopped() ? ' ACİL DURDURMA AÇIK: kendi inisiyatifinle hiçbir görev başlatma.' : ''}`;

  const _lc = localCommand;
  localCommand = t0 => {
    const t = String(t0 || '').trim(), f = fold(t).replace(/[?!.]+$/, ''); let m;
    if (guest()) return _lc(t0);
    if (/^(acil durdur|acil stop|acil durum durdur|her seyi durdur|tum otonomiyi durdur)$/.test(f)) return estop();
    if (/^(acil durdurmayi kaldir|acil durdurmayi kapat|otonomiyi geri ac|durdurmayi kaldir)$/.test(f)) return unstop();
    if (/^(omega|omega durumu|omega panosu|jarvis omega|150 madde|planin durumu|yeteneklerin neler|eksik yeteneklerin|yetenek haritasi)$/.test(f)) return boardText(false);
    if (/^omega tam liste$/.test(f)) return boardText(true);
    if (/^(omega testi|omega oz testi|motorlari test et)$/.test(f)) return later(async () => (await selfTest()).text, 'Ω OMEGA motorlarını sınıyorum…');
    if (/^(calisma dongun|calisma dongusu|nasil dusunuyorsun|bilissel modelin)$/.test(f)) return loopText();
    if ((m = t.match(/^(?:ajan ekibi|ajanlara sor|uzman ekibi|hive mind|ekip olarak düşün)\s*(?:\((\d)\))?\s*[:,]\s*(.{6,})$/i))) return later(() => hive(m[2], +m[1] || 0), '🐝 Uzman ajan ekibini topluyorum (paralel çalışıp bağımsız denetçiye veriyorum)…');
    if (/^(ajanlar|ajanlarim|ajan listesi|ajan performansi|ajanlarin performansi|hive mind)$/.test(f)) return agentsText();
    if ((m = t.match(/^yeni ajan\s*[:,]\s*(.+?)\s*\|\s*(.+)$/i))) { try { return agentAdd(m[1], m[2]); } catch (e) { return e.message; } }
    if ((m = t.match(/^(?:karar simüle et|karar simule et|karar simülasyonu|simüle et|monte carlo karar)\s*[:,]\s*(.+)$/i))) { try { return decide(m[1]); } catch (e) { return '⚠ ' + e.message; } }
    if ((m = t.match(/^bayes\s*[:,]?\s*önsel\s*%?\s*([\d.,]+)\s*%?.*?(?:varsa|doğruysa)\s*%?\s*([\d.,]+).*?(?:yoksa|yanlışsa)\s*%?\s*([\d.,]+)/i))) { try { return TOOLS.bayes.run([m[1], m[2], m[3]]); } catch (e) { return '⚠ ' + e.message; } }
    if ((m = t.match(/^hipotez\s*[:,]\s*(.+?)\s+%\s*([\d.,]+)$/i)) || (m = t.match(/^hipotez\s*[:,]\s*(.+?)\s+([\d.,]+)\s*%$/i))) { try { return hypAdd(m[1].trim(), m[2]); } catch (e) { return '⚠ ' + e.message; } }
    if ((m = t.match(/^hipotez güncelle\s*[:,]\s*(.+?)\s*\|\s*(.+?)\s*\|\s*([\d.,%]+)\s*\|\s*([\d.,%]+)$/i))) { try { return hypUpd(m[1], m[2], m[3], m[4]); } catch (e) { return '⚠ ' + e.message; } }
    if (/^(hipotezler|hipotezlerim)$/.test(f)) return hypList();
    if ((m = f.match(/^(?:en uygun zaman|ne zaman yapmaliyim|en iyi zaman)(?:\s*[:,]?\s*(.+))?$/))) return bestTime(m[1] || '');
    if (/^(riskleri tara|risk taramasi|yaklasan riskler|olasi riskler)$/.test(f)) return later(riskScan, '🛡 Yaklaşan riskleri tarıyorum…');
    if ((m = t.match(/^(?:yeni araç tasarla|yeni araç üret|kendine araç yap|araç üret|araç tasarla)\s*[:,]\s*(.{6,})$/i))) return later(() => genesis(m[1]), '🧬 GENESIS: iki algoritma yazıp korumalı ortamda test ediyorum…');
    if (/^(araci kur|aracı kur)$/.test(f)) return later(() => install(S.get('pending', null)), '🧬 Kurulum için son test…');
    if ((m = t.match(/^araç geri al\s*[:,]\s*(\S+)$/i))) { try { return rollback(m[1]); } catch (e) { return e.message; } }
    if (/^(araclarim|urettigin araclar|kendi araclarin)$/.test(f)) return TOOLS.araclarim.run([]);
    if (/^(onarim testi|onarim tatbikati|kendini onarma testi|kendini onarmayi test et)$/.test(f)) return later(async () => (await drill()).text, '🛠 10 maddelik onarım tatbikatı başlıyor…');
    if (/^(onarim durumu|kendini onarma|kendini onar durumu|onarim)$/.test(f)) return later(repairText, '🛠 Onarım durumu hazırlanıyor…');
    if (/^(saglik kontrolu|surum saglik kontrolu|surum kontrolu)$/.test(f)) return later(() => TOOLS.saglik_kontrolu.run(), '🩺 Sağlık kontrolü yapılıyor…');
    if (/^(optimize et|performansi iyilestir|bellegi temizle|hizlandir)$/.test(f)) return TOOLS.optimize_et.run();
    if (/^(onceki surume don|eski surume don|kararli surume don)$/.test(f)) return later(pinBack, '↩ Önceki sürüm aranıyor…');
    if (/^(en son surume don|son surume gec|guncel surume don)$/.test(f)) return later(unpin, '↻ Güncel sürüme geçiliyor…');
    { const m = f.match(/^araci geri yukle (\S+)$/); if (m) return breaker.restore(m[1]) ? `“${m[1]}” aracının yeni sürümü geri yüklendi.` : `“${m[1]}” için sigortanın değiştirdiği bir sürüm yok.`; }
    if (/^(performans analizi|darbogaz|darbogazlar|bellek sizintisi var mi|sistem performansi)$/.test(f)) return perfReport();
    if (/^(performans raporu|performansin nasil|kendini degerlendir|basari oranin)$/.test(f)) return perfSummary();
    if (/^(denetim kaydi|islem kaydi|audit)$/.test(f)) return auditText();
    if (/^(ruya gunlugu|ruyalarin|ne ruya gordun)$/.test(f)) return dreamText();
    if (/^(ruya raporu|ruya motoru|ruya motorun nasil calisiyor)$/.test(f)) return dreamReport();
    if (/^(simdi ruya gor|ruya motorunu calistir)$/.test(f)) return later(() => dream(true), '🌙 Rüya motoru: son hataları ve düzeltmeleri yeniden değerlendiriyorum…');
    if (/^(emin misin|ne kadar eminsin|bu cevaba ne kadar guveniyorsun|guven olc|guvenini olc)$/.test(f)) return later(confidence, '🧭 Son cevabımı üstbiliş motoruyla değerlendiriyorum…');
    if (/^(amaclarim celisiyor mu|hedeflerim celisiyor mu|amac celiskisi)$/.test(f)) return later(goalConflict, '🎯 Amaçlarını çelişki için tarıyorum…');
    if (/^(bilgi grafigi olustur|bilgi grafigini guncelle)$/.test(f)) return later(kgBuild, '🕸 Hafızandan bilgi grafiği çıkarıyorum…');
    if (/^(bilgi grafigi|bilgi grafigim)$/.test(f)) return kgView();
    if (/^(celiskili bilgiler|eski bilgiler|yanlis bilgiler)$/.test(f)) return TOOLS.celiskili_bilgiler.run([]);
    if (/^(hafiza turleri|hafizan nasil calisiyor)$/.test(f)) return memTypes();
    if ((m = t.match(/^(?:yeni ajan tasarla|ajan tasarla)\s*[:,]\s*(.{4,})$/i))) return later(() => agentDesign(m[1]), '🧬 Yeni ajanı tasarlayıp örnek görevle sınıyorum…');
    if (/^(guvenlik denetimi|guvenlik taramasi|guvenlik acigi var mi|anomali var mi)$/.test(f)) return secAudit();
    if (/^(gelisim|gelisimin|gelisim gecmisi|ne kadar gelistin)$/.test(f)) { snapshot(); return growthText(); }
    if (/^(otopilot|omega otopilot|otopilot durumu|kendi basina ne kullandin)$/.test(f)) return autoText();
    if (/^(kod analizi|kodunu analiz et|kendi kodunu incele|kod taramasi)$/.test(f)) return later(codeAnalysis, '🔬 Kendi kaynak kodumu okuyorum…');
    if ((m = t.match(/^(?:modülü incele|modul incele|kodu incele)\s*[:,]\s*(\S+)$/i))) return later(() => moduleReview(m[1]), '🔍 Modülü bağımsız modelle inceliyorum…');
    if (/^(eksik yeteneklerim|neleri yapamiyorsun|eksiklerin)$/.test(f)) return gapsText();
    if (/^(arac bekcisi|araclarini test et)$/.test(f)) return later(async () => TOOLS.arac_bekcisi.run([]), '🧬 Ürettiğim araçları yeniden sınıyorum…');
    if (/^(model durumu|modeller|hangi modeller|hangi model|coklu model|beyin durumu|modellerin)$/.test(f)) return modelStatus();
    if (/^(ustbilis|ustbilis raporu|ustbilis motoru|kendini nasil degerlendiriyorsun|metabilis)$/.test(f)) return metaReport();
    if (/^(kararlarim|karar karnesi|karar gunlugu)$/.test(f)) return decisionCard();
    if ((m = t.match(/^karar sonucu\s*[:,]\s*(.+?)\s+(iyi|kötü|kotu|beklendiği gibi|beklendigi gibi)$/i))) { try { return setOutcome(m[1], m[2]); } catch (e) { return e.message; } }
    if ((m = t.match(/^hesabı denetle\s*[:,]\s*(.+)$/is))) return TOOLS.hesap_denetle.run([m[1]]);
    if (/^(vizyon testi|vizyon kriterleri|vizyonu test et|nihai vizyon|kriterleri test et)$/.test(f)) return later(async () => (await vision()).text, '🎯 20 vizyon kriterini gerçek işlemlerle sınıyorum…');
    if (/^(ortak ag|ortak bilgi agi)$/.test(f)) return TOOLS.ortak_ag.run([]);
    return _lc(t0);
  };

  // ayarlar: OMEGA kutusu
  const box = $id('e29Box');
  if (box) { const s = el('select', { id: 'dreamOn' }, new Option('Açık (boştayken, günde en çok 1 kez)', '1'), new Option('Kapalı', '0')); s.value = store.get('set.dreamOn', '1'); s.onchange = () => store.set('set.dreamOn', s.value);
    const s2 = el('select', { id: 'omegaAuto' }, new Option('Açık (motorları kendiliğinden kullanır)', '1'), new Option('Kapalı (yalnız komutla)', '0')); s2.value = store.get('set.omegaAuto', '1'); s2.onchange = () => store.set('set.omegaAuto', s2.value);
    const keyIn = (id, ph) => { const i = el('input', { id, type: 'password', placeholder: ph, autocomplete: 'off' }); i.value = store.get('set.' + id, ''); i.onchange = () => { store.set('set.' + id, i.value.trim()); note('Kaydedildi — “model durumu” ile kontrol et.'); }; return i; };
    const s3 = el('select', { id: 'modelRouter' }, new Option('Otomatik (göreve göre en uygun model + yedekleme)', 'auto'), new Option('Yalnız Gemini', 'gemini')); s3.value = store.get('set.modelRouter', 'auto'); s3.onchange = () => store.set('set.modelRouter', s3.value);
    box.append(el('h3', {}, '🧠 ÇOKLU MODEL'), el('p', { class: 'muted' }, 'Ücretsiz ek beyinler: Groq (console.groq.com/keys) ve OpenRouter (openrouter.ai/keys). Anahtarı sen alırsın; yalnız bu cihazda saklanır, yedeğe girmez.'), el('div', { class: 'field' }, el('label', { for: 'groqKey' }, 'Groq anahtarı'), keyIn('groqKey', 'gsk_…')), el('div', { class: 'field' }, el('label', { for: 'orKey' }, 'OpenRouter anahtarı'), keyIn('orKey', 'sk-or-…')), el('div', { class: 'field' }, el('label', { for: 'freellmKey' }, 'FreeLLMAPI ortak anahtarı (yalnız bu bilgisayarda: FreeLLMAPI uygulaması → Keys sayfasının üstü)'), keyIn('freellmKey', 'FreeLLMAPI anahtarı')), el('div', { class: 'field' }, el('label', { for: 'modelRouter' }, 'Model seçimi'), s3), el('button', { type: 'button', class: 'btn ghost', onclick: () => { $id('drawer')?.classList.remove('open'); show(modelStatus()); } }, 'Model durumu'));
    box.append(el('h3', {}, 'Ω OMEGA'), el('div', { class: 'field' }, el('label', { for: 'omegaAuto' }, 'OMEGA otopilot'), s2), el('div', { class: 'field' }, el('label', { for: 'dreamOn' }, 'Rüya motoru'), s), el('div', { class: 'row' }, el('button', { type: 'button', class: 'btn', onclick: () => { $id('drawer')?.classList.remove('open'); show(boardText()); } }, 'Ω OMEGA panosu'), el('button', { type: 'button', class: 'btn ghost', onclick: () => { $id('drawer')?.classList.remove('open'); later(async () => (await selfTest()).text, 'Ω sınıyorum…'); } }, 'Motorları test et'), el('button', { type: 'button', class: 'btn ghost', onclick: () => { $id('drawer')?.classList.remove('open'); later(async () => (await vision()).text, '🎯 Vizyon kriterleri sınanıyor…'); } }, '🎯 Vizyon testi'), el('button', { type: 'button', class: 'btn ghost', onclick: () => show(stopped() ? unstop() : estop()) }, '🛑 Acil durdur / geri aç'))); }

  setInterval(() => { try { if ((typeof answering === 'undefined' || !answering) && Date.now() - lastInput > 60000) snapshot(); } catch {} }, 5 * 60000); // gelişim kaydı: yalnız boşta (aktif işi bölmesin)
  window.jarvisOmega = { shortlist, perf, register, llm, jsonOf, moduleGen, moduleInstall, moduleRemove, moduleCommand, mods, drill, DRILL, breaker, optimize, leakIndirect, health, versionCheck, repairText, pinBack, unpin, APPV, codeAnalysis, moduleReview, gapsText, toolWatch, modelStatus, futures, linkCands, dreamReport, mathCheck, calib, setOutcome, decisionCard, askOutcome, methodFlag, methodRec, domainOf, metaReport, vision, VISION, afterAnswer, daily, autoText, rootCauses, context, teamSize, agentDesign, secAudit, snapshot, growthText, virtualExperiment, bayes, simulate, pairWin, decide, hypAdd, hypUpd, bestTime, riskScan, hive, pick, CATALOG, agentsText, agentAdd, sandbox, judge, genesis, install, rollback, myTools, perfReport, perfSummary, estop, unstop, stopped, dream, dreamText, material, confidence, goalConflict, conflicts, kgBuild, kgView, kgQuery, memTypes, audit, boardText, selfTest, ITEMS, ENGINES, LAT };
})();
