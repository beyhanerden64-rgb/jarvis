'use strict';
/* SATÜRN 37 — İRADE II (amaçları ölçen hedef motoru + öğrenen zamanlama + öz-onarım)
 *  1) ÖLÇÜLEN AMAÇLAR: “amacım: ayda 150 bin ciro / haftada 60 seans / ayda 10 yeni hasta / ayda 20 bin gider sınırı”
 *     → kendi verinden şu anki değer, tempo, dönem sonu tahmini, gereken günlük hız, ilerleme çubuğu ve geçmiş trend
 *  2) AMAÇ BEKÇİSİ: geride kalan amaç için kendiliğinden kart ve somut kaldıraç önerisi (kimi aramalı, hangi işi öne almalı)
 *  3) ÖĞRENEN ZAMANLAMA: kendi önerilerini kabul ettiğin saatleri öğrenir; seni rahatsız ettiği saatlerde susar
 *  4) ÖZ-ONARIM: modül yüklenemezse ya da bir yerel komut hata verirse kaydeder, aynı komutu yapay zekâya devreder ve raporlar */
(() => {
  const DAY = 86400000, $id = id => document.getElementById(id);
  const Z = () => window.jarvisZihin, P = () => (typeof patients !== 'undefined' ? patients : []);
  const S = { get: (k, d) => store.get('irade.' + k, d), set: (k, v) => store.set('irade.' + k, v) };
  const tl = v => Math.round(v).toLocaleString('tr-TR');
  const ymd = d => isoLocal(d).slice(0, 10);

  /* ================= 1) AMAÇ ÇÖZÜMLEYİCİ ================= */
  function parseGoal(text) {
    const f = fold(text), per = /haftada|haftalik|hafta/.test(f) ? 'hafta' : /yilda|yillik|yil/.test(f) ? 'yil' : /gunde|gunluk/.test(f) ? 'gun' : 'ay';
    const n = (() => { const m = f.match(/(\d+(?:[.,]\d+)?)\s*(bin|milyon|k\b)?/); if (!m) return null; let v = parseFloat(m[1].replace(/\.(?=\d{3})/g, '').replace(',', '.')); if (m[2] === 'bin' || m[2] === 'k') v *= 1e3; if (m[2] === 'milyon') v *= 1e6; return v; })();
    if (n == null) return null;
    const metric = /gider|masraf|harcama/.test(f) ? 'gider' : /ciro|gelir|kazan|hasilat/.test(f) ? 'gelir' : /net|kar\b|kâr/.test(f) ? 'net' : /yeni hasta/.test(f) ? 'yeni' : /seans/.test(f) ? 'seans' : /hasta/.test(f) ? 'hasta' : null;
    if (!metric) return null;
    return { metric, target: n, per, max: metric === 'gider' || /en fazla|sinir|asmasin|altinda/.test(f) };
  }
  const NAMES = { gelir: 'Ciro', gider: 'Gider', net: 'Net kazanç', yeni: 'Yeni hasta', seans: 'Seans', hasta: 'Farklı hasta' }, UNIT = { gelir: ' TL', gider: ' TL', net: ' TL' };
  function window0(per) { const d = new Date(); d.setHours(0, 0, 0, 0); if (per === 'gun') return [d.getTime(), d.getTime() + DAY]; if (per === 'hafta') { const s = d.getTime() - ((d.getDay() + 6) % 7) * DAY; return [s, s + 7 * DAY]; } if (per === 'yil') return [new Date(d.getFullYear(), 0, 1).getTime(), new Date(d.getFullYear() + 1, 0, 1).getTime()]; return [new Date(d.getFullYear(), d.getMonth(), 1).getTime(), new Date(d.getFullYear(), d.getMonth() + 1, 1).getTime()]; }
  function value(metric, a, b) {
    const L = store.get('ledger', []).filter(x => { const t = new Date(x.d + 'T12:00').getTime(); return t >= a && t < b; });
    const S2 = P().flatMap(p => (p.seanslar || []).filter(s => s.t >= a && s.t < b).map(s => ({ p, s })));
    switch (metric) {
      case 'gelir': return L.filter(x => x.type === 'gelir').reduce((s, x) => s + x.amt, 0);
      case 'gider': return L.filter(x => x.type === 'gider').reduce((s, x) => s + x.amt, 0);
      case 'net': return L.reduce((s, x) => s + (x.type === 'gelir' ? x.amt : -x.amt), 0);
      case 'seans': return S2.length;
      case 'hasta': return new Set(S2.map(x => x.p)).size;
      case 'yeni': return P().filter(p => { const f0 = p.created || Math.min(...(p.seanslar || []).map(s => s.t)); return f0 >= a && f0 < b; }).length;
    }
    return 0;
  }
  const workdays = (a, b) => { let n = 0; for (let t = a; t < b; t += DAY) if (new Date(t).getDay() !== 0) n++; return n; };
  function evaluate(g) {
    const pg = parseGoal(g.text); if (!pg) return { g, ok: false };
    const [a, b] = window0(pg.per), now0 = Date.now(), cur = value(pg.metric, a, now0 + 1), done = workdays(a, Math.min(now0, b)) || 1, left = workdays(Math.max(now0, a), b), tot = done + left;
    const proj = pg.metric === 'gider' || pg.metric === 'gelir' || pg.metric === 'net' || pg.metric === 'seans' || pg.metric === 'yeni' ? cur / done * tot : cur;
    const pct = pg.target ? cur / pg.target : 0, needPerDay = left ? Math.max(0, (pg.target - cur) / left) : 0;
    const status = pg.max ? (proj <= pg.target ? 'iyi' : 'risk') : (cur >= pg.target ? 'tamam' : proj >= pg.target ? 'iyi' : proj >= pg.target * 0.85 ? 'sinirda' : 'risk');
    // tarihçe
    const H = S.get('hist', {}), key = g.id; (H[key] ||= []); const today = ymd(new Date()); if (!H[key].length || H[key].at(-1).d !== today) H[key].push({ d: today, v: Math.round(cur), pr: Math.round(proj) }); else H[key][H[key].length - 1] = { d: today, v: Math.round(cur), pr: Math.round(proj) }; H[key] = H[key].slice(-90); S.set('hist', H);
    return { g, ok: true, pg, cur, proj, pct, needPerDay, left, status };
  }
  const bar = p => { const n = Math.max(0, Math.min(10, Math.round(p * 10))); return '█'.repeat(n) + '░'.repeat(10 - n); };
  const PERTR = { gun: 'bugün', hafta: 'bu hafta', ay: 'bu ay', yil: 'bu yıl' };
  function lever(r) { // somut kaldıraç
    const m = r.pg.metric;
    if (m === 'gelir' || m === 'net') { const R = store.get('receivables', []).map(x => ({ ad: x.ad, left: x.tutar - (x.odenen || []).reduce((s, y) => s + y.amt, 0) })).filter(x => x.left > 0).sort((a, b) => b.left - a.left); const risky = (window.jarvisHizli?.risk?.() || '').match(/🔴|🟠/g)?.length || 0; return [R.length ? `açık alacak ${tl(R.reduce((s, x) => s + x.left, 0))} TL (${R.slice(0, 3).map(x => x.ad.split(' ')[0]).join(', ')}) — tahsil edilirse açığın bir kısmı kapanır` : null, risky ? `${risky} hasta tedaviyi bırakma riskinde — geri kazanmak seans getirir (“bırakma riski”)` : null, (window.jarvisZeki?.recallList?.() || []).length ? `${window.jarvisZeki.recallList().length} eski hastaya kontrol mesajı (“kontrol çağrısı”)` : null].filter(Boolean); }
    if (m === 'seans' || m === 'hasta') return [`boş saatleri doldurmak için bekleme listesi ve kontrol çağrısı`, `seans serisi planla: “<hasta> için 10 seans haftada 3”`];
    if (m === 'yeni') return ['bu hafta 2 Instagram gönderisi (“3 seçenek: …” ya da “karusel: …”)', 'memnun hastalardan tavsiye isteği', 'kontrol çağrısıyla eski hastaların yakınlarına ulaşmak'];
    if (m === 'gider') return ['“gider analizi” ile olağandışı artan kalemi bul', 'sabit giderlerde (fatura, abonelik) karşılaştırma yap'];
    return [];
  }
  function report() {
    const G = Z()?.goals?.() || []; if (!G.length) return '🎯 Henüz amaç yok. Ölçebileceğim biçimde yaz: “amacım: ayda 150 bin ciro”, “amacım: haftada 60 seans”, “amacım: ayda 10 yeni hasta”, “amacım: ayda gider en fazla 40 bin”.';
    const out = ['🎯 AMAÇ PANOSU — kendi verinden ölçüldü'];
    for (const g of G) { const r = evaluate(g); if (!r.ok) { out.push(`\n• ${g.text}\n  (sayısal ölçüye çeviremedim; bu amacı kararlarımda gözetiyorum)`); continue; }
      const u = UNIT[r.pg.metric] || '', icon = { tamam: '🏆', iyi: '🟢', sinirda: '🟡', risk: '🔴' }[r.status];
      out.push(`\n${icon} ${g.text}\n  ${bar(r.pct)} %${Math.round(r.pct * 100)} · ${PERTR[r.pg.per]} ${tl(r.cur)}${u} / ${tl(r.pg.target)}${u}\n  Tempo → dönem sonu tahmini ${tl(r.proj)}${u}${r.pg.max ? '' : r.status === 'tamam' ? ' · hedef aşıldı!' : r.left ? ` · kalan ${r.left} iş gününde günde ≈ ${tl(r.needPerDay)}${u} gerekiyor` : ''}`);
      if (r.status === 'risk' || r.status === 'sinirda') { const L = lever(r); if (L.length) out.push('  Kaldıraç: ' + L.slice(0, 2).join(' · ')); } }
    return out.join('\n');
  }
  /* amaç bekçisi: geride kalan amaç için proaktif kart */
  window.jarvisProaktif?.RULES.push({ id: 'amac_bekci', when: () => [1, 3, 5].includes(new Date().getDay()) && new Date().getHours() >= 10, check() { const G = Z()?.goals?.() || []; const out = []; for (const g of G) { const r = evaluate(g); if (!r.ok || !(r.status === 'risk')) continue; const L = lever(r); out.push({ key: 'ab' + g.id + ymd(new Date()), icon: '🎯', text: `“${g.text}” geride: ${tl(r.cur)} / ${tl(r.pg.target)}, tahmin ${tl(r.proj)}.${L[0] ? ' Kaldıraç: ' + L[0] : ''}`, actions: [{ label: '🎯 Amaç panosu', main: true, run: () => bubble('ai', report()) }] }); } return out.slice(0, 2); } });

  /* ================= 3) ÖĞRENEN ZAMANLAMA ================= */
  // zihin önerisi kartlarına verilen tepkileri saat dilimine göre say
  document.addEventListener('click', e => { const b = e.target.closest?.('button'); if (!b) return; const card = b.closest('.msg'); if (!card || !/Kendi gündemimden bir öneri|Bunu kendi kararımla yaptım/.test(card.innerText)) return; const pos = /▶ Yap|👍/.test(b.textContent), neg = /Bugün değil|👎|🔕/.test(b.textContent); if (!pos && !neg) return; const h = new Date().getHours(), T = S.get('hours', {}); const s = T[h] || { y: 0, n: 0 }; pos ? s.y++ : s.n++; T[h] = s; S.set('hours', T); }, true);
  const hourOk = () => { const T = S.get('hours', {}), s = T[new Date().getHours()]; return !s || s.y + s.n < 3 || s.y / (s.y + s.n) >= 0.25; };
  const hoursText = () => { const T = S.get('hours', {}); const rows = Object.entries(T).filter(([, s]) => s.y + s.n > 0).sort((a, b) => a[0] - b[0]); return rows.length ? '🕒 ÖNERİ ZAMANLAMASI (öğrendiğim)\n' + rows.map(([h, s]) => `${String(h).padStart(2, '0')}:00 — ${s.y} kabul / ${s.n} ret${s.y + s.n >= 3 && s.y / (s.y + s.n) < 0.25 ? ' · 🔕 bu saatte susuyorum' : ''}`).join('\n') : '🕒 Henüz yeterli tepki yok; hangi saatlerde öneri istediğini zamanla öğreneceğim.'; };

  /* ================= 4) ÖZ-ONARIM ================= */
  const _lcCore = localCommand;
  localCommand = t0 => {
    try { return _lcCore(t0); }
    catch (e) { const F = S.get('faults', []); F.unshift({ t: Date.now(), cmd: short(String(t0), 80), err: short(e.message, 120) }); S.set('faults', F.slice(0, 30)); console.warn('[öz-onarım]', e); return null; } // null → yapay zekâ devralır
  };
  const faultsText = () => { const F = S.get('faults', []); return F.length ? '🛠 ÖZ-ONARIM KAYDI (yerel komut hata verdi → yapay zekâ devraldı)\n' + F.slice(0, 10).map(f => `• ${new Date(f.t).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })} “${f.cmd}” → ${f.err}`).join('\n') : '🛠 Hata kaydı temiz: hiçbir yerel komut çökmedi.'; };

  /* ================= panel + komutlar ================= */
  function renderGoals() { const box = $id('zihinBox'); if (!box) return; let g = $id('amacPano'); if (!g) { g = el('pre', { id: 'amacPano', style: 'white-space:pre-wrap;font:13px/1.45 ui-monospace,Consolas,monospace;margin:8px 0' }); box.append(g); } g.textContent = (Z()?.goals?.() || []).length ? report() : ''; }
  document.addEventListener('click', e => { if (e.target?.id === 't-hub') setTimeout(renderGoals, 120); }, true); setTimeout(renderGoals, 2500);
  Object.assign(TOOLS, { amac_panosu: { d: 'amac_panosu — Beyhan’ın amaçlarını kendi verisinden ölçer: ilerleme, tempo, dönem sonu tahmini, gereken hız, kaldıraçlar', run: () => report() } });
  TOOL_GROUPS.push([/amaç|amac|hedef|ilerleme|tempo/i, /^(amac_panosu)$/]);
  const _tp = toolsPrompt; toolsPrompt = () => _tp() + '\nAmaçların ilerlemesi sorulunca amac_panosu kullan (ölçülmüş veriler).';
  const _lc = localCommand;
  localCommand = t0 => {
    const f = fold(String(t0 || '')).replace(/[?!.]+$/, '').trim();
    if (/^(amac panosu|amaclarim nasil gidiyor|amac durumu|hedeflerim nasil gidiyor|amaclarima ne kadar yakinim)$/.test(f)) return report();
    if (/^(oneri zamanlamasi|hangi saatlerde oneri)$/.test(f)) return hoursText();
    if (/^(oz onarim|hata kaydi|ne bozuldu)$/.test(f)) return faultsText();
    return _lc(t0);
  };
  window.jarvisIrade = { parseGoal, evaluate, report, value, hourOk, hoursText, faultsText };
})();
