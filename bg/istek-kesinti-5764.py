"""Paketin gerçek dosya sunucusuna ağ yanıtının iptalini benzet."""
import sys,zipfile,tempfile,importlib.util,contextlib,io,types
from pathlib import Path
with tempfile.TemporaryDirectory() as d:
    with zipfile.ZipFile(sys.argv[1]) as z:path=Path(z.extract('baslat.py',d))
    spec=importlib.util.spec_from_file_location('localserver',path)
    local=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(local)
    for stage in ['headers','body']:
        for issue in [ConnectionAbortedError,ConnectionResetError,BrokenPipeError,OSError,None]:
            obj=object.__new__(local.Handler)
            obj.path='/'
            obj.headers={'Host':'127.0.0.1:9231'}
            obj.server=types.SimpleNamespace(files={'index.html':b'abc'},server_port=9231)
            obj.send_header=lambda *a:None
            obj.send_response=lambda *a:None
            obj.close_connection=False
            writes=[]
            def send(stg):
                if stg==stage and issue:raise issue('kesinti')
                writes.append(stg)
            obj.end_headers=lambda:send('headers')
            obj.wfile=types.SimpleNamespace(write=lambda b:send('body'))
            msg=io.StringIO()
            try:
                with contextlib.redirect_stderr(msg):obj.do_GET()
            except OSError as e:
                assert type(e)==issue==OSError
            else:
                if issue:
                    assert issue!=OSError and obj.close_connection and 'yarıda' in msg.getvalue() and 'body' not in writes
                else:assert not msg.getvalue() and writes==['headers','body']
    print('GET 10 deneme, altı kesinti bildirildi, iki beklenmeyen hata korundu, iki yanıt tamamlandı.')
