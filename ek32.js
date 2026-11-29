'use strict';
/* SATÜRN 32 — STÜDYO: mimar · mühendis · grafiker
 *  1) MİMARİ KAT PLANI (ölçülü, kendi yerleşim algoritması — yapay zekâ çizimi değil):
 *     “3+1 daire 120 m² 2 banyo balkon” → oda programı (yönetmelik asgarileriyle) → gündüz/gece bölgeli yerleşim
 *     (kare-yakın ağaç haritası + koridor) → duvarlar, kapı (açılış yayıyla), pencere, oda adı + m² + ölçü, dış ölçü çizgileri,
 *     kuzey oku, ölçek çubuğu, alan tablosu. Çıktı: SVG / PNG (2×) / DXF (AutoCAD). Sözle değiştir: “planı değiştir: salonu büyüt”.
 *  2) MÜHENDİSLİK DİYAGRAMLARI: kiriş için yük, kesme (V) ve moment (M) diyagramları (bilim çekirdeğindeki hesaplarla).
 *  3) GRAFİKER: renk teorisine dayalı palet (tamamlayıcı/analog/üçlü/ayrık tamamlayıcı/tek renk) + WCAG kontrast denetimi +
 *     CSS değişkenleri; marka kimliği kiti (palet + yazı tipi eşleşmesi + 3 logo taslağı).
 *  4) MİMARİ GÖRSELLEŞTİRME: fotogerçekçi mimari render istemi (lens, ışık, malzeme, render motoru dili) ile görsel üretim. */
(() => {
  const SB = window.SB;
  const guest = () => !!window.jarvisUltra?.guest?.();
  const f1 = v => (Math.round(v * 100) / 100).toLocaleString('tr-TR');
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const show = (text, svg) => { const n = bubble('ai', text); try { answerTools(n.el, text); } catch {} if (svg) { const b = el('div', { class: 'plot30', style: 'background:#fff' }); b.innerHTML = svg; n.el.append(b); } return n; };
  const dl = (blob, name) => { const a = el('a', { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 3000); };

  /* ======================= 1) KAT PLANI ======================= */
  const TYPES = { salon: ['Salon', 'gunduz', '#fdf3e1'], mutfak: ['Mutfak', 'gunduz', '#e8f4ec'], 'salon+mutfak': ['Salon + Açık mutfak', 'gunduz', '#fdf3e1'], antre: ['Antre', 'gunduz', '#f1f1f1'], balkon: ['Balkon', 'gunduz', '#eef6fb'], yemek: ['Yemek', 'gunduz', '#fbefe6'], kiler: ['Kiler', 'gunduz', '#f1f1f1'],
    yatak: ['Yatak odası', 'gece', '#eaf0fb'], ebeveyn: ['Ebeveyn yatak', 'gece', '#e3eafa'], cocuk: ['Çocuk odası', 'gece', '#eef3fd'], banyo: ['Banyo', 'gece', '#e3f4f7'], ebanyo: ['Ebeveyn banyo', 'gece', '#e3f4f7'], wc: ['WC', 'gece', '#e3f4f7'], calisma: ['Çalışma', 'gece', '#f3eefb'], giyinme: ['Giyinme', 'gece', '#f3f3f3'], koridor: ['Koridor', 'koridor', '#f6f6f6'],
    ofis: ['Ofis', 'gece', '#eef3fd'], toplanti: ['Toplantı', 'gunduz', '#fdf3e1'], bekleme: ['Bekleme', 'gunduz', '#f1f1f1'], depo: ['Depo', 'gece', '#f1f1f1'], diger: ['Oda', 'gece', '#f3f3f3'] };
  // Planlı Alanlar İmar Yönetmeliği’ne yakın asgari net alanlar (m²)
  const MIN = { salon: 16, 'salon+mutfak': 22, mutfak: 6, yatak: 9, ebeveyn: 12, cocuk: 9, banyo: 3.5, ebanyo: 3.5, wc: 1.5, antre: 3, koridor: 3, balkon: 3, calisma: 7, kiler: 1.5, giyinme: 3, yemek: 8, ofis: 9, toplanti: 12, bekleme: 8, depo: 2, diger: 6 };
  const NUMW = { bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6 };
  function program(req) {
    const t = String(req).toLocaleLowerCase('tr-TR');
    const k = +((t.match(/(\d)\s*\+\s*(\d)/) || [])[1] || (t.match(/(\d|bir|iki|üç|dört|beş)\s*(?:yatak odalı|odalı)/) || []).map(x => NUMW[x] || +x)[1] || 2);
    let A = +((t.match(/(\d{2,4})\s*(?:m2|m²|metrekare|metre kare)/) || [])[1] || 0) || (45 + k * 25);
    const nb = +((t.match(/(\d|iki|üç)\s*banyo/) || []).map(x => NUMW[x] || +x)[1] || (A >= 110 || k >= 3 ? 2 : 1));
    const acik = /açık mutfak|amerikan mutfak/.test(t), balkon = !/balkonsuz/.test(t) && (/balkon/.test(t) || A >= 70), calisma = /çalışma odası|ofis odası/.test(t), kiler = /kiler/.test(t), wc = /wc|misafir tuvalet/.test(t) || A >= 120;
    const R = [];
    if (acik) R.push(['salon+mutfak', 0.36]); else { R.push(['salon', 0.25]); R.push(['mutfak', 0.105]); }
    R.push(['antre', 0.05]); R.push(['koridor', 0.065]);
    for (let i = 0; i < k; i++) R.push([i === 0 && k > 1 ? 'ebeveyn' : k > 2 && i === k - 1 ? 'cocuk' : 'yatak', i === 0 ? 0.135 : 0.105]);
    R.push(['banyo', 0.055]); if (nb > 1) R.push(['ebanyo', 0.04]);
    if (wc) R.push(['wc', 0.02]); if (balkon) R.push(['balkon', 0.05]); if (calisma) R.push(['calisma', 0.08]); if (kiler) R.push(['kiler', 0.02]);
    const sw = R.reduce((s, r) => s + r[1], 0);
    let rooms = R.map(([tur, w], i) => ({ id: 'r' + i, tur, ad: TYPES[tur][0] + (R.filter(x => x[0] === tur).length > 1 ? ' ' + (R.slice(0, i + 1).filter(x => x[0] === tur).length) : ''), m2: Math.max(MIN[tur] || 4, A * w / sw) }));
    const sum = rooms.reduce((s, r) => s + r.m2, 0); if (sum > A) { const flex = rooms.filter(r => r.m2 > (MIN[r.tur] || 4) * 1.15); const extra = sum - A, fs = flex.reduce((s, r) => s + r.m2, 0); for (const r of flex) r.m2 -= extra * r.m2 / fs; }
    return { ad: `${k}+1 daire · ${A} m² net`, odalar: rooms.map(r => ({ ...r, m2: Math.round(r.m2 * 10) / 10 })), hedef: A };
  }
  async function aiProgram(req, prev) {
    if (!window.jarvisWebResearch?.askWeb && typeof gemini !== 'function') throw Error('yapay zekâ yok');
    const ask = `Sen deneyimli bir mimarsın. ${prev ? 'MEVCUT PROGRAM:\n' + JSON.stringify(prev) + '\nİSTENEN DEĞİŞİKLİK: ' + req : 'İSTEK: ' + req}
Bir kat için oda programı çıkar (Türkiye Planlı Alanlar İmar Yönetmeliği asgarilerine uy: yatak ≥ 9 m², oturma ≥ 12 m², mutfak ≥ 5 m², banyo ≥ 3,5 m², WC ≥ 1,2 m²).
Tür değerlerinden birini kullan: ${Object.keys(TYPES).join(', ')}. Konutta koridor ve antre olsun.
YALNIZ JSON: {"ad":"kısa başlık","odalar":[{"ad":"Salon","tur":"salon","m2":28}]}`;
    const r = await withTimeout(window.jarvisWebResearch.askWeb('Mimari programlama uzmanı. Yalnız geçerli JSON döndür.', ask, 'quick', false), 60000, 'mimari program geç kaldı');
    const j = (() => { const s = String(r?.text || ''); try { return JSON.parse(s); } catch {} try { return JSON.parse((s.match(/\{[\s\S]*\}/) || ['{}'])[0]); } catch { return {}; } })();
    const rooms = (j.odalar || []).filter(o => o && +o.m2 > 0).slice(0, 18).map((o, i) => { const tur = TYPES[o.tur] ? o.tur : 'diger'; return { id: 'r' + i, tur, ad: String(o.ad || TYPES[tur][0]).slice(0, 24), m2: Math.max(1, Math.min(200, +o.m2)) }; });
    if (rooms.length < 2) throw Error('Oda programı çıkarılamadı');
    return { ad: String(j.ad || 'Kat planı').slice(0, 60), odalar: rooms, hedef: rooms.reduce((s, r) => s + r.m2, 0) };
  }
  // kare-yakın ağaç haritası (Bruls ve ark.)
  function squarify(items, x, y, w, h) {
    const out = [], total = items.reduce((s, i) => s + i.a, 0); if (!items.length) return out;
    const scale = w * h / total, list = items.map(i => ({ ...i, s: i.a * scale }));
    const worst = (row, side) => { const sum = row.reduce((s, r) => s + r.s, 0), mx = Math.max(...row.map(r => r.s)), mn = Math.min(...row.map(r => r.s)); return Math.max(side * side * mx / (sum * sum), sum * sum / (side * side * mn)); };
    let row = [], rx = x, ry = y, rw = w, rh = h;
    const layout = r => { const sum = r.reduce((s, q) => s + q.s, 0); if (rw >= rh) { const cw = sum / rh; let cy = ry; for (const q of r) { const qh = q.s / cw; out.push({ ...q, x: rx, y: cy, w: cw, h: qh }); cy += qh; } rx += cw; rw -= cw; } else { const ch = sum / rw; let cx = rx; for (const q of r) { const qw = q.s / ch; out.push({ ...q, x: cx, y: ry, w: qw, h: ch }); cx += qw; } ry += ch; rh -= ch; } };
    for (const it of list) { const side = Math.min(rw, rh); if (!row.length || worst([...row, it], side) <= worst(row, side)) row.push(it); else { layout(row); row = [it]; } }
    if (row.length) layout(row);
    return out;
  }
  // Profesyonel daire şeması (soldan sağa): [GÜNDÜZ bölgesi | ISLAK hacim şeridi | KORİDOR | YATAK şeridi]
  //  · giriş holü gündüz+ıslak bölgenin altında koridora bitişik şerit · her yatak odası ve her ıslak hacim koridora açılır
  //  · balkon salonun dış cephesine taşan çıkma (korkuluk) · ıslak şerit artanı “Çamaşır/depo” olur
  const WET = ['banyo', 'ebanyo', 'wc'], DAYT = r => TYPES[r.tur][1] === 'gunduz' && r.tur !== 'balkon' && r.tur !== 'antre';
  function stack(list, x, y, w, h, fill = true) { // dikey yığın: her oda tam genişlik
    const tot = list.reduce((s, r) => s + r.a, 0), k = fill ? h * w / tot : 1, out = []; let cy = y;
    for (const r of list) { const rh = r.a * k / w; out.push({ ...r, x, y: cy, w, h: rh }); cy += rh; }
    return out;
  }
  function layoutAt(P, H0) {
    const rooms = P.odalar.map(r => ({ ...r, a: r.m2 })), get = f => rooms.filter(f);
    const day = get(DAYT).sort((a, b) => b.a - a.a), antre = get(r => r.tur === 'antre')[0], balk = get(r => r.tur === 'balkon')[0];
    const wet = get(r => WET.includes(r.tur)), bed = get(r => !DAYT(r) && !WET.includes(r.tur) && !['antre', 'balkon', 'koridor'].includes(r.tur)).sort((a, b) => b.a - a.a);
    const office = !bed.length && !wet.length; // ofis/dükkân gibi programlar: tek bölge
    const inner = rooms.filter(r => r.tur !== 'balkon').reduce((s, r) => s + r.a, 0);
    let H = H0;
    if (office) { const all = rooms.filter(r => r.tur !== 'balkon'), W0 = inner / H; return { rooms: squarify(all.sort((a, b) => b.a - a.a), 0, 0, W0, H).map(r => ({ ...r })), W: W0, H }; }
    if (bed.length >= 4) { bed.sort((a, b) => a.a - b.a); wet.unshift(bed.shift()); bed.sort((a, b) => b.a - a.a); } // çok odalıda en küçük oda (çalışma) ıslak şeride: o da koridora açılır, kat dengelenir
    const wetMin = wet.some(r => !WET.includes(r.tur)) ? 2.8 : 1.6;
    const aWet = wet.reduce((s, r) => s + r.a, 0), aBed = bed.reduce((s, r) => s + r.a, 0), aAnt = antre ? antre.a : 0;
    const mut = day.find(r => r.tur === 'mutfak'), upper = day.filter(r => r !== mut), aUp = upper.reduce((s, r) => s + r.a, 0), aMut = mut ? mut.a : 0;
    const wCor = 1.2;
    if (bed.length >= 2) H = Math.min(Math.max(H, aBed / 5.0), aBed / 3.0); // yatak şeridi 3,0–5,0 m genişlikte
    const wBed = bed.length ? Math.max(3.0, aBed / H) : 0, bedFill = aBed / wBed >= H - 1.2; // tek/az yatak odasında şerit 3 m; artan giyinme/depo olur
    // alt sıra: [mutfak | giriş holü] — mutfak salona, hol koridora açılır. Ölçüler kısa bir yinelemeyle oturur.
    let hr = 2.8, wDay = 4, wWet = 1.8;
    for (let i = 0; i < 12; i++) { wDay = Math.max(3.6, aUp / Math.max(1, H - hr)); wWet = wet.length ? Math.max(wetMin, Math.min(Math.max(2.8, wetMin), aWet / Math.max(1, H - hr))) : 0; hr = Math.max(2.6, Math.min(3.4, (aMut + aAnt) / Math.max(1, wDay + wWet))); }
    if (!mut && antre) hr = Math.max(1.6, Math.min(3, aAnt / Math.max(1, wWet || 1.6)));
    const W = wDay + wWet + wCor + wBed, out = [];
    out.push(...squarify(upper.sort((a, b) => a.a - b.a), 0, 0, wDay, H - (mut ? hr : 0))); // küçükten büyüğe: salon en altta, mutfağa komşu
    if (wet.length) {
      const avail = H - hr, need = aWet / wWet;
      if (avail - need >= 1.2) { out.push(...stack(wet, wDay, 0, wWet, need, false)); out.push({ id: 'rdepo', tur: 'depo', ad: 'Çamaşır / depo', a: (avail - need) * wWet, x: wDay, y: need, w: wWet, h: avail - need }); }
      else out.push(...stack(wet, wDay, 0, wWet, avail));
    }
    if (mut) { const wm = Math.max(2.6, Math.min(wDay + wWet - 1.4, aMut / hr)); out.push({ ...mut, x: 0, y: H - hr, w: wm, h: hr }); if (antre) out.push({ ...antre, x: wm, y: H - hr, w: wDay + wWet - wm, h: hr }); }
    else if (antre) { const wa = wWet || 1.6; out.push({ ...antre, x: wDay + wWet - wa, y: H - hr, w: wa, h: hr }); if (!wet.length) {} }
    out.push({ id: 'rkor', tur: 'koridor', ad: 'Koridor', a: wCor * H, x: wDay + wWet, y: 0, w: wCor, h: H });
    if (bedFill) out.push(...stack(bed, wDay + wWet + wCor, 0, wBed, H)); else { const hb2 = aBed / wBed; out.push(...stack(bed, wDay + wWet + wCor, 0, wBed, hb2, false)); out.push({ id: 'rgiy', tur: 'giyinme', ad: 'Giyinme / depo', a: wBed * (H - hb2), x: wDay + wWet + wCor, y: hb2, w: wBed, h: H - hb2 }); }
    // balkon: salonun dış cephesine (sol ya da üst) taşan çıkma
    if (balk) { const sal = out.find(r => /salon/.test(r.tur)) || out[0], dep = 1.5; if (sal.x < EPS) { const len = Math.min(sal.h, Math.max(2, balk.a / dep)); out.push({ ...balk, x: -dep, y: sal.y + (sal.h - len) / 2, w: dep, h: len, cikma: true }); } else { const len = Math.min(sal.w, Math.max(2, balk.a / dep)); out.push({ ...balk, x: sal.x + (sal.w - len) / 2, y: -dep, w: len, h: dep, cikma: true }); } }
    return { rooms: out.map(r => ({ ...r, x: +r.x.toFixed(3), y: +r.y.toFixed(3), w: +r.w.toFixed(3), h: +r.h.toFixed(3) })), W, H };
  }  // küçük daire (en çok 1 yatak odası): [GÜNDÜZ | yatak (üst) + hol·banyo (alt)] — koridor yok, hol dağıtır
  function layoutSmall(P, H) {
    const rooms = P.odalar.map(r => ({ ...r, a: r.m2 })), get = f => rooms.filter(f);
    const day = get(DAYT).sort((a, b) => a.a - b.a), antre = get(r => r.tur === 'antre')[0], balk = get(r => r.tur === 'balkon')[0];
    const wet = get(r => WET.includes(r.tur)), bed = get(r => !DAYT(r) && !WET.includes(r.tur) && !['antre', 'balkon', 'koridor'].includes(r.tur));
    const aDay = day.reduce((s, r) => s + r.a, 0), aR = bed.reduce((s, r) => s + r.a, 0) + wet.reduce((s, r) => s + r.a, 0) + (antre?.a || 0);
    const wDay = aDay / H, wR = Math.max(3.0, aR / H), hr = Math.max(2.0, Math.min(H - 2.6, ((antre?.a || 0) + wet.reduce((s, r) => s + r.a, 0)) / wR)), out = [];
    out.push(...squarify(day, 0, 0, wDay, H));
    out.push(...stack(bed, wDay, 0, wR, H - hr));
    const wa = antre ? Math.max(1.3, Math.min(wR - 1.5 * wet.length, antre.a / hr)) : 0;
    if (antre) out.push({ ...antre, x: wDay, y: H - hr, w: wa, h: hr });
    let cx = wDay + wa; const ws = wet.reduce((s, r) => s + r.a, 0) || 1;
    for (const r of wet) { const w = (wR - wa) * r.a / ws; out.push({ ...r, x: cx, y: H - hr, w, h: hr }); cx += w; }
    if (balk) { const sal = out.find(r => /salon/.test(r.tur)) || out[0], dep = 1.5, len = Math.min(sal.h, Math.max(2, balk.a / dep)); out.push({ ...balk, x: -dep, y: sal.y + (sal.h - len) / 2, w: dep, h: len, cikma: true }); }
    return { rooms: out.map(r => ({ ...r, x: +r.x.toFixed(3), y: +r.y.toFixed(3), w: +r.w.toFixed(3), h: +r.h.toFixed(3) })), W: wDay + wR, H };
  }
  // kat derinliği araması: hedef alana en yakın, oranı dengeli, odaları yeterince geniş yerleşimi seç
  function layoutPlan(P) {
    const inner = P.odalar.filter(r => r.tur !== 'balkon').reduce((s, r) => s + r.m2, 0), target = P.hedef || inner;
    let best = null;
    for (let H = 4; H <= 16; H += 0.1) {
      const small = P.odalar.filter(r => !DAYT(r) && !WET.includes(r.tur) && !['antre', 'balkon', 'koridor'].includes(r.tur)).length <= 1 && P.odalar.some(r => WET.includes(r.tur));
      const L = small ? layoutSmall({ ...P, odalar: P.odalar.filter(r => r.tur !== 'koridor') }, H) : layoutAt(P, H), rooms = L.rooms.filter(r => !r.cikma), area = rooms.reduce((s2, r) => s2 + r.w * r.h, 0), asp = Math.max(L.W / L.H, L.H / L.W);
      let pen = Math.abs(area - target) / target * 4 + Math.max(0, asp - 1.6) * 0.6;
      for (const r of rooms) { const mn = Math.min(r.w, r.h), need = /salon|yatak|ebeveyn|cocuk|calisma|ofis|toplanti/.test(r.tur) ? 2.8 : /mutfak/.test(r.tur) ? 2.4 : /banyo/.test(r.tur) ? 1.5 : /antre/.test(r.tur) ? 1.4 : 0.9; if (mn < need) pen += (need - mn) * 0.8; if (Math.max(r.w, r.h) / mn > 3.2 && !/koridor/.test(r.tur)) pen += 0.15; if (/salon|ebeveyn|yatak|cocuk/.test(r.tur) && Math.max(r.w, r.h) / mn > 1.9) pen += (Math.max(r.w, r.h) / mn - 1.9) * 0.35; }
      if (!best || pen < best.pen) best = { ...L, pen };
    }
    return best;
  }

  const EPS = 0.02;
  function sharedEdge(a, b) {
    if (Math.abs(a.x + a.w - b.x) < EPS || Math.abs(b.x + b.w - a.x) < EPS) { const x = Math.abs(a.x + a.w - b.x) < EPS ? a.x + a.w : a.x, y1 = Math.max(a.y, b.y), y2 = Math.min(a.y + a.h, b.y + b.h); if (y2 - y1 > 0.95) return { v: true, x, y1, y2 }; }
    if (Math.abs(a.y + a.h - b.y) < EPS || Math.abs(b.y + b.h - a.y) < EPS) { const y = Math.abs(a.y + a.h - b.y) < EPS ? a.y + a.h : a.y, x1 = Math.max(a.x, b.x), x2 = Math.min(a.x + a.w, b.x + b.w); if (x2 - x1 > 0.95) return { v: false, y, x1, x2 }; }
    return null;
  }
  function doorsFor(L) {
    const R = L.rooms, by = t => R.filter(r => r.tur === t), doors = [], has = new Set(), add = (a, b, why) => { if (!a || !b) return false; const k = [a.id, b.id].sort().join(); if (has.has(k)) return true; const e = sharedEdge(a, b); if (!e) return false; has.add(k); doors.push({ a, b, e, why }); return true; };
    const ent = by('antre')[0], hub = by('koridor')[0] || ent, liv = by('salon')[0] || by('salon+mutfak')[0] || R.find(r => DAYT(r));
    for (const r of R) if (hub && (WET.includes(r.tur) || TYPES[r.tur][1] === 'gece' || r.tur === 'depo') && r.tur !== 'koridor') add(r, hub);
    if (ent) { if (hub !== ent) add(ent, hub); if (!add(ent, liv)) { const d0 = R.filter(r => DAYT(r) && sharedEdge(r, ent)).sort((a, b) => b.w * b.h - a.w * a.h)[0]; add(ent, d0); } }
    for (const m of by('mutfak')) if (!add(m, liv)) add(m, ent);
    for (const b of by('balkon')) { const nb = R.filter(r => r !== b && sharedEdge(r, b)).sort((x, y) => (/salon/.test(y.tur) - /salon/.test(x.tur)) || (y.w * y.h - x.w * x.h))[0]; add(b, nb); }
    // ulaşılamayan gündüz odası (yemek, kiler, toplantı…): en büyük komşudan
    const reach = new Set([ent?.id || liv?.id || R[0].id]); let grow = true; while (grow) { grow = false; for (const d of doors) { if (reach.has(d.a.id) && !reach.has(d.b.id)) { reach.add(d.b.id); grow = true; } if (reach.has(d.b.id) && !reach.has(d.a.id)) { reach.add(d.a.id); grow = true; } } }
    for (let pass = 0; pass < 3; pass++) for (const r of R) if (!reach.has(r.id)) { const nb = R.filter(q => q !== r && reach.has(q.id) && !WET.includes(q.tur) && !(WET.includes(r.tur) && q.tur !== 'koridor') && sharedEdge(r, q)).sort((a, b) => (b.tur === 'koridor') - (a.tur === 'koridor') || (b.w * b.h - a.w * a.h))[0]; if (nb && add(r, nb)) reach.add(r.id); }
    return doors;
  }
  function planSvg(P, L, doors) {
    const minX = Math.min(0, ...L.rooms.map(r => r.x)), minY = Math.min(0, ...L.rooms.map(r => r.y)), S = 56, M = 80, W = Math.max(780, (L.W - minX) * S + 2 * M), H = (L.H - minY) * S + 2 * M + 150, X = x => M + (x - minX) * S, Y = y => M + (y - minY) * S, EXT = 0.25 * S, INT = 0.1 * S;
    let g = `<rect width="${W}" height="${H}" fill="#ffffff"/>`;
    for (const r of L.rooms) g += `<rect x="${X(r.x)}" y="${Y(r.y)}" width="${r.w * S}" height="${r.h * S}" fill="${TYPES[r.tur]?.[2] || '#f3f3f3'}"/>`;
    // iç duvarlar
    for (const r of L.rooms) g += r.cikma ? `<rect x="${X(r.x)}" y="${Y(r.y)}" width="${r.w * S}" height="${r.h * S}" fill="none" stroke="#5a7a90" stroke-width="3" stroke-dasharray="2 0"/><rect x="${X(r.x) + 4}" y="${Y(r.y) + 4}" width="${r.w * S - 8}" height="${r.h * S - 8}" fill="none" stroke="#5a7a90" stroke-width="1"/>` : `<rect x="${X(r.x)}" y="${Y(r.y)}" width="${r.w * S}" height="${r.h * S}" fill="none" stroke="#2b2b2b" stroke-width="${INT}"/>`;
    // dış duvar
    g += `<rect x="${X(0)}" y="${Y(0)}" width="${L.W * S}" height="${L.H * S}" fill="none" stroke="#111" stroke-width="${EXT}"/>`;
    // pencereler: dış kenardaki odalarda (koridor, wc, kiler hariç)
    const winOK = r => !r.cikma && !['koridor', 'wc', 'kiler', 'antre', 'depo', 'giyinme'].includes(r.tur);
    for (const r of L.rooms) {
      if (!winOK(r)) continue;
      const sides = [[r.y < EPS, 'top'], [Math.abs(r.y + r.h - L.H) < EPS, 'bot'], [r.x < EPS, 'left'], [Math.abs(r.x + r.w - L.W) < EPS, 'right']].filter(s => s[0]).map(s => s[1]);
      const side = sides.find(s => (s === 'top' || s === 'bot' ? r.w : r.h) >= 1.6) || sides[0]; if (!side) continue;
      const horiz = side === 'top' || side === 'bot', len = Math.min(r.tur === 'balkon' ? 2.4 : 1.8, (horiz ? r.w : r.h) * 0.6), c = horiz ? r.x + r.w / 2 : r.y + r.h / 2;
      if (horiz) { const y = Y(side === 'top' ? 0 : L.H); g += `<rect x="${X(c - len / 2)}" y="${y - EXT / 2}" width="${len * S}" height="${EXT}" fill="#fff"/><line x1="${X(c - len / 2)}" y1="${y - 3}" x2="${X(c + len / 2)}" y2="${y - 3}" stroke="#1d6fb8" stroke-width="2"/><line x1="${X(c - len / 2)}" y1="${y + 3}" x2="${X(c + len / 2)}" y2="${y + 3}" stroke="#1d6fb8" stroke-width="2"/>`; }
      else { const x = X(side === 'left' ? 0 : L.W); g += `<rect x="${x - EXT / 2}" y="${Y(c - len / 2)}" width="${EXT}" height="${len * S}" fill="#fff"/><line x1="${x - 3}" y1="${Y(c - len / 2)}" x2="${x - 3}" y2="${Y(c + len / 2)}" stroke="#1d6fb8" stroke-width="2"/><line x1="${x + 3}" y1="${Y(c - len / 2)}" x2="${x + 3}" y2="${Y(c + len / 2)}" stroke="#1d6fb8" stroke-width="2"/>`; }
      r.win = { side, len };
    }
    // kapılar: duvarda 0,9 m boşluk + açılış yayı (giriş kapısı 1,0 m)
    for (const d of doors) {
      if (d.a.cikma || d.b.cikma) continue;
      const e = d.e, w = /banyo|wc/.test(d.a.tur + d.b.tur) ? 0.8 : 0.9;
      if (e.v) { const c = (e.y1 + e.y2) / 2, y0 = c - w / 2; g += `<rect x="${X(e.x) - INT}" y="${Y(y0)}" width="${INT * 2}" height="${w * S}" fill="#fff"/><path d="M${X(e.x)} ${Y(y0)} L${X(e.x) + w * S} ${Y(y0)} A${w * S} ${w * S} 0 0 1 ${X(e.x)} ${Y(y0 + w)}" fill="none" stroke="#6b6b6b" stroke-width="1.4"/>`; }
      else { const c = (e.x1 + e.x2) / 2, x0 = c - w / 2; g += `<rect x="${X(x0)}" y="${Y(e.y) - INT}" width="${w * S}" height="${INT * 2}" fill="#fff"/><path d="M${X(x0)} ${Y(e.y)} L${X(x0)} ${Y(e.y) + w * S} A${w * S} ${w * S} 0 0 0 ${X(x0 + w)} ${Y(e.y)}" fill="none" stroke="#6b6b6b" stroke-width="1.4"/>`; }
    }
    for (const d of doors) if (d.a.cikma || d.b.cikma) { const e = d.e; if (e.v) g += `<rect x="${X(e.x) - EXT / 2 - 1}" y="${Y((e.y1 + e.y2) / 2 - 0.9)}" width="${EXT + 2}" height="${1.8 * S}" fill="#fff"/><line x1="${X(e.x)}" y1="${Y((e.y1 + e.y2) / 2 - 0.9)}" x2="${X(e.x)}" y2="${Y((e.y1 + e.y2) / 2 + 0.9)}" stroke="#1d6fb8" stroke-width="3"/>`; else g += `<rect x="${X((e.x1 + e.x2) / 2 - 0.9)}" y="${Y(e.y) - EXT / 2 - 1}" width="${1.8 * S}" height="${EXT + 2}" fill="#fff"/><line x1="${X((e.x1 + e.x2) / 2 - 0.9)}" y1="${Y(e.y)}" x2="${X((e.x1 + e.x2) / 2 + 0.9)}" y2="${Y(e.y)}" stroke="#1d6fb8" stroke-width="3"/>`; }
    // giriş kapısı (antre dış duvarı)
    const ent = L.rooms.find(r => r.tur === 'antre');
    if (ent && Math.abs(ent.y + ent.h - L.H) < EPS) { const c = ent.x + Math.min(1.2, ent.w / 4), x0 = c - 0.5; g += `<rect x="${X(x0)}" y="${Y(L.H) - EXT}" width="${S}" height="${EXT * 2}" fill="#fff"/><path d="M${X(x0)} ${Y(L.H)} L${X(x0)} ${Y(L.H) - S} A${S} ${S} 0 0 1 ${X(x0 + 1)} ${Y(L.H)}" fill="none" stroke="#111" stroke-width="2"/><text x="${X(c)}" y="${Y(L.H) + 26}" text-anchor="middle" font-size="12" fill="#c0392b" font-weight="700">GİRİŞ ▲</text>`; }
    // etiketler
    for (const r of L.rooms) {
      const cx = X(r.x + r.w / 2), cy = Y(r.y + r.h / 2), small = r.w < 1.8 || r.h < 1.6, fs = small ? 10 : 13;
      const name = r.ad.length > (small ? 10 : 18) ? r.ad.slice(0, small ? 9 : 17) + '…' : r.ad;
      g += `<text x="${cx}" y="${cy - (small ? 2 : 8)}" text-anchor="middle" font-size="${fs}" font-weight="700" fill="#1b1b1b">${esc(name)}</text><text x="${cx}" y="${cy + (small ? 10 : 10)}" text-anchor="middle" font-size="${fs - 1}" fill="#333">${f1(r.w * r.h)} m²</text>${small ? '' : `<text x="${cx}" y="${cy + 26}" text-anchor="middle" font-size="10.5" fill="#777">${f1(r.w)} × ${f1(r.h)} m</text>`}`;
    }
    // dış ölçüler
    const dim = (x1, y1, x2, y2, label, vert) => { let s = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#444" stroke-width="1"/>`; for (const [x, y] of [[x1, y1], [x2, y2]]) s += vert ? `<line x1="${x - 6}" y1="${y}" x2="${x + 6}" y2="${y}" stroke="#444"/>` : `<line x1="${x}" y1="${y - 6}" x2="${x}" y2="${y + 6}" stroke="#444"/>`; s += vert ? `<text x="${x1 - 8}" y="${(y1 + y2) / 2}" font-size="12" fill="#222" text-anchor="middle" transform="rotate(-90 ${x1 - 8} ${(y1 + y2) / 2})">${label}</text>` : `<text x="${(x1 + x2) / 2}" y="${y1 - 8}" font-size="12" fill="#222" text-anchor="middle">${label}</text>`; return s; };
    g += dim(X(0), Y(minY) - 34, X(L.W), Y(minY) - 34, f1(L.W) + ' m');
    g += dim(X(minX) - 34, Y(0), X(minX) - 34, Y(L.H), f1(L.H) + ' m', true);
    // kuzey oku + ölçek
    const nx = W - M + 30, ny = M - 30; g += `<g transform="translate(${nx} ${ny})"><path d="M0 -16 L8 10 L0 4 L-8 10 Z" fill="#111"/><text x="0" y="26" font-size="12" text-anchor="middle" font-weight="700">K</text></g>`;
    const sy = Y(L.H) + 54; g += `<rect x="${M}" y="${sy}" width="${S}" height="6" fill="#111"/><rect x="${M + S}" y="${sy}" width="${S}" height="6" fill="#fff" stroke="#111"/><rect x="${M + 2 * S}" y="${sy}" width="${3 * S}" height="6" fill="#111"/><text x="${M}" y="${sy + 20}" font-size="11">0</text><text x="${M + S}" y="${sy + 20}" font-size="11">1</text><text x="${M + 2 * S}" y="${sy + 20}" font-size="11">2</text><text x="${M + 5 * S}" y="${sy + 20}" font-size="11">5 m</text>`;
    // başlık + alan tablosu
    const net = L.rooms.filter(r => !r.cikma).reduce((s, r) => s + r.w * r.h, 0), cik = L.rooms.filter(r => r.cikma).reduce((s, r) => s + r.w * r.h, 0), brut = (L.W + 0.5) * (L.H + 0.5);
    g += `<text x="${M}" y="${sy + 52}" font-size="16" font-weight="700" fill="#111">${esc(P.ad)}</text><text x="${M}" y="${sy + 72}" font-size="12" fill="#444">Net iç alan ${f1(net)} m²${cik ? ` + balkon ${f1(cik)} m²` : ''} · yaklaşık brüt ${f1(brut)} m² (dış duvar 25 cm) · ${L.rooms.length} hacim · Ölçek grafiktedir</text><text x="${M}" y="${sy + 90}" font-size="10.5" fill="#888">SATÜRN Stüdyo · ön tasarım şemasıdır; uygulama projesi için mimar onayı ve İmar Yönetmeliği kontrolü gerekir.</text>`;
    return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.round(W)} ${Math.round(H)}" width="${Math.round(W)}" height="${Math.round(H)}" font-family="Inter, 'Segoe UI', Roboto, Arial, sans-serif">${g}</svg>`, net, brut };
  }
  // DXF (AutoCAD R12, metre): odalar çizgi, etiketler metin, kapılar yay
  function planDxf(L, doors) {
    const o = ['0', 'SECTION', '2', 'HEADER', '9', '$INSUNITS', '70', '6', '0', 'ENDSEC', '0', 'SECTION', '2', 'ENTITIES'];
    const line = (x1, y1, x2, y2, layer = 'DUVAR') => o.push('0', 'LINE', '8', layer, '10', x1.toFixed(3), '20', (-y1).toFixed(3), '30', '0', '11', x2.toFixed(3), '21', (-y2).toFixed(3), '31', '0');
    const text = (x, y, h, s, layer = 'METIN') => o.push('0', 'TEXT', '8', layer, '10', x.toFixed(3), '20', (-y).toFixed(3), '30', '0', '40', String(h), '1', s.replace(/[^\x20-\x7EçğıöşüÇĞİÖŞÜ²×]/g, ''), '72', '1', '11', x.toFixed(3), '21', (-y).toFixed(3), '31', '0');
    const seen = new Set();
    for (const r of L.rooms) for (const [a, b, c, d] of [[r.x, r.y, r.x + r.w, r.y], [r.x + r.w, r.y, r.x + r.w, r.y + r.h], [r.x, r.y + r.h, r.x + r.w, r.y + r.h], [r.x, r.y, r.x, r.y + r.h]]) { const k = [a, b, c, d].map(v => v.toFixed(2)).join(); if (!seen.has(k)) { seen.add(k); line(a, b, c, d); } }
    for (const r of L.rooms) { text(r.x + r.w / 2, r.y + r.h / 2, 0.22, r.ad); text(r.x + r.w / 2, r.y + r.h / 2 + 0.35, 0.16, f1(r.w * r.h) + ' m2'); }
    for (const d of doors) { const e = d.e; const cx = e.v ? e.x : (e.x1 + e.x2) / 2 - 0.45, cy = e.v ? (e.y1 + e.y2) / 2 - 0.45 : e.y; o.push('0', 'ARC', '8', 'KAPI', '10', cx.toFixed(3), '20', (-cy).toFixed(3), '30', '0', '40', '0.9', '50', e.v ? '270' : '0', '51', e.v ? '360' : '90'); }
    o.push('0', 'ENDSEC', '0', 'EOF');
    return o.join('\n');
  }
  let lastPlan = null;
  async function makePlan(req, { edit = false } = {}) {
    let P;
    const simple = /\d\s*\+\s*\d|odalı|daire|ev|konut|apartman/i.test(req) && !/ofis|klinik|dükkan|mağaza|restoran|kafe|okul|atölye/i.test(req);
    if (edit && lastPlan) { try { P = await aiProgram(req, lastPlan.P); } catch { P = applyEdit(lastPlan.P, req); } }
    else if (simple) P = program(req);
    else { try { P = await aiProgram(req); } catch { P = program(req); } }
    const L = layoutPlan(P), D = doorsFor(L), S2 = planSvg(P, L, D);
    lastPlan = { P, L, D, svg: S2.svg, req, t: Date.now() };
    try { store.set('lastPlan', { P, req, t: Date.now() }); } catch {}
    const tbl = L.rooms.map(r => `• ${r.ad}: ${f1(r.w * r.h)} m² (${f1(r.w)} × ${f1(r.h)} m)${r.m2 && Math.abs(r.w * r.h - r.m2) > 1.5 ? '' : ''}`).join('\n');
    const warn = L.rooms.filter(r => !/koridor|wc|kiler|antre|balkon|depo|giyinme|banyo/.test(r.tur) && Math.min(r.w, r.h) < 2.5).map(r => `${r.ad} dar kenarı ${f1(Math.min(r.w, r.h))} m (oturma/yatak için ≥ 2,5–3 m önerilir)`);
    const text = `📐 KAT PLANI — ${P.ad}\nDış ölçü ${f1(L.W)} × ${f1(L.H)} m · net ${f1(S2.net)} m² · ${D.length} iç kapı\n${tbl}${warn.length ? '\n⚠️ ' + warn.join('\n⚠️ ') : ''}\nDeğiştirmek için: “planı değiştir: salonu büyüt, 2 banyo olsun”.`;
    return { text, svg: S2.svg, P, L, D };
  }
  function applyEdit(P, req) { // yapay zekâ yoksa basit sözlü düzenleme
    const t = req.toLocaleLowerCase('tr-TR'), Q = JSON.parse(JSON.stringify(P));
    for (const r of Q.odalar) { const nm = fold(r.ad).split(' ')[0]; if (t.includes(nm) || t.includes(r.tur)) { if (/büyüt|genişlet|artır/.test(t)) r.m2 *= 1.25; if (/küçült|daralt|azalt/.test(t)) r.m2 = Math.max(MIN[r.tur] || 3, r.m2 * 0.8); } }
    if (/balkon ekle/.test(t) && !Q.odalar.some(r => r.tur === 'balkon')) Q.odalar.push({ id: 'rb', tur: 'balkon', ad: 'Balkon', m2: 5 });
    if (/çalışma odası ekle/.test(t)) Q.odalar.push({ id: 'rc', tur: 'calisma', ad: 'Çalışma', m2: 8 });
    return Q;
  }
  function showPlan(R) {
    const n = show(R.text, R.svg);
    const name = (R.P.ad || 'kat-plani').replace(/[^\p{L}\p{N} +-]/gu, '').replace(/\s+/g, '-').slice(0, 40);
    n.el.append(el('div', { class: 'tool' },
      el('button', { type: 'button', onclick: () => dl(new Blob([R.svg], { type: 'image/svg+xml' }), name + '.svg') }, '⬇ SVG'),
      el('button', { type: 'button', onclick: () => window.jarvisStage?.exportPng?.(R.svg, name, 2) }, '⬇ PNG (2×)'),
      el('button', { type: 'button', onclick: () => dl(new Blob([planDxf(R.L, R.D)], { type: 'application/dxf' }), name + '.dxf') }, '📏 DXF (AutoCAD)'),
      el('button', { type: 'button', onclick: () => window.jarvisStage?.show?.({ src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(R.svg), svg: R.svg, title: 'Kat planı', text: R.P.ad, source: 'SATÜRN Stüdyo' }) }, 'Sahnede aç'),
      el('button', { type: 'button', onclick: () => archRender(`${R.P.ad} için modern iç mekân, salon ve açık mutfak, doğal ışık`) }, '🖼 İç mekân görseli')));
    logOp('kat planı', [R.P.ad], 'başarılı');
    return n;
  }

  /* ======================= 2) KİRİŞ DİYAGRAMLARI ======================= */
  function beamSvg({ L: Ln, w = 0, P = 0, type = 'basit' }) {
    const N = 200, xs = Array.from({ length: N + 1 }, (_, i) => Ln * i / N);
    const V = x => type === 'konsol' ? -(w * (Ln - x) + P) : w * Ln / 2 + P / 2 - w * x - (x > Ln / 2 ? P : 0);
    const Mf = x => type === 'konsol' ? -(w * (Ln - x) ** 2 / 2 + P * (Ln - x)) : (w * Ln / 2 + P / 2) * x - w * x * x / 2 - (x > Ln / 2 ? P * (x - Ln / 2) : 0);
    const W = 640, Hh = 540, pl = 50, pr = 30, X = x => pl + x / Ln * (W - pl - pr);
    const panel = (y0, h, fn, col, title, unit) => {
      const vs = xs.map(fn), mx = Math.max(...vs.map(Math.abs)) || 1, Y = v => y0 + h / 2 - v / mx * (h / 2 - 12);
      let d = `M${X(0)} ${Y(0)}`; xs.forEach((x, i) => { d += ` L${X(x).toFixed(1)} ${Y(vs[i]).toFixed(1)}`; }); d += ` L${X(Ln)} ${Y(0)} Z`;
      const im = vs.reduce((b, v, i) => Math.abs(v) > Math.abs(vs[b]) ? i : b, 0);
      return `<text x="12" y="${y0 - 4}" font-size="13" font-weight="700" fill="#e8f4ff">${title}</text><line x1="${X(0)}" y1="${Y(0)}" x2="${X(Ln)}" y2="${Y(0)}" stroke="#3a5a72"/><path d="${d}" fill="${col}" fill-opacity=".28" stroke="${col}" stroke-width="2"/><circle cx="${X(xs[im])}" cy="${Y(vs[im])}" r="3.5" fill="${col}"/><text x="${Math.min(W - 90, X(xs[im]) + 10)}" y="${Y(vs[im]) + (vs[im] >= 0 ? 18 : -8)}" font-size="12.5" font-weight="700" fill="${col}">${vs[im] < 0 ? '−' : ''}${f1(Math.abs(vs[im]) / 1000)} ${unit}</text>`;
    };
    let g = `<rect width="${W}" height="${Hh}" fill="#05080d"/>`;
    // yük diyagramı
    const by = 70; g += `<text x="12" y="22" font-size="13" font-weight="700" fill="#e8f4ff">YÜK ŞEMASI</text><rect x="${X(0)}" y="${by}" width="${X(Ln) - X(0)}" height="10" fill="#8fa9bd"/>`;
    if (w) for (let i = 0; i <= 12; i++) { const x = X(Ln * i / 12); g += `<line x1="${x}" y1="${by - 30}" x2="${x}" y2="${by - 3}" stroke="#ff8a3d" stroke-width="1.5"/><path d="M${x - 4} ${by - 9} L${x} ${by - 2} L${x + 4} ${by - 9}" fill="#ff8a3d"/>`; }
    if (w) g += `<line x1="${X(0)}" y1="${by - 30}" x2="${X(Ln)}" y2="${by - 30}" stroke="#ff8a3d" stroke-width="1.5"/><text x="${X(Ln * 0.18)}" y="${by - 36}" font-size="12" fill="#ff8a3d" text-anchor="middle">w = ${f1(w / 1000)} kN/m</text>`;
    if (P) { const px = type === 'konsol' ? X(Ln) : X(Ln / 2); g += `<line x1="${px}" y1="${by - 46}" x2="${px}" y2="${by - 3}" stroke="#ffd23f" stroke-width="3"/><path d="M${px - 7} ${by - 12} L${px} ${by - 2} L${px + 7} ${by - 12}" fill="#ffd23f"/><text x="${px + 8}" y="${by - 40}" font-size="12" fill="#ffd23f">P = ${f1(P / 1000)} kN</text>`; }
    if (type === 'konsol') g += `<rect x="${X(0) - 14}" y="${by - 30}" width="14" height="70" fill="#556"/>`;
    else g += `<path d="M${X(0)} ${by + 10} L${X(0) - 10} ${by + 28} L${X(0) + 10} ${by + 28} Z" fill="#7fa3b6"/><circle cx="${X(Ln)}" cy="${by + 18}" r="8" fill="#7fa3b6"/><line x1="${X(Ln) - 12}" y1="${by + 28}" x2="${X(Ln) + 12}" y2="${by + 28}" stroke="#7fa3b6" stroke-width="2"/>`;
    g += `<text x="${X(Ln / 2)}" y="${by + 46}" font-size="12" fill="#7fa3b6" text-anchor="middle">L = ${f1(Ln)} m</text>`;
    g += panel(160, 170, V, '#3fb6ff', 'KESME KUVVETİ V(x)', 'kN');
    g += panel(355, 175, Mf, '#5fd38d', 'EĞİLME MOMENTİ M(x)', 'kN·m');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hh}" font-family="system-ui,sans-serif">${g}</svg>`;
  }

  /* ======================= 3) RENK PALETİ + MARKA KİTİ ======================= */
  const hsl2hex = (h, s, l) => { s /= 100; l /= 100; const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); return '#' + [f(0), f(8), f(4)].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join(''); };
  const hex2hsl = hx => { const [r, g, b] = [1, 3, 5].map(i => parseInt(hx.slice(i, i + 2), 16) / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s * 100, l * 100]; };
  const lumi = hx => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; const [r, g, b] = [1, 3, 5].map(i => parseInt(hx.slice(i, i + 2), 16)); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const cr = (a, b) => { const A = lumi(a), B = lumi(b); return (Math.max(A, B) + 0.05) / (Math.min(A, B) + 0.05); };
  const MOOD = { doğa: 140, orman: 125, okyanus: 200, deniz: 195, gökyüzü: 205, teknoloji: 220, yapay: 250, lüks: 45, altın: 45, sıcak: 20, enerji: 10, aşk: 345, romantik: 340, sağlık: 175, güven: 215, finans: 210, kahve: 28, toprak: 30, mor: 275, pembe: 330, kırmızı: 0, turuncu: 25, sarı: 50, yeşil: 130, mavi: 215, lacivert: 225, turkuaz: 180, minimal: 210, çocuk: 50, spor: 5, eğitim: 205, yemek: 18, moda: 320 };
  const HARM = { tamamlayici: ['Tamamlayıcı', [0, 180]], analog: ['Analog', [0, -30, 30]], uclu: ['Üçlü (triadik)', [0, 120, 240]], ayrik: ['Ayrık tamamlayıcı', [0, 150, 210]], tek: ['Tek renk', [0]] };
  function palette(input = '') {
    const t = String(input).toLocaleLowerCase('tr-TR'), hx = (t.match(/#[0-9a-f]{6}\b/) || [])[0];
    let h = hx ? hex2hsl(hx)[0] : Object.entries(MOOD).find(([k]) => t.includes(k))?.[1]; if (h == null) h = (t.split('').reduce((s, c) => s + c.charCodeAt(0), 0) * 37) % 360;
    const sat = /lüks|zarif|minimal|kurumsal|premium/.test(t) ? 45 : /çocuk|enerji|spor|eğlence|canlı/.test(t) ? 85 : 65;
    const key = /tamamlayıcı/.test(t) ? 'tamamlayici' : /analog/.test(t) ? 'analog' : /üçlü|triad/.test(t) ? 'uclu' : /tek renk|monokrom/.test(t) ? 'tek' : /ayrık/.test(t) ? 'ayrik' : (sat > 70 ? 'uclu' : 'tamamlayici');
    const hs = HARM[key][1].map(d => (h + d + 360) % 360), dark = /koyu|gece|lüks|premium/.test(t);
    const roles = [['Zemin', dark ? hsl2hex(hs[0], 20, 9) : hsl2hex(hs[0], 25, 97)], ['Yüzey', dark ? hsl2hex(hs[0], 18, 15) : hsl2hex(hs[0], 20, 92)], ['Ana renk', hx || hsl2hex(hs[0], sat, dark ? 58 : 42)], ['Vurgu', hsl2hex(hs[1] ?? (hs[0] + 30) % 360, Math.min(95, sat + 10), dark ? 62 : 52)], ['Metin', dark ? hsl2hex(hs[0], 15, 93) : hsl2hex(hs[0], 30, 12)]];
    if (hs[2] != null) roles.splice(4, 0, ['İkinci vurgu', hsl2hex(hs[2], sat, dark ? 60 : 48)]);
    // metin/ana renk kontrastı ayarı (WCAG)
    const bg = roles[0][1]; let i = 0; while (cr(roles.at(-1)[1], bg) < 7 && i++ < 20) { const [hh, ss, ll] = hex2hsl(roles.at(-1)[1]); roles.at(-1)[1] = hsl2hex(hh, ss, dark ? Math.min(99, ll + 3) : Math.max(1, ll - 3)); }
    const checks = roles.slice(2).map(([n, c]) => ({ n, c, r: cr(c, bg) }));
    return { ad: HARM[key][0], roles, checks, dark };
  }
  function paletteSvg(Pl) {
    const W = 660, H = 300, n = Pl.roles.length, w = (W - 40) / n;
    let g = `<rect width="${W}" height="${H}" fill="#ffffff"/>`;
    Pl.roles.forEach(([nm, c], i) => { const x = 20 + i * w, txt = cr(c, '#ffffff') > cr(c, '#111111') ? '#ffffff' : '#111111'; g += `<rect x="${x}" y="20" width="${w - 8}" height="180" rx="14" fill="${c}" stroke="#ddd"/><text x="${x + 12}" y="176" font-size="13" font-weight="700" fill="${txt}">${c.toUpperCase()}</text><text x="${x + 2}" y="222" font-size="13" fill="#222">${nm}</text>`; });
    const bg = Pl.roles[0][1], tx = Pl.roles.at(-1)[1], acc = Pl.roles[2][1];
    g += `<rect x="20" y="238" width="${W - 40}" height="50" rx="12" fill="${bg}" stroke="#ddd"/><text x="38" y="270" font-size="18" font-weight="700" fill="${tx}">Başlık örneği</text><rect x="${W - 190}" y="248" width="150" height="30" rx="15" fill="${acc}"/><text x="${W - 115}" y="268" font-size="13" text-anchor="middle" fill="${cr(acc, '#fff') > 3 ? '#fff' : '#111'}">Düğme</text>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="Inter,system-ui,sans-serif">${g}</svg>`;
  }
  const FONTS = [[/lüks|zarif|premium|moda|düğün|davet/, 'Playfair Display (başlık) + Lato (gövde)', 'zarif, editoryal'], [/teknoloji|yapay|yazılım|start|uygulama/, 'Space Grotesk (başlık) + Inter (gövde)', 'modern, teknik'], [/çocuk|eğlence|oyun/, 'Baloo 2 (başlık) + Nunito (gövde)', 'sıcak, oyuncu'], [/hukuk|finans|kurumsal|danışman/, 'Libre Baskerville (başlık) + Source Sans 3 (gövde)', 'güvenilir, köklü'], [/spor|enerji|fitness/, 'Oswald (başlık) + Roboto (gövde)', 'güçlü, dinamik'], [/kahve|yemek|restoran|kafe|fırın/, 'DM Serif Display (başlık) + DM Sans (gövde)', 'samimi, iştah açıcı'], [/./, 'Montserrat (başlık) + Open Sans (gövde)', 'temiz, çok yönlü']];
  async function brandKit(name, desc = '') {
    const Pl = palette(desc || name), font = FONTS.find(([re]) => re.test((desc + ' ' + name).toLocaleLowerCase('tr-TR')));
    const css = ':root {\n' + Pl.roles.map(([n, c]) => `  --${fold(n).replace(/[^a-z]+/g, '-')}: ${c};`).join('\n') + '\n}';
    const text = `🏷 MARKA KİMLİĞİ KİTİ — ${name}${desc ? ' (' + desc + ')' : ''}\nRenk uyumu: ${Pl.ad}${Pl.dark ? ' · koyu tema' : ''}\n${Pl.roles.map(([n, c]) => `• ${n}: ${c.toUpperCase()}`).join('\n')}\nKontrast (zemine göre, WCAG): ${Pl.checks.map(c => `${c.n} ${c.r.toFixed(1)}:1 ${c.r >= 4.5 ? '✓' : c.r >= 3 ? '(yalnız büyük yazı)' : '✗ yazı için kullanma'}`).join(' · ')}\nYazı tipi eşleşmesi: ${font[1]} — ${font[2]}\nKullanım: 60% zemin/yüzey · 30% ana renk · 10% vurgu\nCSS:\n${css}`;
    const n = show(text, paletteSvg(Pl));
    n.el.append(el('div', { class: 'tool' }, el('button', { type: 'button', onclick: () => { window.jarvisE31?.variants?.(`Logo tasarla: “${name}”${desc ? ' — ' + desc : ''}. Renkler: ${Pl.roles.slice(2, 4).map(r => r[1]).join(', ')}. Yazı-logo + basit simge, şeffaf zemin hissi, tek renkte de okunur.`).catch(() => {}); } }, '✏️ 3 logo taslağı'), el('button', { type: 'button', onclick: () => navigator.clipboard?.writeText(css).then(() => note('CSS kopyalandı.')).catch(() => note('Kopyalanamadı (tarayıcı izni yok); metni uzun basıp seçebilirsin.')) }, '📋 CSS')));
    logOp('marka kiti', [name], 'başarılı');
    return text;
  }

  /* ======================= 4) MİMARİ GÖRSELLEŞTİRME ======================= */
  function archPrompt(desc) {
    const t = String(desc).toLocaleLowerCase('tr-TR'), interior = /iç mekan|iç mekân|salon|oda|mutfak|banyo|interior|yatak/.test(t);
    const light = /gece|akşam/.test(t) ? 'blue hour, warm interior lights glowing' : /gün batımı|altın saat/.test(t) ? 'golden hour sunset, long soft shadows' : 'soft natural daylight, overcast diffused light';
    return `Photorealistic architectural visualization: ${desc}. ${interior ? 'Interior design photography, 24mm wide lens at eye level, balanced composition, styled furniture, natural materials (oak, linen, travertine), layered lighting' : 'Exterior architectural photography, 24mm tilt-shift lens, two-point perspective with vertical lines corrected, landscaping, realistic context'}, ${light}, physically based materials, ray-traced global illumination, Corona/V-Ray render quality, ultra-detailed, 8k, no text, no watermark, no people distortion.`;
  }
  function archRender(desc) {
    if (!window.jarvisImage?.run) { note('Görsel üretici yok.'); return null; }
    return window.jarvisImage.run(archPrompt(desc), { size: /dikey|hikaye/i.test(desc) ? 'dikey' : 'yatay', style: '' });
  }

  /* ======================= bağlama ======================= */
  Object.assign(TOOLS, {
    kat_plani: { d: 'kat_plani|istek (ör. “3+1 daire 120 m² 2 banyo balkon”, “80 m² ofis: 3 çalışma odası, toplantı, bekleme”) — ölçülü mimari kat planı çizer (SVG/PNG/DXF)', run: async ([q]) => { const R = await makePlan(q || '2+1 daire 90 m²'); showPlan(R); return R.text; } },
    plan_degistir: { d: 'plan_degistir|değişiklik — son kat planını değiştirir (ör. “salonu büyüt, çalışma odası ekle”)', run: async ([q = '']) => { if (!lastPlan) throw Error('Önce bir plan çizelim'); const R = await makePlan(q, { edit: true }); showPlan(R); return R.text; } },
    renk_paleti: { d: 'renk_paleti|ruh hali veya #hex (ör. “lüks kahve markası”, “#0e7c86 tamamlayıcı”) — renk teorisiyle palet + kontrast denetimi', run: ([q]) => { const Pl = palette(q || ''); show(`🎨 PALET — ${Pl.ad}\n${Pl.roles.map(([n, c]) => `• ${n}: ${c.toUpperCase()}`).join('\n')}`, paletteSvg(Pl)); return Pl.roles.map(([n, c]) => n + ' ' + c).join(', '); } },
    marka_kiti: { d: 'marka_kiti|marka adı|kısa tanım — palet + yazı tipi eşleşmesi + CSS + 3 logo taslağı düğmesi', run: async ([a, b]) => brandKit(a || 'Marka', b || '') },
    mimari_gorsel: { d: 'mimari_gorsel|tarif — fotogerçekçi mimari/iç mekân render görseli', run: async ([q]) => { await archRender(q || 'modern villa'); return 'Mimari görsel üretiliyor.'; } }
  });
  TOOL_GROUPS.push([/plan|kat planı|daire|oda|mimar|villa|ofis|render|iç mekan|iç mekân|palet|renk|marka|logo|kimlik|kiriş|diyagram/i, /^(kat_plani|plan_degistir|renk_paleti|marka_kiti|mimari_gorsel)$/]);
  const _tp = toolsPrompt;
  toolsPrompt = () => _tp() + '\nSTÜDYO: kat planı/daire/ofis yerleşimi → kat_plani (ölçülü çizim; değişiklik → plan_degistir); fotogerçekçi bina/iç mekân görseli → mimari_gorsel; renk paleti → renk_paleti; marka kimliği → marka_kiti; kiriş diyagramı → bilim aracıyla “kiriş …”.';
  const _lc = localCommand;
  localCommand = text0 => {
    if (guest()) return _lc(text0);
    const raw = String(text0 || '').trim().replace(/^\s*(?:hey\s+)?(?:jarvis|satürn|saturn)[,\s]+/i, '').replace(/[?.!]+$/, ''); let m;
    if ((m = raw.match(/^(?:kat planı|plan çiz|mimari plan|daire planı|ev planı|krokisi?)\s*[:,]?\s*(.{3,300})$/i)) || (m = raw.match(/^(.{3,200}?)\s+(?:için\s+)?(?:kat planı|krokisi|mimari planı|vaziyet planı)\s*(?:çiz|yap|oluştur|hazırla|çıkar)$/i)) || (m = raw.match(/^(.{0,200}?(?:daire|\bev\b|evin|villa|ofis|dükkan|dükkân|konut|apartman|stüdyo|\d\s*\+\s*\d).{0,200}?)\s+(?:için\s+)?planı\s*(?:çiz|yap|oluştur|hazırla|çıkar)$/i))) { makePlan(m[1]).then(showPlan).catch(e => show('📐 Plan çizilemedi: ' + e.message)); return '📐 Kat planını çiziyorum: oda programı → yerleşim → duvar, kapı, pencere, ölçüler…'; }
    if ((m = raw.match(/^(?:planı|planda)\s+(?:değiştir|düzelt|güncelle)\s*[:,]?\s*(.{3,300})$/i))) { if (!lastPlan) return 'Önce bir plan çizelim: “kat planı: 3+1 daire 120 m²”'; makePlan(m[1], { edit: true }).then(showPlan).catch(e => show('📐 ' + e.message)); return '📐 Planı güncelliyorum…'; }
    if ((m = raw.match(/^(?:renk paleti|palet)\s*[:,]?\s*(.{0,120})$/i)) || (m = raw.match(/^(.{2,120}?)\s+için\s+renk paleti$/i))) { const Pl = palette(m[1] || ''); setTimeout(() => show(`🎨 PALET — ${Pl.ad}${Pl.dark ? ' · koyu' : ''}\n${Pl.roles.map(([n, c]) => `• ${n}: ${c.toUpperCase()}`).join('\n')}\nKontrast: ${Pl.checks.map(c => `${c.n} ${c.r.toFixed(1)}:1`).join(' · ')}`, paletteSvg(Pl)), 0); return '🎨 Renk teorisiyle palet hazırlandı.'; }
    if ((m = raw.match(/^(?:marka kimliği|marka kiti|kurumsal kimlik)\s*[:,]?\s*(.{2,60}?)(?:\s*[—–-]\s*(.{2,160}))?$/i))) { setTimeout(() => brandKit(m[1].trim(), (m[2] || '').trim()), 0); return '🏷 Marka kimliği kiti hazırlanıyor…'; }
    if ((m = raw.match(/^(?:mimari görsel|mimari render|render al|render|iç mekan görseli|iç mekân görseli|bina görseli)\s*[:,]?\s*(.{3,300})$/i))) { archRender(m[1]); return '🏛 Fotogerçekçi mimari görsel hazırlanıyor (lens, ışık ve malzeme ayarlarıyla)…'; }
    return _lc(text0);
  };
  const box = $('e28Box') || $('e26Box'); box?.querySelector('.row')?.append(el('button', { type: 'button', class: 'btn ghost', onclick: () => { const q = prompt('Ne planlayalım? (ör. 3+1 daire 120 m² balkon)'); if (q) makePlan(q).then(showPlan).catch(e => note(e.message)); } }, '📐 Kat planı'), el('button', { type: 'button', class: 'btn ghost', onclick: () => { const q = prompt('Marka adı — tanım (ör. Kahve Durağı — sıcak, samimi kahve dükkânı)'); if (q) { const [a, b] = q.split(/\s*[—–-]\s*/); brandKit(a, b || ''); } } }, '🏷 Marka kiti'));
  window.jarvisStudio = { program, layoutPlan, doorsFor, planSvg, planDxf, makePlan, showPlan, sharedEdge, beamSvg, palette, paletteSvg, brandKit, archPrompt, cr, last: () => lastPlan };
})();
