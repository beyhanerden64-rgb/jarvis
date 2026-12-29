"""Türkçe kural denemeleri. Sonuç beklentileri uygulamaya iletilmez."""
import sys,random,datetime
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from sohbet import Chat
from mantik import solve

def expected(rows,v):
 r=solve(rows)
 assert r and r[0]==str(v),(rows,r,v)
rng=random.Random(46711)
week='pazartesi salı çarşamba perşembe cuma cumartesi pazar'.split()
count=0
for i,d in enumerate(week):
 for offset in range(-40,41):
    stamp=datetime.date(2025,1,6)+datetime.timedelta(days=i+offset)
    expected([f"Bugün {d}. {abs(offset)} gün {'öncesi' if offset<0 else 'sonrası'} hangi gün?"],week[stamp.weekday()])
    count+=1
for i in range(120):
 k=rng.randrange(1,80)
 x=rng.randint(0,k);y=rng.randint(0,99)
 place,loc=rng.choice([('çantada','çantaya'),('sepette','sepete'),('dolapta','dolaba')])
 unit=rng.choice(['silgi','şişe','oyuncak','defter','tabak'])
 first=f'{place} {k} {unit} var, {x} {unit} alındı. Kaç {unit} kaldı?'
 second=f'{loc} {y} {unit} eklendi. Kaç {unit} oldu?'
 expected([first],k-x);expected([first,second],k-x+y)
 color1,color2=rng.sample(['gri','siyah','kırmızı','pembe','turuncu','mor'],2)
 multi=f'{k} {color1} ve {x} {color2} {unit} var. Toplam kaç {unit} var?'
 expected([multi],k+x)
 expected([multi,f'{y} {color2} {unit} eklendi. Şimdi kaç {color2} {unit} var?'],x+y)
 count+=4
for i in range(80):
 p=rng.sample(['deniz','oya','tolga','arı','çeşme','kale','sis','ay','kaya','göl'],4)
 a,b=rng.sample([0,1,2,3],2)
 ranks=['birinci','ikinci','üçüncü','dördüncü']
 listed=p.copy();rng.shuffle(listed)
 s=', '.join(listed)+' sıraya girdi. '+'. '.join(f'{p[i]} {ranks[i]}' for i in [0,2,3])+'. İkinci sırada kim?'
 expected([s],p[1])
 t=f'{ranks[a]} ile {ranks[b]} yer değiştirdi. İlk kim oldu?'
 p[a],p[b]=p[b],p[a]
 expected([s,t],p[0])
 expected([s,t,'Sonuncu kim kaldı?'],p[-1]);count+=3
bad=[['Yarın hangi gün?'],['Bugün çarşamba. Bugün pazar. Dün hangi gündü?'],
     ['Dün çarşambaydı. Yarın hangi gün?'],['Masada kaç kalem var?'],
     ['Üç silgi var. Beş silgi alındı. Kaç silgi kaldı?'],
     ['Deniz, Yonca ve Nil bir sırada. İlk kim?'],
     ['Deniz, Yonca ve Nil bir sırada. Deniz ilk. Yonca ilk. Son kim?'],
     ['Üç taş var. Kaç taş var?','Bir çiçek eklendi. Kaç taş kaldı?'],
     ['Üç taş var. Kaç taş var?','Bir şey değişti.','Kaç taş kaldı?'],
     ['Masada 2 gri, 3 siyah top var. Toplam kaç top var?','Bir top alındı. Kaç gri top kaldı?'],
     ['Çantada 12 silgi var. Masada kaç silgi var?'],['Yarın için alarm kur'],
     ['Üç taş var. Kaç taş var? Dosya sil.'],['Pazar günü eve git'],['Kaç saat kaldı?'],
     ['İki kutu var. Bir kutu almadım. Kaç kutu kaldı?'],['Deniz, Yonca sıraya girdi. Ortada kim?']]
for seq in bad:assert solve(seq) is None,seq
class Deny:
 def local_model(self,*a,**kw):raise AssertionError('Hesap için istek yapıldı')
c=Chat(Deny());assert c.respond('Bugün cuma. İki gün sonrası hangi gün?')[1][0]=='pazar'
assert c.respond('Dün hangi gündü?')[1][0]=='perşembe'
c.clear();assert not c.history and not c.review_history
class Unavailable:
 def local_model(self,*a,**kw):raise OSError('kapalı')
assert Chat(Unavailable()).respond('Bugün salı. Dün hangi gündü?',True)==([],('pazartesi','salı -1 gün'))
print('PASS',count,'üretilmiş örnek,',len(bad),'çekilme, yerel yol ve çevrimdışı uyarlama')

# Aynı rengin sayısı ve farklı renk sayısı ayrı büyüklüklerdir.
tests=refused=0
from durum import scenario
def expect_chat(*pairs):
    global tests
    c=Chat(Deny())
    for question,value in pairs:
        rows,proof=c.respond(question)
        assert not rows and proof and proof[0]==str(value),(question,proof,value)
        tests+=1
for name,obj in [('gri','griyi'),('mavi','maviyi'),('sarı','sarıyı'),('turuncu','turuncuyu'),
                 ('yeşil','yeşili'),('pembe','pembeyi'),('beyaz','beyazı'),('kırmızı','kırmızıyı')]:
    for unit,form in [('düğme','düğmeyi'),('pul','pulu'),('boncuk','boncuğu'),('top','topu'),('bilye','bilyeyi')]:
        for n in (1,2,5,13):
            expect_chat((f'Sepette bir {name} {unit} ve {n} mor {unit} var. {obj} çıkardım. Kaç {unit} kaldı?',n),
                        ('Sepette hangi renk kaldı?','mor'),
                        (f'{obj} geri koydum. Kaç farklı renk var?',2),
                        (f'{n} mor {form} alınca sepette hangi renk kaldı?',name))
for size in range(2,9):
    for i in range(16):
        shapes=rng.choices(['ay','üçgen','kare','çember','ok','kalp','yıldız','çiçek'],k=size)
        r=['ilk','ikinci','üçüncü','dördüncü','beşinci','altıncı','yedinci','sekizinci']
        a,b=rng.sample(range(size),2)
        q='Kartlarda soldan sağa '+', '.join(shapes)+' var. Kaç farklı şekil var?'
        before=len(set(shapes))
        shapes[a],shapes[b]=shapes[b],shapes[a]
        expect_chat((q,before),
                    (f'{r[a]} kart ile {r[b]} kartı yer değiştirdim. {r[a]} kartın şekli ne?',shapes[a]),
                    ('En sağdaki kartı aldım. Sağdan sola şekilleri yaz.',', '.join(shapes[-2::-1])),
                    ('Aldığım kartı başına ekledim. İlk kartta hangi şekil var?',shapes[-1]))
for q in ['Moru çıkardım. Hangi renk kaldı?', 'Bir kırmızı düğme alındı. Kaç düğme var?',
          'Sarıyı geri koydum. Kaç farklı renk var?', 'Hangi renk kaldı?', 'Bir düğme alındı. Hangi renk kaldı?',
          'İki sarı düğmeyi aldım. Kaç farklı renk kaldı?', 'Bir mor düğmeyi almadım. Kaç düğme var?',
          'Bir sarı düğmeyi çıkardım. Dolapta kaç düğme var?', 'Bir mor düğmeyi alırsam belki kaç tane kalır?',
          'Kaç düğme var? Bir komut ver.', 'Mavi düğme var mı?', 'Sarıyı çıkardım. Sarıyı geri koydum. Sarıyı geri koydum. Kaç düğme var?']:
    assert not solve(['Kutuda bir sarı ve iki mor düğme var. Kaç düğme var?',q]),q
    refused+=1
for q in ['Ortadaki kartın şekli ne?', 'En soldaki kartı çıkarmadım. Kaç kart kaldı?',
          'İlk kartla birinci kartı yer değiştirdim. Kaç kart var?', 'Sağdan sola üç şekli yaz.',
          'Üçüncü kartta hangi şekil var?', 'İlk kartı aldım. Son kartı da aldım. Kaç kart var?',
          'Önceki kartın rengi ne?', 'Kartlarda sırayla mavi, mor, kırmızı var. Kaç farklı şekil var?']:
    assert not scenario(['Kartlarda sırayla ay, kare var. Kaç kart var?',q]),q
    refused+=1
print('PASS NESNE',tests,'hesap',refused,'belirsiz örnek')
