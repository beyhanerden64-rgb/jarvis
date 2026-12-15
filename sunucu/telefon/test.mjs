// SATÜRN telefon sunucusu — DENEME KİPİ testleri (gerçek arama YOK: Twilio REST ve Gemini Live taklit edilir, kod gerçek)
import W, { Arama, Kopru, SAGLAYICILAR, mulawDecode, mulawEncode, resample, b64e, b64d, twilioSig, e164TR, son4, talimat } from './worker.js';
import { createHmac } from 'node:crypto';
let F = 0, N = 0; const ok = (n, c, x = '') => { N++; if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 400))); };

/* ---- ses dönüştürme ---- */
{ const s = new Int16Array(800).map((_, i) => Math.round(8000 * Math.sin(i / 8))); const d = mulawDecode(mulawEncode(s)); let e = 0; for (let i = 0; i < s.length; i++) e = Math.max(e, Math.abs(d[i] - s[i]) / (Math.abs(s[i]) + 64));
  ok('µ-law kodlama/çözme gidiş-dönüş (G.711 hata payı)', e < 0.07, e);
  ok('µ-law sessizlik 0xFF ↔ 0', mulawEncode(new Int16Array([0]))[0] === 0xff && mulawDecode(new Uint8Array([0xff]))[0] === 0);
  ok('yeniden örnekleme 8k→16k ve 24k→8k uzunlukları', resample(new Int16Array(160), 8000, 16000).length === 320 && resample(new Int16Array(480), 24000, 8000).length === 160); }

/* ---- Twilio imzası ---- */
{ const url = 'https://mycompany.com/myapp.php?foo=1&bar=2', P = { CallSid: 'CA1234567890ABCDE', Caller: '+12349013030', Digits: '1234', From: '+12349013030', To: '+18005551212' };
  const ref = createHmac('sha1', '12345').update(url + Object.keys(P).sort().map(k => k + P[k]).join('')).digest('base64'), mine = await twilioSig('12345', url, P);
  ok('Twilio imzası (bağımsız HMAC-SHA1 ile aynı)', mine === ref, mine + ' ' + ref); }
ok('+90 numara biçimi ve son 4 hane', e164TR('0532 111 22 33') === '+905321112233' && e164TR('+1 555 1234567') === null && e164TR('0212 555 44 33') === '+902125554433' && son4('+905321112233') === '2233');
ok('konuşma talimatı: zorunlu açılış cümlesi + taahhüt yasağı + konu sınırı', /Merhaba, ben Beyhan’ın yapay zekâ asistanıyım\. Beyhan adına arıyorum\. Konuşmamız uygun mu\?/.test(talimat({ kisi: 'A', amac: 'x' })) && /taahhütte BULUNMA/.test(talimat({ kisi: 'A', amac: 'x' })) && /taklit etme/.test(talimat({ kisi: 'A', amac: 'x' })));

/* ---- Worker uçları (Durable Object + Twilio REST taklit) ---- */
const SECRETS = { TWILIO_SID: 'ACtest0000000000000000000000000000', TWILIO_TOKEN: 'gizli_twilio_token_123', GEMINI_KEY: 'AIzaGIZLIgemini', SATURN_TOKEN: 'cihaz-anahtari-uzun-rastgele' };
const twCalls = []; let twMode = 'ok';
const fakeFetch = async (url, o) => { twCalls.push({ url: String(url), body: String(o.body), auth: o.headers.Authorization }); if (twMode === 'geo') return new Response(JSON.stringify({ code: 21215, message: 'Account not authorized to call +905321112233. Perhaps you need to enable some international permissions' }), { status: 400 });
  return new Response(JSON.stringify({ sid: 'CA' + 'f'.repeat(32), status: 'queued' }), { status: 201 }); };
const objs = new Map(), mkStorage = () => { const m = new Map(); return { get: async k => m.get(k), put: async (k, v) => m.set(k, structuredClone(v)), setAlarm: async () => {}, deleteAll: async () => m.clear() }; };
const env = { ...SECRETS, TWILIO_FROM: '+15005550006', TEST_NUMBER: '+905551112233', CANLI_IZIN: 'test',
  ARAMA: { idFromName: n => n, get: id => { if (!objs.has(id)) objs.set(id, new Arama({ storage: mkStorage() }, env, { fetch: fakeFetch })); return objs.get(id); } } };
const H = 'saturn-telefon.ornek.workers.dev', call = (path, init = {}, tok = SECRETS.SATURN_TOKEN) => W.fetch(new Request('https://' + H + path, { ...init, headers: { ...(tok ? { Authorization: 'Bearer ' + tok } : {}), ...(init.headers || {}) } }), env);
const all = []; const J = async r => { const t = await r.text(); all.push(t); try { return { st: r.status, j: JSON.parse(t) }; } catch { return { st: r.status, j: t }; } };
ok('cihaz anahtarı olmadan 401', (await J(await call('/saglik', {}, 'yanlis'))).st === 401);
const sg = await J(await call('/saglik')); ok('sağlık: TEST kipi + test numarasının son 4 hanesi, gizli yok', sg.j.kip === 'test' && sg.j.test_son4 === '2233' && sg.j.hazir === true, JSON.stringify(sg.j));
const uid = () => crypto.randomUUID(); const post = (b, id = uid()) => call('/arama', { method: 'POST', body: JSON.stringify({ istekNo: id, ...b }) });
ok('istek numarası olmadan arama reddedildi (çift arama koruması zorunlu)', (await J(await call('/arama', { method: 'POST', body: JSON.stringify({ numara: '05551112233', amac: 'yarın uygun mu', onay: true }) }))).st === 400);
ok('onaysız arama reddedildi', (await J(await post({ numara: '05551112233', amac: 'yarın uygun mu', kisi: 'Test' }))).st === 400);
ok('geçersiz/Türkiye dışı numara reddedildi', (await J(await post({ numara: '+15551234567', amac: 'yarın uygun mu', onay: true }))).st === 400);
const r403 = await J(await post({ numara: '05321112233', amac: 'yarın uygun mu', kisi: 'Ahmet', onay: true }));
ok('TEST kipinde test numarası DIŞINDAKİ kişi (Ahmet) ARANMADI', r403.st === 403 && /yalnız onaylı test numarası/.test(r403.j.hata) && twCalls.length === 0, JSON.stringify(r403));
env.TWILIO_FROM = '+905009998877'; ok('Türk arayan numarası reddedildi (TR kuralı)', /Türk arayan/.test((await J(await post({ numara: '05551112233', amac: 'yarın uygun mu', onay: true }))).j.hata)); env.TWILIO_FROM = '+15005550006';
const ISTEK = uid(), n00 = twCalls.length;
const [d1, d2] = await Promise.all([post({ numara: '0555 111 22 33', amac: 'Yarın saat üçte görüşebilir miyiz diye sor.', kisi: 'Test Kişi', onay: true }, ISTEK), post({ numara: '0555 111 22 33', amac: 'Yarın saat üçte görüşebilir miyiz diye sor.', kisi: 'Test Kişi', onay: true }, ISTEK)]);
const a1 = await J(d1), a1b = await J(d2);
ok('ÇİFT TIKLAMA (aynı anda 2 istek, aynı istek no) → yalnız 1 Twilio araması', twCalls.length === n00 + 1 && a1.j.id === a1b.j.id && (a1.j.tekrar || a1b.j.tekrar), JSON.stringify([a1.j, a1b.j]));
const a1c = await J(await post({ numara: '0555 111 22 33', amac: 'Yarın saat üçte görüşebilir miyiz diye sor.', kisi: 'Test Kişi', onay: true }, ISTEK));
ok('AĞ TEKRARI (aynı istek no sonradan yeniden) → yeni arama yok, aynı arama döndü', twCalls.length === n00 + 1 && a1c.j.id === a1.j.id && a1c.j.tekrar === true);
const tw = twCalls[n00] || {}, body = new URLSearchParams(tw.body || '');
ok('test numarası: Twilio araması oluşturuldu (To/From/çift yönlü <Connect><Stream>)', a1.st === 200 && a1.j.durum === 'araniyor' && body.get('To') === '+905551112233' && body.get('From') === '+15005550006' && /<Connect><Stream url="wss:\/\/saturn-telefon\.ornek\.workers\.dev\/medya\/[\w-]{36}\/[0-9a-f]{32}"\/><\/Connect>/.test(body.get('Twiml')) && body.getAll('StatusCallbackEvent').length === 4 && body.get('Timeout') === '25' && body.get('MachineDetection') === 'Enable' && body.get('AsyncAmd') === 'true' && /\/amd\//.test(body.get('AsyncAmdStatusCallback')), tw.body);
ok('Twilio’ya kimlik yalnız sunucuda (Basic) gönderildi', tw.auth === 'Basic ' + btoa(SECRETS.TWILIO_SID + ':' + SECRETS.TWILIO_TOKEN));
const id = a1.j.id;
const cb = async (params, sigOk = true) => { const url = `https://${H}/durum/${id}`, sig = sigOk ? await twilioSig(SECRETS.TWILIO_TOKEN, url, params) : 'bozuk'; return W.fetch(new Request(url, { method: 'POST', body: new URLSearchParams(params), headers: { 'X-Twilio-Signature': sig, 'Content-Type': 'application/x-www-form-urlencoded' } }), env); };
ok('imzasız/sahte Twilio durum bildirimi reddedildi', (await cb({ CallStatus: 'completed' }, false)).status === 403);
await cb({ CallStatus: 'ringing', CallSid: 'x' }); ok('durum: çalıyor', (await J(await call('/arama/' + id))).j.durum === 'caliyor');
await cb({ CallStatus: 'in-progress', CallSid: 'x' }); ok('durum: görüşmede', (await J(await call('/arama/' + id))).j.durum === 'gorusmede');
// kapat
const k1 = await J(await call('/arama/' + id + '/kapat', { method: 'POST' }));
ok('“kapat”: Twilio’ya Status=completed gönderildi, durum bitti, kapatan Beyhan', k1.j.durum === 'bitti' && k1.j.kapatan === 'Beyhan' && /Calls\/CA f*/.test(twCalls.at(-1).url.replace('CA', 'CA ')) && new URLSearchParams(twCalls.at(-1).body).get('Status') === 'completed', JSON.stringify(k1.j));
await cb({ CallStatus: 'completed' }); ok('kapandıktan sonra gelen bildirim durumu bozmadı', (await J(await call('/arama/' + id))).j.durum === 'bitti');
// meşgul / yanıtsız / bağlantı hatası ayrı ayrı, otomatik yeniden arama yok
for (const [cs, d] of [['busy', 'mesgul'], ['no-answer', 'yanitsiz'], ['failed', 'baglanti_hatasi']]) {
  const n0 = twCalls.length, a = await J(await post({ numara: '05551112233', amac: 'Yarın uygun mu diye sor', kisi: 'T', onay: true })); const id2 = a.j.id;
  await W.fetch(new Request(`https://${H}/durum/${id2}`, { method: 'POST', body: new URLSearchParams({ CallStatus: cs }), headers: { 'X-Twilio-Signature': await twilioSig(SECRETS.TWILIO_TOKEN, `https://${H}/durum/${id2}`, { CallStatus: cs }) } }), env);
  await new Promise(r => setTimeout(r, 30)); const s = await J(await call('/arama/' + id2));
  ok(`${cs} → “${d}” ayrı gösterildi, otomatik yeniden arama YOK`, s.j.durum === d && twCalls.length === n0 + 1, JSON.stringify(s.j));
}
twMode = 'geo'; const g = await J(await post({ numara: '05551112233', amac: 'Yarın uygun mu diye sor', onay: true })); twMode = 'ok';
ok('sağlayıcı reddi (ör. uluslararası arama izni kapalı) → bağlantı hatası + açık neden', g.j.durum === 'baglanti_hatasi' && /21215/.test(g.j.hata), JSON.stringify(g.j));
// telesekreter (AMD)
{ const a = await J(await post({ numara: '05551112233', amac: 'Yarın uygun mu diye sor', onay: true })), idT = a.j.id, n0 = twCalls.length;
  const sig = async (path, P) => twilioSig(SECRETS.TWILIO_TOKEN, `https://${H}${path}`, P);
  await W.fetch(new Request(`https://${H}/durum/${idT}`, { method: 'POST', body: new URLSearchParams({ CallStatus: 'in-progress' }), headers: { 'X-Twilio-Signature': await sig('/durum/' + idT, { CallStatus: 'in-progress' }) } }), env);
  await W.fetch(new Request(`https://${H}/amd/${idT}`, { method: 'POST', body: new URLSearchParams({ AnsweredBy: 'machine_start' }), headers: { 'X-Twilio-Signature': await sig('/amd/' + idT, { AnsweredBy: 'machine_start' }) } }), env);
  await W.fetch(new Request(`https://${H}/durum/${idT}`, { method: 'POST', body: new URLSearchParams({ CallStatus: 'completed' }), headers: { 'X-Twilio-Signature': await sig('/durum/' + idT, { CallStatus: 'completed' }) } }), env);
  const s1 = await J(await call('/arama/' + idT));
  ok('telesekreter (AMD machine_start) → ayrı “telesekreter” durumu, arama kapatıldı, yeniden arama yok', s1.j.durum === 'telesekreter' && twCalls.length === n0 + 1 && new URLSearchParams(twCalls.at(-1).body).get('Status') === 'completed', JSON.stringify(s1.j)); }
ok('telefon sağlayıcısı değiştirilebilir modül (aynı arayüz)', ['ara', 'kapat', 'durumCoz', 'dogrula', 'hazir'].every(k => typeof SAGLAYICILAR.twilio[k] === 'function'));
// çalarken kapat → iptal
const a3 = await J(await post({ numara: '05551112233', amac: 'Yarın uygun mu diye sor', onay: true }));
const k3 = await J(await call('/arama/' + a3.j.id + '/kapat', { method: 'POST' }));
ok('çalarken “kapat” → Status=canceled, durum iptal', k3.j.durum === 'iptal' && new URLSearchParams(twCalls.at(-1).body).get('Status') === 'canceled', JSON.stringify(k3.j));
ok('hiçbir yanıtta gizli anahtar yok', !all.some(t => Object.values(SECRETS).some(s => t.includes(s))));

/* ---- KÖPRÜ: iki yönlü ses akışı (Twilio ↔ Gemini Live), taklit soketlerle ---- */
const sock = () => { const L = {}, s = { sent: [], closed: false, send: x => s.sent.push(JSON.parse(x)), close: () => { s.closed = true; (L.close || []).forEach(f => f()); }, addEventListener: (k, f) => (L[k] ||= []).push(f), emit: (k, d) => (L[k] || []).forEach(f => f({ data: d })) }; return s; };
const tws = sock(), ais = sock(); let sonuc = null, bitti = null;
const K = new Kopru({ twilio: tws, aiConnect: async () => ais, bilgi: { kisi: 'Test Kişi', amac: 'Yarın saat üçte görüşebilir miyiz diye sor.' }, onSonuc: s => { sonuc = s; }, onBitir: n => { bitti = n; } });
const ul = b64e(mulawEncode(new Int16Array(160).map((_, i) => Math.round(5000 * Math.sin(i / 5)))));
tws.emit('message', JSON.stringify({ event: 'start', start: { streamSid: 'MZ1', mediaFormat: { encoding: 'audio/x-mulaw', sampleRate: 8000, channels: 1 } } })); await new Promise(r => setTimeout(r, 10));
const setup = ais.sent[0]?.setup; ok('köprü: Gemini Live kurulumu (ses yanıtı, SATÜRN sesi, talimat, bitirme aracı)', setup && setup.generationConfig.responseModalities[0] === 'AUDIO' && setup.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName === 'Charon' && /Yarın saat üçte/.test(setup.systemInstruction.parts[0].text) && setup.tools[0].functionDeclarations[0].name === 'aramayi_bitir', JSON.stringify(setup).slice(0, 300));
tws.emit('message', JSON.stringify({ event: 'media', streamSid: 'MZ1', media: { track: 'inbound', payload: ul } })); await new Promise(r => setTimeout(r, 5));
ok('kurulum bitmeden gelen karşı taraf sesi bekletildi (kaybolmadı)', ais.sent.length === 1 && K.bekleyen.length === 1);
ais.emit('message', JSON.stringify({ setupComplete: {} })); await new Promise(r => setTimeout(r, 5));
ok('kurulum sonrası: asistan ilk cümleyi söylemesi için tetiklendi + bekleyen ses iletildi', /ilk cümleni söyle/.test(ais.sent[1]?.clientContent?.turns?.[0]?.parts?.[0]?.text || '') && ais.sent[2]?.realtimeInput?.audio?.mimeType === 'audio/pcm;rate=16000');
const pc = b64d(ais.sent[2].realtimeInput.audio.data); ok('karşı taraf → yapay zekâ: µ-law 8k → PCM16 16k (160 örnek → 320 örnek)', pc.length === 640, pc.length);
const pcm24 = new Int16Array(480).map((_, i) => Math.round(6000 * Math.sin(i / 7)));
ais.emit('message', JSON.stringify({ serverContent: { modelTurn: { parts: [{ inlineData: { mimeType: 'audio/pcm;rate=24000', data: b64e(new Uint8Array(pcm24.buffer)) } }] } } })); await new Promise(r => setTimeout(r, 5));
const md = tws.sent.find(x => x.event === 'media'); ok('yapay zekâ → karşı taraf: PCM 24k → µ-law 8k Twilio media (480 → 160 bayt)', md && md.streamSid === 'MZ1' && b64d(md.media.payload).length === 160, JSON.stringify(md || {}).slice(0, 120));
ais.emit('message', JSON.stringify({ serverContent: { interrupted: true } })); await new Promise(r => setTimeout(r, 5));
ok('SÖZ KESME: karşı taraf konuşunca asistanın çalan sesi durduruldu (Twilio clear)', tws.sent.some(x => x.event === 'clear' && x.streamSid === 'MZ1'));
{ const n = ais.sent.length; tws.emit('message', JSON.stringify({ event: 'media', streamSid: 'MZ1', media: { track: 'inbound', payload: ul } })); await new Promise(r => setTimeout(r, 5));
  ok('SÖZ KESME: kesildikten sonra karşı tarafı dinlemeye devam (ses yapay zekâya akıyor)', ais.sent.length === n + 1 && !!ais.sent[n].realtimeInput); }
ais.emit('message', JSON.stringify({ toolCall: { functionCalls: [{ id: 'f1', name: 'aramayi_bitir', args: { durum: 'cevap_alindi', sonuc: 'Yarın üçte uygun olduğunu söyledi.' } }] } })); await new Promise(r => setTimeout(r, 700));
ok('asistan bitirince kısa sonuç alındı + araç cevabı gönderildi', sonuc?.durum === 'cevap_alindi' && /üçte uygun/.test(sonuc.sonuc) && ais.sent.some(x => x.toolResponse?.functionResponses?.[0]?.id === 'f1'), JSON.stringify(sonuc));
ok('veda sesi bitince kapatmak için işaret (mark) gönderildi', tws.sent.some(x => x.event === 'mark' && x.mark.name === 'veda'));
tws.emit('message', JSON.stringify({ event: 'mark', streamSid: 'MZ1', mark: { name: 'veda' } })); await new Promise(r => setTimeout(r, 5));
ok('veda bitti → arama kapatıldı', bitti === 'asistan bitirdi' && K.bitti);
const t2 = sock(), a2 = sock(); let b2 = null; new Kopru({ twilio: t2, aiConnect: async () => a2, bilgi: { kisi: 'X', amac: 'y' }, onBitir: n => { b2 = n; } });
t2.emit('message', JSON.stringify({ event: 'start', start: { streamSid: 'MZ2' } })); await new Promise(r => setTimeout(r, 5)); t2.emit('message', JSON.stringify({ event: 'stop' }));
ok('karşı taraf kapatınca köprü ve yapay zekâ bağlantısı kapandı', b2 === 'akış durdu' && a2.closed);
console.log(F ? `\n${F}/${N} HATA` : `\nHEPSİ GEÇTİ ${N}/${N}`); process.exit(F ? 1 : 0);
