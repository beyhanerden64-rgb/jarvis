'use strict';
/* SATÜRN 45.9 — KOMUTA MERKEZİ: 20 yetenek komutu + Einstein / Tesla / Omega modları (sesli ve elle; kritik işlemde onay sende)
 *  Her komut “Jarvis, …” diye ya da düz söylenebilir; “bu/şu” → ön ekrandaki sayfa/video, son cevabın, son mesajın.
 *  1 tersine analiz → mucit · 2 zekâyı yoğunlaştır → orkestra (en güçlü modeller + uzman ajanlar) · 3 prototip → canlı ekran (elle kontrol)
 *  4 karar simülasyonu → Monte Carlo + olasılık haritası · 5 site → İŞLEM MERKEZİ (bölümler, sitede arama, değişiklik bekçisi, özet)
 *  6 algoritma → algoritma mucidi · 7 TEK TUŞ (son işlem zinciri → tek dokunuş) · 8 kendine karşı düşün (bağımsız zekâ denetimi)
 *  9 görünmeyen bağlantılar · 10 teknolojileri birleştir · 11 darboğazlar · 12 PARALEL yürütme + birleştirme · 13 canlı KONTROL PANELİ
 * 14-15 OLAY/SENSÖR KURALLARI (koşul gerçekleşince hareket; riskli eylem onaysız yapılmaz) · 16 EN VERİMLİ ROTA (zaman/maliyet/doğruluk)
 * 17 DİJİTAL İKİZ (gerçek sistemin bellek kopyasında dene, dokunma) · 18 kalıcı modül · 19 VARSAYIM ÇÜRÜTME · 20 ÇALIŞMA ORTAMI */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('komuta.' + k, d ?? null), set: (k, v) => store.set('komuta.' + k, v) };
  const short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const O = () => window.jarvisOmega, M = () => window.jarvisMedya;
  const J = async (sys, user, o = {}) => O().jsonOf(await O().llm(sys, user, { alt: true, ...o })) || {};
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) { const b = bubble('ai', typeof t === 'string' ? t : t.text); if (t.links?.length) addLinks(b.el, t.links); if (t.buttons?.length) b.el.append(el('div', { class: 'tool' }, ...t.buttons.map(([l, fn2]) => el('button', { type: 'button', class: 'btn', onclick: e => { e.target.closest('.tool').remove(); fn2(); } }, l)))); try { answerTools(b.el, typeof t === 'string' ? t : t.text); } catch {} } } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const RISKY = /gönder|gonder|mesaj|whatsapp|telegram|e-?posta|sil|temizle|öde|ode|para|satın|satin|havale|yayınla|yayinla|paylaş|paylas|kapat|yeniden başlat|format|şifre|sifre|kur\b|yükle|yukle|yetki|otonomi|kaldır|kaldir|boşalt|bosalt|iptal|sıfırla|sifirla/i; /* 55.1 */
  const NOW = () => Date.now();

  /* ================= BAĞLAM: “bu / şu” ================= */
  function lastAi(minLen = 80) { const B = [...document.querySelectorAll('#feed .msg.ai')].map(b => (b.querySelector('span:not(.who)') || b).textContent.trim()).filter(t => t.length >= minLen && !/…$/.test(t) && !/^[⚠🎛]/u.test(t)); return B.at(-1) || ''; }
  function lastUser(skip = 1) { const B = [...document.querySelectorAll('#feed .msg.me')].map(b => (b.querySelector('span:not(.who)') || b).textContent.trim()); const L = B.slice(0, B.length - skip).filter(t => !META.test(fold(t).replace(/^(jarvis|saturn|ayse)[, ]+/, '')) && !CMDS.some(([, c]) => fold(t).startsWith(fold(c)))); return L.at(-1) || ''; } /* panel düğmeleri konu sayılmaz */
  const KENDI = /^(komuta|pano|merkez)$/;
  function ctx() { const w = (M()?.W || []).filter(x => !x.closed && !KENDI.test(x.mode || '') && !x.el.classList.contains('min')).sort((a, b) => (b.z || 0) - (a.z || 0))[0] || null; return { w, sayfa: w && w.type === 'web' && w.url ? { url: w.url, ad: w.title, text: w.text || '' } : null, video: w && w.type === 'yt' ? { id: w.vid, ad: w.title } : null, cevap: lastAi(), soru: lastUser() }; }
  function target(arg) { if (arg && arg.trim().length > 2) return arg.trim(); const c = ctx(); if (c.sayfa) return `${c.sayfa.ad} (${c.sayfa.url})`; if (c.video) return `YouTube videosu: ${c.video.ad}`; if (c.soru && !/^jarvis/i.test(c.soru)) return c.soru; return ''; }
  const need = (t, what) => { if (!t) throw Error(`Neyi? “${what}: …” diye söyle ya da önce ilgili sayfayı/konuyu aç.`); return t; };
  const run = cmd => { const r = localCommand(cmd); return typeof r === 'string' ? r : r == null ? (setTimeout(() => typedTurn(cmd, false), 30), '…') : String(r); };

  /* ================= 5: SİTE → İŞLEM MERKEZİ ================= */
  let hubSeq=0;
  async function siteHub(urlArg) {
    const ticket=++hubSeq;
    const c = ctx(); let url = (urlArg && (/^https?:/.test(urlArg) ? urlArg : window.jarvisPlatform?.siteOf?.(urlArg))) || c.sayfa?.url;
    if (!url && urlArg) url = (await M().resolve(urlArg)).url; if (!url) throw Error('Hangi site? Önce siteyi aç (“sahibinden.com aç”) ya da “işlem merkezi: site adı” de.');
    const host = new URL(url).hostname.replace(/^www\./, '');
    let html = ''; try { const r = await withTimeout(fetch('https://r.jina.ai/' + url, { headers: { 'X-Return-Format': 'html' } }), 15000); html = r.ok ? await r.text() : ''; } catch {}
    if(ticket!==hubSeq || guest() || window.SaturnCore?.restricted?.()) return 'Önceki pencere isteği iptal edildi.';
    const doc = new DOMParser().parseFromString(html || '<html></html>', 'text/html');
    const forms = [...doc.querySelectorAll('form')].filter(f => !/post/i.test(f.getAttribute('method') || 'get')).map(f => { const inp = [...f.querySelectorAll('input[name]')].filter(i => !/hidden|submit|checkbox|radio|password/.test(i.type)); let act; try { act = new URL(f.getAttribute('action') || url, url).href; } catch { act = url; } return inp.length ? { act, ad: inp[0].getAttribute('placeholder') || inp[0].name, name: inp[0].name, hidden: [...f.querySelectorAll('input[type=hidden][name]')].map(h => [h.name, h.value]) } : null; }).filter(Boolean).slice(0, 3);
    const seen = new Set(), nav = [...doc.querySelectorAll('nav a[href], header a[href], a[href]')].map(a => { let u; try { u = new URL(a.getAttribute('href'), url); } catch { return null; } const t = a.textContent.replace(/\s+/g, ' ').trim(); return u.hostname.replace(/^www\./, '') === host && t.length >= 2 && t.length <= 28 && !seen.has(t) && seen.add(t) ? { t, u: u.href } : null; }).filter(Boolean).slice(0, 14);
    const w = M().openWin({ type: 'web', title: '⚙ ' + host + ' — işlem merkezi' }); w.url = url; w.mode = 'merkez';
    const box = el('div', { class: 'mw-r' }), sec = (t, ...k) => el('div', { style: 'margin:10px 0' }, el('h3', {}, t), ...k);
    const btn = (l, fn) => el('button', { type: 'button', class: 'btn', style: 'margin:3px', onclick: fn }, l);
    const q = el('input', { type: 'search', placeholder: forms[0] ? `Sitede ara (${forms[0].ad})` : 'Sitede ara', style: 'width:100%;padding:10px;border-radius:10px;border:1px solid var(--line);background:#0e1a26;color:inherit;font-size:16px' });
    const doSearch = () => { const v = q.value.trim(); if (!v) return; if (forms[0]) { const u = new URL(forms[0].act); for (const [k, val] of forms[0].hidden) u.searchParams.set(k, val); u.searchParams.set(forms[0].name, v); M().readerLoad(w, u.href); } else M().resolve(`site:${host} ${v}`).then(r => M().readerLoad(w, r.url)).catch(e => note('⚠ ' + e.message)); };
    box.append(el('p', { class: 'muted' }, `${host} için izinli işlevler — hepsi bu ekrandan; giriş/ödeme gibi adımlar sitenin kendisinde ve senin onayınla.`),
      sec('🔎 Sitede ara', el('form', { onsubmit: e => { e.preventDefault(); doSearch(); } }, q)),
      sec('🧭 Bölümler', ...(nav.length ? nav.map(n => btn(n.t, () => M().readerLoad(w, n.u))) : [el('p', { class: 'muted' }, 'Bölüm bağlantıları alınamadı — ana sayfayı okuma modunda aç.')])),
      sec('⚡ İşlemler', btn('📄 Ana sayfayı oku', () => M().readerLoad(w, url)), btn('📝 Özetle', () => typedTurn('bu sayfada ne var', false)), btn('🔔 Değişince haber ver (bulut)', async () => { try { const r = await window.jarvisPlatform.addCloud(`${url} sitesi değişirse haber ver`); note(r.ok ? '☁ Site izleme kaydı yüklendi. Çalışma ve teslim doğrulanmadı.' : '☁ Bekçi bu cihazda kaydedildi (bulut için eşitleme gerekir).'); } catch (e) { note('⚠ ' + e.message); } }), btn('⭐ Yer imi', () => { const L = S.get('yerimi', []); L.push({ url, ad: host, t: NOW() }); S.set('yerimi', L.slice(-50)); note('⭐ Yer imlerine eklendi.'); }), btn('↗ Gerçek sitede aç', () => { try { window.open(url, '_blank', 'noopener'); } catch {} })));
    w.body.replaceChildren(box); w.verified = true; w.text = `${host} işlem merkezi: ${nav.map(n => n.t).join(', ')}`; w.links = nav.map(n => ({ t: n.t, u: n.u }));
    const L = S.get('merkez', []); L.push({ t: NOW(), host, bolum: nav.length, arama: forms.length }); S.set('merkez', L.slice(-30));
    return `⚙ ${host} işlem merkezine dönüştü (ön ekranda): ${nav.length} bölüm, ${forms.length ? 'sitenin kendi araması' : 'site içi arama'}, değişiklik bekçisi, özet, yer imi. Sesle: “sayfada <bölüm> bağlantısına tıkla”, “sitede ara: …”.`;
  }

  /* ================= 7: TEK TUŞ ================= */
  const META = /^(jarvis|tek tus|tek tusa|bu islemi|bunu tek|bu isi|komuta|einstein|tesla|omega|normal mod|platform testi|medya testi|kaldir|kapat|calisma alan|alternatif|islemi prova|bana zaman)/;
  function oneTap(name) {
    const H0 = HIST().filter(x => NOW() - x.t < 20 * 60e3 && !META.test(fold(x.k).replace(/^jarvis[, ]+/, '')) && !CMDS.some(([, c]) => fold(x.k).startsWith(fold(c))));
    const loc = H0.filter(x => x.l), H = loc.length >= 2 ? loc : H0, steps = [];
    for (const x of H) if (fold(steps.at(-1) || '') !== fold(x.k)) steps.push(x.k);
    if (steps.length < 2) throw Error('Tek tuşa indirecek bir zincir yok: son 20 dakikada en az 2 işlem yapmış olman gerekir (ya da “kısa yol: ad = iş1; iş2; iş3”).');
    const ad = (name || 'zincir ' + (S.get('tekTus', []).length + 1)).trim().slice(0, 25);
    const r = window.jarvisKolay.addShortcut(`${ad} = ${steps.slice(-8).join('; ')}`);
    const T = S.get('tekTus', []); T.push({ ad, steps: steps.slice(-8), t: NOW() }); S.set('tekTus', T.slice(-20));
    return { text: `⚡ TEK TUŞ hazır: “${ad}” — ${steps.slice(-8).length} adım tek dokunuşla:\n${steps.slice(-8).map((s, i) => `${i + 1}. ${s}`).join('\n')}\nSesle: “${ad}”. ${RISKY.test(steps.join(' ')) ? 'İçinde onay gerektiren adım var; o adımda yine sana sorulur.' : ''}`, buttons: [['⚡ ' + ad, () => typedTurn(ad, false)]], r };
  }

  /* ================= 8: KENDİNE KARŞI DÜŞÜN ================= */
  async function selfChallenge(arg) {
    const sol = arg || lastAi(); if (!sol) throw Error('Sorgulanacak bir çözüm/cevap yok — önce bir soru sor ya da “kendine karşı düşün: …” de.');
    const R = await J('Sen SATÜRN’ün BAĞIMSIZ DENETÇİ zekâsısın; aşağıdaki çözümü sen üretmedin. Amacın onu ÇÜRÜTMEYE çalışmak: mantık hataları, gizli varsayımlar, eksik durumlar, hesap hataları, daha iyi alternatif. Haklı olduğu yerleri de kabul et. YALNIZ JSON: {"zayifliklar":[{"sorun":"...","ciddiyet":1-5}],"dayanikli":["..."],"karsi_kanit":"...","duzeltilmis":"... (gerekirse kısa düzeltilmiş çözüm)","guven":0-100}', short(sol, 6000), { tier: 'complex', ms: 90000 });
    const Z = (R.zayifliklar || []).sort((a, b) => (b.ciddiyet || 0) - (a.ciddiyet || 0));
    const L = S.get('karsi', []); L.push({ t: NOW(), n: Z.length, guven: R.guven }); S.set('karsi', L.slice(-30));
    return `⚔ KENDİNE KARŞI DÜŞÜNME — bağımsız zekâ denetimi (çözümün güveni: %${R.guven ?? '?'})\n${Z.map(z => `✗ [${z.ciddiyet || '?'}/5] ${z.sorun}`).join('\n') || '✓ Ciddi zayıflık bulunamadı'}${(R.dayanikli || []).length ? '\n✓ Dayanıklı: ' + R.dayanikli.slice(0, 3).join(' · ') : ''}${R.karsi_kanit ? '\nKarşı kanıt/örnek: ' + R.karsi_kanit : ''}${R.duzeltilmis && Z.some(z => (z.ciddiyet || 0) >= 3) ? '\n\nDÜZELTİLMİŞ:\n' + R.duzeltilmis : ''}`;
  }

  /* ================= 12: PARALEL YÜRÜTME ================= */
  async function parallel(task) {
    need(task, 'paralelleştir');
    const P = await J('Görevi 2-5 BAĞIMSIZ (birbirini beklemeyen) alt göreve böl. Her alt görev tek başına cevaplanabilir olsun. YALNIZ JSON: {"alt":[{"ad":"kısa ad","istem":"alt görevin tam talimatı"}]}', short(task, 2500), { tier: 'quick' });
    const A = (P.alt || []).filter(x => x?.istem).slice(0, 5); if (A.length < 2) throw Error('Bu iş bağımsız parçalara bölünemedi; tek parça olarak yürütmek daha doğru.');
    const t0 = performance.now();
    const R = await Promise.allSettled(A.map(async a => { const s = performance.now(); const out = await O().llm(`Sen SATÜRN’ün “${a.ad}” uzmanısın. Yalnız kendi alt görevini yap; kısa, net, Türkçe.`, a.istem, { alt: true, tier: 'quick', ms: 70000 }); return { ad: a.ad, out: String(out || '').trim(), ms: performance.now() - s }; }));
    const wall = performance.now() - t0, ok = R.filter(r => r.status === 'fulfilled').map(r => r.value), seq = ok.reduce((s, x) => s + x.ms, 0);
    const merged = await O().llm('Sen SATÜRN’ün BİRLEŞTİRİCİSİsin. Paralel çalışan uzmanların sonuçlarını tek, tutarlı, tekrarsız bir cevapta birleştir; çelişki varsa belirt.', `ANA GÖREV: ${task}\n\n${ok.map(x => `## ${x.ad}\n${short(x.out, 2500)}`).join('\n\n')}`, { alt: true, tier: 'default', ms: 90000 });
    const L = S.get('paralel', []); L.push({ t: NOW(), n: A.length, ok: ok.length, wall: Math.round(wall), seq: Math.round(seq) }); S.set('paralel', L.slice(-30));
    return `⚡ PARALEL YÜRÜTME — ${A.length} alt görev aynı anda (${ok.length} başarılı)\n${A.map(a => { const x = ok.find(y => y.ad === a.ad); return `${x ? '✓' : '✗'} ${a.ad}${x ? ` (${(x.ms / 1000).toFixed(1)} sn)` : ''}`; }).join('\n')}\nToplam ${(wall / 1000).toFixed(1)} sn — sırayla yapılsaydı ~${(seq / 1000).toFixed(1)} sn (${seq > wall ? Math.round(seq / wall * 10) / 10 + ' kat hızlı' : 'aynı'})\n\nBİRLEŞİK SONUÇ:\n${String(merged || '').trim()}`;
  }

  /* ================= 13: CANLI KONTROL PANELİ ================= */
  function dashboard() {
    const ex = M().W.find(w => !w.closed && w.mode === 'pano'); if (ex) { M().minimize(ex, false); M().focus(ex); return '🎛 Kontrol paneli zaten açık.'; }
    const w = M().openWin({ type: 'web', title: '🎛 SATÜRN kontrol paneli' }); w.mode = 'pano'; w.url = '';
    const grid = el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px;padding:12px' });
    const cevap = el('div', { class: 'ksSor', style: 'padding:0 12px' });
    const tile = (ad, val, cmd, alt = '') => el('button', { type: 'button', style: 'text-align:left;padding:12px;border-radius:12px;border:1px solid var(--line);background:#0e1a26;color:inherit;min-height:84px;cursor:pointer', onclick: () => { if (cmd) burada(w, cevap, ad, cmd); } }, el('div', { class: 'muted', style: 'font-size:12px' }, ad), el('div', { style: 'font:600 20px var(--f-display,system-ui);margin-top:4px' }, String(val)), alt && el('div', { class: 'muted', style: 'font-size:12px;margin-top:4px' }, alt));
    const draw = () => {
      if (w.closed) return clearInterval(w.tick2);
      const tasks = (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'task' && !i.done), due = tasks.filter(i => i.due && dueInstant(i.due).getTime() - NOW() < 864e5), wins = M().W.filter(x => !x.closed).length - 1;
      const algi = store.get('egemen.algi', null), rules = S.get('kurallar', []).filter(r => r.acik !== false), cloud = store.get('platform.bulut', []) || [], q = store.get('medya.kuyruk', []) || [], errs = (window.jarvisGuardian?.errors?.() || []).filter(e => NOW() - e.last < 864e5);
      const mode = S.get('mod', '') || 'normal';
      grid.replaceChildren(tile('Açık görev', tasks.length, 'ajanda', tasks.length ? '' : 'Görev kaydın yok'), tile('24 saat içinde', due.length, 'zaman çizelgesi bugün', due.length ? '' : 'Yaklaşan iş yok'), tile('Ön ekran penceresi', wins, 'pencereler', wins ? '' : 'Başka pencere açık değil'), tile('Medya sırası', q.length, 'sıradakiler', q.length ? '' : 'Sıra boş'), tile('Olay/sensör kuralı', rules.length, 'kurallarım', rules.length ? '' : 'Kural kurmadın'), tile('Bulut görevi (7/24)', cloud.length, 'bulut görevleri', cloud.length ? '' : 'Bulut görevi eklemedin'), tile('Ortak algı', algi ? (algi.sonuc || [])[0] || 'olağan' : '—', 'duyusal ağ'), tile('Hata (24 sa)', errs.length, 'güvenli tarama', errs.length ? '' : 'Hata yok, sorun değil'), tile('Zekâ modu', mode, 'komuta merkezi'), tile('Bağlantı', navigator.onLine === false ? 'ÇEVRİMDIŞI' : 'çevrimiçi', 'bağlantı durumu'), tile('Saat', new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }), null));
    };
    draw(); w.tick2 = setInterval(draw, 2000); w.body.replaceChildren(cevap, grid); w.verified = true; w.text = 'SATÜRN kontrol paneli';
    return '🎛 Canlı kontrol paneli ön ekranda — kutular 2 sn’de bir güncellenir, dokununca ilgili işi açar.';
  }

  /* ================= 14-15: OLAY / SENSÖR KURALLARI ================= */
  function parseRule(t) {
    const f = fold(t).replace(/^jarvis[, ]+/, ''); let m, kosul = null;
    const body = f.replace(/^(olay kurali|sensor kurali|kural)\s*:\s*/, '').replace(/^(eger|sayet|ne zaman)\s+/, '');
    const split = body.match(/^(.+?)\s+(?:ise|olursa|olunca|dusunce|duserse|gelirse|gelince|acilirsa|acilinca|kapanirsa|kapaninca|koparsa|kopunca|gecerse|asarsa|takilirsa|takilinca|cikarsa|algilanirsa|algilaninca)\s*,?\s*(.+)$/);
    if (!split) return null;
    const c = f.slice(0, f.indexOf(split[2])), act = String(t).slice(String(t).length - split[2].length).trim().replace(/^[,\s]+/, '');
    if ((m = c.match(/pil\D*(\d{1,3})/))) kosul = { tip: 'pil', op: /ustune|uzerine|gecerse|asarsa|fazla/.test(c) ? '>' : '<', deger: +m[1] };
    else if (/sarj(a)? (takil|bagla)/.test(c)) kosul = { tip: 'sarj', deger: true };
    else if (/sarj(dan)? (cik|cekil)/.test(c)) kosul = { tip: 'sarj', deger: false };
    else if (/internet (kop|git)|cevrimdisi/.test(c)) kosul = { tip: 'ag', deger: false };
    else if (/internet (gel|don)|cevrimici/.test(c)) kosul = { tip: 'ag', deger: true };
    else if (/(yeni )?(whatsapp )?mesaj gel/.test(c)) kosul = { tip: 'mesaj', kelime: (c.match(/icinde ([a-z0-9]+) gec/) || [])[1] || '' };
    else if ((m = c.match(/([a-z_ ]{3,30}?) (acilirsa|acilinca|kapanirsa|kapaninca|algilanirsa|algilaninca)/))) kosul = { tip: 'ev', ad: m[1].replace(/\b(eger|sayet|sensoru|sensor|kontagi|kapisi)\b/g, ' ').trim().replace(/\s+/g, '_') || m[1].trim(), deger: /kapan/.test(m[2]) ? 'off' : 'on' };
    else if ((m = c.match(/(sicaklik|nem)\D*(\d{1,3})/))) kosul = { tip: 'ev_sayi', ad: m[1], op: /altina|dusu/.test(c) ? '<' : '>', deger: +m[2] };
    else if (/hareket/.test(c)) kosul = { tip: 'hareket' };
    let eylem = act; if (kosul?.tip === 'mesaj') { const mm = eylem.match(/^i[çc]inde\s+(\S+)\s+ge[çc]erse\s*,?\s*(.+)$/i); if (mm) { kosul.kelime = fold(mm[1]); eylem = mm[2]; } }
    if (!kosul || !eylem) return null;
    return { id: Math.random().toString(36).slice(2, 8), metin: short(t, 140), kosul, eylem: short(eylem, 200), onayli: RISKY.test(eylem) || RISKY.test(String(eylem).toLocaleLowerCase('tr-TR')), acik: true, t: NOW(), son: null, n: 0 };
  }
  const pilYok = r => /^(pil|sarj)$/.test(r?.kosul?.tip || '') && !navigator.getBattery ? '🔋 Bu kuralı kuramam: iPhone (Safari) pil ve şarj bilgisini web uygulamalarına vermiyor, kural hiç tetiklenmezdi. Aynısı iPhone’da: Kestirmeler → Otomasyon → “Pil Düzeyi”. İnternet, yeni mesaj ve akıllı ev koşulları burada çalışır: “internet koparsa egemen modu aç”.' : '';
  let lastState = {}, batt = null;
  try { navigator.getBattery?.().then(b => { batt = b; }).catch(() => {}); } catch {}
  async function state() {
    const st = { ag: navigator.onLine !== false, mesaj: (store.get('k2wa', []) || []).length, ts: NOW() };
    if (batt) { st.pil = Math.round(batt.level * 100); st.sarj = !!batt.charging; }
    const R = S.get('kurallar', []);
    if (R.some(r => r.acik !== false && /^ev|hareket/.test(r.kosul.tip)) && window.jarvisEgemen) { try { const Rg = await window.jarvisEgemen.registry(), rd = await window.jarvisEgemen.readAll(Rg); st.ev = Object.fromEntries((rd.ev || []).map(e => [e.id, e.durum])); if (rd.hareket) st.hareket = rd.hareket.oynama > 1.5; } catch {} }
    return st;
  }
  function holds(k, s, prev) {
    switch (k.tip) {
      case 'pil': return s.pil != null && (k.op === '<' ? s.pil < k.deger : s.pil > k.deger);
      case 'sarj': return s.sarj === k.deger;
      case 'ag': return s.ag === k.deger;
      case 'mesaj': { if (prev?.mesaj == null || s.mesaj <= prev.mesaj) return false; if (!k.kelime) return true; const L = (store.get('k2wa', []) || []).slice(prev.mesaj); return L.some(m => fold(m.metin || '').includes(k.kelime)); }
      case 'ev': { const e = Object.entries(s.ev || {}).find(([id]) => fold(id).includes(k.ad)); return !!e && e[1] === k.deger; }
      case 'ev_sayi': { const e = Object.entries(s.ev || {}).find(([id]) => fold(id).includes(k.ad === 'sicaklik' ? 'temp' : 'humid') || fold(id).includes(k.ad)); return !!e && (k.op === '<' ? +e[1] < k.deger : +e[1] > k.deger); }
      case 'hareket': return !!s.hareket;
    }
    return false;
  }
  async function evalRules(sim = null, dry = false) {
    const R = S.get('kurallar', []); if (!R.length || guest()) return [];
    const s = sim || await state(), prev = lastState, fired = [];
    for (const r of R) {
      if (r.acik === false) continue;
      const now = holds(r.kosul, s, prev), was = r.kosul.tip === 'mesaj' ? false : !!r.durum;
      r.durum = now;
      if (now && !was) { r.n++; r.son = NOW(); fired.push(r);
        if (dry) continue;
        if (r.onayli) { const b = bubble('ai', `⚡ Kural tetiklendi: “${r.metin}”\nEylem onay gerektiriyor: “${r.eylem}”`); b.el.append(el('div', { class: 'tool' }, el('button', { type: 'button', class: 'btn', onclick: e => { e.target.parentElement.remove(); typedTurn(r.eylem, false); } }, '✓ Çalıştır'), el('button', { type: 'button', class: 'btn ghost', onclick: e => e.target.parentElement.remove() }, 'Vazgeç'))); try { window.jarvisPushPhone?.(`⚡ Kural: ${short(r.metin, 80)} — onayın bekleniyor`, { title: 'SATÜRN', user: true }); } catch {} }
        else { try { note(`⚡ Kural tetiklendi: ${short(r.metin, 80)}`); } catch {} setTimeout(() => { try { const x = window.jarvisYerelCoz ? window.jarvisYerelCoz(r.eylem).local : localCommand(r.eylem); if (x == null || x === '') typedTurn(r.eylem, false); else bubble('ai', `⚡ (kural) ${typeof x === 'string' ? x : ''}`); } catch {} }, 50); }
      }
    }
    S.set('kurallar', R); lastState = s;
    const L = S.get('tetik', []); for (const r of fired) L.push({ t: NOW(), id: r.id, metin: r.metin }); if (fired.length) S.set('tetik', L.slice(-50));
    return fired;
  }
  setInterval(() => { if (!document.hidden || S.get('kurallar', []).some(r => r.kosul.tip === 'mesaj')) evalRules().catch(() => {}); }, 30000);
  addEventListener('online', () => evalRules().catch(() => {})); addEventListener('offline', () => evalRules().catch(() => {}));
  const rulesText = () => { const R = S.get('kurallar', []); return R.length ? '⚡ OLAY / SENSÖR KURALLARI\n' + R.map((r, i) => `${i + 1}. ${r.acik === false ? '○' : '●'} ${r.metin}${r.onayli ? ' (eylem onaylı)' : ''} · ${r.n} kez${r.son ? ', son ' + new Date(r.son).toLocaleString('tr-TR') : ''}`).join('\n') + '\nKapat: “kuralı kapat: 1” · sil: “kuralı sil: 1”. Piyasa koşulları (dolar/altın/btc) için: “eğer dolar 45’i geçerse …” (canlı kurallar).' : 'Kural yok. Örnek: “eğer pil %20’nin altına düşerse tasarruf moduna geç”, “internet koparsa egemen modu aç”, “yeni mesaj gelirse içinde acil geçerse beni uyar”, “kapı sensörü açılırsa telefona bildir”.'; };

  /* ================= 16: EN VERİMLİ ROTA ================= */
  function routes(task, pri = {}) {
    const f = fold(task), cx = (() => { try { return window.jarvisNesil.complexity(task)?.puan ?? 0.5; } catch { return Math.min(1, task.length / 300); } })();
    const web = /guncel|bugun|fiyat|kur|haber|son durum|kac tl|hava|deprem|skor/.test(f), sci = /kanit|makale|bilimsel|klinik|calisma|meta|ilac/.test(f), tool0 = window.jarvisRefleks?.route?.(task), tool = tool0 && (tool0.conf ?? 0) >= 4 && !(web && !/doviz|kur|kripto|altin|hava|haber|borsa|piyasa|deprem|namaz/.test(tool0.tool)) ? tool0 : null;
    const nano = store.get('egemen.nano', '') === 'available';
    const C = [
      tool && { ad: `Yerel araç (${tool.tool})`, sn: 0.5, maliyet: 0, dogru: 0.9, not: 'kotasız, anında' },
      { ad: 'Hızlı model', sn: 3, maliyet: 1, dogru: web ? 0.3 : sci ? 0.5 : 0.72 - cx * 0.2 },
      { ad: 'Güçlü model', sn: 12, maliyet: 4, dogru: web ? 0.4 : sci ? 0.65 : 0.86 - cx * 0.08 },
      { ad: 'Web araştırması + doğrulama', sn: 35, maliyet: 6, dogru: web || sci ? 0.93 : 0.75 },
      { ad: 'Çoklu ajan (orkestra)', sn: 60, maliyet: 10, dogru: 0.88 + cx * 0.05 },
      nano && { ad: 'Cihaz içi model', sn: 6, maliyet: 0, dogru: 0.55 }
    ].filter(Boolean);
    const w = { t: pri.t ?? 1, c: pri.c ?? 1, a: pri.a ?? (web || sci ? 3 : 1.5) }, maxT = Math.max(...C.map(x => x.sn)), maxC = Math.max(...C.map(x => x.maliyet)) || 1;
    for (const x of C) x.puan = Math.round(100 * (w.a * x.dogru + w.t * (1 - x.sn / maxT) + w.c * (1 - x.maliyet / maxC)) / (w.a + w.t + w.c));
    return { C: C.sort((a, b) => b.puan - a.puan), cx, web, sci };
  }
  function routeText(task) {
    const f = fold(task), pri = { t: /hizli|acil|hemen/.test(f) ? 2.5 : 1, c: /ucuz|kotasiz|bedava|maliyet/.test(f) ? 2.5 : 1, a: /dogru|kesin|guvenilir|onemli/.test(f) ? 3 : undefined };
    const R = routes(task, pri), best = R.C[0];
    S.set('sonRota', { task, best: best.ad, t: NOW() });
    return { text: `🧭 EN VERİMLİ İŞLEM ROTASI — “${short(task, 70)}” (karmaşıklık ${Math.round(R.cx * 100)}/100${R.web ? ', güncel veri gerekir' : ''})\n${R.C.map((x, i) => `${i ? '•' : '★'} ${x.ad}: ~${x.sn} sn · maliyet ${x.maliyet} · doğruluk %${Math.round(x.dogru * 100)} → puan ${x.puan}${x.not ? ' (' + x.not + ')' : ''}`).join('\n')}\nÖNERİLEN: ${best.ad}. Ağırlıklar: zaman ×${pri.t}, maliyet ×${pri.c}, doğruluk ×${pri.a ?? (R.web || R.sci ? 3 : 1.5)} (cümlende “hızlı/ucuz/kesin” dersen değişir).`, buttons: [[`▶ ${best.ad} ile yap`, () => { const a = best.ad; typedTurn(/orkestra/.test(a) ? 'orkestra: ' + task : /Web/.test(a) ? 'araştır ve anlat: ' + task : task, false); }]] };
  }

  /* ================= 17: DİJİTAL İKİZ (gerçek sisteme dokunmadan dene) ================= */
  async function twinTest(cmd) {
    need(cmd, 'ikizde dene');
    const ifr = el('iframe', { src: 'index.html?ikiz=1', title: 'Satürn dijital ikizi', style: 'position:fixed;left:-9999px;top:0;width:900px;height:700px;opacity:0;pointer-events:none', 'aria-hidden': 'true' });
    document.body.append(ifr);
    const t0 = performance.now(), gercek0 = { ...localStorage }; /* 55.8: karşılaştırma gerçek ilk hâlle yapılır (önceden değer kendisiyle kıyaslanıyordu) */
    try {
      await new Promise((res, rej) => { const st = Date.now(); const chk = () => { try { const W2 = ifr.contentWindow; if (W2?.__IKIZ && typeof W2.localCommand === 'function' && W2.document.getElementById('feed') && W2.jarvisTarama && W2.jarvisGundelik?.etkinlik && W2.jarvisMerkez && W2.document.readyState !== 'loading') return res(); } catch {} if (Date.now() - st > 60000) return rej(Error('İkiz zamanında açılamadı')); setTimeout(chk, 300); }; chk(); });
      const W2 = ifr.contentWindow, errs = []; W2.addEventListener('error', e => errs.push(e.message));
      // Tarama modülü takvimden önce yüklenir. Tam yönlendirici hazır olmadan komut verme.
      const before = W2.jarvisTarama.safeScan();
      const key = k => 'jarvisapp.' + k, read = k => W2.localStorage.getItem(key(k));
      const old = { items: read('items'), ledger: read('ledger') };
      const feed = () => [...W2.document.querySelectorAll('#feed .msg.ai')];
      const prior = new Set(feed());
      let out;
      try { out = W2.localCommand(cmd); } catch (e) { errs.push(e.message); }
      let result = String(typeof out === 'string' ? out : out?.text || '').trim();
      if (/…$|\.\.\.$|^⏳/.test(result)) {
        const until = performance.now() + 7000;
        while (performance.now() < until) {
          await new Promise(r => setTimeout(r, 100));
          const cash = old.ledger !== read('ledger');
          const text = feed().filter(x => !prior.has(x)).map(m => (m.querySelector('span:not(.who)') || m).textContent.trim())
            .find(t => cash ? /^Kaydedildi\./.test(t) : /^(?:📅 )?Eklendi:/.test(t));
          if (text && (cash || old.items !== read('items'))) {
            result = text;
            break;
          }
        }
      }
      // Bir kopuk veya tanınmayan isteği ikinci kez çalıştırma. Gerçek uygulamada da aynı kayıt yolu kullanılmalı.
      const written = Object.keys(old).filter(k => old[k] !== read(k));
      const after = W2.jarvisTarama.safeScan();
      // Yükleme sırasında oluşan geçici kayıtlar komutun sonucu değildir.
      const checked = Object.keys(old);
      const ch = written.filter(k => old[k] !== read(k));
      const same = () => [...checked].every(k => { try { return (gercek0[key(k)] ?? null) === localStorage.getItem(key(k)); } catch { return false; } });
      const realSame = same() && checked.every(k => old[k] === (gercek0[key(k)] ?? null));
      const verified = written.length > 0 && written.every(k => ch.includes(k)) && !!result && !/…$|\.\.\.$/.test(result) && !/^(?:⚠|⏳|🤔|❌|HATA|Yanıt alınamadı)/i.test(result) && !errs.length && !after.errs.length && after.route.length <= before.route.length;
      let applied = false;
      const apply = () => {
        if (applied || !same()) return note('Kayıtları yeniden kontrol etmek için provayı tekrarla.');
        applied = true;
        typedTurn(cmd, false);
      };
      const L = S.get('ikiz', []); L.push({ t: NOW(), cmd: short(cmd, 80), deg: ch.length, hata: errs.length + after.errs.length, kayit: verified, ayni: realSame }); S.set('ikiz', L.slice(-30));
      return { text: `🧪 DİJİTAL İKİZDE DENENDİ — “${short(cmd, 80)}” (${((performance.now() - t0) / 1000).toFixed(1)} sn)\n${realSame ? 'Ana görev ve kasa kayıtları aynı.' : '⚠ Ana kayıtlar değişti veya karşılaştırılamadı.'}\n${verified ? 'Kopyada kayıt değişti.' : 'Kayıt işlemi doğrulanamadı.'}\nSONUÇ: ${short(result || 'Yerel prova sonuç vermedi.', 700)}\nDEĞİŞECEK VERİLER · görev ve kasa (${ch.length}): ${ch.slice(0, 12).join(', ') || 'yok'}\nSağlık: önce ${before.ok ? '✓' : '⚠'} → sonra ${after.ok ? '✓' : '⚠'}${errs.length ? `\n⚠ İkizde hata: ${errs.slice(0, 2).join(' | ')}` : ''}${after.route.length > before.route.length ? '\n⚠ Bu değişiklik bazı komutların yönlendirmesini bozuyor.' : ''}`, buttons: realSame && verified ? [['✓ Gerçekte uygula', apply]] : [] };
    } finally { ifr.remove(); }
  }

  /* ================= 19: VARSAYIM ÇÜRÜTME ================= */
  async function refute(text) {
    need(text, 'varsayımlarımı çürüt');
    const A = await J('Sen SATÜRN’ün BİLİMSEL ŞÜPHECİSİsin. Kullanıcının düşüncesindeki VARSAYIMLARI çıkar (açık ve örtük). Her birini sınıflandır: olgusal (kanıtla sınanabilir), mantiksal (akıl yürütme), deger (tercih). Olgusal olanlar için web’de doğrulanacak KISA iddia cümlesi yaz. Mantıksal olanlarda mantık hatasını (genelleme, nedensellik-korelasyon, seçilim yanlılığı, yanlış ikilem…) değerlendir. YALNIZ JSON: {"varsayimlar":[{"varsayim":"...","tur":"olgusal|mantiksal|deger","iddia":"...","mantik":"...","hukum":"dayanikli|zayif|curuk|belirsiz"}],"en_zayif":"...","oneri":"..."}', short(text, 3000), { tier: 'complex', ms: 90000 });
    const V = (A.varsayimlar || []).slice(0, 6), out = [];
    for (const v of V) {
      let ev = '';
      if (v.tur === 'olgusal' && v.iddia && navigator.onLine !== false) { try { const r = await withTimeout(window.jarvisOrkestra.verify(v.iddia), 60000); const k = (r.match(/KARAR: ([^·\n]+)·[^\n]*?(\d+)\/100/) || []); ev = k[1] ? ` · kanıt: ${k[1].trim()} (${k[2]}/100)` : ''; if (/YANLIŞ|ÇÜRÜ|desteklenmiyor/i.test(k[1] || '')) v.hukum = 'curuk'; } catch {} }
      out.push(`${{ dayanikli: '✓', zayif: '◐', curuk: '✗', belirsiz: '?' }[v.hukum] || '?'} [${v.tur}] ${v.varsayim}${v.mantik ? ' — ' + short(v.mantik, 160) : ''}${ev}`);
    }
    const L = S.get('curut', []); L.push({ t: NOW(), n: V.length, curuk: V.filter(v => v.hukum === 'curuk').length }); S.set('curut', L.slice(-30));
    return `🔬 VARSAYIM ÇÜRÜTME — ${V.length} varsayım (✓ dayanıklı · ◐ zayıf · ✗ çürük · ? belirsiz)\n${out.join('\n') || 'Varsayım çıkarılamadı.'}${A.en_zayif ? '\nEN ZAYIF HALKA: ' + A.en_zayif : ''}${A.oneri ? '\nÖNERİ: ' + A.oneri : ''}\nOlgusal varsayımlar bağımsız web kaynaklarıyla sınandı; değer yargıları kanıtla çürütülemez, yalnız tutarlılığı denetlendi.`;
  }

  /* ================= 18 + 20 ================= */
  function persist(arg) {
    const T = S.get('tekTus', []).at(-1);
    if (arg) return run('modül üret: ' + arg);
    if (T && NOW() - T.t < 30 * 60e3) return `🧩 “${T.ad}” zaten kalıcı yetenek (kısa yol + tek tuş). Adıyla her zaman çalışır; zamanlamak için: “öğrendiğin ${T.ad}’i her gün 09:00 yap”.`;
    if (lastAi()) return run('bu çözümü kristalleştir');
    return 'Kalıcı yapılacak başarılı bir işlem yok: önce işi yap, sonra “bunu kalıcı modüle dönüştür” de (ya da “kalıcı modül: ne yapsın”).';
  }
  async function workspace(goal) {
    need(goal, 'çalışma ortamı kur');
    const plan = await J('Sen SATÜRN’ün ÇALIŞMA ORTAMI KURUCUSUsun. Hedef için gereken: araçlar (Satürn araç adları ya da genel), uzman ajan rolleri, algoritma/yöntemler, doğrulama ölçütü. YALNIZ JSON: {"araclar":["..."],"ajanlar":["..."],"yontem":["..."],"dogrulama":"..."}', goal, { tier: 'quick' });
    const res = await window.jarvisOrkestra.orchestrate(goal);
    let chk = ''; try { chk = await selfChallenge(String(res).slice(0, 5000)); } catch {}
    const L = S.get('ortam', []); L.push({ t: NOW(), goal: short(goal, 80) }); S.set('ortam', L.slice(-20));
    return `🏗 ÇALIŞMA ORTAMI — “${short(goal, 80)}”\nAraçlar: ${(plan.araclar || []).join(', ') || '—'}\nAjanlar: ${(plan.ajanlar || []).join(', ') || '—'}\nYöntem: ${(plan.yontem || []).join(' → ') || '—'}\nDoğrulama ölçütü: ${plan.dogrulama || '—'}\n\n${String(res)}\n\n${chk ? '— BAĞIMSIZ DOĞRULAMA —\n' + chk : ''}`;
  }

  /* ================= MODLAR: Einstein / Tesla / Omega ================= */
  const MODES = {
    einstein: { ad: 'Einstein', d: '🧠 EINSTEIN MODU — derin bilimsel ve matematiksel muhakeme', yon: '\nMOD: EINSTEIN. Derin bilimsel/matematiksel muhakeme yap: ilk ilkelerden başla, varsayımları ve birimleri açıkça yaz, her hesabı hesapla/formul/istatistik araçlarıyla DOĞRULA, sınır durumlarını ve alternatif açıklamaları dene, belirsizliği nicel söyle, kanıt düzeyini belirt. Kısa ama eksiksiz ol.' },
    tesla: { ad: 'Tesla', d: '⚙ TESLA MODU — inovasyon, mühendislik ve prototip', yon: '\nMOD: TESLA. Mühendis ve mucit gibi düşün: problemi ilk ilkelere indir, en az 2 alternatif tasarım öner, malzeme/maliyet/enerji/güvenlik değerlendir, ölçülebilir test planı yaz ve uygun olduğunda çalışan prototip için “ekran yap: …” ya da “algoritma icat et: …” öner.' },
    omega: { ad: 'Omega', d: 'Ω OMEGA MODU — çoklu ajan: araştırma → planlama → uygulama → doğrulama', yon: '\nMOD: OMEGA. Her isteği alt görevlere ayır, gerekli araçları sırayla kullan, gerektiğinde araştır, uygula ve sonunda sonucu bağımsız olarak doğrula; kritik (geri alınamaz) adımlarda önce Beyhan’ın onayını iste. Sonuçta “Plan · Uygulama · Doğrulama” başlıklarını kullan.' }
  };
  const _ins = instructions;
  instructions = v => { const m = MODES[S.get('mod', '')]; return _ins(v) + (m && !guest() ? m.yon : ''); };
  function setMode(k) { if (!k) { S.set('mod', ''); return '◯ Normal moda dönüldü.'; } S.set('mod', k); const L = S.get('modLog', []); L.push({ t: NOW(), k }); S.set('modLog', L.slice(-30)); return `${MODES[k].d} AÇIK\nBundan sonraki sorularım bu düşünme biçimiyle cevaplanır (sesli ve yazılı). Kapatmak için: “normal mod”.${k === 'omega' ? '\nBüyük işler için: “orkestra: …” ya da “çalışma ortamı kur: …”.' : k === 'tesla' ? '\nPrototip: “prototipe dönüştür: …”, algoritma: “algoritma yaz: …”.' : '\nHesap doğrulama: “doğrula: formül | alan: … | kural: …”.'}`; }

  /* ================= KOMUTA PANELİ (elle) ================= */
  const CMDS = [['Tersine analiz', 'tersine analiz et'], ['Zekâyı yoğunlaştır', 'zekâ kapasiteni yoğunlaştır'], ['Prototip', 'prototipe dönüştür'], ['Kararı simüle et', 'kararımı simüle et'], ['Site → işlem merkezi', 'siteyi işlem merkezine dönüştür'], ['Algoritma yaz', 'algoritma yaz'], ['Tek tuş', 'bu işlemi tek tuşa indir'], ['Kendine karşı düşün', 'kendine karşı düşün'], ['Gizli bağlantılar', 'görünmeyen bağlantıları bul'], ['Teknolojileri birleştir', 'bu teknolojileri birleştir'], ['Darboğazlar', 'darboğazları ortadan kaldır'], ['Paralelleştir', 'bu işi paralelleştir'], ['Kontrol paneli', 'kontrol paneli oluştur'], ['Sensörlere bağla', 'sensör kuralı'], ['Olay tabanlı', 'olay kuralı'], ['En verimli rota', 'en verimli rotayı hesapla'], ['Dijital ikiz', 'ikizde dene'], ['Kalıcı modül', 'bunu kalıcı modüle dönüştür'], ['Varsayımlarımı çürüt', 'varsayımlarımı çürüt'], ['Çalışma ortamı', 'çalışma ortamı kur'], ['Canlı araca dönüştür', 'bunu canlı bir araca dönüştür'], ['Ekranları birleştir', 'ekranları birleştir'], ['İşlemi prova et', 'işlemi prova et'], ['Belirsizliği azalt', 'belirsizliği azalt'], ['Zaman kazandır', 'bana zaman kazandır'], ['Koşula bağla', 'bu işi koşula bağla'], ['Alanı dondur', 'çalışma alanımı dondur'], ['Alanı geri getir', 'çalışma alanını geri getir'], ['Veriyi canlandır', 'bu veriyi canlandır'], ['Alternatif hazırla', 'alternatifimi hazırla'], ['Beceri öğret', 'kendine bir beceri öğret']];
  /* konu isteyen düğmeler: s = soru, o = dokunulabilir örnekler */
  const KONU = {
    'Tersine analiz': { s: 'Neyin çalışma mantığını çözeyim?', o: ['TENS cihazı nasıl ağrı keser', 'Instagram Reels önerileri'] }, 'Zekâyı yoğunlaştır': { s: 'Hangi zor işi uzmanlara böleyim?', o: ['Klinik için 3 aylık büyüme planı'] },
    'Prototip': { s: 'Ne yapayım?', o: ['Egzersiz sayacı', 'Seans ücreti hesaplayıcı'] }, 'Kararı simüle et': { s: 'Hangi kararı sınayayım?', o: ['Seans ücretini %15 artırmak', 'Kliniğe ikinci fizyoterapist almak'] },
    'Site → işlem merkezi': { s: 'Hangi site?', o: ['sahibinden.com', 'trthaber.com'] }, 'Algoritma yaz': { s: 'Hangi problemi çözsün?', o: ['Randevuları en az boşlukla sırala', 'TC kimlik numarası geçerli mi'] },
    'Teknolojileri birleştir': { s: 'Hangi iki şeyi birleştireyim?', o: ['Fizyoterapi ve oyun', 'Randevu takvimi ve hava durumu'] }, 'Paralelleştir': { s: 'Hangi işi parçalara böleyim?', o: ['Bel ağrısı için egzersiz, beslenme ve uyku önerileri'] },
    'Sensörlere bağla': { kural: 1, s: 'Hangi koşulda ne yapayım?', o: ['internet koparsa egemen modu aç', 'yeni mesaj gelirse gelen kutusunu göster'] }, 'Olay tabanlı': { kural: 1, s: 'Hangi olayda ne yapayım?', o: ['internet gelince haberleri göster', 'internet koparsa egemen modu aç'] },
    'En verimli rota': { s: 'Hangi iş için?', o: ['bugün dolar kaç TL', 'Bel fıtığı için kanıta dayalı egzersizler'] }, 'Dijital ikiz': { kural: 1, s: 'Hangi komutu kopyada deneyeyim?', o: ['yarın 10’a deneme görevi ekle'] },
    'Varsayımlarımı çürüt': { s: 'Hangi düşünceni sınayayım?', o: ['Bel ağrısında en iyisi yatak istirahatidir'] }, 'Çalışma ortamı': { s: 'Hedefin ne?', o: ['Diz kireçlenmesi için hasta bilgilendirme metni'] },
    'Canlı araca dönüştür': { s: 'Hangi bilgiyi araca çevireyim?', o: ['Vücut kitle indeksi hesabı'] }, 'İşlemi prova et': { kural: 1, s: 'Hangi işlemi prova edeyim?', o: ['kasa 200 gelir deneme'] },
    'Belirsizliği azalt': { s: 'Hangi kararda kararsızsın?', o: ['Yeni cihaz almalı mıyım, kiralamalı mıyım'] }, 'Koşula bağla': { kural: 1, s: 'Hangi koşulda ne yapayım?', o: ['internet koparsa egemen modu aç'] },
    'Veriyi canlandır': { s: 'Hangi veriyi tabloya dökeyim?', o: ['Pazartesi 5, Salı 7, Çarşamba 4 hasta'] }, 'Alternatif hazırla': { kural: 1, s: 'Hangi işlem için yedek hazırlayayım?', o: ['dolar kaç', 'hava nasıl'] },
    'Beceri öğret': { kural: 1, s: 'Ne yapabilsin?', o: ['TC kimlik numarası geçerli mi kontrol etsin'] }
  };
  /* 56.0.1: cevap sohbete yazılıyor, pencere üstünü örtüyordu (iPhone ekranında 31 düğmenin 31’i “çalışmıyor” görünüyordu) → cevap pencerenin içinde de, akarken gösterilir */
  function burada(w, yer, ad, cmd) {
    const f = document.getElementById('feed'); w.izle?.disconnect(); if (!f) return typedTurn(cmd, false);
    const L = el('div', { 'aria-live': 'polite' }, el('p', { class: 'muted' }, '⏳ Çalışıyor…')), n0 = new Set(f.children);
    yer.replaceChildren(el('div', { class: 'ksSonuc', style: 'margin:10px 0;padding:12px;border-radius:12px;border:1px solid var(--line);background:#0e1a26' }, el('b', {}, ad), L)); w.body.scrollTop = 0;
    const preview = /^(?:ikizde dene|işlemi prova et):\s*(.+)$/iu.exec(cmd);
    const belongs = x => {
      if (!preview) return true;
      const text = (x.querySelector('span:not(.who)') || x).textContent.trim();
      if (text.startsWith('🧪 DİJİTAL İKİZDE DENENDİ')) return text.includes('“' + short(preview[1].trim(), 80) + '”');
      return /^(?:🧪 (?:Prova:|Dijital ikiz açılıyor)|⚠ İkiz)/u.test(text);
    };
    const ciz = () => {
      if (w.closed) return w.izle?.disconnect();
      const B = [...f.children].filter(x => !n0.has(x) && /\bai\b/.test(x.className) && belongs(x));
      if (!B.length) return;
      const son = B.length > 1 ? B.filter(b => !/…$/.test((b.querySelector('span:not(.who)')?.textContent || '').trim())) : B; /* ara “yapılıyor…” satırı cevap gelince kalkar */
      L.replaceChildren(...(son.length ? son : B.slice(-1)).slice(-3).map(b => el('div', { style: 'margin-top:8px;padding-top:8px;border-top:1px solid var(--line)' }, el('div', { style: 'white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.5' }, (b.querySelector('span:not(.who)') || b).textContent), ...[...b.querySelectorAll('.tool:not(.ans) .btn, a[href^="http"]')].map(x => el('button', { type: 'button', class: 'btn', style: 'margin:6px 6px 0 0;min-height:44px', onclick: () => x.click() }, x.textContent)))));
    };
    w.izle = new MutationObserver(ciz); w.izle.observe(f, { childList: true, subtree: true, characterData: true }); typedTurn(cmd, false);
  }
  function panel() {
    hubSeq++;
    const ex = M().W.find(w => !w.closed && w.mode === 'komuta'); if (ex) { M().minimize(ex, false); M().focus(ex); return '🎛 Komuta merkezi açık.'; }
    const w = M().openWin({ type: 'web', title: '🎛 Komuta merkezi' }); w.mode = 'komuta'; w.url = '';
    const inp = el('input', { type: 'text', 'aria-label': 'Konu', placeholder: 'Konu yaz, sonra düğmeye bas', style: 'width:100%;padding:10px;border-radius:10px;border:1px solid var(--line);background:#0e1a26;color:inherit;font-size:16px' }), sor = el('div', { class: 'ksSor', 'aria-live': 'polite' });
    const calistir = (c, v) => { inp.value = ''; inp.blur(); burada(w, sor, v ? `${(CMDS.find(x => x[1] === c) || [c])[0]}: ${short(v, 80)}` : (CMDS.find(x => x[1] === c) || [c])[0], v ? `${c}: ${v}` : c); };
    const go = (l, c) => {
      const v = inp.value.trim(), K = KONU[l]; if (v || !K) return calistir(c, v);
      const A = K.o;
      sor.replaceChildren(el('div', { style: 'margin:10px 0;padding:12px;border-radius:12px;border:1px solid var(--line)' }, el('b', {}, `${l}: ${K.s}`), el('p', { class: 'muted', style: 'margin:6px 0' }, 'Yukarıya yazıp Başlat’a bas ya da hazır birine dokun:'), ...A.map(o => el('button', { type: 'button', class: 'btn ghost', style: 'display:block;width:100%;text-align:left;margin:6px 0;min-height:44px', onclick: () => calistir(c, o) }, short(o, 90))), el('button', { type: 'button', class: 'btn', style: 'min-height:44px', onclick: () => { const y = inp.value.trim(); if (y) calistir(c, y); else inp.focus(); } }, 'Başlat')));
      w.body.scrollTop = 0; inp.focus({ preventScroll: true });
    };
    const modeBtn = (k, l) => el('button', { type: 'button', class: 'btn' + (S.get('mod', '') === k ? '' : ' ghost'), style: 'margin:3px', onclick: e => { const ac = S.get('mod', '') !== k; bubble('ai', setMode(ac ? k : '')); for (const b of e.currentTarget.parentElement.children) b.classList.add('ghost'); e.currentTarget.classList.toggle('ghost', !ac); sor.replaceChildren(el('p', { style: 'margin:10px 0' }, ac ? `✓ ${MODES[k].ad} modu açık. Yeni soruların bu biçimde cevaplanır.` : '✓ Normal moda dönüldü.')); } }, l);
    const box = el('div', { class: 'mw-r' }, el('p', { class: 'muted' }, 'Düğmeye bas; sonuç burada çıkar, sohbete de yazılır.'), inp, sor,
      el('div', { style: 'margin:10px 0' }, modeBtn('einstein', '🧠 Einstein'), modeBtn('tesla', '⚙ Tesla'), modeBtn('omega', 'Ω Omega')),
      el('div', { style: 'display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px' }, ...CMDS.map(([l, c], i) => el('button', { type: 'button', class: 'btn ghost', style: 'text-align:left;min-height:44px', onclick: () => go(l, c) }, `${i + 1}. ${l}`))));
    w.body.replaceChildren(box); w.verified = true; w.text = 'Komuta merkezi';
    return '🎛 Komuta merkezi ön ekranda — 31 yetenek + 3 mod, dokunarak ya da sesle.';
  }

  /* ================= 45.10: ÇALIŞMA ALANINI DONDUR / GERİ GETİR ================= */
  function freeze(name) {
    const L = M().W.filter(w => !w.closed && w.mode !== 'komuta').map(w => { try { if (w.type === 'yt') M().saveProgress(w); } catch {} const r = w.el.getBoundingClientRect(); return { type: w.type, mode: w.mode || '', title: w.title, url: w.url || '', vid: w.vid || '', t: w.type === 'yt' ? Math.floor(w.yt?.getCurrentTime?.() || 0) : 0, q: w.lastQ || '', y: w.body.scrollTop || 0, max: w.el.classList.contains('max'), pos: innerWidth > 760 ? { l: w.el.style.left, t: w.el.style.top, w: w.el.style.width, h: w.el.style.height } : null }; });
    const tasks = (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'task' && !i.done).map(i => i.text).slice(0, 20);
    const ad = (name || new Date().toLocaleString('tr-TR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })).trim().slice(0, 40);
    const A = S.get('alanlar', []).filter(x => fold(x.ad) !== fold(ad)); A.push({ ad, t: NOW(), pencereler: L, gorevler: tasks, mod: S.get('mod', ''), kuyruk: store.get('medya.kuyruk', []) || [], taslak: (document.getElementById('prompt')?.value || '').slice(0, 500) }); S.set('alanlar', A.slice(-15));
    return `🧊 ÇALIŞMA ALANI DONDURULDU: “${ad}”\n• ${L.length} pencere${L.length ? ': ' + L.map(x => short(x.title, 30)).join(', ') : ''}\n• ${tasks.length} açık görev · mod: ${S.get('mod', '') || 'normal'} · medya sırası: ${(store.get('medya.kuyruk', []) || []).length}\nGeri getir: “çalışma alanını geri getir${name ? ': ' + ad : ''}” (video kaldığı saniyeden, sayfa kaldığı yerden).`;
  }
  async function restore(name) {
    const A = S.get('alanlar', []); const x = name ? A.find(a => fold(a.ad).includes(fold(name))) : A.at(-1); if (!x) return A.length ? `“${name}” adlı alan yok. Kayıtlı: ${A.map(a => a.ad).join(', ')}` : 'Dondurulmuş çalışma alanı yok — “çalışma alanımı dondur”.';
    M().W.filter(w => !w.closed && w.mode !== 'komuta').forEach(w => M().closeWin(w)); const out = [];
    for (const p of x.pencereler) {
      try {
        let w = null;
        if (p.type === 'yt' && p.vid) { const r = await M().playYT({ id: p.vid, title: p.title }, { start: p.t }); w = r.w; out.push(`▶ ${short(p.title, 40)} (${Math.floor(p.t / 60)}:${String(p.t % 60).padStart(2, '0')})`); }
        else if (p.type === 'yth') { w = M().ytHome(p.q || ''); out.push('▶ YouTube paneli'); }
        else if (p.mode === 'pano') { dashboard(); w = M().cur(); out.push('🎛 kontrol paneli'); }
        else if (p.mode === 'komuta') { panel(); w = M().cur(); out.push('🎛 komuta merkezi'); }
        else if (p.mode === 'merkez' && p.url) { await siteHub(p.url); w = M().cur(); out.push('⚙ ' + short(p.title, 40)); }
        else if (p.type === 'web' && p.url) { const r = await M().openWeb(p.url); w = r.w; setTimeout(() => { try { w.body.scrollTop = p.y; } catch {} }, 400); out.push('📄 ' + short(p.title, 40)); }
        else if (p.type === 'file') out.push(`🗂 ${short(p.title, 40)} (dosyalarım’dan açılır)`);
        if (w && p.pos) Object.assign(w.el.style, { left: p.pos.l, top: p.pos.t, width: p.pos.w, height: p.pos.h });
        if (w && p.max) M().maximize(w, true);
      } catch (e) { out.push(`⚠ ${short(p.title, 30)}: ${e.message}`); }
    }
    if (x.mod !== undefined) S.set('mod', x.mod || '');
    if (x.kuyruk?.length) store.set('medya.kuyruk', x.kuyruk);
    if (x.taslak) { const pr = document.getElementById('prompt'); if (pr && !pr.value) pr.value = x.taslak; }
    return `♻ ÇALIŞMA ALANI GERİ GETİRİLDİ: “${x.ad}” (${new Date(x.t).toLocaleString('tr-TR')})\n${out.join('\n') || '• pencere yoktu'}\n• Açık görevler (${x.gorevler.length}): ${x.gorevler.slice(0, 5).join(' · ') || '—'}\n• Mod: ${x.mod || 'normal'}${x.kuyruk?.length ? ` · medya sırası: ${x.kuyruk.length}` : ''}${x.taslak ? ' · yarım kalan mesajın yazı kutusunda' : ''}`;
  }

  /* ================= 45.10: ALTERNATİF (YEDEK) PLAN — başarısız olmadan önce ================= */
  const YEDEK = () => S.get('yedek', {});
  function planB(cmdOrTool) {
    const raw = String(cmdOrTool || '').trim(); if (!raw) throw Error('Hangi işlem için? “alternatifimi hazırla: <komut ya da araç>”');
    let tool = Object.keys(TOOLS).includes(fold(raw).replace(/\s+/g, '_')) ? fold(raw).replace(/\s+/g, '_') : (r => r && (r.conf ?? 0) >= 4 ? r.tool : null)(window.jarvisRefleks?.route?.(raw));
    const plan = { hedef: short(raw, 120), t: NOW(), adimlar: [] };
    if (tool) {
      const alt = window.jarvisEgemen?.altFor?.(tool); if (alt) plan.adimlar.push({ tur: 'muadil araç', ne: alt });
      if (/doviz|kur|kripto|altin|borsa|piyasa|hava|haber|deprem/.test(tool)) plan.adimlar.push({ tur: 'önbellek', ne: 'son başarılı veri (zaman damgalı) gösterilir' });
      plan.adimlar.push({ tur: 'çevrimdışı', ne: 'egemen mod: yerel paket/hafıza/hesap' });
      plan.tool = tool;
    }
    plan.adimlar.push({ tur: 'yapay zekâ', ne: 'ana model yanıt vermezse yedek sağlayıcı (otomatik model geçişi)' });
    if (typeof pcLocal !== 'undefined') plan.adimlar.push({ tur: 'cihaz', ne: 'telefon ↔ bilgisayar: işi diğer cihaza aktar (“bilgisayarda: …”)' });
    const Y = YEDEK(); Y[tool || fold(raw)] = plan; S.set('yedek', Y);
    return `🛟 ALTERNATİF HAZIR — “${short(raw, 60)}”${tool ? ` (araç: ${tool})` : ''}\n${plan.adimlar.map((a, i) => `${i + 1}. ${a.tur}: ${a.ne}`).join('\n')}\nAna işlem başarısız olursa ${tool && plan.adimlar[0]?.tur === 'muadil araç' ? `KENDİLİĞİNDEN “${plan.adimlar[0].ne}” denenir (yalnız okuma araçlarında; gönderme/kayıtta sana sorulur)` : 'sırayla bu yollar önerilir'}.`;
  }
  const _rtK = window.jarvisRunTools;
  if (_rtK) window.jarvisRunTools = async (calls, ctx) => {
    const r = await _rtK(calls, ctx); if (guest() || !Array.isArray(calls)) return r;
    try {
      const Y = YEDEK(), add = [];
      for (const c of calls) { const tn = fold(String(c).split('|')[0].trim()), p = Y[tn]; if (!p) continue; const failed = new RegExp('^' + tn + '[^\\n]*:\\s*BAŞARISIZ', 'm').test(r?.text || ''); const alt = p.adimlar.find(a => a.tur === 'muadil araç')?.ne; if (failed && alt && TOOLS[alt] && !/gonder|mesaj|kaydet|ekle|sil|ode|kasa|hasta/.test(tn)) { const r2 = await _rtK([[alt, ...String(c).split('|').slice(1)].join('|')], ctx); add.push(`(yedek plan: ${tn} başarısız → ${alt} kullanıldı)\n${r2?.text || ''}`); const L = S.get('yedekLog', []); L.push({ t: NOW(), tool: tn, alt, ok: /BAŞARILI/.test(r2?.text || '') }); S.set('yedekLog', L.slice(-30)); } }
      if (add.length) r.text = (r.text || '') + '\n' + add.join('\n');
    } catch {}
    return r;
  };

  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ ad, ok: false, k: 'hata: ' + e.message }); } };
    await T('Kural ayrıştırma', async () => { const a = parseRule('eğer pil %20’nin altına düşerse tasarruf moduna geç'), b = parseRule('internet koparsa egemen modu aç'), c = parseRule('kapı sensörü açılırsa telefona bildir: kapı açıldı'), d = parseRule('yeni mesaj gelirse içinde acil geçerse whatsapp gönder'); return { ok: a?.kosul.tip === 'pil' && a.kosul.op === '<' && a.kosul.deger === 20 && b?.kosul.tip === 'ag' && b.kosul.deger === false && c?.kosul.tip === 'ev' && d?.onayli === true, k: 'pil, internet, ev sensörü; riskli eylem onaylı' }; });
    await T('Kural tetikleme (kenar)', async () => { const b0 = S.get('kurallar', null); try { S.set('kurallar', [{ ...parseRule('pil 15 altına düşerse sürtünme analizi'), id: 't1' }]); lastState = {}; const f1 = await evalRules({ pil: 50, ag: true, mesaj: 0 }, true), f2 = await evalRules({ pil: 10, ag: true, mesaj: 0 }, true), f3 = await evalRules({ pil: 9, ag: true, mesaj: 0 }, true); return { ok: f1.length === 0 && f2.length === 1 && f3.length === 0, k: 'yalnız koşul gerçekleştiği AN bir kez' }; } finally { S.set('kurallar', b0); } });
    await T('En verimli rota', async () => { const a = routes('bugün dolar kaç TL'), b = routes('bel fıtığı için kanıta dayalı egzersizler', { a: 3 }); return { ok: a.C.length >= 4 && /Web|Yerel/.test(a.C[0].ad) && b.C[0].dogru >= 0.85, k: `güncel veri → ${a.C[0].ad}; kesinlik → ${b.C[0].ad}` }; });
    await T('Modlar', async () => { const m0 = S.get('mod', ''); try { setMode('einstein'); const a = instructions(false); setMode(''); const b = instructions(false); return { ok: /MOD: EINSTEIN/.test(a) && !/MOD: EINSTEIN/.test(b), k: 'mod talimatı ekleniyor/kalkıyor' }; } finally { S.set('mod', m0); } });
    await T('Dijital ikiz önyükleyici', async () => ({ ok: !!document.querySelector('script[src*="ikiz-boot.js"]') && !window.__IKIZ, k: 'normal uygulamada etkisiz, ikizde bellek kopyası' }));
    await T('Çalışma alanı dondur/geri getir', async () => { const b = S.get('alanlar', null); try { const w = M().openWin({ type: 'web', title: '__alan testi' }); w.url = 'https://ornek.com/'; const t1 = freeze('__test'); M().closeWin(w); const x = S.get('alanlar', []).find(a => a.ad === '__test'); return { ok: /DONDURULDU/.test(t1) && x?.pencereler.some(p => p.title === '__alan testi' && p.url === 'https://ornek.com/'), k: 'pencereler, görevler, mod, sıra kaydedildi' }; } finally { S.set('alanlar', b); } });
    await T('Yedek plan (otomatik muadil)', async () => { const b = S.get('yedek', null); let n = 0; TOOLS.__k_ana = { d: 't', run: async () => { throw Error('HTTP 410'); } }; TOOLS.__k_yedek = { d: 't', run: async () => { n++; return 'yedek veri'; } }; try { S.set('yedek', { __k_ana: { hedef: 'x', adimlar: [{ tur: 'muadil araç', ne: '__k_yedek' }] } }); const r = await window.jarvisRunTools(['__k_ana|a'], {}); return { ok: n === 1 && /yedek plan: __k_ana başarısız → __k_yedek/.test(r.text) && /yedek veri/.test(r.text), k: 'ana araç başarısız → yedek kendiliğinden çalıştı' }; } finally { delete TOOLS.__k_ana; delete TOOLS.__k_yedek; S.set('yedek', b); } });
    return { R, ok: R.filter(r => r.ok).length, n: R.length };
  }

  Object.assign(TOOLS, {
    olay_kurali: { d: 'olay_kurali|eğer <koşul> ise <eylem> — sensör/olay tabanlı otomatik işlem (pil, şarj, internet, yeni mesaj, akıllı ev sensörü); riskli eylem onaylı', run: a => { const r = parseRule(String(a?.[0] || '')); if (!r) throw Error('Koşul anlaşılmadı'); if (pilYok(r)) return pilYok(r); const R = S.get('kurallar', []); R.push(r); S.set('kurallar', R.slice(-40)); return `Kural kuruldu: ${r.metin}`; } },
    en_verimli_rota: { d: 'en_verimli_rota|görev — zaman/maliyet/doğruluk açısından en iyi yöntemi hesaplar', run: a => routeText(String(a?.[0] || '')).text },
    paralel_yurut: { d: 'paralel_yurut|görev — bağımsız alt görevleri eş zamanlı yürütür ve birleştirir', run: async a => parallel(String(a?.[0] || '')) },
    ikizde_dene: { d: 'ikizde_dene|komut — komutu gerçek sisteme dokunmadan dijital ikizde dener, sonucu ve değişecek verileri gösterir', run: async a => (await twinTest(String(a?.[0] || ''))).text },
    varsayim_curut: { d: 'varsayim_curut|düşünce — varsayımları çıkarır, mantık ve bağımsız kaynaklarla sınar', run: async a => refute(String(a?.[0] || '')) },
    kendine_karsi: { d: 'kendine_karsi|çözüm (boş: son cevap) — bağımsız zekâyla çürütme denetimi', run: async a => selfChallenge(String(a?.[0] || '')) },
    site_islem_merkezi: { d: 'site_islem_merkezi|site — siteyi ön ekranda işlem merkezine dönüştürür', run: async a => siteHub(String(a?.[0] || '')) }
  });
  TOOL_GROUPS.push([/kural|eğer|sensör|olay|rota|yöntem|paralel|ikiz|varsayım|çürüt|kendine karşı|işlem merkezi|einstein|tesla|omega/i, /^(olay_kurali|en_verimli_rota|paralel_yurut|ikizde_dene|varsayim_curut|kendine_karsi|site_islem_merkezi)$/]);

  const HIST = () => S.get('gecmis', []);
  function remember(k, local) { if (!k || k.length > 160) return; const L = HIST(); L.push({ t: NOW(), k, l: !!local }); S.set('gecmis', L.slice(-60)); }
  const _lc0 = localCommand;
  const _lc = _lc0; /* 56.0.1: geçmiş app.js think()’te yazılır — yalnız senin sözün (öz testlerin iç komutları karışıyor, sonraki modüllerin yakaladıkları ise hiç yazılmıyordu) */
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    let raw = String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!]?\s+/i, '');
    const f = fold(raw).replace(/[?!.]+$/, '').trim(), colon = raw.includes(':') ? raw.slice(raw.indexOf(':') + 1).trim() : '', has = re => re.test(f);
    let m;
    if (/^(komuta merkezi|komuta paneli|jarvis komutlari|komutlari|yetenek komutlari|komutlar paneli)$/.test(f) || /^jarvis komutlari$/.test(fold(String(t0 || '')).replace(/[?!.]+$/, '').trim())) return panel();
    if (/^komuta testi$/.test(f)) return later(async () => { const r = await selfTest(); return `🎛 KOMUTA TESTİ: ${r.ok}/${r.n}\n` + r.R.map(x => `${x.ok ? '✓' : '✗'} ${x.ad} — ${x.k}`).join('\n'); }, '🎛 Sınanıyor…');
    if ((m = f.match(/^(einstein|tesla|omega) mod(u|unu ac|una gec)?$/))) return setMode(m[1]);
    if (/^(normal mod|normal moda don|modu kapat|mod kapat)$/.test(f)) return setMode('');
    if (/^(aktif mod|hangi moddasin|zeka modu)$/.test(f)) { const k = S.get('mod', ''); return k ? MODES[k].d + ' açık.' : 'Normal moddayım (Einstein / Tesla / Omega modları kapalı).'; }
    if (has(/^(bu sistemi |bunu |su sistemi )?(tersine analiz et|tersine muhendislik yap|calisma mantigini coz)/) || has(/^tersine analiz\b/)) { const t = target(colon); return run('tersine mühendislik: ' + need(t, 'tersine analiz et')); }
    if (has(/zeka kapasiteni|en guclu modellerini|uzman ajanlarini gorevlendir|zekani yogunlastir/)) { const t = target(colon); return run('orkestra: ' + need(t, 'zekâ kapasiteni yoğunlaştır')); }
    if (has(/prototipe donustur|prototip (yap|uret|olustur)|calisan ve elle kontrol/)) { const t = target(colon); return run('ekran yap: ' + need(t, 'prototipe dönüştür') + ' (elle kontrol edilebilir çalışan prototip)'); }
    if (has(/kararimi simule et|karari simule et|olasi sonuclari hesapla|kararimin sonuclari/)) { const t = need(target(colon), 'kararımı simüle et'); setTimeout(() => { try { const r = localCommand('eksik bilgiyle karar: ' + t); if (typeof r === 'string' && !/…$/.test(r)) bubble('ai', r); } catch {} }, 1500); return run('olasılık haritası: ' + t); }
    if (has(/islem merkezine donustur|siteyi islem merkezi|^islem merkezi\b|siteyi (yonet|kontrol et)/)) return later(() => siteHub(colon), '⚙ Site işlem merkezine dönüştürülüyor…');
    if (has(/^(buna |bunun icin )?(bir )?algoritma (yaz|gelistir)|otomatik cozen bir mekanizma/)) { const t = target(colon); return run('algoritma icat et: ' + need(t, 'algoritma yaz')); }
    if (has(/tek tusa indir|tek dokunusla calistir|^tek tus yap/)) { try { const r = oneTap(colon); setTimeout(() => { const b = bubble('ai', r.text); b.el.append(el('div', { class: 'tool' }, ...r.buttons.map(([l, fn]) => el('button', { type: 'button', class: 'btn', onclick: fn }, l)))); }, 10); return '⚡ Tek tuş hazırlanıyor…'; } catch (e) { return e.message; } }
    if (has(/kendine karsi dusun|kendi cozumunu sorgula|bagimsiz bir zekayla/)) return later(() => selfChallenge(colon), '⚔ Bağımsız zekâ çözümü çürütmeye çalışıyor…');
    if (has(/gorunmeyen baglantilari bul|gizli iliskileri|gizli baglantilari/)) { let a = '', b = ''; try { a = String(window.jarvisMucit.hiddenText()); } catch {} try { b = String(localCommand('bağlantılar') || ''); } catch {} return `${a}\n\n${b}`.trim() || 'Bağlantı kuracak kadar veri yok.'; }
    if (has(/teknolojileri birlestir|farkli sistemlerden|yeni ve islevsel bir arac/)) { const t = colon; if (t) return run('disiplinlerarası buluş: ' + t); return run('ekosistemi genişlet'); }
    if (has(/darbogazlari (ortadan )?kaldir|darbogazlari bul|verimliligini artir/)) { let a = '', b = ''; try { a = String(localCommand('darboğaz') || ''); } catch {} try { b = String(localCommand('sürtünme analizi') || ''); } catch {} return `${a}\n\n${b}`.trim(); }
    if (has(/paralellestir|es zamanli yurut|paralel yurut/)) { const t = target(colon); return later(() => parallel(need(t, 'bu işi paralelleştir')), '⚡ Alt görevler eş zamanlı yürütülüyor…'); }
    if (has(/kontrol paneli|interaktif panel|canli panel/)) { if (colon) return run('ekran yap: ' + colon + ' — canlı, dokunulabilir kontrol paneli'); return dashboard(); }
    const ruleLike = !/kosula bagla/.test(f) && /\s(acilirsa|acilinca|kapanirsa|kapaninca|koparsa|kopunca|gelirse|gelince|duserse|dusunce|takilirsa|takilinca|algilanirsa|algilaninca)\s/.test(' ' + f + ' ') && !!parseRule(raw);
    if (/(?:^|\s)(ne olur|ne yapmali\w*|ne yapayim|ne giyeyim|neden|nasil|mi|mu)(?:\s|$)/.test(f) && /^(eger|sayet)\s/.test(f)) return _lc(t0); /* 55.0: “eğer … ne olur?” soru, kural değil */
    if (ruleLike || has(/^(olay kurali|sensor kurali|kural)\s*:/) || /^(eger|sayet)\s/.test(f) || has(/sensorlere bagla|olay tabanli calistir|kosul gerceklestiginde/)) {
      if (/\b(dolar|euro|altin|bitcoin|btc|bist|kur|borsa|ons|gumus)\b/.test(f) && /^(eger|sayet)/.test(f)) return _lc(t0);
      const r = parseRule(/^(olay kurali|sensor kurali|kural)\s*:/.test(f) ? colon : raw); if (!r) return /sensor/.test(f) ? (setTimeout(async () => { try { const x = await window.jarvisEgemen.senseNow(); bubble('ai', `📡 Bağlanabilir algılayıcılar: ${x.Rg.filter(y => y.aktif).map(y => y.ad).join(', ')}\nKural biçimi: “sensör kuralı: eğer pil %20’nin altına düşerse tasarruf moduna geç”, “kapı sensörü açılırsa telefona bildir”.`); } catch {} }, 10), '📡 Sensörler okunuyor…') : rulesText();
      if (pilYok(r)) return pilYok(r); const R = S.get('kurallar', []); r.durum = r.kosul.tip === 'ag' && holds(r.kosul, { ag: navigator.onLine !== false }); /* koşul kurulurken zaten sağlanıyorsa hemen tetiklenmez */ R.push(r); S.set('kurallar', R.slice(-40)); evalRules().catch(() => {});
      return `⚡ KURAL KURULDU: ${r.metin}\nKoşul: ${JSON.stringify(r.kosul).replace(/[{}"]/g, '')} → Eylem: “${r.eylem}”${r.onayli ? '\n🔒 Eylem kritik olduğu için koşul gerçekleşince ÖNCE sana sorulacak.' : ''}\n30 sn’de bir denetlenir; koşul gerçekleştiği AN bir kez çalışır. Liste: “kurallarım”.`;
    }
    // ---- 45.10 komutları ----
    if (has(/canli bir araca donustur|canli araca donustur|etkilesimli uygulama uret|etkilesimli arac/)) { const c = ctx(), t = colon || (c.sayfa ? c.sayfa.ad + ': ' + short(c.sayfa.text, 600) : '') || short(c.cevap, 700) || c.soru; return run('ekran yap: ' + need(t, 'canlı araca dönüştür') + ' — bu bilgiden etkileşimli, elle kullanılabilir araç'); }
    if (has(/ekranlari birlestir|tek calisma ekraninda topla|uygulamalari tek ekranda/)) { const n = M().W.filter(w => !w.closed && w.mode !== 'komuta').length; if (!n) return '🪟 Birleştirilecek açık ekran yok — önce aç (“Tarkan çal”, “sahibinden.com aç”, “kontrol paneli”).'; if (innerWidth > 760) return M().tile().replace('yan yana dizildi', 'tek çalışma ekranında birleştirildi') + ' Pencerelere dokunarak ya da sesle (“pencere 2”) yönet.'; return `🪟 ${n} ekran tek çalışma alanında — alttaki şeritten geçiş yap (telefon ekranı aynı anda tek pencere gösterir).`; }
    if (has(/islemi prova et|prova et|sanal ortamda sonucunu goster|gercek islemden once/)) { const t = colon || lastUser(); if (!t) return 'Neyi prova edeyim? “işlemi prova et: <komut>”'; return later(() => twinTest(t).catch(e => '⚠ İkiz provası tamamlanamadı. ' + e.message), '🧪 Prova: dijital ikizde deneniyor (gerçek sistem değişmeyecek)…'); }
    if (has(/belirsizligi azalt|eksik olan en kritik bilgi|kritik bilgiyi bul/)) { const t = target(colon); return run('eksik bilgiyle karar: ' + need(t, 'belirsizliği azalt')); }
    if (has(/bana zaman kazandir|gereksiz islem zincirlerini|zaman kazandir/)) { let a = '', n = 0; try { a = String(localCommand('sürtünme analizi') || ''); n = window.jarvisEgemen.removeFriction(); } catch {} return `${a}\n\n⏱ ${n ? n + ' gereksiz adım kaldırıldı (eş anlamlar ve tek dokunuşla devam)' : 'Kaldırılacak yeni bir zincir bulunmadı'}. Hep art arda yaptığın işleri tek tuşa indirmek için: “bu işlemi tek tuşa indir”.`; }
    if (has(/bu isi kosula bagla|kosula bagla/)) { const c2 = colon; if (!c2) return 'Hangi koşulda? “bu işi koşula bağla: pil %20’nin altına düşünce” ya da “… : eğer internet koparsa egemen modu aç”.'; let r = parseRule(c2); if (!r) { const last = HIST().filter(x => !META.test(fold(x.k))).at(-1)?.k; if (last) r = parseRule(`${c2.replace(/[.,;]+$/, '')} ${/(ise|olursa|olunca|dusunce|duserse|gelirse|gelince|acilirsa|koparsa|gecerse|takilirsa|algilanirsa)$/.test(fold(c2)) ? '' : 'olursa '}${last}`); } if (!r) return 'Koşul anlaşılmadı. Örnek: “bu işi koşula bağla: internet koparsa”, “… : kapı sensörü açılırsa”.'; const R = S.get('kurallar', []); R.push(r); S.set('kurallar', R.slice(-40)); return `⚡ KOŞULA BAĞLANDI: ${r.metin}\nEylem: “${r.eylem}”${r.onayli ? ' (kritik — önce sana sorulur)' : ''}. Liste: “kurallarım”.`; }
    if (has(/calisma alanimi dondur|calisma alanini dondur|alanimi kaydet/)) return freeze(colon);
    if (has(/calisma alanini geri getir|calisma alanimi geri getir|alanimi geri getir|calisma alanini ac/)) return later(() => restore(colon), '♻ Çalışma alanı geri getiriliyor…');
    if (/^(calisma alanlarim|dondurulmus alanlar)$/.test(f)) { const A = S.get('alanlar', []); return A.length ? '🧊 DONDURULMUŞ ÇALIŞMA ALANLARI\n' + A.slice().reverse().map(a => `• ${a.ad} — ${a.pencereler.length} pencere, ${a.gorevler.length} görev (${new Date(a.t).toLocaleString('tr-TR')})`).join('\n') : 'Dondurulmuş çalışma alanı yok.'; }
    if (has(/bu veriyi canlandir|veriyi canlandir|canli .*sisteme donustur|statik bilgileri canli/)) { const c = ctx(), t = colon || (c.sayfa ? short(c.sayfa.text, 900) : '') || short(c.cevap, 900); return run('ekran yap: ' + need(t, 'bu veriyi canlandır') + ' — bu veriyi düzenlenebilir canlı tablo/liste yap (satır ekle/sil/güncelle)'); }
    if (has(/alternatifimi hazirla|yedek cozum|yedek plan hazirla|basarisiz olmadan once/)) { const t = colon || HIST().filter(x => !META.test(fold(x.k))).at(-1)?.k; try { return planB(need(t, 'alternatifimi hazırla')); } catch (e) { return e.message; } }
    if (/^(yedek planlarim|alternatiflerim)$/.test(f)) { const Y = Object.entries(YEDEK()); return Y.length ? '🛟 YEDEK PLANLAR\n' + Y.map(([k, p]) => `• ${k}: ${p.adimlar.map(a => a.tur).join(' → ')}`).join('\n') + `\nKullanılan: ${S.get('yedekLog', []).length} kez` : 'Yedek plan yok — “alternatifimi hazırla: <işlem>”.'; }
    if (has(/kendine (bir )?beceri ogret|eksik yetenegini gelistir|yeni beceri ogren/)) { if (colon) return run('yeni araç tasarla: ' + colon); return later(async () => { let gap = ''; try { gap = String(localCommand('eksik yeteneklerim') || ''); } catch {} return `${gap}\n\n🧬 Bir beceri öğretmem için ne yapması gerektiğini söyle: “kendine bir beceri öğret: TC kimlik numarası geçerli mi kontrol etsin”. İki algoritma yazar, korumalı ortamda testlerle sınar; kurulum SENİN onayınla olur.`; }, '🧬 Eksik yetenekler inceleniyor…'); }
    if (/^(olay kurallarim|sensor kurallarim)$/.test(f)) return rulesText();
    if (/^kurallarim$/.test(f)) { let c = ''; try { c = String(_lc(t0) || ''); } catch {} return rulesText() + (c && !/^Kural yok|Canlı kural yok/i.test(c) ? '\n\n' + c : ''); }
    if ((m = f.match(/^kurali (sil|kapat|ac)\s*:?\s*(\d+)$/))) { const R = S.get('kurallar', []), x = R[+m[2] - 1]; if (!x) return 'Böyle bir kural yok.'; if (m[1] === 'sil') R.splice(+m[2] - 1, 1); else x.acik = m[1] === 'ac'; S.set('kurallar', R); return rulesText(); }
    if (has(/en verimli (islem )?rota|optimum yontem|en iyi yontemi belirle|en verimli yontem/)) { const t = target(colon); const r = routeText(need(t, 'en verimli rotayı hesapla')); setTimeout(() => { const b = bubble('ai', r.text); b.el.append(el('div', { class: 'tool' }, ...r.buttons.map(([l, fn]) => el('button', { type: 'button', class: 'btn', onclick: fn }, l)))); }, 10); return '🧭 Rota hesaplanıyor…'; }
    if (has(/ikizde (dene|test et)/) && /^[\w.]+\s*=/.test(colon)) return _lc(t0);
    if (has(/dijital ikizini olustur|ikizde (dene|test et)|gercek sisteme dokunmadan/)) { const t = colon || (has(/ikizde/) ? '' : ''); if (!t) return '🧪 Dijital ikiz hazır: denemek istediğin komutu yaz — “ikizde dene: refleksleri kapat”. Satürn verilerinin bellek kopyasında çalışır, gerçek sisteme dokunmaz.'; return later(() => twinTest(t).catch(e => '⚠ İkiz provası tamamlanamadı. ' + e.message), '🧪 Dijital ikiz açılıyor (gerçek sistem değişmeyecek)…'); }
    if (has(/kalici modul|tekrar kullanilabilir (bir )?arac|yetenegi kalici/)) return persist(colon);
    if (has(/varsayimlarimi curut|varsayimlarimi sorgula|dusuncelerimdeki hata/)) { const t = colon || lastUser(); return later(() => refute(need(t, 'varsayımlarımı çürüt')), '🔬 Varsayımlar çıkarılıyor, kanıtla sınanıyor…'); }
    if (has(/calisma ortamini kur|kendi calisma ortamini|dogrulanmis sonuc uret/)) { const t = target(colon); return later(() => workspace(need(t, 'çalışma ortamı kur')), '🏗 Araçlar, ajanlar ve algoritmalar organize ediliyor…'); }
    return _lc(t0);
  };
  window.jarvisKomuta = { hatirla: remember, freeze, restore, planB, ctx, target, siteHub, oneTap, selfChallenge, parallel, dashboard, parseRule, evalRules, state, routes, routeText, twinTest, refute, persist, workspace, setMode, panel, selfTest, MODES };
})();
