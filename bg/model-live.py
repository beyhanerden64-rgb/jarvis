"""Yerel Ollama üzerinde yalnızca sabit bir test metni, hiçbir kullanıcı verisi yok."""
from pathlib import Path
import json, os, shutil, sys, tempfile, time
if os.environ.get('GITHUB_ACTIONS') != 'true':
    raise SystemExit('Bu test yalnız ayrılmış çalıştırıcı içindir.')
with tempfile.TemporaryDirectory() as tmp:
    shutil.copy(Path(__file__).resolve().parents[1]/'pc'/'jarvis_pc.py',tmp)
    sys.path.insert(0,tmp)
    import jarvis_pc as pc
    for i in range(2):
        t=time.monotonic()
        answer=pc.tool('yerel_model',['Türkiye’nin başkenti hangi şehirdir? Türkçe tek kelimeyle yanıtla.'],False)
        assert 'qwen2.5:7b'==answer['data']['model']
        print('Kontrol cevabı',repr(answer['text'][:60]))
        assert answer['text'].strip(' .!\n').casefold()=='ankara', 'Türkçe kontrol yanıtı doğrulanamadı'
        print('PASS Yerel Türkçe yanıt',i+1,answer['data']['model'],round((time.monotonic()-t)*1000),'ms')
