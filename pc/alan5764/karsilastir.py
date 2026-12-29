"""Satürn 57.6.4 Windows örneği ve görünür sekme kaydını ayrı değerlendirir."""
from pathlib import Path
import sys,json
sys.path.insert(0,str(Path(__file__).resolve().parent))
import izle,sure_kontrol
def check(files):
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
                yield label,result['complete'],f"{result['seconds']} sn · {result['samples']} örnek · yerel sohbet turu {result['chat_turns']} · kaynak uyarılı örnek {result['samples_with_resource_alert']}"
            else:
                result=sure_kontrol.validate(json.loads(p.read_text('utf-8-sig')))
                yield label,result['accepted'],f"{result['seconds']} sn · {result['samples']} örnek"
        except (ValueError,TypeError,KeyError,OSError,IndexError,AttributeError,OverflowError,RecursionError):
            yield label,None,'Ölçüm doğrulanamadı. Sürümü, kesintiyi ve dosyanın tamamını kontrol edin.'
if __name__=='__main__':
    sys.stdout.reconfigure(encoding='utf-8',errors='replace')
    try:r=list(check([Path(x) for x in sys.argv[1:] if x]))
    except ValueError as e:sys.exit(str(e))
    for label,ok,detail in r:print(label,'·',{True:'Süre geçti',False:'Tamamlanmadı',None:'Kanıt yok'}[ok],'·',detail)
    print('Bunlar ayrı sürelerdir. Sürüm adı aynı olsa bile sekmenin kod kimliği, fiziksel cihaz ve kayıt özgünlüğü doğrulanamaz.')
    sys.exit(0 if all(v is True for _,v,_ in r) else 1)
