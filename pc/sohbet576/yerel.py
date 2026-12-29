"""Testte ve yerel sohbette yalnız içeriği doğrulanmış yardımcıyı geçici klasöre alır."""
from pathlib import Path
from contextlib import contextmanager
import hashlib, importlib.util, tempfile
ROOT=Path(__file__).resolve().parent
DIGEST='076b7ac8c728e5ca6c9b4bd650533e73d2f581b31ef5f1af9962d1bf1098c9ea'
def require(ok,label):
    if not ok:raise ValueError(label)

def verify_code():
    b=(ROOT.parent/'jarvis_pc.py').read_bytes()
    require(hashlib.sha256(b).hexdigest()==DIGEST,'yardımcı değişmiş')
    return b

@contextmanager
def isolated():
    with tempfile.TemporaryDirectory(prefix='saturn-check-') as d:
        path=Path(d)/'yardimci.py'
        path.write_bytes(verify_code())
        spec=importlib.util.spec_from_file_location('saturn_check',path)
        helper=importlib.util.module_from_spec(spec)
        spec.loader.exec_module(helper)
        helper.WORK=d
        require(helper.VERSION=='9.8.5','sürüm')
        helper.dialogue=lambda role,history,q:dialogue(helper,role,history,q)
        yield helper


def exchange(path, payload=None):
    import http.client, json
    if path not in ('/api/tags','/api/chat'):
        raise ValueError('Desteklenmeyen yerel istek')
    conn=http.client.HTTPConnection('127.0.0.1',11434,timeout=35)
    try:
        conn.request('GET' if payload is None else 'POST',path,
                     body=None if payload is None else json.dumps(payload).encode('utf-8'),
                     headers={'Content-Type':'application/json'})
        r=conn.getresponse()
        if r.status!=200:raise ValueError('Yerel sohbet isteği reddedildi')
        data=r.read(1_000_001)
        if len(data)>1_000_000:raise ValueError('Yanıt sınırı aşıldı')
        result=json.loads(data)
        if not isinstance(result,dict):raise ValueError('Yanıt biçimi hatalı')
        return result
    except http.client.HTTPException as exc:
        raise ValueError('Yerel bağlantı hatası') from exc
    finally:conn.close()

# Yalnızca mevcut /iki turuna ait model kimliği. Eşzamanlı oturumlara taşınmaz.
from contextvars import ContextVar
import re
_previous=ContextVar('previous_model',default=None)

class SameModel(ValueError):pass
class ShortReply(ValueError):pass

@contextmanager
def different_from(row):
    token=_previous.set((row[0],row[2]) if row else None)
    try:yield
    finally:_previous.reset(token)

def shareable(value):
    return isinstance(value,str) and not re.search(r'(?i)hast[aâ]|şifre|password|api.?key|token|[0-9]{9,}|@|https?://',value)

def model_id(digest):
    if not isinstance(digest,str):return ''
    digest=digest.lower().removeprefix('sha256:')
    return digest if re.fullmatch('[0-9a-f]{64}',digest) else ''

def dialogue(pc,role,history,q,send=exchange):
    """Model seçimi ve içerik sınırları mevcut yardımcıdan, önceki turlar ayrı iletiler."""
    instruction='Türkçe ve kısa yanıt ver. Son soruyu yanıtlarken değişen bilgileri izle. İstenen biçimi koru. Araç kullanma.'
    # Soru metni korunurken uzun bir yanıt önceki öncülleri silemesin.
    # Tam iletiler halinde, önce en uzun kullanıcı geçmişi, sonra son yanıtlar.
    from itertools import product
    # Kullanıcının güncel iletisini değiştirme. Gizli bilgi kuralına uymayan
    # model metnini bir sonraki isteğe koyma, kullanıcı sorusunu koru.
    turns=[(u,a if shareable(a) else None) for u,a in list(history)[-3:]]
    previous=_previous.get() if role=='check' else None
    rows=[{'role':'user','content':q}]
    for start in range(len(turns)):
        tail=turns[start:]
        choices=[(True,False) if answer else (False,) for _,answer in reversed(tail)]
        for keep in product(*choices):
            candidate=[{'role':'user','content':q}]
            for (user,answer),include in zip(reversed(tail),keep):
                if include:
                    candidate=[{'role':'user','content':user},{'role':'assistant','content':answer}]+candidate
                else:
                    candidate[0]['content']='Önceki ileti: '+user+'\n'+candidate[0]['content']
            if len(instruction)+sum(len(m['content'])+1 for m in candidate)<=599:
                rows=candidate
                break
        else:continue
        break
    rows.insert(0,{'role':'system','content':instruction})
    content='\n'.join(m['content'] for m in rows)
    def call(path,payload=None):
        if path=='/api/tags' and payload is None:
            tags=send(path)
            if not previous:return tags
            old_name,old_id=previous
            if not model_id(old_id):raise SameModel('Birinci modelin kimliği eksik.')
            # Aynı modeli farklı ad, büyük harf veya sha256 öneki ile yeniden seçme.
            others=[m for m in tags.get('models',[]) if isinstance(m,dict)
                    and str(m.get('name','')).strip().casefold()!=old_name.strip().casefold()
                    and model_id(m.get('digest')) not in ('',model_id(old_id))]
            if not others:raise SameModel('İkinci farklı model bulunamadı.')
            return {**tags,'models':others}
        require(path=='/api/generate' and payload['prompt']==content,'Beklenmeyen istek')
        req={k:payload[k] for k in ['model','stream','options','keep_alive']}
        req['messages']=rows
        result=send('/api/chat',req)
        if result.get('done_reason')=='length':raise ShortReply('Uzunluk sınırına ulaşıldı.')
        m=result.get('message')
        require(result.get('model')==req['model'] and result.get('done') is True and
                result.get('done_reason','stop')=='stop' and isinstance(m,dict) and
                m.get('role')=='assistant' and isinstance(m.get('content'),str)
                and not m.get('tool_calls'),'Yerel sohbet tamamlanmadı')
        return dict(model=result['model'],done=True,response=m['content'])
    # İlk model listeden zaten çıkarıldı. Kalanlar arasından ilk uygun modeli al.
    return pc.local_model(content,call=call,review='plan' if previous else role)
