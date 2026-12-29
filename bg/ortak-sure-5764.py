"""Yerel ve geçici örnekler. Bu test gerçek süre veya cihaz kaydı vermez."""
from pathlib import Path
import json,subprocess,tempfile,sys,contextlib,io
from datetime import datetime,timezone
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'pc/alan5764'))
import izle as iz, karsilastir as cmp, sure_kontrol as sk
def demo():
 t=1769904000
 def row(event,i,**extra):
    s=i*60
    return dict(utc=datetime.fromtimestamp(t+s,timezone.utc).isoformat(),event=event,session='0'*32,sha=iz.SHA,digest=iz.DIGEST,chat_digest=iz.CHAT,release=iz.RELEASE,**extra)
 def tick(i):return [100+i*60,t+i*60,70+i*60]
 yield row('BEGIN',0,trial=False,models=False,os='Windows',clocks=tick(0))
 for i in range(4321):
    yield row('SAMPLE',i,n=i,seconds=i*60,clocks=tick(i),samples=i+1,chat_turns=3,gaps=0,counts={'ok':3,'sorun':0,'atla':0,'bekliyor':0},review=dict(state='yeni ölçüm bekleniyor',models=0))
 yield row('END',4320,n=4321)
with tempfile.TemporaryDirectory() as d:
 f=Path(d)/'synthetic.jsonl';g=Path(d)/'synthetic.json'
 data=json.loads(subprocess.check_output(['node',str(Path(__file__).with_name('sekme-sure-5764.cjs')),'--test-json']))
 assert data['release']==sk.RELEASE==iz.RELEASE and len(iz.RELEASE)==64
 answer=json.dumps(data)
 g.write_text(answer,'utf8')
 lines=[json.dumps(r)+'\n' for r in demo()]
 def write(lines):f.write_text(''.join(lines),'utf8')
 def inspect():
    with contextlib.redirect_stdout(io.StringIO()):return cmp.compare([f,g])
 write(lines)
 assert inspect()[1:]==(True,True)
 assert cmp.compare([g])[1:]==(False,False)
 def invalid():assert not inspect()[2]
 tests=0
 for key,value in [('current',False),('consistent',False),('gapsBeforeSegment',True),('version','57.6.0'),('release','b'*64),('release',None),('seconds',259199),('reached72h',False)]:
    g.write_text(json.dumps({**data,key:value}),'utf8');invalid();tests+=1
 for key in ['seconds','version','release']:
    g.write_text('{"'+key+'":null,'+answer[1:],'utf8');invalid();tests+=1
 for k in [0,1]:
    x=json.loads(answer);x['rows'][305][k]+=10000;g.write_text(json.dumps(x),'utf8');invalid();tests+=1
 x=json.loads(answer);x.pop('release');g.write_text(json.dumps(x),'utf8')
 assert sk.read_file(g)['accepted'] and inspect()[1:]==(False,False)
 g.write_text(answer,'utf8')
 for index,patch in [(0,dict(os='Linux')),(0,dict(trial=True)),(0,dict(error='başlamadı')),(200,dict(session='f'*32)),(99,dict(gaps=1)),(300,dict(chat_turns=0)),(1,dict(release=None)),(700,dict(release='0'*64)),(0,dict(release='a'*64)),(-1,dict(release='0'*64)),(3,dict(ok=False)),(24,dict(digest='0'*64)),(44,dict(chat_digest='1'*64)),(-1,dict(error='kesildi')),(-1,dict(event='INTERRUPTED')),(-1,dict(n=4319))]:
    r=lines.copy();r[index]=json.dumps({**json.loads(r[index]),**patch})+'\n';write(r);invalid();tests+=1
 for i in [0,1,100,4321,len(lines)-1]:
    write(lines[:i]+lines[i+1:]);invalid();tests+=1
 r=lines.copy();r[15]=r[15].replace('{"utc"','{"sha":"invalid","utc"');write(r);invalid();tests+=1
 r=lines.copy();r[666]=r[666].replace('"release": "'+iz.RELEASE+'", ','');assert r[666]!=lines[666];write(r);invalid();tests+=1
 write([k.replace('"release": "'+iz.RELEASE+'", ','') for k in lines])
 assert iz.check(f)['complete'] and inspect()[1:]==(False,False)
 print('BIRLIK',tests,'hatalı durum reddedildi, iki eski biçim yalnız süre için, geçerli eşleşme geçti. Yalnız sentetik.')
