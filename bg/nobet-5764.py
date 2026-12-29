"""Tarayıcı yok. Terminalden çıkıldıktan sonra bağımsız, kısa iki-model denetimi."""
import subprocess,sys,time,tempfile,zipfile,hashlib
from pathlib import Path
with tempfile.TemporaryDirectory() as d:
    with zipfile.ZipFile(sys.argv[1]) as z:
        assert z.testzip() is None and len(z.namelist())==15
        z.extractall(d)
    py=[sys.executable,'-I','-B','-X','utf8']
    app=subprocess.Popen(py+['Saturn.pyz'],cwd=d,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.PIPE,encoding='utf8')
    try:
        text,err=app.communicate("Kuzeye bakıyorum. Sola 90 derece döndüm. Yönüm ne?\n/cik\n",timeout=15)
        assert app.returncode==0 and 'batı' in text and 'Yanıt alınamadı' not in text and not err
    finally:
        if app.poll() is None:app.kill();app.wait()
    print('TERMINAL CLOSED',app.returncode,flush=True)
    start=time.monotonic()
    r=subprocess.run(py+['izle.py','--kisa-nobet'],cwd=d,capture_output=True,encoding='utf8',timeout=230)
    elapsed=time.monotonic()-start
    print(r.stdout,r.stderr[:320],flush=True)
    assert r.returncode==0 and r.stdout.count('MODEL eşleşti 2')==3
    assert r.stdout.count('NOBET ')==3 and r.stdout.count('sohbet 3')==3 and elapsed>=30
    assert not (Path(d)/'sonuclar').exists()
    print('PASS NOBET',round(elapsed,2),'sn · üç denetim, dokuz kaynak ve dokuz sohbet turu, iki farklı model')
