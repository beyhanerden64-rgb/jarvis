"""Yalnız yardımcı kodu. Çevrimdışı, basit sahte model yanıtları."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from sohbet import Chat
class Probe:
 def __init__(self):self.seen=[]
 def dialogue(self,role,history,q):
    self.seen.append((role,list(history),q))
    return {'text':'birinci-model' if role=='plan' else 'ikinci-model','data':{'model':role,'digest':role}}
def shift():
 p=Probe(); c=Chat(p)
 c.respond('Örnek bahçe kapısı yeşil. Rengi nedir?')
 c.respond('İlk sorudaki kapı hangi renkti?',True)
 assert p.seen[-1][0]=='check' and p.seen[-1][1] and 'yeşil' in p.seen[-1][1][0][0]
 assert 'birinci-model' not in str(p.seen[-1])
 c.respond('Kapıyı sarıya boyadım. Şimdi ne renk?')
 c.respond('Önceki renk neydi?',True)
 assert 'ikinci-model' not in str(p.seen[-2]) and 'birinci-model' not in str(p.seen[-1])
 assert len(p.seen[-1][1])==3 and 'sarıya' in p.seen[-1][1][-1][0]
 c.clear();c.respond('Neyi hatırlıyorsun?',True)
 assert not p.seen[-1][1] and not p.seen[-2][1]
def timecheck():
 p=Probe();c=Chat(p)
 q='1 saat 25 dakika kaç dakika?'
 c.respond(q);assert not p.seen
 c.clear();rows,rule=c.respond(q,True)
 assert len(rows)==2 and rule[0]=='85 dakika'
 assert [row[2] for row in rows]==['plan','check'] and all(not h for _,h,_ in p.seen)
 assert all('85' not in str(msg) for msg in p.seen)
 assert c.history[-1][1]=='birinci-model' and c.review_history[-1][1]=='ikinci-model'
 assert c.respond('Saat 27:31 ile 19:25 arasında kaç dakika?',True)[0][0][1]=='Saat veya dakika geçersiz.'
 assert len(p.seen)==2
 class Offline:
    def dialogue(self,*args):raise OSError()
 assert Chat(Offline()).respond(q,True)[1][0]=='85 dakika'
def no_mix():
 p=Probe();c=Chat(p)
 c.respond('Bugün perşembe. Yarın hangi gün?',True)
 assert 'cuma' not in str(p.seen)
 c.respond('Dün hangi gündü?',True)
 assert 'ikinci-model' not in str(p.seen[-2]) and 'birinci-model' not in str(p.seen[-1])
 assert len(c.history)==len(c.review_history)==2
if __name__=='__main__':
 n=0
 for f in (shift,timecheck,no_mix):
    try:f();print('PASS',f.__name__)
    except AssertionError:n+=1;print('FAIL',f.__name__)
 assert not n,n

# Bir ara tur yanıtsız kalırsa eski bilgiye dayanarak kesin cevap verme.
def gaptest():
 from yerel import ShortReply
 cases=0
 for err in [TimeoutError,OSError,ValueError,RuntimeError,ShortReply]:
    class Lost:
        def dialogue(self,*args):raise err('deneme')
    for dual in [False,True]:
        for first,interrupted,later,new in [
          ('Kutuda beş kalem var. Kaç kalem var?','İki kalemi okul için ayırdım. Kaç kalem var?','Kaç kalem kaldı?','Kutuda 3 kalem var. Kaç kalem var?'),
          ('Ders 11:30 başlayıp on dakika sürer. Kaçta biter?','Derste ara verildi. Saat kaç?','Kaçta biter?','Ders 12:00 başlayıp 10 dakika sürer. Kaçta biter?'),
          ('Bugün salı. Yarın hangi gün?','Bir hafta sonu geçti. Gün ne?','Dün hangi gündü?','Bugün pazar. Dün hangi gündü?')]:
            c=Chat(Lost());assert c.respond(first)[1]
            try:c.respond(interrupted,dual)
            except (ValueError,OSError,RuntimeError):pass
            else:raise AssertionError(interrupted)
            assert not c.history and not c.review_history and any('temizlendi' in s for s in c.warnings)
            try:c.respond(later)
            except (ValueError,OSError,RuntimeError):pass
            else:raise AssertionError(later)
            assert c.respond(new)[1] and not c.warnings
            cases+=1
        c=Chat(Lost())
        c.respond('Kutuda dört kalem var. Kaç kalem var?')
        assert c.respond('İki kalem eklendi. Kaç kalem var?',dual)[1][0]=='6'
        assert c.respond('Bir kalem alındı. Kaç kalem kaldı?')[1][0]=='5'
        cases+=1
 print('PASS ARALIK',cases,'kesinti ve geçerli yerel sonuç')
if __name__=='__main__':gaptest()
