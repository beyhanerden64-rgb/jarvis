"""Katalog yalıtımı. Korumalı çerçevelerin kendi izinleri korunur. Çevrimdışı önbellek başka deneyde sınanır."""
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
class Local(SimpleHTTPRequestHandler):
    def send_head(self):
        path=Path(self.translate_path(self.path)).resolve()
        if path==Path('sw.js').resolve() or Path.cwd() not in (path,*path.parents):
            self.send_error(404)
            return None
        return super().send_head()
ThreadingHTTPServer(('127.0.0.1',8000),Local).serve_forever()
