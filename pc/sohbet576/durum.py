"""Kısa yazılı senaryoları yalnız verilen öncüllerle çöz. Haricî işlem yapmaz."""
import re
from mantik import N,number,norm,index,R,C
from iliski import Order,simple
TR='abcçdefgğhıijklmnoöprsştuüvyz'
WORD=r'[a-zçğıöşü]{2,24}'
CODE=r'[a-zçğıöşü]'
END=re.compile(r"(?:[.?!] +)(?:(?:yalnız(?:ca)?|sadece) (?:rakam(?:la)?|sayı|isim|adı|harf|sonuç|evet veya hayır|ss:dd)|tek (?:kelime|sözcük)|sayıyla)(?: yaz| cevap ver)?[.!]?$")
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

def scenario(turns):
    state=result=None
    for line in list(turns)[-4:]:
        result=None
        if not isinstance(line,str) or len(line)>240 or line.count('?')>1:
            state=None;continue
        s=END.sub('',norm(line)).rstrip('.!?')
        clauses=re.split(r"[!?]\s*|\.(?!\d| (?:desen|renk|reng|şekil|şekl|sözcük|sözcüğ|sayı)\w* (?:ne|hangi))\s*",s)
        # Bir önceki konuyu yalnız tam bir başlangıç ifadesi değiştirebilir.
        for cls in (Schedule,Capacity,Packs,Race,Alphabet,Switches,Heading,Cards,Compass,Repeating,Loan,Tickets):
            probe=cls()
            if probe.step(clauses[0]) is True:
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
