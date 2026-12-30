'use strict';
/* SATÜRN 36 — ZİHİN (otonomi · irade · hafıza · öğrenme)
 *  1) İRADE DÖNGÜSÜ: Satürn kendi gündemini kurar — verine ve amaçlarına bakıp "şu an en faydalı iş ne?" diye karar verir,
 *     gerekçesini yazar ve (seviyene göre) önerir ya da ULTRON ile kendisi yürütür. Günlük bütçe, sessiz saatler, boşta çalışma.
 *  2) ÖĞRENEN TERCİH MODELİ: her kendi kararını 👍/👎/🔕 tepkine göre puanlar (Thompson örneklemesi / Beta dağılımı);
 *     zamanla senin neye değer verdiğini öğrenir ve ona göre seçer. Yanıtsız kalan öneri hafif olumsuz sayılır.
 *  3) UZUN VADELİ AMAÇLAR: “amacım: ayda 150 bin ciro” — her yanıtta ve her kararda dikkate alınır; haftalık ilerleme değerlendirmesi
 *  4) HAFIZA 2.0: konuşmalardan kendiliğinden öğrenir (bütçeli), ÇELİŞKİ yakalar ve sorar, kopyaları birleştirir, yanıtlara yalnız
 *     İLGİLİ anıları koyar (kota ve hız), “benim hakkımda ne biliyorsun”, “unut: …”, “sabitle: …”
 *  5) KARAR GÜNLÜĞÜ: her otonom karar gerekçesiyle kayıtlı — “neden bunu yaptın”, “zihin günlüğü”
 *  6) GÜVENLİK SÖZLEŞMESİ (kodla zorlanır): kendi başlattığı görevlerde mesaj GÖNDEREMEZ, para/kasa kaydı yapamaz, silemez,
 *     bilgisayarda/evde değişiklik yapamaz — yalnız okur, analiz eder, taslak ve görev hazırlar. Bunlar her zaman senin onayınla. */
(() => {
  const DAY = 86400000, $id = id => document.getElementById(id);
  const P = () => (typeof patients !== 'undefined' ? patients : []), IT = () => (typeof items !== 'undefined' ? items : []);
  const ymd = d => isoLocal(d || new Date()).slice(0, 10);
  const guest = () => window.jarvisUltra?.guest?.() || store.get('guest', false);
  const level = () => +(opt('zihin') || store.get('set.zihin', '1') || 1); // 0 kapalı · 1 öneri · 2 özerk
  const S = { get: (k, d) => store.get('zihin.' + k, d), set: (k, v) => store.set('zihin.' + k, v) };

  /* ================= KARAR GÜNLÜĞÜ ================= */
  function log(kind, text, why = '') { const L = S.get('log', []); L.unshift({ t: Date.now(), kind, text: short(text, 300), why: short(why, 300) }); S.set('log', L.slice(0, 120)); renderPanel(); }
  const logText = (n = 15) => { const L = S.get('log', []).slice(0, n); return L.length ? '🧠 ZİHİN GÜNLÜĞÜ\n' + L.map(x => `• ${new Date(x.t).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} [${x.kind}] ${x.text}${x.why ? ' — neden: ' + x.why : ''}`).join('\n') : 'Henüz kendi başıma aldığım bir karar yok.'; };

  /* ================= AMAÇLAR ================= */
  const goals = () => S.get('goals', []);
  function addGoal(t) { const g = goals(); const tt = String(t ?? '').trim().replace(/[.!]+$/, ''); if (tt.length < 4) return 'Amacı yaz: “amacım: …”'; if (g.some(x => fold(x.text) === fold(tt))) return 'Bu amaç zaten kayıtlı.'; g.push({ id: uid('am'), text: tt, t: Date.now() }); S.set('goals', g); log('amaç', 'Yeni uzun vadeli amaç: ' + tt, 'Beyhan belirledi'); return `🎯 Amaç kaydedildi: “${tt}”. Bundan sonra yanıtlarımda ve kendi kararlarımda bunu gözeteceğim; haftalık ilerlemesini değerlendireceğim.`; }
  function delGoal(q) { const g = goals(), f = fold(q); const k = g.filter(x => !fold(x.text).includes(f)); if (k.length === g.length) return 'Bu adla bir amaç bulamadım.'; S.set('goals', k); return '✓ Amaç kaldırıldı.'; }

  /* ================= GÖREV KATALOĞU (Satürn’ün kendi seçebileceği işler) ================= */
  const hasLedger = () => store.get('ledger', []).length >= 3;
  const red = () => { try { return ((window.jarvisHizli?.risk?.() || '').match(/🔴/g) || []).length; } catch { return 0; } };
  const MISSIONS = [
    { id: 'klinik_hafta', ad: 'Haftalık klinik özeti', cd: 6, ok: () => opt('clinicNudges') === '1' && ((() => P().length >= 3)()), why: () => `${P().length} hastanın son haftasını bir arada görmek kararlarını hızlandırır`, goal: 'Bu haftanın klinik özetini çıkar: gelen hasta ve seans sayısı (veri_sor), ağrı sonuçlarının istatistiği (klinik_istatistik), bırakma riski yüksek hastalar (birakma_riski), ödemesi girilmemiş seanslar; sonunda önem sırasıyla 5 maddelik eylem listesi yaz.' },
    { id: 'takip_taslak', ad: 'Riskli hastalara takip mesajı taslakları', cd: 4, ok: () => opt('clinicNudges') === '1' && ((() => red() > 0)()), why: () => `${red()} hasta tedaviyi bırakma riskinde; erken temas geri kazanır`, goal: 'birakma_riski ile riskli hastaları bul; her biri için kişiye özel, sıcak ve kısa bir WhatsApp takip mesajı TASLAĞI yaz (gönderme). Taslakları liste hâlinde ver.' },
    { id: 'icerik', ad: 'Haftalık Instagram içerik planı', cd: 6, ok: () => true, why: () => 'düzenli paylaşım yeni hasta getirir; tasarım hazır olursa sadece paylaşman kalır', goal: 'FİZYOVİTA Instagram hesabı için önümüzdeki hafta 3 gönderi planla (konu, başlık, 3 madde, paylaşım günü). Birincisi için sablon_tasarim aracıyla bilgi kartı tasarla. Tıbbi iddia uydurma.' },
    { id: 'finans', ad: 'Aylık finans değerlendirmesi', cd: 7, ok: hasLedger, why: () => 'gelir-gider dengesi ve hedef temposu ay içinde düzeltilebilir', goal: 'Bu ayın gelir ve giderini değerlendir (veri_sor ile gelir, gider_analizi ile kategoriler, gelir_hedefi ile tempo). Somut 3 öneri yaz; giderdeki olağandışı artışları vurgula.' },
    { id: 'literatur', ad: 'Literatür taraması', cd: 10, ok: () => opt('clinicNudges') === '1' && ((() => P().some(p => p.tani))()), why: () => 'en sık tanılardaki yeni kanıtlar tedavi sonuçlarını iyileştirebilir', goal: () => { const c = {}; P().forEach(p => { const k = fold(p.tani || '').split(/[^a-z0-9]+/).find(w => w.length >= 4 && !/agri|kronik|akut/.test(w)); if (k) c[k] = (c[k] || 0) + 1; }); const top = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0]); return `Kliniğin en sık tanıları (${top.join(', ') || 'bel ve diz ağrısı'}) için fizyoterapi alanında son dönemin önemli kanıtlarını ara (pubmed/europepmc) ve uygulamaya dönük 3 net çıkarım yaz; kaynak göster.`; } },
    { id: 'veri_saglik', ad: 'Kayıt sağlığı kontrolü', cd: 14, ok: () => opt('clinicNudges') === '1' && ((() => P().length >= 5)()), why: () => 'eksik telefon/tanı ve mükerrer kayıtlar hatırlatma ve analizleri bozar', goal: 'Hasta kayıtlarını incele (hasta_bul / klinik araçları): telefonu, tanısı ya da ev programı eksik olanları ve olası mükerrer kayıtları listele; düzeltme önerilerini yaz (silme yapma).' },
    { id: 'piyasa', ad: 'Piyasa ve portföy nabzı', cd: 3, ok: () => (store.get('portfolio', null)?.trades || []).length > 0 || (store.get('watches', []) || []).length > 0, why: () => 'izlediğin varlıklarda dikkat çeken değişimler olabilir', goal: 'İzlenen varlıklar için kahin_tara ve piyasa araçlarıyla kısa bir nabız raporu çıkar: dikkat çeken değişimler, riskler. Yatırım tavsiyesi verme, olasılık ve belirsizliği yaz.' },
    { id: 'amac', ad: 'Amaç ilerleme değerlendirmesi', cd: 7, ok: () => goals().length > 0, why: () => `belirlediğin ${goals().length} amaca ne kadar yaklaştığını ölçmek yönünü düzeltir`, goal: () => `Beyhan'ın uzun vadeli amaçları: ${goals().map(g => '“' + g.text + '”').join(', ')}. Elindeki verilerle (veri_sor, gelir_hedefi, icgoruler vb.) her amacın ilerlemesini ölç, gerçekçi bir durum notu ver ve bu hafta için her amaca 1-2 somut adım öner.` },
    { id: 'gundem', ad: 'Dünya ve teknoloji gündemi', cd: 2, ok: () => true, why: () => 'günün önemli gelişmelerini senin yerine süzüp kısa bir özet çıkarırım', goal: 'gundem_brifing ve haber araçlarıyla bugünün en önemli 5 dünya/ekonomi/teknoloji gelişmesini bul; her biri için 1 cümle Türkçe özet + neden önemli. Klinik konusu ekleme.' },
    { id: 'ogren', ad: 'Yeni bir şey öğrenme önerisi', cd: 3, ok: () => true, why: () => 'merak ettiğin alanlarda kısa, ilginç bir bilgi günü renklendirir', goal: 'Bilim, teknoloji, tarih, uzay ya da yapay zekâdan güncel ve ilginç bir konu seç; araştır ve 5 maddede, sade Türkçe anlat (kaynak adıyla). Klinik konusu seçme.' },
    { id: 'otomasyon', ad: 'Tekrar eden işleri otomatikleştirme önerisi', cd: 14, ok: () => Object.keys(store.get('cmdHist', {})).length >= 8, why: () => 'sık tekrarladığın komutlar tek dokunuşa indirilebilir', goal: () => `Beyhan'ın en sık kullandığı komutlar: ${Object.entries(store.get('cmdHist', {})).sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x[0] + ' (' + x[1] + ')').join(', ')}. Bunlardan zaman kazandıracak 2-3 otomasyon/kısayol öner (kurma, yalnız öner ve nasıl kurulacağını yaz).` }
  ];
  /* ================= ÖĞRENEN TERCİH MODELİ (Thompson örneklemesi) ================= */
  const W = () => S.get('w', {}); // id -> {a, b, n, last}
  const gammaS = k => { if (k < 1) return gammaS(k + 1) * Math.pow(Math.random(), 1 / k); const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { let x, v; do { const u1 = Math.random(), u2 = Math.random(); x = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); v = 1 + c * x; } while (v <= 0); v = v * v * v; const u = Math.random(); if (u < 1 - 0.0331 * x ** 4 || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v; } };
  const betaS = (a, b) => { const x = gammaS(a), y = gammaS(b); return x / (x + y); };
  function reward(id, r, how) { const w = W(); const s = w[id] || { a: 2, b: 2, n: 0 }; s.a += r; s.b += 1 - r; s.n++; w[id] = s; S.set('w', w); log('öğrenme', `${MISSIONS.find(m => m.id === id)?.ad || id}: ${how}`, `tercih puanı → %${Math.round(s.a / (s.a + s.b) * 100)}`); }
  function choose() {
    const w = W(), now0 = Date.now(), muted = S.get('muted', []);
    const C = MISSIONS.filter(m => !muted.includes(m.id) && (() => { try { return m.ok(); } catch { return false; } })() && !(w[m.id]?.last && now0 - w[m.id].last < m.cd * DAY));
    if (!C.length) return null;
    const goalBoost = m => goals().some(g => { const f = fold(g.text); return (m.id === 'finans' && /ciro|gelir|kazan|kar/.test(f)) || (m.id === 'icerik' && /instagram|takipci|sosyal|paylasim/.test(f)) || (m.id === 'klinik_hafta' && /hasta|seans|memnun/.test(f)) || (m.id === 'takip_taslak' && /hasta|devam|birak/.test(f)); }) ? 1.25 : 1;
    return C.map(m => { const s = w[m.id] || { a: 2, b: 2 }; return { m, score: betaS(s.a, s.b) * goalBoost(m) }; }).sort((x, y) => y.score - x.score)[0].m;
  }
  const prefsText = () => { const w = W(); const rows = MISSIONS.map(m => { const s = w[m.id] || { a: 2, b: 2, n: 0 }; return { m, p: s.a / (s.a + s.b), n: s.n }; }).sort((a, b) => b.p - a.p); return '🧭 ÖĞRENDİĞİM TERCİHLERİN (kendi kararlarıma verdiğin tepkilerden)\n' + rows.map(r => `${'█'.repeat(Math.round(r.p * 10))}${'░'.repeat(10 - Math.round(r.p * 10))} %${Math.round(r.p * 100)} ${r.m.ad}${r.n ? ` (${r.n} tepki)` : ' (henüz tepki yok)'}${S.get('muted', []).includes(r.m.id) ? ' · 🔕 kapalı' : ''}`).join('\n'); };

  /* ================= GÜVENLİK SÖZLEŞMESİ (kodla) ================= */
  let autoRun = false;
  const BLOCK = /^(pc|pc_ajan|ekran_tikla|mini|ev|kasa|alacak|makbuz|seans_ekle|seans_notu|hasta_ekle|program_kaydet|envanter|portfoy|izle|whatsapp_gonder|instagram_yanitla|telegram_gonder|eposta|paylas|telefona_bildir|otomasyon|beceri|yedekten_don|seri_planla|bekleme_listesi|piyasa_alarm|urun_tasarla|anket_kaydet|olcum_kaydet|sure_takibi|ilac_hatirlatici|nakit_akisi|entegrasyon|entegrasyon_ekle|ultron_gorev|geri_al)$/;
  const _rt = window.jarvisRunTools;
  window.jarvisRunTools = async (calls, ctx) => {
    if (!(ctx && ctx.zihinAuto)) return _rt(calls, ctx); /* 55.1: bayrak artık genel değil, yalnız otonom görevin KENDİ çağrılarında (kullanıcının komutu görev sürerken engelleniyordu) */
    const ok = [], out = [];
    for (const c of calls || []) { const n = fold(String(c).split('|')[0].trim()); if (BLOCK.test(n) || (typeof WRITE_TOOLS !== 'undefined' && WRITE_TOOLS.has(n))) out.push(`${n}: ENGELLENDİ — kendi inisiyatifimle başlattığım görevde değişiklik/gönderim yapamam; bunu Beyhan’a TASLAK/ÖNERİ olarak yaz.`); else ok.push(c); }
    const r = ok.length ? await _rt(ok, ctx) : { text: '' };
    return { ...r, text: [r.text, ...out].filter(Boolean).join('\n') };
  };

  /* ================= İRADE DÖNGÜSÜ ================= */
  let lastInput = Date.now(); for (const ev of ['keydown', 'pointerdown', 'touchstart']) addEventListener(ev, () => lastInput = Date.now(), { passive: true, capture: true });
  const budget = () => +(opt('zihinBudget') || store.get('set.zihinBudget', '2') || 2);
  const todayCount = () => { const d = S.get('day', {}); return d.k === ymd() ? d.n : 0; };
  const bump = () => { const d = S.get('day', {}); S.set('day', { k: ymd(), n: (d.k === ymd() ? d.n : 0) + 1 }); };
  const goalOf = m => typeof m.goal === 'function' ? m.goal() : m.goal;
  async function execute(m, why, { manual = false } = {}) {
    const U = window.jarvisUltron; if (!U) throw Error('Görev motoru yüklenmedi');
    if (U.running?.()) throw Error('ULTRON şu an başka bir görevde');
    const w = W(); (w[m.id] ||= { a: 2, b: 2, n: 0 }).last = Date.now(); S.set('w', w);
    log('karar', `Görevi başlattım: ${m.ad}`, why);
    const brief = `[SATÜRN’ÜN KENDİ İNİSİYATİFİ — ${m.ad}] ${goalOf(m)}\n\nKURALLAR: Bu görevi Beyhan istemeden, onun yararına kendin başlattın. Hiçbir mesaj GÖNDERME, para/kasa kaydı yapma, kayıt silme veya değiştirme, bilgisayar/ev komutu verme; bu tür adımlar gerekiyorsa sonuçta Beyhan’a öneri/taslak olarak yaz. Raporu kısa, somut ve uygulanabilir tut.${goals().length ? '\nBeyhan’ın amaçları: ' + goals().map(g => g.text).join('; ') : ''}`;
    autoRun = !manual; let res = '';
    try { res = await U.mission(brief, { max: 10, ctx: manual ? {} : { zihinAuto: true } }); } finally { autoRun = false; }
    const pend = S.get('pending', []); pend.push({ id: m.id, t: Date.now() }); S.set('pending', pend);
    const b = bubble('ai', `🧭 Bunu kendi kararımla yaptım: ${m.ad}\nNeden: ${why}\nİşine yaradı mı? Tepkine göre neyi ne sıklıkla yapacağımı öğreniyorum.`);
    const done = () => { S.set('pending', S.get('pending', []).filter(p => p.id !== m.id)); b.el.querySelectorAll('button').forEach(x => x.disabled = true); };
    b.el.append(el('div', { class: 'tool' }, el('button', { type: 'button', class: 'yes', onclick: () => { reward(m.id, 1, '👍 faydalı buldu'); done(); } }, '👍 Faydalı'), el('button', { type: 'button', onclick: () => { reward(m.id, 0, '👎 gereksiz buldu'); done(); } }, '👎 Gereksiz'), el('button', { type: 'button', onclick: () => { const mu = S.get('muted', []); mu.push(m.id); S.set('muted', mu); reward(m.id, 0, '🔕 bir daha yapma dedi'); done(); } }, '🔕 Bir daha yapma')));
    return res;
  }
  function propose(m, why) {
    log('öneri', `Önerdim: ${m.ad}`, why);
    const b = bubble('ai', `🧭 Kendi gündemimden bir öneri: ${m.ad}\nNeden: ${why}.\nİstersen şimdi baştan sona hallederim (mesaj göndermem, kayıt değiştirmem; yalnız rapor ve taslak hazırlarım).`);
    const w = W(); (w[m.id] ||= { a: 2, b: 2, n: 0 }).last = Date.now(); S.set('w', w);
    const off = () => b.el.querySelectorAll('button').forEach(x => x.disabled = true);
    b.el.append(el('div', { class: 'tool' }, el('button', { type: 'button', class: 'yes', onclick: () => { off(); reward(m.id, 0.8, 'öneriyi kabul etti'); execute(m, why).catch(e => note(e.message)); } }, '▶ Yap'), el('button', { type: 'button', onclick: () => { off(); reward(m.id, 0.25, 'şimdilik istemedi'); } }, 'Bugün değil'), el('button', { type: 'button', onclick: () => { off(); const mu = S.get('muted', []); mu.push(m.id); S.set('muted', mu); reward(m.id, 0, '🔕 bir daha önerme dedi'); } }, '🔕 Önerme')));
  }
  async function tick(force = false) {
    if (guest()) return;
    // yanıtsız kalan önerileri hafif olumsuz say
    const pend = S.get('pending', []), now0 = Date.now(), stale = pend.filter(p => now0 - p.t > 2 * DAY); if (stale.length) { S.set('pending', pend.filter(p => now0 - p.t <= 2 * DAY)); stale.forEach(p => reward(p.id, 0.4, 'tepki vermedi (nötr-düşük)')); }
    const lv = level(); if (!force && (lv === 0 || document.hidden)) return;
    if (!force && window.jarvisIrade && !window.jarvisIrade.hourOk()) return;
    const h = new Date().getHours(); if (!force && (h < 9 || h >= 21)) return;
    if (!force && (todayCount() >= budget() || now0 - lastInput < 3 * 60000 || now0 - S.get('lastAct', 0) < 90 * 60000)) return;
    if (window.jarvisUltron?.running?.() || (typeof answering !== 'undefined' && answering)) return;
    const m = choose(); if (!m) return;
    const why = (() => { try { return m.why(); } catch { return 'faydalı olacağını düşündüm'; } })();
    S.set('lastAct', now0); bump();
    if (lv >= 2 && !force) { note(`🧭 Boştayken kendi kararımla “${m.ad}” işini yapıyorum (değişiklik/gönderim yapmadan).`); execute(m, why).catch(e => log('hata', m.ad + ': ' + e.message)); }
    else propose(m, why);
  }
  setTimeout(() => tick().catch(() => {}), 90000); setInterval(() => tick().catch(() => {}), 5 * 60000);

  /* ================= HAFIZA 2.0 ================= */
  const mem = () => IT().filter(i => i.kind === 'memory');
  const tok = s => new Set(fold(s).split(/[^a-z0-9çğıöşü]+/).filter(w => w.length >= 3 && !/^(ile|icin|olan|gibi|daha|cok|bir|bu|var|yok|ama|veya|her|beyhan)$/.test(w)));
  const jac = (a, b) => { const A = tok(a), B = tok(b); if (!A.size || !B.size) return 0; let n = 0; for (const x of A) if (B.has(x)) n++; return n / (A.size + B.size - n); };
  // yanıtlara yalnız ilgili anılar (çok kayıt olunca kota ve hız için)
  window.jarvisMemSelect = arr => {
    const live = arr.filter(i => !i.arsiv); if (live.length <= 60) return live;
    const q = tok(window.jarvisCurText || ''), now0 = Date.now();
    const sc = i => { let s = 0; const T = tok(i.text); for (const w of q) if (T.has(w) || [...T].some(t => t.startsWith(w.slice(0, 5)) && w.length >= 5)) s += 3; if (i.pin) s += 10; s += Math.max(0, 2 - (now0 - (i.created || 0)) / (60 * DAY)); s += Math.min(2, (S.get('use', {})[i.id] || 0) * 0.2); return s; };
    const top = live.map(i => [sc(i), i]).sort((a, b) => b[0] - a[0]).slice(0, 60).map(x => x[1]);
    const u = S.get('use', {}); for (const i of top.slice(0, 10)) u[i.id] = (u[i.id] || 0) + 1; S.set('use', u);
    return top;
  };
  function consolidate() {
    if(guest()||window.SaturnCore?.restricted?.()||window.SaturnCore?.privateOff?.())return 0;
    // Benzer cümleler farklı tarihler ve olumsuz ifadeler içerebilir. Yalnız birebir tekrarları arşivle.
    const seen=new Map(),edits=new Map();
    const M=mem().filter(i=>!i.private&&!i.pin&&!i.arsiv&&!i.archived&&!i.deleted&&!i.hidden&&!i.incognito)
      .sort((a,b)=>(b.created||0)-(a.created||0));
    for(const i of M){
      const k=String(i.text||'').normalize('NFC').trim().replace(/\s+/g,' ');
      if(!k)continue;
      if(!seen.has(k)){seen.set(k,i);continue}
      edits.set(i,{...i,arsiv:true,arsivNeden:'kopya: '+short(k,60),mt:Math.max(Date.now(),(i.mt||0)+1)});
    }
    if(edits.size){
      if(!persist(IT().map(i=>edits.get(i)||i)))return -1;
      log('hafıza',edits.size+' aynı kaydı arşivledim','Özel ve sabit kayıtlar korundu.');
    }
    S.set('consDay',ymd());return edits.size;
  }
  setTimeout(() => { if (S.get('consDay') !== ymd()) try { consolidate(); } catch {} }, 120000);
  // konuşmadan öğrenme (bütçeli) + çelişki yakalama
  let turns = 0;
  const _rem = remember;
  remember = async (q, a) => { const r = await _rem(q, a); if (r === false) return false; try { if (!guest() && opt('zihinLearn') !== '0' && ++turns % 6 === 0) setTimeout(() => learnFromChat().catch(() => {}), 4000); } catch {} return r; };
  async function learnFromChat(force) {
    const allowed=()=>!guest()&&!window.SaturnCore?.restricted?.()&&!window.SaturnCore?.privateOff?.()&&!document.hidden;
    if(!allowed())return 0;
    const d = S.get('learnDay', {}); const n = d.k === ymd() ? d.n : 0; if (!force && n >= 5) return;
    S.set('learnDay', { k: ymd(), n: n + 1 });
    const last = chat.messages.slice(-12).map(m => (m.role === 'user' ? 'Beyhan: ' : 'SATÜRN: ') + short(m.content, 500)).join('\n');
    const known = mem().filter(i => !i.arsiv&&!i.private&&!i.archived&&!i.hidden&&!i.incognito).slice(-80).map(i => `[${i.id}] ${short(i.text, 140)}`).join('\n');
    const sys = 'Kişisel asistanın hafıza yöneticisisin. YALNIZ JSON döndür. Sadece Beyhan’ın KENDİSİNİN açıkça söylediği, kalıcı ve ileride işe yarayacak bilgileri seç (kim olduğu, işleri, tercihleri, kişiler, düzenli alışkanlıklar, kararlar). Geçici şeyleri, senin önerilerini, internetten gelen bilgileri, tahminleri ALMA. Hiçbiri yoksa boş dizi.\nBiçim: {"yeni":["kısa üçüncü şahıs cümle", en fazla 3],"celiski":[{"id":"eski kayıt id","yeni":"güncel doğru bilgi"}],"amac":["Beyhan’ın açıkça söylediği uzun vadeli amaç (yoksa boş)"]}';
    let j = {}; try { j = JSON.parse(((await window.jarvisResearch.ask(sys, `BİLİNENLER:\n${known || '(yok)'}\n\nSON KONUŞMA:\n${last}`, 'quick')).match(/\{[\s\S]*\}/) || ['{}'])[0]) || {}; } catch { j = {}; }
    if(!allowed())return 0;
    const have = mem().map(i => i.text); let added = 0;
    for (const f of (j.yeni || []).slice(0, 3)) { const t = String(f).trim(); if (t.length < 8 || have.some(h => jac(h, t) >= 0.6)) continue; if(!saveItem({ kind: 'memory', text: t.slice(0, 300), src: 'öğrendim' }))throw Error('Yeni bilgi kaydedilemedi.');have.push(t);added++; log('hafıza', 'Öğrendim: ' + t, 'konuşmada söyledin'); }
    for (const c of (j.celiski || []).slice(0, 2)) { const old = mem().find(i => i.id === c.id&&!i.private&&!i.arsiv); if (!old || !c.yeni) continue; const b = bubble('ai', `🧠 Bir çelişki fark ettim:\nEskiden bildiğim: “${old.text}”\nŞimdi anladığım: “${c.yeni}”\nGüncelleyeyim mi?`); b.el.append(el('div', { class: 'tool' }, el('button', { type: 'button', class: 'yes', onclick: () => { if(!allowed()||!IT().includes(old)||!saveItem({...old,text:String(c.yeni).slice(0,300)}))return note('Hafıza güncellenemedi.'); log('hafıza', 'Güncelledim: ' + c.yeni, 'çelişkiyi Beyhan onayladı'); b.el.querySelectorAll('button').forEach(x => x.disabled = true); } }, 'Evet, güncelle'), el('button', { type: 'button', onclick: () => b.el.querySelectorAll('button').forEach(x => x.disabled = true) }, 'Hayır, eskisi doğru'))); }
    for (const g of (j.amac || []).slice(0, 1)) { const t = String(g).trim(); if (t.length < 6 || goals().some(x => jac(x.text, t) >= 0.5)) continue; const b = bubble('ai', `🎯 Konuşmamızdan bir amaç çıkardım: “${t}”. Uzun vadeli amaçlarına ekleyeyim mi? Eklersem kararlarımda bunu gözetirim.`); b.el.append(el('div', { class: 'tool' }, el('button', { type: 'button', class: 'yes', onclick: () => { note(addGoal(t)); b.el.querySelectorAll('button').forEach(x => x.disabled = true); } }, 'Ekle'), el('button', { type: 'button', onclick: () => b.el.querySelectorAll('button').forEach(x => x.disabled = true) }, 'Hayır'))); }
    return added;
  }
  const CAT = [['👤 Kimlik ve iş', /fizyoterap|klinik|fizyovita|cizre|isim|adi |meslek|calis|merkez|isletme|kurucu/], ['👨‍👩‍👧 Kişiler', /es[ii ]|esi|kizi|oglu|annesi|babasi|kardes|arkadas|personel|sekreter|asistan|ortak/], ['⚙ Tercihler ve üslup', /sever|sevmez|tercih|istemez|ister|kisa|uzun|ton|uslup|format|dil/], ['🏃 Sağlık ve spor', /spor|kosu|yuruyus|uyku|diyet|kilo|nabiz|antrenman/], ['💰 Finans ve yatırım', /kripto|bitcoin|altin|borsa|hisse|portfoy|yatirim|kredi|ciro|gelir|fiyat/], ['📱 Dijital ve sosyal', /instagram|youtube|telefon|bilgisayar|whatsapp|hesap|kanal/], ['🗓 Düzen ve alışkanlık', /her gun|her hafta|sabah|aksam|pazartesi|cuma|rutin|genelde|hep /]];
  function aboutMe() {
    const M = mem().filter(i => !i.arsiv && !i.private); if (!M.length) return 'Henüz senin hakkında kayıtlı kalıcı bir bilgim yok. Konuştukça öğreneceğim; “hatırla: …” diyerek de öğretebilirsin.';
    const by = {}; for (const i of M) { const f = ' ' + fold(i.text) + ' '; const c = (CAT.find(([, re]) => re.test(f)) || ['📌 Diğer'])[0]; (by[c] ||= []).push(i); }
    const pins = M.filter(i => i.pin).length, arch = mem().filter(i => i.arsiv).length;
    return `🧠 SENİN HAKKINDA BİLDİKLERİM (${M.length} kayıt${pins ? `, ${pins} sabitlenmiş` : ''}${arch ? `, ${arch} arşivde` : ''})\n` + Object.entries(by).map(([k, v]) => `\n${k}\n` + v.slice(0, 12).map(i => `• ${i.pin ? '📌 ' : ''}${short(i.text, 160)}`).join('\n') + (v.length > 12 ? `\n… +${v.length - 12}` : '')).join('\n') + (goals().length ? `\n\n🎯 Amaçların\n${goals().map(g => '• ' + g.text).join('\n')}` : '') + '\n\nYanlış olan varsa “unut: …”, önemli olanı “sabitle: …” de.';
  }
  function forget(q) { const f = fold(q).trim(); if (f.length < 3) return 'Neyi unutayım? “unut: …”'; const hit = mem().filter(i => !i.private&&fold(i.text).includes(f)); if (!hit.length) return `“${q}” geçen bir hafıza kaydı bulamadım.`; confirmAction(`${hit.length} hafıza kaydı silinsin mi?\n${hit.slice(0, 5).map(i => '• ' + short(i.text, 90)).join('\n')}`).then(ok => { if (!ok) return note('Vazgeçildi.'); const ids = new Set(hit.map(i => i.id)); if(guest()||window.SaturnCore?.restricted?.()||!hit.every(i=>IT().includes(i))||!persist(IT().filter(i=>!ids.has(i.id))))return note('Silme doğrulanamadı.'); log('hafıza', `${hit.length} kaydı unuttum: “${q}”`, 'Beyhan istedi'); note(`✓ ${hit.length} kayıt silindi.`); }); return `🗑 “${q}” geçen ${hit.length} kayıt bulundu — onaylarsan silerim.`; }
  function pin(q) { const f=fold(q).trim();if(!f||guest()||window.SaturnCore?.restricted?.())return 'Hafıza kullanılamıyor.';const hit=mem().find(i=>!i.private&&!i.arsiv&&fold(i.text).includes(f)); if (!hit) return 'Böyle bir kayıt bulamadım.'; const pinned=!hit.pin;
    if(!persist(IT().map(i=>i===hit?{...i,pin:pinned,mt:Math.max(Date.now(),(i.mt||0)+1)}:i)))return 'Sabitleme kaydedilemedi.';
    return pinned ? `📌 Sabitlendi — her yanıtta dikkate alacağım: “${short(hit.text, 100)}”` : 'Sabitleme kaldırıldı.'; }

  /* ================= KENDİNİ TANI (gerçek durumdan) ================= */
  function selfModel() {
    const tools = Object.keys(TOOLS).length, lessons = IT().filter(i => i.kind === 'lesson').length, M = mem().filter(i => !i.arsiv).length, hist = store.get('ultronHist', []), ok = hist.filter(h => h.status === 'done').length, L = S.get('log', []), up = store.get('fbUp', 0), down = store.get('fbDown', 0);
    const lvTxt = ['kapalı (yalnız soruya cevap)', 'öneri (kendi gündemimi önerir, onayınla yaparım)', 'özerk (boştayken güvenli işleri kendim yaparım)'][level()] || '';
    return `🪐 BEN SATÜRN — şu anki durumum\n• ${tools} araç, ${MISSIONS.length} kendi seçebileceğim görev türü\n• Hafıza: ${M} kalıcı bilgi, ${lessons} ders (senin düzeltmelerin), ${goals().length} uzun vadeli amaç\n• Otonom görevler: ${hist.length} görev, ${ok} başarılı (%${hist.length ? Math.round(ok / hist.length * 100) : 0})\n• Geri bildirimin: ${up} 👍 / ${down} 👎\n• İrade seviyesi: ${level()} — ${lvTxt}; bugün ${todayCount()}/${budget()} kendi kararım\n• Son kararım: ${L[0] ? L[0].text + (L[0].why ? ' (neden: ' + L[0].why + ')' : '') : 'yok'}\nSınırlarım: kendi başıma mesaj göndermem, para kaydı/silme/bilgisayar değişikliği yapmam; bunlar her zaman senin onayınla. Bilinç ya da gerçek özgür irade iddiam yok — kararlarım amaçlarına, verine ve tepkilerinden öğrendiklerime dayanan hedefe yönelik seçimler.`;
  }

  /* ================= ZİHİN PANELİ (MERKEZ) ================= */
  function renderPanel() {
    const hub = $id('p-hub'); if (!hub) return;
    let box = $id('zihinBox');
    if (!box) { box = el('div', { id: 'zihinBox' }); hub.insertBefore(box, hub.firstChild); }
    const lv = level(), L = S.get('log', []).slice(0, 6);
    const sel = el('select', { 'aria-label': 'İrade seviyesi', onchange: e => { store.set('set.zihin', e.target.value); log('ayar', 'İrade seviyesi → ' + e.target.selectedOptions[0].textContent, 'Beyhan değiştirdi'); } }, ...[['0', '0 · Kapalı'], ['1', '1 · Öneri (önerir, onayla yapar)'], ['2', '2 · Özerk (boştayken güvenli işleri kendisi yapar)']].map(([v, t]) => el('option', { value: v, selected: String(lv) === v }, t)));
    const gin = el('input', { placeholder: 'Uzun vadeli amaç ekle (ör. ayda 150 bin ciro)' });
    box.replaceChildren(el('h3', {}, '🧠 ZİHİN — otonomi, amaçlar, öğrenme'),
      el('p', { class: 'muted' }, 'Satürn kendi gündemini kurar, gerekçesini yazar ve tepkilerinden ne istediğini öğrenir. Mesaj gönderme, para kaydı, silme ve bilgisayar değişikliği her zaman senin onayınla.'),
      el('div', { class: 'row' }, sel, el('button', { type: 'button', class: 'btn', onclick: () => tick(true).catch(e => note(e.message)) }, '🧭 Şimdi bir karar ver')),
      el('form', { class: 'row', onsubmit: e => { e.preventDefault(); if (gin.value.trim()) { note(addGoal(gin.value)); gin.value = ''; } } }, gin, el('button', { type: 'submit', class: 'btn ghost' }, '+ Amaç')),
      goals().length ? el('ul', { class: 'list' }, ...goals().map(g => el('li', { class: 'item' }, el('span', {}, '🎯'), el('div', {}, el('p', {}, g.text)), el('button', { type: 'button', class: 'x', 'aria-label': 'Amacı sil', onclick: () => { S.set('goals', goals().filter(x => x.id !== g.id)); renderPanel(); } }, '×')))) : el('p', { class: 'muted' }, 'Henüz amaç yok.'),
      el('p', { class: 'muted' }, `Son kararlar (${S.get('log', []).length}):`),
      el('ul', { class: 'list' }, ...L.map(x => el('li', { class: 'item' }, el('span', {}, x.kind === 'karar' ? '🧭' : x.kind === 'hafıza' ? '🧠' : x.kind === 'öğrenme' ? '📈' : '•'), el('div', {}, el('p', {}, x.text), x.why ? el('small', { class: 'muted' }, 'neden: ' + x.why) : null)))),
      el('div', { class: 'row' }, el('button', { type: 'button', class: 'btn ghost', onclick: () => bubble('ai', prefsText()) }, '📈 Öğrendiğim tercihler'), el('button', { type: 'button', class: 'btn ghost', onclick: () => bubble('ai', aboutMe()) }, '🧠 Hakkımda bildiklerin')));
  }
  setTimeout(renderPanel, 1500); document.addEventListener('click', e => { if (e.target?.id === 't-hub') setTimeout(renderPanel, 50); }, true);

  /* ================= istem + araçlar + komutlar ================= */
  const _tp = toolsPrompt;
  toolsPrompt = () => _tp() + (goals().length ? `\nBEYHAN’IN UZUN VADELİ AMAÇLARI (önerilerini ve önceliklerini bunlara göre şekillendir): ${goals().map(g => g.text).join(' · ')}` : '') + `\nZİHİN: “benim hakkımda ne biliyorsun” → hafiza_raporu; amaç ekle → amac_ekle; kendi kararlarını ve gerekçelerini zihin_gunlugu gösterir. Hafızadaki bilgi eskiyse ya da çelişiyorsa bunu söyle.`;
  Object.assign(TOOLS, {
    amac_ekle: { d: 'amac_ekle|amaç — Beyhan’ın uzun vadeli amacını kaydeder (kararlarda gözetilir)', run: ([t]) => addGoal(t) },
    hafiza_raporu: { d: 'hafiza_raporu — Beyhan hakkında bilinenlerin kategorili özeti', run: () => aboutMe() },
    zihin_gunlugu: { d: 'zihin_gunlugu — Satürn’ün kendi başına aldığı kararlar ve gerekçeleri', run: () => logText() },
    oz_durum: { d: 'oz_durum — Satürn’ün kendi durumu: hafıza, dersler, görev başarısı, irade seviyesi, sınırlar', run: () => selfModel() }
  });
  TOOL_GROUPS.push([/amaç|amac|hedefim|hakkımda|hakkimda|hatırlıyor|hatirliyor|neden bunu|kendin|kendini|otonom|irade|zihin/i, /^(amac_ekle|hafiza_raporu|zihin_gunlugu|oz_durum|hafiza_ara)$/]);
  const _lc = localCommand;
  localCommand = t0 => {
    const t = String(t0 || '').trim(), f = fold(t).replace(/[?!.]+$/, ''); let m;
    if (guest()) return _lc(t0);
    if ((m = t.match(/^(?:amacım|amacim|uzun vadeli amacım|hedefim şu|yeni amaç|yeni amac)\s*[:\s]\s*(.{4,})$/i))) return addGoal(m[1]);
    if (f === 'hedeflerim' && goals().length) { const v = _lc(t0); const z = '🎯 UZUN VADELİ AMAÇLARIN\n' + goals().map(g => '• ' + g.text).join('\n'); return typeof v === 'string' && v ? v + '\n\n' + z : z; } // verim hedefleri + amaçlar birlikte
    if (/^(amaclarim|amaclarim neler)$/.test(f)) return goals().length ? '🎯 AMAÇLARIN\n' + goals().map(g => '• ' + g.text).join('\n') : 'Henüz amaç yok. “amacım: …” de.';
    if ((m = t.match(/^(?:amacı sil|amaci sil|amaçtan vazgeç)\s*[:\s]\s*(.+)$/i))) return delGoal(m[1]);
    if (/^(benim hakkimda ne biliyorsun|beni ne kadar taniyorsun|hakkimda neler biliyorsun|neler hatirliyorsun|hafiza raporu)$/.test(f)) return aboutMe();
    if ((m = t.match(/^(?:unut|bunu unut|hafızadan sil|hafizadan sil)\s*[:\s]\s*(.+)$/i))) return forget(m[1]);
    if ((m = t.match(/^(?:sabitle|önemli(?!\s*gün)|bunu sabitle)\s*[:\s]\s*(.+)$/i))) return pin(m[1]); // “önemli günler” (doğum günü/yıldönümü listesi) buraya düşmesin
    if (/^(zihin gunlugu|kararlarin|kendi kararlarin|neler yaptin kendi basina|ne dusunuyorsun)$/.test(f)) return logText();
    if (/^(neden bunu yaptin|neden yaptin|neden boyle yaptin|son kararin neden)$/.test(f)) { const L = S.get('log', []).find(x => x.why && (x.kind === 'karar' || x.kind === 'öneri')); return L ? `🧭 Son kararım: ${L.text}\nNeden: ${L.why}` : 'Henüz gerekçeli bir kararım yok.'; }
    if (/^(ogrendigin tercihler|tercihlerimi ne kadar biliyorsun|neyi seviyorum|ne ogrendin)$/.test(f)) return prefsText();
    if (/^(kendini tanit|nasilsin satürn|nasilsin saturn|durumun ne|oz durum|kendin hakkinda)$/.test(f)) return selfModel();
    if ((m = f.match(/^(?:irade|otonomi|zihin) seviyesi\s*([012])$|^(?:irade|zihin)\s*([012])$/))) { const v = m[1] || m[2]; store.set('set.zihin', v); renderPanel(); log('ayar', 'İrade seviyesi → ' + v, 'Beyhan değiştirdi'); return ['🔕 İrade kapalı: yalnız sorduğunda çalışırım.', '🧭 Öneri modu: kendi gündemimden işler önerir, onayınla yaparım.', '🤖 Özerk mod: boştayken (09–21 arası, günde en çok ' + budget() + ' kez) güvenli işleri kendim yaparım; mesaj gönderme, para kaydı, silme, bilgisayar değişikliği yine onayınla.'][+v]; }
    if (/^(kendi karar ver|simdi bir karar ver|kendin bir is sec|inisiyatif al|ne yapmak istersin)$/.test(f)) { tick(true).catch(e => note(e.message)); return '🧭 Gündemime bakıyorum…'; }
    if (/^(hafizayi duzenle|hafizayi temizle|kopyalari birlestir)$/.test(f)) { const n = consolidate(); if(n<0)return 'Arşivleme kaydedilemedi.';return n ? `🧠 ${n} kopya anıyı birleştirdim (arşivde, silinmedi).` : '🧠 Hafıza zaten düzenli; kopya yok.'; }
    if (/^(konusmadan ogren|bunu ogren|ogren bunlari)$/.test(f)) { learnFromChat(true).then(n => note(n ? `🧠 ${n} yeni şey öğrendim.` : '🧠 Yeni kalıcı bilgi çıkmadı.')).catch(e => note(e.message)); return '🧠 Son konuşmamızdan öğreniyorum…'; }
    return _lc(t0);
  };
  window.jarvisZihin = { tick, choose, execute, propose, reward, MISSIONS, W, goals, addGoal, aboutMe, forget, pin, consolidate, learnFromChat, selfModel, prefsText, logText, log, level, BLOCK, isAuto: () => autoRun, setAuto: v => autoRun = v };
})();
