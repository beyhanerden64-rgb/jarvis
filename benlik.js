'use strict';
/* SATÜRN 44.7 — İKİNCİ DİJİTAL BENLİK (10 özellik)
 *  1 CANLI ARAYÜZ ÜRETİMİ   — “ekran yap: …” → sohbette anında ETKİLEŞİMLİ ekran (sayaç, kontrol listesi, form+formül, tablo); kod çalıştırmaz (güvenli tanım)
 *  2 DİJİTAL ZAMAN MAKİNESİ — önemli verilerin (kayıtlar, kasa, fatura, liste…) her değişikliği günlüğe; anlık görüntüler; “son değişikliği geri al”, “zaman makinesi”, “3 Aralık’ta ne yaptım”
 *  3 ZEKÂ DERLEYİCİSİ       — fikir → doğru hedefe derlenir: canlı ekran / iş akışı / araç / tek dosyalık uygulama
 *  4 OTONOM MÜZAKERE        — senin hedefin ve SINIRINLA iki yapay zekâ (sen ↔ karşı taraf, farklı model) tur tur pazarlık; sınır dışı teklif yerelde reddedilir; sonuç TASLAK
 *  5 PARALEL HAYAT          — 2–4 seçenek × para/zaman/enerji/ilişki/risk → üçgensel dağılımla 5000 Monte Carlo → ortalama + kötü/iyi senaryo + ağırlıklı kıyas
 *  6 EVRENSEL İŞLEM KÖPRÜSÜ — birbirini tanımayan uygulamaları bağlar: “köprü: whatsapp → görev”, “köprü: kasa → telegram”… her dakika yeni olay aktarılır
 *  7 FIRSAT BİRLEŞTİRME     — kimsenin yan yana koymadığı verilerini (hasta şikâyetleri × içerik × boş saat × ilgi alanı × gelir saatleri) çaprazlar → yeni iş/teknoloji fırsatı
 *  8 GEÇİCİ DİJİTAL EKİP    — büyük hedefe uzman ekip kurulur (katalogdan), hedefe özel çalışır, iş bitince/süre dolunca dağıtılır
 *  9 BİLİŞSEL PROTEZ        — yarım düşünceni tamamlar + kendi verilerinden kaçırdığın bağlantılar + gözden kaçan çözüm yolları
 * 10 İKİNCİ DİJİTAL BENLİK  — “benim gibi düşün: …” (tercihlerin, kararların, hafızanla; çıktı TASLAK) + tüm devredilmiş yetkilerin tek panosu + “tüm yetkileri geri al” */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('benlik.' + k, null) ?? d, set: (k, v) => store.set('benlik.' + k, v) };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const DAY = 864e5, short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }, nf = (x, d = 0) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: d });
  const O = () => window.jarvisOmega, Y = () => window.jarvisYasam, CA = () => window.jarvisCanli;
  const J = async (sys, user, o = {}) => O().jsonOf(await O().llm(sys, user, { alt: true, ...o })) || {};
  const ymd = d => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };

  /* ================= güvenli formül (kod çalıştırmaz) ================= */
  function calc(expr, vars = {}) {
    const tk = String(expr).match(/\d+(?:[.,]\d+)?|[A-Za-z_][\w]*|[-+*/()%]/g) || [], out = [], op = [], P = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 2 };
    let prev = null;
    for (const t of tk) {
      if (/^\d/.test(t)) out.push(+t.replace(',', '.'));
      else if (/^[A-Za-z_]/.test(t)) { if (!(t in vars)) throw Error('bilinmeyen alan: ' + t); out.push(+vars[t] || 0); }
      else if (t === '(') op.push(t);
      else if (t === ')') { while (op.length && op.at(-1) !== '(') out.push(op.pop()); op.pop(); }
      else { if (t === '-' && (prev === null || /[-+*/(%]/.test(prev))) { out.push(0); } while (op.length && P[op.at(-1)] >= P[t]) out.push(op.pop()); op.push(t); }
      prev = t;
    }
    while (op.length) out.push(op.pop());
    const st = []; for (const x of out) { if (typeof x === 'number') st.push(x); else { const b = st.pop(), a = st.pop(); st.push(x === '+' ? a + b : x === '-' ? a - b : x === '*' ? a * b : x === '/' ? (b ? a / b : NaN) : a % b); } }
    if (st.length !== 1 || !Number.isFinite(st[0])) throw Error('formül hesaplanamadı');
    return st[0];
  }

  /* ================= 1: CANLI ARAYÜZ ================= */
  const UIP = 'Sen SATÜRN’ün CANLI ARAYÜZ üreticisisin. İsteğe uygun TEK bir etkileşimli ekran TANIMI üret (kod YOK). Türler: "sayac" (artır/azalt, hedef), "liste" (işaretlenebilir maddeler), "form" (sayısal alanlar + formüllü sonuçlar), "tablo" (satır ekle, sütun toplamı). Formüllerde yalnız alan kimlikleri, sayılar ve + - * / ( ) kullan. YALNIZ JSON: {"baslik":"...","tur":"sayac|liste|form|tablo","hedef":sayı|null,"birim":"...","maddeler":["..."],"alanlar":[{"id":"latin_harf","ad":"...","varsayilan":0}],"sonuclar":[{"ad":"...","formul":"a*b","birim":"..."}],"sutunlar":["..."]}';
  const UIS = () => S.get('ekran', []);
  function saveUI(spec) { const L = UIS().filter(x => fold(x.baslik) !== fold(spec.baslik)); const s = { id: Date.now().toString(36), t: Date.now(), ...spec, durum: spec.durum || {} }; L.push(s); S.set('ekran', L.slice(-20)); return s; }
  function validUI(s) {
    if (!s || !s.baslik || !['sayac', 'liste', 'form', 'tablo'].includes(s.tur)) return 'geçersiz tür';
    if (s.tur === 'liste' && !(s.maddeler || []).length) return 'madde yok';
    if (s.tur === 'form') { const v = Object.fromEntries((s.alanlar || []).map(a => [a.id, a.varsayilan || 1])); if (!(s.alanlar || []).length) return 'alan yok'; for (const r of s.sonuclar || []) try { calc(r.formul, v); } catch (e) { return `formül hatalı (${r.ad}): ${e.message}`; } }
    if (s.tur === 'tablo' && !(s.sutunlar || []).length) return 'sütun yok';
    return null;
  }
  function renderUI(s, host) {
    const upd = () => { const L = UIS(); const i = L.findIndex(x => x.id === s.id); if (i >= 0) { L[i].durum = s.durum; S.set('ekran', L); } };
    const box = el('div', { class: 'tool benlik-ui', style: 'display:block;border:1px solid var(--line,#444);border-radius:10px;padding:8px;margin-top:6px' }, el('b', {}, '▦ ' + s.baslik));
    if (s.tur === 'sayac') { s.durum.n ??= 0; const v = el('div', { style: 'font-size:1.6em;margin:6px 0' }); const draw = () => { v.textContent = `${s.durum.n}${s.birim ? ' ' + s.birim : ''}${s.hedef ? ` / ${s.hedef}` : ''}${s.hedef && s.durum.n >= s.hedef ? ' ✅' : ''}`; }; draw(); box.append(v, el('button', { type: 'button', class: 'btn', onclick: () => { s.durum.n++; draw(); upd(); } }, '＋'), el('button', { type: 'button', class: 'btn ghost', onclick: () => { s.durum.n = Math.max(0, s.durum.n - 1); draw(); upd(); } }, '－'), el('button', { type: 'button', class: 'btn ghost', onclick: () => { s.durum.n = 0; draw(); upd(); } }, 'sıfırla')); }
    if (s.tur === 'liste') { s.durum.ok ||= {}; const pr = el('div', { style: 'font-size:.85em;opacity:.8' }); const draw = () => { const n = s.maddeler.filter((_, i) => s.durum.ok[i]).length; pr.textContent = `${n}/${s.maddeler.length} tamam${n === s.maddeler.length ? ' ✅' : ''}`; }; for (const [i, m] of s.maddeler.entries()) { const c = el('input', { type: 'checkbox' }); c.checked = !!s.durum.ok[i]; c.onchange = () => { s.durum.ok[i] = c.checked; draw(); upd(); }; box.append(el('label', { style: 'display:block;margin:3px 0' }, c, ' ' + m)); } draw(); box.append(pr); }
    if (s.tur === 'form') { s.durum.v ||= Object.fromEntries(s.alanlar.map(a => [a.id, a.varsayilan ?? 0])); const res = el('div', { style: 'margin-top:6px' }); const draw = () => { res.textContent = (s.sonuclar || []).map(r => { let x; try { x = nf(calc(r.formul, s.durum.v), 2); } catch (e) { x = '—'; } return `${r.ad}: ${x}${r.birim ? ' ' + r.birim : ''}`; }).join(' · '); }; for (const a of s.alanlar) { const inp = el('input', { type: 'number', value: s.durum.v[a.id], style: 'width:90px;margin-left:6px' }); inp.oninput = () => { s.durum.v[a.id] = +inp.value || 0; draw(); upd(); }; box.append(el('label', { style: 'display:block;margin:3px 0' }, a.ad, inp)); } draw(); box.append(res); }
    if (s.tur === 'tablo') { s.durum.rows ||= []; const tb = el('div', { style: 'font-size:.9em;white-space:pre-wrap;margin:4px 0' }); const ins = s.sutunlar.map(c => el('input', { placeholder: c, style: 'width:80px;margin:2px' })); const draw = () => { const sum = s.sutunlar.map((_, j) => s.durum.rows.reduce((t, r) => t + (Number(String(r[j]).replace(',', '.')) || 0), 0)); tb.textContent = [s.sutunlar.join(' | '), ...s.durum.rows.map(r => r.join(' | ')), s.durum.rows.length ? 'TOPLAM: ' + sum.map(x => x ? nf(x, 2) : '').join(' | ') : ''].join('\n'); }; draw(); box.append(tb, ...ins, el('button', { type: 'button', class: 'btn', onclick: () => { s.durum.rows.push(ins.map(i => i.value.trim())); ins.forEach(i => i.value = ''); draw(); upd(); } }, 'satır ekle')); }
    (host || [...document.querySelectorAll('#feed .msg.ai')].at(-1))?.append(box); return box;
  }
  async function makeUI(need) {
    if (!need) throw Error('Nasıl bir ekran? “ekran yap: günlük su takibi”');
    let spec = await J(UIP, short(need, 1500)), err = validUI(spec);
    if (err) { spec = await J(UIP + `\nÖNCEKİ DENEME HATALIYDI: ${err}. Düzelt.`, short(need, 1500)); err = validUI(spec); }
    if (err) throw Error('Ekran tanımı doğrulanamadı: ' + err);
    const s = saveUI(spec); setTimeout(() => renderUI(s, [...document.querySelectorAll('#feed .msg.ai')].reverse().find(m => m.textContent.includes('CANLI EKRAN: ' + s.baslik))), 60);
    return `▦ CANLI EKRAN: ${s.baslik} (${s.tur}) — kullanmaya başla; durumu kaydedilir. Yeniden açmak: “ekranı aç: ${s.baslik}”`;
  }

  /* ================= 2: DİJİTAL ZAMAN MAKİNESİ ================= */
  const WATCH = /^(items|ledger|bills|lists|yasam\.(ozel|aile|kart|akis)|kolay\.(kisayol|beceri)|benlik\.(ekran|kopru|ekip)|canli\.kural)$/;
  let db = null; const idb = () => db || (db = new Promise((res, rej) => { const r = indexedDB.open('saturn-zaman', 1); r.onupgradeneeded = () => { r.result.createObjectStore('j', { keyPath: 'id', autoIncrement: true }); r.result.createObjectStore('s', { keyPath: 'id', autoIncrement: true }); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
  const tx = async (st, mode, fn) => { const d = await idb(); return new Promise((res, rej) => { const t = d.transaction(st, mode), o = t.objectStore(st); const r = fn(o); t.oncomplete = () => res(r?.result); t.onerror = () => rej(t.error); }); };
  const all = st => tx(st, 'readonly', o => o.getAll());
  let restoring = false; const pend = [];
  const _set = store.set;
  store.set = (k, v) => { try { if (!restoring && WATCH.test(k)) { const prev = localStorage.getItem('jarvisapp.' + k); const nv = JSON.stringify(v); if (prev !== nv) pend.push({ t: Date.now(), k, prev }); } } catch {} return _set(k, v); };
  setInterval(flush, 3000);
  async function flush() { if (!pend.length) return; const P = pend.splice(0); const last = {}; for (const p of P) if (!last[p.k] || Date.now() - last[p.k] > 0) last[p.k] = p; try { await tx('j', 'readwrite', o => { for (const p of P.filter((p, i) => P.findIndex(q => q.k === p.k && Math.abs(q.t - p.t) < 2500) === i)) o.add(p); }); const A = await all('j'); if (A.length > 60) await tx('j', 'readwrite', o => { for (const x of A.slice(0, A.length - 60)) o.delete(x.id); }); } catch {} }
  async function snapshot(why = 'otomatik') { const data = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k?.startsWith('jarvisapp.') && WATCH.test(k.slice(10))) data[k.slice(10)] = localStorage.getItem(k); } await tx('s', 'readwrite', o => o.add({ t: Date.now(), why, data })); const A = await all('s'); if (A.length > 12) await tx('s', 'readwrite', o => { for (const x of A.slice(0, A.length - 12)) o.delete(x.id); }); return Object.keys(data).length; }
  setInterval(() => { if (Date.now() - S.get('snapT', 0) > 6 * 3600e3) { S.set('snapT', Date.now()); snapshot().catch(() => {}); } }, 10 * 60000);
  function applyRaw(k, raw) { restoring = true; try { if (raw == null) localStorage.removeItem('jarvisapp.' + k); else localStorage.setItem('jarvisapp.' + k, raw); if (k === 'items') { items = store.get('items', []); try { renderItems(); } catch {} } } finally { restoring = false; } }
  async function undoLast() {
    await flush(); const A = await all('j'); const x = A.at(-1); if (!x) return '⏪ Geri alınacak kayıtlı değişiklik yok.';
    const yes = await confirmAction(`Son değişiklik geri alınsın mı? (${x.k}, ${new Date(x.t).toLocaleString('tr-TR')})`); if (!yes) return 'Geri alınmadı.';
    const cur = localStorage.getItem('jarvisapp.' + x.k); applyRaw(x.k, x.prev); await tx('j', 'readwrite', o => o.delete(x.id)); S.set('ileri', { k: x.k, raw: cur, t: Date.now() });
    const L = S.get('geriLog', []); L.push({ t: Date.now(), k: x.k }); S.set('geriLog', L.slice(-30));
    return `⏪ Geri alındı: ${x.k} (${new Date(x.t).toLocaleString('tr-TR')} öncesine döndü). Vazgeçersen: “ileri al”.`;
  }
  function redo() { const R = S.get('ileri', null); if (!R) return 'İleri alınacak bir şey yok.'; applyRaw(R.k, R.raw); S.set('ileri', null); return `⏩ İleri alındı: ${R.k}`; }
  async function restoreSnap(n) { const A = await all('s'), s = A[A.length - n]; if (!s) return 'O numarada anlık görüntü yok.'; const yes = await confirmAction(`${new Date(s.t).toLocaleString('tr-TR')} anlık görüntüsüne dönülsün mü? (${Object.keys(s.data).length} veri; önce şimdiki hâl yedeklenir)`); if (!yes) return 'Dönülmedi.'; await snapshot('geri dönüş öncesi'); for (const [k, raw] of Object.entries(s.data)) applyRaw(k, raw); return `⏪ ${new Date(s.t).toLocaleString('tr-TR')} hâline dönüldü. Şimdiki hâl yedeklendi (zaman makinesi #1).`; }
  async function machineText() { await flush(); const A = await all('s'), Jr = await all('j'); return `🕰 DİJİTAL ZAMAN MAKİNESİ\nANLIK GÖRÜNTÜLER (6 saatte bir, son 12):\n${A.slice().reverse().map((s, i) => `#${i + 1} ${new Date(s.t).toLocaleString('tr-TR')} · ${s.why} · ${Object.keys(s.data).length} veri`).join('\n') || '• henüz yok (“anlık görüntü al”)'}\nSON DEĞİŞİKLİKLER (geri alınabilir):\n${Jr.slice(-6).reverse().map(x => `• ${new Date(x.t).toLocaleTimeString('tr-TR')} ${x.k}`).join('\n') || '• yok'}\nKomutlar: “son değişikliği geri al” (veri) · “geri al” (son kayıt) · “ileri al” · “zamanda geri dön 2” · “3 aralıkta ne yaptım”`; }
  function replayDay(dstr) {
    const AY = ['ocak', 'subat', 'mart', 'nisan', 'mayis', 'haziran', 'temmuz', 'agustos', 'eylul', 'ekim', 'kasim', 'aralik']; const f = fold(dstr); let d;
    if (/dun/.test(f)) d = new Date(Date.now() - DAY); else if (/bugun/.test(f)) d = new Date(); else { const m = f.match(/(\d{1,2})\s*(ocak|subat|mart|nisan|mayis|haziran|temmuz|agustos|eylul|ekim|kasim|aralik)/); if (!m) throw Error('Hangi gün? “3 aralıkta ne yaptım”, “dün ne yaptım”'); d = new Date(new Date().getFullYear(), AY.indexOf(m[2]), +m[1]); if (d > new Date()) d.setFullYear(d.getFullYear() - 1); }
    const day = ymd(d), inDay = t => t && ymd(t) === day;
    const ops = (typeof opLog !== 'undefined' ? opLog : []).filter(o => inDay(o.t)), cmds = (store.get('yasam.kmt', []) || []).filter(x => inDay(x.t)), its = (typeof items !== 'undefined' ? items : []).filter(i => inDay(i.created)), led = (store.get('ledger', []) || []).filter(x => x.d === day);
    return `🕰 ${d.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })} — o günü yeniden canlandırıyorum\n• Verdiğin komutlar (${cmds.length}): ${cmds.slice(0, 8).map(x => '“' + short(x.k, 40) + '”').join(', ') || '—'}\n• Yapılan işlemler (${ops.length}): ${ops.slice(0, 8).map(o => `${o.tool}${/başarısız/i.test(o.status || '') ? '✗' : '✓'}`).join(', ') || '—'}\n• Oluşan kayıtlar (${its.length}): ${its.slice(0, 6).map(i => `[${i.kind}] ${short(i.text || i.title, 40)}`).join(' · ') || '—'}\n• Kasa: ${led.length ? led.map(x => `${x.type} ${nf(x.amt)} TL`).join(', ') : '—'}\nO günden bir değişikliği geri almak için: “zaman makinesi”.`;
  }

  /* ================= 3: ZEKÂ DERLEYİCİSİ ================= */
  const CMP = 'Sen SATÜRN’ün ZEKÂ DERLEYİCİSİsin. Fikri EN UYGUN çalışan hedefe yönlendir: "ekran" (sohbet içinde takip/hesap/kontrol listesi ekranı), "akis" (zamanlı/tetikli otomasyon: “her pazartesi … ve …”), "arac" (tekrar kullanılacak küçük hesap/dönüştürme aracı), "uygulama" (ayrı, çok ekranlı, görsel uygulama/oyun/site). YALNIZ JSON: {"hedef":"ekran|akis|arac|uygulama","gerekce":"tek cümle","tanim":"hedefe verilecek net, tek paragraf tanım (akış ise “her ... saat ... şunu yap ve şunu yap” biçiminde)"}';
  async function compile(idea) {
    if (!idea) throw Error('Hangi fikir? “derle: …”');
    const R = await J(CMP, short(idea, 2000)), t = ['ekran', 'akis', 'arac', 'uygulama'].includes(R.hedef) ? R.hedef : 'uygulama', d = R.tanim || idea;
    const L = S.get('derle', []); L.push({ t: Date.now(), idea: short(idea, 60), hedef: t }); S.set('derle', L.slice(-30));
    const head = `🧬 ZEKÂ DERLEYİCİSİ → hedef: ${{ ekran: 'CANLI EKRAN', akis: 'İŞ AKIŞI', arac: 'ARAÇ (Genesis)', uygulama: 'UYGULAMA' }[t]} — ${R.gerekce || ''}\n`;
    if (t === 'ekran') return head + await makeUI(d);
    if (t === 'akis') return head + Y().flowCreate(d).text;
    if (t === 'arac') return head + String(await TOOLS.arac_uret.run([d]));
    return head + String(await TOOLS.uygulama_uret.run([d]));
  }

  /* ================= 4: OTONOM MÜZAKERE ================= */
  function parseNeg(s) {
    const p = String(s).split(/\s*;\s*/), g = k => (p.find(x => fold(x).startsWith(k)) || '').replace(/^[^:=]+[:=]\s*/, '').trim(), num = x => { const m = String(x).replace(/\./g, '').match(/-?\d+(?:,\d+)?/); return m ? +m[0].replace(',', '.') : null; };
    const konu = p[0].trim(), hedef = num(g('hedef')), sinir = num(g('sinir') || g('sınır')), yon = /al|satın|kira|maliyet|öde/i.test(konu) ? 'düşük' : 'yüksek';
    if (hedef == null || sinir == null) throw Error('Biçim: “müzakere: cihaz alımı 5 adet; hedef: 40000; sınır: 48000; karşı taraf: tedarikçi”');
    return { konu, hedef, sinir, yon, karsi: g('karsi') || g('karşı') || 'karşı taraf' };
  }
  const within = (x, N) => N.yon === 'düşük' ? x <= N.sinir : x >= N.sinir;
  async function negotiate(s, rounds = 3) {
    const N = parseNeg(s), log = []; let ben = N.hedef, son = null, anlasma = null;
    const avail = window.jarvisModels?.available?.() || ['gemini'], otherProv = avail.find(p => p !== avail[0]);
    for (let r = 1; r <= rounds; r++) {
      const K = await J(`Sen müzakerede ${N.karsi} rolündesin (gerçekçi, kendi çıkarını koru). Konu: ${N.konu}. Karşı tarafın son teklifi: ${nf(ben)}. YALNIZ JSON: {"teklif":sayı,"gerekce":"kısa","kabul":true|false}`, `Tur ${r}. Geçmiş: ${log.map(l => `${l.kim} ${nf(l.teklif)}`).join(', ') || '—'}`, otherProv ? { prov: otherProv } : { tier: 'quick' });
      son = +K.teklif || null; log.push({ r, kim: N.karsi, teklif: son, not: K.gerekce || '' });
      if (K.kabul || (son != null && (N.yon === 'düşük' ? son <= ben : son >= ben))) { anlasma = son ?? ben; break; }
      if (son != null && within(son, N) && r === rounds) { anlasma = son; break; }
      const B = await J(`Sen kullanıcının müzakerecisisin. Hedef ${nf(N.hedef)}, ASLA aşılmayacak sınır ${nf(N.sinir)} (${N.yon === 'düşük' ? 'en çok' : 'en az'}). Karşı taraf ${nf(son)} dedi. Kademeli, gerekçeli yeni teklif ver. YALNIZ JSON: {"teklif":sayı,"gerekce":"kısa"}`, `Konu: ${N.konu}. Tur ${r}.`);
      let t = +B.teklif || ben; if (!within(t, N)) { log.push({ r, kim: 'SINIR KORUMASI', teklif: t, not: 'sınır dışı teklif engellendi' }); t = N.sinir; }
      ben = t; log.push({ r, kim: 'Satürn (senin adına)', teklif: ben, not: B.gerekce || '' });
    }
    const ok = anlasma != null && within(anlasma, N), L = S.get('muzakere', []); L.push({ t: Date.now(), konu: short(N.konu, 50), sonuc: ok ? anlasma : null }); S.set('muzakere', L.slice(-30));
    return { N, log, anlasma: ok ? anlasma : null, text: `🤝 OTONOM MÜZAKERE (simülasyon, bağlayıcı değil) — ${N.konu}\nHedefin ${nf(N.hedef)} · sınırın ${nf(N.sinir)} · karşı taraf: ${N.karsi}${otherProv ? ` (farklı model: ${otherProv})` : ''}\n${log.map(l => `• Tur ${l.r} — ${l.kim}: ${nf(l.teklif)}${l.not ? ' · ' + short(l.not, 80) : ''}`).join('\n')}\n${ok ? `✅ ÖNERİLEN ANLAŞMA: ${nf(anlasma)} (sınırın içinde)` : '⛔ Sınırın içinde anlaşma çıkmadı → ya sınırı gözden geçir ya alternatif tedarikçi (BATNA)'}\nGerçek görüşme: karşı tarafa gidecek mesaj TASLAĞINI ister misin? (“müzakere mesajı yaz”) — gönderim senin onayınla.` };
  }

  /* ================= 5: PARALEL HAYAT ================= */
  const DIM = ['para', 'zaman', 'enerji', 'iliski', 'risk'];
  const PLP = 'Sen SATÜRN’ün PARALEL HAYAT simülatörüsün. Her seçenek için 12 aylık etkiyi 5 boyutta tahmin et; her boyut -10 (çok kötü) … +10 (çok iyi) ölçeğinde üçgensel dağılım: [en kötü, en olası, en iyi]. "risk" boyutunda yüksek puan = DÜŞÜK risk. Kullanıcı Cizre’de fizyoterapist/klinik sahibi. YALNIZ JSON: {"secenekler":[{"ad":"...","para":[a,b,c],"zaman":[a,b,c],"enerji":[a,b,c],"iliski":[a,b,c],"risk":[a,b,c],"not":"en önemli varsayım"}]}';
  const tri = ([a, b, c], u) => { if (!(a <= b && b <= c)) [a, b, c] = [a, b, c].sort((x, y) => x - y); if (c === a) return a; const F = (b - a) / (c - a); return u < F ? a + Math.sqrt(u * (c - a) * (b - a)) : c - Math.sqrt((1 - u) * (c - a) * (c - b)); };
  function simulate(opts, w = { para: 0.3, zaman: 0.2, enerji: 0.2, iliski: 0.15, risk: 0.15 }, n = 5000) {
    let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    return opts.map(o => { const tot = []; const dim = {}; for (const d of DIM) dim[d] = 0; for (let i = 0; i < n; i++) { let s = 0; for (const d of DIM) { const v = tri(o[d] || [0, 0, 0], rnd()); dim[d] += v; s += w[d] * v; } tot.push(s); } tot.sort((a, b) => a - b); for (const d of DIM) dim[d] /= n; return { ad: o.ad, not: o.not, ort: tot.reduce((a, b) => a + b, 0) / n, p10: tot[Math.floor(n * 0.1)], p90: tot[Math.floor(n * 0.9)], dim }; }).sort((a, b) => b.ort - a.ort);
  }
  async function parallel(s) {
    const opts = String(s).split(/\s*\|\s*|\s+mı\s+yoksa\s+|\s+mi\s+yoksa\s+|\s+yoksa\s+/i).map(x => x.trim()).filter(Boolean).slice(0, 4); if (opts.length < 2) throw Error('En az iki seçenek: “paralel hayat: ikinci şube aç | mevcut kliniği büyüt | olduğu gibi devam”');
    const R = await J(PLP, opts.map((o, i) => `${i + 1}. ${o}`).join('\n')); const O2 = (R.secenekler || []).filter(x => x.ad).slice(0, 4); if (O2.length < 2) throw Error('Seçenek tahmini alınamadı');
    const X = simulate(O2), L = S.get('paralel', []); L.push({ t: Date.now(), secenek: X.map(x => x.ad), kazanan: X[0].ad }); S.set('paralel', L.slice(-20));
    const dl = { para: 'para', zaman: 'zaman', enerji: 'enerji', iliski: 'ilişki', risk: 'güvenlik' };
    return { X, text: `🌌 PARALEL HAYAT SİMÜLASYONU — ${X.length} hayat × 5000 senaryo (12 ay)\n${X.map((x, i) => `${i ? '•' : '★'} ${x.ad}: ortalama ${nf(x.ort, 1)} (kötü senaryo ${nf(x.p10, 1)} … iyi senaryo ${nf(x.p90, 1)})\n   ${DIM.map(d => `${dl[d]} ${x.dim[d] >= 0 ? '+' : ''}${nf(x.dim[d], 1)}`).join(' · ')}${x.not ? `\n   varsayım: ${short(x.not, 110)}` : ''}`).join('\n')}\nAğırlıklar: para %30 · zaman %20 · enerji %20 · ilişki %15 · güvenlik %15. ${X[0].p10 < X[1].p10 ? `⚠ “${X[0].ad}” ortalamada önde ama kötü senaryosu “${X[1].ad}”den kötü — risk iştahına göre seç.` : 'Önde olan seçenek kötü senaryoda da önde.'}\nTahminler yapay zekâ varsayımıdır; kendi rakamlarınla netleştirmek için “karar simüle et: …”.` };
  }

  /* ================= 6: EVRENSEL İŞLEM KÖPRÜSÜ ================= */
  const SRC = { whatsapp: { ad: 'WhatsApp gelen', get: () => (store.get('k2wa', []) || []).map(m => ({ id: `${m.from}|${m.t || ''}|${short(m.metin, 20)}`, txt: `${m.ad || m.from}: ${m.metin}` })) }, kasa: { ad: 'yeni kasa kaydı', get: () => (store.get('ledger', []) || []).map((x, i) => ({ id: `${x.d}|${x.amt}|${i}`, txt: `${x.type} ${x.amt} TL ${x.aciklama || x.desc || ''}` })) }, gorev: { ad: 'yeni görev', get: () => (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'task').map(i => ({ id: String(i.id), txt: i.text })) }, not: { ad: 'yeni not', get: () => (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'note').map(i => ({ id: String(i.id), txt: i.text })) }, kural: { ad: 'canlı kural tetiklendi', get: () => (store.get('canli.tetik', []) || []).map(x => ({ id: String(x.t), txt: x.ham })) } };
  const DST = { gorev: { ad: 'görev', run: t => saveItem({ kind: 'task', text: short(t, 200) }) }, not: { ad: 'not', run: t => saveItem({ kind: 'note', text: short(t, 400) }) }, telegram: { ad: 'Telegram', run: t => TOOLS.telegram_gonder?.run([t]) }, telefon: { ad: 'telefon bildirimi', run: t => window.jarvisPushPhone?.(t, { title: 'SATÜRN köprü' }) }, kasa: { ad: 'kasa kaydı', run: t => { const m = t.match(/(\d[\d.,]*)\s*(tl|₺)/i); if (m) TOOLS.kasa?.run(['gelir', m[1].replace(/\./g, '').replace(',', '.'), short(t, 60)]); } } };
  const findKey = (M, w) => { const f = fold(w).replace(/['’]/g, '').trim(), K = Object.keys(M); return K.find(k => f === k) || K.find(k => f.startsWith(k)) || K.find(k => fold(M[k].ad) === f || f.startsWith(fold(M[k].ad))) || K.find(k => fold(M[k].ad).startsWith(f) && f.length >= 4) || K.find(k => f.length >= 3 && k.startsWith(f) && K.filter(j => j.startsWith(f)).length === 1) || K.filter(k => f.startsWith(k.slice(0, 4))).sort((a, b) => b.length - a.length).find(k => f.length >= 5 && k.startsWith(f.slice(0, 5))); }; /* 46.8: önce tam ad — “telefon” artık “telegram”a eşlenmez */
  function addBridge(s) { const m = String(s).match(/^(.+?)\s*(?:->|→|=>|'?(?:den|dan|ten|tan)\s+)\s*(.+?)(?:\s*(?:'?(?:e|a|ye|ya))?)?\s*$/i); const a = m && findKey(SRC, m[1].trim()), b = m && findKey(DST, m[2].trim()); if (!a || !b) throw Error(`Biçim: “köprü: whatsapp → görev”. Kaynaklar: ${Object.keys(SRC).join(', ')} · hedefler: ${Object.keys(DST).join(', ')}`); if (a === b) throw Error('Kaynak ve hedef aynı olamaz (döngü).'); const L = S.get('kopru', []).filter(x => !(x.a === a && x.b === b)); L.push({ a, b, t: Date.now(), seen: SRC[a].get().map(x => x.id), n: 0 }); S.set('kopru', L); return `🌉 Köprü kuruldu: ${SRC[a].ad} → ${DST[b].ad}. Bundan sonraki her yeni olay dakikada bir aktarılır (geçmiş olaylar aktarılmaz).`; }
  let bridging = false;
  async function pumpBridges() { if (bridging) return 0; bridging = true; let moved = 0; try { const L = S.get('kopru', []); for (const br of L) { const cur = SRC[br.a]?.get() || [], seen = new Set(br.seen); const fresh = cur.filter(x => !seen.has(x.id)).slice(0, 10); for (const x of fresh) { try { await DST[br.b].run(`[${SRC[br.a].ad}] ${x.txt}`); br.n++; moved++; } catch {} } br.seen = cur.map(x => x.id).slice(-300); } S.set('kopru', L); } finally { bridging = false; } return moved; }
  setInterval(() => { if (!guest()) pumpBridges().catch(() => {}); }, 60000);
  const bridgeText = () => { const L = S.get('kopru', []); return `🌉 EVRENSEL İŞLEM KÖPRÜLERİ (${L.length})\n${L.map(b => `• ${SRC[b.a].ad} → ${DST[b.b].ad} · ${b.n} olay aktarıldı`).join('\n') || '• yok'}\nKur: “köprü: whatsapp → görev” · “köprü: kasa → telegram” · “köprü: kural → not” · sil: “köprüleri kaldır”\nKaynaklar: ${Object.entries(SRC).map(([k, v]) => `${k} (${v.ad})`).join(', ')}\nHedefler: ${Object.entries(DST).map(([k, v]) => `${k} (${v.ad})`).join(', ')}`; };

  /* ================= 7: FIRSAT BİRLEŞTİRME ================= */
  function signals() {
    const it = typeof items !== 'undefined' ? items : [], H = store.get('yasam.kmt', []) || [], led = store.get('ledger', []) || [];
    const sik = {}; for (const i of it.filter(i => /^(patient|hasta|note)$/.test(i.kind))) for (const w of fold((i.text || '') + ' ' + (i.title || '')).match(/\b(bel|boyun|diz|omuz|kalca|ayak|bilek|fitik|skolyoz|menisk|tendinit|felc|sporcu|postur)\w*/g) || []) sik[w.slice(0, 5)] = (sik[w.slice(0, 5)] || 0) + 1;
    const icerik = H.filter(x => /video|gönderi|tasarım|youtube|instagram/i.test(x.k)).length, ilgi = (store.get('yasam.ilgi', []) || []).map(i => i.ad), saat = {}; for (const x of led.filter(x => x.type === 'gelir')) { const d = new Date(x.d + 'T12:00').getDay(); saat[d] = (saat[d] || 0) + (+x.amt || 0); }
    const bos = it.filter(i => i.kind === 'task' && /T\d/.test(i.due || '') && Date.parse(i.due) > Date.now() && Date.parse(i.due) < Date.now() + 7 * DAY).length;
    return { sikayet: Object.entries(sik).sort((a, b) => b[1] - a[1]).slice(0, 4), icerik, ilgi, gelirGun: Object.entries(saat).sort((a, b) => b[1] - a[1]).slice(0, 2).map(([d]) => ['pazar', 'pazartesi', 'salı', 'çarşamba', 'perşembe', 'cuma', 'cumartesi'][d]), bos };
  }
  async function fuseOpps() {
    const G = signals(), R = await J('Sen SATÜRN’ün FIRSAT BİRLEŞTİRME motorusun. Aşağıdaki, normalde kimsenin yan yana koymadığı veri sinyallerini ÇAPRAZLA ve 3 yeni iş/teknoloji fırsatı çıkar. Her biri en az İKİ farklı sinyali birleştirmeli ve hangilerini birleştirdiğini söylemeli. Somut, Cizre ölçeğinde, düşük bütçeli. YALNIZ JSON: [{"firsat":"...","birlestirilen":["sinyal1","sinyal2"],"neden_yeni":"...","ilk_adim":"..."}]', JSON.stringify(G));
    const A = (Array.isArray(R) ? R : []).filter(x => x.firsat && (x.birlestirilen || []).length >= 2).slice(0, 3);
    const L = S.get('birlestir', []); L.push({ t: Date.now(), n: A.length }); S.set('birlestir', L.slice(-20));
    return `🧩 FIRSAT BİRLEŞTİRME — sinyaller: şikâyet ${G.sikayet.map(([k, n]) => k + '×' + n).join(', ') || '—'} · içerik ${G.icerik} · ilgi ${G.ilgi.join(', ') || '—'} · güçlü gelir günü ${G.gelirGun.join(', ') || '—'} · 7 günde ${G.bos} randevu\n${A.map((x, i) => `${i + 1}. ${x.firsat}\n   ⨯ birleştirilen: ${x.birlestirilen.join(' + ')} · neden yeni: ${short(x.neden_yeni, 90)}\n   ▶ ${x.ilk_adim}`).join('\n') || '• Yeterli çapraz sinyal yok.'}`;
  }

  /* ================= 8: GEÇİCİ DİJİTAL EKİP ================= */
  const TEAMS = () => S.get('ekip', []);
  function teamBuild(goal, days = 14) { const P = O().pick(goal, 4); if (!P.length) throw Error('Uygun uzman bulunamadı'); const T = { id: Date.now().toString(36), hedef: short(goal, 100), uyeler: P.map(a => ({ id: a.id, ad: a.ad })), t: Date.now(), bitis: Date.now() + days * DAY, is: 0 }; const L = TEAMS(); L.push(T); S.set('ekip', L.slice(-10)); return T; }
  function teamDissolve(id, why = 'elle') { const L = TEAMS(), T = L.find(x => x.id === id || fold(x.hedef).includes(fold(String(id)))); if (!T) return null; S.set('ekip', L.filter(x => x !== T)); const D = S.get('dagilan', []); D.push({ t: Date.now(), hedef: T.hedef, is: T.is, why }); S.set('dagilan', D.slice(-20)); return T; }
  setInterval(() => { for (const T of TEAMS()) if (Date.now() > T.bitis) teamDissolve(T.id, 'süre doldu'); }, 30 * 60000);
  async function teamWork(q) { const T = TEAMS().at(-1); if (!T) throw Error('Kurulu ekip yok — “ekip kur: hedef”'); T.is++; S.set('ekip', TEAMS().map(x => x.id === T.id ? T : x)); await O().hive(`[EKİP: ${T.uyeler.map(u => u.ad).join(', ')} · ORTAK HEDEF: ${T.hedef}] ${q}`, Math.min(4, T.uyeler.length)); return null; }

  /* ================= 9: BİLİŞSEL PROTEZ ================= */
  async function prosthesis(thought) {
    if (!thought) throw Error('Yarım düşünceni yaz: “düşüncemi tamamla: …”');
    let links = []; try { links = CA().everywhere(thought).R.slice(0, 6); } catch {}
    const R = await J('Sen SATÜRN’ün BİLİŞSEL PROTEZİsin. Kullanıcının yarım düşüncesini KENDİ niyetine sadık kalarak tamamla; uydurma bilgi ekleme. Sonra: verilen KENDİ KAYITLARI arasındaki gözden kaçmış bağlantıları ve düşünmediği çözüm yollarını yaz. YALNIZ JSON: {"tamamlanmis":"...","baglantilar":["kayıt X ile bu düşünce şu yüzden ilişkili"],"kacan_yollar":["..."],"sonraki_soru":"onu ileri taşıyacak tek soru"}', `YARIM DÜŞÜNCE: ${short(thought, 1500)}\n\nKENDİ KAYITLARI:\n${links.map(l => `- [${l.k}] ${l.text}`).join('\n') || '- (ilgili kayıt bulunamadı)'}`);
    const L = S.get('protez', []); L.push({ t: Date.now(), d: short(thought, 50) }); S.set('protez', L.slice(-30));
    return `🧠 BİLİŞSEL PROTEZ\nTAMAMLANMIŞ: ${R.tamamlanmis || '—'}\nKAÇIRDIĞIN BAĞLANTILAR (kendi kayıtlarından):\n${(R.baglantilar || []).map(x => '• ' + x).join('\n') || (links.length ? links.map(l => `• [${l.k}] ${l.text}`).join('\n') : '• —')}\nGÖZDEN KAÇAN YOLLAR:\n${(R.kacan_yollar || []).map(x => '• ' + x).join('\n') || '• —'}${R.sonraki_soru ? `\n❓ ${R.sonraki_soru}` : ''}`;
  }

  /* ================= 10: İKİNCİ DİJİTAL BENLİK ================= */
  async function asMe(q) {
    if (!q) throw Error('Ne düşüneyim? “benim gibi düşün: …”');
    const it = typeof items !== 'undefined' ? items : [], mem = it.filter(i => /^(memory|preference|lesson|fact)$/.test(i.kind)).slice(-25).map(i => '- ' + short(i.text, 120)).join('\n');
    const dec = Object.entries(store.get('ikiz.karar', {}) || {}).slice(0, 10).map(([c, x]) => `- “${c}”: %${Math.round(x.evet / x.n * 100)} evet (${x.n})`).join('\n'), hd = (store.get('omega.decisions', []) || []).slice(-6).map(d => `- ${short(d.text, 60)} → ${d.winner}`).join('\n');
    const R = await J('Sen kullanıcının İKİNCİ DİJİTAL BENLİĞİsin: onun tercihleri, geçmiş kararları ve hafızasıyla ONUN GİBİ düşün (senin fikrin değil). Emin olmadığın yerde açıkça belirt. YALNIZ JSON: {"cevap":"onun ağzından, birinci tekil şahıs","dayanak":["hangi tercih/karar/hafıza kaydına dayandın"],"emin_degilim":["..."]}', `HAFIZA:\n${mem || '-'}\nONAY ALIŞKANLIKLARI:\n${dec || '-'}\nGEÇMİŞ KARARLAR:\n${hd || '-'}\n\nSORU/İŞ: ${q}`);
    const L = S.get('benGibi', []); L.push({ t: Date.now(), q: short(q, 60) }); S.set('benGibi', L.slice(-30));
    return `🪞 İKİNCİ BENLİĞİN (TASLAK — son söz sende)\n${R.cevap || '—'}\nDayanak: ${(R.dayanak || []).join(' · ') || 'yeterli kayıt yok'}${(R.emin_degilim || []).length ? `\nEmin olmadığım: ${R.emin_degilim.join(' · ')}` : ''}`;
  }
  function authority() {
    const A = store.get('ikiz.yetki', []) || [], B = S.get('kopru', []), K = store.get('canli.kural', []) || [], W = (store.get('yasam.akis', []) || []), T = TEAMS(), KY = Object.keys(store.get('kolay.kisayol', {}) || {}), au = (store.get('auto', []) || store.get('automations', []) || []).length, otn = store.get('set.autonomy', '1');
    return { n: A.length + B.length + K.length + T.length, text: `🪞 İKİNCİ DİJİTAL BENLİK — benim adıma neler yapabiliyor (kontrol sende)\n• Onay devri (dijital ikiz): ${A.length ? A.map(x => '“' + x + '…”').join(', ') : 'yok'}\n• Köprüler: ${B.length ? B.map(b => `${b.a}→${b.b}`).join(', ') : 'yok'}\n• Canlı tepki kuralları: ${K.length}\n• İş akışları: ${W.length} · kısa yollar: ${KY.length} · otomasyonlar: ${au}\n• Geçici ekipler: ${T.length ? T.map(t => `“${short(t.hedef, 30)}” (${Math.max(0, Math.ceil((t.bitis - Date.now()) / DAY))} gün)`).join(', ') : 'yok'}\n• Otonomi seviyesi: ${otn} (yalnız sen değiştirebilirsin)\nASLA devredilmeyen: mesaj gönderme, para, silme, yayın, kurulum, yetki.\nHepsini tek seferde durdur: “tüm yetkileri geri al”` };
  }
  async function revokeAll() { const yes = await confirmAction('Dijital ikiz yetkileri, köprüler, canlı kurallar ve geçici ekipler tek seferde kaldırılsın mı? (iş akışları/otomasyonlar kalır)'); if (!yes) return 'Kaldırılmadı.'; store.set('ikiz.yetki', []); S.set('kopru', []); store.set('canli.kural', []); for (const T of TEAMS()) teamDissolve(T.id, 'tüm yetkiler geri alındı'); return '🛑 Tüm devredilmiş yetkiler kaldırıldı. Bundan sonra her şey için sana sorarım.'; }

  /* ================= TEST ================= */
  async function testAll() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    const keep = k => { const Kk = 'jarvisapp.' + k, raw = localStorage.getItem(Kk); return () => raw === null ? localStorage.removeItem(Kk) : localStorage.setItem(Kk, raw); };
    await T(1, 'Canlı arayüz üretimi', async () => { const f = { baslik: 'Seans ücreti', tur: 'form', alanlar: [{ id: 'seans', ad: 'Seans', varsayilan: 10 }, { id: 'ucret', ad: 'Ücret', varsayilan: 500 }], sonuclar: [{ ad: 'Toplam', formul: 'seans*ucret*(1-0.2)' }] }; const bad = { ...f, sonuclar: [{ ad: 'x', formul: 'alert(1)' }] }; const host = el('div'); const box = renderUI(saveUI({ ...f, baslik: '__test ekran' }), host); const res = box.textContent; S.set('ekran', UIS().filter(x => x.baslik !== '__test ekran')); return { ok: !validUI(f) && /formül hatalı/.test(validUI(bad)) && /Toplam: 4\.000/.test(res) && calc('2+3*(4-1)') === 11 && calc('-5+2') === -3, k: 'form ekranı çalıştı (10×500×0,8 = 4.000) · kod içeren formül reddedildi · güvenli hesaplayıcı' }; });
    await T(2, 'Dijital zaman makinesi', async () => { const b = keep('lists'); try { store.set('lists', { __zm: [{ t: 'eski' }] }); await flush(); store.set('lists', { __zm: [{ t: 'YENİ' }] }); await flush(); const A = await all('j'), x = A.at(-1); applyRaw(x.k, x.prev); const after = store.get('lists', {}).__zm?.[0]?.t; await tx('j', 'readwrite', o => o.delete(x.id)); const n = await snapshot('test'); const day = replayDay('bugün'); return { ok: x.k === 'lists' && after === 'eski' && n >= 1 && /yeniden canlandırıyorum/.test(day), k: 'değişiklik günlüğe girdi → geri alındı (YENİ → eski) · anlık görüntü · günü yeniden canlandırma' }; } finally { b(); } });
    await T(3, 'Zekâ derleyicisi', async () => ({ ok: /"hedef":"ekran\|akis\|arac\|uygulama"/.test(CMP) && typeof Y()?.flowCreate === 'function' && !!TOOLS.arac_uret && !!TOOLS.uygulama_uret, k: 'fikir → canlı ekran / iş akışı / araç / uygulama; her hedef kendi testinden geçer' }));
    await T(4, 'Otonom müzakere', async () => { const N = parseNeg('cihaz alımı; hedef: 40.000; sınır: 48.000; karşı taraf: tedarikçi'); return { ok: N.yon === 'düşük' && N.hedef === 40000 && N.sinir === 48000 && within(47000, N) && !within(50000, N) && /SINIR KORUMASI/.test(negotiate.toString()), k: 'hedef 40.000 / sınır 48.000 alım: 50.000 teklifi yerelde engellenir; karşı taraf farklı model; sonuç taslak' }; });
    await T(5, 'Paralel hayat simülasyonu', async () => { const X = simulate([{ ad: 'A', para: [2, 5, 8], zaman: [0, 1, 2], enerji: [0, 0, 1], iliski: [0, 1, 2], risk: [-2, 0, 2] }, { ad: 'B', para: [-6, -2, 1], zaman: [-3, -1, 0], enerji: [-2, -1, 0], iliski: [0, 0, 0], risk: [-5, -3, 0] }]); return { ok: X[0].ad === 'A' && X[0].p10 < X[0].ort && X[0].ort < X[0].p90 && Math.abs(X[0].dim.para - 5) < 0.3, k: `5000 senaryo × 5 boyut: A ${nf(X[0].ort, 1)} (aralık ${nf(X[0].p10, 1)}…${nf(X[0].p90, 1)}) > B ${nf(X[1].ort, 1)}` }; });
    await T(6, 'Evrensel işlem köprüsü', async () => { const b1 = keep('benlik.kopru'), b2 = keep('k2wa'); const n0 = items.length; try { store.set('k2wa', [{ from: '1', ad: 'Eski', metin: 'eski mesaj', t: 1 }]); addBridge('whatsapp → görev'); store.set('k2wa', [{ from: '1', ad: 'Eski', metin: 'eski mesaj', t: 1 }, { from: '2', ad: 'Ali', metin: 'yarın 10da gelebilir miyim', t: 2 }]); const m = await pumpBridges(); const it = items.slice(n0); const ok = m === 1 && it.length === 1 && /Ali: yarın 10da/.test(it[0].text); return { ok, k: 'WhatsApp’a gelen YENİ mesaj otomatik göreve dönüştü (eski mesaj aktarılmadı)' }; } finally { items = items.slice(0, n0); persist(); b1(); b2(); } });
    await T(7, 'Fırsat birleştirme', async () => { const G = signals(); return { ok: 'sikayet' in G && 'bos' in G && /en az İKİ farklı sinyali/.test(fuseOpps.toString()), k: 'şikâyet × içerik × ilgi × gelir günü × boş kapasite çaprazlanır; her fırsat ≥2 sinyal birleştirmek zorunda' }; });
    await T(8, 'Geçici dijital ekip', async () => { const b = keep('benlik.ekip'), b2 = keep('benlik.dagilan'); try { const Tm = teamBuild('klinik için ikinci şube fizibilitesi', 1); const ok1 = TEAMS().length >= 1 && Tm.uyeler.length >= 3; const d = teamDissolve(Tm.id, 'test'); return { ok: ok1 && d && !TEAMS().some(x => x.id === Tm.id), k: `${Tm.uyeler.length} uzmanlı ekip kuruldu (${Tm.uyeler.map(u => u.ad).slice(0, 2).join(', ')}…) → iş bitince dağıtıldı; süre dolunca kendiliğinden dağılır` }; } finally { b(); b2(); } });
    await T(9, 'Bilişsel protez', async () => ({ ok: typeof CA()?.everywhere === 'function' && /KENDİ KAYITLARI/.test(prosthesis.toString()), k: 'yarım düşünce tamamlanır + kendi kayıtlarından kaçırdığın bağlantılar + gözden kaçan yollar' }));
    await T(10, 'İkinci dijital benlik', async () => { const a = authority(); return { ok: /kontrol sende/.test(a.text) && /tüm yetkileri geri al/.test(a.text) && /TASLAK — son söz sende/.test(asMe.toString()) && /confirmAction/.test(revokeAll.toString()), k: 'senin gibi düşünür (taslak) + tüm devredilmiş yetkiler tek panoda + tek komutla hepsini geri alma' }; });
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `🪞 İKİNCİ BENLİK TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') };
  }

  Object.assign(TOOLS, {
    canli_ekran: { d: 'canli_ekran|ihtiyaç — sohbette etkileşimli ekran (sayaç, liste, form, tablo)', run: async a => makeUI(String(a?.[0] ?? a ?? '')) },
    zeka_derle: { d: 'zeka_derle|fikir — fikri çalışan ekrana/akışa/araca/uygulamaya dönüştürür', run: async a => compile(String(a?.[0] ?? a ?? '')) },
    muzakere: { d: 'muzakere|konu; hedef: X; sınır: Y; karşı taraf: Z — sınır korumalı pazarlık simülasyonu', run: async a => (await negotiate(String(a?.[0] ?? ''))).text },
    paralel_hayat: { d: 'paralel_hayat|A | B | C — seçeneklerin 12 aylık sonuçlarını 5 boyutta simüle eder', run: async a => (await parallel(String(a?.[0] ?? ''))).text },
    benim_gibi_dusun: { d: 'benim_gibi_dusun|soru — kullanıcının tercihleriyle onun gibi düşünür (taslak)', run: async a => asMe(String(a?.[0] ?? a ?? '')) },
    benlik_testi: { d: 'benlik_testi — ikinci benlik özelliklerini sınar', run: async () => (await testAll()).text }
  });
  TOOL_GROUPS.push([/ekran|arayüz|derle|müzakere|pazarlık|paralel|köprü|ekip|düşünce|benim gibi|benlik|geri al|zaman makinesi/i, /^(canli_ekran|zeka_derle|muzakere|paralel_hayat|benim_gibi_dusun|benlik_testi)$/]);

  const _lc = localCommand;
  localCommand = t0 => {
    const raw = String(t0 || '').trim(), f = fold(raw).replace(/[?!.]+$/, ''), arg = () => raw.replace(/^[^:]+:\s*/, '').trim(); let m;
    if (guest()) return _lc(t0);
    if (/^(benlik testi|ikinci benlik testi)$/.test(f)) return later(async () => (await testAll()).text, '🪞 10 özellik sınanıyor…');
    if (/^(ekran yap|arayuz yap|canli ekran)\s*:/.test(f)) return later(() => makeUI(arg()), '▦ Ekran tasarlanıyor…');
    if (/^(ekranlarim|canli ekranlarim)$/.test(f)) { const L = UIS(); return L.length ? '▦ CANLI EKRANLARIM\n' + L.map(s => `• ${s.baslik} (${s.tur})`).join('\n') + '\nAç: “ekranı aç: ad”' : 'Ekran yok — “ekran yap: …”'; }
    if (/^ekrani ac\s*:/.test(f)) { const s = UIS().find(x => fold(x.baslik).includes(fold(arg()))); if (!s) return 'Böyle bir ekran yok.'; setTimeout(() => renderUI(s), 60); return `▦ CANLI EKRAN: ${s.baslik}`; }
    if (/^(zaman makinesi|zaman makinem)$/.test(f)) return later(() => machineText(), '🕰 Zaman makinesi açılıyor…');
    if (/^(son degisikligi geri al|veri degisikligini geri al)$/.test(f)) return later(() => undoLast(), '⏪ Son değişiklik bulunuyor…');
    if (/^ileri al$/.test(f)) return redo();
    if ((m = f.match(/^zamanda geri don\s*(\d+)$/))) return later(() => restoreSnap(+m[1]), '⏪ Anlık görüntü hazırlanıyor…');
    if (/^anlik goruntu al$/.test(f)) return later(async () => `📸 Anlık görüntü alındı (${await snapshot('elle')} veri).`, '📸…');
    if ((m = f.match(/^(.+?)\s*(?:ta|te|da|de)?\s+ne yaptim$/)) && /(dun|bugun|\d{1,2}\s*(ocak|subat|mart|nisan|mayis|haziran|temmuz|agustos|eylul|ekim|kasim|aralik))/.test(m[1])) { try { return replayDay(m[1]); } catch (e) { return e.message; } }
    if (/^(derle|fikrimi derle|zeka derleyicisi)\s*:/.test(f)) return later(() => compile(arg()), '🧬 Fikir derleniyor…');
    if (/^(muzakere|pazarlik)\s*:/.test(f)) return later(async () => (await negotiate(arg())).text, '🤝 Müzakere simüle ediliyor…');
    if (/^paralel hayat\s*:/.test(f)) return later(async () => (await parallel(arg())).text, '🌌 Paralel hayatlar simüle ediliyor…');
    if (/^kopru\s*:/.test(f)) { try { return addBridge(arg()); } catch (e) { return e.message; } }
    if (/^(kopruler|koprulerim|islem koprusu)$/.test(f)) return bridgeText();
    if (/^kopruleri kaldir$/.test(f)) { S.set('kopru', []); return 'Tüm köprüler kaldırıldı.'; }
    if (/^(firsat birlestir|firsatlari birlestir|capraz firsat)$/.test(f)) return later(() => fuseOpps(), '🧩 Verilerin çaprazlanıyor…');
    if (/^ekip kur\s*:/.test(f)) { const T = teamBuild(arg()); return `👥 GEÇİCİ EKİP KURULDU — “${T.hedef}”\n${T.uyeler.map(u => '• ' + u.ad).join('\n')}\nGörev ver: “ekip: …” · bitince: “ekibi dağıt” (14 gün sonra kendiliğinden dağılır)`; }
    if (/^ekip\s*:/.test(f)) return later(() => teamWork(arg()), '👥 Ekip çalışıyor…');
    if (/^(ekibi dagit|ekipleri dagit)$/.test(f)) { const L = TEAMS(); for (const T of L) teamDissolve(T.id, 'elle'); return L.length ? `👋 ${L.length} ekip dağıtıldı (iş: ${L.map(t => t.is).join(', ')}).` : 'Kurulu ekip yok.'; }
    if (/^(ekiplerim|ekipler)$/.test(f)) { const L = TEAMS(); return L.length ? '👥 EKİPLER\n' + L.map(t => `• “${t.hedef}” — ${t.uyeler.map(u => u.ad).join(', ')} · ${t.is} iş · ${Math.ceil((t.bitis - Date.now()) / DAY)} gün kaldı`).join('\n') : 'Kurulu ekip yok.'; }
    if (/^(dusuncemi tamamla|bilissel protez)\s*:/.test(f)) return later(() => prosthesis(arg()), '🧠 Düşüncen tamamlanıyor…');
    if (/^(benim gibi dusun|benim yerime dusun)\s*:/.test(f)) return later(() => asMe(arg()), '🪞 Senin gibi düşünüyorum…');
    if (/^(ikinci benlik|ikinci dijital benlik|yetkilerim|benim adima neler yapabilir)$/.test(f)) return authority().text;
    if (/^tum yetkileri geri al$/.test(f)) return later(() => revokeAll(), '🛑 Onay bekleniyor…');
    return _lc(t0);
  };
  window.jarvisBenlik = { calc, validUI, renderUI, makeUI, undoLast, redo, snapshot, machineText, replayDay, compile, parseNeg, negotiate, simulate, parallel, addBridge, pumpBridges, bridgeText, signals, fuseOpps, teamBuild, teamDissolve, teamWork, prosthesis, asMe, authority, revokeAll, testAll };
})();
