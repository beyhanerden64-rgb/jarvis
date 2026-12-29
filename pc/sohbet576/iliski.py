"""Yalnızca açık ifadelerden karşılaştırma, görev değişimi ve kutu takibi."""
import re
from mantik import norm,numbers,colors,opts
from konum import inflect
W=r'[a-zçğıöşüâ]{2,26}'
C=opts(colors)
opposites=[('uzun','kısa'),('büyük','küçük'),('hızlı','yavaş'),('ağır','hafif'),('yüksek','alçak'),('yaşlı','genç')]
A=opts([a for pair in opposites for a in pair])
def simple(name):
    return name not in numbers and name not in ('hiç','hiçbiri','değil','biri','kim','bazı','herkes','hiçkimse','hangi','diğer','aynı','ve','ile','yok')

class Order:
    def __init__(self):
        self.relation=None
        self.after={}
    def step(self,q):
        m=re.fullmatch(rf"({W}),? ({W})'(?:dan|den|tan|ten) (?:daha )?({A})",q)
        if m:
            x,y,kind=m.groups()
            pair=next(p for p in opposites if kind in p)
            if not simple(x) or not simple(y) or self.relation and self.relation!=pair:return False
            self.relation=pair
            if kind==pair[1]:x,y=y,x
            self.after.setdefault(y,set())
            self.after.setdefault(x,set()).add(y)
            # Büyükten küçüğe geçişli kapanış. Döngülü bilgilerle yanıt verme.
            for via in self.after:
                for links in self.after.values():
                    if via in links:links.update(self.after[via])
            return len(self.after)<=10 and not any(name in links for name,links in self.after.items())
        m=re.fullmatch(rf"({W}) (?:ile|ve) ({W}) arasında (?:daha )?({A})(?: olan)? kim",q)
        if m: names=set(m.groups()[:2]);kind=m[3]
        else:
            m=re.fullmatch(rf"(?:(\d+|{opts(numbers)}) kişiden )?en ({A})(?: olan)? kim",q)
            if not m:return False
            names=set(self.after);kind=m[2]
            if m[1] and (int(m[1]) if m[1].isdigit() else numbers[m[1]])!=len(names):return False
        if not self.relation or kind not in self.relation or len(names)<2 or not names<=self.after.keys():return False
        for x in sorted(names):
            if kind==self.relation[0]:known=names-{x}<=self.after[x]
            else:known=all(x in self.after[y] for y in names-{x})
            if known:return x,kind+' → '+x+' ('+', '.join(sorted(names-{x}))+')'
        return False

class Courses:
    def __init__(self):self.members={}
    def step(self,q):
        m=re.fullmatch(r"(.+) kursuna (?:gitti|yazıldı|katıldı)",q)
        if m and not self.members:
            pairs=re.split(r', | ve ',m[1])
            if not 2<=len(pairs)<=8:return False
            for pair in pairs:
                p=re.fullmatch(rf"({W}) ({W})",pair)
                if not p or not all(map(simple,p.groups())) or p[1] in self.members:return False
                self.members[p[1]]=p[2]
            return True
        m=re.fullmatch(rf"({W}) (?:ve|ile) ({W}) kurslarını (?:değiş tokuş etti|değiştokuş etti|takas etti|değiştokuş ettiler|değiş tokuş ettiler)",q)
        if m:
            a,b=m.groups()
            if a==b or not {a,b}<=self.members.keys():return False
            self.members[a],self.members[b]=self.members[b],self.members[a]
            return True
        m=re.fullmatch(rf"({W}) aynı kursta kaldı",q)
        if m:return m[1] in self.members
        m=re.fullmatch(rf"({W}) (?:artık |şimdi )?hangi kursta",q)
        if m and m[1] in self.members:
            target=m[1];value=self.members[target]
        else:
            m=re.fullmatch(rf"({W}) kursuna (?:artık |şimdi )?kim (?:gidiyor|gitti|yazıldı|katıldı)",q)
            if not m:return False
            names=[x for x,v in self.members.items() if v==m[1]]
            if len(names)!=1:return False
            target=value=names[0]
        return value,target+' → '+self.members[target]

class Boxes:
    def __init__(self):self.state={};self.objects=set()
    def step(self,q):
        m=re.fullmatch(rf"({C}) kutu boş",q)
        if m:
            if m[1] in self.state:return False
            self.state[m[1]]=None
            return True
        m=re.fullmatch(rf"({C}) kutuda (?:tek bir|bir|1) ({W}) var",q)
        if m:
            if m[1] in self.state or not simple(m[2]) or m[2] in self.objects:return False
            self.objects.add(m[2]);self.state[m[1]]=m[2]
            return True
        m=re.fullmatch(rf"({W}) ({C}) kutudan (?:çıkartıp|çıkarıp|alıp) ({C}) kutuya (?:bıraktım|koydum|taşıdım)",q)
        if m:
            item=self.state.get(m[2])
            if not item or m[1] not in inflect(item)[0] or self.state.get(m[3],'?') is not None:return False
            self.state[m[2]]=None;self.state[m[3]]=item
            return True
        m=re.fullmatch(rf"({W}) (?:(iki|üç|dört) kutudan da uzaktaki bir (?:rafa|masaya|koltuğa)|kutuların dışına) (?:bıraktım|koydum|taşıdım)",q)
        if m:
            if m[2] and numbers[m[2]]!=len(self.state):return False
            keys=[k for k,v in self.state.items() if v and m[1] in inflect(v)[0]]
            if len(keys)!=1:return False
            self.state[keys[0]]=None
            return True
        m=re.fullmatch(rf"kutularda (?:toplam )?kaç ({W}) (?:kaldı|var)",q)
        if m and m[1] in self.objects:
            return str(sum(v==m[1] for v in self.state.values())),', '.join(k+' → '+(v or 'boş') for k,v in self.state.items())
        m=re.fullmatch(rf"({W}) hangi renk kutuda",q)
        if m:
            found=[k for k,v in self.state.items() if v==m[1]]
        elif q=='hangi kutu boş':
            found=[k for k,v in self.state.items() if v is None]
        else:return False
        if len(found)!=1:return False
        return found[0],', '.join(k+' → '+(v or 'boş') for k,v in self.state.items())

def relation(turns):
    state=None
    answer=None
    for line in list(turns)[-3:]:
        answer=None
        if not isinstance(line,str) or not 0<len(line)<=240 or line.count('?')>1:
            state=None;continue
        s=re.sub(r'[.?!]\s*(?:tek (?:kelime|sözcük)|yalnız (?:isim|ismi|rakam|sayı))(?: yaz)?[.!]?$','',norm(line))
        for clause in re.split(r'[.!?]+\s*',s.rstrip('.!?')):
            clause=re.sub('^(?:şimdi |peki )+','',clause)
            if answer or not clause:
                answer=state=None;break
            if state is None:
                for candidate in [Order(),Courses(),Boxes()]:
                    if candidate.step(clause) is True:
                        state=candidate;break
                if state is None:break
            else:
                value=state.step(clause)
                if value is False:
                    state=None;break
                if isinstance(value,tuple):answer=value
    return answer
