"""Sadece yerel 72 saatlik yardımcı doğrulaması. Tarayıcı, kurulum, dış hesap ve cihaz izni gerektirmez."""
from datetime import datetime,timezone
from pathlib import Path
from contextlib import contextmanager
import argparse, ctypes, hashlib, importlib.util, json, os, platform, shutil, sys, tempfile, threading, time, uuid
ROOT=Path(__file__).resolve().parent
SHA='95b861aa1b1881904dabf26fff27d5342c4de11c'
DIGEST='076b7ac8c728e5ca6c9b4bd650533e73d2f581b31ef5f1af9962d1bf1098c9ea'
GOAL=72*3600
PERIOD=60
def require(ok,label):
    if not ok:raise ValueError(label)

def clocks():
    awake=time.monotonic()
    if os.name=='nt':
        v=ctypes.c_ulonglong()
        if not ctypes.windll.kernel32.QueryUnbiasedInterruptTime(ctypes.byref(v)):
            raise OSError('Windows sayacı okunamadı')
        awake=v.value/10000000
    return time.monotonic(),time.time(),awake

def elapsed(first,last,current):
    for item in (first,last,current):
        require(len(item)==3 and all(type(x) in (float,int) and 0<=x<10**12 for x in item),'geçersiz saat')
    delta=[n-o for n,o in zip(current,last)]
    times=[n-o for n,o in zip(current,first)]
    require(0<=min(delta)<=max(delta)<90,'örnek aralığı')
    require(max(delta)-min(delta)<2 and max(times)-min(times)<5,'uyku veya saat değişimi')
    return min(times)

def verify_code():
    b=(ROOT/'yardimci.dat').read_bytes()
    require(hashlib.sha256(b).hexdigest()==DIGEST,'yardımcı değişmiş')
    return b

@contextmanager
def isolated():
    with tempfile.TemporaryDirectory(prefix='saturn-check-') as d:
        path=Path(d)/'yardimci.py'
        path.write_bytes(verify_code())
        spec=importlib.util.spec_from_file_location('saturn_check',path)
        helper=importlib.util.module_from_spec(spec)
        spec.loader.exec_module(helper)
        helper.WORK=d
        require(helper.VERSION=='9.8.5','sürüm')
        yield helper

def metrics(h):
    mem,total,used=h.mem_info()
    cpu=h.cpu_load()
    disk=shutil.disk_usage(ROOT)
    require(total>0 and 0<=used<=total and disk.total>0 and cpu>=0,'ölçüm alınamadı')
    values=[int(mem),cpu,round(100*disk.used/disk.total,2)]
    states=[dict(durum='sorun' if x>=y else 'ok') for x,y in zip(values,(92,95,95))]
    return states

def check(path,trial=False,partial=False):
    start=prev=None
    count=0
    done=False
    reviews=0
    problems=0
    maxgap=0
    last_review=None
    with path.open(encoding='utf8') as f:
        for line in f:
            r=json.loads(line)
            require(not done and r['sha']==SHA and r['digest']==DIGEST,'farklı sürüm veya fazla kayıt')
            if start is None:
                require(r['event']=='BEGIN' and r['trial'] is trial,'başlık')
                if not trial:require(r['os']=='Windows','Windows gerekli')
                sid=r['session']
                start=prev=r['clocks']
                continue
            require(r['session']==sid,'oturum değişti')
            if r['event']=='SAMPLE':
                require(r['n']==count,'eksik örnek')
                sec=elapsed(start,prev,r['clocks'])
                maxgap=max(maxgap,max(x-y for x,y in zip(r['clocks'],prev)))
                if count:require(min(x-y for x,y in zip(r['clocks'],prev))>0,'tekrarlanan saat')
                require(abs(sec-r['seconds'])<0.01 and (count or sec<10),'süre')
                require(r['samples']==count+1 and r['gaps']==0,'nöbetçi kesintisi')
                require(set(r['counts'])=={'ok','sorun','atla','bekliyor'},'sayaç grupları')
                require(sum(r['counts'].values())==3 and all(type(n) is int and n>=0 for n in r['counts'].values()),'kontrol sayısı')
                if r['counts']['sorun']:problems+=1
                if r['review']['state']=='eşleşti' and r['review']['models']>=2:reviews+=1
                last_review=r['review']['state']
                count+=1
                prev=r['clocks']
            else:
                require(count>0 and r['event']==('TRIAL_OK' if trial else 'END') and r['n']==count,'tamamlanmadı')
                require(sec>=(3 if trial else GOAL) and count>=(4 if trial else GOAL//PERIOD+1),'süre kısa')
                done=True
    require(count>0 and (partial or done),'bitiş kaydı yok')
    if partial and not done:
        age=time.time()-prev[1]
        print('TAMAMLANMADI · Son örnek',round(age),'saniye önce ·', 'son kayıt güncel' if 0<=age<90 else 'son kayıt eski veya cihaz saati farklı')
    return {'complete':done,'samples_with_resource_alert':problems,'max_gap_seconds':round(maxgap,2),'last_review':last_review,'trial':trial,'session':sid,'sha':SHA,'seconds':int(sec),'samples':count,'samples_with_agreement':reviews,'scope':'Yardımcı ve üç kaynak ölçümü. Fiziksel donanım kimliğini veya ses işlevini kanıtlamaz.'}

def run(trial,models):
    require(trial or os.name=='nt','Bu ölçüm Windows gerektirir.')
    folder=ROOT/'sonuclar'
    folder.mkdir(exist_ok=True)
    sid=uuid.uuid4().hex
    log=folder/(('prova-' if trial else 'olcum-')+sid+'.jsonl')
    period,goal=(1,3) if trial else (PERIOD,GOAL)
    with isolated() as h, log.open('x',encoding='utf8') as stream:
        def write(event,**fields):
            row=dict(event=event,sha=SHA,digest=DIGEST,session=sid,utc=datetime.now(timezone.utc).isoformat(),**fields)
            stream.write(json.dumps(row,ensure_ascii=False)+'\n')
            stream.flush()
            os.fsync(stream.fileno())
        obs=h.Observer()
        start=last=clocks()
        write('BEGIN',trial=trial,os=platform.system(),clocks=start,models=models)
        n=0
        worker=None
        try:
            while True:
                states=metrics(h)
                now=clocks()
                secs=elapsed(start,last,now)
                obs.sample(now[0],now[1],states)
                if models and (not worker or not worker.is_alive()) and now[0]>=obs.due:
                    worker=threading.Thread(target=obs.review,args=(now[0],),daemon=True)
                    worker.start()
                info=obs.report(now[0])
                require(info['fresh'] and info['gaps']==0,'kesintili örnek')
                write('SAMPLE',n=n,clocks=now,seconds=secs,**{k:info[k] for k in ('samples','gaps','counts','review')})
                print(f'{n+1}. örnek · {int(secs)} sn · {info["counts"]} ·',info["review"] if models else 'yerel model kapalı',flush=True)
                n+=1
                if secs>=goal and n>=goal//period+1:break
                last=now
                if n%60==0:verify_code()
                time.sleep(max(.05,start[0]+n*period-time.monotonic()))
            verify_code()
            write('TRIAL_OK' if trial else 'END',n=n)
        except (Exception,KeyboardInterrupt) as exc:
            write('INTERRUPTED',n=n,reason=type(exc).__name__)
            raise
    result=check(log,trial)
    log.with_suffix('.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),'utf8')
    print('PROVA GEÇTİ' if trial else '72 SAATLİK SÜRE TAMAMLANDI',log.name)
    print('Kaynak uyarısı bulunan örnek',result['samples_with_resource_alert'],'· son model kontrolü',result['last_review'])
    return log

if __name__=='__main__':
    sys.stdout.reconfigure(encoding='utf-8',errors='replace')
    a=argparse.ArgumentParser()
    g=a.add_mutually_exclusive_group(required=True)
    g.add_argument('--prova',action='store_true')
    g.add_argument('--izle',action='store_true')
    g.add_argument('--denetle',type=Path)
    g.add_argument('--durum',action='store_true')
    a.add_argument('--model',action='store_true')
    args=a.parse_args()
    try:
        if args.durum:
            files=list((ROOT/'sonuclar').glob('olcum-*.jsonl'))
            require(files,'Bu klasörde gerçek ölçüm kaydı bulunamadı.')
            path=max(files,key=lambda f:f.stat().st_mtime_ns)
            x=check(path,partial=True)
            print(path.name,'·',round(x['seconds']/3600,3),'saat ·',x['samples'],'örnek')
            print('En uzun aralık',x['max_gap_seconds'],'sn · kaynak uyarılı örnek',x['samples_with_resource_alert'])
            print('Son model kontrolü',x['last_review'])
            if x['complete']:print('72 SAATLİK SÜRE TAMAMLANDI')
        elif args.denetle:print(check(args.denetle))
        else:run(args.prova,args.model)
    except KeyboardInterrupt:sys.exit('Ölçüm durdu. Bu oturum tamamlanmış sayılmayacak.')
    except (ValueError,KeyError,OSError,TypeError) as e:sys.exit('Ölçüm geçersiz veya kesildi. '+str(e))
