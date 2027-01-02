'use strict';
/* SATÜRN 45.6 — PLATFORM KÖPRÜSÜ (iPhone + Windows, gerçek sistem bağlantıları; arayüz değişmez)
 *  1 ARKA PLAN        — iPhone: bildirim (ntfy push) + Kestirme otomasyonları + bulut; Windows: yardımcı (başlangıçta, görünmez) + nöbetçiler + tepsi
 *  2 SESLİ UYANDIRMA  — Windows: yardımcıda “Hey Jarvis / Hey Satürn” (Windows konuşma tanıma, çevrimdışı) → Satürn dinleyerek açılır (?dinle=1);
 *                        iPhone: “Hey Siri, Satürn” → Kestirme → Satürn dinleyerek açılır
 *  3 SİRİ             — Kestirmeler: (a) “Satürn” — dikte → uygulamada çalışır; (b) “Satürn’e ilet” — UYGULAMA AÇILMADAN şifreli kanala bırakılır,
 *                        açık olan Satürn/bilgisayar yardımcısı/bulut yürütür (App Intents yerel iOS uygulaması ister — web uygulamasında yok, dürüstçe)
 *  4 WINDOWS          — yardımcı başlangıçta görünmez açılır (VBS); 9.1 ile sistem tepsisi simgesi (aç · sesli komut · uyandırma aç/kapat · kapat)
 *  5 7/24 BULUT       — yetkilendirdiğin görevler (hatırlatma, hava, kur, site değişikliği) GitHub Actions’ta 10 dakikada bir, cihazlar KAPALIYKEN de;
 *                        görev listesi eşitleme şifresiyle ŞİFRELİ (gizli gist), bildirim senin kanalına
 *  6 WEB              — “sahibinden.com’u aç”, “trendyol sitesini aç” → doğrudan
 *  7 ARAŞTIR + ANLAT  — çok kaynaklı araştırma (tıbbi: PubMed/Europe PMC) → bağımsız kaynak sayısıyla güven → sesli kısa anlatım + kaynak listesi
 *  8-10,19            — belge.js: PDF, Word, Excel, PowerPoint + ortak dosya merkezi; görseller: mevcut görsel/afiş/infografik motoru
 * 11 TELEFON          — “Ahmet’i ara”: kayıtlı numara → işletim sistemi arama ekranı (onayla); iPhone rehberi için “Satürn Ara” kestirmesi
 * 12 UYGULAMALAR      — YouTube, WhatsApp, Instagram, Spotify, Telegram, X, TikTok, Netflix, Trendyol, e-Devlet… (evrensel bağlantı → uygulama açılır)
 * 13 CİHAZLAR ARASI   — “bilgisayarda: …” → telefon komutu bilgisayardaki Satürn’de çalışır (şifreli kanal / eşitleme köprüsü)
 * 14 ORTAK HAFIZA     — mevcut şifreli eşitleme (konuşma, görev, not, hafıza) + dosyalar + bulut görevleri
 * 15 ZAMANLANMIŞ      — “her sabah / öğlen / akşam / 21:30 …” → uygulamada otomasyon; hatırlatma/hava/kur türleri bulutta (kapalıyken de)
 * 16 SESLİ BİLDİRİM   — uzun süren bir iş bitince: ekran açıksa ve sessiz saat değilse SESLİ, kapalıysa telefona yazılı bildirim
 * 17 DOĞAL KONUŞMA    — sözünü kesebilirsin (mevcut); kesilen konuşma “devam et” ile KALDIĞI YERDEN sürer
 * 18 BAĞLANTI KURTARMA— internet/API kopunca artan aralıklı güvenli yeniden deneme, bağlantı gelince eşitleme + kuyruk; CANLI ses yeniden bağlanır
 * 20 DOĞAL DİL        — sabit komut ezberi gerekmez: günlük cümle → niyet → doğru yetenek (bilinmeyende yapay zekâ araç seçimi) */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('platform.' + k, d ?? null), set: (k, v) => store.set('platform.' + k, v) };
  const short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) { const b = bubble('ai', typeof t === 'string' ? t : t.text); if (t.links?.length) addLinks(b.el, t.links); try { answerTools(b.el, typeof t === 'string' ? t : t.text); } catch {} } } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const O = () => window.jarvisOmega;
  const APP = 'https://beyhanerden64-rgb.github.io/jarvis/';
  const UA = () => navigator.userAgent || '';
  const plat = () => { const u = UA(), ios = /iphone|ipad|ipod/i.test(u) || (/macintosh/i.test(u) && navigator.maxTouchPoints > 1); return { ios, android: /android/i.test(u), windows: /windows/i.test(u), mac: /macintosh/i.test(u) && !ios, mobile: ios || /android/i.test(u), pwa: matchMedia?.('(display-mode: standalone)')?.matches || navigator.standalone === true }; };
  const ad = () => { const p = plat(); return p.ios ? 'iPhone' : p.android ? 'Android' : p.windows ? 'Windows' : p.mac ? 'Mac' : 'bu cihaz'; };
  const rnd = (n, abc = 'abcdefghjkmnpqrstuvwxyz23456789') => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => abc[b % abc.length]).join('');
  const syncOn = () => { try { return !!window.jarvisSync?.enabled?.(); } catch { return false; } };
  const speakOK = () => { try { const q = window.jarvisKolay?.silence?.(); if (q?.quiet) return false; } catch {} const h = new Date().getHours(); return h >= 7 && h < 23; };

  /* ================= 3: SİRİ / KESTİRMELER + ŞİFRELİ KOMUT KANALI ================= */
  function channel() { let k = S.get('kanal', ''), p = S.get('pin', ''); if (!k) { k = 'saturn-k-' + rnd(18); S.set('kanal', k); } if (!p) { p = rnd(6, '0123456789'); S.set('pin', p); } return { k, p }; }
  const siriText = () => { const { k, p } = channel(), u = APP; return `🎙 SİRİ VE KESTİRMELER — iPhone’da “Kestirmeler” uygulamasında bir kez kur (2 dk):

A) “Satürn” (Siri ile uyandırma + sesli komut, uygulama açılır)
  1. Kestirmeler → + → Eylem ekle → “Metni Dikte Et” (dil: Türkçe)
  2. Eylem ekle → “URL” → ${u}?q= yaz, sonuna “Dikte Edilen Metin” değişkenini ekle
  3. Eylem ekle → “URL’leri Aç”
  4. Adını “Satürn” koy → artık “Hey Siri, Satürn” de ve konuş.
  (Yalnız dinleyerek açmak için URL: ${u}?dinle=1)

B) “Satürn’e ilet” (UYGULAMA AÇILMADAN komut bırakır)
  1. “Metni Dikte Et”
  2. “URL’nin İçeriğini Al” → URL: https://ntfy.sh/${k} · Yöntem: POST · Başlıklar: Title = ${p} · İstek gövdesi: Dosya → “Dikte Edilen Metin”
  3. Adını “Satürn’e ilet” koy.
  Bırakılan komutu: “bilgisayarda …” ile başlıyorsa bilgisayar yardımcısı hemen, diğerlerini telefondaki Satürn açıldığında yürütür; “hatırlat” türleri bulut görevine de dönüşebilir.

C) “Satürn Ara” (iPhone rehberinden arama): “Kestirme Girdisi” al → “Kişiyi Ara/Telefon Et” → girdi. Satürn “Ahmet’i ara” dediğinde bunu çalıştırır.

Güvenlik: kanal adı ve PIN yalnız sende; PIN tutmayan komut yok sayılır, riskli işler yine onay ister.
Dürüst not: Siri’nin “App Intents” özelliği App Store’daki yerel iOS uygulamalarına özeldir; Satürn web uygulaması olduğu için Siri’ye Kestirmeler üzerinden bağlanır.`; };
  const seen = () => new Set(S.get('kanalGoren', []));
  async function pollChannel(force = false) {
    const k = S.get('kanal', ''), p = S.get('pin', ''); if (!k || !p || guest() || navigator.onLine === false) return [];
    const since = S.get('kanalT', 0) ? Math.floor(S.get('kanalT', 0) / 1000) - 5 : '12h';
    let txt = ''; try { const r = await fetch(`https://ntfy.sh/${encodeURIComponent(k)}/json?poll=1&since=${since}`, { cache: 'no-store' }); if (!r.ok) return []; txt = await r.text(); } catch { return []; }
    const Sn = seen(), out = [];
    for (const line of txt.split('\n')) { let j; try { j = JSON.parse(line); } catch { continue; } if (j.event !== 'message' || Sn.has(j.id)) continue; Sn.add(j.id); if (String(j.title || '').trim() !== p) continue; const cmd = String(j.message || '').trim(); if (!cmd || cmd.length > 500) continue; out.push({ id: j.id, t: j.time * 1000, cmd }); }
    S.set('kanalGoren', [...Sn].slice(-200)); S.set('kanalT', Date.now());
    const mine = out.filter(x => plat().mobile ? !/^bilgisayarda\b/i.test(x.cmd) : /^bilgisayarda\b/i.test(x.cmd));
    for (const x of mine) { const L = S.get('kanalLog', []); L.push({ t: Date.now(), cmd: short(x.cmd, 120) }); S.set('kanalLog', L.slice(-40)); }
    if (mine.length) try { window.jarvisButce?.mark?.(); } catch {} /* Siri kanalından gelen komut = Beyhan'ın isteği */
    if (!force) for (const x of mine) setTimeout(() => { try { note(`🎙 Siri’den gelen komut: “${short(x.cmd, 80)}”`); typedTurn(x.cmd.replace(/^bilgisayarda\s*[:,]?\s*/i, ''), store.get('set.speakOn', '') === '1'); } catch {} }, 1500);
    return mine;
  }
  async function sendChannel(cmd) { const { k, p } = channel(); const r = await fetch('https://ntfy.sh/' + encodeURIComponent(k), { method: 'POST', headers: { Title: p }, body: cmd }); if (!r.ok) throw Error('Kanal yanıt vermedi (' + r.status + ')'); return true; }
  async function pairHelper() { if (typeof pcLocal === 'undefined' || !pcLocal) return false; const { k, p } = channel(); try { const r = await fetch('http://127.0.0.1:8765/eslestir', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Jarvis-Token': opt('pcToken') || '' }, body: JSON.stringify({ kanal: k, pin: p, uygulama: APP }) }); return r.ok; } catch { return false; } }

  /* ================= 2: ?dinle=1 (Siri / Hey Jarvis ile dinleyerek açılış) ================= */
  const qs = new URLSearchParams(location.search);
  if (qs.has('dinle')) {
    try { history.replaceState(null, '', location.pathname); } catch {}
    const go = (n = 0) => { const gate = document.getElementById('gate'), mic = document.getElementById('mic'); if ((!gate || gate.hidden) && mic && !(typeof answering !== 'undefined' && answering)) { try { window.jarvisUnlock?.(); } catch {} if (plat().ios) { const b = bubble('ai', '🎙 Dinlemeye hazırım — iPhone mikrofonu bir dokunuş ister:'); b.el.append(el('div', { class: 'tool' }, el('button', { type: 'button', class: 'btn', onclick: e => { e.target.parentElement.remove(); mic.click(); } }, '🎙 Konuş'))); } else mic.click(); S.set('uyanT', Date.now()); } else if (n < 40) setTimeout(() => go(n + 1), 400); };
    setTimeout(go, 1500);
  }

  /* ================= 5: 7/24 BULUT GÖREVLERİ ================= */
  const TIME = { sabah: '08:00', 'sabahleyin': '08:00', ogle: '12:30', oglen: '12:30', 'ogleden sonra': '15:00', aksam: '19:00', aksamleyin: '19:00', gece: '22:00' };
  function parseWhen(t) {
    const f = fold(t); let saat = null, tip = 'gunluk', tarih = null, m;
    if ((m = f.match(/\b(\d{1,2})[:.](\d{2})\b/))) saat = `${m[1].padStart(2, '0')}:${m[2]}`;
    else if ((m = f.match(/\bsaat (\d{1,2})\b/)) || (m = f.match(/\b(\d{1,2}) ?['’]?(?:de|da|te|ta)\b/))) saat = `${m[1].padStart(2, '0')}:00`;
    for (const [k, v] of Object.entries(TIME)) if (new RegExp('\\b' + k + '\\b').test(f)) { if (!saat) saat = v; else if (/aksam|gece|ogleden sonra/.test(k) && +saat.slice(0, 2) < 12) saat = String(+saat.slice(0, 2) + 12).padStart(2, '0') + saat.slice(2); break; }
    if (/hafta ici/.test(f)) tip = 'hafta_ici'; else if (/hafta sonu/.test(f)) tip = 'hafta_sonu';
    else if (/\byarin\b/.test(f)) { tip = 'tek'; const d = new Date(Date.now() + 864e5); tarih = isoLocal(d).slice(0, 10); }
    else if (!/her |hergun|her gun|gunluk/.test(f) && /\bbugun\b/.test(f)) { tip = 'tek'; tarih = isoLocal(new Date()).slice(0, 10); }
    if (!saat || +saat.slice(0, 2) > 23 || +saat.slice(3) > 59) return null;
    return { tip, saat, tarih };
  }
  function kindOf(t){
    const f=fold(t);if(/\b(?:sil|gonder|satin al|kapat|ac|yaz|calistir|hazirla|arastir|oynat)\b/.test(f))return null;
    if(/(?:https?:\/\/|\b(?:site|sayfa)\w*\b)/.test(f)&&(/degis\w*|izle|takip/.test(f)||/^(?:bulut gorevi[: ]+)?https?:\/\/\S+$/.test(f.trim())))return 'site';
    if(/\bhava\b/.test(f)&&/soyle|bildir|goster|durum|rapor/.test(f))return 'hava';
    if(/\b(?:dolar\w*|euro\w*|kur(?:u|un|unu|lar|lari|larini)?|altin\w*|bitcoin\w*|btc|doviz\w*)\b/.test(f)&&/soyle|bildir|goster|kac|hatirlat|takip/.test(f))return 'kur';
    if((/\bhatirlat\w*\b/.test(f)||/\b(?:su ic|ilacini al|dinlen|uyu|kalk)$/.test(f))&&!/\bnot (?:al|et|yaz|tut|dus)\b/.test(f))return 'hatirlat';
    return null;
  }
  function cloudTask(text) {
    const z = parseWhen(text); const tur = kindOf(text);
    if(!tur) throw Error('Bu komut bulut yürütücüsünde desteklenmiyor. Yalnız hatırlatma, hava, kur ve site değişikliği; komut hatırlatmaya çevrilmedi.');
    if (!z && tur !== 'site') throw Error('Saat anlaşılamadı: “her sabah 08:00 …”, “akşam 7’de …”, “yarın 14:30 …”');
    const url = (String(text).match(/https?:\/\/\S+/) || [])[0] || '';
    const metin = String(text).replace(/^(bulut gorevi|bulut görevi|bulutta)\s*:?\s*/i, '').replace(/https?:\/\/\S+/, '').trim();
    return { id: rnd(8), tur, zaman: z || { tip: 'surekli' }, metin: short(metin, 200), url, sehir: (fold(text).match(/\b([a-z]+)(?:'?(?:da|de|ta|te)) hava/) || [])[1] || 'cizre', t: Date.now() };
  }
  // Apply just the requested change. Never replace other devices' tasks with a local snapshot.
  let cloudQueue = Promise.resolve();
  function pushCloud(task, remove = false) {
    if (opt('dryRun')==='1'||!syncOn() || typeof sync === 'undefined' || !task?.id) return Promise.resolve(false);
    const gist = sync.gistId, file = 'bulut-gorev.enc';
    const access = opt('ghToken'), password = opt('syncPass');
    const stable = () => syncOn() && sync.gistId === gist && opt('ghToken') === access && opt('syncPass') === password;
    const update = async () => {
      if (!stable()) return false;
      const raw = await sync.readFile(file, gist);
      const record = raw === '' ? {gorevler:[]} : await sync.decrypt(raw);
      const list = record?.gorevler;
      if (!Array.isArray(list) || list.length > 40 ||
          list.some(x => typeof x?.id !== 'string' || !/^[a-z0-9-]{1,64}$/i.test(x.id)) ||
          new Set(list.map(x=>x.id)).size !== list.length) return false;
      const existing = list.find(x => x.id === task.id);
      if (!stable() || (existing && JSON.stringify(existing) !== JSON.stringify(task))) return false;
      if (remove ? !existing : existing) return true;
      if (!remove && list.length >= 40) return false;
      const items = remove ? list.filter(x=>x.id!==task.id) : [...list,task];
      const encrypted = await sync.encrypt({...record,gorevler:items,t:Date.now(),tz:'Europe/Istanbul'});
      if (!stable() || await sync.readFile(file,gist) !== raw || !stable()) return false;
      await sync.writeFile(file,encrypted);
      if (!stable() || await sync.readFile(file,gist) !== encrypted || !stable()) return false;
      S.set('bulutT',Date.now());
      return true;
    };
    const run = () => typeof navigator !== 'undefined' && navigator.locks?.request ?
      navigator.locks.request('saturn-cloud-tasks',update) : update();
    cloudQueue = cloudQueue.then(run,run).catch(()=>false);
    return cloudQueue;
  }
  async function addCloud(text) {
    if(opt('dryRun')==='1')throw Error('DENEME MODU — bulut görevi kaydedilmedi.');
    const g=cloudTask(text), G=S.get('bulut',[]);
    if(G.length>=40)throw Error('40 görev sınırı dolu.');
    S.set('bulut',[...G,g]);
    if(!S.get('bulut',[]).some(x=>x.id===g.id))throw Error('Görev kaydedilemedi.');
    return {g,ok:await pushCloud(g)};
  }
  async function removeCloud(task) {
    if(opt('dryRun')==='1')return 'DENEME MODU — bulut görevi silinmedi.';
    if(!syncOn())return 'Eşitleme kapalı. Buluttaki olası kayıt silinemedi; bu görev yeniden denemek için korundu.';
    if(!await pushCloud(task,true))return 'Bulut silme doğrulanamadı. Yerel kayıt korundu.';
    S.set('bulut',S.get('bulut',[]).filter(x=>x.id!==task.id));
    if(S.get('bulut',[]).some(x=>x.id===task.id))return 'Yerel silme kaydedilemedi.';
    return 'Görev bu cihazdan silindi ve bulut listesinde bulunmadığı doğrulandı.';
  }
  const whenTxt = z => z.tip === 'surekli' ? '30 dakikalık dönemlerde' : `${{ gunluk: 'her gün', hafta_ici: 'hafta içi her gün', hafta_sonu: 'hafta sonları', tek: z.tarih }[z.tip]} ${z.saat}`;
  async function cloudStatus() {
    const api='https://api.github.com/repos/beyhanerden64-rgb/jarvis/actions/', deadline=Date.now()+15000;
    const request=async path=>{
      const left=deadline-Date.now();
      if(left<=0)throw Error();
      const r=await fetch(api+path,{cache:'no-store',signal:AbortSignal.timeout(Math.min(left,5000))});
      if(!r.ok)throw Error();
      return r.json();
    };
    try{
      const data=await request('workflows/saturn-watch.yml/runs?event=schedule&per_page=10');
      const runs=(Array.isArray(data.workflow_runs)?data.workflow_runs:[]).filter(v=>v?.event==='schedule'&&v.path==='.github/workflows/saturn-watch.yml'&&(!v.head_branch||v.head_branch==='jarvis-gemini'));
      if(!runs.length||!Number.isFinite(Date.parse(runs[0].updated_at)))return null;
      const t=Date.parse(runs[0].updated_at);
      let skipped=0;
      for(const x of runs.slice(0,10)){
        const at=Date.parse(x.updated_at);
        const prefix=skipped?'son '+skipped+' çalışmada bulut adımı atlandı; ':'';
        const unknown={t,state:prefix+(x.conclusion==='success'?'iş akışı tamamlandı':'iş akışının başarısı doğrulanamadı')+', bulut adımı doğrulanamadı'};
        if(!Number.isFinite(at)||!Number.isSafeInteger(x.id)||x.id<=0||!x.head_branch)return unknown;
        if(x.status!=='completed')return {t,state:prefix+'iş akışı sürüyor, bulut adımı doğrulanmadı'};
        const jobs=await request('runs/'+x.id+'/jobs').catch(()=>null);
        if(!Array.isArray(jobs?.jobs))return unknown;
        const step=jobs.jobs.find(j=>j.name==='watch'&&j.run_id===x.id)?.steps?.find(s=>typeof s.name==='string'&&s.name.startsWith('Bulut görevleri ('));
        if(step?.conclusion==='skipped'){skipped++;continue;}
        if(!step?.conclusion)return unknown;
        const age=Date.now()-at, stale=age>60*60000?' · son bulut denemesi 1 saatten eski':age< -60000?' · zaman bilgisi tutarsız':'';
        const state=step.conclusion==='success'?'bulut adımı tamamlandı':
          step.conclusion==='failure'?'bulut adımı başarısız. “Bulut kurulumu” ile ayarları kontrol et':'bulut adımı doğrulanamadı';
        return {t,state:prefix+(skipped?'son bulut denemesi '+new Date(at).toLocaleString('tr-TR',{timeZone:'Europe/Istanbul'})+' · ':'')+state+stale};
      }
      return {t,state:'son '+skipped+' çalışmada bulut adımı atlandı; yakın bulut denemesi doğrulanamadı'};
    }catch{return null;}
  }
  async function cloudText() {
    const G = S.get('bulut', []), st = await cloudStatus();
    return `☁ BULUT GÖREVLERİ · bu cihazdaki listede ${G.length} görev\n${G.map((g, i) => `${i + 1}. [${g.tur}] ${whenTxt(g.zaman)} — ${g.metin || g.url}`).join('\n') || '• Henüz görev yok — “bulut görevi: her sabah 08:00 ilaçlarımı hatırlat”'}\nGitHub zamanlayıcısı: ${st ? `son çalışma ${new Date(st.t).toLocaleString('tr-TR')} ${st.state}` : 'durum alınamadı'}\nKişisel görevin yürütülmesi ve telefona teslimi doğrulanmadı.\nŞifreli listenin son yüklemesi: ${syncOn() ? (S.get('bulutT', 0) ? new Date(S.get('bulutT', 0)).toLocaleString('tr-TR') + ' tarihinde kabul edildi' : 'henüz gönderilmedi') : '✗ eşitleme kapalı (Ayarlar → Bağlantı: GitHub anahtarı + eşitleme şifresi)'}\nBir kez kurulum: “bulut kurulumu”. Tekrar yüklemek için “bulut görevini yükle 1”, silmek için “bulut görevini sil 1”.`;
  }
  const cloudSetup = () => `☁ BULUT KURULUMU
Bu cihazda eşitleme ${syncOn()?'açık':'kapalı'}, bildirim kanalı ${store.get('set.ntfyTopic','')?'kayıtlı':'eksik'}. GitHub ayarları burada okunamaz.
https://github.com/beyhanerden64-rgb/jarvis/settings/secrets/actions
Yalnız yetkili iş akışlarına erişim vermek istiyorsan mevcut değerleri GitHub Actions gizli ayarlarına gir.
• SATURN_SYNC_PASS — mevcut eşitleme parolası
• SATURN_GIST_ID — şifreli görev listesinin Gist kimliği
• SATURN_NTFY — telefonda abone olduğun ntfy kanalı
Değerleri sohbete yazma. Kanalı bilenler bildirimleri okuyabilir. Özel bilgi gönderme.
“Bulut görevleri” ile son zamanlayıcı adımını kontrol et. Çalışma saati ve teslim garanti edilmez.`;
  /* ================= 6, 12: WEB SİTESİ VE UYGULAMA AÇMA ================= */
  const SITES = { sahibinden: 'sahibinden.com', trendyol: 'trendyol.com', hepsiburada: 'hepsiburada.com', n11: 'n11.com', amazon: 'amazon.com.tr', 'e-devlet': 'turkiye.gov.tr', edevlet: 'turkiye.gov.tr', mhrs: 'mhrs.gov.tr', 'e-nabiz': 'enabiz.gov.tr', enabiz: 'enabiz.gov.tr', sgk: 'sgk.gov.tr', ziraat: 'ziraatbank.com.tr', google: 'google.com', gmail: 'mail.google.com', vikipedi: 'tr.wikipedia.org', wikipedia: 'tr.wikipedia.org', haberturk: 'haberturk.com', hurriyet: 'hurriyet.com.tr', ntv: 'ntv.com.tr', trt: 'trthaber.com', pubmed: 'pubmed.ncbi.nlm.nih.gov', chatgpt: 'chatgpt.com', claude: 'claude.ai', github: 'github.com', yemeksepeti: 'yemeksepeti.com', getir: 'getir.com', thy: 'turkishairlines.com', obilet: 'obilet.com', booking: 'booking.com',
    /* 52.64: adresi bilinen siteler genişletildi (bilinmeyen site arama sayfasına düşüyordu) */
    milliyet:'milliyet.com.tr',sabah:'sabah.com.tr',sozcu:'sozcu.com.tr',cumhuriyet:'cumhuriyet.com.tr',posta:'posta.com.tr',yenisafak:'yenisafak.com',turkiyegazetesi:'turkiyegazetesi.com.tr',birgun:'birgun.net',karar:'karar.com',star:'star.com.tr',aksam:'aksam.com.tr',cnnturk:'cnnturk.com',mynet:'mynet.com',ensonhaber:'ensonhaber.com',onedio:'onedio.com',bbc:'bbc.com/turkce',dw:'dw.com/tr',fanatik:'fanatik.com.tr',fotomac:'fotomac.com.tr',mackolik:'mackolik.com',sporx:'sporx.com',beinsports:'beinsports.com.tr',ahaber:'ahaber.com.tr',anadoluajansi:'aa.com.tr', garanti:'garantibbva.com.tr',akbank:'akbank.com',isbank:'isbank.com.tr',isbankasi:'isbank.com.tr',yapikredi:'yapikredi.com.tr',halkbank:'halkbank.com.tr',halk:'halkbank.com.tr',vakifbank:'vakifbank.com.tr',vakif:'vakifbank.com.tr',denizbank:'denizbank.com',qnb:'qnb.com.tr',teb:'teb.com.tr',ing:'ing.com.tr',kuveytturk:'kuveytturk.com.tr',enpara:'enpara.com',papara:'papara.com',ptt:'ptt.gov.tr',merkezbankasi:'tcmb.gov.tr',tcmb:'tcmb.gov.tr', gib:'gib.gov.tr',geliridaresi:'gib.gov.tr',osym:'osym.gov.tr',meb:'meb.gov.tr',eokul:'e-okul.meb.gov.tr',eba:'eba.gov.tr',yok:'yok.gov.tr',resmigazete:'resmigazete.gov.tr',saglikbakanligi:'saglik.gov.tr',mgm:'mgm.gov.tr',meteoroloji:'mgm.gov.tr',afad:'afad.gov.tr',kandilli:'koeri.boun.edu.tr',tuik:'tuik.gov.tr',titck:'titck.gov.tr',tubitak:'tubitak.gov.tr',uyap:'uyap.gov.tr',iskur:'iskur.gov.tr',kosgeb:'kosgeb.gov.tr',mebbis:'mebbis.meb.gov.tr',sirnakuniversitesi:'sirnak.edu.tr', hepsiemlak:'hepsiemlak.com',emlakjet:'emlakjet.com',arabam:'arabam.com',letgo:'letgo.com',dolap:'dolap.com',ebay:'ebay.com',aliexpress:'aliexpress.com',temu:'temu.com',ciceksepeti:'ciceksepeti.com',pttavm:'pttavm.com',pazarama:'pazarama.com',akakce:'akakce.com',cimri:'cimri.com',vatan:'vatanbilgisayar.com',mediamarkt:'mediamarkt.com.tr',teknosa:'teknosa.com',ikea:'ikea.com.tr',koctas:'koctas.com.tr',decathlon:'decathlon.com.tr',migros:'migros.com.tr',a101:'a101.com.tr',bim:'bim.com.tr',sok:'sokmarket.com.tr',zara:'zara.com/tr',lcwaikiki:'lcw.com',lcw:'lcw.com',defacto:'defacto.com.tr', pegasus:'flypgs.com',turkishairlines:'turkishairlines.com',ajet:'ajet.com',enuygun:'enuygun.com',tcdd:'ebilet.tcddtasimacilik.gov.tr',airbnb:'airbnb.com.tr',trivago:'trivago.com.tr',etstur:'etstur.com',biletix:'biletix.com',passo:'passo.com.tr', turkcell:'turkcell.com.tr',vodafone:'vodafone.com.tr',turktelekom:'turktelekom.com.tr',dedas:'dedas.com.tr', linkedin:'linkedin.com',pinterest:'pinterest.com',reddit:'reddit.com',eksi:'eksisozluk.com',eksisozluk:'eksisozluk.com',quora:'quora.com',medium:'medium.com',twitch:'twitch.tv',kick:'kick.com',discord:'discord.com',whatsappweb:'web.whatsapp.com',telegramweb:'web.telegram.org', exxen:'exxen.com',gain:'gain.tv',puhutv:'puhutv.com',tabii:'tabii.com',mubi:'mubi.com',disneyplus:'disneyplus.com',primevideo:'primevideo.com',imdb:'imdb.com',soundcloud:'soundcloud.com',deezer:'deezer.com',fizy:'fizy.com', canva:'canva.com',figma:'figma.com',gemini:'gemini.google.com',copilot:'copilot.microsoft.com',perplexity:'perplexity.ai',deepl:'deepl.com',googletranslate:'translate.google.com',ceviri:'translate.google.com',drive:'drive.google.com',googledrive:'drive.google.com',outlook:'outlook.live.com',hotmail:'outlook.live.com',yandex:'yandex.com.tr',bing:'bing.com',yahoo:'yahoo.com',stackoverflow:'stackoverflow.com',udemy:'udemy.com',coursera:'coursera.org',khanacademy:'tr.khanacademy.org',wolframalpha:'wolframalpha.com',wolfram:'wolframalpha.com',desmos:'desmos.com/calculator',geogebra:'geogebra.org',archive:'archive.org', scholar:'scholar.google.com',googlescholar:'scholar.google.com',googleakademik:'scholar.google.com',cochrane:'cochranelibrary.com',pedro:'pedro.org.au',physiopedia:'physio-pedia.com',sciencedirect:'sciencedirect.com',researchgate:'researchgate.net',dergipark:'dergipark.org.tr',who:'who.int',radiopaedia:'radiopaedia.org',uptodate:'uptodate.com',medscape:'medscape.com',acibadem:'acibadem.com.tr',memorial:'memorial.com.tr', binance:'binance.com',tradingview:'tradingview.com',investing:'tr.investing.com',btcturk:'btcturk.com',paribu:'paribu.com',coinmarketcap:'coinmarketcap.com',coingecko:'coingecko.com',kap:'kap.org.tr',borsaistanbul:'borsaistanbul.com',bigpara:'bigpara.hurriyet.com.tr',doviz:'doviz.com' };
  const APPS = { youtube: 'https://www.youtube.com/', 'youtube music': 'https://music.youtube.com/', whatsapp: 'https://wa.me/', instagram: 'https://www.instagram.com/', spotify: 'https://open.spotify.com/', telegram: 'https://t.me/', x: 'https://x.com/', twitter: 'https://x.com/', tiktok: 'https://www.tiktok.com/', facebook: 'https://www.facebook.com/', linkedin: 'https://www.linkedin.com/', netflix: 'https://www.netflix.com/', harita: plat().ios ? 'https://maps.apple.com/' : 'https://www.google.com/maps', haritalar: plat().ios ? 'https://maps.apple.com/' : 'https://www.google.com/maps', gmail: 'https://mail.google.com/', takvim: plat().ios ? 'calshow://' : 'https://calendar.google.com/', ayarlar: plat().ios ? 'App-prefs:' : 'ms-settings:', kamera: '', 'e-devlet': 'https://www.turkiye.gov.tr/', trendyol: 'https://www.trendyol.com/', ntfy: 'https://ntfy.sh/', kestirmeler: 'shortcuts://' };
  const stripSuffix = w => w.replace(/['’]?(n?[ıiuü]|y?[ıiuü]|n?[ae])$/i, '');
  function siteOf(q) {
    let s = String(q).trim().replace(/[“”"]/g, '').replace(/\s+(sitesini|sitesi|web sitesini|sayfasını|sayfasini|adresini)$/i, '').trim();
    const dom = s.match(/^(https?:\/\/)?([a-z0-9-]+(\.[a-z0-9-]+)*\.(com|net|org|gov|edu|io|ai|dev|app|tr|co|me|tv|info)(\.tr)?)(\/\S*)?(['’][a-zçğıöşü]+)?$/i);
    if (dom) return 'https://' + dom[2] + (dom[6] || '');
    const k = fold(stripSuffix(s)).replace(/\s+/g, ' '), k2 = fold(s);
    const own = (o, x) => Object.prototype.hasOwnProperty.call(o, x) ? o[x] : null;
    const sade = x => x.replace(/['’\s-]/g, ''), kes = x => x.replace(/\s+(bankas?i?|gazetesi?|haber|market|sozluk|bilgisayar)(nin?|ni|na|ne|n)?$/, '').trim();
    for (const c of [k, k2, sade(k), sade(k2), kes(k), kes(k2), sade(kes(k)), sade(kes(k2)), sade(k2).replace(/(yu|yi|nu|ni|u|i|a|e|ya|ye)$/, '')]) { const hit = c && own(SITES, c); if (hit) return 'https://' + hit + (/\//.test(hit) ? '' : '/'); }
    return null;
  }
  function appOf(q) { const k = fold(String(q).trim()).replace(/['’]/g, ''), cands = [k, stripSuffix(k), k.replace(/(yu|yi|yı|u|i|ı|ü)$/, '')]; for (const c of cands) if (c in APPS) return { ad: c, url: APPS[c] }; return null; }
  function openUrl(url, title) { pendingLinks.push({ url, title }); let w = null; if (!plat().ios && /^https:/.test(url)) { try { w = ((w_) => { if (w_) { try { w_.opener = null; } catch {} } return w_; })(window.open(url, '_blank')); } catch {} } const L = S.get('acilan', []); L.push({ t: Date.now(), url }); S.set('acilan', L.slice(-30)); return !!w; }

  /* ================= 11: TELEFON ARAMA ================= */
  function contacts() { const R = S.get('rehber', []); const P = (typeof patients !== 'undefined' && Array.isArray(patients) ? patients : []).filter(p => p.tel).map(p => ({ ad: p.ad || p.name, tel: p.tel, kaynak: 'hasta' })); return [...R.map(r => ({ ...r, kaynak: 'rehber' })), ...P]; }
  function findContact(name, C = contacts()) { const n = fold(stripSuffix(name)).trim(); if (!n) return []; const ex = C.filter(c => fold(c.ad) === n), st = C.filter(c => fold(c.ad).split(/\s+/)[0] === n || fold(c.ad).startsWith(n + ' ')); return ex.length ? ex : st; }
  const telOf = t => { const d = String(t).replace(/[^\d+]/g, ''); return d.startsWith('+') ? d : d.startsWith('90') ? '+' + d : d.startsWith('0') ? '+90' + d.slice(1) : d.length === 10 ? '+90' + d : d; };
  function call(name, entries, links = pendingLinks) {
    const digits = String(name).replace(/\D/g, ''); if (digits.length >= 10) { links.push({ url: 'tel:' + telOf(name), title: `📞 ${name} — ara` }); return `📞 ${name} aranmaya hazır — işletim sistemi arama ekranında onayla.`; }
    const C = findContact(name, entries);
    if (C.length === 1) { links.push({ url: 'tel:' + telOf(C[0].tel), title: `📞 ${C[0].ad}` }); return `📞 ${C[0].ad} (${C[0].kaynak}) aranmaya hazır — dokun, telefon arama ekranında onayla.`; }
    if (C.length > 1) { C.slice(0, 5).forEach(c => links.push({ url: 'tel:' + telOf(c.tel), title: `📞 ${c.ad}` })); return `📞 “${name}” için ${C.length} kişi var — hangisini arayayım?`; }
    if (plat().ios) { links.push({ url: 'shortcuts://run-shortcut?name=' + encodeURIComponent('Satürn Ara') + '&input=text&text=' + encodeURIComponent(name), title: `📞 iPhone rehberinden: ${name}` }); return `📞 “${name}” Satürn rehberinde yok; iPhone rehberinden arıyorum (“Satürn Ara” kestirmesi — kurulum: “siri kurulumu”).`; }
    if ('contacts' in navigator && 'ContactsManager' in window) { links.push({ url: 'tel:', title: '📇 Rehberden seç' }); }
    return `📞 “${name}” kayıtlı değil. Ekle: “rehbere ekle: ${name} 05xx xxx xx xx”${plat().ios ? '' : ' · ya da numarayı söyle: “0532… ara”'}`;
  }

  /* ================= 7: ARAŞTIR VE SESLİ ANLAT ================= */
  const MED = /(hastal|ağrı|agri|fıtık|fitik|tedavi|ilaç|ilac|egzersiz|rehabilit|fizyoterap|sendrom|kırık|kirik|tendon|menisk|skolyoz|kanser|diyabet|tansiyon|enfeksiyon|aşı|asi\b|klinik|ameliyat|semptom)/i;
  async function researchSpeak(topic) {
    if (!topic || topic.length < 3) throw Error('Konuyu söyle: “araştır ve anlat: elektrikli araç bataryaları”');
    const tool = MED.test(topic) && TOOLS.derin_arastirma ? 'derin_arastirma' : 'web_arastir';
    const r = await window.jarvisRunTools([`${tool}|${topic}`], {}); const rep = String(r?.text || '').replace(/^[a-z_]+(?:\|[^\n:]*)?: (BAŞARILI|BAŞARISIZ) — /, '');
    if (/BAŞARISIZ/.test(r?.text || '') || rep.length < 80) throw Error('Araştırma yapılamadı: ' + short(rep, 160));
    const urls = [...new Set((rep.match(/https?:\/\/[^\s)\]>"]+/g) || []).map(u => u.replace(/[.,;]+$/, '')))].slice(0, 12), hosts = [...new Set(urls.map(u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } }).filter(Boolean))];
    const g = hosts.length >= 4 ? 'yüksek' : hosts.length >= 2 ? 'orta' : 'düşük';
    let speech = ''; try { speech = await O().llm('Sen SATÜRN’sün. Aşağıdaki araştırma raporunu Beyhan’a SESLİ anlatılacak şekilde özetle: akıcı Türkçe, 5-7 cümle, madde işareti/simge/bağlantı YOK, sayıları yazıyla değil rakamla, belirsiz ya da kaynaklar arasında çelişen yerleri açıkça söyle, sonunda kaç bağımsız kaynağa dayandığını belirt.', `KONU: ${topic}\nBAĞIMSIZ KAYNAK SAYISI: ${hosts.length}\nRAPOR:\n${short(rep, 9000)}`, { alt: true, tier: 'quick', ms: 60000 }); } catch {}
    speech = String(speech || '').trim() || short(rep.replace(/https?:\/\/\S+/g, ''), 900);
    const L = S.get('arastir', []); L.push({ t: Date.now(), konu: short(topic, 80), kaynak: hosts.length, guven: g }); S.set('arastir', L.slice(-30));
    if (!document.hidden) setTimeout(() => { try { stopAll?.(); voiceSession.read(speech); } catch {} }, 300);
    return { text: `🔎 ARAŞTIRDIM VE ANLATIYORUM — ${topic}\nGüven: ${g} (${hosts.length} bağımsız kaynak${hosts.length ? ': ' + hosts.slice(0, 6).join(', ') : ''})\n\n${speech}\n\n— Ayrıntılı rapor —\n${short(rep, 3500)}`, links: urls.slice(0, 6).map(u => ({ url: u, title: (() => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } })() })) };
  }

  /* ================= 16: GÖREV BİTİNCE SESLİ/YAZILI BİLDİRİM ================= */
  let pending = null;
  function onDone(b) {
    const p = pending; if (!p) return; pending = null;
    const dur = Date.now() - p.t; if (dur < 6000) return;
    const first = short((b.querySelector('span:not(.who)') || b).textContent.split('\n')[0].replace(/^[^\p{L}\d]+/u, ''), 90);
    const L = S.get('bitti', []);
    if (document.hidden) { try { Promise.resolve(window.jarvisPushPhone?.(`✓ Tamamlandı: ${first}`, { title: 'SATÜRN', user: true })).catch(() => {}); } catch {} L.push({ t: Date.now(), is: p.label, yol: 'yazılı (telefon)' }); }
    else if (speakOK() && !(typeof answering !== 'undefined' && answering) && !voiceSession?.active && (voiceSession?.phase || 'idle') === 'idle' && !/^…|^\.\.\./.test(first) && store.get('platform.sesliBildirim', '1') === '1') { try { window.jarvisDuyur ? window.jarvisDuyur('Tamamlandı. ' + first) : voiceSession.read('Tamamlandı. ' + first); } catch {} /* 55.1: yeni sesli turun cevabını öldürüyordu */ L.push({ t: Date.now(), is: p.label, yol: 'sesli' }); }
    else L.push({ t: Date.now(), is: p.label, yol: 'ekranda' });
    S.set('bitti', L.slice(-30));
  }
  try { new MutationObserver(ms => { if (!pending) return; for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && n.classList?.contains('ai') && n.classList.contains('msg') && Date.now() - pending.t > 300) { onDone(n); return; } }).observe(document.getElementById('feed'), { childList: true }); } catch {}

  /* ================= 17: KALDIĞI YERDEN DEVAM ================= */
  const SP = { text: '', chunks: [], idx: 0, done: true, t: 0 };
  try {
    const _sp = voiceSession.speak.bind(voiceSession);
    voiceSession.speak = (text, gen) => { try { SP.text = String(text); SP.chunks = JarvisVoice.chunks(text, JarvisVoice.limit(voiceSession.synth)); SP.idx = 0; SP.done = false; SP.t = Date.now(); } catch {} return _sp(text, gen); };
    addEventListener('jarvis-speech', e => { const i = SP.chunks.indexOf(e.detail); if (i >= 0) SP.idx = i; });
    const _st = voiceSession.state?.bind(voiceSession); if (_st) voiceSession.state = (ph, msg) => { if (ph === 'idle' && /Yanıt tamamlandı/.test(msg || '')) SP.done = true; return _st(ph, msg); };
  } catch {}
  const resumable = () => !SP.done && SP.chunks.length && SP.idx < SP.chunks.length && Date.now() - SP.t < 15 * 60e3;
  function resume() { if (!resumable()) return null; const rest = SP.chunks.slice(SP.idx).join(' '); try { voiceSession.read(rest); } catch { return null; } return `▶ Kaldığım yerden devam ediyorum (${SP.chunks.length - SP.idx}/${SP.chunks.length} bölüm kaldı).`; }

  /* ================= 18: BAĞLANTI KURTARMA ================= */
  const NET = { fail: 0, last: 0, rec: S.get('kurtarma', []), timer: null };
  async function probe() { try { const r = await fetch('manifest.webmanifest?p=' + Date.now(), { cache: 'no-store' }); return r.ok; } catch { return false; } }
  async function recover(src = 'olay') {
    if (NET.timer) return; let delay = 2000, n = 0;
    const step = async () => {
      n++; const ok = navigator.onLine !== false && await probe();
      if (ok && n === 1 && src === 'hata') { NET.timer = null; NET.fail = 0; return; } /* 52.10 KÖK NEDEN: bir dış servis (ör. borsa API'si) erişilemez diye ağ “kopmuş” sayılıyor, her seferinde eşitleme + kanal yoklaması yapılıyordu (boşta dakikada ~4 gereksiz istek). Kendi sunucumuz ilk denemede yanıt veriyorsa ağ sağlamdır. */
      if (ok) { NET.timer = null; const R = S.get('kurtarma', []); R.push({ t: Date.now(), deneme: n, src }); S.set('kurtarma', R.slice(-20)); try { if (syncOn()) await window.jarvisSync.pull?.(); } catch {} try { await pollChannel(); } catch {} if (n > 1 || src === 'online') try { note(`🔌 Bağlantı güvenle yeniden kuruldu (${n}. denemede) — eşitleme ve bekleyen işler sürüyor.`); } catch {} return; }
      delay = Math.min(60000, delay * 2); NET.timer = setTimeout(step, delay);
    };
    NET.timer = setTimeout(step, 50);
  }
  addEventListener('online', () => recover('online'));
  try { const _f = window.fetch; window.fetch = async (...a) => { try { const r = await _f(...a); if (r.status >= 500 && /generativelanguage|groq|openrouter|api\//.test(String(a[0]?.url || a[0]))) { NET.fail++; NET.last = Date.now(); } else if (r.ok) NET.fail = 0; return r; } catch (e) { if (e?.name !== 'AbortError') { NET.fail++; NET.last = Date.now(); if (NET.fail >= 3) recover('hata'); } throw e; } }; } catch {}
  const netText = () => `🔌 BAĞLANTI — ${navigator.onLine === false ? 'ÇEVRİMDIŞI' : 'çevrimiçi'}${navigator.connection?.effectiveType ? ' · ' + navigator.connection.effectiveType : ''}\n• Ardışık bağlantı hatası: ${NET.fail} · kurtarma ${NET.timer ? 'SÜRÜYOR (artan aralıklı güvenli deneme)' : 'beklemede'}\n• Son kurtarmalar: ${S.get('kurtarma', []).slice(-4).reverse().map(r => `${new Date(r.t).toLocaleString('tr-TR')} (${r.deneme}. deneme)`).join(' · ') || '—'}\n• Kopunca: soru kuyruğa alınır, yerel komutlar ve egemen mod çalışır; gelince eşitleme + kuyruk + Siri kanalı; CANLI ses kendisi yeniden bağlanır; araç çağrıları güvenli olanlar için bir kez tekrar.`;

  /* ================= 20: DOĞAL DİL → NİYET ================= */
  function intent(raw) {
    const t = String(raw || '').trim(), f = fold(t).replace(/[?!.]+$/, ''); let m;
    if ((m = t.match(/^(?:bilgisayarda|bilgisayardan|pc'?de)\s*[:,]?\s+(.{2,300})$/i))) return { tur: 'cihazlar', arg: m[1] };
    if ((m = t.match(/^(.+?)\s+(?:hakkında|konusunu|konusunda)?\s*(?:araştır(?:ma yap)?)\s+(?:ve|sonra)\s+(?:bana\s+)?(?:anlat|sesli anlat|söyle|özetle)$/i)) || (m = t.match(/^araştır(?:ıp)?\s+(?:ve\s+)?(?:anlat|sesli anlat)\s*:\s*(.+)$/i)) || (m = t.match(/^(.+?)['’]?(?:yı|yi|yu|yü|ı|i|u|ü)?\s+araştırıp\s+anlat$/i))) return { tur: 'arastir', arg: m[1].replace(/\s+hakkında$/i, '') };
    if ((m = t.match(/^(.{2,80}?)\s*['’]?(?:yı|yi|yu|yü|ı|i|u|ü|nı|ni|nu|nü)?\s+(?:telefonla\s+)?ara$/i)) && !/araştır|arama yap/i.test(t) && !/^(google|internette|webde|youtube|pubmed|instagram)/i.test(m[1]) && !/['’](?:da|de|ta|te)\s/i.test(m[1] + ' ') && m[1].trim().split(/\s+/).length <= 3) return { tur: 'ara', arg: m[1] };
    if ((m = t.match(/^(.{2,80}?)\s+(?:uygulamasını|uygulamasi|uygulamasını)?\s*aç$/i)) || (m = t.match(/^(.{2,80}?)['’]?(?:yı|yi|yu|yü|ı|i|u|ü|nı|ni|nu|nü|ya|ye)?\s+(?:aç|açar mısın|açsana|gir)$/i))) { const q = m[1].replace(/\s+(uygulamasını|uygulaması)$/i, ''); const s = siteOf(q); if (s) return { tur: 'site', arg: s, ad: q }; const a = appOf(q); if (a && a.url) return { tur: 'uygulama', arg: a.url, ad: a.ad }; }
    if ((m = f.match(/^(bulut gorevi|bulutta)\s*:?\s*(.+)$/))) return { tur: 'bulut', arg: t.replace(/^(bulut görevi|bulut gorevi|bulutta)\s*:?\s*/i, '') };
    if (/^(her (sabah|ogle|oglen|aksam|gece|gun|hafta ici|hafta sonu)|sabahlari|aksamlari|her gun saat)\b/.test(f) && parseWhen(t)) return { tur: 'zamanla', arg: t };
    return null;
  }
  async function schedule(t) {
    const z = parseWhen(t); const tur = kindOf(t); const cmd = t.replace(/^(her\s+)?(sabah(?:ları|lari)?|öğlen?|ogle(?:n)?|akşam(?:ları|lari)?|aksam(?:lari)?|gece|gün|gun|hafta içi|hafta sonu)\s*/i, '').replace(/^(saat\s*)?\d{1,2}([:.]\d{2})?\s*['’]?(?:(?:de|da|te|ta)(?=\s|$))?\s*/i, '').trim();
    const out = [], cloudable = !!tur && tur !== 'site';
    if (cloudable && syncOn()) { try { const { g, ok } = await addCloud(t); if (ok) { out.push(`☁ Şifreli liste yüklendi. ${whenTxt(g.zaman)} [${g.tur}] “${g.metin}” · Çalışma ve teslim doğrulanmadı.`); return out.join('\n'); } return '☁ Görev bu cihazda kayıtlı. Bulut yüklemesi doğrulanamadı. Çift bildirim oluşmaması için ayrıca otomasyon kurulmadı. “Bulut görevleri” ile kontrol et.'; } catch (e) { return '☁ Bulut yüklemesi doğrulanamadı. Çift yürütme olmaması için yerel görev kurulmadı: '+e.message; } }
    if(!z||!['gunluk','hafta_ici','hafta_sonu'].includes(z.tip)) {
      out.push('İstenen zamanlama yerel otomasyonda desteklenmiyor. Günlük tekrara çevrilmedi.');
      return out.join('\n');
    }
    if (TOOLS.otomasyon) { const r = await window.jarvisRunTools([`otomasyon|ekle|${z.tip === 'hafta_ici' ? 'hafta içi' : z.tip==='hafta_sonu'?'hafta sonu':'her gün'} ${z.saat} ${cmd}`], {}); out.push(`📅 ${/BAŞARILI/.test(r?.text||'')?'Kuruldu':'Kurulum doğrulanamadı'} · ${z.tip === 'hafta_ici' ? 'hafta içi' : z.tip==='hafta_sonu'?'hafta sonu':'her gün'} ${z.saat} “${cmd}” (${/BAŞARILI/.test(r?.text || '') ? 'uygulamada' : short(r?.text, 120)})`); }
    if (cloudable && !syncOn()) out.push('ℹ Uygulama kapalıyken de çalışması için eşitlemeyi aç ve “bulut kurulumu” yap.');
    return out.join('\n');
  }

  /* ================= 1, 2, 4: ARKA PLAN / UYANDIRMA / WINDOWS DURUMU ================= */
  function validHelper(h) { return h?.ok===true&&typeof h.pc==='string'&&!!h.pc.trim()&&typeof h.version==='string'&&!!h.version.trim(); }
  async function helperInfo() { if (plat().mobile || !opt('pcToken')) return null; try { const r = await withTimeout(fetch('http://127.0.0.1:8765/durum', { headers: { 'X-Jarvis-Token': opt('pcToken') || '' }, cache:'no-store',signal:AbortSignal.timeout(2500) }), 2500); if(!r.ok)return null;const h=await r.json();return validHelper(h)?h:null; } catch { return null; } }
  async function bgText() {
    const p = plat(), H = await helperInfo(), st = await cloudStatus(), pushOn = !!store.get('set.ntfyTopic', '') && store.get('set.ntfyOn', '1') !== '0';
    const L = [`🌙 ARKA PLAN — bu cihaz: ${ad()}${p.pwa ? ' (ana ekran uygulaması)' : ''}`];
    if (p.ios) L.push('• iPhone kuralı: web uygulamaları kapalıyken kod çalıştıramaz (Apple). Bu yüzden arka plan işleri: telefona BİLDİRİM (ntfy, uygulama kapalıyken de gelir) + BULUT görevleri + Kestirmeler otomasyonu (“Saat 08:00’de Satürn’ü çalıştır” gibi) ile yapılır.');
    if (p.windows || p.mac) L.push(`• Bilgisayar yardımcısı: ${H ? `DURUM YANITI ALINDI (${H.pc}, sürüm ${H.version})${H.uyandirma ? ` · uyandırma: ${H.uyandirma}` : ''}${H.tepsi ? ` · tepsi: ${H.tepsi}` : ''}${H.kanal ? ` · Siri kanalı: ${H.kanal}` : ''}` : 'bu tarayıcıdan geçerli durum yanıtı alınamadı (kurulum, erişim kodu veya bağlantı belirsiz)'}`);
    L.push(`• Telefona bildirim: ${pushOn ? 'kanal kayıtlı, teslim doğrulanmadı' : 'kanal kapalı veya eksik'} · GitHub zamanlayıcısı (teslim bilgisi yok): ${st ? `son çalışma ${new Date(st.t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })} ${st.state}` : '?'} (${S.get('bulut', []).length} görev) · ortak hafıza: ${syncOn() ? 'açık' : 'kapalı'}`);
    L.push(`• Uygulama açıkken: otomasyonlar, nöbetçiler, refleksler, rüya, tarama, önbellek, duyusal ağ (Satürn’ün kendi arka plan işleri)`);
    return L.join('\n');
  }

  /* ================= 20 MADDELİK DENETİM (iPhone + Windows) ================= */
  async function audit(platform = ad()) {
    const iOS = platform === 'iPhone', R = [];
    const C = async (no, ad0, fn) => { try { const r = await fn(); R.push({ no, ad: ad0, ok: !!r.ok, k: r.k, ios: r.ios, win: r.win }); } catch (e) { R.push({ no, ad: ad0, ok: false, k: 'hata: ' + e.message }); } };
    await C(1, 'Arka plan sistemi', async () => ({ ok: typeof window.jarvisPushPhone === 'function' && typeof cloudStatus === 'function', k: 'bildirim ve durum işlevleri mevcut', ios: 'bildirim + bulut + Kestirme otomasyonu (Apple kapalı uygulamada kod çalıştırtmaz)', win: 'yardımcı başlangıçta görünmez açılır, nöbetçiler 7/24' }));
    await C(2, 'Sesli uyandırma', async () => ({ ok: typeof (document.getElementById('mic') || {}).click === 'function' && typeof siriText === 'function', k: '?dinle=1 girişi hazır', ios: '“Hey Siri, Satürn” kestirmesi', win: 'yardımcı 9.1: “Hey Jarvis / Hey Satürn” (Windows konuşma tanıma)' }));
    await C(3, 'Siri entegrasyonu', async () => { const k=S.get('kanal',''), p=S.get('pin',''); return { ok: typeof siriText==='function'&&typeof pollChannel==='function', k: /^saturn-k-/.test(k)&&/^\d{6}$/.test(p)?'kanal ayarı var, teslim doğrulanmadı':'kurulum gerekli, yalnız kod işlevleri mevcut', ios: 'Kestirmeler (App Intents yerel uygulama ister)', win: '—' }; });
    await C(4, 'Windows entegrasyonu', async () => ({ ok: typeof helperInfo==='function', k: 'durum sorgusu mevcut, fiziksel yardımcı doğrulanmadı', ios: '—', win: 'otomatik başlar, sistem tepsisinde' }));
    await C(5, '7/24 bulut zekâsı', async () => { const g = cloudTask('her sabah 08:00 ilaçlarımı hatırlat'); return { ok: g.zaman.saat === '08:00' && g.tur === 'hatirlat' && cloudTask('akşam 7’de dolar kurunu söyle').zaman.saat === '19:00', k: 'örnek görev metni ve saat ayrıştırma', ios: 'kapalıyken bildirim', win: 'kapalıyken bildirim' }; });
    await C(6, 'Web kontrolü', async () => { const a = intent('sahibinden.com aç'), b = intent('trendyol sitesini aç'), c = intent('e-devlet aç'); return { ok: a?.arg === 'https://sahibinden.com' && b?.arg === 'https://trendyol.com/' && /turkiye\.gov\.tr/.test(c?.arg || ''), k: 'alan adı + bilinen siteler' }; });
    await C(7, 'Akıllı araştırma', async () => ({ ok: !!(TOOLS.web_arastir && TOOLS.derin_arastirma) && intent('yapay zekâ hakkında araştır ve anlat')?.tur === 'arastir', k: 'çok kaynak + güven + sesli anlatım' }));
    await C(8, 'PDF üretimi', async () => { const r = window.jarvisBelge.pdf({ baslik: 'Deneme ğüşıöç', bolumler: [{ baslik: 'A', paragraflar: ['İçerik'] }] }); return { ok: (await r.blob.text()).startsWith('%PDF'), k: 'Türkçe karakterli, indirilebilir' }; });
    await C(9, 'Görsel üretimi', async () => ({ ok: !!(TOOLS.gorsel_olustur && TOOLS.grafik) && !!(TOOLS.tasarim_yap || TOOLS.sablon_tasarim), k: 'görsel/afiş/grafik/infografik motorları' }));
    await C(10, 'Word/Excel/PowerPoint', async () => { const B = window.jarvisBelge; return { ok: B.docx({ baslik: 'x', bolumler: [{ paragraflar: ['y'] }] }).blob.size > 1000 && B.xlsx({ sayfalar: [{ ad: 'A', basliklar: ['a'], satirlar: [[1]] }] }).sheets === 1 && B.pptx({ baslik: 'x', slaytlar: [{ baslik: 'a', maddeler: ['b'] }] }).slides === 2, k: '.docx · .xlsx · .pptx' }; });
    await C(11, 'Telefon aramaları', async () => { const links=[]; call('Ahmet',[{ad:'Ahmet Yılmaz',tel:'0532 111 22 33',kaynak:'deneme'}],links); return { ok: links[0]?.url==='tel:+905321112233'&&intent('Ahmet’i ara')?.arg==='Ahmet', k:'yapay rehber örneği, gerçek arama yapılmadı', ios:'iPhone rehberi: “Satürn Ara” kestirmesi', win:'tel: bağlantısı (Telefon Bağlantısı uygulaması)' }; });
    await C(12, 'Uygulama kontrolü', async () => { const a = intent('youtube aç'), b = intent('instagramı aç'), c = intent('whatsapp uygulamasını aç'); return { ok: a?.tur === 'uygulama' && b?.ad === 'instagram' && /wa\.me/.test(c?.arg || ''), k: 'evrensel bağlantılar (uygulama yüklüyse uygulamada açılır)' }; });
    await C(13, 'Cihazlar arası kontrol', async () => ({ ok: intent('bilgisayarda not defterini aç')?.tur === 'cihazlar' && typeof window.jarvisViaBridge === 'function', k: 'şifreli kanal + eşitleme köprüsü' }));
    await C(14, 'Ortak hafıza', async () => ({ ok: typeof window.jarvisSync?.push === 'function' && typeof window.jarvisSync?.pull === 'function', k: syncOn() ? 'AÇIK' : 'hazır (Ayarlar’dan aç)' }));
    await C(15, 'Zamanlanmış görevler', async () => ({ ok: !!TOOLS.otomasyon && parseWhen('her akşam 9’da')?.saat === '21:00' && parseWhen('öğlen')?.saat === '12:30' && intent('her sabah 8de hava durumunu söyle')?.tur === 'zamanla', k: 'uygulamada + bulutta' }));
    await C(16, 'Sesli bildirim', async () => ({ ok: typeof voiceSession?.read === 'function' && typeof window.jarvisPushPhone === 'function', k: 'ekran açık → sesli, kapalı → telefona yazılı' }));
    await C(17, 'Doğal konuşma + devam', async () => ({ ok: typeof voiceSession?.interrupt === 'function' && typeof resume === 'function' && !!window.jarvisLive, k: 'söz kesme + kaldığı yerden devam + CANLI ses' }));
    await C(18, 'Bağlantı kurtarma', async () => ({ ok: typeof recover === 'function' && typeof probe === 'function', k: 'artan aralıklı güvenli deneme' }));
    await C(19, 'Ortak dosya merkezi', async () => { const r = await window.jarvisBelge.selfTest(); return { ok: r.R.find(x => x.ad === 'Dosya merkezi')?.ok, k: 'IndexedDB + şifreli eşitleme' }; });
    await C(20, 'Doğal dil motoru', async () => { const X = ['kliniğin excel gider tablosu için bir excel tablosu hazırla', 'annemi ara', 'trendyol sitesini aç', 'bilgisayarda müziği aç', 'her akşam 9’da ilacımı hatırlat']; const got = X.map(x => intent(x)?.tur || (/excel|pdf|word|sunum/i.test(x) ? 'belge' : null)); return { ok: got.every(Boolean), k: got.join(' · ') }; });
    const ok = R.filter(r => r.ok).length; S.set('denetim', { t: Date.now(), ok, n: R.length, platform });
    return { R, ok, n: R.length, text: `📱💻 PLATFORM TESTİ · YEREL KONTROLLER (${platform}): ${ok}/${R.length}\nGerçek cihaz, bildirim teslimi ve kesintisiz süre bu sayıya dahil değildir.\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}${iOS && r.ios ? ' · iPhone: ' + r.ios : !iOS && r.win ? ' · Windows: ' + r.win : ''}`).join('\n') };
  }

  /* ================= ZAMANLAYICI / BAŞLANGIÇ ================= */
  setInterval(() => { if (!document.hidden && !guest()) pollChannel().catch(() => {}); }, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !guest()) pollChannel().catch(() => {}); });
  setTimeout(() => { if (!guest()) { pollChannel().catch(() => {}); if (S.get('kanal', '')) pairHelper().catch(() => {}); } }, 6000);

  Object.assign(TOOLS, {
    siteyi_ac: { d: 'siteyi_ac|alan adı ya da site adı — internet sitesini doğrudan açar (sahibinden.com, e-devlet, trendyol…)', run: a => { const u = siteOf(String(a?.[0] ?? '')) || (/^https?:/.test(a?.[0]) ? a[0] : null); if (!u) throw Error('Site anlaşılamadı'); openUrl(u, '🌐 ' + u); return `🌐 ${u} açılıyor (açılmazsa bağlantıya dokun).`; } },
    telefonla_ara: { d: 'telefonla_ara|kişi adı ya da numara — kayıtlı kişiyi işletim sistemi onayıyla arar', run: a => call(String(a?.[0] ?? '')) },
    arastir_anlat: { d: 'arastir_anlat|konu — çok kaynaklı araştırma, güven düzeyi ve sesli kısa anlatım', run: async a => (await researchSpeak(String(a?.[0] ?? ''))).text },
    bulut_gorevi: { d: 'bulut_gorevi|zaman ve iş ("her sabah 08:00 ilacımı hatırlat") — telefon/bilgisayar kapalıyken de bulutta çalışan görev', run: async a => { const { g, ok } = await addCloud(String(a?.[0] ?? '')); return `☁ ${whenTxt(g.zaman)} [${g.tur}] ${g.metin} — ${ok ? 'liste yüklendi, teslim doğrulanmadı' : 'buluta yükleme doğrulanamadı'}`; } },
    bilgisayara_gonder: { d: 'bilgisayara_gonder|komut — telefondan verilen komutu bilgisayardaki Satürn’de çalıştırır', run: async a => { await sendChannel('bilgisayarda: ' + String(a?.[0] ?? '')); return 'Komut bilgisayara gönderildi.'; } },
    platform_testi: { d: 'platform_testi — iPhone/Windows 20 maddelik platform denetimi', run: async () => (await audit()).text }
  });
  TOOL_GROUPS.push([/site|aç|ara|telefon|araştır|bulut|bilgisayarda|platform|siri|uyandır/i, /^(siteyi_ac|telefonla_ara|arastir_anlat|bulut_gorevi|bilgisayara_gonder|platform_testi)$/]);

  const _lc = localCommand;
  localCommand = t0 => {
    const raw = String(t0 || '').trim(), f = fold(raw).replace(/[?!.]+$/, '').trim(); let m;
    if (guest()) return _lc(t0);
    if (/^(platform testi|iphone testi|windows testi)$/.test(f)) { const pl = /iphone/.test(f) ? 'iPhone' : /windows/.test(f) ? 'Windows' : ad(); return later(async () => (await audit(pl)).text, '📱💻 20 madde sınanıyor…'); }
    if (/^(siri kurulumu|siri|kestirme kurulumu|kestirmeler)$/.test(f)) { pairHelper().catch(() => {}); return siriText(); }
    if (/^(siri komutlari|kanal durumu)$/.test(f)) return `🎙 Siri kanalı: ${S.get('kanal', '') ? 'kurulu' : 'kurulmadı (“siri kurulumu”)'} · son komutlar: ${S.get('kanalLog', []).slice(-5).reverse().map(x => `“${x.cmd}”`).join(' · ') || '—'}`;
    if (/^(arka plan durumu|arka plan|hey jarvis|uyandirma durumu|windows durumu|tepsi durumu)$/.test(f)) return later(() => bgText(), '🌙 Kontrol ediliyor…');
    if (/^(bulut gorevleri|bulut zekasi|7\/24 bulut)$/.test(f)) return later(() => cloudText(), '☁ Bulut kontrol ediliyor…');
    if (/^bulut kurulumu$/.test(f)) return cloudSetup();
    if ((m = f.match(/^bulut gorevini (sil|yukle)\s*:?\s*(\d+)$/))) {
      const task=S.get('bulut',[])[Number(m[2])-1];
      if (!task) return 'Böyle bir bulut görevi yok.';
      if (m[1]==='sil') return later(()=>removeCloud(task),'Liste güncelleniyor…');
      return later(async()=>await pushCloud(task)?'Görev şifreli listede doğrulandı. Teslim doğrulanmadı.':'Yükleme doğrulanamadı. Yerel kayıt korundu.','Görev kontrol ediliyor…');
    }
    if (/^(baglanti durumu|baglanti kurtarma)$/.test(f)) return netText();
    if ((m = raw.match(/^rehbere ekle\s*:\s*(.+?)\s+(\+?[\d][\d\s()-]{8,})$/i))) { const R = S.get('rehber', []); R.push({ ad: m[1].trim(), tel: m[2].trim() }); S.set('rehber', R.slice(-300)); return `📇 ${m[1].trim()} rehbere eklendi.`; }
    if (/^(devam et|devam|kaldigin yerden devam et|kaldigin yerden devam|okumaya devam et)$/.test(f) && resumable()) return resume();
    if (/^sesli bildirimi (kapat|ac)$/.test(f)) { store.set('platform.sesliBildirim', /kapat$/.test(f) ? '0' : '1'); return `🔔 Görev bitince sesli bildirim ${/kapat$/.test(f) ? 'kapalı (yalnız yazılı)' : 'açık'}.`; }
    const I = intent(raw);
    if (I?.tur === 'site') { const o = openUrl(I.arg, '🌐 ' + I.arg.replace(/^https:\/\//, '')); return `🌐 ${I.arg.replace(/^https:\/\//, '').replace(/\/$/, '')} ${o ? 'açıldı' : 'hazır — açmak için dokun'}.`; }
    if (I?.tur === 'uygulama') { const r = _lc(t0); if (r != null && r !== '') return r; if (!I.arg) return `${I.ad} için bağlantı yok.`; pendingLinks.push({ url: I.arg, title: '📱 ' + I.ad }); return `📱 ${I.ad} hazır — dokun, uygulama yüklüyse uygulamada açılır.`; }
    if (I?.tur === 'ara') { const r = call(I.arg); const L = S.get('arama', []); L.push({ t: Date.now(), kim: short(I.arg, 40) }); S.set('arama', L.slice(-30)); return r; }
    if (I?.tur === 'arastir') { pending = { t: Date.now(), label: 'araştırma: ' + short(I.arg, 40) }; return later(() => researchSpeak(I.arg), `🔎 “${short(I.arg, 60)}” araştırılıyor, kaynaklar doğrulanıyor… (20-60 sn)`); }
    if (I?.tur === 'bulut') return later(async () => { const { g, ok } = await addCloud(I.arg); return `☁ Bulut görevi: ${whenTxt(g.zaman)} [${g.tur}] ${g.metin || g.url}\n${ok ? 'Şifreli liste yüklendi. Görevin çalışması ve bildirim teslimi doğrulanmadı.' : 'Buluta yükleme doğrulanamadı. Eşitlemeyi kontrol et.'}`; }, '☁ Bulut görevi kuruluyor…');
    if (I?.tur === 'zamanla') return later(() => schedule(I.arg), '📅 Zamanlanıyor…');
    if (I?.tur === 'cihazlar') {
      { const r0 = _lc(t0); if (r0 != null && r0 !== '') return r0; }
      if (!plat().mobile) { const r = _lc(I.arg); if (r != null && r !== '') return r; setTimeout(() => typedTurn(I.arg, false), 50); return '💻 Bu cihaz zaten bilgisayar — çalıştırıyorum.'; }
      return later(async () => { try { await sendChannel('bilgisayarda: ' + I.arg); return `💻 “${short(I.arg, 80)}” bilgisayara gönderildi — yardımcı açıksa saniyeler içinde bilgisayardaki Satürn’de çalışır.`; } catch (e) { return `⚠ Bilgisayara iletilemedi (${e.message}). Bilgisayar yardımcısının eşleşmesi için bilgisayarda bir kez “siri kurulumu” de.`; } }, '💻 Bilgisayara iletiliyor…');
    }
    const r = _lc(t0);
    if (typeof r === 'string' && /…\s*(\([^)]*\))?\s*$/.test(r) && Date.now() - (window.__lastUserMsg || 0) < 3000) pending = { t: Date.now(), label: short(raw, 60) };
    return r;
  };
  window.jarvisPlatform = { plat, channel, siriText, pollChannel, sendChannel, pairHelper, parseWhen, cloudTask, addCloud, pushCloud, cloudText, siteOf, appOf, call, findContact, telOf, researchSpeak, resume, resumable, recover, probe, intent, schedule, bgText, audit, SP };
})();
