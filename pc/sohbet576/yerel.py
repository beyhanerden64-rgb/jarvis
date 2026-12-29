"""Testte ve yerel sohbette yalnız içeriği doğrulanmış yardımcıyı geçici klasöre alır."""
from pathlib import Path
from contextlib import contextmanager
import hashlib, importlib.util, tempfile
ROOT=Path(__file__).resolve().parent
DIGEST='076b7ac8c728e5ca6c9b4bd650533e73d2f581b31ef5f1af9962d1bf1098c9ea'
def require(ok,label):
    if not ok:raise ValueError(label)

def verify_code():
    b=(ROOT.parent/'jarvis_pc.py').read_bytes()
    require(hashlib.sha256(b).hexdigest()==DIGEST,'yardımcı değişmiş')
    return b

@contextmanager
def isolated():
    with tempfile.TemporaryDirectory(prefix='saturn-check-') as d:
        path=Path(d)/'yardimci.py'
        path.write_bytes(verify_code())
        spec=importlib.util.spec_from_file_location('saturn_check',path)
        helper=importlib.util.module_from_spec(spec)
        spec.loader.exec_module(helper)
        helper.WORK=d
        require(helper.VERSION=='9.8.5','sürüm')
        yield helper

