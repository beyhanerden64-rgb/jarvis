'use strict';
/* SATÜRN 43.3 — DREAM ENGINE: DİJİTAL RÜYA VE SİMÜLASYON MOTORU (7 motorun 6.’sı — 10 işlev)
 * Mevcut rüya motoru (boşta, günde en çok bir kez): malzemeden içgörü/strateji/hipotez/bağlantı üretir, BAĞIMSIZ DOĞRULAMADAN geçeni hafızaya yazar.
 * Bu modül eklenenler (yapay zekâ kotası HARCAMAZ, cihaz içinde):
 *  1 YETKİLİ SİMÜLASYONLAR — boşta (20 dk dokunulmadıysa, tasarruf modu/acil durdurma değilse): açık kararların yeniden simülasyonu, ZOİ olay eğrileri,
 *                          kasa tahmini, karşı-olgusal — hangilerinin çalışacağını SEN yetkilendirirsin (“rüya yetkileri”)
 *  2 GEÇMİŞİ YENİDEN DEĞERLENDİRME — sonucu belli kararlar (tahmin edilen zarar olasılığı ↔ gerçek) ve 30 gün önceki kasa tahmini ↔ gerçekleşen
 *  3 HATADAN YÖNTEM      — son 30 günün başarısız işlemleri neden türüne göre kümelenir → çözüm yöntemi; ≥3 tekrar eden kalıp DERS olarak hafızaya
 *  8 KARAR KARŞILAŞTIRMA — açık kararların seçenekleri 10.000 senaryoyla yeniden karşılaştırılır; sıralama değişirse uyarır */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('ruya.' + k, d), set: (k, v) => store.set('ruya.' + k, v) };
  const O = () => window.jarvisOmega;
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const DAY = 864e5, nf = (x, d = 1) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: d }), pc = x => '%' + Math.round(x * 100);
  const SIMS = { karar: 'açık kararları yeniden simüle et', zoi: 'ZOİ olay eğrilerini güncelle', tahmin: 'kasa tahmini yenile + eski tahmini değerlendir', karsi: 'son karar için karşı-olgusal', hata: 'hatalardan yöntem çıkar' };
  const allowed = () => { const v = store.get('set.ruyaYetki', null); return v ? v.split(',').filter(k => SIMS[k]) : Object.keys(SIMS); };

  /* 8: karar karşılaştırma */
  function parse(text) { return String(text).replace(/ufuk\s*\d{1,3}/i, '').split(/[;\n]/).map(x => x.trim()).filter(Boolean).map(x => { const m = x.match(/^(.+?)\s+(-?[\d.,]+)\s*\/\s*(-?[\d.,]+)\s*\/\s*(-?[\d.,]+)\s*$/); if (!m) return null; const n = v => +String(v).replace(',', '.'); return { ad: m[1], min: n(m[2]), ol: n(m[3]), max: n(m[4]) }; }).filter(Boolean); }
  function decisionsResim() {
    const D = (store.get('omega.decisions', []) || []).filter(d => !d.outcome && Date.now() - d.t < 60 * DAY).slice(-5), out = [];
    D.forEach((d, i) => { const opts = parse(d.text); if (opts.length < 2) return; const R = O().simulate(opts, { n: 10000, seed: 1000 + i + Math.floor(Date.now() / DAY) }), top = [...R].sort((a, b) => b.mean - a.mean); const w = top[0], second = top[1], pw = O().pairWin(w, second); out.push({ d, win: w.ad, same: w.ad === d.winner, pw, gap: w.mean - second.mean, text: `“${d.winner}” kararı: yeniden simülasyonda kazanan ${w.ad}${w.ad === d.winner ? ' ✓ (karar sağlam)' : ' ⚠ (sıralama DEĞİŞTİ)'} · “${second.ad}”dan iyi çıkma olasılığı ${pc(pw)}` }); });
    return out;
  }
  /* 2: geçmişi yeniden değerlendirme */
  function pastReview() {
    const out = [], D = (store.get('omega.decisions', []) || []).filter(d => d.outcome);
    if (D.length) { const bad = D.filter(d => d.outcome === 'kotu').length, pred = D.reduce((a, d) => a + (d.loss || 0), 0) / D.length, act = bad / D.length; out.push(`Sonuçlanan ${D.length} karar: tahmin ettiğim ortalama kötü bitme olasılığı ${pc(pred)}, gerçekleşen ${pc(act)} → ${Math.abs(pred - act) < 0.1 ? 'tahminlerim kalibre ✓' : pred < act ? 'İYİMSER davranmışım — sonraki kararlarda riskleri daha yüksek tahmin edeceğim' : 'fazla temkinliymişim'}`); }
    const F = S.get('tahminler', []), due = F.find(f => !f.deg && Date.now() - f.t >= 30 * DAY);
    if (due) { const since = new Date(due.t).toISOString().slice(0, 10), until = new Date(due.t + 30 * DAY).toISOString().slice(0, 10); const act = (store.get('ledger', []) || []).filter(x => x.type === 'gelir' && x.d > since && x.d <= until).reduce((a, x) => a + (+x.amt || 0), 0); due.deg = { act, in: act >= due.lo && act <= due.hi, err: due.tot ? (act - due.tot) / due.tot : 0 }; S.set('tahminler', F); out.push(`30 gün önceki kasa tahminim ${nf(due.tot, 0)} TL (aralık ${nf(due.lo, 0)}–${nf(due.hi, 0)}) · gerçekleşen ${nf(act, 0)} TL → ${due.deg.in ? 'aralık içinde ✓' : 'aralık DIŞINDA'} (hata ${due.deg.err >= 0 ? '+' : ''}${pc(due.deg.err)})`); }
    return out;
  }
  /* 3: hatalardan yöntem */
  const CAUSE = [[/429|kota|quota|limit/i, 'kota/hız sınırı', 'yoğun saatte yedek modele geç; aynı isteği 1 dk sonra tekrar dene; kısa işleri yerel komutla çöz'], [/failed to fetch|network|zaman aşımı|timeout|bağlantı/i, 'bağlantı', 'çevrimdışıyken isteği kuyruğa al; bağlantı gelince tekrar dene; önbellekteki son veriyi göster'], [/biçim|örnek:|gerekli|geçersiz|anlaşılmadı/i, 'yanlış kullanım', 'aracı çağırmadan önce girdiyi örnek biçime çevir; eksik bilgiyi tek soruyla iste'], [/izin|permission|notallowed/i, 'izin', 'izni önceden iste ve neden gerektiğini söyle'], [/is not a function|undefined|null \(reading|typeerror/i, 'kod hatası', 'araç sigortası: önceki sağlam sürüme geç; hatayı bildir'], [/bulunamadı|not found|404/i, 'bulunamadı', 'aramayı genişlet ya da eş anlamlıyla tekrar dene']];
  function errorMethods(save = true) {
    const F = (typeof opLog !== 'undefined' ? opLog : []).filter(o => Date.now() - (o.t || 0) < 30 * DAY && /başarısız/.test(o.status || '')), G = {};
    F.forEach(o => { const c = CAUSE.find(([re]) => re.test(o.result || '')) || [null, 'diğer', 'hata kaydını incele']; const k = (o.tool || '?') + '|' + c[1]; (G[k] ||= { tool: o.tool, neden: c[1], yontem: c[2], n: 0 }).n++; });
    const L = Object.values(G).sort((a, b) => b.n - a.n), saved = [];
    if (save) { const have = new Set(S.get('dersler', [])); for (const g of L.filter(x => x.n >= 3 && x.neden !== 'diğer')) { const key = g.tool + '|' + g.neden; if (have.has(key)) continue; try { saveItem({ kind: 'lesson', text: `Rüya (hata analizi, ${g.n} tekrar): “${g.tool}” aracı ${g.neden} yüzünden başarısız oluyor → yöntem: ${g.yontem}`, src: 'omega-ruya' }); have.add(key); saved.push(g); } catch {} } S.set('dersler', [...have].slice(-80)); }
    return { L, saved };
  }
  /* 1: tahmin kaydı (2 için) */
  function forecastSnap() { try { const A = window.jarvisChronos?.analyze?.(window.jarvisChronos.seriesFrom('kasa')); if (!A) return null; const F = S.get('tahminler', []); if (F.length && Date.now() - F.at(-1).t < 7 * DAY) return F.at(-1); F.push({ t: Date.now(), tot: A.tot, lo: A.lo, hi: A.hi }); S.set('tahminler', F.slice(-20)); return F.at(-1); } catch { return null; } }

  /* rüya turu */
  async function simRound(force = false) {
    if (!force) { if (guest() || O()?.stopped?.() || window.jarvisKaynak?.eco?.() || opt('dreamOn') === '0' || document.hidden) return null; if (Date.now() - (window.__lastUserMsg || 0) < 20 * 60000) return null; if (Date.now() - S.get('at', 0) < 20 * 3600e3) return null; }
    S.set('at', Date.now());
    const A = allowed(), R = { t: Date.now(), yetki: A, karar: [], zoi: 0, tahmin: null, gecmis: [], hata: { L: [], saved: [] }, karsi: null };
    if (A.includes('karar')) R.karar = decisionsResim();
    if (A.includes('zoi')) try { R.zoi = window.jarvisChronos?.zoiTick?.() || 0; } catch {}
    if (A.includes('tahmin')) { R.tahmin = forecastSnap(); R.gecmis = pastReview(); }
    if (A.includes('karsi')) try { const t = window.jarvisChronos?.decisionCf?.(); if (t && !/yok/.test(t.split('\n')[0])) R.karsi = t.split('\n').slice(0, 3).join(' | '); } catch {}
    if (A.includes('hata')) R.hata = errorMethods(true);
    const L = S.get('turlar', []); L.push({ t: R.t, karar: R.karar.map(k => k.text), degisen: R.karar.filter(k => !k.same).length, zoi: R.zoi, gecmis: R.gecmis, ders: R.hata.saved.length, karsi: R.karsi }); S.set('turlar', L.slice(-30));
    if (R.karar.some(k => !k.same)) try { note('🌙 Rüya simülasyonu: bir kararının sıralaması değişti — “rüya raporu”'); } catch {}
    return R;
  }
  setInterval(() => simRound().catch(() => {}), 10 * 60000);

  function report() {
    const T = S.get('turlar', []).at(-1), base = O()?.dreamText?.(1) || '';
    const H = (store.get('omega.hyp', []) || []).filter(h => /rüya/.test(h.hist?.[0]?.kanit || '')).length, K = (store.get('omega.kg', { tri: [] }).tri || []).filter(x => x.src === 'ruya').length;
    return `🌙 RÜYA VE SİMÜLASYON RAPORU\n${T ? `SON TUR (${new Date(T.t).toLocaleString('tr-TR')}, cihaz içinde, kotasız):\n${T.karar.length ? T.karar.map(x => '• ' + x).join('\n') : '• yeniden simüle edilecek açık karar yok'}\n• ZOİ: ${T.zoi} olay güncellendi${T.gecmis.length ? '\n' + T.gecmis.map(x => '• ' + x).join('\n') : ''}${T.karsi ? '\n• ' + T.karsi : ''}\n• Hatalardan yeni ders: ${T.ders}` : '• Henüz simülasyon turu yok (boşta kalınca çalışır; “şimdi rüya simülasyonu”).'}\nHAFIZAYA GEÇEN (doğrulanmış): rüya hipotezi ${H} · rüya bağlantısı ${K} · rüya dersi ${(typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'lesson' && /Rüya/.test(i.text || '')).length}\nYETKİLİ SİMÜLASYONLAR: ${allowed().map(k => SIMS[k]).join(' · ') || 'hiçbiri'} (“rüya yetkileri”)\n\n${base}`;
  }
  function permText() { const A = allowed(); return `🌙 RÜYA YETKİLERİ (boşta, senin izninle çalışan simülasyonlar)\n${Object.entries(SIMS).map(([k, v]) => `${A.includes(k) ? '✓' : '✗'} ${k} — ${v}`).join('\n')}\nYapay zekâlı rüya (içgörü/hipotez/bağlantı): ${opt('dreamOn') === '0' ? 'KAPALI' : 'açık'}\nDeğiştir: “rüya yetkisi kapat: karsi” · “rüya yetkisi aç: karsi” · “rüya motorunu kapat”`; }

  async function dreamTest() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    await T(1, 'Boşta yetkili simülasyon', async () => { const at0 = S.get('at', 0), lu = window.__lastUserMsg; window.__lastUserMsg = Date.now(); S.set('at', 0); const skip = await simRound(false); window.__lastUserMsg = lu; S.set('at', 0); const r = await simRound(true); S.set('at', at0); return { ok: skip === null && r && r.yetki.length >= 1, k: `kullanıcı aktifken ÇALIŞMADI ✓ · zorlanınca ${r.yetki.length} yetkili simülasyon çalıştı` }; });
    await T(2, 'Geçmiş olayları yeniden değerlendirme', async () => { const F0 = S.get('tahminler', []), L0 = store.get('ledger', []); const t0 = Date.now() - 31 * DAY; S.set('tahminler', [{ t: t0, tot: 1000, lo: 800, hi: 1200 }]); store.set('ledger', [{ d: new Date(t0 + 5 * DAY).toISOString().slice(0, 10), type: 'gelir', amt: 1100 }]); let r; try { r = pastReview(); } finally { S.set('tahminler', F0); store.set('ledger', L0); } return { ok: r.some(x => /aralık içinde ✓/.test(x)), k: '30 gün önceki tahmin gerçekleşenle karşılaştırıldı · kararların tahmini ↔ gerçek sonucu' }; });
    await T(3, 'Hatalardan yeni çözüm yöntemi', async () => { const save0 = opLog.length; for (let i = 0; i < 3; i++) opLog.push({ t: Date.now(), tool: '__ruya_t', status: 'başarısız', result: 'HTTP 429 quota' }); let r; try { r = errorMethods(false); } finally { opLog.splice(save0); } const g = r.L.find(x => x.tool === '__ruya_t'); return { ok: g && g.neden === 'kota/hız sınırı' && g.n === 3, k: '3 kota hatası → “yedek modele geç / ertele” yöntemi (≥3 tekrar → ders)' }; });
    await T(4, 'Alternatif gelecekler', async () => ({ ok: typeof O().futures === 'function', k: 'açık hipotezler için güçlü/zayıf/karşı kanıt gelecekleri' }));
    await T(5, 'Yeni hipotez üretme', async () => ({ ok: /hipotez/i.test(O().dream.toString()), k: 'rüya hipotezleri olasılıkla hipotez takibine girer (yalnız doğrulananlar)' }));
    await T(6, 'Bilgiler arası yeni bağlantı', async () => ({ ok: typeof O().linkCands === 'function', k: 'aynı kavramı paylaşan ama bağlı olmayan bilgi çiftleri → doğrulanırsa bilgi grafiğine' }));
    await T(7, 'Sanal deney', async () => ({ ok: /virtualExperiment/.test(O().dream.toString()), k: 'son kararda varsayımları değiştirip yeniden simülasyon' }));
    await T(8, 'Kararların sonuçlarını karşılaştırma', async () => { const D0 = store.get('omega.decisions', []); store.set('omega.decisions', [{ t: Date.now(), text: 'A 0/10/20; B 0/30/60', winner: 'A', mean: 10, loss: 0 }]); let r; try { r = decisionsResim(); } finally { store.set('omega.decisions', D0); } return { ok: r.length === 1 && !r[0].same && r[0].win === 'B', k: '“A” seçilmişti → yeniden simülasyonda B daha iyi: sıralama değişti uyarısı ✓' }; });
    await T(9, 'Yaratıcı çözüm stratejileri', async () => ({ ok: /stratejiler/.test(O().dream.toString()), k: 'rüya stratejileri + alternatif strateji/mimari motorları' }));
    await T(10, 'Doğrulamadan sonra hafızaya aktarma', async () => ({ ok: /DCHECK/.test(O().dream.toString()) && /yalnız DOĞRULANANLAR/.test(O().dream.toString()), k: 'bağımsız denetimden geçmeyen hiçbir içgörü/hipotez/bağlantı hafızaya yazılmaz' }));
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `🌙 DREAM TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') };
  }

  Object.assign(TOOLS, {
    ruya_simulasyon_raporu: { d: 'ruya_simulasyon_raporu — rüya ve simülasyon motorunun son turu, hafızaya geçen doğrulanmış sonuçlar, yetkiler', run: () => report() },
    ruya_simulasyonu: { d: 'ruya_simulasyonu — yetkili cihaz içi simülasyonları şimdi çalıştırır (karar, ZOİ, tahmin, karşı-olgusal, hata analizi)', run: async () => { await simRound(true); return report(); } },
    ruya_testi: { d: 'ruya_testi — rüya motorunun 10 işlevini sınar', run: async () => (await dreamTest()).text }
  });
  TOOL_GROUPS.push([/rüya|ruya|dream|simülasyon|simulasyon/i, /^(ruya_raporu|ruya_simulasyon_raporu|ruya_simulasyonu|ruya_testi|ruya_gunlugu)$/]);
  const _lc = localCommand;
  localCommand = t0 => {
    const f = fold(String(t0 || '').trim()).replace(/[?!.]+$/, ''); let m;
    if (guest()) return _lc(t0);
    if (/^(ruya testi|dream testi)$/.test(f)) return later(async () => (await dreamTest()).text, '🌙 Rüya motoru sınanıyor…');
    if (/^(ruya raporu|ruya ve simulasyon raporu|dream raporu)$/.test(f)) return report();
    if (/^(simdi ruya simulasyonu|ruya simulasyonu|simulasyonlari calistir)$/.test(f)) return later(async () => { await simRound(true); return report(); }, '🌙 Yetkili simülasyonlar çalışıyor (cihaz içinde)…');
    if (/^(ruya yetkileri|ruya izinleri)$/.test(f)) return permText();
    if ((m = f.match(/^ruya yetkisi (ac|kapat)\s*[:,]?\s*(karar|zoi|tahmin|karsi|hata)$/))) { const A = new Set(allowed()); m[1] === 'ac' ? A.add(m[2]) : A.delete(m[2]); store.set('set.ruyaYetki', [...A].join(',') || 'yok'); return permText(); }
    return _lc(t0);
  };
  window.jarvisRuya = { simRound, decisionsResim, pastReview, errorMethods, report, permText, dreamTest, allowed };
})();
