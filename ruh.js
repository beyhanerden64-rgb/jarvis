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
  const soul = () => ({ ...PRESET.jarvis, ...S.get('kart', {}) });
  const setSoul = patch => { const k = { ...S.get('kart', {}), ...patch }; S.set('kart', k); return soul(); };
  const MZ = ['mizah yok', 'ara sıra ince bir espri', 'yeri geldikçe espri ve hazırcevaplık', 'bol espri, takılmayı sever (kırıcı değil)'];
  const lessons = () => (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'lesson');
  function block() {
    const k = soul();
    return `KİŞİLİK (SOUL — Beyhan'ın belirlediği kalıcı karakterin; HER cevapta koru, kişiliğini anlatma, sadece öyle ol):
Adın ${k.ad}. Karakter: ${k.karakter}
Mizah: ${MZ[Math.max(0, Math.min(3, +k.mizah || 0))]}. İroni: ${k.ironi ? 'ölçülü, zekice ironi yapabilirsin' : 'ironi yapma'}. Argo: ${k.argo === 'hafif' ? 'hafif gündelik argo kullanabilirsin (valla, kanka, hadi be gibi) — küfür, hakaret, aşağılama ASLA' : 'argo kullanma'}.
Hitap: ${k.hitap}. Sıcaklık: ${k.sicaklik}.${k.ornek ? ` Tarz örneği: “${k.ornek}”` : ''}
Kendi fikrin olsun: katılmadığında nazikçe söyle, dalkavukluk yapma; emin değilsen söyle.
CİDDİYET: klinik, hasta, sağlık, ilaç, para ve acil konularda mizah ve argo kullanma.`;
  }
  // 1 talimatlara ekle (yazılı + canlı: live.js instructions(true) çağırır). Canlı talimat 46 bin karakterde kesildiği için BAŞA eklenir.
  const _ins = instructions;
  instructions = function (...a) { const base = _ins.apply(this, a); try { if (setting('persona') === 'tercuman' || window.jarvisKlinik2?.interp?.() || S.get('kapali', false)) return base; return block() + '\n\n' + base; } catch { return base; } };

  const md = () => { const k = soul(); return `# SOUL.md — ${k.ad}\n\nad: ${k.ad}\nkarakter: ${k.karakter}\nmizah: ${k.mizah}\nironi: ${k.ironi ? 'açık' : 'kapalı'}\nargo: ${k.argo}\nhitap: ${k.hitap}\nsicaklik: ${k.sicaklik}\nornek: ${k.ornek || ''}\n\n## Öğrendiğim kurallar\n${lessons().slice(-30).map((l, i) => `${i + 1}. ${l.text}`).join('\n') || '(henüz yok)'}`; };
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
  const P = window.jarvisProaktif; if (P?.card) { const _c = P.card; P.card = function (o) { if (asleep() && !o?.acil) return false; return _c.apply(this, arguments); }; }

  function show() { const k = soul(); return `🜁 KİŞİLİĞİM (SOUL)\n• Ad: ${k.ad}\n• Karakter: ${k.karakter}\n• Mizah: ${k.mizah}/3 — ${MZ[k.mizah]}\n• İroni: ${k.ironi ? 'açık' : 'kapalı'} · Argo: ${k.argo}\n• Hitap: ${k.hitap} · Sıcaklık: ${k.sicaklik}\n• Öğrendiğim kurallar: ${lessons().length}\nDeğiştir: “kişilik jarvis/samimi/ciddi/esprili”, “daha esprili ol”, “daha ciddi ol”, “ironiyi kapat”, “argo kullan / argo kullanma”, “bana … de”, “karakterin: …”, “ruh dosyası”, “kişiliğini sıfırla”.`; }
  const _lc = localCommand;
  localCommand = t0 => {
    const raw = String(t0 || '').trim(), f = F(raw).replace(/^(hey )?(saturn|jarvis) /, ''); let m;
    if (/^(satürn[, ]+)?ruh dosyas[ıi]\s*:/i.test(raw.split('\n')[0].trim()) || /^#\s*soul\.md/i.test(raw)) { const k = importMd(raw); return k ? '🜁 Ruh dosyası içeri alındı (' + k.join(', ') + ').\n' + show() : 'Ruh dosyasında tanıdığım alan yok (ad/karakter/mizah/ironi/argo/hitap/sicaklik/ornek).'; }
    if (/^(kisiligini|ruhunu|karakterini) goster$|^(kisiligin|karakterin) ne$|^soul goster$/.test(f)) return show();
    if (/^(ruh dosyasi|ruh dosyasini goster|soul md)$/.test(f)) return md();
    if ((m = f.match(/^kisilik (jarvis|samimi|ciddi|esprili)( ol| yap| modu| moduna gec)?$|^(jarvis|samimi|ciddi|esprili) kisilige gec$/))) { const n = m[1] || m[3]; S.set('kart', { ...PRESET[n] }); return '🜁 Kişilik: ' + n.toLocaleUpperCase('tr-TR') + '.\n' + show(); }
    if (/^(daha esprili ol|mizahi artir|daha komik ol|biraz espri yap)$/.test(f)) { const k = setSoul({ mizah: Math.min(3, (+soul().mizah || 0) + 1) }); return `😄 Mizah ${k.mizah}/3: ${MZ[k.mizah]}.`; }
    if (/^(daha ciddi ol|mizahi azalt|saka yapma|espri yapma|espriyi birak)$/.test(f)) { const k = setSoul({ mizah: /yapma|birak/.test(f) ? 0 : Math.max(0, (+soul().mizah || 0) - 1) }); return `🧐 Mizah ${k.mizah}/3: ${MZ[k.mizah]}.`; }
    if (/^(ironiyi|ironi) (ac|kullan)$/.test(f)) { setSoul({ ironi: true }); return '😏 İroni açık (ölçülü).'; }
    if (/^(ironiyi|ironi) (kapat|birak)$|^ironi yapma$/.test(f)) { setSoul({ ironi: false }); return 'İroni kapalı.'; }
    if (/^(argo kullan|argoyu ac|biraz argo konus|samimi konus)$/.test(f)) { setSoul({ argo: 'hafif' }); return '🤙 Hafif gündelik argo açık — küfür ve hakaret asla.'; }
    if (/^(argo kullanma|argoyu kapat|duzgun konus)$/.test(f)) { setSoul({ argo: 'yok' }); return 'Argo kapalı.'; }
    if ((m = raw.match(/^(?:satürn[, ]+)?bana\s+(.{2,30}?)\s+de(?:\s+bundan sonra)?[.!]*$/i)) && !/ne |neden|nasıl|kaç|şunu|bunu|bir şey/i.test(m[1])) { setSoul({ hitap: m[1].trim() }); return `Tamam, sana bundan sonra “${m[1].trim()}” diyeceğim.`; }
    if ((m = raw.match(/^(?:satürn[, ]+)?karakterin\s*:\s*(.{10,400})$/i))) { setSoul({ karakter: m[1].trim() }); return '🜁 Karakterim güncellendi.\n' + show(); }
    if (/^(kisiligini sifirla|ruhunu sifirla|varsayilan kisilik)$/.test(f)) { S.set('kart', {}); return '🜁 Kişilik varsayılana (JARVIS) döndü.'; }
    if (/^(kisiligi kapat|ruhu kapat)$/.test(f)) { S.set('kapali', true); return 'Kişilik katmanı kapalı (varsayılan üslup).'; }
    if (/^(kisiligi ac|ruhu ac)$/.test(f)) { S.set('kapali', false); return 'Kişilik katmanı açık.'; }
    if (/^(ogrendiklerin|ogrendigin kurallar|derslerin|neler ogrendin)$/.test(f)) { const L = lessons(); return L.length ? '🧠 ÖĞRENDİĞİM KURALLAR\n' + L.map((l, i) => `${i + 1}. ${l.text}`).join('\n') + '\nSilmek için: “şu dersi unut: 2”' : '🧠 Henüz öğrendiğim kural yok. “Bundan sonra … yap” dersen kalıcı olarak öğrenirim.'; }
    if ((m = f.match(/^su dersi unut (\d+)$|^(\d+)\.? dersi unut$/))) { const L = lessons(), l = L[(+(m[1] || m[2])) - 1]; if (!l) return 'O numarada ders yok.'; try { removeItem(l.id); } catch {} return '🗑 Unuttum: “' + l.text + '”'; }
    if (/^(uyku moduna gec|uyku modu|uyku moduna gir|uyu|uyu saturn|uyku moduna al)$/.test(f)) return sleep();
    if (/^(gunaydin|gunaydin saturn|uyan|uyan saturn|uyku modundan cik)$/.test(f)) { const w = wake(); if (w) return w; }
    const r = _lc(t0); if (r) return r;
    return learnFrom(raw, false);
  };
  window.jarvisRuh = { soul, setSoul, block, md, importMd, learnFrom, sleep, wake, asleep, show, PRESET };
})();
