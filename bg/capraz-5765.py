"""Sadece bellekte üretilen test girdileri. Gerçek zaman ölçümü yapılmaz."""
import sys,json,subprocess,io
from datetime import datetime,timezone
from pathlib import Path
from contextlib import redirect_stdout
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root/'pc/alan5764'))
import izle,sure_kontrol as sk
n=0
def expect(f,expected):
    global n
    try:result=f()
    except ValueError:result='rejected'
    assert result==expected,(result,expected)
    n+=1
data=json.loads(subprocess.check_output(['node',str(root/'bg/sekme-sure-5764.cjs'),'--test-json']))
assert data['release']==sk.RELEASE==izle.RELEASE
for sec in (0,86370,86400,259170,259200):
    d=dict(data,rows=data['rows'][:sec//30+1],seconds=sec,reached24h=sec>=86400,reached72h=sec>=259200)
    expect(lambda:sk.validate(d)['accepted24'],sec>=86400)
    expect(lambda:sk.validate(d)['accepted'],sec>=259200)
for bad in [dict(release='other'),dict(version='57.6.4'),dict(reached24h=False),dict(reached72h=False),dict(current=False),dict(rows=data['rows'][:20]+data['rows'][28:])]:
    expect(lambda:sk.validate(dict(data,**bad)),'rejected')
class Stream:
    def __init__(self,end,change=None,finished=False):
        self.end,self.change,self.finished=end,change,finished
    def open(self,**kw):
        b=io.StringIO()
        def emit(t,event,**fields):
            r=dict(sha=izle.SHA,release=izle.RELEASE,digest=izle.DIGEST,chat_digest=izle.CHAT,session='1'*32,event=event,utc=datetime.fromtimestamp(t,timezone.utc).isoformat(),**fields)
            if event=='SAMPLE' and fields['n']==2 and self.change:self.change(r)
            b.write(json.dumps(r)+'\n')
        emit(0,'BEGIN',trial=False,os='Windows',models=False,clocks=[0]*3)
        for i in range(self.end+1):
            t=i*60
            emit(t,'SAMPLE',n=i,clocks=[t]*3,seconds=t,chat_turns=3,samples=i+1,gaps=0,counts={'ok':3,'sorun':0,'bekliyor':0,'atla':0},review={'models':0,'state':'yeni ölçüm bekleniyor'},resources={'ram_percent':20,'cpu_percent':20,'disk_percent':20})
        if self.finished:emit(t,'END',n=self.end+1)
        b.seek(0)
        return b
class Interrupted(Stream):
    def open(self,**kw):
        f=super().open(**kw)
        row=json.loads(f.getvalue().splitlines()[-1])
        end={k:row[k] for k in ('sha','release','session','digest','chat_digest','utc')}
        end.update(event='INTERRUPTED',n=self.end+1,reason='KeyboardInterrupt')
        f.seek(0,2);f.write(json.dumps(end)+chr(10));f.seek(0)
        return f
with redirect_stdout(io.StringIO()):
    for minute in [1439,1440,1500,4320]:
        interrupted=izle.check(Interrupted(minute),partial=True)
        expect(lambda:interrupted['accepted24'],minute>=1440)
        expect(lambda:interrupted['complete'],False)
        expect(lambda:interrupted['interrupted'],True)

    for minute in [1439,1440,4319,4320]:
        result=izle.check(Stream(minute,finished=minute==4320),partial=True)
        expect(lambda:result['accepted24'],minute>=1440)
        expect(lambda:result['complete'],minute>=4320)
    expect(lambda:izle.check(Stream(4320),partial=True)['complete'],False)
    expect(lambda:izle.check(Stream(1440,finished=True)),'rejected')
    for change in [lambda r:r.update(session='2'*32),lambda r:r.update(gaps=1),lambda r:r.update(n=6),lambda r:r.update(release='eski'),lambda r:r.pop('resources'),lambda r:r['resources'].update(ram_percent=96),lambda r:r.update(error='kesinti'),lambda r:r.update(clocks=[340]*3)]:
        expect(lambda:izle.check(Stream(4,change),partial=True),'rejected')
print('PASS',n,'çapraz denetim · sentetik süre, gerçek cihaz kanıtı değildir')
