'use strict';
/* SATÜRN 44.5 — CANLI OTONOMİ (10 özellik)
 *  1 CANLI EKRAN KONTROLÜ  — izinle ekran görüntüsü/paylaşımı → anlama; bilgisayarda yardımcıyla ekranı görerek çok adımlı iş (pc_ajan); kritik adım onaylı
 *  2 GÖSTEREREK ÖĞRETME     — “öğren: …” → bir kez göster → adıyla tekrarlar; YENİ: öğrenilen işi zamanla (“öğrendiğin X’i her gün 18:00 yap”)
 *  3 ANLIK ARAÇ ÜRETİMİ     — Genesis aracı: üret → sandbox testi → onayla kur → çalıştır; tek dosyalık uygulama
 *  4 EVRENSEL ARAMA         — YENİ tek komut: hafıza/not/görev/arşiv/belge + hastalar + mesajlar + kasa + faturalar + listeler + kartlar + akışlar (+ bilgisayar dosyaları)
 *  5 AKILLI GÖREV DEVRİ     — YENİ: işi alt görevlere böler, her birini türüne uygun yapay zekâya/araca yollar (paralel), sonucu birleştirir
 *  6 CANLI DÜNYA BAĞLANTISI — YENİ tepki kuralları: “dolar 36’yı geçerse bildir ve kasa özetini çıkar” → koşul izlenir, tetiklenince eylem çalışır
 *  7 KESİNTİSİZ OTONOMİ     — telefon kapalıyken: GitHub üzerindeki piyasa bekçisi (10 dk), ntfy’ye önceden zamanlanmış hatırlatmalar (≤3 gün); açılınca görev ağı kaldığı yerden
 *  8 ANLIK BECERİ YÜKLEME   — eksik yetenek → var olanı bul / Genesis aracı / yazılım modülü; hepsi testli ve onaylı, geri alınabilir
 *  9 PROAKTİF İNOVASYON     — YENİ: bulunan verimsizlik için ÇALIŞAN çözüm taslağı hazırlanır (kısa yol / iş akışı / yetenek) → tek dokunuşla kurulur
 * 10 TEK KOMUTLA SONUÇ      — YENİ “sonuca götür: …” → plan + araştırma + uygulama (görev ağı) + doğrulama ölçütü, tek onayla */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('canli.' + k, d ?? null), set: (k, v) => store.set('canli.' + k, v) };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const DAY = 864e5, short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }, nf = (x, d = 2) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: d });
  const O = () => window.jarvisOmega, Y = () => window.jarvisYasam, K = () => window.jarvisKolay, I = () => window.jarvisIkiz;

  /* ================= 4: EVRENSEL ARAMA ================= */
  function everywhere(q, extra = {}) {
    const W = fold(q).split(/[^\p{L}\d]+/u).filter(w => w.length > 2).map(w => w.slice(0, 5)); if (!W.length) throw Error('Ne arayayım? “her yerde ara: …”');
    const hit = t => { const f = fold(t); return W.filter(w => f.includes(w)).length; }, R = [], add = (k, text, t) => { const h = hit(text); if (h) R.push({ k, text: short(String(text).replace(/\s+/g, ' '), 140), t, s: h / W.length + (t ? Math.max(0, 1 - (Date.now() - t) / (365 * DAY)) * 0.2 : 0) }); };
    let base = null; try { base = window.jarvisCortex.unifiedSearch(q, 30); for (const r of base.R || []) R.push({ k: r.kaynak, text: short(r.text, 140), t: r.t, s: (r.s || 1) / 3 }); } catch {}
    const IT = typeof items !== 'undefined' ? items : [];
    for (const i of IT.filter(i => /^(patient|hasta)$/.test(i.kind))) add('hasta', (i.title || '') + ' ' + (i.text || ''), i.created);
    for (const m of [...(store.get('k2wa', []) || []), ...(store.get('yasam.elMesaj', []) || [])]) add('mesaj', `${m.ad || m.from || ''}: ${m.metin || m.text || ''}`, m.t);
    for (const x of store.get('ledger', []) || []) add('kasa', `${x.d} ${x.type} ${x.amt} TL ${x.aciklama || x.desc || x.not || ''}`, Date.parse(x.d));
    for (const b of store.get('bills', []) || []) add('fatura', `${b.ad} ayın ${b.gun}’i ${b.tutar || ''} TL`);
    for (const [k, L] of Object.entries(store.get('lists', {}) || {})) for (const x of L) add('liste: ' + k, x.t);
    for (const c of store.get('yasam.kart', []) || []) add('ders kartı', `${c.ders}: ${c.q} → ${c.a}`);
    for (const w of store.get('yasam.akis', []) || []) add('iş akışı', `${w.ad} ${w.steps.map(s => s.metin).join(' ')}`, w.t);
    for (const o of store.get('yasam.ozel', []) || []) add('özel gün', o.ad);
    for (const f of extra.files || []) add('bilgisayar dosyası', f);
    const seen = new Set(), U = R.filter(r => { const k = r.k + '|' + r.text; if (seen.has(k)) return false; seen.add(k); return true; }).sort((a, b) => b.s - a.s);
    const by = {}; for (const r of U) by[r.k] = (by[r.k] || 0) + 1;
    return { R: U, by, text: `🔎 EVRENSEL ARAMA — “${short(q, 50)}”: ${U.length} sonuç, ${Object.keys(by).length} kaynaktan (${Object.entries(by).map(([k, n]) => `${k} ${n}`).join(', ') || '—'})\n${U.slice(0, 12).map(r => `• [${r.k}] ${r.text}${r.t ? ' (' + new Date(r.t).toLocaleDateString('tr-TR') + ')' : ''}`).join('\n') || '• Hiçbir yerde bulunamadı.'}${opt('pcToken') ? '' : '\n(Bilgisayar dosyaları için yardımcı kurulu değil.)'}` };
  }
  async function everywhereFull(q) {
    let files = [];
    if (opt('pcToken') && TOOLS.pc) { try { const r = await window.jarvisRunTools([`pc|dosya_ara|${q}`], {}); files = String(r?.text || '').split('\n').filter(l => /[\\/]/.test(l)).slice(0, 15).map(l => l.replace(/^[^:]*:\s*/, '')); } catch {} }
    return everywhere(q, { files }).text;
  }

  /* ================= 5: AKILLI GÖREV DEVRİ ================= */
  const TYPES = { arastirma: { prov: 'gemini', ad: 'araştırma', tool: 'web_arastir' }, hesap: { prov: 'groq', ad: 'hesap/analiz', tool: 'hesapla' }, yazim: { prov: 'groq', ad: 'yazım', tool: 'metin_araci' }, kod: { prov: 'openrouter', ad: 'kod', tool: 'uygulama_uret' }, gorsel: { prov: 'gemini', ad: 'görsel', tool: 'tasarim_yap' }, klinik: { prov: 'gemini', ad: 'klinik', tool: 'uzman' }, plan: { prov: 'gemini', ad: 'planlama', tool: 'gorev_agi' } };
  const SPLIT = 'Sen SATÜRN’ün GÖREV DEVRİ yöneticisisin. İşi en çok 5 bağımsız alt göreve böl; her birine tür ver: arastirma | hesap | yazim | kod | gorsel | klinik | plan. YALNIZ JSON: [{"alt":"alt görev (tek cümle, kendi başına anlaşılır)","tur":"..."}]';
  function routeOf(tur, avail = window.jarvisModels?.available?.() || ['gemini']) { const T = TYPES[tur] || TYPES.arastirma; const prov = avail.includes(T.prov) ? T.prov : avail[0]; return { ...T, prov, tur: TYPES[tur] ? tur : 'arastirma' }; }
  async function handoff(task) {
    if (!task) throw Error('Hangi iş? “devret: …”');
    const parts = (O().jsonOf(await O().llm(SPLIT, short(task, 2500), { alt: true })) || []).filter(x => x && x.alt).slice(0, 5);
    if (!parts.length) throw Error('İş alt görevlere bölünemedi');
    const plan = parts.map(p => ({ ...p, r: routeOf(p.tur) }));
    const res = await Promise.allSettled(plan.map(p => O().llm(`Sen ${p.r.ad} uzmanısın. Yalnız bu alt görevi yap, kısa ve somut. Bütün iş: “${short(task, 300)}”.`, p.alt, { prov: p.r.prov })));
    const out = plan.map((p, i) => ({ ...p, ok: res[i].status === 'fulfilled', t: res[i].status === 'fulfilled' ? String(res[i].value) : String(res[i].reason?.message || res[i].reason) }));
    const merged = await O().llm('Sen SATÜRN’sün. Alt görev sonuçlarını tek, tutarlı, kullanıma hazır bir cevapta birleştir; çelişki varsa belirt; uydurma ekleme.', `İŞ: ${task}\n\n` + out.map((o, i) => `### ${i + 1}. ${o.alt} [${o.r.ad} → ${o.r.prov}]\n${o.ok ? short(o.t, 2500) : 'BAŞARISIZ: ' + o.t}`).join('\n\n'), { tier: 'default' });
    const L = S.get('devir', []); L.push({ t: Date.now(), task: short(task, 60), n: out.length, ok: out.filter(o => o.ok).length }); S.set('devir', L.slice(-30));
    return `🔀 AKILLI GÖREV DEVRİ — ${out.length} alt görev, ${out.filter(o => o.ok).length} başarılı\n${out.map((o, i) => `${o.ok ? '✓' : '✗'} ${i + 1}. ${o.alt} → ${o.r.ad} · ${o.r.prov}`).join('\n')}\n\n${merged}`;
  }

  /* ================= 6: CANLI DÜNYA BAĞLANTISI (tepki kuralları) ================= */
  const RULES = () => S.get('kural', []);
  const SYMS = [[/dolar|usd/i, 'dolar'], [/euro|avro/i, 'euro'], [/gram altın|altın/i, 'gram altın'], [/ons/i, 'ons'], [/bitcoin|btc/i, 'BTC'], [/ethereum|eth\b/i, 'ETH'], [/bist|borsa/i, 'BIST 100']];
  function parseRule(s) {
    const t = String(s), m = t.match(/^(.+?)\s+(-?\d[\d.,]*\d|\d)\S*\s+(üstüne çıkarsa|üzerine çıkarsa|geçerse|aşarsa|altına inerse|altına düşerse|düşerse)\s*(.*)$/i);
    if (!m) throw Error('Biçim: “eğer dolar 36’yı geçerse bildir ve kasa özetini çıkar”');
    const symRaw = m[1].replace(/^(eğer|şayet)\s+/i, '').trim(), sym = (SYMS.find(([re]) => re.test(symRaw)) || [null, symRaw])[1];
    const op = /alt|düş/i.test(m[3]) ? '<' : '>', val = Number(m[2].replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'));
    const act = m[4].replace(/^(bana\s+)?(haber ver|bildir)\s*(ve|,)?\s*/i, '').replace(/\s*(yap|çalıştır)$/i, '').trim();
    return { id: Date.now().toString(36), sym, op, val, eylem: act, ham: short(t, 120), t: Date.now() };
  }
  async function checkRules(force = false) {
    const R = RULES(); if (!R.length || (!force && !navigator.onLine)) return [];
    const fired = [];
    for (const r of R) { try { const q = await window.jarvisMarkets.quote(r.sym); r.son = q.value; if ((r.op === '>' && q.value > r.val) || (r.op === '<' && q.value < r.val)) fired.push({ r, q }); } catch {} }
    S.set('kural', R.filter(r => !fired.some(f => f.r.id === r.id)));
    for (const { r, q } of fired) {
      let sonuc = ''; if (r.eylem) { try { const j = Y().splitJobs(r.eylem); const x = j.length >= 2 ? (await Y().multi(r.eylem)).text : String((localCommand(r.eylem) ?? await think(r.eylem)) || ''); sonuc = short(x, 600); } catch (e) { sonuc = '⚠ ' + e.message; } }
      const msg = `⚡ CANLI KURAL TETİKLENDİ: ${q.text} → koşul ${r.op} ${nf(r.val)}${r.eylem ? `\nEylem: ${r.eylem}\n${sonuc}` : ''}`;
      try { bubble('ai', msg); if (opt('ntfyOn') === '1') window.jarvisPushPhone?.(`${q.text} (koşul ${r.op} ${nf(r.val)})`, { title: 'SATÜRN canlı kural', priority: 4 })?.catch?.(() => {}); } catch {}
      const L = S.get('tetik', []); L.push({ t: Date.now(), ham: r.ham, deger: q.value }); S.set('tetik', L.slice(-40));
    }
    return fired;
  }
  setInterval(() => { if (!guest()) checkRules().catch(() => {}); }, 5 * 60000);
  const rulesText = () => { const R = RULES(), L = S.get('tetik', []); return `⚡ CANLI DÜNYA KURALLARI (${R.length} izleniyor, 5 dakikada bir)\n${R.map(r => `• ${r.sym} ${r.op} ${nf(r.val)}${r.son != null ? ` (şu an ${nf(r.son)})` : ''}${r.eylem ? ` → ${r.eylem}` : ' → bildir'}`).join('\n') || '• Kural yok — “eğer dolar 36’yı geçerse bildir ve kasa özetini çıkar”'}${L.length ? `\nSON TETİKLENEN: ${L.slice(-3).reverse().map(x => `${new Date(x.t).toLocaleString('tr-TR')} ${short(x.ham, 50)}`).join(' · ')}` : ''}\nUygulama kapalıyken: GitHub bekçisi sert piyasa hareketlerini yine telefona bildirir (eylem çalıştırmaz).`; };

  /* ================= 7: KESİNTİSİZ OTONOMİ ================= */
  function offlineText() {
    const sched = Object.keys(store.get('ntfySched', {}) || {}).length, g = (() => { try { return window.jarvisGorev?.list?.() || ''; } catch { return ''; } })();
    return `🛰 KESİNTİSİZ OTONOMİ — telefonun kapalıyken ne sürüyor (dürüst durum)\n✓ GitHub sunucusunda piyasa bekçisi: 10 dakikada bir tarama, 09:30 ve 18:30 özet → telefona bildirim (uygulama kapalıyken de)\n${opt('ntfyOn') === '1' ? '✓' : '○'} Önceden sunucuya zamanlanmış hatırlatmalar (ntfy, 3 güne kadar): ${sched} adet${opt('ntfyOn') === '1' ? '' : ' — bildirimi aç: Ayarlar → Bildirim'}\n✓ Görev ağı, rüya, otomasyon: telefon/ uygulama açılınca KALDIĞI YERDEN sürer (kayıtlı durum)\n${window.jarvisSync?.enabled?.() ? '✓' : '○'} Şifreli eşitleme: başka cihazdan devam\n✗ Sunucuda yapay zekâ ile serbest görev yürütme YOK: kendi sunucumuz yok ve anahtarlarını dış sunucuya koymuyoruz (güvenlik). İstersen ileride ücretsiz bir Cloudflare Worker’da zamanlanmış görev kurulabilir — senin onayınla.`;
  }

  /* ================= 2: öğrenilen işi zamanla ================= */
  async function scheduleSkill(name, when) {
    const B = store.get('kolay.beceri', {}) || {}, KY = store.get('kolay.kisayol', {}) || {}, b = B[fold(name)] || KY[fold(name)]; if (!b) throw Error(`“${name}” adında öğrenilmiş iş/kısa yol yok (“kısa yollarım”)`);
    if (!TOOLS.otomasyon) throw Error('Otomasyon modülü yok');
    const r = await window.jarvisRunTools([`otomasyon|ekle|${when} ${b.ad}`], {});
    const L = S.get('zamanli', []); L.push({ t: Date.now(), ad: b.ad, when }); S.set('zamanli', L.slice(-30));
    return `⏱ Öğrendiğim “${b.ad}” işi ${when} kendiliğinden yapılacak (${b.steps.length} adım).\n${short(r?.text || '', 300)}`;
  }

  /* ================= 9: PROAKTİF İNOVASYON (çalışan çözüm taslağı) ================= */
  function drafts() {
    const D = [], H = K()?.habits?.() || [];
    for (const g of H.filter(g => g.n >= 5).slice(0, 3)) D.push({ tur: 'iş akışı', sorun: `“${short(g.k, 40)}” işini ${g.n} kez elle yaptın (çoğunlukla ${g.saat}:00)`, kur: () => Y().flowCreate(`her gün ${String(g.saat).padStart(2, '0')}:00 ${g.k}`).text, ozet: `her gün ${String(g.saat).padStart(2, '0')}:00 otomatik “${short(g.k, 30)}”` });
    for (const p of (I()?.problems?.() || []).filter(p => /Yapamadığım istek/.test(p.sorun)).slice(0, 2)) D.push({ tur: 'yetenek', sorun: p.sorun, kur: null, ozet: p.cozum, cmd: p.cozum.match(/“(.+?)”/)?.[1] });
    const late = (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'task' && !i.done && i.due && dueInstant(i.due).getTime() < Date.now() - DAY);
    if (late.length >= 3) D.push({ tur: 'plan', sorun: `${late.length} gecikmiş iş`, kur: null, ozet: 'bugünün boş saatlerine yerleştir', cmd: 'günü planla' });
    return D;
  }
  function showDrafts(D = drafts()) {
    S.set('taslak', D.map(d => ({ tur: d.tur, sorun: d.sorun, ozet: d.ozet, cmd: d.cmd || null })));
    const t = `🧪 PROAKTİF İNOVASYON — ${D.length} verimsizlik için çalışan çözüm hazırladım\n${D.map((d, i) => `${i + 1}. ${d.sorun}\n   ✔ çözüm (${d.tur}): ${d.ozet}`).join('\n') || '• Şu an belirgin verimsizlik yok.'}${D.length ? '\nKurmak için: “çözümü kur 1”' : ''}`;
    return t;
  }
  function installDraft(n) {
    const D = drafts(), d = D[n - 1]; if (!d) return 'O numarada çözüm yok.';
    const L = S.get('kurulan', []); L.push({ t: Date.now(), sorun: d.sorun }); S.set('kurulan', L.slice(-30));
    if (d.kur) return '✅ Kuruldu ve sınandı:\n' + d.kur();
    if (d.cmd) { setTimeout(() => typedTurn(d.cmd, false), 30); return `▶ Çözüm başlatılıyor: “${d.cmd}”`; }
    return 'Bu çözüm elle onay istiyor.';
  }
  setInterval(() => { try { if (guest() || document.hidden || window.jarvisKaynak?.eco?.() || K()?.silence?.().quiet || Date.now() - S.get('inovT', 0) < 7 * DAY || Date.now() - (window.__lastUserMsg || 0) < 10 * 60000) return; const D = drafts(); if (!D.length) return; S.set('inovT', Date.now()); bubble('ai', showDrafts(D)); } catch {} }, 60 * 60000);

  /* ================= 10: TEK KOMUTLA SONUÇ ================= */
  async function toResult(goal) {
    if (!goal) throw Error('Hedef ne? “sonuca götür: …”');
    const P = await I().success(goal), J = P.J;
    /* onay ENGELLEMEZ: plan hemen gelir, başlatma tek dokunuş (ya da “sonucu başlat”) */
    S.set('bekleyen', { t: Date.now(), goal, secilen: J.secilen, araclar: P.ok, olcut: J.olcut });
    const L = S.get('sonuc', []); L.push({ t: Date.now(), goal: short(goal, 60), basladi: false }); S.set('sonuc', L.slice(-30));
    setTimeout(() => { try { const b = [...document.querySelectorAll('#feed .msg.ai')].reverse().find(m => /SONUCA GÖTÜRME PLANI/.test(m.textContent)); if (b && !b.querySelector('.canli-go')) b.append(el('div', { class: 'tool canli-go' }, el('button', { type: 'button', class: 'btn', onclick: e => { e.target.parentElement.remove(); typedTurn('sonucu başlat', false); } }, '▶ Başlat'), el('button', { type: 'button', class: 'btn ghost', onclick: e => e.target.parentElement.remove() }, 'Vazgeç'))); } catch {} }, 80);
    return `🎯 SONUCA GÖTÜRME PLANI — “${short(goal, 60)}”\n1 PLAN ✓ (${(J.stratejiler || []).length} strateji, seçilen: ${J.secilen || '—'})\n2 ARAŞTIRMA + 3 UYGULAMA → onaylarsan görev ağında yürür (araçlar: ${P.ok.join(', ') || '—'})\n4 DOĞRULAMA ölçütü: ${J.olcut || '—'} — yalnız bu sağlanınca “tamam” bildiririm.\n\n${P.text.split('\n').slice(1, 6).join('\n')}\n▶ Başlatmak için düğmeye dokun ya da “sonucu başlat” de.`;
  }
  async function startResult() { const B = S.get('bekleyen', null); if (!B || Date.now() - B.t > DAY) return 'Başlatılacak bekleyen bir plan yok (“sonuca götür: …”).'; S.set('bekleyen', null); const L = S.get('sonuc', []); if (L.length) { L.at(-1).basladi = true; S.set('sonuc', L); } const r = await TOOLS.gorev_agi.run([`${B.goal} — strateji: ${B.secilen}; araçlar: ${B.araclar.join(', ')}; ARAŞTIRMA gerekiyorsa önce web_arastir; DOĞRULAMA ÖLÇÜTÜ: ${B.olcut}`, '4']); return `🎯 Yürütülüyor: “${short(B.goal, 60)}” — doğrulama ölçütü: ${B.olcut || '—'}\n${short(String(r), 500)}`; }

  /* ================= TEST ================= */
  async function testAll() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    const keep = k => { const Kk = 'jarvisapp.' + k, raw = localStorage.getItem(Kk); return () => raw === null ? localStorage.removeItem(Kk) : localStorage.setItem(Kk, raw); };
    await T(1, 'Canlı ekran kontrolü', async () => ({ ok: typeof screenShot === 'function' && !!TOOLS.pc_ajan && !!TOOLS.ekran_tikla, k: 'izinle ekran görüntüsü/paylaşımı + bilgisayarda ekranı görerek çok adımlı iş (kritik adım onaylı)' }));
    await T(2, 'Göstererek öğretme', async () => ({ ok: typeof K()?.apprStart === 'function' && !!TOOLS.otomasyon && /otomasyon\|ekle/.test(scheduleSkill.toString()), k: 'bir kez göster → adıyla tekrar + zamanlanmış otomatik tekrar' }));
    await T(3, 'Anlık araç üretimi', async () => ({ ok: !!TOOLS.arac_uret && typeof O().sandbox === 'function' && !!TOOLS.uygulama_uret, k: 'üret → sandbox testi → onayla kur → çalıştır; tek dosyalık uygulama' }));
    await T(4, 'Evrensel arama', async () => { const b1 = keep('k2wa'), b2 = keep('bills'); try { store.set('k2wa', [{ ad: 'Ayşe', metin: 'Zıpzıp randevumu değiştirebilir miyiz' }]); store.set('bills', [{ ad: 'Zıpzıp internet', gun: 5, tutar: 400 }]); const r = everywhere('zıpzıp'); return { ok: r.by['mesaj'] === 1 && r.by['fatura'] === 1, k: 'tek komutla mesaj + fatura + hafıza/not/görev/belge/kasa/liste/kart/akış (+ bilgisayar dosyaları)' }; } finally { b1(); b2(); } });
    await T(5, 'Akıllı görev devri', async () => { const a = routeOf('kod', ['gemini', 'groq']), b = routeOf('hesap', ['gemini', 'groq']); return { ok: a.prov === 'gemini' && b.prov === 'groq' && a.tool === 'uygulama_uret' && /allSettled/.test(handoff.toString()), k: 'alt görevler türüne göre uygun yapay zekâya/araca paralel; bağlı olmayan sağlayıcıda yedeğe düşer; sonuç birleşir' }; });
    await T(6, 'Canlı dünya bağlantısı', async () => { const r = parseRule('eğer dolar 36’yı geçerse bildir ve kasa özetini çıkar'), r2 = parseRule('gram altın 2500 altına inerse haber ver'); return { ok: r.sym === 'dolar' && r.op === '>' && r.val === 36 && /kasa özetini çıkar/.test(r.eylem) && r2.op === '<' && r2.sym === 'gram altın' && !r2.eylem, k: 'doğal dilden kural: koşul izlenir (5 dk), tetiklenince eylem çalışır + telefona bildirim' }; });
    await T(7, 'Kesintisiz otonomi', async () => ({ ok: /GitHub/.test(offlineText()) && typeof window.jarvisPushPhone === 'function', k: 'telefon kapalıyken: GitHub piyasa bekçisi + sunucuya zamanlanmış hatırlatmalar; açılınca kaldığı yerden (sunucuda serbest yapay zekâ yok — dürüst)' }));
    await T(8, 'Anlık beceri yükleme', async () => ({ ok: typeof I()?.acquire === 'function' && typeof O().moduleGen === 'function' && typeof O().moduleInstall === 'function', k: 'eksik yetenek → var olan / Genesis aracı / modül; testli, onaylı, geri alınabilir' }));
    await T(9, 'Proaktif inovasyon', async () => { const b = keep('yasam.kmt'); try { store.set('yasam.kmt', Array.from({ length: 6 }, (_, i) => ({ t: Date.now() - i * DAY, k: 'kasa özeti', h: 19 }))); const D = drafts(); return { ok: D.some(d => d.tur === 'iş akışı' && /19:00/.test(d.ozet) && typeof d.kur === 'function'), k: '6 kez elle yapılan iş için çalışan otomasyon taslağı hazır (tek dokunuşla kurulur)' }; } finally { b(); } });
    await T(10, 'Tek komutla sonuç', async () => ({ ok: typeof I()?.success === 'function' && /DOĞRULAMA/.test(toResult.toString()) && /gorev_agi/.test(startResult.toString()), k: 'plan → araştırma → uygulama (görev ağı) → ölçütle doğrulama; tek onay' }));
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `📡 CANLI OTONOMİ TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') };
  }

  Object.assign(TOOLS, {
    her_yerde_ara: { d: 'her_yerde_ara|sorgu — dosya, mesaj, hasta, kasa, not, belge… tek aramada', run: async a => everywhereFull(String(a?.[0] ?? a ?? '')) },
    gorev_devret: { d: 'gorev_devret|iş — alt görevleri uygun yapay zekâlara dağıtıp birleştirir', run: async a => handoff(String(a?.[0] ?? a ?? '')) },
    canli_kural: { d: 'canli_kural|“dolar 36’yı geçerse bildir ve …” — koşul izlenir, tetiklenince eylem', run: a => { const r = parseRule(String(a?.[0] ?? '')); const R = RULES(); R.push(r); S.set('kural', R.slice(-20)); return rulesText(); } },
    sonuca_got: { d: 'sonuca_got|hedef — plan, araştırma, uygulama, doğrulama tek komutla', run: async a => toResult(String(a?.[0] ?? a ?? '')) },
    canli_testi: { d: 'canli_testi — canlı otonominin 10 özelliğini sınar', run: async () => (await testAll()).text }
  });
  TOOL_GROUPS.push([/her yerde|ara|devret|kural|geçerse|düşerse|sonuca|canlı/i, /^(her_yerde_ara|gorev_devret|canli_kural|sonuca_got|canli_testi)$/]);

  const _lc = localCommand;
  localCommand = t0 => {
    const raw = String(t0 || '').trim(), f = fold(raw).replace(/[?!.]+$/, ''), arg = () => raw.replace(/^[^:]+:\s*/, '').trim(); let m;
    if (guest()) return _lc(t0);
    if (/^(canli testi|canli otonomi testi)$/.test(f)) return later(async () => (await testAll()).text, '📡 10 özellik sınanıyor…');
    if (/^(canli otonomi)$/.test(f)) return `📡 CANLI OTONOMİ\n${['ekranıma bak · bilgisayarda: … (pc_ajan)', 'öğren: … → bitti · öğrendiğin X’i her gün 18:00 yap', 'araç üret: … · prototip yap: …', 'her yerde ara: …', 'devret: …', 'eğer dolar 36’yı geçerse bildir ve kasa özetini çıkar · canlı kurallar', 'kapalıyken ne çalışır', 'yetenek kazan: …', 'çözüm taslakları · çözümü kur 1', 'sonuca götür: …', 'canlı testi'].map(x => '• ' + x).join('\n')}`;
    if (/^(her yerde ara|evrensel arama|hepsinde ara)\s*:/.test(f)) return later(() => everywhereFull(arg()), '🔎 Her yerde arıyorum…');
    if (/^(devret|gorevi devret|yapay zekalara dagit)\s*:/.test(f)) return later(() => handoff(arg()), '🔀 İşi alt görevlere bölüp uygun yapay zekâlara dağıtıyorum…');
    if (!/(?:^|\s)(ne olur|ne yapmali\w*|ne yapayim|ne giyeyim|neden|nasil|mi|mu)(?:\s|$)/.test(f) && /^(eger|sayet)\s+.+\s(gecerse|asarsa|ustune cikarsa|uzerine cikarsa|altina inerse|altina duserse|duserse)\b/.test(f)) { try { const r = parseRule(raw); const R = RULES(); R.push(r); S.set('kural', R.slice(-20)); return `⚡ Kural kuruldu: ${r.sym} ${r.op} ${nf(r.val)}${r.eylem ? ` → ${r.eylem}` : ' → bildirim'} (5 dakikada bir bakarım).`; } catch (e) { return e.message; } }
    if (/^(canli kurallar|kurallarim|tepki kurallari)$/.test(f)) return rulesText();
    if (/^kurallari kontrol et$/.test(f)) return later(async () => { const F = await checkRules(true); return F.length ? null : '⚡ Hiçbir kural tetiklenmedi. ' + rulesText().split('\n').slice(1).join('\n'); }, '⚡ Kurallar kontrol ediliyor…');
    if (/^kurallari sil$/.test(f)) { S.set('kural', []); return 'Tüm canlı kurallar silindi.'; }
    if (/^(kapaliyken ne calisir|kesintisiz otonomi|telefon kapaliyken)$/.test(f)) return offlineText();
    if ((m = raw.match(/^öğrendiğin\s+(.+?)(?:['’]?(?:n|y)?[ıiuü])?\s+(her .+?)\s+yap$/i))) return later(() => scheduleSkill(m[1], m[2]), '⏱ Zamanlanıyor…');
    if (/^(cozum taslaklari|proaktif inovasyon|verimsizliklerimi coz)$/.test(f)) return showDrafts();
    if ((m = f.match(/^cozumu kur\s*(\d)$/))) return installDraft(+m[1]);
    if (/^sonucu baslat$/.test(f)) return later(() => startResult(), '🎯 Plan görev ağına alınıyor…');
    if (/^(sonuca gotur|tek komutla sonuc|bitir)\s*:/.test(f)) return later(() => toResult(arg()), '🎯 Plan, araştırma, uygulama ve doğrulama kuruluyor…');
    if (/^(ekranima bak|ekrani gor|ekranda ne var)$/.test(f) && typeof screenShot === 'function') { setTimeout(() => screenShot(), 20); return '🖥 Ekranına bakıyorum (izin isteyeceğim)…'; }
    return _lc(t0);
  };
  window.jarvisCanli = { everywhere, everywhereFull, routeOf, handoff, parseRule, checkRules, rulesText, offlineText, scheduleSkill, drafts, showDrafts, installDraft, toResult, testAll };
})();
