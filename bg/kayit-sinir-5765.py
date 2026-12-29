"""Sentetik doğrulayıcı sınamaları. Gerçek sonuç klasörlerine kayıt yazmaz."""
from pathlib import Path
import sys,io,json,time,subprocess
from datetime import datetime,timezone
from contextlib import redirect_stdout
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'pc/alan5764'))
import izle,sure_kontrol as tab
seq=json.loads(subprocess.check_output(['node',str(root/'bg/sekme-sure-5764.cjs'),'--test-json']))
def shift(d,n):
    return dict(d,rows=[[m,w+n] for m,w in d['rows']])
def dense(d):
    # Dışa aktarıcının ara kayıt aralığı yazılırken son satır daha yakın olabilir.
    first=d['rows'][0]
    return dict(d,rows=[first,[first[0]+1,first[1]+1],*d['rows'][1:]])
def last(d):
    return dict(d,rows=[*d['rows'],[t+1 for t in d['rows'][-1]]])
class Stream:
    def __init__(self,mode='',minutes=4320,ended=True):
        self.mode=mode;self.minutes=minutes;self.ended=ended
    def open(self,**kwargs):
        f=io.StringIO()
        def write(name,t,**meta):
            row=dict(event=name,sha=izle.SHA,release=izle.RELEASE,digest=izle.DIGEST,chat_digest=izle.CHAT,session='a'*32,utc=datetime.fromtimestamp(t,timezone.utc).isoformat(),**meta)
            if name=='SAMPLE' and row['n']==2:
                if self.mode=='ek deneme':row['trial']=True
                if self.mode=='ikinci işletim sistemi':row['os']='Linux'
                if self.mode=='gizli model':row['models']=True
                if self.mode=='ek görüş':row['review']['state2']='başarısız'
                if self.mode=='hata alanı':row['error']=False
            if name=='END' and self.mode=='bitiş satırında kesinti':row['reason']='KeyboardInterrupt'
            f.write(json.dumps(row,ensure_ascii=False)+'\n')
        start=round(time.time())+3600 if self.mode=='gelecek tarih' else 1700000000
        write('BEGIN',start,trial=False,os='Windows',models=False,clocks=[0,start,0])
        for i in range(self.minutes+1):
            t=i*60
            write('SAMPLE',start+t,n=i,chat_turns=3,clocks=[t,start+t,t],seconds=t,samples=i+1,gaps=0,counts=dict(ok=3,sorun=0,atla=0,bekliyor=0),resources=dict(cpu_percent=42,disk_percent=66,ram_percent=33),review=dict(state='yeni ölçüm bekleniyor',models=0))
        if self.ended:write('END',start+t,n=self.minutes+1)
        f.seek(0);return f
failed=[]
def expect(label,fn,ok):
    try:
        with redirect_stdout(io.StringIO()):result=fn()
    except ValueError:result=False
    if result!=ok:failed.append(label)
    print('PASS' if result==ok else 'FAIL',label)
expect('normal sekme',lambda:tab.validate(seq)['accepted'],True)
expect('tek kısa son aralık',lambda:tab.validate(last(seq))['accepted'],True)
expect('sekmede erken ara örnek',lambda:tab.validate(dense(seq))['accepted'],False)
expect('sekmede gelecek tarih',lambda:tab.validate(shift(seq,int(time.time()*1000)))['accepted'],False)
expect('normal 72 saat',lambda:izle.check(Stream())['complete'],True)
expect('72 saat ama bitiş yok',lambda:izle.check(Stream(ended=False),partial=True)['complete'],False)
expect('24 saatlik sürenin tek başına 72 olmaması',lambda:izle.check(Stream(minutes=1440,ended=False),partial=True)['complete'],False)
for mode in ['ek deneme','ikinci işletim sistemi','gizli model','ek görüş','hata alanı','bitiş satırında kesinti','gelecek tarih']:
    expect(mode,lambda:izle.check(Stream(mode))['complete'],False)
if failed:sys.exit('Hatalı sonuç sayısı '+str(len(failed)))

# Aynı dosya okuma işlevlerini bellekte üretilen girdilerle kullan.
import karsilastir as compare
from types import SimpleNamespace
class Sample:
    def __init__(self,ext,value):self.suffix,self.value=ext,value
    def is_file(self):return True
    def stat(self):return SimpleNamespace(st_size=len(self.value.encode()))
    def open(self,**kw):return io.StringIO(self.value)
    def read_text(self,*a,**k):return self.value
def testpair(win,data,expected,completed):
    files=[]
    if win is not None:files.append(Sample('.jsonl',win))
    if data is not None:files.append(Sample('.json',json.dumps(data)))
    records={'old':1}
    with redirect_stdout(io.StringIO()):
        reports,match,passed=compare.compare(files,records)
    assert len(reports)==2 and passed is completed and 'old' not in records
    overlap=compare.overlap_seconds(records)
    assert overlap==expected and match is (expected is not None),(overlap,expected)
base=Stream().open().read()
same=shift(seq,1700000000000-seq['rows'][0][1])
testpair(base,same,259200,True)
testpair(base,shift(same,3600000),255600,True)
testpair(base,shift(same,259200000),0,True)
testpair(base,shift(same,400000000),0,True)
testpair(base,dict(same,release='önceki'),None,False)
testpair(base,None,None,False)
testpair(None,same,None,False)
testpair(Stream(minutes=1440,ended=False).open().read(),same,86400,False)
testpair(Stream(ended=False).open().read(),same,259200,False)
print('PASS 9 karşılaştırma · ayrı dönemler, kesişim, eksik dosya, sürüm ve bitiş kaydı')
