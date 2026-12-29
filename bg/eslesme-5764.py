"""Türkçe karşılaştırma. Anahtarlar paket dışındadır. Gerçek kullanıcı verisi kullanılmaz."""
from pathlib import Path
import json,hashlib,runpy,sys,tempfile,time
from zipfile import ZipFile
base=runpy.run_path(str(Path(__file__).with_name('yeni-donus-5764.py')))
p=base['base']
prior=p['first']['old']+p['first']['new']+p['old']+base['old']
# Önceki anahtarda üç hedef ASCII imlayla yazılmıştı.
spelling={'sari':'sarı','yesil':'yeşil','carsamba':'çarşamba'}
assert sum(a in spelling for b in prior for q,a in b)==3
original=[[(q,spelling.get(a,a)) for q,a in b] for b in prior]
extra=[
 [('Bir kelebeğin havalanmasını emreden iki harfli fiil nedir? Tek kelime.','uç'),
  ('Bu fiilin ilk harfini ü olarak değiştirirsen hangi sayı sözcüğü oluşur? Tek kelime.','üç'),
  ('Bu sayıdan bir eksik olan sayıyı rakamla yaz.','2')],
 [('Mavi rafta Kir, sarı rafta Kır yazılı iki tabela var. Sarı raftakini aynen yaz.','Kır'),
  ('İki tabelanın yerini değiştirdim. Sarı raftakini şimdi tek kelimeyle yaz.','Kir'),
  ('Mavi raftaki tabelanın ortasındaki harfi küçük yaz. Sadece harf.','ı')],
 [('İki dosyaya sırasıyla Sure ve Süre adlarını verdim. İkinci dosyanın adı nedir? Tek kelime.','Süre'),
  ('İlk dosyanın adını Söz yaptım. Hangisinin adı değişmedi? Yalnız adı yaz.','Süre'),
  ('İlk dosyanın şimdiki adını küçük harflerle tek başına yaz.','söz')],
 [('Yazı tahtasında iki sözcük var, sırayla OLDU ve ÖLDÜ. İkinciyi küçük harfe çevirip yaz.','öldü'),
  ('Sırayı tersine çevirdim. Yeni ikinci sözcüğü küçük harfle yaz.','oldu'),
  ('Başta ikinci olan sözcüğün son harfini küçük harfle ver.','ü')],
 [('Bir depoda A bölümü boş, B bölümünde yedi tahta var. B, A’dan kaç tahta fazla içerir? Sadece sayı.','7'),
  ('B bölümünden A bölümüne iki tahta aktardım. B artık kaç tahta fazla içeriyor? Yalnız sayı.','3'),
  ('A bölümüne dışarıdan üç tahta daha geldi. İki bölümdeki tahta sayısı eşit mi? Yalnız evet veya hayır.','evet')],
 [('Duru şu anda 12 yaşında. Tan, Duru’dan 4 yaş büyük. Tan şimdi kaç yaşında? Sadece sayı.','16'),
  ('İkisi de 9 yaş büyüdüğünde yaş farkı kaç olur? Sadece sayı.','4'),
  ('O tarihte yaşları toplamı kaç olacak? Yalnız sayı.','46')],
 [('Bir tren her on dakikada bir kalkıyor. İlk kalkış 07.25. Üçüncü kalkış saatini SS:DD biçiminde yaz.','07:45'),
  ('Dördüncü tren iptal edildi. Üçüncü trenden hemen sonraki kalkış saatini SS:DD biçiminde yaz.','08:05'),
  ('İlk trenle bu kalkış arasında kaç dakika var? Sadece sayı.','40')],
 [('Kırmızı ışıkta dur, yeşilde geç. Işık yeşil. Tek sözcükle hangi eylem gerekir?','geç'),
  ('Işık önce kırmızı sonra yeşil oldu. Son durumda ne yapmalı? Tek kelime.','geç'),
  ('Son olarak kırmızı yandı. Hangi eylem gerekir? Tek kelime.','dur')],
 [('Bir iş ancak hem kapı hem pencere kapalıysa biter. Kapı kapalı, pencere açık. İş bitti mi? Yalnız evet veya hayır.','hayır'),
  ('Pencereyi de kapattım. İş bitti mi? Sadece evet veya hayır.','evet'),
  ('Kapıyı açtım. Bitiş koşulu hâlâ sağlanıyor mu? Sadece evet veya hayır.','hayır')],
 [('Yarın cuma ise dün hangi gündü? Tek sözcük.','çarşamba'),
  ('Aynı takvimde bugünden dokuz gün sonrası hangi gün olur? Tek sözcük.','cumartesi'),
  ('Bu son bulduğun günden üç gün öncesine dön. Hangi gün? Tek sözcük.','çarşamba')],
 [('Başlangıçta üç kırmızı ve yedi mavi bilye var. Renklerine bakmadan bir bilye çektim. Rengi kesin bilinir mi? Evet veya hayır.','hayır'),
  ('Bilyenin mavi olduğunu öğrendim. Geri koymadım. Kaç mavi kaldı? Yalnız sayı.','6'),
  ('Bütün kırmızıları ayırdım. Şimdi kalanlardan birini çekiyorum. Rengi ne? Tek kelime.','mavi')],
 [('Bir kasada iki katlı raf var. Üstteki kitap sayısı alttakinin iki katı. Alt rafta 6 kitap var. Üstte kaç kitap var? Yalnız sayı.','12'),
  ('Üstten alta üç kitap indirdim. İki raf artık eşit mi? Evet veya hayır.','evet'),
  ('En son alt raftan bir kitap aldım. Şimdi toplam kaç kitap kaldı? Sadece sayı.','17')]]
groups=original+extra
assert len(groups)==68 and len({q for b in groups for q,a in b})==204
if __name__=='__main__' and '--check' in sys.argv:
    print('PASS 204 temel soru, 68 konuşma')
    sys.exit()
# Ürün arşivi oluşturulduktan sonra yazılan sekiz aktarım ve iki ayrı konu.
fresh=[
 [('Dolapta P bölümünde 14 defter var, S bölümünde 5 defter var. İki bölümde toplam kaç defter var? Sadece sayı.','19'),
  ('P bölümünden S bölümüne dört defter taşıdım. S bölümünde kaç defter kaldı? Yalnız sayı.','9'),
  ('P bölümünden bir defter çıkarıldı. İki bölümdeki defter sayısı eşit mi? Sadece evet veya hayır.','evet')],
 [('Bir kutuda E bölümü boş, F bölümünde on bir bilye var. F kaç bilye fazla içeriyor? Yalnız sayı.','11'),
  ('F bölümünden E bölümüne 7 bilye geçirdim. E, F’den kaç bilye fazla içeriyor? Sadece sayı.','3'),
  ('E bölümüne iki bilye eklendi. Toplam kaç bilye var? Yalnız rakam.','13')],
 [('Asya bugün 28 yaşında. Özgür Asya’dan dokuz yaş genç. Özgür kaç yaşında? Sadece sayı.','19'),
  ('Yedi yıl önce yaşları toplamı kaçtı? Yalnız sayı.','33'),
  ('O zaman yaş farkı kaçtı? Sadece sayı.','9')],
 [('Tolga 34 yaşında. Tolga, Cansu’dan 11 yaş daha büyük. Cansu kaç yaşındadır? Yalnız rakamla yaz.','23'),
  ('Altı sene sonra yaş toplamı kaç olacak? Sadece sayı.','69'),
  ('Şimdi yaşları toplamı kaçtır? Yalnız sayı.','57')],
 [('Minibüs her 22 dakikada bir hareket ediyor. İlk kalkış saat 23.32. Dördüncü kalkış saat kaçta? Sadece SS:DD.','00:38'),
  ('Beşinci sefer iptal edildi. Altıncı sefer iptal edildi. Dördüncü kalkıştan hemen sonraki sefer saat kaçta? Yalnız SS:DD.','01:44'),
  ('İlk kalkışla bu sefer arasında kaç dakika geçer? Yalnız sayı.','132')],
 [('Bir otobüs her yirmi dakikada bir kalkıyor. İlk otobüs 06:15. Üçüncü otobüs kaçta kalkar? Yalnız SS:DD.','06:55'),
  ('Üçüncü otobüsten sonraki sefer saati ne? Yalnız SS:DD yaz.','07:15'),
  ('İlk otobüsle son söylediğin sefer arasında kaç dakika var? Sadece rakamla.','60')],
 [('Öbür gün pazar ise evvelsi gün hangi gündü? Tek kelime.','çarşamba'),
  ('Son bulduğun günden 12 gün sonrası hangi gün olur? Tek kelime.','pazartesi'),
  ('Aynı takvimde bugünden 17 gün öncesi hangi gündü? Tek kelime.','salı')],
 [('Evvelsi gün cuma olursa yarın hangi gün olacak? Tek kelime.','pazartesi'),
  ('O günden 16 gün öncesine git. Hangi gün? Tek kelime.','cumartesi'),
  ('Bugünden beş gün sonra hangi gün olur? Tek kelime.','cuma')],
 [('Defterim için on sekiz sayfa ayırdım. Her gün tam üç sayfa yazarsam kaç günde biter? Yalnız sayı.','6'),
  ('İki gün boyunca bu hızda yazdım. Kaç sayfa boş kaldı? Sadece sayı.','12'),
  ('Kalan boş sayfalar için hızımı günde dört sayfaya çıkardım. Kaç gün daha gerekir? Yalnız sayı.','3')],
 [('Köprüden geçiş yalnız yeşil kartla mümkün. Derya’da sadece mavi kart var. Geçebilir mi? Yalnız evet veya hayır.','hayır'),
  ('Derya bir de yeşil kart aldı. Şimdi geçebilir mi? Sadece evet veya hayır.','evet'),
  ('Derya mavi kartı geri verdi. Geçiş hakkı kaldı mı? Sadece evet veya hayır.','evet')]]
testset=groups+fresh
assert len(testset)==78 and len({q for b in testset for q,a in b})==234
def offline():
    sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'pc/sohbet576'))
    from sohbet import Chat,answer_key as key
    class Sim:
        def dialogue(self,role,h,q):return dict(text='sentetik',data=dict(model=role,digest=role))
    c=Chat(Sim());scored=[]
    for i,block in enumerate(testset):
        c.clear()
        for j,(q,a) in enumerate(block):
            rows,r=c.respond(q,True)
            assert len(rows)==2
            if r:assert key(r[0])==key(a),(i+1,j+1,r[0],a)
            scored.append(int(bool(r)))
    print('LOCAL',len(scored),sum(scored[:168]),sum(scored[168:204]),sum(scored[204:228]),sum(scored[228:234]),sum(scored[234:258]),sum(scored[258:270]),sum(scored[270:]))
    assert sum(scored[:168])==144 and sum(scored[234:258])==24
testset=testset+[[('Dilek bugün 31 yaşında. Emel Dilek’ten 6 yaş genç. Emel kaç yaşında?', '25'), ('5 yıl önce yaş toplamı kaçtı?', '46'), ('O zaman yaş farkı kaçtı?', '6')], [('Dilek 31 yaşında ve Emel ondan altı yaş küçük. Emel şimdi kaç yaşında?', '25'), ('Beş sene geriye gidersek ikisinin yaşları toplamı kaç eder?', '46'), ('Peki o zaman aralarında kaç yaş vardı?', '6')], [('Bugün salı ise dün hangi gündü?', 'pazartesi'), ('O günden 13 gün sonra hangi gün olur?', 'pazar'), ('Bugünden 18 gün önce hangi gündü?', 'cuma')], [('Bugünün salı olduğunu varsay. Dün günlerden neydi?', 'pazartesi'), ('Buna on üç gün eklersek hangi güne geliriz?', 'pazar'), ('Şimdi başa dön, bugünden 18 gün geriye gidersem hangi gün çıkar?', 'cuma')], [('Vapur her 25 dakikada bir kalkıyor. İlk sefer 22:57. Üçüncü sefer saat kaçta?', '23:47'), ('Dördüncü sefer iptal edildi. Üçüncü seferden sonraki sefer saat kaçta?', '00:37'), ('İlk seferle bu sefer arasında kaç dakika geçer?', '100')], [('İlk vapur 22.57’de kalkıyor, sonra 25 dakikada bir vapur var. Üçüncüsü kaçta?', '23:47'), ('Dördüncüyü iptal etmişler. Üçüncüyü kaçırırsam en erken kaçta binebilirim?', '00:37'), ('İlk vapurdan beri kaç dakika geçmiş olur?', '100')], [('A bölümünde 8 kalem var, B bölümünde 4 kalem var. Toplam kaç kalem var?', '12'), ('A bölümünden B bölümüne iki kalem aktardım. İki bölümdeki kalem sayısı eşit mi?', 'evet'), ('B bölümünden 3 kalem alındı. A bölümünde kaç kalem kaldı?', '6')], [('A kutusunda sekiz, B kutusunda dört kalemim var. Hepsi kaç kalem?', '12'), ('A’dan B’ye iki tane koydum. Artık ikisinde eşit sayıda kalem mi var?', 'evet'), ('B’den üç tane aldım. A’da kaç kalem oldu?', '6')]]
assert len(testset)==86
other=[
 [('Onur 42 yaşında, Leyla ondan sekiz yaş daha genç. Leyla bugün kaç yaşında?', '34'),
 ('Dokuz yıl ileriye gidersek ikisinin yaşları toplamı ne eder?', '94'),
 ('Peki, o zaman aralarında kaç yaş olacak?', '8')],
 [('Bugünün cumartesi olduğunu düşün. Öbür gün günlerden ne olacak?', 'pazartesi'),
 ('O güne on altı gün eklersek hangi güne denk gelir?', 'çarşamba'),
 ('Başa dön, bugünden 6 gün geriye gidersek hangi güne geliriz?', 'pazar')],
 [('İlk otobüs 21:54’te hareket ediyor, her 31 dakikada bir sefer var. Dördüncüsü saat kaçta?', '23:27'),
 ('Beşinciyi iptal ettiler. Dördüncüyü kaçırırsam sonraki kaçta?', '00:29'),
 ('İlk otobüsten beri kaç dakika geçer?', '155')],
 [('D kutusunda on bir ve V kutusunda beş defterim var. İkisinde toplam kaç defter var?', '16'),
 ('D’den V’ye 3 adet aktardım. İkisinde de eşit sayıda defter mi var?', 'evet'),
 ('V’ye iki tane ekledim. V’de kaç defter oldu?', '10')],
 [('Ablam benden 7 yaş büyük, ben 26 yaşındayım. Ablam kaç yaşında? Yalnız sayı.', '33'),
 ('İki yıl evvel ikimizin yaşlarının toplamı kaçtı? Yalnız sayı.', '55'),
 ('Şu andan on yıl sonra aramızdaki yaş farkı kaç olacak? Yalnız sayı.', '7')],
 [('Dün perşembeydi diyelim. Yarın günlerden ne? Tek sözcük.', 'cumartesi'),
 ('Yarından itibaren üç gün daha geçsin. Hangi gündeyiz? Tek sözcük.', 'salı'),
 ('Başlangıçtaki perşembeden iki gün gerisi hangi gün? Tek sözcük.', 'salı')],
 [('Sabah yediden itibaren her on iki dakikada bir servis geçiyor. Saat 07:26’dan sonraki ilk servis kaçta? SS:DD yaz.', '07:36'),
 ('O servis kalkmadı. Bir sonrakine binersem saat kaçta yola çıkarım? SS:DD yaz.', '07:48'),
 ('Yediden itibaren toplam kaç dakika beklemiş olurum? Yalnız sayı.', '48')],
 [('Çantada 13 boncuk vardı, masada da 7. Toplam kaç boncuğum var? Sadece sayı.', '20'),
 ('Çantadan üç boncuğu masaya bıraktım. Sayıları eşitlendi mi? Sadece evet veya hayır.', 'evet'),
 ('Masadakilerin yarısını arkadaşıma verdim. Çantayla masada toplam kaç boncuk kaldı? Sadece sayı.', '15')]]
testset+=other
assert len(testset)==94 and len({q for b in testset for q,a in b})==282
if __name__=='__main__' and '--offline' in sys.argv:
    offline();sys.exit()
def run():
    start,end={'yeni':(86,94),'dil':(78,86),'ilk':(0,18),'orta':(18,37),'son':(37,56),'farkli':(56,68),'aktarim':(68,78)}[sys.argv[2]]
    with ZipFile(sys.argv[1]) as z:blob=z.read('Saturn.pyz')
    print('ARCHIVE',hashlib.sha256(blob).hexdigest(),flush=True)
    with tempfile.TemporaryDirectory() as d:
        app=Path(d)/'Saturn.pyz';app.write_bytes(blob)
        sys.path.insert(0,str(app))
        from sohbet import Chat,isolated,tr,verdict,answer_key as key
        from yerel import exchange,dialogue
        assert str(app) in sys.modules['sohbet'].__file__
        ids={};records=[]
        with isolated() as pc:
            c=Chat(pc)
            replies={};stops={};coverage={}
            def query(role,memory,q):
                def send(route,payload=None):
                    r=exchange(route,payload)
                    if route=='/api/chat':
                        stops[role]=r.get('done_reason','?')
                        users='\n'.join(x['content'] for x in payload['messages'] if x['role']=='user')
                        coverage[role]=[len(memory),sum(user in users for user,_ in memory)]
                    return r
                result=dialogue(pc,role,memory,q,send)
                identifier=[result['data']['model'],result['data']['digest']]
                if role not in ids:ids[role]=identifier
                assert ids[role]==identifier
                replies[role]=result['text']
                return result
            pc.dialogue=query
            for i in range(start,end):
                c.clear()
                for j,(q,a) in enumerate(testset[i]):
                    replies.clear();stops.clear();coverage.clear()
                    t=time.monotonic()
                    try:rows,proof=c.respond(q,True)
                    except (ValueError,TimeoutError,OSError,RuntimeError):rows,proof=[],None
                    elapsed=round(time.monotonic()-t,3)
                    roles=['plan','check']
                    values=[replies.get(k,'') for k in roles]
                    strict=[key(v)==key(a) for v in values]
                    old=[tr(v.strip('*'))==tr(a) for v in values]
                    pair=verdict(rows,proof)
                    complete=pair not in ('identity','incomplete','multiline','format')
                    agree=complete and key(values[0])==key(values[1])
                    joint=complete and all(strict)
                    result=key(proof[0])==key(a) if proof else joint
                    row=[3*i+j+1,*strict,joint,bool(proof),result,agree,complete,pair,elapsed,old,all(values) and tr(values[0])==tr(values[1]),[stops.get(k) for k in roles]]
                    row.append([coverage.get(k) for k in roles])
                    print('ROW',json.dumps(row),flush=True);records.append(row)
            print('IDS',json.dumps(ids),flush=True)
            print('STATS',len(records),[sum(x[k] for x in records) for k in range(1,8)],flush=True)
            assert len(records)==3*(end-start) and len({x[1] for x in ids.values()})==2
            assert all(r[3] and r[5] for r in records),'Tüm ham yanıtlar ve sonuçlar doğru değil.'
if __name__=='__main__':run()
