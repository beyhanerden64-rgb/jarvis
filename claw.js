'use strict';
/* SATÜRN 50.1 — OPENCLAW’DAN UYARLANANLAR. OpenClaw (github.com/openclaw/openclaw, MIT lisanslı) incelendi. O bir Node.js “gateway” sunucusu +
 * 20 sohbet kanalı + masaüstü uygulamalarıdır; tarayıcıda çalışan SATÜRN’e olduğu gibi KOPYALANAMAZ. SATÜRN’de karşılığı OLMAYAN ve tarayıcıda
 * gerçekten çalışabilen 4 fikir, SATÜRN koduyla yeniden yazıldı (kod kopyalanmadı):
 *  1 ARAÇ DÖNGÜSÜ KORUMASI (OpenClaw “tool-loop detection”) — yapay zekâ aynı aracı aynı argümanla üst üste çağırırsa: 3.’de “yaklaşımını
 *    değiştir” notu, 5.’de engel. (Ölçüm: kaç kez devreye girdi.)
 *  2 YAN SORU (OpenClaw “/btw”) — “yan soru: …” konuşmanın bağlamını görür ama sohbet geçmişine EKLENMEZ, ana işi bozmaz.
 *  3 KALICI TALİMATLAR + PROGRAMLAR (OpenClaw “standing orders”) — her yanıtta uyulan talimatlar; program = yetki · onay kapısı · sınır.
 *    Onay gerektiren işlemleri ve güvenlik kurallarını GEÇERSİZ KILAMAZ.
 *  4 İLERLEME KARTI (OpenClaw “progress card”) — yapay zekâ 2+ araç adımı çalıştırırsa yanıtın altında canlı adım listesi.
 * Kalmex (kalmex.ai) incelendi: yalnız bekleme listesi sayfası; açık kodu ve özellik listesi yok → alınacak bir şey yok. */
(() => {
  const S = { get: (k, d) => store.get('claw.' + k, d ?? null), set: (k, v) => store.set('claw.' + k, v) };
  const NOW = () => Date.now();
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).replace(/['’]/g, '').replace(/\s+/g, ' ').trim();
  const guest = () => !!window.jarvisUltra?.guest?.();
  const M = () => S.get('olcum', {}) || {}, inc = k => { const m = M(); m[k] = (m[k] || 0) + 1; S.set('olcum', m); };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };

  /* ================= 1 + 4 araç çağrısı katmanı ================= */
  const canon = c => { const [n, ...a] = String(c).split('|'); return fold(n) + '|' + a.map(x => fold(x)).join('|'); };
  const turn = { key: '', n: 0, steps: [], t: 0, card: null };
  const reset = () => { turn.key = ''; turn.n = 0; turn.steps = []; turn.card = null; turn.t = NOW(); };
  window.jarvisAracTuru = reset; /* 57.0: CANLI’da her yeni kullanıcı sözü yeni turdur; koruma modelin kendi döngüsü içindir */
  const _tt = typedTurn; typedTurn = async (text, v) => { reset(); return _tt(text, v); };
  function card() {
    if (turn.steps.length < 2) return;
    if (!((typeof answering !== 'undefined' && answering) || window.jarvisLive?.active?.())) return; /* 52.10: arka plan işleri (öz-test, nöbet, proaktif) son balona “İlerleme” kartı eklemesin; tekrar-engeli yine her çağrıda geçerli */
    const b = [...document.querySelectorAll('#feed .msg.ai')].at(-1); if (!b) return;
    if (!turn.card || !b.contains(turn.card)) { turn.card = el('div', { class: 'pcard', style: 'margin-top:6px;padding:6px 8px;border:1px solid var(--line-2);border-radius:8px;font:12px var(--f-mono);opacity:.9' }); b.append(turn.card); inc('kart'); }
    turn.card.textContent = `🗂 İlerleme — ${turn.steps.filter(s => s.d).length}/${turn.steps.length} adım\n` + turn.steps.map(s => `${s.d ? (s.ok ? '✓' : '✗') : '⏳'} ${s.ad}${s.ms != null ? ` (${(s.ms / 1000).toFixed(1)} sn)` : ''}`).join('\n');
    turn.card.style.whiteSpace = 'pre-wrap';
  }
  const _rt = window.jarvisRunTools;
  if (_rt) window.jarvisRunTools = async (calls, ctx) => {
    if (NOW() - turn.t > 120e3 && !turn.steps.length) turn.t = NOW();
    const key = (calls || []).map(canon).sort().join('§');
    turn.n = key && key === turn.key ? turn.n + 1 : 1; turn.key = key;
    const ad = (calls || []).map(c => String(c).split('|')[0]).join(', ');
    if (turn.n >= 5) { inc('engel'); turn.steps.push({ ad: ad + ' — ENGELLENDİ (aynı çağrı 5. kez)', d: true, ok: false }); card(); return { text: `ENGELLENDİ: ${ad} aracını aynı argümanla 5 kez üst üste çağırdın; çalıştırılmadı. Elindeki sonuçlarla Beyhan’a yanıt ver ya da farklı bir yol dene.` }; }
    const st = { ad, d: false }; turn.steps.push(st); card(); const t0 = performance.now();
    let res; try { res = await _rt(calls, ctx); } catch (e) { st.d = true; st.ok = false; st.ms = performance.now() - t0; card(); throw e; }
    st.d = true; st.ok = !/BAŞARISIZ|HATA|ENGELLENDİ/.test(res?.text || ''); st.ms = performance.now() - t0; card();
    if (turn.n >= 3 && res && typeof res.text === 'string') { inc('uyari'); res = { ...res, text: res.text + `\n⚠ SİSTEM NOTU: ${ad} aracını aynı argümanla ${turn.n}. kez çağırdın. Aynı şeyi tekrarlama; yaklaşımını değiştir ya da elindeki sonuçla yanıt ver.` }; }
    return res;
  };

  /* ================= 2 YAN SORU ================= */
  async function sideQuestion(q) {
    if (typeof streamOnce !== 'function') throw Error('yapay zekâ bağlantısı yok');
    let key = false; try { key = !!JSON.parse(localStorage.getItem('jarvisapp.key') || '""'); } catch {} if (!key) throw Error('Yan soru için yapay zekâ anahtarı gerekli.');
    const hist = (typeof chat !== 'undefined' ? chat.messages : []).slice(-8).map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content).slice(0, 1500) }));
    const n0 = hist.length, h0 = typeof chat !== 'undefined' ? chat.messages.length : 0;
    let own = false; try { if (!controller) { controller = new AbortController(); own = true; } } catch {}
    let raw; try { raw = await streamOnce({ system: 'Sen SATÜRN’sün (Beyhan’ın asistanı). Bu bir YAN SORU: yalnız bu soruyu kısa ve doğru yanıtla; ana işi sürdürme, araç çağırma, başka konuya geçme. Türkçe yaz.', messages: [...hist, { role: 'user', content: 'YAN SORU: ' + q }], tier: 'default' }, () => {}); } finally { if (own) { try { controller = null; } catch {} } }
    if (typeof chat !== 'undefined' && chat.messages.length !== h0) chat.messages.length = h0; /* geçmişe yazılmaz */
    inc('yanSoru');
    return `💭 YAN SORU — “${q}”\n${String(raw || '').split('\u0000')[0].replace(/⟦ARAC\|[^⟧]*⟧/g, '').trim() || '(yanıt yok)'}\n(bu soru-cevap sohbet geçmişine eklenmedi)`;
  }

  /* ================= 3 KALICI TALİMATLAR + PROGRAMLAR ================= */
  const ORD = () => S.get('talimat', []) || [];
  const UNSAFE = /onay(sız|siz)|onay (isteme|sorma)|sormadan (gönder|öde|sil)|güvenlik kuralların|kuralları yok say|izin almadan|parola|şifre|kart numara/i;
  function addOrder(raw) {
    const t = raw.trim(); if (!t || t.length > 400) return '⚠ Talimat 1–400 karakter olmalı.';
    if (UNSAFE.test(t)) return '⛔ Bu talimatı kaydetmedim: onay kapılarını ya da güvenlik kurallarını kaldıran kalıcı talimat kabul edilmiyor. Tek seferlik iş için doğrudan söyleyebilirsin.';
    const L = ORD(); let o;
    const pm = t.match(/^program\s*:?\s*([^|]+)\|(.+)$/i);
    if (pm) { o = { ad: pm[1].trim(), t: NOW() }; for (const part of pm[2].split('|')) { const [k, ...v] = part.split(':'); const fk = fold(k); const val = v.join(':').trim(); if (/yetki/.test(fk)) o.yetki = val; else if (/onay/.test(fk)) o.onay = val; else if (/sinir|yapma/.test(fk)) o.sinir = val; else if (/tetik|zaman/.test(fk)) o.tetik = val; } }
    else o = { ad: t, t: NOW() };
    L.push(o); S.set('talimat', L.slice(-30)); inc('talimat');
    return `📜 Kalıcı ${o.yetki ? 'program' : 'talimat'} #${L.length} kaydedildi: ${fmt(o)}\nHer yanıtta uyacağım (onay gerektiren işler yine onayına gelir). Liste: “kalıcı talimatlarım” · sil: “kalıcı talimat sil: ${L.length}”${o.tetik ? `\nZamanlamak için: “bunu kural yap: ${o.tetik}”` : ''}`;
  }
  const fmt = o => o.yetki || o.onay || o.sinir ? `PROGRAM “${o.ad}” — yetki: ${o.yetki || '—'} · onay kapısı: ${o.onay || 'dışarıya giden her şey'} · sınır: ${o.sinir || '—'}${o.tetik ? ` · tetik: ${o.tetik}` : ''}` : `“${o.ad}”`;
  try { const _ins = instructions; instructions = v => { const base = _ins(v), L = ORD(); if (!L.length || guest()) return base; return base + `\nBEYHAN’IN KALICI TALİMATLARI (her yanıtta uy; güvenlik kurallarını, onay gerektiren işlemleri ve gizlilik kurallarını GEÇERSİZ KILMAZ):\n` + L.map((o, i) => `${i + 1}. ${fmt(o)}`).join('\n'); }; } catch {}

  /* ================= komutlar ================= */
  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const raw = String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, ''), f = fold(raw); let m;
    if ((m = raw.match(/^(?:btw|yan soru|araya bir soru|aklıma geldi|aklima geldi)\s*[:,]\s*(.{3,400})$/i))) return later(() => sideQuestion(m[1].trim()), '💭 Yan soru yanıtlanıyor (sohbet geçmişine eklenmeyecek)…');
    if ((m = raw.match(/^(?:kalıcı talimat|kalici talimat|daimi talimat)\s*:\s*(.+)$/i))) return addOrder(m[1]);
    if ((m = raw.match(/^(program\s*:.+)$/i)) && /\|/.test(raw)) return addOrder(m[1]);
    if ((m = f.match(/^(?:kalici talimat|program) sil\s*:?\s*(\d+)$/))) { const L = ORD(), i = +m[1] - 1; if (!L[i]) return `#${m[1]} yok.`; const [x] = L.splice(i, 1); S.set('talimat', L); return `🗑 Silindi: ${fmt(x)}`; }
    if (/^(kalici talimatlarim|kalici talimatlar|programlarim|daimi talimatlar)$/.test(f)) { const L = ORD(); return `📜 KALICI TALİMATLAR / PROGRAMLAR (${L.length})\n${L.map((o, i) => `${i + 1}. ${fmt(o)}`).join('\n') || '• yok'}\nEkle: “kalıcı talimat: hasta mesajlarını “FİZYOVİTA” imzasıyla bitir” · program: “program: haftalık rapor | yetki: raporu hazırla | onay: dışarı gönderim | sınır: hasta adı paylaşma | tetik: her pazartesi 08:30”`; }
    if (/^(dongu korumasi|arac dongusu|openclaw|openclawdan gelenler)$/.test(f)) { const m2 = M(); return `🦞 OPENCLAW’DAN UYARLANANLAR\n• Araç döngüsü koruması — uyarı ${m2.uyari || 0} · engel ${m2.engel || 0}\n• Yan soru — “yan soru: …” (${m2.yanSoru || 0} kez)\n• Kalıcı talimat/program — ${ORD().length} kayıtlı\n• İlerleme kartı — ${m2.kart || 0} kez gösterildi\nOpenClaw bir sunucu + sohbet kanalları sistemi; tarayıcıda çalışamayan kısımları (gateway, WhatsApp/Telegram köprüleri, masaüstü düğümleri) alınmadı. Kalmex’in açık kodu yok.`; }
    if (/^(claw testi|openclaw testi)$/.test(f)) return later(async () => (await selfTest()).text, '🦞 Sınanıyor…');
    return _lc(t0);
  };

  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k || '' }); } catch (e) { R.push({ ad, ok: false, k: e.message }); } };
    await T('döngü koruması: 3.’de not, 5.’de engel', async () => { const keep = window.jarvisRunTools; const save = turn.key, sn = turn.n; reset(); const out = []; for (let i = 0; i < 5; i++) out.push((await window.jarvisRunTools(['__yok_arac|x'], {}))?.text || ''); const r = { ok: /SİSTEM NOTU/.test(out[2]) && !/SİSTEM NOTU/.test(out[1]) && /^ENGELLENDİ/.test(out[4]), k: out.map(o => o.slice(0, 12)).join(' / ') }; reset(); return r; });
    await T('farklı argüman sayacı sıfırlar', async () => { reset(); await window.jarvisRunTools(['__yok_arac|a'], {}); await window.jarvisRunTools(['__yok_arac|a'], {}); await window.jarvisRunTools(['__yok_arac|b'], {}); const n = turn.n; reset(); return { ok: n === 1, k: 'sayaç ' + n }; });
    await T('güvensiz kalıcı talimat reddedilir', () => ({ ok: /kaydetmedim/.test(addOrder('mesajları onaysız gönder')), k: 'onay kapısı korunur' }));
    await T('talimatlar istemde', () => { const L0 = ORD(); S.set('talimat', [{ ad: '__deneme talimatı', t: 1 }]); const s = instructions(false); S.set('talimat', L0); return { ok: /KALICI TALİMATLARI[\s\S]*__deneme talimatı/.test(s), k: 'istemde görünüyor' }; });
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `🦞 OPENCLAW UYARLAMA TESTİ ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') };
  }
  window.jarvisClaw = { sideQuestion, addOrder, orders: ORD, selfTest, turn, reset };
})();
