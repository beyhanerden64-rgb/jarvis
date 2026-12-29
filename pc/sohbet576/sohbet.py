"""Yalnız terminalden çalışan yerel sohbet. Komut çalıştırmaz, sohbeti dosyaya kaydetmez."""
import sys, re, unicodedata, time
from pathlib import Path
from fractions import Fraction
from collections import deque
sys.path.insert(0,str(Path(__file__).resolve().parent))
from yerel import isolated, verify_code, different_from, SameModel, ShortReply, shareable
from mantik import solve
from konum import positions
from iliski import relation
from durum import scenario

def text(s):
    return ''.join(c for c in str(s) if c in '\n\t' or unicodedata.category(c)[0]!='C').strip()
def tr(s):
    return ' '.join(s.lower().replace('i\u0307','i').translate(str.maketrans('çğıöşü','cgiosu')).split()).rstrip('?.!')
def answer_key(value):
    """Yanıt eşitliği. Komutlardaki aksan sadeleştirmesi burada kullanılmaz."""
    if not isinstance(value,str):return ''
    value=unicodedata.normalize('NFC',value).strip()
    if any(unicodedata.category(c).startswith('C') for c in value):return ''
    # Soruyu, olumsuzluğu veya matematik işaretlerini düz cevaba dönüştürme.
    if re.fullmatch(r'[^.!?]+\.',value):value=value[:-1].rstrip()
    if value.startswith('**') and value.endswith('**') and '*' not in value[2:-2]:
        value=value[2:-2].strip()
    if not value or not any(c.isalnum() for c in value):return ''
    return ' '.join(value.replace('I','ı').replace('İ','i').lower().split())

def verdict(rows,proof=None):
    """Yalnız metin benzerliğini ve yerel sonuçla uyumu bildirir."""
    if len(rows)!=2:return 'incomplete'
    ids=[]
    for name,ans,digest in rows:
        if not isinstance(digest,str):return 'identity'
        key=digest.lower().removeprefix('sha256:')
        if not re.fullmatch('[0-9a-f]{64}',key):return 'identity'
        if not isinstance(name,str) or not name.strip():return 'identity'
        ids.append((name.strip().lower(),key))
    if ids[0][0]==ids[1][0] or ids[0][1]==ids[1][1]:return 'identity'
    if any(not isinstance(r[1],str) or not r[1].strip() for r in rows):return 'incomplete'
    if any(len(r[1].strip().splitlines())>1 for r in rows):return 'multiline'
    replies=[answer_key(r[1]) for r in rows]
    if not all(replies):return 'format'
    if proof:
        key=answer_key(proof[0])
        if not key:return 'incomplete'
        return ('neither','one','both')[replies.count(key)]
    return 'same' if replies[0]==replies[1] else 'different'

LABEL={
    'multiline':'İki model yanıt verdi. En az bir yanıt çok satırlı olduğu için kısa yanıtlar karşılaştırılamadı.',
    'format':'İki model yanıt verdi. Yazım biçimi nedeniyle eşleşme belirlenemedi.',
    'incomplete':'İki eksiksiz model yanıtı alınamadı. Karşılaştırma tamamlanmadı.',
    'identity':'İki farklı model kimliği doğrulanamadı. Karşılaştırma geçersiz.',
    'same':'İki yanıt yazım bakımından eşleşiyor. Doğruluğu ayrıca kontrol edilmeli.',
    'different':'Yanıtlar farklı. Hangisinin doğru olduğu doğrulanamadı.',
    'neither':'Model yanıtlarının hiçbiri yerel sonuçla eşleşmiyor.',
    'one':'Yalnızca bir model yerel sonuçla eşleşiyor.',
    'both':'İki modelin yanıtı da yerel sonuçla eşleşiyor.'
}

def show_reply(name,answer):
    # Çok satırlı model metninde her satırın kaynağı belli kalsın.
    for line in answer.splitlines():print(name,'>',line)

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
    vals.update(yetmis=70,seksen=80,doksan=90)
    # Önce Türkçe onlar ve birler, sonra isteğe bağlı yarım birim.
    amount=r'(?:\d{1,6}(?:[.,]\d{1,4})?|(?:on|yirmi|otuz|kirk|elli|altmis|yetmis|seksen|doksan) (?:bir|iki|uc|dort|bes|alti|yedi|sekiz|dokuz)|[a-z]+)(?: bucuk)?'
    def quantity(s):
        if not s:return Fraction(1)
        half=s.endswith(' bucuk')
        word=s[:-6] if half else s
        if word[0].isdigit():
            if half and ('.' in word or ',' in word):return None
            n=Fraction(word.replace(',','.'))
        else:
            if half and word in ('yarim','ceyrek'):return None
            parts=word.split()
            if not all(w in vals for w in parts):return None
            n=sum((vals[w] for w in parts),Fraction(0))
        return n+(Fraction(1,2) if half else 0)
    x=m[1]
    part=re.fullmatch(rf'(?:(?P<amount>{amount}) )?(saatin|gunun|dakikanin|saniyenin) (yarisi|ceyregi|(?:ucte|dortte|beste|altida|onda) (?:biri|ikisi|ucu|dordu|besi))',x)
    if part:
        size=quantity(part['amount'])
        if size is None:return
        src={'saatin':'saat','gunun':'gun','dakikanin':'dakika','saniyenin':'saniye'}[part[2]]
        if part[3] in ('yarisi','ceyregi'):
            fraction=Fraction(1,2 if part[3]=='yarisi' else 4)
        else:
            denom,numer=part[3].split()
            fraction=Fraction(['','biri','ikisi','ucu','dordu','besi'].index(numer),{'ucte':3,'dortte':4,'beste':5,'altida':6,'onda':10}[denom])
        return str(size*fraction*unit[src]/unit[m[2]])+' '+{'gun':'gün'}.get(m[2],m[2])
    total=Fraction(0); last=10**7
    while x:
        w=re.match(rf'^({amount}) (saniye|dakika|saat|gun)(?: |$)',x)
        if not w or unit[w[2]]>=last:return
        last=unit[w[2]]
        q=quantity(w[1])
        if q is None:return
        total+=q*last
        x=x[w.end():]
    result=total/unit[m[2]]
    return str(result)+' '+{'gun':'gün'}.get(m[2],m[2])

class Chat:
    def __init__(self,pc):
        self.pc=pc
        self.history=deque(maxlen=3)
        self.review_history=deque(maxlen=3)
        self.warnings=[]
    def clear(self):
        self.history.clear()
        self.review_history.clear()
        self.warnings.clear()
    @staticmethod
    def checked(q):
        q=text(q)
        if not 1<=len(q)<=240 or re.search(r'(?i)hasta|şifre|password|api.?key|token|\d{9}|@|https?://',q):
            raise ValueError('1–240 karakterlik, kişisel bilgi içermeyen bir metin gerekli.')
        return q
    def respond(self,q,both=False):
        self.warnings.clear()
        q=self.checked(q)
        recent=[u for u,_ in self.history]+[q]
        proof=solve(recent) or positions(recent) or relation(recent) or scenario(recent)
        duration=sure(q)
        # Geçersiz ve belirsiz saatler açıklama olarak kalır, sayısal sonuç sayılmaz.
        if both and duration and re.fullmatch(r'[0-9]+(?:/[0-9]+)? (?:saat|gün|dakika|saniye)',duration):
            proof=(duration,'süre hesabı')
        if proof and not both:
            self.history.append((q,proof[0]))
            self.review_history.append((q,proof[0]))
            return [],proof
        try:
            rows=self.answer(q,both,compare_time=bool(duration and proof))
        except (ValueError,TimeoutError,OSError,RuntimeError):
            if not proof:
                # Başarısız bir tur önceki veriyi değiştirmiş olabilir. İki
                # rolü birlikte sıfırla. Yarım yanıtı veya başarısız isteği saklama.
                if self.history or self.review_history:
                    self.history.clear()
                    self.review_history.clear()
                    self.warnings.append('Yanıt alınamadı. Eski bilgilerle cevap vermemek için kısa sohbet geçmişi temizlendi. Güncel bilgileri yeniden yazın.')
                raise
            self.history.append((q,proof[0]))
            self.review_history.append((q,proof[0]))
            return [],proof
        return rows,proof
    def answer(self,q,both=False,*,compare_time=False):
        q=self.checked(q)
        deterministic=sure(q)
        if deterministic and not (both and compare_time):
            self.history.append((q,deterministic))
            self.review_history.append((q,deterministic))
            return [('Yerel hesap',deterministic,'')]
        out=[]
        replies={}
        question=q
        if compare_time and both and deterministic:
            question+=' Yalnızca sonucu sayı ve istenen birimle yaz.'
        for role in (['plan','check'] if both else ['plan']):
            memory=self.history if role=='plan' else self.review_history
            try:
                if hasattr(self.pc,'dialogue'):
                    with different_from(out[0] if role=='check' and out else None):
                        r=self.pc.dialogue(role,memory,question)
                else:
                    past=[f'Soru: {u}\nYanıt: {a}\n' if a is not None else f'Önceki soru: {u}\n' for u,a in memory]
                    prompt='Türkçe ve kısa yaz. Sadece sohbet et. Araç kullanamazsın. İşlem yapmış gibi konuşma.\n'
                    last=f'Soru: {question}\nYanıt:'
                    while past and len(prompt)+sum(map(len,past))+len(last)>600:
                        past.pop(0)
                    prompt+=''.join(past)+last
                    r=self.pc.local_model(prompt,review=role)
                row=(text(r['data']['model']),text(r['text']),r['data'].get('digest',''))
                if not row[0] or not row[1]:raise ValueError('Eksik model yanıtı')
            except (ValueError,TimeoutError,OSError,RuntimeError) as exc:
                if isinstance(exc,SameModel):
                    self.warnings.append('İkinci bir model doğrulanamadı. Tek yanıt karşılaştırma sayılmaz.')
                elif isinstance(exc,ShortReply):
                    self.warnings.append(('İlk' if role=='plan' else 'İkinci')+' yanıt uzunluk sınırında kesildi ve geçmişe eklenmedi.')
                if not both:raise
                # Geçerli cevabı koru. Yarım yanıtı diğer modele ve geçmişe aktarma.
                continue
            out.append(row)
            replies[role]=row[1] if shareable(row[1]) else None
        if not out:raise ValueError('İki modelden de eksiksiz yanıt alınamadı')
        self.history.append((q,replies.get('plan')))
        self.review_history.append((q,replies.get('check')))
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
                c.warnings.clear()
                q=input('Siz > ').strip()
                if tr(q) in ['/cik','/exit']:break
                if tr(q)=='/unut':
                    c.clear();print('Sohbet bağlamı temizlendi.');continue
                both=q.startswith('/iki ')
                rows,proof=c.respond(q[5:] if both else q,both)
                if proof:
                    print('Yerel sonuç >',proof[0],' · ',proof[1])
                    if both and not rows:print('İki modelden yanıt alınamadı. Yalnızca yerel kural uygulandı.')
                for name,ans,_ in rows:show_reply(name,ans)
                for warning in c.warnings:print(warning)
                if both and rows and not c.warnings and not (len(rows)==1 and rows[0][0]=='Yerel hesap'):
                    print(LABEL[verdict(rows,proof)])
            except (EOFError,KeyboardInterrupt):break
            except (ValueError,TimeoutError,OSError,RuntimeError):
                if c.warnings:
                    for warning in c.warnings:print(warning)
                    continue
                print('Yanıt alınamadı. Soru uzunluğunu ve içeriğini, yerel Ollama hizmetini, kurulu modeli ve belleği kontrol edin.')
if __name__=='__main__':cli()
