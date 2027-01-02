"""Satürn 58.0.21 görünür sekme ölçümü. Salt okuma, yalnız yerel dosya."""
from pathlib import Path
import json, math, sys, time
def check(ok,message):
    if not ok:raise ValueError(message)
RELEASE='f7dff5db1865c06bec32b114ddca11f9f81a6bfd589256fab3dae44edaf1a5d3'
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
    keys={'scope','current','gapsBeforeSegment','seconds','consistent','reached24h','reached72h','columns','rows','version'}
    check(type(data) is dict and set(data)==keys|{'release'},'Dosya biçimi farklı.')
    check(data['release']==RELEASE,'Farklı paket kimliği.')
    check(data['version']=='58.0.21' and data['columns']==['monotonicMs','epochMs'],'Farklı sürüm veya sütunlar.')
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
        # Tarayıcı en erken 10 saniyede bir ara nokta ekler. Son satır indirme anında daha yakın olabilir.
        check(i==len(rows)-1 or m>=10000,'Ara örnekler dışa aktarma düzeniyle uyuşmuyor.')
        check(0<m<=90000 and 0<w<=90000 and abs(m-w)<=5000,'Örnekte aralık veya saat hatası.')
        check(abs(row[0]-rows[0][0]-(row[1]-rows[0][1]))<=5000,'Birikimli saat farkı.')
        largest=max(largest,m,w)
    check(rows[-1][1] <= (time.time()+90)*1000,'Sekme kaydı gelecekte bitiyor. Cihaz saatlerini denetleyin.')
    span=int(min(rows[-1][k]-rows[0][k] for k in (0,1))//1000)
    check(type(data['seconds']) is int and span==data['seconds'],'Süre toplamı ile örnekler uyuşmuyor.')
    day=span>=86400 and len(rows)>=1441
    check(data['reached24h'] is day,'24 saat sonucu ve örnekler uyuşmuyor.')
    passed=span>=259200 and len(rows)>=4321
    check(data['reached72h'] is passed,'Sonuç ve örnekler uyuşmuyor.')
    return dict(start_ms=rows[0][1],end_ms=rows[-1][1],release=data.get('release',''),accepted24=day,accepted=passed,seconds=span,samples=len(rows),max_gap_ms=largest)
def main():
    sys.stdout.reconfigure(encoding='utf8',errors='replace')
    try:
        check(len(sys.argv)==2,'Saturn-Sure-58.0.21 dosyasını seçin.')
        p=Path(sys.argv[1])
        check(p.stat().st_size<=3000000,'Dosya boyutu sınırı aşıldı.')
        r=read_file(p)
        print('Paket kimliği',r['release'][:12] if r['release'] else 'eski kayıt, eşleşme yapılamaz')
        print('Görünür süre',r['seconds'],'sn · örnek',r['samples'],'· en uzun aralık',round(r['max_gap_ms']/1000,1),'sn')
        print('Bu kayıt tek başına fiziksel iPhone, kesintisiz mikrofon veya arka plan çalışmasını doğrulamaz.')
        print('24 saat', 'tamamlandı' if r['accepted24'] else 'bekliyor')
        if not r['accepted']:
            print('72 saat henüz tamamlanmadı.')
            sys.exit(1)
        print('Sekme kaydı 72 saatlik ölçüm koşullarını karşılıyor.')
    except (ValueError,OSError,TypeError,RecursionError) as e:sys.exit('Doğrulanamadı. '+str(e))
if __name__=='__main__':main()
