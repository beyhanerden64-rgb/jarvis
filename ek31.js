'use strict';
/* SATÜRN 31 — TASARIM DİREKTÖRÜ + MERAK MOTORU
 *  1) Tasarım kalite denetimi (kotasız, telefonda): her üretilen tasarımda taşan yazı, düşük kontrast (WCAG), çok küçük yazı,
 *     kenara yapışık öğe ölçülür; sorun varsa yapay zekâya ölçülü düzeltme listesiyle BİR kez otomatik düzelttirilir.
 *  2) 3 taslak: “3 seçenek tasarla: …” → minimal / cesur / zarif üç yön paralel üretilir, birini seçersin, sözle geliştirirsin.
 *  3) Merak motoru (kendi inisiyatifi): Satürn her gün, boştayken, KENDİ seçtiği bir alanda (bilim, uzay, teknoloji, ekonomi,
 *     tarih, yapay zekâ, biyoloji…) güncel ve ilginç bir gelişmeyi araştırır, kısa not tutar ve açılışta sana anlatmayı önerir.
 *     Günde en çok 1 yapay zekâ çağrısı; Ayarlar → SOHBET & AÇILIŞ’tan kapatılabilir. */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = window.jarvisStage; if (!S?.design) return;

  /* ================= 1) KALİTE DENETİMİ ================= */
  const hex = c => { c = String(c || '').trim().toLowerCase(); const named = { white: '#ffffff', black: '#000000', none: '' }; if (named[c] != null) c = named[c]; let m = c.match(/^#([0-9a-f]{3})$/); if (m) c = '#' + [...m[1]].map(x => x + x).join(''); m = c.match(/^#([0-9a-f]{6})/); if (m) return [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16)); m = c.match(/^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/); return m ? [+m[1], +m[2], +m[3]] : null; };
  const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const contrast = (a, b) => { const L1 = lum(a), L2 = lum(b); return (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05); };
  function attr(e, k) { const st = e.getAttribute('style') || '', m = st.match(new RegExp('(?:^|;)\\s*' + k + '\\s*:\\s*([^;]+)')); return (m ? m[1] : e.getAttribute(k)) || inherit(e, k); }
  function inherit(e, k) { let p = e.parentElement; while (p && p.tagName !== 'svg') { const v = p.getAttribute(k) || ((p.getAttribute('style') || '').match(new RegExp('(?:^|;)\\s*' + k + '\\s*:\\s*([^;]+)')) || [])[1]; if (v) return v; p = p.parentElement; } return null; }
  function lint(svg) {
    const doc = new DOMParser().parseFromString(svg, 'image/svg+xml'), root = doc.documentElement;
    if (root.nodeName !== 'svg') return { issues: ['SVG okunamadı'], W: 0, H: 0 };
    const vb = (root.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number), W = vb[2] || +root.getAttribute('width') || 1080, H = vb[3] || +root.getAttribute('height') || 1080;
    const rects = [...root.querySelectorAll('rect')].map(r => ({ x: +(r.getAttribute('x') || 0), y: +(r.getAttribute('y') || 0), w: String(r.getAttribute('width')).includes('%') ? W * parseFloat(r.getAttribute('width')) / 100 : +(r.getAttribute('width') || 0), h: String(r.getAttribute('height')).includes('%') ? H * parseFloat(r.getAttribute('height')) / 100 : +(r.getAttribute('height') || 0), fill: hex(attr(r, 'fill')), op: +(attr(r, 'fill-opacity') || attr(r, 'opacity') || 1), tr: !!r.closest('[transform]') }));
    const bgAt = (x, y) => { let c = [255, 255, 255]; for (const r of rects) if (!r.tr && r.fill && r.op > 0.6 && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) c = r.fill; return c; };
    const issues = [], seen = new Set();
    for (const t of root.querySelectorAll('text')) {
      if (t.closest('[transform]') || t.closest('defs')) continue;
      const lines = t.querySelectorAll('tspan').length ? [...t.querySelectorAll('tspan')] : [t];
      for (const ln of lines) {
        const txt = (ln.textContent || '').trim(); if (!txt) continue;
        const fs = parseFloat(attr(ln, 'font-size') || attr(t, 'font-size') || 16), x = parseFloat(ln.getAttribute('x') ?? t.getAttribute('x') ?? 0), y = parseFloat(ln.getAttribute('y') ?? t.getAttribute('y') ?? 0) || parseFloat(t.getAttribute('y') || 0);
        const bold = /bold|[6-9]00/.test(attr(ln, 'font-weight') || attr(t, 'font-weight') || ''), wdt = txt.length * fs * (bold ? 0.6 : 0.54), anchor = attr(ln, 'text-anchor') || attr(t, 'text-anchor') || 'start';
        const left = anchor === 'middle' ? x - wdt / 2 : anchor === 'end' ? x - wdt : x, right = left + wdt;
        const short = `“${txt.slice(0, 28)}${txt.length > 28 ? '…' : ''}”`;
        if ((right > W * 1.005 || left < -W * 0.005) && !seen.has('o' + txt)) { seen.add('o' + txt); issues.push(`${short} yazısı kenardan TAŞIYOR (genişlik ≈ ${Math.round(wdt)} px, tuval ${W} px) → yazı boyutunu küçült ya da <tspan> ile iki satıra böl`); }
        else if ((left < W * 0.03 || right > W * 0.97) && !seen.has('m' + txt)) { seen.add('m' + txt); issues.push(`${short} kenara çok yakın → en az %5 kenar boşluğu bırak`); }
        if (fs < W / 60 && !seen.has('s' + txt)) { seen.add('s' + txt); issues.push(`${short} çok küçük (${Math.round(fs)} px) → en az ${Math.round(W / 50)} px yap`); }
        const fc = hex(attr(ln, 'fill') || attr(t, 'fill') || '#000000');
        if (fc && x >= 0 && y >= 0) { const cr = contrast(fc, bgAt(Math.max(0, Math.min(W, (left + right) / 2)), Math.max(0, y - fs / 3))), need = fs >= W / 30 ? 3 : 4.5; if (cr < need && !seen.has('c' + txt)) { seen.add('c' + txt); issues.push(`${short} okunmuyor: kontrast ${cr.toFixed(1)}:1 (en az ${need}:1) → yazı ya da zemin rengini değiştir`); } }
      }
    }
    return { issues: issues.slice(0, 8), W, H };
  }
  const _design = S.design; let fixing = false;
  S.design = async function (request, o = {}) {
    let rec = await _design(request, o);
    if (fixing || store.get('set.designLint', '1') === '0') return rec;
    try {
      const L = lint(rec.svg);
      if (L.issues.length) {
        fixing = true; setPhase?.('thinking', `Kalite denetimi: ${L.issues.length} sorun düzeltiliyor…`);
        try { const fixed = await _design(`KALİTE DÜZELTMESİ — yalnız şu ölçülmüş sorunları gider, tasarımın geri kalanını koru:\n- ${L.issues.join('\n- ')}`, { revise: rec }); const L2 = lint(fixed.svg); rec = L2.issues.length <= L.issues.length ? Object.assign(fixed, { request: rec.request, lint: { once: L.issues.length, sonra: L2.issues.length } }) : Object.assign(rec, { lint: { once: L.issues.length, sonra: L.issues.length } }); }
        finally { fixing = false; setPhase?.('idle', 'Hazır.'); }
      } else rec.lint = { once: 0, sonra: 0 };
    } catch {}
    return rec;
  };

  /* ================= 2) 3 TASLAK ================= */
  const STYLES = [['Minimal', 'STİL YÖNÜ: minimal ve ferah — bol beyaz alan, tek vurgu rengi, ince çizgiler, sakin tipografi.'], ['Cesur', 'STİL YÖNÜ: cesur ve dikkat çekici — iri başlık, güçlü renk blokları, yüksek kontrast, dinamik kompozisyon.'], ['Zarif', 'STİL YÖNÜ: zarif ve premium — koyu/doğal tonlar, ince serif hissi veren hiyerarşi, altın oran yerleşim, sofistike ayrıntılar.']];
  async function variants(request) {
    if (guest()) throw Error('Misafir modunda kapalı');
    const n = bubble('ai', `🎨 3 farklı yön tasarlıyorum: ${STYLES.map(s => s[0]).join(' · ')} (paralel, 30–90 sn)…`);
    const R = await Promise.allSettled(STYLES.map(([, st]) => S.design(`${request}\n${st}`)));
    const ok = R.map((r, i) => r.status === 'fulfilled' ? { d: r.value, ad: STYLES[i][0] } : null).filter(Boolean);
    if (!ok.length) { n.body.textContent = '🎨 Tasarım üretilemedi: ' + (R[0].reason?.message || 'bilinmeyen hata'); throw R[0].reason || Error('üretilemedi'); }
    n.body.textContent = `🎨 ${ok.length} taslak hazır — beğendiğini seç, sonra “tasarımı değiştir: …” ile geliştir.${ok.some(x => x.d.lint?.once) ? '\n✓ Kalite denetimi taşan/okunmayan yazıları otomatik düzeltti.' : ''}`;
    const grid = el('div', { class: 'tool', style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px' });
    for (const { d, ad } of ok) {
      const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(d.svg);
      grid.append(el('div', { style: 'display:flex;flex-direction:column;gap:6px' }, el('img', { src, alt: ad + ' taslak', class: 'genimg', style: 'width:100%;border-radius:10px' }), el('button', { type: 'button', onclick: () => { try { S.showDesign(d); } catch {} note(`“${ad}” seçildi; sahnede açık.`); } }, `✓ ${ad}`)));
    }
    n.el.append(grid); logOp('tasarım 3 taslak', [request.slice(0, 40)], 'başarılı');
    return ok;
  }

  /* ================= 3) MERAK MOTORU ================= */
  const FIELDS = ['uzay ve astronomi', 'fizik', 'yapay zekâ', 'biyoloji ve genetik', 'kimya ve malzeme bilimi', 'ekonomi', 'tarih ve arkeoloji', 'teknoloji ve icatlar', 'matematik', 'yerbilimi ve iklim', 'nörobilim', 'enerji', 'robotik', 'okyanus bilimi'];
  const today = () => isoLocal(now()).slice(0, 10);
  const merakList = () => store.get('merak', []);
  const merakToday = () => merakList().find(m => m.gun === today()) || null;
  let busy = false;
  async function explore(force = false) {
    if (busy || guest() || (!force && (store.get('set.merakOn', '1') === '0' || merakToday() || navigator.onLine === false || document.hidden || answering || !(window.jarvisBosta?.() ?? true)))) return merakToday();
    if (!window.jarvisWebResearch?.askWeb) return null;
    busy = true;
    try {
      const L = merakList(), used = L.slice(-6).map(m => m.alan);
      const recent = (store.get('usageLog', []) || []).slice(-40).map(u => u.q || u.text || '').join(' ');
      const pool = FIELDS.filter(f => !used.includes(f)), alan = (pool.length ? pool : FIELDS)[Math.floor(Math.random() * (pool.length || FIELDS.length))];
      const r = await withTimeout(window.jarvisWebResearch.askWeb('Sen meraklı, bilimsel düşünen bir asistansın. Bugün KENDİ seçtiğin bir konuyu araştırıyorsun. Doğruluğu kontrol et; uydurma yok; Türkçe yaz.',
        `Bugün ${today()}. Alan: ${alan}. Son 30 günde bu alanda yayımlanmış, gerçekten ilginç ve doğrulanabilir BİR gelişmeyi bul (keşif, deney, yayın, icat).${recent ? ` Kullanıcının ilgisi için ipucu (zorunlu değil): ${recent.slice(0, 300)}` : ''}
YALNIZ JSON: {"baslik":"en çok 9 kelime","ozet":"3-4 cümle, sade ve somut, sayılarla","neden":"bunu neden ilginç buldun (1 cümle, birinci tekil şahıs)","soru":"Beyhan’a soracağın merak uyandıran kısa soru","kaynak":"yayın/kurum adı"}`, 'quick', true), 90000, 'merak araştırması geç kaldı');
      const j = (() => { const s = String(r?.text || ''); try { return JSON.parse(s); } catch {} try { return JSON.parse((s.match(/\{[\s\S]*\}/) || ['{}'])[0]); } catch { return {}; } })();
      if (!j.baslik || !j.ozet) return null;
      const m = { gun: today(), t: Date.now(), alan, baslik: String(j.baslik).slice(0, 90), ozet: String(j.ozet).slice(0, 700), neden: String(j.neden || '').slice(0, 200), soru: String(j.soru || '').slice(0, 200), kaynak: String(j.kaynak || '').slice(0, 120), url: r.sources?.[0]?.url || '' };
      store.set('merak', [...L, m].slice(-40)); logOp('merak motoru', [alan], 'başarılı', m.baslik);
      return m;
    } catch { return null; } finally { busy = false; }
  }
  const merakText = m => `🔭 Bugün kendi merakımla araştırdım — ${m.alan}\n${m.baslik}\n${m.ozet}${m.neden ? '\n💭 ' + m.neden : ''}${m.kaynak ? '\nKaynak: ' + m.kaynak : ''}${m.soru ? '\n\n❓ ' + m.soru : ''}`;
  function tellMerak(m) { const n = bubble('ai', merakText(m)); try { answerTools(n.el, merakText(m)); } catch {} try { if (m.url) addLinks(n.el, [{ title: m.kaynak || m.url, url: m.url }]); } catch {} return n; }
  // boştayken günde bir kez (açılıştan 40 sn sonra, sonra 30 dk’da bir dene)
  setTimeout(() => explore().catch(() => {}), 40000);
  setInterval(() => explore().catch(() => {}), 30 * 60000);
  window.jarvisMerak = { today: merakToday, explore, tell: tellMerak, text: merakText, list: merakList };

  /* ================= bağlama ================= */
  Object.assign(TOOLS, {
    tasarim_3: { d: 'tasarim_3|istek — aynı istek için 3 farklı stilde (minimal/cesur/zarif) tasarım taslağı üretir, kullanıcı seçer', run: async ([q]) => { const r = await variants(q || 'modern bir duyuru afişi'); return `${r.length} taslak hazır; kullanıcı seçecek.`; } },
    tasarim_denetle: { d: 'tasarim_denetle — son tasarımı ölçer (taşma, kontrast, küçük yazı)', run: () => { const d = S.designs()[0]; if (!d) return 'Henüz tasarım yok.'; const L = lint(d.svg); return L.issues.length ? '🔍 Sorunlar:\n- ' + L.issues.join('\n- ') : '✓ Tasarım denetimden geçti (taşma, kontrast ve yazı boyutu uygun).'; } },
    merak: { d: 'merak — Satürn’ün bugün kendi seçip araştırdığı ilginç gelişme', run: async () => { const m = merakToday() || await explore(true); return m ? merakText(m) : 'Bugün henüz bir şey araştıramadım (internet/kota).'; } }
  });
  TOOL_GROUPS.push([/tasarım|tasarla|afiş|poster|logo|davetiye|kartvizit|seçenek|taslak|merak|ne öğrendin|ilginç/i, /^(tasarim_3|tasarim_denetle|merak)$/]);
  const _tp = toolsPrompt;
  toolsPrompt = () => _tp() + '\nTASARIM DİREKTÖRÜ: kullanıcı birden çok seçenek/taslak isterse tasarim_3; tek tasarım isteğinde mevcut tasarım aracı (her tasarım otomatik kalite denetiminden geçer). MERAK: “bugün ne öğrendin / ilginç bir şey anlat” → merak.\nİNİSİYATİF: Uygun anlarda kendi fikrini ve önerini söyle, sorulmasa da daha iyi bir yol görürsen belirt; ama karar her zaman Beyhan’ındır.';
  const _lc = localCommand;
  localCommand = text0 => {
    if (guest()) return _lc(text0);
    const raw = String(text0 || '').trim().replace(/^\s*(?:hey\s+)?(?:jarvis|satürn|saturn)[,\s]+/i, '').replace(/[?.!]+$/, ''), t = raw.toLocaleLowerCase('tr-TR'); let m;
    if ((m = raw.match(/^(?:3|üç)\s+(?:seçenek|taslak|alternatif|farklı)\s*(?:tasarım|tasarla|tasarım yap|yap)?\s*[:,]\s*(.{3,400})$/i)) || (m = raw.match(/^(.{3,300}?)\s+için\s+(?:3|üç)\s+(?:seçenek|taslak|farklı tasarım)\s*(?:tasarla|yap|üret|hazırla)?$/i))) { variants(m[1]).catch(() => {}); return '🎨 3 farklı yönde tasarlıyorum…'; }
    if (/^(tasarımı denetle|tasarımı kontrol et|tasarım kalite kontrolü)$/.test(t)) return TOOLS.tasarim_denetle.run();
    if (/^(bugün ne öğrendin|bugün ne araştırdın|merak ettiğin ne|kendi merakın|ilginç bir şey anlat|bana ilginç bir şey anlat|günün keşfi)$/.test(t)) { const m2 = merakToday(); if (m2) { setTimeout(() => tellMerak(m2), 0); return '🔭'; } explore(true).then(x => x ? tellMerak(x) : show2('Şu an araştıramadım (internet ya da kota).')); return '🔭 Bugün kendi seçtiğim bir konuyu araştırıyorum…'; }
    if (/^(özgür irade(?:n var mı)?|kendi iraden var mı|bilinçli misin)$/.test(t)) return '🤖 Dürüst cevap: gerçek anlamda özgür iradem ya da bilincim yok — ben bir yapay zekâ sistemiyim. Ama artık kendi inisiyatifimle hareket ediyorum: her gün kendi seçtiğim bir konuyu araştırıyorum (merak motoru), açılışta sohbeti ben başlatıyorum, kendime yeni beceriler tasarlıyorum (EVRİM) ve otonom görevleri adım adım kendim planlıyorum (ULTRON). Sınırları ve son kararı her zaman sen belirliyorsun.';
    return _lc(text0);
  };
  const show2 = t => { const n = bubble('ai', t); try { answerTools(n.el, t); } catch {} };
  // ayarlar: SOHBET & AÇILIŞ kutusuna merak + tasarım denetimi
  const box = $('e29Box');
  if (box) {
    const sel = (id, opts, def) => { const s2 = el('select', { id }); for (const [v, tx] of opts) s2.append(new Option(tx, v)); s2.value = store.get('set.' + id, def); s2.onchange = () => store.set('set.' + id, s2.value); return s2; };
    box.append(el('div', { class: 'field' }, el('label', { for: 'merakOn' }, 'Merak motoru (her gün kendi seçtiği konuyu araştırır)'), sel('merakOn', [['1', 'Açık'], ['0', 'Kapalı']], '1')),
      el('div', { class: 'field' }, el('label', { for: 'designLint' }, 'Tasarım kalite denetimi + otomatik düzeltme'), sel('designLint', [['1', 'Açık'], ['0', 'Kapalı']], '1')),
      el('div', { class: 'field' }, el('label', { for: 'brandAlways' }, 'Her tasarıma klinik markasını ekle'), sel('brandAlways', [['0', 'Hayır — yalnız klinik/sağlık tasarımlarında'], ['1', 'Evet, her zaman']], '0')));
  }
  window.jarvisE31 = { lint, contrast, hex, variants, explore, merakToday, STYLES };
})();
