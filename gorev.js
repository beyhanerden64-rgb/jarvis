'use strict';
/* SATÜRN 40 — GÖREV AĞI: otonom görev motoru (planın 11–20. maddeleri)
 *  11 Bağımsız planlama      — hedef → yapay zekâ bağımlılıklı görev ağı (DAG) çıkarır; doğrulanır (benzersiz kimlik, var olan bağımlılık, DÖNGÜ YOK)
 *  12 Alt görevlere ayırma   — “buyuk” düğüm çalışma anında alt ağa açılır (en çok 2 kat)
 *  13 Paralel yürütme        — bağımlılığı biten düğümler aynı anda (varsayılan 3, kota sorununda 1)
 *  14 Yetkili otonom karar   — okuma/hesap araçları kendiliğinden; yazma/gönderme/riskli araçlar Yetki kuralları + Beyhan onayıyla; “karar” düğümü Monte Carlo ile seçer
 *  15 Dinamik öncelik        — her turda puan: düğüm önceliği + hedef önceliği + kritik yol (kaç görev bunu bekliyor) + son tarih yakınlığı + bekleme süresi − başarısızlık
 *  16 Kaldığı yerden sürdürme — her adım kalıcı kaydedilir; uygulama kapanıp açılınca yarım düğümler kendiliğinden kaldığı yerden devam eder
 *  17 Alternatif yöntem      — başarısızlık kök nedenine göre: geçici (ağ/kota) → bekleyip yeniden dene; kalıcı → yapay zekâdan başka araç/yöntem (en çok 2)
 *  18 Arka plan motoru       — uygulama açıkken (arka sekmede dahil) 15 sn’de bir çalışır; kapalıyken tarayıcı çalıştırmaz (dürüst sınır)
 *  19 Bağımlılık yönetimi    — {g1} ile önceki sonucu kullanır; başarısız düğümün bağımlıları “engellendi”, alternatif bulununca açılır
 *  20 Sonuçlanana kadar takip — tüm düğümler bitince bağımsız denetçi hedefin bitiş ölçütünü sınar; eksikse yeni düğümler (en çok 3 tur);
 *                               takılan hedef günde bir yeniden denenir, 7 gün ilerleme yoksa raporla kapanır */
(() => {
  const DAY = 86400000, $id = id => document.getElementById(id), guest = () => !!window.jarvisUltra?.guest?.();
  const KEY = 'gorevAgi'; let MEM = store.get(KEY, []); // tek bellek kopyası: paralel düğümler aynı nesneyi günceller (birbirini ezmez)
  const load = () => MEM, save = L => { MEM = L.slice(-30); store.set(KEY, MEM); };
  const show = t => { const b = bubble('ai', t); try { answerTools(b.el, t); } catch {} return b; };
  const stopped = () => !!window.jarvisOmega?.stopped?.();
  const ST = { bekliyor: '⏳', calisiyor: '⚙️', onay: '✋', tamam: '✓', basarisiz: '✗', engellendi: '⛔', iptal: '⊘' };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) show(t); } catch (e) { window.jarvisGec?.bas?.(__gk); show('⚠ ' + e.message); } }, 10); return msg; };
  async function llm(system, user, { tier = 'default', ms = 60000, alt = false } = {}) {
    if (guest()) throw Error('Misafir modunda kapalı');
    const r = await withTimeout(api('/api/chat', { method: 'POST', body: JSON.stringify({ tier, system, alt, messages: [{ role: 'user', content: String(user).slice(0, 24000) }] }) }), ms, 'model geç kaldı');
    if (!r.ok) throw Error('model HTTP ' + r.status);
    const t = (await r.text()).split('\u0000ERR:')[0].trim(); if (!t) throw Error('model boş yanıt verdi'); return t;
  }
  const jsonOf = t => { const s = String(t).replace(/```(?:json)?/g, ''); const i = s.search(/[{[]/); if (i < 0) return null; for (let j = s.length; j > i; j--) { if (!'}]'.includes(s[j - 1])) continue; try { return JSON.parse(s.slice(i, j)); } catch {} } return null; };
  const clean = t => String(t || '').replace(/^[^\n:]{1,40}: (BAŞARILI|HAZIR[^—]*) — /, '').trim();

  /* ---------- 11 + 19: plan doğrulama (döngü denetimi) ---------- */
  function validate(nodes, existing = []) {
    if (!Array.isArray(nodes) || !nodes.length) throw Error('Plan boş');
    const ids = new Set(existing.map(n => n.id)), out = [];
    for (const n of nodes.slice(0, 14)) {
      const id = String(n.id || '').replace(/[^a-z0-9_]/gi, '').slice(0, 12); if (!id || ids.has(id)) throw Error(`Geçersiz ya da tekrar eden görev kimliği: ${n.id}`);
      ids.add(id); out.push({ id, ad: short(String(n.ad || id), 90), tur: ['arac', 'dusun', 'karar', 'buyuk'].includes(n.tur) ? n.tur : (n.arac ? 'arac' : 'dusun'), arac: n.arac ? String(n.arac).slice(0, 400) : '', bagimli: Array.isArray(n.bagimli) ? n.bagimli.map(String) : [], oncelik: Math.max(1, Math.min(5, Number(n.oncelik) || 3)), olcut: short(String(n.basari_olcutu || n.olcut || ''), 140), durum: 'bekliyor', deneme: 0, alt: 0, t0: Date.now() });
    }
    for (const n of out) for (const d of n.bagimli) if (!ids.has(d)) throw Error(`“${n.id}” var olmayan “${d}” görevine bağlı`);
    // döngü denetimi (Kahn)
    const all = [...existing, ...out], indeg = new Map(all.map(n => [n.id, 0]));
    all.forEach(n => n.bagimli.forEach(() => indeg.set(n.id, indeg.get(n.id) + 1)));
    const q = all.filter(n => !indeg.get(n.id)).map(n => n.id); let seen = 0;
    while (q.length) { const id = q.shift(); seen++; all.filter(n => n.bagimli.includes(id)).forEach(n => { indeg.set(n.id, indeg.get(n.id) - 1); if (!indeg.get(n.id)) q.push(n.id); }); }
    if (seen !== all.length) throw Error('Planda döngüsel bağımlılık var (A→B→A) — reddedildi');
    return out;
  }
  const PLAN = `Sen SATÜRN GÖREV AĞI planlayıcısısın. Verilen HEDEF için bağımlılıklı bir görev ağı çıkar.
YALNIZ JSON: {"gorevler":[{"id":"g1","ad":"kısa","tur":"arac|dusun|karar|buyuk","arac":"araç_adı|arg1|arg2 (yalnız tur=arac)","bagimli":["g0"],"oncelik":1-5,"basari_olcutu":"..."}],"bitis_olcutu":"hedef ne olunca tamamdır"}
KURALLAR: en çok 10 görev. Birbirinden bağımsız işler bağımlı olmasın (paralel çalışırlar). Önceki sonucu kullanmak için argümana {g1} yaz.
tur=arac: aşağıdaki araçlardan biri. tur=dusun: önceki sonuçlardan sentez/yazı (araç yok). tur=karar: seçenekler arasında karar (önceki sonuçlara dayanır). tur=buyuk: çalışırken alt görevlere bölünecek büyük iş.
Uydurma araç adı yazma. Silme/gönderme/para işleri sistem tarafından Beyhan'a sorulur.`;
  async function plan(goal) {
    const prev = window.jarvisCurText; let tl = ''; try { window.jarvisCurText = goal; tl = toolList(); } finally { window.jarvisCurText = prev; }
    let J = null, err = '';
    for (let a = 0; a < 2 && !J; a++) { const raw = await llm(PLAN + '\nARAÇLAR:\n' + tl, `HEDEF: ${goal}${err ? '\nÖNCEKİ PLAN REDDEDİLDİ: ' + err + ' — düzelt.' : ''}`, { tier: 'complex', ms: 90000 }); const j = jsonOf(raw); try { const n = validate(j?.gorevler); J = { nodes: n, bitis: short(String(j.bitis_olcutu || ''), 200) }; } catch (e) { err = e.message; } }
    if (!J) throw Error('Geçerli bir görev planı çıkarılamadı: ' + err);
    return J;
  }

  /* ---------- 15: dinamik öncelik ---------- */
  function score(n, g) {
    const down = (function cnt(id, s = new Set()) { g.nodes.filter(x => x.bagimli.includes(id)).forEach(x => { if (!s.has(x.id)) { s.add(x.id); cnt(x.id, s); } }); return s.size; })(n.id);
    const hrs = g.sonTarih ? (g.sonTarih - Date.now()) / 3600000 : Infinity;
    return n.oncelik * 10 + g.oncelik * 8 + down * 3 + (hrs < 48 ? Math.round(48 - Math.max(0, hrs)) : 0) + Math.min(20, (Date.now() - (n.hazir || n.t0)) / 60000 * 0.2) - n.deneme * 5;
  }
  const ready = (n, g) => n.durum === 'bekliyor' && (!n.bekle || n.bekle <= Date.now()) && n.bagimli.every(d => g.nodes.find(x => x.id === d)?.durum === 'tamam');
  const resOf = (g, id) => clean(g.nodes.find(x => x.id === id)?.sonuc);
  const fill = (s, g) => String(s).replace(/\{([a-z0-9_]+)\}/gi, (m, id) => g.nodes.some(x => x.id === id) ? short(resOf(g, id).replace(/\|/g, '/'), 400) : m);
  const isWrite = c => { const n = fold(String(c).split('|')[0]); return !!TOOLS[n]?.risky || WRITE_TOOLS.has(n) || window.jarvisPolicy?.(n) === 'sor'; };
  /* 14 YETKİ ALANLARI — bürokrasi yok, güvenlik var:
   *  · geri alınabilir İÇ kayıtlar (kasa, envanter, hasta/seans, program, portföy, izleme listesi…) → verilen hedef için SORMADAN, kayda geçer, “geri al” ile döner
   *  · dışa dönük / geri alınamaz (mesaj gönderme, silme, para, bilgisayarda değiştiren komut, dış tetikleyici) → hedef başında TEK, toplu onay
   *  · Yetki kuralında “sor” dediğin araç → toplu onaya girer; “engelle” → hiç yapılmaz
   *  Bilgisayarda yalnız OKUMA komutları her seviyede sormadan; değiştiren komutlar toplu onaya.
   *  Ayar (yalnız Beyhan): kayit (varsayılan) · genis (+ akıllı ev kontrolü) · sor (her yazma işi toplu onaya) */
  const keyOf = c => { const [n0, a1] = String(c).split('|'); const n = fold(n0.trim()); return n === 'pc' ? 'pc:' + fold(String(a1 || '').trim()).replace(/\s+/g, '_') : n; };
  function needsApproval(c) {
    const k = keyOf(c), n = k.startsWith('pc:') ? 'pc' : k, sub = k.slice(3), lvl = opt('otonomYetki') || 'kayit';
    if (window.jarvisPolicy?.(n) === 'sor') return true;
    if (n === 'pc') return lvl === 'genis' && PC_READONLY.has(sub) ? false : !PC_READONLY.has(sub) || lvl === 'sor';
    if (TOOLS[n]?.risky || TOOLS[n]?.kisisel) return true; /* kamera/mikrofon açan araçlar otonom çalışmaz */
    if (WRITE_TOOLS.has(n)) return lvl === 'sor' || (n === 'ev' && lvl !== 'genis');
    return false;
  }
  function requestApproval(g) {
    const W = g.nodes.filter(n => n.durum === 'onay' && !n.karar); if (!W.length) return;
    const sig = W.map(n => n.id).join(','); if (g.kart === sig) return; g.kart = sig; persist(g);
    const b = show(`✋ “${short(g.hedef, 70)}” — dışa dönük ya da geri alınamaz ${W.length} adım için TEK onayın gerekiyor (iç kayıtları zaten kendim yapıyorum):\n${W.map(n => `• ${n.ad}: ${short(fill(n.arac, g), 110)}`).join('\n')}\nDiğer kollar beklemeden ilerliyor.`);
    const decide = async yes => { if (yes && lock.on() && W.some(n => TOOLS[keyOf(n.arac).replace(/^pc:.*/, 'pc')]?.risky || keyOf(n.arac).startsWith('pc:')) && !(await lock.reauth())) { note('Kimlik doğrulanmadı.'); return; }
      if (yes) g.onayli = [...new Set([...(g.onayli || []), ...W.map(n => keyOf(n.arac))])]; /* 55.0: reddetmek aracı onaylı yapıyordu */
      W.forEach(n => { n.karar = yes ? 'evet' : 'hayir'; if (yes) { n.durum = 'bekliyor'; n.not = 'toplu onaylandı'; } else { n.durum = 'iptal'; n.hata = 'Beyhan onaylamadı'; n.not = 'onaylanmadı — bu yol kapalı'; blockDown(g, n.id); } });
      log(g, yes ? `✅ toplu onay: ${W.length} adım` : `⊘ onay verilmedi: ${W.length} adım`); delete g.kart; persist(g); setTimeout(() => tick().catch(() => {}), 10); };
    try { b.el.append(el('div', { class: 'tool' }, el('button', { type: 'button', class: 'yes', onclick: e => { e.target.parentElement.remove(); decide(true); } }, `✅ ${W.length} adımı onayla`), el('button', { type: 'button', class: 'btn ghost', onclick: e => { e.target.parentElement.remove(); decide(false); } }, '⊘ Bunlar olmadan devam'))); } catch {}
    g._decide = decide;
  }
  const CAUSE = [[/429|kota|quota|limit/i, 'gecici', 120000], [/zaman aşımı|timeout|failed to fetch|network|bağlantı|yanıt vermedi/i, 'gecici', 30000], [/5\d\d|servis/i, 'gecici', 60000]];
  const ALT = `Sen SATÜRN görev ağının ONARICISISIN. Bir görev başarısız oldu. Aynı amaca BAŞKA bir yoldan ulaş: farklı bir araç, farklı argüman ya da araçsız sentez. Başarısız yolu tekrar etme. YALNIZ JSON: {"tur":"arac|dusun","arac":"araç|arg (tur=arac ise)","neden":"kısa"}`;
  const SPLIT = `Sen SATÜRN görev ağının BÖLÜCÜSÜSÜN. Büyük bir görevi 2–5 alt göreve böl. Alt görevler birbirine bağlı olabilir; dış görevlere bağımlılık yazma. YALNIZ JSON: {"gorevler":[{"id":"a1","ad":"...","tur":"arac|dusun","arac":"...","bagimli":[],"oncelik":1-5}]}`;
  const VER = `Sen SATÜRN görev ağının BAĞIMSIZ DENETÇİSİSİN. Hedefin bitiş ölçütü sonuçlarla gerçekten karşılandı mı? Sert ve dürüst ol. YALNIZ JSON: {"tamam":true|false,"eksik":"…","yeni_gorevler":[{"id":"r1","ad":"…","tur":"arac|dusun","arac":"…","bagimli":["var olan id"],"oncelik":3}],"rapor":"Beyhan'a Türkçe kısa sonuç raporu"}`;

  /* ---------- düğüm çalıştırma ---------- */
  async function runNode(g, n) {
    n.durum = 'calisiyor'; n.bas = Date.now(); g.upd = Date.now(); persist(g);
    try {
      if (n.tur === 'buyuk' && n.alt < 1) { // 12: çalışırken alt ağa aç
        const J = jsonOf(await llm(SPLIT, `HEDEF: ${g.hedef}\nBÜYÜK GÖREV: ${n.ad}\nÖNCEKİ SONUÇLAR:\n${n.bagimli.map(d => `{${d}}: ${short(resOf(g, d), 300)}`).join('\n') || '-'}`, { ms: 60000 }));
        const sub = validate((J?.gorevler || []).map(x => ({ ...x, id: n.id + '_' + String(x.id || '').replace(/[^a-z0-9]/gi, ''), bagimli: [...(x.bagimli || []).map(b => n.id + '_' + b), ...n.bagimli] })), g.nodes);
        g.nodes.push(...sub); n.tur = 'dusun'; n.alt = 1; n.bagimli = [...n.bagimli, ...sub.map(s => s.id)]; n.durum = 'bekliyor'; n.not = `${sub.length} alt göreve bölündü`; persist(g); return;
      }
      if (n.tur === 'arac') {
        const call = fill(n.arac, g); n.son = call;
        const need = needsApproval(call), k = keyOf(call);
        if (need && !(g.onayli || []).includes(k)) { n.durum = 'onay'; delete n.karar; persist(g); requestApproval(g); return; } // tek, toplu onay bekler; diğer kollar sürer
        const r = await window.jarvisRunTools([call], { voiceTurn: false, say: t => note('Görev ağı: ' + t), onayli: new Set(g.onayli || []) });
        if (!need && isWrite(call) && /: BAŞARILI — /.test(r.text)) { (g.auto ||= []).push(short(call, 80)); log(g, `✍ kendi yetkimle: ${short(call, 80)} (geri alınabilir)`); }
        if (/: (BAŞARISIZ|İPTAL|ENGELLENDİ) — /.test(r.text)) throw Object.assign(Error(clean(r.text.replace(/^[^:]+: (BAŞARISIZ|İPTAL|ENGELLENDİ) — /, '$1: '))), { kesin: /İPTAL|ENGELLENDİ/.test(r.text) });
        n.sonuc = r.text;
      } else if (n.tur === 'karar') {
        const ctx = n.bagimli.map(d => `${d}: ${short(resOf(g, d), 600)}`).join('\n');
        const o = await llm('Sen karar düğümüsün. Önceki sonuçlara dayanarak seçenekleri “Ad en_kötü/olası/en_iyi” biçiminde (aynı birimde, sayısal) yaz. YALNIZ JSON: {"secenekler":"A 1/2/3; B 0/2/5","birim":"…"}', `HEDEF: ${g.hedef}\nKARAR: ${n.ad}\n${ctx}`);
        const J = jsonOf(o); if (!J?.secenekler || !window.jarvisOmega?.decide) throw Error('karar seçenekleri çıkarılamadı');
        n.sonuc = window.jarvisOmega.decide(J.secenekler) + (J.birim ? `\n(birim: ${J.birim})` : '');
      } else {
        const ctx = n.bagimli.map(d => `### ${d} (${g.nodes.find(x => x.id === d)?.ad})\n${short(resOf(g, d), 1500)}`).join('\n\n');
        n.sonuc = await llm('Sen SATÜRN görev ağının sentez düğümüsün. Yalnız verilen sonuçlara dayan, uydurma; Türkçe, net, maddeli.', `HEDEF: ${g.hedef}\nGÖREV: ${n.ad}${n.olcut ? '\nBAŞARI ÖLÇÜTÜ: ' + n.olcut : ''}\n\n${ctx || '(önceki sonuç yok)'}`, { ms: 90000 });
      }
      n.durum = 'tamam'; n.bit = Date.now(); delete n.hata;
      g.nodes.filter(x => x.durum === 'engellendi' && x.bagimli.every(d => g.nodes.find(y => y.id === d)?.durum === 'tamam')).forEach(x => x.durum = 'bekliyor');
    } catch (e) {
      n.deneme++; n.hata = short(e.message, 200);
      const c = CAUSE.find(([re]) => re.test(e.message));
      if (e.kesin) { n.durum = 'iptal'; n.not = 'Beyhan onaylamadı / engellendi — bu yol kapalı'; }
      else if (c && n.deneme <= 2) { n.durum = 'bekliyor'; n.bekle = Date.now() + c[2] * n.deneme; n.not = `geçici sorun (${c[1]}), ${Math.round(c[2] * n.deneme / 1000)} sn sonra yeniden`; }
      else if ((n.alternatif || 0) < 2 && n.tur !== 'karar') { // 17: alternatif yöntem
        n.alternatif = (n.alternatif || 0) + 1;
        try { const A = jsonOf(await llm(ALT, `HEDEF: ${g.hedef}\nGÖREV: ${n.ad}\nDENENEN: ${n.son || n.tur}\nHATA: ${e.message}\nKULLANILABİLİR ARAÇLAR: ${Object.keys(TOOLS).slice(0, 400).join(', ')}`, { ms: 45000 }));
          if (A?.tur === 'arac' && A.arac && TOOLS[fold(String(A.arac).split('|')[0])]) { n.tur = 'arac'; n.arac = String(A.arac).slice(0, 400); }
          else if (A) { n.tur = 'dusun'; n.arac = ''; }
          n.durum = 'bekliyor'; n.not = `alternatif yöntem ${n.alternatif}: ${short(A?.neden || (n.arac || 'sentez'), 80)}`; log(g, `↻ ${n.id} başka yoldan: ${n.tur === 'arac' ? n.arac : 'sentez'}`);
        } catch { n.durum = 'basarisiz'; }
      } else n.durum = 'basarisiz';
      if (['basarisiz', 'iptal'].includes(n.durum)) blockDown(g, n.id);
    } finally { g.upd = Date.now(); persist(g); }
  }
  function blockDown(g, id) { g.nodes.filter(x => x.bagimli.includes(id) && x.durum === 'bekliyor').forEach(x => { x.durum = 'engellendi'; blockDown(g, x.id); }); }
  const log = (g, t) => { (g.log ||= []).push({ t: Date.now(), m: t }); if (g.log.length > 60) g.log.shift(); };
  function persist(g) { if (!MEM.includes(g)) { const i = MEM.findIndex(x => x.id === g.id); if (i >= 0) MEM[i] = g; else MEM.push(g); } save(MEM); }

  /* ---------- 20: bitiş denetimi + takip ---------- */
  async function finish(g) {
    const done = g.nodes.filter(n => n.durum === 'tamam');
    const refused = g.nodes.filter(n => n.durum === 'iptal' && /onaylamadı|engellendi/i.test((n.hata || '') + (n.not || '')));
    if (refused.length) return close(g, 'takildi', `Beyhan onay vermediği için yapılmadı: ${refused.map(n => '“' + n.ad + '”').join(', ')}. Hedef bu adımlar olmadan tamamlanamaz; istersen “görev durumu” ile bakıp yeniden başlatırım.`); // reddedilen adım varken “tamam” denmez
    let V = null; try { V = jsonOf(await llm(VER, `HEDEF: ${g.hedef}\nBİTİŞ ÖLÇÜTÜ: ${g.bitis || '(yok — hedefin kendisi)'}\nSONUÇLAR:\n${g.nodes.map(n => `${n.id} [${n.durum}] ${n.ad}: ${short(clean(n.sonuc || n.hata || ''), 500)}`).join('\n')}`, { ms: 90000, alt: true })); } catch {}
    if (V && V.tamam === false && (g.tur || 0) < 3) {
      g.tur = (g.tur || 0) + 1; let add = [];
      try { add = validate((V.yeni_gorevler || []).map(x => ({ ...x, id: 'r' + g.tur + '_' + String(x.id || '').replace(/[^a-z0-9]/gi, '') })), g.nodes); } catch (e) { log(g, 'denetçinin önerdiği plan reddedildi: ' + e.message); }
      // başarısızları yeni yoldan bir kez daha açmaya izin ver
      g.nodes.filter(n => n.durum === 'basarisiz' && (n.alternatif || 0) < 3).forEach(n => { n.durum = 'bekliyor'; n.alternatif = (n.alternatif || 0); n.deneme = 0; });
      g.nodes.filter(n => n.durum === 'engellendi').forEach(n => n.durum = 'bekliyor');
      g.nodes.push(...add); log(g, `denetçi: eksik — ${short(V.eksik || '', 120)} → ${add.length} yeni görev (tur ${g.tur})`);
      if (!add.length && !g.nodes.some(n => n.durum === 'bekliyor')) return close(g, 'takildi', V.rapor || V.eksik);
      g.durum = 'calisiyor'; persist(g); return;
    }
    if (V?.tamam || (!V && done.length === g.nodes.length)) return close(g, 'tamam', V?.rapor || done.map(n => `• ${n.ad}: ${short(clean(n.sonuc), 200)}`).join('\n'));
    return close(g, 'takildi', V?.eksik || 'bazı görevler tamamlanamadı');
  }
  function close(g, durum, rapor) {
    g.durum = durum; g.rapor = String(rapor || '').slice(0, 3000); g.bit = Date.now(); log(g, durum === 'tamam' ? 'hedef doğrulandı ✓' : 'takıldı: ' + short(rapor, 120)); persist(g);
    logOp('görev ağı', [short(g.hedef, 60)], durum === 'tamam' ? 'başarılı' : 'beklemede', `${g.nodes.filter(n => n.durum === 'tamam').length}/${g.nodes.length} görev`);
    const fails = g.nodes.filter(n => n.alternatif || n.durum === 'basarisiz');
    if (durum === 'tamam' && fails.length) saveItem({ kind: 'lesson', text: `Görev ağı dersi: “${short(g.hedef, 60)}” hedefinde ${fails.map(n => `“${n.ad}” ilk yolla olmadı, ${n.durum === 'tamam' ? 'başka yolla (' + short(n.arac || 'sentez', 50) + ') çözüldü' : 'çözülemedi'}`).join('; ')}.`, src: 'gorev' });
    const b = show(`${durum === 'tamam' ? '🎯 HEDEF TAMAMLANDI' : '⏸ HEDEF TAKILDI — takipteyim'}: ${g.hedef}\n${g.rapor}${g.auto?.length ? `\n\n✍ Sormadan yaptığım iç kayıtlar (geri alınabilir — “geri al”): ${g.auto.join(' · ')}` : ''}\n\n${view(g)}`); try { b.el.append(graph(g)); } catch {}
    if (document.hidden && opt('ntfyOn') === '1') window.jarvisPushPhone?.(short(`${g.hedef}: ${g.rapor}`, 300), { title: durum === 'tamam' ? 'Hedef tamamlandı' : 'Hedef takıldı', tags: 'dart' }).catch(() => {});
  }

  /* ---------- 13 + 18: zamanlayıcı ---------- */
  let ticking = false, again = false; const active = new Set();
  const maxPar = () => { const q = (typeof opLog !== 'undefined' ? opLog : []).filter(o => Date.now() - o.t < 600000 && /429|kota|quota/i.test(o.result || '')).length; return q >= 2 ? 1 : Math.max(1, Math.min(5, Number(opt('gorevParalel')) || 3)); };
  async function tick() {
    if (ticking) { again = true; return; } if (stopped() || guest() || opt('gorevOn') === '0') return; ticking = true; again = false;
    try {
      const L = load().filter(g => g.durum === 'calisiyor');
      const cand = []; for (const g of L) for (const n of g.nodes) if (ready(n, g) && !active.has(g.id + n.id)) { n.hazir ||= Date.now(); cand.push([score(n, g), g, n]); }
      cand.sort((a, b) => b[0] - a[0]);
      const slots = Math.max(0, maxPar() - active.size);
      for (const [, g, n] of cand.slice(0, slots)) { const k = g.id + n.id; active.add(k); runNode(g, n).finally(() => { active.delete(k); setTimeout(tick, 30); }); }
      for (const g of L) if (!g.nodes.some(n => ['bekliyor', 'calisiyor', 'onay'].includes(n.durum)) && ![...active].some(k => k.startsWith(g.id))) { g.durum = 'denetim'; persist(g); await finish(g).catch(e => close(g, 'takildi', e.message)); }
    } finally { ticking = false; if (again) setTimeout(() => tick().catch(() => {}), 20); }
  }
  // dinamik öncelik değişince ya da yeni düğüm hazır olunca hemen; yoksa 15 sn’de bir (arka sekmede tarayıcı yavaşlatabilir)
  setInterval(() => tick().catch(() => {}), 15000);
  // 16: açılışta kaldığı yerden — “çalışıyor/onay” kalan düğümler yeniden sıraya
  function recover() { const L = load(); let n = 0; for (const g of L) for (const x of g.nodes) if (x.durum === 'calisiyor') { x.durum = 'bekliyor'; x.not = 'kesintiden sonra kaldığı yerden'; n++; } for (const g2 of L) if (g2.nodes.some(x => x.durum === 'onay')) { delete g2.kart; setTimeout(() => requestApproval(g2), 1500); } if (n) { save(L); note(`↻ Görev ağı: kesintiye uğrayan ${n} görev kaldığı yerden sürüyor.`); } setTimeout(() => tick().catch(() => {}), 2000); return n; }
  // 20: takılan hedefleri günde bir yeniden dene; 7 gün ilerleme yoksa kapat
  setInterval(() => { const L = load(); let ch = 0; for (const g of L) if (g.durum === 'takildi' && !g.vazgec && !g.nodes.some(n => n.durum === 'iptal')) { /* Beyhan’ın reddettiği adımı olan hedef her gün yeniden sorulmaz */ if (Date.now() - (g.bit || 0) > 7 * DAY) { g.vazgec = true; log(g, '7 gün ilerleme yok — takip bırakıldı'); ch++; } else if (Date.now() - (g.retry || g.bit || 0) > DAY) { g.retry = Date.now(); g.durum = 'calisiyor'; g.nodes.filter(n => ['basarisiz', 'engellendi'].includes(n.durum)).forEach(n => { n.durum = 'bekliyor'; n.deneme = 0; }); log(g, 'günlük takip: takılan görevler yeniden deneniyor'); ch++; } } if (ch) { save(L); tick().catch(() => {}); } }, 30 * 60000);

  /* ---------- kullanıcı arayüzü ---------- */
  async function start(hedef, { oncelik = 3, sonTarih = null } = {}) {
    if (stopped()) throw Error('Acil durdurma açık — “acil durdurmayı kaldır” de.');
    hedef = String(hedef || '').trim(); if (hedef.length < 6) throw Error('Hedefi biraz daha açık yaz.');
    const P = await plan(hedef);
    const g = { id: 'h' + Date.now().toString(36), hedef, oncelik: Math.max(1, Math.min(5, oncelik)), sonTarih, bitis: P.bitis, nodes: P.nodes, durum: 'calisiyor', t: Date.now(), upd: Date.now(), log: [] };
    log(g, `plan: ${g.nodes.length} görev, ${g.nodes.filter(n => !n.bagimli.length).length} tanesi hemen paralel başlayabilir`);
    g.nodes.filter(n => n.tur === 'arac' && needsApproval(n.arac)).forEach(n => { n.durum = 'onay'; }); persist(g); // dışa dönük adımlar için onay EN BAŞTA, bir kez
    const b = show(`🕸 GÖREV AĞI kuruldu: ${hedef}\n${view(g)}\nBitiş ölçütü: ${g.bitis || '—'}\nArka planda çalışıyorum; bağımsız işler paralel, bağımlılar sırayla. “görevlerim” ile izle.`); try { b.el.append(graph(g)); } catch {}
    requestApproval(g);
    setTimeout(() => tick().catch(() => {}), 50);
    return `Görev ağı başladı (${g.nodes.length} görev).`;
  }
  function view(g) { return g.nodes.map(n => `${ST[n.durum] || '·'} ${n.id} ${n.ad}${n.bagimli.length ? ' ← ' + n.bagimli.join(',') : ''}${n.not ? ' · ' + n.not : ''}${n.durum === 'basarisiz' && n.hata ? ' · ' + n.hata : ''}`).join('\n'); }
  function graph(g) { // katmanlı ağ çizimi
    const lvl = {}; const L = id => lvl[id] ??= Math.max(0, ...(g.nodes.find(n => n.id === id)?.bagimli || []).map(d => L(d) + 1)); g.nodes.forEach(n => L(n.id));
    const cols = {}; g.nodes.forEach(n => (cols[lvl[n.id]] ||= []).push(n)); const C = Object.keys(cols).length, R = Math.max(...Object.values(cols).map(c => c.length));
    const W = Math.max(320, C * 150), H = Math.max(120, R * 56 + 20), pos = {};
    Object.entries(cols).forEach(([c, arr]) => arr.forEach((n, i) => pos[n.id] = [20 + c * 150, 20 + i * 56]));
    const col = { tamam: '#3ddc84', calisiyor: '#57d3ff', onay: '#ffd166', basarisiz: '#ff6b6b', engellendi: '#ff9f43', iptal: '#888', bekliyor: '#9fb3c8' };
    const esc = s => String(s).replace(/[<&>"]/g, c => ({ '<': '&lt;', '&': '&amp;', '>': '&gt;', '"': '&quot;' }[c]));
    const box = el('div', { class: 'gorev-graf', style: 'overflow-x:auto;margin-top:8px' });
    box.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" style="background:#071521;border-radius:10px">${g.nodes.flatMap(n => n.bagimli.filter(d => pos[d]).map(d => `<line x1="${pos[d][0] + 120}" y1="${pos[d][1] + 18}" x2="${pos[n.id][0]}" y2="${pos[n.id][1] + 18}" stroke="#57d3ff" stroke-opacity=".5"/>`)).join('')}${g.nodes.map(n => `<g><rect x="${pos[n.id][0]}" y="${pos[n.id][1]}" width="120" height="36" rx="8" fill="#0d2233" stroke="${col[n.durum] || '#9fb3c8'}"/><text x="${pos[n.id][0] + 8}" y="${pos[n.id][1] + 15}" font-size="10" fill="${col[n.durum]}">${esc(ST[n.durum] + ' ' + n.id)}</text><text x="${pos[n.id][0] + 8}" y="${pos[n.id][1] + 29}" font-size="10" fill="#e8f1ff">${esc(short(n.ad, 20))}</text></g>`).join('')}</svg>`;
    return box;
  }
  function list() {
    const L = load(); if (!L.length) return 'Görev ağı boş. “otonom görev: …” ile bir hedef ver.';
    const act = L.filter(g => ['calisiyor', 'denetim', 'takildi'].includes(g.durum) && !g.vazgec);
    return `🕸 GÖREV AĞI — ${act.length} aktif hedef · paralel ${maxPar()} · motor ${stopped() ? 'ACİL DURDURMADA' : opt('gorevOn') === '0' ? 'kapalı' : 'çalışıyor'}\n` + [...L.filter(g => ['calisiyor', 'denetim', 'takildi'].includes(g.durum) && !g.vazgec).reverse(), ...L.filter(g => !(['calisiyor', 'denetim', 'takildi'].includes(g.durum) && !g.vazgec)).reverse()].slice(0, 10).map(g => { const d = g.nodes.filter(n => n.durum === 'tamam').length; return `${g.durum === 'tamam' ? '✓' : g.durum === 'takildi' ? '⏸' : '⚙️'} [ö${g.oncelik}] ${short(g.hedef, 70)} — ${d}/${g.nodes.length}${g.sonTarih ? ' · son ' + new Date(g.sonTarih).toLocaleDateString('tr-TR') : ''}${g.durum === 'takildi' ? ' · ' + short(g.rapor, 60) : ''}`; }).join('\n');
  }
  const find = q => { const f = fold(q), L = load(); return L.slice().reverse().find(g => fold(g.hedef).includes(f) || g.id === q) || (f === 'son' || !f ? L.at(-1) : null); };
  function setPrio(q, p) { const L = load(), g = L.slice().reverse().find(x => fold(x.hedef).includes(fold(q))); if (!g) throw Error('Böyle bir hedef yok'); g.oncelik = Math.max(1, Math.min(5, p)); log(g, 'öncelik → ' + g.oncelik); save(L); setTimeout(() => tick().catch(() => {}), 10); return `⇅ “${short(g.hedef, 60)}” önceliği ${g.oncelik}/5 — sıradaki adımlar buna göre seçilecek.`; }
  function cancel(q) { const L = load(), g = L.slice().reverse().find(x => fold(x.hedef).includes(fold(q)) && x.durum !== 'tamam'); if (!g) throw Error('İptal edilecek hedef yok'); g.durum = 'iptal'; g.nodes.forEach(n => { if (['bekliyor', 'engellendi'].includes(n.durum)) n.durum = 'iptal'; }); log(g, 'Beyhan iptal etti'); save(L); return `⊘ “${short(g.hedef, 60)}” iptal edildi.`; }

  Object.assign(TOOLS, {
    gorev_agi: { d: 'gorev_agi|hedef|öncelik 1-5|son tarih YYYY-AA-GG (isteğe bağlı) — büyük hedefi bağımlılıklı görev ağına böler, paralel yürütür, başarısızda başka yol dener, kesintide kaldığı yerden sürer, hedef doğrulanana kadar takip eder', run: ([h = '', p, d]) => start(h, { oncelik: Number(p) || 3, sonTarih: d && !isNaN(Date.parse(d)) ? Date.parse(d) + 20 * 3600000 : null }) },
    gorevlerim: { d: 'gorevlerim — görev ağındaki hedefler, ilerleme, öncelik', run: () => list() },
    gorev_durumu: { d: 'gorev_durumu|hedef (boş: son) — bir hedefin ağ durumu (düğümler, bağımlılıklar, alternatif yollar)', run: ([q = '']) => { const g = find(q); if (!g) return 'Böyle bir hedef yok.'; const b = show(`🕸 ${g.hedef} — ${g.durum}\n${view(g)}\n${(g.log || []).slice(-5).map(x => '· ' + x.m).join('\n')}`); try { b.el.append(graph(g)); } catch {} return 'Görev ağı gösterildi.'; } },
    gorev_oncelik: { d: 'gorev_oncelik|hedef|1-5 — hedefin önceliğini değiştirir (dinamik)', run: ([q = '', p]) => setPrio(q, Number(p) || 3) },
    gorev_iptal: { d: 'gorev_iptal|hedef — hedefi durdurur', run: ([q = '']) => cancel(q) }
  });
  TOOL_GROUPS.push([/görev ağı|otonom görev|hedef(e|i)? (kadar|sonuna)|alt görev|paralel|bağımlı|öncelik|görevlerim|takip et/i, /^(gorev_agi|gorevlerim|gorev_durumu|gorev_oncelik|gorev_iptal)$/]);
  const _tp = toolsPrompt; toolsPrompt = () => _tp() + '\nGÖREV AĞI: birden çok adımlı, birbirine bağlı ya da günler sürebilecek bir hedef verilirse (ör. “kampanya hazırla”, “araştırıp rapor çıkar ve takvime işle”) → gorev_agi (bağımlılık + paralel + takip). Tek adımlık iş için kullanma.';
  const _lc = localCommand;
  localCommand = t0 => {
    const t = String(t0 || '').trim(), f = fold(t).replace(/[?!.]+$/, ''); let m;
    if (guest()) return _lc(t0);
    if ((m = t.match(/^(?:otonom görev|görev ağı|hedefe kadar takip et|sonuna kadar takip et|büyük görev)\s*(?:\(\s*(?:öncelik\s*)?(\d)\s*\))?\s*[:,]\s*(.{6,})$/i))) return later(() => start(m[2], { oncelik: +m[1] || 3 }), '🕸 Hedefi görev ağına bölüyorum (bağımlılıklar, paralel kollar, bitiş ölçütü)…');
    if (/^(gorevlerim|gorev agi|gorev agim|hedeflerimin durumu|otonom gorevler)$/.test(f)) return list();
    if ((m = t.match(/^(.+?)\s+(?:önceliğini|önceliği)\s+(\d)\s*(?:yap|olsun)?$/i)) && load().some(g => fold(g.hedef).includes(fold(m[1])))) { try { return setPrio(m[1], +m[2]); } catch (e) { return e.message; } }
    if ((m = t.match(/^(.+?)\s+(?:öne al|acil)$/i)) && load().some(g => fold(g.hedef).includes(fold(m[1])))) { try { return setPrio(m[1], 5); } catch (e) { return e.message; } }
    if ((m = t.match(/^görev iptal\s*[:,]\s*(.+)$/i))) { try { return cancel(m[1]); } catch (e) { return e.message; } }
    if ((m = t.match(/^görev durumu\s*[:,]?\s*(.*)$/i))) return TOOLS.gorev_durumu.run([m[1]]);
    return _lc(t0);
  };
  const box = $id('e29Box');
  if (box) { const s = el('select', { id: 'gorevParalel' }, ...[1, 2, 3, 4, 5].map(n => new Option(n + ' görev aynı anda' + (n === 3 ? ' (önerilen)' : ''), String(n)))); s.value = store.get('set.gorevParalel', '3'); s.onchange = () => store.set('set.gorevParalel', s.value); box.append(el('div', { class: 'field' }, el('label', { for: 'gorevParalel' }, 'Görev ağı paralelliği'), s));
    const y = el('select', { id: 'otonomYetki' }, new Option('İç kayıtları kendim yaparım; dışa dönük işe hedef başında tek onay (önerilen)', 'kayit'), new Option('+ akıllı ev kontrolü de sormadan', 'genis'), new Option('Her yazma işini hedef başında sor', 'sor')); y.value = store.get('set.otonomYetki', 'kayit'); y.onchange = () => store.set('set.otonomYetki', y.value); box.append(el('div', { class: 'field' }, el('label', { for: 'otonomYetki' }, 'Görev ağı yetki alanları'), y)); }
  recover();
  window.jarvisGorev = { needsApproval, requestApproval, keyOf, validate, plan, start, tick, score, ready, recover, list, view, setPrio, cancel, load, runNode, finish, maxPar, fill };
})();
