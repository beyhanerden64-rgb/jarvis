"""Dört yapay prova örneği. Üretim dosyası ve zamanlayıcısına dokunmaz."""
import datetime,zipfile,runpy,tempfile,json,sys
from pathlib import Path as P
def test(archive):
 with tempfile.TemporaryDirectory() as d:
    z=zipfile.ZipFile(archive)
    z.extractall(d)
    m=runpy.run_path(d+'/izle.py')
    p=P(d)/'sentetik-prova.jsonl'
    # Deneme sayacı ile dört örnek. Üretim zamanlayıcısı ve oturum dosyaları değişmez.
    def one(change):
        clock0=1700000000
        def rec(event,n,**kw):
            return dict(event=event,n=n,utc=datetime.datetime.fromtimestamp(clock0+n,datetime.timezone.utc).isoformat(),sha=m['SHA'],digest=m['DIGEST'],chat_digest=m['CHAT'],session='b'*32,**kw)
        rows=[rec('BEGIN',0,clocks=[100,clock0,50],models=False,trial=True,os='Linux')]
        for n in range(4):
            rows.append(rec('SAMPLE',n,chat_turns=3,seconds=n,clocks=[100+n,clock0+n,50+n],samples=n+1,gaps=0,counts=dict(ok=3,sorun=0,atla=0,bekliyor=0),review=dict(state='yeni ölçüm bekleniyor',models=0)))
        rows.append(rec('TRIAL_OK',4))
        change(rows)
        if change==duplicate:
            try:m['unambiguous']([('ok',3),('ok',3)])
            except ValueError:return False
            return True
        p.write_text(''.join(json.dumps(x,ensure_ascii=False)+'\n' for x in rows))
        try:r=m['check'](p,trial=True)
        except ValueError:return False
        assert r['trial'] and r['samples']==4 and r['chat_turns']==12
        if rows[3]['counts']['sorun']:assert r['samples_with_resource_alert']==1
        return r['complete']
    def duplicate(rows):pass
    tests={'duplicate':duplicate,'normal':lambda s:None,'skipped':lambda s:s[3]['counts'].update(ok=2,atla=1),'waiting':lambda s:s[2]['counts'].update(ok=0,bekliyor=3),'alarm':lambda s:s[2]['counts'].update(ok=2,sorun=1),'clock':lambda s:s[3].update(utc=s[0]['utc']),'noUTC':lambda s:s[2].pop('utc'),'counter':lambda s:s[2].update(n=True),'sample':lambda s:s[1].update(samples=True),'falseReview':lambda s:s[2]['review'].update(state='eşleşti'),'badId':lambda s:s[3].update(session='a'*32),'noend':lambda s:s.pop(),'interrupt':lambda s:s[3].update(event='INTERRUPTED')}
    answers={k:one(ch) for k,ch in tests.items()}
    assert {k for k,v in answers.items() if v}=={'normal','alarm'},answers
    print('PASS',len(answers)-2,'geçersiz kayıt reddedildi ve 2 deneme doğrulandı')
    return answers
if __name__=='__main__':test(sys.argv[1])
