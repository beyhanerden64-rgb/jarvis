# SATÜRN — “Benim Adıma Telefonla Konuş” sunucusu

Bu klasör, gerçek telefon görüşmesi için gereken sunucu kodudur. Kod hazır ve deneme kipinde test edildi.
**Canlı görüşme henüz yapılmadı.** Aşağıdaki hesap ve ücret adımları Beyhan'ın onayı olmadan yapılmaz.

## Nasıl çalışır
SATÜRN (telefon/PC) → bu Worker (Cloudflare) → Twilio araması → karşı taraf açınca **çift yönlü canlı ses**
(`<Connect><Stream>`, mulaw 8 kHz) ↔ Gemini Live (SATÜRN'ün hazır sesi "Charon"; Beyhan'ın sesi taklit edilmez).

- Sağlayıcı anahtarları (Twilio, Gemini) **yalnız Worker secret** olarak durur; SATÜRN uygulamasında ve loglarda yoktur.
- SATÜRN uygulamasına yalnız Worker adresi ve `SATURN_TOKEN` (cihaz anahtarı) girilir.
- Ses kaydı ve tam döküm tutulmaz; yalnız kısa sonuç ve durum saklanır, 24 saat sonra silinir.
- Otomatik yeniden arama yok. Meşgul / yanıtsız / bağlantı hatası / reddetti / iptal ayrı döner.
- `CANLI_IZIN = "test"` iken **yalnız `TEST_NUMBER`** aranabilir (sunucu başka numarayı 403 ile reddeder).

## Ek korumalar (52.50)
- Özellik SATÜRN'de **varsayılan KAPALI** (“benim adıma aramayı aç”).
- **Çift arama yok:** her onay kartı tek bir `istekNo` taşır; sunucu aynı numarayla gelen ikinci isteğe yeni arama açmaz (aynı aramayı döndürür).
- **Telesekreter:** Twilio AMD (`MachineDetection=Enable`, `AsyncAmd=true`) → ayrı “telesekreter” durumu; mesaj bırakılmaz, kapatılır.
- **Sağlayıcı değiştirilebilir:** `SAGLAYICILAR` nesnesi (ara / kapat / durumCoz / dogrula / hazir); `SAGLAYICI` değişkeniyle seçilir.

## Seçilen yol: neden LiveKit değil
LiveKit Agents (Apache-2.0, sürüm 1.9.3) + SIP de giden aramayı destekliyor (örnek: livekit-examples/outbound-caller-python/agent.py, MIT).
Ama ek olarak LiveKit Cloud/sunucusu, ayrı bir SIP trunk sağlayıcısı (yine Twilio/Telnyx) ve Python ajan süreci gerekir.
Twilio + çift yönlü Media Streams yolu SATÜRN'e **sıfır yeni istemci bağımlılığı** ve tek bir ücretsiz Worker ile çalışır.

## Resmi kaynaklardan doğrulananlar (15.12.2026)
- **Arayan numara:** Twilio Türkiye kuralı — Türkiye'ye yapılan aramalarda Türk arayan numarası veya gizli numara kullanılamaz.
  Beyhan'ın Türk numarası arayan olarak **görünmez**; karşı taraf Twilio'dan alınan **yabancı** numarayı görür. Kod Türk numarasıyla aramayı reddeder.
  (twilio.com/en-us/guidelines/tr/voice)
- **Ücret (Twilio liste fiyatı):** Türkiye sabit 0,0701 $/dk, Türkiye mobil 0,2875 $/dk; Twilio numarası aylık yaklaşık 1,15 $'dan başlar.
  (twilio.com/en-us/voice/pricing/tr) + Gemini Live kullanımı.
- **Çift yönlü ses:** `<Connect><Stream>` çift yönlüdür; ses mulaw/8000 base64 gönderilir. (twilio.com/docs/voice/media-streams)
- **Sunucu:** Cloudflare Workers ücretsiz planında SQLite Durable Objects kullanılabilir. (developers.cloudflare.com/durable-objects)

## Kurulum (her adım Beyhan onayıyla)
1. Twilio hesabı → Voice → Geo Permissions'ta **Türkiye**'yi aç → Türk olmayan bir numara al (ör. ABD).
2. Cloudflare hesabı → bu klasörde `npx wrangler deploy`.
3. Gizliler: `npx wrangler secret put TWILIO_SID` / `TWILIO_TOKEN` / `GEMINI_KEY` / `SATURN_TOKEN` / `TWILIO_FROM` / `TEST_NUMBER`.
4. SATÜRN'de: “telefon ayarları” → Worker adresi + `SATURN_TOKEN` → “telefon canlı kipi aç”.
5. İlk gerçek deneme **yalnız TEST_NUMBER** ile. Gerçek kişiler için `CANLI_IZIN = "acik"` ancak Beyhan ayrıca onaylarsa yapılır.

## Test
`node test.mjs` — 41 kontrol (Twilio REST ve Gemini Live taklit edilir; kod gerçek).
