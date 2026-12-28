import json,sys,unittest,tempfile
from datetime import datetime,timezone,timedelta
from pathlib import Path
from urllib.request import urlopen
from urllib.error import HTTPError
sys.path.insert(0,str(Path(__file__).resolve().parent))
import monitor as m
import kur
class Control(unittest.TestCase):
    def setUp(self):
        t=tempfile.TemporaryDirectory()
        self.addCleanup(t.cleanup)
        self.dir=Path(t.name)
    def test_candidate(self):
        self.assertEqual(len(m.verify()),206)
    def test_offline(self):
        with m.fixture() as (url,pc):
            self.assertEqual(pc.VERSION,'9.8.2')
            with urlopen(url,timeout=3) as h:self.assertEqual(h.read(),m.verify()['index.html'])
            with self.assertRaises(HTTPError):urlopen(url+'pc/jarvis_pc.py',timeout=3)
            self.assertIn('RAM',pc.tool('sistem_ozet',[],False)['data'])
    def test_clock(self):
        z=(0,0,0)
        self.assertEqual(m.measure(z,z,(60,60,60)),(60,60))
        for row in [(105,105,105),(60,70,60),(60,60,30),(-1,0,0)]:
            with self.assertRaises(ValueError):m.measure(z,z,row)
    def test_lock(self):
        with m.exclusive(self.dir):
            with self.assertRaises(OSError):
                with m.exclusive(self.dir):pass
        with m.exclusive(self.dir):pass
    def test_unclean(self):
        file=self.dir/'webkit-0.jsonl'
        m.write_line(file,dict(event='START'))
        with file.open('ab') as f:f.write(b'{"broken"')
        self.assertIsNone(m.recover(self.dir,'webkit'))
        self.assertEqual(m.latest(self.dir/'events.jsonl')['event'],'BREAK')
    def test_simulated_log_validation(self):
        # Isolated parser fixtures only. Never copied into the evidence directory.
        path=self.dir/'unit.only'
        for k,h in m.RUNS.items():
            t=datetime(2000,1,1,tzinfo=timezone.utc)
            def row(s,**v):return dict(v,sha=m.SHA,utc=(t+timedelta(seconds=s)).isoformat())
            records=[row(0,event='START',trial=False,lane=k,goal=h*3600,origin=123)]
            records.extend(row(i*60,event='SAMPLE',seq=i,elapsed=i*60,gap=60 if i else 0,cost=1,origin=123) for i in range(h*60+1))
            records.append(row(h*3600,event='PASS',samples=h*60+1,seconds=h*3600))
            def save():path.write_text('\n'.join(map(json.dumps,records)),'utf8')
            save()
            self.assertEqual(m.audit(path,k)['samples'],h*60+1)
            for i,key,value in [(0,'trial',True),(-1,'event','TRIAL_OK'),(5,'sha','x'),(6,'gap',105),
                                (7,'seq',0),(8,'origin',456),(-1,'samples',2),(10,'elapsed',0),(12,'event','START')]:
                prior=records[i][key]
                records[i][key]=value
                save()
                with self.assertRaises(ValueError):m.audit(path,k)
                records[i][key]=prior
    def test_stage(self):
        kur.APP=self.dir/'app'
        kur.MON=kur.APP/'pc'/'denetim571'/'monitor.py'
        kur.stage()
        kur.stage()
        kur.MON.write_text('tamper')
        with self.assertRaises(RuntimeError):kur.stage()
if __name__=='__main__':unittest.main(verbosity=2)
