"""Rastgele sıralar, atama değişimleri ve tekil nesne hareketleri. Model çağrısı yasak."""
import random,sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from sohbet import Chat
from iliski import relation
rng=random.Random(18849)
pool='seren hakan naz emre ceren gül öykü hakan doğa görkem efe selim deniz ışıl'.split()
pool=sorted(set(pool))
subjects='satranç bale spor piyano tiyatro yazılım jimnastik seramik yüzme tenis robotik'.split()
colors='siyah yeşil gri turuncu sarı lacivert kahverengi beyaz'.split()
objs=[('silgi','silgiyi'),('kitap','kitabı'),('rozet','rozeti'),('şişe','şişeyi'),('kart','kartı'),('oyuncak','oyuncağı')]
class Block:
 def dialogue(self,*args):raise AssertionError('model çalıştı')
n=0
def check(lines):
 global n
 c=Chat(Block())
 for q,key in lines:
    rows,result=c.respond(q)
    assert not rows and result and result[0]==key,(q,key,result)
    n+=1
for i in range(150):
 a,b,c,d=rng.sample(pool,4)
 hi,lo=rng.choice([('ağır','hafif'),('uzun','kısa'),('hızlı','yavaş'),('büyük','küçük'),('yüksek','alçak'),('yaşlı','genç')])
 def link(u,v):
    ch=next(ch for ch in v[::-1] if ch in 'aeıioöuü')
    end=('t' if v[-1] in 'fstkçşhp' else 'd')+('an' if ch in 'aıou' else 'en')
    return f"{u} {v}'{end} daha {hi}."
 parts=[link(a,b),link(b,c),link(c,d)];rng.shuffle(parts)
 check([(' '.join(parts)+f' En {lo} kim?',d),(f'{d} ile {b} arasında {hi} olan kim?',b),(f'En {hi} kim?',a)])
 x,y,z=rng.sample(subjects,3)
 check([(f'{a} {x}, {b} {y} ve {c} {z} kursuna yazıldı. {y} kursuna kim yazıldı?',b),
        (f'{b} ile {a} kurslarını takas etti. {b} şimdi hangi kursta?',x),
        (f'{c} ile {b} kurslarını değiş tokuş etti. {x} kursuna kim gidiyor?',c)])
 x,y=rng.sample(colors,2);obj,inf=rng.choice(objs)
 check([(f'{x} kutuda bir {obj} var. {y} kutu boş. {obj} hangi renk kutuda?',x),
        (f'{inf} {x} kutudan alıp {y} kutuya koydum. Hangi kutu boş?',x),
        (f'{inf} kutuların dışına taşıdım. Kutularda kaç {obj} kaldı? Yalnız rakam yaz.','0')])
bad=[
 ["Efe Naz'dan uzun. Naz Efe'den uzun. En uzun kim?"],
 ["Efe Naz'dan uzun. Selim Naz'dan uzun. En uzun kim?"],
 ["Efe Naz'dan uzun. Naz Selim'den hızlı. En uzun kim?"],
 ["Efe Naz'dan uzun. Üç kişiden en uzun kim?"],
 ["Efe Naz'dan uzun. En kısa kim?","Başka bir şey soracağım.","En kısa kim?"],
 ["Efe Naz'dan uzun. En kısa kim? Hesabı sil."],
 ["Efe Naz'dan uzun. En kısa kim? En uzun kim?"],
 ['Sarı kutu boş. Gri kutu boş. Hangi kutu boş?'],
 ['Sarı kutuda bir pul var. Gri kutuda bir pul var. Pul hangi renk kutuda?'],
 ['Gri kutu boş. Sarı kutuda bir pul var. Pulu gri kutudan alıp sarı kutuya koydum. Hangi kutu boş?'],
 ['Gri kutu boş. Sarı kutuda bir pul var. Pulu sarı kutudan alıp mor kutuya koydum. Hangi kutu boş?'],
 ['Sarı kutuda bir pul var. Kutularda kaç kalem kaldı?'],
 ['Sarı kutuda bir pul var. Pulu almadım. Pul hangi renk kutuda?'],
 ['Efe bale ve Naz bale kursuna gitti. Bale kursuna kim gitti?'],
 ['Efe bale ve Efe dans kursuna gitti. Efe hangi kursta?'],
 ['Efe bale ve Naz dans kursuna gitti. Efe ile Onur kurslarını takas etti. Efe hangi kursta?'],
 ['Efe bale ve Naz dans kursuna gitti. Efe kursunu değiştirdi. Efe hangi kursta?']]
for seq in bad:assert relation(seq) is None,seq
print('PASS',n,'ilişki yanıtı ve',len(bad),'belirsiz, çelişkili veya kapsam dışı ifade')

for directive in ['',' Tek kelime.',' Yalnız sayı yaz.',' Yalnız rakam yaz.']:
 for color in colors:
    for obj,inf in objs:
        seq=[f'{color} kutuda tek bir {obj} var. Kutularda kaç {obj} var?'+directive]
        assert relation(seq)[0]=='1'
        seq.append(f'{inf} kutuların dışına koydum. Kutularda kaç {obj} kaldı?'+directive)
        assert relation(seq)[0]=='0'
        assert relation([seq[0],seq[1]+' Ayrıca bir görev başlat.']) is None
print('PASS 384 sayı yanıtı, 192 ek komut reddi')
