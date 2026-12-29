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
