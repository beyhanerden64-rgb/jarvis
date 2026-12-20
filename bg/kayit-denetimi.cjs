// KAYIT DENETİMİ (bakım 2026-12-17, tarayıcısız): yeni bir komut ya da modül KAYIT ve TEST olmadan “aktif” görünemesin.
//  1 komut kataloğundaki (komutlar.js KAT) her söyleyiş komut-kaydi.json'da olmalı (durumu + test kaynağı ile)
//  2 index.html'in yüklediği her birinci taraf betik BAKIM-ENVANTER.md'de listelenmiş olmalı
//  3 kayıttaki her girişin çalıştırıcı durumu, ekran hedefi ya da engeli ve test kaynağı dolu olmalı
const fs = require('fs'), path = require('path'), K0 = path.join(__dirname, '..');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 700))); };
const src = fs.readFileSync(path.join(K0, 'komutlar.js'), 'utf8'); const m = src.match(/const KAT = (\[\[[\s\S]*?\]\]);/);
const KAT = m ? JSON.parse(m[1]) : []; ok('komut kataloğu okundu', KAT.length > 1500, KAT.length);
let J = null; try { J = JSON.parse(fs.readFileSync(path.join(K0, 'komut-kaydi.json'), 'utf8')); } catch (e) { ok('komut-kaydi.json okunur', false, e.message); }
if (J) {
  const kayit = new Set(J.komutlar.map(k => k.ph + '|' + k.mod)); const eksik = KAT.filter(([p, md]) => !kayit.has(p + '|' + md));
  ok(`kataloğun her söyleyişi kayıtta (${KAT.length})`, !eksik.length, `${eksik.length} kayıtsız/test edilmemiş: ` + eksik.slice(0, 12).map(x => x.join('@')).join(', '));
  const bos = J.komutlar.filter(k => !k.durum || !k.test || !(k.ekran?.length || k.izin_veya_engel?.length || k.durum !== 'taklitte_gecti'));
  ok('her kayıt girişinde durum + test + (ekran hedefi ya da engel) var', !bos.length, bos.slice(0, 8).map(k => k.ph).join(', '));
  ok('kayıt gerçek cihazı doğrulanmış saymıyor', J.komutlar.every(k => k.gercek_cihaz === 'doğrulanmadı') || J.komutlar.some(k => k.gercek_cihaz_kanit), 'gerçek cihaz alanı kanıtsız değiştirilmiş');
  console.log('KAYIT', JSON.stringify(J.toplam));
}
const inv = fs.readFileSync(path.join(K0, 'BAKIM-ENVANTER.md'), 'utf8');
const scripts = [...fs.readFileSync(path.join(K0, 'index.html'), 'utf8').matchAll(/<script[^>]+src="([^"?]+)/g)].map(x => x[1]).filter(s => !/^https?:/.test(s));
const yok = scripts.filter(s => !inv.includes(s));
ok(`index.html'deki her betik (${scripts.length}) envanterde`, !yok.length, yok.join(', '));
console.log('SONUÇ', F ? `${F} HATA` : 'HEPSİ GEÇTİ'); process.exit(F ? 1 : 0);
