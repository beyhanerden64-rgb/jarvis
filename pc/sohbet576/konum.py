"""Üç turluk metinde belirtilen eşya konumları. GPS, adres ve dış kaynak kullanılmaz."""
import re

# Yalnızca açık hâl ekleri. Bir eşyanın konumunu başka eşyaya taşımayız.
PLACES=[
 ('masada','masaya','masadan'),('dolapta','dolaba','dolaptan'),
 ('çekmecede','çekmeceye','çekmeceden'),('rafta','rafa','raftan'),
 ('kutuda','kutuya','kutudan'),('çantada','çantaya','çantadan'),
 ('sepette','sepete','sepetten'),('odada','odaya','odadan'),
 ('mutfakta','mutfağa','mutfaktan'),('salonda','salona','salondan'),
 ('evde','eve','evden'),('arabada','arabaya','arabadan'),
 ('sandıkta','sandığa','sandıktan'),('kasada','kasaya','kasadan'),
 ('tezgâhta','tezgâha','tezgâhtan'),('tezgahta','tezgaha','tezgahtan'),
 ('koltukta','koltuğa','koltuktan'),('yerde','yere','yerden'),
 ('bahçede','bahçeye','bahçeden'),('ofiste','ofise','ofisten')]
HERE={a for a,b,c in PLACES}
TO={b:a for a,b,c in PLACES}
FROM={c:a for a,b,c in PLACES}
WORD=r'[a-zçğıöşüâ]{2,28}'

def inflect(noun):
    # Belirtme ve yönelme, tekil nesne adları.
    v=next((x for x in noun[::-1] if x in 'aeıioöuü'),None)
    if v is None:return set(),set()
    i='ııiiuuüü'['aıeiouöü'.index(v)]
    e='a' if v in 'aıou' else 'e'
    roots={noun+('y' if noun[-1] in 'aeıioöuü' else '')}
    if noun.endswith(('k','p','t','ç')):
        roots.add(noun[:-1]+{'k':'ğ','p':'b','t':'d','ç':'c'}[noun[-1]])
    return {r+i for r in roots},{r+e for r in roots}

def find_name(names,form,case):
    found=[n for n in names if form in inflect(n)[case]]
    if len(found)==1:return found[0]

def positions(turns):
    state={}
    result=None
    for raw in list(turns)[-3:]:
        result=None
        if not isinstance(raw,str) or len(raw)>240 or raw.count('?')>1:
            state={};continue
        s=raw.strip().replace('İ','i').replace('I','ı').lower()
        s=re.sub(r'[.?!]\s*(?:tek (?:kelime|sözcük)|yalnız (?:yeri|konumu))(?: yaz)?[.!]?$','',s)
        segments=re.split(r'[.!?]+\s*|,\s*|\s+ve\s+',s.rstrip('.!?'))
        seen=set()
        for sentence in segments:
            clause=re.sub('^(?:şimdi |peki |sonra )+','',' '.join(sentence.split()))
            if not clause or result:
                result=None;state={};break
            m=re.fullmatch(rf'(bir )?({WORD}) ({WORD})',clause)
            if m and m[3] in HERE and m[2] not in HERE and m[2] not in ('değil','hiçbiri','ben','sen','kim','o'):
                name=m[2]
                if name in seen or (m[1] and name in state):
                    state={};break
                state[name]=m[3];seen.add(name);continue
            m=re.fullmatch(rf'({WORD}) (?:({WORD}) alıp )?({WORD}) (?:koydum|taşıdım|bıraktım|götürdüm)',clause)
            if m and m[3] in TO:
                name=find_name(state,m[1],0)
                if not name or (m[2] and FROM.get(m[2])!=state[name]):
                    state={};break
                state[name]=TO[m[3]];continue
            m=re.fullmatch(rf'({WORD}) (?:hiç )?dokunmadım',clause)
            if m and find_name(state,m[1],1):continue
            m=re.fullmatch(rf'({WORD}) (?:şimdi |hâlâ |hala )?(?:nerede|nerede kaldı|hangi yerde)',clause)
            if m and m[1] in state:
                target=m[1]
                result=(state[target],target+' → '+state[target]);continue
            state={};break
    return result
