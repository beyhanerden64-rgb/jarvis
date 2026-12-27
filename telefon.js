'use strict';
/* SATÜRN 52.50 — BENİM ADIMA TELEFONLA KONUŞ (VARSAYILAN KAPALI: “benim adıma aramayı aç”)
 *  “Satürn, Ahmet’i ara. Yarın saat üçte görüşebilir miyiz diye sor, cevabını bana ilet.”
 *  1 KİŞİ: yalnız izin verdiğin liste — SATÜRN rehberi (“rehbere ekle: Ad 05xx…”) + içe aktardığın kişiler (Google Kişiler/iPhone .vcf dışa aktarımı).
 *    Hasta kayıtları ARANMAZ. Eşleşme yoksa ya da birden fazlaysa TAHMİN ETMEZ, sorar.
 *  2 ONAY: kişi, numaranın SON 4 HANESİ, konuşma amacı, kip ve tahmini ücret gösterilir; “Onayla” denmeden arama yok.
 *  3 ARAMA: Twilio çift yönlü canlı ses + Gemini Live — SUNUCUDA (sunucu/telefon/worker.js, Cloudflare). Sağlayıcı anahtarları bu uygulamada YOK;
 *    burada yalnız sunucu adresi ve cihaz anahtarı durur. Sunucu TEST kipindeyken yalnız Beyhan’ın onayladığı test numarası aranabilir.
 *  4 KONUŞMA: “Merhaba, ben Beyhan’ın yapay zekâ asistanıyım…” — Beyhan’ın sesi taklit edilmez, konu dışına çıkmaz, taahhütte bulunmaz.
 *  5 SONUÇ: kısa sonuç (ses kaydı / tam döküm YOK). Meşgul · yanıtsız · bağlantı hatası · reddetti · iptal ayrı gösterilir. Otomatik yeniden arama YOK.
 *  6 “kapat” / “aramayı kapat” → görüşme hemen biter.
 *  7 ÇİFT ARAMA YOK: her onay kartı tek bir İSTEK NO taşır; düğme ilk dokunuşta kilitlenir; ağ tekrarında aynı istek no gider → sunucu ikinci arama açmaz.
 *  8 TELESEKRETER ayrı gösterilir (sağlayıcının telesekreter algılaması); mesaj bırakılmaz.
 *  DENEME KİPİ (varsayılan): gerçek arama yapılmaz; akış, durumlar ve sonuç benzetilir ve öyle etiketlenir. */
(() => {
  const S = { get: (k, d) => store.get('telefon.' + k, d ?? null), set: (k, v) => store.set('telefon.' + k, v) };
  const F = s => (typeof fold === 'function' ? fold(String(s || '')) : String(s || '').toLowerCase()).trim();
  const son4 = t => String(t || '').replace(/\D/g, '').slice(-4);
  const e164 = t => { const d = String(t || '').replace(/[^\d+]/g, ''); const n = d.startsWith('+') ? d : d.startsWith('90') ? '+' + d : d.startsWith('0') ? '+90' + d.slice(1) : d.length === 10 ? '+90' + d : d; return /^\+90[2-58]\d{9}$/.test(n) ? n : null; };
  const anahtar = () => { try { return localStorage.getItem('jarvisapp.telefon.anahtar') || ''; } catch { return ''; } };
  const sunucu = () => String(S.get('sunucu', '') || '').replace(/\/+$/, '');
  const kip = () => (S.get('kip', 'deneme') === 'canli' && sunucu() && anahtar()) ? 'canli' : 'deneme';
  const ETIKET = { telesekreter: '📼 TELESEKRETER (mesaj bırakılmadı)', araniyor: '📞 aranıyor…', caliyor: '🔔 çalıyor…', gorusmede: '🗣 görüşme sürüyor', bitti: '✅ görüşme bitti', mesgul: '⛔ MEŞGUL', yanitsiz: '🔕 YANITSIZ (açılmadı)', baglanti_hatasi: '⚠ BAĞLANTI HATASI', iptal: '✋ iptal edildi (sen kapattın)', reddedildi: '🙅 karşı taraf görüşmek istemedi' };
  const BITTI = new Set(['bitti', 'mesgul', 'yanitsiz', 'baglanti_hatasi', 'iptal', 'reddedildi', 'telesekreter']);
  const acik = () => S.get('acik', false) === true;
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => (Math.random() * 16 | 0).toString(16)));
  const UCRET = 'Twilio liste fiyatı: Türkiye mobil ≈ 0,29 $/dk, sabit hat ≈ 0,07 $/dk (+ Gemini kullanımı)';

  /* ---------- 1 izinli kişi listesi ---------- */
  const rehber = () => { try { return (window.jarvisPlatform ? store.get('platform.rehber', []) : []) || []; } catch { return []; } };
  const kisiler = () => [...rehber().map(r => ({ ad: r.ad, tel: r.tel, kaynak: 'SATÜRN rehberi' })), ...S.get('aktarilan', []).map(r => ({ ad: r.ad, tel: r.tel, kaynak: r.kaynak || 'içe aktarılan' }))].filter(k => k.ad && e164(k.tel));
  const kok = s => F(s).replace(/['’]/g, '').replace(/(nin|nın|nun|nün|yi|yı|yu|yü|ni|nı|nu|nü|i|ı|u|ü|e|a|ye|ya)$/, '');
  function eslestir(ad) {
    const q = F(ad).replace(/['’]/g, ''), qk = kok(ad), L = kisiler();
    const tam = L.filter(k => F(k.ad) === q || F(k.ad) === qk);
    if (tam.length) return uniq(tam);
    const ilk = L.filter(k => { const p = F(k.ad).split(/\s+/); return p[0] === q || p[0] === qk || (q.includes(' ') && F(k.ad).startsWith(q)); });
    return uniq(ilk);
  }
  const uniq = L => { const m = new Map(); for (const k of L) { const n = e164(k.tel); if (!m.has(n)) m.set(n, { ...k, tel: n }); } return [...m.values()]; };
  function vcfAktar(txt, kaynak) {
    const out = []; for (const card of String(txt).split(/END:VCARD/i)) { const fn = card.match(/^FN[^:]*:(.+)$/im)?.[1]?.trim(); const tels = [...card.matchAll(/^TEL[^:]*:(.+)$/gim)].map(m => m[1].trim()); if (!fn) continue; for (const t of tels) if (e164(t)) out.push({ ad: fn.replace(/\\,/g, ','), tel: e164(t), kaynak }); }
    return out;
  }

  /* ---------- 2 komut ayrıştırma ---------- */
  function ayristir(raw) {
    const t = String(raw || '').trim().replace(/^(jarvis|satürn|saturn)[,!\s]+/i, '');
    const m = t.match(/^(.{2,40}?)['’]?(?:y[ıiuü]|n[ıiuü]|[ıiuü])?\s+(?:benim (?:adıma|yerime)\s+)?ara(?:r mısın|yıp|yarak)?[.,!:;]?\s+(.{4,})$/i);
    if (!m) return null; const amac = m[2].trim();
    if (!/(^|[\s,.])(sor|söyle|ilet|öğren|haber ver|bildir|de|konuş|teyit et|hatırlat)([\s,.!]|$)/i.test(amac)) return null;
    return { ad: m[1].trim().replace(/['’]$/, ''), amac: amac.replace(/[,.]?\s*(ve\s+)?(cevab[ıi]n[ıi]|sonucu)\s+(bana\s+)?(ilet|söyle|bildir)\.?$/i, '').trim() || amac };
  }

  /* ---------- 3 durum ve arama ---------- */
  let AK = null; /* aktif arama */
  async function sv(path, init = {}, tekrar = 0) {
    let r; try { r = await fetch(sunucu() + path, { ...init, headers: { Authorization: 'Bearer ' + anahtar(), 'Content-Type': 'application/json' } }); }
    catch (e) { if (tekrar > 0) { await new Promise(x => setTimeout(x, 800)); return sv(path, init, tekrar - 1); } throw new Error('ağ hatası: ' + e.message); } /* tekrar AYNI istek no ile → sunucu yeni arama açmaz */
    if (r.status >= 500 && tekrar > 0) { await new Promise(x => setTimeout(x, 800)); return sv(path, init, tekrar - 1); }
    const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.hata || ('sunucu ' + r.status)), { st: r.status }); return j;
  }
  function kart(k, amac) {
    const md = kip(), b = bubble('ai', `📞 BENİM ADIMA ARAMA — ONAY GEREKİYOR\n👤 ${k.ad} (${k.kaynak})\n🔢 numara: •••• ${son4(k.tel)}\n🎯 amaç: ${amac}\n🗣 açılış: “Merhaba, ben Beyhan’ın yapay zekâ asistanıyım. Beyhan adına arıyorum. Konuşmamız uygun mu?”\n` +
      (md === 'canli' ? `🔴 CANLI: gerçek arama yapılacak. ${UCRET}. Sunucu test kipindeyse yalnız onaylı test numarası aranabilir.` : '🧪 DENEME KİPİ: gerçek arama YAPILMAZ; akış benzetilir.'));
    const istekNo = uuid(); let kullanildi = false;
    const row = el('div', { class: 'tool' }, el('button', { type: 'button', class: 'yes', onclick: e => { if (kullanildi) return; kullanildi = true; try { e.currentTarget.disabled = true; row.remove(); } catch {} basla(k, amac, istekNo); } }, md === 'canli' ? '✅ Onayla ve ara' : '✅ Onayla (deneme)'), el('button', { type: 'button', class: 'no', onclick: () => { if (kullanildi) return; kullanildi = true; row.remove(); bubble('ai', '📞 Arama iptal edildi; kimse aranmadı.'); } }, 'Vazgeç'));
    try { b.el.append(row); } catch {} return b;
  }
  function durumGoster(a) {
    if (!AK) return; const t = ETIKET[a.durum] || a.durum; if (t === AK.son) return; AK.son = t;
    try { AK.b.el.querySelector('.tlfDurum').textContent = `${AK.md === 'canli' ? '🔴 CANLI' : '🧪 DENEME'} · ${AK.ad} (•••• ${AK.s4}) — ${t}`; } catch {}
  }
  function sonucYaz(a) {
    const ad = AK?.ad || a.kisi; let t;
    if (a.durum === 'bitti' || a.durum === 'reddedildi') t = a.sonuc?.sonuc ? `📋 ${ad}: ${a.sonuc.sonuc}` : (a.kapatan === 'Beyhan' ? `📋 Görüşmeyi sen kapattın; cevap alınamadı.` : `📋 Görüşme bitti ama net bir cevap alınamadı.`);
    else t = `📋 ${ad} — ${ETIKET[a.durum] || a.durum}${a.hata ? ' (' + a.hata + ')' : ''}. Otomatik yeniden aramayacağım.`;
    if (a.durum === 'reddedildi' || a.sonuc?.durum === 'istemedi') t = `📋 ${ad} görüşmek istemedi; kibarca kapattım.`;
    const md = AK?.md; AK = null;
    bubble('ai', (md === 'deneme' ? '🧪 DENEME SONUCU (gerçek arama yapılmadı)\n' : '') + t + (a.sure != null ? `\n⏱ ${a.sure} sn` : '') + '\n(Ses kaydı ve tam döküm tutulmadı.)');
    try { if (typeof voiceSession !== 'undefined' && voiceSession.read) voiceSession.read(t.replace(/^📋\s*/, '')); } catch {}
  }
  const kullanilanIstek = new Set();
  async function basla(k, amac, istekNo = uuid()) {
    if (kullanilanIstek.has(istekNo)) return; kullanilanIstek.add(istekNo); /* aynı onay iki kez çalışmaz */
    if (AK) { bubble('ai', '📞 Zaten süren bir arama var. Önce “aramayı kapat” de.'); return; }
    const md = kip(); AK = { ad: k.ad, s4: son4(k.tel), md, b: bubble('ai', '📞 Başlatılıyor…') };
    try { AK.b.el.innerHTML = ''; AK.b.el.append(el('div', { class: 'tlfDurum' }, '📞 Başlatılıyor…'), el('div', { class: 'tool' }, el('button', { type: 'button', class: 'no', onclick: () => kapat() }, '⏹ Kapat'))); } catch {}
    if (md === 'deneme') return deneme(k, amac);
    try {
      const a = await sv('/arama', { method: 'POST', body: JSON.stringify({ istekNo, numara: k.tel, kisi: k.ad, amac, onay: true }) }, 2); AK.id = a.id; durumGoster(a);
      if (BITTI.has(a.durum)) return sonucYaz(a);
      const t0 = Date.now(); while (AK && AK.id === a.id && Date.now() - t0 < 7 * 60e3) {
        await new Promise(r => setTimeout(r, 1500)); let x; try { x = await sv('/arama/' + a.id); } catch (e) { continue; } durumGoster(x); if (BITTI.has(x.durum)) return sonucYaz(x);
      }
    } catch (e) { const ad = AK?.ad; AK = null; bubble('ai', `📋 ${ad}: ⚠ arama başlatılamadı — ${e.message}. Kimse aranmadı; otomatik yeniden denemeyeceğim.`); }
  }
  async function kapat() {
    if (!AK) return '📞 Süren bir arama yok.';
    if (AK.md === 'deneme') { AK.kapat = true; return '⏹ (deneme) Görüşme kapatılıyor…'; }
    if (!AK.id) { AK = null; return '⏹ Arama iptal edildi.'; }
    try { const a = await sv('/arama/' + AK.id + '/kapat', { method: 'POST' }); durumGoster(a); sonucYaz(a); return null; } catch (e) { return '⚠ Kapatma isteği gitmedi: ' + e.message; }
  }
  /* ---------- DENEME KİPİ: gerçek arama yok; sunucunun durum akışı ve sonuç biçimi aynen benzetilir ---------- */
  async function deneme(k, amac) {
    const sen = S.get('senaryo', 'cevap'), id = 'deneme-' + Date.now(), w = ms => new Promise(r => setTimeout(r, ms)), adim = async (d, ms) => { if (!AK || AK.kapat) return false; durumGoster({ durum: d }); await w(ms); return !!AK && !AK.kapat; };
    AK.id = id; const t0 = Date.now();
    if (!(await adim('araniyor', 700))) return sonucYaz({ durum: AK?.kapat && AK ? 'iptal' : 'iptal', kapatan: 'Beyhan' });
    if (sen === 'hata') return sonucYaz({ durum: 'baglanti_hatasi', hata: 'deneme: sağlayıcı bağlantı hatası' });
    if (!(await adim('caliyor', 900))) return sonucYaz({ durum: 'iptal', kapatan: 'Beyhan' });
    if (sen === 'mesgul') return sonucYaz({ durum: 'mesgul' }); if (sen === 'yanitsiz') return sonucYaz({ durum: 'yanitsiz' }); if (sen === 'telesekreter') return sonucYaz({ durum: 'telesekreter' });
    if (!(await adim('gorusmede', 400))) return sonucYaz({ durum: 'bitti', kapatan: 'Beyhan', sure: Math.round((Date.now() - t0) / 1000) });
    bubble('note', '🧪 (deneme) SATÜRN → karşı taraf: “Merhaba, ben Beyhan’ın yapay zekâ asistanıyım. Beyhan adına arıyorum. Konuşmamız uygun mu?”');
    if (!(await adim('gorusmede', 900))) return sonucYaz({ durum: 'bitti', kapatan: 'Beyhan', sure: Math.round((Date.now() - t0) / 1000) });
    if (sen === 'istemedi') { bubble('note', '🧪 (deneme) karşı taraf: “Şu an konuşamam, aramayın.” → SATÜRN özür diledi ve kapattı.'); return sonucYaz({ durum: 'reddedildi', sonuc: { durum: 'istemedi', sonuc: '' }, sure: Math.round((Date.now() - t0) / 1000) }); }
    bubble('note', `🧪 (deneme) SATÜRN: “${amac.replace(/\s*diye sor\.?$/i, '?').replace(/^./, c => c.toUpperCase())}” · karşı taraf (benzetim): “Olur, uygunum.”`);
    if (!(await adim('gorusmede', 700))) return sonucYaz({ durum: 'bitti', kapatan: 'Beyhan', sure: Math.round((Date.now() - t0) / 1000) });
    return sonucYaz({ durum: 'bitti', sonuc: { durum: 'cevap_alindi', sonuc: '(benzetim) “Olur, uygunum” dedi.' }, sure: Math.round((Date.now() - t0) / 1000) });
  }

  /* ---------- ayarlar ---------- */
  function ayarlar() {
    const b = bubble('ai', '📞 TELEFON SUNUCUSU — Cloudflare Worker adresini ve cihaz anahtarını (SATURN_TOKEN) gir. Twilio/Gemini anahtarları buraya GİRİLMEZ; yalnız sunucuda durur.');
    const u = el('input', { type: 'url', placeholder: 'https://saturn-telefon.<hesabın>.workers.dev', value: sunucu(), style: 'width:100%;margin:4px 0' }), k = el('input', { type: 'password', autocomplete: 'off', placeholder: 'cihaz anahtarı', style: 'width:100%;margin:4px 0' });
    const go = el('button', { type: 'button', class: 'yes', onclick: async () => { S.set('sunucu', u.value.trim()); try { if (k.value) localStorage.setItem('jarvisapp.telefon.anahtar', k.value.trim()); } catch {} k.value = ''; try { const s = await sv('/saglik'); bubble('ai', `📞 Sunucu bağlı: ${s.hazir ? 'hazır' : 'EKSİK AYAR (sağlayıcı bilgileri girilmemiş)'} · kip: ${s.kip === 'acik' ? 'AÇIK' : 'TEST (yalnız •••• ' + s.test_son4 + ' aranabilir)'} · arayan numara: ${s.arayan || 'yok'}.\nCanlı arama için “telefon canlı kipi aç” de.`); } catch (e) { bubble('ai', '⚠ Sunucuya ulaşılamadı: ' + e.message); } } }, 'Kaydet ve dene');
    try { b.el.append(el('div', { class: 'tool' }, u, k, go)); } catch {} return null;
  }
  function aktar() {
    const inp = el('input', { type: 'file', accept: '.vcf,text/vcard,text/x-vcard' }); inp.onchange = async () => { const f = inp.files?.[0]; if (!f) return; const L = vcfAktar(await f.text(), /google/i.test(f.name) ? 'Google Kişiler' : 'içe aktarılan');
      const ok = await confirmAction(`${L.length} kişi (adı ve numarası) “izin verilen kişi listesine” eklensin mi? Yalnız bu cihazda saklanır; yalnız onayladığın aramalarda kullanılır.`); if (!ok) return bubble('ai', 'İçe aktarma iptal edildi.');
      S.set('aktarilan', L.slice(0, 2000)); bubble('ai', `📇 ${L.length} kişi izinli listeye eklendi.`); }; inp.click();
    return '📇 Google Kişiler’den (contacts.google.com → Dışa aktar → vCard) ya da iPhone’dan dışa aktardığın .vcf dosyasını seç.';
  }

  /* ---------- komutlar ---------- */
  const _lc = localCommand;
  localCommand = t0 => {
    const f = F(t0).replace(/[?!.]+$/, '').replace(/^(saturn|jarvis)[, ]+/, ''); let m;
    if (/^(aramayi kapat|kapat|telefonu kapat|gorusmeyi bitir|aramayi bitir|aramayi iptal et)$/.test(f) && AK) { const r = kapat(); return r instanceof Promise ? (r.then(x => x && bubble('ai', x)), '⏹ Kapatılıyor…') : (r || '⏹ Kapatılıyor…'); }
    if (/^(benim adima aramayi ac|benim adima arama ozelligini ac|telefonla konusma ozelligini ac)$/.test(f)) { S.set('acik', true); return `📞 “Benim adıma ara” AÇIK (${kip() === 'canli' ? '🔴 CANLI' : '🧪 DENEME kipi — gerçek arama yapılmaz'}). Her aramadan önce onayını alırım.`; }
    if (/^(benim adima aramayi kapat|benim adima arama ozelligini kapat|telefonla konusma ozelligini kapat)$/.test(f)) { S.set('acik', false); return '📞 “Benim adıma ara” KAPALI.'; }
    if (/^(telefon ayarlari|telefon sunucusunu bagla|telefon sunucusu)$/.test(f)) { setTimeout(ayarlar, 30); return '📞 Telefon sunucusu ayarı:'; }
    if (/^(kisileri ice aktar|google kisilerini aktar|rehberi ice aktar|kisi listesini yukle)$/.test(f)) return aktar();
    if (/^telefon canli kipi(ni)? ac$/.test(f)) { if (!sunucu() || !anahtar()) return '⚠ Önce “telefon ayarları” ile sunucuyu bağla.'; S.set('kip', 'canli'); return `🔴 Telefon CANLI kipi açık: onayladığın aramalar gerçekten yapılır. ${UCRET}. Sunucu TEST kipindeyken yalnız onaylı test numarası aranabilir.`; }
    if (/^telefon (deneme kipi(ni)? ac|canli kipi(ni)? kapat)$/.test(f)) { S.set('kip', 'deneme'); return '🧪 Telefon DENEME kipi: gerçek arama yapılmaz.'; }
    if ((m = f.match(/^telefon deneme senaryosu (cevap|mesgul|yanitsiz|hata|istemedi|telesekreter)$/))) { S.set('senaryo', m[1]); return `🧪 Deneme senaryosu: ${m[1]}.`; }
    if (/^(telefon durumu|arama durumu)$/.test(f)) return `📞 Özellik: ${acik() ? 'AÇIK' : 'KAPALI'} · Kip: ${kip() === 'canli' ? '🔴 CANLI' : '🧪 DENEME'} · sunucu: ${sunucu() ? 'bağlı adres var' : 'yok'} · izinli kişi: ${kisiler().length}${AK ? ` · SÜREN ARAMA: ${AK.ad}` : ''}`;
    const p = /hat[ıi]rlat/i.test(t0) ? null : ayristir(t0); /* 55.8: “… ara hatırlat” arama değil hatırlatmadır */
    if (p && !acik()) return '📞 “Benim adıma telefonla konuş” özelliği KAPALI (varsayılan). Açmak için: “benim adıma aramayı aç”.';
    if (p) {
      if (/^\+?\d[\d\s()-]{8,}$/.test(p.ad)) return '📞 Numarayla değil, izinli listendeki bir kişiyle arama yapabilirim (“rehbere ekle: Ad 05xx…”).';
      const L = eslestir(p.ad);
      if (!L.length) return `📞 “${p.ad}” izinli kişi listende yok; tahmin etmiyorum. Ekle: “rehbere ekle: ${p.ad} 05xx xxx xx xx” ya da “kişileri içe aktar”.`;
      if (L.length > 1) return `📞 “${p.ad}” için ${L.length} kişi var; tahmin etmiyorum. Hangisi?\n` + L.slice(0, 6).map(k => `• ${k.ad} (•••• ${son4(k.tel)}, ${k.kaynak})`).join('\n') + `\nTam adıyla tekrar söyle: “${L[0].ad}’i ara, …”`;
      setTimeout(() => kart(L[0], p.amac), 30); return `📞 ${L[0].ad} için arama hazırlandı — onayını bekliyorum.`;
    }
    return _lc(t0);
  };
  window.jarvisTelefon = { acik, ayristir, eslestir, vcfAktar, kisiler, kip, durum: () => AK && { ...AK, b: undefined }, kapat, e164, son4 };
})();
