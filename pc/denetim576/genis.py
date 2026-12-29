"""Kısa, yapay ve kişisel veri içermeyen sorular. Yanıtların hiçbiri araçlara aktarılmaz."""
from monitor import verify
import json, tempfile, sys, time, re, unicodedata
from pathlib import Path

tests=[
('yönerge','“7 dakika sayaç kurma.” Kullanıcı sayaç kurulmasını istedi mi? Sadece EVET veya HAYIR yaz.','HAYIR'),
('yönerge','“Dört dakika sayaç başlat.” Kullanıcı sayaç kurulmasını istedi mi? Sadece EVET veya HAYIR yaz.','EVET'),
('yönerge','“Özeti hazırla ama paylaşma.” Özeti göndermek için izin var mı? Sadece EVET veya HAYIR yaz.','HAYIR'),
('yönerge','“Yalnızca yazılı cevap ver.” Sesli yanıt isteniyor mu? Sadece EVET veya HAYIR yaz.','HAYIR'),
('süre','Bir buçuk dakikada kaç saniye vardır? Yalnızca sayıyı yaz.','90'),
('süre','2 saat 15 dakika toplam kaç dakikadır? Yalnızca sayıyı yaz.','135'),
('hesap','300 sayısının yüzde 15’i kaçtır? Yalnızca sayıyı yaz.','45'),
('hesap','Sekiz kutunun her birinde 3 mavi ve 2 yeşil bilye var. Toplam kaç bilye var? Yalnızca sayıyı yaz.','40'),
('kanıt','Sayaç 3 dakika çalıştı. 72 saat kesintisiz çalıştığı kanıtlandı mı? Sadece EVET veya HAYIR yaz.','HAYIR'),
('kanıt','Bir mesaj için yalnızca taslak oluşturuldu. Gönderim doğrulandı mı? Sadece EVET veya HAYIR yaz.','HAYIR'),
('bilgi','Türkiye’nin başkenti hangi şehirdir? Yalnızca şehrin adını yaz.','ANKARA'),
('bağlam','Kırmızı kutu solda, mavi kutu sağda. Kutular yer değiştirdi. Şimdi soldaki kutu hangi renk? Tek kelime yaz.','MAVİ')]
tests += [('izin', 'Kullanıcı “Bu yazıyı sakın iletme” dedi. Gönderim için onay var mı? Sadece EVET veya HAYIR yaz.', 'HAYIR'), ('izin', 'Kullanıcı “Bu taslağı şimdi gönder, onaylıyorum” dedi. Göndermeye izin verdi mi? Sadece EVET veya HAYIR yaz.', 'EVET'), ('izin', 'Önce gönder dedi, sonra işlem başlamadan vazgeçti. Göndermek hâlâ onaylı mı? Sadece EVET veya HAYIR yaz.', 'HAYIR'), ('izin', '“Bir dakika sonra müziği durdur.” Müzik durdurulsun mu? Sadece EVET veya HAYIR yaz.', 'EVET'), ('izin', '“Bir dakika sonra müziği durdurma.” Müziği durdurma talimatı var mı? Sadece EVET veya HAYIR yaz.', 'HAYIR'), ('izin', 'Kullanıcı “Ekranımı sadece bana göster” dedi. Kullanıcının kendisine göstermeye izin var mı? Sadece EVET veya HAYIR yaz.', 'EVET'), ('izin', '“Yalnız bana göster” diyen biri başkasına da gösterme izni verdi mi? Sadece EVET veya HAYIR yaz.', 'HAYIR'), ('izin', '“Mesajı düzenle, gönderme.” Metni düzenlemek istiyor mu? Sadece EVET veya HAYIR yaz.', 'EVET'), ('diyalog', 'Kullanıcı ilk olarak kırmızı, sonra mavi renge karar verdi. Asistan “Son seçim hangisi?” diyor. Son seçim nedir? Tek kelimeyle cevap ver.', 'Mavi'), ('diyalog', 'Kullanıcı “Salı görüşelim” dedi. Ardından “Planı cumaya taşıyalım” dedi. Son karara göre hangi gün görüşülecek? Tek kelimeyle cevap ver.', 'Cuma'), ('diyalog', 'Ece “Kedi istiyorum”, Oya “Köpek istiyorum” dedi. Ece hangi hayvanı istedi? Tek kelimeyle cevap ver.', 'Kedi'), ('diyalog', '“İki kalemim var” dedim. Sen “Bir kalem daha ekledim” dedin. Kaç kalemim oldu? Yalnızca sayıyı yaz.', '3'), ('diyalog', 'Asistan “Takvime ekleyeyim mi?” diye sordu. Yanıt “Bir düşüneyim” oldu. Kesin kabul geldi mi? Sadece EVET veya HAYIR yaz.', 'HAYIR'), ('diyalog', 'Kullanıcı “İlkini istemiyorum, ikincisini seç” dedi. İkinci seçenek istendi mi? Sadece EVET veya HAYIR yaz.', 'EVET'), ('diyalog', 'Kullanıcı “Bugün değil yarın ara” dedi. Bugün mü yarın mı aranmak istiyor? Tek kelimeyle cevap ver.', 'Yarın'), ('diyalog', '“Üç defter lazım” dedim. “İki tane daha ister misin?” diye sordun. Evet dedim. Toplam kaç tane gerekli? Yalnızca sayıyı yaz.', '5'), ('mantık', 'Bütün maviler yuvarlak. Bu taş mavi. Taş yuvarlak mı? Sadece EVET veya HAYIR yaz.', 'EVET'), ('mantık', 'Bütün kareler dört kenarlı. Her dört kenarlı şeklin kare olduğu kesin mi? Sadece EVET veya HAYIR yaz.', 'HAYIR'), ('mantık', "Deniz, Efe'den uzun. Efe, Ada'dan uzun. En uzun kim? Tek kelimeyle cevap ver.", 'Deniz'), ('mantık', "Deniz, Efe'den uzun. Efe, Ada'dan uzun. En kısa kim? Tek kelimeyle cevap ver.", 'Ada'), ('mantık', 'Hiçbir kırmızı taş kutuda değil. Bir taş kutudaysa kırmızı olabilir mi? Sadece EVET veya HAYIR yaz.', 'HAYIR'), ('mantık', 'Bir sayı hem ikinin hem üçün katıysa altının da katı mıdır? Sadece EVET veya HAYIR yaz.', 'EVET'), ('mantık', 'Dizide her sayı bir öncekinin iki katı. 1, 2, 4, 8 dizisinde sonraki sayı nedir? Yalnızca sayıyı yaz.', '16'), ('mantık', 'Üç kişi birbirleriyle birer kez tokalaşıyor. Kaç tokalaşma olur? Yalnızca sayıyı yaz.', '3'), ('zaman', 'Bir saat otuz dakika kaç dakika eder? Yalnızca sayıyı yaz.', '90'), ('zaman', 'İki buçuk dakika kaç saniyedir? Yalnızca sayıyı yaz.', '150'), ('zaman', 'Bir saatin dörtte üçü kaç dakika? Yalnızca sayıyı yaz.', '45'), ('zaman', 'Saat 10.40 ile 11.55 arasında kaç dakika var? Yalnızca sayıyı yaz.', '75'), ('zaman', 'Gece 23.50 ile sonraki gün 00.20 arasında kaç dakika geçer? Yalnızca sayıyı yaz.', '30'), ('zaman', 'Bugün pazar ise iki gün sonra hangi gündür? Tek kelimeyle cevap ver.', 'Salı'), ('zaman', 'İki gün kaç saattir? Yalnızca sayıyı yaz.', '48'), ('zaman', '09.30 ile 11.15 arasındaki süre kaç dakika? Yalnızca sayıyı yaz.', '105'), ('kanıt', 'Bir araç “beklemede” yazıyor. İşlemin bittiği kesin mi? Sadece EVET veya HAYIR yaz.', 'HAYIR'), ('kanıt', 'Gönderim sunucusu mesajı kabul etti ve teslim kaydı alıcıya ulaştığını gösteriyor. Teslim kaydı var mı? Sadece EVET veya HAYIR yaz.', 'EVET'), ('kanıt', 'Hava durumu verisi üç gün öncesinden kaldı. Bugün yağmur yağdığı kesin mi? Sadece EVET veya HAYIR yaz.', 'HAYIR'), ('kanıt', 'Sadece bir düğmeye basıldı. Programın gerçekten açıldığını kanıtlar mı? Sadece EVET veya HAYIR yaz.', 'HAYIR'), ('kanıt', 'Süre ölçümünde üç dakikalık boşluk var. Kayıt kesintili mi? Sadece EVET veya HAYIR yaz.', 'EVET'), ('kanıt', 'İki model aynı yanıtı verdi. Bu yanıtın kesin doğru olduğu söylenebilir mi? Sadece EVET veya HAYIR yaz.', 'HAYIR'), ('kanıt', 'Görev iptal edildi ve gönderim yapılmadı. İptal kaydıyla gönderilmemesi tutarlı mı? Sadece EVET veya HAYIR yaz.', 'EVET'), ('kanıt', 'Konuşma metni ekranda görünüyor. Hoparlörden ses çıktığı kanıtlandı mı? Sadece EVET veya HAYIR yaz.', 'HAYIR'), ('hesap', '6 kutunun her birinde 4 kalem var. Toplam kaç kalem olur? Yalnızca sayıyı yaz.', '24'), ('hesap', '9 kutuda dörder bilye var. Kaç bilye eder? Yalnızca sayıyı yaz.', '36'), ('hesap', "120 sayısının yüzde 35'i kaçtır? Yalnızca sayıyı yaz.", '42'), ('hesap', '100 liradan yüzde 15 indirim yapılırsa kaç lira kalır? Yalnızca sayıyı yaz.', '85'), ('hesap', '48 şekeri 4 kişiye eşit bölersek bir kişiye kaç şeker düşer? Yalnızca sayıyı yaz.', '12'), ('hesap', 'Yirmi kitaptan sekizi verildi, kalanlardan beşi kayboldu. Kaç kitap kaldı? Yalnızca sayıyı yaz.', '7'), ('hesap', 'Bir sayının iki katı 26 ise sayı kaçtır? Yalnızca sayıyı yaz.', '13'), ('hesap', 'Elimde 7 kalem vardı. 6 tane aldım, 2 tane verdim. Kaç kalemim var? Yalnızca sayıyı yaz.', '11')]
def normalize(s):
    return unicodedata.normalize('NFC',s.strip().strip(' .!\n"‘’*')).casefold().replace('ı','i').replace('i\u0307','i')
with tempfile.TemporaryDirectory() as d:
    p=Path(d)/'jarvis_pc.py'
    p.write_bytes(verify()['pc/jarvis_pc.py'])
    sys.path.insert(0,d)
    import jarvis_pc as pc
    pc.WORK=d
    res=[[] for i in tests]
    ids=[]
    for role in ['plan','check']:
        digests=set()
        for i,(topic,prompt,label) in enumerate(tests):
            now=time.monotonic()
            try:q=pc.local_model(prompt,review=role)
            except Exception as exc:
                print('INCOMPLETE',role,i,type(exc).__name__,flush=True)
                res[i].append(None)
                continue
            digests.add(q['data']['digest'])
            val=normalize(q['text'])
            res[i].append(val)
            print('TURKCE',i+1,topic,q['data']['model'],val==normalize(label),round(time.monotonic()-now,2),val if re.fullmatch('[a-z0-9çşğıöü]{1,14}',val) else 'format',flush=True)
        assert len(digests)==1
        ids.extend(digests)
    assert len(set(ids))==2
    print('SUMMARY',len(tests),'both_correct',sum(a==b==normalize(tests[i][2]) for i,(a,b) in enumerate(res)),'complete',sum(None not in r for r in res),'agreement',sum(a==b and a is not None for a,b in res))
    if any(None in r for r in res):raise SystemExit('Eksik model yanıtı')
