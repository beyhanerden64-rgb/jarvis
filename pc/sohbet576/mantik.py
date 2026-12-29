"""Yerel ve sınırlı dil çözümleyici. Yalnız açık öncülleri kullanır, eylem çalıştırmaz."""
import re
from fractions import Fraction

days='pazartesi salı çarşamba perşembe cuma cumartesi pazar'.split()
def norm(s):
    return ' '.join(s.replace('I','ı').replace('İ','i').lower().replace('’',"'").split())
words='sıfır bir iki üç dört beş altı yedi sekiz dokuz'.split()
tens='on yirmi otuz kırk elli altmış yetmiş seksen doksan'.split()
numbers={s:i for i,s in enumerate(words)}
for i,s in enumerate(tens,1):
    numbers[s]=i*10
    for j in range(1,10):numbers[s+' '+words[j]]=i*10+j
def opts(values):return '(?:'+'|'.join(map(re.escape,sorted(values,key=len,reverse=True)))+')'
N='(?:[0-9]{1,6}|'+opts(numbers)+')'
D=opts(days)
def number(s):return int(s) if s.isdigit() else numbers[s]
def day(q,anchor):
    a=re.fullmatch(rf"bugün (?:hâlâ |hala )?({D})",q)
    if a:return days.index(a[1]),None
    a=re.fullmatch(r"(dün|yarın|bugün|evvelsi gün|öbür gün) hangi gün(?:dü|dür| olacak)?",q)
    if a and anchor is not None:
        offset={'dün':-1,'yarın':1,'bugün':0,'evvelsi gün':-2,'öbür gün':2}[a[1]]
        return anchor,(days[(anchor+offset)%7],f'{days[anchor]} {offset:+d} gün')
    a=re.fullmatch(rf"(?:({D})'?(?:dan|den|tan|ten) |bugünden )?(?:tam )?({N}) (gün|hafta) (önce|sonra)(?:sı|si)? hangi gün(?:dür|dü| olacak)?",q)
    if not a:return
    base=days.index(a[1]) if a[1] else anchor
    if base is None:return
    delta=number(a[2])*(7 if a[3]=='hafta' else 1)*(-1 if a[4]=='önce' else 1)
    return anchor,(days[(base+delta)%7],f'{days[base]} {delta:+d} gün')

rank=['ilk','birinci','ikinci','üçüncü','dördüncü','beşinci','altıncı','yedinci','sekizinci']
R=opts(rank+['son','ortadaki','sonuncu','ortada','en son'])
def index(s,n):
    if s in ('son','sonuncu','en son'):return n-1
    if s in ('ortadaki','ortada'):return n//2 if n%2 else None
    i=max(0,rank.index(s)-1)
    return i if i<n else None
class Line:
    def __init__(self,names):
        self.names=names
        self.slots=['']*len(names)
    def step(self,q):
        a=re.fullmatch(rf"([a-zçğıöşü]+) ({R})(?: sırada)?",q)
        if a and a[1] in self.names:
            i=index(a[2],len(self.slots))
            if i is None or self.slots[i] not in ('',a[1]) or (a[1] in self.slots and self.slots[i]!=a[1]):return False
            self.slots[i]=a[1]
            if self.slots.count('')==1:
                self.slots[self.slots.index('')]=next(x for x in self.names if x not in self.slots)
            return True
        a=re.fullmatch(rf"({R})(?: sıradaki)? (?:ile|ve) ({R})(?: sıradaki)? yer değiştir(?:di|diler)",q)
        if a:
            i,j=[index(w,len(self.slots)) for w in a.groups()]
            if i is None or j is None or i==j or not self.slots[i] or not self.slots[j]:return False
            self.slots[i],self.slots[j]=self.slots[j],self.slots[i]
            return True
        a=re.fullmatch(rf"({R})(?: sırada)? kim(?: oldu| kaldı|dir)?",q)
        if a:
            i=index(a[1],len(self.slots))
            if i is not None and self.slots[i]:
                return (self.slots[i], ' → '.join(k or '?' for k in self.slots))
        return False
def queue(q):
    a=re.fullmatch(r"([a-zçğıöşü]+(?:(?:, | ve )[a-zçğıöşü]+){1,7}) (?:bir sırada|sıraya girdi|sıradalar)",q)
    if not a:return
    names=re.split(', | ve ',a[1])
    if len(set(names))!=len(names) or any(k in numbers or k in rank for k in names):return
    return Line(names)

# Miktar takibi. Adı ve birimi farklı nesneler arasında çıkarım yapılmaz.
colors='mavi yeşil sarı beyaz siyah kırmızı turuncu mor gri pembe lacivert kahverengi'.split()
C=opts(colors)
objects='elma kalem masa sandalye kitap bardak kutu top taş oyuncak boncuk bilye kart çiçek defter silgi tabak şişe küp dosya paket düğme pul balon blok misket toka mandal yaprak mum'.split()
O=opts(objects)
locations=[('rafta','rafa','raftaki'),('masada','masaya','masadaki'),('masanın üstünde','masaya','masadaki'),('kutuda','kutuya','kutudaki'),('çantada','çantaya','çantadaki'),('sepette','sepete','sepetteki'),('dolapta','dolaba','dolaptaki')]
L=opts([w for r in locations for w in r])
def where(loc):
    return next((r[1] for r in locations if loc in r),None)
amount=rf'({N})(?: tane)?'
def stock(q):
    a=re.fullmatch(rf"(?:(?:bir )?({L}) )?(.+) ({O}) var",q)
    if not a:return
    unit=a[3];data={}
    for chunk in re.split(', | ve ',a[2]):
        x=re.fullmatch(rf'{amount}(?: ({C}))?(?: {unit})?',chunk)
        if not x or (x[2] or '') in data:return
        data[x[2] or '']=number(x[1])
    if '' in data and len(data)>1:return
    return Stock(where(a[1]),unit,data)
class Stock:
    def __init__(self,loc,unit,values):
        self.loc=loc;self.unit=unit;self.values=values
        self.math={k:str(v) for k,v in values.items()}
        self.removed={k:0 for k in values}
    def change(self,key,delta,restore=False):
        if key not in self.values or self.values[key]+delta<0:return False
        if restore and (delta<=0 or self.removed[key]<delta):return False
        if delta<0 or restore:self.removed[key]-=delta
        self.math[key]+=(' + ' if delta>=0 else ' − ')+str(abs(delta))
        self.values[key]+=delta
        return True
    def step(self,q):
        q=re.sub(r'^(?:geriye|şimdi|artık) ','',q)
        # "İki yeşil bilyeyi çıkarınca sepette hangi renk kaldı?"
        m=re.fullmatch(r'(.+?) (çıkarınca|alınca|geri koyunca|ekleyince) (.+)',q)
        if m:
            verb={'çıkarınca':'çıkardım','alınca':'aldım','geri koyunca':'geri koydum','ekleyince':'ekledim'}[m[2]]
            if self.step(m[1]+' '+verb) is not True:return False
            return self.step(m[3])
        a=re.fullmatch(rf'(?:aynı )?({L}) (.+)',q)
        if a:
            if where(a[1])!=self.loc:return False
            q=a[2]
        if q.startswith('toplam '):q=q[7:]
        if '' not in self.values:
            active=[color for color,n in self.values.items() if n>0]
            why=', '.join(f'{k} = {n}' for k,n in self.values.items())
            if re.fullmatch(r'kaç (?:ayrı |farklı |çeşit )?renk (?:var|kaldı|oldu)',q):
                return str(len(active)),why
            if re.fullmatch(r'hangi renk (?:var|kaldı)',q):
                return (active[0],why) if len(active)==1 else False
            if re.fullmatch(r'hangi renkler (?:var|kaldı)',q) and active:
                return ', '.join(active),why
            m=re.fullmatch(rf'({C}) {self.unit} (?:var mı|kaldı mı)',q)
            if m and m[1] in self.values:return ('evet' if self.values[m[1]] else 'hayır'),why
        plural=self.unit
        if plural=='kitap':root='kitab'
        elif plural=='bardak':root='bardağ'
        else:root=plural
        a=re.fullmatch(rf'kaç (?:tane )?(?:({C}) )?{self.unit} (?:var|kaldı|oldu)',q)
        b=re.fullmatch(rf'(?:{self.unit} sayısının|{root}(?:ın|in|un|ün)) (yarısı|çeyreği|yarısını|çeyreğini)(?: kaç(?:tır| eder)?| rakamla yaz)?',q)
        if a or b:
            key=a[1] if a else None
            if key and key not in self.values:return False
            n=self.values[key] if key else sum(self.values.values())
            den=1 if a else (2 if b[1].startswith('yarı') else 4)
            expr=self.math[key] if key else ' + '.join('('+e+')' if len(self.math)>1 else e for e in self.math.values())
            if den>1:expr=f'({expr}) / {den}'
            return str(Fraction(n,den)),expr
        # Belirtme durumu ve renk adıyla yapılan tekil gönderimler.
        forms={'kitap':'kitabı','bardak':'bardağı','oyuncak':'oyuncağı','boncuk':'boncuğu',
               'çiçek':'çiçeği','tabak':'tabağı','küp':'küpü','blok':'bloğu','yaprak':'yaprağı'}
        def definite(w):
            last=next(c for c in reversed(w) if c in 'aeıioöuü')
            return forms.get(w,w+('y' if w[-1] in 'aeıioöuü' else '')+dict(zip('aıeiouöü','ııiiuuüü'))[last])
        act=r'(geri koydum|geri ekledim|aldım|çıkardım|kaldırdım)'
        short=re.fullmatch(rf'([a-zçğıöşü]+)(?: da| de)? {act}',q)
        if short and '' not in self.values:
            key=next((k for k in self.values if definite(k)==short[1]),None)
            restore=short[2].startswith('geri')
            if key is None or (self.removed if restore else self.values)[key]!=1:return False
            return self.change(key,1 if restore else -1,restore)
        explicit=re.fullmatch(rf'(?:{amount} )?(?:({C}) )?{definite(self.unit)}(?: da| de)? {act}',q)
        if explicit:
            key=explicit[2] or ''
            restore=explicit[3].startswith('geri')
            if not explicit[1] and (self.removed if restore else self.values).get(key)!=1:return False
            n=number(explicit[1]) if explicit[1] else 1
            return self.change(key,n if restore else -n,restore)
        a=re.fullmatch(rf'{amount}(?: ({C}))? {self.unit} (eklendi|ekledim|geldi|alındı|aldım|eksildi|çıkarıldı|çıkardım|kaldırdım)',q)
        b=re.fullmatch(rf'(?:({C}) )?{self.unit}(?:lardan|lerden) (birini|ikisini|üçünü|dördünü|beşini|{N} tane(?:sini)?) (?:aldım|kaldırdım|çıkardım)',q)
        if a:
            key=a[2] or ''
            delta=number(a[1])*(1 if a[3] in ('eklendi','ekledim','geldi') else -1)
        elif b:
            key=b[1] or ''
            names=['birini','ikisini','üçünü','dördünü','beşini']
            delta=-(names.index(b[2])+1 if b[2] in names else number(b[2].split(' tane')[0]))
        else:return False
        return self.change(key,delta)

def solve(turns):
    """Yanıt ile dayanak döndürür. Belirsizlik, konu değişimi veya eksik veri varsa çekilir."""
    anchor=line=items=None
    result=None
    for original in list(turns)[-4:]:
        if not isinstance(original,str) or not 1<=len(original)<=240:return
        text=norm(original)
        if text.count('?')>1:
            anchor=line=items=None;result=None;continue
        text=re.sub(r'(?:^|[.?!] )(?:tek (?:kelime|sözcük)|yalnız (?:rakam|sayı))(?: yaz)?[.!]?$','',text)
        parts=re.split(r'[.?!]+\s*|, (?='+N+' (?:tane )?(?:'+C+' )?'+O+' (?:eklendi|çıkarıldı|alındı|eksildi))',text.rstrip('?.!'))
        result=None
        for clause in parts:
            q=re.sub('^(?:peki |şimdi |şu an )+','',clause)
            if result is not None or not q:
                anchor=line=items=result=None;break
            v=day(q,anchor)
            if v is not None:
                if result is None and v[1] is None and anchor is not None and anchor!=v[0] and clause!=parts[0]:
                    anchor=line=items=result=None;break
                anchor,result=v;line=items=None;continue
            obj=queue(q) or stock(q)
            if obj:
                line=obj if isinstance(obj,Line) else None
                items=obj if isinstance(obj,Stock) else None
                anchor=None;continue
            obj=line or items
            val=obj.step(q) if obj else False
            if val is False:
                anchor=line=items=result=None;break
            if isinstance(val,tuple):result=val
    return result
