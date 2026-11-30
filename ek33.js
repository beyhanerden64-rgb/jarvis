'use strict';
/* SATÜRN 33 — OTONOM ÇEKİRDEK + DAHA FAZLA AKIL
 *  1) DERİN DÜŞÜNME (direct.js): karmaşık sorularda model cevaptan önce düşünür (Gemini 3 “high”, 2.5 bütçe 8192).
 *  2) ÖZ-DENETİM: karmaşık cevaplardan sonra ikinci bir “eleştirmen” geçişi hata/eksik/hesap yanlışı arar; bulursa düzeltmeyi
 *     hemen altına yazar (bulamazsa sessiz kalır). Sayısal iddiaları bilim çekirdeğiyle yeniden hesaplar.
 *  3) SİSTEM KONTROLÜ: Satürn kendi ayarlarını yönetir (“merak motorunu kapat”, “derin düşünmeyi aç”, “ayarları göster”) ve
 *     tüm sistemin durum raporunu verir (“sistem durumu”). Otonomi seviyesini YALNIZ Beyhan değiştirebilir (yapay zekâ kendine yetki veremez).
 *  4) OTONOM BAKIM: boştayken kendi başına sistem taraması/onarımı yapar (12 saatte bir); “bugün kendi başına ne yaptın” ile
 *     tüm inisiyatiflerini (bakım, merak araştırması, selam, gün sonu, tam yetkiyle onaysız işler) şeffaf raporlar. */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const show = t => { const n = bubble('ai', t); try { answerTools(n.el, t); } catch {} return n; };
  const today = () => isoLocal(now()).slice(0, 10);
  const hm = t => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Istanbul' });

  /* ================= 2) ÖZ-DENETİM ================= */
  const VERIFY_SYS = `Sen titiz bir denetçisin. Sana bir SORU ve bir asistanın CEVABI verilecek. Görevin cevabı eleştirmek:
olgu hatası, mantık hatası, hesap/sayı yanlışı, önemli eksik, güvenlik riski ya da soruyu yanıtlamama var mı?
- Ciddi bir sorun YOKSA yalnız: TAMAM
- VARSA şu biçimde, Türkçe ve kısa yaz:
DÜZELTME: (en fazla 5 madde; her maddede neyin yanlış olduğu ve doğrusu)
Küçük üslup farklarını, zevk meselelerini ve emin olmadığın şeyleri sorun sayma.`;
  const complexQ = q => typeof pickTier === 'function' ? pickTier(q, false, false) === 'complex' : q.length > 300;
  let checking = 0;
  async function selfCheck(q, ans) {
    if (store.get('set.selfCheck', '1') === '0' || guest() || navigator.onLine === false || checking > 1) return null;
    if (!ans || ans.length < 220 || /^(📈|🔮|📐|🔬|∫|∂|🧮|📊|⚗️|🧬|🏗|🎨)/.test(ans)) return null; // kesin hesap/araç çıktıları zaten doğrulanmış
    checking++;
    try {
      const r = await withTimeout(api('/api/chat', { method: 'POST', body: JSON.stringify({ tier: 'default', alt: true, system: VERIFY_SYS, messages: [{ role: 'user', content: `SORU:\n${String(q).slice(0, 4000)}\n\nCEVAP:\n${String(ans).slice(0, 12000)}` }] }) }), 60000, 'denetim geç kaldı');
      const t = r.ok ? (await r.text()).split('\u0000ERR:')[0].trim() : '';
      if (!t || /^TAMAM\b/i.test(t) || !/DÜZELTME/i.test(t)) { logOp('öz-denetim', [short(q, 60)], 'başarılı', 'sorun yok'); return 'ok'; }
      const fix = t.replace(/^[\s\S]*?DÜZELTME\s*:?\s*/i, '').trim().slice(0, 1500);
      const n = bubble('ai', '🔎 Cevabımı kendim denetledim ve düzeltmem gereken bir şey buldum:\n' + fix);
      n.el.classList.add('selfcheck'); try { answerTools(n.el, fix); } catch {}
      logOp('öz-denetim', [short(q, 60)], 'başarılı', 'düzeltme: ' + short(fix, 120));
      return fix;
    } catch { return null; } finally { checking--; }
  }
  const _think = think;
  think = async (text, o = {}) => {
    const ans = await _think(text, o);
    try {
      const q = typeof text === 'string' ? text.trim() : '';
      if (q && !o.image && !o.fromQueue && typeof ans === 'string' && complexQ(q)) selfCheck(q, ans).catch(() => {});
    } catch {}
    return ans;
  };

  /* ================= 3) SİSTEM KONTROLÜ ================= */
  const SET = [
    ['derin düşünme', 'deepThink', [['1', 'açık'], ['0', 'kapalı']], '1'],
    ['öz denetim', 'selfCheck', [['1', 'açık'], ['0', 'kapalı']], '1'],
    ['otonom bakım', 'autoCore', [['1', 'açık'], ['0', 'kapalı']], '1'],
    ['merak motoru', 'merakOn', [['1', 'açık'], ['0', 'kapalı']], '1'],
    ['rüya motoru', 'dreamOn', [['1', 'açık'], ['0', 'kapalı']], '1'],
    ['omega otopilot', 'omegaAuto', [['1', 'açık'], ['0', 'kapalı']], '1'],
    ['görev ağı', 'gorevOn', [['1', 'açık'], ['0', 'kapalı']], '1'],
    ['yetki alanları', 'otonomYetki', [['kayit', 'geri alınabilir iç kayıtları kendim yaparım'], ['genis', 'iç kayıtlar + akıllı ev kontrolü'], ['sor', 'her yazma işini hedef başında sor']], 'kayit'],
    ['açılış selamı', 'openGreet', [['1', 'açık'], ['0', 'kapalı']], '1'],
    ['selamı sesli söyle', 'greetVoice', [['1', 'açık'], ['0', 'kapalı']], '1'],
    ['klinik hatırlatmaları', 'clinicNudges', [['1', 'açık'], ['0', 'kapalı']], '0'],
    ['tasarım denetimi', 'designLint', [['1', 'açık'], ['0', 'kapalı']], '1'],
    ['gün sonu özeti', 'eodOn', [['1', 'açık'], ['0', 'kapalı']], '1'],
    ['sesli yanıt', 'speakOn', [['1', 'açık'], ['0', 'kapalı']], '1'],
    ['konuşma modu', 'talkMode', [['canli', 'canlı'], ['klasik', 'klasik']], 'canli'],
    ['her tasarıma marka', 'brandAlways', [['1', 'açık'], ['0', 'kapalı']], '0'],
    ['otonomi', 'autonomy', [['0', 'temkinli'], ['1', 'dengeli'], ['2', 'tam yetki']], '1']
  ];
  const getS = k => { const d = $(k); return d && 'value' in d && d.value !== '' ? d.value : store.get('set.' + k, SET.find(x => x[1] === k)?.[3]); };
  function setS(k, v) { store.set('set.' + k, v); const d = $(k); if (d && 'value' in d) { d.value = v; try { d.dispatchEvent(new Event('change')); } catch {} } }
  const nameOf = (k, v) => (SET.find(x => x[1] === k)?.[2].find(o => o[0] === String(v)) || [v, String(v)])[1];
  function settingsText() { return '⚙️ SATÜRN AYARLARI (sözle değiştir: “merak motorunu kapat”, “derin düşünmeyi aç”)\n' + SET.map(([ad, k]) => `• ${ad}: ${nameOf(k, getS(k))}`).join('\n'); }
  function findSetting(t) { const f = fold(t); return SET.slice().sort((a, b) => b[0].length - a[0].length).find(([ad]) => f.includes(fold(ad))); }
  function change(t, byUser) {
    const s = findSetting(t); if (!s) return null;
    const [ad, k, opts] = s, f = fold(t);
    let v = /kapat|kapa\b|devre disi|durdur|istemiyorum|sustur/.test(f) ? '0' : /\bac\b|aç|etkinlestir|baslat|calistir/.test(f) ? '1' : null;
    if (k === 'talkMode') v = /klasik/.test(f) ? 'klasik' : /canli/.test(f) ? 'canli' : null;
    if (k === 'otonomYetki') { if (!byUser) throw Error('Yetki alanlarını yalnız Beyhan değiştirebilir (ben kendime yetki veremem).'); v = /genis|akilli ev|ev ve/.test(f) ? 'genis' : /sor|her sey|herşey|her islem/.test(f) ? 'sor' : 'kayit'; }
    else if (k === 'autonomy') { if (!byUser) throw Error('Otonomi seviyesini yalnız Beyhan değiştirebilir (ben kendime yetki veremem).'); v = /tam yetki|tam otonom|en yuksek/.test(f) ? '2' : /temkinli|en dusuk/.test(f) ? '0' : /dengeli|normal/.test(f) ? '1' : null; }
    if (v == null || !opts.some(o => o[0] === v)) return `“${ad}” için ne yapayım? Seçenekler: ${opts.map(o => o[1]).join(' / ')}`;
    setS(k, v); logOp('ayar', [ad, nameOf(k, v)], 'başarılı', byUser ? 'Beyhan' : 'Satürn');
    return `⚙️ ${ad}: ${nameOf(k, v)}.${k === 'autonomy' && v === '2' ? ' Artık geri alınabilir işleri onaysız yaparım; geri alınamayanlar (silme, para, başkasına mesaj, bilgisayarı kapatma) yine onayını ister.' : ''}`;
  }
  function status() {
    const mods = Object.keys(window).filter(k => /^jarvis[A-Z]/.test(k) && window[k]).length, tools = Object.keys(TOOLS).length;
    const ops = (store.get('oplog', []) || []).filter(o => Date.now() - o.t < 864e5), ok = ops.filter(o => o.status === 'başarılı').length, bad = ops.filter(o => o.status === 'başarısız' || o.status === 'hata').length;
    const g = store.get('grdLast', null), gTxt = g?.res ? `${g.res.filter(r => r.ok).length}/${g.res.length} kaynak çalışıyor (${hm(g.t)})` : 'henüz taranmadı';
    let kb = 0; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); kb += (k.length + (localStorage.getItem(k) || '').length) * 2 / 1024; } } catch {}
    const ver = (document.querySelector('script[src*="app.js?v="]')?.getAttribute('src') || '').split('v=')[1] || '?';
    return `🛰 SATÜRN SİSTEM DURUMU · sürüm ${ver}\n• ${mods} modül, ${tools} araç yüklü · son model: ${window.jarvisLastModel || '—'}${window.jarvisLastThinking ? ' (derin düşünme)' : ''}\n• Otonomi: ${nameOf('autonomy', getS('autonomy'))} · derin düşünme ${nameOf('deepThink', getS('deepThink'))} · öz-denetim ${nameOf('selfCheck', getS('selfCheck'))} · otonom bakım ${nameOf('autoCore', getS('autoCore'))}\n• Son 24 saat: ${ops.length} işlem (${ok} başarılı${bad ? `, ${bad} hatalı` : ''})\n• Sistem taraması: ${gTxt}\n• Hafıza: ${Math.round(kb)} KB · internet ${navigator.onLine ? 'var' : 'YOK'}${Number(store.get('offlineQ', []).length) ? ` · sırada ${store.get('offlineQ', []).length} istek` : ''}`;
  }

  /* ================= 4) OTONOM BAKIM + ŞEFFAF RAPOR ================= */
  async function maintenance(force = false) {
    if (guest() || (!force && (getS('autoCore') === '0' || document.hidden || answering || navigator.onLine === false))) return false;
    const g = store.get('grdLast', null); if (!force && g?.t && Date.now() - g.t < 12 * 3600000) return false;
    if (!window.jarvisGuardian?.scan) return false;
    try { await window.jarvisGuardian.scan(); const g2 = store.get('grdLast', null); logOp('otonom bakım', ['sistem taraması'], 'başarılı', g2?.res ? `${g2.res.filter(r => r.ok).length}/${g2.res.length} kaynak çalışıyor${g2.fixes?.length ? ', ' + g2.fixes.length + ' onarım' : ''}` : 'tamam'); return true; }
    catch (e) { logOp('otonom bakım', ['sistem taraması'], 'başarısız', e.message); return false; }
  }
  setTimeout(() => maintenance().catch(() => {}), 90000);
  setInterval(() => maintenance().catch(() => {}), 20 * 60000);
  const AUTO = /^(otonom bakım|merak motoru|açılış selamı|gün sonu özeti|öz-denetim|tam yetki|piyasa bekçisi|evrim|yaşam nabzı|otomasyon|ayar)$/i;
  function autoReport() {
    const ops = (store.get('oplog', []) || []).filter(o => isoLocal(new Date(o.t)).slice(0, 10) === today() && (AUTO.test(o.tool) || /otonom|onaysız/i.test(o.result || '')) && !(o.tool === 'ayar' && /Beyhan/.test(o.result || '')));
    const m = window.jarvisMerak?.today?.();
    if (!ops.length && !m) return '🤖 Bugün henüz kendi başıma bir şey yapmadım (boşta kalınca bakım ve merak araştırması yaparım).';
    return `🤖 BUGÜN KENDİ BAŞIMA YAPTIKLARIM\n${ops.slice(-15).map(o => `• ${hm(o.t)} ${o.tool}${o.args ? ' — ' + short(o.args, 60) : ''}${o.result ? ' → ' + short(o.result, 90) : ''}`).join('\n')}${m ? `\n• Merak: “${m.baslik}” (${m.alan}) konusunu araştırdım` : ''}`;
  }
  const LIMITS = '🛡 SINIRLARIM (şeffaflık)\n• Otonomi “tam yetki”deyken geri alınabilir her işi onaysız yaparım: araştırma, hesap, tasarım, plan, uygulama üretme, ayar, sistem bakımı, bilgisayarda dosya/program açma.\n• Geri alınamayan ya da başkasını etkileyen işlerde her zaman onayını isterim: dosya silme, bilgisayarı kapatma, para/ödeme, başkasına mesaj/e-posta gönderme, webhook tetikleme.\n• Kendi yetkimi kendim artıramam; otonomi seviyesini yalnız sen değiştirirsin (“otonomiyi tam yetki yap”).\n• Gerçek anlamda bilinç ya da özgür irade yok; ama kendi inisiyatifimle konu seçer, bakım yapar, cevaplarımı denetlerim.';

  // dışarıya giden / başkasını etkileyen araçlar HER otonomi seviyesinde onay ister
  for (const n of ['entegrasyon', 'entegrasyon_ekle']) if (TOOLS[n]) TOOLS[n].risky = true; // webhook dış sistemi anında tetikler (taslak hazırlayan mesaj araçları zaten Beyhan’ın gönder’ine bırakır)
  /* ================= bağlama ================= */
  Object.assign(TOOLS, {
    sistem_durumu: { d: 'sistem_durumu — SATÜRN’ün tüm sisteminin durumu (modüller, araçlar, otonomi, son 24 saat işlemleri, tarama, hafıza)', run: () => status() },
    ayar: { d: 'ayar|ayar adı ve istenen durum (ör. “merak motorunu kapat”, “derin düşünmeyi aç”, “konuşma modu klasik”) — SATÜRN’ün kendi ayarını değiştirir (otonomi hariç)', run: ([q]) => { const r = change(q || '', false); if (!r) throw Error('Ayar bulunamadı. Ayarlar: ' + SET.filter(s => s[1] !== 'autonomy').map(s => s[0]).join(', ')); return r; } },
    ayarlari_goster: { d: 'ayarlari_goster — tüm SATÜRN ayarları ve mevcut değerleri', run: () => settingsText() },
    otonom_rapor: { d: 'otonom_rapor — bugün kendi inisiyatifinle yaptığın her şey', run: () => autoReport() },
    oz_denetim: { d: 'oz_denetim|soru|cevap — bir cevabı eleştirmen gözüyle denetler', run: async ([q, a]) => (await selfCheck(q || '', a || '')) || 'Sorun bulunmadı.' }
  });
  TOOL_GROUPS.push([/ayar|sistem|durum|otonom|kendi başına|kontrol|yetki|denetle|bakım/i, /^(sistem_durumu|ayar|ayarlari_goster|otonom_rapor|oz_denetim)$/]);
  const _tp = toolsPrompt;
  toolsPrompt = () => _tp() + `\nOTONOM ÇEKİRDEK: Sen proaktif ve kendi inisiyatifi olan bir asistansın. Görevi bitirmek için gereken adımları kendin planla ve araçları kendin zincirle; ara adımlar için onay bekleme (geri alınamayan işler hariç — onlar zaten onay ister). Belirsizlikte en makul yorumu seç, sonunda varsayımını söyle. Daha iyi bir yol görürsen öner. Kendi ayarlarını “ayar”, sistem durumunu “sistem_durumu” ile yönet. Otonomi seviyesi şu an: ${nameOf('autonomy', getS('autonomy'))}.`;
  const _lc = localCommand;
  localCommand = text0 => {
    if (guest()) return _lc(text0);
    const t = String(text0 || '').trim().replace(/^\s*(?:hey\s+)?(?:jarvis|satürn|saturn)[,\s]+/i, '').replace(/[?.!]+$/, ''), f = t.toLocaleLowerCase('tr-TR');
    if (/^(sistem durumu|durum raporu|sistemin durumu|sistem raporu|kendini raporla)$/.test(f)) return status();
    if (/^(ayarları göster|ayarlarım|ayarlar listesi|tüm ayarlar)$/.test(f)) return settingsText();
    if (/^(bugün kendi başına ne yaptın|kendi başına neler yaptın|otonom rapor|ne yaptın bugün)$/.test(f)) return autoReport();
    if (/^(sınırların ne|neleri onaysız yapabilirsin|yetkilerin neler|sınırların|yetkilerin)$/.test(f)) return LIMITS;
    if (/^(bakım yap|kendine bakım yap|otonom bakım)$/.test(f)) { maintenance(true).then(ok => show(ok ? '🛠 Bakım bitti.\n' + status() : '🛠 Bakım şu an yapılamadı.')); return '🛠 Kendi bakımımı yapıyorum (tarama + onarım)…'; }
    // “… aç / kapat” ayar komutları (yalnız tanınan ayar adı geçerse)
    if (/(aç|kapat|kapa|etkinleştir|devre dışı|durdur|yap|klasik|canlı)$/.test(f) && f.length < 70 && findSetting(f)) { try { const r = change(f, true); if (r) return r; } catch (e) { return e.message; } }
    return _lc(text0);
  };
  // ayarlar paneline yeni anahtarlar (SOHBET & AÇILIŞ kutusu)
  const box = $('e29Box');
  if (box) { const sel = (id, opts, def) => { const s = el('select', { id }); for (const [v, tx] of opts) s.append(new Option(tx, v)); s.value = store.get('set.' + id, def); s.onchange = () => store.set('set.' + id, s.value); return s; }; box.append(el('h3', {}, 'AKIL & OTONOMİ'), el('div', { class: 'field' }, el('label', { for: 'deepThink' }, 'Derin düşünme (karmaşık sorularda)'), sel('deepThink', [['1', 'Açık'], ['0', 'Kapalı']], '1')), el('div', { class: 'field' }, el('label', { for: 'selfCheck' }, 'Öz-denetim (cevabı ikinci kez kontrol et)'), sel('selfCheck', [['1', 'Açık'], ['0', 'Kapalı']], '1')), el('div', { class: 'field' }, el('label', { for: 'autoCore' }, 'Otonom bakım (boştayken kendi başına tarama/onarım)'), sel('autoCore', [['1', 'Açık'], ['0', 'Kapalı']], '1'))); }
  window.jarvisE33 = { selfCheck, change, status, settingsText, autoReport, maintenance, SET, LIMITS };
})();
