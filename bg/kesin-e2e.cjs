// KESİN EMİR: yapay zekâ bilerek “erişimim yok / yetkim yok” diyecek şekilde taklit edilir; komutlar yine de çalışmalı (taklit; gerçek cihaz kanıtı değildir).
const { open } = require('./ortak.cjs');
(async () => {
  const H = await open({ reply: () => 'Üzgünüm, buna erişimim yok ve yetkim bulunmuyor.', setup: async ctx => { await ctx.addInitScript(() => { window.__opens = []; window.open = u => { window.__opens.push(String(u)); return {}; }; }); } });
  const p = H.p; let bad = 0;
  const say = async (t, w = 2200) => { const n = await p.evaluate(() => document.querySelectorAll('#feed .msg.ai').length); await p.evaluate(t => typedTurn(t, false), t); await p.waitForTimeout(w); return p.evaluate(n => [...document.querySelectorAll('#feed .msg.ai')].slice(n).map(b => b.innerText).join(' || '), n); };
  await say('merhaba', 1500);
  const T = [['matematikte şu hesabı yap 234*17', /= 3978/], ['şu hesabı yap 15*24+3', /= 363/], ['2x+3=11 çöz', /x = 4/], ['şu denklemi çöz x^2-5x+6=0', /x = 2 · x = 3/], ['5 faktöriyel', /= 120/], ['sin 30 kaç', /= 0,5/], ['x kare nin türevi', /f'\(x\) = 2x/], ['12 çarpı 12 artı 6 kaç eder', /= 150/], ['film aç', /Hangi film|film/i], ['hesap makinesi aç', /Hesap makinesi açıldı/], ['tarkan şımarık aç', /Reddi bıraktım: “tarkan şımarık”/], ['son cevabı ön ekrana yansıt', /Son cevap ön ekranda/], ['bütün modüllerini ekrana yansıt', /Modüller ön ekranda/], ['anatomiyi ön ekrana yansıt', /anatomi/i], ['dünya haritasını ön ekrana yansıt', /Küresel görüş/], ['kripto panelini ekrana getir', /Kripto Radar/], ['sahibinden sitesine gir', /sahibinden\.com/], ['cizre belediyesi sitesine gir', /aradım ve ilk sonuca/], ['asdfgh ekrana yansıt', /Eksik olan/]];
  const WK = require('./ortak.cjs').BR === 'webkit';
  for (const [t, re] of T) { if (WK && /Reddi bıraktım/.test(String(re))) { console.log('ATLANDI (WebKit: sahte yapay zekâ reddi yakalanamıyor — düzenek sınırı): ' + t); continue; } const r = await say(t); const ok = re.test(r) && !(/erişimim yok/.test(r) && !/Reddi bıraktım/.test(r)); if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${t} → ${r.replace(/\s+/g, ' ').slice(0, 120)}`); }
  await say('hesap makinesi aç', 1200);
  const hk = await p.evaluate(() => { const e = document.querySelector('.ksHesap input'); if (!e) return null; e.value = '7*6'; e.dispatchEvent(new Event('input')); return document.querySelector('.ksHesap').innerText; });
  const ok = /42/.test(hk || ''); if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} uygulama içi hesap makinesi 7*6=42`);
  const ra = await say('film aç'); const rad = /RADYOLOJİ/.test(ra); if (rad) bad++; console.log(`${rad ? 'FAIL' : 'PASS'} “film aç” radyolojiye gitmiyor`);
  await H.b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü', e.message); process.exit(1); });
