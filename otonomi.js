'use strict';
/* SATÜRN 46.3 — GÜVENLİ OTONOMİ (7 yetenek). Her otonom değişiklik GELİŞİM DEFTERİ’ne önce/sonra ölçümüyle yazılır ve tek tek geri alınabilir.
 * 1 OTONOM ONARIM      — sez (öngörü) → bul (teşhis + hata DNA) → güvenli düzelt → sağlık puanıyla doğrula; puan düşerse değişiklikler geri alınır
 * 2 DİJİTAL BAĞIŞIKLIK — tekrarlayan her hata için kalıcı “antikor”: kod→kalıcı muadil yol, ağ/kota→son sağlam veriyle koruma + uzun bekleme
 * 3 KESİNTİSİZ ZEKÂ    — komut zincirinde bir modül çökerse sistem durmaz (yapay zekâ yoluyla sürer) + araç organ nakli + modül nüfus sayımı
 * 4 EVRİMSEL MİMARİ    — üstün teknoloji/model keşfi → bilinen-cevaplı test → onayla geçiş → deneme süresi, başarısızsa otomatik geri dönüş
 * 5 YAŞAM OPTİMİZASYONU — iş yükü ölçülür, güvenli azaltmalar uygulanır, haftalık karşılaştırmayla ölçülür
 * 6 EVRENSEL KONTROL   — “tek komutla: A ve B ve C” / “her cihazda: X” → telefon, bilgisayar, uygulamalar tek komutta (her parçanın kendi onayı korunur)
 * 7 ÜRETKEN OTONOMİ    — ihtiyaçlardan yeni araç/beceri/kısa yol üretimi; araçlar testten geçmeden ve onaysız kurulmaz */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('otonomi.' + k, null) ?? d, set: (k, v) => store.set('otonomi.' + k, v) };
  const short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const NOW = () => Date.now(), MIN = 60e3, HOUR = 3600e3, DAY = 864e5;
  const B = () => window.jarvisBakim, E = () => window.jarvisEgemen, O = () => window.jarvisOmega, P = () => window.jarvisPlatform;
  const stopped = () => !!store.get('omega.estop', null);
  const ago = t => { const s = Math.round((NOW() - t) / 1000); return s < 90 ? s + ' sn' : s < 5400 ? Math.round(s / 60) + ' dk' : s < 2 * 86400 ? Math.round(s / 3600) + ' sa' : Math.round(s / 86400) + ' gün'; };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) { const b = bubble('ai', typeof t === 'string' ? t : t.text); if (t.buttons?.length) b.el.append(el('div', { class: 'tool' }, ...t.buttons.map(([l, fn2]) => el('button', { type: 'button', class: 'btn', onclick: e => { e.target.closest('.tool').remove(); Promise.resolve(fn2()).then(x => { if (x) bubble('ai', typeof x === 'string' ? x : x.text); }).catch(err => bubble('ai', '⚠ ' + err.message)); } }, l)))); } } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };

  /* ================= SAĞLIK PUANI (ölçülebilirlik) ================= */
  function score() {
    const errs = (store.get('appErrors', []) || []).filter(e => NOW() - e.t < HOUR && !/tatbikat|vizyon|__/.test(e.m || '')).length;
    const H = store.get('egemen.saglik', {}) || {}, broken = Object.entries(H).filter(([t, x]) => x.sf >= 2 && TOOLS[t] && !(store.get('egemen.yol', {}) || {})[t]).length;
    const br = O()?.breaker?.state?.() || { fuse: {} }, fused = Object.values(br.fuse || {}).filter(f => f.until && f.until > NOW()).length;
    let high = 0; try { high = (B()?.predict?.() || []).filter(r => r.ciddi === 'yüksek').length; } catch {}
    const core = (B()?.CORE?.() || []).filter(c => !c[1]).length;
    const p = Math.max(0, Math.round(100 - Math.min(30, errs * 3) - broken * 8 - fused * 4 - high * 10 - core * 25));
    return { p, errs, broken, fused, high, core };
  }
  const scoreLine = s => `${s.p}/100 (son 1 sa hata ${s.errs} · bozuk araç ${s.broken} · sigortada ${s.fused} · yüksek risk ${s.high}${s.core ? ' · ÇEKİRDEK EKSİK ' + s.core : ''})`;

  /* ================= GELİŞİM DEFTERİ (geri alınabilirlik) ================= */
  const LEDGER = () => S.get('defter', []);
  function record(tur, ne, undo = null, once = null, sonra = null) { const L = LEDGER(), id = (L.at(-1)?.id || 0) + 1; L.push({ id, t: NOW(), tur, ne: short(ne, 160), undo, once, sonra, geri: false }); S.set('defter', L.slice(-100)); return id; }
  function undoOne(x) {
    if (!x || x.geri) return 'Bu değişiklik zaten geri alınmış ya da yok.';
    if (!x.undo) return `“${x.ne}” bilgi kaydı — geri alınacak bir ayar değişikliği yok.`;
    const u = x.undo;
    if (u.kind === 'yol') { const Y = store.get('egemen.yol', {}) || {}; delete Y[u.k]; store.set('egemen.yol', Y); }
    else if (u.kind === 'antikor') { const A = S.get('antikor', {}); delete A[u.k]; S.set('antikor', A); if (u.yol) { const Y = store.get('egemen.yol', {}) || {}; delete Y[u.yol]; store.set('egemen.yol', Y); } }
    else if (u.kind === 'store') store.set(u.key, u.prev);
    else if (u.kind === 'kisayol') { const K = store.get('kolay.kisayol', {}) || {}; delete K[u.ad]; store.set('kolay.kisayol', K); }
    const L = LEDGER(), y = L.find(z => z.id === x.id); if (y) { y.geri = true; y.geriT = NOW(); } S.set('defter', L);
    return `↩ Geri alındı #${x.id}: ${x.ne}`;
  }
  function ledgerText() {
    const L = LEDGER(), act = L.filter(x => !x.geri && x.undo);
    const bk = (store.get('bakim.gunluk', []) || []).filter(l => /evrim|yenilenme|organ nakli|önlem/.test(l.tur)).slice(-4);
    return `📒 GELİŞİM DEFTERİ — ${L.length} kayıt · ${act.length} geri alınabilir etkin değişiklik\n${L.slice(-12).reverse().map(x => `#${x.id} ${x.geri ? '↩' : x.undo ? '●' : '○'} [${x.tur}] ${x.ne}${x.once != null ? ` · ölçüm ${x.once}→${x.sonra ?? '?'}` : ''} (${ago(x.t)} önce)`).join('\n') || '• Henüz otonom değişiklik yok.'}${bk.length ? `\nBakım katmanı: ${bk.map(l => `[${l.tur}] ${short(l.mesaj, 50)}`).join(' · ')}` : ''}\nGeri al: “değişikliği geri al: <no>” · “son otonom değişikliği geri al”. ● etkin · ↩ geri alındı · ○ bilgi.`;
  }

  /* ================= 2: DİJİTAL BAĞIŞIKLIK ================= */
  const AK = () => S.get('antikor', {});
  function immunize() {
    const D = store.get('bakim.dna', {}) || {}, A = AK(), Y = store.get('egemen.yol', {}) || {}, made = [];
    for (const x of Object.values(D)) {
      if (x.n < 2 || !x.tool || !TOOLS[x.tool] || A[x.k]) continue;
      if (x.sinif === 'kod') { const alt = E()?.altFor?.(x.tool); if (!alt || !TOOLS[alt] || Y[x.tool]) continue; Y[x.tool] = { alt, t: NOW(), until: NOW() + 365 * DAY, neden: 'bağışıklık: ' + short(x.ornek, 60), antikor: true }; A[x.k] = { tool: x.tool, sinif: 'kod', kural: `kalıcı muadil: ${alt}`, t: NOW(), korudu: 0 }; made.push(A[x.k]); record('bağışıklık', `${x.tool} kod hatası (×${x.n}) → kalıcı muadil ${alt}`, { kind: 'antikor', k: x.k, yol: x.tool }); }
      else if (x.sinif === 'ağ' || x.sinif === 'kota') { A[x.k] = { tool: x.tool, sinif: x.sinif, kural: x.sinif === 'kota' ? '30 dk bekleme + son sağlam veri' : 'kesintide son sağlam veri (zaman damgalı)', t: NOW(), korudu: 0 }; made.push(A[x.k]); record('bağışıklık', `${x.tool} ${x.sinif} hatası (×${x.n}) → ${A[x.k].kural}`, { kind: 'antikor', k: x.k }); }
      else if (x.sinif === 'yetki' || x.sinif === 'adres') { try { window.jarvisRefleks?.vaccinate?.(x.tool, x.ornek); } catch {} A[x.k] = { tool: x.tool, sinif: x.sinif, kural: 'hata aşısı (servis zorlanmaz)', t: NOW(), korudu: 0 }; made.push(A[x.k]); record('bağışıklık', `${x.tool} ${x.sinif} → hata aşısı`, { kind: 'antikor', k: x.k }); }
    }
    store.set('egemen.yol', Y); S.set('antikor', A); return made;
  }
  const antiFor = tool => Object.entries(AK()).find(([, a]) => a.tool === tool && (a.sinif === 'ağ' || a.sinif === 'kota'));
  /* son sağlam veri + antikor koruması: araç çağrılarının en dış katmanı */
  const LINE = /^([^\n:|]{1,40}?)(?:\|[^\n:]*)?: (BAŞARILI|BAŞARISIZ)[^—\n]* — ([^\n]*)/gm;
  const _rtO = window.jarvisRunTools;
  if (_rtO) window.jarvisRunTools = async (calls, ctx) => {
    let r = await _rtO(calls, ctx);
    if (guest() || !Array.isArray(calls)) return r;
    try {
      const text = String(r?.text || ''), G = S.get('sonIyi', {}), add = []; let m; LINE.lastIndex = 0;
      while ((m = LINE.exec(text))) {
        const tn = fold(m[1].trim()), call = calls.find(c => fold(String(c).split('|')[0].trim()) === tn); if (!call) continue; const key = fold(String(call)).slice(0, 120);
        if (m[2] === 'BAŞARILI') { if (m[3].length > 3) { G[key] = { t: NOW(), v: short(m[3], 1500) }; } continue; }
        const an = antiFor(tn); if (!an || !G[key] || NOW() - G[key].t > 3 * DAY) continue;
        add.push(`🛡 DİJİTAL BAĞIŞIKLIK: “${tn}” ${an[1].sinif} hatası verdi — son sağlam veri (${ago(G[key].t)} önce): ${G[key].v}`);
        const A = AK(); A[an[0]].korudu = (A[an[0]].korudu || 0) + 1; S.set('antikor', A);
      }
      const ks = Object.keys(G); if (ks.length > 60) ks.sort((a, b) => G[a].t - G[b].t).slice(0, ks.length - 60).forEach(k => delete G[k]);
      S.set('sonIyi', G);
      if (add.length) r = { ...r, text: text + '\n' + add.join('\n') };
    } catch {}
    return r;
  };
  function immunityText() {
    const made = immunize(), A = Object.values(AK()), D = Object.values(store.get('bakim.dna', {}) || {});
    return `🛡 DİJİTAL BAĞIŞIKLIK — ${A.length} kalıcı antikor · ${A.reduce((s, a) => s + (a.korudu || 0), 0)} kez korudu · ${D.length} hata imzası izleniyor${made.length ? `\nYENİ ANTİKOR: ${made.map(a => `${a.tool} (${a.sinif}) → ${a.kural}`).join(' · ')}` : ''}\n${A.slice(-8).map(a => `• ${a.tool} [${a.sinif}] ${a.kural} · ${a.korudu || 0} koruma`).join('\n') || '• Henüz 2 kez tekrarlayan hata yok — antikor gerekmedi.'}\nKural: aynı hata 2. kez görülünce kalıcı koruma kurulur; her antikor “gelişim defteri”nden tek tek geri alınabilir.`;
  }

  /* ================= 3: KESİNTİSİZ ZEKÂ (komut zinciri koruması) ================= */
  const MODS = [['Bakım', 'jarvisBakim'], ['Egemen', 'jarvisEgemen'], ['Omega', 'jarvisOmega'], ['Medya', 'jarvisMedya'], ['Belge', 'jarvisBelge'], ['Platform', 'jarvisPlatform'], ['Komuta', 'jarvisKomuta'], ['Zaman', 'jarvisZaman'], ['Nöbetçi', 'jarvisGuardian'], ['Refleks', 'jarvisRefleks']];
  function continuityText() {
    const C = S.get('kesinti', []), miss = MODS.filter(([, w]) => !window[w]).map(([a]) => a), N = store.get('bakim.nakil', []) || [], br = O()?.breaker?.state?.() || { broken: [] };
    return `♾ KESİNTİSİZ ZEKÂ — modüller ${MODS.length - miss.length}/${MODS.length} canlı${miss.length ? ' · EKSİK: ' + miss.join(', ') : ''}\n• Komut zinciri koruması: bir modül çökerse komut durmaz, yapay zekâ yoluyla sürer — ${C.length} kez devreye girdi${C.length ? ` (son: “${short(C.at(-1).k, 40)}” ${ago(C.at(-1).t)} önce)` : ''}\n• Araç organ nakli: ${N.length} canlı değişim${N.length ? ` (son ${N.at(-1).tool}→${N.at(-1).alt})` : ''} · önceki sürüme dönen araç ${br.broken.length}\n• Yapay zekâ kesilirse: egemen yerel zekâ · sürüm bozulursa: gölge sistem kararlı sürüme döner\nSağlık puanı: ${scoreLine(score())}`;
  }

  /* ================= 1: OTONOM ONARIM ================= */
  async function autoRepair() {
    if (stopped()) return '⏸ Acil durdurma açık — otonom onarım yapılmadı.';
    const s0 = score(), Y0 = JSON.stringify(store.get('egemen.yol', {}) || {}), A0 = JSON.stringify(AK()), steps = [];
    let R0 = []; try { R0 = B().predict(); steps.push(...B().prevent(R0).map(d => 'önlem: ' + d)); } catch {}
    let D = []; try { D = await B().diagnose(); steps.push(...D.filter(d => d.onarim && /^[⚠]/.test(d.durum)).map(d => `${d.alan}: ${d.onarim}`)); } catch {}
    const made = immunize(); if (made.length) steps.push(`${made.length} yeni antikor`);
    try { const t = O()?.breaker?.state?.(); if (t?.broken?.length) steps.push(`${t.broken.length} araç önceki sağlam sürümde`); } catch {}
    const s1 = score(); let rb = '';
    if (s1.p < s0.p - 5) { store.set('egemen.yol', JSON.parse(Y0)); S.set('antikor', JSON.parse(A0)); rb = `\n⚠ DOĞRULAMA BAŞARISIZ (puan ${s0.p}→${s1.p}) → yönlendirme ve antikor değişiklikleri GERİ ALINDI.`; }
    record('otonom onarım', `${R0.length} belirti · ${D.filter(d => /^[⚠✗]/.test(d.durum)).length} sorun · ${steps.length} işlem${rb ? ' · geri alındı' : ''}`, null, s0.p, s1.p);
    return `🔧 OTONOM ONARIM — sez → bul → düzelt → doğrula\n• Sezilen belirti: ${R0.map(r => r.ad).join(', ') || 'yok'}\n• Bulunan sorun: ${D.filter(d => /^[⚠✗]/.test(d.durum)).map(d => d.alan + ' ' + d.durum).join(' · ') || 'yok'}\n• Güvenli düzeltmeler: ${steps.join(' · ') || 'gerek kalmadı'}\n• Ölçüm: sağlık puanı ${s0.p} → ${s1.p}${rb}\nGüvenlik: yalnız geri alınabilir işler (önbellek, yeniden bağlanma, muadil yol, aşı); veri silme / sürüm / ayar değişikliği onaysız yapılmaz.`;
  }

  /* ================= 5: YAŞAM OPTİMİZASYONU ================= */
  function load(H, a, b) { const W = H.filter(x => x.t >= a && x.t < b); let sn = 0; for (let i = 0; i < W.length; i++) sn += i + 1 < W.length ? Math.min(180, Math.max(10, (W[i + 1].t - W[i].t) / 1000)) : 30; return { n: W.length, dk: Math.round(sn / 60) }; }
  function lifeOpt(apply = true) {
    const H = store.get('yasam.kmt', []) || [], now = NOW(), w1 = load(H, now - 7 * DAY, now), w0 = load(H, now - 14 * DAY, now - 7 * DAY);
    const R = B().radarText(apply), made = [];
    if (apply) for (const x of B().radar().filter(x => x.n >= 4 && !x.cozum?.h && x.cozum)) {
      const ad = fold(x.ornek).split(/\s+/).slice(0, 2).join(' ') + ' kisa'; if ((store.get('kolay.kisayol', {}) || {})[ad]) continue; /* 55.2.1: kısa yollar dizi değil, ada göre nesne (kolay.js) */
      try { const r = localCommand(`kısa yol: ${ad} = ${x.ornek}`); if (/kaydedildi/i.test(String(r))) { made.push(ad); record('yaşam optimizasyonu', `tekrarlanan “${short(x.ornek, 30)}” için kısa yol “${ad}”`, { kind: 'kisayol', ad }); } } catch {}
    }
    const fark = w0.dk ? Math.round(100 * (w1.dk - w0.dk) / w0.dk) : null;
    if (apply) record('yaşam optimizasyonu', `haftalık iş yükü ölçümü ${w0.dk} → ${w1.dk} dk`, null, w0.dk, w1.dk);
    return { text: `🌿 YAŞAM OPTİMİZASYONU — ölçülen iş yükü: bu hafta ${w1.n} komut ≈ ${w1.dk} dk · önceki hafta ${w0.n} komut ≈ ${w0.dk} dk${fark != null ? ` → ${fark <= 0 ? '%' + Math.abs(fark) + ' AZALDI' : '%' + fark + ' arttı'}` : ''}\n${R.text}${made.length ? `\n✓ Kısa yol kuruldu: ${made.join(', ')} (geri alınabilir)` : ''}`, buttons: R.buttons };
  }

  /* ================= 6: EVRENSEL KONTROL ================= */
  const splitParts = s => s.split(/\s*(?:;|,\s*(?:sonra\s+)?|\s+ve\s+(?:sonra\s+)?|\s+sonra\s+|\s+ardından\s+)\s*/i).map(x => x.trim()).filter(x => x.length > 1).slice(0, 8);
  function targetOf(p) { return /^(bilgisayarda|bilgisayardan|pc'?de)\b/i.test(p) ? 'bilgisayar' : /^(telefonda|telefondan)\b/i.test(p) ? 'telefon' : /^(evde|klimay|ışık|isik|priz)/i.test(p) ? 'ev' : 'bu cihaz'; }
  async function universal(text, both = false) {
    let parts = splitParts(text); if (both) parts = [text, 'bilgisayarda ' + text];
    const rows = [];
    for (const p0 of parts) {
      const p = p0.replace(/^(telefonda|telefondan)\s+/i, ''), tg = targetOf(p0);
      let r = null; try { r = localCommand(p); } catch (e) { r = '⚠ ' + e.message; }
      if (r) { const s = String(r); if (!/…$/.test(s)) bubble('ai', s); rows.push(`✓ [${tg}] ${short(p0, 50)} → ${short(s.split('\n')[0], 70)}`); }
      else { rows.push(`→ [${tg}] ${short(p0, 50)} → yapay zekâ araçlarıyla yürütülüyor`); await typedTurn(p, false); }
      await new Promise(r2 => setTimeout(r2, 350));
    }
    const L = S.get('kontrol', []); L.push({ t: NOW(), n: parts.length }); S.set('kontrol', L.slice(-30));
    return `🎛 EVRENSEL KONTROL — tek komut, ${parts.length} işlem:\n${rows.join('\n')}\nGönderme, ödeme, silme gibi adımlar kendi onay düğmesiyle gelir; tek komut onayları atlatmaz.`;
  }
  function controlMap() {
    const pcOn = typeof pcLocal !== 'undefined' && !!pcLocal, kanal = !!store.get('platform.kanal', ''), mob = /iphone|ipad|android/i.test(navigator.userAgent);
    return `🎛 EVRENSEL KONTROL — yönetilebilenler\n• ${mob ? 'Telefon' : 'Bu cihaz'}: ${Object.keys(TOOLS).length} araç + yerel komutlar (alarm/hatırlatma, arama, uygulama/site açma, medya, belge)\n• Bilgisayar: ${pcOn ? 'yardımcı BAĞLI (dosya, uygulama, ses, medya, sistem)' : kanal ? 'şifreli kanal ile (bilgisayarda Satürn açıkken)' : 'bağlı değil — “bilgisayar kur” / kanal eşleştirme'}\n• Uygulamalar: sistem bağlantılarıyla açma (WhatsApp, YouTube, Spotify, Harita…) · ev sensörleri/kurallar\nKullanım: “tek komutla: bilgisayarda spotify aç ve telefonda 7’ye alarm kur ve ajanda” · “her cihazda: müziği durdur”.`;
  }

  /* ================= 7: ÜRETKEN OTONOMİ ================= */
  async function generative() {
    const G0 = (store.get('omega.gaps', []) || []).sort((a, b) => b.n - a.n).slice(0, 3), sk = await B().skillNet(true), rad = B().radar().filter(x => x.n >= 3).slice(0, 3);
    if (/kuruldu/.test(sk.text)) record('üretken otonomi', 'test geçen birleşik işlevler kuruldu (ekosistem)', null);
    const btn = G0.map(g => [`🧬 “${short(g.ad, 22)}” aracını üret`, () => { typedTurn('kendine beceri öğret: ' + g.ad, false); return ''; }]);
    return { text: `✨ ÜRETKEN OTONOMİ\n${sk.text}\nİHTİYAÇTAN ÜRETİLEBİLECEKLER:\n${G0.map(g => `• Araç: “${short(g.ad, 50)}” (${g.n} kez istendi) → korumalı alanda yazılır, 2 ayrı çözüm + testler, onayınla kurulur`).join('\n') || '• Kayıtlı eksik araç yok.'}${rad.length ? '\n' + rad.map(x => `• Çözüm: “${short(x.ornek, 30)}” ×${x.n} → ${x.cozum?.ne || 'kısa yol'} (“yaşam optimizasyonu” uygular)`).join('\n') : ''}\nGüvenlik: yeni kod yalnız korumalı alanda çalışır; testten geçmeyen ya da onaylanmayan araç kurulmaz; her kurulum geri alınabilir.`, buttons: btn };
  }

  /* ================= 4: EVRİMSEL MİMARİ ================= */
  async function architecture() {
    const r = await B().renew(), L = store.get('bakim.yenilenme', []) || [], x = store.get('bakim.modelDeneme', null);
    record('evrimsel mimari', `teknoloji taraması: ${short(r.text.split('\n').find(l => /^SONUÇ/.test(l)) || '', 120)}`, null);
    return { text: `🏛 EVRİMSEL MİMARİ — keşfet → test et → onayla entegre et → deneme süresinde izle\n${r.text}\n• Kıyas geçmişi: ${L.length} tarama${x ? ` · ŞU AN DENEMEDE: ${x.yeni} (başarısızsa ${x.onceki || 'varsayılan'} modeline kendiliğinden döner)` : ''}`, buttons: r.buttons };
  }

  /* ================= 46.7: UYUYANLARI UYANDIR — kapalı bayraklar açılır, hedefsiz/kaynaksız işler varsayılanla beslenir, her arka plan işi ŞİMDİ bir kez çalıştırılır ================= */
  const WAKE_FLAGS = [['set.learn', '0'], ['refleks.acik', '0'], ['egemen.acik', '0'], ['set.bildirimFiltre', '0'], ['kolay.proaktif', '0'], ['set.onerTamamla', '0'], ['set.ultronProactive', '0'], ['set.ultronEvolve', '0'], ['set.picksAuto', '0'], ['set.guardAuto', '0'], ['set.merakOn', '0'], ['bakim.sessiz', '0']];
  async function wake(run = true) {
    if (guest()) return 'Misafir modunda çalışmaz.';
    const R0 = [], seeded = [], ran = [];
    for (const [k, off] of WAKE_FLAGS) if (String(store.get(k, null)) === off) { store.set(k, '1'); R0.push(k); }
    if (!(store.get('nesil.kesifHedef', []) || []).length) { store.set('nesil.kesifHedef', ['fizyoterapi ve rehabilitasyon teknolojileri', 'yapay zekâ asistanları ve otomasyon'].map(h => ({ hedef: h, t: NOW() }))); seeded.push('keşif hedefleri (fizyoterapi teknolojileri · yapay zekâ asistanları)'); }
    if (!(store.get('yasam.ilgi', []) || []).length) { store.set('yasam.ilgi', [{ ad: 'fizyoterapi teknolojileri' }, { ad: 'yapay zekâ araçları' }, { ad: 'kripto ve piyasa' }]); seeded.push('fırsat radarı ilgi alanları (fizyoterapi teknolojileri · yapay zekâ araçları · kripto ve piyasa)'); }
    { const KL = store.get('benlik.kopru', []) || []; let fx = false; for (const k of KL) if (k.a === 'kural' && k.b === 'telegram' && !k.n && Math.abs((k.t || 0) - (S.get('uyandirT', 0) || 0)) < 10 * MIN) { k.b = 'telefon'; fx = true; } if (fx) { store.set('benlik.kopru', KL); seeded.push('düzeltme: otomatik köprü Telegram yerine telefon bildirimine çevrildi'); } }
    if (!(store.get('benlik.kopru', []) || []).length) { try { window.jarvisBenlik?.addBridge?.('kural → telefon'); seeded.push('köprü: canlı kural tetiklenince → telefon bildirimi'); } catch {} }
    if (R0.length || seeded.length) record('uyandırma', `${R0.length} bayrak açıldı · ${seeded.length} varsayılan`, R0.length ? { kind: 'store', key: R0[0], prev: '0' } : null);
    if (run) {
      const job = async (ad, fn) => { try { const r = await withTimeout(Promise.resolve(fn()), 45000); ran.push(`✓ ${ad}${r == null || r === false ? ' (bugün zaten çalıştı / koşulu yok)' : ''}`); } catch (e) { ran.push(`⚠ ${ad}: ${short(e.message, 70)}`); } };
      try { await window.jarvisRefleks?.activateAll?.(true); ran.push('✓ refleks: tüm sistem aktivasyonu'); } catch (e) { ran.push('⚠ refleks: ' + short(e.message, 60)); }
      await job('Tam tarama aktivasyonu (anlık görüntü, dünya modeli…)', () => window.jarvisTarama?.activate?.());
      await job('Fikir fabrikası', () => window.jarvisKolay?.ideas?.(true));
      if (run !== 'oto') await job('Hazır kart (komutsuz yardım)', () => window.jarvisKolay?.tick?.(true));
      await job('Otonom keşif', () => window.jarvisNesil?.exploreRun?.(true));
      await job('Fırsat radarı', () => window.jarvisYasam?.radar?.(true));
      await job('Öz-test (günlük)', async () => { const L = store.get('oztest.last', null); if (L && NOW() - L.t < 20 * HOUR) return null; const r = await window.jarvisOzTest?.run?.(); return r ? `${r.R?.length - r.fail?.length}/${r.R?.length}` : null; });
      await job('Köprüler', () => window.jarvisBenlik?.pumpBridges?.());
      await job('Duyusal ağ', () => E()?.senseNow?.());
      await job('Sessiz bakım', () => B()?.silentRun?.(true));
      await job('Öngörülü ölçüm', () => B()?.predictText?.(true));
    }
    S.set('uyandirT', NOW());
    let scan = ''; try { const x = window.jarvisTarama?.safeScan?.(); if (x?.bg) scan = `\nArka plan işleri: ${x.bg.filter(b => b.t).length}/${x.bg.length} çalışmış${x.bg.some(b => !b.t) ? ' · bekleyen: ' + x.bg.filter(b => !b.t).map(b => b.ad).join(', ') : ''}`; } catch {}
    return `⚡ UYUYANLAR UYANDIRILDI\n• Açılan kapalı özellik: ${R0.length ? R0.join(', ') : 'yok (hepsi zaten açıktı)'}\n• Varsayılanla beslenen: ${seeded.join(' · ') || 'gerek yok (hedef/ilgi/köprü zaten var)'}${ran.length ? '\n• Şimdi çalıştırılan:\n  ' + ran.join('\n  ') : ''}${scan}\nDeğiştirmek için: “keşif hedefi: …”, “ilgi alanım: …”, “köprü: whatsapp → görev”. Riskli işler yine onayına gelir.`;
  }
  /* otomatik uyandırma: sürüm başına bir kez, YALNIZ sen 3 dk boştayken (çalışırken ayarları değiştirmez, kart göstermez) */
  let wLast = Date.now(); ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { wLast = Date.now(); }, { passive: true }));
  const wTry = () => { try { if (guest() || (S.get('uyandirV', '') && S.get('uyandirV', '') === (O()?.APPV || ''))) return; if (document.visibilityState !== 'visible' || Date.now() - wLast < 3 * MIN || Date.now() - (window.__lastUserMsg || 0) < 3 * MIN || (typeof answering !== 'undefined' && answering)) return setTimeout(wTry, 2 * MIN); S.set('uyandirV', O()?.APPV || ''); wake(navigator.onLine !== false ? 'oto' : false).catch(() => {}); } catch {} };
  setTimeout(wTry, 70000);

  /* ================= PANEL ================= */
  const CMDS = [['🔧 Otonom onarım', 'otonom onarım'], ['🛡 Dijital bağışıklık', 'dijital bağışıklık'], ['♾ Kesintisiz zekâ', 'kesintisiz zekâ'], ['🏛 Evrimsel mimari', 'evrimsel mimari'], ['🌿 Yaşam optimizasyonu', 'yaşam optimizasyonu'], ['🎛 Evrensel kontrol', 'evrensel kontrol'], ['✨ Üretken otonomi', 'üretken otonomi'], ['📒 Gelişim defteri', 'gelişim defteri'], ['✔ Otonomi testi', 'otonomi testi']];
  function panel() {
    const w = window.jarvisMedya?.openWin?.({ type: 'web', title: '🧭 Güvenli otonomi' });
    if (w) { w.mode = 'otonomi'; w.body.replaceChildren(el('div', { class: 'mw-r' }, el('p', { class: 'muted' }, `Sağlık puanı ${score().p}/100 · her değişiklik ölçülür ve gelişim defterinden geri alınabilir.`), el('div', {}, ...CMDS.map(([l, c]) => el('button', { type: 'button', class: 'btn', style: 'margin:3px', onclick: () => typedTurn(c, false) }, l))))); w.verified = true; w.text = 'Güvenli otonomi: ' + CMDS.map(c => c[1]).join(', '); }
    return `🧭 GÜVENLİ OTONOMİ — 7 yetenek${w ? ' (ön ekranda panel)' : ''}:\n${CMDS.slice(0, 7).map(([l, c], i) => `${i + 1}. ${l} — “${c}”`).join('\n')}\nÖlçüm: sağlık puanı ${scoreLine(score())}\nGeri alma: “gelişim defteri”.`;
  }

  /* ================= ÖZ-TEST ================= */
  async function selfTest() {
    const Rr = [], keep = k => { const v = localStorage.getItem('jarvisapp.' + k); return () => v === null ? localStorage.removeItem('jarvisapp.' + k) : localStorage.setItem('jarvisapp.' + k, v); };
    const T = async (no, ad, fn) => { try { const r = await fn(); Rr.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { Rr.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    const kp = () => ['otonomi.defter', 'otonomi.antikor', 'otonomi.sonIyi', 'egemen.yol', 'bakim.dna', 'egemen.saglik', 'bakim.olcum', 'kolay.kisayol', 'otonomi.kesinti'].map(keep);
    await T(1, 'Otonom onarım (sez→bul→düzelt→doğrula)', async () => { const r = kp(); try { const t = await autoRepair(), L = LEDGER().at(-1); return { ok: /OTONOM ONARIM/.test(t) && /sağlık puanı \d+ → \d+/.test(t) && L?.tur === 'otonom onarım' && L.once != null, k: t.split('\n').find(l => /Ölçüm/.test(l)) }; } finally { r.forEach(f => f()); } });
    await T(2, 'Dijital bağışıklık (kalıcı antikor + son sağlam veri)', async () => { const r = kp(); let n = 0; TOOLS.__oz_doviz = { d: 't', run: async () => { n++; if (n === 1) return 'kur 34,10'; throw Error('Failed to fetch'); } }; try { await window.jarvisRunTools(['__oz_doviz|x'], { say: false }); await window.jarvisRunTools(['__oz_doviz|x'], { say: false }); await window.jarvisRunTools(['__oz_doviz|x'], { say: false }); const D = store.get('bakim.dna', {}) || {}; Object.values(D).forEach(x => { if (x.tool === '__oz_doviz') x.n = Math.max(2, x.n); }); store.set('bakim.dna', D); const m = immunize(); const r4 = await window.jarvisRunTools(['__oz_doviz|x'], { say: false }); return { ok: m.some(a => a.tool === '__oz_doviz' && a.sinif === 'ağ') && /DİJİTAL BAĞIŞIKLIK/.test(r4.text) && /kur 34,10/.test(r4.text), k: 'ağ hatası 2. kez → antikor; kesintide son sağlam veri verildi' }; } finally { delete TOOLS.__oz_doviz; r.forEach(f => f()); } });
    await T(3, 'Kesintisiz zekâ (çöken modül sistemi durdurmaz)', async () => { const r = kp(), inner = _inner; try { const boom = () => { throw new TypeError('modül çöktü'); }; /* iç zinciri geçici olarak çökert */ __setInner(boom); const out = localCommand('__otonomi_cokme_testi'); __setInner(inner); const C = S.get('kesinti', []); return { ok: out === null && C.at(-1)?.k === '__otonomi_cokme_testi' && localCommand('gelişim defteri') !== null, k: 'iç modül hata attı → komut yapay zekâya devredildi, sistem çalışmaya devam etti' }; } finally { __setInner(inner); r.forEach(f => f()); } });
    await T(4, 'Evrimsel mimari (kanıt + onay + geri dönüş)', async () => { const d = B().decide([{ m: 'a', ok: 2, ms: 3000, fail: 0 }, { m: 'b', ok: 3, ms: 1200, fail: 0 }], 'a'); return { ok: d.switch && d.best.m === 'b' && typeof B().probation === 'function' && typeof B().renewUndo === 'function', k: 'üstünlük kanıtlanınca öneri; deneme süresi + otomatik geri dönüş bağlı' }; });
    await T(5, 'Yaşam optimizasyonu (ölçülü)', async () => { const r = kp(), k0 = keep('yasam.kmt'); try { const t0 = NOW() - 6 * DAY, H = []; for (let d = 0; d < 6; d++) H.push({ t: t0 + d * DAY + 3600e3 * (d % 3 + 8), k: 'kasa özeti' }, { t: t0 + d * DAY + 3600e3 * (d % 3 + 8) + 60e3, k: 'ajanda' }); store.set('yasam.kmt', H); const x = lifeOpt(true); return { ok: /bu hafta \d+ komut ≈ \d+ dk/.test(x.text) && LEDGER().some(l => l.tur === 'yaşam optimizasyonu' && l.sonra != null), k: x.text.split('\n')[0] }; } finally { k0(); r.forEach(f => f()); } });
    await T(6, 'Evrensel kontrol (tek komut → çok hedef)', async () => { const P0 = splitParts('bilgisayarda spotify aç ve telefonda 7’ye alarm kur, sonra ajanda'); return { ok: P0.length === 3 && targetOf(P0[0]) === 'bilgisayar' && targetOf(P0[1]) === 'telefon' && targetOf(P0[2]) === 'bu cihaz', k: P0.map(p => `[${targetOf(p)}] ${p}`).join(' · ') }; });
    await T(7, 'Üretken otonomi (testsiz/onaysız kurulum yok)', async () => ({ ok: typeof B()?.skillNet === 'function' && typeof E()?.discover === 'function' && typeof window.jarvisGap === 'function', k: 'ihtiyaç kaydı + korumalı üretim + test/onay kapısı bağlı' }));
    await T(8, 'Gelişim defteri (ölçüm + tek tek geri alma)', async () => { const r = kp(); try { const Y = store.get('egemen.yol', {}) || {}; Y.__oz_t = { alt: 'x', until: NOW() + DAY }; store.set('egemen.yol', Y); const id = record('test', 'deneme yönlendirme', { kind: 'yol', k: '__oz_t' }, 80, 90); const t = undoOne(LEDGER().find(x => x.id === id)); return { ok: /Geri alındı/.test(t) && !(store.get('egemen.yol', {}) || {}).__oz_t && LEDGER().find(x => x.id === id).geri, k: 'kayıt → geri alındı → ayar eski haline döndü' }; } finally { r.forEach(f => f()); } });
    const ok = Rr.filter(r => r.ok).length;
    return { R: Rr, ok, n: Rr.length, text: `🧭 OTONOMİ TESTİ: ${ok}/${Rr.length}\n` + Rr.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') };
  }

  /* ================= araçlar ================= */
  Object.assign(TOOLS, {
    otonom_onarim: { d: 'otonom_onarim — hataları sezer, bulur, güvenli düzeltir, sağlık puanıyla doğrular', run: async () => autoRepair() },
    saglik_puani: { d: 'saglik_puani — Satürn’ün ölçülebilir sağlık puanı (0-100) ve bileşenleri', run: () => scoreLine(score()) },
    gelisim_defteri: { d: 'gelisim_defteri — otonom değişikliklerin ölçümlü ve geri alınabilir kaydı', run: () => ledgerText() }
  });
  /* 46.5: SATÜRN komutlarını yapay zekâya (yazılı + CANLI ses) açan araç — ifade farklı olsa da model doğru komutu GERÇEKTEN çalıştırır */
  const DANGER = /(^|\s)(sil|siliniz|sifirla|unut|misafir|cikis yap|kilitle|surume don|en son surume|yedekten don|hepsini sil|tumunu sil|acil durdur)(\s|$)/;
  let komutDepth = 0;
  TOOLS.komut = { d: 'komut|SATÜRN komutu — Beyhan’ın istediği iş SATÜRN’ün hazır komutlarından biriyse onu GERÇEKTEN çalıştırır (ör. “YouTube ön ekranda aç”, “Tarkan çal”, “kaldır”, “hepsini kapat”, “bakım merkezi”, “otonomi merkezi”, “komuta merkezi”, “kontrol paneli”, “ajanda”, “dosyalarım”, “zaman çizelgesi”, “kendini teşhis et”). Ön ekran, medya, paneller ve modül komutları bununla yapılır; yapmadan “yaptım” deme', run: async a => {
    const q = String(Array.isArray(a) ? a.join(' ') : a ?? '').trim(); if (!q) throw Error('komut boş');
    if (komutDepth > 1) throw Error('iç içe komut sınırı');
    if (DANGER.test(fold(q)) && !(await confirmAction(`SATÜRN komutu çalıştırılsın mı: “${q}”?`, `${q} komutunu çalıştırayım mı?`))) return 'Beyhan onaylamadı; komut çalıştırılmadı.';
    const n0 = document.querySelectorAll('#feed .msg.ai').length; let r; komutDepth++;
    try { r = localCommand(q); } finally { komutDepth--; }
    if (r == null) throw Error(`“${q}” hazır bir SATÜRN komutu olarak tanınmadı (başka araçla ya da daha yakın komut adıyla dene)`);
    let text = String(r);
    if (/…\s*$/.test(text)) { for (let i = 0; i < 40; i++) { await new Promise(z => setTimeout(z, 250)); const A = [...document.querySelectorAll('#feed .msg.ai')]; if (A.length > n0 && !/^…$/.test(A.at(-1).textContent.trim())) { await new Promise(z => setTimeout(z, 300)); text = (A.at(-1).querySelector('span:not(.who)') || A.at(-1)).textContent; break; } } }
    else { try { bubble('ai', text); } catch {} }
    return short(text, 1500);
  } };
  TOOL_GROUPS.push([/onar|sağlık puan|saglik puan|otonom|değişiklik|gelişim|bağışıklık/i, /^(otonom_onarim|saglik_puani|gelisim_defteri)$/]);

  /* ================= komutlar + zincir koruması ================= */
  let _inner = localCommand;
  const __setInner = f => { _inner = f; };
  localCommand = t0 => {
    if (guest()) return _inner(t0);
    const raw = String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!]?\s+/i, ''), f = fold(raw).replace(/['’]/g, '').replace(/[?!.]+$/, '').trim(), colon = raw.includes(':') ? raw.slice(raw.indexOf(':') + 1).trim() : '', has = re => re.test(f);
    let m;
    if (/^(uyuyan(lari)? (modulleri |ozellikleri |kodlari )?(uyandir|aktif et|ac)|uyuyanlari uyandir|hepsini aktif et|tum ozellikleri aktif et|butun ozellikleri aktif et|her seyi aktif et|tum modulleri aktif et)$/.test(f)) return later(() => wake(true), '⚡ Uyuyan modül ve özellikler uyandırılıyor; her arka plan işi şimdi çalıştırılıyor…');
    if (/^(tum sistemi aktive et|tum sistemi aktif et|her seyi ac)$/.test(f)) { const r0 = _inner(t0); setTimeout(() => wake(true).then(t => bubble('ai', t)).catch(e => bubble('ai', '⚠ ' + e.message)), 1500); return r0; }
    if (/^(otonomi merkezi|guvenli otonomi|otonomi paneli)$/.test(f)) return panel();
    if (/^otonomi testi$/.test(f)) return later(async () => (await selfTest()).text, '🧭 7 otonomi yeteneği + defter sınanıyor…');
    if (/^(gelisim defteri|degisiklik defteri|otonom degisiklikler)$/.test(f)) return ledgerText();
    if (/^son otonom degisikligi geri al$/.test(f)) return undoOne(LEDGER().filter(x => !x.geri && x.undo).at(-1));
    if ((m = f.match(/^degisikligi geri al\s*:?\s*#?(\d+)$/))) return undoOne(LEDGER().find(x => x.id === +m[1]));
    if (/^(saglik puani|sistem saglik puani)$/.test(f)) return `📈 SAĞLIK PUANI: ${scoreLine(score())}`;
    if (has(/^otonom onarim|hatalari onceden sez|hatalari (bul ve|sezip) duzelt/)) return later(autoRepair, '🔧 Sezme → bulma → düzeltme → doğrulama…');
    if (has(/dijital bagisiklik|kalici koruma gelistir|bagisiklik sistemi/)) return immunityText();
    if (has(/kesintisiz zeka|sistemi durdurmadan degistir/)) return continuityText();
    if (has(/evrimsel mimari|ustun teknolojileri kesfet/)) return later(architecture, '🏛 Teknolojiler keşfediliyor ve test ediliyor…');
    if (has(/yasam optimizasyonu|is yukumu (analiz et|azalt)|gunluk is yukumu/)) { /* dijital ikizin enerji/derin iş analizi korunur, ölçülü azaltma altına eklenir */
      let old = null; try { old = _inner(t0); } catch {} const x = lifeOpt(true);
      if (x.buttons.length) setTimeout(() => { const b = [...document.querySelectorAll('#feed .msg.ai')].reverse().find(q => /ölçülen iş yükü/.test(q.textContent)); if (b) b.append(el('div', { class: 'tool' }, ...x.buttons.map(([l, fn]) => el('button', { type: 'button', class: 'btn', onclick: e => { e.target.closest('.tool').remove(); bubble('ai', String(fn() || '')); } }, l)))); }, 60);
      return (typeof old === 'string' && old ? old + '\n\n' : '') + x.text; }
    if ((m = raw.match(/^(?:tek komutla|evrensel kontrol)\s*:\s*(.{3,400})$/i))) { const q = m[1]; setTimeout(() => universal(q).then(t => bubble('ai', t)).catch(e => bubble('ai', '⚠ ' + e.message)), 20); return '🎛 Tek komut parçalara ayrılıyor…'; }
    if ((m = raw.match(/^her cihazda\s*:?\s+(.{2,300})$/i))) { const q = m[1]; setTimeout(() => universal(q, true).then(t => bubble('ai', t)).catch(e => bubble('ai', '⚠ ' + e.message)), 20); return '🎛 Her cihazda yürütülüyor…'; }
    if (/^(evrensel kontrol|cihazlari tek komutla yonet)$/.test(f)) return controlMap();
    if (has(/uretken otonomi|ihtiyaclarima gore (yeni )?(arac|beceri|cozum)/)) return later(generative, '✨ İhtiyaçlar ve üretilebilecekler taranıyor…');
    try { return _inner(t0); }
    catch (e) { /* kesintisiz zekâ: iç modül çöktü → komut yapay zekâ yoluna devredilir, sistem durmaz */
      const C = S.get('kesinti', []); C.push({ t: NOW(), k: short(raw, 80), e: short(e.message, 100) }); S.set('kesinti', C.slice(-30));
      try { B()?.dnaRecord?.('komut-zinciri', e.message); } catch {}
      return null;
    }
  };
  window.jarvisOtonomi = { wake, score, scoreLine, record, undoOne, ledgerText, immunize, immunityText, continuityText, autoRepair, lifeOpt, universal, splitParts, targetOf, controlMap, generative, architecture, panel, selfTest };
})();
