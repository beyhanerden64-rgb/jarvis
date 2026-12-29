"""Yalnız terminalden çalışan yerel sohbet. Komut çalıştırmaz, sohbeti dosyaya kaydetmez."""
import sys, re, unicodedata, time
from pathlib import Path
from fractions import Fraction
from collections import deque
sys.path.insert(0,str(Path(__file__).resolve().parent))
from yerel import isolated, verify_code

def text(s):
    return ''.join(c for c in str(s) if c in '\n\t' or unicodedata.category(c)[0]!='C').strip()
def tr(s):
    return ' '.join(s.lower().replace('i\u0307','i').translate(str.maketrans('çğıöşü','cgiosu')).split()).rstrip('?.!')
def sure(s):
    f=tr(s)
    m=re.fullmatch(r'(?:saat |gece )?(\d{1,2})[.:](\d\d) ile (sonraki gun )?(\d{1,2})[.:](\d\d) (?:arasinda|arasindaki sure) kac dakika(?: var| gecer|dir)?',f)
    if m:
        a,b,c,d=[int(m[i]) for i in [1,2,4,5]]
        if max(a,c)>23 or max(b,d)>59:return 'Saat veya dakika geçersiz.'
        t=(c-a)*60+d-b+(1440 if m[3] else 0)
        if t<0:return 'İkinci saat sonraki güne mi ait?'
        return f'{t} dakika'
    m=re.fullmatch(r'(.+?) kac (saniye|dakika|saat|gun)(?: eder|dir|tir|dur|tur)?',f)
    if not m:return
    unit=dict(saniye=1,dakika=60,saat=3600,gun=86400)
    nums='sifir bir iki uc dort bes alti yedi sekiz dokuz on'.split()
    vals={n:Fraction(i) for i,n in enumerate(nums)}
    vals.update(yirmi=20,otuz=30,kirk=40,elli=50,altmis=60,yarim=Fraction(1,2),ceyrek=Fraction(1,4))
    x=m[1]
    part=re.fullmatch(r'(?:bir )?(saatin|gunun|dakikanin|saniyenin) (yarisi|ceyregi|(?:ucte|dortte|beste|altida|onda) (?:biri|ikisi|ucu|dordu|besi))',x)
    if part:
        src={'saatin':'saat','gunun':'gun','dakikanin':'dakika','saniyenin':'saniye'}[part[1]]
        if part[2] in ('yarisi','ceyregi'):
            fraction=Fraction(1,2 if part[2]=='yarisi' else 4)
        else:
            denom,numer=part[2].split()
            fraction=Fraction(['','biri','ikisi','ucu','dordu','besi'].index(numer),{'ucte':3,'dortte':4,'beste':5,'altida':6,'onda':10}[denom])
        return str(fraction*unit[src]/unit[m[2]])+' '+{'gun':'gün'}.get(m[2],m[2])
    total=Fraction(0); last=10**7
    while x:
        w=re.match(r'^(\d{1,6}(?:[.,]\d{1,4})?|[a-z]+)( bucuk)? (saniye|dakika|saat|gun)(?: |$)',x)
        if not w or unit[w[3]]>=last:return
        last=unit[w[3]]
        q=Fraction(w[1].replace(',','.')) if w[1][0].isdigit() else vals.get(w[1])
        if q is None:return
        total+=(q+(Fraction(1,2) if w[2] else 0))*last
        x=x[w.end():]
    result=total/unit[m[2]]
    return str(result)+' '+{'gun':'gün'}.get(m[2],m[2])

class Chat:
    def __init__(self,pc):
        self.pc=pc
        self.history=deque(maxlen=3)
        self.review_history=deque(maxlen=3)
    def clear(self):
        self.history.clear()
        self.review_history.clear()
    def answer(self,q,both=False):
        q=text(q)
        if not 1<=len(q)<=240 or re.search(r'(?i)hasta|şifre|password|api.?key|token|\d{9}|@|https?://',q):
            raise ValueError('1–240 karakterlik, kişisel bilgi içermeyen bir metin gerekli.')
        deterministic=sure(q)
        if deterministic:
            self.history.append((q,deterministic))
            self.review_history.append((q,deterministic))
            return [('Yerel hesap',deterministic,'')]
        out=[]
        for role in (['plan','check'] if both else ['plan']):
            memory=self.history if role=='plan' else self.review_history
            past=[f'Kullanıcı: {u}\nAsistan: {a}\n' for u,a in memory]
            rule=('Türkçe yanıtla. Araç kullanma veya işlem yaptığını söyleme. '
                  'Önceki konuşmadaki bilgileri koru. Son sorudaki değişiklikleri sırayla uygula. '
                  'Yalnız son soruyu cevapla. İstenen biçime uy, ek açıklama yazma.')
            last=f'\nSon soru: {q}\nYanıt:'
            while past and len(rule)+1+sum(map(len,past))+len(last)>600:
                past.pop(0)
            prompt=rule+'\n'+''.join(past)+last
            r=self.pc.local_model(prompt,review=role)
            out.append((text(r['data']['model']),text(r['text']),r['data'].get('digest','')))
        self.history.append((q,out[0][1]))
        if both:self.review_history.append((q,out[1][1]))
        else:self.review_history.clear()
        return out

def cli():
    if hasattr(sys.stdout,'reconfigure'):sys.stdout.reconfigure(encoding='utf-8',errors='replace')
    verify_code()
    with isolated() as pc:
        c=Chat(pc)
        print('Satürn · Tarayıcısız sohbet. Yalnızca kurulu yerel modeller. Cihaz komutu yürütülmez.')
        print('Özel veri yazmayın. Son üç tur RAM içinde tutulur. Model uygulamasının kendi günlük ayarları geçerlidir.')
        print('/iki ve ardından soru iki yerel yanıt ister. /unut bağlamı sıfırlar. /cik çıkar.')
        while True:
            try:
                q=input('Siz > ').strip()
                if tr(q) in ['/cik','/exit']:break
                if tr(q)=='/unut':
                    c.clear();print('Sohbet bağlamı temizlendi.');continue
                both=q.startswith('/iki ')
                rows=c.answer(q[5:] if both else q,both)
                for name,ans,_ in rows:print(name,'>',ans)
                if len(rows)==2:
                    if not all(x[2] for x in rows) or rows[0][2]==rows[1][2]:print('İki ayrı model doğrulanamadı.')
                    else:print('İki farklı model yanıt verdi. Yanıtların aynı olması doğruluğu garanti etmez.')
            except (EOFError,KeyboardInterrupt):break
            except (ValueError,TimeoutError,OSError,RuntimeError):
                print('Yanıt alınamadı. Soru uzunluğunu ve içeriğini, yerel Ollama hizmetini, kurulu modeli ve belleği kontrol edin.')
if __name__=='__main__':cli()
