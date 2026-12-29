"""Saturn 57.6.1 • Ayrı WebKit ve Chromium oturumları. Canlı sürümü değiştirmez."""
import argparse, re, ctypes, hashlib, importlib.util, json, os, platform, sys, tempfile
import threading, time, uuid, multiprocessing as mp, shutil, zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from datetime import datetime, timezone
from urllib.parse import urlsplit
from contextlib import contextmanager

BASE=Path(__file__).resolve().parent
ROOT=BASE.parents[1]
SHA='7def82ba164892fd066c11eb7b77b52611e65cbe'
MANIFEST='5653b22e1df95a58ee537527e4d983f8570d6c00cfa2b2fe4621c09c118791ff'
RUNS={'webkit':72,'chromium':72}
GAP=90.0
def utc():
    return datetime.now(timezone.utc).isoformat(timespec='milliseconds')
def require(test,reason):
    if not test: raise ValueError(reason)
def digest(data):
    return hashlib.sha256(data).hexdigest()
def verify():
    manifest=(ROOT/'paket.json').read_bytes()
    require(digest(manifest)==MANIFEST,'MANIFEST')
    files={}
    for path,expected in json.loads(manifest).items():
        data=(ROOT/path).read_bytes()
        require(digest(data)==expected,'FILE_'+path)
        files[path]=data
    require(len(files)==235,'FILE_COUNT')
    with zipfile.ZipFile(ROOT/'pc/JARVIS-PC.zip') as z:
        require(z.read('JARVIS-PC/jarvis_pc.py')==files['pc/jarvis_pc.py'],'HELPER_ZIP')
    return files

def write_line(path,record):
    with path.open('a',encoding='utf-8',newline='\n') as f:
        f.write(json.dumps(dict(record,utc=utc(),sha=SHA),ensure_ascii=False)+'\n')
        f.flush()
        os.fsync(f.fileno())
def atomic(path,obj):
    tmp=path.with_suffix('.tmp')
    with tmp.open('w',encoding='utf-8') as f:
        json.dump(obj,f,ensure_ascii=False,indent=1)
        f.flush()
        os.fsync(f.fileno())
    os.replace(tmp,path)
def awake():
    if os.name=='nt':
        ticks=ctypes.c_ulonglong()
        if not ctypes.windll.kernel32.QueryUnbiasedInterruptTime(ctypes.byref(ticks)):
            raise OSError('Windows clock')
        return ticks.value/1e7
    return time.monotonic()
def clocks():
    return time.monotonic(),time.time(),awake()
def measure(first,prev,current):
    mono,wall,busy=current
    gap=mono-prev[0]
    require(0<=gap<GAP and 0<=wall-prev[1]<GAP,'SAMPLE_GAP')
    require(abs((wall-first[1])-(mono-first[0]))<5,'CLOCK_SHIFT')
    require(abs((wall-prev[1])-(busy-prev[2]))<2,'SUSPEND_OR_CLOCK')
    return min(mono-first[0],wall-first[1],busy-first[2]),gap
def safe_error(e):
    if isinstance(e,ValueError) and str(e).split('_')[0].isupper():
        return str(e)[:100]
    return type(e).__name__

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.headers.get('Host')!=self.server.host: return self.send_error(403)
        key=urlsplit(self.path).path.lstrip('/') or 'index.html'
        data=self.server.files.get(key)
        if not data or key.startswith('pc/'):return self.send_error(404)
        self.send_response(200)
        self.send_header('Content-Length',str(len(data)))
        self.send_header('Content-Type',{'js':'application/javascript','html':'text/html; charset=utf-8',
            'png':'image/png','webmanifest':'application/manifest+json'}.get(key.rsplit('.',1)[-1],'application/octet-stream'))
        self.send_header('Permissions-Policy','camera=(), microphone=(), geolocation=(), display-capture=()')
        self.send_header('Content-Security-Policy','connect-src http://'+self.server.host+' blob: data:')
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(data)
    def log_message(self,*args):pass

@contextmanager
def fixture():
    data=verify()
    with tempfile.TemporaryDirectory(prefix='saturn-576-') as d, ThreadingHTTPServer(('127.0.0.1',0),Handler) as srv:
        # Ayrı yardımcı kopyası. Kullanıcının hesabı, ayarları ve bağlantı kodu okunmaz.
        path=Path(d)/'jarvis_pc.py'
        path.write_bytes(data['pc/jarvis_pc.py'])
        spec=importlib.util.spec_from_file_location('test_helper',path)
        pc=importlib.util.module_from_spec(spec)
        spec.loader.exec_module(pc)
        pc.WORK=d
        require(pc.VERSION=='9.8.5','HELPER_VERSION')
        srv.files=data
        srv.host='127.0.0.1:'+str(srv.server_port)
        thread=threading.Thread(target=srv.serve_forever,daemon=True)
        thread.start()
        try:yield 'http://'+srv.host+'/',pc
        finally:
            srv.shutdown()
            thread.join(3)

INIT="""() => {
if(window.top!==window || !location.href.startsWith("http://127.0.0.1:"))return;
const opt={'set.karsilamaAcilis':'0','set.speakOn':'0','set.autoListen':'0','set.continuous':false,
 'set.openGreet':'0','set.talkMode':'klasik','set.eodOn':'0','set.omegaAuto':'0','set.proLevel':'kapali',
 'isimSarti.v1':true,'gelisim.v1':true,'sade.on':false,'refleks.otoKapali':true,'gunaydin.oto':false,
 'lastBrief':new Date().toISOString().slice(0,10),'proLastContent':Date.now(),'canli.v1':true,'teklif.acik':false,'set.voice':'device','key':'AIza'+'x'.repeat(35)};
for(const [k,v] of Object.entries(opt))localStorage.setItem('jarvisapp.'+k,JSON.stringify(v));
sessionStorage.setItem('jarvis.booted','1');
}"""
PROBE="""async i=>{
 const core=window.SaturnCore;
 const check=(v,k)=>{if(!v)throw new Error('SATURN_'+k)};
 check(APP_V==='57.6.1' && core.roles.length===22,'VERSION');
 check(core.intent('Yarın Cizre’de yağış var mı?')?.city==='Cizre','CITY');
 check(core.silentOnly('Bana sesli yanıt verme.'),'SILENT');
 check(core.route('Raporu paylaşma. Paylaşmam istendi mi? EVET veya HAYIR.')==='HAYIR','NO');
 check(core.route('Boyut ölçülmedi. Kaç MB?')==='BİLİNMİYOR','SIZE');
 check(/yapmıyorum/.test(core.route('kamerayı açma')),'CAM');
 if(i%15===0){
   check(core.intent('Yerel hafızada ara bilgisayar')?.id==='memory','MEMORY');
   check(!document.querySelector('#kontrolKomutlar option'),'DOM');
   const a=await jarvisBelge.selfTest();check(a.n===5&&a.ok===5,'FILES');
 }
 if(i%5===0){
   const op=core.run('orchestrator');core.stop();
   const cancelled=await op.then(()=>false,e=>e.name==='AbortError');check(cancelled,'CANCEL');
 }
 const s=await core.diagnose();
 check(['Yüklenen bileşen 9/9','Okunamayan kayıt grubu 0','Ses girişi'].every(k=>s.includes(k)),'DIAG');
 const count=store.get('core.log',[]).length;
 check(!store.get('core.resume')&&count>0&&count<=80,'LOG');
 return {origin:performance.timeOrigin,heap:performance.memory?.usedJSHeapSize||null,
         dom:document.querySelectorAll('*').length,history:count}
}"""
def worker(lane,log,short,stop):
    from playwright.sync_api import sync_playwright
    def trace(stage):
        if short and sys.stdout is not None:print(lane,stage,utc(),flush=True)
    if short and sys.stderr is not None:
        import faulthandler
        faulthandler.dump_traceback_later(35,repeat=False)
    trace("init")
    with fixture() as (url,pc),sync_playwright() as api:
        trace("launch")
        b=getattr(api,lane).launch(headless=True,timeout=45000)
        try:
            ctx=b.new_context(locale='tr-TR',timezone_id='Europe/Istanbul',service_workers='block',
                viewport={'width':390,'height':844} if lane=='webkit' else {'width':1280,'height':800})
            trace("context")
            ctx.route(re.compile('^https?://(?!'+re.escape(url[7:])+')'),lambda r:r.abort())
            # Synchronous close within the Playwright callback can deadlock.
            # Leave sockets isolated without connecting them to a server.
            ctx.route_web_socket('**/*',lambda w:None)
            ctx.add_init_script('('+INIT+')()')
            trace("new_page")
            page=ctx.new_page()
            errors=[]
            page.on('pageerror',lambda e:errors.append(type(e).__name__))
            page.set_default_timeout(20000)
            trace("navigate")
            page.goto(url,wait_until='domcontentloaded')
            trace("loaded")
            page.wait_for_function('()=>!!(window.SaturnCore && window.jarvisMerkez && window.jarvisBelge)')
            trace("bound")
            page.wait_for_timeout(2500)
            origin=page.evaluate('performance.timeOrigin')
            page.on('framenavigated',lambda f:errors.append('RELOAD') if f==page.main_frame else None)
            period,goal=(3,9) if short else (60,RUNS[lane]*3600)
            trace("ready")
            start=last=clocks()
            write_line(log,dict(event='START',origin=origin,goal=goal,lane=lane,trial=short,version=b.version))
            index=0
            while True:
                if stop.is_set():raise ValueError('STOPPED')
                now=clocks()
                elapsed,gap=measure(start,last,now)
                trace("probe"+str(index))
                try: row=page.evaluate(PROBE,index)
                except Exception as exc:
                    tag=re.search('SATURN_[A-Z_]+',str(exc))
                    raise ValueError(tag.group() if tag else 'PAGE_PROBE') from exc
                require(not errors and row['origin']==origin,'PAGE_ERROR_OR_RELOAD')
                metrics=pc.tool('sistem_ozet',[],False)['data']
                require(metrics['RAM'] and metrics['Disk'] and metrics['CPU']!='?','PC_STATUS')
                if index%15==0:verify()
                end=clocks()
                measure(start,last,end)
                write_line(log,dict(event='SAMPLE',seq=index,gap=round(gap,4),elapsed=elapsed,
                    cost=round(end[0]-now[0],4),pc=metrics,**row))
                if elapsed>=goal:
                    require(index>=goal//period,'SAMPLE_COUNT')
                    write_line(log,dict(event='TRIAL_OK' if short else 'PASS',samples=index+1,seconds=elapsed))
                    return
                index+=1
                last=now
                target=min(index*period,goal)
                if stop.wait(max(0.05,target-(end[0]-start[0])+0.05)):
                    raise ValueError('STOPPED')
        finally:b.close()

def run_child(*args):
    try:worker(*args)
    except Exception as e:
        if args[2] and sys.stderr is not None:
            import traceback
            traceback.print_exc(limit=5)
        write_line(args[1],dict(event='FAIL',reason=safe_error(e)))
        raise SystemExit(1)


def audit(path,lane,trial=False):
    records=[json.loads(v) for v in path.read_text('utf-8').splitlines()]
    require(len(records)>3,'SHORT')
    a,z=records[0],records[-1]
    goal=9 if trial else RUNS[lane]*3600
    require(a['event']=='START' and a['lane']==lane and a['goal']==goal and a['trial']==trial,'HEADER')
    require(z['event']==('TRIAL_OK' if trial else 'PASS'),'NOT_COMPLETE')
    require(all(x['sha']==SHA for x in records),'CANDIDATE')
    require(a['origin']>0,'ORIGIN')
    rows=records[1:-1]
    require(len(rows)==z['samples'] and len(rows)>=1+goal//(3 if trial else 60),'COUNT')
    prev=0
    stamp=datetime.fromisoformat(a['utc'])
    largest=peak=0
    for n,x in enumerate(rows):
        require(x['event']=='SAMPLE' and x['seq']==n and x['origin']==a['origin'],'SESSION')
        require(0<=x['gap']<GAP and 0<=x['elapsed']-prev<GAP and x['cost']<GAP,'GAP')
        if n==0:require(x['elapsed']<1,'FIRST')
        current=datetime.fromisoformat(x['utc'])
        require(0<=(current-stamp).total_seconds()<GAP,'WALL_GAP')
        require(abs((current-datetime.fromisoformat(a['utc'])).total_seconds()-x['elapsed']-x['cost'])<5,'DRIFT')
        require(abs(x['gap']-(x['elapsed']-prev))<2,'GAP_MATCH')
        require(0<x['history']<=80 and x['dom']>0,'CORE')
        stamp=current
        prev=x['elapsed']
        largest=max(largest,x['gap'])
        peak=max(peak,x.get('heap') or 0)
    require(prev>=goal and z['seconds']==prev,'ELAPSED')
    require((datetime.fromisoformat(rows[-1]['utc'])-datetime.fromisoformat(a['utc'])).total_seconds()>=goal,'WALL')
    return dict(samples=len(rows),seconds=prev,max_gap=largest,peak_js=peak or None)

@contextmanager
def exclusive(folder):
    folder.mkdir(exist_ok=True,parents=True)
    with (folder/'monitor.lock').open('a+b') as f:
        if f.tell()==0:f.write(b'0');f.flush()
        f.seek(0)
        if os.name=='nt':
            import msvcrt
            msvcrt.locking(f.fileno(),msvcrt.LK_NBLCK,1)
        else:
            import fcntl
            fcntl.flock(f,fcntl.LOCK_EX|fcntl.LOCK_NB)
        yield

def latest(path):
    if not path.exists():return {}
    try:
        with path.open('rb') as f:
            f.seek(max(0,path.stat().st_size-4096))
            return json.loads(f.read().splitlines()[-1])
    except (ValueError,OSError,IndexError):return {}

def recover(folder,lane):
    for file in sorted(folder.glob(lane+'-*.jsonl'),reverse=True):
        end=latest(file)
        if end.get('event')=='PASS':
            try:return dict(log=file.name,result='PASS',**audit(file,lane))
            except (ValueError,KeyError,TypeError):pass
        if end.get('event') not in ('FAIL','BREAK'):
            write_line(folder/'events.jsonl',dict(event='BREAK',lane=lane,log=file.name,reason='PREVIOUS_EXIT',last=end.get('utc')))
            break
    return None

def supervise(folder,trial=False,lanes=None):
    lanes=lanes or list(RUNS)
    events=folder/'events.jsonl'
    with exclusive(folder):
        verify()
        if (folder/'stop').exists():return 2
        status={}
        kids={}
        stop=mp.Event()
        next_run={}
        retries={k:0 for k in lanes}
        for k in lanes:
            previous=None if trial else recover(folder,k)
            if previous:status[k]=previous
            else:next_run[k]=0
        write_line(events,dict(event='MONITOR',trial=trial,system=platform.system()))
        try:
            while next_run or kids:
                if (folder/'stop').exists():return 2
                for k,at in list(next_run.items()):
                    if time.monotonic()<at:continue
                    verify()
                    log=folder/(k+'-'+datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S')+'-'+uuid.uuid4().hex+'.jsonl')
                    log.touch(exist_ok=False)
                    p=mp.Process(target=run_child,args=(k,log,trial,stop))
                    p.start()
                    kids[k]=(p,log,time.monotonic(),0)
                    del next_run[k]
                    write_line(events,dict(event='BEGIN',lane=k,log=log.name))
                for k,(p,log,when,size) in list(kids.items()):
                    current=log.stat().st_size
                    if current!=size:
                        when=time.monotonic()
                        kids[k]=(p,log,when,current)
                    last=latest(log)
                    status[k]=dict(log=log.name,result='RUNNING',last=last)
                    hung=time.monotonic()-when>(65 if trial else (130 if size else 210))
                    if p.is_alive() and not hung:continue
                    if p.is_alive():p.terminate()
                    p.join(10)
                    require(not p.is_alive(),'STOP_TIMEOUT')
                    del kids[k]
                    try:
                        require(p.exitcode==0,'PROCESS_EXIT')
                        status[k]=dict(log=log.name,result='TRIAL_OK' if trial else 'PASS',**audit(log,k,trial))
                        write_line(events,dict(event=status[k]['result'],lane=k,log=log.name))
                    except (KeyError,TypeError,ValueError) as e:
                        reason='WATCHDOG' if hung else last.get('reason',safe_error(e))
                        write_line(events,dict(event='BREAK',lane=k,reason=reason,log=log.name,last=last.get('utc')))
                        if last.get('event')!='FAIL':write_line(log,dict(event='BREAK',reason=reason))
                        retries[k]+=1
                        status[k]=dict(log=log.name,result='FAILED' if trial or retries[k]>=4 else 'RETRY',reason=reason)
                        if not trial and retries[k]<4:next_run[k]=time.monotonic()+min(1800,60*2**min(5,retries[k]-1))
                atomic(folder/'status.json',dict(at=utc(),sha=SHA,trial=trial,lanes=status))
                if kids or next_run:time.sleep(1 if trial else 5)
        finally:
            stop.set()
            for proc,*_ in kids.values():
                proc.join(10)
                if proc.is_alive():proc.terminate();proc.join(5)
        atomic(folder/'status.json',dict(at=utc(),sha=SHA,trial=trial,lanes=status))
        return int(any(s['result'] not in ('PASS','TRIAL_OK') for s in status.values()))

if __name__=='__main__':
    if hasattr(sys.stdout,'reconfigure'):sys.stdout.reconfigure(encoding='utf-8',errors='replace')
    if (ROOT.parent/'browsers').exists() and ROOT.name=='app':os.environ['PLAYWRIGHT_BROWSERS_PATH']=str(ROOT.parent/'browsers')
    mp.freeze_support()
    args=argparse.ArgumentParser()
    args.add_argument('--trial',choices=list(RUNS))
    args.add_argument('--verify',action='store_true')
    args.add_argument('--run',action='store_true')
    opts=args.parse_args()
    if opts.verify:
        print(len(verify()),'dosya doğrulandı.')
    elif opts.trial:
        path=BASE/'prova'/opts.trial
        code=supervise(path,True,[opts.trial])
        print((path/'status.json').read_text('utf-8'))
        raise SystemExit(code)
    elif opts.run:
        if (BASE/'data'/'stop').exists():sys.exit(0)
        try:sys.exit(supervise(BASE/'data'))
        except Exception as exc:
            write_line(BASE/'data'/'errors.jsonl',dict(event='ERROR',reason=safe_error(exc)))
            raise
    else:args.print_help()


