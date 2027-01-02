"""Sadece yerel 72 saatlik yardımcı doğrulaması. Tarayıcı, kurulum, dış hesap ve cihaz izni gerektirmez."""
from datetime import datetime,timezone
from pathlib import Path
from contextlib import contextmanager
import argparse, ctypes, hashlib, importlib.util, json, os, platform, shutil, sys, tempfile, threading, time, uuid
ROOT=Path(__file__).resolve().parent
SHA='024ed621c0a3e59c2040a7dc0da230ac8650ca70924ea14a81f610afe8bbba16'
DIGEST='076b7ac8c728e5ca6c9b4bd650533e73d2f581b31ef5f1af9962d1bf1098c9ea'
CHAT='024ed621c0a3e59c2040a7dc0da230ac8650ca70924ea14a81f610afe8bbba16'
RELEASE='a511b66b36e538a8926d2b5314bd23e586695e199e7abce4ba1396ae441705a6'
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

def chat_probe(chat,n):
    # Üç yerel tur. İnternet, Ollama, mikrofon ve kayıtlı kullanıcı verisi yok.
    chat.clear()
    count=n%75+4
    expected=[str(count-2),str(count+5),str(count)]
    from_user=[f'Kutuda {count} kalem var, iki kalem alındı. Kaç kalem kaldı?',
               'Kutuya yedi kalem eklendi. Kaç kalem oldu?',
               'Beş kalem çıkarıldı. Kaç kalem kaldı?']
    for q,key in zip(from_user,expected):
        rows,proof=chat.respond(q)
        require(not rows and proof and proof[0]==key,'Sohbet doğrulanamadı')
    chat.clear()
    require(not chat.history and not chat.review_history,'Bağlam temizlenmedi')
    return len(expected)

def verify_code():
    require(hashlib.sha256((ROOT/'Saturn.pyz').read_bytes()).hexdigest()==CHAT,'Sohbet paketi değişmiş')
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

def cpu_counters(line):
    # Linux toplam CPU zamanı. guest ve guest_nice ilk iki alana zaten dahildir.
    fields=line.split()
    require(len(fields)>=9 and fields[0]=='cpu' and all(x.isdecimal() for x in fields[1:9]),'CPU sayaçları okunamadı')
    return tuple(map(int,fields[1:9]))

def cpu_percent(before,after):
    delta=[b-a for a,b in zip(before,after)]
    total=sum(delta)
    require(len(delta)==8 and min(delta)>=0 and total>0,'CPU ölçüm aralığı geçersiz')
    idle=delta[3]+delta[4]
    return 100*(total-idle)/total

def trial_cpu():
    def read():
        with open('/proc/stat',encoding='ascii') as f:
            return cpu_counters(f.readline())
    first=read()
    time.sleep(0.25)
    return cpu_percent(first,read())

def metrics(h):
    mem,total,used=h.mem_info()
    # Linux yalnız prova içindir. Yük ortalaması bir kullanım yüzdesi değildir.
    cpu=trial_cpu() if sys.platform.startswith('linux') else h.cpu_load()
    require(type(cpu) in (float,int) and 0<=cpu<=100,'CPU değeri geçersiz')
    disk=shutil.disk_usage(ROOT)
    require(total>0 and 0<=used<=total and disk.total>0 and cpu>=0,'ölçüm alınamadı')
    values=[int(mem),cpu,round(100*disk.used/disk.total,2)]
    states=[dict(durum='sorun' if x>=y else 'ok') for x,y in zip(values,(92,95,95))]
    return states,dict(ram_percent=values[0],cpu_percent=values[1],disk_percent=values[2])

def unambiguous(items):
    data={}
    for k,v in items:
        require(k not in data,'Yinelenen kayıt alanı')
        data[k]=v
    return data

def event_clock(r,previous):
    # Örneğin ISO zamanı ve Unix saati aynı yazıma aittir. Süre hesabını değiştirmez.
    stamp=r.get('utc')
    require(type(stamp) is str and stamp.endswith('+00:00'),'UTC saati eksik')
    now=datetime.fromisoformat(stamp).timestamp()
    require(previous is None or now>=previous,'UTC sırası')
    if r.get('event') in ('BEGIN','SAMPLE'):
        c=r.get('clocks')
        require(type(c) is list and len(c)==3 and all(type(x) in (int,float) and 0<=x<10**12 for x in c),'Saat biçimi')
        require(-0.05<=now-c[1]<2,'Örnek ve kayıt saati tutarsız')
    else:
        require(previous is not None and (r.get('event')=='INTERRUPTED' or now-previous<90),'Geç kapanış')
    return now

# Her olay yalnızca o sürümün gerçekten ürettiği alanlarla kabul edilir.
COMMON={'sha','release','digest','chat_digest','session','event','utc'}
FIELDS={
 'BEGIN':{'trial','os','clocks','models'},
 'SAMPLE':{'resources','chat_turns','n','clocks','seconds','samples','gaps','counts','review'},
 'END':{'n'},'TRIAL_OK':{'n'},'INTERRUPTED':{'n','reason'}
}

def check(path,trial=False,partial=False):
    start=prev=stamp=None
    count=0
    done=False
    interrupted=False
    reviews=0
    problems=0
    peak_ram=0
    maxgap=0
    last_review=None
    with path.open(encoding='utf8') as f:
        for line in f:
            require(len(line)<8192,'Uzun kayıt satırı')
            r=json.loads(line,object_pairs_hook=unambiguous)
            require(type(r) is dict,'Kayıt nesnesi gerekli')
            if start is None:
                release=r.get('release','')
                require(release==RELEASE,'Paket kimliği farklı')
            require(('release' in r)==bool(release) and r.get('release','')==release,'Paket kimliği değişti')
            event=r.get('event')
            require(type(event) is str and event in FIELDS and set(r)==COMMON|FIELDS[event],'Olay türü veya alanları beklenen biçimle uyuşmuyor')
            if event=='INTERRUPTED':
                require(type(r['reason']) is str and 0<len(r['reason'])<=128,'Kesinti nedeni eksik')
            stamp=event_clock(r,stamp)
            require(not interrupted and not done and r['sha']==SHA and r['digest']==DIGEST and r['chat_digest']==CHAT,'farklı sürüm veya fazla kayıt')
            if start is None:
                require(r['event']=='BEGIN' and r['models'] is False and r['trial'] is trial,'başlık')
                if not trial:require(r['os']=='Windows','Windows gerekli')
                sid=r['session']
                require(isinstance(sid,str) and len(sid)==32 and all(c in '0123456789abcdef' for c in sid),'Oturum kimliği')
                start=prev=r['clocks']
                continue
            require(r['session']==sid,'oturum değişti')
            require(type(r.get('n')) is int,'Örnek numarası tam sayı olmalı')
            if r['event']=='SAMPLE':
                require(type(r['chat_turns']) is int and r['chat_turns']==3,'Sohbet turu yok')
                require(type(r['seconds']) in (float,int),'Süre biçimi')
                require(r['n']==count,'eksik örnek')
                sec=elapsed(start,prev,r['clocks'])
                maxgap=max(maxgap,max(x-y for x,y in zip(r['clocks'],prev)))
                if count:require(min(x-y for x,y in zip(r['clocks'],prev))>=(0.1 if trial else 30),'tekrarlanan veya sıkışık ölçüm')
                require(abs(sec-r['seconds'])<0.01 and (count or sec<10),'süre')
                require(type(r['samples']) is int and type(r['gaps']) is int,'Nöbetçi sayacı biçimi')
                require(r['samples']==count+1 and r['gaps']==0,'nöbetçi kesintisi')
                require(set(r['counts'])=={'ok','sorun','atla','bekliyor'},'sayaç grupları')
                require(sum(r['counts'].values())==3 and all(type(n) is int and n>=0 for n in r['counts'].values()),'kontrol sayısı')
                require(r['counts']['atla']==r['counts']['bekliyor']==0,'Üç kaynak kontrolü tamamlanmadı')
                metrics_row=r.get('resources')
                require(type(metrics_row) is dict and set(metrics_row)=={'ram_percent','cpu_percent','disk_percent'},'Kaynak kaydı eksik')
                vals=[metrics_row[k] for k in ('ram_percent','cpu_percent','disk_percent')]
                require(all(type(v) in (float,int) and 0<=v<=100 for v in vals),'Kaynak değeri geçersiz')
                require(sum(v>=limit for v,limit in zip(vals,(92,95,95)))==r['counts']['sorun'],'Kaynak sayaçları uyuşmuyor')
                peak_ram=max(peak_ram,vals[0])
                if r['counts']['sorun']:problems+=1
                require(type(r.get('review')) is dict and set(r['review'])=={'state','models'} and r['review'].get('state')=='yeni ölçüm bekleniyor','Çevrimdışı durum tutarsız')
                require(type(r['review']['models']) is int and r['review']['models']==0,'Çevrimdışı denetimde model beklenmez')
                last_review=r['review']['state']
                count+=1
                prev=r['clocks']
            elif r['event']=='INTERRUPTED':
                require(partial and not trial and count>0 and r['n']==count,'Ölçüm kesildi')
                interrupted=True
            else:
                require(count>0 and r['event']==('TRIAL_OK' if trial else 'END') and r['n']==count,'tamamlanmadı')
                require(sec>=(3 if trial else GOAL) and count>=(4 if trial else GOAL//PERIOD+1),'süre kısa')
                done=True
    require(count>0 and (partial or done),'bitiş kaydı yok')
    require(stamp<=time.time()+90,'Kayıt gelecekte bitiyor. Cihaz saatlerini denetleyin.')
    if interrupted:
        print('KESİLDİ · Geçerli örnekler korundu. 72 saat tamamlanmadı.')
    elif partial and not done:
        age=time.time()-prev[1]
        print('TAMAMLANMADI · Son örnek',round(age),'saniye önce ·', 'son kayıt güncel' if 0<=age<90 else 'son kayıt eski veya cihaz saati farklı')
    return {'start_ms':start[1]*1000,'end_ms':prev[1]*1000,'interrupted':interrupted,'release':release,'chat_turns':count*3,'accepted24':not trial and sec>=86400 and count>=1441,'peak_ram_percent':peak_ram,'trial_passed':trial and done,'complete':not trial and done,'samples_with_resource_alert':problems,'max_gap_seconds':round(maxgap,2),'last_review':last_review,'trial':trial,'session':sid,'sha':SHA,'seconds':int(sec),'samples':count,'samples_with_agreement':reviews,'scope':'Yerel sohbet, yardımcı ve üç kaynak ölçümü. Fiziksel donanım kimliğini veya ses işlevini kanıtlamaz.'}

def run(trial):
    require(trial or os.name=='nt','Bu ölçüm Windows gerektirir.')
    folder=ROOT/'sonuclar'
    folder.mkdir(exist_ok=True)
    sid=uuid.uuid4().hex
    log=folder/(('prova-' if trial else 'olcum-')+sid+'.jsonl')
    period,goal=(1,3) if trial else (PERIOD,GOAL)
    with isolated() as h, log.open('x',encoding='utf8') as stream:
        def write(event,**fields):
            row=dict(event=event,release=RELEASE,chat_digest=CHAT,sha=SHA,digest=DIGEST,session=sid,utc=datetime.now(timezone.utc).isoformat(),**fields)
            stream.write(json.dumps(row,ensure_ascii=False)+'\n')
            stream.flush()
            os.fsync(stream.fileno())
        sys.path.insert(0,str(ROOT/'Saturn.pyz'))
        from sohbet import Chat
        require(str(ROOT/'Saturn.pyz') in sys.modules['sohbet'].__file__,'Yanlış sohbet modülü')
        chat=Chat(None)
        obs=h.Observer()
        start=last=clocks()
        write('BEGIN',trial=trial,os=platform.system(),clocks=start,models=False)
        n=0
        try:
            while True:
                turns=chat_probe(chat,n)
                states,resources=metrics(h)
                now=clocks()
                secs=elapsed(start,last,now)
                obs.sample(now[0],now[1],states)
                info=obs.report(now[0])
                require(info['fresh'] and info['gaps']==0,'kesintili örnek')
                write('SAMPLE',resources=resources,chat_turns=turns,n=n,clocks=now,seconds=secs,**{k:info[k] for k in ('samples','gaps','counts','review')})
                print(f'{n+1}. örnek · {int(secs)} sn · {info["counts"]} ·','yerel model kapalı',flush=True)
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
    print('Kaynak uyarısı bulunan örnek',result['samples_with_resource_alert'],'· yerel sohbet turu',result['chat_turns'])
    return log

def watch(short=False):
    """Açıkça başlatılan, süreli yerel kontrol. 72 saat ölçümüne veri yazmaz."""
    print('Yerel nöbet · Durdurmak için Ctrl+C. Tarayıcı ve sohbet kapatılabilir.',flush=True)
    print('İki kurulu yerel model yalnız sayaçları sınıflandırır. Hiçbir ayar değişmez.',flush=True)
    period,span=(15,30) if short else (300,3600)
    with isolated() as h:
        sys.path.insert(0,str(ROOT/'Saturn.pyz'))
        from sohbet import Chat
        require(str(ROOT/'Saturn.pyz') in sys.modules['sohbet'].__file__,'Yanlış sohbet modülü')
        chat=Chat(None)
        start=time.monotonic()
        for n in range(1+span//period):
            due=start+n*period
            time.sleep(max(0,due-time.monotonic()))
            verify_code()
            if n and time.monotonic()-due>period:
                raise ValueError('Nöbet kesintiye uğradı')
            states,resources=metrics(h)
            counts={k:sum(s['durum']==k for s in states) for k in ('ok','sorun','atla','bekliyor')}
            prompts=chat_probe(chat,n)
            if n%3==0 or short:
                result=h.check_counts(counts)
                print('MODEL',result['state'],result['models'],flush=True)
                if result['state']!='eşleşti' or result['models']<2:
                    raise ValueError('İki yerel model doğrulanamadı. Ollama ve yerel modelleri kontrol edin.')
            alerts=[k for k,s in zip(('RAM','CPU','Disk'),states) if s['durum']=='sorun']
            print('NOBET',n+1,round(time.monotonic()-start,1),'sn',counts,'sohbet',prompts,
                  'uyarı',','.join(alerts) or 'yok',flush=True)
        print('Kısa nöbet tamamlandı.' if short else 'Bir saatlik nöbet tamamlandı.',flush=True)

if __name__=='__main__':
    sys.stdout.reconfigure(encoding='utf-8',errors='replace')
    a=argparse.ArgumentParser()
    g=a.add_mutually_exclusive_group(required=True)
    g.add_argument('--prova',action='store_true')
    g.add_argument('--izle',action='store_true')
    g.add_argument('--denetle',type=Path)
    g.add_argument('--nobet',action='store_true')
    g.add_argument('--kisa-nobet',action='store_true')
    g.add_argument('--durum',action='store_true')

    args=a.parse_args()
    try:
        if args.nobet or args.kisa_nobet:watch(args.kisa_nobet)
        elif args.durum:
            files=list((ROOT/'sonuclar').glob('olcum-*.jsonl'))
            require(files,'Bu klasörde gerçek ölçüm kaydı bulunamadı.')
            path=max(files,key=lambda f:f.stat().st_mtime_ns)
            x=check(path,partial=True)
            print(path.name,'·',round(x['seconds']/3600,3),'saat ·',x['samples'],'örnek')
            print('Kaynak uyarısı bulunan örnek',x['samples_with_resource_alert'])
            print('En uzun aralık',x['max_gap_seconds'],'sn · kaynak uyarılı örnek',x['samples_with_resource_alert'])
            print('Yerel sohbet turu',x['chat_turns'])
            print('24 saat', 'tamamlandı' if x['accepted24'] else 'bekliyor', '· en yüksek sistem RAM yüzdesi', x['peak_ram_percent'])
            if x['complete']:print('72 SAATLİK SÜRE TAMAMLANDI')
        elif args.denetle:
            report=check(args.denetle,partial=True)
            print(report)
            if not report['complete'] or report['samples_with_resource_alert']:sys.exit(1)
        else:run(args.prova)
    except KeyboardInterrupt:sys.exit('Ölçüm durdu. Bu oturum tamamlanmış sayılmayacak.')
    except (ValueError,KeyError,OSError,TypeError,IndexError,OverflowError,RecursionError) as e:sys.exit('Ölçüm geçersiz veya kesildi. '+str(e))
