'use strict';
/* SATÜRN 45.8 — OLAY-ZAMAN GRAFİĞİ (zamansal ilişkiler) + E-POSTA OKUMA KÖPRÜSÜ
 *  Bütün zaman damgalı kayıtlar tek çizelgede: görevler (son tarih/oluşturma/bitirme), notlar ve hafıza, takvim etkinlikleri,
 *  zamanlanmış otomasyonlar, bulut görevleri, kararlar, hasta seansları, izlenen videolar/açılan sayfalar, işlem günlüğü.
 *  İlişkiler: ÖNCE / SONRA / AYNI ANDA (çakışma) / ARALIK (kaç gün) / ZİNCİR (aynı konunun sıralı olayları) / BOŞLUK.
 *  Sorular: “X’ten önce ne vardı”, “X’ten sonra ne oldu”, “çakışmalar”, “X ile Y arasında kaç gün”, “zaman çizelgesi (bugün/hafta)”.
 *  E-posta: bilgisayarda Outlook kuruluysa yardımcı üzerinden gelen kutusu OKUNUR (yalnız okuma; gönderme yine senin onayınla). */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const DAY = 864e5;
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const ts = v => { if (v == null || v === '') return NaN; if (typeof v === 'number') return v; const d = Date.parse(String(v).length === 10 ? v + 'T09:00' : v); return d; };
  const toks = s => [...new Set(fold(s).replace(/[^\p{L}\d ]/gu, ' ').split(/\s+/).filter(w => w.length > 2).map(w => w.slice(0, 5)))];

  function events(now = Date.now()) {
    const E = [], add = (t, ad, tur, extra = {}) => { const x = ts(t); if (Number.isFinite(x) && ad) E.push({ t: x, ad: short(String(ad).replace(/\s+/g, ' '), 140), tur, ...extra }); };
    for (const i of (typeof items !== 'undefined' ? items : [])) {
      if (i.kind === 'task') { add(i.created, 'Görev eklendi: ' + i.text, 'görev'); if (i.due) add(i.due, 'Görev zamanı: ' + i.text, 'görev', { son: true, bitti: i.done }); if (i.done && i.doneAt) add(i.doneAt, 'Görev bitti: ' + i.text, 'görev'); }
      else if (i.kind === 'note' || i.kind === 'memory') add(i.created, (i.kind === 'note' ? 'Not: ' : 'Bilgi: ') + (i.title || i.text), i.kind === 'note' ? 'not' : 'hafıza');
    }
    for (const e of (store.get('calCache', { ev: [] })?.ev || [])) add(e.s, 'Takvim: ' + e.t, 'takvim', { bitis: ts(e.e) });
    for (const j of store.get('jobs', []) || []) if (j.next) add(j.next, 'Zamanlanmış: ' + (j.cmd || ''), 'otomasyon');
    for (const d of store.get('omega.decisions', []) || []) add(d.t, 'Karar: ' + (d.text || '') + (d.winner ? ' → ' + d.winner : ''), 'karar');
    for (const p of (typeof patients !== 'undefined' ? patients : [])) for (const s of p.seanslar || []) add(s.t, `Seans: ${p.ad}${s.vas != null ? ' (VAS ' + s.vas + ')' : ''}`, 'seans');
    for (const x of Object.values(store.get('medya.devam', {}) || {})) add(x.at, (x.tur === 'video' ? 'İzlendi: ' : 'Okundu: ') + x.ad, 'medya');
    for (const o of (store.get('oplog', []) || []).slice(-150)) if (o.t && o.name && !/^(dijital ikiz|otomasyon)$/.test(o.name)) add(o.t, `İşlem: ${o.name} ${short((o.args || []).join(' '), 50)}`, 'işlem');
    return E.sort((a, b) => a.t - b.t);
  }
  const fmt = t => new Date(t).toLocaleString('tr-TR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  function find(E, q) { const Q = toks(q); if (!Q.length) return []; return E.map(e => { const T = new Set(toks(e.ad)); return { e, s: Q.filter(w => T.has(w)).length / Q.length }; }).filter(x => x.s >= 0.6).sort((a, b) => b.s - a.s || b.e.t - a.e.t).map(x => x.e); }
  function before(q, n = 5, E = events()) { const a = find(E, q)[0]; if (!a) return { a: null, L: [] }; return { a, L: E.filter(e => e.t < a.t && e !== a).slice(-n).reverse() }; }
  function after(q, n = 5, E = events()) { const a = find(E, q)[0]; if (!a) return { a: null, L: [] }; return { a, L: E.filter(e => e.t > a.t && e !== a).slice(0, n) }; }
  function between(q1, q2, E = events()) { const a = find(E, q1)[0], b = find(E, q2)[0]; if (!a || !b) return null; const ms = Math.abs(b.t - a.t); return { a, b, gun: ms / DAY, saat: ms / 3600e3, sira: a.t <= b.t ? 'önce' : 'sonra' }; }
  function overlaps(E = events(), from = Date.now() - DAY, to = Date.now() + 14 * DAY) {
    const F = E.filter(e => e.t >= from && e.t <= to && /takvim|görev|otomasyon|seans/.test(e.tur) && !e.bitti), out = [];
    for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) { const a = F[i], b = F[j], ae = a.bitis || a.t + 30 * 60e3; if (b.t >= ae) break; out.push([a, b]); }
    return out;
  }
  function chains(E = events()) { const G = {}; for (const e of E) for (const k of toks(e.ad.replace(/^[^:]+:\s*/, '')).slice(0, 3)) (G[k] ||= []).push(e); return Object.entries(G).filter(([, L]) => L.length >= 3 && new Set(L.map(x => x.tur)).size >= 2).sort((a, b) => b[1].length - a[1].length).slice(0, 5); }
  function gaps(E = events(), days = 30) { const F = E.filter(e => e.t > Date.now() - days * DAY && e.t <= Date.now()); const out = []; for (let i = 1; i < F.length; i++) { const g = F[i].t - F[i - 1].t; if (g > 3 * DAY) out.push({ a: F[i - 1], b: F[i], gun: g / DAY }); } return out.sort((a, b) => b.gun - a.gun).slice(0, 3); }
  function timeline(range = 'hafta') {
    const now = Date.now(), d0 = new Date(); d0.setHours(0, 0, 0, 0);
    const [from, to] = range === 'bugün' ? [d0.getTime(), d0.getTime() + DAY] : range === 'yarın' ? [d0.getTime() + DAY, d0.getTime() + 2 * DAY] : range === 'geçen hafta' ? [now - 7 * DAY, now] : [d0.getTime() - DAY, d0.getTime() + 7 * DAY];
    const E = events().filter(e => e.t >= from && e.t < to), O = overlaps(events(), from, to);
    return `🕰 OLAY-ZAMAN ÇİZELGESİ — ${range} (${E.length} olay)\n${E.slice(0, 40).map(e => `${e.t < now ? '·' : '▸'} ${fmt(e.t)}  ${e.ad}`).join('\n') || '• Bu aralıkta zaman damgalı olay yok'}${O.length ? '\n⚠ ÇAKIŞMALAR:\n' + O.slice(0, 5).map(([a, b]) => `  ${fmt(a.t)} “${short(a.ad, 50)}” ↔ ${fmt(b.t)} “${short(b.ad, 50)}”`).join('\n') : ''}\nSor: “X’ten önce ne vardı”, “X’ten sonra ne oldu”, “X ile Y arasında kaç gün”, “çakışmalar”, “olay zincirleri”`;
  }

  /* ================= E-POSTA OKUMA (bilgisayardaki Outlook) ================= */
  async function mailRead(n = 10) {
    const r = await window.jarvisRunTools([`pc|posta_oku|${n}`], {});
    const body=String(r?.text || '').trim();
    if (/^pc[^:]*:\s*(?:İPTAL|ENGELLENDİ|DENEME MODU)/.test(body))
      throw new DOMException('E-posta okuma iptal edildi.','AbortError');
    const ok=/^pc[^:]*:\s*BAŞARILI\s*—\s*/.exec(body);
    if (!ok) {
      const why=body.replace(/^pc[^:]*:\s*BAŞARISIZ\s*—\s*/, '').split(' (doğru kullanım:')[0];
      throw Error('E-postaları okuyamadım. '+short(why || 'Bilgisayar yanıt vermedi.',200)+' Windows yardımcısı ve Outlook bağlantısını kontrol et.');
    }
    return body.slice(ok[0].length);
  }

  async function selfTest() {
    const R = [], T = (ad, fn) => { try { const r = fn(); R.push({ ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ ad, ok: false, k: 'hata: ' + e.message }); } };
    const now = Date.now(), E = [{ t: now - 5 * DAY, ad: 'Görev eklendi: vergi evrakı topla', tur: 'görev' }, { t: now - 3 * DAY, ad: 'Seans: Ali (VAS 6)', tur: 'seans' }, { t: now - 2 * DAY, ad: 'Not: vergi danışmanı aradı', tur: 'not' }, { t: now + DAY, ad: 'Takvim: Toplantı', tur: 'takvim', bitis: now + DAY + 3600e3 }, { t: now + DAY + 1800e3, ad: 'Görev zamanı: hasta arama', tur: 'görev' }, { t: now + 4 * DAY, ad: 'Görev zamanı: vergi beyannamesi', tur: 'görev' }];
    T('önce / sonra', () => { const b = before('vergi danışmanı', 5, E), a = after('vergi danışmanı', 5, E); return { ok: b.L[0]?.ad === 'Seans: Ali (VAS 6)' && a.L[0]?.ad === 'Takvim: Toplantı', k: 'olay sırası doğru' }; });
    T('aralık', () => { const x = between('vergi evrakı', 'vergi beyannamesi', E); return { ok: x && Math.abs(x.gun - 9) < 0.01 && x.sira === 'önce', k: '9 gün' }; });
    T('çakışma', () => { const O = overlaps(E, now, now + 10 * DAY); return { ok: O.length === 1 && /Toplantı/.test(O[0][0].ad), k: 'toplantı ↔ arama' }; });
    T('zincir', () => { const C = chains(E); return { ok: C.some(([k]) => k === 'vergi'), k: '“vergi” konusunun olayları sıralandı' }; });
    return { R, ok: R.filter(r => r.ok).length, n: R.length };
  }

  Object.assign(TOOLS, {
    zaman_cizelgesi: { d: 'zaman_cizelgesi|bugün/yarın/hafta/geçen hafta — tüm kayıtların olay-zaman çizelgesi ve çakışmalar', run: a => timeline(fold(a?.[0] || 'hafta').includes('bugun') ? 'bugün' : fold(a?.[0] || '').includes('yarin') ? 'yarın' : fold(a?.[0] || '').includes('gecen') ? 'geçen hafta' : 'hafta') },
    zaman_iliskisi: { d: 'zaman_iliskisi|önce/sonra/arası|olay 1|olay 2 — iki olayın zaman ilişkisi ya da bir olaydan önce/sonra olanlar', run: a => { const k = fold(a?.[0] || ''); if (/ara/.test(k)) { const x = between(a[1], a[2]); return x ? `“${x.a.ad}” → “${x.b.ad}”: ${x.gun >= 1 ? Math.round(x.gun * 10) / 10 + ' gün' : Math.round(x.saat) + ' saat'} (${x.sira})` : 'Olaylardan biri bulunamadı.'; } const r = /sonra/.test(k) ? after(a?.[1] || '') : before(a?.[1] || ''); return r.a ? `${fmt(r.a.t)} “${r.a.ad}” ${/sonra/.test(k) ? 'sonrası' : 'öncesi'}:\n${r.L.map(e => `• ${fmt(e.t)} ${e.ad}`).join('\n') || '• yok'}` : 'Olay bulunamadı.'; } },
    eposta_oku: { d: 'eposta_oku|adet — gelen kutusundaki son e-postalar (bilgisayardaki Outlook üzerinden, yalnız okuma)', run: async a => mailRead(+a?.[0] || 10) }
  });
  TOOL_GROUPS.push([/önce|sonra|arasında|çakış|zaman çizelgesi|olay|e-?posta|mail|gelen kutusu/i, /^(zaman_cizelgesi|zaman_iliskisi|eposta_oku)$/]);

  const _lc = localCommand;
  localCommand = t0 => {
    const raw = String(t0 || '').trim(), f = fold(raw).replace(/[?!.]+$/, '').trim(); let m;
    if (guest()) return _lc(t0);
    if (/^(zaman cizelgesi|olay cizelgesi|zaman grafigi)( (bugun|yarin|bu hafta|hafta|gecen hafta))?$/.test(f)) return timeline(/bugun/.test(f) ? 'bugün' : /yarin/.test(f) ? 'yarın' : /gecen/.test(f) ? 'geçen hafta' : 'hafta');
    if (/^(cakismalar|cakisan randevular|cakisan isler|zaman cakismalari)$/.test(f)) { const O = overlaps(); return O.length ? '⚠ ÇAKIŞMALAR (önümüzdeki 2 hafta)\n' + O.map(([a, b]) => `• ${fmt(a.t)} “${a.ad}” ↔ ${fmt(b.t)} “${b.ad}”`).join('\n') : '✓ Önümüzdeki 2 haftada çakışan iş/randevu yok.'; }
    if (/^(olay zincirleri|konu zincirleri)$/.test(f)) { const C = chains(); return C.length ? '🔗 OLAY ZİNCİRLERİ (aynı konunun sıralı olayları)\n' + C.map(([k, L]) => `“${k}…”: ` + L.slice(-6).map(e => `${fmt(e.t)} ${short(e.ad, 40)}`).join(' → ')).join('\n') : 'Henüz zincir oluşturacak kadar ilişkili olay yok.'; }
    if ((m = raw.match(/^(.{3,80}?)['’]?(?:den|dan|ten|tan)\s+önce\s+ne\s+(?:vardı|oldu|yaptım)$/i))) { const r = before(m[1]); return r.a ? `🕰 ${fmt(r.a.t)} “${r.a.ad}” ÖNCESİ:\n${r.L.map(e => `• ${fmt(e.t)} ${e.ad}`).join('\n') || '• kayıt yok'}` : `“${m[1]}” zaman çizelgesinde bulunamadı.`; }
    if ((m = raw.match(/^(.{3,80}?)['’]?(?:den|dan|ten|tan)\s+sonra\s+ne\s+(?:oldu|var|yaptım|geliyor)$/i))) { const r = after(m[1]); return r.a ? `🕰 ${fmt(r.a.t)} “${r.a.ad}” SONRASI:\n${r.L.map(e => `• ${fmt(e.t)} ${e.ad}`).join('\n') || '• kayıt yok'}` : `“${m[1]}” zaman çizelgesinde bulunamadı.`; }
    if ((m = raw.match(/^(.{3,60}?)\s+ile\s+(.{3,60}?)\s+arasında\s+(?:kaç|ne kadar)\s+(?:gün|zaman|süre)(?:\s+var)?$/i))) { const x = between(m[1], m[2]); return x ? `🕰 “${x.a.ad}” (${fmt(x.a.t)}) ile “${x.b.ad}” (${fmt(x.b.t)}) arasında ${x.gun >= 1 ? Math.round(x.gun * 10) / 10 + ' gün' : Math.round(x.saat) + ' saat'}.` : 'İki olaydan biri zaman çizelgesinde bulunamadı.'; }
    if (/^(e-?postalarimi oku|e-?postalarim|gelen e-?postalar|maillerimi oku|maillerim|posta kutum)$/.test(f)) return later(() => mailRead(10), '✉ Gelen kutusu okunuyor (bilgisayardaki Outlook)…');
    return _lc(t0);
  };
  window.jarvisZaman = { events, before, after, between, overlaps, chains, gaps, timeline, mailRead, selfTest };
})();
