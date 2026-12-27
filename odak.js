'use strict';
/* SATÜRN 51.1 — SES ODAĞI: yalnız konuşana ve yalnız SATÜRN'e söylenene tepki ver.
 * Var olanlar YENİDEN YAZILMADI: uyandırma kelimesi (wake-core), söz kesme yalnız “Jarvis/dur” ile (plus.js), konuşmacı kilidi/ses imzası (elsiz.js),
 * yankı+gürültü bastırma (AudioHub). Burada yalnız açıklar kapatıldı:
 *  1 TAKİP PENCERESİ SÜZGECİ — cevaptan sonraki 10 sn'de “Jarvis” denmeden gelen cümle ancak SATÜRN'e YÖNELİKSE (soru, emir ya da SATÜRN'ün sorusuna cevap) alınır.
 *    TV, radyo, ortamdaki sohbet yok sayılır ve pencereyi UZATMAZ (eskiden her duyulan cümle pencereyi yeniliyordu → TV sonsuza dek cevap alabiliyordu).
 *  2 SÜREKLİ KONUŞMA: oturumun ilk cümlesinden sonrakiler aynı süzgeçten geçer.
 *  3 SES İMZASI (elsiz.js, açıksa): “Jarvis” denmeden gelen cümle imzaya uymazsa SESSİZCE yok sayılır (isimle gelen komutlarda elsiz.js'nin
 *    kendi uyarısı aynen kalır — tekrar yazılmadı).
 *  4 Mikrofon: destekleyen tarayıcıda “voiceIsolation” (cihazın ses izolasyonu) açılır; desteklemiyorsa öyle söylenir.
 * Yok sayılan konuşmanın METNİ saklanmaz (başkalarının sözü); yalnız sayı tutulur. */
(() => {
  const S = { get: (k, d) => store.get('odak.' + k, d ?? null), set: (k, v) => store.set('odak.' + k, v) };
  const on = () => S.get('on', true);
  /* 52.28: Beyhan dışarıdaki seslerden etkilenmeyi kesin olarak istemedi → isim şartı bir kez varsayılan AÇIK yapılır (sonra onun seçimi geçerli) */
  try { if (!store.get('isimSarti.v1', false)) { store.set('isimSarti.v1', true); S.set('isim', true); } } catch {}
  const guest = () => !!window.jarvisUltra?.guest?.();
  const F = s => String(s || '').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/[^\p{L}\p{N}\s?]/gu, ' ').replace(/\s+/g, ' ').trim();
  const NAME = /(^|[\s,;:])(?:hey\s+)?(?:j[ae]rv[ıi][sz]|[cç][ae]rv[ıi][sz]|jarviz|ceyvis|(?:s[aâe]t[uüıi]?r[uüıi]?[nm]|sat\s?[uü]rn|saten|satun)(?:[uüe]|['’]\p{L}{0,4})?(?![\s,]*gezegen))(?=[\s,;:.!?'’]|$)/iu; /* 52.31: “Satürn'e, Satürnü, Saturne, satırın” gibi ekli/yanlış yazımlar da isim sayılır (yoksa isim şartı Beyhan'ı da duymuyordu) */
  const STOP = /^(?:dur|sus|yeter|bekle|tamam tamam|konusmayi bitir|sesli modu kapat|mikrofonu kapat|dinlemeyi durdur)$/;
  const Q_WORD = /(^| )(ne|neden|niye|nasil|kac|kim|kimi|kime|nerede|nereye|nereden|hangi|hangisi|ne zaman|nedir|kimdir|mi|mu|misin|musun|miyim|muyum|midir|mudur|miydi|muydu|mudir)( |$)/;
  const CMD = /(^| )(ac|kapat|soyle|soyler|goster|oku|yap|ara|bul|hatirlat|ekle|gonder|cal|oynat|anlat|hesapla|yaz|kur|baslat|durdur|sil|ver|getir|kaydet|bak|tara|cevir|koy|dinle|tekrarla|degistir|ogret|kontrol et|devam et|acar|kapatir|yapar|soyle bana|lutfen|ayarla|planla|ozetle|listele|not al|not et|hatirla|unut|kaydir|yukselt|azalt|artir|kis|sustur|bitir|iptal et|onayla|gecir|ac bakalim|bakar)( |$)/;
  const POLITE = /(abilir|ebilir|ir|ar|er|ur)\s?(misin|musun|misiniz|musunuz)$|(sene|sana|iniz|unuz)$/;
  const YESNO = /^(evet|hayir|tamam|olur|olmaz|tabii|tabi|aynen|dogru|yanlis|iptal|vazgec|devam|bilmiyorum|emin degilim|sonra|simdi|bugun|yarin|\d+)( |$)/;
  const stat = { yok: 0, kabul: 0, imzaRed: 0, son: 0, sebep: '' };
  const lastAI = () => { try { const b = [...document.querySelectorAll('#feed .msg.ai')].at(-1); return b ? (b.querySelector('span:not(.who)') || b).textContent.trim() : ''; } catch { return ''; } };

  /** SATÜRN'e yöneltilmiş mi? (yalnız “Jarvis” DENMEDEN gelen cümleler için) → { ok, why } */
  function directed(text, prevAI = lastAI(), inConv = false) {
    const f = F(text), n = f ? f.split(' ').length : 0;
    if (!f) return { ok: false, why: 'boş' };
    if (STOP.test(f)) return { ok: true, why: 'durdurma' };
    /* 52.28 İSİM ŞARTI: açıkken “Satürn/Jarvis” denmeyen hiçbir cümle alınmaz (TV/ortam sorusu tahminle geçemez) */
    /* 52.46: isim şartı YALNIZ sohbet dışındadır — SATÜRN cevap verdikten sonraki takip penceresinde ve onun sorusuna/onayına verilen cevapta isim gerekmez
     * (52.28'de takip soruları ve “evet” de reddediliyordu → “duyuyor ama cevap vermiyor”un nedeni buydu). Pencerede de yalnız soru/emir/cevap geçer, düz sohbet geçmez. */
    if (S.get('isim', false) && !inConv && !NAME.test(String(text || ''))) return { ok: false, why: 'isim şartı (Satürn denmedi)' };
    if (n > 16) return { ok: false, why: 'uzun anlatım (TV/sohbet gibi)' };
    if (/\?\s*$/.test(String(prevAI)) && n <= 10) return { ok: true, why: 'SATÜRN’ün sorusuna cevap' };
    if (YESNO.test(f) && n <= 4 && /\?\s*$|onay|emin misin|ister misin/i.test(String(prevAI))) return { ok: true, why: 'onay cevabı' };
    if (/\?$/.test(f) || Q_WORD.test(f)) return { ok: true, why: 'soru' };
    if (CMD.test(f) || POLITE.test(f)) return { ok: true, why: 'emir/rica' };
    if (/^(peki|bir de|ayrica|ya |simdi|bunu|onu|sonra)/.test(f) && n <= 8) return { ok: true, why: 'devam isteği' };
    return { ok: false, why: 'SATÜRN’e yönelik değil' };
  }
  /** ses imzası: kayıtlıysa ve mikrofon halkası açıksa eşleşmeli; ölçülemiyorsa engellemez (uydurma red yok) */
  function voiceOk() { const E = window.jarvisElsiz; if (!E?.speakerCheck || !store.get('elsiz.kilit', false)) return { ok: true, olculdu: false }; const c = E.speakerCheck(); if (!c) return { ok: true, olculdu: false }; return { ok: c.ok, olculdu: true, sim: c.sim }; }
  function judge(text) {
    const d = directed(text); if (!d.ok) return d;
    const v = voiceOk(); if (!v.ok) { stat.imzaRed++; return { ok: false, why: `ses imzana uymadı (%${Math.round(v.sim * 100)})` }; }
    return d;
  }
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const ignore = (why, text) => { try { if (text) window.jarvisKulak?.(text, 'klasik'); } catch {} stat.yok++; stat.son = Date.now(); stat.sebep = why; S.set('yok', (S.get('yok', 0) || 0) + 1); };

  /* 1 takip penceresi */
  try {
    const G = wake.gate, _acc = G.accept.bind(G);
    G.accept = input => {
      input = window.jarvisAd?.(input) ?? input; /* “Ayşe, …” de uyandırır */
      const text = String(input || '').trim();
      if (text && !NAME.test(text) && G.clock() >= G.awakeUntil) { try { window.jarvisKulak?.(text, 'klasik'); } catch {} }
      if (!on() || guest() || !text || NAME.test(text) || G.clock() >= G.awakeUntil) return _acc(input);
      const j = judge(text);
      if (!j.ok) { ignore(j.why, text); return null; } // pencereyi UZATMA
      stat.kabul++; return _acc(input);
    };
  } catch (e) { console.warn('odak: takip penceresi bağlanamadı', e); }

  /* 2 sürekli konuşma: oturumun İLK cümlesi (uyandırma/mikrofon dokunuşu sonrası) serbest; sonrakiler süzülür */
  let turnN = 0;
  try {
    const _start = voiceSession.start.bind(voiceSession); voiceSession.start = (...a) => { turnN = 0; return _start(...a); };
    const _on = voiceSession.onText;
    voiceSession.onText = async (text, onDelta) => {
      turnN++;
      if (on() && !guest() && turnN > 1 && !NAME.test(text)) { const j = judge(text); if (!j.ok) { ignore(j.why, text); voiceSession.stop('Dinliyorum. “Jarvis” diye seslen.'); return null; } stat.kabul++; }
      return _on(text, onDelta);
    };
  } catch (e) { console.warn('odak: sürekli konuşma bağlanamadı', e); }

  /* 4 mikrofon: cihazın ses izolasyonu */
  const isoSupported = () => !!navigator.mediaDevices?.getSupportedConstraints?.().voiceIsolation;
  try {
    const H = window.AudioHub, gum = navigator.mediaDevices?.getUserMedia?.bind(navigator.mediaDevices);
    if (H && gum && !navigator.mediaDevices.__odak) {
      navigator.mediaDevices.__odak = true;
      navigator.mediaDevices.getUserMedia = c => { if (on() && c && c.audio && isoSupported()) c = { ...c, audio: { ...(typeof c.audio === 'object' ? c.audio : {}), voiceIsolation: true } }; return gum(c); };
    }
  } catch {}
  const isoActive = () => { try { const t = window.AudioHub?.stream?.getAudioTracks?.()[0]; const s = t?.getSettings?.() || {}; return t ? (s.voiceIsolation === true ? 'açık (cihaz onayladı)' : isoSupported() ? 'istendi, cihaz uygulamadı' : 'bu tarayıcı desteklemiyor') : isoSupported() ? 'mikrofon açılınca istenecek' : 'bu tarayıcı desteklemiyor'; } catch { return 'ölçülemedi'; } };

  function status() {
    const kilit = store.get('elsiz.kilit', false), hasP = !!store.get('elsiz.sesImza', null);
    return `🎯 SES ODAĞI — ${on() ? 'AÇIK' : 'kapalı'} · İSİM ŞARTI ${S.get('isim', false) ? 'AÇIK (yalnız “Satürn …” cümleleri)' : 'kapalı'}
• “Jarvis/Satürn” denmeden gelen cümle: ${on() ? 'yalnız soru, emir ya da SATÜRN’ün sorusuna cevapsa alınır; TV/sohbet yok sayılır ve dinleme penceresini uzatmaz' : 'cevaptan sonraki 10 sn içinde her cümle alınır'}
• Sürekli konuşma modu: ${on() ? 'aynı süzgeçten geçer' : 'her cümleyi alır'}
• Konuşmacı kilidi (ses imzası): ${kilit ? 'AÇIK — yalnız senin sesin' : hasP ? 'imza var, kilit kapalı → “sadece benim sesimi dinle”' : 'ses imzası yok → “sesimi öğren” (3 kez kısa konuş, cihazda kalır)'}
• Mikrofon ses izolasyonu: ${isoActive()} · yankı ve gürültü bastırma: açık
• Söz kesme: yalnız “Jarvis” ya da “dur/sus” ile (gürültü SATÜRN’ü susturmaz)
• Bu oturumda yok sayılan: ${stat.yok}${stat.yok ? ` (son sebep: ${stat.sebep})` : ''} · kabul edilen takip: ${stat.kabul} · toplam yok sayılan: ${S.get('yok', 0)}
Sınır: tarayıcıda sesleri birbirinden AYIRAN gerçek zamanlı model yok; odak, cümleyi kimin söylediğine (imza) ve kime söylendiğine (içerik) bakarak SÜZER. Yok sayılan konuşmaların metni saklanmaz.`;
  }

  async function selfTest() { const isim0 = S.get('isim', false); S.set('isim', false); /* öz-test cümle sınıflandırmasını ölçer; isim şartı ayrıca (aşağıda) sınanır */
    try { const r = await selfTest0(); S.set('isim', true); const t1 = directed('bugün hava çok güzel değil mi').ok === false, t2 = directed('dur').ok === true, t3 = directed('peki yarın hava nasıl', 'Saat on iki.', true).ok === true && directed('evet', 'Dosyayı sileyim mi?', true).ok === true; S.set('isim', isim0);
      const okN = r.ok + (t1 ? 1 : 0) + (t2 ? 1 : 0) + (t3 ? 1 : 0), n = r.n + 3; return { ...r, ok: okN, n, text: r.text.replace(/TESTİ \d+\/\d+/, `TESTİ ${okN}/${n}`) + `\n${t1 ? '✓' : '✗'} isim şartı: isimsiz soru reddedildi\n${t2 ? '✓' : '✗'} isim şartında “dur” yine çalışır\n${t3 ? '✓' : '✗'} isim şartında sohbet devamı ve “evet” isimsiz alınır (şu an isim şartı ${isim0 ? 'AÇIK' : 'kapalı'})` }; }
    finally { S.set('isim', isim0); } }
  async function selfTest0() {
    const R = []; const T = (ad, ok, k = '') => R.push({ ad, ok: !!ok, k });
    const cases = [
      ['peki yarın hava nasıl', '', true], ['ışığı kapat', '', true], ['müziği aç', '', true], ['bana bir hatırlatma kurar mısın', '', true], ['saat kaç', '', true], ['dur', '', true],
      ['akşam yemeğinde ne yesek diye düşünüyordum ama sonra annem aradı ve konuşmaya başladık uzun uzun dertleştik işte öyle bir gün', '', false],
      ['ve şimdi hava durumu sunucumuz ile birlikte yarının tahminlerine geçiyoruz', '', false], ['haha çok komik ya', '', false], ['Ahmet geldi', '', false],
      ['yarın sabah', 'Hatırlatmayı ne zaman kurayım?', true], ['evet', 'Bu dosyayı sileyim mi?', true], ['evet', 'Hava bugün güneşli.', false]
    ];
    let good = 0; for (const [t, p, want] of cases) { const r = directed(t, p); if (r.ok === want) good++; else T(`“${t}” → beklenen ${want ? 'kabul' : 'red'}`, false, r.why); }
    T(`yönelik konuşma ayırt etme ${good}/${cases.length}`, good === cases.length);
    // geçit bütünlüğü: pencere açıkken TV cümlesi pencereyi uzatmamalı
    const G = new JarvisWakeGate({ windowMs: 10000 }); let now = 1e6; G.clock = () => now; const acc = G.accept.bind(G);
    G.accept = input => { const text = String(input || '').trim(); if (!text || NAME.test(text) || G.clock() >= G.awakeUntil) return acc(input); return directed(text, lastAI(), true).ok ? acc(input) : null; };
    G.accept('Jarvis saat kaç'); now += 6000; const tv = G.accept('ve şimdi reklamlar sonrasında maçın ikinci yarısıyla devam ediyoruz sevgili seyirciler'); now += 5000; const late = G.accept('ışığı kapat');
    T('TV cümlesi yok sayıldı ve pencereyi uzatmadı', tv === null && late === null, `tv=${tv} · 11 sn sonra komut=${late}`);
    now = 2e6; G.accept('Jarvis'); now += 3000; T('pencere içinde gerçek takip sorusu alındı', G.accept('peki yarın hava nasıl') === 'peki yarın hava nasıl');
    T('takip penceresi + sürekli konuşma bağlı', typeof wake?.gate?.accept === 'function' && /judge/.test(String(wake.gate.accept)) && /turnN/.test(String(voiceSession.onText)));
    const ok = R.filter(x => x.ok).length;
    return { R, ok, n: R.length, text: `🎯 SES ODAĞI TESTİ ${ok}/${R.length}\n` + R.map(x => `${x.ok ? '✓' : '✗'} ${x.ad}${x.k ? ' — ' + x.k : ''}`).join('\n') };
  }

  const HELP = `🎯 SES ODAĞI KOMUTLARI
“ses odağı aç” / “ses odağı kapat” · “ses odağı durumu” · “ses odağı testi” · “dışarıdaki seslere tepki verme”
Ses imzası (var olan): “sesimi öğren” → “sadece benim sesimi dinle” / “konuşmacı kilidini kapat”`;
  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const f = F(t0).replace(/^(jarvis|saturn)\s+/, '').replace(/\?/g, '').trim();
    if (/^(ses odagi komutlari|ses odagi yardim)$/.test(f)) return HELP;
    if (/^(ses odagi(ni)? ac|sadece konusana odaklan|disaridaki seslere tepki verme|disaridan gelen seslere tepki verme|ortam seslerini yok say)$/.test(f)) { S.set('on', true); return '🎯 Ses odağı açık: “Jarvis” denmeden gelen cümleye yalnız soru/emirse ya da benim soruma cevapsa tepki veririm; TV ve ortam konuşmasını yok sayarım.' + (store.get('elsiz.kilit', false) ? ' Konuşmacı kilidi de açık.' : ' Yalnız senin sesine kilitlemek için: “sesimi öğren”, sonra “sadece benim sesimi dinle”.'); }
    if (/^(ses odagi(ni)? kapat|ortam seslerini dinle)$/.test(f)) { S.set('on', false); return 'Ses odağı kapalı: cevaptan sonraki 10 sn içinde her cümleyi alırım.'; }
    if (/^(isim sarti(ni)? ac|sadece ismimle|yalniz ismimle|ismimi duymadan cevap verme|isimsiz cevap verme)$/.test(f)) { S.set('isim', true); return '🔒 İsim şartı AÇIK: yalnız “Satürn …” (ya da “Jarvis …”) diye başlayan cümlelere cevap veririm — CANLI dahil. TV ve ortam sesleri tahminle geçemez. “Dur / sus” her zaman çalışır. Kapatmak için “isim şartını kaldır”.'; }
    if (/^(isim sarti(ni)? (kaldir|kapat)|isimsiz de dinle)$/.test(f)) { S.set('isim', false); return '🔓 İsim şartı kapalı: cevaptan sonra ve CANLI sohbette, SATÜRN\'e yönelik görünen cümleler isimsiz de alınır.'; }
    if (/^(ses odagi durumu|ses odagi)$/.test(f)) return status();
    if (/^(ses odagi testi)$/.test(f)) return later(async () => (await selfTest()).text, '🧪 Sınanıyor…');
    return _lc(t0);
  };
  window.jarvisOdak = { directed, judge, status, selfTest, stat, on };
})();
