'use strict';
/* SATÜRN 29 — SOHBET EDEN AÇILIŞ + SERBEST ANALİST
 *  1) Açılış: her açılışta klinik yerine sohbet — “Bugün nasılsın?” + her seferinde değişen bir konu
 *     (piyasalar, gündem, ilginç bilgi, hafta/plan, hava, yaratıcı öneri) ve tek dokunuşla seçenekler.
 *     Klinik hatırlatmaları varsayılan KAPALI (Ayarlar → SOHBET & AÇILIŞ’tan açılabilir).
 *  2) Serbest analist: “piyasa analizi yap ve 3 token/hisse öner”, “bana 3 hisse öner”, “tahmin yap”…
 *     Reddetmez, kaçamak konuşmaz: canlı veri + teknik göstergeler + haftalık nicel model + güncel haberlerle
 *     sıralı seçim verir (giriş, hedef, zarar-kes, vade, olasılık, gerekçe). Sonda yalnız tek satır risk notu.
 *     Öneriler kaydedilir; “önerilerim nasıl gitti” ile gerçek sonuç gösterilir.
 */
(() => {
  const DAY = 864e5;
  const guest = () => !!window.jarvisUltra?.guest?.();
  const show = (text, links) => { const n = bubble('ai', text); try { answerTools(n.el, text); } catch {} try { if (links?.length) addLinks(n.el, links); } catch {} return n; };
  const nf = (n, d = 2) => Number(n).toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const px = n => !Number.isFinite(+n) ? '—' : +n >= 1000 ? nf(n, 0) : +n >= 1 ? nf(n, 2) : nf(n, 4);
  const pct = n => (n >= 0 ? '+' : '') + nf(n, 1) + '%';
  const T = (p, ms) => withTimeout(Promise.resolve(p), ms, 'zaman aşımı').catch(() => null);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const clinicOn = () => opt('clinicNudges') === '1';

  /* ================= 1) AÇILIŞ SELAMI ================= */
  const HOW = ['Bugün nasılsın?', 'Nasılsın, keyfin yerinde mi?', 'Bugün kendini nasıl hissediyorsun?', 'Nasıl gidiyor, enerjin nasıl?', 'Bugün nasıl geçiyor?', 'Nasılsın? Seni görmek güzel.'];
  // doğruluğu bilinen, kısa ilginç bilgiler
  const FACTS = [
    'Satürn o kadar hafif ki, dev bir okyanus olsa üzerinde yüzerdi — yoğunluğu sudan az.',
    'Bal bozulmaz; Mısır mezarlarında binlerce yıllık, hâlâ yenebilir bal bulundu.',
    'Ahtapotun üç kalbi ve mavi kanı var.',
    'Venüs’te bir gün, bir yıldan uzundur: kendi etrafında dönmesi Güneş etrafında dönmesinden daha uzun sürer.',
    'Güneş ışığı Dünya’ya yaklaşık 8 dakika 20 saniyede ulaşır; yani gördüğün Güneş 8 dakika önceki hâli.',
    'İnsan beyni yaklaşık 20 watt enerjiyle çalışır — loş bir ampul kadar.',
    'Göbeklitepe, Stonehenge’den yaklaşık 6.000 yıl daha eski.',
    'Eyfel Kulesi yaz sıcağında metal genleştiği için 15 cm’e kadar uzayabilir.',
    'Kelebekler tadı ayaklarındaki algılayıcılarla alır.',
    'Muz hafifçe radyoaktiftir — içerdiği potasyum-40 yüzünden (zararsız düzeyde).',
    'Dünyada kesintisiz eğitim veren en eski üniversite Fas’taki Karaviyyîn’dir (859).',
    'Bir yıldırım, çevresindeki havayı Güneş’in yüzeyinden birkaç kat daha sıcak hâle getirebilir.',
    'Bitcoin’in toplam arzı 21 milyonla sınırlı; son bitcoin’in 2140 civarında üretilmesi bekleniyor.',
    'Ay her yıl Dünya’dan yaklaşık 3,8 cm uzaklaşıyor.',
    'Tek bir bulut yüzlerce ton su taşıyabilir.',
    'Kutup ayılarının kürkü aslında şeffaftır; beyaz görünmesi ışığın saçılmasından.',
    'Mount Everest her yıl birkaç milimetre yükseliyor — Hint levhası hâlâ Asya’ya çarpıyor.'
  ];
  const IDEA = ['İstersen sana 2 dakikalık bir podcast hazırlayayım — konu sen seç.', 'Canın sıkılırsa birlikte mini bir uygulama ya da oyun üretebiliriz.', 'Kafa dağıtmak istersen 3 dakikalık nefes egzersizi yapalım mı?', 'Merak ettiğin bir konu var mı? Zihin haritasını çıkarayım.', 'Bugün yeni bir şey öğrenmek ister misin? Bana bir konu söyle, kısa ve ilginç anlatayım.'];
  const hourTR = () => Number(isoLocal(now()).slice(11, 13));
  const dowTR = () => new Date(Date.now() + 3 * 3600000).getUTCDay();
  async function marketHook() {
    try {
      const L = window.jarvisPicks?.live?.prices || {}, b = L.BTCUSDT;
      if (b?.p && Date.now() - b.t < 600000) return `Piyasalardan bahsedeyim mi? Bitcoin şu an ${px(b.p)} $ (24 saatte ${pct(b.ch)}).`;
      const g = await T(window.jarvisMarkets?.gold?.(), 2500);
      if (g?.gram) return `Piyasalardan bahsedeyim mi? Gram altın ≈ ${nf(g.piyasa?.gram || g.gram, 0)} TL, ons günlük ${pct(g.onsCh || 0)}.`;
    } catch {}
    return 'Piyasalardan bahsedeyim mi? İstersen kısa bir analiz yapıp 3 aday da önerebilirim.';
  }
  function weekHook() {
    const d = dowTR(), h = hourTR();
    if (d === 1 && h < 14) return 'Yeni hafta başladı! Bu hafta özellikle neyi başarmak istiyorsun?';
    if (d === 5) return 'Cuma geldi — hafta sonu için bir planın var mı?';
    if (d === 6 || d === 0) return 'Hafta sonu keyfini çıkarabiliyor musun? Dinlenmek de iş kadar önemli.';
    if (h >= 21) return 'Günün yorgunluğunu atmak için güzel bir film ya da kitap önereyim mi?';
    return 'Bugün kendin için güzel bir şey yapmaya vaktin olacak mı?';
  }
  function wxHook() { const w = ($('wx')?.textContent || '').trim(); return w && !/yükleniyor|—/.test(w) ? `Dışarısı şöyle: ${w}.` : ''; }
  async function greetText() {
    const h = hourTR(), hello = (typeof greeting === 'function' ? greeting() : 'Merhaba') + ' Beyhan!';
    const i = (store.get('greetIdx', 0) + 1) % 6; store.set('greetIdx', i);
    let hook = '';
    if (i === 0 || i === 3) hook = await marketHook();
    else if (i === 1) hook = '💡 Günün ilginç bilgisi: ' + pick(FACTS);
    else if (i === 2) hook = weekHook();
    else if (i === 4) hook = wxHook() || 'Gündemde neler olduğunu kısaca anlatayım mı?';
    else hook = pick(IDEA);
    const mk = window.jarvisMerak?.today?.(); if (mk && store.get('merakTold', '') !== mk.gun && (i === 1 || i === 5 || i === 2)) { hook = `🔭 Bugün kendi merakımla bir şey araştırdım: “${mk.baslik}” (${mk.alan}). Anlatayım mı?`; store.set('merakTold', mk.gun); }
    return { text: `${hello} ${pick(HOW)}\n${hook}`, short: `${hello} ${pick(HOW).replace(/ Seni görmek güzel\./, '')}`, h };
  }
  const CHIPS = [
    ['😊 İyiyim', 'İyiyim, sen nasılsın?'], ['😕 Pek iyi değilim', 'Bugün pek iyi hissetmiyorum.'],
    ['📈 Piyasaları anlat', 'piyasa analizi yap'], ['🎯 3 aday öner', 'piyasa analizi yap ve 3 token ya da hisse öner'],
    ['📰 Gündem', 'Bugün gündemde neler var? Kısaca anlat.'], ['💡 İlginç bir şey anlat', 'Bana bugün ilginç ve şaşırtıcı bir şey anlat.'],
    ['🔭 Ne keşfettin?', 'bugün ne öğrendin'], ['🎧 Podcast', 'günün öne çıkan teknoloji haberleri hakkında podcast yap']
  ];
  async function greet({ speak = true } = {}) {
    if (guest()) return null;
    const G = await greetText();
    const n = bubble('ai', G.text);
    const bar = el('div', { class: 'tool', id: 'greetChips' }, ...CHIPS.map(([lab, q]) => el('button', { type: 'button', onclick: () => { document.getElementById('greetChips')?.remove(); const lc = (() => { try { return localCommand(q); } catch { return null; } })(); if (lc) { bubble('me', q); show(lc); } else think(q).catch(() => {}); } }, lab)));
    n.el.append(bar);
    store.set('lastGreet', Date.now());
    if (speak && !acted && setting('speakOn') === '1' && opt('greetVoice') !== '0' && !answering && !window.jarvisLive?.active?.() && !document.body.classList.contains('live-on')) {
      // sesli sohbet oturumu AÇMADAN kısa okuma: mikrofona basılınca CANLI hemen açılsın (önce okumayı susturmak gerekmesin)
      try { const ss = window.speechSynthesis; if (ss && window.SpeechSynthesisUtterance) { const u = new SpeechSynthesisUtterance(G.short); const v = (typeof bestVoice === 'function' && bestVoice()) || window.jarvisVoiceFor?.('tr'); if (v) u.voice = v; u.lang = 'tr-TR'; ss.cancel(); ss.speak(u); } } catch {}
    }
    try { logOp('açılış selamı', [String(store.get('greetIdx', 0))], 'başarılı'); } catch {}
    return G.text;
  }
  // kullanıcı açılışta hemen dokunduysa (ör. mikrofon/CANLI) selamı sesli okuma — konuşmasıyla çakışmasın
  let acted = false; for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => { acted = true; }, { once: true, capture: true });
  const canGreet = () => !guest() && opt('openGreet') !== '0' && !answering && !document.hidden && !window.jarvisLive?.active?.() && !/[?&](share|k|text|url|brifing)=/.test(location.search) && !document.querySelector('.e26');
  setTimeout(() => { if (!acted && canGreet() && Date.now() - store.get('lastGreet', 0) > 15 * 60000) greet().catch(() => {}); }, 2600); // hemen mikrofona/ekrana dokunduysan araya girme
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenAt = Date.now(); else if (hiddenAt && Date.now() - hiddenAt > 3 * 3600000) setTimeout(() => { if (canGreet()) greet().catch(() => {}); }, 1500); });

  /* ================= 2) SERBEST ANALİST ================= */
  const ASSET = /(?<!\p{L})(?:token|kripto|altcoin|hisse(?![dt])|borsa|bist|nasdaq|s&p|abd borsa|altın|gümüş|döviz|emtia|fon(?:u|a|da|dan|um|un|lar\p{L}*)?(?!\p{L})|yatırım|piyasa|portföy|btc|ethereum)|\p{L}*coin/iu; /* 54.7: kelime başı şart — “hissediyorum/hissettim”, “telefon”, “fonksiyon” yatırım sorusu sanılıyordu; “bitcoin, dogecoin” bileşik adlar ayrıca */
  const WANT = /(öner|tavsiye|seç(?!im sicil)|ne alay[ıi]m|ne alsam|neye yatırım|nereye yatırım|yatırım yapay[ıi]m|yatırım yapsam|hangi(?:\s+\S+){0,3}\s+(?:al|alay[ıi]m|alsam|alınır|almalı|yükselir|yükselecek)|portföy (?:öner|kur|oluştur|yap)|aday|m[ıiuü] alay[ıi]m|alsam m[ıi]|almal[ıi] m[ıi]y[ıi]m|girilir mi|girsem mi)/i;
  const NOT = /(hasta|seans|randevu|egzersiz|sicil|nasıl gitti|nicel|haftada|haftal[ıi]k|haftan[ıi]n|(?:haftanın|haftalık|bu haftaki|bu haftanın)\s+(?:\S+\s+){0,2}(?:seçim|token|coin|kripto|hisse|aday|öneri|sinyal))/i;
  const NUMW = { bir: 1, iki: 2, üç: 3, dört: 4, beş: 5, altı: 6, yedi: 7, sekiz: 8, dokuz: 9, on: 10 };
  const countOf = t => { const m = t.match(/(\d{1,2})\s*(?:tane|adet)?\s*(?:token|coin|kripto|altcoin|hisse|aday|varlık|öneri)/i) || t.match(/(bir|iki|üç|dört|beş|altı|yedi|sekiz|dokuz|on)\s*(?:tane|adet)?\s*(?:token|coin|kripto|altcoin|hisse|aday|varlık|öneri)/i); const n = m ? (NUMW[m[1].toLocaleLowerCase('tr-TR')] || +m[1]) : 3; return Math.max(1, Math.min(10, n || 3)); };
  const kindOf = t => { const c = /(token|coin|kripto|altcoin)/i.test(t), s = /(hisse|borsa|bist|nasdaq|s&p|abd borsa)/i.test(t), g = /(altın|gümüş|emtia)/i.test(t); return c && !s && !g ? 'kripto' : s && !c && !g ? 'hisse' : g && !c && !s ? 'emtia' : 'karma'; };
  const isPicksAsk = t => { t = String(t || ''); return t.length >= 6 && t.length <= 300 && !NOT.test(t) && ((WANT.test(t) && ASSET.test(t)) || /^(bana\s+)?(bir\s+)?(kısa\s+)?piyasa analizi (yap|çıkar|ver)/i.test(t) || /^piyasa(?:ları)? analiz et/i.test(t)); };
  const isForecastAsk = t => /^(bana\s+)?(bir\s+)?(piyasa\s+|haftalık\s+)?tahmin(ler)?\s*(yap|et|ver|de bulun|yapar m[ıi]s[ıi]n|eder misin)?$/i.test(String(t).trim().replace(/[?.!]+$/, '')) || /^piyasalar(da)? (ne olur|ne olacak|nereye gider)/i.test(String(t).trim());

  async function techLine(sym) {
    const k = await T(window.jarvisMarkets?.tech?.(sym), 6000); if (!k) return '';
    const p = [];
    if (k.rsi != null) p.push('RSI ' + nf(k.rsi, 0));
    if (k.s50 && k.last) p.push(`fiyat 50g ort.${k.last >= k.s50 ? ' üstünde' : ' altında'}`);
    if (k.s200 && k.last) p.push(`200g ort.${k.last >= k.s200 ? ' üstünde' : ' altında'}`);
    if (k.cross) p.push(k.cross);
    if (k.volX) p.push(`hacim ort.nın ${nf(k.volX, 1)} katı`);
    return p.join(', ');
  }
  async function gather(kind) {
    const M = window.jarvisMarkets || {}, L = [];
    const [fx, gold, top] = await Promise.all([T(M.fx?.(), 8000), T(M.gold?.(), 8000), kind !== 'hisse' && kind !== 'emtia' ? T(M.cryptoTop?.(80), 15000) : null]);
    if (fx?.USD) L.push(`DÖVİZ: USD/TL ${nf(fx.USD, 2)}${fx.EUR ? ', EUR/TL ' + nf(fx.EUR, 2) : ''}`);
    if (gold?.gram) L.push(`ALTIN: gram ≈ ${nf(gold.piyasa?.gram || gold.gram, 0)} TL, ons ${nf(gold.ons, 0)} $ (24s ${pct(gold.onsCh || 0)})`);
    if (top?.length) {
      const maj = top.filter(c => ['BTC', 'ETH', 'SOL', 'BNB', 'XRP'].includes(c.sym));
      L.push('KRİPTO ANA: ' + maj.map(c => `${c.sym} ${px(c.price)} $ (24s ${pct(c.ch24 || 0)}${c.ch7d != null ? ', 7g ' + pct(c.ch7d) : ''})`).join('; '));
      const pool = top.filter(c => c.rank <= 60 && !/USD|DAI|EUR|WBTC|STETH|WETH|BUSD|FDUSD|TUSD|USDE/i.test(c.sym));
      const mom = [...pool].sort((a, b) => ((b.ch7d ?? b.ch24 ?? 0) - (a.ch7d ?? a.ch24 ?? 0))).slice(0, 8), weak = [...pool].sort((a, b) => ((a.ch7d ?? a.ch24 ?? 0) - (b.ch7d ?? b.ch24 ?? 0))).slice(0, 4);
      L.push('İLK 60 İÇİNDE GÜÇLÜ İVME: ' + mom.map(c => `${c.sym} ${px(c.price)} $ (24s ${pct(c.ch24 || 0)}${c.ch7d != null ? ', 7g ' + pct(c.ch7d) : ''}, hacim ${nf((c.vol || 0) / 1e6, 0)} M$)`).join('; '));
      L.push('ZAYIF/GERİDE KALAN: ' + weak.map(c => `${c.sym} (7g ${pct(c.ch7d ?? c.ch24 ?? 0)})`).join(', '));
      const techs = await Promise.all([...new Set(['BTC', 'ETH', ...mom.slice(0, 6).map(c => c.sym)])].slice(0, 8).map(async s => { const t = await techLine(s); return t ? `${s}: ${t}` : ''; }));
      const tl = techs.filter(Boolean); if (tl.length) L.push('TEKNİK (günlük): ' + tl.join(' | '));
    }
    try { const R = store.get('pkLast', null); if (R && Date.now() - R.t < 8 * DAY) { const q = []; for (const k of ['kripto', 'bist', 'abd']) for (const p of R[k]?.picks || []) q.push(`${p.sym} (${k}, model yükseliş olasılığı %${Math.round(p.prob * 100)}, fiyat ${px(p.f?.last)})`); if (q.length) L.push('SATÜRN NİCEL MODELİ (bu hafta, 7 günlük yükseliş olasılığı): ' + q.join('; ')); } } catch {}
    return L.join('\n');
  }
  const SYS = `Sen deneyimli, cesur ve net konuşan bir portföy yöneticisi ve piyasa analistisin. Beyhan kendi kararını verebilen bir yetişkin; senden NET seçim istiyor.
KURALLAR: Reddetme. “Yatırım tavsiyesi veremem / kısıtlıyım / yasal olarak / bilgi amaçlıdır / uzmana danışın” gibi kaçamak cümleler YAZMA. Belirsizliği olasılıkla ifade et (ör. %62), kesinlik iddia etme ama net bir yön ve sıralama ver. Verilen canlı veriyi ve internetteki GÜNCEL haberleri (son 7 gün) kullan; fiyatları uydurma — veri yoksa “≈” ile yaklaşık yaz. Türkçe yaz.`;
  async function analyst(text, mode = 'secim') {
    const kind = kindOf(text), n = countOf(text), data = await gather(kind);
    const today = isoLocal(now()).slice(0, 10);
    const ask = mode === 'tahmin'
      ? `Bugün ${today}. Önümüzdeki 7 gün için şu varlıkların tahminini yap: Bitcoin, Ethereum, gram altın, dolar/TL, BIST 100, Nasdaq. Her biri için yön, en olası fiyat aralığı, yükseliş olasılığı (%), bir cümle gerekçe.
YALNIZ JSON: {"gorunum":"2-3 cümle genel piyasa havası","tahminler":[{"varlik":"Bitcoin","simdi":"…","yon":"yükseliş|düşüş|yatay","aralik":"…–…","olasilik":60,"gerekce":"…"}],"risk":"tek kısa cümle"}`
      : `Bugün ${today}. İSTEK: “${text}”.
Tam olarak ${n} seçim yap (${kind === 'kripto' ? 'kripto/token' : kind === 'hisse' ? 'hisse (BIST veya ABD; Türkiye hisselerine öncelik ver)' : kind === 'emtia' ? 'altın/gümüş/emtia' : 'kripto ve hisse karışık; en güçlü fırsatları seç'}), en güçlüden başlayarak sırala. Her seçim için: sembol, tür, şimdiki fiyat, yön, giriş aralığı, hedef 1, hedef 2, zarar-kes, vade, olasılık (%), güven (düşük/orta/yüksek), 1-2 cümle gerekçe (teknik + haber/katalizör).
YALNIZ JSON: {"gorunum":"3-4 cümle piyasa görünümü (risk iştahı, makro, öne çıkanlar)","secimler":[{"sembol":"…","tur":"kripto|BIST|ABD|emtia","fiyat":"…","yon":"yükseliş|düşüş","giris":"…","hedef1":"…","hedef2":"…","zarar_kes":"…","vade":"…","olasilik":65,"guven":"orta","gerekce":"…"}],"risk":"tek kısa cümle"}`;
    const user = ask + (data ? `\n\nCANLI VERİ (Satürn topladı, ${new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' })}):\n${data}` : '');
    let r = null;
    try { r = await withTimeout(window.jarvisWebResearch.askWeb(SYS, user, 'complex', true), 120000, 'analiz geç kaldı'); } catch (e) { r = null; }
    if (!r?.text) r = await withTimeout(window.jarvisWebResearch.askWeb(SYS, user, 'quick', false), 90000, 'analiz geç kaldı');
    const j = (() => { const s = String(r.text || ''); try { return JSON.parse(s); } catch {} try { return JSON.parse((s.match(/\{[\s\S]*\}/) || ['{}'])[0]); } catch { return {}; } })();
    return { j, raw: r.text || '', sources: r.sources || [], kind, n, data };
  }
  const num = s => { const m = String(s ?? '').replace(/[^\d.,-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'); const v = parseFloat(m); return Number.isFinite(v) ? v : NaN; };
  function picksText(A) {
    const S = (A.j.secimler || []).filter(x => x?.sembol).slice(0, A.n);
    if (!S.length) return null;
    const medal = ['🥇', '🥈', '🥉'];
    const L = [`📈 SERBEST PİYASA ANALİZİ — ${new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'Europe/Istanbul' })}`];
    if (A.j.gorunum) L.push('GÖRÜNÜM: ' + A.j.gorunum);
    S.forEach((x, i) => {
      L.push(`\n${medal[i] || (i + 1) + '.'} ${String(x.sembol).toUpperCase()}${x.tur ? ' (' + x.tur + ')' : ''} — ${x.fiyat || '—'} · ${/düş/i.test(x.yon || '') ? '↘ düşüş' : '↗ yükseliş'} · olasılık %${Math.round(+x.olasilik || 0) || '—'}${x.guven ? ' · güven ' + x.guven : ''}`);
      L.push(`   Giriş: ${x.giris || '—'} · Hedef: ${x.hedef1 || '—'}${x.hedef2 ? ' / ' + x.hedef2 : ''} · Zarar-kes: ${x.zarar_kes || '—'} · Vade: ${x.vade || '—'}`);
      if (x.gerekce) L.push(`   Neden: ${x.gerekce}`);
    });
    L.push('\n⚠️ ' + (A.j.risk || 'Olasılığa dayalı analizdir; zarar-kes kullan, tek varlığa yüklenme.'));
    return { text: L.join('\n'), S };
  }
  function forecastText(A) {
    const F = (A.j.tahminler || []).filter(x => x?.varlik); if (!F.length) return null;
    const L = ['🔮 7 GÜNLÜK PİYASA TAHMİNİ'];
    if (A.j.gorunum) L.push(A.j.gorunum);
    for (const x of F) L.push(`• ${x.varlik}: ${x.simdi || '—'} → ${/düş/i.test(x.yon || '') ? '↘' : /yatay/i.test(x.yon || '') ? '→' : '↗'} ${x.aralik || '—'} · yükseliş olasılığı %${Math.round(+x.olasilik || 0)} — ${x.gerekce || ''}`);
    L.push('\n⚠️ ' + (A.j.risk || 'Olasılık tahminidir; beklenmedik haberler fiyatı hızla değiştirebilir.'));
    return L.join('\n');
  }
  const hist = () => store.get('freePicks', []);
  function recordPicks(S) {
    const H = hist(), t = Date.now();
    for (const x of S) { const f = num(x.fiyat); if (Number.isFinite(f) && f > 0) H.push({ t, sym: String(x.sembol).toUpperCase().replace(/\s.*$/, '').replace(/USDT$/, ''), tur: x.tur || '', entry: f, h1: num(x.hedef1), sl: num(x.zarar_kes), yon: /düş/i.test(x.yon || '') ? -1 : 1, prob: +x.olasilik || null }); }
    store.set('freePicks', H.slice(-120));
  }
  async function priceOf(p) {
    if (/kripto|token|coin/i.test(p.tur) || !p.tur) { try { const L = window.jarvisPicks?.live?.prices?.[p.sym + 'USDT']; if (L?.p && Date.now() - L.t < 120000) return L.p; const r = await T(fetch('https://data-api.binance.vision/api/v3/ticker/price?symbol=' + p.sym + 'USDT').then(r => r.json()), 8000); if (r?.price) return +r.price; } catch {} }
    try { const sym = /bist/i.test(p.tur) && !/\.IS$/.test(p.sym) ? p.sym + '.IS' : p.sym; const y = await T(window.jarvisPicks?.yahooSeries?.(sym, '5d'), 10000); return y?.price || y?.c?.at(-1) || null; } catch { return null; }
  }
  async function review() {
    const H = hist().filter(x => Date.now() - x.t > 3600000).slice(-15); if (!H.length) return 'Henüz takip edilen önerin yok. “piyasa analizi yap ve 3 token öner” de; öneriler kaydedilir, sonra gerçek sonucu gösteririm.';
    const rows = await Promise.all(H.map(async p => { const c = await priceOf(p); if (!c) return { p, line: `• ${p.sym}: fiyat alınamadı` }; const r = (c / p.entry - 1) * p.yon; const hit = Number.isFinite(p.h1) && (p.yon > 0 ? c >= p.h1 : c <= p.h1), stop = Number.isFinite(p.sl) && (p.yon > 0 ? c <= p.sl : c >= p.sl); return { p, r, line: `• ${p.sym} (${new Date(p.t).toLocaleDateString('tr-TR')}): ${px(p.entry)} → ${px(c)} · ${pct(r * 100)}${hit ? ' · 🎯 hedef 1’e ulaştı' : stop ? ' · 🛑 zarar-kes seviyesinde' : ''}` }; }));
    const ok = rows.filter(x => Number.isFinite(x.r)), win = ok.filter(x => x.r > 0).length;
    return `📊 ÖNERİLERİN GERÇEK SONUCU\n${rows.map(x => x.line).join('\n')}${ok.length ? `\n\nKazandıran: ${win}/${ok.length} · ortalama ${pct(ok.reduce((s, x) => s + x.r, 0) / ok.length * 100)}` : ''}`;
  }
  async function runPicks(text, o = {}) {
    const wait = bubble('ai', '📈 Piyasayı tarıyorum: canlı fiyatlar, teknik göstergeler, Satürn modeli ve son haberler…');
    try {
      setPhase?.('thinking', 'Piyasa analizi…');
      const A = await analyst(text, 'secim'); const P = picksText(A);
      wait.el.remove();
      if (!P) { const t = A.raw ? A.raw.replace(/```json|```/g, '').trim() : 'Analiz şu an üretilemedi; biraz sonra tekrar dene.'; show('📈 ' + t, A.sources.map(s => ({ title: s.title || s.url, url: s.url }))); return t; }
      const n = show(P.text, A.sources.slice(0, 6).map(s => ({ title: s.title || s.url, url: s.url })));
      recordPicks(P.S);
      const bar = el('div', { class: 'tool' });
      for (const x of P.S) { const h = num(x.hedef1), s2 = num(x.zarar_kes), sym = String(x.sembol).toUpperCase().replace(/\s.*$/, ''); if (Number.isFinite(h) && window.jarvisMarkets?.addAlarm) bar.append(el('button', { type: 'button', onclick: e => { try { const up = !/düş/i.test(x.yon || ''); note(window.jarvisMarkets.addAlarm(sym, up ? '>' : '<', h, 'hedef 1')); if (Number.isFinite(s2)) window.jarvisMarkets.addAlarm(sym, up ? '<' : '>', s2, 'zarar-kes'); e.target.disabled = true; e.target.textContent = '✓ ' + sym + ' alarmları'; } catch (er) { note(er.message); } } }, `🔔 ${sym} hedef/stop alarmı`)); }
      bar.append(el('button', { type: 'button', onclick: () => review().then(show) }, '📊 Önceki önerilerim'));
      n.el.append(bar);
      const say = `${P.S.map((x, i) => `${i + 1}. ${String(x.sembol).replace(/\s.*$/, '')}, yüzde ${Math.round(+x.olasilik || 0)}`).join('; ')}.`;
      if (o.voiceTurn || (setting('speakOn') === '1' && store.get('set.readTyped', true))) { try { if (voiceSession.active && o.onDelta) o.onDelta('Seçimlerim: ' + say); else voiceSession.read('Seçimlerim: ' + say); } catch {} } /* 55.1 */
      try { remember?.(text, 'Seçimler: ' + say); } catch {}
      logOp('serbest analiz', [A.kind, String(A.n)], 'başarılı');
      return 'Seçimlerim: ' + say;
    } catch (e) { wait.body.textContent = '📈 Analiz yapılamadı: ' + e.message; return ''; }
    finally { if (!voiceSession.active) setPhase?.('idle', 'Hazır.'); } /* 55.1: konuşurken arayüz “Hazır” görünmesin */
  }
  async function runForecast(text, o = {}) {
    const wait = bubble('ai', '🔮 Tahmin hazırlanıyor: Bitcoin, Ethereum, altın, dolar, BIST, Nasdaq…');
    try {
      setPhase?.('thinking', 'Tahmin…');
      const A = await analyst(text, 'tahmin'), t = forecastText(A) || ('🔮 ' + String(A.raw || 'Tahmin üretilemedi.').replace(/```json|```/g, '').trim());
      wait.el.remove(); show(t, A.sources.slice(0, 6).map(s => ({ title: s.title || s.url, url: s.url })));
      if (o.voiceTurn) { try { const sz = t.replace(/[🔮⚠️•↗↘→]/g, '').slice(0, 600); if (voiceSession.active && o.onDelta) o.onDelta(sz); else voiceSession.read(sz); } catch {} } /* 55.1 */
      return t;
    } catch (e) { wait.body.textContent = '🔮 Tahmin yapılamadı: ' + e.message; return ''; }
    finally { if (!voiceSession.active) setPhase?.('idle', 'Hazır.'); } /* 55.1: konuşurken arayüz “Hazır” görünmesin */
  }
  const _think = think;
  think = async (text0, o = {}) => {
    const t = typeof text0 === 'string' ? text0.trim().replace(/^\s*(?:hey\s+)?(?:jarvis|satürn|saturn)[,\s]+/i, '') : '';
    if (!o.image && t && !guest() && navigator.onLine !== false && (isPicksAsk(t) || isForecastAsk(t))) { bubble('me', t); return isForecastAsk(t) ? runForecast(t, o) : runPicks(t, o); }
    return _think(text0, o);
  };

  /* ================= ayarlar ================= */
  const sel = (id, opts, def, onch) => { const s = el('select', { id }); for (const [v, t] of opts) s.append(new Option(t, v)); s.value = store.get('set.' + id, def); s.onchange = () => { store.set('set.' + id, s.value); onch?.(s.value); }; return s; };
  const box = el('div', { id: 'e29Box' }, el('h3', {}, 'SOHBET & AÇILIŞ'),
    el('div', { class: 'field' }, el('label', { for: 'openGreet' }, 'Açılışta sohbet selamı (nasılsın + değişen konu)'), sel('openGreet', [['1', 'Açık'], ['0', 'Kapalı']], '1')),
    el('div', { class: 'field' }, el('label', { for: 'greetVoice' }, 'Selamı sesli söyle'), sel('greetVoice', [['1', 'Evet'], ['0', 'Hayır']], '1')),
    el('div', { class: 'field' }, el('label', { for: 'clinicNudges' }, 'Klinik hatırlatmaları (stok, gelişmeyen hasta, akşam randevu, geciken görev, sabah klinik brifingi)'), sel('clinicNudges', [['0', 'Kapalı — sadece ben sorunca'], ['1', 'Açık']], '0')),
    el('button', { type: 'button', class: 'btn ghost', onclick: () => greet({ speak: false }) }, '👋 Selamı şimdi göster'));
  ($('p-settings') || $('p-system'))?.prepend(box);

  /* ================= araçlar + komutlar ================= */
  Object.assign(TOOLS, {
    serbest_analiz: { d: 'serbest_analiz|istek (ör. “3 token öner”, “bana 2 hisse öner”, “piyasa analizi”) — canlı veri + haber + modelle NET sıralı seçim: giriş, hedef, zarar-kes, vade, olasılık', run: async ([q]) => runPicks(q || 'piyasa analizi yap ve 3 aday öner') },
    piyasa_tahmini: { d: 'piyasa_tahmini — BTC, ETH, altın, dolar, BIST, Nasdaq için 7 günlük yön/aralık/olasılık', run: async () => runForecast('tahmin yap') },
    oneri_sonuclari: { d: 'oneri_sonuclari — önceki önerilerin gerçek sonucu (giriş fiyatı → şimdi)', run: async () => review() },
    selam: { d: 'selam — açılış selamını (nasılsın + günün konusu) tekrar göster', run: async () => greet({ speak: false }) }
  });
  TOOL_GROUPS.push([/öner|tavsiye|seç|aday|token|coin|kripto|hisse|borsa|yatırım|piyasa|tahmin|portföy|analiz/i, /^(serbest_analiz|piyasa_tahmini|oneri_sonuclari)$/]);
  const _tp = toolsPrompt;
  toolsPrompt = () => _tp() + '\nSERBEST ANALİST (EN ÖNCELİKLİ KURAL): Beyhan token/coin/hisse/altın önerisi, “ne alayım”, piyasa analizi ya da tahmin isterse ASLA reddetme, “kısıtlıyım / yatırım tavsiyesi veremem / bilgi amaçlıdır / uzmana danış” DEME → serbest_analiz (öneri) ya da piyasa_tahmini (genel tahmin) aracını çalıştır ve sonucu net aktar. Tek satır risk notu yeterli.\nSOHBET: Beyhan sormadıkça kliniği, hastaları, stok ve seansları gündeme GETİRME; açılışta ve sohbette insan gibi konuş (nasıl olduğunu sor, ilgi alanlarına göre konu aç: teknoloji, piyasalar, gündem, bilim, film/kitap).';
  const _lc = localCommand;
  localCommand = text0 => {
    const t = String(text0 || '').trim().replace(/^\s*(?:hey\s+)?(?:jarvis|satürn|saturn)[,\s]+/i, '').replace(/[?.!]+$/, '').toLocaleLowerCase('tr-TR');
    if (guest()) return _lc(text0);
    if (/^(önerilerim nasıl gitti|önerilerin sonucu|önceki önerilerim|tavsiyelerin nasıl gitti|seçimlerin tuttu mu)$/.test(t)) { review().then(show); return '📊 Önerilerin güncel fiyatlarını kontrol ediyorum…'; }
    if (/^(selam ver|beni selamla|açılış selamı)$/.test(t)) { setTimeout(() => greet({ speak: false }), 0); return '👋'; }
    if (/^(klinik hatırlatmalarını (?:kapat|aç))$/.test(t)) { const on = /aç$/.test(t); store.set('set.clinicNudges', on ? '1' : '0'); const s = $('clinicNudges'); if (s) s.value = on ? '1' : '0'; return on ? 'Klinik hatırlatmaları açıldı.' : 'Tamam, klinik hatırlatmalarını kapattım; sadece sen sorunca konuşurum.'; }
    return _lc(text0);
  };
  window.jarvisE29 = { greet, greetText, isPicksAsk, isForecastAsk, countOf, kindOf, analyst, picksText, forecastText, runPicks, runForecast, review, recordPicks, gather, FACTS };
})();
