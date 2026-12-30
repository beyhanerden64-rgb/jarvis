"""Sadece aday önizlemesi. Eski sürümün sabit portlarını kullanma."""
from baslat import App,ThreadingHTTPServer,contents
import webbrowser,sys
from urllib.request import urlopen
from threading import Thread
if __name__=='__main__':
    if hasattr(sys.stdout,'reconfigure'):sys.stdout.reconfigure(encoding='utf8')
    files=contents()
    with ThreadingHTTPServer(('127.0.0.1',0),App) as srv:
        if srv.server_port in [18571,8080,8765]:raise SystemExit('Portu korumak için yeniden başlatın.')
        srv.files=files
        url='http://127.0.0.1:'+str(srv.server_port)+'/'
        if '--test' in sys.argv:
            worker=Thread(target=srv.serve_forever,daemon=True);worker.start()
            try:
                for f,raw in files.items():
                    with urlopen(url+f,timeout=8) as r:
                        if r.status!=200 or r.read()!=raw:raise RuntimeError(f)
                        mime={'.js':'text/javascript','.mjs':'text/javascript','.wasm':'application/wasm','.json':'application/json','.bin':'application/octet-stream','.onnx':'application/octet-stream'}
                        for suffix,want in mime.items():
                            if f.endswith(suffix) and r.headers.get_content_type()!=want:raise RuntimeError(f+' MIME')
                print('PASS yerel paket',len(files))
            finally:srv.shutdown();worker.join()
        else:
            print('Saturn 58.0.10 test · Ayrı bir tarayıcı profili önerilir. Kişisel anahtar girmeyin.')
            print('Önizleme',url,flush=True)
            print('Kapatmak için Ctrl+C. Üretim sürümü değiştirilmez.')
            webbrowser.open(url)
            try:srv.serve_forever()
            except KeyboardInterrupt:pass
