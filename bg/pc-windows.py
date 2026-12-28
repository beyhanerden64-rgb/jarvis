"""GERÇEK Windows'ta (GitHub windows-latest) bilgisayar yardımcısının film/pencere işlevleri. Taklit yok: Edge açılır, video çalar, Windows medya oturumundan okunur."""
import json, os, subprocess, sys, time, urllib.request
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'pc'))
import jarvis_pc as J
kal = 0
def ok(ad, v, d=''):
    global kal
    print(('ok   ' if v else 'FAIL ') + ad + (f'  → {str(d)[:220]}'), flush=True); kal += not v
def T(n, *a, onay=False):
    try:
        return J.tool(n, list(a), onay)
    except Exception as e:
        return {'text': 'HATA ' + type(e).__name__ + ': ' + str(e)[:300], 'hata': True}
V = os.path.join(J.HOME, 'Videos'); os.makedirs(V, exist_ok=True); open(os.path.join(V, 'Interstellar 2014.mkv'), 'wb').write(b'x')
dogrula=J.run_logged('dosya_ara',['interstellar'],False)
ok('Yardımcı doğrulanmış arşiv sonucunu taşır',dogrula.get('ok') is True and 'Interstellar 2014.mkv' in dogrula.get('text',''))
with open(os.path.join(J.WORK,'islem-kaydi.txt'),encoding='utf-8') as f:
    son=f.readlines()[-1].lower()
    ok('Son işlem kaydı sorguyu içermez','dosya_ara' in son and 'interstellar' not in son)
r = T('dosya_ara', 'interstellar'); ok('kişisel arşivde film bulunur', 'Interstellar 2014.mkv' in r['text'], r['text'])
H = os.path.join(J.WORK, 'film.html'); os.makedirs(J.WORK, exist_ok=True)
open(H, 'w', encoding='utf-8').write('<!doctype html><meta charset=utf-8><title>SaturnFilm</title><video id=v controls autoplay width=800></video><script>fetch("ses.wav").then(r=>r.blob()).then(b=>{v.src=URL.createObjectURL(b);v.play()});onkeydown=e=>{if(e.key==="f")document.title="SaturnFilm TAMEKRAN"};navigator.mediaSession.metadata=new MediaMetadata({title:"Nosferatu"})</script>')
import http.server, threading, wave, math, array
w = wave.open(os.path.join(J.WORK, 'ses.wav'), 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(8000); w.writeframes(array.array('h', [int(9000 * math.sin(i / 6)) for i in range(8000)]).tobytes() * 1800); w.close()
os.chdir(J.WORK); srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8123), http.server.SimpleHTTPRequestHandler); threading.Thread(target=srv.serve_forever, daemon=True).start()
edge = next((p for p in (r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe', r'C:\Program Files\Microsoft\Edge\Application\msedge.exe') if os.path.exists(p)), 'msedge')
subprocess.Popen([edge, '--no-first-run', '--autoplay-policy=no-user-gesture-required', 'http://127.0.0.1:8123/film.html'])
for _ in range(40):
    if J.find_win('saturnfilm'): break
    time.sleep(1)
ok('tarayıcı penceresi açıldı', bool(J.find_win('saturnfilm')), J._windows())
subprocess.Popen(['notepad.exe']); time.sleep(4)
r = T('pencere', 'odakla', 'SaturnFilm'); ok('film penceresi öne gelir (ölçülerek)', r.get('on') is True, r)
r = T('pencere', 'büyüt', 'SaturnFilm'); ok('pencere büyür', 'hata' not in r, r)
for _ in range(30):
    d = T('oynatici', 'durum')
    if d.get('data', {}).get('durum') == 'Playing': break
    time.sleep(1.5)
print('OTURUM', J.ps('Get-Service AudioSrv,Audiosrv,AudioEndpointBuilder | Format-Table -HideTableHeaders | Out-String; (Get-CimInstance Win32_OperatingSystem).Caption', 20))
e = T('ekran').get('image')
if os.environ.get('RESIM') and e: print('RSMPC ' + e)
ok('çalan film Windows’tan okunur', d.get('data', {}).get('durum') == 'Playing', d)
r = T('oynatici', 'durdur'); ok('“durdur” gerçekten duraklatır', r.get('data', {}).get('ok') is True, r)
r = T('oynatici', 'durdur'); ok('…iki kez söylenince yeniden başlatmaz', r.get('data', {}).get('durum') == 'Paused', r)
r = T('oynatici', 'oynat'); ok('“devam” oynatır', r.get('data', {}).get('ok') is True, r)
r = T('oynatici', 'ileri', '600'); ok('10 dakika ileri', r.get('data', {}).get('ok') is True, r)
r = T('oynatici', 'geri', '300'); ok('5 dakika geri', r.get('data', {}).get('ok') is True, r)
r = T('oynatici', 'tamekran'); time.sleep(1.5); print('PENCERE', [x for x in J._windows() if 'edge' in x[2]])
e = T('ekran').get('image')
if os.environ.get('RESIM') and e: print('RSMPC ' + e)
ok('tam ekran tuşu film penceresine ulaşır', bool(J.find_win('tamekran')), r)
r = T('pencere', 'monitor', 'SaturnFilm'); ok('tek monitörde dürüst cevap', 'Tek monitör' in r['text'] or 'taşındı' in r['text'], r)
r = T('url', 'https://example.com/'); ok('adres ön ekranda açılır', r.get('on') is True, r)
r = T('ses_ayarla', '50'); ok('ses ayarı', 'hata' not in r, r)
r = T('ekran'); ok('ekran görüntüsü alınır', len(r.get('image') or '') > 5000, len(r.get('image') or ''))
if os.environ.get('RESIM') and r.get('image'): print('RSMPC ' + r['image'])
r = T('kisayol', 'win+k'); ok('kablosuz ekran listesi kısayolu gönderilir', 'hata' not in r, r)
r = T('kapat', 'not defteri'); ok('onaysız program kapatılmaz', r.get('hata') and 'onay' in r['text'], r)
print('HATA' if kal else 'TÜMÜ GEÇTİ', flush=True); os._exit(1 if kal else 0)
