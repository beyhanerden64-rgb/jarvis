"""Kısa yazılı senaryoları yalnız verilen öncüllerle çöz. Haricî işlem yapmaz."""
import re
from mantik import N,number,norm,index,R,C
from iliski import Order,simple
TR='abcçdefgğhıijklmnoöprsştuüvyz'
WORD=r'[a-zçğıöşü]{2,24}'
CODE=r'[a-zçğıöşü]'
END=re.compile(r"(?:[.?!] +)(?:(?:yalnız(?:ca)?|sadece) (?:rakam(?:la)?|sayı|isim|adı|harf|sonuç|evet veya hayır|ss:dd)|tek (?:kelime|sözcük)|sayıyla|ss:dd)(?: yaz| cevap ver)?[.!]?$")
def fmt(t):return f'{(t//60)%24:02d}:{t%60:02d}'

class Schedule:
    def __init__(self):self.start=self.length=None
    def step(self,s):
        m=re.fullmatch(rf"(?:(?:bir |yeni |bugünkü |yarınki )?(?:müze turu|tur|etkinlik|toplantı|ders|film|yolculuk|oturum|gösteri|seans|sunum|konser|atölye|program) )?(?:saat )?(\d\d?)[:.](\d\d)'?(?:te|ta|de|da)? (?:başlayıp|başlayacak ve|başlıyor ve|başlar ve) ({N}) dakika (?:sürecek|sürüyor|sürer)",s)
        if m:
            hour,mins=int(m[1]),int(m[2])
            if self.start is not None or hour>23 or mins>59 or not 0<number(m[3])<1440:return False
            if re.search(r"\b(?:değil|belki|yaklaşık|tahminen|veya|iptal|eğer)\b",s):return False
            self.start=hour*60+mins;self.length=number(m[3]);return True
        if self.start is None:return False
        m=re.fullmatch(rf"(?:başlangıcı|başlangıç saatini|etkinliği|toplantıyı|dersi|turu) ({N}) dakika (ertelediler|erteledik|erteledim|geciktirdiler|öne aldılar|öne aldık|öne aldım)",s)
        if m and number(m[1])<1440:
            self.start+=number(m[1])*(-1 if m[2].startswith('öne') else 1)
            return True
        t=self.start+self.length;reason=fmt(self.start)+f' + {self.length} dk'
        m=re.fullmatch(rf"(?:son plana göre )?(?:bitişten|bitimden|bitiş saatinden) ({N}) dakika (önce|sonra) (?:ayrılırsam |çıkarsam )?(?:saat kaç olur|saat kaç|saat kaçtır)",s)
        if m and number(m[1])<1440:
            v=number(m[1])*(-1 if m[2]=='önce' else 1)
            t+=v;reason+=f' {v:+} dk'
        elif not re.fullmatch(r"(?:(?:yeni|güncel|son) )?(?:bitiş saatini (?:(?:yalnız|sadece) )?(?:ss:dd biçiminde )?yaz|bitiş saati (?:ne|kaç|nedir|kaç olur)|(?:saat )?kaçta (?:biter|bitecek))",s):return False
        return fmt(t),reason

class Capacity:
    def __init__(self):self.seats={};self.people=None
    def step(self,s):
        if not self.seats:
            if not s.endswith(' kişilik'):return False
            parts=re.split(', | ve ',s[:-8])
            if not 2<=len(parts)<=8:return False
            for part in parts:
                m=re.fullmatch(rf"({CODE}) salonu ({N})",part)
                if not m or m[1] in self.seats or not number(m[2]):return False
                self.seats[m[1]]=number(m[2])
            return True
        m=re.fullmatch(rf"(?:gruba |(?:son )?gruptan )?({N}) kişi (?:daha )?(katıldı|eklendi|geldi|ayrıldı|çıktı)",s)
        if m:
            if self.people is None:return False
            minus=m[2] in ('ayrıldı','çıktı')
            if (s.startswith('gruba ') and minus) or ('gruptan ' in s and not minus):return False
            self.people+=(-1 if minus else 1)*number(m[1])
            return self.people>0
        m=re.fullmatch(rf"(?:(?:şimdi|artık) )?(?:({N}) kişiye |herkese |gruba )?(?:yeten|yeterli olan|uygun) en küçük salon(?:un (?:yalnız |sadece )?harfini yaz| hangisi| hangisidir|u seç)",s)
        if not m:return False
        if m[1]:self.people=number(m[1])
        if not self.people:return False
        fits=sorted((count,name) for name,count in self.seats.items() if count>=self.people)
        if not fits or len(fits)>1 and fits[0][0]==fits[1][0]:return False
        return fits[0][1].upper(),f'{self.people} kişi için en küçük yeterli kapasite {fits[0][0]}'

class Packs:
    def __init__(self):self.unit=None
    def step(self,s):
        m=re.fullmatch(rf"({N}) (paket|kutu|koli|torba) var, her (pakette|kutuda|kolide|torbada) ({N}) ({WORD}) var",s)
        if m:
            if self.unit or not simple(m[5]) or not m[3].startswith(m[2]) or not number(m[1])*number(m[4]):return False
            self.full,self.unit,self.item,self.kind=number(m[1]),number(m[4]),m[5],m[2]
            self.remaining=self.full*self.unit;self.reason=f'{self.full} × {self.unit}';self.split=False
            return True
        if not self.unit:return False
        m=re.fullmatch(rf"({N}) (paketi|kutuyu|koliyi|torbayı) (?:hiç açmadan |açmadan )?(?:verdim|çıkardım|ayırdım)",s)
        if m:
            if self.split or not m[2].startswith(self.kind) or number(m[1])>self.full:return False
            self.full-=number(m[1]);self.remaining=self.full*self.unit;self.reason=f'{self.full} × {self.unit}'
            return True
        m=re.fullmatch(rf"(?:kalanlardan |içinden )?({N}) {self.item}(?:ı|i|u|ü)? (?:ayırdım|çıkardım|verdim)",s)
        if m:
            self.split=True;self.remaining-=number(m[1]);self.reason+=' − '+str(number(m[1]))
            return self.remaining>=0
        if re.fullmatch(rf"(?:(?:elimde |geriye )?kalan |toplam |ayırmadığım )?(?:{self.item} sayısını (?:(?:yalnız|sadece) )?(?:rakamla |sayıyla )?yaz|kaç {self.item} (?:var|kaldı))",s):return str(self.remaining),self.reason
        return False

class Race:
    def __init__(self):self.order=Order()
    def step(self,s):
        m=re.fullmatch(rf"(?:bir yarışta |yarışta )?({WORD})(?:,| da| de)? ({WORD})'(?:dan|den|tan|ten) (önce|sonra) (?:bitirdi|geldi|vardı)",s)
        if m:return self.order.step(m[1]+' '+m[2]+"'den "+('hızlı' if m[3]=='önce' else 'yavaş'))
        graph=self.order.after
        if not graph:return False
        m=re.fullmatch(r"(?:(?:şu an|bu üçünden|bu ikisinden|yarışta) )?(birinci|ilk|sonuncu) (?:kim|kimdir|(?:kesin olarak )?belli mi)",s)
        if not m or s.startswith('bu üçünden') and len(graph)!=3 or s.startswith('bu ikisinden') and len(graph)!=2:return False
        first=m[1]!='sonuncu'
        r=self.order.step('en '+('hızlı' if first else 'yavaş')+' kim')
        if s.endswith('belli mi'):return ('evet' if r else 'hayır'),'Sıra verilen kişiler arasında '+('kesin' if r else 'belirsiz')
        return (r[0],f'{len(graph)} kişi arasında '+('ilk' if first else 'son')) if r else False

class Alphabet:
    def __init__(self):self.items=[];self.ordered=False
    def step(self,s):
        m=re.fullmatch(r"(?:bir metinde |listede )?sırasıyla (.+) (?:yazıyor|var|yazılı)",s)
        if m and not self.items:
            self.items=re.split(r', | ve ',m[1])
            return 2<=len(self.items)<=8 and all(re.fullmatch('['+TR+']{1,24}',k) for k in self.items)
        if not self.items:return False
        m=re.fullmatch(rf"(?:bu )?(?:({N}) )?(?:kelimeyi|kelimeleri|sözcükleri|listeyi) (?:türkçe )?alfabetik (?:sıraya koy|sırala)",s)
        if m:
            if m[1] and number(m[1])!=len(self.items):return False
            self.ordered=True
            self.items.sort(key=lambda w:[TR.index(ch) for ch in w])
            return True
        m=re.fullmatch(rf"(?:(?:yalnız|sadece) )?(alfabetik sıradaki )?({R}) (?:kelimeyi|sözcüğü) (?:tek başına )?yaz",s)
        if m:
            if m[1] and not self.ordered:return False
            i=index(m[2],len(self.items))
            if i is not None:return self.items[i],' → '.join(self.items)
        return False

class Switches:
    def __init__(self):self.values={};self.mode=None
    def step(self,s):
        m=re.fullmatch(r"(lamba|ışık) (?:sadece |yalnızca )?(iki anahtar da|en az bir anahtar) açıksa yanıyor",s)
        if m and not self.mode:
            self.subject=m[1];self.mode=all if m[2]=='iki anahtar da' else any
            return True
        if self.mode is None:return False
        m=re.fullmatch(rf"({CODE}) (açık|kapalı)(?:, | ve )({CODE}) (açık|kapalı)",s)
        if m and not self.values and m[1]!=m[3]:
            self.values={m[1]:m[2]=='açık',m[3]:m[4]=='açık'}
            return True
        if len(self.values)!=2:return False
        if s.startswith('her iki anahtarı '):
            m=re.fullmatch(r'her iki anahtarı (kapattım|açtım)(?:, sonra (.+))?',s)
            if not m:return False
            self.values={k:m[1]=='açtım' for k in self.values}
            if not m[2]:return True
            s=m[2]
        m=re.fullmatch(rf"(?:sadece |yalnızca )?({CODE})(?: anahtarını|'y?[ıiuü]) (açtım|kapattım)",s)
        if m and m[1] in self.values:
            self.values[m[1]]=m[2]=='açtım';return True
        if s==self.subject+' yanıyor mu':
            return ('evet' if self.mode(self.values.values()) else 'hayır'),', '.join(k+' '+('açık' if v else 'kapalı') for k,v in self.values.items())
        return False

class Heading:
    def __init__(self):self.names={}
    def step(self,s):
        s=s.replace('yarınınki','yarınki').replace('bugününki','bugünkü')
        m=re.fullmatch(rf"(bugünkü|yarınki|dünkü) (?:sunumun|konuşmanın|dersin|yazının) başlığı ({WORD}), (bugünkü|yarınki|dünkü) ({WORD})",s)
        if m and not self.names and m[1]!=m[3] and simple(m[2]) and simple(m[4]):
            self.names={m[1]:m[2],m[3]:m[4]};return True
        if not self.names:return False
        m=re.fullmatch(rf"(?:düzeltme, )?(bugünkü|yarınki|dünkü) başlık ({WORD}) oldu",s)
        if m and m[1] in self.names and simple(m[2]):
            self.names[m[1]]=m[2];return True
        m=re.fullmatch(r"(?:ilk söylediğim değil, )?(?:güncel )?(bugünkü|yarınki|dünkü) (?:başlığı (?:tek kelime )?yaz|başlık ne)",s)
        if m and m[1] in self.names:return self.names[m[1]],m[1]+' son başlık'
        return False

class Cards:
    def __init__(self):self.deck=[];self.held=None
    def step(self,s):
        m=re.fullmatch(r"önce (.+) kartı (?:masaya |sıraya )?(?:koydum|dizdim|yerleştirdim)",s)
        if m and not self.deck:
            cards=re.split(r", (?:sonra |en son |ardından )",m[1])
            if not 2<=len(cards)<=8 or not all(re.fullmatch(C,x) for x in cards):return False
            self.deck=cards;self.initial=cards.copy();return True
        if not self.deck:return False
        m=re.fullmatch(rf"({R}) kartı (?:kaldırdım|aldım|çıkardım)",s)
        if m and self.held is None and len(self.deck)>1:
            i=index(m[1],len(self.deck))
            if i is None:return False
            self.held=self.deck.pop(i);return True
        m=re.fullmatch(r"(?:kaldırdığım|aldığım|çıkardığım) kartı sıranın (sonuna|başına) (?:ekledim|koydum)",s)
        if m and self.held is not None:
            self.deck.insert(0 if m[1]=='başına' else len(self.deck),self.held)
            self.held=None;return True
        m=re.fullmatch(rf"(?:artık |şimdi )?(kaldırılan|alınan|çıkarılan|{R})( koyduğum)? (?:kartın rengini (?:tek kelime )?yaz|kart hangi renk)",s)
        if not m:return False
        if m[1] in ['kaldırılan','alınan','çıkarılan']:
            if not self.held or m[2]:return False
            return self.held,'Kaldırılan kart'
        deck=self.initial if m[2] else self.deck
        i=index(m[1],len(deck))
        return (deck[i],' → '.join(deck)) if i is not None else False

class Shapes:
    shape=r'(?:ay|yıldız|kare|daire|elips|üçgen|dikdörtgen|kalp|ok|çiçek|güneş|bulut|çember|altıgen|baklava|artı|eksi)'
    def __init__(self):
        self.deck=[]
        self.held=None
    def step(self,s):
        if not self.deck:
            first=re.fullmatch(rf'({N}) karttan (.+)',s)
            if first:
                order=['ilki','ikincisi','üçüncüsü','dördüncüsü','beşincisi','altıncısı','yedincisi','sekizincisi']
                terms=re.split(', | ve ',first[2])
                if not 2<=len(terms)<=8 or number(first[1])!=len(terms):return False
                for i,item in enumerate(terms):
                    m=re.fullmatch(rf'{order[i]} ({self.shape})',item)
                    if not m:return False
                    self.deck.append(m[1])
                return True
            m=re.fullmatch(r'(?:kartlarda |kartların üzerinde )(?:soldan sağa |sırayla |sırasıyla )(.+) (?:var|yazıyor)',s)
            if not m:return False
            self.deck=re.split(', | ve ',m[1])
            return 2<=len(self.deck)<=8 and all(re.fullmatch(self.shape,v) for v in self.deck)
        pos=rf'(?:{R}|en soldaki|en sağdaki|soldaki|sağdaki)'
        def at(k):
            if k in ('en soldaki','soldaki'):return 0
            if k in ('en sağdaki','sağdaki'):return len(self.deck)-1
            return index(k,len(self.deck))
        m=re.fullmatch(rf'({pos}) kart(?:la| ile) ({pos}) kartı (?:yer değiştir(?:dim|dik)|takas ettim)',s)
        if m:
            i,j=at(m[1]),at(m[2])
            if None in (i,j) or i==j:return False
            self.deck[i],self.deck[j]=self.deck[j],self.deck[i]
            return True
        m=re.fullmatch(rf'({pos}) kartı (?:aldım|çıkardım|kaldırdım)',s)
        if m:
            i=at(m[1])
            if i is None or self.held is not None or len(self.deck)==1:return False
            self.held=self.deck.pop(i)
            return True
        m=re.fullmatch(r'(?:aldığım|çıkardığım|kaldırdığım) kartı (?:sıranın )?(başına|sonuna) (?:koydum|ekledim)',s)
        if m and self.held:
            self.deck.insert(0 if m[1]=='başına' else len(self.deck),self.held)
            self.held=None
            return True
        desc=' → '.join(self.deck)
        s=re.sub(r'^(?:şimdi |artık )','',s)
        m=re.fullmatch(rf'({pos}) (?:kartın şekli (?:ne|nedir)|kartta hangi şekil var|hangi şekil var)',s)
        if m:
            i=at(m[1])
            return (self.deck[i],desc) if i is not None else False
        m=re.fullmatch(rf'(soldan sağa|sağdan sola) (?:kalan )?(?:({N}) )?şek(?:li|illeri) (?:sırayla )?(?:say|yaz|söyle|söyler misin)',s)
        if m:
            if m[2] and number(m[2])!=len(self.deck):return False
            return ', '.join(self.deck if m[1]=='soldan sağa' else self.deck[::-1]),desc
        if s in ('kaç farklı şekil var','kaç farklı şekil kaldı'):return str(len(set(self.deck))),desc
        if s in ('kaç kart var','kaç kart kaldı'):return str(len(self.deck)),desc
        return False

class Compass:
    names=('kuzey','doğu','güney','batı')
    starts=('kuzeye','doğuya','güneye','batıya')
    def __init__(self):self.facing=None
    def step(self,s):
        m=re.fullmatch(r"(?:başlangıçta |ilk olarak )?(kuzeye|doğuya|güneye|batıya) (?:doğru )?(?:bakıyorum|dönüğüm|bakıyordum)",s)
        if m and self.facing is None:
            self.facing=self.starts.index(m[1]);return True
        if self.facing is None:return False
        m=re.fullmatch(r"(?:aynı yerden |ardından |sonra |şimdi )?(?:(sağa|sola|saat yönünde|saat yönünün tersine) )?(çeyrek tur|yarım tur|üç çeyrek tur|tam tur|[0-9]{1,4} derece)(?: daha)? döndüm",s)
        if m:
            turn={'çeyrek tur':90,'yarım tur':180,'üç çeyrek tur':270,'tam tur':360}.get(m[2])
            if turn is None:turn=int(m[2].split()[0])
            if turn%90 or (not m[1] and turn%180):return False
            self.facing=(self.facing+(-1 if m[1] in ('sola','saat yönünün tersine') else 1)*turn//90)%4
            return True
        if re.fullmatch(r'(?:(?:şimdi|artık|son durumda) )?(?:hangi yöne bakıyorum|hangi yöne dönüğüm|yönüm (?:ne|nedir)|son yönüm (?:ne|nedir)|nereye bakıyorum)',s):
            return self.names[self.facing],'Yönler saat sırasıyla kuzey, doğu, güney, batı'
        return False

class Repeating:
    def __init__(self):self.pattern=[];self.offset=0
    def step(self,s):
        m=re.fullmatch(r"(?:bir şerit üzerinde |bir dizide |şeritte |dizide )?(?:sırayla |sırasıyla )?(.+?) (desenleri|renkleri|şekilleri|sözcükleri|sayıları) (?:sürekli )?(?:tekrarlanıyor|tekrar ediyor|yineleniyor)",s)
        if m and not self.pattern:
            items=re.split(r', | ve ',m[1])
            if not 2<=len(items)<=12 or not all(re.fullmatch('[a-zçğıöşü]{1,18}|[0-9]{1,6}',v) for v in items):return False
            self.pattern=items
            self.kind=dict(desenleri='desen',renkleri='renk',şekilleri='şekil',sözcükleri='sözcük',sayıları='sayı')[m[2]]
            return True
        if not self.pattern:return False
        m=re.fullmatch(rf"ilk {self.kind} ({WORD}|[0-9]+)",s)
        if m:return self.pattern[self.offset%len(self.pattern)]==m[1]
        noun={'desen':'deseni','renk':'rengi','şekil':'şekli','sözcük':'sözcüğü','sayı':'sayıyı'}[self.kind]
        m=re.fullmatch(rf"(?:baştan |ilk )(?:({N}) )?{noun} (?:kestim|çıkardım|sildim|attım)",s)
        if m:
            self.offset+=number(m[1]) if m[1] else 1
            return True
        possessive='sayısı' if self.kind=='sayı' else noun
        m=re.fullmatch(rf"((?:aynı şeridin|kalan kısmın|şeridin|dizinin|yeni dizinin) )?([0-9]{{1,6}})\. ({self.kind}|{possessive}) (?:ne|nedir|hangisi|hangisidir)",s)
        if m and int(m[2])>0 and m[3]==(possessive if m[1] else self.kind):
            j=(int(m[2])-1+self.offset)%len(self.pattern)
            return self.pattern[j],f'{len(self.pattern)} öğeli döngünün {j+1}. öğesi'
        return False

class Loan:
    # Ödünç alan, mal sahibi ve eşyanın güncel taşıyıcısı ayrı tutulur.
    def __init__(self):self.owner=None
    def step(self,s):
        m=re.fullmatch(rf"({WORD}) ({WORD})n[ıiuü] ({WORD})'y?[ae] (?:ödünç|emanet) verdi",s)
        if m and not self.owner and simple(m[1]) and simple(m[3]) and m[1]!=m[3]:
            self.owner,self.acc,self.holder=m.groups()
            self.obj=self.acc;self.noun=None
            return True
        if not self.owner:return False
        m=re.fullmatch(rf"({WORD}) {self.obj} ({WORD})'y?[ae] (?:teslim etti|ödünç verdi|emanet etti|geri verdi|iade etti)",s)
        if m and m[1]==self.holder and simple(m[2]) and m[2]!=self.holder:
            if s.endswith(('geri verdi','iade etti')) and m[2]!=self.owner:return False
            self.holder=m[2];return True
        if re.fullmatch(rf"{self.holder} {self.obj} (?:asıl )?sahibine (?:geri verdi|iade etti|teslim etti)",s):
            self.holder=self.owner;return True
        m=re.fullmatch(rf"({WORD}) (?:şimdi |artık |şu an )?(kimde|kimdedir|kimin malı|kime ait|kimin)",s)
        if m and simple(m[1]):
            from konum import inflect
            forms=inflect(m[1])[0]
            if m[1][-1] in 'aeıioöuü':
                forms={x[:-2]+'s'+x[-1] for x in forms}
            # Alıntı sözcüklerde ünlü uyumu farklı olabilir. Kökün tamamı korunmalı.
            if m[1][-1] not in 'aeıioöuü' and self.acc[:-1]==m[1] and self.acc[-1] in 'ıiuü':
                forms.add(self.acc)
            if self.acc not in forms or self.noun and self.noun!=m[1]:return False
            self.noun=m[1]
            if m[1][-1] in 'aeıioöuü':
                self.obj=self.acc[:-2]+'y'+self.acc[-1]
            if m[2].startswith('kimde'):return self.holder,'Son teslim alan kişi'
            return self.owner,'Ödünç verilmesi sahipliği değiştirmez'
        return False

class Tickets:
    def __init__(self):self.prices={};self.qty={};self.discount=0
    def step(self,s):
        m=re.fullmatch(rf"(?:biletler|giriş|bilet ücreti) (yetişkinler|öğrenciler|çocuklar|öğretmenler) için ({N}), (yetişkinler|öğrenciler|çocuklar|öğretmenler) için ({N}) (?:lira|tl)",s)
        if m and not self.prices and m[1]!=m[3]:
            self.prices={m[1][:-3]:number(m[2]),m[3][:-3]:number(m[4])}
            return True
        if not self.prices:return False
        m=re.fullmatch(rf"({N}) ({WORD}) (?:ve|ile) ({N}) ({WORD}) için (?:toplam )?kaç (?:lira|tl)(?: ödenir| tutar| gerekir)?",s)
        if m and not self.qty and {m[2],m[4]}==self.prices.keys():
            self.qty={m[2]:number(m[1]),m[4]:number(m[3])}
        elif not self.qty:return False
        else:
            m=re.fullmatch(rf"(?:gruba |gruptan )?({N}) ({WORD}) (?:daha )?(vazgeçti|ayrıldı|katıldı|eklendi)",s)
            if m and m[2] in self.qty and not self.discount:
                less=m[3] in ('vazgeçti','ayrıldı')
                if (less and s.startswith('gruba ')) or (not less and s.startswith('gruptan ')):return False
                self.qty[m[2]]+=(-1 if less else 1)*number(m[1])
                return self.qty[m[2]]>=0
            m=re.fullmatch(rf"(?:(?:kalan )?gruba )?toplam ({N}) (?:lira|tl) indirim (?:uygulandı|yapıldı)",s)
            if m and not self.discount:
                self.discount=number(m[1])
                return self.discount<=sum(v*self.prices[k] for k,v in self.qty.items())
            if not re.fullmatch(r"(?:(?:kalan )?grubun )?(?:bilet tutarı|son tutar|toplam tutar|yeni tutar|toplam) kaç (?:lira|tl)(?: oldu| tutar)?",s):return False
        parts=[(v,self.prices[k]) for k,v in self.qty.items()]
        reason=' + '.join(f'{v} × {p}' for v,p in parts)
        if self.discount:reason+=f' − {self.discount}'
        return str(sum(v*p for v,p in parts)-self.discount),reason+' lira'

class RelativeAges:
    """İki kişinin yaşı, ortak geçen süre, yaş farkı ve toplamı."""
    def __init__(self):
        self.ages={}
        self.offset=None

    def step(self,s):
        m=re.fullmatch(rf"(ablam|ağabeyim|abim|kardeşim|kuzenim|arkadaşım|eşim) benden ({N}) yaş (?:daha )?(büyük|küçük|genç|yaşlı)(?:,| ve) ben (?:de |ise )?({N}) yaşındayım",s)
        if m and not self.ages:
            if m[1] in ('ablam','ağabeyim','abim') and m[3] in ('küçük','genç'):return False
            return self.step(f"ben {m[4]} yaşında") and self.step(f"{m[1]} ben'den {m[2]} yaş {m[3]}")
        if 'ben' in self.ages:
            s=re.sub(r"^(?:şu andan |bugünden )","",s)
            s=re.sub(r"\b(yıl|sene) evvel ",r"\1 önce ",s)
            s=s.replace('ikimizin yaşlarının toplamı','yaşları toplamı').replace('ikimizin yaşları toplamı','yaşları toplamı')
            s=s.replace('ikimizin yaş farkı','yaş farkı').replace('aramızdaki yaş farkı','yaş farkı')
        # İkinci kişi aynı cümledeyse "ondan" yalnız ilk kişiye bağlanır.
        m=re.fullmatch(rf"({WORD}) (?:bugün |şimdi )?({N}) yaşında(?: ve|,) ({WORD}) ondan ({N}) yaş (?:daha )?(büyük|küçük|genç|yaşlı)",s)
        if m and not self.ages:
            return self.step(f"{m[1]} {m[2]} yaşında") and self.step(f"{m[3]} {m[1]}'den {m[4]} yaş {m[5]}")
        s=re.sub(r"^peki,? ","",s)
        m=re.fullmatch(rf"({N}) (?:sene|yıl) (geriye|ileriye) gidersek (.+)",s)
        if m:s=f"{m[1]} yıl "+("önce " if m[2]=="geriye" else "sonra ")+m[3]
        s=re.sub(r"aralarında kaç yaş (?:var|olur|vardı|olacak)$","yaş farkı kaç",s)
        s=re.sub(r"(yaşları toplamı|yaş toplamı|yaş farkı) (?:kaç|ne) eder$",r"\1 kaç",s)
        m=re.fullmatch(rf"({WORD}) (?:şu anda |bugün |şimdi )?({N}) yaşında",s)
        if m and simple(m[1]) and number(m[2])<=130 and m[1] not in self.ages and len(self.ages)<2:
            self.ages[m[1]]=number(m[2])
            return True
        if not self.ages:return False
        m=re.fullmatch(rf"({WORD}),? ({WORD})'(?:den|dan|ten|tan) ({N}) yaş (?:daha )?(büyük|küçük|genç|yaşlı)",s)
        if m:
            x,y=m[1],m[2]
            if x==y or not simple(x) or not simple(y) or not {x,y}&self.ages.keys():return False
            if not self.ages.keys()<={x,y}:return False
            delta=number(m[3])*(-1 if m[4] in ('küçük','genç') else 1)
            if delta==0:return False
            if x in self.ages and y in self.ages:return self.ages[x]-self.ages[y]==delta
            if y in self.ages:self.ages[x]=self.ages[y]+delta
            else:self.ages[y]=self.ages[x]-delta
            return all(0<=n<=130 for n in self.ages.values())
        offset=0
        t=re.fullmatch(rf"(?:ikisi de ({N}) yaş büyüdüğünde|({N}) (?:yıl|sene) (sonra|önce)|o tarihte|o zaman|şimdi) (.+)",s)
        if t:
            if t[1]:offset=number(t[1])
            elif t[2]:offset=number(t[2])*(-1 if t[3]=='önce' else 1)
            elif not s.startswith('şimdi '):
                if self.offset is None:return False
                offset=self.offset
            s=t[4]
        if any(not 0<=n+offset<=130 for n in self.ages.values()):return False
        m=re.fullmatch(rf"({WORD}) (şimdi |bugün )?kaç yaşında(?:dır| olur| olacak|ydı)?",s)
        if m and m[1] in self.ages:
            if m[2] and offset:return False
            self.offset=offset
            return str(self.ages[m[1]]+offset),f'{m[1]} · {self.ages[m[1]]} {offset:+d} yıl'
        if len(self.ages)!=2:return False
        m=re.fullmatch(r"(?:ikisinin |iki kişinin )?(yaş farkı|yaşları farkı|yaşları toplamı|yaş toplamı) kaç(?: olur| olacak|tır|tır acaba|tı)?",s)
        if not m:return False
        self.offset=offset
        a,b=[v+offset for v in self.ages.values()]
        if 'farkı' in m[1]:return str(abs(a-b)),f'{max(a,b)} − {min(a,b)}'
        return str(a+b),f'{a} + {b}'

class Recurring:
    """Kullanıcı tarafından verilen düzenli varsayımsal seferler. Canlı tarife sorgulamaz."""
    def __init__(self):
        self.step_size=None
        self.start=None
        self.skip=set()
        self.latest=None

    def step(self,s):
        # Saat ve aralık açıkça verilirse sonraki kalkışı hesapla.
        m=re.fullmatch(rf"(sabah |akşam )?(?:saat )?({N})'?(?:den|dan|ten|tan) itibaren her ({N}) dakikada bir (tren|otobüs|vapur|minibüs|servis) (?:geçiyor|kalkıyor|var)",s)
        if m and self.step_size is None:
            h=number(m[2])
            if m[1]=='sabah ' and not 1<=h<12:return False
            if m[1]=='akşam ':
                if not 5<=h<=11:return False
                h+=12
            if h>=24 or not 0<number(m[3])<1440:return False
            self.start=h*60
            self.transport=m[4]
            self.step_size=number(m[3])
            return True
        if self.start is not None:
            m=re.fullmatch(rf"(?:saat )?([0-9]{{1,2}})[:.]([0-9]{{2}})'?(?:den|dan|ten|tan) sonraki ilk (?:{self.transport}|sefer) (?:saat )?kaçta",s)
            if m:
                if int(m[1])>=24 or int(m[2])>=60:return False
                t=int(m[1])*60+int(m[2])
                if t<self.start:return False
                i=(t-self.start)//self.step_size+1
                while i in self.skip:i+=1
                self.latest=i
                return fmt(self.start+i*self.step_size),f'Verilen tarifede {fmt(self.start)} + {i} × {self.step_size} dk'
            if self.latest is not None:
                if re.fullmatch(rf"(?:o|bu) (?:{self.transport}|sefer) (?:kalkmadı|iptal oldu|iptal edildi)",s):
                    self.skip.add(self.latest)
                    self.missed=self.latest
                    self.latest=None
                    return True
                m=re.fullmatch(rf"(?:saat )?({N})'?(?:den|dan|ten|tan) (?:itibaren|beri) (?:toplam )?kaç dakika (?:beklemiş olurum|geçer|geçmiş olur)",s)
                if m and number(m[1])*60==self.start:
                    return str(self.latest*self.step_size),f'{self.latest} × {self.step_size} dakika'
            if self.latest is None and getattr(self,'missed',None) is not None:
                if re.fullmatch(r"(?:bir )?sonrakine binersem (?:saat )?kaçta (?:yola çıkarım|giderim|hareket ederim)",s):
                    i=self.missed+1
                    while i in self.skip:i+=1
                    self.latest=i
                    self.missed=None
                    return fmt(self.start+i*self.step_size),f'Verilen tarifede {fmt(self.start)} + {i} × {self.step_size} dk'
        m=re.fullmatch(r"ilk (tren|otobüs|vapur|minibüs|servis) ([0-9]{1,2}[:.][0-9]{2})(?:'(?:da|de|ta|te))? (?:kalkar|kalkıyor|hareket ediyor), (?:sonra )?(?:her )?("+N+r") dakikada bir (?:\1|sefer) var",s)
        if m and not self.step_size:
            return self.step(f"{m[1]} her {m[3]} dakikada bir kalkıyor") and self.step("ilk sefer "+m[2])
        if self.step_size:
            from mantik import rank
            for ordinal in rank[1:]:
                suffix='ü' if ordinal[-1]=='ü' else ('ı' if ordinal[-1]=='ı' else 'i')
                if s in (ordinal+'s'+suffix+' kaçta',ordinal+'s'+suffix+' saat kaçta',ordinal+'s'+suffix+' kaçta kalkar'):
                    s=ordinal+' sefer saat kaçta'
                elif re.fullmatch(ordinal+'y'+suffix+r' iptal (?:ettiler|etmişler|ettik)',s):
                    s=ordinal+' sefer iptal edildi'
                elif re.fullmatch(ordinal+'y'+suffix+r' kaçırırsam (?:en erken )?(?:kaçta binebilirim|sonraki kaçta)',s):
                    s=ordinal+' seferden sonraki sefer saat kaçta'
            if re.fullmatch(rf"ilk (?:{self.transport}|sefer)(?:den|dan|ten|tan) beri kaç dakika (?:geçer|geçmiş olur)",s):
                s="ilk seferle bu sefer arasında kaç dakika geçer"
        from mantik import rank,opts
        order=opts(rank)
        m=re.fullmatch(rf"(?:bir )?(tren|otobüs|vapur|minibüs|servis) her ({N}) dakikada bir (?:kalkıyor|hareket ediyor|kalkar)",s)
        if m and not self.step_size and 0<number(m[2])<1440:
            self.transport=m[1]
            self.step_size=number(m[2])
            return True
        if not self.step_size:return False
        m=re.fullmatch(rf"ilk (?:kalkış|sefer|{self.transport}) (?:saat )?([0-9]{{1,2}})[:.]([0-9]{{2}})(?:'(?:da|de|ta|te))?",s)
        if m and self.start is None and int(m[1])<24 and int(m[2])<60:
            self.start=int(m[1])*60+int(m[2])
            return True
        if self.start is None:return False
        m=re.fullmatch(rf"({order}) (?:{self.transport}|sefer|kalkış) iptal edildi",s)
        if m:
            i=index(m[1],9)
            if i in self.skip:return False
            self.skip.add(i)
            if self.latest==i:self.latest=None
            return True
        m=re.fullmatch(rf"({order}) (?:kalkış|{self.transport}|sefer) (?:saatini (?:ss:dd biçiminde )?yaz|saat kaçta|kaçta kalkar|saati ne)",s)
        if m:
            # İptal sonrasında sıra numarası iki anlama gelebilir.
            if self.skip:return False
            i=index(m[1],9)
        else:
            m=re.fullmatch(rf"({order}) (?:{self.transport}|sefer|kalkış)(?:ten|tan|dan|den) (?:hemen )?sonraki (?:kalkış|sefer) (?:saatini (?:ss:dd biçiminde )?yaz|saat kaçta|saati ne)",s)
            if m:
                i=index(m[1],9)
                if any(x<=i for x in self.skip):return False
                i+=1
                while i in self.skip:i+=1
            elif re.fullmatch(rf"ilk (?:{self.transport}|sefer|kalkış)(?:le|la| ile) (?:bu|son söylediğin) (?:kalkış|sefer) arasında kaç dakika (?:var|geçer)",s):
                if self.latest is None or 0 in self.skip:return False
                return str(self.latest*self.step_size),f'{self.latest} × {self.step_size} dakika'
            else:return False
        self.latest=i
        return fmt(self.start+i*self.step_size),f'Verilen tarifede {fmt(self.start)} + {i} × {self.step_size} dk'

class RelativeDates:
    """Takvimde başlangıç ve son hesaplanan günün birbirinden ayrı izlenmesi."""
    def __init__(self):self.today=self.last=None
    def step(self,s):
        from mantik import D,days
        m=re.fullmatch(rf"(bugün|dün|yarın|evvelsi gün|öbür gün) ({D})(?:ydı|ydi|ydü|tı|ti|tü|dı|di|du|dü)? (?:diyelim|olsun|varsayalım)",s)
        if m:
            shift={'bugün':0,'dün':-1,'yarın':1,'evvelsi gün':-2,'öbür gün':2}
            self.anchor=days.index(m[2])
            self.today=(self.anchor-shift[m[1]])%7
            self.last=None
            return True
        if self.today is not None:
            m=re.fullmatch(rf"(bugünden|dünden|yarından) itibaren ({N}) (gün|hafta) (?:daha )?geçsin",s)
            if m:
                step={'bugünden':0,'dünden':-1,'yarından':1}[m[1]]
                self.last=(self.today+step+number(m[2])*(7 if m[3]=='hafta' else 1))%7
                return True
            if s in ('hangi gündeyiz','günlerden ne') and self.last is not None:
                return days[self.last],'Tarif edilen son gün'
            m=re.fullmatch(rf"başlangıçtaki ({D})'?(?:den|dan|ten|tan) ({N}) gün (gerisi|öncesi|sonrası|ilerisi) hangi gün",s)
            if m and getattr(self,'anchor',None)==days.index(m[1]):
                self.last=(self.anchor+(-1 if m[3] in ('gerisi','öncesi') else 1)*number(m[2]))%7
                return days[self.last],f'Başlangıç {m[1]}'
        m=re.fullmatch(rf"bugünün ({D}) olduğunu (?:varsay|düşün|kabul et)",s)
        if m:
            self.today=days.index(m[1])
            self.last=None
            return True
        if self.today is not None:
            m=re.fullmatch(r"(bugün|yarın|dün|öbür gün|evvelsi gün) (?:günlerden (?:ne|neydi|ne olur|ne olacak)|hangi gün(?:dü|dür| olur)?)",s)
            if m:
                self.last=(self.today+{'bugün':0,'dün':-1,'yarın':1,'öbür gün':2,'evvelsi gün':-2}[m[1]])%7
                return days[self.last],f'Bugün {days[self.today]}'
            m=re.fullmatch(rf"(buna|bu güne|o güne|bugüne) ({N}) (gün|hafta) eklersek hangi (?:güne geliriz|gün olur|güne denk gelir)",s)
            if m:s=('bugünden' if m[1]=='bugüne' else 'o günden')+f" {m[2]} {m[3]} sonra hangi gün olur"
            m=re.fullmatch(rf"(?:(?:şimdi )?başa dön, )?bugünden ({N}) (gün|hafta) (geriye|ileriye) (?:gidersem|gidersek) hangi (?:gün çıkar|güne geliriz|gün olur)",s)
            if m:s=f"bugünden {m[1]} {m[2]} "+("önce" if m[3]=="geriye" else "sonra")+" hangi gün olur"
            if self.last is None and not s.startswith("bugünden "):return False
        m=re.fullmatch(rf"(bugün|dün|yarın|öbür gün|evvelsi gün) ({D}) (?:ise|olursa) (bugün|dün|yarın|öbür gün|evvelsi gün) hangi gün(?:dü|dür| olacak| olur)?",s)
        if m:
            shifts={'bugün':0,'dün':-1,'yarın':1,'öbür gün':2,'evvelsi gün':-2}
            self.today=(days.index(m[2])-shifts[m[1]])%7
            self.last=(self.today+shifts[m[3]])%7
            return days[self.last],f'Bugün {days[self.today]}'
        if self.today is None:return False
        m=re.fullmatch(rf"(?:aynı takvimde )?(bugünden|son bulduğun günden|o günden|bu günden) ({N}) (gün|hafta) (önce|sonra)(?:si|sı)? hangi gün(?:dür| olur| olacak|dü)?",s)
        if m:
            start=self.today if m[1]=='bugünden' else self.last
            delta=number(m[2])*(7 if m[3]=='hafta' else 1)*(-1 if m[4]=='önce' else 1)
            self.last=(start+delta)%7
            return days[self.last],f'{days[start]} {delta:+d} gün'
        m=re.fullmatch(rf"(?:bu )?(?:son bulduğun günden|o günden) ({N}) gün (öncesine|sonrasına) (?:dön|git)",s)
        if m:
            self.last=(self.last+number(m[1])*(-1 if m[2]=='öncesine' else 1))%7
            return True
        if s in ('hangi gün','hangi gündür'):return days[self.last],'Son hesaplanan gün'
        return False

class Compartments:
    """İki bölüm arasında aynı birimle verilen tutarlı stok değişimleri."""
    def __init__(self):
        self.qty={}
        self.item=None
    def step(self,s):
        m=re.fullmatch(rf"(çantada|masada|kutuda|sepette|rafta|dolapta) ({N}) ({WORD}) (?:vardı|var)(?:,| ve) (çantada|masada|kutuda|sepette|rafta|dolapta) (?:da |de )?({N})(?: (?:vardı|var))?",s)
        if m and not self.qty and m[1]!=m[4] and simple(m[3]):
            self.qty={m[1]:number(m[2]),m[4]:number(m[5])}
            self.item=m[3]
            return True
        if self.qty and len(next(iter(self.qty)))>1:
            place={'çantada':('çantadan','çantaya','çantayla'),'masada':('masadan','masaya','masayla'),
                   'kutuda':('kutudan','kutuya','kutuyla'),'sepette':('sepetten','sepete','sepetle'),
                   'rafta':('raftan','rafa','rafla'),'dolapta':('dolaptan','dolaba','dolapla')}
            item=self.item
            stem={'boncuk':'boncuğ','kitap':'kitab','oyuncak':'oyuncağ','top':'top'}.get(item,item)
            owner=stem+r"(?:um|ım|im|üm|m)"
            obj=stem+r"(?:u|ı|i|ü|yı|yi|yu|yü)"
            for x,y in (tuple(self.qty),tuple(reversed(self.qty))):
                if re.fullmatch(rf"(?:{place[x][2]} {y} )?toplam kaç (?:{item}|{owner}) (?:var|kaldı)",s):
                    return str(sum(self.qty.values())),f'{x} {self.qty[x]} + {y} {self.qty[y]}'
                m=re.fullmatch(rf"{place[x][0]} ({N}) (?:{item}|{obj}) {place[y][1]} (?:bıraktım|koydum|taşıdım|aktardım)",s)
                if m and number(m[1])<=self.qty[x]:
                    self.qty[x]-=number(m[1])
                    self.qty[y]+=number(m[1])
                    return True
                if re.fullmatch(rf"{x}kilerin yarısını (?:arkadaşıma |birine )?(?:verdim|ayırdım)",s) and self.qty[x]%2==0:
                    self.qty[x]//=2
                    return True
            if s in ('sayıları eşitlendi mi','sayıları eşit mi'):
                return ('evet' if len(set(self.qty.values()))==1 else 'hayır'),', '.join(f'{k} {v}' for k,v in self.qty.items())
            return False
        # Nesnenin iyelik ekini ancak adı da açıkça verilen türlerde çıkar.
        m=re.fullmatch(rf"({CODE}) (kutusunda|bölümünde|sepetinde) ({N})(?:,| ve) ({CODE}) \2 ({N}) ({WORD}) var",s)
        if m and not self.qty:
            stems={'kalemim':'kalem','defterim':'defter','kitabım':'kitap','bilyem':'bilye','elmam':'elma','topum':'top','silgim':'silgi','oyuncağım':'oyuncak','taşım':'taş'}
            item=stems.get(m[6],m[6])
            s=f"{m[1]} bölümünde {m[3]} {item} var, {m[4]} bölümünde {m[5]} {item} var"
        if self.qty:
            m=re.fullmatch(rf"({CODE})'(?:dan|den|tan|ten) ({CODE})'(?:ya|ye|a|e) ({N}) (?:tane|adet|{self.item}) (?:taşıdım|geçirdim|aktardım|koydum)",s)
            if m:s=f"{m[1]} bölümünden {m[2]} bölümüne {m[3]} {self.item} aktardım"
            m=re.fullmatch(rf"({CODE})'(?:dan|den|tan|ten) ({N}) (?:tane|adet|{self.item}) (?:aldım|çıkardım)",s)
            if m:s=f"{m[1]} bölümünden {m[2]} {self.item} çıkarıldı"
            m=re.fullmatch(rf"({CODE})'(?:ya|ye|a|e) ({N}) (?:tane|adet|{self.item}) (?:ekledim|koydum)",s)
            if m:s=f"{m[1]} bölümüne {m[2]} {self.item} eklendi"
            if re.fullmatch(rf"(?:hepsi|toplamda|ikisinde toplam) kaç {self.item}(?: var| eder| oldu)?",s):
                s=f"toplam kaç {self.item} var"
            if re.fullmatch(rf"(?:artık |şimdi )?ikisinde (?:de )?eşit sayıda {self.item} (?:mi|mı|mu|mü) var",s):
                s=f"iki bölümdeki {self.item} sayısı eşit mi"
            m=re.fullmatch(rf"({CODE})'(?:da|de|ta|te) kaç {self.item} (?:kaldı|var|oldu)",s)
            if m:s=f"{m[1]} bölümünde kaç {self.item} kaldı"
        m=re.fullmatch(rf"(?:(?:bir )?(?:depoda|dolapta|kutuda) )?({CODE}) (?:bölümü boş|bölümünde ({N}) ({WORD}) var), ({CODE}) bölümünde ({N}) ({WORD}) var",s)
        if m and not self.qty and m[1]!=m[4] and (not m[3] or m[3]==m[6]) and simple(m[6]):
            self.qty={m[1]:number(m[2]) if m[2] else 0,m[4]:number(m[5])}
            self.item=m[6]
            return True
        if not self.qty:return False
        m=re.fullmatch(rf"({CODE}) bölümünden ({CODE}) bölümüne ({N}) {self.item} (?:aktardım|taşıdım|geçirdim|koydum)",s)
        if m and {m[1],m[2]}==self.qty.keys() and number(m[3])<=self.qty[m[1]]:
            self.qty[m[1]]-=number(m[3])
            self.qty[m[2]]+=number(m[3])
            return True
        m=re.fullmatch(rf"({CODE}) bölümün(e|den) (?:dışarıdan )?({N}) {self.item} (?:daha )?(geldi|çıkarıldı|eklendi|alındı)",s)
        if m and m[1] in self.qty:
            subtract=m[4] in ('çıkarıldı','alındı')
            if subtract!=(m[2]=='den'):return False
            self.qty[m[1]]+=number(m[3])*(-1 if subtract else 1)
            return self.qty[m[1]]>=0
        reason=', '.join(f'{k} = {v}' for k,v in self.qty.items())
        if re.fullmatch(rf"(?:şimdi |artık )?iki bölümdeki {self.item} sayısı eşit mi",s):
            return ('evet' if len(set(self.qty.values()))==1 else 'hayır'),reason
        if re.fullmatch(rf"(?:şimdi |artık )?(?:iki bölümde )?toplam kaç {self.item} (?:var|kaldı)",s):
            return str(sum(self.qty.values())),reason
        m=re.fullmatch(rf"(?:şimdi )?({CODE}) bölümünde kaç {self.item} (?:var|kaldı)",s)
        if m and m[1] in self.qty:return str(self.qty[m[1]]),reason
        m=re.fullmatch(rf"({CODE})(?:,? ({CODE})'(?:dan|den|tan|ten))? (?:artık |şimdi )?kaç {self.item} (fazla|eksik) (?:içerir|içeriyor)",s)
        if not m or m[1] not in self.qty:return False
        other=next(k for k in self.qty if k!=m[1])
        if m[2] and m[2]!=other:return False
        delta=(self.qty[m[1]]-self.qty[other])*(-1 if m[3]=='eksik' else 1)
        return (str(delta),reason) if delta>=0 else False

def scenario(turns):
    state=result=None
    for line in list(turns)[-4:]:
        result=None
        if not isinstance(line,str) or len(line)>240 or line.count('?')>1:
            state=None;continue
        s=END.sub('',norm(line)).rstrip('.!?')
        clauses=re.split(r"[!?]\s*|\.(?!\d| (?:desen|renk|reng|şekil|şekl|sözcük|sözcüğ|sayı)\w* (?:ne|hangi))\s*",s)
        # Bir önceki konuyu yalnız tam bir başlangıç ifadesi değiştirebilir.
        for cls in (Schedule,Capacity,Packs,Race,Alphabet,Switches,Heading,Cards,Shapes,Compass,Repeating,Loan,Tickets,RelativeAges,Recurring,RelativeDates,Compartments):
            probe=cls()
            first=probe.step(clauses[0])
            if isinstance(first,tuple) and cls is RelativeDates:
                state=probe;result=first;clauses=clauses[1:]
                break
            if first is True:
                if not (isinstance(state,Race) and cls==Race and not clauses[0].startswith(('yarışta ','bir yarışta '))):
                    state=probe;clauses=clauses[1:]
                break
        if state is None:continue
        for part in clauses:
            if not part or result:
                state=result=None;break
            v=state.step(part)
            if not v:
                state=None;break
            if isinstance(v,tuple):result=v
    return result
