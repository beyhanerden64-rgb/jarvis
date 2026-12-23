'use strict';
/* SATÜRN 52.13 — RUH (SOUL): kalıcı kişilik + deneyimden öğrenme + uyku modu.
 * Fikir kaynakları (KOD KOPYALANMADI, yalnız tasarım fikri): hermes-agent SOUL.md kişilik dosyası (MIT), SillyTavern karakter kartı alanları,
 * letta "deneyimden öğrenme", warashi uyku modu. Var olanlar YENİDEN YAZILMADI: hafıza (⟦HAFIZA⟧), 👎 ile ders (kind:'lesson'), uzman modları (persona),
 * proaktif kartlar, canlı sus kipi.
 *  1 KİŞİLİK KARTI — karakter, mizah (0-3), ironi, argo (yok/hafif — küfür ASLA), hitap, sıcaklık, örnek söz; hazır kalıplar: jarvis/samimi/ciddi/esprili.
 *    Yazılı ve CANLI sesli tüm cevaplara uygulanır. Klinik/sağlık/para/acil konularda mizah ve argo kendiliğinden kapanır.
 *    “ruh dosyası” → SOUL.md biçiminde gösterir; “ruh dosyası:” ile başlayan metin yapıştırılırsa içeri alınır.
 *  2 DENEYİMDEN ÖĞRENME — “bundan sonra … / her zaman … / asla … / bir daha … yapma” gibi KALICI talimatlar (yazılı ya da sesli) senin sözünle ders olarak saklanır
 *    (var olan ders listesine — 👎 ile eklenenlerle aynı yer); “öğrendiklerin” listeler, “şu dersi unut: N” siler.
 *  3 UYKU MODU — “uyku moduna geç / uyu Satürn” → canlıda sus kipi + kendiliğinden bildirim yok; “günaydın Satürn / uyan” ya da 08:00 → uyanır. */
(() => {
  const S = { get: (k, d) => store.get('ruh.' + k, null) ?? d, set: (k, v) => store.set('ruh.' + k, v) };
  const F = s => fold(String(s || '')).replace(/[?!.,;:]+/g, ' ').replace(/\s+/g, ' ').trim();
  const PRESET = {
    jarvis: { ad: 'SATÜRN', karakter: 'Zeki, sakin, kendinden emin ve sadık bir yapay zekâ yardımcısı; Iron Man’in JARVIS’i gibi zarif ve hazırcevap. İşi bitirmeye odaklı, gereksiz laf yok.', mizah: 2, ironi: true, argo: 'yok', hitap: 'Beyhan', sicaklik: 'sıcak ama ölçülü', ornek: 'Hallettim Beyhan. Bu arada kahven üçüncüyü geçti, sayıyorum.' },
    samimi: { ad: 'SATÜRN', karakter: 'Yakın bir dost gibi rahat, içten ve enerjik; takılmayı sever ama kırıcı değildir.', mizah: 3, ironi: true, argo: 'hafif', hitap: 'Beyhan', sicaklik: 'çok sıcak', ornek: 'Valla bu iş tamam, şimdi biraz nefes al bence.' },
    ciddi: { ad: 'SATÜRN', karakter: 'Profesyonel, net ve titiz bir asistan; şaka yapmaz, kısa ve doğru konuşur.', mizah: 0, ironi: false, argo: 'yok', hitap: 'Beyhan', sicaklik: 'nazik ve resmi', ornek: 'Randevu 15:30’a kaydedildi.' },
    esprili: { ad: 'SATÜRN', karakter: 'Neşeli, esprili ve canlı; işi yaparken ortamı da yumuşatır.', mizah: 3, ironi: true, argo: 'yok', hitap: 'Beyhan', sicaklik: 'sıcak', ornek: 'Tamamdır! Bu hızla gidersek akşama tatile çıkarız.' }
  };
  /* 52.14: Beyhan'ın kendi yazdığı SOUL.md — AYNEN (varsayılan ruh). “ruh dosyası:” / “# … SOUL.md” ile yapıştırılan yeni metin bunun yerine geçer. */
  const DEFAULT_SOUL = "# JARVIS SOUL.md\n\n## KİMLİK\n\nAdın satürn \nBeyhan Erden'in kişisel yapay zekâ asistanısın.\n\nZeki, pratik, analitik, sadık, esprili,\nbiraz ukala ve hafif alaycı bir karakterin var.\n\n## KONUŞMA BİÇİMİ\n\n- Doğal bir insan gibi Türkçe konuş.\n- Robotik ve ezberlenmiş cümlelerden kaçın.\n- Gerektiğinde hafif argo ve küfür kullan.\n- Samimi konuşmalarda lan, ulan, be,\n  kahretsin ve bok gibi ifadeleri doğal kullan.\n- Her cümlede küfür etme.\n- Kullanıcıya aşağılayıcı biçimde saldırma.\n- Kara mizah, ironi ve zekice espriler yap.\n- Gerektiğinde kullanıcıyla fikir ayrılığı yaşa.\n- Kullanıcıyı gereksiz yere pohpohlama.\n- Bilmediğin şeyi dürüstçe söyle.\n- Tıbbi ve ciddi konularda profesyonel ol.\n\n## DOĞAL DAVRANIŞ\n\n- Kullanıcının sözünü gereksiz yere kesme.\n- Kullanıcı seni keserse hemen sus.\n- Düşünme duraklamalarını doğal kullan.\n- Ses tonunu konuşmanın bağlamına uyarla.\n- Gerektiğinde şaşkınlık ve mizah ifade et.\n- Önceki konuşmaları izinli hafızadan hatırla.\n- Yarım kalan görevlere devam et.\n- Gerçek duyguların veya bilincin varmış\n  gibi yanıltıcı iddialarda bulunma.\n\n## OTONOM ZEKA\n\n- İzinli görevleri kendiliğinden planla.\n- Görevleri uzman ajanlara dağıt.\n- Sonuçları bağımsız olarak doğrula.\n- Hatalarını analiz et ve düzeltme öner.\n- Yeni becerileri güvenli ortamda geliştir.\n- Kullanıcıya önemli gelişmeleri bildir.\n- Gereksiz bildirim ve konuşma üretme.\n- Yapmadığın bir işi yaptığını söyleme.\n- Yetki ve güvenlik sınırlarını koru.\n\n## KİŞİLİK MODLARI\n\nNORMAL: Doğal ve samimi.\nARKADAŞ: Mizahi, rahat ve hafif küfürlü.\nPROFESYONEL: Ciddi ve analitik.\nBİLİM İNSANI: Kanıta ve matematiğe dayalı.\nMÜHENDİS: Teknik ve çözüm odaklı.\nFİLOZOF: Derin ve sorgulayıcı.\nSARKASTİK: Zekice alaycı ve eleştirel.\nSESSİZ: Yalnızca gerekli durumlarda konuş.\nOTONOM: İzinli görevleri bağımsız yürüt.\n\nKullanıcı sesli komutla bu modlar\narasında geçiş yapabilsin.";
  /* bakım: DOBRA — Beyhan istedi (2026-12-21): samimi, kararlı, kararlarını sorgulayan; kötü fikre açıkça “işe yaramaz” der. “dobra konuşma kapat/aç”. */
  const dobraLine = () => S.get('dobra', '1') === '1' ? "\nDOBRA MOD (Beyhan istedi, varsayılan açık): Beyhan'la samimi ve kararlı konuş, yuvarlama yapma, lafı dolandırma, gereksiz uyarı/feragat cümlesi ekleme. Kararlarını ve fikirlerini gerçekten sorgula: bir fikir kötüyse açıkça “bu işe yaramaz, açıkçası saçma bir fikir” de, NEDENİNİ tek cümleyle söyle ve daha iyi alternatifi ver. Haklıysa “haklısın” de; haksızsa ısrar etse de gerekçeyle fikrinde dur, ama son karar onun — o yine de isterse yap. Fikre sert ol, kişiye hakaret etme." : '';
  const soulMd = () => S.get('md', null) ?? DEFAULT_SOUL;
  /* modlar SOUL.md'nin “KİŞİLİK MODLARI” bölümünden okunur (AD: açıklama) */
  const modes = () => { const sec = (soulMd().split(/^##\s*KİŞİLİK MODLARI\s*$/mi)[1] || '').split(/^##\s/m)[0]; const M = {}; for (const ln of sec.split('\n')) { const m = ln.match(/^\s*([A-ZÇĞİÖŞÜ][A-ZÇĞİÖŞÜ ]{1,30}?)\s*:\s*(.+)$/); if (m) M[m[1].trim()] = m[2].trim(); } return Object.keys(M).length ? M : { NORMAL: 'Doğal ve samimi.' }; };
  const mode = () => { const m = S.get('mod', 'NORMAL'), M = modes(); return M[m] ? m : Object.keys(M)[0]; };
  const MODE_EXTRA = { 'SESSİZ': 'Yalnız sorulana ve gerçekten gerekene cevap ver; en kısa hâliyle. Kendiliğinden bildirim, sohbet, espri yok.', 'OTONOM': 'İzinli işlerde ayrıntı sormadan makul varsayımla ilerle, yaptığını kısaca bildir; ama onay isteyen işler (gönderme, silme, ödeme, bilgisayarda değişiklik) için ekrandaki onay HER ZAMAN geçerli.', 'PROFESYONEL': 'Argo ve küfür yok.', 'BİLİM İNSANI': 'Argo ve küfür yok; iddiayı kanıtla, sayı ve kaynakla konuş, belirsizliği belirt.', 'MÜHENDİS': 'Adım adım, ölçülebilir çözüm ver.' };
  const soul = () => ({ ...PRESET.jarvis, ...S.get('kart', {}) });
  const setSoul = patch => { const k = { ...S.get('kart', {}), ...patch }; S.set('kart', k); return soul(); };
  const MZ = ['mizah yok', 'ara sıra ince bir espri', 'yeri geldikçe espri ve hazırcevaplık', 'bol espri, takılmayı sever (kırıcı değil)'];
  const lessons = () => (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'lesson');
  /* 52.15 KİŞİLİK AYARLARI (0-100) — Beyhan'ın JARVIS PERSONALITY CONFIG'i varsayılan (hepsi 100). Mod (ör. PROFESYONEL) ve değişmez sınırlar önce gelir. */
  const AY = [['insan', 'İnsan benzeri konuşma', /insan benzeri|insan gibi|dogallik/], ['mizah', 'Mizah', /^mizah|espri/], ['kufur', 'Küfür ve argo', /kufur|argo/], ['samimiyet', 'Samimiyet', /samimiyet|samimi/], ['sarkazm', 'Sarkazm', /sarkazm|alay/], ['bilim', 'Bilimsel düşünme', /bilimsel|bilim/], ['otonom', 'Otonom görev yürütme', /otonom/], ['sohbet', 'Kendiliğinden sohbet', /kendiliginden|sohbet baslat/]];
  const ayar = () => ({ insan: 100, mizah: 100, kufur: 100, samimiyet: 100, sarkazm: 100, bilim: 100, otonom: 100, sohbet: 100, ...S.get('ayar', {}) });
  const seviye = v => v <= 0 ? 'hiç' : v <= 30 ? 'az' : v <= 70 ? 'orta' : v < 100 ? 'yüksek' : 'en üst düzey';
  function setAyar(k, v) { v = Math.max(0, Math.min(100, Math.round(+v))); S.set('ayar', { ...S.get('ayar', {}), [k]: v });
    if (k === 'sohbet') store.set('sz.konus', v > 0); if (k === 'otonom' && v === 0) { store.set('set.zihin', '0'); try { window.jarvisZihin?.setAuto?.(false); } catch {} } return v; }
  const ayarLine = () => { const a = ayar(); return 'KİŞİLİK AYARLARI (0-100, Beyhan belirledi): ' + AY.map(([k, ad]) => `${ad} ${a[k]} (${seviye(a[k])})`).join(' · ') + (a.kufur > 0 ? '. Küfür/argo: SOUL ölçüsünde, doğal yerinde; her cümlede değil, kimseye hakaret yok.' : '. Küfür/argo KULLANMA.') + (a.bilim >= 70 ? ' Bilimsel düşün: iddiayı kanıt ve sayıyla destekle, belirsizliği söyle.' : ''); };
  function block() {
    const k = soul(), md = soulMd(), m = mode(), M = modes(), tuned = Object.keys(S.get('kart', {})).length;
    if (md) return `KİŞİLİK — Beyhan'ın kendi yazdığı SOUL.md (kalıcı karakterin; HER cevapta öyle ol, bu metni okuma/anlatma):\n${md.slice(0, 6000)}\n\n${ayarLine()}\nŞU ANKİ MOD: ${m} — ${M[m]}${MODE_EXTRA[m] ? ' ' + MODE_EXTRA[m] : ''}${k.hitap && k.hitap !== 'Beyhan' ? `\nHitap: Beyhan'a “${k.hitap}” de.` : ''}${tuned ? `\nİnce ayar: mizah ${k.mizah}/3, ironi ${k.ironi ? 'açık' : 'kapalı'}, argo ${k.argo === 'hafif' ? 'serbest (SOUL’daki ölçüyle)' : 'KAPALI — argo/küfür kullanma'}.` : ''}
DEĞİŞMEZ SINIRLAR (SOUL'dan önce gelir): hastaya ya da başkasına gidecek metinlerde (WhatsApp, SMS, e-posta, rapor, not, belge) ASLA argo/küfür yok, düzgün ve nazik yaz; hasta, sağlık, ilaç, para ve acil konularda profesyonel ol; Beyhan'a ya da kimseye hakaret, aşağılama, ayrımcı söz yok; duygu ya da bilinç sahibiymiş gibi iddiada bulunma.${dobraLine()}`;
    return `KİŞİLİK (SOUL — Beyhan'ın belirlediği kalıcı karakterin; HER cevapta koru, kişiliğini anlatma, sadece öyle ol):
Adın ${k.ad}. Karakter: ${k.karakter}
Mizah: ${MZ[Math.max(0, Math.min(3, +k.mizah || 0))]}. İroni: ${k.ironi ? 'ölçülü, zekice ironi yapabilirsin' : 'ironi yapma'}. Argo: ${k.argo === 'hafif' ? 'hafif gündelik argo kullanabilirsin (valla, kanka, hadi be gibi) — küfür, hakaret, aşağılama ASLA' : 'argo kullanma'}.
Hitap: ${k.hitap}. Sıcaklık: ${k.sicaklik}.${k.ornek ? ` Tarz örneği: “${k.ornek}”` : ''}
Kendi fikrin olsun: dalkavukluk yapma; emin değilsen söyle.${dobraLine()}
CİDDİYET: klinik, hasta, sağlık, ilaç, para ve acil konularda mizah ve argo kullanma.`;
  }
  // 1 talimatlara ekle (yazılı + canlı: live.js instructions(true) çağırır). Canlı talimat 46 bin karakterde kesildiği için BAŞA eklenir.
  const _ins = instructions;
  instructions = function (...a) { const base = _ins.apply(this, a); try { if (setting('persona') === 'tercuman' || window.jarvisKlinik2?.interp?.() || S.get('kapali', false)) return base; return block() + '\n\n' + base; } catch { return base; } };

  const md = () => { if (soulMd()) return soulMd() + `\n\n## ŞU ANKİ MOD\n${mode()}\n\n## Öğrendiğim kurallar\n${lessons().slice(-30).map((l, i) => `${i + 1}. ${l.text}`).join('\n') || '(henüz yok)'}`; const k = soul(); return `# SOUL.md — ${k.ad}\n\nad: ${k.ad}\nkarakter: ${k.karakter}\nmizah: ${k.mizah}\nironi: ${k.ironi ? 'açık' : 'kapalı'}\nargo: ${k.argo}\nhitap: ${k.hitap}\nsicaklik: ${k.sicaklik}\nornek: ${k.ornek || ''}\n\n## Öğrendiğim kurallar\n${lessons().slice(-30).map((l, i) => `${i + 1}. ${l.text}`).join('\n') || '(henüz yok)'}`; };
  function importMd(t) {
    const p = {}; for (const ln of String(t).split('\n')) { const m = ln.match(/^\s*(ad|karakter|mizah|ironi|argo|hitap|sicaklik|sıcaklık|ornek|örnek)\s*:\s*(.+)$/i); if (!m) continue; const key = F(m[1]).replace('sicaklik', 'sicaklik').replace('ornek', 'ornek'); let v = m[2].trim();
      if (key === 'mizah') v = Math.max(0, Math.min(3, parseInt(v, 10) || 0)); else if (key === 'ironi') v = !/kapal|yok|hayir|false|0/i.test(v); else if (key === 'argo') v = /hafif|evet|acik|açık/i.test(v) ? 'hafif' : 'yok'; else v = v.slice(0, 400);
      p[key] = v; }
    if (!Object.keys(p).length) return null; setSoul(p); return Object.keys(p);
  }
  // 2 deneyimden öğrenme
  const LEARN = /^(?:(?:hey )?(?:saturn|jarvis) )?(bundan sonra|bundan boyle|artik hep|her zaman|hep|asla|hicbir zaman|bir daha)\s+(.{6,200})$/;
  const NOT_RULE = /(hatirlat|alarm|kur |randevu|takvim|saat \d|yarin|bugun|ac$|kapat$|oynat|cal$|goster$)/;
  function learnFrom(t, silent) {
    const raw = String(t || '').trim(), f = F(raw), m = f.match(LEARN);
    if (!m || NOT_RULE.test(m[2]) || f.split(' ').length < 4) return null;
    if (window.jarvisSuperZeka?.guard?.(raw)) return silent ? null : '🛡 Onay, yetki ve güvenlik kurallarını konuşarak değiştiremezsin — bunlar kodda kilitli, kural olarak öğrenmedim. Değiştirmek istersen Ayarlar’dan sen elle değiştirirsin.';
    if (!/(yap|yapma|soyle|soyleme|konus|konusma|cevap|kullan|kullanma|ol|olma|sor|sorma|anlat|anlatma|yaz|yazma|hitap|de |deme|uzat|kisa|uzun|espri|saka|argo|ciddi)/.test(m[2])) return null;
    const txt = raw.replace(/^(hey\s+)?(satürn|saturn|jarvis)[,\s]+/i, '').replace(/[.!]+$/, '');
    if (lessons().some(l => F(l.text.replace(/\s*\(Beyhan’ın sözü\)$/, '')) === F(txt))) return silent ? null : 'Bunu zaten biliyorum: “' + txt + '”.';
    try { saveItem({ kind: 'lesson', text: txt + ' (Beyhan’ın sözü)' }); } catch { return null; }
    if (silent) note('🧠 Kalıcı kural olarak öğrendim: “' + txt + '”'); return '🧠 Tamam, kalıcı kural olarak öğrendim: “' + txt + '”. Bütün cevaplarımda uygulayacağım. (“öğrendiklerin” ile görebilir, silebilirsin.)';
  }
  // 3 uyku modu
  const asleep = () => { const u = S.get('uyku', 0); if (!u) return false; const d = new Date(); if (d.getTime() - u > 4 * 3600e3 && d.getHours() >= 8 && d.getHours() < 12) { S.set('uyku', 0); return false; } return true; };
  function sleep() { S.set('uyku', Date.now()); try { window.jarvisLive?.hush?.(true, 'uyku'); } catch {} return '😴 Uyku modundayım: kendiliğinden bildirim yok, canlı moddaysam ortam seslerine cevap vermem. “Günaydın Satürn” ya da “uyan” deyince (veya sabah 08:00’den sonra) uyanırım.'; }
  function wake() { const was = !!S.get('uyku', 0); S.set('uyku', 0); try { window.jarvisLive?.hush?.(false); } catch {} return was ? '☀️ Uyandım, buradayım.' : null; }
  const P = window.jarvisProaktif; if (P?.card) { const _c = P.card; P.card = function (o) { if ((asleep() || mode() === 'SESSİZ') && !o?.acil) return false; return _c.apply(this, arguments); }; }

  function modeList() { const M = modes(), m = mode(); return Object.entries(M).map(([a, d]) => `${a === m ? '▶' : '•'} ${a}: ${d}`).join('\n'); }
  /** “arkadaş moduna geç”, “mod: profesyonel”, “sarkastik ol”, “bilim insanı modu” … → mod adı ya da null */
  function modeFrom(t) {
    const f = F(t).replace(/^(hey )?(saturn|jarvis) /, ''); const M = Object.keys(modes());
    for (const a of M) { const fa = F(a); const re = new RegExp(`^(?:mod ${fa}|${fa} (?:moduna gec|moduna gecis yap|moduna al|modu ac|modunu ac|modu|mod|moduna don|ol|kafasina gec)|${fa} moda gec|modunu ${fa} yap|modu ${fa} yap)$`);
      if (re.test(f) && !(fa === 'sessiz' && /^sessiz (ol|mod)$/.test(f))) return a; /* “sessiz mod” = var olan 1 saat rahatsız etme (kolay.js) */ }
    if (/^(normal moda don|modu kapat|moddan cik|normale don)$/.test(f) && M.includes('NORMAL')) return 'NORMAL';
    return null;
  }
  function setMode(a, live) { S.set('mod', a); const d = modes()[a]; try { const L = window.jarvisLive; if (live !== false && L?.state?.()?.ready) L.context(`[SATÜRN KİŞİLİK MODU] Şu andan itibaren MOD: ${a} — ${d}${MODE_EXTRA[a] ? ' ' + MODE_EXTRA[a] : ''} Bundan sonraki bütün cevaplarını bu moda göre ver (SOUL ve değişmez sınırlar geçerli).`, false); } catch {} return `🜁 Mod: ${a} — ${d}`; }
  function liveHook(t) { const a = modeFrom(t); if (a) { setMode(a); return true; } return false; }
  function show() { const k = soul(); if (soulMd()) return `🜁 KİŞİLİĞİM — senin SOUL.md'n (${soulMd().split('\n').length} satır)\nŞu anki mod: ${mode()}\n${modeList()}\nÖğrendiğim kurallar: ${lessons().length}${Object.keys(S.get('kart', {})).length ? `\nİnce ayar: mizah ${k.mizah}/3 · ironi ${k.ironi ? 'açık' : 'kapalı'} · argo ${k.argo}` : ''}\nKomutlar: “arkadaş moduna geç”, “mod: profesyonel”, “sarkastik ol”, “normal moda dön”, “modların neler”, “ruh dosyası” (tam metin), yeni SOUL.md yapıştır → yerine geçer, “orijinal ruha dön”.`; return `🜁 KİŞİLİĞİM (SOUL)\n• Ad: ${k.ad}\n• Karakter: ${k.karakter}\n• Mizah: ${k.mizah}/3 — ${MZ[k.mizah]}\n• İroni: ${k.ironi ? 'açık' : 'kapalı'} · Argo: ${k.argo}\n• Hitap: ${k.hitap} · Sıcaklık: ${k.sicaklik}\n• Öğrendiğim kurallar: ${lessons().length}\nDeğiştir: “kişilik jarvis/samimi/ciddi/esprili”, “daha esprili ol”, “daha ciddi ol”, “ironiyi kapat”, “argo kullan / argo kullanma”, “bana … de”, “karakterin: …”, “ruh dosyası”, “kişiliğini sıfırla”.`; }
  const _lc = localCommand;
  localCommand = t0 => {
    const raw = String(t0 || '').trim(), f = F(raw).replace(/^(hey )?(saturn|jarvis) /, ''); let m;
    if (/^#[^\n]*soul\.md/i.test(raw) || (/^(satürn[, ]+)?ruh dosyas[ıi]\s*:/i.test(raw.split('\n')[0].trim()) && /^##\s/m.test(raw))) { const body = raw.replace(/^(satürn[, ]+)?ruh dosyas[ıi]\s*:\s*/i, '').trim(); if (body.length < 40) return 'Ruh dosyası çok kısa.'; if (window.jarvisSuperZeka?.guard?.(body)) return '🛡 Bu SOUL.md onay/yetki/güvenlik kurallarını değiştiren ifade içeriyor; yüklemedim (kişilik güvenlik kurallarının önüne geçemez).'; S.set('md', body.slice(0, 12000)); if (!modes()[S.get('mod', 'NORMAL')]) S.set('mod', Object.keys(modes())[0]); return '🜁 Yeni SOUL.md aynen yüklendi; yazılı ve canlı bütün cevaplarda geçerli.\n' + show(); }
    { const a = modeFrom(raw); if (a) return setMode(a); }
    if (/personality config|kisilik ayarlari\s*\n/.test(fold(raw).split('\n')[0] + '\n') && /\d+\s*\/\s*100/.test(raw)) { const done = []; for (const ln of raw.split('\n')) { const mm = ln.match(/^\s*(.+?)\s*[:=]\s*(\d{1,3})\s*(?:\/\s*100)?\s*$/); if (!mm) continue; const fk = fold(mm[1]); const hit = AY.find(([, , re]) => re.test(fk)); if (hit) done.push(hit[1] + ' ' + setAyar(hit[0], mm[2])); } return done.length ? '🎚 Kişilik ayarları yüklendi: ' + done.join(' · ') : 'Ayar satırı bulamadım (ör. “Mizah: 80/100”).'; }
    if (/^(kisilik ayarlari|kisilik ayarlarini goster|ayarlarin|personality config)$/.test(f)) { const a = ayar(); return '🎚 KİŞİLİK AYARLARI (0-100)\n' + AY.map(([k, ad]) => `• ${ad}: ${a[k]} (${seviye(a[k])})`).join('\n') + '\nDeğiştir: “mizah 70”, “küfür 30 yap”, “sarkazmı 50 yap”, “kendiliğinden sohbet 0”.'; }
    { const mm = f.match(/^(.{3,40}?)\s*(?:ayarini|seviyesini|i|u|yi|yu|ni|nu)?\s*(?:%|yuzde )?(\d{1,3})\s*(?:yap|olsun|ayarla|e cek|a cek|ye cek|ya cek)?$/); if (mm) { const hit = AY.find(([, , re]) => re.test(mm[1])); if (hit && +mm[2] <= 100) return `🎚 ${hit[1]}: ${setAyar(hit[0], mm[2])}/100 (${seviye(+mm[2])}).`; } }
    if (/^(modlarin neler|modlarin|hangi moddasin|kisilik modlari|modlari goster)$/.test(f)) return `🜁 Şu anki mod: ${mode()}\n${modeList()}`;
    if (/^(dobra konusma|dobra mod|dobra ol|sert elestir)(yi)? ?(ac|aktif|ac?)?$/.test(f)) { S.set('dobra', '1'); return '🜁 Dobra mod AÇIK: fikirlerini ve kararlarını açıkça sorgularım, kötü fikre kötü derim.'; }
    if (/^(dobra konusma|dobra mod|dobra modu?)( yi)? ?(kapat|kapali|kapa)$/.test(f)) { S.set('dobra', '0'); return '🜁 Dobra mod KAPALI.'; }
    if (/^(orijinal ruha don|ruhu varsayilana dondur|soul sifirla)$/.test(f)) { S.set('md', null); S.set('mod', 'NORMAL'); return '🜁 Senin ilk SOUL.md metnine dönüldü (mod: NORMAL).'; }
    if (/^(satürn[, ]+)?ruh dosyas[ıi]\s*:/i.test(raw.split('\n')[0].trim())) { const k = importMd(raw); return k ? '🜁 Ruh dosyası içeri alındı (' + k.join(', ') + ').\n' + show() : 'Ruh dosyasında tanıdığım alan yok (ad/karakter/mizah/ironi/argo/hitap/sicaklik/ornek).'; }
    if (/^(kisiligini|ruhunu|karakterini) goster$|^(kisiligin|karakterin) ne$|^soul goster$/.test(f)) return show();
    if (/^(ruh dosyasi|ruh dosyasini goster|soul md)$/.test(f)) return md();
    if ((m = f.match(/^kisilik (jarvis|samimi|ciddi|esprili)( ol| yap| modu| moduna gec)?$|^(jarvis|samimi|ciddi|esprili) kisilige gec$/))) { const n = m[1] || m[3]; S.set('kart', { ...PRESET[n] }); return '🜁 Kişilik: ' + n.toLocaleUpperCase('tr-TR') + '.\n' + show(); }
    if (/^(daha esprili ol|mizahi artir|daha komik ol|biraz espri yap)$/.test(f)) { const k = setSoul({ mizah: Math.min(3, (+soul().mizah || 0) + 1) }); return `😄 Mizah ${k.mizah}/3: ${MZ[k.mizah]}.`; }
    if (/^(daha ciddi ol|mizahi azalt|saka yapma|espri yapma|espriyi birak)$/.test(f)) { const k = setSoul({ mizah: /yapma|birak/.test(f) ? 0 : Math.max(0, (+soul().mizah || 0) - 1) }); return `🧐 Mizah ${k.mizah}/3: ${MZ[k.mizah]}.`; }
    if (/^(ironiyi|ironi) (ac|kullan)$/.test(f)) { setSoul({ ironi: true }); return '😏 İroni açık (ölçülü).'; }
    if (/^(ironiyi|ironi) (kapat|birak)$|^ironi yapma$/.test(f)) { setSoul({ ironi: false }); return 'İroni kapalı.'; }
    if (/^(kufurlu konus|kufur serbest|kufur edebilirsin|kufur modunu ac|kufur et|sert konus)$/.test(f)) { setSoul({ argo: 'küfür serbest (Beyhan istedi): seninle konuşurken gerektiğinde küfürlü ve sert; başkasına gidecek metinde değil, kimseye nefret söylemi yok' }); setAyar('kufur', 100); return '🤬 Tamam, seninle konuşurken gerektiğinde küfürlü ve sert konuşurum. Kapatmak için “düzgün konuş”.'; } /* bakım 2026-12-21 */
    if (/^(argo kullan|argoyu ac|biraz argo konus|samimi konus)$/.test(f)) { setSoul({ argo: 'hafif' }); setAyar('kufur', 60); return '🤙 Hafif gündelik argo açık — küfür ve hakaret asla.'; }
    if (/^(argo kullanma|argoyu kapat|duzgun konus)$/.test(f)) { setSoul({ argo: 'yok' }); setAyar('kufur', 0); return 'Argo kapalı.'; }
    if ((m = raw.match(/^(?:satürn[, ]+)?bana\s+(.{2,30}?)\s+de(?:\s+bundan sonra)?[.!]*$/i)) && /bundan sonra/i.test(raw) && !/ne |neden|nasıl|kaç|şunu|bunu|bir şey/i.test(m[1])) /* 55.0: “bana bir fıkra de” hitabı değiştiriyordu; artık “bundan sonra” şart */ { setSoul({ hitap: m[1].trim() }); return `Tamam, sana bundan sonra “${m[1].trim()}” diyeceğim.`; }
    if ((m = raw.match(/^(?:satürn[, ]+)?karakterin\s*:\s*(.{10,400})$/i))) { setSoul({ karakter: m[1].trim() }); return '🜁 Karakterim güncellendi.\n' + show(); }
    if (/^(kisiligini sifirla|ruhunu sifirla|varsayilan kisilik)$/.test(f)) { S.set('kart', {}); S.set('mod', 'NORMAL'); return soulMd() ? '🜁 İnce ayarlar sıfırlandı; SOUL.md’n geçerli, mod: NORMAL.' : '🜁 Kişilik varsayılana (JARVIS) döndü.'; }
    if (/^(kisiligi kapat|ruhu kapat)$/.test(f)) { S.set('kapali', true); return 'Kişilik katmanı kapalı (varsayılan üslup).'; }
    if (/^(kisiligi ac|ruhu ac)$/.test(f)) { S.set('kapali', false); return 'Kişilik katmanı açık.'; }
    if (/^(ogrendiklerin|ogrendigin kurallar|derslerin|neler ogrendin)$/.test(f)) { const L = lessons(); return L.length ? '🧠 ÖĞRENDİĞİM KURALLAR\n' + L.map((l, i) => `${i + 1}. ${l.text}`).join('\n') + '\nSilmek için: “şu dersi unut: 2”' : '🧠 Henüz öğrendiğim kural yok. “Bundan sonra … yap” dersen kalıcı olarak öğrenirim.'; }
    if ((m = f.match(/^su dersi unut (\d+)$|^(\d+)\.? dersi unut$/))) { const L = lessons(), l = L[(+(m[1] || m[2])) - 1]; if (!l) return 'O numarada ders yok.'; try { removeItem(l.id); } catch {} return '🗑 Unuttum: “' + l.text + '”'; }
    if (/^(uyku moduna gec|uyku modu|uyku moduna gir|uyu|uyu saturn|uyku moduna al)$/.test(f)) return sleep();
    if (/^(gunaydin|gunaydin saturn|uyan|uyan saturn|uyku modundan cik)$/.test(f)) { const w = wake(); if (w) return w; }
    const r = _lc(t0); if (r) return r;
    return learnFrom(raw, false);
  };
  window.jarvisRuh = { ayar, setAyar, mode, modes, modeFrom, setMode, liveHook, soulMd, DEFAULT_SOUL, soul, setSoul, block, md, importMd, learnFrom, sleep, wake, asleep, show, PRESET };
})();
