import tempfile, unittest, json
from pathlib import Path
from takip import scan,connect,report,SOURCES
class Test(unittest.TestCase):
    def test_repair(self):
        with tempfile.TemporaryDirectory() as tmp:
            db=connect(Path(tmp)/'db')
            with db:db.execute('INSERT INTO batch VALUES(?,?,?,?)',('ses',SOURCES[0],1798500000,'{'))
            def read(src,key,day):
                return [('10.9999/ref','Speech recognition study',str(day),''),
                        ('10.9999/bad/..','Speech recognition study',str(day),'')]
            x=scan(db,'ses',read,lambda:1798500090)
            self.assertEqual(len(x['rows']),1)
            self.assertEqual(len(x['sources']),2)
            db.close()
    def test_watch(self):
        from takip import cycle
        with tempfile.TemporaryDirectory() as tmp:
            base=Path(tmp)
            db=connect(base/'db')
            clock=[1798500000]
            calls=[]
            def read(src,key,day):
                calls.append((src,key))
                if key=='speech recognition' and src==SOURCES[1] and len(calls)>4:raise OSError()
                return [('10.1000/test',key+' study',str(day),'')]
            retry={}
            def tick():return cycle(db,['ses','zeka','ses'],base,retry,read,lambda:clock[0])
            self.assertEqual(tick(),(False,3600))
            saved=(base/'ses.son-tam.json').read_bytes()
            clock[0]+=3600
            self.assertEqual(tick(),(True,300))
            self.assertEqual(tick(),(True,300))
            self.assertEqual(len(calls),8)
            clock[0]+=300
            self.assertEqual(tick(),(True,900))
            self.assertEqual(len(calls),9)
            self.assertEqual(saved,(base/'ses.son-tam.json').read_bytes())
            db.close()
    def test_restart(self):
        t=[1798500000]
        calls=[]
        def read(src,key,day):
            calls.append(src)
            if len(calls)==2: raise OSError('offline')
            return [('10.9999/ref','Gait rehabilitation study '+src,str(day),'Gait study'),
                    ('10.9999/new','Gait study','2099-01-01',''),('10.9999/old','Gait study','2000-01-01',''),
                    ('https://test.invalid','Gait study',str(day),''),('10.9999/wrong','Different subject',str(day),'')]
        with tempfile.TemporaryDirectory() as tmp:
            db=Path(tmp)/'db'
            def go():
                con=connect(db)
                try:return scan(con,'yuruyus',read,lambda:t[0])
                finally:con.close()
            x=go()
            self.assertEqual(x['status'],'eksik')
            self.assertEqual(len(x['rows']),1)
            y=go()
            self.assertEqual(calls,[SOURCES[0],SOURCES[1],SOURCES[1]])
            self.assertEqual(y['status'],'ilk')
            self.assertEqual(y['rows'][0]['conflicts'],['title'])
            self.assertEqual(go()['status'],'aynı')
            self.assertEqual(len(calls),3)
            t[0]+=86400
            z=go()
            self.assertEqual(z['status'],'değişti')
            self.assertEqual(len(calls),5)
            path=db.with_suffix('.json')
            report(path,z)
            self.assertEqual(json.loads(path.read_text(encoding='utf8')),z)
if __name__=='__main__': unittest.main()
