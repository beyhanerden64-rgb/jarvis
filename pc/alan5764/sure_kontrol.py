"""Satürn 57.6.4 görünür sekme ölçümü. Salt okuma, yalnız yerel dosya."""
from pathlib import Path
import json, math, sys
def check(ok,message):
    if not ok:raise ValueError(message)
RELEASE='262ecaf8a55f99150dc08b8242fd2d52ffb63f3ca953b572b64d3f4ade1744e5'
def unique(pairs):
    obj={}
    for key,value in pairs:
        check(key not in obj,'Kayıtta yinelenen alan.')
        obj[key]=value
    return obj
def read_file(p):
    check(p.is_file() and p.stat().st_size<=3000000,'Dosya biçimi veya boyutu uygun değil.')
    return validate(json.loads(p.read_text('utf-8-sig'),object_pairs_hook=unique))
def validate(data):
    keys={'scope','current','gapsBeforeSegment','seconds','consistent','reached72h','columns','rows','version'}
    check(type(data) is dict and set(data) in [keys,keys|{'release'}],'Dosya biçimi farklı.')
    check('release' not in data or data['release']==RELEASE,'Farklı paket kimliği.')
    check(data['version']=='57.6.4' and data['columns']==['monotonicMs','epochMs'],'Farklı sürüm veya sütunlar.')
    check(data['scope']=='Yalnız görünür sekme. Ses, cihaz kimliği ve arka plan doğrulanmaz.','Ölçüm kapsamı farklı.')
    check(data['current'] is True and data['consistent'] is True,'Ölçüm güncel ve tutarlı değildi.')
    check(type(data['gapsBeforeSegment']) is int and data['gapsBeforeSegment']>=0,'Kesinti sayısı geçersiz.')
    rows=data['rows']
    check(type(rows) is list and 1<=len(rows)<=28001,'Örnek sayısı geçersiz.')
    largest=0
    for i,row in enumerate(rows):
        check(type(row) is list and len(row)==2 and all(type(n) in (int,float) and 0<=n<1e15 and math.isfinite(n) for n in row),'Saat değeri geçersiz.')
        if not i:continue
        m,w=row[0]-rows[i-1][0],row[1]-rows[i-1][1]
        check(0<m<=90000 and 0<w<=90000 and abs(m-w)<=5000,'Örnekte aralık veya saat hatası.')
        check(abs(row[0]-rows[0][0]-(row[1]-rows[0][1]))<=5000,'Birikimli saat farkı.')
        largest=max(largest,m,w)
    span=int(min(rows[-1][k]-rows[0][k] for k in (0,1))//1000)
    check(type(data['seconds']) is int and span==data['seconds'],'Süre toplamı ile örnekler uyuşmuyor.')
    passed=span>=259200 and len(rows)>=4321
    check(data['reached72h'] is passed,'Sonuç ve örnekler uyuşmuyor.')
    return dict(release=data.get('release',''),accepted=passed,seconds=span,samples=len(rows),max_gap_ms=largest)
def main():
    sys.stdout.reconfigure(encoding='utf8',errors='replace')
    try:
        check(len(sys.argv)==2,'Saturn-Sure-57.6.4 dosyasını seçin.')
        p=Path(sys.argv[1])
        check(p.stat().st_size<=3000000,'Dosya boyutu sınırı aşıldı.')
        r=read_file(p)
        print('Paket kimliği',r['release'][:12] if r['release'] else 'eski kayıt, eşleşme yapılamaz')
        print('Görünür süre',r['seconds'],'sn · örnek',r['samples'],'· en uzun aralık',round(r['max_gap_ms']/1000,1),'sn')
        print('Bu kayıt tek başına fiziksel iPhone, kesintisiz mikrofon veya arka plan çalışmasını doğrulamaz.')
        if not r['accepted']:raise ValueError('Süre veya örnek yetersiz.')
        print('Sekme kaydı 72 saatlik ölçüm koşullarını karşılıyor.')
    except (ValueError,OSError,TypeError,RecursionError) as e:sys.exit('Doğrulanamadı. '+str(e))
if __name__=='__main__':main()
