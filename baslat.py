"""Satürn deneme sürümünü yalnız bu bilgisayarda açar. Python 3.9+."""
import argparse, hashlib, json, mimetypes, re, sys, webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
ROOT = Path(__file__).resolve().parent

def contents():
    data = json.loads((ROOT / 'paket.json').read_text('utf-8'))
    if not data or 'index.html' not in data or 'sw.js' not in data:
        raise ValueError('Eksik paket listesi')
    files = {}
    for name, expected in data.items():
        path = (ROOT / name).resolve()
        if ROOT not in path.parents or not re.fullmatch(r'(?:(?:pc|gok|vad|zerre|zerre/ort|anatomi)/)?[\w.-]+',name):
            raise ValueError('Geçersiz yol')
        raw = path.read_bytes()
        if hashlib.sha256(raw).hexdigest() != expected:
            raise ValueError('Dosya bütünlüğü doğrulanamadı — '+name)
        files[name] = raw
    return files

class App(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.headers.get('Host') != '127.0.0.1:'+str(self.server.server_port):
            return self.send_error(403)
        path=urlsplit(self.path).path
        name='index.html' if path=='/' else path[1:]
        data=self.server.files.get(name)
        if data is None:
            return self.send_error(404)
        self.send_response(200)
        types={'.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.bin':'application/octet-stream','.onnx':'application/octet-stream','.wasm':'application/wasm','.html':'text/html','.webmanifest':'application/manifest+json'}
        mime=types.get(Path(name).suffix) or mimetypes.guess_type(name)[0] or 'application/octet-stream'
        self.send_header('Content-Type',mime)
        self.send_header('Cache-Control','no-cache')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Referrer-Policy','no-referrer')
        self.send_header('Content-Length',str(len(data)))
        self.end_headers()
        self.wfile.write(data)
    def log_message(self,*args):
        pass

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--kontrol',action='store_true')
    parser.add_argument('--pc',action='store_true',help='Mevcut yardımcıyla uyumlu 8080 portu')
    options=parser.parse_args()
    files=contents()
    print(len(files),'dosyanın bütünlük kontrolü geçti.')
    if options.kontrol:
        return
    port=8080 if options.pc else 18571
    with ThreadingHTTPServer(('127.0.0.1',port),App) as srv:
        srv.files=files
        url='http://127.0.0.1:'+str(port)+'/?surum=son'
        print('Satürn 58.0.10 deneme sürümü',url,flush=True)
        print('Kapatmak için Ctrl+C tuşlarına basın. Bu pencere açık kalmalıdır.')
        webbrowser.open(url)
        try:srv.serve_forever()
        except KeyboardInterrupt:pass
if __name__=='__main__':
    try:main()
    except (ValueError,OSError) as e:
        print('Başlatılamadı.',e)
        sys.exit(1)
