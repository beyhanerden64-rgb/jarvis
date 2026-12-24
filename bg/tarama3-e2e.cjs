// CI (55.1.1): kalan bulgular — yeni sekme başarı tespiti, okuma modu bağlantı kaçışı. SAHTE Gemini.
const fs = require('fs'), path = require('path');
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 260))); };
const K0 = path.join(__dirname, '..');
// window.open(u, '_blank', 'noopener') standarda göre HER ZAMAN null döner → uygulama açılan sekmeyi “açılamadı” sanıyordu
const noop = fs.readdirSync(K0).filter(f => f.endsWith('.js')).flatMap(f => fs.readFileSync(path.join(K0, f), 'utf8').split('\n').map((l, i) => /window\.open\([^)]*['"][^'"]*noopener/.test(l) && /(ok\s*=\s*!!|w\s*=\s*)window\.open/.test(l) ? `${f}:${i + 1}` : '').filter(Boolean));
ok('başarısı ölçülen yeni sekme açılışlarında “noopener” yok (sonuç hep null olur)', !noop.length, noop.join(', '));
// PDF.js (Context7 · pdfjs-dist DocumentInitParameters): gömülü olmayan yazı tipleri ve CMap'li PDF'ler için cMapUrl + standardFontDataUrl verilmeli
{ const md = fs.readFileSync(path.join(K0, 'medya.js'), 'utf8'); const g = (md.match(/getDocument\(\{[^}]*\}/) || [''])[0];
  ok('PDF okuyucu CMap ve standart yazı tipi konumlarını veriyor (bozuk harf yok)', /cMapUrl/.test(g) && /cMapPacked:\s*true/.test(g) && /standardFontDataUrl/.test(g), g.slice(0, 200)); }
(async () => {
  const H = await open({ reply: q => (/HEDEF:/.test(q) ? JSON.stringify({ dusunce: 'deneme', plan: ['bir'], araclar: ['hesap|2+2'], bitti: false }) : 'YZ-CEVABI') });
  const R = await H.p.evaluate(async () => {
    const o = {};
    const h = window.jarvisMedya?.md2html?.('[git](https://a.com/?x=1&y=2)', 'https://a.com/') || '';
    o.md = h;
    // sekme: tarayıcı gibi davran — noopener verilirse null, değilse pencere nesnesi
    window.open = (u, t, f) => (/noopener/.test(String(f || '')) ? null : { opener: 1 });
    const r = window.jarvisYerelCoz('ornekbilinmeyen-site-xyz aç');
    o.ac = String(r?.local ?? '');
    // alarm/hatırlatma silme: kayıtlı (görev olarak saklanan) hatırlatma da gitmeli; genel silmede önce sorulmalı
    const g = new Date(Date.now() + 864e5); const dd = `${g.getFullYear()}-${String(g.getMonth() + 1).padStart(2, '0')}-${String(g.getDate()).padStart(2, '0')}`;
    saveItem({ kind: 'task', text: 'İlaç iç', due: dd + 'T17:00' }); saveItem({ kind: 'task', text: 'Su iç', due: dd + 'T09:30' });
    o.sil1 = String(window.jarvisYerelCoz('saat 17:00 hatırlatmasını sil').local ?? '');
    o.kalan1 = items.filter(i => !i.done && i.due).map(i => i.text);
    o.sil2 = String(window.jarvisYerelCoz('hatırlatmaları sil').local ?? '');
    o.kalan2 = items.filter(i => !i.done && i.due).map(i => i.text);
    // zihin: otonom görev sürerken KULLANICININ kendi araç çağrısı engellenmemeli; görevin kendi çağrısı engellenmeli
    try { const U = window.jarvisUltron, Z = window.jarvisZihin; const orj = U.mission; let bitir; const ic = [];
      U.mission = async (g, op = {}) => { ic.push(await window.jarvisRunTools(['telefona_bildir|test'], { ...(op.ctx || {}) })); await new Promise(r => bitir = r); return 'ok'; };
      const p = Z.execute(Z.MISSIONS[0], 'test'); await new Promise(r => setTimeout(r, 50));
      const kul = await window.jarvisRunTools(['telefona_bildir|kullanıcı'], {}); bitir(); await p.catch(() => {}); U.mission = orj;
      o.zihin = { gorev: String(ic[0]?.text || ''), kul: String(kul?.text || '') }; } catch (e) { o.zihin = { hata: e.message }; }
    // Home Assistant anahtarı cihazda şifreli saklanmalı (kasa), okunurken düz gelmeli
    try { localStorage.setItem('jarvisapp.yetenek.haToken', 'HA-GIZLI-1'); await new Promise(r => setTimeout(r, 400));
      o.ha = { duz: localStorage.getItem('jarvisapp.yetenek.haToken'), kasa: !!window.jarvisKasa?.RE?.test('jarvisapp.yetenek.haToken') }; } catch (e) { o.ha = { hata: e.message }; }
    // ULTRON: araç çağıran gerçek görev adımı çökmeden araç çalıştırmalı (otonomi bağlamı görev döngüsüne taşınır)
    try { const U = window.jarvisUltron, _r = window.jarvisRunTools; const gor = []; window.jarvisRunTools = async (c, x) => { gor.push([c, x || {}]); U.stop?.(); return { text: 'hesap: BAŞARILI — 4' }; };
      const hata = []; const eh = e => hata.push(String(e.reason?.message || e.reason)); addEventListener('unhandledrejection', eh);
      await Promise.race([U.mission('iki artı iki kaç, hesapla', { max: 1, ctx: { zihinAuto: true } }).catch(e => hata.push(e.message)), new Promise(r => setTimeout(r, 6000))]);
      removeEventListener('unhandledrejection', eh); window.jarvisRunTools = _r; U.stop?.();
      o.ultron = { cagri: gor.length, ctx: !!gor[0]?.[1]?.zihinAuto, hata: hata.join(' ; '), M: String(localStorage.getItem('jarvisapp.ultronM') || '').slice(0, 300) }; } catch (e) { o.ultron = { hata: e.message }; }
    return o;
  });
  ok('ULTRON görevi aracı çalıştırır ve otonomi bağlamını taşır', R.ultron.cagri >= 1 && R.ultron.ctx && !/mctx|not defined/.test(R.ultron.hata), JSON.stringify(R.ultron));
  ok('Home Assistant anahtarı kasada (şifreli) ve uygulama düz okuyor', R.ha.kasa && R.ha.duz === 'HA-GIZLI-1', JSON.stringify(R.ha));
  ok('otonom görev kendi gönderimini engeller', /ENGELLENDİ/.test(R.zihin.gorev), JSON.stringify(R.zihin));
  ok('otonom görev sürerken kullanıcının kendi komutu engellenmez', R.zihin.kul !== undefined && !/ENGELLENDİ/.test(R.zihin.kul), JSON.stringify(R.zihin));
  ok('“saat 17:00 hatırlatmasını sil” yalnız o hatırlatmayı kaldırır', /17:00/.test(R.sil1) && !R.kalan1.includes('İlaç iç') && R.kalan1.includes('Su iç'), R.sil1 + ' | ' + R.kalan1);
  ok('“hatırlatmaları sil” kayıtlı olanları sormadan silmez ama söyler', R.kalan2.includes('Su iç') && /Eminsen|düğme/i.test(R.sil2), R.sil2);
  ok('okuma modu bağlantısında & bir kez kaçar (&amp;amp; olmaz)', /href="https:\/\/a\.com\/\?x=1&amp;y=2"/.test(R.md) && !/&amp;amp;/.test(R.md), R.md);
  await H.b.close();
  process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });
