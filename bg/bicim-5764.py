"""Sadece yapay sorular, karşılaştırılan istemlerde yanıt anahtarı yok. Ürün kodunu değiştirmez."""
from pathlib import Path
from zipfile import ZipFile
import re,hashlib,tempfile,sys,runpy,json,time
cases=runpy.run_path(str(Path(__file__).with_name('eslesme-5764.py')))['extra']
def classify(raw,a):
    if not raw:return 'eksik'
    if key(raw)==key(a):return 'tam'
    f=raw.strip()
    # Yalnız biçim sarmalayıcılarını ele al. Sözcük, açıklama ve soru işaretlerini silme.
    for _ in range(2):
        f=re.sub(r'^(?:cevap|sonuç|yanıt)\s*:\s*','',f,flags=re.I)
        if (f[0:1],f[-1:]) in [('“','”'),('"','"'),('‘','’'),("'","'"),('`','`')]:f=f[1:-1].strip()
    if key(f)==key(a):return 'biçim'
    if re.fullmatch(r'\d+',a) and re.fullmatch(re.escape(a)+r' (?:yıl|yaş|dakika|tane|adet|kitap|tahta|bilye)\.?',f,re.I):return 'birim'
    if re.fullmatch(r'\d\d:\d\d',a) and re.fullmatch(re.escape(a.replace(':','.')),f):return 'nokta'
    if re.fullmatch(r'\w+|\d\d[:.]\d\d',f.rstrip('.'),re.U):return 'farklı'
    return 'incele'
mode=sys.argv[2]
assert mode in ('temel','kisa')
with ZipFile(sys.argv[1]) as z:blob=z.read('Saturn.pyz')
assert hashlib.sha256(blob).hexdigest()=='be6b2ff97ccd21e3f9507302e49c0e1bb401486a8ec499d2495a718057961f94'
with tempfile.TemporaryDirectory() as d:
    app=Path(d)/'Saturn.pyz';app.write_bytes(blob);sys.path.insert(0,str(app))
    from sohbet import Chat,answer_key as key,isolated
    from yerel import exchange,dialogue
    ids={};logs=[]
    with isolated() as pc:
        def measure(role,h,q):
            def send(route,payload=None):
                if route=='/api/chat' and mode=='kisa':
                    payload['messages'][0]['content']='Yalnız son soruyu Türkçe yanıtla. Değişiklikleri ve yazımı koru. "yanıt" alanına tek kısa sonuç yaz. Açıklama, işlem ve birim ekleme.'
                    payload['format']={'type':'object','properties':{'yanıt':{'type':'string'}},'required':['yanıt'],'additionalProperties':False}
                response=exchange(route,payload)
                if route=='/api/chat':
                    stops[role]=response.get('done_reason','?')
                    if mode=='kisa':
                        content=json.loads(response['message']['content'])
                        if type(content)!=dict or set(content)!={'yanıt'} or type(content['yanıt'])!=str:raise ValueError('JSON')
                        response['message']['content']=content['yanıt']
                return response
            result=dialogue(pc,role,h,q,send)
            current=[result['data']['model'],result['data']['digest']]
            assert ids.setdefault(role,current)==current
            answers[role]=result['text']
            return result
        pc.dialogue=measure
        c=Chat(pc)
        for i,group in enumerate(cases):
            c.clear()
            for j,(q,a) in enumerate(group):
                answers={};stops={}
                t=time.monotonic()
                try:rows,rule=c.respond(q,True)
                except (ValueError,OSError,RuntimeError):rows,rule=[],None
                assert not rule
                texts=[answers.get(role,'') for role in ('plan','check')]
                kinds=[classify(raw,a) for raw in texts]
                equal=bool(key(texts[0])) and key(texts[0])==key(texts[1])
                row=[169+i*3+j,*kinds,equal,round(time.monotonic()-t,2),[stops.get(role) for role in ('plan','check')],[len(s.splitlines()) for s in texts]]
                logs.append(row);print('CLASS',json.dumps(row,ensure_ascii=False),flush=True)
        print('IDS',json.dumps(ids))
        print('CLASSCOUNT',len(logs),[sum(row[k]=='tam' for row in logs) for k in [1,2]],sum(row[1]==row[2]=='tam' for row in logs))
        assert len(logs)==36 and len({m[1] for m in ids.values()})==2
        assert all(x[1]==x[2]=='tam' for x in logs),'Tüm örneklerde iki doğru yanıt koşulu sağlanmadı'
