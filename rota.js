'use strict';
/* SATÜRN 53 — KOMUT ROTA TABLOSU (yeni mimarinin çekirdeği). Eskiden her modül localCommand’ı sarıyordu (≈160 iç içe katman): hangi kuralın hangisini gölgelediği görünmüyordu
 * (“yedek al” → yükleme ekranı gibi hatalar buradan çıktı). Burada her komut TEK satırlık kayıttır: kimlik, grup, örnek cümleler, kalıp, koşul, iş.
 *  • Örnek cümle zorunludur; denetle() her örneğin KENDİ rotasına gittiğini sınar → gölgeleme/çakışma yayına çıkmadan testte yakalanır (bg/rota-e2e.cjs).
 *  • ozel:true → misafir modunda çalışmaz. • Hata yakalanır ve komut eski zincire bırakılır; tek bozuk kayıt sistemi durdurmaz. • Sayaçlar yalnız bellekte tutulur. */
(() => {
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşüâîû]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }[c])).replace(/['’]/g, '').replace(/[?!.,;:]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
  const temiz = t => String(t || '').trim().replace(/^(?:(?:hey|ey|selam|merhaba)\s+)?(?:satürn|saturn|jarvis)[,\s]+/iu, '').replace(/^(?:lütfen|hadi)\s+/i, '').replace(/[?!.]+$/, '').replace(/\s+(?:lütfen|hemen)$/i, '').trim();
  const L = [], sayac = {}, guest = () => { try { return !!window.jarvisUltra?.guest?.(); } catch { return false; } };
  function ekle(r) { if (!r?.id || typeof r.is !== 'function' || !r.kalip || !r.ornek?.length) throw Error('rota eksik: ' + r?.id); if (L.some(x => x.id === r.id)) throw Error('rota kimliği iki kez: ' + r.id); r.kaliplar = [].concat(r.kalip); L.push(r); return r; }
  function bul(t0, misafir = guest()) { const t = temiz(t0), f = fold(t); if (!f || f.length > 200) return null; for (const r of L) { if (r.ozel && misafir) continue; for (const k of r.kaliplar) { const m = f.match(k); if (m && (!r.kosul || r.kosul(m, t, f))) return { r, m, t, f }; } } return null; }
  function coz(t0) { let e; try { e = bul(t0); if (!e) return null; const s = e.r.is(e.m, e.t, e.f); if (s) sayac[e.r.id] = (sayac[e.r.id] || 0) + 1; return s || null; } catch (x) { console.warn('rota', e?.r.id, x); return null; } }
  const denetle = () => { const h = []; for (const r of L) for (const o of r.ornek) { const e = bul(o, false); if (e?.r.id !== r.id) h.push(`“${o}” → ${e ? e.r.id : 'hiçbiri'} (beklenen ${r.id})`); } return { rota: L.length, ornek: L.reduce((a, r) => a + r.ornek.length, 0), hata: h }; };
  window.jarvisRota = { ekle, bul, coz, denetle, fold, temiz, sayac, liste: () => L.map(r => ({ id: r.id, grup: r.grup, ornek: r.ornek, ozel: !!r.ozel })) };
  const _lc = localCommand; window.jarvisRota.eski = t => _lc(t); /* rotalar eski zincire bununla iner */
  localCommand = t => coz(t) || _lc(t);
})();
