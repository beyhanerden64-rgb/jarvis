'use strict';
/* SATÜRN 45.6 — BELGE ÜRETİM MOTORU + ORTAK DOSYA MERKEZİ (bağımlılıksız, cihazda üretir, internet gerektirmez)
 *  PDF        — A4, Türkçe karakterli (ç ğ ı İ ö ş ü), kapak bandı, başlıklar, paragraflar, maddeler, tablolar, kaynaklar, sayfa numarası
 *  WORD .docx — başlık/alt başlık stilleri, bölümler, maddeler, kenarlıklı tablolar, A4
 *  EXCEL .xlsx — birden çok sayfa, kalın başlık satırı, sabit (dondurulmuş) başlık, sayı biçimi, formüller (=TOPLA → SUM vb.)
 *  POWERPOINT .pptx — 16:9 kapak + içerik slaytları (madde işaretli), konuşmacı yerine alt not
 *  DOSYA MERKEZİ — üretilen her PDF/belge/görsel tek yerde (IndexedDB); eşitleme açıksa şifreli olarak telefon ⇄ bilgisayar ortak */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('belge.' + k, d ?? null), set: (k, v) => store.set('belge.' + k, v) };
  const short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const O = () => window.jarvisOmega;
  const J = async (sys, user, o = {}) => O().jsonOf(await O().llm(sys, user, { alt: true, tier: 'complex', ms: 120000, ...o })) || {};
  const xml = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
  const today = () => new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  const fileName = (s, ext) => (fold(s || 'belge').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'belge') + '.' + ext;

  /* ================= ZIP (depolama yöntemi, CRC32) ================= */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(files) {
    const enc = new TextEncoder(), parts = [], cent = []; let off = 0;
    const d = new Date(), dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(), tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    for (const [name, data] of files) {
      const nm = enc.encode(name), body = typeof data === 'string' ? enc.encode(data) : data, crc = crc32(body);
      const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, tm, true); h.setUint16(12, dt, true); h.setUint32(14, crc, true); h.setUint32(18, body.length, true); h.setUint32(22, body.length, true); h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), nm, body);
      const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, tm, true); c.setUint16(14, dt, true); c.setUint32(16, crc, true); c.setUint32(20, body.length, true); c.setUint32(24, body.length, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      cent.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + body.length;
    }
    const cs = cent.reduce((s, x) => s + x.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...cent, new Uint8Array(e.buffer)]);
  }

  /* ================= İÇERİK MODELİ ================= */
  // { baslik, altbaslik, bolumler:[{baslik, paragraflar:[], maddeler:[], tablo:{basliklar:[], satirlar:[[]]}}], kaynaklar:[] }
  function normDoc(d) {
    const arr = x => Array.isArray(x) ? x : x ? [x] : [];
    const out = { baslik: short(d?.baslik || 'Belge', 140), altbaslik: short(d?.altbaslik || '', 200), bolumler: [], kaynaklar: arr(d?.kaynaklar).map(String).slice(0, 20) };
    for (const b of arr(d?.bolumler).slice(0, 30)) { const t = b?.tablo && Array.isArray(b.tablo.basliklar) && b.tablo.basliklar.length ? { basliklar: b.tablo.basliklar.map(String).slice(0, 8), satirlar: arr(b.tablo.satirlar).slice(0, 60).map(r => arr(r).map(x => String(x ?? '')).slice(0, 8)) } : null; out.bolumler.push({ baslik: short(b?.baslik || '', 140), paragraflar: arr(b?.paragraflar).map(String), maddeler: arr(b?.maddeler).map(String), tablo: t }); }
    return out;
  }

  /* ================= PDF (Helvetica + Türkçe kodlama) ================= */
  const CH = " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~çÇğĞıİöÖşŞüÜâÂîÎûÛ’‘“”–—•…€";
  const WR = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584, 500, 722, 556, 778, 278, 278, 556, 778, 500, 667, 556, 722, 556, 667, 278, 278, 556, 722, 222, 222, 333, 333, 556, 1000, 350, 1000, 556];
  const WB = [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584, 556, 722, 611, 778, 278, 278, 611, 778, 556, 667, 611, 722, 556, 722, 278, 278, 611, 722, 278, 278, 500, 500, 556, 1000, 350, 1000, 556];
  const GLYPH = ['ccedilla', 'Ccedilla', 'gbreve', 'Gbreve', 'dotlessi', 'Idotaccent', 'odieresis', 'Odieresis', 'scedilla', 'Scedilla', 'udieresis', 'Udieresis', 'acircumflex', 'Acircumflex', 'icircumflex', 'Icircumflex', 'ucircumflex', 'Ucircumflex', 'quoteright', 'quoteleft', 'quotedblleft', 'quotedblright', 'endash', 'emdash', 'bullet', 'ellipsis', 'Euro'];
  const EXTRA = CH.slice(95), IDX = new Map([...CH].map((c, i) => [c, i]));
  const clean = s => [...String(s ?? '').replace(/\r/g, '').replace(/\t/g, '  ').replace(/[ ]/g, ' ')].map(c => IDX.has(c) ? c : (c.normalize('NFD').replace(/[̀-ͯ]/g, '')[0] && IDX.has(c.normalize('NFD').replace(/[̀-ͯ]/g, '')[0]) ? c.normalize('NFD').replace(/[̀-ͯ]/g, '')[0] : c === '\n' ? '\n' : /[‐-‒]/.test(c) ? '-' : /[‚„"]/.test(c) ? '"' : '?')).join('');
  const tw = (s, bold, size) => { let w = 0; const T = bold ? WB : WR; for (const c of s) w += T[IDX.get(c) ?? 0] || 556; return w * size / 1000; };
  const penc = s => { let o = ''; for (const c of s) { const i = EXTRA.indexOf(c); if (i >= 0) o += '\\' + (128 + i).toString(8); else if (c === '(' || c === ')' || c === '\\') o += '\\' + c; else o += c; } return o; };
  function wrap(s, bold, size, maxW) { const out = []; for (const para of clean(s).split('\n')) { let line = ''; for (const word of para.split(/ +/)) { const cand = line ? line + ' ' + word : word; if (tw(cand, bold, size) <= maxW) { line = cand; continue; } if (line) out.push(line); if (tw(word, bold, size) > maxW) { let part = ''; for (const ch of word) { if (tw(part + ch, bold, size) > maxW) { out.push(part); part = ''; } part += ch; } line = part; } else line = word; } out.push(line); } return out; }
  function pdf(model) {
    const d = normDoc(model), W = 595.28, H = 841.89, M = 56, CW = W - 2 * M, NAVY = '0.122 0.227 0.373', TEAL = '0.0 0.48 0.52';
    const pages = []; let ops = [], y = 0;
    const newPage = () => { ops = []; pages.push(ops); y = H - M; };
    const text = (s, x, yy, size, bold, color = '0.12 0.12 0.14') => ops.push(`BT ${color} rg /${bold ? 'F2' : 'F1'} ${size} Tf ${x.toFixed(2)} ${yy.toFixed(2)} Td (${penc(s)}) Tj ET`);
    const need = h => { if (y - h < M + 24) newPage(); };
    newPage();
    ops.push(`${NAVY} rg 0 ${(H - 150).toFixed(2)} ${W.toFixed(2)} 150 re f`, `${TEAL} rg 0 ${(H - 156).toFixed(2)} ${W.toFixed(2)} 6 re f`);
    let ty = H - 70; for (const l of wrap(d.baslik, true, 22, CW)) { text(l, M, ty, 22, true, '1 1 1'); ty -= 27; }
    if (d.altbaslik) for (const l of wrap(d.altbaslik, false, 12, CW)) { text(l, M, ty, 12, false, '0.85 0.9 0.95'); ty -= 16; }
    y = H - 182; text(today() + ' · SATÜRN', M, y, 9, false, '0.45 0.45 0.5'); y -= 26;
    for (const b of d.bolumler) {
      if (b.baslik) { need(40); for (const l of wrap(b.baslik, true, 14, CW)) { text(l, M, y, 14, true, NAVY); y -= 18; } ops.push(`${TEAL} RG 0.8 w ${M} ${(y + 10).toFixed(2)} m ${(M + 60).toFixed(2)} ${(y + 10).toFixed(2)} l S`); y -= 6; }
      for (const p of b.paragraflar) { for (const l of wrap(p, false, 11, CW)) { need(16); text(l, M, y, 11, false); y -= 15.5; } y -= 6; }
      for (const m of b.maddeler) { const L = wrap(m, false, 11, CW - 16); L.forEach((l, i) => { need(16); if (!i) text('•', M + 2, y, 11, false, TEAL); text(l, M + 16, y, 11, false); y -= 15.5; }); y -= 2; }
      if (b.tablo) {
        const T = b.tablo, n = T.basliklar.length, lens = T.basliklar.map((h, i) => Math.min(40, Math.max(clean(h).length, ...T.satirlar.map(r => clean(r[i] || '').length)) + 3)), sum = lens.reduce((a, c) => a + c, 0), cw = lens.map(l => CW * l / sum);
        const row = (cells, head) => { const L = cells.map((c, i) => wrap(c || '', head, 9.5, cw[i] - 8)), h = Math.max(...L.map(x => x.length)) * 12 + 8; return { L, h }; };
        const drawRow = (r, head) => { let x = M; if (head) ops.push(`0.87 0.9 0.94 rg ${M} ${(y - r.h).toFixed(2)} ${CW.toFixed(2)} ${r.h.toFixed(2)} re f`); r.L.forEach((lines, i) => { lines.forEach((l, k) => text(l, x + 4, y - 12 - k * 12, 9.5, head, head ? NAVY : '0.12 0.12 0.14')); ops.push(`0.7 0.72 0.76 RG 0.5 w ${x.toFixed(2)} ${(y - r.h).toFixed(2)} ${cw[i].toFixed(2)} ${r.h.toFixed(2)} re S`); x += cw[i]; }); y -= r.h; };
        const hr = row(T.basliklar, true); need(hr.h + 20); drawRow(hr, true);
        for (const s of T.satirlar) { const r = row(Array.from({ length: n }, (_, i) => s[i] || ''), false); if (y - r.h < M + 24) { newPage(); drawRow(hr, true); } drawRow(r, false); }
        y -= 12;
      }
      y -= 6;
    }
    if (d.kaynaklar.length) { need(40); text('Kaynaklar', M, y, 12, true, NAVY); y -= 16; for (const k of d.kaynaklar) for (const l of wrap(k, false, 8.5, CW)) { need(12); text(l, M, y, 8.5, false, '0.35 0.35 0.4'); y -= 11; } }
    pages.forEach((p, i) => { p.push(`0.8 0.8 0.84 RG 0.5 w ${M} ${M - 8} m ${(W - M).toFixed(2)} ${M - 8} l S`); const s = `Sayfa ${i + 1} / ${pages.length}`; const o = ops; ops = p; text(clean(short(d.baslik, 70)), M, M - 22, 8, false, '0.5 0.5 0.55'); text(s, W - M - tw(s, false, 8), M - 22, 8, false, '0.5 0.5 0.55'); ops = o; });
    const objs = [], add = s => { objs.push(s); return objs.length; };
    const encId = add(`<< /Type /Encoding /BaseEncoding /WinAnsiEncoding /Differences [128 ${GLYPH.map(g => '/' + g).join(' ')}] >>`);
    const f1 = add(`<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding ${encId} 0 R >>`), f2 = add(`<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding ${encId} 0 R >>`);
    const pagesId = objs.length + pages.length * 2 + 1; const kids = [];
    for (const p of pages) { const c = new TextEncoder().encode(p.join('\n')); const cid = add(`<< /Length ${c.length} >>\nstream\n${p.join('\n')}\nendstream`); kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${cid} 0 R >>`)); }
    const ttl = '<FEFF' + [...d.baslik].map(c => c.charCodeAt(0).toString(16).padStart(4, '0')).join('').toUpperCase() + '>';
    add(`<< /Type /Pages /Kids [${kids.map(k => k + ' 0 R').join(' ')}] /Count ${kids.length} >>`);
    const info = add(`<< /Title ${ttl} /Producer (SATURN) /CreationDate (D:${new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)}) >>`);
    const cat = add(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
    let out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'; const xo = [];
    const bin = s => s.replace(/[\u0080-ÿ]/g, c => c);
    objs.forEach((o, i) => { xo.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const xs = out.length; out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${xo.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${objs.length + 1} /Root ${cat} 0 R /Info ${info} 0 R >>\nstartxref\n${xs}\n%%EOF\n`;
    const bytes = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) bytes[i] = bin(out[i]).charCodeAt(0) & 0xff;
    return { blob: new Blob([bytes], { type: 'application/pdf' }), pages: pages.length };
  }

  /* ================= WORD (.docx) ================= */
  function docx(model) {
    const d = normDoc(model), P = (t, st = '', extra = '') => `<w:p>${st ? `<w:pPr><w:pStyle w:val="${st}"/>${extra}</w:pPr>` : extra ? `<w:pPr>${extra}</w:pPr>` : ''}<w:r><w:t xml:space="preserve">${xml(t)}</w:t></w:r></w:p>`;
    const body = [P(d.baslik, 'Title')]; if (d.altbaslik) body.push(P(d.altbaslik, 'Subtitle')); body.push(P(today() + ' · SATÜRN', 'Meta'));
    for (const b of d.bolumler) {
      if (b.baslik) body.push(P(b.baslik, 'Heading1'));
      b.paragraflar.forEach(p => body.push(P(p)));
      b.maddeler.forEach(m => body.push(P('•\t' + m, 'Madde')));
      if (b.tablo) { const T = b.tablo, n = T.basliklar.length, cw = Math.floor(9638 / n); const cell = (t, h) => `<w:tc><w:tcPr><w:tcW w:w="${cw}" w:type="dxa"/>${h ? '<w:shd w:val="clear" w:color="auto" w:fill="DDE6F0"/>' : ''}</w:tcPr><w:p><w:r>${h ? '<w:rPr><w:b/><w:color w:val="1F3A5F"/></w:rPr>' : ''}<w:t xml:space="preserve">${xml(t)}</w:t></w:r></w:p></w:tc>`; body.push(`<w:tbl><w:tblPr><w:tblStyle w:val="Tablo"/><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(s => `<w:${s} w:val="single" w:sz="4" w:space="0" w:color="A6ACB5"/>`).join('')}</w:tblBorders></w:tblPr><w:tblGrid>${T.basliklar.map(() => `<w:gridCol w:w="${cw}"/>`).join('')}</w:tblGrid><w:tr><w:trPr><w:tblHeader/></w:trPr>${T.basliklar.map(h => cell(h, true)).join('')}</w:tr>${T.satirlar.map(r => `<w:tr>${Array.from({ length: n }, (_, i) => cell(r[i] || '', false)).join('')}</w:tr>`).join('')}</w:tbl>`, P('')); }
    }
    if (d.kaynaklar.length) { body.push(P('Kaynaklar', 'Heading1')); d.kaynaklar.forEach(k => body.push(P(k, 'Kaynak'))); }
    const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
    const document = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:document ${W}><w:body>${body.join('')}<w:sectPr><w:footerReference w:type="default" r:id="rId2"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`;
    const footer = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:ftr ${W}><w:p><w:pPr><w:jc w:val="right"/></w:pPr><w:r><w:rPr><w:color w:val="808080"/><w:sz w:val="16"/></w:rPr><w:t xml:space="preserve">${xml(short(d.baslik, 60))} · Sayfa </w:t></w:r><w:r><w:rPr><w:color w:val="808080"/><w:sz w:val="16"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:color w:val="808080"/><w:sz w:val="16"/></w:rPr><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:rPr><w:color w:val="808080"/><w:sz w:val="16"/></w:rPr><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:color w:val="808080"/><w:sz w:val="16"/></w:rPr><w:t>1</w:t></w:r><w:r><w:rPr><w:color w:val="808080"/><w:sz w:val="16"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>`;
    const st = (id, name, rpr, ppr = '', based = 'Normal') => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="${based}"/><w:next w:val="Normal"/><w:qFormat/>${ppr ? `<w:pPr>${ppr}</w:pPr>` : ''}<w:rPr>${rpr}</w:rPr></w:style>`;
    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:eastAsia="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="tr-TR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${st('Title', 'Title', '<w:b/><w:color w:val="1F3A5F"/><w:sz w:val="44"/>', '<w:spacing w:after="80"/><w:pBdr><w:bottom w:val="single" w:sz="12" w:space="4" w:color="007A85"/></w:pBdr>')}${st('Subtitle', 'Subtitle', '<w:color w:val="4A5868"/><w:sz w:val="26"/>')}${st('Meta', 'Meta', '<w:color w:val="808080"/><w:sz w:val="18"/>', '<w:spacing w:after="240"/>')}${st('Heading1', 'heading 1', '<w:b/><w:color w:val="1F3A5F"/><w:sz w:val="30"/>', '<w:keepNext/><w:spacing w:before="280" w:after="100"/><w:outlineLvl w:val="0"/>')}${st('Madde', 'Madde', '', '<w:tabs><w:tab w:val="left" w:pos="360"/></w:tabs><w:ind w:left="360" w:hanging="360"/><w:spacing w:after="60"/>')}${st('Kaynak', 'Kaynak', '<w:color w:val="595959"/><w:sz w:val="17"/>', '<w:spacing w:after="40"/>')}<w:style w:type="table" w:styleId="Tablo"><w:name w:val="Tablo"/><w:tblPr><w:tblCellMar><w:top w:w="60" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>`;
    const files = [
      ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>'],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>'],
      ['docProps/core.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xml(d.baslik)}</dc:title><dc:creator>SATÜRN</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().slice(0, 19)}Z</dcterms:created></cp:coreProperties>`],
      ['word/_rels/document.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>'],
      ['word/document.xml', document], ['word/styles.xml', styles], ['word/footer1.xml', footer]
    ];
    return { blob: new Blob([zip(files)], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }) };
  }

  /* ================= EXCEL (.xlsx) ================= */
  // { baslik, sayfalar:[{ ad, basliklar:[], satirlar:[[sayı|metin|"=FORMÜL"]] }] }
  const colName = i => { let s = ''; i++; while (i) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  const TRF = { TOPLA: 'SUM', ORTALAMA: 'AVERAGE', EĞER: 'IF', EGER: 'IF', MAK: 'MAX', MİN: 'MIN', MIN: 'MIN', BAĞ_DEĞ_SAY: 'COUNT', SAY: 'COUNT', YUVARLA: 'ROUND', ÇARPIM: 'PRODUCT', EĞERSAY: 'COUNTIF', ETOPLA: 'SUMIF' };
  const fx = f => String(f).replace(/^=/, '').replace(/([A-ZÇĞİÖŞÜ_]+)\(/g, (m, n) => (TRF[n] || n) + '(').replace(/;/g, ',');
  function xlsx(model) {
    const sheets = (Array.isArray(model?.sayfalar) ? model.sayfalar : []).slice(0, 10).map((s, i) => ({ ad: (String(s?.ad || 'Sayfa' + (i + 1)).replace(/[\[\]:*?/\\]/g, ' ').slice(0, 31).trim() || 'Sayfa' + (i + 1)), basliklar: (s?.basliklar || []).map(String).slice(0, 30), satirlar: (s?.satirlar || []).slice(0, 2000).map(r => (Array.isArray(r) ? r : [r]).slice(0, 30)) }));
    if (!sheets.length) throw Error('Tabloda sayfa yok');
    const names = new Set(); sheets.forEach(s => { let n = s.ad, k = 2; while (names.has(n.toLowerCase())) n = s.ad.slice(0, 28) + ' ' + k++; s.ad = n; names.add(n.toLowerCase()); });
    const sheetXml = s => {
      const n = Math.max(s.basliklar.length, ...s.satirlar.map(r => r.length), 1), w = Array.from({ length: n }, (_, i) => Math.min(50, Math.max(8, String(s.basliklar[i] || '').length + 2, ...s.satirlar.map(r => String(r[i] ?? '').length + 2))));
      const cell = (v, r, c, head) => { const ref = colName(c) + r; if (head) return `<c r="${ref}" t="inlineStr" s="1"><is><t xml:space="preserve">${xml(v)}</t></is></c>`; if (v === null || v === undefined || v === '') return `<c r="${ref}" s="3"/>`; if (typeof v === 'string' && /^=/.test(v)) return `<c r="${ref}" s="4"><f>${xml(fx(v))}</f></c>`; const num = typeof v === 'number' ? v : /^-?\d{1,15}([.,]\d+)?$/.test(String(v).trim()) ? +String(v).trim().replace(',', '.') : NaN; if (Number.isFinite(num)) return `<c r="${ref}" s="${Number.isInteger(num) ? 2 : 4}"><v>${num}</v></c>`; return `<c r="${ref}" t="inlineStr" s="3"><is><t xml:space="preserve">${xml(v)}</t></is></c>`; };
      const rows = []; let r = 1; if (s.basliklar.length) rows.push(`<row r="${r}">${s.basliklar.map((h, i) => cell(h, r, i, true)).join('')}</row>`), r++;
      for (const row of s.satirlar) { rows.push(`<row r="${r}">${row.map((v, i) => cell(v, r, i, false)).join('')}</row>`); r++; }
      return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetViews><sheetView workbookViewId="0"${s.basliklar.length ? '><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView>' : '/>'}</sheetViews><sheetFormatPr defaultRowHeight="15"/><cols>${w.map((x, i) => `<col min="${i + 1}" max="${i + 1}" width="${x}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.join('')}</sheetData>${s.basliklar.length && s.satirlar.length ? `<autoFilter ref="A1:${colName(n - 1)}${r - 1}"/>` : ''}<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/></worksheet>`;
    };
    const styles = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F3A5F"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFC9CED6"/></left><right style="thin"><color rgb="FFC9CED6"/></right><top style="thin"><color rgb="FFC9CED6"/></top><bottom style="thin"><color rgb="FFC9CED6"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
    const files = [
      ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
      ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s, i) => `<sheet name="${xml(s.ad)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`],
      ['xl/_rels/workbook.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', styles], ...sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, sheetXml(s)])
    ];
    return { blob: new Blob([zip(files)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), sheets: sheets.length };
  }

  /* ================= POWERPOINT (.pptx) ================= */
  // { baslik, altbaslik, slaytlar:[{ baslik, maddeler:[], not }] }
  function pptx(model) {
    const A = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"';
    const SL = (Array.isArray(model?.slaytlar) ? model.slaytlar : []).slice(0, 40).map(s => ({ baslik: short(s?.baslik || '', 120), maddeler: (Array.isArray(s?.maddeler) ? s.maddeler : []).map(String).slice(0, 8), not: short(s?.not || '', 300) }));
    const CX = 12192000, CY = 6858000; let sid = 10;
    const rect = (x, y, w, h, fill) => `<p:sp><p:nvSpPr><p:cNvPr id="${sid++}" name="Şekil ${sid}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="${fill}"/></a:solidFill><a:ln><a:noFill/></a:ln></p:spPr></p:sp>`;
    const box = (x, y, w, h, paras, anchor = 't') => `<p:sp><p:nvSpPr><p:cNvPr id="${sid++}" name="Metin ${sid}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="${x}" y="${y}"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="square" lIns="91440" tIns="45720" rIns="91440" bIns="45720" anchor="${anchor}"><a:normAutofit/></a:bodyPr><a:lstStyle/>${paras}</p:txBody></p:sp>`;
    const para = (t, sz, color, bold, bullet) => `<a:p><a:pPr${bullet ? ' marL="342900" indent="-342900"' : ''}>${bullet ? '<a:buClr><a:srgbClr val="007A85"/></a:buClr><a:buFont typeface="Arial"/><a:buChar char="•"/>' : '<a:buNone/>'}<a:spcBef><a:spcPts val="${bullet ? 900 : 0}"/></a:spcBef></a:pPr><a:r><a:rPr lang="tr-TR" sz="${sz}" b="${bold ? 1 : 0}" dirty="0"><a:solidFill><a:srgbClr val="${color}"/></a:solidFill><a:latin typeface="Calibri"/></a:rPr><a:t>${xml(t)}</a:t></a:r></a:p>`;
    const tree = shapes => `<p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>${shapes}</p:spTree></p:cSld>`;
    const slides = [];
    sid = 2; slides.push(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:sld ${A}>${tree(rect(0, 0, CX, CY, '1F3A5F') + rect(0, 4600000, CX, 70000, '007A85') + box(700000, 1700000, CX - 1400000, 2400000, para(model?.baslik || 'Sunum', 4400, 'FFFFFF', true), 'b') + box(700000, 4750000, CX - 1400000, 1200000, para(model?.altbaslik || today(), 2000, 'D6E2EE', false)))}<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`);
    SL.forEach((s, i) => { sid = 2; slides.push(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:sld ${A}>${tree(rect(0, 0, CX, 1150000, '1F3A5F') + rect(0, 1150000, CX, 50000, '007A85') + box(600000, 150000, CX - 1200000, 900000, para(s.baslik, 3000, 'FFFFFF', true), 'ctr') + box(700000, 1500000, CX - 1400000, 4500000, s.maddeler.map(m => para(m, 2200, '222831', false, true)).join('') || para('', 2200, '222831', false)) + (s.not ? box(700000, 6050000, CX - 1400000, 600000, para(s.not, 1200, '6B7480', false)) : '') + box(CX - 1600000, 6350000, 1100000, 400000, para(String(i + 2), 1100, '9AA3AE', false)))}<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`); });
    const theme = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="SATURN"><a:themeElements><a:clrScheme name="SATURN"><a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1><a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="1F3A5F"/></a:dk2><a:lt2><a:srgbClr val="EEF2F6"/></a:lt2><a:accent1><a:srgbClr val="007A85"/></a:accent1><a:accent2><a:srgbClr val="1F3A5F"/></a:accent2><a:accent3><a:srgbClr val="E0A100"/></a:accent3><a:accent4><a:srgbClr val="5B8DB8"/></a:accent4><a:accent5><a:srgbClr val="8B5CF6"/></a:accent5><a:accent6><a:srgbClr val="2E9E5B"/></a:accent6><a:hlink><a:srgbClr val="0563C1"/></a:hlink><a:folHlink><a:srgbClr val="954F72"/></a:folHlink></a:clrScheme><a:fontScheme name="SATURN"><a:majorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/><a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="SATURN"><a:fillStyleLst>${'<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>'.repeat(3)}</a:fillStyleLst><a:lnStyleLst>${[6350, 12700, 19050].map(w => `<a:ln w="${w}" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:schemeClr val="phClr"/></a:solidFill><a:prstDash val="solid"/><a:miter lim="800000"/></a:ln>`).join('')}</a:lnStyleLst><a:effectStyleLst>${'<a:effectStyle><a:effectLst/></a:effectStyle>'.repeat(3)}</a:effectStyleLst><a:bgFillStyleLst>${'<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>'.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements><a:objectDefaults/><a:extraClrSchemeLst/></a:theme>`;
    const master = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:sldMaster ${A}><p:cSld><p:bg><p:bgRef idx="1001"><a:schemeClr val="bg1"/></p:bgRef></p:bg><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle><a:lvl1pPr><a:defRPr sz="4400"/></a:lvl1pPr></p:titleStyle><p:bodyStyle><a:lvl1pPr><a:defRPr sz="2400"/></a:lvl1pPr></p:bodyStyle><p:otherStyle><a:lvl1pPr><a:defRPr sz="1800"/></a:lvl1pPr></p:otherStyle></p:txStyles></p:sldMaster>`;
    const layout = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:sldLayout ${A} type="blank" preserve="1"><p:cSld name="Boş"><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`;
    const R = (rels) => `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.map(([id, t, tg]) => `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/${t}" Target="${tg}"/>`).join('')}</Relationships>`;
    const files = [
      ['[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/><Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideMaster+xml"/><Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slideLayout+xml"/><Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>${slides.map((s, i) => `<Override PartName="/ppt/slides/slide${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`).join('')}</Types>`],
      ['_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/></Relationships>`],
      ['ppt/presentation.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<p:presentation ${A} saveSubsetFonts="1"><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst><p:sldIdLst>${slides.map((s, i) => `<p:sldId id="${256 + i}" r:id="rId${i + 3}"/>`).join('')}</p:sldIdLst><p:sldSz cx="${CX}" cy="${CY}"/><p:notesSz cx="6858000" cy="9144000"/><p:defaultTextStyle><a:lvl1pPr><a:defRPr lang="tr-TR"/></a:lvl1pPr></p:defaultTextStyle></p:presentation>`],
      ['ppt/_rels/presentation.xml.rels', R([['rId1', 'slideMaster', 'slideMasters/slideMaster1.xml'], ['rId2', 'theme', 'theme/theme1.xml'], ...slides.map((s, i) => [`rId${i + 3}`, 'slide', `slides/slide${i + 1}.xml`])])],
      ['ppt/slideMasters/slideMaster1.xml', master], ['ppt/slideMasters/_rels/slideMaster1.xml.rels', R([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId2', 'theme', '../theme/theme1.xml']])],
      ['ppt/slideLayouts/slideLayout1.xml', layout], ['ppt/slideLayouts/_rels/slideLayout1.xml.rels', R([['rId1', 'slideMaster', '../slideMasters/slideMaster1.xml']])],
      ['ppt/theme/theme1.xml', theme],
      ...slides.flatMap((s, i) => [[`ppt/slides/slide${i + 1}.xml`, s], [`ppt/slides/_rels/slide${i + 1}.xml.rels`, R([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml']])]])
    ];
    return { blob: new Blob([zip(files)], { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' }), slides: slides.length };
  }

  /* ================= DOSYA MERKEZİ ================= */
  const DB = () => new Promise((resolve, reject) => {
    const r = indexedDB.open('saturn-dosya', 1);
    let blocked = false;
    r.onupgradeneeded = () => r.result.createObjectStore('f', { keyPath: 'id' });
    r.onblocked = () => { blocked = true; reject(Error('Dosya deposu başka bir sekmede kilitli')); };
    r.onsuccess = () => { if (blocked) r.result.close(); else resolve(r.result); };
    r.onerror = () => reject(r.error);
  });
  async function tx(mode, fn) {
    const db = await DB();
    try {
      return await new Promise((resolve, reject) => {
        const t = db.transaction('f', mode);
        let output;
        t.oncomplete = () => resolve(output);
        t.onabort = () => reject(t.error || Error('Dosya işlemi iptal edildi'));
        t.onerror = e => reject(e.target.error || Error('Dosya işlemi başarısız'));
        const req = fn(t.objectStore('f'));
        req.onsuccess = () => { output = req.result; };
      });
    } finally { db.close(); }
  }
  // Bazı WebKit oturumları Blob saklayamaz. Küçük dosyalarda türü ve baytları koru.
  async function putFile(rec, blob) {
    if (blob.size <= 8 * 1024 * 1024 && /AppleWebKit/.test(navigator.userAgent) && !/Chrom(e|ium)/.test(navigator.userAgent)) {
      const bytes = await blob.arrayBuffer();
      return tx('readwrite', s => s.put({ ...rec, bytes }));
    }
    return tx('readwrite', s => s.put({ ...rec, blob }));
  }
  const TUR = { pdf: 'PDF', docx: 'Word', xlsx: 'Excel', pptx: 'PowerPoint', png: 'Görsel', jpg: 'Görsel', jpeg: 'Görsel', svg: 'Görsel', html: 'Sayfa', txt: 'Metin', csv: 'Tablo' };
  async function saveFile(blob, ad, kaynak = '') {
    const id = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), ext = (ad.split('.').pop() || '').toLowerCase();
    const rec = { id, ad, tur: TUR[ext] || ext.toUpperCase(), mime: blob.type || 'application/octet-stream', boyut: blob.size, t: Date.now(), kaynak: short(kaynak, 120), cihaz: /iphone|ipad/i.test(navigator.userAgent) ? 'iPhone' : /windows/i.test(navigator.userAgent) ? 'Windows' : /android/i.test(navigator.userAgent) ? 'Android' : 'bu cihaz' };
    await putFile(rec, blob);
    const I = S.get('dizin', []); I.push(rec); S.set('dizin', I.slice(-200));
    shareRemote(rec, blob).catch(() => {});
    return rec;
  }
  async function listFiles() { const L = await tx('readonly', s => s.getAll()); return (L || []).map(({ blob, bytes, ...r }) => r).sort((a, b) => b.t - a.t); }
  async function getFile(id) {
    const file = await tx('readonly', s => s.get(id));
    if (!file || file.blob || !file.bytes) return file;
    const { bytes, ...rec } = file;
    return { ...rec, blob: new Blob([bytes], { type: rec.mime }) };
  }
  async function delFile(id) { await tx('readwrite', s => s.delete(id)); S.set('dizin', S.get('dizin', []).filter(x => x.id !== id)); }
  const b64 = async blob => { const b = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return btoa(s); };
  const syncOn = () => { try { return !!window.jarvisSync?.enabled?.(); } catch { return false; } };
  async function shareRemote(rec, blob) {
    if (!syncOn() || blob.size > 500000 || typeof sync === 'undefined') return false;
    await sync.writeFile('dosya-' + rec.id + '.enc', await sync.encrypt({ ...rec, b64: await b64(blob) }));
    let idx = []; try { const raw = await sync.readFile('dosyalar.enc'); if (raw) idx = (await sync.decrypt(raw)).list || []; } catch {}
    idx = [...idx.filter(x => x.id !== rec.id), rec].slice(-100); await sync.writeFile('dosyalar.enc', await sync.encrypt({ list: idx, t: Date.now() }));
    const I = S.get('dizin', []), x = I.find(y => y.id === rec.id); if (x) { x.ortak = true; S.set('dizin', I); } return true;
  }
  async function remoteList() { if (!syncOn() || typeof sync === 'undefined') return []; try { const raw = await sync.readFile('dosyalar.enc'); return raw ? (await sync.decrypt(raw)).list || [] : []; } catch { return []; } }
  async function fetchRemote(id) { const raw = await sync.readFile('dosya-' + id + '.enc'); if (!raw) throw Error('Dosya diğer cihazda bulunamadı'); const d = await sync.decrypt(raw); const bin = Uint8Array.from(atob(d.b64), c => c.charCodeAt(0)); const blob = new Blob([bin], { type: d.mime }); await tx('readwrite', s => s.put({ ...d, b64: undefined, blob })); return { ...d, blob }; }
  function offer(b, rec, blob) {
    const url = URL.createObjectURL(blob), box = el('div', { class: 'tool' });
    box.append(el('a', { class: 'btn', href: url, download: rec.ad, target: '_blank', rel: 'noopener' }, `⬇ ${rec.ad}`));
    if (navigator.canShare?.({ files: [new File([blob], rec.ad, { type: rec.mime })] })) box.append(el('button', { type: 'button', class: 'btn ghost', onclick: () => navigator.share({ files: [new File([blob], rec.ad, { type: rec.mime })], title: rec.ad }).catch(() => {}) }, 'Paylaş / Kaydet'));
    if (/pdf|image/.test(rec.mime)) box.append(el('a', { class: 'btn ghost', href: url, target: '_blank', rel: 'noopener' }, 'Aç'));
    b?.el?.append(box);
  }
  const fmtSize = n => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
  async function filesText() {
    const L = await listFiles(), R = (await remoteList()).filter(r => !L.some(l => l.id === r.id));
    return { L, R, text: `🗂 DOSYA MERKEZİ — bu cihazda ${L.length}${syncOn() ? ` · diğer cihazdan ${R.length}` : ''}\n${L.slice(0, 15).map((f, i) => `${i + 1}. [${f.tur}] ${f.ad} · ${fmtSize(f.boyut)} · ${new Date(f.t).toLocaleString('tr-TR')}${f.ortak ? ' · ☁ ortak' : ''}`).join('\n') || '• Henüz dosya yok — “pdf hazırla: …”, “word belgesi: …”, “excel tablosu: …”, “sunum hazırla: …”'}${R.length ? '\nDİĞER CİHAZDAN:\n' + R.slice(0, 10).map((f, i) => `${L.length + i + 1}. [${f.tur}] ${f.ad} (${f.cihaz})`).join('\n') : ''}\n${syncOn() ? 'Telefon ⇄ bilgisayar ortak (şifreli eşitleme açık; 500 KB’a kadar dosyalar).' : 'Ortak kullanım için eşitlemeyi aç (Ayarlar → Bağlantı → GitHub anahtarı + eşitleme şifresi).'} Aç: “dosyayı aç: 1”` };
  }

  /* ================= ÜRETİM (yapay zekâ içerik → yerel dosya) ================= */
  const SYS_DOC = 'Sen SATÜRN’ün PROFESYONEL BELGE YAZARIsın. İstenen konuda Türkçe, doğru, düzenli, profesyonel bir belge içeriği üret. Uydurma istatistik/kaynak yazma; emin olmadığın sayıyı verme. Tablo yalnız gerçekten faydalıysa. YALNIZ JSON: {"baslik":"...","altbaslik":"...","bolumler":[{"baslik":"...","paragraflar":["..."],"maddeler":["..."],"tablo":{"basliklar":["..."],"satirlar":[["..."]]}}],"kaynaklar":["..."]}';
  const SYS_XLS = 'Sen SATÜRN’ün TABLO UZMANIsın. İstenen Excel çalışma kitabını tasarla: anlamlı sütunlar, gerçekçi ama UYDURMA OLMAYAN örnek/boş satırlar (kullanıcı veri verdiyse onu kullan), gerekiyorsa toplam/ortalama satırı için Excel formülü ("=SUM(B2:B10)" gibi, İngilizce fonksiyon adı, virgül ayraç). YALNIZ JSON: {"baslik":"...","sayfalar":[{"ad":"...","basliklar":["..."],"satirlar":[["metin",123,"=SUM(B2:B3)"]]}]}';
  const SYS_PPT = 'Sen SATÜRN’ün SUNUM TASARIMCISIsın. İstenen konuda 6-10 slaytlık Türkçe, akıcı, profesyonel bir sunum içeriği üret: her slaytta kısa başlık ve en çok 5 kısa madde; gerekiyorsa tek satırlık alt not. YALNIZ JSON: {"baslik":"...","altbaslik":"...","slaytlar":[{"baslik":"...","maddeler":["..."],"not":"..."}]}';
  async function make(kind, topic, data = null) {
    if (!topic && !data) throw Error('Konuyu söyle: “pdf hazırla: bel fıtığında ev egzersizleri”');
    const ctx = short(topic, 3000);
    let r, model;
    if (kind === 'pdf' || kind === 'docx') { model = data || await J(SYS_DOC, ctx); if (!model?.bolumler?.length) throw Error('İçerik üretilemedi; konuyu biraz daha açık yaz.'); r = kind === 'pdf' ? pdf(model) : docx(model); }
    else if (kind === 'xlsx') { model = data || await J(SYS_XLS, ctx); if (!model?.sayfalar?.length) throw Error('Tablo tasarlanamadı; sütunları söyle (“excel tablosu: aylık gider — tarih, kalem, tutar”).'); r = xlsx(model); }
    else { model = data || await J(SYS_PPT, ctx); if (!model?.slaytlar?.length) throw Error('Sunum içeriği üretilemedi.'); r = pptx(model); }
    const ad = fileName(model.baslik || topic, kind), rec = await saveFile(r.blob, ad, topic);
    const L = S.get('log', []); L.push({ t: Date.now(), tur: kind, ad, boyut: r.blob.size }); S.set('log', L.slice(-50));
    return { rec, blob: r.blob, model, info: r };
  }
  const LABEL = { pdf: '📄 PDF', docx: '📝 Word belgesi', xlsx: '📊 Excel tablosu', pptx: '📽 PowerPoint sunumu' };
  function produce(kind, topic) {
    setTimeout(async () => {
      try { const { rec, blob, model, info } = await make(kind, topic); const b = bubble('ai', `${LABEL[kind]} hazır: ${rec.ad} (${fmtSize(rec.boyut)}${info.pages ? ` · ${info.pages} sayfa` : info.slides ? ` · ${info.slides} slayt` : info.sheets ? ` · ${info.sheets} sayfa` : ''})\n“${model.baslik}”${rec.ortak || syncOn() ? '\n☁ Dosya merkezine eklendi — diğer cihazından da açabilirsin (“dosyalarım”).' : '\n🗂 Dosya merkezine eklendi (“dosyalarım”).'}`); offer(b, rec, blob); }
      catch (e) { bubble('ai', '⚠ ' + e.message); }
    }, 10);
    return `${LABEL[kind]} hazırlanıyor… (20-60 sn)`;
  }

  /* ================= TEST ================= */
  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ ad, ok: false, k: 'hata: ' + e.message }); } };
    const model = { baslik: 'Diz Rehabilitasyonu Ğİ Şçöü', altbaslik: 'Deneme', bolumler: [{ baslik: 'Giriş', paragraflar: ['Ağrı, şişlik ve ısı takibi önemlidir.'], maddeler: ['Buz uygulaması', 'Germe'], tablo: { basliklar: ['Hafta', 'Hedef'], satirlar: [['1', 'Hareket açıklığı'], ['2', 'Güçlendirme']] } }], kaynaklar: ['Örnek kaynak'] };
    await T('PDF', async () => { const r = pdf(model), t = await r.blob.text(); return { ok: /^%PDF-1\.4/.test(t) && /\/Differences \[128 \/ccedilla/.test(t) && /%%EOF\n$/.test(t) && r.pages >= 1, k: `${r.pages} sayfa, ${fmtSize(r.blob.size)}, Türkçe kodlama` }; });
    await T('Word', async () => { const r = docx(model), u = new Uint8Array(await r.blob.arrayBuffer()); return { ok: u[0] === 0x50 && u[1] === 0x4b && r.blob.size > 2000, k: fmtSize(r.blob.size) }; });
    await T('Excel', async () => { const r = xlsx({ sayfalar: [{ ad: 'Gider', basliklar: ['Kalem', 'Tutar'], satirlar: [['Kira', 15000], ['Elektrik', '1250,5'], ['Toplam', '=TOPLA(B2:B3)']] }] }), u = new Uint8Array(await r.blob.arrayBuffer()); return { ok: u[0] === 0x50 && r.sheets === 1, k: fmtSize(r.blob.size) + ', formül TOPLA→SUM' }; });
    await T('PowerPoint', async () => { const r = pptx({ baslik: 'Sunum', slaytlar: [{ baslik: 'Bir', maddeler: ['a', 'b'] }] }); return { ok: r.slides === 2 && r.blob.size > 3000, k: `${r.slides} slayt` }; });
    await T('Dosya merkezi', async () => {
      // Test kullanıcının eşitlenen dosya dizinine yazılmaz.
      const id = 'probe-' + crypto.randomUUID();
      try {
        await putFile({ id, mime: 'text/plain', t: Date.now() }, new Blob(['deneme'], {type:'text/plain'}));
        const g = await getFile(id);
        if (!g || await g.blob.text() !== 'deneme') return {ok:false,k:'okuma'};
      } finally { await tx('readwrite', s => s.delete(id)); }
      return {ok: !(await getFile(id)), k:'kaydet → oku → sil'};
    });
    return { R, ok: R.filter(r => r.ok).length, n: R.length };
  }

  Object.assign(TOOLS, {
    pdf_hazirla: { d: 'pdf_hazirla|konu ve ayrıntılar — profesyonel, Türkçe, indirilebilir PDF belge üretir (dosya merkezine eklenir)', run: async a => { const { rec } = await make('pdf', String(a?.[0] ?? '')); return `PDF hazır: ${rec.ad} — “dosyalarım” ile indirilebilir.`; } },
    word_hazirla: { d: 'word_hazirla|konu — Word (.docx) belgesi üretir', run: async a => { const { rec } = await make('docx', String(a?.[0] ?? '')); return `Word belgesi hazır: ${rec.ad} — “dosyalarım”.`; } },
    excel_hazirla: { d: 'excel_hazirla|tablo tarifi (sütunlar, veriler) — Excel (.xlsx) tablosu üretir', run: async a => { const { rec } = await make('xlsx', String(a?.[0] ?? '')); return `Excel tablosu hazır: ${rec.ad} — “dosyalarım”.`; } },
    sunum_hazirla: { d: 'sunum_hazirla|konu — PowerPoint (.pptx) sunumu üretir', run: async a => { const { rec } = await make('pptx', String(a?.[0] ?? '')); return `Sunum hazır: ${rec.ad} — “dosyalarım”.`; } },
    dosyalarim: { d: 'dosyalarim — Satürn’ün ürettiği PDF/belge/görsellerin listesi (telefon ve bilgisayar ortak)', run: async () => (await filesText()).text }
  });
  TOOL_GROUPS.push([/pdf|word|docx|excel|xlsx|tablo|sunum|powerpoint|pptx|slayt|belge|dosyalar/i, /^(pdf_hazirla|word_hazirla|excel_hazirla|sunum_hazirla|dosyalarim)$/]);

  const _lc = localCommand;
  localCommand = t0 => {
    const raw = String(t0 || '').trim(), f = fold(raw).replace(/[?!.]+$/, '').trim(); let m;
    if (guest()) return _lc(t0);
    const topic = s => s.replace(/^[^:]*:\s*/, '').trim();
    if ((m = f.match(/^(pdf hazirla|pdf olustur|pdf yap|pdf uret|pdf)\s*:\s*/)) || (m = f.match(/^(.{3,200}?) (hakkinda|konusunda|icin|ile ilgili) (bir )?pdf (hazirla|olustur|yap|uret)$/))) return produce('pdf', m.index === 0 && /:/.test(raw) ? topic(raw) : raw.replace(/\s+(hakkında|konusunda|için|ile ilgili)\s+(bir\s+)?pdf\s+\S+$/i, ''));
    if ((m = f.match(/^(word belgesi|word dosyasi|word|docx)( hazirla| olustur| yap)?\s*:\s*/)) || (m = f.match(/^(.{3,200}?) (hakkinda|konusunda|icin) (bir )?word (belgesi|dosyasi) (hazirla|olustur|yap)$/))) return produce('docx', /:/.test(raw) ? topic(raw) : raw.replace(/\s+(hakkında|konusunda|için)\s+(bir\s+)?word\s+\S+\s+\S+$/i, ''));
    if ((m = f.match(/^(excel tablosu|excel dosyasi|excel|xlsx)( hazirla| olustur| yap)?\s*:\s*/)) || (m = f.match(/^(.{3,200}?) (icin|hakkinda) (bir )?excel (tablosu|dosyasi)? ?(hazirla|olustur|yap)$/))) return produce('xlsx', /:/.test(raw) ? topic(raw) : raw.replace(/\s+(için|hakkında)\s+(bir\s+)?excel.*$/i, ''));
    if ((m = f.match(/^(sunum|powerpoint|pptx|slayt)( hazirla| olustur| yap)?\s*:\s*/)) || (m = f.match(/^(.{3,200}?) (hakkinda|konusunda|icin) (bir )?(sunum|powerpoint|slayt) (hazirla|olustur|yap)$/))) return produce('pptx', /:/.test(raw) ? topic(raw) : raw.replace(/\s+(hakkında|konusunda|için)\s+(bir\s+)?(sunum|powerpoint|slayt)\s+\S+$/i, ''));
    if (/^(dosyalarim|dosya merkezi|belgelerimi goster|urettigin dosyalar|ortak dosyalar)$/.test(f)) { setTimeout(async () => { try { const r = await filesText(); bubble('ai', r.text); S.set('sonListe', [...r.L.map(x => ({ id: x.id, uzak: false })), ...r.R.map(x => ({ id: x.id, uzak: true }))]); } catch (e) { bubble('ai', '⚠ ' + e.message); } }, 10); return '🗂 Dosyalar listeleniyor…'; }
    if ((m = f.match(/^dosyayi (ac|indir|sil)\s*:?\s*(\d+)$/))) { const x = S.get('sonListe', [])[+m[2] - 1]; if (!x) return 'Önce “dosyalarım” de, sonra numarayla aç.'; if (m[1] === 'sil') { delFile(x.id); return '🗑 Dosya bu cihazdan silindi.'; } setTimeout(async () => { try { const d = x.uzak ? await fetchRemote(x.id) : await getFile(x.id); const b = bubble('ai', `🗂 ${d.ad} (${d.tur}, ${fmtSize(d.boyut)})${x.uzak ? ' — diğer cihazdan alındı' : ''}`); offer(b, d, d.blob); } catch (e) { bubble('ai', '⚠ ' + e.message); } }, 10); return '🗂 Dosya açılıyor…'; }
    return _lc(t0);
  };
  window.jarvisBelge = { zip, crc32, pdf, docx, xlsx, pptx, normDoc, saveFile, listFiles, getFile, delFile, remoteList, fetchRemote, shareRemote, make, produce, offer, filesText, selfTest, b64, wrap, clean };
})();
