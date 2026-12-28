'use strict';
/* SATÜRN 49.9 — ÜST DÜZEY KONTROL (elle + sözle). Var olanlar YENİDEN YAZILMADI: çoklu komut (“şunları yap: A; sonra B”), sesli kısa yol,
 * tekrar/“her zamankini yap”, koşullu kural (“… olursa …”), zamanlı otomasyon, Ctrl+K palet, Tab ile tamamlama, el hareketiyle kontrol.
 * EKLENENLER:
 *  1 “AYNISINI AYŞE İÇİN YAP” — son komuttaki hasta adını yenisiyle değiştirip çalıştırır (klinikte en çok tekrarlanan iş)
 *  2 SONRAKİ ADIM ÇİPLERİ — hazır komut yanıtının altında aynı modülden 3 ilgili komut; dokun ya da “1’i yap / ikinciyi yap” de
 *  3 KLAVYE KISAYOLU ATAMA — “tuş ata: Alt+1 = kasa raporu” (Alt+1…9); bilgisayarda tek tuşla iş
 *  4 HIZ ÖLÇÜMÜ — açılış süresi, hazır komut ve yapay zekâ yanıt süreleri (bu cihazda ölçülen p50/p95); yavaşlayınca uyarı
 *  5 Tab tamamlama ve Ctrl+K palete 2135 hazır komutun eklenmesi (yazarken bulursun) */
(() => {
  const S = { get: (k, d) => store.get('kontrol.' + k, d ?? null), set: (k, v) => store.set('kontrol.' + k, v) };
  const NOW = () => Date.now();
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).replace(/['’]/g, '').replace(/[?!.]+$/, '').replace(/\s+/g, ' ').trim();
  const guest = () => !!window.jarvisUltra?.guest?.();
  const P = () => (typeof patients !== 'undefined' ? patients : []);
  const M = () => S.get('olcum', {}) || {}, inc = k => { const m = M(); m[k] = (m[k] || 0) + 1; S.set('olcum', m); };
  const T0 = performance.now();

  /* ================= 1 AYNISINI X İÇİN YAP ================= */
  let last = S.get('son', null); /* {q, t} — hasta adı içeren son yerel/yapay zekâ komutu */
  function patientIn(q) {
    const f = fold(q); let best = null;
    for (const p of P()) { const full = fold(p.ad), first = full.split(' ')[0]; for (const cand of [full, first]) { if (cand.length < 3) continue; const re = new RegExp(`(^|[\\s:,])${cand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(\\s|$|[’']|[a-z]{0,4}(\\s|$))`); if (re.test(f) && (!best || cand.length > best.cand.length)) best = { p, cand }; } }
    return best;
  }
  function substitute(q, oldName, newName) {
    /* “Ali Veli’ye program gönder” → “Ayşe Kaya’ya …”: adı ve ardından gelen kesme işaretli eki değiştir (ek uyumu: basit ünlü uyumu) */
    const words = q.split(/(\s+)/); const oldParts = oldName.split(' ').length;
    const fq = words.map(fold); let i = fq.findIndex((w, k) => /\S/.test(words[k]) && fold(words.slice(k, k + oldParts * 2 - 1).join('')).replace(/[’'].*$/, '').startsWith(fold(oldName).split(' ')[0]));
    if (i < 0) return null;
    let j = i; let consumed = 0; while (j < words.length && consumed < oldParts) { if (/\S/.test(words[j])) consumed++; j++; }
    const lastWord = words[j - 1], m = lastWord.match(/[’'](.+)$/); let ek = m ? m[1] : '';
    if (ek) { const back = /[aıou][^aeıioöuü]*$/i.test(newName.toLocaleLowerCase('tr-TR')); const endsV = /[aeıioöuü]$/i.test(newName); ek = ek.replace(/^y?(a|e)$/i, (endsV ? 'y' : '') + (back ? 'a' : 'e')).replace(/^y?(ı|i|u|ü)$/i, (endsV ? 'y' : '') + (back ? 'ı' : 'i')).replace(/^(da|de|ta|te)$/i, back ? 'da' : 'de').replace(/^n?(ın|in|un|ün)$/i, (endsV ? 'n' : '') + (back ? 'ın' : 'in')); }
    return words.slice(0, i).join('') + newName + (ek ? '’' + ek : '') + words.slice(j).join('');
  }
  function sameFor(name) {
    if (!last?.q) return 'Tekrarlanacak, hasta adı içeren bir önceki komut yok.';
    const np = typeof findPatient === 'function' ? findPatient(name) : null; if (!np) return `“${name}” adlı hasta bulunamadı.`;
    const op = patientIn(last.q); if (!op) return `Son komutta (“${last.q}”) hasta adı yok — “aynısını yap” ile olduğu gibi tekrarlayabilirsin.`;
    if (op.p.id === np.id) return `Son komut zaten ${np.ad} içindi.`;
    const q2 = substitute(last.q, op.cand.split(' ').length > 1 ? op.p.ad : op.p.ad.split(' ')[0], np.ad);
    if (!q2) return 'Komutu yeni hastaya uyarlayamadım.';
    inc('aynisi'); setTimeout(() => typedTurn(q2), 30);
    return `↻ Aynısı ${np.ad} için: “${q2}”`;
  }

  /* ================= 2 SONRAKİ ADIM ÇİPLERİ ================= */
  const chipsOn = () => S.get('cip', true);
  const GENERIC = new Set(['rapor', 'raporu', 'goster', 'ac', 'listesi', 'liste', 'durumu', 'durum', 'yap', 'testi', 'test', 'ozeti', 'ozet', 'bilgi', 'kontrol', 'nedir', 'ver', 'bana', 'benim', 'bugun', 'yarin', 'son']);
  function related(q) {
    const K = window.jarvisKomutlar; if (!K?.KAT) return [];
    const fq = fold(q), toks = fq.split(' ').filter(w => w.length >= 3 && !GENERIC.has(w)); if (!toks.length) return [];
    const key = toks[0], st = key.slice(0, Math.max(4, Math.min(5, key.length)));
    const C = []; const seen = new Set([fq]);
    for (const [k] of K.KAT) { const fk = fold(k); if (seen.has(fk) || k.length > 32 || fk.split(' ').length < 2) continue; if (!fk.split(' ')[0].startsWith(st)) continue; seen.add(fk); C.push(k); }
    return C.sort((a, b) => a.length - b.length).slice(0, 3);
  }
  let chipSet = [], chipT = 0;
  function addChips(bubbleEl, q) {
    if (!chipsOn() || !bubbleEl) return; const R = related(q); if (!R.length) return; chipSet = R;
    const box = el('div', { class: 'kcips', style: 'display:flex;gap:6px;flex-wrap:wrap;margin-top:6px' }, ...R.map((c, i) => el('button', { type: 'button', class: 'btn', style: 'font-size:12px;padding:3px 9px', onclick: () => { inc('cipTik'); typedTurn(c); } }, `${i + 1}. ${c}`)));
    bubbleEl.append(box); chipT = NOW(); inc('cipGoster');
  }

  /* ================= 4 HIZ ÖLÇÜMÜ ================= */
  const H = () => S.get('hizLog', { yerel: [], yz: [], acilis: [] });
  let hz = null; const hsave = () => { clearTimeout(hsave.t); hsave.t = setTimeout(() => S.set('hizLog', hz), 600); };
  const push = (k, v) => { hz ||= H(); (hz[k] ||= []).push(Math.round(v)); hz[k] = hz[k].slice(-200); hsave(); };
  const q = (a, p) => { if (!a?.length) return null; const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
  addEventListener('load', () => setTimeout(() => push('acilis', performance.now()), 50));
  function speedText() {
    const h = hz || H(), f = a => a?.length ? `orta ${q(a, 0.5)} ms · en yavaş %5 ${q(a, 0.95)} ms (n=${a.length})` : 'henüz ölçüm yok';
    const warn = []; if (q(h.yerel, 0.5) > 300) warn.push('hazır komutlar yavaş (>300 ms) — tarayıcıyı yeniden başlat, fazla sekmeleri kapat');
    if (q(h.yz, 0.5) > 8000) warn.push('yapay zekâ yanıtları yavaş (>8 sn) — internet hızını “ağ testi” ile ölç');
    if (q(h.acilis, 0.5) > 6000) warn.push('açılış yavaş (>6 sn) — “sistemi kurtar” ile önbelleği yenile');
    return `⚡ HIZ ÖLÇÜMÜ (bu cihazda ölçüldü)\n• Açılış (sayfa yükü): ${f(h.acilis)}\n• Hazır komut (yazdıktan cevaba): ${f(h.yerel)}\n• Yapay zekâ (yazdıktan ilk cevaba): ${f(h.yz)}\n${warn.length ? '⚠ ' + warn.join('\n⚠ ') : '✓ Hız normal aralıkta.'}`;
  }

  let lastLocal = null, turnStart = 0; const _spy = localCommand; localCommand = x => { const tc = performance.now(); const r = _spy(x); try { if (!lastLocal || lastLocal.t < turnStart) lastLocal = { f: fold(x), r: r != null, t: tc }; } catch {} return r; }; /* turdaki İLK çağrı = kullanıcının cümlesi */
  /* typedTurn: süre ölçümü + son hastalı komut + çipler */
  const _tt = typedTurn;
  typedTurn = async (text, voiceTurn = false) => {
    const t0 = performance.now(); turnStart = t0; const n0 = document.querySelectorAll('#feed .msg.ai').length, qq = String(text ?? '').trim();
    let firstAt = 0; const mo = new MutationObserver(() => { if (!firstAt && document.querySelectorAll('#feed .msg.ai').length > n0) firstAt = performance.now(); }); mo.observe(document.getElementById('feed') || document.body, { childList: true, subtree: true });
    try { return await _tt(text, voiceTurn); }
    finally {
      mo.disconnect(); const local = !!(lastLocal && lastLocal.t >= t0 && lastLocal.r);
      try {
        const dt = (firstAt || performance.now()) - t0; if (qq && firstAt) push(local ? 'yerel' : 'yz', dt);
        if (qq && !/^(aynisini|ayni seyi|.* icin de$)/.test(fold(qq)) && patientIn(qq)) { last = { q: qq, t: NOW() }; S.set('son', last); }
        if (local && qq.length < 60) { const b = [...document.querySelectorAll('#feed .msg.ai')].at(-1); if (b && !b.querySelector('.kcips') && document.querySelectorAll('#feed .msg.ai').length > n0) addChips(b, qq); }
      } catch {}
    }
  };

  /* ================= 3 KLAVYE KISAYOLLARI ================= */
  const KEYS = () => S.get('tuslar', {}) || {};
  document.addEventListener('keydown', e => {
    if (!e.altKey || e.ctrlKey || e.metaKey) return; const d = e.code?.match(/^Digit([1-9])$/)?.[1]; if (!d) return;
    const c = KEYS()[d]; if (!c) return; e.preventDefault(); inc('tus'); typedTurn(c);
  });

  /* ================= 5 Ctrl+K palet ve Tab tamamlamaya hazır komutlar ================= */
  // Mesaj alanı textarea, list özelliğini desteklemiyor. Ctrl+K ve Tab doğrudan kataloğu kullanır.
  const promptInput = document.getElementById('prompt');
  if (promptInput?.tagName === 'INPUT' && promptInput.getAttribute('list') === 'kontrolKomutlar') {
    promptInput.addEventListener('focus', () => {
      if (document.getElementById('kontrolKomutlar')) return;
      const dl = document.createElement('datalist'), seen = new Set();
      dl.id = 'kontrolKomutlar';
      for (const [k] of window.jarvisKomutlar?.KAT || []) {
        if (k.length < 5 || k.length > 40 || seen.has(k)) continue;
        seen.add(k);
        const option = document.createElement('option');
        option.value = k; dl.append(option);
      }
      document.body.append(dl);
    }, {once:true});
  }

  /* ================= komutlar ================= */
  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const raw = String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, ''), f = fold(raw); let m;
    if ((m = raw.match(/^(?:aynısını|aynisini|aynı şeyi|ayni seyi)\s+(.+?)\s+için\s*(?:de\s+)?(?:yap|tekrarla)?\s*$/i)) || (m = raw.match(/^(.+?)\s+için\s+de(?:\s+(?:yap|aynısı))?\s*$/i)) || (m = raw.match(/^(?:aynisini|ayni seyi)\s+(.+?)\s+icin(?:\s+de)?(?:\s+yap)?$/i))) { const nmX = m[1].trim(); if (typeof findPatient === 'function' && findPatient(nmX)) return sameFor(nmX); /* hasta adı değilse (“aynısını yarın için de yap”) var olan modüllere bırak */ }
    if ((m = f.match(/^(1|birinci|ilk|2|ikinci|3|ucuncu)(?:inci|nci|i|yi|yu|u)? ?(?:oneriyi )?(?:yap|calistir|sec)$/)) && chipSet.length && NOW() - chipT < 5 * 60e3) { const i = { 1: 0, birinci: 0, ilk: 0, 2: 1, ikinci: 1, 3: 2, ucuncu: 2 }[m[1]]; if (chipSet[i]) { inc('cipSoz'); setTimeout(() => typedTurn(chipSet[i]), 30); return `▶ ${chipSet[i]}`; } }
    if ((m = raw.match(/^tuş ata\s*:?\s*alt\s*\+\s*([1-9])\s*=\s*(.+)$/i) || raw.match(/^tus ata\s*:?\s*alt\s*\+\s*([1-9])\s*=\s*(.+)$/i))) { const K = KEYS(); K[m[1]] = m[2].trim(); S.set('tuslar', K); return `⌨ Alt+${m[1]} → “${m[2].trim()}”. Liste: “tuşlarım”.`; }
    if ((m = f.match(/^tus sil\s*:?\s*alt\s*\+\s*([1-9])$/))) { const K = KEYS(); delete K[m[1]]; S.set('tuslar', K); return `⌨ Alt+${m[1]} silindi.`; }
    if (/^(tuslarim|klavye kisayollarim|kisayol tuslari)$/.test(f)) { const K = KEYS(); return `⌨ KLAVYE KISAYOLLARI\n${Object.keys(K).sort().map(k => `• Alt+${k} → “${K[k]}”`).join('\n') || '• atanmış tuş yok'}\nSabit: Ctrl+K komut paleti · / yazı kutusu · Boşluk mikrofon · Esc durdur · Alt+G görev · Alt+K kasa\nAta: “tuş ata: Alt+1 = kasa raporu”`; }
    if (/^(hiz olcumu|hiz raporu|ne kadar hizlisin|hizli misin)$/.test(f)) return speedText();
    if (/^(oneri ciplerini kapat|cipleri kapat)$/.test(f)) { S.set('cip', false); return '✓ Sonraki adım çipleri kapalı (aç: “öneri çiplerini aç”).'; }
    if (/^(oneri ciplerini ac|cipleri ac)$/.test(f)) { S.set('cip', true); return '✓ Sonraki adım çipleri açık.'; }
    if (/^(ust duzey kontrol|kontrol komutlari|elle ve sozle kontrol)$/.test(f)) return `🎛 ÜST DÜZEY KONTROL\nSÖZLE: “şunları yap: hava durumu; sonra kasa raporu” · “aynısını Ayşe için yap” · “1’i yap” (öneri çipi) · “eğer internet koparsa …” · “bunu kural yap: her gün 18:00” · “kısa yol: sabah = ajanda; gün sonu” · “tekrarla” · “her zamankini yap”\nELLE: el hareketleri (“el hareketlerim”: 👍 onayda evet, 👎 hayır, ✋ dinle, ✊ dur, 👋 kaydır, kişisel eşleme) · klavye (Ctrl+K palet, “tuş ata: Alt+1 = …”) · yazarken öneri listesi\nÖLÇ: “hız ölçümü” · “sesli komut başarısı” · “kullanım raporu”`;
    if (/^(kontrol testi|ust duzey kontrol testi)$/.test(f)) return selfTest().text;
    return _lc(t0);
  };

  function selfTest() {
    const R = [], T = (ad, ok, k = '') => R.push({ ad, ok: !!ok, k });
    const a = substitute('Ali’ye program gönder', 'Ali', 'Ayşe Kaya'), b = substitute('Ali Veli seans ekle', 'Ali Veli', 'Mehmet'), c = substitute('Ayşe’nin ilerleme grafiği', 'Ayşe', 'Ali');
    T('hasta adı + ek uyumu değişimi', a === 'Ayşe Kaya’ya program gönder' && b === 'Mehmet seans ekle' && c === 'Ali’nin ilerleme grafiği', `${a} | ${b} | ${c}`);
    T('yüzdelik hesap', q([10, 20, 30, 40, 1000], 0.5) === 30 && q([10, 20, 30, 40, 1000], 0.95) === 1000, 'p50 30 · p95 1000');
    T('ilgili komut çipleri (katalogdan)', Array.isArray(related('kasa raporu')), related('kasa raporu').join(' · ') || 'yok');
    T('klavye eşleme deposu', typeof KEYS() === 'object', Object.keys(KEYS()).length + ' tuş');
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `🎛 ÜST DÜZEY KONTROL TESTİ ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') };
  }
  window.jarvisKontrol = { sameFor, substitute, patientIn, related, speedText, selfTest, keys: KEYS, _chips: () => chipSet };
})();
