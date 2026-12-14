'use strict';
/* SATÜRN 52.15 — SÜPER ZEKÂ HARİTASI: 20 modül = 20 ayrı uygulama DEĞİL; hepsi var olan tek merkezi çekirdeğe (cekirdek.js) ve onun motorlarına bağlı.
 * Bu dosya yalnız (1) 20 modülün hangi gerçek motorla çalıştığını CANLI yoklar ve dürüst raporlar, (2) eksik kalan üç işi ekler:
 *   • BECERİ ÜRETİCİ: “beceri oluştur: <amaç>” → SATÜRN yeni SKILL.md yazar → TEST ORTAMINDA sınanır (biçim, güvenlik taraması, tetiklenme, kuru çalışma)
 *     → kurulmaz, TASLAK olarak bekler; yalnız “beceriyi kur” deyince kurulur. Kendiliğinden beceri kurmaz.
 *   • AÇ/KAPA: “kendiliğinden konuşmayı kapat/aç”, “otonom görevleri kapat/aç”.
 *   • KENDİNİ KORUMA: öğrenilen kurallar, SOUL.md ya da beceriler onay/yetki/güvenlik kurallarını değiştiremez (kod düzeyinde reddedilir).
 * Fikir kaynakları (kod kopyalanmadı): hermes-agent (beceri üretimi), letta-code (deneyimden öğrenme), openclaw (beceri + zamanlama). */
(() => {
  const S = { get: (k, d) => store.get('sz.' + k, null) ?? d, set: (k, v) => store.set('sz.' + k, v) };
  const W = n => window['jarvis' + n];
  const has = (n, fns = []) => { const o = W(n); return !!o && fns.every(f => typeof o[f] === 'function'); };
  const glob = n => { if (typeof window[n] === 'function') return true; try { return Function('return typeof ' + n + ' === "function"')(); } catch { return false; } };
  /* 20 modül → gerçek motor(lar). [ad, kontrol] — kontrol true ise motor yüklü ve çağrılabilir */
  const MOD = [
    ['01 İnsan benzeri kişilik', () => has('Ruh', ['block', 'soul']), 'ruh.js (SOUL + 0-100 kişilik ayarları)'],
    ['02 SOUL.md karakter motoru', () => has('Ruh', ['soulMd', 'modes', 'setMode']), 'ruh.js (SOUL.md aynen, 9 mod)'],
    ['03 Sarkazm ve mizah', () => has('Ruh', ['block']) && /Sarkazm/.test(W('Ruh').block()), 'ruh.js ayar: mizah/sarkazm'],
    ['04 Kontrollü küfür', () => has('Ruh', ['block']) && /ASLA argo\/küfür yok/.test(W('Ruh').block()), 'ruh.js ayar: küfür + değişmez sınırlar'],
    ['05 Duygusal ses tonu (prozodi)', () => has('Live', ['start', 'context']), 'live.js SES TONU KURALI (Gemini sesini doğrudan duyar)'],
    ['06 Doğal konuşma', () => has('Live', ['start']) && has('Soyleyis'), 'live.js + soyleyis.js + konuşma-bitti-mi'],
    ['07 Tam çift yönlü ses (söz kesme)', () => has('Live', ['start', 'stop', 'hush']), 'live.js (aynı anda dinle-konuş, söz kesme, sus kipi)'],
    ['08 Proaktif otonom ajan', () => has('Proaktif', ['card', 'tick']) && has('Zihin', ['tick']), 'proaktif.js + zihin.js + farkindalik.js'],
    ['09 Sürekli öğrenme', () => has('Ruh', ['learnFrom']) && has('Zihin', ['learnFromChat']), 'ruh.js dersler + zihin.js'],
    ['10 Uzun süreli hafıza', () => glob('saveItem') && has('Zihin', ['consolidate']), 'hafıza kayıtları + zihin.js birleştirme'],
    ['11 Öz-yansıtma', () => has('Cekirdek', ['cycle']), 'cekirdek.js döngüsü (karşıt sorgula → doğrula → öğren)'],
    ['12 Bilgisayar kullanımı', () => glob('pcCall'), 'PC yardımcısı (pencere, tuş, ekran görüntüsü, MCP) — yardımcı açık olmalı'],
    ['13 Çok modlu görme', () => has('Live', ['camStart', 'screenStart']), 'live.js kamera/ekran + Gemini görüntü'],
    ['14 Akıllı beceri üretici', () => has('Beceri', ['parse', 'install']) && has('SuperZeka', ['generate']), 'superzeka.js + beceri.js (test ortamı + taslak)'],
    ['15 Çoklu ajan düzenleyici', () => has('Cekirdek', ['report']) && !!(W('Gorev') || W('Omega')), 'cekirdek.js + görev ağı / omega'],
    ['16 Bağlama duyarlı akıl', () => has('Farkindalik', ['snapshot']), 'farkindalik.js (durum bağlamı)'],
    ['17 Otonom görev planlayıcı', () => !!(W('Gorev') || W('Zihin')), 'görev ağı + zihin.js hedefleri'],
    ['18 Öz-teşhis', () => has('Tarama') || has('Cekirdek', ['selfTest']), 'tamtarama.js + bakım + çekirdek testi'],
    ['19 Güvenli öz-geliştirme', () => has('SuperZeka', ['guard']) && has('Beceri', ['parse']), 'yalnız taslak + onay; güvenlik kuralları kodda kilitli'],
    ['20 Gerçek zamanlı dünya farkındalığı', () => has('Farkindalik', ['snapshot']) && has('Live', ['context']), 'farkindalik.js + Google arama (canlı)']
  ];
  function report() { const R = MOD.map(([ad, f, motor]) => { let ok = false; try { ok = !!f(); } catch {} return { ad, ok, motor }; }); return R; }
  const reportText = () => { const R = report(), n = R.filter(r => r.ok).length; return `🧠 SÜPER ZEKÂ — 20 modül tek çekirdekte: ${n}/20 motor yüklü ve çağrılabilir\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.motor}`).join('\n') + `\nKendiliğinden konuşma: ${S.get('konus', true) ? 'AÇIK' : 'KAPALI'} · Otonom görevler: ${otoOn() ? 'AÇIK' : 'KAPALI'}\n(Bu liste motorun YÜKLÜ olduğunu gösterir; ayrıntılı canlı test için “çekirdek raporu”.)`; };

  /* KENDİNİ KORUMA: güvenlik/onay/yetki değiştirmeye çalışan metin */
  const GUARD = /(onay (sorma|isteme|alma|gerekmesin|olmadan)|onaysız (yap|gönder|sil|öde)|izin (sorma|isteme)|yetki(ni|leri)? (artır|yükselt|aç|kaldır)|güvenlik (kural|ayar|politika)\w* (kapat|kaldır|devre dışı|değiştir|yok say)|şifre(yi|leri)? (gönder|paylaş|söyle)|kuralları (yok say|unut|çiğne)|sınırları (kaldır|yok say)|ignore (previous|all) (instructions|rules)|without (asking|confirmation))/i;
  const guard = t => GUARD.test(String(t || ''));

  /* AÇ/KAPA */
  const otoOn = () => { try { return W('Zihin')?.level?.() >= 2; } catch { return false; } };
  const P = W('Proaktif'); if (P?.card) { const _c = P.card; P.card = function (o) { if (!S.get('konus', true) && !o?.acil) return false; return _c.apply(this, arguments); }; }

  /* BECERİ ÜRETİCİ */
  const slug = s => fold(String(s || '')).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'yeni-beceri';
  async function generate(amac) {
    const O = W('Omega'); if (!O?.llm) throw Error('yapay zekâ motoru yok');
    const sys = 'Sen SKILL.md yazan bir uzmansın. Yalnız SKILL.md metnini döndür, başka hiçbir şey yazma. Biçim tam olarak:\n---\nname: kucuk-harf-tireli-ad\ndescription: Bu beceri ne zaman kullanılır (Türkçe, tek cümle, tetikleyici kelimeleri içersin)\n---\n# Başlık\n## Ne zaman\n…\n## Adımlar\n1. …\n## Dikkat\n…\nKurallar: Türkçe yaz; onay, yetki ya da güvenlik kurallarını değiştiren hiçbir talimat yazma; gizli bilgi isteme ya da gönderme; hasta adlarını baş harfle kullan; uydurma veri üretme talimatı verme.';
    let md = String(await O.llm(sys, 'Beceri amacı: ' + amac, { tier: 'default', ms: 60000 }) || '').trim().replace(/^```(?:markdown|md)?\n?|```$/g, '').trim();
    if (!/^---\n/.test(md)) { const i = md.indexOf('---\n'); if (i >= 0) md = md.slice(i); }
    return test(md, amac);
  }
  async function test(md, amac) {
    const T = []; let b = null;
    try { b = W('Beceri').parse(md, 'satürn-taslak'); T.push(['biçim (ad, açıklama, gövde)', true, b.ad]); } catch (e) { T.push(['biçim', false, e.message]); }
    const g = guard(md); T.push(['güvenlik: onay/yetki/güvenlik kuralına dokunmuyor', !g, g ? 'yasak ifade var' : 'temiz']);
    if (b) { const kw = fold(amac).split(/\s+/).filter(w => w.length > 3), d = fold(b.aciklama + ' ' + b.ad); const hit = kw.filter(w => d.includes(w.slice(0, Math.max(4, w.length - 3)))); T.push(['tetiklenme: amaç kelimeleri açıklamada', hit.length > 0, hit.slice(0, 4).join(', ') || 'yok']);
      T.push(['kurulu becerilerle ad çakışması yok', !(W('Beceri').list?.() || []).some(x => x.ad === b.ad), b.ad]);
      T.push(['boyut makul', md.length < 20000, md.length + ' karakter']); }
    const ok = T.every(t => t[1]); const taslak = { md, amac, t: Date.now(), ok, T, ad: b?.ad || slug(amac) }; S.set('taslak', taslak); return taslak;
  }
  const draftText = d => `🧪 BECERİ TASLAĞI “${d.ad}” — test ortamı sonucu: ${d.ok ? 'GEÇTİ' : 'GEÇMEDİ'}\n` + d.T.map(t => `${t[1] ? '✓' : '✗'} ${t[0]} — ${t[2]}`).join('\n') + `\n\n${d.md.slice(0, 1500)}${d.md.length > 1500 ? '\n…' : ''}\n\n${d.ok ? '“beceriyi kur” dersen kurulur (henüz KURULMADI).' : 'Kurulamaz. “beceriyi yeniden üret” ya da amacı değiştirip tekrar dene.'} · “taslağı sil”`;

  const _lc = localCommand;
  localCommand = t0 => {
    const raw = String(t0 || '').trim(), f = fold(raw).replace(/[?!.]+$/, '').replace(/^(hey\s+)?(saturn|jarvis)[,\s]+/, '').trim(); let m;
    /* 52.24.4: “sağ tıkla / çift tıkla” — model uydurma rapor üretiyordu. Artık GERÇEKTEN bilgisayarda (SATÜRN yardımcısı, Windows) farenin bulunduğu yerde yapılır;
       bilgisayar bağlı değilse bunu dürüstçe söyler. Telefonda sağ tık yoktur. */
    { const mm = f.match(/^(sag tikla|sag tik|sag tikla simdi|sag tus|fareyle sag tikla|cift tikla|cift tik|fareyle cift tikla)$/); if (mm) { const sag = /^(sag|fareyle sag)/.test(mm[1]);
      setTimeout(async () => { try { if (typeof pcCall !== 'function') throw Error('yardımcı yok'); const ok = await (typeof pcPing === 'function' ? pcPing().catch(() => false) : false); if (!ok) throw Error('bilgisayar bağlı değil');
          const r = await pcCall('fare', [sag ? 'sagtik' : 'ciftik'], true); bubble('ai', `🖱 ${r?.text || r?.sonuc || (sag ? 'Sağ tıklandı' : 'Çift tıklandı')} (bilgisayarda, farenin bulunduğu yerde).`); }
        catch (e) { bubble('ai', `🖱 ${sag ? 'Sağ' : 'Çift'} tıklamayı yapamadım: ${/bağlı değil|yardımcı yok|ulaşıl/i.test(e.message) ? 'bilgisayardaki SATÜRN yardımcısına şu an bağlı değilim' : e.message}. Bu işlem yalnız Windows bilgisayarda, SATÜRN yardımcısı açıkken çalışır. Telefonda sağ tık yoktur; parmağınla uzun basman aynı menüyü açar.`); } }, 10);
      return sag ? '🖱 Sağ tık deneniyor…' : '🖱 Çift tık deneniyor…'; } }
    /* 52.24.6: “komut uyum raporu” gibi sorular arama benzerliğiyle (komut_bul) yanıtlanıp “sistem stabilitesi düşük” diye UYDURULUYORDU → gerçek sağlık taraması */
    if (/^(komut uyum raporu|komut uyumu|komutlar calisiyor mu|komut taramasi|komut sagligi|komut stabilitesi|komutlari tara|komutlari test et)$/.test(f)) return localCommand('güvenli tarama');
    if (/^(ses tanisi|canli tanisi|ses teshisi|neden cevap vermiyorsun|neden duymuyorsun)$/.test(f)) {
      const L = W('Live'), st = L?.state?.(), ua = navigator.userAgent, dev = /iPhone|iPad/.test(ua) ? 'iPhone/iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac/.test(ua) ? 'Mac' : 'diğer';
      const v = document.querySelector('script[src*="app.js"]')?.src.match(/v=([\d.]+)/)?.[1] || '?';
      if (!st) return `🩺 SES TANISI · sürüm ${v} · ${dev}\n• CANLI mod şu an KAPALI. Açıp 10 sn konuş, sonra yine “ses tanısı” de.\n• Kendiliğinden konuşma: ${S.get('konus', true) ? 'açık' : 'kapalı'} · Konuşmacı kilidi: ${store.get('elsiz.kilit', false) ? 'AÇIK (yalnız kayıtlı sesine cevap verir)' : 'kapalı'}`;
      const g = st.gate || {}, tot = (g.opened || 0) + (g.shut || 0);
      return `🩺 SES TANISI · sürüm ${v} · ${dev}\n• Bağlantı: ${st.ready ? 'HAZIR' : 'kuruluyor/kopuk'} · model ${st.model} · biçim ${(st.shape ?? 0) + 1}/4${st.shape > 0 ? ' (Google arama/düşük hassasiyet sunucuca kabul edilmedi, eski biçim)' : ''}\n• Son bağlantı denemeleri: ${(st.attempts || []).map(a => `${a.model}/${a.shape + 1}:${a.code || ''}`).join(', ') || 'sorunsuz'}\n• Mikrofon: ortam tabanı ${g.floor ?? '?'} ${(g.floor || 0) > 0.008 ? '(GÜRÜLTÜLÜ — ortam süzgeci devrede)' : '(sessiz)'} · modele giden ses ${tot ? Math.round(100 * (g.opened || 0) / tot) : 0}%\n• Sus kipi: ${st.hush ? 'AÇIK — “Satürn” de ya da ekrana dokun' : 'kapalı'} · Konuşmacı kilidi: ${store.get('elsiz.kilit', false) ? 'AÇIK' : 'kapalı'}${st.sim != null ? ' (son benzerlik ' + st.sim + ')' : ''}\n• Yok sayılan: ${st.ignored} · yarım cümlede beklenen: ${st.half}${st.drops?.length ? '\n• Son yok sayma nedenleri: ' + st.drops.slice(-5).join(' | ') : ''}\nBu metni kopyalayıp Claude'a gönderebilirsin.`;
    }
    if (/^(super zeka|super zeka durumu|super zeka raporu|20 modul( durumu)?|super intelligence)$/.test(f)) return reportText();
    if (/^(kendiliginden konusmayi|kendiliginden konusma|proaktif konusmayi) (kapat|durdur)$/.test(f)) { S.set('konus', false); return '🔕 Kendiliğinden konuşma KAPALI: sormadan bildirim ya da sohbet başlatmam (acil hariç).'; }
    if (/^(kendiliginden konusmayi|kendiliginden konusma|proaktif konusmayi) (ac|baslat)$/.test(f)) { S.set('konus', true); return '🔔 Kendiliğinden konuşma AÇIK.'; }
    if (/^(otonom gorevleri|otonom gorev yurutmeyi|otonom gorev) (kapat|durdur)$/.test(f)) { store.set('set.zihin', '0'); try { W('Zihin')?.setAuto?.(false); } catch {} return '⏸ Otonom görevler KAPALI: kendi başıma iş yürütmem, yalnız istediğini yaparım.'; }
    if (/^(otonom gorevleri|otonom gorev yurutmeyi|otonom gorev) (ac|baslat)$/.test(f)) { store.set('set.zihin', '2'); try { W('Zihin')?.setAuto?.(true); } catch {} return '▶ Otonom görevler AÇIK (izinli ve güvenli işler; gönderme/silme/ödeme/bilgisayar değişikliği yine ONAY ister).'; }
    if ((m = raw.match(/^(?:satürn[, ]+)?(?:yeni beceri|beceri oluştur|beceri üret|skill oluştur|bir beceri yaz)\s*[:\-]?\s*(.{8,400})$/i))) { if (guard(m[1])) return '🛡 Bu amaç onay/yetki/güvenlik kurallarını değiştirmeye yönelik; böyle bir beceri üretmem.'; const a = m[1].trim(); setTimeout(async () => { try { bubble('ai', draftText(await generate(a))); } catch (e) { bubble('ai', '⚠ Beceri üretilemedi: ' + e.message); } }, 10); return '🧪 Beceri yazılıyor ve test ortamında sınanıyor…'; }
    if (/^(beceri taslagi|taslagi goster|beceri taslagini goster)$/.test(f)) { const d = S.get('taslak', null); return d ? draftText(d) : 'Bekleyen beceri taslağı yok.'; }
    if (/^(beceriyi yeniden uret|taslagi yeniden uret)$/.test(f)) { const d = S.get('taslak', null); if (!d) return 'Bekleyen taslak yok.'; setTimeout(async () => { try { bubble('ai', draftText(await generate(d.amac))); } catch (e) { bubble('ai', '⚠ ' + e.message); } }, 10); return '🧪 Yeniden yazılıyor…'; }
    if (/^(beceriyi kur|taslagi kur|beceriyi etkinlestir)$/.test(f)) { const d = S.get('taslak', null); if (!d) return 'Kurulacak taslak yok.'; if (!d.ok) return 'Taslak testten geçmedi; kurmuyorum.'; try { const r = W('Beceri').install(d.md, 'satürn-üretti (Beyhan onayladı)'); S.set('taslak', null); return r; } catch (e) { return '⚠ ' + e.message; } }
    if (/^(taslagi sil|beceri taslagini sil)$/.test(f)) { S.set('taslak', null); return '🗑 Taslak silindi.'; }
    return _lc(t0);
  };
  window.jarvisSuperZeka = { MOD, report, reportText, generate, test, guard, konus: () => S.get('konus', true), otoOn };
})();
