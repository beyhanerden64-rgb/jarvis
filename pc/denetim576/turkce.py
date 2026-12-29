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
            print('TURKCE',i+1,topic,q['data']['model'],val==normalize(label),round(time.monotonic()-now,2),val if re.fullmatch('[a-z0-9]{1,12}',val) else 'format',flush=True)
        assert len(digests)==1
        ids.extend(digests)
    assert len(set(ids))==2
    print('SUMMARY',len(tests),'both_correct',sum(a==b==normalize(tests[i][2]) for i,(a,b) in enumerate(res)),'complete',sum(None not in r for r in res),'agreement',sum(a==b and a is not None for a,b in res))
    if any(None in r for r in res):raise SystemExit('Eksik model yanıtı')
