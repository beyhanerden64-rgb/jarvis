"""Disposable Windows runner only. Does not register a scheduled task."""
from pathlib import Path
import json,os,subprocess,sys,tempfile,shutil
base=Path(__file__).resolve().parent
sys.path.insert(0,str(base))
def main():
    if os.environ.get('GITHUB_ACTIONS')!='true' or os.name!='nt':raise RuntimeError('CI only')
    if len(sys.argv)>1:
        import monitor
        raise SystemExit(monitor.supervise(base/'prova'/'parallel',True))
    with tempfile.TemporaryDirectory(prefix='Saturn deneme ') as tmp:
        os.environ['LOCALAPPDATA']=tmp
        import kur
        kur.stage()
        kur.dependencies()
        assert kur.task('dry')=='DEFINITION_OK'
        script=kur.MON.parent/'ci_pair.py'
        shutil.copyfile(__file__,script)
        env=dict(os.environ,PLAYWRIGHT_BROWSERS_PATH=str(kur.ROOT/'browsers'))
        proc=subprocess.run([str(kur.BIN/'pythonw.exe'),'-I','-X','utf8','-B',str(script),'pair'],
                            timeout=150,env=env)
        state=json.loads((script.parent/'prova'/'parallel'/'status.json').read_text('utf8'))
        print(json.dumps(state))
        proc.check_returncode()
        assert state['trial'] and set(state['lanes'])=={'webkit','chromium'}
        assert all(x['result']=='TRIAL_OK' for x in state['lanes'].values())
        print('PAIR_OK')
if __name__=='__main__':main()
