"""Açıkça başlatılan yerel kaynak nöbeti. Kurulum, otomatik açılış veya ağ bağlantısı yok."""
import ctypes, json, os, runpy, shutil, subprocess, sys, time, uuid, re
from pathlib import Path
from contextlib import contextmanager
BASE=Path(__file__).resolve().parent
ROOT=BASE.parents[1]
WORK=BASE/'nobet-durum'
STATE=WORK/'durum.json'
OWNER=WORK/'acik.id'
LOCK=WORK/'oturum.lock'
STOP=WORK/'durdur'
SPAN={'saat':(3600,60),'kisa':(12,3),'prova':(65,5)}
LIMITS={'RAM':92,'CPU':95,'Disk':95}
TIPS={'RAM':'Belleği yoğun kullanan uygulamaları gözden geçirin.',
      'CPU':'İşlemci yükü sürüyor. Yoğun görevlerin durumuna bakın.',
      'Disk':'Boş disk alanını kontrol edin.'}
class Busy(Exception):pass

@contextmanager
def exclusive():
    WORK.mkdir(mode=0o700,exist_ok=True)
    with LOCK.open('a+b') as fp:
        if not fp.seek(0,2):fp.write(b'0');fp.flush()
        fp.seek(0)
        try:
            if os.name=='nt':
                import msvcrt
                msvcrt.locking(fp.fileno(),msvcrt.LK_NBLCK,1)
            else:
                import fcntl
                fcntl.flock(fp,fcntl.LOCK_EX|fcntl.LOCK_NB)
        except OSError as e:raise Busy from e
        yield

def active():
    if not LOCK.exists():return False
    try:
        with exclusive():return False
    except Busy:return True

def expect(ok,message='Nöbet kaydı tutarsız.'):
    if not ok:raise ValueError(message)

def unique(pairs):
    data={}
    for key,value in pairs:
        expect(key not in data,'Kayıt alanı yineleniyor.')
        data[key]=value
    return data

def number(v):
    return type(v) in (int,float) and 0<=v<1e12

def valid(state):
    expect(type(state) is dict and type(state.get('id')) is str and re.fullmatch('[0-9a-f]{32}',state['id']))
    mode=state.get('mode')
    expect(type(mode) is str and mode in SPAN,'Nöbet türü tanınmadı.')
    span,period=SPAN[mode]
    status=state.get('state')
    expect(status in ('başlıyor','çalışıyor','kesildi','durduruldu','tamamlandı','hata'))
    expected=(span+period-1)//period
    n=state.get('samples')
    expect(type(n) is int and 0<=n<=expected and type(state.get('turns')) is int and state['turns']==3*n,
           'Ölçüm veya sohbet turu sayısı tutarsız.')
    secs=state.get('seconds')
    expect(number(secs) and number(state.get('stamp')) and state['stamp']<=time.time()+2,'Kayıt zamanı geçersiz.')
    times=state.get('times')
    expect(type(times) is list and len(times)==n,'Ölçüm zamanları eksik.')
    for i,t in enumerate(times):
        expect(number(t) and i*period<=t<(i+1)*period and t<=secs and (not i or t>times[i-1]),'Ölçüm aralığı eksik.')
    if status=='tamamlandı':
        expect(n==expected and span<=secs<=span+8,'Nöbetin tüm aralıkları doğrulanamadı.')
    if status=='başlıyor':expect(n==0)
    if status=='çalışıyor':expect(n>0 and secs<span)
    if n or status=='tamamlandı':
        expect(state.get('release')==runpy.run_path(str(BASE/'izle.py'))['RELEASE'],'Kayıt başka bir sürüme ait.')
        for key in ('latest','peak','streak'):
            expect(type(state.get(key)) is dict and set(state[key])==set(LIMITS))
        for key,limit in LIMITS.items():
            cur,peak,count=(state[x][key] for x in ('latest','peak','streak'))
            expect(number(cur) and number(peak) and cur<=peak<=100)
            expect(type(count) is int and 0<=count<=n and (cur>=limit)==(count>0))
    expect(type(state.get('episodes')) is int and 0<=state['episodes']<=3*(n//3))
    expect(state.get('alerts')==([key for key in LIMITS if state['streak'][key]>=3] if n else []))
    expect(state['episodes']>=len(state['alerts']))
    return state

def read():
    if not STATE.exists():return {}
    expect(STATE.is_file() and STATE.stat().st_size<=16384,'Kayıt dosyası uygun değil.')
    try:return valid(json.loads(STATE.read_bytes(),object_pairs_hook=unique))
    except (RecursionError,json.JSONDecodeError,UnicodeError):
        raise ValueError('Durum kaydı okunamadı. Açık nöbet 9 numaralı dosya ile durdurulabilir.') from None

def owner():
    if not OWNER.is_file() or OWNER.stat().st_size!=32:return None
    sid=OWNER.read_bytes()
    return sid if re.fullmatch(b'[0-9a-f]{32}',sid) else None

def write(state):
    p=WORK/(state['id']+'.tmp')
    state['stamp']=time.time()
    p.write_bytes(json.dumps(state,ensure_ascii=False,allow_nan=False).encode())
    for i in range(5):
        try:os.replace(p,STATE);return
        except PermissionError:
            if i==4:raise
            time.sleep(.03)

def cpu():
    if os.name=='nt':
        idle,kernel,user=(ctypes.c_ulonglong() for _ in range(3))
        if not ctypes.windll.kernel32.GetSystemTimes(ctypes.byref(idle),ctypes.byref(kernel),ctypes.byref(user)):
            raise OSError('CPU sayacı')
        return idle.value,kernel.value+user.value
    with open('/proc/stat',encoding='ascii') as f:
        values=list(map(int,f.readline().split()[1:9]))
        return values[3]+values[4],sum(values)

def measure(h):
    f0,t0=cpu()
    mem,total,used=h.mem_info()
    disk=shutil.disk_usage(WORK)
    time.sleep(.25)
    f1,t1=cpu()
    if not (0<=mem<=100 and 0<=used<=total and total>0 and 0<=f1-f0<=t1-t0 and t1>t0 and disk.total>0):
        raise ValueError('Kaynak ölçümü kullanılamıyor.')
    return {'RAM':round(mem,1),'CPU':round(100*(1-(f1-f0)/(t1-t0)),1),'Disk':round(100*disk.used/disk.total,1)}

def analyze(values,streaks):
    alerts=[]
    for k,limit in LIMITS.items():
        if not 0<=values[k]<=100:raise ValueError('Kaynak yüzdesi geçersiz.')
        streaks[k]=streaks.get(k,0)+1 if values[k]>=limit else 0
        if streaks[k]>=3:alerts.append(k)
    return alerts

def prevent_external(event,args):
    if event.startswith(('socket.','subprocess.','os.system','webbrowser.')):
        raise RuntimeError('Kaynak nöbeti dış işlem çalıştırmaz.')

def work(mode,sid):
    span,period=SPAN[mode]
    with exclusive():
        OWNER.write_bytes(sid.encode())
        info=dict(id=sid,mode=mode,state='başlıyor',times=[],seconds=0,samples=0,turns=0,alerts=[],streak={},peak={},episodes=0)
        write(info)
        try:
            sys.addaudithook(prevent_external)
            core=runpy.run_path(str(BASE/'izle.py'))
            info['release']=core['RELEASE']
            core['verify_code']()
            sys.path.insert(0,str(BASE/'Saturn.pyz'))
            from sohbet import Chat
            chat=Chat(None)
            with core['isolated']() as helper:
                first=last=core['clocks']()
                while True:
                    now=core['clocks']()
                    info['seconds']=max(0,int((now[0]-first[0])*1000)/1000)
                    if STOP.exists() and STOP.read_bytes()==sid.encode():
                        info['state']='durduruldu';break
                    if min(n-v for n,v in zip(now,last))<0 or max(n-v for n,v in zip(now,last))>period+8 or max(n-v for n,v in zip(now,first))-min(n-v for n,v in zip(now,first))>4:
                        info['state']='kesildi';break
                    if now[0]-first[0]>=span:
                        expected=(span+period-1)//period
                        core['verify_code']()
                        info['state']='tamamlandı' if (info['samples']==expected and info['turns']==3*expected and info['seconds']<=span+8) else 'kesildi'
                        break
                    if now[0]-first[0]>=(info['samples']+1)*period:
                        info['state']='kesildi';break
                    wait=info['samples']*period-(now[0]-first[0])
                    if wait>0:
                        time.sleep(min(.25,wait));continue
                    core['verify_code']()
                    values=measure(helper)
                    verified=core['chat_probe'](chat,info['samples'])
                    expect(verified==3,'Yerel sohbet turu eksik.')
                    finished=core['clocks']()
                    if min(b-a for a,b in zip(now,finished))<0 or max(b-a for a,b in zip(now,finished))>=period or finished[0]-first[0]>=(info['samples']+1)*period:
                        info['seconds']=max(0,int((finished[0]-first[0])*1000)/1000)
                        info['state']='kesildi';break
                    alerts=analyze(values,info['streak'])
                    info['episodes']+=len(set(alerts)-set(info['alerts']))
                    info['alerts']=alerts
                    info['peak']={k:max(v,info['peak'].get(k,0)) for k,v in values.items()}
                    info['latest']=values
                    info['times'].append(info['seconds'])
                    info['turns']+=verified
                    info['samples']+=1
                    info['state']='çalışıyor'
                    last=now
                    write(info)
            if info['state']=='tamamlandı':valid(info)
            write(info)
            return 0 if info['state'] in ('tamamlandı','durduruldu') else 1
        except BaseException as exc:
            info.update(state='hata',reason=type(exc).__name__)
            write(info);raise
        finally:
            OWNER.unlink(missing_ok=True)

def status():
    d=read()
    if not d:
        if active():raise ValueError('Nöbet açık ancak durum kaydı henüz okunamıyor.')
        print('Yerel nöbet kaydı yok.');return 0
    state=d['state']
    if state in ('çalışıyor','başlıyor'):
        age=time.time()-d['stamp']
        if not active() or owner()!=d['id'].encode():state='beklenmeden durdu'
        elif age<0 or age>SPAN[d['mode']][1]+8:state='son ölçüm güncel değil'
    print('Nöbet',state,'·',d['seconds'],'sn ·',d['samples'],'ölçüm ·',d['turns'],'örnek sohbet turu')
    if d['samples']:
        for key in LIMITS:print(key,'son %',d['latest'][key],'en yüksek %',d['peak'][key])
        print('En az üç ölçüm süren kaynak uyarısı',d['episodes'])
        for key in d['alerts']:print(TIPS[key])
    print('Yalnız yerel kaynaklar. Gerçek model, 24 veya 72 saat sonucu değildir.')
    return 0 if state in ('çalışıyor','durduruldu','tamamlandı') else 1

def stop():
    if not active():print('Açık nöbet yok.');return 0
    sid=owner()
    if not sid:raise ValueError('Başlangıç sürüyor. Durdurmayı yeniden deneyin.')
    STOP.write_bytes(sid)
    for _ in range(80):
        time.sleep(.1)
        if not active():
            last=read()
            expect(last.get('id')==sid.decode() and last.get('state') in ('durduruldu','tamamlandı'),'Durdurma kaydı doğrulanamadı.')
            return status()
        if owner() not in (None,sid):raise ValueError('Nöbet oturumu değişti. Yeni oturum durdurulmadı.')
    raise ValueError('Durdurma henüz doğrulanmadı. Duruma bakın.')

def start(mode):
    if active():print('Bu klasörde nöbet zaten açık.');return 2
    sid=uuid.uuid4().hex
    opt={'creationflags':subprocess.DETACHED_PROCESS|subprocess.CREATE_NEW_PROCESS_GROUP} if os.name=='nt' else {'start_new_session':True}
    cmd=[sys.executable,'-IB','-X','utf8',str(Path(__file__).resolve()),'calis',mode,sid]
    proc=subprocess.Popen(cmd,stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,cwd=ROOT,**opt)
    for _ in range(120):
        if proc.poll() is not None:break
        try:d=read()
        except (ValueError,OSError):d={}
        if d.get('id')==sid and d.get('state')=='çalışıyor':
            print('Tarayıcı ve bu pencere kapatılabilir. Nöbet süresi en fazla',SPAN[mode][0],'saniye.')
            print('Durum için 8, durdurmak için 9 numaralı dosyayı açın.')
            return status()
        time.sleep(.1)
    if proc.poll() is None:STOP.write_bytes(sid.encode())
    raise ValueError('Yeni nöbet başlatıldığı doğrulanamadı. Duruma bakın.')

def main(args):
    if args==['durum']:return status()
    if args==['durdur']:return stop()
    if len(args)==2 and args[0]=='baslat' and args[1] in SPAN:return start(args[1])
    if len(args)==3 and args[0]=='calis' and args[1] in SPAN and re.fullmatch('[a-f0-9]{32}',args[2]):
        return work(args[1],args[2])
    raise ValueError('Geçersiz seçenek.')

if __name__=='__main__':
    sys.stdout.reconfigure(encoding='utf-8',errors='replace')
    try:sys.exit(main(sys.argv[1:]))
    except Busy:sys.exit(2)
    except (OSError,ValueError,KeyError,TypeError) as e:sys.exit('Nöbet denetlenemedi. '+str(e))
