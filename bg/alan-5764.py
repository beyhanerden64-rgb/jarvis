from pathlib import Path as P
import sys,tempfile,zipfile,hashlib,subprocess,json,os
base=P(__file__).resolve().parents[1]
field=base/'pc/alan5764'
digest=lambda x:hashlib.sha256(x).hexdigest()
def normalized(s):return s.replace('\r\n','\n').replace('\n','\r\n').encode('ascii')
cmd='@echo off\nsetlocal\ncd /d "%~dp0"\nchcp 65001 >nul\nset "PY=python"\nwhere py >nul 2>nul && set "PY=py -3"\n%PY% -I -B -c "import sys; sys.exit(0 if sys.version_info>=(3,10) else 1)"\nif errorlevel 1 (\n  echo Python 3.10 veya ustu gerekiyor.\n  pause\n  exit /b 1\n)\n'
steps={'BASLAT': '%PY% -I -B -X utf8 Saturn.pyz --test\nif errorlevel 1 (pause & exit /b 1)\necho Kisa prova basliyor.\n%PY% -I -B -X utf8 izle.py --prova\nif errorlevel 1 (pause & exit /b 1)\necho 72 saatlik olcum basliyor. Pencereyi acik birakin. Durdurmak icin Ctrl+C.\n%PY% -I -B -X utf8 izle.py --izle\nif errorlevel 1 (pause & exit /b 1)\npause\n', 'DENETLE': 'if "%~1"=="" (echo Olcum gunlugunu bu dosyanin uzerine surukleyin. & pause & exit /b 1)\n%PY% -I -B -X utf8 izle.py --denetle "%~1"\nif errorlevel 1 (pause & exit /b 1)\npause\n', 'DURUM': '%PY% -I -B -X utf8 izle.py --durum\npause\n', 'SEKME': 'if "%~1"=="" (echo Sekme kaydini bu dosyanin uzerine surukleyin. & pause & exit /b 1)\n%PY% -I -B -X utf8 sure_kontrol.py "%~1"\nif errorlevel 1 (pause & exit /b 1)\npause\n', 'KARSILASTIR': '%PY% -I -B -X utf8 karsilastir.py "%~1" "%~2"\nif errorlevel 1 (pause & exit /b 1)\npause\n'}
steps['NOBET']='%PY% -I -B -X utf8 izle.py --nobet\nif errorlevel 1 (pause & exit /b 1)\npause\n'
with tempfile.TemporaryDirectory() as td:
    folder=P(td);inner=folder/'yerel.zip'
    subprocess.run([sys.executable,'-I','-B','-X','utf8',str(base/'bg/yerel-dagitim.py'),str(inner)],check=True)
    assert digest(inner.read_bytes())=='376a0cae6dd96d83e7073b0e1dcc7b2d192fa3039ccc35acb3f1fa08c1a4a9c6'
    with zipfile.ZipFile(inner) as z: parts={k:z.read(k) for k in z.namelist()}
    parts.update({k+'.cmd':normalized(cmd+v) for k,v in steps.items()})
    parts['yardimci.dat']=(base/'pc/jarvis_pc.py').read_text('utf8').encode('utf8')
    for name in ['izle.py','sure_kontrol.py','karsilastir.py','OKU-72.txt']:
        parts[name]=(field/name).read_text('utf8').encode('utf8')
    dest=P(sys.argv[1])
    with zipfile.ZipFile(dest,'x',zipfile.ZIP_STORED) as z:
        for name in sorted(parts):
            zz=zipfile.ZipInfo(name,(2026,12,29,0,0,0));zz.create_system=3;zz.external_attr=0o600<<16
            z.writestr(zz,parts[name])
    tmp=folder/'test'
    with zipfile.ZipFile(dest) as z:
        assert z.testzip() is None and len(z.namelist())==15
        z.extractall(tmp)
    def run(*args,success=True):
        r=subprocess.run([sys.executable,'-I','-B','-X','utf8',*args],cwd=tmp,capture_output=True,timeout=40,encoding='utf8')
        assert (r.returncode==0)==success,(r.returncode,r.stderr)
        return r.stdout
    print(run('izle.py','--prova'))
    trial=next((tmp/'sonuclar').glob('prova-*.jsonl'))
    assert 'doğrulanamadı' in run('karsilastir.py',str(trial),success=False)
    run('izle.py','--denetle',str(trial),success=False)
    (tmp/'Saturn.pyz').write_bytes(b'')
    run('izle.py','--prova',success=False)
    print('PASS prova kabul edilmedi ve değişmiş sohbet arşivi reddedildi')
    print('FIELD',digest(dest.read_bytes()))
