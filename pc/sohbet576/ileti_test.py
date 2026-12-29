from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent))
from yerel import dialogue,isolated
from unittest.mock import patch
calls=[]
def send(path,body=None):
    if path=='/api/tags':return {'models':[{'name':n,'size':2000000+i,'digest':n*64} for i,n in enumerate(['a','b'])]}
    assert path=='/api/chat' and 'prompt' not in body and 'tools' not in body
    calls.append(body)
    return {'model':body['model'],'message':{'role':'assistant','content':'Örnek'},'done':True}
with isolated() as pc,patch('builtins.input',side_effect=AssertionError()):
    pc.mem_info=lambda:(0,16,4)
    for k,name in [('plan','a'),('check','b')]:
        r=dialogue(pc,k,[('Dünkü soru','İlk cevap')],'Yeni soru',send)
        assert r['text']=='Örnek' and r['data']['model']==name
        assert [m['role'] for m in calls[-1]['messages']]==['system','user','assistant','user']
    dialogue(pc,'check',[('uzun'*50,'z'*300)],'son soru',send)
    assert len(calls[-1]['messages'])==2
    assert calls[-1]['messages'][1]['content']=='Önceki ileti: '+'uzun'*50+'\nson soru'
    dialogue(pc,'plan',[('İlk şart','y'*525),('Yeni değer','kısa')],'son soru',send)
    payload=calls[-1]['messages']
    assert [r['content'] for r in payload[1:]]==['Önceki ileti: İlk şart\nYeni değer','kısa','son soru']
    dialogue(pc,'check',[('En eski','kısa'),('Son bilgi','k'*525)],'devam',send)
    assert [r['content'] for r in calls[-1]['messages'][1:]]==['En eski','kısa','Önceki ileti: Son bilgi\ndevam']
    for packet in calls:
        assert len('\n'.join(r['content'] for r in packet['messages']))<=600
    for bad in [{'done_reason':'length'},{'model':'c'},{'done':False},{'message':{'role':'user','content':'a'}},{'message':{'role':'assistant','content':'x','tool_calls':[1]}}]:
        def invalid(path,body=None):
            data=send(path,body)
            if body:data.update(bad)
            return data
        try:dialogue(pc,'plan',[],'Örnek',invalid)
        except ValueError:continue
        raise AssertionError(bad)
    n=len(calls)
    try:dialogue(pc,'check',[],'şifre',send)
    except ValueError:pass
    else:raise AssertionError()
    assert len(calls)==n
print('PASS Roller, iki yerel model, tam tur, geçmiş sınırı, eksik yanıt ve araç reddi')
with isolated() as pc:
    pc.mem_info=lambda:(0,16,4)
    dialogue(pc,'check',[('Sırayı sakla','Peki'),('Birinci kart kırmızı',None),('İkinci kart mavi',None)],'Birincisi ne renk?',send)
    packet=calls[-1]['messages']
    assert [m['role'] for m in packet]==['system','user','assistant','user']
    assert packet[-1]['content']=='Önceki ileti: Birinci kart kırmızı\nÖnceki ileti: İkinci kart mavi\nBirincisi ne renk?'
    dialogue(pc,'check',[('a'*240,None),('b'*240,None)],'x'*205,send)
    assert 'a'*240 not in str(calls[-1]) and 'b'*240 in str(calls[-1])
    assert len('\n'.join(m['content'] for m in calls[-1]['messages']))<=600
print('PASS Tek modelden karşılaştırmaya geçişte yalnız kullanıcı soruları ve ikinci modelin kendi geçmişi')

# Aynı model iki isimle listelenebilir. Yalnız bir bağımsız yanıt varsa
# tek modeli ikinci kez çağırma. Soruyu karşılaştırma olmadan da yanıtla.
from sohbet import Chat,verdict
from yerel import ShortReply
def harness(pc,tags,replies):
    calls=[]
    def receive(path,body=None):
        if path=='/api/tags':
            return {'models':[dict(name=k,digest=v,size=2000000+i) for i,(k,v) in enumerate(tags)]}
        calls.append(body)
        a=replies[len(calls)-1]
        return {'model':body['model'],'done':True,'done_reason':'length' if a=='YARIM' else 'stop','message':{'role':'assistant','content':a}}
    pc.dialogue=lambda role,h,q:dialogue(pc,role,h,q,receive)
    return Chat(pc),calls
with isolated() as pc:
    pc.mem_info=lambda:(0,16,4)
    a=('a','a'*64);b=('b','b'*64)
    for tags in [[a],[a,('alias','a'*64)],[a,('alias','SHA256:'+'A'*64)],[a,('A','b'*64)],[a,('alias','')],[('eksik',''),b]]:
        c,calls=harness(pc,tags,['merhaba','yeniden'])
        rows,proof=c.respond('Selam',True)
        assert len(calls)==len(rows)==1 and not proof and len(c.warnings)==1
        assert c.review_history[-1][1] is None
        c.respond('Tekrar',False)
        assert not c.warnings and len(calls)==2
    for tags in [[a,b],[a,('yedek','sha256:'+'A'*64),b],[a,('alias',''),b]]:
        c,calls=harness(pc,tags,['önce','sonra'])
        rows,proof=c.respond('Yarın ne yapalım?',True)
        assert not c.warnings and [m['model'] for m in calls]==['a','b']
        assert verdict(rows,proof)=='different'
    for response in ['token','hastalık','şifre','api_key','https://ornek.invalid','a@b','123456789']:
        c,calls=harness(pc,[a,b],[response,'ikinci'])
        c.respond('Bir teknik sözcük yaz.')
        assert c.history[-1][1] is None
        c.respond('Şimdi iki renk söyle.')
        assert len(calls)==2 and response not in str(calls[1]['messages'])
        assert 'teknik sözcük' in str(calls[1]['messages'])
        try:c.respond(response)
        except ValueError:pass
        else:raise AssertionError('Uygun olmayan yeni girdi kabul edildi')
        assert len(calls)==2
    for seq in [['YARIM','ok'],['ok','YARIM']]:
        c,calls=harness(pc,[a,b],seq)
        rows,r=c.respond('Kısa bir örnek ver.',True)
        assert len(rows)==1 and rows[0][1]=='ok' and len(c.warnings)==1 and 'kesildi' in c.warnings[0]
        assert 'YARIM' not in str(c.history)+str(c.review_history)
        c.clear()
        assert not c.warnings and not c.history and not c.review_history
    c,calls=harness(pc,[a,b],['YARIM','YARIM'])
    try:c.respond('Nasıl gidiyor?',True)
    except ValueError:pass
    else:raise AssertionError('Yarım yanıt kabul edildi')
    assert len(c.warnings)==2 and not c.history and not c.review_history
print('PASS 6 tekil ya da eksik kimlik, 3 çift seçim, 7 bağlam filtresi, 3 kesinti')
