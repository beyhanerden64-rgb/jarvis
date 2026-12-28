"""Ayrılmış Windows çalıştırıcısında tek kullanımlık Ed25519 anahtarıyla prova."""
from pathlib import Path
import io, os, sys, tempfile
from unittest.mock import patch
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from cryptography.exceptions import InvalidSignature

with tempfile.TemporaryDirectory() as tmp:
    target = Path(tmp) / 'jarvis_pc.py'
    candidate = (Path(__file__).resolve().parents[1] / 'pc' / target.name).read_bytes()
    fixture = candidate.replace(b"VERSION = '9.8.2'", b"VERSION = '9.8.1'", 1)
    assert fixture != candidate
    target.write_bytes(fixture)
    sys.path.insert(0, tmp)
    import jarvis_pc as pc
    assert Path(pc.__file__).resolve() == target.resolve() and pc.VERSION == '9.8.1'
    key = Ed25519PrivateKey.generate()
    (target.parent / 'update-ed25519.pub').write_bytes(key.public_key().public_bytes_raw())
    signature = key.sign(candidate)
    backup = Path(str(target)+'.eski')
    def request(url, **kwargs):
        if url.endswith('.sig'):
            return io.BytesIO(signature)
        assert 'jarvis_pc.py?v=' in url
        return io.BytesIO(payload)
    with patch.object(pc.urllib.request, 'urlopen', side_effect=request), patch.object(pc.threading, 'Timer') as timer:
        payload = candidate+b'\n'
        try:
            pc.tool('kendini_guncelle', [], True)
            raise AssertionError('changed package accepted')
        except InvalidSignature:
            assert target.read_bytes() == fixture and not backup.exists()
            print('PASS invalid signature rejected before write')
        payload = candidate
        with patch.object(pc.os, 'replace', side_effect=PermissionError('test')):
            try:
                pc.tool('kendini_guncelle', [], True)
                raise AssertionError('write error ignored')
            except PermissionError:
                assert target.read_bytes()==fixture and not list(target.parent.glob('*.update'))
                print('PASS interrupted write, original intact')
        timer.assert_not_called()
        pc.tool('kendini_guncelle', [], True)
        timer.return_value.start.assert_called_once()
        assert target.read_bytes()==candidate and backup.read_bytes()==fixture
        print('PASS signed test update, restart request intercepted')
        os.replace(backup,target)
        assert target.read_bytes()==fixture
        compile(target.read_bytes(), str(target), 'exec')
        print('PASS restored fixture bytes')
