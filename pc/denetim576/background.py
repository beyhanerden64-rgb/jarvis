"""Isolated CPU, RAM and disk measurements. No browser, personal files, PC commands or keys."""
from monitor import verify
import os, time, tempfile, shutil, sys
from pathlib import Path

def run():
    files=verify()
    with tempfile.TemporaryDirectory() as d:
        path=Path(d)/'jarvis_pc.py'
        path.write_bytes(files['pc/jarvis_pc.py'])
        sys.path.insert(0,d)
        import jarvis_pc as pc
        pc.WORK=d
        pc.NB_FILE=str(Path(d)/'nobet.json')
        pc.cfg={'yerel_gozlem':True}
        def register():
            @pc.agent('ram','RAM','Test',12)
            def memory():
                load,total,used=pc.mem_info()
                if not (0<total and 0<=used<=total and 0<=load<=100):return pc.atla()
                return pc.ok() if load<92 else pc.sorun('RAM',esik=99)
            @pc.agent('cpu','CPU','Test',12)
            def cpu():
                load=pc.cpu_load()
                if load<0:return pc.atla()
                return pc.ok() if load<95 else pc.sorun('CPU',esik=99)
            @pc.agent('drive','Disk','Test',12)
            def drive():
                stats=shutil.disk_usage(d)
                if not stats.total:return pc.atla()
                return pc.ok() if stats.free>.05*stats.total else pc.sorun('Disk',esik=99)
        pc.nb_register=register
        start=time.monotonic()
        pc.start_thread('nobet')
        def status():
            return pc.tool('yerel_gozlem',[],False)['data']
        while not status()['fresh'] and time.monotonic()-start<15:time.sleep(.2)
        assert status()['fresh'] and status()['enabled']
        pc.start_thread('inceleme')
        last=None
        while time.monotonic()-start<125:
            r=status()
            view=(r['samples'], r['counts'], r['review'])
            if view!=last:
                print('LIVE',int(time.monotonic()-start),view,flush=True)
                last=view
            assert r['fresh'] and not r['gaps'] and not r['counts']['atla'] and not r['counts']['bekliyor']
            assert sum(r['counts'].values())==3 and all(pc.THREADS[n].is_alive() for n in ('nobet','inceleme'))
            if r['samples']>=4 and r['review']['state']=='eşleşti' and r['review']['models']>=2:
                print('PASS browserless resource sampling and two-model review, real elapsed seconds',r['seconds'],'completed checks',pc.NB['runs'])
                return
            time.sleep(.5)
        raise SystemExit('No current agreement on real measurements')
if __name__=='__main__':run()
