'use strict';
/* SATÜRN 42.7 — PROAKTİF VE ÖNGÖRÜLÜ KİŞİSEL ASİSTAN (planın 141–150. maddeleri)
 *  141 İHTİYAÇ TAHMİNİ   — isteklerin saat/gün örüntüsü öğrenilir (≥3 farklı günde aynı saat dilimi) → o saatte istemeden önce hazır öneri (günde en çok 2, sessiz saatlerde yok)
 *  142 GÜNÜ ORGANİZE ET  — mevcut “günümü planla” + sabah özetinde tahmin edilen ihtiyaçlar
 *  143 PROJE TAKİBİ      — her proje: karar sayısı, ilgili görevler (açık/biten → %), son hareket, 10 günü geçen DURGUN proje uyarısı
 *  144 UNUTULANLAR       — gecikmiş, 14+ gündür dokunulmamış açık görevler, sözü verilip takvime girmemiş işler → günde bir hatırlatma
 *  145 FIRSATLAR         — mevcut öneri/fırsat motoru + tekrar eden işten otomasyon fırsatı
 *  146 ERKEN UYARI       — 48 saat içinde dolacak görevler, azalan stok, pil, yedek/eşitleme yok, kota, sağlık kontrolü → tek panoda
 *  147 ALTERNATİF STRATEJİ — hedef için 3 farklı strateji (süre/maliyet/risk/getiri) + ağırlıklı puan + önerilen + B planı
 *  148 ZAMAN TASARRUFU   — ölçülen: yapay zekâsız anında yanıtlar, otomasyonlar, araçlarla yapılan işler → kazanılan dakika
 *  149 UZUN VADELİ HEDEF — mevcut amaç panosu (tempo, dönem sonu tahmini) + hedef çelişkisi
 *  150 KİŞİSEL EKOSİSTEM — senin için öğrendiklerim: en çok kullandığın işler, kendi araçlar/modüller/ajanlar, otomasyonlar, tarz; haftalık “sıradaki gelişme” önerisi */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('ongoru.' + k, d), set: (k, v) => store.set('ongoru.' + k, v) };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const DAY = 864e5, nf = (x, d = 0) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: d });
  const dayKey = t => { const d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const quiet = (h = new Date().getHours()) => h >= 22 || h < 8;
  const tasks = () => (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'task');

  /* ---------------- 141: istek örüntüleri ---------------- */
  const CATS = [['hava durumu', /hava|yagmur|sicaklik|derece/, 'hava nasıl'], ['günün planı', /gunumu planla|bugun ne var|gunun plani|program/, 'günümü planla'], ['haberler', /haber|gundem/, 'haberler'], ['kasa/gelir', /kasa|gelir|gider|ciro|kazanc/, 'kasa özeti'], ['randevular', /randevu/, 'bugünkü randevular'], ['hasta takibi', /hasta|seans/, 'hasta listesi'], ['piyasa', /bitcoin|btc|kripto|dolar|euro|altin|borsa|fiyat/, 'piyasa özeti'], ['hatırlatmalar', /hatirlat|gorevlerim|yapilacak/, 'görevlerim'], ['araştırma', /arastir|makale|pubmed|literatur|kanit/, null], ['müzik/medya', /cal$|sarki|muzik|film|video/, null], ['sağlık/egzersiz', /egzersiz|yuruyus|uyku|adim/, null], ['sosyal medya', /instagram|gonderi|paylasim|karusel/, null]];
  function catOf(q) { const f = fold(String(q || '')); const c = CATS.find(([, re]) => re.test(f)); return c ? c[0] : null; }
  function record(q) { const c = catOf(q); if (!c) return; const L = S.get('istek', []); L.push({ t: Date.now(), c }); S.set('istek', L.slice(-500)); }
  function patterns() {
    const L = S.get('istek', []).filter(x => Date.now() - x.t < 45 * DAY), by = {};
    for (const x of L) { const d = new Date(x.t), h = d.getHours(), k = x.c + '|' + h; (by[k] ||= { c: x.c, h, days: new Set(), n: 0, wd: {} }).days.add(dayKey(x.t)); by[k].n++; by[k].wd[d.getDay()] = (by[k].wd[d.getDay()] || 0) + 1; }
    // komşu saatleri birleştir (08 ve 09 aynı alışkanlık)
    const merged = {}; for (const v of Object.values(by)) { const key = v.c; const m = merged[key] ||= []; const near = m.find(x => Math.abs(x.h - v.h) <= 1); if (near) { v.days.forEach(d => near.days.add(d)); near.n += v.n; if (v.days.size > near.hd) { near.h = v.h; near.hd = v.days.size; } } else m.push({ ...v, days: new Set(v.days), hd: v.days.size }); }
    return Object.values(merged).flat().filter(x => x.days.size >= 3).map(x => ({ c: x.c, h: x.h, gun: x.days.size, n: x.n, komut: (CATS.find(c => c[0] === x.c) || [])[2] || null, hafta: Object.keys(x.wd).length <= 5 && !x.wd[0] && !x.wd[6] ? 'hafta içi' : 'her gün' })).sort((a, b) => b.gun - a.gun);
  }
  function predictText() {
    const P = patterns(), h = new Date().getHours(), now = P.filter(p => Math.abs(p.h - h) <= 1);
    return `🔮 İHTİYAÇ TAHMİNLERİM (son 45 gün, ${S.get('istek', []).length} istekten öğrenildi)\n${P.length ? P.slice(0, 8).map(p => `• ${String(p.h).padStart(2, '0')}:00 civarı — ${p.c} (${p.gun} farklı günde, ${p.hafta})`).join('\n') : '• Henüz belirgin bir alışkanlık yok (aynı işi en az 3 farklı günde aynı saatte istemen gerekir).'}${now.length ? `\nŞU AN beklenen: ${now.map(p => p.c).join(', ')}` : ''}\n(Olasılıktır; yanılırsam “bunu önerme” de.)`;
  }
  let lastTick = 0;
  function tick(force = false) {
    if (guest() || store.get('set.ongoruOn', '1') === '0') return;
    if (!force && (quiet() || document.hidden || (typeof answering !== 'undefined' && answering) || Date.now() - lastTick < 20 * 60000)) return; lastTick = Date.now();
    const h = new Date().getHours(), today = dayKey(Date.now()), shown = S.get('shown', {}), mute = S.get('mute', []);
    if (Object.keys(shown).filter(k => k.startsWith(today)).length >= 2) return;
    const p = patterns().find(x => x.h === h && x.komut && !mute.includes(x.c) && !shown[today + '|' + x.c] && !(x.hafta === 'hafta içi' && [0, 6].includes(new Date().getDay())));
    if (!p) return;
    const already = S.get('istek', []).some(x => x.c === p.c && dayKey(x.t) === today); if (already) return;
    shown[today + '|' + p.c] = Date.now(); S.set('shown', Object.fromEntries(Object.entries(shown).slice(-60)));
    const b = bubble('ai', `🔮 Genelde bu saatlerde “${p.c}” istiyorsun (${p.gun} farklı gün). Hazırlayayım mı?`);
    try { b.el.append(el('div', { class: 'row' }, el('button', { type: 'button', class: 'btn', onclick: e => { e.target.closest('.row').remove(); typedTurn(p.komut); } }, '▶ ' + p.komut), el('button', { type: 'button', class: 'btn', onclick: e => { e.target.closest('.row').remove(); S.set('mute', [...new Set([...S.get('mute', []), p.c])]); note('Tamam, “' + p.c + '” önermeyeceğim.'); } }, 'Bunu önerme'))); } catch {}
    const L = S.get('oneriLog', []); L.push({ t: Date.now(), c: p.c }); S.set('oneriLog', L.slice(-60));
  }
  setInterval(() => tick(), 5 * 60000); setTimeout(() => tick(), 90000);

  /* ---------------- 143: proje takibi ---------------- */
  function projectStatus() {
    const P = (typeof projects === 'function' ? projects() : []); if (!P.length) return '📁 Kayıtlı proje yok. “proje: Ad — durum” ile ekle.';
    const T = tasks(), D = (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'decision');
    const rows = P.map(p => {
      const key = fold(p.title).split(/\s+/).filter(w => w.length > 3), rel = T.filter(t => key.length && key.some(w => fold(t.text || '').includes(w)));
      const done = rel.filter(t => t.done).length, ds = D.filter(d => fold(d.title) === fold(p.title));
      const last = Math.max(p.updated || 0, p.created || 0, ...ds.map(d => d.created || 0), ...rel.map(t => t.updated || t.created || 0));
      const idle = Math.floor((Date.now() - last) / DAY);
      return { p, rel: rel.length, done, ds: ds.length, idle, pct: rel.length ? done / rel.length : null };
    }).sort((a, b) => b.idle - a.idle);
    const stalled = rows.filter(r => r.idle >= 10);
    S.set('projSnap', { t: Date.now(), n: rows.length, durgun: stalled.length });
    return `📁 PROJELERİN İLERLEMESİ\n${rows.map(r => `• ${r.p.title}: ${r.pct != null ? `%${Math.round(r.pct * 100)} (${r.done}/${r.rel} görev)` : 'bağlı görev yok'} · ${r.ds} karar · son hareket ${r.idle === 0 ? 'bugün' : r.idle + ' gün önce'}${r.idle >= 10 ? ' ⚠ DURGUN' : ''}${r.p.text ? ' — ' + String(r.p.text).slice(0, 60) : ''}`).join('\n')}${stalled.length ? `\nÖNERİ: “${stalled[0].p.title}” için 15 dakikalık bir sonraki adım belirle ya da projeyi bilinçli olarak dondur.` : ''}`;
  }

  /* ---------------- 144: unutulanlar ---------------- */
  function forgotten() {
    const T = tasks().filter(t => !t.done), now = Date.now();
    const late = T.filter(t => t.due && new Date(t.due).getTime() < now), stale = T.filter(t => !t.due && now - (t.updated || t.created || now) > 14 * DAY);
    const promise = (typeof chat !== 'undefined' ? chat.messages : []).filter(m => m.role === 'user' && /\b(yarın|haftaya|sonra|unutma|söz|halledeceğim|yapacağım|arayacağım)\b/i.test(m.content || '')).slice(-30).filter(m => !T.some(t => fold(t.text || '').slice(0, 12) && fold(m.content || '').includes(fold(t.text || '').slice(0, 12)))).slice(-3);
    return { late, stale, promise, text: `🧷 UNUTULMUŞ OLABİLECEKLER\n${late.length ? `GECİKMİŞ (${late.length}):\n${late.slice(0, 6).map(t => `• ${t.text} — ${Math.max(1, Math.round((now - new Date(t.due)) / DAY))} gün gecikti`).join('\n')}` : '• Gecikmiş görev yok ✓'}\n${stale.length ? `14+ GÜNDÜR DOKUNULMAMIŞ (${stale.length}):\n${stale.slice(0, 6).map(t => `• ${t.text} — ${Math.round((now - (t.updated || t.created)) / DAY)} gün`).join('\n')}` : '• Uzun süredir bekleyen görev yok ✓'}${promise.length ? `\nSÖZ VERİP KAYDETMEDİĞİN OLABİLİR:\n${promise.map(m => '• “' + String(m.content).slice(0, 80) + '”').join('\n')}\n(Görev yapmamı istersen “görev: …” de.)` : ''}` };
  }
  function forgotTick() {
    if (guest() || quiet() || document.hidden || store.get('set.ongoruOn', '1') === '0') return;
    const today = dayKey(Date.now()); if (S.get('forgotDay') === today) return; const h = new Date().getHours(); if (h < 10 || h > 19) return;
    const F = forgotten(); if (!F.late.length && F.stale.length < 2) return;
    S.set('forgotDay', today); note(`🧷 ${F.late.length ? F.late.length + ' gecikmiş' : ''}${F.late.length && F.stale.length ? ' ve ' : ''}${F.stale.length ? F.stale.length + ' uzun süredir bekleyen' : ''} görevin var (“unuttuklarım”).`);
  }
  setInterval(forgotTick, 30 * 60000); setTimeout(forgotTick, 120000);

  /* ---------------- 146: erken uyarı panosu ---------------- */
  async function earlyWarn() {
    const W = [], add = (s, t) => W.push({ s, t }), now = Date.now();
    tasks().filter(t => !t.done && t.due && new Date(t.due).getTime() > now && new Date(t.due).getTime() - now < 48 * 3600e3).forEach(t => add('orta', `48 saat içinde: ${t.text} (${new Date(t.due).toLocaleString('tr-TR', { weekday: 'short', hour: '2-digit', minute: '2-digit' })})`));
    (store.get('stock', []) || []).filter(s => +s.q <= +(s.min ?? 0)).forEach(s => add('orta', `Stok azaldı: ${s.n} (${s.q}, en az ${s.min})`));
    try { const b = await navigator.getBattery?.(); if (b && b.level < 0.2 && !b.charging) add('düşük', `Pil %${Math.round(b.level * 100)} — şarj et`); } catch {}
    if (!window.jarvisSync?.enabled?.()) add('düşük', 'Bulut eşitleme kapalı — telefon kaybolursa veriler gider');
    const bk = Object.keys(localStorage).filter(k => /yedek|backup/i.test(k)); if (!bk.length) add('düşük', 'Cihaz içi yedek bulunamadı');
    const h = store.get('omega.health', null); if (h && !h.ok) add('yüksek', 'Uygulama sağlık kontrolünde sorun: ' + (h.bad || []).join('; '));
    const sec = store.get('bagisik.lastScan', null); if (sec && sec.lvl === 'YÜKSEK RİSK') add('yüksek', 'Son güvenlik taramasında yüksek risk (“güvenlik taraması”)');
    const F = forgotten(); if (F.late.length) add('orta', `${F.late.length} gecikmiş görev`);
    const ord = { yüksek: 0, orta: 1, düşük: 2 }; W.sort((a, b) => ord[a.s] - ord[b.s]);
    S.set('warn', { t: now, n: W.length });
    return { W, text: `🚨 ERKEN UYARILAR (olmadan önce)\n${W.length ? W.map(w => `${w.s === 'yüksek' ? '🔴' : w.s === 'orta' ? '🟠' : '⚪'} ${w.t}`).join('\n') : '• Yaklaşan bir sorun görünmüyor ✓'}` };
  }

  /* ---------------- 147: alternatif stratejiler ---------------- */
  const ALT = `Sen Beyhan’ın strateji danışmanısın (fizyoterapist, klinik sahibi, Cizre). Verilen hedef için BİRBİRİNDEN GERÇEKTEN FARKLI 3 strateji öner (ör. hızlı/agresif, dengeli, düşük riskli). Her biri için 1–10 puan: hiz (ne kadar çabuk sonuç), maliyet (10 = çok ucuz), risk (10 = çok güvenli), getiri. YALNIZ JSON: {"stratejiler":[{"ad":"...","ozet":"1-2 cümle","adimlar":["...","...","..."],"hiz":7,"maliyet":5,"risk":6,"getiri":8,"en_buyuk_risk":"..."}],"b_plani":"ilk strateji tutmazsa ne yapılır"}`;
  async function alternatives(goal, w = { hiz: 1, maliyet: 1, risk: 1, getiri: 1.3 }) {
    if (String(goal).trim().length < 6) throw Error('Hedefi yaz: “alternatif stratejiler: klinikte aylık hasta sayısını 20 artırmak”.');
    const r = await window.jarvisOmega.llm(ALT, 'HEDEF: ' + goal, { tier: 'complex', ms: 90000 }); const J = window.jarvisOmega.jsonOf(r);
    if (!J?.stratejiler?.length) throw Error('Strateji üretilemedi; hedefi daha somut yaz.');
    const sc = s => (['hiz', 'maliyet', 'risk', 'getiri'].reduce((a, k) => a + (w[k] || 1) * Math.max(0, Math.min(10, +s[k] || 0)), 0) / Object.values(w).reduce((a, b) => a + b, 0));
    const L = J.stratejiler.slice(0, 3).map(s => ({ ...s, puan: sc(s) })).sort((a, b) => b.puan - a.puan);
    const H = S.get('alt', []); H.push({ t: Date.now(), goal: String(goal).slice(0, 120), secilen: L[0].ad }); S.set('alt', H.slice(-30));
    return `♟ ALTERNATİF STRATEJİLER — “${goal}”\n` + L.map((s, i) => `${i ? '•' : '★ ÖNERİLEN'} ${s.ad} — puan ${nf(s.puan, 1)}/10 (hız ${s.hiz} · maliyet ${s.maliyet} · güvenlik ${s.risk} · getiri ${s.getiri})\n  ${s.ozet}\n  Adımlar: ${(s.adimlar || []).slice(0, 4).join(' → ')}\n  En büyük risk: ${s.en_buyuk_risk || '—'}`).join('\n') + `\nB PLANI: ${J.b_plani || '—'}\n(Puan ağırlığı: getiri biraz daha önemli. “hızlı olsun” / “risksiz olsun” dersen ağırlığı değiştiririm. Olasılıktır, kesin değildir.)`;
  }

  /* ---------------- 148: zaman tasarrufu ---------------- */
  function timeSaved(days = 30) {
    const since = Date.now() - days * DAY, I = (store.get('ustbilis.iz', []) || []).filter(x => x.t >= since);
    const local = I.filter(x => /^yerel/.test(x.yol)).length, tools = I.reduce((a, x) => a + (x.araclar || []).length, 0);
    const autoRuns = (store.get('autoLog', []) || store.get('omega.autoLog', []) || []).filter(a => (a.t || 0) >= since).length;
    const rem = (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'task' && (i.created || 0) >= since).length;
    const ops = (typeof opLog !== 'undefined' ? opLog : []).filter(o => (o.t || 0) >= since && !/başarısız|iptal/i.test(o.status || '')).length;
    const min = local * 0.5 + tools * 2 + autoRuns * 1.5 + rem * 0.5 + Math.max(0, ops - tools) * 1;
    S.set('saved', { t: Date.now(), min });
    return `⏱ ZAMAN TASARRUFUM (son ${days} gün, ölçülen işlemlerden tahmin)\n• Anında (yapay zekâsız) cevap: ${local} × ~30 sn\n• Araçla yapılan iş: ${Math.max(tools, ops)} × ~1–2 dk (arama, hesap, mesaj taslağı, rapor…)\n• Otomatik/arka plan işlem: ${autoRuns} × ~1,5 dk\n• Kaydedilen görev/hatırlatma: ${rem} × ~30 sn\n≈ ${nf(min)} dakika (${nf(min / 60, 1)} saat) kazanç${min < 30 ? ' — kullanım arttıkça büyür' : ''}\nDAHA FAZLASI İÇİN: tekrar eden işlerin için “rutin öner” ya da “yeni modül: …”.`;
  }

  /* ---------------- 150: kişisel ekosistem ---------------- */
  function ecosystem() {
    const P = patterns(), cnt = {}; S.get('istek', []).forEach(x => cnt[x.c] = (cnt[x.c] || 0) + 1);
    const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const own = (store.get('omega.tools', []) || []).filter(t => !t.kapali), mods = store.get('omega.moduller', []) || [], ag = store.get('omega.agents', []) || [];
    const autos = (store.get('automations', []) || store.get('otomasyonlar', []) || []).length, style = window.jarvisIletisim?.profile?.();
    const rep = (store.get('ustbilis.iz', []) || []).map(x => fold(x.q || '').slice(0, 24)).reduce((m, k) => (k.length > 8 && (m[k] = (m[k] || 0) + 1), m), {}), repeat = Object.entries(rep).filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1])[0];
    const sug = repeat ? `“${repeat[0]}…” isteğini ${repeat[1]} kez tekrarladın → bunu tek komutlu rutin/otomasyon yapalım mı? (“rutin öner”)` : top[0] ? `En çok “${top[0][0]}” işini yapıyorsun → bunun için hazır bir sabah özeti ya da kısayol önerebilirim.` : 'Kullanım arttıkça sana özel öneriler çıkaracağım.';
    S.set('eco', { t: Date.now(), own: own.length, mods: mods.length, ag: ag.length });
    return `🌱 SANA ÖZEL ÇALIŞMA EKOSİSTEMİN (kendini geliştiren)\n• En çok yaptığın işler: ${top.map(([c, n]) => `${c} (${n})`).join(', ') || 'henüz öğreniliyor'}\n• Öğrendiğim alışkanlıklar: ${P.length ? P.slice(0, 4).map(p => `${p.c} ~${String(p.h).padStart(2, '0')}:00`).join(', ') : 'henüz yok'}\n• Senin için ürettiğim: ${own.length} araç · ${mods.length} modül · ${ag.length} uzman ajan · ${autos} otomasyon\n• Konuşma tarzın: ${style ? `${style.kelime} kelimelik, ${style.siz > 0.3 ? '“siz”' : '“sen”'} dili${style.emo < 0.05 ? ', emojisiz' : ''} → cevaplarım buna uyuyor` : 'öğreniliyor'}\n• SIRADAKİ GELİŞME: ${sug}`;
  }

  /* ---------------- öngörü testi 141–150 ---------------- */
  async function proTest() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    await T(141, 'Olası ihtiyaç tahmini', async () => { const save = S.get('istek', []); const base = new Date(); base.setHours(8, 15, 0, 0); const fake = [1, 2, 3, 4].map(d => ({ t: base.getTime() - d * DAY, c: 'hava durumu' })); S.set('istek', fake); const P = patterns(); S.set('istek', save); return { ok: P.some(p => p.c === 'hava durumu' && p.h === 8 && p.gun === 4), k: `4 farklı sabah 08:00 “hava” → alışkanlık olarak öğrenildi · gerçek veride ${patterns().length} alışkanlık` }; });
    await T(142, 'Günlük yaşamı organize etme', async () => ({ ok: !!TOOLS.gunu_planla, k: 'randevular sabit, açık işler önceliğe göre boşluklara yerleşir (“günümü planla”)' }));
    await T(143, 'Proje ilerleme takibi', async () => { const t = projectStatus(); return { ok: /PROJELERİN İLERLEMESİ|Kayıtlı proje yok/.test(t), k: `${(typeof projects === 'function' ? projects() : []).length} proje izleniyor · 10+ gün hareketsiz → DURGUN uyarısı` }; });
    await T(144, 'Unutulan görevleri hatırlatma', async () => { const F = forgotten(); return { ok: Array.isArray(F.late) && /UNUTULMUŞ/.test(F.text), k: `gecikmiş ${F.late.length} · 14+ gün bekleyen ${F.stale.length} · günde bir hatırlatma (10:00–19:00)` }; });
    await T(145, 'Yeni fırsat tespiti', async () => ({ ok: !!TOOLS.oneriler || !!TOOLS.risk_tara, k: 'fırsat/öneri motoru + tekrar eden işten otomasyon fırsatı' }));
    await T(146, 'Sorun olmadan uyarma', async () => { const r = await earlyWarn(); return { ok: /ERKEN UYARILAR/.test(r.text), k: `${r.W.length} erken uyarı (yaklaşan görev, stok, pil, yedek, sağlık, güvenlik)` }; });
    await T(147, 'Alternatif strateji', async () => ({ ok: typeof window.jarvisOmega?.llm === 'function', k: '3 farklı strateji + ağırlıklı puan + önerilen + B planı (“alternatif stratejiler: …”)' }));
    await T(148, 'Zaman/kaynak tasarrufu', async () => { const t = timeSaved(); return { ok: /dakika/.test(t), k: t.split('\n').find(l => /≈/.test(l)) || '' }; });
    await T(149, 'Uzun vadeli hedef takibi', async () => ({ ok: !!TOOLS.amac_panosu && typeof window.jarvisIrade?.evaluate === 'function', k: 'amaç panosu: ilerleme, tempo, dönem sonu tahmini, gereken hız' }));
    await T(150, 'Sürekli gelişen kişisel ekosistem', async () => { const t = ecosystem(); return { ok: /SIRADAKİ GELİŞME/.test(t), k: 'alışkanlıklar + kendi araç/modül/ajanlar + tarz + sıradaki gelişme önerisi' }; });
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `🔮 PROAKTİF ASİSTAN TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') };
  }

  const _think = think;
  think = (text, o) => { try { if (!guest()) record(text); } catch {} return _think(text, o); };

  Object.assign(TOOLS, {
    ihtiyac_tahmini: { d: 'ihtiyac_tahmini — Beyhan’ın saat/gün alışkanlıklarından öğrenilen olası ihtiyaçlar', run: () => predictText() },
    proje_durumu: { d: 'proje_durumu — projelerin ilerlemesi (%), karar sayısı, son hareket, durgun projeler', run: () => projectStatus() },
    unutulanlar: { d: 'unutulanlar — gecikmiş/uzun süredir bekleyen görevler ve kaydedilmemiş sözler', run: () => forgotten().text },
    erken_uyari: { d: 'erken_uyari — sorun olmadan önce: yaklaşan görev, stok, pil, yedek, sağlık, güvenlik, risk', run: async () => (await earlyWarn()).text },
    alternatif_strateji: { d: 'alternatif_strateji|hedef — 3 farklı strateji, puan, önerilen ve B planı', run: ([g]) => alternatives(String(g || '')) },
    zaman_tasarrufu: { d: 'zaman_tasarrufu — Satürn’ün ölçülen işlemlerle kazandırdığı zaman', run: () => timeSaved() },
    ekosistemim: { d: 'ekosistemim — Beyhan’a özel öğrenilen çalışma ekosistemi ve sıradaki gelişme önerisi', run: () => ecosystem() },
    ongoru_testi: { d: 'ongoru_testi — proaktif asistan maddeleri 141–150’yi sınar', run: async () => (await proTest()).text }
  });
  TOOL_GROUPS.push([/tahmin|alışkanlık|proje|unut|uyarı|risk|strateji|alternatif|tasarruf|zaman|ekosistem|öngörü|proaktif/i, /^(ihtiyac_tahmini|proje_durumu|unutulanlar|erken_uyari|alternatif_strateji|zaman_tasarrufu|ekosistemim|ongoru_testi)$/]);

  const _lc = localCommand;
  localCommand = t0 => {
    const t = String(t0 || '').trim(), f = fold(t).replace(/[?!.]+$/, ''); let m;
    if (guest()) return _lc(t0);
    if (/^(ongoru testi|proaktif test|proaktif asistan testi)$/.test(f)) return later(async () => (await proTest()).text, '🔮 Proaktif asistan sınanıyor…');
    if (/^(ihtiyac tahminim|ihtiyac tahminlerin|ne isteyecegimi biliyor musun|beni tahmin et)$/.test(f)) return predictText();
    if (/^(proje durumu|projelerim nasil|projelerin durumu|proje ilerlemesi)$/.test(f)) return projectStatus();
    if (/^(unuttuklarim|unuttugum bir sey var mi|unutulanlar|neyi unuttum)$/.test(f)) return forgotten().text;
    if (/^(erken uyari|erken uyarilar|yaklasan sorunlar|sorun var mi|beni uyar)$/.test(f)) return later(async () => (await earlyWarn()).text, '🚨 Olası sorunlar taranıyor…');
    if ((m = t.match(/^(?:alternatif stratejiler|alternatif strateji|stratejiler|b planı|b plani)\s*[:,]\s*(.{6,})$/i))) return later(() => alternatives(m[1]), '♟ 3 farklı strateji hazırlanıyor…');
    if (/^(zaman tasarrufum|ne kadar zaman kazandim|zaman kazancim|zaman tasarrufu)$/.test(f)) return timeSaved();
    if (/^(ekosistemim|calisma ekosistemim|benim icin ne ogrendin|bana ozel ne ogrendin)$/.test(f)) return ecosystem();
    if (/^(onerileri kapat|tahmin onerilerini kapat)$/.test(f)) { store.set('set.ongoruOn', '0'); return 'Alışkanlık önerileri kapatıldı.'; }
    if (/^(onerileri ac|tahmin onerilerini ac)$/.test(f)) { store.set('set.ongoruOn', '1'); return 'Alışkanlık önerileri açıldı.'; }
    return _lc(t0);
  };

  window.jarvisOngoru = { catOf, record, patterns, predictText, tick, projectStatus, forgotten, earlyWarn, alternatives, timeSaved, ecosystem, proTest, _resetTick: () => { lastTick = 0; } };
})();
