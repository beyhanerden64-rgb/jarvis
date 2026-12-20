'use strict';
/* SATÜRN 52.47 — GITHUB’IN EN İYİLERİNDEN YETENEKLER (zaten olanlar tekrar yazılmadı: dikte, belgelerime sor, araç grupları, Telegram, hassas veri gizleme, ajan)
 *  1 EKRAN HAFIZASI (Screenpipe’tan) — bilgisayar yardımcısı açıkken 2 dk’da bir ekran görüntüsü alınır, CİHAZDA yazıya çevrilir (Tesseract),
 *    yalnız METİN saklanır (görüntü saklanmaz, hiçbir yere gönderilmez), 3 gün tutulur. VARSAYILAN KAPALI — “ekran hafızasını aç”.
 *    “ekranda X’i ne zaman gördüm” · “bugün bilgisayarda ne yaptım” · “ekran hafızasını sil”.
 *  2 TEKRAR EDEN İŞ KEŞFİ (Screenpipe’tan) — ekran hafızasında 3+ farklı günde aynı saat diliminde görülen iş ekranlarını bulur, otomasyon ÖNERİR (kendisi yapmaz).
 *  3 ODADAKİ ÜÇÜNCÜ KİŞİ (isair/jarvis’ten) — “sohbeti dinle”: Satürn’e söylenmeyen konuşmaları cevap vermeden 10 dk bellekte tutar (diske yazmaz);
 *    “Satürn sen ne dersin / sohbete katıl” denince o konuşmayı bilerek katılır. Hassas numaralar gizlenir. Kapanınca bellek silinir.
 *  4 EV / KLİNİK KONTROLÜ (Home Assistant) — kendi Home Assistant’ın varsa: “ev bağlantısını kur” (adres + uzun ömürlü erişim anahtarını SEN girersin),
 *    “bekleme salonu ışığını aç”, “klimayı kapat”, “ev durumu”. Kilit/alarm/garaj gibi güvenlik cihazları her seferinde ONAY ister.
 *  5 SABAH BÜLTENİ TELEGRAM’A (Khoj’dan) — Telegram bağlıysa ve açarsan, günün raporu her sabah 08:30’dan sonra bir kez Telegram’a da gelir. */
(() => {
  const S = { get: (k, d) => store.get('yetenek.' + k, null) ?? d, set: (k, v) => store.set('yetenek.' + k, v) };
  const F = s => (typeof fold === 'function' ? fold(String(s || '')) : String(s || '').toLowerCase()).replace(/[?!.]+$/, '').replace(/^(saturn|jarvis)[, ]+/, '').trim();
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const pcOK = () => typeof pcLocal !== 'undefined' && !!pcLocal && typeof pcCall === 'function';
  const red = t => { try { const a = window.jarvisRedact?.(t) ?? t, m = window.jarvisEkler?.mask?.(a); return typeof m === 'string' ? m : (m?.text ?? a); } catch { return t; } };
  const DAY = 864e5, guest = () => !!window.jarvisUltra?.guest?.();
  const words = t => (F(t).match(/[a-z0-9çğıöşü]{4,}/g) || []);
  const STOP = new Set('olan olarak icin daha gibi kadar sonra once veya ancak ama ile bunu buna simdi tamam evet hayir dosya duzen gorunum yardim pencere ekle sayfa ayarlar araclar giris cikis https http www com'.split(' '));

  /* ---------- 1 EKRAN HAFIZASI ---------- */
  const ekranOn = () => S.get('ekran', false);
  const EK = () => S.get('ekranLog', []);
  let ekBusy = false;
  async function ekranCek(force) {
    if (ekBusy || (!force && (!ekranOn() || document.hidden && !force)) || !pcOK() || guest()) return null; ekBusy = true;
    try {
      const d = await (typeof withTimeout === 'function' ? withTimeout(pcCall('ekran', [], false), 25000, 'bilgisayar yanıt vermedi') : pcCall('ekran', [], false));
      if (!d?.image) throw Error('ekran görüntüsü gelmedi');
      const blob = new Blob([Uint8Array.from(atob(d.image), c => c.charCodeAt(0))], { type: d.mime || 'image/png' }), url = URL.createObjectURL(blob), img = new Image(); img.src = url; await img.decode();
      const r = await window.jarvisTani.ocr(img); URL.revokeObjectURL(url);
      const text = red(String(r.text || '').slice(0, 1400)); if (!text) return null;
      const L = EK(), prev = L[L.length - 1];
      if (prev) { const a = new Set(words(prev.x)), b = words(text); const same = b.filter(w => a.has(w)).length / Math.max(1, Math.max(a.size, b.length)); if (same > 0.85) { prev.son = Date.now(); S.set('ekranLog', L); return prev; } }
      const e = { t: Date.now(), x: text, g: r.guven }; L.push(e); const cut = Date.now() - 3 * DAY; S.set('ekranLog', L.filter(z => z.t > cut).slice(-700)); return e;
    } finally { ekBusy = false; }
  }
  setInterval(() => { if (ekranOn()) ekranCek().catch(e => { S.set('ekranHata', e.message); }); }, 120000);
  function ekranAra(q) {
    const w = words(q).filter(x => !STOP.has(x)); if (!w.length) return 'Ne aramamı istiyorsun? Örnek: “ekranda Ahmet raporu ne zaman gördüm”.';
    const hits = EK().filter(e => { const f = F(e.x); return w.every(x => f.includes(x)); });
    if (!hits.length) return `🖥 Ekran hafızasında “${w.join(' ')}” yok (son 3 gün, ${EK().length} kayıt).${ekranOn() ? '' : ' Ekran hafızası KAPALI — “ekran hafızasını aç”.'}`;
    return `🖥 “${w.join(' ')}” ekranda ${hits.length} kez görüldü:\n` + hits.slice(-8).reverse().map(e => { const f = F(e.x), i = f.indexOf(w[0]); return `• ${new Date(e.t).toLocaleString('tr-TR', { weekday: 'short', hour: '2-digit', minute: '2-digit' })} — …${e.x.slice(Math.max(0, i - 50), i + 90).replace(/\s+/g, ' ')}…`; }).join('\n');
  }
  function topWords(list, n = 8) { const c = {}; for (const e of list) for (const w of new Set(words(e.x))) if (!STOP.has(w) && !/^\d+$/.test(w)) c[w] = (c[w] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, n); }
  function ekranGun(gun = 0) {
    const d0 = new Date(); d0.setHours(0, 0, 0, 0); const a = d0.getTime() - gun * DAY, b = a + DAY, L = EK().filter(e => e.t >= a && e.t < b);
    if (!L.length) return `🖥 ${gun ? 'Dün' : 'Bugün'} için ekran kaydı yok.${ekranOn() ? (pcOK() ? '' : ' Bilgisayar yardımcısı bağlı değil.') : ' Ekran hafızası KAPALI — “ekran hafızasını aç”.'}`;
    const by = {}; for (const e of L) (by[new Date(e.t).getHours()] ||= []).push(e);
    return `🖥 ${gun ? 'DÜN' : 'BUGÜN'} BİLGİSAYARDA (ekran hafızası, ${L.length} farklı ekran)\n` + Object.entries(by).map(([h, x]) => `• ${String(h).padStart(2, '0')}:00 — ${topWords(x, 6).map(([w]) => w).join(', ')}`).join('\n') + '\n(Sözcükler ekrandaki yazılardan; ayrıntı için “ekranda … ne zaman gördüm”.)';
  }
  /* ---------- 2 TEKRAR EDEN İŞ ---------- */
  function tekrarlar() {
    const slot = {}; for (const e of EK()) { const d = new Date(e.t), k = d.getHours(), day = d.toDateString(); for (const w of new Set(words(e.x))) { if (STOP.has(w) || /^\d+$/.test(w)) continue; const key = k + '|' + w; (slot[key] ||= new Set()).add(day); } }
    const R = Object.entries(slot).filter(([, s]) => s.size >= 3).map(([k, s]) => { const [h, w] = k.split('|'); return { h: +h, w, n: s.size }; }).sort((a, b) => b.n - a.n);
    const by = {}; for (const r of R) (by[r.h] ||= []).push(r.w);
    const out = Object.entries(by).slice(0, 6).map(([h, ws]) => `• Her gün ~${String(h).padStart(2, '0')}:00’de: ${ws.slice(0, 5).join(', ')}`);
    return out.length ? `🔁 TEKRAR EDEN İŞLER (ekran hafızasında 3+ farklı günde aynı saatte görülenler)\n${out.join('\n')}\nBunlardan birini otomatikleştirmek istersen söyle: önce adımları birlikte yazarız, her çalıştırmada onay isterim.` :
      `🔁 Henüz tekrar eden iş bulunamadı (en az 3 farklı günün ekran kaydı gerekir; şu an ${new Set(EK().map(e => new Date(e.t).toDateString())).size} gün var).`;
  }

  /* ---------- 3 ODADAKİ ÜÇÜNCÜ KİŞİ ---------- */
  let duy = [], dinle = false;
  window.jarvisKulak = (text, src) => { if (!dinle || guest()) return; const t = String(text || '').trim(); if (t.length < 3) return; duy.push({ t: Date.now(), x: red(t), src }); const cut = Date.now() - 10 * 60e3; duy = duy.filter(z => z.t > cut).slice(-200); };
  function katil(soru) {
    const cut = Date.now() - 10 * 60e3, L = duy.filter(z => z.t > cut);
    if (!dinle) return '👂 Sohbeti dinlemiyordum. Önce “sohbeti dinle” de; konuşun; sonra “Satürn, sen ne dersin?”';
    if (!L.length) return '👂 Dinliyorum ama son 10 dakikada bana söylenmeyen bir konuşma duymadım (mikrofon sürekli dinleme modunda olmalı).';
    const metin = L.map(z => `[${new Date(z.t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}] ${z.x}`).join('\n');
    const q = `Odada benim (Beyhan) ve başkalarının yaptığı konuşmayı dinledin. Konuşma (son ${Math.round((Date.now() - L[0].t) / 60000) || 1} dk, otomatik yazıya dökülmüş, hatalı olabilir):\n"""\n${metin}\n"""\nŞimdi sohbete doğal bir şekilde katıl: ${soru || 'sen ne dersin?'} Kısa, net, Türkçe konuş; konuşmada geçmeyen şeyi uydurma; emin olmadığını söyle.`;
    if (window.__yetenekThink) { window.__yetenekThink(q); return '👂 Sohbete katılıyorum…'; }
    setTimeout(async () => { const b = bubble('ai', '…'); try { const r = await api('/api/chat', { method: 'POST', body: JSON.stringify({ tier: 'default', system: 'Sen SATÜRN’sün; Beyhan’ın asistanı. Türkçe, kısa ve doğal konuş.', messages: [{ role: 'user', content: q }] }) }); const t = String(await r.text()).replace(/^\u0000ERR:/, '⚠ '); b.el.textContent = t; try { if (typeof voiceSession !== 'undefined' && voiceSession.read && !/^⚠/.test(t)) voiceSession.read(t); } catch {} } catch (e) { b.el.textContent = '⚠ ' + e.message; } }, 30);
    return '👂 Sohbete katılıyorum…';
  }

  /* ---------- 4 HOME ASSISTANT ---------- */
  const HA = () => S.get('ha', null), haToken = () => { try { return localStorage.getItem('jarvisapp.yetenek.haToken') || ''; } catch { return ''; } };
  async function haApi(path, body) {
    const h = HA(); if (!h?.url || !haToken()) throw Error('Home Assistant bağlı değil — “ev bağlantısını kur”.');
    const req = fetch(h.url.replace(/\/$/, '') + '/api/' + path, { method: body ? 'POST' : 'GET', headers: { Authorization: 'Bearer ' + haToken(), 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const r = await Promise.race([req, new Promise((_, x) => setTimeout(() => x(Error('Home Assistant yanıt vermedi')), 12000))]).catch(e => { throw Error(/Failed to fetch|NetworkError|Load failed/i.test(e.message) ? 'Home Assistant’a tarayıcıdan ulaşılamadı. configuration.yaml → http: cors_allowed_origins’e “https://beyhanerden64-rgb.github.io” ekli olmalı ve adres https olmalı.' : e.message); });
    if (r.status === 401) throw Error('Erişim anahtarı geçersiz (401).'); if (!r.ok) throw Error('Home Assistant HTTP ' + r.status); return r.json();
  }
  const DOM_OK = /^(light|switch|fan|climate|media_player|cover|scene|script|input_boolean|humidifier|vacuum)$/, DOM_SEC = /^(lock|alarm_control_panel|cover)$/;
  const haName = e => e.attributes?.friendly_name || e.entity_id;
  async function haFind(q) {
    const st = await haApi('states'), w = F(q).split(/\s+/).filter(x => x.length > 2 && !/^(isigi|isik|lamba|lambayi|ac|kapat|acik|kapali|yi|yu|nu|ni)$/.test(x));
    const typ = /isi|lamba/.test(F(q)) ? 'light' : /klima|isitici|termostat/.test(F(q)) ? 'climate' : /priz|anahtar/.test(F(q)) ? 'switch' : /fan|vantilator/.test(F(q)) ? 'fan' : /perde|panjur|garaj/.test(F(q)) ? 'cover' : /kilit/.test(F(q)) ? 'lock' : /tv|televizyon|muzik/.test(F(q)) ? 'media_player' : null;
    const C = st.filter(e => DOM_OK.test(e.entity_id.split('.')[0]) || DOM_SEC.test(e.entity_id.split('.')[0])).map(e => { const n = F(haName(e) + ' ' + e.entity_id.replace(/[._]/g, ' ')); let s = w.filter(x => n.includes(x)).length * 2; if (typ && e.entity_id.startsWith(typ + '.')) s += 1; return { e, s }; }).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
    return { best: C[0]?.e || null, cand: C.slice(0, 4).map(x => x.e), typ };
  }
  async function haDo(q, on) {
    const { best, cand } = await haFind(q); if (!best) return `🏠 “${q}” adında bir cihaz bulamadım. “ev durumu” ile cihaz adlarını gör.`;
    const dom = best.entity_id.split('.')[0], nm = haName(best);
    if (DOM_SEC.test(dom) && !(await confirmAction(`${nm} ${on ? 'AÇILSIN' : 'KAPATILSIN'} mı? (güvenlik cihazı)`))) return '🏠 Vazgeçildi.';
    const svc = dom === 'lock' ? (on ? 'unlock' : 'lock') : dom === 'cover' ? (on ? 'open_cover' : 'close_cover') : dom === 'scene' || dom === 'script' ? 'turn_on' : on ? 'turn_on' : 'turn_off';
    await haApi(`services/${dom}/${svc}`, { entity_id: best.entity_id });
    const after = (await haApi('states/' + best.entity_id).catch(() => null))?.state;
    return `🏠 ${nm}: ${svc.replace('_', ' ')} gönderildi${after ? ` → şu anki durum: ${after}` : ''}.${cand.length > 1 && cand[1] !== best ? ` (Başka adaylar: ${cand.slice(1, 3).map(haName).join(', ')})` : ''}`;
  }
  async function haDurum() { const st = await haApi('states'), L = st.filter(e => DOM_OK.test(e.entity_id.split('.')[0]) || DOM_SEC.test(e.entity_id.split('.')[0])); return `🏠 HOME ASSISTANT — ${L.length} cihaz\n` + L.slice(0, 40).map(e => `• ${haName(e)}: ${e.state}${e.attributes?.current_temperature != null ? ` (${e.attributes.current_temperature}°)` : ''}`).join('\n'); }
  function haKur() {
    const b = bubble('ai', '🏠 Home Assistant bağlantısı — adresi ve uzun ömürlü erişim anahtarını (Profil → Güvenlik → Uzun ömürlü erişim anahtarları) KENDİN gir. Anahtar yalnız bu cihazda saklanır.');
    const u = el('input', { type: 'url', placeholder: 'https://evim.duckdns.org:8123', value: HA()?.url || '', style: 'width:100%;margin:4px 0' }), k = el('input', { type: 'password', placeholder: 'erişim anahtarı', autocomplete: 'off', style: 'width:100%;margin:4px 0' });
    const go = el('button', { type: 'button', class: 'yes', onclick: async () => { S.set('ha', { url: u.value.trim() }); try { if (k.value) localStorage.setItem('jarvisapp.yetenek.haToken', k.value.trim()); } catch {} k.value = ''; try { const c = await haApi(''); bubble('ai', `🏠 Bağlandı: ${c.message || 'API çalışıyor'}. “ev durumu” de.`); } catch (e) { bubble('ai', '⚠ ' + e.message); } } }, 'Bağlan ve dene');
    try { b.el.append(el('div', { class: 'tool' }, u, k, go)); } catch {} return null;
  }

  /* ---------- 5 SABAH BÜLTENİ → TELEGRAM ---------- */
  setInterval(async () => {
    try { if (!S.get('bultenTg', false) || guest()) return; const d = new Date(); if (d.getHours() * 60 + d.getMinutes() < 510 || d.getHours() >= 12) return; const k = d.toDateString(); if (S.get('bultenGun', '') === k) return;
      S.set('bultenGun', k); const { text } = await window.jarvisGunaydin.build(); await window.jarvisEkler.tgNotify('☀ SATÜRN SABAH BÜLTENİ\n' + red(text)); } catch (e) { S.set('bultenHata', e.message); }
  }, 5 * 60e3);

  /* ---------- komutlar ---------- */
  const _lc = localCommand;
  localCommand = t0 => {
    const f = F(t0); let m;
    if (/^ekran hafizasini (ac|baslat)$/.test(f)) { if (!pcOK()) return '🖥 Ekran hafızası için bilgisayar yardımcısı açık olmalı (bilgisayarda “jarvis_pc” çalışırken).'; S.set('ekran', true); later(() => ekranCek(true).then(e => e ? `🖥 İlk kayıt alındı (${e.x.length} karakter metin).` : '🖥 İlk ekranda okunabilir yazı yoktu.'), ''); return '🖥 Ekran hafızası AÇIK: 2 dk’da bir ekran yazıya çevrilir, yalnız metin 3 gün bu cihazda saklanır (görüntü saklanmaz, hiçbir yere gitmez). Kapatmak: “ekran hafızasını kapat”.'; }
    if (/^ekran hafizasini (kapat|durdur)$/.test(f)) { S.set('ekran', false); return '🖥 Ekran hafızası KAPALI (kayıtlar duruyor; silmek için “ekran hafızasını sil”).'; }
    if (/^ekran hafizasini (sil|temizle)$/.test(f)) { const n = EK().length; S.set('ekranLog', []); return `🗑 Ekran hafızası silindi (${n} kayıt).`; }
    if ((m = f.match(/^ekranda (.+?) (ne zaman|nerede) (gordum|vardi|gecti)$/)) || (m = f.match(/^ekran hafizasinda (.+?) (ara|bul)$/))) return ekranAra(m[1]);
    if (/^(bugun bilgisayarda ne yaptim|bugun ne uzerinde calistim|ekran gunlugu)$/.test(f)) return ekranGun(0);
    if (/^(dun bilgisayarda ne yaptim|dun ne uzerinde calisiyordum|dunku ekran gunlugu)$/.test(f)) return ekranGun(1);
    if (/^(tekrar eden islerim|tekrarlayan isler|hangi isleri tekrar ediyorum|otomasyon onerisi)$/.test(f)) return tekrarlar();
    if (/^(sohbeti dinle|ortami dinle|ucuncu kisi modu|odadaki konusmayi dinle)$/.test(f)) { dinle = true; duy = []; return '👂 Sohbeti dinliyorum: bana söylenmeyen konuşmaları cevap vermeden 10 dk bellekte tutarım (kaydetmem). Katılmamı istediğinde “Satürn, sen ne dersin?” de. Bitirmek: “dinlemeyi bırak”.'; }
    if (/^(dinlemeyi birak|sohbeti dinlemeyi birak|dinlemeyi kapat)$/.test(f)) { dinle = false; duy = []; return '👂 Dinleme bitti, duyduklarım silindi.'; }
    if ((m = f.match(/^(sen ne dersin|sohbete katil|ne dusunuyorsun bu konuda|sen de bir sey soyle|fikrin ne)(?:\s+(.+))?$/)) && dinle) return katil(m[2] || '');
    if (/^(ev baglantisini kur|home assistant baglan|home assistanti bagla|akilli ev kur)$/.test(f)) { setTimeout(haKur, 30); return '🏠 Home Assistant bağlantısı:'; }
    if (/^(ev durumu|evdeki cihazlar|klinikteki cihazlar|akilli cihazlar)$/.test(f)) return later(haDurum, '🏠 Soruluyor…');
    if (HA() && (m = f.match(/^(.+?)\s+(ac|yak|calistir|kapat|sondur|durdur)$/)) && /isi[gk]|lamba|klima|priz|fan\b|vantilator|perde|panjur|\btv\b|televizyon|isitici|kombi|kilit|garaj|sahne/.test(m[1])) return later(() => haDo(m[1], /ac|yak|calistir/.test(m[2])), '🏠 …');
    if (/^(sabah bultenini telegrama gonder|bulteni telegrama gonder|sabah bulteni telegram ac)$/.test(f)) { if (!window.jarvisEkler?.tg) return 'Telegram yok.'; S.set('bultenTg', true); return '☀ Sabah bülteni her gün 08:30’dan sonra Telegram’a da gelecek (Telegram bağlı olmalı). Kapatmak: “sabah bültenini telegrama gönderme”.'; }
    if (/^(sabah bultenini telegrama gonderme|bulten telegram kapat)$/.test(f)) { S.set('bultenTg', false); return '☀ Sabah bülteni Telegram’a gönderilmeyecek.'; }
    return _lc(t0);
  };
  async function selfTest() {
    const R = [], T = (ad, ok, k = '') => R.push({ ad, ok: !!ok, k });
    const L0 = S.get('ekranLog', []); S.set('ekranLog', [{ t: Date.now() - 2 * DAY, x: 'Randevu Takvimi hasta listesi' }, { t: Date.now() - DAY, x: 'Randevu Takvimi kontrol' }, { t: Date.now(), x: 'Randevu Takvimi ve Ahmet raporu' }].map(e => ({ ...e, t: new Date(new Date(e.t).setHours(9, 5)).getTime() })));
    T('ekran hafızası arama', /3 kez/.test(ekranAra('randevu takvimi')) && /yok/.test(ekranAra('zürafa')));
    T('tekrar eden iş keşfi', /09:00.*randevu/.test(tekrarlar()));
    S.set('ekranLog', L0);
    const d0 = dinle, u0 = duy; dinle = true; duy = []; window.jarvisKulak('hasta TC 10000000146 yarın gelecek', 'test'); const ok3 = duy.length === 1 && !/10000000146/.test(duy[0].x); dinle = d0; duy = d0 ? u0 : [];
    T('üçüncü kişi: bellek + hassas numara gizleme', ok3);
    T('Home Assistant güvenlik cihazı onay kuralı', DOM_SEC.test('lock') && DOM_SEC.test('alarm_control_panel') && !DOM_SEC.test('light'));
    const ok = R.filter(x => x.ok).length; return { R, ok, n: R.length, text: `🧪 YETENEK TESTİ ${ok}/${R.length}\n` + R.map(x => `${x.ok ? '✓' : '✗'} ${x.ad}${x.k ? ' — ' + x.k : ''}`).join('\n') };
  }
  window.jarvisYetenek = { ekranCek, ekranAra, ekranGun, tekrarlar, katil, haApi, haFind, haDo, haDurum, selfTest, get dinle() { return dinle; }, get duy() { return duy; } };
})();
