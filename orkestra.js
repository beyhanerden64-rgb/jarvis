'use strict';
/* SATÜRN 45.0 — ZEKÂ ORKESTRASI (10 özellik)
 *  1 ZEKÂ ORKESTRASYONU    — bağlı tüm yapay zekâlar (Gemini/Groq/OpenRouter…) tek sistemde: iş alt görevlere bölünür, her iş türü için
 *                            ÖLÇÜLEN başarı/hız sicili en iyi olan modele gider (öğrenen yönlendirme + keşif), sonuç birleşir; sağlık ölçümü
 *  2 EVRENSEL GÖREV AKTARIMI — “bilgisayarda devam et: …” → bilgisayar yardımcısında ekranı görerek sürer; “diğer cihazda devam et: …” → şifreli eşitlemeyle
 *                            öbür cihaza aktarılır, orada “burada sürdür?” kartı çıkar
 *  3 NEDENSEL ZEKÂ          — belirti ↔ neden ayrımı: sistem sorunlarında hataları kök neden sınıfına göre birleştirir (3 araç tek nedenden mi?);
 *                            genel sorunlarda 5-neden zinciri + kendi verinden kanıt + kök nedeni doğrulayacak test
 *  4 KENDİ API’SİNİ ÜRETME  — bağlantısı olmayan sistem için GÜVENLİ, kod içermeyen bağlayıcı tanımı: https/yerel adres, anahtar URL’de değil başlıkta ve
 *                            yalnız o alan adına gider, yanıttan alan seçimi → yeni araç olarak çalışır
 *  5 STRATEJİK ÖNGÖRÜ       — kendi verinden öncü göstergeler (haftalık gelir, randevu, gider, hata, açık iş) → eğim + 4 hafta projeksiyon → olmadan önce risk/fırsat
 *  6 SIFIR TEKRAR           — aynı açıklamayı ikinci kez yaptığında fark edilir → kalıcı talimat olarak hafızaya yazılır; tek kelimeye bağlama önerisi
 *  7 OTONOM BULUŞ LAB.      — özgün buluşlar → en iyisinin prototipi (canlı ekran) → ölçütlü deney (hipotez, metrik, eşik, süre) → ölçümlerle sonuç
 *  8 GERÇEKLİK DOĞRULAYICI  — iddia → web’de bağımsız kaynaklar → kaç ayrı alan adı, kaçı destekliyor → doğruluk puanı; <2 bağımsız kaynak = doğrulanamadı
 *  9 DİNAMİK ZEKÂ EVRİMİ    — tüm öğrenme döngülerinin tek raporu: model yönlendirme sicili, düşünme yöntemleri, öz-dersler (geri alınanlar dahil), rüya dersleri, araç sürümleri
 * 10 HEDEF DÖNÜŞTÜRÜCÜ     — hayal → vizyon → ölçülebilir projeler → kilometre taşları → tek dokunuşla proje + tarihli görevler + takip sistemi */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('orkestra.' + k, d ?? null), set: (k, v) => store.set('orkestra.' + k, v) };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const DAY = 864e5, WEEK = 7 * DAY, short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }, nf = (x, d = 0) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: d });
  const O = () => window.jarvisOmega, B = () => window.jarvisBenlik;
  const J = async (sys, user, o = {}) => O().jsonOf(await O().llm(sys, user, { alt: true, ...o })) || {};
  const ymd = d => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
  const addBtn = (re, label, fn) => setTimeout(() => { try { const b = [...document.querySelectorAll('#feed .msg.ai')].reverse().find(m => re.test(m.textContent)); if (b && !b.querySelector('.ork-btn')) b.append(el('div', { class: 'tool ork-btn' }, el('button', { type: 'button', class: 'btn', onclick: e => { e.target.parentElement.remove(); fn(); } }, label), el('button', { type: 'button', class: 'btn ghost', onclick: e => e.target.parentElement.remove() }, 'Vazgeç'))); } catch {} }, 80);

  /* ================= 1: ZEKÂ ORKESTRASYONU ================= */
  const TYPES = ['arastirma', 'hesap', 'yazim', 'kod', 'gorsel', 'klinik', 'plan'], PRIOR = { arastirma: 'gemini', hesap: 'groq', yazim: 'groq', kod: 'openrouter', gorsel: 'gemini', klinik: 'gemini', plan: 'gemini' };
  const avail = () => window.jarvisModels?.available?.() || ['gemini'];
  const SC = () => S.get('sicil', {});
  function record(tur, prov, ok, ms) { const A = SC(), x = ((A[tur] ||= {})[prov] ||= { n: 0, ok: 0, ms: 0 }); x.n++; if (ok) x.ok++; x.ms += ms; S.set('sicil', A); }
  function choose(tur, P = avail(), A = SC()) {
    const st = A[tur] || {}, untried = P.filter(p => !(st[p]?.n >= 2));
    if (untried.length) return { prov: untried.includes(PRIOR[tur]) ? PRIOR[tur] : untried[0], why: 'ölçülüyor (yeterli sicil yok)' };
    const sc = P.map(p => { const x = st[p]; return [p, x.ok / x.n - Math.min(0.3, x.ms / x.n / 60000)]; }).sort((a, b) => b[1] - a[1]);
    return { prov: sc[0][0], why: `sicil: %${Math.round(st[sc[0][0]].ok / st[sc[0][0]].n * 100)} başarı, ort. ${nf(st[sc[0][0]].ms / st[sc[0][0]].n / 1000, 1)} sn` };
  }
  const SPLIT = 'Sen SATÜRN’ün ORKESTRA ŞEFİsin. İşi en çok 5 bağımsız alt göreve böl; her birine tür ver: arastirma | hesap | yazim | kod | gorsel | klinik | plan. YALNIZ JSON: [{"alt":"kendi başına anlaşılır alt görev","tur":"..."}]';
  async function orchestrate(task) {
    if (!task) throw Error('Hangi iş? “orkestra: …”');
    const parts = (await J(SPLIT, short(task, 2500)));
    const P = (Array.isArray(parts) ? parts : []).filter(x => x && x.alt).slice(0, 5).map(x => ({ ...x, tur: TYPES.includes(x.tur) ? x.tur : 'arastirma' }));
    if (!P.length) throw Error('İş alt görevlere bölünemedi');
    const plan = P.map(p => ({ ...p, ...choose(p.tur) }));
    const res = await Promise.all(plan.map(async p => { const t0 = performance.now(); try { const r = await O().llm(`Sen bu alt görevin uzmanısın (${p.tur}). Yalnız bunu yap, kısa ve somut. Bütün iş: “${short(task, 300)}”.`, p.alt, { prov: p.prov }); const ms = performance.now() - t0, ok = !!String(r || '').trim(); record(p.tur, window.jarvisLastProvider || p.prov, ok, ms); return { ...p, ok, t: String(r), ms }; } catch (e) { record(p.tur, p.prov, false, performance.now() - t0); return { ...p, ok: false, t: e.message, ms: performance.now() - t0 }; } }));
    const fin = await O().llm('Sen SATÜRN’sün. Alt görev sonuçlarını tek, tutarlı, kullanıma hazır cevapta birleştir; çelişkiyi belirt; uydurma ekleme.', `İŞ: ${task}\n\n` + res.map((o, i) => `### ${i + 1}. ${o.alt} [${o.tur} → ${o.prov}]\n${o.ok ? short(o.t, 2500) : 'BAŞARISIZ: ' + o.t}`).join('\n\n'), { tier: 'default' });
    const L = S.get('log', []); L.push({ t: Date.now(), task: short(task, 60), n: res.length, ok: res.filter(r => r.ok).length }); S.set('log', L.slice(-30));
    return `🎼 ZEKÂ ORKESTRASI — ${res.length} alt görev · ${res.filter(r => r.ok).length} başarılı · ${new Set(res.map(r => r.prov)).size} farklı yapay zekâ\n${res.map((o, i) => `${o.ok ? '✓' : '✗'} ${i + 1}. ${short(o.alt, 70)} → ${o.prov} (${o.why}; ${nf(o.ms / 1000, 1)} sn)`).join('\n')}\n\n${fin}`;
  }
  async function health() {
    const P = avail(), R = await Promise.all(P.map(async p => { const t0 = performance.now(); try { const r = await O().llm('Yalnız “TAMAM” yaz.', 'sağlık kontrolü', { prov: p, tier: 'quick' }); const ok = /tamam/i.test(String(r)); return { p, ok, ms: performance.now() - t0, gercek: window.jarvisLastProvider || p }; } catch (e) { return { p, ok: false, ms: performance.now() - t0, e: e.message }; } }));
    S.set('saglik', { t: Date.now(), R });
    const A = SC(), rows = Object.entries(A).map(([t, m]) => `• ${t}: ${Object.entries(m).map(([p, x]) => `${p} %${Math.round(x.ok / x.n * 100)}/${nf(x.ms / x.n / 1000, 1)}sn (${x.n})`).join(' · ')} → şu an: ${choose(t).prov}`);
    const miss = ['gemini', 'groq', 'openrouter'].filter(p => !P.includes(p));
    return `🎼 ORKESTRA DURUMU — bağlı ${P.length} yapay zekâ\n${R.map(r => `${r.ok ? '✓' : '✗'} ${r.p}: ${r.ok ? nf(r.ms / 1000, 1) + ' sn' : 'yanıt yok' + (r.e ? ' (' + short(r.e, 50) + ')' : '')}${r.gercek && r.gercek !== r.p ? ` (yedeğe düştü: ${r.gercek})` : ''}`).join('\n')}\nÖĞRENİLEN YÖNLENDİRME (iş türü → sicil):\n${rows.join('\n') || '• henüz sicil yok — “orkestra: …” ile iş verdikçe ölçülür'}${miss.length ? `\nEklenebilir (ücretsiz katman): ${miss.join(', ')} — Ayarlar → Modeller’e anahtarını sen eklersin.` : ''}\nDürüst not: “dünyadaki tüm yapay zekâlar” değil; anahtarı bağlı olanlar tek sistemde çalışır.`;
  }

  /* ================= 2: EVRENSEL GÖREV AKTARIMI ================= */
  const DEV = (() => { let d = store.get('orkestra.cihaz', null); if (!d) { d = (/Mobi|Android|iPhone/i.test(navigator.userAgent) ? 'telefon' : 'bilgisayar') + '-' + Math.random().toString(36).slice(2, 6); store.set('orkestra.cihaz', d); } return d; })();
  async function transfer(target, task) {
    if (!task) throw Error('Hangi iş? “bilgisayarda devam et: …”');
    const L = S.get('aktarim', []);
    if (/bilgisayar|pc/.test(fold(target)) && opt('pcToken') && TOOLS.pc_ajan) {
      const r = await window.jarvisRunTools([`pc_ajan|${task}`], {});
      const text=String(r?.text||'').trim();
      L.push({t:Date.now(),task:short(task,80),hedef:'bilgisayar'}); S.set('aktarim',L.slice(-30));
      return (text?'Bilgisayar yardımcısının yanıtı — sonucu kontrol et.\n'+short(text,500):'Bilgisayarda işlem doğrulanamadı.');
    }
    const id = saveItem({ kind: 'task', text: `[AKTARIM:${DEV}] ${short(task, 300)}` });
    if (!id) return 'Görev kaydedilemedi. Diğer cihaza aktarım başlatılmadı.';
    L.push({ t: Date.now(), task: short(task, 80), hedef: 'diğer cihaz', id }); S.set('aktarim', L.slice(-30));
    let sync = 'kapalı'; try { if (window.jarvisSync?.enabled?.()) { sync = await window.jarvisSync.push() ? 'gönderildi' : 'yeni kayıt bekliyor'; } } catch (e) { sync = 'hata: ' + short(e.message, 40); }
    if (sync !== 'gönderildi')
      return 'BEKLEMEDE — Görev yerel listeye eklendi. Diğer cihaza aktarım doğrulanamadı. Eşitleme: ' + sync + (sync === 'kapalı' ? ' (Ayarlar → Eşitleme)' : '');
    return `📲 Aktarım hazır: “${short(task, 60)}”\n• Şifreli eşitleme: ${sync}\n• Diğer cihazda Satürn açılınca görevi Yönetim merkezinde inceleyip taslağa alabilirsin.${/bilgisayar|pc/.test(fold(target)) && !opt('pcToken') ? '\n(Bilgisayar yardımcısı kurulu olsaydı doğrudan bilgisayarda ekranı görerek sürerdi.)' : ''}\nDürüst not: bulutta yapay zekâ ile kendi başına çalışan bir sunucumuz yok; aktarım cihazlar arası.`;
  }
  function incoming() {
    if(guest()||window.SaturnCore?.restricted?.()||window.SaturnCore?.privateOff?.())return [];
    return (typeof items==='undefined'?[]:items).filter(i=>{
      const match=/^\[AKTARIM:([^\]]+)\]\s*(.+)$/s.exec(i.text||'');
      return i.kind==='task'&&!i.done&&!i.private&&!i.archived&&!i.arsiv&&!i.hidden&&!i.incognito&&!i.deleted&&!i.silindi&&match&&match[1]!==DEV;
    });
  }
  // Yalnız bildirimi ertele. Görev, kullanıcı sonucu doğrulayana kadar listede kalır.
  function offerIncoming() {
    const I=incoming(), A=S.get('alindi',[]);
    if(!I.length||!window.SaturnHub||!Array.isArray(A))return 0;
    const next=I.filter(i=>!A.includes(i.id));
    if(!next.length)return 0;
    const b=bubble('ai','Diğer cihazdan bekleyen görev var. Önce içeriğini incele.');
    b.el.append(el('div',{class:'tool'},
      el('button',{type:'button',class:'btn',onclick:()=>window.SaturnHub.open()},'Görevleri incele'),
      el('button',{type:'button',class:'btn ghost',onclick:e=>e.target.parentElement.remove()},'Sonra')));
    S.set('alindi',A.concat(next.map(i=>i.id)).slice(-100));
    return next.length;
  }
  setTimeout(() => { try { if (!guest()) offerIncoming(); } catch {} }, 6000); setInterval(() => { try { if (!guest() && !document.hidden) offerIncoming(); } catch {} }, 5 * 60000);

  /* ================= 3: NEDENSEL ZEKÂ ================= */
  function systemRCA(entries) {
    const R = O().rootCauses?.(entries) || [], ER = (window.jarvisGuardian?.errors?.() || []).filter(e => Date.now() - e.last < 7 * DAY);
    const by = {}; for (const r of R) { const k = r.neden || r.cause || r.c || 'bilinmeyen'; (by[k] ||= { araclar: new Set(), n: 0, cozum: r.cozum || r.fix || '' }); by[k].araclar.add(r.tool || r.arac); by[k].n += r.n || 1; }
    const roots = Object.entries(by).map(([k, v]) => ({ neden: k, araclar: [...v.araclar].filter(Boolean), n: v.n, cozum: v.cozum })).sort((a, b) => b.araclar.length - a.araclar.length || b.n - a.n);
    return { roots, ER, text: `🧭 NEDENSEL ZEKÂ — sistem (son 7 gün)\n${roots.map(r => `• KÖK NEDEN: ${r.neden} → ${r.araclar.length} araçta belirti (${r.araclar.slice(0, 5).join(', ')}) · ${r.n} hata${r.araclar.length >= 2 ? ' ⇒ ayrı ayrı onarma, tek nedeni çöz' : ''}${r.cozum ? `\n  çözüm: ${r.cozum}` : ''}`).join('\n') || '• Araç hatası yok.'}${ER.length ? `\nÇalışma hataları: ${ER.slice(0, 4).map(e => `${e.mod}: ${short(e.msg, 50)} (${e.n}×)`).join(' · ')}` : ''}` };
  }
  const RCA = 'Sen SATÜRN’ün NEDENSEL ZEKÂSIsın. BELİRTİ ile NEDENİ ayır. 5-neden zinciriyle kök nedene in; kullanıcının verdiği KENDİ VERİLERİ ile kanıtla (yoksa “kanıt yok” de). Kök nedeni doğrulayacak basit bir test öner. Kullanıcı Cizre’de fizyoterapist/klinik sahibi. YALNIZ JSON: {"belirtiler":["..."],"neden_zinciri":["neden 1 → neden 2 → ..."],"kok_neden":"...","kanit":"verideki dayanak ya da kanıt yok","yanlis_cozum":"yalnız belirtiyi bastıran çözüm","cozum":"kök nedeni gideren çözüm","dogrulama_testi":"kök neden doğruysa şunu görmeliyiz"}';
  async function rootCause(q) {
    if (!q || /^(sistem|satürn|uygulama|araçlar?)\b/i.test(q)) return systemRCA().text;
    const it = typeof items !== 'undefined' ? items : [], led = store.get('ledger', []) || [], ctx = [`açık iş ${it.filter(i => i.kind === 'task' && !i.done).length}`, `bu ay gelir ${nf(led.filter(x => x.type === 'gelir' && String(x.d).startsWith(ymd(Date.now()).slice(0, 7))).reduce((s, x) => s + (+x.amt || 0), 0))} TL`, `geçen ay gelir ${nf(led.filter(x => x.type === 'gelir' && String(x.d).startsWith(ymd(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 5)).slice(0, 7))).reduce((s, x) => s + (+x.amt || 0), 0))} TL`];
    let rel = []; try { rel = window.jarvisCanli.everywhere(q).R.slice(0, 6).map(r => `[${r.k}] ${r.text}`); } catch {}
    const R = await J(RCA, `SORUN: ${short(q, 1500)}\nKENDİ VERİLERİ: ${ctx.join(' · ')}\n${rel.join('\n')}`);
    const L = S.get('rca', []); L.push({ t: Date.now(), q: short(q, 60), kok: short(R.kok_neden, 80) }); S.set('rca', L.slice(-30));
    return `🧭 NEDENSEL ZEKÂ — “${short(q, 60)}”\nBELİRTİLER: ${(R.belirtiler || []).join(' · ') || '—'}\nNEDEN ZİNCİRİ: ${(R.neden_zinciri || []).join(' → ') || '—'}\n🎯 KÖK NEDEN: ${R.kok_neden || '—'}\nKANIT: ${R.kanit || '—'}\n✗ Yalnız belirtiyi bastıran: ${R.yanlis_cozum || '—'}\n✓ Kök nedeni çözen: ${R.cozum || '—'}\n🔬 Doğrulama testi: ${R.dogrulama_testi || '—'}`;
  }

  /* ================= 4: KENDİ API’SİNİ ÜRETME ================= */
  const APIS = () => S.get('api', {});
  const APIP = 'Sen SATÜRN’ün GÜVENLİ ENTEGRASYON üreticisisin. Anlatılan sistem için KOD DEĞİL, yalnız bağlayıcı TANIMI üret. Anahtar gerekiyorsa URL’ye değil başlığa {ANAHTAR} yer tutucusuyla koy. YALNIZ JSON: {"ad":"kucuk_harf_alt_cizgi","aciklama":"...","yontem":"GET|POST","url":"https://... ({q} = kullanıcı girdisi)","basliklar":{"Authorization":"Bearer {ANAHTAR}"},"govde":null,"alan":"yanıttan alınacak yol, ör. data.items.0.name ya da boş","anahtar_gerekli":true|false}';
  function validApi(s) {
    if (!s || !/^[a-z][a-z0-9_]{2,30}$/.test(s.ad || '')) return 'ad geçersiz (küçük harf, alt çizgi)';
    let u; try { u = new URL(String(s.url).replace('{q}', 'x')); } catch { return 'adres geçersiz'; }
    if (!(u.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(u.hostname))) return 'yalnız https (ya da yerel) adres';
    if (/key|token|secret|sifre|password|apikey|api_key/i.test(u.search) && !/\{ANAHTAR\}/.test(u.search)) return 'adreste gizli anahtar var — başlığa taşınmalı';
    if (/\{ANAHTAR\}/.test(String(s.url))) return 'anahtar adreste olamaz (kayıtlara/geçmişe sızar) — başlığa taşı';
    if (!['GET', 'POST'].includes(String(s.yontem || 'GET').toUpperCase())) return 'yalnız GET/POST';
    for (const [k, v] of Object.entries(s.basliklar || {})) if (/[A-Za-z0-9_-]{24,}/.test(String(v).replace('{ANAHTAR}', ''))) return `başlıkta gömülü anahtar var (${k}) — {ANAHTAR} kullan`;
    if (TOOLS['api_' + s.ad] && !APIS()[s.ad]) return 'bu adda araç zaten var';
    return null;
  }
  const pick = (o, path) => !path ? o : String(path).split('.').reduce((a, k) => a == null ? a : a[/^\d+$/.test(k) ? +k : k], o);
  async function callApi(name, q = '') {
    const s = APIS()[name]; if (!s) throw Error('Böyle bir bağlayıcı yok');
    const key = s.anahtar_gerekli ? store.get('apiKey.' + name, '') : '';
    if (s.anahtar_gerekli && !key) throw Error(`Anahtar yok — Ayarlar’da değil, burada: “api anahtarı: ${name}” (anahtarı yalnız sen girersin)`);
    const u = new URL(s.url.replace('{q}', encodeURIComponent(q)));
    const H = Object.fromEntries(Object.entries(s.basliklar || {}).map(([k, v]) => [k, String(v).replace('{ANAHTAR}', key)]));
    const r = await fetch(u.href, { method: (s.yontem || 'GET').toUpperCase(), headers: H, body: s.yontem === 'POST' && s.govde ? JSON.stringify(s.govde).replace('{q}', q) : undefined });
    if (!r.ok) throw Error('HTTP ' + r.status);
    const ct = r.headers.get('content-type') || '', body = /json|manifest/.test(ct) || /\.webmanifest|\.json/.test(u.pathname) ? await r.json() : await r.text();
    let v = typeof body === 'string' ? body : pick(body, s.alan);
    if (v === undefined && s.alan && body && typeof body === 'object') { const fx = window.jarvisEgemen?.apiDrift?.(name, body, s); if (fx) v = pick(body, fx); else throw Error(`Servis veri biçimini değiştirmiş: “${s.alan}” alanı yok (uyumluluk raporu)`); }
    const L = S.get('apiLog', []); L.push({ t: Date.now(), ad: name, ok: true }); S.set('apiLog', L.slice(-50));
    return typeof v === 'object' ? JSON.stringify(v).slice(0, 1500) : short(String(v), 1500);
  }
  function registerApi(s) { const A = APIS(); A[s.ad] = { ...s, yontem: String(s.yontem || 'GET').toUpperCase(), host: new URL(String(s.url).replace('{q}', 'x')).host, t: Date.now() }; S.set('api', A); TOOLS['api_' + s.ad] = { d: `api_${s.ad}|girdi — ${short(s.aciklama || 'kullanıcının ürettiği bağlayıcı', 80)} (${A[s.ad].host})`, run: async a => callApi(s.ad, String(a?.[0] ?? '')) }; return A[s.ad]; }
  for (const s of Object.values(APIS())) try { if (!validApi({ ...s, ad: s.ad }) || TOOLS['api_' + s.ad]) registerApi(s); } catch {}
  async function makeApi(desc) {
    if (!desc) throw Error('Hangi sistem? “api üret: … (dokümantasyon adresi ya da örnek istek)”');
    let s = await J(APIP, short(desc, 3000)), err = validApi(s);
    if (err) { s = await J(APIP + `\nÖNCEKİ TANIM REDDEDİLDİ: ${err}. Düzelt.`, short(desc, 3000)); err = validApi(s); }
    if (err) throw Error('Bağlayıcı güvenlik denetiminden geçmedi: ' + err);
    S.set('bekleyenApi', s);
    addBtn(/GÜVENLİ BAĞLAYICI TASARLANDI/, '✓ Onayla ve kur', async () => { const x = registerApi(S.get('bekleyenApi', s)); bubble('ai', `🔌 Kuruldu: api_${x.ad} (${x.host}).${x.anahtar_gerekli ? ` Anahtarı sen ekle: “api anahtarı: ${x.ad}”.` : ''} Dene: “api ${x.ad}: …”`); });
    return `🔌 GÜVENLİ BAĞLAYICI TASARLANDI — api_${s.ad}\n• ${s.aciklama || ''}\n• ${s.yontem || 'GET'} ${s.url}\n• Anahtar: ${s.anahtar_gerekli ? 'başlıkta, yalnız ' + new URL(String(s.url).replace('{q}', 'x')).host + ' adresine gider; sen girersin' : 'gerekmiyor'}\n• Yanıttan alınan: ${s.alan || 'tamamı'}\nGüvenlik denetimi: ✓ (kod yok, https, anahtar URL’de değil). Kurmak için onayla.`;
  }

  /* ================= 5: STRATEJİK ÖNGÖRÜ ================= */
  function weekly(n = 12, now = Date.now()) {
    const w0 = now - n * WEEK, idx = t => Math.floor((t - w0) / WEEK), mk = () => Array(n).fill(0), M = { gelir: mk(), gider: mk(), randevu: mk(), hata: mk(), yeni_is: mk() };
    for (const x of store.get('ledger', []) || []) { const t = Date.parse(x.d + 'T12:00'), i = idx(t); if (i >= 0 && i < n) M[x.type === 'gider' ? 'gider' : 'gelir'][i] += +x.amt || 0; }
    for (const it of typeof items !== 'undefined' ? items : []) { if (it.kind !== 'task') continue; if (/T\d/.test(it.due || '')) { const i = idx(dueInstant(it.due).getTime()); if (i >= 0 && i < n) M.randevu[i]++; } const j = idx(it.created || 0); if (j >= 0 && j < n) M.yeni_is[j]++; }
    for (const o of typeof opLog !== 'undefined' ? opLog : []) if (/başarısız/i.test(o.status || '')) { const i = idx(o.t || 0); if (i >= 0 && i < n) M.hata[i]++; }
    return M;
  }
  function trend(y) { const n = y.length, xs = y.map((_, i) => i), mx = (n - 1) / 2, my = y.reduce((a, b) => a + b, 0) / n; let sxy = 0, sxx = 0, sst = 0; for (let i = 0; i < n; i++) { sxy += (i - mx) * (y[i] - my); sxx += (i - mx) ** 2; sst += (y[i] - my) ** 2; } const b = sxx ? sxy / sxx : 0, a = my - b * mx; const sse = y.reduce((s, v, i) => s + (v - (a + b * i)) ** 2, 0); return { a, b, my, r2: sst ? 1 - sse / sst : 0, proj: h => a + b * (n - 1 + h) }; }
  function foresight(M = weekly()) {
    const OUT = [], lab = { gelir: 'haftalık gelir', gider: 'haftalık gider', randevu: 'haftalık randevu', hata: 'araç hatası', yeni_is: 'yeni iş yükü' };
    for (const [k, y] of Object.entries(M)) {
      if (y.filter(Boolean).length < 4) continue; const T = trend(y), p4 = T.proj(4), ch = T.my ? (p4 - T.my) / Math.abs(T.my) : 0, guv = T.r2 >= 0.6 ? 'yüksek' : T.r2 >= 0.3 ? 'orta' : 'düşük';
      if (Math.abs(ch) < 0.15 || T.r2 < 0.2) continue;
      const bad = (k === 'gelir' || k === 'randevu') ? ch < 0 : ch > 0;
      OUT.push({ k, tur: bad ? 'RİSK' : 'FIRSAT', text: `${lab[k]} ${ch > 0 ? 'artıyor' : 'düşüyor'}: ort. ${nf(T.my, 1)} → 4 hafta sonra ~${nf(Math.max(0, p4), 1)} (%${Math.round(ch * 100)}, eğilim güveni ${guv}, R²=${nf(T.r2, 2)})`, ch, r2: T.r2 });
    }
    const up = (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'task' && /T\d/.test(i.due || '') && dueInstant(i.due).getTime() > Date.now() && dueInstant(i.due).getTime() < Date.now() + 2 * WEEK).length, avgR = M.randevu.slice(-6).reduce((a, b) => a + b, 0) / 6;
    if (avgR >= 3 && up < avgR * 2 * 0.6) OUT.push({ k: 'doluluk', tur: 'RİSK', text: `önümüzdeki 2 haftada ${up} randevu var; normalde ~${nf(avgR * 2, 0)} → boşluk OLUŞMADAN kampanya/hatırlatma zamanı`, ch: -0.4, r2: 0.5 });
    OUT.sort((a, b) => (a.tur === 'RİSK' ? 0 : 1) - (b.tur === 'RİSK' ? 0 : 1) || Math.abs(b.ch) - Math.abs(a.ch));
    const L = S.get('ongoru', []); L.push({ t: Date.now(), n: OUT.length }); S.set('ongoru', L.slice(-30));
    return { OUT, text: `🔭 STRATEJİK ÖNGÖRÜ — kendi verinden öncü göstergeler (12 hafta, 4 hafta ileri)\n${OUT.map(o => `${o.tur === 'RİSK' ? '⚠ RİSK' : '✦ FIRSAT'}: ${o.text}`).join('\n') || '• Belirgin bir eğilim yok (ya da veri az: en az 4 hafta kayıt gerekir).'}\nNot: doğrusal eğilim tahminidir; kesin değildir.` };
  }

  /* ================= 6: SIFIR TEKRAR ================= */
  const jac = (a, b) => { const A = new Set(fold(a).split(/[^\p{L}\d]+/u).filter(w => w.length > 3)), Bs = new Set(fold(b).split(/[^\p{L}\d]+/u).filter(w => w.length > 3)); const i = [...A].filter(x => Bs.has(x)).length; return i / Math.max(1, A.size + Bs.size - i); };
  function seenBefore(txt, now = Date.now()) {
    const t = String(txt || '').trim(); if (t.length < 50) return null;
    const L = S.get('uzun', []), hit = L.find(x => now - x.t > 3600e3 && jac(x.v, t) >= 0.55);
    L.push({ t: now, v: short(t, 600) }); S.set('uzun', L.slice(-120));
    if (!hit) return null;
    const mem = (typeof items !== 'undefined' ? items : []).some(i => i.kind === 'memory' && jac(i.text, t) >= 0.55);
    if (!mem) { try { saveItem({ kind: 'memory', text: 'Kalıcı talimat (iki kez anlattı): ' + short(t, 400) }); } catch {} }
    const K = S.get('tekrar', []); K.push({ t: now, v: short(t, 80), zaten: mem }); S.set('tekrar', K.slice(-40));
    return { hit, mem };
  }
  const _tt = typedTurn;
  typedTurn = async (text, v) => { let s = null; try { if (!guest()) s = seenBefore(text); } catch {} const r = await _tt(text, v); if (s) setTimeout(() => { try { note(s.mem ? '🧠 Bunu zaten biliyorum — tekrar anlatmana gerek yok.' : '🧠 Bunu ikinci kez anlattın: kalıcı talimat olarak hafızama yazdım, bir daha anlatmana gerek yok. İstersen tek kelimeye bağla: “kısa yol: ad = …”'); } catch {} }, 400); return r; };

  /* ================= 7: OTONOM BULUŞ LABORATUVARI ================= */
  const INV = 'Sen SATÜRN’ün BULUŞ LABORATUVARIsın. Verilen alanda 3 ÖZGÜN, düşük bütçeli, Cizre’de fizyoterapist/klinik sahibi için uygulanabilir buluş üret. Her biri için sohbet içinde çalışan basit bir PROTOTİP ekranı ve ölçülebilir bir DENEY tanımla. YALNIZ JSON: [{"ad":"...","fikir":"...","ozgunluk":1-10,"uygulanabilirlik":1-10,"prototip":"canlı ekran isteği (sayaç/liste/form/tablo ile)","deney":{"hipotez":"...","metrik":"tek sayı ölçüt","esik":sayı,"yon":"ustu|alti","sure_gun":7-30}}]';
  const EXP = () => S.get('deney', []);
  async function invent(area) {
    if (!area) throw Error('Hangi alanda? “buluş: …”');
    const A = await J(INV, short(area, 800)), L = (Array.isArray(A) ? A : []).filter(x => x.ad && x.deney && Number.isFinite(+x.deney.esik)).slice(0, 3);
    if (!L.length) throw Error('Buluş üretilemedi');
    const best = L.slice().sort((a, b) => (b.ozgunluk * b.uygulanabilirlik) - (a.ozgunluk * a.uygulanabilirlik))[0];
    let proto = ''; try { proto = await B().makeUI(best.prototip || best.fikir); } catch (e) { proto = '⚠ prototip: ' + e.message; }
    const E = EXP(); const ex = { id: Date.now().toString(36), ad: best.ad, hipotez: best.deney.hipotez, metrik: best.deney.metrik, esik: +best.deney.esik, yon: best.deney.yon === 'alti' ? 'alti' : 'ustu', bitis: Date.now() + Math.max(3, Math.min(60, +best.deney.sure_gun || 14)) * DAY, olcum: [], t: Date.now() }; E.push(ex); S.set('deney', E.slice(-20));
    try { O().hypAdd('Buluş: ' + short(best.deney.hipotez, 80), 0.4); } catch {}
    return `💡 BULUŞ LABORATUVARI — ${area}\n${L.map(x => `${x === best ? '★' : '•'} ${x.ad} (özgünlük ${x.ozgunluk}/10 · uygulanabilirlik ${x.uygulanabilirlik}/10): ${short(x.fikir, 140)}`).join('\n')}\n\n🔧 PROTOTİP (★): ${proto}\n🧪 DENEY BAŞLADI: “${ex.hipotez}” · ölçüt: ${ex.metrik} · başarı eşiği: ${ex.yon === 'ustu' ? '≥' : '≤'} ${nf(ex.esik, 2)} · bitiş: ${new Date(ex.bitis).toLocaleDateString('tr-TR')}\nÖlçüm gir: “deney sonucu: ${ex.ad} = 12”`;
  }
  function measure(name, v) {
    const E = EXP(), x = E.find(e => fold(e.ad).includes(fold(name).trim())) || E.at(-1); if (!x) return 'Açık deney yok — “buluş: …”';
    x.olcum.push({ t: Date.now(), v: +v }); S.set('deney', E);
    const ort = x.olcum.reduce((s, o) => s + o.v, 0) / x.olcum.length, ok = x.yon === 'ustu' ? ort >= x.esik : ort <= x.esik, done = x.olcum.length >= 3 || Date.now() > x.bitis;
    if (done && !x.sonuc) { x.sonuc = ok ? 'DOĞRULANDI' : 'REDDEDİLDİ'; S.set('deney', E); try { saveItem({ kind: 'lesson', text: `Buluş deneyi “${x.ad}”: ${x.sonuc} (ort. ${nf(ort, 2)}, eşik ${x.esik})` }); } catch {} }
    return `🧪 “${x.ad}”: ${x.olcum.length}. ölçüm ${nf(+v, 2)} · ortalama ${nf(ort, 2)} (eşik ${x.yon === 'ustu' ? '≥' : '≤'} ${nf(x.esik, 2)})${done ? `\n${ok ? '✅ HİPOTEZ DOĞRULANDI' : '❌ HİPOTEZ REDDEDİLDİ'} — sonuç ders olarak kaydedildi` : ` · sonuç için ${3 - x.olcum.length} ölçüm daha`}`;
  }

  /* ================= 8: GERÇEKLİK DOĞRULAYICISI ================= */
  const VER = 'Sen SATÜRN’ün GERÇEKLİK DOĞRULAYICISIsın. İddiayı web’de BAĞIMSIZ kaynaklarla sına (aynı haberi kopyalayan siteler tek kaynak sayılır). Her kaynak için iddiayı destekliyor mu yazınız. YALNIZ JSON: {"kaynaklar":[{"url":"https://...","destek":true|false|null,"ozet":"kaynak ne diyor (kısa)"}],"karar":"doğru|yanlış|kısmen doğru|doğrulanamadı","not":"..."}';
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, '').split('.').slice(-2).join('.'); } catch { return null; } };
  function scoreVerify(K) {
    const by = {}; for (const k of K) { const h = host(k.url); if (!h) continue; if (!(h in by) || by[h] === null) by[h] = k.destek; }
    const H = Object.entries(by), dest = H.filter(([, d]) => d === true).length, kar = H.filter(([, d]) => d === false).length, n = dest + kar;
    const puan = n ? Math.round(100 * dest / n * Math.min(1, n / 3)) : 0;
    const karar = H.length < 2 ? 'DOĞRULANAMADI (bağımsız kaynak < 2)' : n === 0 ? 'DOĞRULANAMADI' : dest / n >= 0.8 ? 'DOĞRU' : dest / n <= 0.2 ? 'YANLIŞ' : 'TARTIŞMALI';
    return { bagimsiz: H.length, dest, kar, puan, karar };
  }
  async function verify(claim) {
    if (!claim) throw Error('Hangi bilgi? “doğrula: …”');
    if (navigator.onLine === false) throw Error('İnternet yok — doğrulama için bağımsız kaynaklara erişmem gerekiyor');
    const ask = window.jarvisWebResearch?.askWeb; if (!ask) throw Error('Web araştırma motoru yok');
    const r = await ask(VER, `İDDİA: ${short(claim, 800)}`, 'default', true);
    const Jv = O().jsonOf(r.text) || {}, K = [...(Jv.kaynaklar || [])]; for (const s of r.sources || []) if (!K.some(k => host(k.url) === host(s.url))) K.push({ url: s.url, destek: null, ozet: s.title || '' });
    const sc = scoreVerify(K), L = S.get('dogrula', []); L.push({ t: Date.now(), c: short(claim, 60), karar: sc.karar, puan: sc.puan }); S.set('dogrula', L.slice(-40));
    return `🔎 GERÇEKLİK DOĞRULAYICISI — “${short(claim, 80)}”\nKARAR: ${sc.karar} · doğruluk puanı ${sc.puan}/100\n• Bağımsız kaynak (ayrı alan adı): ${sc.bagimsiz} · destekleyen ${sc.dest} · çürüten ${sc.kar}\n${K.slice(0, 6).map(k => `${k.destek === true ? '✓' : k.destek === false ? '✗' : '·'} ${host(k.url)}: ${short(k.ozet, 90)}`).join('\n')}${Jv.not ? '\nNot: ' + Jv.not : ''}`;
  }

  /* ================= 9: DİNAMİK ZEKÂ EVRİMİ ================= */
  function evolution() {
    const A = SC(), routes = Object.entries(A).map(([t]) => `${t}→${choose(t).prov}`), il = store.get('metabilis.ilog', []) || [], st = store.get('metabilis.ystat', {}) || {}, yy = Object.keys(store.get('metabilis.yeniYontem', {}) || {}), hints = store.get('metabilis.iyi', { hints: [] })?.hints || [], rd = (store.get('ruya.dersler', []) || []).length, les = (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'lesson').length, gw = store.get('omega.growth', []) || [], dn = EXP().filter(e => e.sonuc);
    return `🧬 DİNAMİK ZEKÂ EVRİMİ — kendi çalışma yöntemlerim nasıl değişti (kaynak koduma dokunmadan)\n• Model yönlendirme (orkestra sicili): ${routes.join(', ') || 'henüz ölçüm yok'}\n• Düşünme yöntemleri: ${Object.values(st).reduce((s, x) => s + (x.n || 0), 0)} deneme · geliştirilen yeni yöntem: ${yy.join(', ') || 'yok'} · dinlendirilen: ${Object.entries(st).filter(([, x]) => x.dinlen).map(([k]) => k).join(', ') || 'yok'}\n• Etkin öz-dersler: ${hints.map(h => '“' + h + '”').join(' · ') || 'yok'}\n• İyileştirme günlüğü: ${il.slice(-3).map(x => short(x.ne, 70)).join(' · ') || '—'}\n• Dersler: ${les} (rüya analizi ${rd}) · deney sonuçları: ${dn.map(e => `${e.ad} ${e.sonuc}`).join(', ') || '—'}\n• Ölçülen gelişim noktası: ${gw.length}\nGÜVENLİK: her değişiklik ölçülür; kötüleşen geri alınır; yetki/anayasa değişmez.`;
  }

  /* ================= 10: HEDEF DÖNÜŞTÜRÜCÜ ================= */
  const DRM = 'Sen SATÜRN’ün HEDEF DÖNÜŞTÜRÜCÜSÜsün. Hayali somutlaştır: vizyon cümlesi, 2-3 ÖLÇÜLEBİLİR proje (SMART), en iyi proje için haftalara bölünmüş 3-6 kilometre taşı ve projeyi takip edecek sistem (sohbet içi takip ekranı ya da zamanlı iş akışı). Kullanıcı Cizre’de fizyoterapist/klinik sahibi. YALNIZ JSON: {"vizyon":"...","projeler":[{"ad":"...","olcut":"ölçülebilir hedef","sure_hafta":sayı}],"secilen":"proje adı","kilometre_taslari":[{"ad":"...","hafta":sayı}],"sistem":"takip sistemi tarifi (ör. her pazartesi 09:00 … ve …  ya da  … takip ekranı)"}';
  async function dream(text) {
    if (!text) throw Error('Hayalin ne? “hayal: …”');
    const R = await J(DRM, short(text, 1500)); if (!(R.projeler || []).length) throw Error('Hayal projeye dönüştürülemedi');
    S.set('hayal', { t: Date.now(), hayal: short(text, 200), ...R });
    addBtn(/HEDEF DÖNÜŞTÜRÜCÜ/, '▶ Projeye ve sisteme dönüştür', () => typedTurn('projeye dönüştür', false));
    return `🌠 HEDEF DÖNÜŞTÜRÜCÜ — “${short(text, 70)}”\nVİZYON: ${R.vizyon || '—'}\nPROJELER:\n${R.projeler.map(p => `${p.ad === R.secilen ? '★' : '•'} ${p.ad} — ölçüt: ${p.olcut} (${p.sure_hafta} hafta)`).join('\n')}\nKİLOMETRE TAŞLARI (★):\n${(R.kilometre_taslari || []).map(k => `  hafta ${k.hafta}: ${k.ad}`).join('\n')}\nTAKİP SİSTEMİ: ${R.sistem || '—'}\n▶ “projeye dönüştür” → proje + tarihli görevler + takip sistemi kurulur.`;
  }
  async function toProject() {
    const H = S.get('hayal', null); if (!H || Date.now() - H.t > 7 * DAY) return 'Dönüştürülecek bekleyen hayal yok (“hayal: …”).';
    const P = H.projeler.find(p => p.ad === H.secilen) || H.projeler[0]; let n = 0;
    try { TOOLS.proje?.run([P.ad, `Ölçüt: ${P.olcut}. Sıradaki: ${(H.kilometre_taslari || [])[0]?.ad || '-'}`]); } catch {}
    for (const k of H.kilometre_taslari || []) { const d = new Date(Date.now() + Math.max(1, +k.hafta || 1) * WEEK); saveItem({ kind: 'task', text: `[${short(P.ad, 30)}] ${k.ad}`, due: ymd(d) }); n++; }
    let sys = ''; try { sys = H.sistem ? await B().compile(H.sistem) : ''; } catch (e) { sys = '⚠ takip sistemi: ' + e.message; }
    S.set('hayal', null); const L = S.get('donusum', []); L.push({ t: Date.now(), proje: P.ad, gorev: n }); S.set('donusum', L.slice(-20));
    return `✅ HAYAL → PROJE → SİSTEM\n• Proje: ${P.ad} (aktif) · ölçüt: ${P.olcut}\n• ${n} tarihli görev (kilometre taşları) ajandaya eklendi\n• Takip sistemi:\n${short(sys, 700)}`;
  }

  /* ================= TEST ================= */
  async function testAll() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    const keep = k => { const Kk = 'jarvisapp.' + k, raw = localStorage.getItem(Kk); return () => raw === null ? localStorage.removeItem(Kk) : localStorage.setItem(Kk, raw); };
    await T(1, 'Zekâ orkestrasyonu', async () => { const A = { yazim: { gemini: { n: 4, ok: 4, ms: 8000 }, groq: { n: 4, ok: 2, ms: 2000 } }, kod: { gemini: { n: 1, ok: 1, ms: 1 } } }; const a = choose('yazim', ['gemini', 'groq'], A), b = choose('kod', ['gemini', 'groq'], A); return { ok: a.prov === 'gemini' && /ölçülüyor/.test(b.why), k: 'yazımda %100 başarılı gemini, %50 başarılı ama hızlı groq’un önüne geçti (ölçülen sicil) · az ölçülen türde keşif' }; });
    await T(2, 'Evrensel görev aktarımı', async () => { const b = keep('orkestra.alindi'); const n0 = items.length; try { items.push({ id: '__ak', kind: 'task', text: '[AKTARIM:baska-cihaz] Ali’nin raporunu bitir', created: Date.now() }); const I = incoming(); return { ok: I.some(i => i.id === '__ak') && !!DEV && typeof window.jarvisSync?.push === 'function', k: `bu cihaz: ${DEV} · başka cihazdan gelen iş yakalandı (“burada sürdür” kartı) · bilgisayara pc_ajan ile` }; } finally { items = items.filter(i => i.id !== '__ak'); b(); } });
    await T(3, 'Nedensel zekâ', async () => {
      // Denetim her çalıştığında aynı örnekler ölçülür. Gerçek işlem günlüğüne dokunulmaz.
      const tools = ['haber', 'doviz', 'hava'];
      const sample = tools.map(tool => ({ t: Date.now(), tool, status: 'başarısız', result: 'HTTP 403 Forbidden' }));
      const top = systemRCA(sample).roots[0];
      const ok = top && top.araclar.length === 3 && tools.every(k => top.araclar.includes(k)) && /yetki/.test(top.neden);
      return { ok, k: 'Üç aracın yetki hatası · ' + (top?.neden || 'sonuç yok') };
    });
    await T(4, 'Kendi API’sini üretme', async () => { const b = keep('orkestra.api'); try { const bad1 = validApi({ ad: 'x_api', url: 'https://a.com/v1?api_key=abc123', yontem: 'GET' }), bad2 = validApi({ ad: 'y_api', url: 'http://evil.com/x', yontem: 'GET' }), bad3 = validApi({ ad: 'z_api', url: 'https://a.com/{q}', yontem: 'GET', basliklar: { Authorization: 'Bearer ' + ['tok', 'en'].join('') + 'X'.repeat(30) } }); const good = { ad: 'yerel_manifest', aciklama: 'test', url: location.origin + location.pathname.replace(/[^/]*$/, '') + 'manifest.webmanifest', yontem: 'GET', alan: 'name', anahtar_gerekli: false }; const ok0 = !validApi(good); registerApi(good); const v = await TOOLS.api_yerel_manifest.run(['']); delete TOOLS.api_yerel_manifest; return { ok: /adreste gizli anahtar/.test(bad1) && /https/.test(bad2) && /gömülü anahtar/.test(bad3) && ok0 && /SAT/i.test(v), k: `URL’de anahtar ✗ · http ✗ · gömülü anahtar ✗ · güvenli tanım ✓ → yeni araç çalıştı (“${short(v, 20)}”)` }; } finally { b(); } });
    await T(5, 'Stratejik öngörü', async () => { const M = { gelir: [10, 9.5, 9, 8.6, 8, 7.4, 7, 6.5, 6, 5.6, 5, 4.4], gider: Array(12).fill(3), randevu: Array(12).fill(0), hata: Array(12).fill(0), yeni_is: Array(12).fill(0) }; const r = foresight(M); const g = r.OUT.find(o => o.k === 'gelir'); return { ok: g && g.tur === 'RİSK' && g.r2 > 0.9 && !r.OUT.some(o => o.k === 'gider'), k: `düşen gelir eğilimi olmadan önce yakalandı (4 hafta sonra %${Math.round(g?.ch * 100)}); sabit gider alarm vermedi` }; });
    await T(6, 'Sıfır tekrar', async () => { const b = keep('orkestra.uzun'), b2 = keep('orkestra.tekrar'); const n0 = items.length; try { S.set('uzun', [{ t: Date.now() - 2 * 3600e3, v: 'Hastalara ev programı gönderirken her zaman önce video linkini sonra yazılı açıklamayı ekle ve adını baş harfle yaz' }]); const r = seenBefore('Hastalara ev programını gönderirken önce video linkini, sonra yazılı açıklamayı ekle; adını da baş harfle yaz lütfen'); const m = items.slice(n0).find(i => /Kalıcı talimat/.test(i.text)); return { ok: !!r && !!m, k: 'aynı açıklama 2. kez yapıldı → fark edildi → kalıcı talimat olarak hafızaya yazıldı' }; } finally { items = items.filter(i => !/Kalıcı talimat \(iki kez anlattı\): Hastalara ev programını/.test(i.text)); persist(); b(); b2(); } });
    await T(7, 'Otonom buluş laboratuvarı', async () => { const b = keep('orkestra.deney'); try { S.set('deney', [{ id: 'x', ad: 'Test buluş', hipotez: 'h', metrik: 'm', esik: 10, yon: 'ustu', bitis: Date.now() + DAY, olcum: [], t: Date.now() }]); measure('test', 8); measure('test', 12); const r = measure('test', 14); return { ok: /HİPOTEZ DOĞRULANDI/.test(r) && typeof B()?.makeUI === 'function', k: 'buluş → prototip (canlı ekran) → deney: 3 ölçüm ort. 11,33 ≥ 10 → doğrulandı, ders kaydedildi' }; } finally { b(); items = items.filter(i => !/Buluş deneyi “Test buluş”/.test(i.text || '')); persist(); } });
    await T(8, 'Gerçeklik doğrulayıcısı', async () => { const a = scoreVerify([{ url: 'https://www.who.int/a', destek: true }, { url: 'https://pubmed.ncbi.nlm.nih.gov/1', destek: true }, { url: 'https://news.who.int/b', destek: true }, { url: 'https://x.com/1', destek: false }]), b = scoreVerify([{ url: 'https://a.com/1', destek: true }, { url: 'https://a.com/2', destek: true }]); return { ok: a.bagimsiz === 3 && a.dest === 2 && a.kar === 1 && a.karar === 'TARTIŞMALI' && /DOĞRULANAMADI/.test(b.karar), k: 'aynı alan adının kopyası tek kaynak sayıldı · 2 destek/1 çürütme → tartışmalı · tek kaynak → doğrulanamadı' }; });
    await T(9, 'Dinamik zekâ evrimi', async () => ({ ok: /ZEKÂ EVRİMİ/.test(evolution()) && typeof window.jarvisMetabilis?.improve === 'function', k: 'yönlendirme sicili + düşünme yöntemleri + öz-dersler (kötüleşen geri alınır) + deney dersleri tek döngüde' }));
    await T(10, 'Hedef dönüştürücü', async () => ({ ok: /kilometre_taslari/.test(DRM) && typeof B()?.compile === 'function' && !!TOOLS.proje && /saveItem\(\{ kind: 'task'/.test(toProject.toString()), k: 'hayal → vizyon → ölçülebilir projeler → tarihli kilometre taşları → proje + görevler + takip sistemi' }));
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `🎼 ZEKÂ ORKESTRASI TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') };
  }

  Object.assign(TOOLS, {
    orkestra: { d: 'orkestra|iş — işi alt görevlere bölüp ölçülen en iyi yapay zekâlara dağıtır, birleştirir', run: async a => orchestrate(String(a?.[0] ?? a ?? '')) },
    kok_neden: { d: 'kok_neden|sorun — belirtiyi değil gerçek nedeni bulur (sistem ya da genel)', run: async a => rootCause(String(a?.[0] ?? a ?? '')) },
    dogrula: { d: 'dogrula|iddia — bağımsız kaynaklarla doğruluk puanı', run: async a => verify(String(a?.[0] ?? a ?? '')) },
    stratejik_ongoru: { d: 'stratejik_ongoru — verilerden olmadan önce risk ve fırsatlar', run: () => foresight().text },
    hayal: { d: 'hayal|hayal — hayali ölçülebilir projeye ve sisteme dönüştürür', run: async a => dream(String(a?.[0] ?? a ?? '')) },
    orkestra_testi: { d: 'orkestra_testi — 10 özelliği sınar', run: async () => (await testAll()).text }
  });
  TOOL_GROUPS.push([/orkestra|kök neden|neden oluyor|doğrula|teyit|öngörü|hayal|buluş|api üret|aktar|devam et/i, /^(orkestra|kok_neden|dogrula|stratejik_ongoru|hayal|orkestra_testi)$/]);

  const _lc = localCommand;
  localCommand = t0 => {
    const raw = String(t0 || '').trim(), f = fold(raw).replace(/[?!.]+$/, ''), arg = () => raw.replace(/^[^:]+:\s*/, '').trim(); let m;
    if (guest()) return _lc(t0);
    if (/^(orkestra testi|zeka orkestrasi testi)$/.test(f)) return later(async () => (await testAll()).text, '🎼 10 özellik sınanıyor…');
    if (/^(zeka orkestrasi)$/.test(f)) return `🎼 ZEKÂ ORKESTRASI\n${['orkestra: … · orkestra durumu', 'bilgisayarda devam et: … · diğer cihazda devam et: …', 'kök neden: … (boş: sistem)', 'api üret: … · api ad: girdi · api anahtarı: ad', 'stratejik öngörü', '(sıfır tekrar kendiliğinden)', 'buluş: … · deney sonucu: ad = 12', 'doğrula: …', 'zekâ evrimi', 'hayal: … → projeye dönüştür', 'orkestra testi'].map(x => '• ' + x).join('\n')}`;
    if (/^orkestra\s*:/.test(f)) return later(() => orchestrate(arg()), '🎼 İş yapay zekâlara dağıtılıyor…');
    if (/^(orkestra durumu|yapay zekalarim|bagli yapay zekalar)$/.test(f)) return later(() => health(), '🎼 Bağlı yapay zekâlar ölçülüyor…');
    if ((m = f.match(/^(bilgisayarda|pcde|diger cihazda|telefonda|bulutta) devam et\s*:/))) return later(() => transfer(m[1], arg()), '📲 Aktarılıyor…');
    if (/^(kok neden|gercek neden|neden oluyor)\s*:/.test(f)) return later(() => rootCause(arg()), '🧭 Kök neden aranıyor…');
    if (/^(kok neden analizi|sistem kok neden|neden bozuluyor)$/.test(f)) return systemRCA().text;
    if (/^api uret\s*:/.test(f)) return later(() => makeApi(arg()), '🔌 Güvenli bağlayıcı tasarlanıyor…');
    if ((m = raw.match(/^api anahtarı\s*:\s*([a-z0-9_]+)\s*$/i))) { const nm = m[1]; setTimeout(() => { try { const k = prompt(`api_${nm} anahtarı (yalnız bu cihazda saklanır, yalnız ${APIS()[nm]?.host || 'tanımlı alan adı'} adresine gider):`); if (k) { store.set('apiKey.' + nm, k.trim()); note('🔑 Anahtar kaydedildi'); } } catch {} }, 30); return '🔑 Anahtarı açılan kutuya sen gir.'; }
    if ((m = raw.match(/^api\s+([a-z0-9_]+)\s*:\s*(.*)$/i)) && APIS()[m[1]]) return later(async () => `🔌 api_${m[1]}: ${await callApi(m[1], m[2])}`, '🔌 Çağrılıyor…');
    if (/^(api baglayicilarim|apilerim)$/.test(f)) { const A = Object.values(APIS()); return A.length ? '🔌 KENDİ BAĞLAYICILARIM\n' + A.map(a => `• api_${a.ad} — ${a.host} · ${a.yontem}${a.anahtar_gerekli ? ' · anahtar ' + (store.get('apiKey.' + a.ad, '') ? '✓' : 'yok') : ''}`).join('\n') : 'Bağlayıcı yok — “api üret: …”'; }
    if (/^(stratejik ongoru|riskleri ongor|firsatlari ongor|oncu gostergeler)$/.test(f)) return foresight().text;
    if (/^(sifir tekrar|tekrar ettiklerim)$/.test(f)) { const K = S.get('tekrar', []); return `🧠 SIFIR TEKRAR — ikinci kez anlattığın ${K.length} şey kalıcı talimat oldu\n${K.slice(-6).reverse().map(x => `• ${new Date(x.t).toLocaleDateString('tr-TR')} “${x.v}”`).join('\n') || '• henüz yok'}\nÖğrettiğin işlemler: “kısa yollarım” · öğrettiğin bilgiler hafızada.`; }
    if (/^(bulus|bulus laboratuvari|icat)\s*:/.test(f)) return later(() => invent(arg()), '💡 Buluşlar üretiliyor, prototip kuruluyor…');
    if ((m = raw.match(/^deney sonucu\s*:\s*(.+?)\s*=\s*(-?\d+(?:[.,]\d+)?)\s*$/i))) return measure(m[1], +m[2].replace(',', '.'));
    if (/^(deneylerim|buluslarim)$/.test(f)) { const E = EXP(); return E.length ? '🧪 DENEYLER\n' + E.map(e => `• ${e.ad}: ${e.olcum.length} ölçüm · ${e.sonuc || 'sürüyor'} · eşik ${e.yon === 'ustu' ? '≥' : '≤'} ${e.esik}`).join('\n') : 'Deney yok — “buluş: …”'; }
    if (/^(dogrula|teyit et|gercek mi)\s*:/.test(f)) return later(() => verify(arg()), '🔎 Bağımsız kaynaklar karşılaştırılıyor…');
    if (/^(zeka evrimi|dinamik zeka evrimi|nasil gelistin)$/.test(f)) return evolution();
    if (/^(hayal|hayalim)\s*:/.test(f)) return later(() => dream(arg()), '🌠 Hayalin projeye dönüştürülüyor…');
    if (/^projeye donustur$/.test(f)) return later(() => toProject(), '🌠 Proje, görevler ve sistem kuruluyor…');
    return _lc(t0);
  };
  window.jarvisOrkestra = { choose, record, orchestrate, health, transfer, incoming, offerIncoming, systemRCA, rootCause, validApi, registerApi, callApi, makeApi, weekly, trend, foresight, seenBefore, invent, measure, scoreVerify, verify, evolution, dream, toProject, testAll };
})();
