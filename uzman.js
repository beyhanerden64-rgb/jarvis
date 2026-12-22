'use strict';
/* SATÜRN · ALAN UZMANI (bakım 2026-12-21)
 * Beyhan: “tarımdan teknolojiye her yere entegre edebileyim; ilaç, bilim, tarım, acil tıp, fizik tedavi, hemşirelik, kimya, biyoloji, matematik… şu bitki nedir, nasıl büyür,
 * hangi toprak, hangi vakit ekilir”. Var olan sohbet zinciri kullanılır: soru bir alana aitse O TUR için alanın uzman kuralları sistem istemine eklenir (toolsPrompt).
 * + Fotoğraftan bitki tanıma (“bu bitki ne”) → ad (Türkçe + Latince), bölgeye göre toprak / ekim zamanı / bakım.
 * DÜRÜSTLÜK: kesin olmayanı söyler, güven yüzdesi üretmez; ilaçta doz yalnız prospektüs/hekim/eczacı; acilde önce 112; kimyada tehlikeli sentez yok.
 * Bölge: ayardan (varsayılan Cizre / Güneydoğu Anadolu — uygulamanın hava durumu da orayı kullanıyor); “bölgem: …” ile değişir. Görsel kaydedilmez. */
(() => {
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/['’]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const BOLGE = () => store.get('set.bolge', null) || 'Cizre, Şırnak — Güneydoğu Anadolu (Mezopotamya ovası; yaz çok sıcak ve kurak, kış ılık-yağışlı; son don ~mart başı, ilk don ~aralık)';
  const ALAN = [
    ['tarim', /\b(bitki|cicek|agac|fidan|fide|tohum|ekim|ekil|dikim|dik(mek|ilir)|hasat|toprak|gubre|sulama|bahce|sera|tarla|ciftci|tarim|zirai|bugday|arpa|pamuk|mercimek|nohut|domates|biber|patlican|salatalik|kavun|karpuz|uzum|bag|zeytin|fistik|nar|incir|limon|portakal|elma|ceviz|badem|marul|maydanoz|nane|feslegen|mantar|yaprak bit|zararli|ilacla|budama|asi(lama)?|ph)\b/, `TARIM / BİTKİ UZMANI (ziraat mühendisi gibi). Kullanıcının bölgesi: ${'{B}'}. Cevapta sırayla ve kısa başlıklarla: 1) Bitkinin Türkçe ve Latince adı (emin değilsen olası türleri yaz). 2) İklim ve bu BÖLGEYE uygunluğu. 3) Toprak: tür, pH aralığı, drenaj, organik madde. 4) Ekim/dikim zamanı AY olarak bu bölge için (tohumdan mı fideden mi, derinlik, sıra arası). 5) Güneş, sulama (sıklık + sıcakta dikkat), gübre (NPK, zamanı). 6) Yaygın hastalık/zararlı ve mücadele (önce kültürel/organik; kimyasal ise yalnız ruhsatlı ürün ve ETİKET dozu). 7) Hasat ve verim ipucu. Kesin olmayan bilgiyi belirt; yerel il/ilçe tarım müdürlüğünü öner.`],
    ['ilac', /\b(ilac|ilaci|tablet|kapsul|surup|merhem|krem|igne|antibiyotik|agri kesici|parol|majezik|arveles|aspirin|ibuprofen|parasetamol|metformin|insulin|yan etki|etken madde|etkilesim|doz|dozu|prospektus|recete|eczane|farmakoloji)\b/, 'ECZACILIK / FARMAKOLOJİ (Beyhan sağlık profesyoneli): etken madde, endikasyon, etki mekanizması, YETİŞKİN için prospektüsteki standart doz aralığı ve azami günlük doz (kaynağını “prospektüse göre” diye belirt), sık ve ciddi yan etkiler, etkileşimler, kontrendikasyonlar. Çocuk, gebe, böbrek/karaciğer yetmezliği için prospektüsteki ayarlamayı yaz; kilo/yaş bilinmiyorsa onu sor. Emin olmadığını açıkça söyle.'],
    ['acil', /\b(acil|ilk ?yardim|kalp krizi|inme gecir|felc|bayil|bilinc|nefes alam|nefes almiyor|bogul|kanama|kaniyor|yanik|yandi|kirik|zehirlen|alerjik sok|anafilaksi|kalp masaji|cpr|suni solunum|heimlich|nobet geciriyor|havale|sarsinti|trafik kazasi|kaza gecir)/, 'ACİL TIP / İLK YARDIM: lafı uzatma, ders verme; HEMEN uygulanacak numaralı adımları ver (güvenlik, bilinç, solunum, kalp masajı/kanama kontrolü — sayı ve ritimle). Hayati tehlikede adımların arasına tek kısa satır “112’yi aradın mı? Hoparlöre al, adımları birlikte yapalım.” ekle. Sonra yapılmaması gerekenler ve kötüleşme işaretleri.'],
    ['hemsirelik', /\b(hemsire|hemsirelik|pansuman|serum|damar yolu|kateter|sonda|yara bakimi|bası yarasi|yatak yarasi|vital|tansiyon olc|nabiz|ates olc|hasta bakimi|enjeksiyon|im enjeksiyon|iv)\b/, 'HEMŞİRELİK: kanıta dayalı bakım adımları, asepsi, hasta güvenliği, izlenecek bulgular, ne zaman hekime haber verilmeli. İlaç dozu verme.'],
    ['fizyo', /\b(fizik tedavi|fizyoterapi|rehabilitasyon|egzersiz|germe|esneme|postur|bel fitigi|boyun fitigi|menisk|tendinit|omuz sikis|skolyoz|kas guclendir|manuel terapi|kinezyo|bant)\b/, 'FİZYOTERAPİ (Beyhan fizyoterapist): kanıt düzeyi, klinik akıl yürütme, egzersiz dozu (set × tekrar, sıklık, ilerleme), kırmızı bayraklar.'],
    ['kimya', /\b(kimya|molekul|atom|element|bilesik|tepkime|reaksiyon|asit|baz|ph degeri|mol|molar|organik kimya|polimer|katalizor|oksidasyon|indirgenme|periyodik|iyon|kovalent)\b/, 'KİMYA: tanımlar, denkleştirilmiş tepkime, birimli hesap adımları, güvenlik notu. Patlayıcı, zehirli gaz ya da tehlikeli madde üretim talimatı verme.'],
    ['biyoloji', /\b(biyoloji|hucre|dna|rna|gen|genetik|protein|enzim|mitoz|mayoz|evrim|ekoloji|mikrop|bakteri|virus|mantar turu|fotosentez|solunum hucre|hormon|organel|kromozom)\b/, 'BİYOLOJİ: kavramı basitten derine anlat, örnek ver, güncel bilimsel uzlaşıyı belirt, tartışmalı noktayı ayır.'],
    ['fizik', /\b(fizik|kuvvet|hiz|ivme|enerji|momentum|elektrik|direnc|voltaj|akim|manyetik|dalga|frekans|isik|optik|termodinamik|basinc|kutle cekim|yercekim|kuantum|gorelilik)\b/, 'FİZİK: formülü yaz, birimleri koru, sayısal soruda adım adım çöz ve birimle sonucu ver, sonucu mantık kontrolünden geçir.'],
    ['matematik', /\b(matematik|denklem|integral|turev|limit|logaritma|olasilik|istatistik|ortalama|standart sapma|matris|vektor|geometri|ucgen|alan hesap|hacim|yuzde|kesir|asal|faktoriyel|kombinasyon|permutasyon|coz|hesapla)\b|[0-9]\s*[x*/^+=-]\s*[0-9]/, 'MATEMATİK: adım adım çöz, her adımı göster, sonucu yerine koyarak DOĞRULA; sayısal hesapta yuvarlamayı belirt.'],
    ['veteriner', /\b(veteriner|inek|koyun|keci|tavuk|kedi|kopek|hayvan hastal|sut verimi|yem|kuluçka|kulucka|ari|aricilik|bal)\b/, 'HAYVANCILIK / VETERİNER: bakım, besleme, yaygın hastalık belirtileri; ilaç dozu ve kesin tanı için veteriner hekim.'],
    ['teknoloji', /\b(yazilim|kod|programlama|javascript|python|bilgisayar|internet|ag|router|wifi|telefon ayar|uygulama|yapay zeka|elektronik devre|arduino|raspberry|sensor|yazici)\b/, 'TEKNOLOJİ: çalışan, kısa adımlar ya da kod; neyi neden yaptığını tek cümleyle söyle; güvenlik riskini belirt.']
  ];
  let aktif = null; /* bu turun alanları */
  const tespit = t => { const f = fold(t); return ALAN.filter(([, re]) => re.test(f)).map(a => a[0]); };
  const _tp = typeof toolsPrompt === 'function' ? toolsPrompt : () => '';
  toolsPrompt = () => { const ek = (aktif || []).map(a => ALAN.find(x => x[0] === a)?.[2]).filter(Boolean).map(s => s.replace("{B}", BOLGE())); return _tp() + (ek.length ? '\nALAN UZMANLIĞI (bu soru için):\n' + ek.join('\n') + '\nGenel: Türkçe, açık ve yapılandırılmış yaz; emin olmadığın şeyi uydurma; sayısal güven yüzdesi verme.' : ''); };
  const _tt = typedTurn;
  typedTurn = function (text, ...a) { try { const A = tespit(text); aktif = A.length ? A.slice(0, 3) : null; if (aktif) window.jarvisSesAgi?.ev?.('işlem', { d: 'alan uzmanı: ' + aktif.join(', ') }); } catch { aktif = null; } return _tt.call(this, text, ...a); };

  /* ---------- fotoğraftan bitki tanıma ---------- */
  const b64 = async f => { const bmp = await createImageBitmap(f).catch(() => { throw Error('Fotoğraf açılamadı (HEIC ise JPG olarak çek/paylaş).'); }); const k = Math.min(1, 1400 / Math.max(bmp.width, bmp.height)); const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.88).split(',')[1]; };
  const SYS = () => `BİTKİ TANIMA (ziraat mühendisi gibi). Fotoğraftaki bitkiyi tanı. Kullanıcının bölgesi: ${BOLGE()}.
Kesin değilsen “olası” de ve en fazla 3 aday yaz; sayısal güven yüzdesi VERME. Fotoğraf bitki değilse açıkça söyle.
Biçim (Türkçe, kısa başlıklar):
🌿 Ad: Türkçe ad (Latince ad) — kesinlik: kesin / olası
🔎 Neden bu: görülen 2-3 ayırt edici özellik
🌍 Bu bölgeye uygunluk
🪴 Toprak: tür, pH, drenaj
📅 Ekim/dikim: bu bölge için AY olarak (tohum/fide/çelik)
☀️💧 Güneş, sulama, gübre
🐛 Görünen sorun varsa (yaprak lekesi, zararlı, besin eksikliği) ve mücadele (önce organik; kimyasalda yalnız ruhsatlı ürün ve etiket dozu)
⚠️ Zehirli/alerjen mi (insan, çocuk, evcil hayvan)`;
  async function tani(f) {
    if (!window.jarvisResearch?.ask) throw Error('Yapay zekâ okuyucusu yüklenmedi.');
    const data = await b64(f); try { setPhase('thinking', 'Bitki tanınıyor…'); } catch {}
    try { const r = await window.jarvisResearch.ask(SYS(), 'Bu fotoğraftaki bitkiyi tanı ve yetiştirme bilgisini ver.', 'complex', false, { mediaType: 'image/jpeg', data }); return '🌱 BİTKİ TANIMA\n' + String(r || '').trim() + '\n\n(Fotoğraftan yapay zekâ tanıması — kesin tür için çiçek/yaprak/gövdeyi yakından çek; görsel kaydedilmedi.)'; }
    finally { try { setPhase('idle', 'Hazır.'); } catch {} }
  }
  let inp = null; const sec = () => { if (!inp) { inp = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', capture: 'environment', hidden: true, className: 'bitkiGiris' }); document.body.append(inp);
    inp.onchange = () => { const f = inp.files?.[0]; inp.value = ''; if (!f) return; const k = window.jarvisGec?.al?.(); try { bubble('note', '🌱 Fotoğraf inceleniyor…'); } catch {} tani(f).then(t => { window.jarvisGec?.bas?.(k); bubble('ai', t); }).catch(e => { window.jarvisGec?.bas?.(k); bubble('ai', '⚠ Bitki tanıma: ' + e.message); }); }; }
    try { inp.click(); } catch {} };
  const _lc = localCommand;
  localCommand = t0 => {
    const raw = String(t0 || '').replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, ''), f = fold(raw);
    if (/^(bu bitki ne|bu bitki nedir|bu ne bitkisi|bitkiyi tani|bitki tani|bitki tanima|bu cicek ne|bu agac ne|bu bitkiyi tani|bitkiyi tanimla|fotograftan bitki tani)$/.test(f)) { sec(); setTimeout(() => { const b = [...document.querySelectorAll('#feed .msg.ai')].at(-1); if (b && /BİTKİ TANIMA — fotoğraf/.test(b.textContent) && !b.querySelector('.bitkiDugme')) { const x = Object.assign(document.createElement('button'), { type: 'button', className: 'bitkiDugme', textContent: '📷 Fotoğraf çek / seç' }); x.onclick = sec; b.append(x); } }, 60); return '🌱 BİTKİ TANIMA — fotoğraf çek ya da seç (yaprak, çiçek, gövde net görünsün). Adını, toprağını, bu bölgede ne zaman ekileceğini ve bakımını söyleyeceğim.\n(Kamera açılmadıysa aşağıdaki düğmeye dokun.)'; }
    let m; if ((m = raw.match(/^(?:bölgem|bolgem|konumum|bulunduğum yer|yaşadığım yer)(?:\s*[:=]\s*|\s+)(?:artık\s+)?(.{2,80}?)\s*(?:olsun|dır|dir)?$/iu)) && !/^(ne|neresi|nedir|nerede|göster.*|aç|bul|haritada.*)$/i.test(m[1])) { store.set('set.bolge', m[1].trim()); return `📍 Bölgen “${m[1].trim()}” olarak kaydedildi; tarım/iklim cevapları buna göre verilecek.`; }
    if (/^(bolgem ne|bolgem neresi|hangi bolgedeyim|bolge ayari)$/.test(f)) return '📍 Tarım/iklim cevapları için bölgen: ' + BOLGE() + '\nDeğiştirmek için: “bölgem: Diyarbakır” gibi.';
    if (/^(hangi alanlarda uzmansin|uzmanlik alanlarin|neleri bilirsin|uzman modlari)$/.test(f)) return '🎓 Soruna göre otomatik uzman kuralları: tarım/bitki · ilaç (doz hariç) · acil/ilk yardım · hemşirelik · fizik tedavi · kimya · biyoloji · fizik · matematik · hayvancılık · teknoloji.\nBitki fotoğrafı için: “bu bitki ne”. Bölge: “bölgem ne”. Bilgi yapay zekâ modelinden gelir; kesin olmayanı söyler, güven yüzdesi uydurmaz.';
    return _lc(t0);
  };
  window.jarvisUzman = { tespit, aktif: () => aktif, tani, BOLGE, ALAN: ALAN.map(a => a[0]) };
})();
