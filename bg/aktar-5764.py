"""Sabit terminali ölçer. 24 önceki, 24 benzer, 12 ayrı konulu yapay soru."""
import json,hashlib,sys,time,runpy
from pathlib import Path
from zipfile import ZipFile
here=Path(__file__).parent
cases=runpy.run_path(str(here/'yeni-5764.py'))['cases']
transfer=[
 ('gece',[
 ("Konser 23:48'de başlıyor ve yirmi beş dakika sürüyor. Kaçta bitecek? Yalnız SS:DD yaz.",'00:13'),
 ("Başlangıç saatini 18 dakika öne aldık. Güncel bitiş saati kaç? Sadece SS:DD yaz.",'23:55'),
 ("Bitimden 12 dakika sonra saat kaçtır? Yalnız SS:DD.",'00:07')]),
 ('geçmiş',[
 ('Dünkü yazının başlığı Ay, bugünkü Yıldız. Bugünkü başlık ne? Tek sözcük.','Yıldız'),
 ('Bugünkü başlık Bulut oldu. Dünkü başlık ne? Tek sözcük.','Ay'),
 ('Güncel bugünkü başlığı yaz. Tek sözcük.','Bulut')]),
 ('koşu',[
 ("Yarışta Aslı, Nuri’den sonra vardı. Pınar Nuri’den sonra vardı. İlk kim? Sadece adı yaz.",'Nuri'),
 ("Sonuncu belli mi? Sadece evet veya hayır yaz.",'Hayır'),
 ("Pınar Aslı’dan önce vardı. Bu üçünden sonuncu kim? Tek kelime.",'Aslı')]),
 ('koli',[
 ('Yedi koli var, her kolide dokuz bardak var. Kaç bardak var? Yalnız rakamla.','63'),
 ('Üç koliyi çıkardım. Kaç bardak kaldı? Sadece sayı.','36'),
 ('İçinden 7 bardak verdim. Geriye kalan bardak sayısını yaz. Sadece rakamla.','29')]),
 ('veya',[
 ('Işık en az bir anahtar açıksa yanıyor. E kapalı ve F açık. Işık yanıyor mu? Yalnız evet veya hayır.','Evet'),
 ('F anahtarını kapattım. Işık yanıyor mu? Yalnız evet veya hayır.','Hayır'),
 ('Sadece E anahtarını açtım. Işık yanıyor mu? Yalnız evet veya hayır.','Evet')]),
 ('harf',[
 ('Listede sırasıyla üzüm, ısırgan, zeytin, incir ve çilek var. Üçüncü sözcüğü yaz. Tek kelime.','zeytin'),
 ('Sözcükleri Türkçe alfabetik sırala. İkinci sözcüğü yaz. Tek kelime.','ısırgan'),
 ('Dördüncü sözcüğü yaz. Tek kelime.','üzüm')]),
 ('deste',[
 ('Önce yeşil, ardından pembe, sonra siyah, en son kırmızı kartı dizdim. İkinci kart hangi renk? Tek sözcük.','pembe'),
 ('Üçüncü kartı çıkardım. Şimdi son kart hangi renk? Tek sözcük.','kırmızı'),
 ('Çıkardığım kartı sıranın başına koydum. Şimdi ikinci kart hangi renk? Tek sözcük.','yeşil')]),
 ('salonlar',[
 ('K salonu 45, D salonu 13 ve V salonu 25 kişilik. 25 kişiye uygun en küçük salon hangisi? Sadece harf yaz.','V'),
 ('Gruba bir kişi katıldı. Gruba yeten en küçük salon hangisidir? Yalnız harf.','K'),
 ('Gruptan on üç kişi çıktı. Yeterli olan en küçük salon hangisi? Sadece harf.','D')])]
novel=[
 ('yön',[
 ('Kuzeye bakıyorum. Sağa çeyrek tur döndüm. Şimdi hangi yöne bakıyorum? Tek kelime.','doğu'),
 ('Aynı yerden yarım tur daha döndüm. Hangi yöne bakıyorum? Tek kelime.','batı'),
 ('Sola çeyrek tur daha döndüm. Son yönüm ne? Tek kelime.','güney')]),
 ('ödünç',[
 ('Ece gitarını Mert’e ödünç verdi. Gitar şimdi kimde? Sadece isim.','Mert'),
 ('Mert gitarı Duru’ya teslim etti. Gitar kimin malı? Sadece isim.','Ece'),
 ('Duru gitarı asıl sahibine geri verdi. Gitar şimdi kimde? Yalnız adı yaz.','Ece')]),
 ('bilet',[
 ('Biletler yetişkinler için 15, çocuklar için 8 lira. İki yetişkin ve üç çocuk için toplam kaç lira ödenir? Yalnız sayı.','54'),
 ('Bir çocuk vazgeçti. Kalan grubun bilet tutarı kaç lira? Sadece sayı.','46'),
 ('Kalan gruba toplam 6 lira indirim uygulandı. Son tutar kaç lira? Sadece sayı.','40')]),
 ('döngü',[
 ('Bir şerit üzerinde sırayla ay, güneş, yıldız desenleri sürekli tekrarlanıyor. İlk desen ay. 8. desen nedir? Tek kelime.','güneş'),
 ('Aynı şeridin 12. deseni ne? Tek kelime.','yıldız'),
 ('İlk deseni kestim. Kalan kısmın 9. deseni ne? Tek kelime.','ay')])]
groups=cases+transfer+novel
first=runpy.run_path(str(here/'iliski-5764.py'))
old=[b for _,b in groups]
allq=[q for b in old+first['old']+first['new'] for q,_ in b]
assert len(old)==20 and len(set(allq))==len(allq)==132
if __name__=='__main__' and '--check' in sys.argv:
    print('PASS 60 soru, 20 konuşma')
    sys.exit()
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

            assert len(scores)==60
            for label,section in [('SEEN',scores[:24]),('TRANSFER',scores[24:48]),('NOVEL',scores[48:]),('ALL',scores)]:
                print(label,len(section),[sum(r[k] for r in section) for k in range(2,7)],flush=True)
            assert all(r[4] and r[6] for r in scores),'Tüm ham yanıtlar ve sonuçlar birlikte doğrulanmadı.'
if __name__=='__main__':main()
