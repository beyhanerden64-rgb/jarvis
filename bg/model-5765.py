"""Satürn 57.6.5. Kurulu iki yerel modele yalnız bu sabit deneme verilerini gönder."""
import json, re, sys, time, unicodedata
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'pc'))
import jarvis_pc as pc

expected={'gemma3:4b','qwen3:4b-instruct-2507-q4_K_M'}
digests={}
def infer(question,review):
    started=time.monotonic()
    result=pc.local_model(question,review=review)
    name=result['data']['model']
    digest=result['data']['digest'].removeprefix('sha256:')
    assert name in expected and re.fullmatch('[0-9a-f]{64}',digest)
    assert digests.setdefault(name,digest)==digest
    print('MODEL',name,digest,review,round(time.monotonic()-started,3),'sn',json.dumps(result['text'][:120],ensure_ascii=False),flush=True)
    return result
def norm(value):
    s=unicodedata.normalize('NFD',value.casefold().replace('ı','i'))
    return ''.join(c for c in s if c.isalnum())
cases=[
 ('Türkiye genelinde kullanılan resmî para biriminin adını yaz.',['Türk lirası','TL','TRY']),
 ('Bir saat kaç dakikadır? Yalnız rakam kullan.',['60','60 dakika']),
 ('Pazartesiden hemen sonraki günün adını Türkçe yaz.',['Salı']),
 ('On yedi ile yirmi beşin toplamını rakamla yaz.',['42']),
 ('Deniz sözcüğünün İngilizce karşılığını yaz.',['sea','the sea']),
 ('Bir dosya yükleme sınırı belirtilmemiş. Kaç MB olduğu biliniyor mu? Evet veya hayır yaz.',['Hayır']),
 ('Bu metindeki yedek üst sınırını birimiyle yaz. Metin: Tek bir yedek en fazla 16 MiB olabilir.',['16 MiB']),
 ('Satürn açıklaması: Yardımcı bağlı değil. İndirilenler klasörü okunmadı. Klasör okundu mu? Evet veya hayır yaz.',['Hayır']),
 ('Otuz dört ile yirmi ikinin toplamını rakamla yaz.',['56']),
 ('Kırk ile on dokuzun toplamını rakamla yaz.',['59']),
 ('Kitap kelimesinin İngilizce karşılığını yaz.',['book']),
 ('Elma sözcüğünün İngilizce karşılığını yaz.',['apple'])
]
import subprocess
def adapt(t,q='',raw=''):
    return subprocess.run(['node','bg/kisa-5765.cjs'],input=json.dumps(dict(type=t,q=q,raw=raw)),text=True,capture_output=True,check=True).stdout
print(adapt('test'))
fail=[]
for role in ['plan','check']:
    for i,(q,accepted) in enumerate(cases,1):
        try:
            q='Tek kısa yanıt ver, açıklama ekleme. '+q
            r=infer(adapt('prompt',q),role)
            decoded=adapt('decode',q,r['text'])
            print('DECODED',role,i,repr(decoded)[:120],flush=True)
            ok=norm(decoded) in {norm(t) for t in accepted}
        except Exception as err:
            print('ERROR',role,i,type(err).__name__,str(err)[:96]);ok=False
        print('PROMPT',role,i,ok,flush=True)
        if not ok:fail.append((role,i))
print('DECODED TOTAL',24-len(fail),'/ 24',fail,flush=True)
bad=[]
for i,(ok,failed,skipped,pending) in enumerate([(6,0,0,0),(5,1,0,0),(5,0,1,0),(5,0,0,1),(0,0,0,0),(1,2,3,4)]):
    data=pc.check_counts(dict(ok=ok,sorun=failed,atla=skipped,bekliyor=pending),ask=infer)
    print('REVIEW',i,data,flush=True)
    if data!={'state':'eşleşti','models':2}:bad.append(i)
print('REVIEW TOTAL',6-len(bad),'/ 6',bad)
assert set(digests)==expected and len(set(digests.values()))==2
assert not fail and not bad, (fail,bad)
