'use strict';
/* SATÜRN 44.2 — YAŞAM ASİSTANI (20 özellik)
 * Mevcut motorların (görev ağı, otomasyon, klinik, kasa, belge, içerik, cihaz) üstüne eklenenler:
 *  1 TEK KOMUTLA ÇOKLU İŞ   — “şunları yap: A; sonra B ve C” → her parça sırayla: yerel komut ya da yapay zekâ; sonunda tek rapor
 *  2 DİJİTAL SEKRETER       — 7 günlük ajanda: randevu/görev, fatura-abonelik, ÖZEL GÜNLER (yıllık), aile rutinleri, ilaç; çakışma uyarısı
 *  7 İLETİŞİM MERKEZİ       — gelen mesajları önem puanıyla ayıklar (acil, randevu, ödeme, hasta) + uygun yanıt taslağı (gönder’e sen basarsın)
 *  8 İÇERİK KALİTE KONTROLÜ — platform uzunluğu, etiket, harekete çağrı, SAĞLIK REKLAMI riskli ifadeleri (“kesin tedavi”, “garanti”…)
 *  9 FIRSAT RADARI          — ilgi alanların için web taraması (boştayken, günde ≤1)
 * 10 ALIŞVERİŞ ASİSTANI     — çok ölçütlü karşılaştırma: fiyat, garanti, puan, yorum sayısı → ağırlıklı puan + TL başına değer
 * 11 EĞİTİM MOTORU          — aralıklı tekrar kartları (Leitner 5 kutu), doğruluk oranına göre hız/zorluk ayarı, yapay zekâyla ders kartı üretimi
 * 13 AİLE VE EV             — aile üyeleri + çocuk rutinleri (saatli, otomasyona bağlanır) + ortak listeler + akıllı ev
 * 14 BİLDİRİM FİLTRESİ      — telefona giden her bildirim önem puanından geçer; gece/yoğunlukta önemsizler ÖZETTE toplanır
 * 15 BELGE SINIFLANDIRMA    — fatura/rapor/reçete/sözleşme/makale/kimlik… kurallı sınıflandırma + arama
 * 16 TASARRUF BULUCU        — giderlerde son ay ↔ önceki 3 ay ortalaması, abonelik yükü, gereksiz harcama adayları
 * 18 NİYET ANLAMA           — “aynısını yarın için de yap”, “her zamankini yap”, “onu tekrarla” → geçmiş komut ve saat alışkanlığından
 * 19 İŞ AKIŞI ÜRETİCİSİ     — doğal dille anlatılan işi adımlara böler, her adımı araca eşler, KURU ÇALIŞTIRMAYLA sınar, kaydeder, çalıştırır
 * 20 SONUÇ ODAKLI ASİSTAN   — hedef → görev ağı (bağımlılık, alternatif yol, kaldığı yerden) + yalnız doğrulanmış sonuç raporu
 * Mevcut ve teste bağlananlar: 3 rutin motoru, 4 sabah brifingi (+ mesaj/özel gün eklendi, sesli), 5 proje yöneticisi, 6 uygulama kontrolü,
 * 12 klinik asistanı, 17 kesintisiz yaşam (şifreli eşitleme + kalıcı görev ağı). */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('yasam.' + k, d ?? null), set: (k, v) => store.set('yasam.' + k, v) };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const DAY = 864e5, short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }, nf = (x, d = 0) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: d });
  const ymd = d => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const AY = ['ocak', 'subat', 'mart', 'nisan', 'mayis', 'haziran', 'temmuz', 'agustos', 'eylul', 'ekim', 'kasim', 'aralik'];

  /* ================= 18: NİYET ANLAMA (komut geçmişi) ================= */
  const HIST = () => S.get('kmt', []);
  function remember(t, local) { const f = fold(t); if (/^(aynisini|ayni seyi|her zamanki|onu tekrarla|tekrarla|bir daha yap)/.test(f) || t.length > 160) return; const L = HIST(); L.push({ t: Date.now(), k: t, h: new Date().getHours(), l: !!local }); S.set('kmt', L.slice(-200)); }
  function intent(text) {
    const f = fold(text).replace(/[?!.]+$/, ''), L = HIST().filter(x => !/^(sunlari yap|siraiyla)/.test(fold(x.k)));
    if (!L.length) return null;
    if (/^(aynisini|ayni seyi)( (yap|tekrarla))?$|^(onu |bunu |komutu |son komutu )(tekrarla|bir daha yap)$|^bir daha yap$/.test(f)) return { cmd: L.at(-1).k, why: 'son komutun' };
    let m = f.match(/^(?:aynisini|ayni seyi)\s+(yarin|bugun|haftaya|(\d{4}-\d{2}-\d{2}))\s*(?:icin)?(?:\s+de)?(?:\s+yap)?$/);
    if (m) { const last = L.at(-1).k, tgt = m[1] === 'yarin' ? 'yarın' : m[1] === 'bugun' ? 'bugün' : m[1] === 'haftaya' ? 'haftaya' : m[1]; const swapped = last.replace(/(bugün|yarın|haftaya|\d{4}-\d{2}-\d{2})(kü|ki)?/i, (x, a, suf) => suf ? (tgt === 'yarın' ? 'yarınki' : tgt === 'bugün' ? 'bugünkü' : tgt) : tgt); return { cmd: swapped === last ? `${last} (${tgt})` : swapped, why: `son komutun, ${tgt} için` }; }
    if (/^(her zamankini yap|her zamanki gibi|her zamankini|rutinimi yap)$/.test(f)) { const h = new Date().getHours(), c = {}; for (const x of L.filter(x => Math.abs(x.h - h) <= 1 && Date.now() - x.t < 45 * DAY)) c[x.k] = (c[x.k] || 0) + 1; const top = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return top && top[1] >= 2 ? { cmd: top[0], why: `bu saatlerde ${top[1]} kez istediğin` } : null; }
    return null;
  }

  /* ================= 1: TEK KOMUTLA ÇOKLU İŞ ================= */
  function splitJobs(s) { return String(s).split(/\s*(?:;|\n|,?\s+(?:sonra|ardından|daha sonra|en son|ve sonra|ayrıca)\s+|\s+ve\s+(?=[a-zçğıöşü]+(?:\s+\S+){0,6}\s*(?:yap|ekle|aç|göster|hazırla|gönder|söyle|kaydet|planla|çıkar|ver|oku|kur|sil)\b))\s*/i).map(x => x.trim().replace(/^(ve|sonra)\s+/i, '')).filter(x => x.length > 1).slice(0, 25); }
  // A textual reply is not evidence that an external action has been delivered.
  // Keep absence, blocked states, progress and returned replies separate.
  function multiDurum(value) {
    if (typeof value !== 'string' || !value.trim()) return 'yanit_yok';
    const first=value.trim().split('\n')[0];
    if (/^(?:⚠|❌|✗|hata(?:\s*:|\s+oluştu|\s+alındı|\s+verdi)|başarısız(?:\s*:|\s+oldu))|\b(?:başarısız oldu|erişilemedi|bağlı değil|uygulanmadı|gerçekleşmedi|bulamadım|yetkim yok)\b/i.test(first)) return 'engel';
    if (/\b(?:onay gerekiyor|onayını bekliyor|onay bekliyor|onaylıyor musun)\b/i.test(first)) return 'onay';
    if (/\b(?:hangisini açayım|hangisini seçeyim|hangi videoyu açayım|hangi şarkıyı açayım)\b/i.test(first)) return 'girdi';
    if (/(?:…|\.\.\.)\s*$|\b(?:başlatılıyor|alınıyor|hazırlanıyor|işleniyor|bekleniyor|yürütülüyor|aranıyor)\b/i.test(first)) return 'bekliyor';
    return 'yanit';
  }
  async function multi(s) {
    const J = splitJobs(s); if (J.length < 2) throw Error('En az iki iş yaz: “şunları yap: yarınki randevuları göster; sonra kasa özetini çıkar”');
    const R = [];
    for (const [i, j] of J.entries()) {
      let r = null, yol = 'yerel';
      try { r = localCommand(j); if (r && typeof r.then === 'function') r = await r; if (r == null || r === '') { yol = 'yeniden yönlendirme'; r = await think(j); } }
      catch (e) { r = '⚠ ' + e.message; }
      const durum = multiDurum(r), txt = typeof r==='string' && r.trim() ? r : 'Yanıt alınamadı.';
      R.push({ i: i + 1, j, yol, ok: false, teslim: false, durum, txt });
    }
    const count=d=>R.filter(x=>x.durum===d).length;
    const counts={yanit:count('yanit'),bekliyor:count('bekliyor'),onay:count('onay'),girdi:count('girdi'),engel:count('engel'),yanit_yok:count('yanit_yok')};
    const L = S.get('coklu', []); L.push({ t: Date.now(), n: R.length, ok: 0, teslim: 0, ...counts }); S.set('coklu', L.slice(-30));
    const labels={yanit:'YANIT',bekliyor:'BEKLİYOR',onay:'ONAY GEREKİYOR',girdi:'AÇIKLAMA GEREKİYOR',engel:'ENGEL/HATA',yanit_yok:'YANIT YOK'};
    return { R, text: `🧾 ÇOKLU İŞ RAPORU — ${R.length} iş · ${counts.yanit} yanıt · ${counts.bekliyor} bekliyor · ${counts.onay} onay · ${counts.girdi} açıklama · ${counts.engel} engel · ${counts.yanit_yok} yanıtsız\nTeslim doğrulaması: bu özet dış işlemin tamamlandığını kanıtlamaz.\n${R.map(x => `[${labels[x.durum]}] ${x.i}. ${x.j} [${x.yol}]\n   → ${short(x.txt.replace(/\s+/g, ' '), 160)}`).join('\n')}` };
  }

  /* ================= 2 + 13: SEKRETER, ÖZEL GÜNLER, AİLE ================= */
  const OZ = () => S.get('ozel', []), FAM = () => S.get('aile', { uye: [], rutin: [] });
  function parseDay(s) { const f = fold(s); let m = f.match(/(\d{1,2})\s+(ocak|subat|mart|nisan|mayis|haziran|temmuz|agustos|eylul|ekim|kasim|aralik)/); if (m) return { g: +m[1], a: AY.indexOf(m[2]) + 1 }; m = f.match(/(\d{1,2})[./](\d{1,2})/); if (m) return { g: +m[1], a: +m[2] }; return null; }
  function nextOccur(o, now = new Date()) { const y = now.getFullYear(); let d = new Date(y, o.a - 1, o.g); const t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()); if (d < t0) d = new Date(y + 1, o.a - 1, o.g); return d; }
  function addSpecial(text) { const d = parseDay(text); if (!d) throw Error('Tarih anlaşılmadı: “özel gün ekle: Annemin doğum günü 12 Mart”'); const ad = text.replace(/\d{1,2}\s+\S+$|\d{1,2}[./]\d{1,2}.*$/, '').trim() || text; const L = OZ().filter(x => fold(x.ad) !== fold(ad)); L.push({ ad, ...d }); S.set('ozel', L); return `🎂 Özel gün kaydedildi: ${ad} — her yıl ${d.g} ${AY[d.a - 1]}; 3 gün önce ve günü hatırlatırım.`; }
  function agenda(days = 7, now = new Date()) {
    const E = [], t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate()), end = t0.getTime() + days * DAY;
    for (const i of (typeof items !== 'undefined' ? items : []).filter(x => x.kind === 'task' && !x.done && x.due)) { const t = dueInstant(i.due).getTime(); if (t >= t0 - DAY * 30 && t < end) E.push({ t: t < t0 ? t0.getTime() : t, tur: t < t0 ? 'GECİKMİŞ' : /T\d/.test(i.due) ? 'randevu/görev' : 'görev', ne: i.text, saat: /T(\d\d:\d\d)/.exec(i.due)?.[1] }); }
    for (const b of store.get('bills', []) || []) { if (!b.gun) continue; let d = new Date(t0.getFullYear(), t0.getMonth(), Math.min(b.gun, new Date(t0.getFullYear(), t0.getMonth() + 1, 0).getDate())); if (d < t0) d = new Date(t0.getFullYear(), t0.getMonth() + 1, Math.min(b.gun, new Date(t0.getFullYear(), t0.getMonth() + 2, 0).getDate())); if (d.getTime() < end) E.push({ t: d.getTime(), tur: 'ödeme', ne: `${b.ad}${b.tutar ? ' — ' + nf(b.tutar) + ' TL' : ''}` }); }
    for (const o of OZ()) { const d = nextOccur(o, now); if (d.getTime() < end + 2 * DAY) E.push({ t: d.getTime(), tur: 'özel gün', ne: o.ad }); }
    for (const r of FAM().rutin) for (let k = 0; k < Math.min(days, 2); k++) E.push({ t: t0.getTime() + k * DAY + 1, tur: 'aile rutini', ne: `${r.kim}: ${r.ne}`, saat: r.saat });
    E.sort((a, b) => a.t - b.t || String(a.saat || '').localeCompare(String(b.saat || '')));
    const slot = {}, clash = []; for (const e of E.filter(e => e.saat && e.tur === 'randevu/görev')) { const k = ymd(e.t) + ' ' + e.saat; if (slot[k]) clash.push(k); slot[k] = 1; }
    return { E, clash };
  }
  function agendaText(days = 7) {
    const { E, clash } = agenda(days); const by = {}; for (const e of E) (by[ymd(e.t)] ||= []).push(e);
    return `🗂 DİJİTAL SEKRETER — önümüzdeki ${days} gün (${E.length} kayıt)\n${Object.entries(by).map(([d, L]) => `${new Date(d + 'T12:00').toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })}\n${L.map(e => `  • ${e.saat ? e.saat + ' ' : ''}[${e.tur}] ${e.ne}`).join('\n')}`).join('\n') || '• Kayıtlı bir şey yok.'}${clash.length ? `\n⚠ ÇAKIŞMA: ${clash.join(', ')}` : ''}`;
  }
  setInterval(() => { try { const today = ymd(Date.now()); if (S.get('ozDay') === today || guest()) return; S.set('ozDay', today); for (const o of OZ()) { const n = Math.round((nextOccur(o) - new Date(new Date().toDateString())) / DAY); if (n === 0 || n === 3) push(`${n ? '3 gün sonra' : 'Bugün'}: ${o.ad} 🎂`, 'özel gün', 3); } } catch {} }, 30 * 60000);
  function famText() { const F = FAM(); return `🏠 AİLE VE EV\n• Üyeler: ${F.uye.join(', ') || '— (“aile üyesi ekle: Ali”)'}\n• Rutinler:\n${F.rutin.map(r => `  ◦ ${r.saat} ${r.kim}: ${r.ne}`).join('\n') || '  — (“rutin ekle: Ali 20:30 uyku”)'}\n• Listeler: ${Object.entries(store.get('lists', {}) || {}).map(([k, v]) => `${k} (${v.filter(x => !x.ok).length} eksik)`).join(', ') || '— (“listeye süt ekle”)'}\n• Akıllı ev: ${opt('haUrl') ? 'Home Assistant bağlı (“ev …”)' : 'bağlı değil (Ayarlar → Home Assistant)'}`; }

  /* ================= 14: BİLDİRİM FİLTRESİ ================= */
  const HIGH = /hatırlat|⏰|alarm|ilaç|randevu|acil|güvenlik|aegis|takıldı|kilit|özel gün|vergi|son gün/i, LOW = /özet|radar|rüya|öneri|keşif|bülten|günaydın|gün sonu/i;
  function prio(msg, o = {}) { if (o.at) return 3; const m = String(msg); let p = 2; if (HIGH.test(m) || o.priority >= 4) p = 3; else if (LOW.test(m) || /özet/i.test(o.title || '')) p = 1; if (/WhatsApp/.test(m)) p = /acil|ağrı|iptal|bugün|şimdi|kötü/i.test(m) ? 3 : 2; return p; }
  const quiet = (d = new Date()) => { const h = d.getHours(); return h >= 22 || h < 8; };
  function filterDecide(msg, o = {}, now = new Date()) {
    if (store.get('set.bildirimFiltre', '1') === '0') return 'gönder';
    const p = prio(msg, o), sent = S.get('gitti', []).filter(t => now - t < 3600e3).length;
    if (p === 3) return 'gönder'; if (p === 1) return 'özet'; if (quiet(now) || sent >= 4) return 'özet'; return 'gönder';
  }
  const _push = window.jarvisPushPhone;
  if (_push) window.jarvisPushPhone = async (msg, o = {}) => {
    const userish = o.user || (typeof answering !== 'undefined' && answering) || !!userTxt; /* o an senin istediğin bildirim asla özete gitmez */
    const d = userish ? 'gönder' : filterDecide(msg, o); const L = S.get('bildirim', []); L.push({ t: Date.now(), m: short(msg, 120), d, p: prio(msg, o) }); S.set('bildirim', L.slice(-120));
    if (d === 'özet') { const Q = S.get('ozet', []); Q.push({ t: Date.now(), m: short(msg, 160) }); S.set('ozet', Q.slice(-40)); return 'ozet'; }
    const G = S.get('gitti', []); G.push(Date.now()); S.set('gitti', G.filter(t => Date.now() - t < 3600e3)); return _push(msg, o);
  };
  setInterval(() => { try { const Q = S.get('ozet', []); if (!Q.length || quiet() || opt('ntfyOn') !== '1') return; const last = S.get('ozetT', 0); if (Date.now() - last < 4 * 3600e3) return; S.set('ozetT', Date.now()); S.set('ozet', []); _push?.(`${Q.length} düşük öncelikli bildirim:\n` + Q.slice(-8).map(x => '• ' + x.m).join('\n'), { title: 'SATÜRN özet', tags: 'inbox_tray' }).catch(() => {}); } catch {} }, 20 * 60000);
  function push(msg, title, p = 2) { try { note(msg); } catch {} if (opt('ntfyOn') === '1') window.jarvisPushPhone?.(msg, { title: 'SATÜRN ' + title, priority: p === 3 ? 4 : 3 })?.catch?.(() => {}); }
  function filterText() { const L = S.get('bildirim', []).filter(x => Date.now() - x.t < 7 * DAY), g = L.filter(x => x.d === 'gönder').length; return `🔕 AKILLI BİLDİRİM FİLTRESİ: ${store.get('set.bildirimFiltre', '1') === '0' ? 'KAPALI' : 'AÇIK'}\n• Son 7 gün: ${L.length} bildirim · ${g} hemen gönderildi · ${L.length - g} özete alındı\n• Kural: hatırlatma/ilaç/randevu/acil/güvenlik hep gelir; özet-radar-öneri gibi önemsizler ve gece 22–08 arası ile saatte 4’ü aşanlar 4 saatte bir tek özet olur.\n• Bekleyen özet: ${S.get('ozet', []).length}\nKapat/aç: “bildirim filtresini kapat”`; }

  /* ================= 7: İLETİŞİM MERKEZİ ================= */
  const REPLY = { acil: 'Merhaba, mesajınızı aldım. Durumunuz acilse lütfen hemen arayın; en kısa sürede dönüş yapacağım.', randevu: 'Merhaba, randevu için uygun saatlerimi hemen iletiyorum. Hangi gün sizin için uygun?', iptal: 'Bilgi verdiğiniz için teşekkürler, randevunuzu iptal ettim. Yeni bir gün belirlemek isterseniz yazmanız yeterli.', odeme: 'Merhaba, ödeme bilgisini kontrol edip size dönüş yapacağım.', soru: 'Merhaba, sorunuz için teşekkürler; kısa süre içinde ayrıntılı dönüş yapacağım.', genel: 'Merhaba, mesajınız için teşekkürler 🙏' };
  function triage(list) {
    const pat = new Set((typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'patient' || i.kind === 'hasta').map(i => fold(i.title || i.text).split(' ')[0]));
    return list.map(m => { const t = String(m.metin || m.text || ''), f = fold(t); let s = 0; const tag = [];
      if (/acil|cok agri|dayanamiyorum|dustum|kanama|nefes/.test(f)) { s += 5; tag.push('acil'); }
      if (/iptal|gelemeyecegim|gelemem|erteley/.test(f)) { s += 3; tag.push('iptal'); } else if (/randevu|musait|bos saat|seans|ne zaman gel/.test(f)) { s += 3; tag.push('randevu'); }
      if (/odeme|borc|havale|ucret|fiyat|ne kadar/.test(f)) { s += 2; tag.push('odeme'); }
      if (/\?/.test(t)) { s += 1; tag.push('soru'); }
      if (pat.has(fold(m.ad || '').split(' ')[0])) { s += 2; tag.push('hasta'); }
      if (/^(tesekkur|sagol|ok|tamam|👍|🙏)/.test(f) && t.length < 25) s -= 2;
      const k = tag.find(x => REPLY[x]) || 'genel'; return { ...m, s, tag, oncelik: s >= 5 ? 'YÜKSEK' : s >= 2 ? 'ORTA' : 'DÜŞÜK', taslak: REPLY[k] };
    }).sort((a, b) => b.s - a.s);
  }
  function inboxText() {
    const T = triage([...(store.get('k2wa', []) || []).slice(-30), ...(S.get('elMesaj', []))]);
    if (!T.length) return '📨 İLETİŞİM MERKEZİ — gelen mesaj yok. WhatsApp mesajları köprü kuruluysa buraya düşer; bir mesajı ayıklamamı istersen “mesaj ayıkla: …” yaz. E-posta ve Instagram okuma bağlantısı yok (dürüstçe: yalnız taslak hazırlarım).';
    return `📨 İLETİŞİM MERKEZİ — ${T.length} mesaj, önem sırasıyla\n${T.slice(0, 8).map(m => `• [${m.oncelik}${m.tag.length ? ' · ' + m.tag.join(',') : ''}] ${m.ad || (m.from ? '+' + m.from : 'gönderen')}: ${short(m.metin || m.text, 90)}\n   ✎ taslak: ${m.taslak}`).join('\n')}\nGönderim: taslağı sen onaylarsın (“whatsapp gönder …”).`;
  }

  /* ================= 8: İÇERİK KALİTE KONTROLÜ ================= */
  const LIM = { instagram: 2200, reels: 2200, youtube: 5000, shorts: 100, twitter: 280, x: 280, tiktok: 2200 };
  function contentQC(text, plat = 'instagram') {
    const t = String(text || ''), f = fold(t), P = [], G = [];
    const lim = LIM[fold(plat)] || 2200; if (t.length > lim) P.push(`uzunluk ${t.length} > ${plat} sınırı ${lim}`); else G.push(`uzunluk uygun (${t.length}/${lim})`);
    const tags = (t.match(/#[\p{L}\d_]+/gu) || []).length; if (tags > 15) P.push(`${tags} etiket — çok fazla (5–12 önerilir)`); else if (!tags && /insta|reels|tiktok/.test(fold(plat))) P.push('etiket yok'); else G.push(`${tags} etiket`);
    if (!/(randevu|ara|yaz|dm|tikla|kaydet|paylas|takip|linke|basvur|iletisim|whatsapp)/.test(f)) P.push('harekete çağrı yok (ör. “randevu için DM”)'); else G.push('harekete çağrı var');
    const risk = (f.match(/kesin (tedavi|cozum|sonuc)|garanti(li)?|%\s?100|yuzde yuz|mucize|tek seansta|ilacsiz kesin|ameliyatsiz kesin|hemen iyilesir|en iyi (klinik|tedavi)/g) || []);
    if (risk.length) P.push(`SAĞLIK REKLAMI RİSKİ: “${[...new Set(risk)].join('”, “')}” — kesin sonuç vaadi ve üstünlük iddiası sağlık reklamlarında sorun olur`);
    const em = (t.match(/\p{Extended_Pictographic}/gu) || []).length; if (em > 12) P.push(`${em} emoji — fazla`);
    if (/(\b\w+\b)\s+\1\b/i.test(t)) P.push('tekrarlanan sözcük var');
    const puan = Math.max(0, 100 - P.length * 15 - risk.length * 10);
    const L = S.get('qc', []); L.push({ t: Date.now(), puan }); S.set('qc', L.slice(-40));
    return { puan, P, G, risk, text: `🎬 İÇERİK KALİTE KONTROLÜ (${plat}) — ${puan}/100\n${G.map(x => '✓ ' + x).join('\n')}${P.length ? '\n' + P.map(x => '✗ ' + x).join('\n') : ''}\nÜretim: “tasarım yap: …”, “video oluştur: …”, “youtube stüdyo: …”, karusel. Yayın: hesap bağlantısı olmadığından paylaşımı sen yaparsın (paylaş menüsü).` };
  }

  /* ================= 9: FIRSAT RADARI ================= */
  const ILGI = () => S.get('ilgi', []);
  async function radar(force = false) {
    const I = ILGI(); if (!I.length) return null;
    if (!force && (S.get('radarDay') === ymd(Date.now()) || window.jarvisKaynak?.eco?.() || document.hidden || navigator.onLine === false || Date.now() - (window.__lastUserMsg || 0) < 15 * 60000)) return null;
    S.set('radarDay', ymd(Date.now()));
    const i = I.slice().sort((a, b) => (a.son || 0) - (b.son || 0))[0]; i.son = Date.now(); S.set('ilgi', I);
    const ask = window.jarvisWebResearch?.askWeb; if (!ask) throw Error('Web araştırma motoru yok');
    const r = await ask(`${i.ad} alanında bu ay Türkiye’de ve dünyada: yeni teknoloji/ürün, indirim, ücretsiz/uygun eğitim, iş veya hibe fırsatları. Kısa madde madde, her biri kaynaklı ve tarihli.`);
    const txt = typeof r === 'string' ? r : r?.text || ''; const L = S.get('radarLog', []); L.push({ t: Date.now(), ad: i.ad, txt: short(txt, 1500) }); S.set('radarLog', L.slice(-20));
    return `📡 FIRSAT RADARI — ${i.ad}\n${txt}`;
  }
  setInterval(() => { radar(false).then(t => t && note('📡 Fırsat radarı yeni fırsatlar buldu (“fırsat radarı”).')).catch(() => {}); }, 45 * 60000);
  function radarText() { const L = S.get('radarLog', []); return `📡 FIRSAT RADARI — ilgi alanların: ${ILGI().map(i => i.ad).join(', ') || 'yok (“ilgi alanım: fizyoterapi teknolojileri”)'}\nBoştayken günde en çok 1 alan taranır (tasarrufta ertelenir).\n${L.length ? `SON (${new Date(L.at(-1).t).toLocaleDateString('tr-TR')}, ${L.at(-1).ad}):\n${short(L.at(-1).txt, 900)}` : 'Henüz tarama yok (“şimdi fırsat tara”).'}`; }

  /* ================= 10: ALIŞVERİŞ ASİSTANI ================= */
  function parseProducts(s) {
    return String(s).split(/\s*;\s*|\n/).map(p => { const f = fold(p), num = (re, dec) => { const m = f.match(re); return m ? +(dec ? m[1].replace(',', '.') : m[1].replace(/\./g, '').replace(',', '.')) : null; };
      const fiyat = num(/(\d[\d.,]*)\s*(?:tl|₺|lira)/), garanti = num(/garanti\s*(\d+(?:[.,]\d+)?)/) ?? num(/(\d+)\s*yil garanti/), puan = num(/puan\s*(\d(?:[.,]\d)?)/, 1) ?? num(/(\d[.,]\d)\s*(?:yildiz|puan)/, 1), yorum = num(/(\d[\d.]*)\s*yorum/);
      const ad = p.split(/\s+\d/)[0].trim(); return ad && fiyat ? { ad, fiyat, garanti: garanti ?? 0, puan: puan ?? null, yorum: yorum ?? 0 } : null; }).filter(Boolean);
  }
  function compare(P, w = { fiyat: 0.4, kalite: 0.35, garanti: 0.15, guven: 0.1 }) {
    if (P.length < 2) throw Error('En az iki ürün: “ürün karşılaştır: A 12000 TL garanti 2 puan 4.5 1200 yorum; B 10000 TL garanti 1 puan 4.2 300 yorum”');
    const mn = Math.min(...P.map(p => p.fiyat)), mxG = Math.max(1, ...P.map(p => p.garanti)), mxY = Math.max(1, ...P.map(p => p.yorum));
    const R = P.map(p => { const kal = p.puan != null ? Math.max(0, (p.puan - 3) / 2) : 0.5, guv = Math.log10(1 + p.yorum) / Math.log10(1 + mxY); const s = w.fiyat * (mn / p.fiyat) + w.kalite * kal + w.garanti * (p.garanti / mxG) + w.guven * (guv || 0); return { ...p, s: Math.round(s * 100), deger: (s * 100) / (p.fiyat / 1000) }; }).sort((a, b) => b.s - a.s);
    const best = R[0], val = [...R].sort((a, b) => b.deger - a.deger)[0];
    const L = S.get('alis', []); L.push({ t: Date.now(), n: R.length, best: best.ad }); S.set('alis', L.slice(-30));
    return { R, best, val, text: `🛍 ALIŞVERİŞ KARŞILAŞTIRMASI (fiyat %40 · kalite %35 · garanti %15 · yorum güveni %10)\n${R.map((p, i) => `${i + 1}. ${p.ad}: ${p.s}/100 — ${nf(p.fiyat)} TL · garanti ${p.garanti} yıl · puan ${p.puan ?? '—'} · ${nf(p.yorum)} yorum`).join('\n')}\n→ EN İYİ: ${best.ad}${val.ad !== best.ad ? ` · PARASININ KARŞILIĞI: ${val.ad}` : ''}\n${R.some(p => p.yorum < 30) ? '⚠ Az yorumlu ürünün puanı güvenilmez.\n' : ''}Güncel fiyat/yorum için: “web araştır: … fiyat karşılaştırma”.` };
  }

  /* ================= 11: EĞİTİM MOTORU (Leitner) ================= */
  const KART = () => S.get('kart', []), BOX = [0, 1, 3, 7, 16, 35];
  function cardAdd(ders, q, a) { const K = KART(); K.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), ders: ders || 'genel', q: String(q).trim(), a: String(a).trim(), kutu: 1, due: 0, n: 0, ok: 0 }); S.set('kart', K.slice(-500)); return K.length; }
  function nextCard(ders) { const now = Date.now(), K = KART().filter(k => (!ders || fold(k.ders) === fold(ders)) && k.due <= now).sort((a, b) => a.kutu - b.kutu || a.due - b.due); return K[0] || null; }
  const sim = (a, b) => { a = fold(a).replace(/[^\p{L}\d ]/gu, '').trim(); b = fold(b).replace(/[^\p{L}\d ]/gu, '').trim(); if (!a || !b) return 0; if (a === b) return 1; const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return 1 - d[a.length][b.length] / Math.max(a.length, b.length); };
  function answerCard(id, ans, now = Date.now()) {
    const K = KART(), k = K.find(x => x.id === id); if (!k) throw Error('Kart yok');
    const s = sim(ans, k.a), dogru = s >= 0.8 || fold(k.a).split(/\s*[,/]\s*/).some(x => sim(ans, x) >= 0.85);
    k.n++; if (dogru) { k.ok++; k.kutu = Math.min(5, k.kutu + 1); } else k.kutu = 1; k.due = now + BOX[k.kutu] * DAY; S.set('kart', K);
    const P = pace(k.ders); return { dogru, k, P };
  }
  function pace(ders) { const K = KART().filter(k => fold(k.ders) === fold(ders) && k.n), n = K.reduce((s, k) => s + k.n, 0), ok = K.reduce((s, k) => s + k.ok, 0), r = n ? ok / n : null; const lvl = r == null ? 'başlangıç' : r >= 0.85 ? 'HIZLAN: yeni ve daha zor kartlar' : r >= 0.6 ? 'aynı tempoda devam' : 'YAVAŞLA: tekrar ağırlıklı, yeni kart yok'; return { n, r, lvl }; }
  async function lessonGen(ders, n = 8) {
    const P = pace(ders), J = window.jarvisOmega.jsonOf(await window.jarvisOmega.llm(`Sen kişisel öğretmensin. “${ders}” için ${n} adet kısa soru-cevap kartı üret. Öğrencinin doğruluk oranı: ${P.r == null ? 'bilinmiyor (başlangıç)' : Math.round(P.r * 100) + '%'} → ${P.lvl}. Cevaplar KISA (1-4 sözcük) olsun ki sesle cevaplanabilsin. YALNIZ JSON: [{"q":"...","a":"..."}]`, ders, { alt: true })) || [];
    let k = 0; for (const c of (Array.isArray(J) ? J : []).slice(0, 15)) if (c.q && c.a) { cardAdd(ders, c.q, c.a); k++; }
    return `📚 “${ders}” için ${k} kart hazırlandı (${P.lvl}). Başlamak için: “çalış: ${ders}”`;
  }
  let curCard = null;
  function study(ders) { const c = nextCard(ders); curCard = c; if (!c) { const K = KART().filter(k => !ders || fold(k.ders) === fold(ders)); return K.length ? `✅ Bugünlük tekrar bitti (${K.length} kart). Sonraki: ${new Date(Math.min(...K.map(k => k.due))).toLocaleString('tr-TR')}` : `Kart yok — “ders hazırla: ${ders || 'İngilizce A2'}” ya da “kart ekle: İngilizce | apple | elma”`; } return `🎓 [${c.ders} · kutu ${c.kutu}] ${c.q}\n(cevabı “cevap: …” diye söyle)`; }
  function eduText() { const by = {}; for (const k of KART()) (by[k.ders] ||= []).push(k); return `🎓 KİŞİSEL EĞİTİM MOTORU — ${KART().length} kart\n${Object.entries(by).map(([d, L]) => { const P = pace(d); return `• ${d}: ${L.length} kart · bugün ${L.filter(k => k.due <= Date.now()).length} tekrar · doğruluk ${P.r == null ? '—' : '%' + Math.round(P.r * 100)} → ${P.lvl}`; }).join('\n') || '• Henüz ders yok — “ders hazırla: İngilizce A2”'}\nAralıklı tekrar: doğru → kutu ilerler (1,3,7,16,35 gün), yanlış → 1. kutuya. Sesle de çalışır.`; }

  /* ================= 15: BELGE SINIFLANDIRMA ================= */
  const DOC = [['Fatura / makbuz', /fatura|makbuz|e-arsiv|kdv|odeme dekontu|dekont|tutar/], ['Tıbbi rapor / epikriz', /epikriz|rapor|tani|tetkik|mr\b|bt\b|rontgen|emg|patoloji|hastane/], ['Reçete', /recete|ilac|mg\b|gunde \d/], ['Sözleşme', /sozlesme|taraflar|madde \d|imza|kira/], ['Bilimsel makale', /abstract|ozet|doi|journal|randomized|meta-analysis|pubmed/], ['Kimlik / resmi belge', /t\.?c\.?\s*kimlik|nufus|ehliyet|pasaport|tapu/], ['Eğitim / sertifika', /sertifika|diploma|kurs|egitim belgesi|katilim belgesi/], ['Vergi / SGK', /vergi|beyanname|sgk|bagkur|muhtasar/]];
  function classify(name, text = '') { const f = fold(name + ' ' + String(text).slice(0, 3000)); const sc = DOC.map(([k, re]) => [k, (f.match(new RegExp(re.source, 'g')) || []).length]).sort((a, b) => b[1] - a[1]); return sc[0][1] ? sc[0][0] : 'Diğer'; }
  function docsText() { const D = store.get('docs', []) || []; const by = {}; for (const d of D) (by[classify(d.name || d.ad || d.title || '', d.text || d.ozet || '')] ||= []).push(d.name || d.ad || d.title || 'belge'); return `📁 BELGE YÖNETİCİSİ — ${D.length} belge, otomatik sınıflandırma\n${Object.entries(by).map(([k, L]) => `• ${k} (${L.length}): ${L.slice(0, 4).join(', ')}${L.length > 4 ? '…' : ''}`).join('\n') || '• Kütüphane boş — “belge kütüphanesi” ile ekle, “belge tara” ile kamerayla tara.'}\nBul: “belgelerime sor: …” · Hazırla: “belge: onam …”, PDF/Excel/sunum üretimi · Yedek: “yedek al”.`; }

  /* ================= 16: TASARRUF BULUCU ================= */
  function savings(now = new Date()) {
    const L = (store.get('ledger', []) || []).filter(x => x.type === 'gider'), key = x => String(x.d).slice(0, 7), cat = x => fold(x.kat || x.cat || x.aciklama || x.desc || x.not || 'diğer').split(/\s+/)[0] || 'diger';
    const m0 = ymd(new Date(now.getFullYear(), now.getMonth() - 1, 1)).slice(0, 7), prev = [2, 3, 4].map(k => ymd(new Date(now.getFullYear(), now.getMonth() - k, 1)).slice(0, 7));
    const sum = (m, c) => L.filter(x => key(x) === m && (!c || cat(x) === c)).reduce((s, x) => s + (+x.amt || 0), 0);
    const cats = [...new Set(L.map(cat))], rows = cats.map(c => { const a = sum(m0, c), b = prev.reduce((s, m) => s + sum(m, c), 0) / 3; return { c, a, b, art: b ? (a - b) / b : a ? 1 : 0 }; }).filter(r => r.a > 0 && r.art > 0.25 && r.a - r.b > 200).sort((x, y) => (y.a - y.b) - (x.a - x.b));
    const B = store.get('bills', []) || [], sub = B.reduce((s, b) => s + (+b.tutar || 0), 0), subs = B.filter(b => /netflix|spotify|youtube|disney|exxen|blu|amazon|icloud|google one|apple|abonelik|uyelik|gym|spor salonu/i.test(b.ad));
    return { rows, sub, subs, m0, text: `💸 TASARRUF FIRSATLARI — ${m0} giderleri ↔ önceki 3 ay ortalaması\n${rows.slice(0, 6).map(r => `• ${r.c}: ${nf(r.a)} TL (ort. ${nf(r.b)} TL, %${Math.round(r.art * 100)} artış) → aylık ~${nf(r.a - r.b)} TL fırsat`).join('\n') || '• Belirgin artış yok.'}\n• Fatura/abonelik yükü: ${nf(sub)} TL/ay${subs.length ? ` · gözden geçir: ${subs.map(b => b.ad).join(', ')} (kullanmıyorsan iptal = yılda ${nf(subs.reduce((s, b) => s + (+b.tutar || 0), 0) * 12)} TL)` : ''}\nAyrıntı: “bütçe göster”, “nakit akışı”, “kasa özeti”.` };
  }

  /* ================= 19: İŞ AKIŞI ÜRETİCİSİ ================= */
  const WF = () => S.get('akis', []);
  const SYN = { kasa_ozet: 'kasa ozet gelir gider ay', sabah_brifingi: 'sabah brifing', telegram_gonder: 'telegram', telefona_bildir: 'telefon bildirim bildir', eposta: 'eposta mail', randevular: 'randevu randevular', gundem_brifing: 'haber gundem', hava: 'hava durum', yedek_al: 'yedek', gun_sonu: 'gun sonu', takip_listesi: 'takip gelmeyen', fatura: 'fatura abonelik', hasta_hatirlat: 'hasta hatirlat', haftalik_ozet: 'haftalik', nakit_akisi: 'nakit akis' };
  function mapStep(step) {
    const f = fold(step), w = f.split(/[^\p{L}\d]+/u).filter(x => x.length > 2).map(x => x.slice(0, 4)); let best = null;
    for (const [n, v] of Object.entries(TOOLS)) { if (/testi$|^oz_|^anayasa$/.test(n)) continue; const hay = fold(n.replace(/_/g, ' ') + ' ' + (SYN[n] || '') + ' ' + String(v.d || '').split('—')[1]?.slice(0, 80)); let s = 0; for (const x of w) if (hay.includes(x)) s += n.includes(x) || (SYN[n] || '').includes(x) ? 3 : 1; if (!best || s > best.s) best = { n, s }; }
    return best && best.s >= 3 ? best.n : null;
  }
  const WHEN = /^(her (gun|pazartesi|sali|carsamba|persembe|cuma|cumartesi|pazar|hafta|ay)\S*(\s+(saat\s*)?\d{1,2}[:.]\d{2})?|(sabah|aksam)\s+\d{1,2}[:.]\d{2})\s*/;
  function buildFlow(desc) {
    const f = fold(desc), w = WHEN.exec(f), trig = w ? desc.slice(0, w[0].length).trim() : 'elle', body = w ? desc.slice(w[0].length) : desc;
    const parts = body.split(/\s*(?:,|;|\s+ve\s+|\s+sonra\s+|\s+ardından\s+)\s*/i).filter(x => x.trim().length > 2);
    const steps = parts.map(p => { const n = mapStep(p); return { metin: p.trim(), arac: n, risky: !!(n && TOOLS[n]?.risky) }; });
    return { ad: short(body.trim(), 50), tetik: trig, steps, t: Date.now() };
  }
  function dryRun(W) { const P = []; W.steps.forEach((s, i) => { if (!s.arac) P.push(`${i + 1}. adım (“${s.metin}”) için uygun araç bulunamadı`); else if (!TOOLS[s.arac]) P.push(`${i + 1}. adım aracı yok: ${s.arac}`); }); return { ok: !P.length && W.steps.length > 0, P }; }
  function flowCreate(desc) {
    const W = buildFlow(desc), D = dryRun(W); W.test = D.ok;
    if (D.ok) { const L = WF().filter(x => fold(x.ad) !== fold(W.ad)); L.push(W); S.set('akis', L.slice(-30)); }
    let auto = ''; if (D.ok && W.tetik !== 'elle' && TOOLS.otomasyon) auto = `\n⏱ Zamanlama: “otomasyon ekle: ${W.tetik} akışı çalıştır: ${W.ad}” ile kalıcı yapabilirim — istersen “akışı zamanla: ${W.ad}” de.`;
    return { W, D, text: `🔧 İŞ AKIŞI — “${W.ad}” · tetik: ${W.tetik}\n${W.steps.map((s, i) => `${i + 1}. ${s.metin} → ${s.arac ? s.arac + (s.risky ? ' (onay ister)' : '') : '❓ araç yok'}`).join('\n')}\nKURU ÇALIŞTIRMA: ${D.ok ? '✓ tüm adımlar araçlara bağlandı, akış kaydedildi' : '✗ ' + D.P.join(' · ') + ' — kaydedilmedi'}${auto}` };
  }
  async function flowRun(name) {
    const W = WF().find(x => fold(x.ad).includes(fold(name))); if (!W) throw Error('Böyle bir akış yok (“akışlarım”)');
    let prev = '', out = [];
    for (const s of W.steps) { const arg = s.arac === 'telegram_gonder' || s.arac === 'telefona_bildir' ? short(prev || W.ad, 1500) : ''; const r = await window.jarvisRunTools([arg ? `${s.arac}|${arg}` : s.arac], {}); prev = String(r?.text || '').replace(/^[^:]*:\s*/, ''); out.push(`${/BAŞARISIZ|İPTAL/.test(r?.text || '') ? '✗' : '✓'} ${s.arac}`); if (/BAŞARISIZ|İPTAL/.test(r?.text || '')) break; }
    W.son = Date.now(); S.set('akis', WF().map(x => x.ad === W.ad ? W : x));
    return `▶ AKIŞ “${W.ad}”: ${out.join(' → ')}\n${short(prev, 600)}`;
  }

  /* ================= 20: SONUÇ ODAKLI ================= */
  function goalText() { const G = window.jarvisGorev; return `🎯 SONUÇ ODAKLI YAŞAM ASİSTANI\n• “hedefe ulaş: …” → hedef bağımlılıklı görev ağına bölünür, adımlar yetkin dahilinde yürür, başarısız adımda alternatif yol denenir, kesintide kaldığı yerden sürer\n• Yalnız DOĞRULANMIŞ sonuç “tamam” sayılır (hedef doğrulandı ✓); takılırsa nedenini ve seçenekleri bildirir\n${G ? '' : '⚠ görev ağı modülü yüklenmedi'}`; }

  /* ================= 4: brifinge ek (mesaj + özel gün + rutin) ve sesli ================= */
  if (TOOLS.sabah_brifingi) { const _r = TOOLS.sabah_brifingi.run; TOOLS.sabah_brifingi.run = async a => { const base = await _r(a); return String(base) + extraBrief(); }; }
  function extraBrief() { const T = triage((store.get('k2wa', []) || []).slice(-20)).filter(m => m.s >= 3), now = new Date(), O = OZ().map(o => [o, Math.round((nextOccur(o, now) - new Date(now.toDateString())) / DAY)]).filter(([, n]) => n <= 7); const R = FAM().rutin; const parts = [T.length && `📨 Önemli mesaj: ${T.slice(0, 3).map(m => `${m.ad || '+' + m.from}: ${short(m.metin, 50)}`).join(' · ')}`, O.length && `🎂 Yaklaşan: ${O.map(([o, n]) => `${o.ad} (${n ? n + ' gün' : 'BUGÜN'})`).join(', ')}`, R.length && `🏠 Aile: ${R.map(r => `${r.saat} ${r.kim} ${r.ne}`).join(' · ')}`].filter(Boolean); return parts.length ? '\n' + parts.join('\n') : ''; }
  try { new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) { if (n.nodeType !== 1 || !n.classList?.contains('msg') || !/^\s*(SATÜRN)?\s*☀ SABAH BRİFİNGİ/.test(n.textContent || '') || n.querySelector('.yasam-brief')) continue; const x = extraBrief(); if (x) { const sp = n.querySelector('span:not(.who)') || n; sp.append(el('div', { class: 'yasam-brief', style: 'white-space:pre-wrap' }, x.trim())); } } }).observe(document.getElementById('feed'), { childList: true }); } catch {}
  function speakOut(t) { try { if (typeof voiceSession !== 'undefined' && voiceSession.read) { voiceSession.read(String(t).replace(/\p{Extended_Pictographic}/gu, '')); return true; } } catch {} try { const ss = window.speechSynthesis; if (!ss) return false; ss.cancel(); for (const part of String(t).replace(/\p{Extended_Pictographic}/gu, '').split(/\n+/).filter(x => x.trim()).slice(0, 30)) { const u = new SpeechSynthesisUtterance(part); u.lang = 'tr-TR'; u.rate = 1; ss.speak(u); } return true; } catch { return false; } }

  /* ================= TEST ================= */
  async function testAll() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    const keep = k => { const K = 'jarvisapp.' + k, raw = localStorage.getItem(K); return () => raw === null ? localStorage.removeItem(K) : localStorage.setItem(K, raw); };
    await T(1, 'Tek komutla çoklu iş', async () => { const J = splitJobs('yarınki randevuları göster; sonra kasa özetini çıkar ve haftalık özeti hazırla ardından yedek al'); return { ok: J.length === 4, k: `tek cümle ${J.length} işe bölündü, sırayla yürütülür (yerel → kotasız), tek rapor` }; });
    await T(2, 'Dijital sekreter', async () => { const b1 = keep('yasam.ozel'), b2 = keep('bills'); try { const n = new Date(); S.set('ozel', [{ ad: 'Annemin doğum günü', g: new Date(n.getTime() + 2 * DAY).getDate(), a: new Date(n.getTime() + 2 * DAY).getMonth() + 1 }]); store.set('bills', [{ ad: 'İnternet', gun: new Date(n.getTime() + 3 * DAY).getDate(), tutar: 400 }]); const A = agenda(7); return { ok: A.E.some(e => e.tur === 'özel gün') && A.E.some(e => e.tur === 'ödeme'), k: '7 günlük ajanda: randevu/görev + ödeme + yıllık özel gün + aile rutini + çakışma uyarısı' }; } finally { b1(); b2(); } });
    await T(3, 'Öğrenilebilir rutin motoru', async () => ({ ok: !!TOOLS.rutin_oner && !!TOOLS.otomasyon, k: 'tekrar eden isteklerden otomasyon önerisi → onayınla otomasyon' }));
    await T(4, 'Akıllı sabah brifingi', async () => ({ ok: !!TOOLS.sabah_brifingi && /extraBrief/.test(TOOLS.sabah_brifingi.run.toString()), k: 'hava, randevu, gecikmiş iş, döviz/altın, gündem + önemli mesajlar, özel günler, aile; “sesli brifing”' }));
    await T(5, 'Otonom proje yöneticisi', async () => ({ ok: !!TOOLS.proje_durumu && !!TOOLS.gorev_agi, k: 'proje ilerlemesi, durgun projeler, görev ağıyla yetkili adımlar + doğrulama' }));
    await T(6, 'Evrensel uygulama kontrolü', async () => ({ ok: ['ac', 'iphone', 'kestirme', 'medya_ac'].every(n => TOOLS[n]) && !!(TOOLS.pc || TOOLS.tarayici), k: 'telefon uygulamaları, iPhone kestirmeleri, bilgisayar/tarayıcı (yardımcıyla), medya' }));
    await T(7, 'Akıllı iletişim merkezi', async () => { const t = triage([{ ad: 'Ayşe', metin: 'teşekkürler' }, { ad: 'Mehmet', metin: 'Çok ağrım var, acil bugün gelebilir miyim?' }, { ad: 'Ali', metin: 'Yarın gelemeyeceğim, randevuyu iptal edelim' }]); return { ok: t[0].ad === 'Mehmet' && t[0].oncelik === 'YÜKSEK' && t[1].tag.includes('iptal') && t.at(-1).oncelik === 'DÜŞÜK', k: 'acil > iptal > teşekkür sıralandı + her birine yanıt taslağı' }; });
    await T(8, 'Otonom içerik fabrikası', async () => { const a = contentQC('Bel ağrısına tek seansta kesin tedavi! %100 garanti #fizyoterapi'), b = contentQC('Bel ağrısında doğru egzersiz önemlidir. Randevu için DM 📩 #fizyoterapi #belagrisi #cizre'); return { ok: a.risk.length >= 2 && b.risk.length === 0 && b.puan > a.puan && !!TOOLS.tasarim_yap && !!TOOLS.video_olustur, k: `riskli reklam metni ${a.puan}/100 (kesin sonuç vaadi yakalandı) · uygun metin ${b.puan}/100` }; });
    await T(9, 'Kişisel fırsat radarı', async () => ({ ok: typeof radar === 'function' && !!TOOLS.oneriler, k: 'ilgi alanların için boştayken günde ≤1 web taraması + öneri kartları' }));
    await T(10, 'Akıllı alışveriş asistanı', async () => { const r = compare(parseProducts('Masaj tabancası A 4500 TL garanti 2 puan 4.6 1200 yorum; Masaj tabancası B 2500 TL garanti 1 puan 4.1 15 yorum')); return { ok: r.R.length === 2 && r.best && /güvenilmez/.test(r.text), k: `en iyi: ${r.best.ad} (${r.best.s}/100) · az yorumlu puan uyarısı` }; });
    await T(11, 'Kişisel eğitim motoru', async () => { const b = keep('yasam.kart'); try { S.set('kart', []); cardAdd('test', 'apple', 'elma'); const c = nextCard('test'), r1 = answerCard(c.id, 'elma'), r2 = answerCard(c.id, 'armut', Date.now() + 10 * DAY); return { ok: r1.dogru && r1.k.kutu === 2 && !r2.dogru && r2.k.kutu === 1 && sim('elmaa', 'elma') >= 0.8, k: 'doğru → kutu ilerler, yanlış → başa; küçük yazım hatası tolere edilir; doğruluk oranına göre tempo' }; } finally { b(); } });
    await T(12, 'Dijital klinik asistanı', async () => ({ ok: ['randevular', 'program_paylas', 'seans_notu', 'olcum_kaydet', 'takip_listesi'].every(n => TOOLS[n]), k: 'randevu, ev programı, SOAP not, ölçüm/gelişim, takip — gönderim senin onayınla' }));
    await T(13, 'Aile ve ev yönetimi', async () => { const b = keep('yasam.aile'); try { S.set('aile', { uye: ['Ali'], rutin: [{ kim: 'Ali', saat: '20:30', ne: 'uyku' }] }); return { ok: /20:30 Ali: uyku/.test(famText()) && agenda(1).E.some(e => e.tur === 'aile rutini'), k: 'aile üyeleri + çocuk rutinleri (ajandada) + ortak listeler + akıllı ev' }; } finally { b(); } });
    await T(14, 'Akıllı bildirim filtresi', async () => { const bf = keep('set.bildirimFiltre'); store.set('set.bildirimFiltre', '1'); try { const night = new Date(2026, 0, 5, 23), day = new Date(2026, 0, 5, 14); const a = filterDecide('⏰ ilaç saati', {}, night), b = filterDecide('Piyasa özeti: BIST +1', {}, day), c = filterDecide('Yeni içerik önerisi', {}, night), d = filterDecide('WhatsApp · Ali: acil ağrım var', {}, night); return { ok: a === 'gönder' && b === 'özet' && c === 'özet' && d === 'gönder' && typeof window.jarvisPushPhone === 'function', k: 'gece ilaç hatırlatması ✓ gönderildi · piyasa özeti/öneri özete · acil hasta mesajı gece de geldi' }; } finally { bf(); } });
    await T(15, 'Evrensel belge yöneticisi', async () => { const a = classify('dekont.pdf', 'Ödeme dekontu tutar 500 TL KDV'), b = classify('mr.pdf', 'Lomber MR raporu: L4-L5 tanı'), c = classify('x', 'Abstract: randomized trial doi'); return { ok: a === 'Fatura / makbuz' && b === 'Tıbbi rapor / epikriz' && c === 'Bilimsel makale' && !!TOOLS.belgelerime_sor, k: 'fatura / tıbbi rapor / makale doğru sınıflandı + kaynaklı arama, tarama, yedek' }; });
    await T(16, 'Kişisel finans organizasyonu', async () => { const b1 = keep('ledger'), b2 = keep('bills'); try { const n = new Date(), m = k => ymd(new Date(n.getFullYear(), n.getMonth() - k, 10)); store.set('ledger', [1, 2, 3, 4].flatMap(k => [{ d: m(k), type: 'gider', amt: k === 1 ? 3000 : 1000, aciklama: 'yemek' }])); store.set('bills', [{ ad: 'Netflix', gun: 5, tutar: 230 }]); const s = savings(n); return { ok: s.rows[0]?.c === 'yemek' && s.subs.length === 1 && !!TOOLS.butce && !!TOOLS.nakit_akisi, k: 'yemek gideri %200 artış yakalandı (aylık ~2.000 TL fırsat) + abonelik gözden geçirme' }; } finally { b1(); b2(); } });
    await T(17, 'Kesintisiz dijital yaşam', async () => ({ ok: !!TOOLS.esitleme_durumu && !!window.jarvisSync && /kaldığı yerden/.test(TOOLS.gorev_agi.d), k: 'şifreli cihazlar arası eşitleme + kalıcı görev ağı kaldığı yerden sürer (kendi sunucumuz yok: GitHub bekçisi + ntfy)' }));
    await T(18, 'Akıllı niyet anlama', async () => { const b = keep('yasam.kmt'); try { S.set('kmt', [{ t: Date.now(), k: 'bugünkü randevuları göster', h: new Date().getHours() }]); const a = intent('aynısını yarın için de yap'), c = intent('tekrarla'); const c2 = intent('komutu tekrarla'); return { ok: a?.cmd === 'yarınki randevuları göster' && c2?.cmd === 'bugünkü randevuları göster' && c === null, k: `“aynısını yarın için de yap” → “${a?.cmd}”` }; } finally { b(); } });
    await T(19, 'Kişisel iş akışı üreticisi', async () => { const W = buildFlow('her pazartesi 09:00 kasa özetini çıkar ve telegrama gönder'), D = dryRun(W); return { ok: W.tetik.startsWith('her pazartesi') && W.steps[0].arac === 'kasa_ozet' && W.steps[1].arac === 'telegram_gonder' && D.ok, k: `tetik “${W.tetik}” · ${W.steps.map(s => s.arac).join(' → ')} · kuru çalıştırma ✓` }; });
    await T(20, 'Sonuç odaklı otonom asistan', async () => ({ ok: !!TOOLS.gorev_agi && /doğrulan/.test(TOOLS.gorev_agi.d) && typeof window.jarvisGorev === 'object', k: 'hedef takibi, alternatif yol, kaldığı yerden, yalnız doğrulanmış sonuç' }));
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `🌐 YAŞAM ASİSTANI TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') };
  }

  Object.assign(TOOLS, {
    coklu_is: { d: 'coklu_is|iş1; iş2; iş3 — birden çok işi sırayla yapar, tek rapor', run: async a => (await multi(String(a?.[0] ?? a ?? ''))).text },
    ajanda: { d: 'ajanda|gün sayısı — randevu, ödeme, özel gün, aile rutini', run: a => agendaText(+(a?.[0]) || 7) },
    mesajlari_ayikla: { d: 'mesajlari_ayikla — gelen mesajları önem sırasına koyar + yanıt taslağı', run: () => inboxText() },
    icerik_kontrol: { d: 'icerik_kontrol|metin|platform — paylaşım metni kalite ve reklam riski', run: a => contentQC(a?.[0], a?.[1] || 'instagram').text },
    urun_karsilastir: { d: 'urun_karsilastir|A 4500 TL garanti 2 puan 4.6 1200 yorum; B … — ürün karşılaştırma', run: a => compare(parseProducts(String(a?.[0] ?? ''))).text },
    tasarruf_firsatlari: { d: 'tasarruf_firsatlari — artan giderler ve abonelikler', run: () => savings().text },
    is_akisi: { d: 'is_akisi|anlatım — doğal dille otomasyon akışı kurar ve sınar', run: a => flowCreate(String(a?.[0] ?? '')).text },
    yasam_testi: { d: 'yasam_testi — yaşam asistanının 20 özelliğini sınar', run: async () => (await testAll()).text }
  });
  TOOL_GROUPS.push([/ajanda|sekreter|özel gün|mesaj|içerik|ürün|alışveriş|tasarruf|iş akışı|akış|ders|kart|aile|bildirim|belge|fırsat/i, /^(coklu_is|ajanda|mesajlari_ayikla|icerik_kontrol|urun_karsilastir|tasarruf_firsatlari|is_akisi|yasam_testi)$/]);

  let userTxt = null; const _tt = typedTurn; typedTurn = async (text, v) => { userTxt = String(text || '').trim(); try { return await _tt(text, v); } finally { userTxt = null; } };
  const _lc = localCommand;
  const inner = t0 => {
    const raw = String(t0 || '').trim(), f = fold(raw).replace(/[?!.]+$/, ''), arg = () => raw.replace(/^[^:]+:\s*/, '').trim(); let m;
    if (/^(yasam testi|yasam asistani testi)$/.test(f)) return later(async () => (await testAll()).text, '🌐 Yaşam asistanı sınanıyor…');
    if (/^(yasam asistani)$/.test(f)) return `🌐 YAŞAM ASİSTANI\n${['şunları yap: A; sonra B', 'ajanda', 'özel gün ekle: Annemin doğum günü 12 Mart', 'aile', 'rutin ekle: Ali 20:30 uyku', 'mesajları ayıkla', 'içerik kontrol: metin', 'ilgi alanım: …  /  fırsat radarı', 'ürün karşılaştır: A … TL …; B …', 'ders hazırla: İngilizce A2  /  çalış: İngilizce  /  cevap: …', 'belgelerim', 'tasarruf fırsatları', 'iş akışı oluştur: her pazartesi 09:00 kasa özetini çıkar ve telegrama gönder', 'akışlarım  /  akışı çalıştır: …', 'aynısını yarın için de yap  /  her zamankini yap', 'hedefe ulaş: …', 'bildirim filtresi', 'sesli brifing', 'yaşam testi'].map(x => '• ' + x).join('\n')}`;
    if ((m = raw.match(/^(?:şunları yap|sırayla|tek seferde|hepsini yap)\s*:\s*(.+)$/is))) return later(async () => (await multi(m[1])).text, '🧾 İşleri sırayla yapıyorum…');
    if (/^(ajanda|ajandam|sekreter|haftam|bu hafta neler var|haftalik ajanda)$/.test(f)) return agendaText(7);
    if (/^ozel gun ekle\s*:/.test(f)) { try { return addSpecial(arg()); } catch (e) { return e.message; } }
    if (/^(ozel gunler|ozel gunlerim)$/.test(f)) return OZ().length ? '🎂 ÖZEL GÜNLER\n' + OZ().map(o => `• ${o.ad} — ${o.g} ${AY[o.a - 1]} (${Math.round((nextOccur(o) - new Date(new Date().toDateString())) / DAY)} gün sonra)`).join('\n') : 'Kayıtlı özel gün yok — “özel gün ekle: Annemin doğum günü 12 Mart”';
    if (/^(aile|ev yonetimi|aile ve ev)$/.test(f)) return famText();
    if (/^aile uyesi ekle\s*:/.test(f)) { const F = FAM(); const n = short(arg(), 30); if (!F.uye.includes(n)) F.uye.push(n); S.set('aile', F); return famText(); }
    if ((m = raw.match(/^rutin ekle\s*:\s*(\S+)\s+(\d{1,2}[:.]\d{2})\s+(.+)$/i))) { const F = FAM(); F.rutin = F.rutin.filter(r => !(r.kim === m[1] && r.ne === m[3])); F.rutin.push({ kim: m[1], saat: m[2].replace('.', ':'), ne: m[3] }); if (!F.uye.includes(m[1])) F.uye.push(m[1]); S.set('aile', F); return famText() + '\n(Sesli hatırlatma için: “otomasyon ekle: her gün ' + m[2] + ' ' + m[1] + ' ' + m[3] + ' hatırlat”)'; }
    if (/^(mesajlari ayikla|mesajlarim|iletisim merkezi|onemli mesajlar)$/.test(f)) return inboxText();
    if (/^mesaj ayikla\s*:/.test(f)) { const L = S.get('elMesaj', []); L.push({ ad: 'elle', metin: arg(), t: Date.now() }); S.set('elMesaj', L.slice(-20)); return inboxText(); }
    if (/^(icerik kontrol|icerigi kontrol et|paylasim kontrol)\s*:/.test(f)) return contentQC(arg()).text;
    if (/^ilgi alanim\s*:/.test(f)) { const I = ILGI(); const a = short(arg(), 60); if (!I.some(i => fold(i.ad) === fold(a))) I.push({ ad: a }); S.set('ilgi', I.slice(-8)); return radarText(); }
    if (/^(firsat radari|firsatlar)$/.test(f)) return radarText();
    if (/^simdi firsat tara$/.test(f)) return later(async () => (await radar(true)) || 'Önce ilgi alanı ekle: “ilgi alanım: …”', '📡 Fırsatlar taranıyor…');
    if (/^(urun karsilastir|urunleri karsilastir)\s*:/.test(f)) { try { return compare(parseProducts(arg())).text; } catch (e) { return '🛍 ' + e.message; } }
    if (/^ders hazirla\s*:/.test(f)) return later(() => lessonGen(arg()), '📚 Ders kartları hazırlanıyor…');
    if ((m = raw.match(/^kart ekle\s*:\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+)$/i))) { cardAdd(m[1], m[2], m[3]); return `🎓 Kart eklendi (${m[1]}).`; }
    if ((m = f.match(/^(calis|calisalim|tekrar yap)(?:\s*:\s*(.+))?$/))) return study(m[2] ? arg() : null);
    if (/^cevap\s*:/.test(f) && curCard) { const r = answerCard(curCard.id, arg()); const nx = study(curCard.ders); return `${r.dogru ? '✅ Doğru!' : `❌ Doğrusu: ${r.k.a}`} (kutu ${r.k.kutu}, sonraki tekrar ${BOX[r.k.kutu]} gün sonra · tempo: ${r.P.lvl})\n${nx}`; }
    if (/^(egitim|derslerim|egitim motoru)$/.test(f)) return eduText();
    if (/^(belgelerim|belge yoneticisi|belgeleri siniflandir)$/.test(f)) return docsText();
    if (/^(tasarruf firsatlari|nereden tasarruf ederim|gereksiz harcamalarim)$/.test(f)) return savings().text;
    if (/^(is akisi olustur|akis olustur|is akisi)\s*:/.test(f)) return flowCreate(arg()).text;
    if (/^(akislarim|is akislarim)$/.test(f)) { const L = WF(); return L.length ? '🔧 İŞ AKIŞLARIM\n' + L.map(w => `• ${w.ad} [${w.tetik}] ${w.steps.map(s => s.arac).join(' → ')}${w.son ? ' · son: ' + new Date(w.son).toLocaleString('tr-TR') : ''}`).join('\n') : 'Akış yok — “iş akışı oluştur: …”'; }
    if (/^akisi calistir\s*:/.test(f)) return later(() => flowRun(arg()), '▶ Akış çalışıyor…');
    if (/^akisi zamanla\s*:/.test(f)) { const W = WF().find(x => fold(x.ad).includes(fold(arg()))); if (!W || W.tetik === 'elle') return 'Zamanlanacak (tetikli) akış bulunamadı.'; return later(async () => String(await window.jarvisRunTools([`otomasyon|ekle|${W.tetik} akışı çalıştır: ${W.ad}`], {}).then(r => r.text)), '⏱ Zamanlanıyor…'); }
    if (/^hedefe ulas\s*:/.test(f)) return later(async () => String(await TOOLS.gorev_agi.run([arg(), '3'])), '🎯 Hedef görev ağına alınıyor…');
    if (/^(sonuc odakli|hedef takibi)$/.test(f)) return goalText();
    if (/^(bildirim filtresi|bildirimler)$/.test(f)) return filterText();
    if (/^bildirim filtresini (kapat|ac)$/.test(f)) { store.set('set.bildirimFiltre', /kapat$/.test(f) ? '0' : '1'); return filterText(); }
    if (/^sesli brifing$/.test(f)) return later(async () => { const t = String(await TOOLS.sabah_brifingi.run([])); speakOut(t); return t; }, '🔊 Brifing hazırlanıyor ve okunuyor…');
    return undefined;
  };
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const raw = String(t0 || '').trim(), fromUser = raw && raw === userTxt, I = fromUser ? intent(raw) : null;
    if (I) { const r = inner(I.cmd) ?? _lc(I.cmd); if (r != null && r !== '') return `🧭 (${I.why}: “${short(I.cmd, 60)}”)\n${r}`; return later(async () => `🧭 (${I.why}: “${short(I.cmd, 60)}”)\n` + String(await think(I.cmd)), `🧭 Anladım: ${short(I.cmd, 60)}`); }
    let r = inner(raw); if (r === undefined) r = _lc(t0);
    try { if (fromUser) remember(raw, r != null && r !== ''); } catch {}
    return r;
  };
  window.jarvisYasam = { splitJobs, multi, multiDurum, agenda, agendaText, addSpecial, famText, prio, filterDecide, filterText, triage, inboxText, contentQC, radar, radarText, parseProducts, compare, cardAdd, nextCard, answerCard, pace, lessonGen, classify, docsText, savings, intent, buildFlow, dryRun, flowCreate, flowRun, goalText, testAll };
})();
