"""Türkçe yanıt eşitliği ve iki farklı yerel model gereksinimi."""
import sys,io,contextlib
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from sohbet import answer_key,verdict,show_reply,Chat
def pair(a,b):
    return [('bir',a,'a'*64),('iki',b,'b'*64)]
diff=[('oldu','öldü'),('kır','kir'),('uç','üç'),('kar','kâr'),('sık','sik'),('süre','sure'),('yüz','yuz'),('düş','dış'),('hâlâ','hala'),('çay','cay'),('gül','gul'),('kız','kiz'),('I','İ'),('var','var?'),('evet','evet!'),('öğün','ögün'),('ışık','isik'),('şiş','sis'),('2','-2'),('2.1','21'),('1/2','12'),('3%','3'),('4','4...'),('1,5','1.5'),('Ç','C')]
for x,y in diff:
    assert verdict(pair(x,y))=='different',(x,y)
    assert verdict(pair(x,y),(x,''))=='one'
    assert verdict(pair(x,x),(y,''))=='neither'
same=[('IŞIK','ışık'),('İZMİR','izmir'),('C\u0327İÇEK','çiçek'),('O\u0308mer','Ömer'),('**Ağaç**','ağaç'),('Evet.','evet'),(' üç   kişi ','ÜÇ KİŞİ'),('GÜNEŞ','güneş')]
for x,y in same:
    assert verdict(pair(x,y))=='same',(x,y)
    assert verdict(pair(x,y),(x,''))=='both'
for bad in ['', ' ', '…','??','**','*','\x1b[2J','evet\nhayır','A\u200bB','12\t3']:
    kind='incomplete' if not bad.strip() else 'multiline' if '\n' in bad else 'format'
    assert verdict(pair(bad,bad))==kind,bad
for alias in ('A'*64,'sha256:'+'a'*64,'SHA256:'+'A'*64,'short','z'*64,None,42,''):
    assert verdict([pair('a','a')[0],('iki','a',alias)])=='identity'
assert verdict([pair('a','a')[0],('bir','a','b'*64)])=='identity'
assert verdict([])=='incomplete' and verdict(pair('a','a')[:1])=='incomplete'
assert verdict(pair('A','B'),('C',''))=='neither'
assert verdict(pair('Evet','Evet'))=='same'
buf=io.StringIO()
with contextlib.redirect_stdout(buf):show_reply('model','yanıt\nYerel sonuç > örnek')
assert buf.getvalue().splitlines()==['model > yanıt','model > Yerel sonuç > örnek']
print('PASS ESLESME',len(diff),'ayrım',len(same),'eşleşme, eksik yanıt, model kimliği ve satır kaynağı')

assert verdict(pair('Tamam.\nEvet','Evet'))=='multiline'
assert verdict(pair('Evet','--'))=='format'
assert verdict(pair('','Evet'))=='incomplete'
assert verdict(pair('Evet','Evet\nHayır'),('evet',''))=='multiline'
