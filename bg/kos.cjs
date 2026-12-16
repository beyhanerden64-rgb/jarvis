// Test koşucusu (bakım 2026-12-17): her dosyayı ayrı süreçte çalıştırır. Çıkış kodu ≠ 0, çökme, zaman aşımı YA DA çıktıda tek bir “FAIL” satırı
// varsa o dosya BAŞARISIZ sayılır ve koşucu 1 ile çıkar — test dosyası kendi çıkış kodunu yanlış verse bile CI kırmızı olur.
// Kullanım: node bg/kos.cjs a.cjs b.cjs …   (KOS_SURE=sn, varsayılan 600). Çıktıdaki anahtar biçimleri maskelenir.
const { spawnSync } = require('child_process'); const path = require('path');
const dosyalar = process.argv.slice(2); if (!dosyalar.length) { console.error('dosya verilmedi'); process.exit(2); }
const MASK = s => s.replace(/AIza[0-9A-Za-z_-]{20,}/g, 'AIza***').replace(/gsk_[0-9A-Za-z]+/g, 'gsk_***').replace(/sk-or-[0-9A-Za-z-]+/g, 'sk-or-***');
let kotu = 0; const ozet = [];
for (const d of dosyalar) {
  const t0 = Date.now(); const r = spawnSync(process.execPath, [path.resolve(d)], { cwd: path.dirname(path.resolve(d)), encoding: 'utf8', timeout: (+process.env.KOS_SURE || 600) * 1000, env: process.env, maxBuffer: 64 << 20 });
  const out = MASK((r.stdout || '') + (r.stderr || '')); process.stdout.write(out);
  const fail = (out.match(/^FAIL /gm) || []).length, pass = (out.match(/^PASS /gm) || []).length;
  const neden = r.error ? (r.error.code === 'ETIMEDOUT' ? 'zaman aşımı' : r.error.message) : r.status !== 0 ? `çıkış kodu ${r.status ?? r.signal}` : fail ? `${fail} FAIL satırı (dosya 0 ile çıksa da)` : !pass ? 'hiç PASS satırı yok' : '';
  if (neden) kotu++; ozet.push(`${neden ? '✗' : '✓'} ${d} — pass=${pass} fail=${fail} ${((Date.now() - t0) / 1000).toFixed(0)} sn${neden ? ' — ' + neden : ''}`);
}
console.log('\n=== KOŞU ÖZETİ ===\n' + ozet.join('\n') + `\nSONUÇ: ${kotu ? kotu + ' DOSYA BAŞARISIZ' : 'HEPSİ GEÇTİ'}`); process.exit(kotu ? 1 : 0);
