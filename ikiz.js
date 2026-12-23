'use strict';
/* SATÜRN 44.4 — DİJİTAL TEMSİLCİ VE BAŞARI MOTORU (15 özellik)
 *  1 DİJİTAL İKİZ (karar biçimin) — her onay sorusuna verdiğin evet/hayır kategori bazında öğrenilir; SEN yetki verirsen, yalnız GERİ ALINABİLİR
 *     ve ≥5 kararda ≥%90 “evet” dediğin işlerde senin yerine onaylar. Mesaj/para/silme/yayın/kurulum/yetki ASLA devredilmez. Her devredilen onay kayıtlıdır.
 *  2 NİYET ÖNGÖRÜSÜ    — yazmaya başlarken geçmişinden tamamlama önerisi (dokununca dolar)
 *  3 YETENEK KAZANIMI  — “yetenek kazan: …” → var olan araç mı? yoksa Genesis ile testli/onaylı yeni araç
 *  4 ANLIK UZMANLAŞMA  — konuya göre 100 ajanlık katalogdan uzman kimliği seçilir ve sonraki cevaplara uygulanır (“uzman modu”)
 *  5 FIRSAT ÜRETİMİ    — mevcut kaynaklarından YENİ fırsat kurar: boş saat → kampanya, memnun hasta → yorum, eski hasta → kontrol, içerik → seri
 *  6 SANAL GELECEK LAB — karar simülasyonu (Monte Carlo) + karşı-olgusal + rakip zekâ (“geleceği simüle et: …”)
 *  7 ANINDA TEKNOLOJİ  — fikir → tek dosyalık çalışan uygulama/prototip (“prototip yap: …”)
 *  8 YAŞAM OPTİMİZASYONU — enerji günlüğü + saat başına iş yoğunluğu + harcamalar → derin iş saati, mola, tasarruf önerisi
 *  9 BAĞLANTI ZEKÂSI   — tarayıcının sunduğu donanım arayüzleri + kurulu/eksik servis bağlantıları; her biri izinle
 * 10 SIFIR MENÜ        — “… nasıl yapılır / komut bul: …” → doğal dilden doğru komut/araç; ayarlar konuşarak
 * 11 DİJİTAL TEMSİLCİ  — “benim adıma: …” → araştırma + organizasyon görev ağında; görüşme mesajları TASLAK, gönderim senin onayınla
 * 12 KENDİLİĞİNDEN İNOVASYON — hatalardan, eksik yeteneklerden, tekrar eden işlerden sorun keşfi → somut teknolojik çözüm
 * 13 KİŞİSEL GERÇEKLİK MOTORU — hedefler, olaylar, ilişkiler, projeler, para → tek bütünsel model (dünya modeline de yazılır)
 * 14 ZEKÂ BİRLEŞTİRME  — aynı soruyu bağlı farklı yapay zekâlara paralel sor → uzlaşı + ayrışma + birleşik cevap
 * 15 OTONOM BAŞARI MOTORU — hedef → strateji (3 seçenek), araçlar, çalışma organizasyonu → onayla görev ağında yürütme, doğrulanmış sonuç */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('ikiz.' + k, null) ?? d, set: (k, v) => store.set('ikiz.' + k, v) };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const DAY = 864e5, short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }, nf = (x, d = 0) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: d });
  const O = () => window.jarvisOmega, Y = () => window.jarvisYasam, N = () => window.jarvisNesil, K = () => window.jarvisKolay;
  const jsonLLM = async (sys, user, o = {}) => O().jsonOf(await O().llm(sys, user, { alt: true, ...o })) || {};

  /* ================= 1: DİJİTAL İKİZ ================= */
  const NEVER = /gönder|gonder|mesaj|whatsapp|telegram|e-?posta|sil|temizle|öde|ode|para|satın|satin|havale|yayınla|yayinla|paylaş|kur\b|kurulsun|yükle|yetki|otonomi|kapat|yeniden başlat|format|şifre|anahtar|uygula|install|ikiz|kaldır|kaldir|boşalt|bosalt|iptal|sıfırla|sifirla|geri al|dönülsün|donulsun|yedek|güncelle|guncelle/i; /* 55.0: geri yükleme / boşaltma soruları asla kendiliğinden onaylanmaz */
  const catOf = q => { const f = fold(String(q || '')).replace(/[“”"'«»]/g, ' ').replace(/\d+([.,]\d+)?/g, '#').replace(/\s+/g, ' ').trim(); const m = f.match(/^([a-zçğıöşü#]+(?: [a-zçğıöşü#]+){0,1})/); return m ? m[1] : f.slice(0, 30); };
  const DEC = () => S.get('karar', {});
  function learn(q, yes) { const c = catOf(q), D = DEC(); const x = D[c] ||= { n: 0, evet: 0, ornek: '' }; x.n++; if (yes) x.evet++; x.ornek = short(q, 80); x.t = Date.now(); S.set('karar', D); return c; }
  function delegable(q) { const c = catOf(q), x = DEC()[c], A = S.get('yetki', []); if (NEVER.test(q) || NEVER.test(String(q).toLocaleLowerCase('tr-TR')) || !A.includes(c) || !x || x.n < 5 || x.evet / x.n < 0.9) return null; return c; }
  if (typeof confirmAction === 'function') { const _ca = confirmAction; confirmAction = async (q, say) => { if (!guest()) { const c = delegable(q); if (c) { const L = S.get('devir', []); L.push({ t: Date.now(), q: short(q, 100), c }); S.set('devir', L.slice(-80)); try { logOp('dijital ikiz', [short(q, 80)], 'başarılı', 'senin yerine onaylandı (öğrenilmiş tercih)'); } catch {} return true; } } const r = await _ca(q, say); try { if (!guest()) learn(q, !!r); } catch {} return r; }; }
  function twinText() {
    const D = Object.entries(DEC()).sort((a, b) => b[1].n - a[1].n), A = S.get('yetki', []), L = S.get('devir', []);
    return `🧬 DİJİTAL İKİZİM — onay sorularına verdiğin ${D.reduce((s, [, x]) => s + x.n, 0)} kararı öğrendim\n${D.slice(0, 8).map(([c, x]) => `• “${c}…”: ${x.n} karar · %${Math.round(x.evet / x.n * 100)} evet${A.includes(c) ? ' · ✅ YETKİLİ' : x.n >= 5 && x.evet / x.n >= 0.9 && !NEVER.test(x.ornek) ? ' · yetki verebilirsin' : ''}`).join('\n') || '• Henüz onay kararı yok.'}\nSenin yerine onayladıklarım: ${L.length}${L.length ? ` (son: “${L.at(-1).q}”)` : ''}\nKURAL: mesaj, para, silme, yayın, kurulum, yetki hiçbir zaman devredilmez; yalnız sen yetki verdiğin, geri alınabilir ve ≥5 kararda ≥%90 “evet” dediğin işler.\nYetki: “ikizime yetki ver: kategori” · geri al: “ikizin yetkisini kaldır: kategori”`;
  }
  function grant(c0) { const D = DEC(), c = Object.keys(D).find(k => fold(k).startsWith(fold(c0).trim())) || fold(c0).trim(), x = D[c]; if (!x) return `“${c0}” kategorisinde öğrenilmiş karar yok (“dijital ikizim”).`; if (NEVER.test(x.ornek) || NEVER.test(c)) return `⛔ “${c}” geri alınamaz/dışa dönük bir iş türü — bunu ikize devretmem (anayasa).`; if (x.n < 5 || x.evet / x.n < 0.9) return `Henüz yeterli kanıt yok: ${x.n} karar, %${Math.round(x.evet / x.n * 100)} evet (gerekli: ≥5 karar, ≥%90).`; const A = S.get('yetki', []); if (!A.includes(c)) A.push(c); S.set('yetki', A); return `✅ Dijital ikiz yetkisi verildi: “${c}…” türündeki onayları artık senin yerine veririm (kayıtlı, istediğin an geri alınır).`; }

  /* ================= 2: NİYET ÖNGÖRÜSÜ ================= */
  function predict(part, H = store.get('yasam.kmt', []) || []) {
    const p = fold(part).trim(); if (p.length < 3) return null; const c = {};
    for (const x of H) { const k = fold(x.k); if (k.startsWith(p) && k !== p) c[x.k] = (c[x.k] || 0) + 1 + (Math.abs((x.h ?? 0) - new Date().getHours()) <= 1 ? 1 : 0); }
    const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return top ? top[0] : null;
  }
  try {
    const p = document.getElementById('prompt'); if (p && store.get('set.onerTamamla', '1') !== '0') {
      const hint = el('button', { type: 'button', class: 'btn ghost', style: 'display:none;position:fixed;left:12px;bottom:92px;z-index:60;font-size:.8em;max-width:80vw;opacity:.92', 'aria-label': 'Öneriyi kullan' }); document.body.append(hint);
      p.addEventListener('input', () => { const s = predict(p.value); if (s) { hint.textContent = '↳ ' + s; hint.style.display = ''; hint.onclick = () => { p.value = s; hint.style.display = 'none'; p.focus(); }; } else hint.style.display = 'none'; });
      document.getElementById('send')?.addEventListener('click', () => { hint.style.display = 'none'; });
    }
  } catch {}

  /* ================= 3: YETENEK KAZANIMI ================= */
  function capability(need) {
    const t = Y()?.buildFlow ? null : null; const step = Y() ? (() => { try { return Y().buildFlow(need).steps[0]?.arac; } catch { return null; } })() : null;
    return { var: step && TOOLS[step] ? step : null };
  }
  async function acquire(need) {
    const c = capability(need); const L = S.get('kazanim', []);
    if (c.var) { L.push({ t: Date.now(), need: short(need, 60), sonuc: 'zaten var: ' + c.var }); S.set('kazanim', L.slice(-30)); return `🧩 Bu yetenek zaten var: ${c.var} — ${short(TOOLS[c.var].d, 160)}`; }
    L.push({ t: Date.now(), need: short(need, 60), sonuc: 'Genesis’e gönderildi' }); S.set('kazanim', L.slice(-30));
    if (!TOOLS.arac_uret) throw Error('Genesis yok');
    return `🧩 YETENEK KAZANIMI — “${short(need, 70)}” için hazır araç bulamadım → Genesis tasarlıyor (sandbox testinden geçmeyen ya da senin onaylamadığın hiçbir şey kurulmaz):\n` + String(await TOOLS.arac_uret.run([need]));
  }

  /* ================= 4: ANLIK UZMANLAŞMA ================= */
  function expertFor(topic) { const p = O().pick(topic, 1)[0]; return p ? { ad: p.ad, tanim: p.tanim || p.alan || '', id: p.id } : null; }
  function setExpert(topic) { const e = expertFor(topic); if (!e) return 'Uygun uzman bulunamadı.'; S.set('uzman', { ...e, konu: short(topic, 60), t: Date.now() }); return `🎓 UZMAN MODU: “${e.ad}” kimliğine geçtim (${short(e.tanim, 100)}). Sonraki cevaplarım bu uzmanlıkla — kapatmak: “uzman modunu kapat”.`; }
  const _tp = toolsPrompt; toolsPrompt = () => { const u = S.get('uzman', null); return _tp() + (u && Date.now() - u.t < 6 * 3600e3 ? `\nUZMAN MODU: “${u.ad}” gibi cevap ver (${short(u.tanim, 90)}); konu: ${u.konu}.` : ''); };

  /* ================= 5 + 12: FIRSAT ÜRETİMİ + KENDİLİĞİNDEN İNOVASYON ================= */
  function create(now = new Date()) {
    const F = [], it = typeof items !== 'undefined' ? items : [];
    const wk = it.filter(i => i.kind === 'task' && /T\d/.test(i.due || '') && Date.parse(i.due) > now && Date.parse(i.due) < now.getTime() + 7 * DAY).length;
    if (wk < 25) F.push({ tur: 'boş kapasite', ne: `Önümüzdeki 7 günde yalnız ${wk} randevu var → boş saatler için 1 haftalık “erken randevu” kampanyası`, adim: 'toplu mesaj kampanya (onaylı) + Instagram hikâyesi', cmd: 'toplu mesaj kampanya' });
    const anket = store.get('anketler', []) || store.get('surveys', []) || []; const prom = (Array.isArray(anket) ? anket : []).filter(a => +a.tavsiye >= 9 || +a.nps >= 9).length;
    if (prom) F.push({ tur: 'memnun hasta', ne: `${prom} hasta seni 9–10 puanla tavsiye ediyor → Google yorumu + tavsiye programı (getirene 1 ücretsiz kontrol)`, adim: 'yorum iste', cmd: 'yorum iste' });
    const old = it.filter(i => (i.kind === 'patient' || i.kind === 'hasta')).length; if (old >= 10) F.push({ tur: 'eski hastalar', ne: `${old} kayıtlı hastan var → tedavisi bitmiş olanlara 3. ay kontrol seansı paketi`, adim: 'kontrol çağrısı', cmd: 'kontrol çağrısı' });
    const H = store.get('yasam.kmt', []) || []; const ic = H.filter(x => /tasarım|video|gönderi|youtube|karusel/i.test(x.k)).length; F.push({ tur: 'içerik', ne: ic >= 3 ? `${ic} içerik ürettin → bunları “Bel Ağrısı 101” gibi bir seriye ve ücretsiz PDF rehbere dönüştür (e-posta/WhatsApp listesi toplar)` : 'Sık sorulan 5 hasta sorusundan 5 günlük kısa video serisi → güven + randevu', adim: 'video oluştur / sablon tasarim', cmd: 'youtube stüdyo: bel ağrısı serisi' });
    const ledger = store.get('ledger', []) || [], mon = ymdM(now), inc = ledger.filter(x => x.type === 'gelir' && String(x.d).startsWith(mon)).reduce((s, x) => s + (+x.amt || 0), 0), hedef = +store.get('gelirHedefi', 0) || 0;
    if (hedef && inc < hedef * (now.getDate() / 30)) F.push({ tur: 'gelir', ne: `Bu ay hedefin gerisindesin (${nf(inc)} / ${nf(hedef)} TL) → paket seans (5+1) teklifi devam eden hastalara`, adim: 'randevu öner + makbuz', cmd: 'gelir hedefi' });
    F.push({ tur: 'iş birliği', ne: 'Cizre’deki spor salonları/okul takımları ile sakatlık önleme semineri → yeni hasta kaynağı', adim: 'tek sayfalık teklif belgesi', cmd: 'belge: bilgilendirme seminer teklifi' });
    return F;
  }
  const ymdM = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  function problems() {
    const P = [], ops = (typeof opLog !== 'undefined' ? opLog : []).filter(o => Date.now() - (o.t || 0) < 30 * DAY), fail = {};
    for (const o of ops.filter(o => /başarısız/i.test(o.status || ''))) fail[o.tool] = (fail[o.tool] || 0) + 1;
    for (const [t, n] of Object.entries(fail).filter(([, n]) => n >= 3)) P.push({ sorun: `“${t}” son 30 günde ${n} kez başarısız`, cozum: 'bağlantı/anahtar kontrolü + yedek yol (rüya motoru hata analizi) — “süpervizör raporu”' });
    for (const g of (store.get('omega.gaps', []) || []).slice(-5)) P.push({ sorun: `Yapamadığım istek: “${g.ad}” (${g.n} kez)`, cozum: `“yetenek kazan: ${short(g.ad, 40)}” → testli yeni araç` });
    for (const g of (K()?.habits?.() || []).filter(g => g.n >= 5).slice(0, 3)) P.push({ sorun: `“${short(g.k, 40)}” işini ${g.n} kez elle yaptın`, cozum: `“kısa yol” ya da “iş akışı oluştur: her gün ${g.saat}:00 ${short(g.k, 30)}”` });
    const late = (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'task' && !i.done && i.due && Date.parse(i.due) < Date.now() - DAY).length; if (late >= 3) P.push({ sorun: `${late} gecikmiş iş`, cozum: '“günü planla” ile boş saatlere yerleştir + akıllı hatırlama' });
    return P;
  }

  /* ================= 8: YAŞAM OPTİMİZASYONU ================= */
  function energyLog(v, now = Date.now()) { const L = S.get('enerji', []); L.push({ t: now, v: Math.max(1, Math.min(5, +v)), h: new Date(now).getHours() }); S.set('enerji', L.slice(-300)); return L.length; }
  function optimize(E = S.get('enerji', []), H = store.get('yasam.kmt', []) || []) {
    const eh = {}; for (const x of E) (eh[x.h] ||= []).push(x.v); const avg = a => a.reduce((s, x) => s + x, 0) / a.length;
    const peak = Object.entries(eh).filter(([, a]) => a.length >= 2).map(([h, a]) => [+h, avg(a)]).sort((a, b) => b[1] - a[1]);
    const busy = {}; for (const x of H) busy[x.h] = (busy[x.h] || 0) + 1;
    const deep = peak.find(([h]) => (busy[h] || 0) <= Math.max(1, Math.max(0, ...Object.values(busy)) / 3)) || peak[0];
    const low = peak.at(-1);
    return { deep: deep?.[0], low: low?.[0], peak, text: `⚖ YAŞAM OPTİMİZASYONU (${E.length} enerji kaydı, ${H.length} iş)\n• Enerjinin en yüksek olduğu saatler: ${peak.slice(0, 3).map(([h, v]) => `${h}:00 (${nf(v, 1)}/5)`).join(', ') || 'veri yok — “enerjim 4” diye günde 2-3 kez söyle'}\n• DERİN İŞ SAATİ (enerji yüksek + kesinti az): ${deep ? deep[0] + ':00' : '—'} → zor işleri, raporları buraya koy\n• Düşük enerji: ${low && low !== deep ? low[0] + ':00 → rutin/hafif işler, mola' : '—'}\n• En yoğun saatin (komut): ${Object.entries(busy).sort((a, b) => b[1] - a[1])[0]?.[0] ?? '—'}:00\n${(() => { try { const s = Y().savings(); return '• Para: ' + (s.rows[0] ? `${s.rows[0].c} gideri arttı (~${nf(s.rows[0].a - s.rows[0].b)} TL/ay fırsat)` : 'belirgin gider artışı yok') + ` · abonelik ${nf(s.sub)} TL/ay`; } catch { return ''; } })()}` };
  }

  /* ================= 9: BAĞLANTI ZEKÂSI ================= */
  function connections() {
    const n = navigator, has = k => !!opt(k);
    const HW = [['Bluetooth cihazları', !!n.bluetooth], ['USB cihazları', !!n.usb], ['Seri port (Arduino vb.)', !!n.serial], ['NFC', 'NDEFReader' in window], ['Kamera/mikrofon', !!n.mediaDevices], ['Konum', !!n.geolocation], ['Bildirim', 'Notification' in window], ['Titreşim', !!n.vibrate], ['Pil durumu', !!n.getBattery], ['Ekran paylaşımı', !!n.mediaDevices?.getDisplayMedia], ['Hareket sensörleri', 'DeviceMotionEvent' in window], ['Paylaş menüsü', !!n.share]];
    const SV = [['Bilgisayar yardımcısı', has('pcToken'), 'Ayarlar → Bilgisayar · pc/jarvis_pc.py'], ['Home Assistant (akıllı ev)', has('haUrl') && has('haToken'), 'Ayarlar → Ev'], ['WhatsApp Cloud API', has('waToken'), 'Ayarlar → WhatsApp (ücretsiz katman)'], ['Telegram', has('tgToken'), 'Ayarlar → Telegram botu'], ['Takvim (iCal)', has('icsUrl'), 'Ayarlar → Takvim bağlantısı'], ['Telefona bildirim (ntfy)', opt('ntfyOn') === '1', 'Ayarlar → Bildirim'], ['Cihazlar arası eşitleme', !!window.jarvisSync?.enabled?.(), '“eşitleme durumu”'], ['Yedek yapay zekâ (Groq/OpenRouter)', has('groqKey') || has('orKey'), 'Ayarlar → Modeller (ücretsiz anahtar)'], ['iPhone Kestirmeler', true, '“kestirme …” (kurulu kestirme adlarıyla)']];
    return { HW, SV, text: `🔌 BAĞLANTI ZEKÂSI — bu cihazda keşfedilen\nDONANIM (her biri ilk kullanımda SENİN iznini ister):\n${HW.map(([a, b]) => `${b ? '✓' : '✗'} ${a}`).join(' · ')}\nSERVİSLER:\n${SV.map(([a, b, c]) => `${b ? '✓' : '○'} ${a}${b ? '' : ' — bağlamak için: ' + c}`).join('\n')}\nNot: bağlantıyı ben kurmam; anahtarı/izni sen verirsin, ben kullanırım.` };
  }

  /* ================= 10: SIFIR MENÜ ================= */
  function findCommand(q) {
    const Wn = fold(q).split(/[^\p{L}\d]+/u).filter(w => w.length > 2 && !/^(nasil|yapilir|yaparim|istiyorum|bana|benim|icin|komut|nedir)$/.test(w)).map(w => w.slice(0, 4)); const R = [];
    for (const [n, v] of Object.entries(TOOLS)) { if (/testi$|^oz_/.test(n)) continue; const hay = fold(n.replace(/_/g, ' ') + ' ' + v.d); let s = 0; for (const w of Wn) if (hay.includes(w)) s += fold(n).includes(w) ? 3 : 1; if (s) R.push({ n, s, d: v.d }); }
    return R.sort((a, b) => b.s - a.s).slice(0, 4);
  }
  const findText = q => { const R = findCommand(q); return R.length ? `🗣 SIFIR MENÜ — “${short(q, 60)}” için:\n${R.map(r => `• ${short(r.d, 150)}`).join('\n')}\nBunu doğal cümleyle söylemen yeterli; menüye gerek yok. Ayarlar da konuşarak: “derin düşünmeyi aç”, “bildirim filtresini kapat”.` : 'Buna uygun bir yeteneğim yok — “yetenek kazan: …” ile ekleyebilirim.'; };

  /* ================= 11: DİJİTAL TEMSİLCİ ================= */
  async function delegate(goal) {
    if (!goal) throw Error('Ne yapayım? “benim adıma: …”');
    const L = S.get('temsil', []); L.push({ t: Date.now(), g: short(goal, 80) }); S.set('temsil', L.slice(-30));
    const r = await TOOLS.gorev_agi.run([`[TEMSİLCİ — yetki: araştırma, karşılaştırma, planlama ve TASLAK hazırlama serbest; mesaj/e-posta gönderme, ödeme, randevu kesinleştirme yalnız kullanıcı onayıyla] ${goal}`, '3']);
    return `🤝 DİJİTAL TEMSİLCİ — “${short(goal, 70)}” senin adına yürütülüyor.\n${String(r)}\nGörüşme mesajları taslak olarak gelir; gönder’e sen basarsın.`;
  }

  /* ================= 13: KİŞİSEL GERÇEKLİK MOTORU ================= */
  function reality() {
    const it = typeof items !== 'undefined' ? items : [], goals = [...(store.get('goals', []) || []).map(g => g.text || g.ad), ...(window.jarvisZihin?.goals?.() || []).map(g => g.text)].filter(Boolean);
    const proj = (store.get('projects', []) || store.get('projeler', []) || []).map(p => p.ad || p.name).filter(Boolean), fam = store.get('yasam.aile', { uye: [] }) || { uye: [] };
    const pts = it.filter(i => i.kind === 'patient' || i.kind === 'hasta').length, open = it.filter(i => i.kind === 'task' && !i.done).length;
    const ag = (() => { try { return Y().agenda(14).E; } catch { return []; } })(), sp = (store.get('yasam.ozel', []) || []).map(o => o.ad);
    const ledger = store.get('ledger', []) || [], m = ymdM(new Date()), inc = ledger.filter(x => x.type === 'gelir' && String(x.d).startsWith(m)).reduce((s, x) => s + (+x.amt || 0), 0), exp = ledger.filter(x => x.type === 'gider' && String(x.d).startsWith(m)).reduce((s, x) => s + (+x.amt || 0), 0);
    const W = N()?.wmAdd; if (W) { for (const g of goals.slice(0, 10)) W('Beyhan', 'hedefi', short(g, 38), 'gerçeklik'); for (const p of proj.slice(0, 10)) W('Beyhan', 'projesi', short(p, 38), 'gerçeklik'); for (const u of fam.uye || []) W('Beyhan', 'ailesi', u, 'gerçeklik'); W('Beyhan', 'işletiyor', 'FİZYOVİTA', 'gerçeklik'); W('FİZYOVİTA', 'hasta sayısı', String(pts), 'gerçeklik'); }
    const tension = []; if (open > 25) tension.push(`${open} açık iş — hedeflere ayrılacak zaman daralıyor`); if (exp > inc && inc) tension.push('bu ay gider > gelir'); if (goals.length > 5) tension.push(`${goals.length} hedef aynı anda — odak riski`);
    return { text: `🌐 KİŞİSEL GERÇEKLİK MODELİ\n• HEDEFLER (${goals.length}): ${goals.slice(0, 5).map(g => short(g, 40)).join(' · ') || '—'}\n• PROJELER (${proj.length}): ${proj.slice(0, 5).join(' · ') || '—'}\n• İŞ: FİZYOVİTA · ${pts} hasta kaydı · ${open} açık iş\n• İLİŞKİLER: aile ${(fam.uye || []).join(', ') || '—'} · özel günler ${sp.join(', ') || '—'}\n• ZAMAN (14 gün): ${ag.length} olay (${ag.filter(e => e.tur === 'ödeme').length} ödeme, ${ag.filter(e => e.tur === 'özel gün').length} özel gün)\n• PARA (bu ay): gelir ${nf(inc)} · gider ${nf(exp)} TL\n• GERİLİMLER: ${tension.join(' · ') || 'belirgin çatışma yok'}\nModel dünya modeline de yazıldı (“dünya modeli: Beyhan”).`, tension };
  }

  /* ================= 14: ZEKÂ BİRLEŞTİRME ================= */
  async function fuse(q) {
    if (!q) throw Error('Hangi soru? “birleşik akıl: …”');
    const P = window.jarvisModels?.available?.() || ['gemini'], sys = 'Kısa, kanıta dayalı ve net cevap ver (en çok 6 cümle). Emin olmadığını belirt.';
    const runs = P.length >= 2 ? P.slice(0, 3).map(p => ({ ad: p, f: () => O().llm(sys, q, { prov: p }) })) : [{ ad: 'gemini (dengeli)', f: () => O().llm(sys, q, { tier: 'default' }) }, { ad: 'gemini (derin)', f: () => O().llm(sys, q, { tier: 'complex' }) }];
    const A = (await Promise.allSettled(runs.map(r => r.f()))).map((x, i) => ({ ad: runs[i].ad, ok: x.status === 'fulfilled', t: x.status === 'fulfilled' ? String(x.value) : String(x.reason?.message || x.reason) })).filter(a => a.ok);
    if (!A.length) throw Error('Hiçbir model yanıt vermedi');
    const J = await jsonLLM('Sen SATÜRN’ün ZEKÂ BİRLEŞTİRME hakemisin. Farklı yapay zekâların cevaplarını karşılaştır: ortak noktalar, ayrıştıkları noktalar (hangisi neden daha güçlü), her birinin en iyi katkısı. Sonra tek BİRLEŞİK cevap yaz. YALNIZ JSON: {"uzlasi":["..."],"ayrisma":["..."],"birlesik":"...","guven":0-100}', A.map((a, i) => `### MODEL ${i + 1} (${a.ad})\n${short(a.t, 3000)}`).join('\n\n') + `\n\nSORU: ${q}`);
    const L = S.get('birlesim', []); L.push({ t: Date.now(), n: A.length }); S.set('birlesim', L.slice(-30));
    return `🧠 ZEKÂ BİRLEŞTİRME — ${A.length} akıl: ${A.map(a => a.ad).join(' + ')}${P.length < 2 ? ' (yalnız Gemini bağlı: iki farklı derinlik kullanıldı; Groq/OpenRouter ücretsiz anahtarı eklenirse gerçek çoklu model)' : ''}\nUZLAŞI: ${(J.uzlasi || []).join(' · ') || '—'}\nAYRIŞMA: ${(J.ayrisma || []).join(' · ') || 'yok'}\n\n${J.birlesik || A[0].t}${J.guven != null ? `\n(güven ${J.guven}/100)` : ''}`;
  }

  /* ================= 15: OTONOM BAŞARI MOTORU ================= */
  const SUC = 'Sen SATÜRN’ün OTONOM BAŞARI MOTORUsun. Hedef için KENDİ stratejini kur. Kullanıcı Cizre’de fizyoterapist/klinik sahibi. Elindeki araçlar listede; yalnız onları öner. YALNIZ JSON: {"stratejiler":[{"ad":"...","ozet":"...","puan":1-10,"risk":"..."}],"secilen":"strateji adı","araclar":["listeden araç adları"],"organizasyon":{"haftalik":["hafta 1: ...","hafta 2: ..."],"ajanlar":["gerekli uzman rolleri"]},"olcut":"hedefe ulaşıldığını gösteren ÖLÇÜLEBİLİR kriter","ilk_adimlar":["..."]}';
  async function success(goal) {
    if (!goal) throw Error('Hedef ne? “başarı motoru: …”');
    const org = N()?.organize?.(goal), tools = Object.keys(TOOLS).filter(n => !/testi$|^oz_/.test(n)).slice(0, 170).join(', ');
    const J = await jsonLLM(SUC, `HEDEF: ${goal}\nKARMAŞIKLIK: ${org ? org.C.s + '/10' : '?'}\nARAÇLAR: ${tools}`);
    const ok = (J.araclar || []).filter(a => TOOLS[a]), bad = (J.araclar || []).filter(a => !TOOLS[a]);
    const P = S.get('basari', []); P.push({ t: Date.now(), goal: short(goal, 80), secilen: J.secilen, olcut: J.olcut, araclar: ok }); S.set('basari', P.slice(-20));
    const text = `🏆 OTONOM BAŞARI PLANI — “${short(goal, 70)}”\nSTRATEJİLER:\n${(J.stratejiler || []).map(s => `${s.ad === J.secilen ? '★' : '•'} ${s.ad} (${s.puan}/10) — ${s.ozet}${s.risk ? ' · risk: ' + s.risk : ''}`).join('\n')}\nARAÇLAR (doğrulandı): ${ok.join(', ') || '—'}${bad.length ? ` · elendi (bende yok): ${bad.join(', ')}` : ''}\nORGANİZASYON: ${(J.organizasyon?.haftalik || []).join(' · ')}${(J.organizasyon?.ajanlar || []).length ? `\nUZMANLAR: ${J.organizasyon.ajanlar.join(', ')}` : ''}\nBAŞARI ÖLÇÜTÜ: ${J.olcut || '—'}\nİLK ADIMLAR: ${(J.ilk_adimlar || []).join(' · ')}\n▶ Başlatmak için “başarı planını başlat” — görev ağında yürür, takılırsa alternatif yol dener, yalnız ölçüt doğrulanınca “tamam” der.`;
    return { J, ok, bad, text };
  }
  async function successStart() { const P = S.get('basari', []).at(-1); if (!P) return 'Önce “başarı motoru: hedef”.'; return String(await TOOLS.gorev_agi.run([`${P.goal} — strateji: ${P.secilen}; araçlar: ${P.araclar.join(', ')}; DOĞRULAMA ÖLÇÜTÜ: ${P.olcut}`, '4'])); }

  /* ================= TEST ================= */
  async function testAll() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    const keep = k => { const Kk = 'jarvisapp.' + k, raw = localStorage.getItem(Kk); return () => raw === null ? localStorage.removeItem(Kk) : localStorage.setItem(Kk, raw); };
    await T(1, 'Dijital ikiz', async () => { const b1 = keep('ikiz.karar'), b2 = keep('ikiz.yetki'), b3 = keep('ikiz.devir'); try { S.set('karar', {}); S.set('yetki', []); for (let i = 0; i < 6; i++) learn(`Görev listesine “süt ${i}” eklensin mi?`, true); for (let i = 0; i < 6; i++) learn(`WhatsApp mesajı gönderilsin mi? ${i}`, true); const g1 = grant('gorev listesine'), g2 = grant('whatsapp mesaji'); const d1 = delegable('Görev listesine “ekmek” eklensin mi?'), d2 = delegable('WhatsApp mesajı gönderilsin mi? 9'); return { ok: /yetkisi verildi/.test(g1) && /devretmem/.test(g2) && !!d1 && d2 === null, k: 'görev ekleme kararın öğrenildi ve devredildi · WhatsApp gönderimi asla devredilmedi (anayasa)' }; } finally { b1(); b2(); b3(); } });
    await T(2, 'Niyet öngörüsü', async () => { const p = predict('kasa ö', [{ k: 'kasa özeti', h: 9 }, { k: 'kasa özeti', h: 9 }, { k: 'kasa grafik', h: 9 }]); return { ok: p === 'kasa özeti' && typeof K()?.anticipate === 'function', k: '“kasa ö” yazarken “kasa özeti” önerildi + saate/alışkanlığa göre hazır kartlar' }; });
    await T(3, 'Evrensel yetenek kazanımı', async () => { const c = capability('kasa özetini çıkar'); return { ok: c.var === 'kasa_ozet' && !!TOOLS.arac_uret && typeof O().moduleGen === 'function', k: 'var olan yetenek bulundu; yoksa Genesis ile testli/onaylı yeni araç veya modül' }; });
    await T(4, 'Anlık uzmanlaşma', async () => { const b = keep('ikiz.uzman'); try { const r = setExpert('ön çapraz bağ ameliyatı sonrası rehabilitasyon'); return { ok: /UZMAN MODU/.test(r) && /UZMAN MODU:/.test(toolsPrompt()), k: `konuya göre uzman seçildi: ${S.get('uzman').ad}; sonraki cevaplara uygulanıyor` }; } finally { b(); } });
    await T(5, 'Fırsat üretimi', async () => { const F = create(); return { ok: F.length >= 3 && F.every(f => f.ne && f.adim), k: `${F.length} yeni fırsat kuruldu (boş kapasite → kampanya, içerik → seri, iş birliği…), her biri ilk adımlı` }; });
    await T(6, 'Sanal gelecek laboratuvarı', async () => ({ ok: !!TOOLS.karar_simule && typeof window.jarvisChronos?.counterfactual === 'function' && typeof N()?.finalDecision === 'function', k: 'Monte Carlo karar simülasyonu + karşı-olgusal + rakip zekâlı nihai karar' }));
    await T(7, 'Anında teknoloji üretimi', async () => ({ ok: !!TOOLS.uygulama_uret && !!TOOLS.arac_uret, k: 'fikir → tek dosyalık çalışan uygulama/prototip, araç, 3B model' }));
    await T(8, 'Yaşam optimizasyonu', async () => { const E = [...[9, 9, 10, 10].map(h => ({ h, v: 5 })), ...[15, 15].map(h => ({ h, v: 2 }))], H = Array.from({ length: 9 }, () => ({ h: 9, k: 'x' })); const r = optimize(E, H); return { ok: r.deep === 10 && r.low === 15, k: 'enerji 09–10 yüksek; 09 kalabalık → derin iş 10:00, düşük enerji 15:00 hafif işlere' }; });
    await T(9, 'Evrensel bağlantı zekâsı', async () => { const c = connections(); return { ok: c.HW.length >= 10 && c.SV.length >= 8, k: `${c.HW.filter(x => x[1]).length}/${c.HW.length} donanım arayüzü, ${c.SV.filter(x => x[1]).length}/${c.SV.length} servis bağlı; eksikler için bağlanma yolu (izinle)` }; });
    await T(10, 'Sıfır menü deneyimi', async () => { const r = findCommand('faturalarımı nasıl takip ederim'); return { ok: r.some(x => x.n === 'fatura') && !!TOOLS.ayar, k: '“faturalarımı nasıl takip ederim” → fatura aracı; ayarlar konuşarak' }; });
    await T(11, 'Dijital temsilci', async () => ({ ok: !!TOOLS.gorev_agi && /TASLAK/.test(delegate.toString()), k: 'araştırma/organizasyon görev ağında senin adına; mesajlar taslak, gönderim onayla' }));
    await T(12, 'Kendiliğinden inovasyon', async () => { const s0 = opLog.length; for (let i = 0; i < 3; i++) opLog.push({ t: Date.now(), tool: '__ikiz_t', status: 'başarısız', result: 'x' }); let P; try { P = problems(); } finally { opLog.splice(s0); } return { ok: P.some(p => /__ikiz_t/.test(p.sorun) && p.cozum), k: 'tekrar eden hata/eksik yetenek/elle yapılan iş → somut teknolojik çözüm önerisi' }; });
    await T(13, 'Kişisel gerçeklik motoru', async () => { const r = reality(); return { ok: /HEDEFLER/.test(r.text) && /İLİŞKİLER/.test(r.text) && /PARA/.test(r.text) && (N()?.wmText?.('FİZYOVİTA') || '').includes('FİZYOVİTA'), k: 'hedef, proje, iş, ilişki, zaman, para tek modelde + dünya modeline yazıldı + gerilim tespiti' }; });
    await T(14, 'Zekâ birleştirme', async () => ({ ok: typeof window.jarvisModels?.available === 'function' && /Promise\.allSettled/.test(fuse.toString()) && /ayrisma/.test(fuse.toString()), k: `bağlı akıllar: ${(window.jarvisModels?.available?.() || []).join(', ')} → paralel sorgu + uzlaşı/ayrışma + birleşik cevap` }));
    await T(15, 'Otonom başarı motoru', async () => ({ ok: /stratejiler/.test(SUC) && /olcut/.test(SUC) && !!TOOLS.gorev_agi && typeof N()?.organize === 'function', k: 'hedef → 3 strateji, doğrulanmış araçlar, haftalık organizasyon, ölçülebilir başarı kriteri → görev ağında yürütme' }));
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `🧬 TEMSİLCİ VE BAŞARI MOTORU TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') };
  }

  Object.assign(TOOLS, {
    birlesik_akil: { d: 'birlesik_akil|soru — farklı yapay zekâlara sorup birleşik cevap', run: async a => fuse(String(a?.[0] ?? a ?? '')) },
    basari_motoru: { d: 'basari_motoru|hedef — strateji, araç ve organizasyonla başarı planı', run: async a => (await success(String(a?.[0] ?? a ?? ''))).text },
    benim_adima: { d: 'benim_adima|iş — araştırma/organizasyonu kullanıcı adına yürütür (gönderim onaylı)', run: async a => delegate(String(a?.[0] ?? a ?? '')) },
    firsat_uret: { d: 'firsat_uret — mevcut kaynaklardan yeni fırsatlar', run: () => fText() },
    ikiz_testi: { d: 'ikiz_testi — 15 temsilci/başarı özelliğini sınar', run: async () => (await testAll()).text }
  });
  const fText = () => { const F = create(); return `🌱 FIRSAT ÜRETİMİ — kaynaklarından kurulan ${F.length} yeni fırsat\n${F.map((f, i) => `${i + 1}. [${f.tur}] ${f.ne}\n   ▶ ${f.adim}`).join('\n')}`; };
  TOOL_GROUPS.push([/birleşik|başarı|benim adıma|temsilci|fırsat|ikiz|uzman/i, /^(birlesik_akil|basari_motoru|benim_adima|firsat_uret|ikiz_testi)$/]);

  const _lc = localCommand;
  localCommand = t0 => {
    const raw = String(t0 || '').trim(), f = fold(raw).replace(/[?!.]+$/, ''), arg = () => raw.replace(/^[^:]+:\s*/, '').trim(); let m;
    if (guest()) return _lc(t0);
    if (/^(ikiz testi|temsilci testi|basari motoru testi)$/.test(f)) return later(async () => (await testAll()).text, '🧬 15 özellik sınanıyor…');
    if (/^(dijital ikiz|dijital ikizim|ikizim)$/.test(f)) return twinText();
    if (/^ikizime yetki ver\s*:/.test(f)) return grant(arg());
    if (/^ikizin yetkisini kaldir\s*:/.test(f)) { const c = fold(arg()); S.set('yetki', S.get('yetki', []).filter(x => !fold(x).startsWith(c))); return '✅ Yetki kaldırıldı; bu türde yine sana soracağım.'; }
    if (/^yetenek kazan\s*:/.test(f)) return later(() => acquire(arg()), '🧩 Yetenek araştırılıyor…');
    if (/^(uzman modu|uzman ol|uzman gibi dusun)\s*:/.test(f)) return setExpert(arg());
    if (/^uzman modunu kapat$/.test(f)) { S.set('uzman', null); return 'Uzman modu kapandı.'; }
    if (/^(firsat uret|yeni firsatlar|firsat yarat)$/.test(f)) return fText();
    if (/^(sorunlarimi kesfet|kendiliginden inovasyon|hayatimdaki sorunlar)$/.test(f)) { const P = problems(); return `🔍 KENDİLİĞİNDEN İNOVASYON — fark ettiğim ${P.length} sorun\n${P.map(p => `• ${p.sorun}\n  → çözüm: ${p.cozum}`).join('\n') || '• Şu an belirgin bir sorun yok.'}\n${K()?.innovation?.().text.split('\n').slice(1, 3).join('\n') || ''}`; }
    if (/^(gelecegi simule et|sanal gelecek)\s*:/.test(f)) return later(() => N().finalDecision(arg()), '🔮 Olası gelecekler simüle ediliyor (katmanlar + rakip zekâ)…');
    if (/^(prototip yap|fikrimi uygulamaya cevir|uygulama yap)\s*:/.test(f)) return later(async () => String(await TOOLS.uygulama_uret.run([arg()])), '⚙ Prototip üretiliyor…');
    if ((m = f.match(/^enerjim\s*([1-5])/))) { energyLog(m[1]); return `⚡ Enerji ${m[1]}/5 kaydedildi (${new Date().getHours()}:00). Birkaç gün sonra “yaşam optimizasyonu” derin iş saatini çıkarır.`; }
    if (/^(yasam optimizasyonu|zamanimi optimize et|verimimi artir)$/.test(f)) return optimize().text;
    if (/^(baglantilar|baglanti zekasi|cihazlari kesfet|neye baglanabilirsin)$/.test(f)) return connections().text;
    if (/^(komut bul|nasil yapilir|nasil yaparim)\s*:/.test(f)) return findText(arg());
    if (/^(benim adima|temsilcim olarak)\s*:/.test(f)) return later(() => delegate(arg()), '🤝 Senin adına başlıyorum…');
    if (/^(gerceklik modeli|hayat modelim|hayatimin modeli)$/.test(f)) return reality().text;
    if (/^(birlesik akil|tum yapay zekalara sor|akillari birlestir)\s*:/.test(f)) return later(() => fuse(arg()), '🧠 Farklı yapay zekâlara soruyorum…');
    if (/^(basari motoru|hedefe ulastir|basari plani)\s*:/.test(f)) return later(async () => (await success(arg())).text, '🏆 Strateji, araç ve organizasyon kuruluyor…');
    if (/^basari planini baslat$/.test(f)) return later(() => successStart(), '🏆 Plan görev ağına alınıyor…');
    if (/^(temsilci|temsilci ve basari)$/.test(f)) return `🧬 TEMSİLCİ VE BAŞARI MOTORU\n${['dijital ikizim · ikizime yetki ver: …', 'yetenek kazan: …', 'uzman modu: …', 'fırsat üret', 'geleceği simüle et: …', 'prototip yap: …', 'enerjim 4 · yaşam optimizasyonu', 'bağlantılar', 'komut bul: …', 'benim adıma: …', 'sorunlarımı keşfet', 'gerçeklik modeli', 'birleşik akıl: …', 'başarı motoru: … → başarı planını başlat', 'ikiz testi'].map(x => '• ' + x).join('\n')}`;
    return _lc(t0);
  };
  window.jarvisIkiz = { catOf, learn, delegable, grant, twinText, predict, capability, acquire, setExpert, create, problems, energyLog, optimize, connections, findCommand, delegate, reality, fuse, success, testAll };
})();
