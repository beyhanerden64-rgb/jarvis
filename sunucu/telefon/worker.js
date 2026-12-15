/* SATÜRN — “BENİM ADIMA TELEFONLA KONUŞ” sunucusu (Cloudflare Worker + Durable Object)
 * Telefon: değiştirilebilir sağlayıcı modülü (SAGLAYICILAR); varsayılan Twilio Programmable Voice, <Connect><Stream> ÇİFT YÖNLÜ canlı ses (mulaw/8000, base64).
 * Telesekreter: Twilio AMD (MachineDetection=Enable, AsyncAmd) → “telesekreter” ayrı durum; mesaj bırakılmaz, kapatılır.
 * Konuşan: Gemini Live (sunucu tarafında anahtar) — SATÜRN’ün hazır sesi; Beyhan’ın sesi TAKLİT EDİLMEZ.
 * Gizli anahtarlar YALNIZ Worker secret’larında: TWILIO_SID, TWILIO_TOKEN, GEMINI_KEY, SATURN_TOKEN. Hiçbir yanıtta/logda gösterilmez.
 * Değişkenler: TWILIO_FROM (Türk OLMAYAN uluslararası numara — Türkiye’ye Türk arayan numarasıyla arama yapılamaz), TEST_NUMBER (+90…),
 *              CANLI_IZIN ('test' = yalnız TEST_NUMBER aranabilir [varsayılan] | 'acik'), LIVE_MODEL (varsayılan gemini-3.8-live), SES (varsayılan Charon).
 * Ses kaydı YOK, tam döküm YOK: yalnız kısa sonuç (model “aramayi_bitir” aracıyla bildirir) ve durum saklanır; 24 saat sonra silinir.
 * Otomatik yeniden arama YOK. */

/* ---------------- ses dönüştürme (G.711 µ-law ↔ PCM16, yeniden örnekleme) ---------------- */
export function mulawDecode(u8) {
  const out = new Int16Array(u8.length);
  for (let i = 0; i < u8.length; i++) { let u = ~u8[i] & 0xff; const s = u & 0x80, e = (u >> 4) & 7, m = u & 0x0f; let x = ((m << 3) + 0x84) << e; x -= 0x84; out[i] = s ? -x : x; }
  return out;
}
export function mulawEncode(pcm) {
  const out = new Uint8Array(pcm.length);
  for (let i = 0; i < pcm.length; i++) { let x = pcm[i], s = 0; if (x < 0) { x = -x; s = 0x80; } if (x > 32635) x = 32635; x += 0x84; let e = 7; for (let m = 0x4000; (x & m) === 0 && e > 0; m >>= 1) e--; const man = (x >> (e + 3)) & 0x0f; out[i] = ~(s | (e << 4) | man) & 0xff; }
  return out;
}
export function resample(pcm, from, to) {
  if (from === to) return pcm; const n = Math.max(1, Math.round(pcm.length * to / from)), out = new Int16Array(n), r = from / to;
  for (let i = 0; i < n; i++) { const p = i * r, a = Math.floor(p), b = Math.min(a + 1, pcm.length - 1), f = p - a; out[i] = Math.round(pcm[a] * (1 - f) + pcm[b] * f); }
  return out;
}
export const b64e = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
export const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const pcmBytes = i16 => new Uint8Array(i16.buffer, i16.byteOffset, i16.byteLength);
const bytesPcm = u8 => new Int16Array(u8.buffer.slice(u8.byteOffset, u8.byteOffset + (u8.byteLength & ~1)));

/* ---------------- yardımcılar ---------------- */
const J = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' } });
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Authorization,Content-Type' };
export const son4 = t => String(t || '').replace(/\D/g, '').slice(-4);
export const e164TR = t => { const d = String(t || '').replace(/[^\d+]/g, ''); const n = d.startsWith('+') ? d : d.startsWith('90') ? '+' + d : d.startsWith('0') ? '+90' + d.slice(1) : d.length === 10 ? '+90' + d : d; return /^\+90[2-58]\d{9}$/.test(n) ? n : null; };
const esc = s => String(s).replace(/[<>&"']/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c]));
async function eqSafe(a, b) { const e = new TextEncoder(), x = await crypto.subtle.digest('SHA-256', e.encode(String(a))), y = await crypto.subtle.digest('SHA-256', e.encode(String(b))); const u = new Uint8Array(x), v = new Uint8Array(y); let d = 0; for (let i = 0; i < u.length; i++) d |= u[i] ^ v[i]; return d === 0; }
/* Twilio X-Twilio-Signature: HMAC-SHA1(authToken, URL + sıralı (anahtar+değer)) base64 */
export async function twilioSig(token, url, params) {
  const data = url + Object.keys(params).sort().map(k => k + params[k]).join('');
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(token), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  return b64e(new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data))));
}
export const DURUM = { queued: 'araniyor', initiated: 'araniyor', ringing: 'caliyor', 'in-progress': 'gorusmede', answered: 'gorusmede', completed: 'bitti', busy: 'mesgul', 'no-answer': 'yanitsiz', failed: 'baglanti_hatasi', canceled: 'iptal' };
const BITTI = new Set(['bitti', 'mesgul', 'yanitsiz', 'baglanti_hatasi', 'iptal', 'reddedildi']);

/* ---------------- konuşma talimatı (değiştirilemez sınırlar) ---------------- */
export function talimat({ kisi, amac }) {
  return [
    'Sen Beyhan Erden’in yapay zekâ asistanısın ve onun adına kısa bir TELEFON GÖRÜŞMESİ yapıyorsun. Karşındaki kişi: ' + kisi + '.',
    'İLK CÜMLEN AYNEN ŞU OLSUN: “Merhaba, ben Beyhan’ın yapay zekâ asistanıyım. Beyhan adına arıyorum. Konuşmamız uygun mu?”',
    'GÖREVİN (yalnız bu): ' + amac,
    'KURALLAR (asla çiğneme):',
    '1) Doğal, kibar, kısa Türkçe konuş. Kendini HER ZAMAN yapay zekâ asistanı olarak tanıt; Beyhan’mış gibi davranma, onun sesini/kimliğini taklit etme.',
    '2) Yalnız verilen görevle ilgili konuş. Başka konu açılırsa “Bunu Beyhan’a iletirim” de ve göreve dön.',
    '3) Beyhan adına YENİ bir söz, randevu, ödeme, kabul veya taahhütte BULUNMA; sadece soruyu sor ve cevabı not al.',
    '4) Karşı taraf konuşmak istemezse, meşgulse veya “aramayın” derse özür dile, kibarca vedalaş ve hemen aramayi_bitir aracını çağır.',
    '5) Cevabı aldığında teşekkür et, vedalaş ve aramayi_bitir aracını çağır. sonuc alanına karşı tarafın cevabını 1-2 cümleyle, kendi yorumunu katmadan yaz.',
    '6) Kişisel/sağlık/finans bilgisi paylaşma. Sesli mesaja/telesekretere düşersen kısa bir not bırakmadan aramayi_bitir çağır (durum: ulasilamadi).',
    '7) Görüşmeyi 2 dakikayı geçirmemeye çalış.'
  ].join('\n');
}
const ARAC = [{ functionDeclarations: [{ name: 'aramayi_bitir', description: 'Görüşmeyi bitirir. Cevap alındığında, karşı taraf istemediğinde ya da telesekretere düşüldüğünde çağır.', parameters: { type: 'OBJECT', properties: { durum: { type: 'STRING', enum: ['cevap_alindi', 'istemedi', 'ulasilamadi', 'diger'] }, sonuc: { type: 'STRING', description: 'Karşı tarafın cevabının 1-2 cümlelik özeti (yorum katma).' } }, required: ['durum', 'sonuc'] } }] }];

/* ---------------- KÖPRÜ: Twilio çift yönlü akış ↔ Gemini Live ---------------- */
export class Kopru {
  constructor({ twilio, aiConnect, bilgi, model = 'gemini-3.8-live', ses = 'Charon', onSonuc, onBitir, log = () => {} }) {
    Object.assign(this, { twilio, aiConnect, bilgi, model, ses, onSonuc, onBitir, log }); this.sid = null; this.ai = null; this.aiHazir = false; this.bekleyen = []; this.bitti = false; this.sayac = { gelen: 0, giden: 0 };
    twilio.addEventListener('message', e => this.twMsg(e.data)); twilio.addEventListener('close', () => this.kapat('twilio kapandı'));
  }
  async twMsg(raw) {
    let m; try { m = JSON.parse(typeof raw === 'string' ? raw : new TextDecoder().decode(raw)); } catch { return; }
    if (m.event === 'start') { this.sid = m.start?.streamSid || m.streamSid; await this.aiAc(); }
    else if (m.event === 'media' && m.media?.payload && (m.media.track || 'inbound') === 'inbound') {
      this.sayac.gelen++; const pcm16 = resample(mulawDecode(b64d(m.media.payload)), 8000, 16000), msg = JSON.stringify({ realtimeInput: { audio: { data: b64e(pcmBytes(pcm16)), mimeType: 'audio/pcm;rate=16000' } } });
      if (this.aiHazir) this.ai.send(msg); else if (this.bekleyen.length < 150) this.bekleyen.push(msg);
    } else if (m.event === 'mark' && m.mark?.name === 'veda') this.bitir();
    else if (m.event === 'stop') this.kapat('akış durdu');
  }
  async aiAc() {
    this.ai = await this.aiConnect();
    this.ai.addEventListener('message', e => this.aiMsg(e.data)); this.ai.addEventListener('close', () => { if (!this.bitti) this.kapat('yapay zekâ bağlantısı kapandı'); });
    this.ai.send(JSON.stringify({ setup: { model: 'models/' + this.model, generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: this.ses } }, languageCode: 'tr-TR' } }, systemInstruction: { parts: [{ text: talimat(this.bilgi) }] }, tools: ARAC } }));
  }
  async aiMsg(raw) {
    let m; try { m = JSON.parse(typeof raw === 'string' ? raw : new TextDecoder().decode(raw instanceof ArrayBuffer ? new Uint8Array(raw) : raw)); } catch { return; }
    if (m.setupComplete) { this.aiHazir = true; this.ai.send(JSON.stringify({ clientContent: { turns: [{ role: 'user', parts: [{ text: '(Arama bağlandı, karşı taraf telefonu açtı. Şimdi ilk cümleni söyle.)' }] }], turnComplete: true } })); for (const x of this.bekleyen.splice(0)) this.ai.send(x); return; }
    const sc = m.serverContent;
    if (sc?.interrupted && this.sid) this.twilio.send(JSON.stringify({ event: 'clear', streamSid: this.sid }));
    for (const p of sc?.modelTurn?.parts || []) if (p.inlineData?.data && /audio\/pcm/.test(p.inlineData.mimeType || 'audio/pcm')) {
      const rate = +((p.inlineData.mimeType || '').match(/rate=(\d+)/)?.[1] || 24000), ul = mulawEncode(resample(bytesPcm(b64d(p.inlineData.data)), rate, 8000));
      this.sayac.giden++; this.twilio.send(JSON.stringify({ event: 'media', streamSid: this.sid, media: { payload: b64e(ul) } }));
    }
    for (const fc of m.toolCall?.functionCalls || []) if (fc.name === 'aramayi_bitir') {
      const a = fc.args || {}; this.onSonuc?.({ durum: String(a.durum || 'diger').slice(0, 20), sonuc: String(a.sonuc || '').slice(0, 400) });
      this.ai.send(JSON.stringify({ toolResponse: { functionResponses: [{ id: fc.id, name: fc.name, response: { ok: true } }] } }));
      this.vedaBekle = true; setTimeout(() => { if (this.sid) this.twilio.send(JSON.stringify({ event: 'mark', streamSid: this.sid, mark: { name: 'veda' } })); }, 600); setTimeout(() => this.bitir(), 9000);
    }
  }
  bitir() { if (this.bitti) return; this.bitti = true; try { this.ai?.close(); } catch {} this.onBitir?.('asistan bitirdi'); }
  kapat(neden) { if (this.bitti) return; this.bitti = true; this.log('köprü kapandı: ' + neden); try { this.ai?.close(); } catch {} try { this.twilio.close(); } catch {} this.onBitir?.(neden); }
}

/* ---------------- TELEFON SAĞLAYICISI (değiştirilebilir modül) ----------------
 * Her sağlayıcı aynı arayüzü verir: ara(), kapat(), durumCoz(), dogrula(), medyaProtokolu.
 * Şu an desteklenen: twilio (Programmable Voice + <Connect><Stream> çift yönlü). Başka sağlayıcı eklemek = bu nesneye yeni anahtar eklemek. */
async function twilioREST(env, path, form, f = fetch) {
  const body = new URLSearchParams(); for (const [k, v] of form) body.append(k, v);
  const r = await f(`https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_SID}/${path}`, { method: 'POST', headers: { Authorization: 'Basic ' + btoa(env.TWILIO_SID + ':' + env.TWILIO_TOKEN), 'Content-Type': 'application/x-www-form-urlencoded' }, body });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error('Twilio ' + r.status + (j.code ? ' (kod ' + j.code + ')' : '') + (j.message ? ': ' + String(j.message).slice(0, 160) : '')), { st: r.status, code: j.code }); return j;
}
export const AMD = { human: 'insan', unknown: 'insan', machine_start: 'telesekreter', machine_end_beep: 'telesekreter', machine_end_silence: 'telesekreter', machine_end_other: 'telesekreter', fax: 'telesekreter' };
export const SAGLAYICILAR = {
  twilio: {
    ad: 'Twilio Programmable Voice',
    hazir: env => !!(env.TWILIO_SID && env.TWILIO_TOKEN && env.TWILIO_FROM),
    async ara(env, { to, host, id, medya }, f) {
      const twiml = `<Response><Connect><Stream url="wss://${host}/medya/${id}/${medya}"/></Connect></Response>`;
      const c = await twilioREST(env, 'Calls.json', [['To', to], ['From', env.TWILIO_FROM], ['Twiml', twiml], ['Timeout', '25'], ['TimeLimit', '300'],
        ['MachineDetection', 'Enable'], ['AsyncAmd', 'true'], ['AsyncAmdStatusCallback', `https://${host}/amd/${id}`], ['AsyncAmdStatusCallbackMethod', 'POST'],
        ['StatusCallback', `https://${host}/durum/${id}`], ['StatusCallbackMethod', 'POST'], ...['initiated', 'ringing', 'answered', 'completed'].map(e => ['StatusCallbackEvent', e])], f);
      return c.sid;
    },
    async kapat(env, sid, gorusmede, f) { await twilioREST(env, `Calls/${sid}.json`, [['Status', gorusmede ? 'completed' : 'canceled']], f); },
    durumCoz: f => ({ durum: DURUM[f.CallStatus] || null, amd: f.AnsweredBy ? (AMD[f.AnsweredBy] || 'insan') : null, sip: f.SipResponseCode || null }),
    async dogrula(env, url, params, sig) { return eqSafe(sig || '', await twilioSig(env.TWILIO_TOKEN, url, params)); }
  }
};
const saglayici = env => SAGLAYICILAR[env.SAGLAYICI || 'twilio'];
async function geminiWS(env) {
  const url = 'https://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=' + env.GEMINI_KEY;
  const r = await fetch(url, { headers: { Upgrade: 'websocket' } }); const ws = r.webSocket; if (!ws) throw new Error('Gemini canlı bağlantısı açılamadı (' + r.status + ')'); ws.accept(); return ws;
}
const BITTI2 = new Set([...BITTI, 'telesekreter']);

/* ---------------- Durable Object: bir İSTEK NO = bir nesne = en fazla BİR arama (çift tıklama / ağ tekrarı ikinci arama açamaz) ---------------- */
export class Arama {
  constructor(ctx, env, deps = {}) { this.ctx = ctx; this.env = env; this.f = deps.fetch || fetch; this.aiConnect = deps.aiConnect || (() => geminiWS(env)); this.P = saglayici(env); }
  async get() { return (await this.ctx.storage.get('a')) || null; }
  async put(a) { a.g = Date.now(); await this.ctx.storage.put('a', a); try { await this.ctx.storage.setAlarm?.(Date.now() + 24 * 3600e3); } catch {} return a; }
  async alarm() { await this.ctx.storage.deleteAll(); } /* 24 saat sonra her şey silinir */
  ozet(a) { return a && { id: a.id, durum: a.durum, kisi: a.kisi, son4: son4(a.to), sonuc: a.sonuc || null, hata: a.hata || null, sure: a.basla && a.bitis ? Math.round((a.bitis - a.basla) / 1000) : null, kapatan: a.kapatan || null, tekrar: !!a.tekrar }; }
  async bitirSaglayici(a) { if (a.sid) { try { await this.P.kapat(this.env, a.sid, a.durum === 'gorusmede', this.f); } catch (e) { a.hata = a.hata || e.message; } } }
  async fetch(req) {
    const u = new URL(req.url), p = u.pathname;
    if (p === '/baslat') { const b = await req.json(); const run = () => this.baslat(b); const r = (this.sira = (this.sira || Promise.resolve()).then(run, run)); return r; } /* aynı nesneye eşzamanlı istekler SIRAYLA */
    return this.diger(req, u, p);
  }
  async baslat(b) {
    {
      const var0 = await this.get();
      if (var0) { var0.tekrar = true; return J(this.ozet(var0)); } /* aynı istek no tekrar geldi → yeni arama YOK */
      const a = { id: b.id, to: b.to, kisi: b.kisi, amac: b.amac, durum: 'araniyor', t: Date.now(), medya: b.medya };
      await this.put(a);
      try { a.sid = await this.P.ara(this.env, { to: a.to, host: b.host, id: a.id, medya: a.medya }, this.f); }
      catch (e) { a.durum = 'baglanti_hatasi'; a.hata = e.message; }
      await this.put(a); return J(this.ozet(a));
    }
  }
  async diger(req, u, p) {
    const a = await this.get(); if (!a) return J({ hata: 'arama bulunamadı' }, 404);
    if (p === '/durum') { const s = this.P.durumCoz(Object.fromEntries(await req.formData()));
      if (s.durum && !BITTI2.has(a.durum)) { if (s.durum === 'gorusmede' && !a.basla) a.basla = Date.now(); if (BITTI.has(s.durum)) a.bitis = Date.now();
        a.durum = (s.durum === 'bitti' && a.sonuc?.durum === 'istemedi') ? 'reddedildi' : (s.durum === 'bitti' && a.sonuc?.durum === 'ulasilamadi') ? 'telesekreter' : s.durum; if (s.durum === 'baglanti_hatasi' && s.sip) a.hata = 'SIP ' + s.sip; await this.put(a); }
      return new Response(null, { status: 204 }); }
    if (p === '/amd') { const s = this.P.durumCoz(Object.fromEntries(await req.formData()));
      if (s.amd === 'telesekreter' && !BITTI2.has(a.durum)) { a.durum = 'telesekreter'; a.bitis = Date.now(); await this.put(a); try { this.kopru?.kapat('telesekreter'); } catch {} await this.bitirSaglayici({ ...a, durum: 'gorusmede' }); }
      return new Response(null, { status: 204 }); }
    if (p === '/kapat') {
      if (BITTI2.has(a.durum)) return J(this.ozet(a));
      a.kapatan = 'Beyhan'; const gor = a.durum === 'gorusmede'; await this.bitirSaglayici(a);
      try { this.kopru?.kapat('Beyhan kapat dedi'); } catch {}
      a.durum = gor ? 'bitti' : 'iptal'; a.bitis = Date.now(); await this.put(a); return J(this.ozet(a));
    }
    if (p === '/ozet') return J(this.ozet(a));
    if (p === '/medya') {
      if (req.headers.get('Upgrade') !== 'websocket' || !(await eqSafe(u.searchParams.get('k') || '', a.medya || 'x'))) return new Response('yetkisiz', { status: 401 });
      const [cl, sv] = Object.values(new WebSocketPair()); sv.accept(); this.kopruBagla(sv, a);
      return new Response(null, { status: 101, webSocket: cl });
    }
    return J({ hata: 'yok' }, 404);
  }
  kopruBagla(sock, a) {
    this.kopru = new Kopru({ twilio: sock, aiConnect: this.aiConnect, bilgi: { kisi: a.kisi, amac: a.amac }, model: this.env.LIVE_MODEL || 'gemini-3.8-live', ses: this.env.SES || 'Charon',
      onSonuc: async s => { const x = await this.get(); x.sonuc = s; await this.put(x); },
      onBitir: async () => { const x = await this.get(); if (x && !BITTI2.has(x.durum)) await this.bitirSaglayici(x); } });
    return this.kopru;
  }
}

/* ---------------- giriş noktası ---------------- */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export default {
  async fetch(req, env) {
    const u = new URL(req.url), p = u.pathname.replace(/\/+$/, '') || '/', P = saglayici(env);
    if (req.method === 'OPTIONS') return new Response(null, { headers: CORS });
    if (!P) return J({ hata: 'bilinmeyen telefon sağlayıcısı' }, 500);
    const stub = id => env.ARAMA.get(env.ARAMA.idFromName(id)), sub = (id, path, init) => stub(id).fetch(new Request('https://do' + path, init));
    let m;
    if ((m = p.match(/^\/medya\/([\w-]{36})\/([\w]{32})$/))) return stub(m[1]).fetch(new Request('https://do/medya?k=' + m[2], req));
    if ((m = p.match(/^\/(durum|amd)\/([\w-]{36})$/)) && req.method === 'POST') {
      const params = Object.fromEntries(await req.clone().formData());
      if (!(await P.dogrula(env, u.href, params, req.headers.get('X-Twilio-Signature')))) return new Response('imza geçersiz', { status: 403 });
      return sub(m[2], '/' + m[1], { method: 'POST', body: new URLSearchParams(params) });
    }
    /* buradan sonrası SATÜRN uygulamasından: cihaz anahtarı (SATURN_TOKEN) gerekir */
    const tok = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    if (!env.SATURN_TOKEN || !(await eqSafe(tok, env.SATURN_TOKEN))) return J({ hata: 'yetkisiz' }, 401);
    if (p === '/saglik') return J({ ok: true, saglayici: P.ad, kip: env.CANLI_IZIN === 'acik' ? 'acik' : 'test', test_son4: son4(env.TEST_NUMBER), arayan: env.TWILIO_FROM ? '…' + son4(env.TWILIO_FROM) + (String(env.TWILIO_FROM).startsWith('+90') ? ' (UYARI: Türk numarası — Türkiye aramalarında kullanılamaz)' : '') : null, hazir: !!(P.hazir(env) && env.GEMINI_KEY) });
    if (p === '/arama' && req.method === 'POST') {
      const b = await req.json().catch(() => ({})), to = e164TR(b.numara), id = String(b.istekNo || '').toLowerCase();
      if (!UUID.test(id)) return J({ hata: 'İstek numarası yok (çift aramayı önlemek için gerekli).' }, 400);
      if (!to) return J({ hata: 'Numara geçerli bir Türkiye (+90) numarası değil.' }, 400);
      if (!b.amac || String(b.amac).trim().length < 4) return J({ hata: 'Konuşma amacı yok.' }, 400);
      if (!b.onay) return J({ hata: 'Beyhan onayı yok.' }, 400);
      if (env.CANLI_IZIN !== 'acik' && to !== e164TR(env.TEST_NUMBER)) return J({ hata: 'Sunucu TEST kipinde: yalnız onaylı test numarası (…' + son4(env.TEST_NUMBER) + ') aranabilir.' }, 403);
      if (String(env.TWILIO_FROM || '').startsWith('+90')) return J({ hata: 'Arayan numara Türk numarası: Türkiye’ye Türk arayan numarasıyla arama yapılamaz (Twilio TR kuralı).' }, 400);
      const medya = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
      const r = await sub(id, '/baslat', { method: 'POST', body: JSON.stringify({ id, to, kisi: String(b.kisi || '').slice(0, 60), amac: String(b.amac).slice(0, 400), medya, host: u.host }) });
      return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', ...CORS } });
    }
    if ((m = p.match(/^\/arama\/([\w-]{36})(\/kapat)?$/))) { const r = await sub(m[1], m[2] ? '/kapat' : '/ozet', { method: m[2] ? 'POST' : 'GET' }); return new Response(r.body, { status: r.status, headers: { 'Content-Type': 'application/json', ...CORS } }); }
    return J({ hata: 'yok' }, 404);
  }
};
