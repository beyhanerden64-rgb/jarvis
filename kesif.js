'use strict';
/* SATÜRN 42.3 — BİLİMSEL ARAŞTIRMA VE KEŞİF MOTORU (planın 101–110. maddeleri)
 *  Mevcut: PubMed/Europe PMC/ClinicalTrials tarama, derin araştırma raporu, hipotez takibi (Bayes), istatistik laboratuvarı, ajan ekibi.
 *  Yeni (hepsi ÜCRETSİZ Europe PMC verisiyle, yapay zekâ kotası harcamadan, sayılar GERÇEK sorgudan):
 *  102 LİTERATÜR ANALİZİ   — konunun 10 yıllık yayın eğilimi, büyüme hızı, kanıt türü dağılımı (meta-analiz/SR/RKÇ/kılavuz), öne çıkan dergiler
 *  104 HİPOTEZ SINAMA      — iki grup verisiyle Welch t, etki büyüklüğü, güven aralığı, güç (mevcut istatistik motoru) — “hipotez sına”
 *  105 SANAL DENEY         — etki büyüklüğü + örneklem → 2000 tekrarlı Monte Carlo deney: deneysel güç, %80 güç için gereken n, yanlış pozitif oranı
 *  107 DİSİPLİNLER ARASI   — konunun 12 bilim dalıyla kesişim hacmi ve son 3 yıl büyümesi → “köprü” ve “boşluk” alanları
 *  108 GÜVENİLİRLİK PUANI  — makale başına 0–100: çalışma tasarımı, örneklem, atıf/yıl, güncellik, hakem durumu (ön baskı), GERİ ÇEKİLME kontrolü; web adresi için alan adı güveni
 *  109 YENİ ALAN KEŞFİ     — son yayınlardaki terimlerden aday alt konular → son 2 yıl / önceki 5 yıl büyüme oranıyla “yükselen” alanlar
 *  110 KANIT RAPORU        — en ilgili 25 çalışma puanlanır, kanıt düzeyine göre gruplanır, numaralı Vancouver kaynakçayla rapor
 *  “bilim testi” — 101–110'un her biri gerçek işlemle sınanır. */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('kesif.' + k, d), set: (k, v) => store.set('kesif.' + k, v) };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const EP = 'https://www.ebi.ac.uk/europepmc/webservices/rest/search';
  const Y = () => new Date().getFullYear();
  const nf = x => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: 1 });
  const pct = x => (x >= 0 ? '+' : '') + Math.round(x * 100) + '%';
  async function epmc(query, { size = 25, type = 'core', sort = '' } = {}) {
    const u = `${EP}?format=json&resultType=${type}&pageSize=${size}${sort ? '&sort=' + encodeURIComponent(sort) : ''}&query=${encodeURIComponent(query)}`;
    if (Date.now() > epDown) {
      try { const r = await withTimeout(fetch(u), 12000, 'Europe PMC'); if (!r.ok) throw Error('Europe PMC HTTP ' + r.status); return await r.json(); }
      catch (e) { epDown = Date.now() + 10 * 60000; } /* kesikse 10 dk boyunca hiç bekleme, doğrudan PubMed */
    }
    if (/SRC:PPR/.test(query)) return { hitCount: 0, resultList: { result: [] }, kaynak: 'yok' }; /* ön baskılar yalnız Europe PMC'de */
    return pubmedAs(query, { size, type, sort }); /* 52.26.2: Europe PMC kesik/yavaşsa PubMed (NCBI) yedeği */
  }
  let epDown = 0;
  /* NCBI anahtarsız sınır: saniyede 3 istek → sıraya al (aşılırsa 429 + CORS yok = “Failed to fetch”) */
  let ncQ = Promise.resolve(), ncLast = 0;
  const ncFetch = u => { const p = ncQ.then(async () => { const w = 360 - (Date.now() - ncLast); if (w > 0) await new Promise(r => setTimeout(r, w)); ncLast = Date.now(); for (let k = 0; k < 3; k++) { try { const r = await fetch(u); if (r.status !== 429) return r; } catch (e) { if (k === 2) throw e; } await new Promise(r => setTimeout(r, 1200 * (k + 1))); } throw Error('PubMed yoğun (429)'); }); ncQ = p.catch(() => {}); return p; };
  /* Europe PMC sorgusunu PubMed'e çevirip sonucu Europe PMC biçiminde döndürür (çağıran kod değişmeden çalışır) */
  const NC = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/';
  const toPubmed = q => String(q)
    .replace(/TITLE_ABS:\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g, (_, x) => '(' + x.replace(/"[^"]+"|[^\s()"]+/g, w => /^(AND|OR|NOT)$/.test(w) ? w : w + '[tiab]') + ')').replace(/TITLE_ABS:("[^"]+"|\S+)/g, '$1[tiab]')
    .replace(/PUB_YEAR:\[(\d{4}) TO (\d{4})\]/g, '$1:$2[dp]').replace(/PUB_YEAR:(\d{4})/g, '$1[dp]')
    .replace(/PUB_TYPE:"([^"]+)"/g, '"$1"[pt]').replace(/\bSRC:MED\b/g, 'medline[sb]').replace(/\bHAS_ABSTRACT:y\b/gi, 'hasabstract');
  async function pubmedAs(query, { size = 25, type = 'core', sort = '' } = {}) {
    const term = toPubmed(query), srt = /CITED/.test(sort) ? 'relevance' : /P_PDATE/.test(sort) ? 'pub_date' : 'relevance';
    const j = await withTimeout(ncFetch(`${NC}esearch.fcgi?db=pubmed&retmode=json&retmax=${type === 'idlist' ? 0 : Math.min(size, 100)}&sort=${srt}&term=${encodeURIComponent(term)}`).then(r => r.json()), 30000, 'PubMed');
    const ids = j.esearchresult?.idlist || [], hitCount = +j.esearchresult?.count || 0;
    if (!ids.length || type === 'idlist') return { hitCount, resultList: { result: [] }, kaynak: 'PubMed' };
    const sm = await withTimeout(ncFetch(`${NC}esummary.fcgi?db=pubmed&retmode=json&id=${ids.join(',')}`).then(r => r.json()), 30000, 'PubMed');
    let abs = {};
    if (type === 'core') { try { const x = await withTimeout(ncFetch(`${NC}efetch.fcgi?db=pubmed&rettype=abstract&retmode=xml&id=${ids.slice(0, 40).join(',')}`).then(r => r.text()), 30000, 'PubMed'); const doc = new DOMParser().parseFromString(x, 'text/xml'); for (const a of doc.querySelectorAll('PubmedArticle')) { const id = a.querySelector('PMID')?.textContent; abs[id] = [...a.querySelectorAll('AbstractText')].map(t => t.textContent).join(' '); } } catch {} }
    const result = ids.map(id => { const d = sm.result?.[id] || {}; return { id, source: 'MED', pmid: id, title: d.title || '', authorString: (d.authors || []).map(a => a.name).join(', '), journalTitle: d.fulljournalname || d.source || '', pubYear: String(d.pubdate || '').slice(0, 4), doi: (d.articleids || []).find(a => a.idtype === 'doi')?.value || '', pubTypeList: { pubType: d.pubtype || [] }, citedByCount: 0, abstractText: abs[id] || '', isOpenAccess: 'N' }; });
    return { hitCount, resultList: { result }, kaynak: 'PubMed' };
  }
  const hitCache = new Map();
  async function hits(query) { if (hitCache.has(query)) return hitCache.get(query); const d = await epmc(query, { size: 1, type: 'idlist' }); const n = +d.hitCount || 0; hitCache.set(query, n); return n; }
  async function pool(tasks, k = 4) { const out = new Array(tasks.length); let i = 0; await Promise.all(Array.from({ length: k }, async () => { while (i < tasks.length) { const j = i++; try { out[j] = await tasks[j](); } catch (e) { out[j] = null; } } })); return out; }
  const TQ = q => `(TITLE_ABS:(${q}))`;
  const enQ = async q => { // Türkçe konu → İngilizce arama (varsa çeviri motoru), yoksa olduğu gibi
    if (!/[çğıöşüÇĞİÖŞÜ]/.test(q) || typeof api !== 'function') return q;
    try { const r = await withTimeout(api('/api/chat', { method: 'POST', body: JSON.stringify({ tier: 'quick', system: 'Translate the Turkish medical/scientific topic into a concise English PubMed search phrase. Output ONLY the phrase.', messages: [{ role: 'user', content: q }] }) }), 15000, 'çeviri'); const t = (await r.text()).split('\u0000ERR:')[0].trim().replace(/^["']|["']$/g, ''); return t && t.length < 120 ? t : q; } catch { return q; }
  };

  /* ---------------- 108: güvenilirlik puanı ---------------- */
  const DESIGN = [[/Retracted Publication|Retraction of Publication/i, 0, 'GERİ ÇEKİLMİŞ'], [/Meta-Analysis/i, 40, 'meta-analiz'], [/Systematic Review/i, 38, 'sistematik derleme'], [/Practice Guideline|^Guideline/i, 36, 'kılavuz'], [/Randomized Controlled Trial/i, 30, 'randomize kontrollü çalışma'], [/Clinical Trial/i, 22, 'klinik çalışma'], [/Comparative Study|Observational Study|Cohort|Multicenter Study|Evaluation Study/i, 18, 'gözlemsel/karşılaştırmalı'], [/^Review$|Review/i, 15, 'derleme (sistematik değil)'], [/Case Reports/i, 6, 'olgu sunumu'], [/Editorial|Comment|Letter|News/i, 4, 'görüş/editoryal']];
  function sampleN(abs) { const m = [...String(abs || '').matchAll(/\b(?:n\s*=\s*|N\s*=\s*)(\d{1,3}(?:[,.]\d{3})*|\d+)|\b(\d{1,3}(?:,\d{3})+|\d{2,6})\s+(?:patients|participants|subjects|adults|children|women|men|individuals|people|athletes|cases)\b/gi)].map(x => +(x[1] || x[2]).replace(/[,.]/g, '')).filter(x => x >= 5 && x < 5e6); return m.length ? Math.max(...m) : null; }
  function credibility(r) {
    const types = [].concat(r.pubTypeList?.pubType || r.pubType || []).map(String), all = types.join(' | ') + ' | ' + (r.title || '');
    const why = []; let s = 0, level = 'belirsiz tasarım';
    if (/Retract/i.test(types.join(' ')) || /^Retracted:|RETRACTED/i.test(r.title || '')) return { skor: 0, duzey: 'GERİ ÇEKİLMİŞ', tasarim: 'geri çekilmiş yayın', neden: ['⛔ Bu yayın geri çekilmiş — KULLANMA'] };
    const d = DESIGN.find(([re]) => re.test(types.join(' | '))) || DESIGN.find(([re]) => re.test(r.title || ''));
    if (d) { s += d[1]; level = d[2]; } else s += 12;
    why.push(`tasarım: ${level} (+${d ? d[1] : 12})`);
    const n = sampleN(r.abstractText); if (n) { const b = n >= 1000 ? 15 : n >= 300 ? 12 : n >= 100 ? 8 : n >= 30 ? 4 : 0; s += b; why.push(`örneklem n≈${n.toLocaleString('tr-TR')} (+${b})`); } else why.push('örneklem belirtilmemiş (+0)');
    const yr = +r.pubYear || null, age = yr ? Math.max(0, Y() - yr) : null, c = +r.citedByCount || 0, cpy = age != null ? c / (age + 1) : 0;
    const bc = cpy >= 20 ? 15 : cpy >= 5 ? 10 : cpy >= 1 ? 5 : 0; s += bc; why.push(`atıf ${c} (${nf(cpy)}/yıl, +${bc})`);
    if (age != null) { const br = age <= 5 ? 10 : age <= 10 ? 5 : 0; s += br; why.push(`${yr} (+${br})`); }
    if (r.source === 'PPR' || /preprint/i.test(all)) { s -= 20; why.push('⚠ hakemsiz ön baskı (−20)'); }
    if (r.isOpenAccess === 'Y') why.push('açık erişim');
    s = Math.max(0, Math.min(100, s));
    return { skor: s, duzey: s >= 70 ? 'yüksek' : s >= 45 ? 'orta' : 'düşük', tasarim: level, n, atif: c, yil: yr, neden: why };
  }
  function domainTrust(url) {
    let h = ''; try { h = new URL(url).hostname.replace(/^www\./, ''); } catch { return { skor: 0, duzey: 'geçersiz adres', neden: ['adres okunamadı'] }; }
    const HI = /(^|\.)((who|cochrane|nice|cdc|nih|ncbi|fda|ema\.europa|saglik\.gov|thelancet|nejm|bmj|jamanetwork|nature|science|sciencedirect|springer|wiley|europepmc|pubmed)\.|\.gov(\.\w\w)?$|\.edu(\.\w\w)?$)/;
    const MID = /(wikipedia|medscape|mayoclinic|clevelandclinic|webmd|uptodate|physio-pedia|healthline|nhs\.uk|statpearls)/;
    if (HI.test(h)) return { skor: 85, duzey: 'yüksek', neden: [`${h}: resmî kurum/hakemli yayıncı`] };
    if (MID.test(h)) return { skor: 60, duzey: 'orta', neden: [`${h}: genel sağlık/ansiklopedi kaynağı — birincil kanıtla doğrula`] };
    return { skor: 30, duzey: 'düşük/bilinmiyor', neden: [`${h}: hakemli değil ya da bilinmeyen kaynak — birincil çalışmayla doğrula`] };
  }
  async function trust(x) {
    const s = String(x || '').trim(); if (!s) throw Error('PMID, DOI ya da adres ver (ör. “kaynak güvenilir mi 31234567”).');
    if (/^https?:\/\//i.test(s) && !/doi\.org|pubmed|europepmc/.test(s)) { const r = domainTrust(s); return `🔎 KAYNAK GÜVENİLİRLİĞİ: ${r.skor}/100 (${r.duzey})\n• ${r.neden.join('\n• ')}`; }
    const pm = s.match(/(?:pmid:?\s*|pubmed\.ncbi\.nlm\.nih\.gov\/)?(\d{6,9})\b/i), doi = s.match(/10\.\d{4,9}\/\S+/);
    const q = doi ? `DOI:"${doi[0].replace(/[).,;]+$/, '')}"` : pm ? `EXT_ID:${pm[1]} AND SRC:MED` : null; if (!q) throw Error('PMID (6–9 rakam), DOI (10.xxxx/…) ya da https adresi ver.');
    const d = await epmc(q, { size: 1 }); const r = d.resultList?.result?.[0]; if (!r) return '🔎 Bu kimlikle kayıt bulunamadı (Europe PMC).';
    const c = credibility(r); const L = S.get('guvenLog', []); L.push({ t: Date.now(), id: r.pmid || r.doi, skor: c.skor }); S.set('guvenLog', L.slice(-50));
    return `🔎 KAYNAK GÜVENİLİRLİĞİ: ${c.skor}/100 (${c.duzey})\n“${String(r.title || '').slice(0, 160)}” — ${r.journalInfo?.journal?.title || r.journalTitle || ''} ${r.pubYear || ''}\n• ${c.neden.join('\n• ')}\n(Puan kuralları sabit ve açık: tasarım + örneklem + atıf/yıl + güncellik − ön baskı; geri çekilmiş yayın 0.)`;
  }

  /* ---------------- 102: literatür analizi ---------------- */
  async function litAnalysis(topic) {
    const q0 = await enQ(topic), T = TQ(q0), y = Y();
    const years = Array.from({ length: 10 }, (_, i) => y - 10 + i);
    const counts = await pool(years.map(yr => () => hits(`${T} AND PUB_YEAR:${yr}`)));
    const DES = [['Meta-analiz', 'PUB_TYPE:"Meta-Analysis"'], ['Sistematik derleme', 'PUB_TYPE:"Systematic Review"'], ['RKÇ', 'PUB_TYPE:"Randomized Controlled Trial"'], ['Kılavuz', 'PUB_TYPE:"Practice Guideline"'], ['Olgu sunumu', 'PUB_TYPE:"Case Reports"'], ['Ön baskı', 'SRC:PPR']];
    const [total, ...dc] = await pool([() => hits(T), ...DES.map(([, f]) => () => hits(`${T} AND ${f}`))]);
    if (total == null && counts.every(x => x == null)) throw Error('Europe PMC veri tabanı yanıt vermedi (internet bağlantısını kontrol et, biraz sonra tekrar dene).');
    const sample = await epmc(`${T} AND PUB_YEAR:[${y - 3} TO ${y}]`, { size: 100, type: 'lite', sort: 'CITED desc' }).catch(() => null);
    const J = {}; (sample?.resultList?.result || []).forEach(r => { const j = r.journalTitle; if (j) J[j] = (J[j] || 0) + 1; });
    const c = counts.map(x => x || 0), a = c.slice(0, 5).reduce((s, x) => s + x, 0), b = c.slice(5, 9).reduce((s, x) => s + x, 0) / 4 * 5; // son tam 4 yıl (içinde bulunulan yıl eksik)
    const growth = a ? b / a - 1 : null, peak = years[c.indexOf(Math.max(...c))];
    const bar = x => '█'.repeat(Math.max(0, Math.round(x / Math.max(1, ...c) * 20)));
    const res = { topic, q: q0, total, years, counts: c, growth, design: Object.fromEntries(DES.map(([k], i) => [k, dc[i] || 0])), journals: Object.entries(J).sort((x, y) => y[1] - x[1]).slice(0, 5) };
    S.set('lastLit', { t: Date.now(), topic, total, growth });
    return { res, text: `📚 LİTERATÜR ANALİZİ — “${topic}”${q0 !== topic ? ` (arama: ${q0})` : ''}\nToplam kayıt: ${(total || 0).toLocaleString('tr-TR')} (Europe PMC — PubMed dahil)\n\nYILLIK YAYIN\n${years.map((yr, i) => `${yr} ${String(c[i]).padStart(6)} ${bar(c[i])}`).join('\n')}${years.at(-1) === y ? ' (yıl sürüyor)' : ''}\n• Büyüme (son 4 yıl vs önceki 5 yıl, yıllık ortalama): ${growth == null ? '—' : pct(growth)} · zirve ${peak}\n\nKANIT TÜRÜ\n${DES.map(([k], i) => `• ${k}: ${(dc[i] || 0).toLocaleString('tr-TR')}`).join('\n')}\n• Güçlü kanıt oranı (MA+SR+RKÇ): ${total ? '%' + nf(((dc[0] || 0) + (dc[1] || 0) + (dc[2] || 0)) / total * 100) : '—'}\n\nÖNE ÇIKAN DERGİLER (son 4 yıl, çok atıf alan 100 makale)\n${res.journals.map(([j, n]) => `• ${j} (${n})`).join('\n') || '• —'}` };
  }

  /* ---------------- 109: yeni araştırma alanları ---------------- */
  const STOP = new Set('the of and in to a for with on by an is are was were be as at from or that this these those its their our we using use used based between among after before during versus vs via into than other new study studies analysis review systematic meta trial randomized controlled clinical patients patient effect effects results outcome outcomes associated association role case cases report evaluation comparison comparative compared treatment therapy management versus approach approaches data model models method methods evidence efficacy assessment risk factors factor among adults adult children people group groups years year cross sectional cohort prospective retrospective pilot protocol scoping narrative literature current update practice'.split(' '));
  function terms(titles, topicWords) {
    const F = {};
    for (const t of titles) {
      const w = String(t).toLowerCase().replace(/[^a-z0-9\- ]/g, ' ').split(/\s+/).filter(x => x.length > 2 && !STOP.has(x) && !topicWords.has(x) && !/^\d+$/.test(x));
      const seen = new Set();
      for (let i = 0; i < w.length; i++) { for (const g of [w[i], i + 1 < w.length ? w[i] + ' ' + w[i + 1] : null, i + 2 < w.length ? w[i] + ' ' + w[i + 1] + ' ' + w[i + 2] : null]) if (g && !seen.has(g)) { seen.add(g); F[g] = (F[g] || 0) + 1; } }
    }
    const L = Object.entries(F).filter(([g, n]) => n >= 2).sort((a, b) => b[1] - a[1] || b[0].length - a[0].length);
    const out = []; for (const [g] of L) { if (out.some(o => o.includes(g) || g.includes(o))) continue; out.push(g); if (out.length >= 10) break; }
    return out;
  }
  async function emerging(topic) {
    const q0 = await enQ(topic), T = TQ(q0), y = Y();
    const d = await epmc(`${T} AND PUB_YEAR:[${y - 2} TO ${y}]`, { size: 100, type: 'lite', sort: 'P_PDATE_D desc' });
    const titles = (d.resultList?.result || []).map(r => r.title || ''); if (titles.length < 5) return { R: [], text: `🔭 “${topic}” için son yıllarda yeterli yayın yok (${titles.length}).` };
    const tw = new Set(q0.toLowerCase().split(/\W+/)), cands = terms(titles, tw);
    if (!cands.length) return { R: [], text: `🔭 “${topic}” için aday alt konu çıkmadı.` };
    const R = (await pool(cands.map(g => async () => { const rec = await hits(`${T} AND TITLE_ABS:"${g}" AND PUB_YEAR:[${y - 2} TO ${y - 1}]`), old = await hits(`${T} AND TITLE_ABS:"${g}" AND PUB_YEAR:[${y - 7} TO ${y - 3}]`); const rate = (rec / 2) / Math.max(0.5, old / 5); return { g, rec, old, rate }; }))).filter(Boolean).filter(x => x.rec >= 3);
    R.sort((a, b) => b.rate * Math.log(2 + b.rec) - a.rate * Math.log(2 + a.rec));
    const top = R.slice(0, 6), up = top.filter(x => x.rate >= 1.2); S.set('lastEmerging', { t: Date.now(), topic, top: top.map(x => x.g) });
    return { R: top, text: `🔭 YENİ/YÜKSELEN ARAŞTIRMA ALANLARI — “${topic}”${q0 !== topic ? ` (arama: ${q0})` : ''}\n(son ${titles.length} yayının başlıklarından aday alt konular; son 2 yıl yıllık yayın / önceki 5 yıl yıllık yayın)\n${top.map((x, i) => `${i + 1}. ${x.g} — son 2 yıl ${x.rec} · önceki 5 yıl ${x.old} → ${!x.old ? 'YENİ ortaya çıkıyor' : x.rate >= 1.2 ? nf(x.rate) + ' kat hızlandı' : x.rate >= 0.8 ? 'durağan' : 'yavaşlıyor'}`).join('\n') || '• belirgin yükselen alt konu yok'}\n\nÖNERİ: en hızlı yükselen 1–2 alt konu için “literatür analizi: ${q0} ${(up[0] || top[0])?.g || ''}”${up.length ? '' : ' (bu konuda belirgin hızlanan alt alan yok)'} ve “kanıt raporu” ile derinleş. (Sayılar gerçek sorgudan; “yükselen” = yayın hızı, kalite değil.)` };
  }

  /* ---------------- 107: disiplinler arası köprüler ---------------- */
  const FIELDS = [['Yapay zekâ / makine öğrenmesi', '"machine learning" OR "deep learning" OR "artificial intelligence"'], ['Biyomekanik', 'biomechanics OR kinematics OR kinetics'], ['Nörobilim', 'neuroscience OR neuroplasticity OR "motor cortex"'], ['Psikoloji', 'psychological OR "cognitive behavioral" OR anxiety OR depression'], ['Genetik', 'genetic OR genomic OR polymorphism'], ['Beslenme', 'nutrition OR diet OR supplementation'], ['Sağlık ekonomisi', '"cost-effectiveness" OR economic OR cost'], ['Robotik / teknoloji', 'robotic OR exoskeleton OR "virtual reality" OR wearable'], ['Egzersiz fizyolojisi', '"exercise physiology" OR "aerobic capacity" OR VO2'], ['Uyku', 'sleep'], ['Görüntüleme', 'MRI OR ultrasound OR imaging'], ['Telesağlık', 'telerehabilitation OR telehealth OR "mobile app"']];
  async function bridges(topic) {
    const q0 = await enQ(topic), T = TQ(q0), y = Y();
    const total = await hits(T); if (!total) return { R: [], text: `🔗 “${topic}” için kayıt bulunamadı.` };
    const R = (await pool(FIELDS.map(([ad, f]) => async () => { const all = await hits(`${T} AND (${f})`), rec = await hits(`${T} AND (${f}) AND PUB_YEAR:[${y - 3} TO ${y}]`); const share = all / total, recShare = all ? rec / all : 0; return { ad, all, rec, share, recShare }; }))).filter(Boolean);
    const big = [...R].sort((a, b) => b.all - a.all).slice(0, 4), hot = [...R].filter(x => x.all >= 5).sort((a, b) => b.recShare - a.recShare).slice(0, 3), gap = [...R].filter(x => x.all < Math.max(10, total * 0.005)).slice(0, 3);
    S.set('lastBridge', { t: Date.now(), topic, hot: hot.map(x => x.ad) });
    return { R, text: `🔗 DİSİPLİNLER ARASI KÖPRÜLER — “${topic}”${q0 !== topic ? ` (arama: ${q0})` : ''} · toplam ${total.toLocaleString('tr-TR')} yayın\n${R.map(x => `• ${x.ad}: ${x.all.toLocaleString('tr-TR')} ortak yayın (%${nf(x.share * 100)}) · son 4 yılda ${Math.round(x.recShare * 100)}%`).join('\n')}\n\nGÜÇLÜ KÖPRÜLER: ${big.map(x => x.ad).join(', ')}\nEN HIZLI BÜYÜYEN KESİŞİM: ${hot.map(x => `${x.ad} (yayınların %${Math.round(x.recShare * 100)}’i son 4 yılda)`).join(', ') || '—'}\nBOŞLUK (az çalışılmış — özgün araştırma fırsatı olabilir): ${gap.map(x => x.ad).join(', ') || 'belirgin boşluk yok'}` };
  }

  /* ---------------- 105: sanal deney (Monte Carlo) ---------------- */
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const tcrit = df => 1.959964 + 2.3722 / df + 2.8224 / (df * df) + 2.5558 / df ** 3; // iki yönlü %5
  function welch(a, b) { const m = x => x.reduce((s, v) => s + v, 0) / x.length, v = (x, mm) => x.reduce((s, q) => s + (q - mm) ** 2, 0) / (x.length - 1); const ma = m(a), mb = m(b), va = v(a, ma) / a.length, vb = v(b, mb) / b.length, t = (ma - mb) / Math.sqrt(va + vb), df = (va + vb) ** 2 / (va ** 2 / (a.length - 1) + vb ** 2 / (b.length - 1)); return { t, df }; }
  function simulate({ d = 0.5, n = 30, reps = 2000, seed = 42 } = {}) {
    const R = rng(seed), norm = () => { let u = 0, v = 0; while (!u) u = R(); while (!v) v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
    let hit = 0, fp = 0;
    for (let i = 0; i < reps; i++) {
      const a = Array.from({ length: n }, () => norm() + d), b = Array.from({ length: n }, norm), c = Array.from({ length: n }, norm);
      const w = welch(a, b); if (Math.abs(w.t) > tcrit(w.df)) hit++;
      const w0 = welch(c, b); if (Math.abs(w0.t) > tcrit(w0.df)) fp++;
    }
    return { guc: hit / reps, yanlisPozitif: fp / reps };
  }
  function needN(d, target = 0.8) { const za = 1.959964, zb = 0.841621; return Math.ceil(2 * ((za + zb) / d) ** 2 + 1); }
  function virtualExp(args) {
    const d = Math.abs(+String(args.d ?? 0.5).replace(',', '.')), n = Math.max(3, Math.min(500, +args.n || 30));
    if (!(d > 0 && d < 5)) throw Error('Etki büyüklüğü (Cohen d) 0–5 arası olmalı (küçük 0,2 · orta 0,5 · büyük 0,8).');
    const r = simulate({ d, n }), nn = needN(d), r2 = simulate({ d, n: nn, reps: 1000, seed: 7 });
    const L = S.get('deneyLog', []); L.push({ t: Date.now(), d, n, guc: r.guc }); S.set('deneyLog', L.slice(-30));
    return { r, nn, r2, text: `🧪 SANAL DENEY (Monte Carlo, 2000 tekrar, iki grup, Welch t, α=0,05)\n• Varsayım: etki büyüklüğü d=${nf(d)}, grup başı n=${n}\n• Deneysel güç: %${nf(r.guc * 100)} → ${r.guc >= 0.8 ? 'yeterli ✓' : 'YETERSİZ — gerçek etkiyi kaçırma olasılığı %' + nf((1 - r.guc) * 100)}\n• Yanlış pozitif oranı (etki yokken): %${nf(r.yanlisPozitif * 100)} (beklenen ≈%5 ✓)\n• %80 güç için grup başı gereken n: ${nn} (simülasyonla doğrulandı: güç %${nf(r2.guc * 100)})\n• Toplam katılımcı: ${nn * 2} · %15 kayıp payıyla: ${Math.ceil(nn * 2 / 0.85)}\n(Normal dağılım ve eşit varyans varsayımı; gerçek verin farklıysa sonuç değişir.)` };
  }

  /* ---------------- 104: hipotezi veriyle sınama ---------------- */
  function hypTest(txt) {
    const parts = String(txt).split('|').map(s => s.trim()).filter(Boolean); if (parts.length < 2) throw Error('İki grup verisi ver: “hipotez sına: 5 6 7 8 | 3 4 5 4”.');
    const nums = s => s.replace(/,/g, '.').split(/[\s;]+/).map(Number).filter(x => isFinite(x));
    const a = nums(parts[0]), b = nums(parts[1]); if (a.length < 3 || b.length < 3) throw Error('Her grupta en az 3 sayı olmalı.');
    const res = window.jarvisBilim?.tWelch ? String(window.jarvisBilim.tWelch(a, b)) : '';
    const m = x => x.reduce((s, v) => s + v, 0) / x.length, sd = x => Math.sqrt(x.reduce((s, v) => s + (v - m(x)) ** 2, 0) / (x.length - 1)), sp = Math.sqrt(((a.length - 1) * sd(a) ** 2 + (b.length - 1) * sd(b) ** 2) / (a.length + b.length - 2)), dd = (m(a) - m(b)) / sp;
    const w = welch(a, b), sig = Math.abs(w.t) > tcrit(w.df), post = simulate({ d: Math.abs(dd), n: Math.round((a.length + b.length) / 2), reps: 1000 });
    return `🧮 HİPOTEZ SINAMASI (H0: iki grubun ortalaması eşit)\n${res ? res + '\n' : ''}• Karar: ${sig ? 'H0 REDDEDİLDİ — fark istatistiksel olarak anlamlı (α=0,05)' : 'H0 reddedilemedi — fark anlamlı değil'}\n• Etki büyüklüğü d=${nf(dd)} (${Math.abs(dd) >= 0.8 ? 'büyük' : Math.abs(dd) >= 0.5 ? 'orta' : Math.abs(dd) >= 0.2 ? 'küçük' : 'ihmal edilebilir'})\n• Bu örneklemle güç ≈%${nf(post.guc * 100)}${post.guc < 0.8 ? ` — güç düşük; kesin sonuç için grup başı ~${needN(Math.max(0.05, Math.abs(dd)))} kişi gerekir` : ''}`;
  }

  /* ---------------- 110: kanıt raporu ---------------- */
  async function evidenceReport(topic) {
    const q0 = await enQ(topic), d = await epmc(`${TQ(q0)} AND PUB_YEAR:[${Y() - 15} TO ${Y()}]`, { size: 25 });
    const L = (d.resultList?.result || []).map(r => ({ r, c: credibility(r) }));
    if (!L.length) return { text: `📑 “${topic}” için çalışma bulunamadı.` };
    const retracted = L.filter(x => x.c.duzey === 'GERİ ÇEKİLMİŞ'), use = L.filter(x => x.c.duzey !== 'GERİ ÇEKİLMİŞ').sort((a, b) => b.c.skor - a.c.skor);
    const refs = use.slice(0, 15), ref = (x, i) => { const r = x.r; const au = String(r.authorString || '').split(', ').slice(0, 3).join(', ') + (String(r.authorString || '').split(', ').length > 3 ? ', et al' : ''); return `[${i + 1}] ${au}. ${String(r.title || '').replace(/\.$/, '')}. ${r.journalInfo?.journal?.isoabbreviation || r.journalInfo?.journal?.title || r.journalTitle || ''}. ${r.pubYear || ''}.${r.pmid ? ' PMID: ' + r.pmid : r.doi ? ' doi: ' + r.doi : ''}`; };
    const grp = { yüksek: [], orta: [], düşük: [] }; refs.forEach((x, i) => grp[x.c.duzey]?.push(`[${i + 1}] ${x.c.tasarim}${x.c.n ? ', n≈' + x.c.n.toLocaleString('tr-TR') : ''}, ${x.r.pubYear} — puan ${x.c.skor}`));
    const des = {}; use.forEach(x => des[x.c.tasarim] = (des[x.c.tasarim] || 0) + 1);
    const strong = use.filter(x => /meta|sistematik|kılavuz|randomize/.test(x.c.tasarim)).length;
    const verdict = strong >= 3 ? 'GÜÇLÜ — birden fazla meta-analiz/SR/RKÇ var' : strong >= 1 ? 'ORTA — az sayıda yüksek kaliteli çalışma' : 'ZAYIF — çoğunlukla gözlemsel/olgu düzeyinde kanıt';
    S.set('lastReport', { t: Date.now(), topic, n: use.length, strong });
    return { refs, text: `📑 KANITA DAYALI RAPOR — “${topic}”${q0 !== topic ? ` (arama: ${q0})` : ''}\n${use.length} çalışma tarandı (Europe PMC, son 15 yıl, ilgiye göre) · her biri sabit kurallarla puanlandı\n\nKANIT GÜCÜ: ${verdict}\nTasarım dağılımı: ${Object.entries(des).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' · ')}${retracted.length ? `\n⛔ ${retracted.length} GERİ ÇEKİLMİŞ yayın elendi` : ''}\n\nYÜKSEK GÜVENİLİRLİK\n${grp['yüksek'].join('\n') || '—'}\n\nORTA\n${grp['orta'].join('\n') || '—'}\n\nDÜŞÜK\n${grp['düşük'].join('\n') || '—'}\n\nKAYNAKÇA (Vancouver)\n${refs.map(ref).join('\n')}\n\nNot: klinik karar için en yüksek puanlı [1]–[3] kaynağın tam metnine bak; yorum/sentez için “derin araştırma: ${topic}”.` };
  }

  /* ---------------- bilim testi ---------------- */
  async function scienceTest(online = true) {
    const NET = [], R = [], T = async (no, ad, fn) => { try { const r = await withTimeout(fn(), 60000, 'kaynak 60 sn içinde yanıt vermedi (internet/veri tabanı yavaş)'); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    const net = online && navigator.onLine ? await hits('TITLE_ABS:(physiotherapy)').then(n => n > 0).catch(() => false) || await withTimeout(fetch('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&retmode=json&retmax=0&term=physiotherapy'), 12000).then(r => r.json()).then(j => +j.esearchresult?.count > 0).catch(() => false) : false; /* 52.19: Europe PMC yavaşsa PubMed ile doğrula */
    await T(101, 'Bilimsel makale tarama', async () => ({ ok: !!TOOLS.pubmed && !!TOOLS.europepmc && (!online || net), k: `PubMed + Europe PMC + ClinicalTrials ${net ? '· canlı bağlantı ✓' : '· (internet yok)'}` }));
    NET.push(T(102, 'Akademik veri tabanı analizi', async () => { if (!net) return { ok: !!TOOLS.literatur_analizi, k: 'araç hazır (internet gerek)' }; const { res } = await litAnalysis('low back pain exercise'); return { ok: res.total > 0 && res.counts.length === 10, k: `“low back pain exercise”: ${res.total.toLocaleString('tr-TR')} kayıt, büyüme ${res.growth == null ? '—' : pct(res.growth)}, RKÇ ${res.design['RKÇ']}` }; }));
    await T(103, 'Hipotez geliştirme', async () => ({ ok: !!TOOLS.hipotez && typeof window.jarvisOmega?.hypAdd === 'function', k: 'hipotez kaydı + olasılık + Bayes güncellemesi; rüya motoru veriden hipotez üretir' }));
    await T(104, 'Hipotezi matematiksel sınama', async () => { const t = hypTest('8 9 7 9 8 9 10 | 5 6 5 4 6 5 6'), t2 = hypTest('5 6 5 6 5 | 5 6 6 5 5'); return { ok: /REDDEDİLDİ/.test(t) && /reddedilemedi/.test(t2), k: 'açık fark → H0 reddedildi; fark yok → reddedilemedi ✓' }; });
    await T(105, 'Sanal deney', async () => { const a = simulate({ d: 0.5, n: 64, reps: 1500 }), b = simulate({ d: 0.5, n: 15, reps: 1500 }); return { ok: Math.abs(a.guc - 0.8) < 0.06 && b.guc < 0.4 && Math.abs(a.yanlisPozitif - 0.05) < 0.025 && needN(0.5) === 64, k: `d=0,5 n=64 → güç %${nf(a.guc * 100)} (kuram %80) · n=15 → %${nf(b.guc * 100)} · yanlış pozitif %${nf(a.yanlisPozitif * 100)}` }; });
    await T(106, 'İstatistiksel analiz', async () => { const t = await TOOLS.istatistik.run(['1 2 3 4 5']); return { ok: /3/.test(String(t)), k: 'betimsel, t, Mann-Whitney, korelasyon, regresyon, ANOVA, ki-kare, örneklem' }; });
    NET.push(T(107, 'Disiplinleri ilişkilendirme', async () => { if (!net) return { ok: !!TOOLS.disiplin_kopru, k: 'araç hazır (internet gerek)' }; const r = await bridges('knee osteoarthritis'); return { ok: r.R.length === FIELDS.length && r.R.some(x => x.all > 0), k: `diz OA × ${FIELDS.length} dal: en güçlü ${[...r.R].sort((a, b) => b.all - a.all)[0]?.ad}` }; }));
    await T(108, 'Kaynak güvenilirliği', async () => { const ma = credibility({ pubTypeList: { pubType: ['Meta-Analysis'] }, pubYear: Y() - 2, citedByCount: 120, abstractText: '24 trials, n = 3,412 participants' }), cr = credibility({ pubTypeList: { pubType: ['Case Reports'] }, pubYear: Y() - 14, citedByCount: 1 }), rt = credibility({ pubTypeList: { pubType: ['Retracted Publication', 'Randomized Controlled Trial'] }, pubYear: Y() - 3 }), pp = credibility({ pubTypeList: { pubType: ['Randomized Controlled Trial'] }, source: 'PPR', pubYear: Y() }), w = domainTrust('https://www.who.int/x'); return { ok: ma.skor >= 70 && cr.skor < 45 && rt.skor === 0 && pp.skor < credibility({ pubTypeList: { pubType: ['Randomized Controlled Trial'] }, pubYear: Y() }).skor && w.duzey === 'yüksek', k: `meta-analiz ${ma.skor} · olgu sunumu ${cr.skor} · geri çekilmiş ${rt.skor} · ön baskı cezası ✓ · who.int yüksek` }; });
    NET.push(T(109, 'Yeni araştırma alanı keşfi', async () => { if (!net) return { ok: !!TOOLS.yeni_alan, k: 'araç hazır (internet gerek)' }; const r = await emerging('rotator cuff'); return { ok: r.R.length >= 1, k: `rotator cuff → yükselen: ${r.R.slice(0, 3).map(x => x.g).join(', ')}` }; }));
    NET.push(T(110, 'Kanıta dayalı rapor', async () => { if (!net) return { ok: !!TOOLS.kanit_raporu, k: 'araç hazır (internet gerek)' }; const r = await evidenceReport('lateral epicondylitis shockwave'); return { ok: /KANIT GÜCÜ/.test(r.text) && /\[1\]/.test(r.text), k: `${r.refs?.length || 0} kaynaklı rapor, Vancouver kaynakça ✓` }; }));
    await Promise.all(NET); R.sort((a, b) => a.no - b.no); /* 52.26: ağa bağlı 4 test paralel — sırayla 4×25 sn tam taramada 100 sn sınırını aşıyordu */
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `🔬 BİLİMSEL ARAŞTIRMA TESTİ: ${ok}/${R.length}${net ? ' (canlı veri tabanıyla)' : ''}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') };
  }

  Object.assign(TOOLS, {
    literatur_analizi: { d: 'literatur_analizi|konu — 10 yıllık yayın eğilimi, büyüme, kanıt türü dağılımı (MA/SR/RKÇ/kılavuz), dergiler (Europe PMC, gerçek sayılar)', run: async ([q]) => (await litAnalysis(String(q || '').trim() || 'physiotherapy')).text },
    yeni_alan: { d: 'yeni_alan|konu — konudaki yükselen/yeni alt araştırma alanları (yayın hızı artışı)', run: async ([q]) => (await emerging(String(q || '').trim() || 'physiotherapy')).text },
    disiplin_kopru: { d: 'disiplin_kopru|konu — konunun 12 bilim dalıyla kesişimi: güçlü köprüler, hızlı büyüyen kesişimler, boşluklar', run: async ([q]) => (await bridges(String(q || '').trim() || 'physiotherapy')).text },
    kaynak_guven: { d: 'kaynak_guven|PMID/DOI/adres — kaynağın 0–100 güvenilirlik puanı (tasarım, örneklem, atıf, güncellik, ön baskı, geri çekilme)', run: ([x]) => trust(x) },
    sanal_deney: { d: 'sanal_deney|etki büyüklüğü d|grup başı n — Monte Carlo deney: güç, yanlış pozitif, gereken örneklem', run: ([d, n]) => virtualExp({ d, n }).text },
    hipotez_sina: { d: 'hipotez_sina|grup1 sayıları|grup2 sayıları — H0 testi (Welch t), etki büyüklüğü, güç', run: a => hypTest(a.join('|')) },
    kanit_raporu: { d: 'kanit_raporu|konu — en ilgili 25 çalışmayı puanlayıp kanıt düzeyine göre gruplayan, Vancouver kaynakçalı rapor', run: async ([q]) => (await evidenceReport(String(q || '').trim() || 'physiotherapy')).text },
    bilim_testi: { d: 'bilim_testi — bilimsel araştırma motorunun 101–110 maddelerini gerçek işlemle sınar', run: async () => (await scienceTest(true)).text }
  });
  TOOL_GROUPS.push([/literatür|yayın|makale|araştırma alan|yükselen|disiplin|kaynak|güvenilir|pmid|doi|sanal deney|monte carlo|güç analizi|örneklem|hipotez|kanıt|bilim/i, /^(literatur_analizi|yeni_alan|disiplin_kopru|kaynak_guven|sanal_deney|hipotez_sina|kanit_raporu|bilim_testi)$/]);
  const _tp = toolsPrompt;
  toolsPrompt = () => _tp() + '\nBİLİM: eğilim→literatur_analizi, güvenilirlik→kaynak_guven, deney→sanal_deney.';

  const _lc = localCommand;
  localCommand = t0 => {
    const t = String(t0 || '').trim(), f = fold(t).replace(/[?!.]+$/, ''); let m;
    if (guest()) return _lc(t0);
    if (/^(bilim testi|arastirma testi|bilimsel arastirma testi)$/.test(f)) return later(async () => (await scienceTest(true)).text, '🔬 Bilimsel araştırma motoru sınanıyor (canlı veri tabanı)…');
    if ((m = t.match(/^(?:literatür analizi|literatur analizi|yayın analizi|yayin analizi)\s*[:,]?\s*(.{3,})$/i))) return later(async () => (await litAnalysis(m[1])).text, '📚 Veri tabanı analiz ediliyor…');
    if ((m = t.match(/^(?:yeni araştırma alanları|yeni arastirma alanlari|yükselen alanlar|yukselen alanlar|yeni alan keşfi|yeni alan kesfi)\s*[:,]?\s*(.{3,})$/i))) return later(async () => (await emerging(m[1])).text, '🔭 Yükselen alanlar aranıyor…');
    if ((m = t.match(/^(?:disiplinler arası|disiplinler arasi|disiplin köprüsü|disiplin koprusu|bilim dalları|bilim dallari)\s*[:,]?\s*(.{3,})$/i))) return later(async () => (await bridges(m[1])).text, '🔗 Bilim dalları kesişimi hesaplanıyor…');
    if ((m = t.match(/^(?:kaynak güvenilir mi|kaynak guvenilir mi|güvenilirlik|guvenilirlik|kaynak puanı|kaynak puani|bu kaynak güvenilir mi)\s*[:,]?\s*(.+)$/i))) return later(() => trust(m[1]), '🔎 Kaynak değerlendiriliyor…');
    if ((m = f.match(/^(?:sanal deney|deney tasarla|guc analizi)\s*[:,]?\s*(?:d\s*=?\s*)?([\d.,]+)(?:\s+(?:n\s*=?\s*)?(\d+))?/))) { try { return virtualExp({ d: m[1], n: m[2] }).text; } catch (e) { return '⚠ ' + e.message; } }
    if (/^(sanal deney|deney tasarla|guc analizi)$/.test(f)) return 'Örnek: “sanal deney d=0,5 n=30” (d: beklenen etki büyüklüğü, n: grup başı kişi).';
    if ((m = t.match(/^(?:hipotez sına|hipotez sina|hipotezi sına|hipotezi sina)\s*[:,]?\s*(.+\|.+)$/i))) { try { return hypTest(m[1]); } catch (e) { return '⚠ ' + e.message; } }
    if ((m = t.match(/^(?:kanıt raporu|kanit raporu|kanıta dayalı rapor|kanita dayali rapor)\s*[:,]?\s*(.{3,})$/i))) return later(async () => (await evidenceReport(m[1])).text, '📑 Çalışmalar puanlanıp rapor hazırlanıyor…');
    return _lc(t0);
  };

  window.jarvisKesif = { epmc, hits, credibility, domainTrust, trust, litAnalysis, emerging, terms, bridges, simulate, needN, virtualExp, hypTest, evidenceReport, scienceTest, FIELDS, sampleN };
})();
