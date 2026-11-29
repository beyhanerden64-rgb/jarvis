'use strict';
/* SATÜRN 37 — KARUSEL STÜDYOSU (Instagram çoklu slayt, 1080×1350)
 *  “karusel: bel ağrısını önlemenin 5 yolu” (metni yapay zekâ yazar) ya da
 *  “karusel: Başlık | 1. madde: açıklama | 2. madde: açıklama | …” (kotasız)
 *  → kapak + her fikir için bir slayt (büyük numara, başlık, açıklama) + kapanış (kaydet/paylaş, iletişim);
 *    tüm slaytlar aynı ızgara ve renk sisteminde, her biri kalite kontrolünden geçer; tek tek ya da hepsi PNG */
(() => {
  const ST = () => window.jarvisStage, U = () => window.jarvisUsta;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const FONT = "Inter, 'Segoe UI', Roboto, Arial, sans-serif", W = 1080, H = 1350, M = 88;
  const T = (x, y, f, wt, col, anchor = 'start', extra = '') => f.lines.map((l, i) => `<text x="${x}" y="${Math.round(y + i * f.size * (wt >= 700 ? 1.12 : 1.42))}" font-family="${FONT}" font-size="${f.size}" font-weight="${wt}" fill="${col}" text-anchor="${anchor}"${wt >= 700 ? ' letter-spacing="-1"' : ''} ${extra}>${esc(l)}</text>`).join('');
  const hh = (f, wt) => f.lines.length * f.size * (wt >= 700 ? 1.12 : 1.42);
  function frame(b, i, n, inner, light = false) {
    const [c1, c2, c3] = b.renk, bg = light ? `<rect width="${W}" height="${H}" fill="#f6f8f9"/><rect width="${W}" height="14" fill="${c1}"/>` : `<defs><linearGradient id="kg${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c2}"/><stop offset="1" stop-color="${c1}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#kg${i})"/><circle cx="${W * 0.95}" cy="${H * 0.05}" r="${W * 0.3}" fill="${c3}" opacity=".09"/>`;
    const fg = light ? c2 : '#ffffff';
    const dots = Array.from({ length: n }, (_, k) => `<circle cx="${W / 2 - (n - 1) * 14 + k * 28}" cy="${H - 56}" r="${k === i ? 7 : 5}" fill="${k === i ? c3 : fg}" opacity="${k === i ? 1 : .35}"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${bg}<text x="${M}" y="${M + 6}" font-family="${FONT}" font-size="28" font-weight="800" letter-spacing="3" fill="${light ? c1 : '#fff'}">${esc(b.ad)}</text><text x="${W - M}" y="${M + 6}" font-family="${FONT}" font-size="24" font-weight="600" fill="${fg}" opacity=".6" text-anchor="end">${i + 1}/${n}</text>${inner}${dots}</svg>`;
  }
  function build(d, b) {
    const fit = U().fit, n = d.maddeler.length + 2, out = [], cw = W - 2 * M, [c1, c2, c3] = b.renk;
    // kapak
    { const Tt = fit(d.baslik, 112, 800, cw, 4), A = d.alt ? fit(d.alt, 40, 500, cw, 3) : null; const total = hh(Tt, 800) + (A ? hh(A, 500) + 40 : 0); let y = H / 2 - total / 2 + Tt.size * 0.85 - 40;
      let s = `<rect x="${M}" y="${y - Tt.size - 40}" width="120" height="10" rx="5" fill="${c3}"/>` + T(M, y, Tt, 800, '#fff'); y += hh(Tt, 800) + 30; if (A) s += T(M, y, A, 500, '#fff', 'start', 'opacity=".88"');
      s += `<g transform="translate(${W - M - 230},${H - 150})"><rect width="230" height="64" rx="32" fill="#fff" opacity=".14"/><text x="115" y="42" font-family="${FONT}" font-size="26" font-weight="700" fill="#fff" text-anchor="middle">Kaydır  →</text></g>`;
      out.push(frame(b, 0, n, s)); }
    // maddeler
    d.maddeler.forEach((m, k) => { const i = k + 1, light = k % 2 === 1; const fg = light ? c2 : '#fff';
      const Hd = fit(m.baslik, 76, 800, cw, 3), D = m.aciklama ? fit(m.aciklama, 40, 500, cw, 7) : null; const total = 220 + hh(Hd, 800) + (D ? hh(D, 500) + 40 : 0); let y = Math.max(M + 140, H / 2 - total / 2);
      let s = `<text x="${M - 8}" y="${y + 190}" font-family="${FONT}" font-size="240" font-weight="900" fill="${light ? c1 : c3}" opacity="${light ? .9 : 1}" letter-spacing="-8">${String(i).padStart(2, '0')}</text>`; y += 290;
      s += T(M, y, Hd, 800, fg); y += hh(Hd, 800) + 34; if (D) s += T(M, y, D, 500, fg, 'start', `opacity="${light ? .82 : .9}"`);
      out.push(frame(b, i, n, s, light)); });
    // kapanış
    { const Cta = fit(d.cta || 'Kaydet, ihtiyacı olana gönder', 72, 800, cw, 3); let y = H / 2 - 120; let s = T(M, y, Cta, 800, '#fff'); y += hh(Cta, 800) + 50;
      s += `<g transform="translate(${M},${y})"><rect width="${cw}" height="120" rx="24" fill="#fff" opacity=".12"/><text x="36" y="52" font-family="${FONT}" font-size="30" font-weight="800" fill="#fff">${esc(b.ad)}</text><text x="36" y="92" font-family="${FONT}" font-size="24" fill="#fff" opacity=".8">${esc(short(b.alt + (b.iletisim ? ' · ' + b.iletisim : ''), 60))}</text></g>`;
      s += `<text x="${M}" y="${y + 200}" font-family="${FONT}" font-size="24" fill="#fff" opacity=".7">${esc(d.not || 'Bu içerik bilgilendirme amaçlıdır; kişisel değerlendirme için uzmana başvurun.')}</text>`;
      out.push(frame(b, n - 1, n, s)); }
    return out;
  }
  function parsePipes(text) { const p = text.split(/\s*\|\s*/).map(s => s.trim()).filter(Boolean); if (p.length < 3) return null; const [baslik, ...rest] = p; return { baslik, maddeler: rest.map(r => { const [h, ...a] = r.replace(/^\d+[.)]\s*/, '').split(/\s*:\s*/); return { baslik: h, aciklama: a.join(': ') }; }).slice(0, 7) }; }
  async function make(text) {
    let d = parsePipes(text);
    if (!d) { setPhase('thinking', 'Karusel metnini yazıyorum…'); try { const raw = await window.jarvisResearch.ask(`FİZYOVİTA (fizik tedavi merkezi, Cizre) için Instagram karusel metni yazan uzman fizyoterapist ve içerik editörüsün. Doğru, abartısız, kanıta dayalı; tıbbi iddia uydurma. YALNIZ JSON: {"baslik":"≤ 7 kelime, merak uyandıran","alt":"≤ 14 kelime","maddeler":[{"baslik":"≤ 6 kelime","aciklama":"1-2 kısa cümle, ≤ 28 kelime"}] (4-6 madde),"cta":"≤ 7 kelime","not":"kısa sorumluluk notu"}`, 'Konu: ' + text, 'default'); d = JSON.parse((raw.match(/\{[\s\S]*\}/) || ['null'])[0]); } finally { setPhase('idle', 'Hazır.'); } }
    if (!d?.baslik || !Array.isArray(d.maddeler) || !d.maddeler.length) throw Error('Karusel metni oluşturulamadı; “karusel: Başlık | madde: açıklama | …” biçimiyle yazabilirsin.');
    d.maddeler = d.maddeler.slice(0, 7).map(m => typeof m === 'string' ? { baslik: m } : m);
    const b = U().brand(), slides = build(d, b), checked = [];
    for (const s of slides) { const r = await U().audit(s, W, H, { darkC: b.renk[1] }); checked.push(r); }
    const avg = Math.round(checked.reduce((s, r) => s + r.score, 0) / checked.length);
    const recs = checked.map((r, i) => ({ id: uid('ds'), t: Date.now(), request: `Karusel ${i + 1}/${checked.length}: ${d.baslik}`, format: 'hikaye', svg: r.svg, photo: '', qa: U().qaLine(r) }));
    const D = ST().designs(); D.unshift(recs[0]); try { store.set('designs', D.slice(0, 12)); } catch {}
    ST().showDesign(recs[0]);
    const n = bubble('ai', `🎠 Karusel hazır: “${d.baslik}” — ${checked.length} slayt, ortalama kalite ${avg}/100. Slayta dokun → büyük görünür.`);
    n.el.append(el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:6px;margin-top:8px' }, ...recs.map((r, i) => el('button', { type: 'button', title: 'Slayt ' + (i + 1), style: 'padding:0;border:0;background:none;cursor:pointer;border-radius:8px;overflow:hidden', onclick: () => ST().showDesign(r) }, el('img', { src: ST().svgSrc(r.svg), alt: 'Slayt ' + (i + 1), style: 'width:100%;display:block' })))),
      el('div', { class: 'tool' }, el('button', { type: 'button', class: 'yes', onclick: async () => { for (let i = 0; i < recs.length; i++) { await ST().exportPng(recs[i].svg, `karusel-${i + 1}`); await new Promise(r => setTimeout(r, 400)); } } }, '⬇ Tümünü PNG indir')));
    return { d, slides: checked.map(r => r.svg), avg };
  }
  Object.assign(TOOLS, { karusel: { d: 'karusel|konu ya da “Başlık | madde: açıklama | …” — Instagram çoklu slayt seti (kapak + maddeler + kapanış), kalite kontrollü', run: async ([t = '']) => { if (!String(t).trim()) return 'Karusel için bir konu söyle (ör. “bel ağrısı için 5 ipucu”).'; const r = await make(t); return `Karusel hazır: ${r.slides.length} slayt, kalite ${r.avg}/100.`; } } });
  TOOL_GROUPS.push([/karusel|carousel|kaydırmalı|çoklu slayt/i, /^karusel$/]);
  const _lc = localCommand;
  localCommand = t0 => { const m = String(t0 || '').trim().match(/^(?:karusel|carousel|kaydırmalı gönderi|kaydirmali gonderi)\s*[:\s]\s*(.{4,})$/i); if (m) { make(m[1]).catch(e => note('Karusel: ' + e.message)); return '🎠 Karusel hazırlanıyor…'; } return _lc(t0); };
  window.jarvisKarusel = { make, build, parsePipes };
})();
