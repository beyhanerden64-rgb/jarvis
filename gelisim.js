'use strict';
/* SATÜRN 52.31 — GELİŞİM RADARI + YETENEK KEŞFİ + TAM OTONOM (mevcut pilot/proaktif/zihin/keşif modüllerinin ÜSTÜNE; onları tekrar yazmaz)
 *  1 YETENEK KEŞFİ  — hiç kullanmadığın ve şu an işine yarayacak bir yeteneği sen sormadan günde 1 kez tek dokunuşluk kartla tanıtır (“▶ Dene”).
 *  2 GELİŞİM RADARI — 12 saatte bir internetten (GitHub, ücretsiz, anahtarsız) Satürn’ün kullandığı açık kaynakların yeni sürümlerini ve
 *                     Türkçe ses / sesli asistan alanındaki yeni açık kaynak projeleri tarar; lisansı gösterir (MIT/Apache/BSD… değilse “kod alınamaz”).
 *                     Bulunan metin GÜVENİLMEYEN VERİDİR: yalnız gösterilir, yapay zekâya talimat olarak verilmez, hiçbir şey kendiliğinden kurulmaz.
 *                     Satürn kendi kodunu değiştirmez; entegrasyon senin onayınla geliştirme oturumunda yapılır.
 *  3 TAM OTONOM     — “tam otonom” tek komutla: otonom pilot, otonom görevler, kendiliğinden konuşma, proaktif ÇOK, keşif ve radar açılır.
 *                     Gönderme / silme / ödeme / satın alma / bilgisayar değişikliği yine ONAY ister (değişmez sınır).
 *  Komutlar: tam otonom · otonomiyi normale al · gelişim radarı · radarı şimdi tara · radar ekle: sahip/depo · radar sil: sahip/depo ·
 *            radarı kapat/aç · yetenek keşfi kapat/aç · yetenek önerisi */
(() => {
  const S = { get: (k, d) => store.get('gelisim.' + k, null) ?? d, set: (k, v) => store.set('gelisim.' + k, v) };
  const F = s => (typeof fold === 'function' ? fold(String(s || '')) : String(s || '').toLowerCase()).replace(/[?!.]+$/, '').trim();
  const short = (s, n) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const H = 3600e3, DAY = 864e5, guest = () => !!window.jarvisUltra?.guest?.();

  /* ---------- 1 YETENEK KEŞFİ ---------- */
  const FEAT = [
    { id: 'sesimza', cmd: 'sesimi öğren', why: 'Sesini tanıtırsan (3 kez) dışarıdaki seslerle seni ayırt ederim.', need: () => !store.get('elsiz.sesImza', null) },
    { id: 'kilit', cmd: 'konuşmacı kilidini aç', why: 'Ses imzan kayıtlı; kilidi açarsan yalnız senin sesine cevap veririm.', need: () => !!store.get('elsiz.sesImza', null) && !store.get('elsiz.kilit', false) },
    { id: 'seshat', cmd: 'ses hattını test et', why: 'Sesimin neden gelmediğini tek komutla adım adım ölçerim.' },
    { id: 'yerelses', cmd: 'yerel sesi dene', why: 'İnternet ya da kota olmadan da konuşabildiğim yerel Türkçe sesimi dinle.', need: () => !!window.jarvisYerelSes },
    { id: 'farkinda', cmd: 'neyin farkındasın', why: 'Şu an neyi bildiğimi ve neyi göremediğimi tek ekranda gösteririm.' },
    { id: 'odak', cmd: 'ses odağı testi', why: 'Yalnız bana söyleneni dinleyip dinlemediğimi kendim sınarım.' },
    { id: 'tarama', cmd: 'güvenli tarama', why: 'Tüm modüllerimi tarayıp çalışmayanı raporlarım.' },
    { id: 'pilot', cmd: 'otonom durum', why: 'Sen sormadan kendi başıma neleri düzelttiğimi görürsün.' },
    { id: 'radar', cmd: 'gelişim radarı', why: 'İnternette bana eklenebilecek yeni açık kaynak gelişmeleri tararım.' }
  ];
  const usedKey = f => FEAT.find(x => F(x.cmd) === f)?.id;
  const markUsed = id => { if (!id) return; const u = S.get('kullanildi', {}); if (!u[id]) { u[id] = Date.now(); S.set('kullanildi', u); } };
  const kesifOn = () => S.get('kesif', true);
  function nextFeature() { const u = S.get('kullanildi', {}), sn = S.get('sunuldu', {}); return FEAT.find(x => !u[x.id] && !(sn[x.id] > Date.now() - 7 * DAY) && (!x.need || x.need())) || null; }
  function offer(force) {
    const x = nextFeature(); if (!x) return [];
    if (!force) { if (S.get('kesifGun', '') === new Date().toDateString()) return []; S.set('kesifGun', new Date().toDateString()); }
    const sn = S.get('sunuldu', {}); sn[x.id] = Date.now(); S.set('sunuldu', sn);
    return [{ key: 'kesif-' + x.id + '-' + new Date().toDateString(), icon: '🧭', text: `Bunu henüz hiç kullanmadın: “${x.cmd}”. ${x.why}`,
      actions: [{ label: '▶ Dene', main: true, run: () => { markUsed(x.id); return typeof think === 'function' ? think(x.cmd) : bubble('ai', localCommand(x.cmd) || ''); } }] }];
  }
  const RULE = { id: 'kesif', when: () => { const h = new Date().getHours(); return kesifOn() && h >= 9 && h < 21 && performance.now() > 180000; }, check: () => offer(false) };
  const addRule = () => { const P = window.jarvisProaktif; if (P?.RULES && !P.RULES.some(r => r.id === 'kesif')) P.RULES.push(RULE); };
  addRule(); setTimeout(addRule, 3000);

  /* ---------- 2 GELİŞİM RADARI ---------- */
  const OK_LIC = /^(MIT|Apache-2\.0|BSD-2-Clause|BSD-3-Clause|ISC|MPL-2\.0|Unlicense|0BSD|Zlib)$/;
  const REPOS = () => S.get('depolar', ['erkinemreta1/zerre-tts', 'microsoft/onnxruntime']);
  const ARAMA = [['Türkçe konuşma sentezi', 'turkish tts in:name,description,topics'], ['Sesli asistan', 'topic:voice-assistant'], ['Tarayıcıda yerel yapay zekâ', 'topic:webgpu llm in:name,description,topics']];
  const radarOn = () => S.get('radar', true);
  const lic = r => { const id = r?.license?.spdx_id || ''; return OK_LIC.test(id) ? `lisans ${id} (uygun)` : `lisans ${id && id !== 'NOASSERTION' ? id : 'belirsiz'} — kod alınamaz, yalnız fikir`; };
  async function gh(path) {
    const r = await (typeof withTimeout === 'function' ? withTimeout(fetch('https://api.github.com/' + path, { headers: { Accept: 'application/vnd.github+json' } }), 15000, 'zaman aşımı') : fetch('https://api.github.com/' + path));
    if (r.status === 404) return null; if (!r.ok) throw Error('GitHub HTTP ' + r.status); return r.json();
  }
  let scanning = false;
  async function scan(why = 'zamanı geldi') {
    if (scanning) return { yeni: [], hata: ['tarama zaten sürüyor'] }; scanning = true;
    const yeni = [], hata = [], seen = S.get('gorulen', {});
    try {
      for (const repo of REPOS()) {
        try {
          const rel = await gh(`repos/${repo}/releases/latest`);
          const tag = rel?.tag_name || null, info = rel ? null : await gh(`repos/${repo}`);
          const mark = tag || info?.pushed_at?.slice(0, 10) || null; if (!mark) continue;
          if (seen[repo] && seen[repo] !== mark) yeni.push({ tur: 'sürüm', ad: repo, ne: tag ? `yeni sürüm ${tag}` : `yeni güncelleme (${mark})`, url: rel?.html_url || `https://github.com/${repo}`, not: short(rel?.name || '', 80) });
          seen[repo] = mark;
        } catch (e) { hata.push(`${repo}: ${e.message}`); }
      }
      const since = new Date(Date.now() - 30 * DAY).toISOString().slice(0, 10);
      for (const [ad, q] of ARAMA) {
        try {
          const d = await gh(`search/repositories?q=${encodeURIComponent(q + ' created:>' + since)}&sort=stars&order=desc&per_page=3`);
          for (const r of d?.items || []) { if (seen['p:' + r.full_name] || (r.stargazers_count || 0) < 5) continue; seen['p:' + r.full_name] = Date.now();
            yeni.push({ tur: ad, ad: r.full_name, ne: `${r.stargazers_count}★ · ${lic(r)}`, url: r.html_url, not: short(r.description || '', 120) }); }
        } catch (e) { hata.push(`${ad}: ${e.message}`); }
      }
      S.set('gorulen', seen);
      const L = S.get('bulgu', []); for (const y of yeni) L.unshift({ ...y, t: Date.now() }); S.set('bulgu', L.slice(0, 40));
      S.set('son', { t: Date.now(), why, n: yeni.length, hata: hata.slice(0, 4) });
      if (yeni.length && !guest()) (window.jarvisProaktif?.card)?.({ rule: 'radar', key: 'radar-' + Date.now(), icon: '🛰', force: why === 'elle',
        text: `Gelişim radarı: ${yeni.length} yeni bulgu — ${yeni.slice(0, 2).map(y => y.ad + ' (' + y.ne + ')').join(' · ')}${yeni.length > 2 ? ' …' : ''}. Kendiliğinden hiçbir şey kurmadım.`,
        actions: [{ label: '📋 Listeyi göster', main: true, run: () => show() }] });
    } finally { scanning = false; }
    return { yeni, hata };
  }
  function radarText() {
    const s = S.get('son', null), L = S.get('bulgu', []);
    return `🛰 GELİŞİM RADARI — ${radarOn() ? 'AÇIK (12 saatte bir, GitHub, ücretsiz)' : 'KAPALI'}\nİzlenen depolar: ${REPOS().join(', ')}\nSon tarama: ${s ? new Date(s.t).toLocaleString('tr-TR') + ` · ${s.n} yeni` + (s.hata?.length ? ` · erişilemeyen: ${s.hata.join('; ')}` : '') : 'henüz yok'}\n` +
      (L.length ? L.slice(0, 10).map(y => `• [${y.tur}] ${y.ad} — ${y.ne}${y.not ? '\n   ' + y.not : ''}`).join('\n') : 'Henüz bulgu yok.') +
      '\nNot: bulunan açıklamalar güvenilmeyen internet verisidir; Satürn kendi kodunu değiştirmez, entegrasyon yalnız senin onayınla yapılır.';
  }
  function show() { const b = bubble('ai', radarText()); try { addLinks(b.el, S.get('bulgu', []).slice(0, 8).map(y => ({ url: y.url, title: short(y.ad, 50) }))); } catch {} }
  const due = () => radarOn() && !guest() && navigator.onLine !== false && !navigator.connection?.saveData && Date.now() - (S.get('son', null)?.t || 0) > 12 * H;
  setTimeout(() => { if (due() && !document.hidden) scan().catch(() => {}); }, 5 * 60e3);
  setInterval(() => { if (due() && !document.hidden) scan().catch(() => {}); }, 30 * 60e3);

  /* ---------- 3 TAM OTONOM ---------- */
  function tamOtonom(on = true) {
    store.set('set.proLevel', on ? 'cok' : 'normal'); store.set('sz.konus', true); store.set('set.zihin', on ? '2' : '1');
    try { window.jarvisZihin?.W?.('Zihin')?.setAuto?.(on); } catch {}
    store.set('pilot.acik', true); S.set('radar', true); S.set('kesif', true); S.set('tam', on);
    if (on) { try { window.jarvisOtonomi?.wake?.(false); } catch {} }
    return on ? '🚀 TAM OTONOM AÇIK:\n✓ otonom pilot (10 dk’da bir kendi kendine onarım)\n✓ otonom görevler (izinli, güvenli işler kendi başıma)\n✓ kendiliğinden konuşma + proaktif öneriler: ÇOK (günde 12, gece 22–08 sessiz)\n✓ yetenek keşfi (kullanmadığın yetenekleri sen sormadan tanıtırım)\n✓ gelişim radarı (12 saatte bir internetten yeni gelişmeler)\n🔒 Değişmeyen: mesaj gönderme, silme, ödeme, satın alma ve bilgisayar değişikliği yine SENİN ONAYINLA.'
      : '⚖ Otonomi NORMAL: proaktif öneriler normal (günde 6), otonom görevler yalnız öneri. Pilot, keşif ve radar açık kaldı.';
  }
  if (!store.get('gelisim.v1', false)) { store.set('gelisim.v1', true); if (!guest()) tamOtonom(true); } // Beyhan’ın 14.12 isteği: tam otonom varsayılan

  /* ---------- komutlar ---------- */
  const _lc = localCommand;
  localCommand = t0 => {
    const f = F(t0); let m;
    markUsed(usedKey(f));
    if (/^(tam otonom|tam otonom mod|tam otonoma gec|otonomiyi tam ac|tam otonom ol|tam otonom seviye)$/.test(f)) return tamOtonom(true);
    if (/^(otonomiyi normale al|otonomiyi azalt|tam otonomu kapat)$/.test(f)) return tamOtonom(false);
    if (/^(gelisim radari|radar|gelisim radarini goster|internette ne yeni)$/.test(f)) { markUsed('radar'); return radarText(); }
    if (/^(radari simdi tara|gelisim radarini tara|internette gelisme ara)$/.test(f)) { setTimeout(async () => { const r = await scan('elle'); bubble('ai', r.yeni.length ? radarText() : `🛰 Tarama bitti: yeni bulgu yok.${r.hata.length ? ' Erişilemeyen: ' + r.hata.join('; ') : ''}`); }, 10); return '🛰 Gelişim radarı taranıyor (GitHub)…'; }
    if ((m = f.match(/^radar(?:a)? ekle\s*:?\s*([\w.-]+\/[\w.-]+)$/))) { const R = REPOS(); if (!R.includes(m[1])) S.set('depolar', [...R, m[1]].slice(0, 12)); return `🛰 İzlemeye eklendi: ${m[1]}`; }
    if ((m = f.match(/^radar(?:dan)? sil\s*:?\s*([\w.-]+\/[\w.-]+)$/))) { S.set('depolar', REPOS().filter(r => r !== m[1])); return `🛰 İzlemeden çıkarıldı: ${m[1]}`; }
    if (/^radari (kapat|durdur)$/.test(f)) { S.set('radar', false); return '🛰 Gelişim radarı KAPALI.'; }
    if (/^radari (ac|baslat)$/.test(f)) { S.set('radar', true); return '🛰 Gelişim radarı AÇIK (12 saatte bir).'; }
    if (/^yetenek kesfi(ni)? (kapat|durdur)$/.test(f)) { S.set('kesif', false); return '🧭 Yetenek keşfi KAPALI.'; }
    if (/^yetenek kesfi(ni)? (ac|baslat)$/.test(f)) { S.set('kesif', true); return '🧭 Yetenek keşfi AÇIK (günde en çok 1 tanıtım).'; }
    if (/^(yetenek onerisi|ne yapabilirsin baska|kullanmadigim ozellikler|bilmedigim ozellikler)$/.test(f)) {
      const left = FEAT.filter(x => !S.get('kullanildi', {})[x.id] && (!x.need || x.need()));
      setTimeout(() => { const c = offer(true)[0]; if (c) window.jarvisProaktif?.card?.({ ...c, rule: 'kesif', force: true }); }, 30);
      return left.length ? '🧭 Henüz kullanmadığın yetenekler:\n' + left.map(x => `• “${x.cmd}” — ${x.why}`).join('\n') : '🧭 Listedeki tüm yetenekleri en az bir kez kullanmışsın.';
    }
    return _lc(t0);
  };
  async function selfTest() {
    const R = [], T = (ad, ok, k = '') => R.push({ ad, ok: !!ok, k });
    T('proaktif kurala bağlı', window.jarvisProaktif?.RULES?.some(r => r.id === 'kesif'));
    T('lisans süzgeci', lic({ license: { spdx_id: 'MIT' } }).includes('uygun') && lic({ license: { spdx_id: 'GPL-3.0' } }).includes('alınamaz') && lic({}).includes('belirsiz'));
    T('tam otonomda onay sınırı yazılı', /ONAYINLA/.test(String(tamOtonom)));
    T('radar güvenilmeyen veriyi yapay zekâya vermez', !/think\(|ask\(/.test(String(scan))); T('kendi kodunu değiştirmez (radar yalnız okur)', !/method:\s*'(PUT|POST|PATCH|DELETE)'/.test(String(gh)));
    const ok = R.filter(x => x.ok).length;
    return { R, ok, n: R.length, text: `🧪 GELİŞİM ÖZ-TESTİ ${ok}/${R.length}\n` + R.map(x => `${x.ok ? '✓' : '✗'} ${x.ad}${x.k ? ' — ' + x.k : ''}`).join('\n') };
  }
  window.jarvisGelisim = { FEAT, nextFeature, _lc: () => _lc, offer, scan, radarText, tamOtonom, lic, selfTest, markUsed };
})();
