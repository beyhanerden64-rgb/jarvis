"""Satürn 58.0.19 Windows örneği ve görünür sekme kaydını ayrı değerlendirir."""
from pathlib import Path
import sys,json
sys.path.insert(0,str(Path(__file__).resolve().parent))
import izle,sure_kontrol
def overlap_seconds(results):
    if set(results)!={'.json','.jsonl'}:return None
    win,tab=results['.jsonl'],results['.json']
    if win['release']!=tab['release'] or win['release']!=izle.RELEASE:return None
    a=max(win['start_ms'],tab['start_ms'])
    b=min(win['end_ms'],tab['end_ms'])
    # Duvar saati kesişimi tek tek doğrulanan süreleri aşmasın.
    return max(0,min(win['seconds'],tab['seconds'],int((b-a)//1000)))

def check(files,identities=None,results=None):
    found={}
    for p in files:
        ext=p.suffix.lower()
        if ext in found or ext not in {'.json','.jsonl'}:
            raise ValueError('Bir Windows ölçümü ve bir görünür sekme kaydı gerekli.')
        found[ext]=p
    for ext in ['.jsonl','.json']:
        label='Windows yardımcı' if ext=='.jsonl' else 'Görünür sekme'
        if ext not in found:
            yield label,None,'Dosya eksik'
            continue
        p=found[ext]
        try:
            if not p.is_file() or p.stat().st_size>5000000:raise ValueError('Kayıt biçimi veya boyutu uygun değil.')
            if ext=='.jsonl':
                result=izle.check(p,partial=True)
                if results is not None:results[ext]=result
                if identities is not None:identities[ext]=result['release']
                yield label,result['complete'] and not result['samples_with_resource_alert'],f"24 saat {'tamamlandı' if result['accepted24'] else 'bekliyor'} · {result['seconds']} sn · {result['samples']} örnek · yerel sohbet turu {result['chat_turns']} · kaynak uyarılı örnek {result['samples_with_resource_alert']}"
            else:
                result=sure_kontrol.read_file(p)
                if results is not None:results[ext]=result
                if identities is not None:identities[ext]=result['release']
                yield label,result['accepted'],f"24 saat {'tamamlandı' if result['accepted24'] else 'bekliyor'} · {result['seconds']} sn · {result['samples']} örnek"
        except (ValueError,TypeError,KeyError,OSError,IndexError,AttributeError,OverflowError,RecursionError):
            yield label,None,'Ölçüm doğrulanamadı. Sürümü, kesintiyi ve dosyanın tamamını kontrol edin.'
def compare(files,results=None):
    identities={}
    if results is not None:results.clear()
    reports=list(check(files,identities,results))
    matching=identities.get('.json')==identities.get('.jsonl')==izle.RELEASE==sure_kontrol.RELEASE
    return reports,matching,matching and all(v is True for _,v,_ in reports)
if __name__=='__main__':
    sys.stdout.reconfigure(encoding='utf-8',errors='replace')
    results={}
    try:r,matched,completed=compare([Path(x) for x in sys.argv[1:] if x],results)
    except ValueError as e:sys.exit(str(e))
    for label,ok,detail in r:print(label,'·',{True:'72 saat ve kontroller geçti',False:'Eksik veya kaynak uyarısı var',None:'Kanıt yok'}[ok],'·',detail)
    print('Kayıtlardaki paket kimliği eşleşiyor · '+izle.RELEASE[:12] if matched else 'Ortak paket kimliği doğrulanmadı. Sürümü ve kaynak dosyaları denetleyin.')
    overlap=overlap_seconds(results)
    if overlap is None:print('Ortak zaman aralığı hesaplanamadı.')
    else:
        h,rest=divmod(overlap,3600)
        print('Kayıt saatlerinin örtüştüğü süre',h,'saat',rest//60,'dakika',rest%60,'saniye')
        if overlap<259200:print('Kayıtlarda 72 saatlik ortak zaman aralığı yok.')
    print('Süreler bağımsızdır, toplanmaz. Saatlerin örtüşmesi fiziksel cihaz kimliği, özgünlük, eşzamanlı çalışma veya ses kanıtı değildir.')
    sys.exit(0 if completed else 1)
