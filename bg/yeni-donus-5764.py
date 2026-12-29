"""Paket dondurulduktan sonra yazılan 24 yakın, 12 farklı veya serbest ifade."""
import json,hashlib,sys,time,runpy
from pathlib import Path
from zipfile import ZipFile
base=runpy.run_path(str(Path(__file__).with_name('aktar-5764.py')))
groups=[
('pusula',[
 ("İlk olarak batıya bakıyordum. Saat yönünde üç çeyrek tur döndüm. Hangi yöne dönüğüm? Tek sözcük.",'güney'),
 ("Sonra sağa 270 derece döndüm. Şimdi yönüm nedir? Tek sözcük.",'doğu'),
 ("Saat yönünün tersine 90 derece döndüm. Son durumda nereye bakıyorum? Tek sözcük.",'kuzey')]),
('mülkiyet',[
 ("Zeki saatini Nil’e emanet verdi. Saat kime ait? Sadece adı yaz.",'Zeki'),
 ("Nil saati Ömer’e teslim etti. Saat şu an kimde? Tek kelime.",'Ömer'),
 ("Ömer saati sahibine teslim etti. Saat artık kimde? Yalnız isim.",'Zeki')]),
('giriş',[
 ("Giriş yetişkinler için 37, öğrenciler için 19 TL. 3 öğrenci ile 4 yetişkin için kaç TL tutar? Sadece sayı.",'205'),
 ("Gruba iki öğrenci daha katıldı. Yeni tutar kaç TL oldu? Yalnız rakamla yaz.",'243'),
 ("Gruptan bir yetişkin ayrıldı. Toplam tutar kaç TL? Yalnız rakamla yaz.",'206')]),
('dizi',[
 ("Bir dizide sırasıyla kırmızı, mavi, beyaz ve mor renkleri yineleniyor. 29. renk hangisi? Tek kelime.",'kırmızı'),
 ("Baştan iki rengi sildim. Yeni dizinin 6. rengi nedir? Tek sözcük.",'mor'),
 ("İlk rengi çıkardım. Kalan kısmın 14. rengi ne? Tek sözcük.",'kırmızı')]),
('dönüş',[
 ("Güneye doğru bakıyorum. Sola üç çeyrek tur döndüm. Şimdi hangi yöne dönüğüm? Tek kelime.",'batı'),
 ("180 derece döndüm. Nereye bakıyorum? Tek kelime.",'doğu'),
 ("Ardından sola 450 derece döndüm. Son yönüm nedir? Tek kelime.",'kuzey')]),
('ödünç verme',[
 ("Selin arabasını Bora’ya ödünç verdi. Araba kimdedir? Sadece isim.",'Bora'),
 ("Bora arabayı Emir’e emanet etti. Araba şu an kimin? Tek sözcük.",'Selin'),
 ("Emir arabayı Selin’e iade etti. Araba şimdi kimde? Sadece adı yaz.",'Selin')]),
('indirim',[
 ("Bilet ücreti çocuklar için 6, öğretmenler için 11 lira. Beş çocuk ve iki öğretmen için toplam kaç lira gerekir? Yalnız sayı.",'52'),
 ("Bir öğretmen vazgeçti. Grubun bilet tutarı kaç lira? Yalnız sayı.",'41'),
 ("Toplam dokuz lira indirim yapıldı. Toplam kaç lira oldu? Sadece rakamla.",'32')]),
('sayı dizisi',[
 ("Dizide 17, 11, 42, 51 ve 62 sayıları tekrarlanıyor. 203. sayı nedir? Yalnız rakamla.",'42'),
 ("İlk beş sayıyı attım. Kalan kısmın 100. sayısı ne? Sadece rakamla.",'62'),
 ("Baştan dört sayıyı çıkardım. Yeni dizinin 8. sayısı hangisi? Yalnız sayı.",'11')]),
('yön serbest',[
 ("Yüzüm doğuya dönük. Doksan derecelik bir sağ dönüş yaptım. Karşım hangi yön? Tek kelime.",'güney'),
 ("Bulunduğum yerde arkamı döndüm. Şimdi yüzüm hangi yöne dönük? Tek kelime.",'kuzey'),
 ("Şimdi de sol tarafıma doğru çeyrek tur dönersem nereye bakarım? Tek kelime.",'batı')]),
('karar',[
 ("Yağmur yağarsa şemsiye alırım, aksi durumda almam. Hava yağmurlu. Şemsiye alır mıyım? Yalnız evet veya hayır.",'evet'),
 ("Yağmur dindi, dışarı çıkmadan önce kararımı yeniden veriyorum. Şemsiye alır mıyım? Sadece evet veya hayır yaz.",'hayır'),
 ("Yeniden yağmur başladı. Kurala göre şemsiyeyi alacak mıyım? Sadece evet veya hayır.",'evet')]),
('paylaşım',[
 ("Yirmi yedi cevizi beş kişiye eşit sayıda tam ceviz vererek dağıttım. En az kaç ceviz artar? Yalnız sayı.",'2'),
 ("Baştan dağıtayım. Aynı 27 cevizi üç kişiye eşit bölünce kişi başına kaç tane düşer? Sadece sayı.",'9'),
 ("Üç kişi de paylarından birer ceviz yedi. Toplam kaç ceviz kaldı? Sadece sayı.",'24')]),
('dil',[
 ("Pencere sözcüğünün ilk harfi ne? Yalnız harf yaz.",'p'),
 ("Bu sözcükte e harfi kaç kez geçiyor? Yalnız sayı.",'3'),
 ("Sözcüğün son iki harfini aynı sırayla bitişik yaz.",'re')])]
old=[b for _,b in groups]
qs=[q for b in old for q,a in b]
assert len(old)==12 and len(set(qs+base['allq']))==168
if __name__=='__main__' and '--check' in sys.argv:
 print('PASS 36 soru, 12 ayrı konuşma');sys.exit()
def main():
    pack=Path(sys.argv[1])
    with ZipFile(pack) as z:pyz=z.read('Saturn.pyz')
    print('ZIP',hashlib.sha256(pack.read_bytes()).hexdigest(),'PYZ',hashlib.sha256(pyz).hexdigest(),flush=True)
    import tempfile
    with tempfile.TemporaryDirectory() as d:
        archive=Path(d)/'Saturn.pyz';archive.write_bytes(pyz)
        sys.path.insert(0,str(archive))
        from sohbet import Chat,isolated,tr
        assert str(archive) in sys.modules['sohbet'].__file__
        def norm(w):return tr(w.strip().strip('*')).strip()
        scores=[];ids=None
        with isolated() as pc:
            c=Chat(pc)
            received={}
            def diagnose(path,body=None):
                from yerel import exchange
                result=exchange(path,body)
                if path=='/api/chat':
                    print('STOP',i,j,result.get('done_reason'),result.get('eval_count'),flush=True)
                return result
            def measured(role,h,q):
                from yerel import dialogue
                result=dialogue(pc,role,h,q,send=diagnose)
                received[role]=result
                return result
            pc.dialogue=measured
            for i,block in enumerate(old,1):
                c.clear()
                for j,(question,want) in enumerate(block,1):
                    t=time.monotonic()
                    received.clear()
                    try:rows,proof=c.respond(question,True)
                    except (ValueError,TimeoutError,OSError,RuntimeError) as exc:
                        print('ERROR',i,j,type(exc).__name__,flush=True)
                        rows,proof=[],None
                    if len(rows)!=2:
                        flags=[role in received and norm(received[role]['text'])==norm(want) for role in ('plan','check')]
                        print('MISSING',i,j,list(received),flush=True)
                        record=[i,j,*flags,False,bool(proof),bool(proof and norm(proof[0])==norm(want)),round(time.monotonic()-t,3),'kural' if proof else 'eksik',False]
                        print('CHECK',json.dumps(record,ensure_ascii=False),flush=True)
                        scores.append(record)
                        continue
                    elapsed=round(time.monotonic()-t,3)
                    digests=[r[2] for r in rows]
                    assert len(rows)==len(set(digests))==2 and all(digests) and all(r[1] for r in rows)
                    if ids is None:
                        ids=digests
                        print('MODELS',json.dumps([(r[0],r[2]) for r in rows]),flush=True)
                    assert ids==digests
                    raw=[norm(r[1]) for r in rows]
                    flags=[a==norm(want) for a in raw]
                    source='kural' if proof else 'uyum' if raw[0]==raw[1] else 'farklı'
                    final=norm(proof[0]) if proof else raw[0] if raw[0]==raw[1] else None
                    record=[i,j,*flags,all(flags),bool(proof),final==norm(want),elapsed,source,raw[0]==raw[1]]
                    print('CHECK',json.dumps(record,ensure_ascii=False),flush=True)
                    scores.append(record)

            assert len(scores)==36
            for label,section in [('TRANSFER',scores[:24]),('NOVEL',scores[24:]),('ALL',scores)]:
                print(label,len(section),[sum(r[k] for r in section) for k in range(2,7)],flush=True)
            assert all(r[4] and r[6] for r in scores),'Tüm ham yanıtlar ve sonuçlar birlikte doğrulanmadı.'
if __name__=='__main__':main()
