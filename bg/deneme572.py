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
                print('PASS yerel paket',len(files))
            finally:srv.shutdown();worker.join()
        else:
            print('Saturn 57.2.1 test · Ayrı bir tarayıcı profili önerilir. Kişisel anahtar girmeyin.')
            print('Önizleme',url,flush=True)
            print('Kapatmak için Ctrl+C. Üretim sürümü değiştirilmez.')
            webbrowser.open(url)
            try:srv.serve_forever()
            except KeyboardInterrupt:pass
