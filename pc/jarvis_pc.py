# -*- coding: utf-8 -*-
"""JARVIS bilgisayar yardımcısı (Windows) — yalnızca Python standart kütüphanesi.

Yalnız bu bilgisayardan (127.0.0.1) erişilebilir. JARVIS web uygulaması komut gönderir; yardımcı yalnız izin
listesindeki işlemleri yapar. Tehlikeli işlemler (kapatma, PowerShell, silme, tarama, yedek, klavye) uygulamada
onaylanmadan çalışmaz. Telefon köprüsü açıksa, komutlar şifre anahtarıyla imzalanmış olarak GitHub Gist üzerinden gelir.
"""
import re
import urllib.parse
if __import__("os").name == "nt":
    import ctypes.wintypes
import base64, ctypes, datetime, hashlib, hmac, json, os, platform, secrets, shutil, socket, subprocess, sys, tempfile, threading, time, urllib.request, webbrowser, zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

VERSION = '9.8.5'
PORT = 8765
ORIGINS = {'https://beyhanerden64-rgb.github.io', 'http://localhost:8080', 'http://127.0.0.1:8080'}
HOME = os.path.expanduser('~')
BASE = os.path.dirname(os.path.abspath(__file__))
CONFIG = os.path.join(BASE, 'jarvis_pc.json')
WORK = os.path.join(HOME, 'Documents', 'JARVIS')
WIN = os.name == 'nt'
NO_WINDOW = 0x08000000 if WIN else 0

APPS = {  # izin listesi: sesli ad → komut
    'not defteri': 'notepad', 'notepad': 'notepad', 'hesap makinesi': 'calc', 'chrome': 'chrome', 'edge': 'msedge',
    'word': 'winword', 'excel': 'excel', 'powerpoint': 'powerpnt', 'paint': 'mspaint', 'dosyalar': 'explorer',
    'dosya gezgini': 'explorer', 'vscode': 'code', 'kod': 'code', 'ayarlar': 'ms-settings:', 'spotify': 'spotify:',
    'whatsapp': 'whatsapp:', 'telegram': 'tg:', 'görev yöneticisi': 'taskmgr', 'gorev yoneticisi': 'taskmgr',
    'kamera': 'microsoft.windows.camera:', 'takvim': 'outlookcal:', 'posta': 'outlookmail:', 'ekran alıntısı': 'ms-screenclip:',
    'firefox': 'firefox', 'teams': 'msteams:', 'zoom': 'zoommtg:', 'obs': 'obs64',
    # kurulu programı olmayan web uygulamaları: tarayıcıda açılır
    'instagram': 'https://www.instagram.com/', 'fizyovita instagram': 'https://www.instagram.com/fizyo_vitaaa/',
    'youtube': 'https://www.youtube.com/', 'youtube studio': 'https://studio.youtube.com/', 'gmail': 'https://mail.google.com/',
    'google': 'https://www.google.com/', 'haritalar': 'https://maps.google.com/', 'google haritalar': 'https://maps.google.com/',
    'whatsapp web': 'https://web.whatsapp.com/', 'facebook': 'https://www.facebook.com/', 'tiktok': 'https://www.tiktok.com/',
    'twitter': 'https://x.com/', 'x': 'https://x.com/', 'linkedin': 'https://www.linkedin.com/', 'drive': 'https://drive.google.com/',
    'google drive': 'https://drive.google.com/', 'takvim web': 'https://calendar.google.com/', 'satürn': 'https://beyhanerden64-rgb.github.io/jarvis/',
    'saturn': 'https://beyhanerden64-rgb.github.io/jarvis/', 'jarvis': 'https://beyhanerden64-rgb.github.io/jarvis/'
}
PROC = {'notepad': 'notepad.exe', 'chrome': 'chrome.exe', 'msedge': 'msedge.exe', 'winword': 'WINWORD.EXE', 'excel': 'EXCEL.EXE',
        'powerpnt': 'POWERPNT.EXE', 'mspaint': 'mspaint.exe', 'code': 'Code.exe', 'spotify:': 'Spotify.exe', 'whatsapp:': 'WhatsApp.exe',
        'calc': 'CalculatorApp.exe', 'firefox': 'firefox.exe', 'tg:': 'Telegram.exe', 'obs64': 'obs64.exe', 'taskmgr': 'Taskmgr.exe'}
RISKY = {'mcp_cagir', 'gev_kur', 'klasor_duzenle', 'klasor_geri_al', 'kendini_guncelle', 'nobet_onay', 'servis', 'kapat', 'powershell', 'temizlik_sil', 'tarama', 'yaz', 'yedekle', 'dosya_olustur', 'word_olustur', 'excel_olustur', 'donustur', 'tikla', 'kur', 'yazdir', 'surec_kapat', 'guc', 'dosya_tasi', 'dosya_kopyala', 'dosya_sil', 'dosya_kaydet'}
TEXT_EXT = ('.txt', '.md', '.csv', '.json', '.log', '.py', '.js', '.html', '.css', '.ini', '.xml', '.yaml', '.yml')


def load_cfg():
    try:
        with open(CONFIG, encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return {}


def save_cfg(c):
    if 'mcpServers' not in c:  # 9.5.0: Beyhan'ın elle eklediği MCP sunucuları, yardımcı ayar kaydederken silinmesin
        disk = load_cfg().get('mcpServers')
        if disk:
            c['mcpServers'] = disk
    fd, tmp = tempfile.mkstemp(dir=BASE, prefix='jarvis-', suffix='.tmp')
    try:
        with os.fdopen(fd, 'w', encoding='utf-8') as f:
            json.dump(c, f, ensure_ascii=False, indent=1)
            f.flush()
            os.fsync(f.fileno())
        os.replace(tmp, CONFIG)
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)


cfg = load_cfg()
if not cfg.get('kod'):
    a = secrets.token_hex(2).upper(); b = secrets.token_hex(2).upper()
    cfg['kod'] = f'{a}-{b}'
    save_cfg(cfg)
APPS.update({k.lower(): v for k, v in cfg.get('uygulamalar', {}).items()})


def fold(s):
    return str(s or '').lower().replace('ı', 'i').replace('ş', 's').replace('ğ', 'g').replace('ü', 'u').replace('ö', 'o').replace('ç', 'c').replace('İ', 'i').strip()


def _ps_err(err):
    """-EncodedCommand ile hata metni CLIXML gelebilir; okunur metne çevirir."""
    if err.lstrip().startswith('#< CLIXML'):
        import re, html
        parts = re.findall(r'<S S="Error">(.*?)</S>', err, re.S)
        err = html.unescape(''.join(parts)).replace('_x000D__x000A_', '\n').replace('_x000A_', '\n') if parts else ''
    return err.strip()


def ps(script, timeout=30):
    """PowerShell çalıştırır, çıktıyı döndürür. Betik base64 (-EncodedCommand) ile gider: tırnak/Türkçe karakter bozulmaz."""
    if not WIN:
        raise RuntimeError('Bu işlem yalnız Windows’ta çalışır.')
    full = "$ProgressPreference='SilentlyContinue'; [Console]::OutputEncoding=[Text.Encoding]::UTF8; $OutputEncoding=[Text.Encoding]::UTF8\n" + script
    enc = base64.b64encode(full.encode('utf-16-le')).decode()
    r = subprocess.run(['powershell', '-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', enc],
                       capture_output=True, timeout=timeout, creationflags=NO_WINDOW)
    out = r.stdout.decode('utf-8', 'replace') if r.stdout else ''
    err = _ps_err(r.stderr.decode('utf-8', 'replace')) if r.stderr else ''
    if r.returncode != 0 and not out.strip():
        raise RuntimeError((err or 'PowerShell hatası').strip()[:600])
    return out.strip()


PROTECTED = [os.path.realpath(x).lower() for x in filter(None, [os.environ.get('SystemRoot', r'C:\Windows'), os.environ.get('ProgramFiles'), os.environ.get('ProgramFiles(x86)'), os.environ.get('ProgramData')])] if os.name == 'nt' else ['/bin', '/sbin', '/usr', '/etc', '/boot', '/proc', '/sys']


def inside_home(path, write=False):
    """Tam erişim: okuma tüm yerel diskler; yazma sistem klasörleri dışında her yer (onaylı). Tam erişim kapalıysa yalnız kullanıcı klasörü."""
    if not path:
        return None
    p = os.path.realpath(os.path.expanduser(str(path).strip().strip('"')))
    if p.startswith('\\\\'):
        return None  # ağ paylaşımları yok
    if not cfg.get('tam_erisim', True):
        return p if p.startswith(os.path.realpath(HOME)) else None
    if write and any(p.lower() == r or p.lower().startswith(r + os.sep) for r in PROTECTED):
        return None  # sistem klasörlerine yazma/silme yok
    return p


def drives():
    if os.name == 'nt':
        return [f'{c}:\\' for c in 'CDEFGHIJKLMNOPQRSTUVWXYZ' if os.path.exists(f'{c}:\\')]
    return ['/']


def safe_name(n):
    n = ''.join(c for c in str(n) if c.isalnum() or c in ' ._-()çğıöşüÇĞİÖŞÜ').strip()[:80] or 'not'
    return n if os.path.splitext(n)[1].lower() in TEXT_EXT else n + '.txt'


def open_target(t):
    if WIN:
        os.startfile(t)  # noqa
    else:
        webbrowser.open(t)


def mem_info():
    if WIN:
        class MS(ctypes.Structure):
            _fields_ = [('l', ctypes.c_ulong), ('load', ctypes.c_ulong), ('total', ctypes.c_ulonglong), ('avail', ctypes.c_ulonglong),
                        ('tp', ctypes.c_ulonglong), ('ap', ctypes.c_ulonglong), ('tv', ctypes.c_ulonglong), ('av', ctypes.c_ulonglong), ('ae', ctypes.c_ulonglong)]
        m = MS(); m.l = ctypes.sizeof(MS)
        ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m))
        return m.load, m.total / 2**30, (m.total - m.avail) / 2**30
    try:
        info = dict(l.split(':', 1) for l in open('/proc/meminfo'))
        t = int(info['MemTotal'].split()[0]) / 2**20; a = int(info['MemAvailable'].split()[0]) / 2**20
        return round((t - a) / t * 100), t, t - a
    except Exception:
        return 0, 0, 0


def cpu_load():
    if WIN:
        # Çekirdek süresine boşta geçen süre dahildir. Büyük sistemlerde tüm işlemci grupları için CIM kullan.
        if 0 < (os.cpu_count() or 0) <= 64:
            try:
                def counters():
                    idle, kernel, user = (ctypes.c_ulonglong() for _ in range(3))
                    if not ctypes.windll.kernel32.GetSystemTimes(ctypes.byref(idle), ctypes.byref(kernel), ctypes.byref(user)):
                        raise OSError('İşlemci sayacı okunamadı')
                    return idle.value, kernel.value + user.value
                idle0, total0 = counters()
                time.sleep(0.25)
                idle1, total1 = counters()
                span, free = total1 - total0, idle1 - idle0
                if span > 0 and 0 <= free <= span:
                    return round(100 * (span - free) / span)
            except (AttributeError, OSError):
                pass
        try:
            measured = ps('(Get-CimInstance Win32_Processor | Measure-Object -Property LoadPercentage -Average).Average', 2)
            return int(float(measured)) if measured and measured.strip() else -1
        except Exception:
            return -1
    try:
        return int(os.getloadavg()[0] * 100 / (os.cpu_count() or 1))
    except Exception:
        return -1


def disk_text():
    root = os.environ.get('SystemDrive', 'C:') + '\\' if WIN else '/'
    d = shutil.disk_usage(root)
    return f'{d.used / 2**30:.0f}/{d.total / 2**30:.0f} GB (%{d.used * 100 // d.total})'


def key_press(vk):
    if not WIN:
        raise RuntimeError('Yalnız Windows')
    ctypes.windll.user32.keybd_event(vk, 0, 0, 0); ctypes.windll.user32.keybd_event(vk, 0, 2, 0)


BROWSERS = ('chrome.exe', 'msedge.exe', 'firefox.exe', 'brave.exe', 'opera.exe')


def _windows():
    """Görünür üst düzey pencereler: (hwnd, başlık, süreç adı)."""
    if not WIN:
        return []
    u, k = ctypes.windll.user32, ctypes.windll.kernel32
    out = []
    PROTO = ctypes.WINFUNCTYPE(ctypes.c_bool, ctypes.c_void_p, ctypes.c_void_p)

    def cb(h, _):
        if not u.IsWindowVisible(h):
            return True
        n = u.GetWindowTextLengthW(h)
        if n <= 0:
            return True
        b = ctypes.create_unicode_buffer(n + 1); u.GetWindowTextW(h, b, n + 1)
        pid = ctypes.c_ulong(); u.GetWindowThreadProcessId(h, ctypes.byref(pid))
        exe = ''
        hp = k.OpenProcess(0x1000, False, pid.value)
        if hp:
            buf = ctypes.create_unicode_buffer(520); sz = ctypes.c_ulong(520)
            if k.QueryFullProcessImageNameW(hp, 0, buf, ctypes.byref(sz)):
                exe = os.path.basename(buf.value).lower()
            k.CloseHandle(hp)
        out.append((h, b.value, exe))
        return True
    u.EnumWindows(PROTO(cb), 0)
    return out


def force_front(h):
    """Windows'un 'odak çalma engeli'ni aşıp pencereyi gerçekten öne getirir (arka plandaki yardımcı normalde bunu yapamaz)."""
    if not WIN or not h:
        return False
    u = ctypes.windll.user32
    if u.IsIconic(h):
        u.ShowWindow(h, 9)
    u.keybd_event(0xE8, 0, 0, 0); u.keybd_event(0xE8, 0, 2, 0)  # atanmamış tuş: ön plan kilidini açar (ALT tarayıcının “…” menüsünü seçiyor, sonraki tuş sayfaya gitmiyordu)
    fg = u.GetForegroundWindow()
    t1 = u.GetWindowThreadProcessId(fg, None); t2 = ctypes.windll.kernel32.GetCurrentThreadId()
    if t1 and t1 != t2:
        u.AttachThreadInput(t2, t1, True)
    u.BringWindowToTop(h); u.ShowWindow(h, 5); ok = bool(u.SetForegroundWindow(h))
    if t1 and t1 != t2:
        u.AttachThreadInput(t2, t1, False)
    return u.GetForegroundWindow() == h


def find_win(q, exes=None):
    q = fold(q)
    for h, t, e in _windows():
        if (not exes or e in exes) and (not q or q in fold(t) or q == fold(e).replace('.exe', '')):
            return h, t, e
    return None


def front_after_open(q='', exes=None, wait=6.0):
    """Açılan pencere gelene kadar bekler ve öne getirir; başlığını döndürür ('' = bulunamadı)."""
    end = time.time() + wait
    while time.time() < end:
        w = find_win(q, exes) if q else None
        if not w and exes:
            w = find_win('', exes)
        if w:
            if force_front(w[0]):
                return w[1]
        time.sleep(0.4)
    return ''


def oynatici(act, val=0):
    """Windows'un ortak medya oturumu (Netflix, YouTube, Spotify, VLC... hangi uygulama çalıyorsa): denetler ve SONUCU OKUYARAK doğrular."""
    call = {'durum': '', 'durdur': '$s.TryPauseAsync()', 'oynat': '$s.TryPlayAsync()', 'sonraki': '$s.TrySkipNextAsync()', 'onceki': '$s.TrySkipPreviousAsync()',
            'sar': f'$s.TryChangePlaybackPositionAsync([long]([Math]::Max(0, $t0 + {int(val)}) * 10000000))'}[act]
    out = ps("""Add-Type -AssemblyName System.Runtime.WindowsRuntime
$as = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function W($o, $t) { $k = $as.MakeGenericMethod($t).Invoke($null, @($o)); $null = $k.Wait(6000); $k.Result }
$M = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager,Windows.Media.Control,ContentType=WindowsRuntime]
$P = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties,Windows.Media.Control,ContentType=WindowsRuntime]
$m = W ($M::RequestAsync()) $M; $s = $m.GetCurrentSession(); if (-not $s) { Write-Output 'YOK'; exit }
function Konum { $l = $s.GetTimelineProperties(); $p = $l.Position.TotalSeconds; if ("$($s.GetPlaybackInfo().PlaybackStatus)" -eq 'Playing' -and $l.LastUpdatedTime.Year -gt 2000) { $p += ([DateTimeOffset]::Now - $l.LastUpdatedTime).TotalSeconds }; [int]$p }
$t0 = Konum; $kabul = $true
""" + (f"$kabul = W ({call}) ([bool]); Start-Sleep -Milliseconds 1200\n" if call else '') +
             """$b = ''; try { $b = (W ($s.TryGetMediaPropertiesAsync()) $P).Title } catch {}
Write-Output ("$kabul|" + $s.GetPlaybackInfo().PlaybackStatus + '|' + $t0 + '|' + (Konum) + '|' + $s.SourceAppUserModelId + '|' + $b)""", 25)
    if out.strip() == 'YOK' or out.count('|') < 5:
        return None
    k, st, once, now, app, ad = out.strip().splitlines()[-1].split('|', 5)
    return {'kabul': k == 'True', 'durum': st, 'once': int(once), 'konum': int(now), 'uygulama': app, 'ad': ad}


def sayfa_odak(h):
    """Klavye odağını adres çubuğundan sayfanın içine alır (tıklamadan: tıklama filmi durdururdu)."""
    u, L = ctypes.windll.user32, []
    CB = ctypes.WINFUNCTYPE(ctypes.c_bool, ctypes.c_void_p, ctypes.c_void_p)

    def cb(c, _):
        b = ctypes.create_unicode_buffer(80); u.GetClassNameW(c, b, 80)
        if b.value == 'Chrome_RenderWidgetHostHWND' and u.IsWindowVisible(c):
            L.append(c)
        return True
    u.EnumChildWindows(h, CB(cb), 0)
    if not L:
        return False
    t1, t2 = u.GetWindowThreadProcessId(h, None), ctypes.windll.kernel32.GetCurrentThreadId()
    u.AttachThreadInput(t2, t1, True); u.SetFocus(L[0]); u.AttachThreadInput(t2, t1, False)
    return True


def diger_monitor(q):
    """Pencereyi öbür monitöre taşır ve orada büyütür; taşındığını konumundan doğrular."""
    w = find_win(q)
    if not w:
        raise ValueError(f'“{q}” adlı pencere bulunamadı')
    u, wt = ctypes.windll.user32, ctypes.wintypes
    mons = []
    CB = ctypes.WINFUNCTYPE(ctypes.c_int, ctypes.c_void_p, ctypes.c_void_p, ctypes.POINTER(wt.RECT), ctypes.c_void_p)
    u.EnumDisplayMonitors(None, None, CB(lambda h, d, r, l: mons.append((r.contents.left, r.contents.top, r.contents.right, r.contents.bottom)) or 1), 0)
    if len(mons) < 2:
        return {'text': 'Tek monitör bağlı; taşınacak ikinci ekran yok.', 'data': {'monitor': len(mons)}}
    r = wt.RECT(); u.GetWindowRect(w[0], ctypes.byref(r)); cx, cy = (r.left + r.right) // 2, (r.top + r.bottom) // 2
    i = next((n for n, m in enumerate(mons) if m[0] <= cx < m[2] and m[1] <= cy < m[3]), 0); m = mons[(i + 1) % len(mons)]
    u.ShowWindow(w[0], 9); u.MoveWindow(w[0], m[0] + 40, m[1] + 40, 900, 600, True); u.ShowWindow(w[0], 3); force_front(w[0]); time.sleep(0.4)
    u.GetWindowRect(w[0], ctypes.byref(r)); cx = (r.left + r.right) // 2
    if not (m[0] <= cx < m[2]):
        raise RuntimeError('Pencere öbür monitöre geçmedi')
    return {'text': f'“{w[1]}” öbür monitöre taşındı', 'data': {'monitor': len(mons)}}


def close_by_title(q):
    """Başlığında q geçen pencereyi kapatır. Tarayıcıdaysa yalnız o sekmeyi (Ctrl+W), değilse pencereyi."""
    w = find_win(q)
    if not w:
        return ''
    h, t, e = w
    if e in BROWSERS:
        force_front(h); time.sleep(0.25)
        u = ctypes.windll.user32
        u.keybd_event(0x11, 0, 0, 0); u.keybd_event(0x57, 0, 0, 0); u.keybd_event(0x57, 0, 2, 0); u.keybd_event(0x11, 0, 2, 0)
    else:
        ctypes.windll.user32.PostMessageW(h, 0x0010, 0, 0)  # WM_CLOSE
    time.sleep(0.8)
    return t


def screenshot():
    path = os.path.join(WORK, 'Ekran', datetime.datetime.now().strftime('ekran-%Y%m%d-%H%M%S.jpg'))
    os.makedirs(os.path.dirname(path), exist_ok=True)
    try:
        geo = _ps_shot(path)
    except Exception as e:
        if not WIN:
            raise
        log_line = str(e)
        try:
            return _gdi_shot(path)
        except Exception as e2:
            raise RuntimeError(f'Ekran görüntüsü alınamadı. PowerShell: {log_line[:200]} · GDI: {e2}')
    try:
        left, top, width, height = [int(x) for x in geo.strip().splitlines()[-1].split(',')]
    except Exception:
        left = top = 0; width = height = 0
    with open(path, 'rb') as f:
        return path, base64.b64encode(f.read()).decode(), {'left': left, 'top': top, 'width': width, 'height': height}


def _ps_shot(path):
    return ps(f"""Add-Type -AssemblyName System.Windows.Forms,System.Drawing
Add-Type -Name U -Namespace W -MemberDefinition '[DllImport("user32.dll")] public static extern bool SetProcessDPIAware();'
[W.U]::SetProcessDPIAware() | Out-Null
$b=[System.Windows.Forms.SystemInformation]::VirtualScreen
$bmp=New-Object System.Drawing.Bitmap $b.Width,$b.Height
$g=[System.Drawing.Graphics]::FromImage($bmp); $g.CopyFromScreen($b.Left,$b.Top,0,0,$bmp.Size)
$s=[Math]::Min(1.0,1568/[Math]::Max($b.Width,$b.Height)); $w=[int]($b.Width*$s); $h=[int]($b.Height*$s)
$o=New-Object System.Drawing.Bitmap $bmp,$w,$h
$codec=[System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders()|?{{$_.MimeType -eq 'image/jpeg'}}
$p=New-Object System.Drawing.Imaging.EncoderParameters 1; $p.Param[0]=New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality,[long]80)
$o.Save('{path}',$codec,$p)
Write-Output ("$($b.Left),$($b.Top),$($b.Width),$($b.Height)")""", 30)


def _gdi_shot(path):
    """PowerShell çalışmazsa yedek: Windows GDI ile ekranı alıp PNG kaydeder (yalnız Python standart kitaplığı)."""
    import struct, zlib
    u32, g32 = ctypes.windll.user32, ctypes.windll.gdi32
    try:
        u32.SetProcessDPIAware()
    except Exception:
        pass
    left, top = u32.GetSystemMetrics(76), u32.GetSystemMetrics(77)
    width, height = u32.GetSystemMetrics(78), u32.GetSystemMetrics(79)
    k = min(1.0, 1568 / max(width, height)); w, h = max(1, int(width * k)), max(1, int(height * k))
    sdc = u32.GetDC(0); mdc = g32.CreateCompatibleDC(sdc); bmp = g32.CreateCompatibleBitmap(sdc, w, h)
    g32.SelectObject(mdc, bmp); g32.SetStretchBltMode(mdc, 4)
    g32.StretchBlt(mdc, 0, 0, w, h, sdc, left, top, width, height, 0x00CC0020)
    class BIH(ctypes.Structure):
        _fields_ = [('biSize', ctypes.c_uint32), ('biWidth', ctypes.c_int32), ('biHeight', ctypes.c_int32), ('biPlanes', ctypes.c_uint16), ('biBitCount', ctypes.c_uint16),
                    ('biCompression', ctypes.c_uint32), ('biSizeImage', ctypes.c_uint32), ('biXPelsPerMeter', ctypes.c_int32), ('biYPelsPerMeter', ctypes.c_int32), ('biClrUsed', ctypes.c_uint32), ('biClrImportant', ctypes.c_uint32)]
    bi = BIH(ctypes.sizeof(BIH), w, -h, 1, 32, 0, 0, 0, 0, 0, 0)
    buf = ctypes.create_string_buffer(w * h * 4)
    g32.GetDIBits(mdc, bmp, 0, h, buf, ctypes.byref(bi), 0)
    g32.DeleteObject(bmp); g32.DeleteDC(mdc); u32.ReleaseDC(0, sdc)
    raw, rowlen = buf.raw, w * 4
    rows = bytearray()
    for y in range(h):
        r = raw[y * rowlen:(y + 1) * rowlen]
        rgb = bytearray(w * 3); rgb[0::3] = r[2::4]; rgb[1::3] = r[1::4]; rgb[2::3] = r[0::4]
        rows += b'\x00' + rgb
    chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(bytes(rows), 6)) + chunk(b'IEND', b'')
    path = path[:-4] + '.png'
    with open(path, 'wb') as f:
        f.write(png)
    return path, base64.b64encode(png).decode(), {'left': left, 'top': top, 'width': width, 'height': height}


# ---------- İndirilenler düzenleyici: kopya/tür analizi, onaylı taşıma (asla silmez), geri alma ----------
TIDY_CATS = {
    'Belgeler': {'pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv', 'odt', 'rtf', 'md', 'json', 'xml'},
    'Görseller': {'jpg', 'jpeg', 'png', 'gif', 'webp', 'heic', 'bmp', 'svg', 'tif', 'tiff'},
    'Videolar': {'mp4', 'mov', 'avi', 'mkv', 'webm', 'wmv', 'm4v'},
    'Müzik': {'mp3', 'wav', 'm4a', 'ogg', 'flac', 'aac'},
    'Kurulumlar': {'exe', 'msi', 'msix', 'appx', 'appxbundle', 'msixbundle'},
    'Arşivler': {'zip', 'rar', '7z', 'tar', 'gz', 'bz2', 'xz'},
    'Disk Görüntüleri': {'iso', 'vdi', 'vhd', 'vhdx', 'vmdk', 'img', 'ova'},
    'Kod ve Betikler': {'py', 'js', 'html', 'htm', 'css', 'ps1', 'bat', 'cmd', 'sh', 'ts'},
}


def _tidy_root(a0):
    k = fold(a0 or 'indirilenler')
    if k in ('indirilenler', 'downloads', ''):
        return os.path.join(HOME, 'Downloads')
    raise ValueError('Şimdilik yalnız İndirilenler klasörü düzenlenebilir.')


def _fhash(path, size):
    h = hashlib.sha1()
    with open(path, 'rb') as f:
        if size <= 64 * 1024 * 1024:
            for b in iter(lambda: f.read(1 << 20), b''):
                h.update(b)
        else:  # büyük dosya: baş + son 8 MB + boyut
            h.update(f.read(8 << 20)); f.seek(-(8 << 20), 2); h.update(f.read(8 << 20)); h.update(str(size).encode())
    return h.hexdigest()


def _tidy_scan(root):
    files = []
    for n in os.listdir(root):
        p = os.path.join(root, n)
        if not os.path.isfile(p) or n.lower() in ('desktop.ini', 'thumbs.db') or n.startswith('~$') or n.endswith(('.crdownload', '.part', '.tmp')):
            continue
        try:
            st = os.stat(p)
        except OSError:
            continue
        ext = n.rsplit('.', 1)[-1].lower() if '.' in n else ''
        cat = next((c for c, exts in TIDY_CATS.items() if ext in exts), 'Diğer')
        files.append({'n': n, 'p': p, 'size': st.st_size, 'mtime': st.st_mtime, 'ext': ext, 'cat': cat})
    by_size = {}
    for f in files:
        if f['size'] > 0:
            by_size.setdefault(f['size'], []).append(f)
    dups = []
    for group in by_size.values():
        if len(group) < 2:
            continue
        by_h = {}
        for f in group:
            try:
                by_h.setdefault(_fhash(f['p'], f['size']), []).append(f)
            except OSError:
                pass
        for same in by_h.values():
            if len(same) > 1:
                same.sort(key=lambda f: (len(f['n']), f['mtime']))  # en kısa ad (kopya ekisiz) ve en eski korunur
                dups.extend(same[1:])
    return files, dups


def _hb(n):
    for u in ('B', 'KB', 'MB', 'GB'):
        if n < 1024:
            return f'{n:.0f} {u}'
        n /= 1024
    return f'{n:.1f} TB'


def folder_tidy(name, a0, onay):
    root = _tidy_root(a0)
    if name == 'klasor_geri_al':
        if not onay:
            raise PermissionError('Bu işlem için uygulamada onay gerekiyor.')
        logs = sorted(x for x in os.listdir(WORK) if x.startswith('duzenle-') and x.endswith('.json')) if os.path.isdir(WORK) else []
        if not logs:
            return {'text': 'Geri alınacak düzenleme kaydı yok.'}
        with open(os.path.join(WORK, logs[-1]), encoding='utf-8') as f:
            moves = json.load(f)
        back = 0
        for m in reversed(moves):
            if os.path.exists(m['to']) and not os.path.exists(m['from']):
                shutil.move(m['to'], m['from']); back += 1
        os.rename(os.path.join(WORK, logs[-1]), os.path.join(WORK, logs[-1] + '.geri-alindi'))
        for d in list(TIDY_CATS) + ['Diğer', '_Kopyalar']:
            dp = os.path.join(root, d)
            try:
                if os.path.isdir(dp) and not os.listdir(dp):
                    os.rmdir(dp)
            except OSError:
                pass
        return {'text': f'Geri alındı: {back} dosya eski yerine döndü.'}
    files, dups = _tidy_scan(root)
    dupset = {f['p'] for f in dups}
    if name == 'klasor_analiz':
        cats = {}
        for f in files:
            c = cats.setdefault(f['cat'], [0, 0]); c[0] += 1; c[1] += f['size']
        old_inst = [f for f in files if f['cat'] == 'Kurulumlar' and time.time() - f['mtime'] > 30 * 86400]
        zips_done = [f for f in files if f['ext'] == 'zip' and os.path.isdir(os.path.join(root, f['n'][:-4]))]
        big = sorted(files, key=lambda f: -f['size'])[:5]
        lines = [f'🗂 İNDİRİLENLER: {len(files)} dosya · {_hb(sum(f["size"] for f in files))}']
        lines += [f'• {c}: {v[0]} dosya, {_hb(v[1])}' for c, v in sorted(cats.items(), key=lambda x: -x[1][1])]
        lines.append(f'Kopyalar: {len(dups)} dosya, {_hb(sum(f["size"] for f in dups))} boşaltılabilir' + (' — ör. ' + ', '.join(f['n'] for f in dups[:4]) if dups else ''))
        if old_inst:
            lines.append(f'30 günden eski kurulum dosyası: {len(old_inst)} ({_hb(sum(f["size"] for f in old_inst))}) — program kurulduysa gereksiz')
        if zips_done:
            lines.append(f'Zaten açılmış ZIP: {len(zips_done)} ({_hb(sum(f["size"] for f in zips_done))})')
        lines.append('En büyükler: ' + ', '.join(f'{f["n"]} ({_hb(f["size"])})' for f in big))
        return {'text': '\n'.join(lines), 'data': {'files': len(files), 'dups': len(dups)}}
    if not onay:
        raise PermissionError('Bu işlem için uygulamada onay gerekiyor.')
    moves = []
    for f in files:
        dest_dir = os.path.join(root, '_Kopyalar' if f['p'] in dupset else f['cat'])
        os.makedirs(dest_dir, exist_ok=True)
        dest = os.path.join(dest_dir, f['n'])
        i = 1
        while os.path.exists(dest):
            stem, dot, ext = f['n'].rpartition('.')
            dest = os.path.join(dest_dir, f'{stem or f["n"]} ({i}){dot}{ext}' if dot else f'{f["n"]} ({i})'); i += 1
        try:
            shutil.move(f['p'], dest); moves.append({'from': f['p'], 'to': dest})
        except OSError:
            pass  # kullanımda olan dosya atlanır
    os.makedirs(WORK, exist_ok=True)
    with open(os.path.join(WORK, time.strftime('duzenle-%Y%m%d-%H%M%S.json')), 'w', encoding='utf-8') as f:
        json.dump(moves, f, ensure_ascii=False)
    return {'text': f'✓ {len(moves)} dosya klasörlere taşındı ({len([m for m in moves if "_Kopyalar" in m["to"]])} kopya “_Kopyalar”a). Hiçbir şey silinmedi; “indirilenleri geri al” ile eski hâline döner.'}


# ---------------------------------------------------------------------------
# 9.5.0 — MCP İSTEMCİSİ (Model Context Protocol, stdio). Yalnız Beyhan'ın BU bilgisayardaki jarvis_pc.json dosyasına
# kendi eklediği sunucular çalışır (Claude Desktop ile aynı biçim):
#   "mcpServers": { "dosyalar": { "command": "npx", "args": ["-y", "@modelcontextprotocol/server-filesystem", "C:\\Users\\Beyhan\\Belgeler"] } }
# Telefondan/uygulamadan sunucu EKLENEMEZ (eşleştirme yalnız belirli anahtarları yazar). Her araç çağrısı onay ister (RISKY).
# Protokol: JSON-RPC 2.0, satır satır; initialize → notifications/initialized → tools/list · tools/call. Bağımlılık yok (yalnız standart kütüphane).
# ---------------------------------------------------------------------------
import queue as _queue


class McpServer:
    PROTO = '2025-06-18'

    def __init__(self, name, spec):
        self.name, self.spec = name, spec or {}
        self.p, self.q, self.n, self.lock, self.tools, self.info = None, None, 0, threading.Lock(), None, {}

    def alive(self):
        return self.p is not None and self.p.poll() is None

    def start(self):
        if self.alive():
            return
        cmd0 = str(self.spec.get('command') or '').strip()
        if not cmd0:
            raise RuntimeError('sunucu tanımında "command" yok')
        exe = shutil.which(cmd0) or cmd0
        argv = [exe] + [str(x) for x in (self.spec.get('args') or [])]
        if WIN and exe.lower().endswith(('.cmd', '.bat')):
            argv = ['cmd', '/c'] + argv
        env = dict(os.environ)
        env.update({str(k): str(v) for k, v in (self.spec.get('env') or {}).items()})
        flags = 0x08000000 if WIN else 0  # CREATE_NO_WINDOW
        self.p = subprocess.Popen(argv, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, env=env,
                                  cwd=self.spec.get('cwd') or HOME, creationflags=flags)
        self.q = _queue.Queue()
        threading.Thread(target=self._reader, daemon=True).start()
        r = self.rpc('initialize', {'protocolVersion': self.PROTO, 'capabilities': {}, 'clientInfo': {'name': 'SATURN', 'version': VERSION}}, 30)
        self.info = r.get('serverInfo') or {}
        self._send({'jsonrpc': '2.0', 'method': 'notifications/initialized'})
        self.tools = None

    def _send(self, msg):
        self.p.stdin.write((json.dumps(msg, ensure_ascii=False) + '\n').encode('utf-8'))
        self.p.stdin.flush()

    def _reader(self):
        p, q = self.p, self.q
        for line in iter(p.stdout.readline, b''):
            try:
                m = json.loads(line.decode('utf-8', 'replace'))
            except Exception:
                continue
            if 'method' in m and 'id' in m:  # sunucudan istek (sampling/roots…): desteklenmiyor → açıkça reddet, asılı kalmasın
                try:
                    self._send({'jsonrpc': '2.0', 'id': m['id'], 'error': {'code': -32601, 'message': 'SATÜRN bu isteği desteklemiyor'}})
                except Exception:
                    pass
            elif 'id' in m:
                q.put(m)
        q.put(None)

    def rpc(self, method, params, timeout=60):
        with self.lock:
            self.n += 1
            i = self.n
            self._send({'jsonrpc': '2.0', 'id': i, 'method': method, 'params': params})
            end = time.time() + timeout
            while True:
                left = end - time.time()
                if left <= 0:
                    raise TimeoutError(f'{self.name}: {method} {timeout} sn içinde cevap vermedi')
                try:
                    m = self.q.get(timeout=left)
                except _queue.Empty:
                    continue
                if m is None:
                    raise RuntimeError(f'{self.name}: sunucu kapandı')
                if m.get('id') != i:
                    continue
                if 'error' in m:
                    e = m['error'] or {}
                    raise RuntimeError(f"{self.name}: {e.get('message', 'hata')} ({e.get('code', '?')})")
                return m.get('result') or {}

    def list_tools(self):
        self.start()
        if self.tools is None:
            out, cur = [], None
            for _ in range(20):
                r = self.rpc('tools/list', {'cursor': cur} if cur else {}, 30)
                out += r.get('tools') or []
                cur = r.get('nextCursor')
                if not cur:
                    break
            self.tools = out
        return self.tools

    def call(self, tool, args):
        self.start()
        r = self.rpc('tools/call', {'name': tool, 'arguments': args}, 120)
        texts, image = [], None
        for c in r.get('content') or []:
            t = c.get('type')
            if t == 'text':
                texts.append(str(c.get('text', '')))
            elif t == 'image' and not image:
                image = c.get('data')
            elif t == 'resource':
                res = c.get('resource') or {}
                texts.append(str(res.get('text') or res.get('uri') or ''))
        if r.get('structuredContent') is not None and not texts:
            texts.append(json.dumps(r['structuredContent'], ensure_ascii=False))
        txt = '\n'.join(x for x in texts if x)[:12000] or '(boş sonuç)'
        return {'text': ('HATA — ' if r.get('isError') else '') + txt, **({'image': image} if image else {})}

    def stop(self):
        try:
            if self.alive():
                self.p.terminate()
        except Exception:
            pass


MCP = {}


def mcp_servers():
    conf = (load_cfg().get('mcpServers') or {}) if isinstance(load_cfg().get('mcpServers'), dict) else {}
    for k in list(MCP):
        if k not in conf or MCP[k].spec != conf[k]:
            MCP.pop(k).stop()
    for k, v in conf.items():
        if k not in MCP and isinstance(v, dict) and not v.get('disabled'):
            MCP[k] = McpServer(k, v)
    return MCP


def mcp_list():
    S = mcp_servers()
    if not S:
        return {'text': 'MCP sunucusu tanımlı değil. Bilgisayarda yardımcı klasöründeki jarvis_pc.json dosyasına "mcpServers" bölümü ekle '
                        '(Claude Desktop ile aynı biçim), sonra yardımcıyı yeniden başlat. Örnek: {"mcpServers": {"dosyalar": {"command": "npx", '
                        '"args": ["-y", "@modelcontextprotocol/server-filesystem", "C:\\\\Users\\\\Beyhan\\\\Belgeler"]}}}', 'data': {'servers': []}}
    lines, data = [], []
    for k, s in S.items():
        try:
            tl = s.list_tools()
            lines.append(f"● {k} ({(s.info or {}).get('name', '')} {(s.info or {}).get('version', '')}): {len(tl)} araç")
            for t in tl[:40]:
                ro = ((t.get('annotations') or {}).get('readOnlyHint') is True)
                lines.append(f"   - {t.get('name')}{' [salt okunur]' if ro else ''}: {str(t.get('description') or '')[:140]}")
            data.append({'ad': k, 'araclar': [{'ad': t.get('name'), 'aciklama': str(t.get('description') or '')[:300], 'girdi': t.get('inputSchema') or {}} for t in tl]})
        except Exception as e:
            lines.append(f'○ {k}: çalışmıyor — {e}')
            data.append({'ad': k, 'hata': str(e)})
    return {'text': '\n'.join(lines), 'data': {'servers': data}}


def mcp_call(srv, tl, raw, onay):
    if not onay:
        raise PermissionError('Bu işlem için uygulamada onay gerekiyor.')
    S = mcp_servers()
    if srv not in S:
        raise ValueError(f'“{srv}” adlı MCP sunucusu jarvis_pc.json içinde yok (tanımlı: {", ".join(S) or "hiçbiri"})')
    try:
        args = json.loads(raw) if str(raw or '').strip() else {}
        if not isinstance(args, dict):
            raise ValueError
    except Exception:
        raise ValueError('araç argümanı JSON nesnesi olmalı, ör. {"path": "C:\\\\Users"}')
    try:
        return S[srv].call(tl, args)
    except (TimeoutError, RuntimeError, BrokenPipeError, OSError) as e:
        S[srv].stop()  # bozulan sunucu bir sonraki çağrıda temiz başlar
        raise RuntimeError(str(e))


# ---- God's Eye View (bilawalsidhu/gods-eye-view, MIT): canlı 3B dünya (uçak, gemi, uydu, deprem, hava) — bu bilgisayarda ÜCRETSİZ çalışır ----
GEV_URL = 'http://localhost:4173'
GEV_REPO = 'https://github.com/bilawalsidhu/gods-eye-view.git'


def gev_dir():
    return load_cfg().get('gevDir') or os.path.join(HOME, 'gods-eye-view')


def gev_up(t=2.0):
    try:
        urllib.request.urlopen(GEV_URL + '/', timeout=t).read(64)
        return True
    except Exception:
        return False


def _gev_mcp_kaydet(d):
    c = load_cfg(); ms = c.get('mcpServers') if isinstance(c.get('mcpServers'), dict) else {}
    ms['gods-eye-view'] = {'command': shutil.which('node') or 'node', 'args': [os.path.join(d, 'server', 'mcp', 'stdio.js'), '--api-base', GEV_URL]}
    c['mcpServers'] = ms; c['gevDir'] = d; save_cfg(c)


def gev_durum():
    d = gev_dir(); kurulu = os.path.isfile(os.path.join(d, 'package.json')); acik = gev_up()
    nv = ''
    try:
        nv = subprocess.run(['node', '-v'], capture_output=True, text=True, timeout=10, creationflags=NO_WINDOW if WIN else 0).stdout.strip()
    except Exception:
        pass
    return {'text': f"God's Eye View: {'kurulu' if kurulu else 'kurulu değil'} ({d}) · {'ÇALIŞIYOR ' + GEV_URL if acik else 'çalışmıyor'} · Node {nv or 'yok'}",
            'data': {'kurulu': kurulu, 'acik': acik, 'url': GEV_URL, 'node': nv, 'klasor': d}}


def gev_kur():
    d = gev_dir(); git, npm = shutil.which('git'), shutil.which('npm')
    if not git or not npm:
        raise RuntimeError('Kurulum için bu bilgisayarda Git ve Node.js 24 gerekli (ücretsiz): git-scm.com ve nodejs.org → “24 LTS”. Kurduktan sonra yardımcıyı yeniden başlat.')
    nv = subprocess.run(['node', '-v'], capture_output=True, text=True, timeout=10, creationflags=NO_WINDOW if WIN else 0).stdout.strip()
    if not nv.startswith('v24.'):
        raise RuntimeError(f"God's Eye View Node.js 24 ister, bu bilgisayarda {nv or 'Node yok'}. nodejs.org → Node 24 LTS kur, sonra tekrar “god's eye kur” de.")
    log = []
    if not os.path.isfile(os.path.join(d, 'package.json')):
        r = subprocess.run([git, 'clone', '--depth', '1', GEV_REPO, d], capture_output=True, text=True, timeout=900, creationflags=NO_WINDOW if WIN else 0)
        if r.returncode:
            raise RuntimeError('İndirme başarısız: ' + (r.stderr or r.stdout)[-400:])
        log.append('indirildi')
    else:
        r = subprocess.run([git, '-C', d, 'pull', '--ff-only'], capture_output=True, text=True, timeout=300, creationflags=NO_WINDOW if WIN else 0); log.append('güncellendi' if not r.returncode else 'güncelleme atlandı')
    r = subprocess.run([npm, 'ci'], cwd=d, capture_output=True, text=True, timeout=1800, shell=WIN, creationflags=NO_WINDOW if WIN else 0)
    if r.returncode:
        raise RuntimeError('Paket kurulumu başarısız: ' + (r.stderr or r.stdout)[-400:])
    log.append('paketler kuruldu'); _gev_mcp_kaydet(d); log.append('Satürn’e MCP olarak bağlandı')
    return {'text': "God's Eye View kuruldu: " + ', '.join(log) + '. “god\'s eye aç” de.'}


def gev_baslat():
    if gev_up():
        return {'text': "God's Eye View zaten çalışıyor: " + GEV_URL, 'data': {'url': GEV_URL}}
    d = gev_dir()
    if not os.path.isfile(os.path.join(d, 'package.json')):
        raise RuntimeError("God's Eye View bu bilgisayarda kurulu değil — “god's eye kur” de.")
    npm = shutil.which('npm') or 'npm'
    subprocess.Popen([npm, 'run', 'dev'], cwd=d, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, shell=WIN,
                     creationflags=(NO_WINDOW | 0x00000200) if WIN else 0)  # pencere yok + yeni süreç grubu (yardımcı kapanınca da çalışır)
    for _ in range(90):
        if gev_up(1.0):
            if 'gods-eye-view' not in (load_cfg().get('mcpServers') or {}):
                _gev_mcp_kaydet(d)
            return {'text': "God's Eye View başlatıldı: " + GEV_URL, 'data': {'url': GEV_URL}}
        time.sleep(1)
    raise RuntimeError("God's Eye View 90 sn içinde açılmadı — klasörde “npm run doctor” çalıştırıp hatayı gör.")


def gev_sor(tl, raw):
    """Yalnız SALT OKUNUR God's Eye View sorguları (uçak, gemi, uydu, deprem, hava…) onaysız; değiştiren araçlar mcp_cagir + onay ister."""
    S = mcp_servers()
    if 'gods-eye-view' not in S:
        if os.path.isfile(os.path.join(gev_dir(), 'package.json')):
            _gev_mcp_kaydet(gev_dir()); S = mcp_servers()
        else:
            raise RuntimeError("God's Eye View kurulu değil — “god's eye kur” de.")
    if not gev_up():
        gev_baslat()
    tools = {t.get('name'): t for t in S['gods-eye-view'].list_tools()}
    if tl not in tools:
        raise ValueError(f"“{tl}” diye bir God's Eye View aracı yok. Var olanlar: {', '.join(sorted(tools))}")
    if ((tools[tl].get('annotations') or {}).get('readOnlyHint')) is not True:
        raise PermissionError('Bu araç bilgi okumaz, değişiklik yapar — mcp_cagir ile onaylı çalıştır.')
    return mcp_call('gods-eye-view', tl, raw, True)


import atexit as _atexit
_atexit.register(lambda: [s.stop() for s in MCP.values()])


def verify_update(code):
    """Kurulumun yerel olarak sabitlediği imza anahtarı. Ağdan anahtar alınmaz."""
    trusted = os.path.join(BASE, 'update-ed25519.pub')
    if not os.path.isfile(trusted):
        raise ValueError('Güvenilen güncelleme anahtarı yok. Doğrulanmış paketi elle yükleyin.')
    try:
        from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey
    except ImportError:
        raise ValueError('İmza denetimi için cryptography gerekli. Kurulum yapılmadı.')
    with open(trusted, 'rb') as f:
        public = Ed25519PublicKey.from_public_bytes(f.read(33))
    with urllib.request.urlopen('https://beyhanerden64-rgb.github.io/jarvis/pc/jarvis_pc.py.sig', timeout=10) as f:
        signature = f.read(65)
    public.verify(signature, code)


class CounterPrompt(str):
    """Typed internally only. User questions always remain free text."""


def local_model(question, call=None, review=''):
    """Yalnızca yerelde kurulu metin modeli. Model indirme, araçlar ve bulut geçişi yok."""
    classifier = isinstance(question, CounterPrompt)
    question = question.strip()
    if not 1 <= len(question) <= 600 or re.search(r'(?i)hast[aâ]|şifre|password|api.?key|token|[0-9]{9,}|@', question):
        raise ValueError('Kişisel bilgi içermeyen kısa bir soru gerekli')
    def request(endpoint, payload=None):
        import http.client
        conn = http.client.HTTPConnection('127.0.0.1', 11434, timeout=23)
        try:
            conn.request('POST' if payload else 'GET', endpoint, json.dumps(payload).encode() if payload else None, {'Content-Type': 'application/json'})
            r = conn.getresponse()
            if r.status != 200:
                raise ValueError('Yerel model hizmeti yanıt vermedi')
            return json.loads(r.read(1000000))
        finally:
            conn.close()
    call = call or request
    models = [m for m in call('/api/tags').get('models', []) if isinstance(m, dict)
              and not (m.get('remote_model') or m.get('remote_host'))
              and not re.search('cloud|embed|remote', str(m.get('name')), re.I)
              and re.fullmatch('[A-Za-z0-9._:/-]{1,100}', str(m.get('name') or ''))
              and isinstance(m.get('size'), int) and m['size'] > 1000000]
    if not models:
        raise ValueError('İndirilen uygun bir yerel metin modeli yok')
    _, total, used = mem_info()
    limit = max(0, total-used)*1024**3*.64
    fits = [m for m in models if m['size'] <= limit]
    if not fits:
        raise ValueError('Boş bellek yeterli değil veya ölçülemedi')
    # Küçük Qwen sürümleri Türkçe denemede yanlış yanıt verdi. Uygun alternatif varsa önceliği ona ver.
    preferred = [m for m in fits if m['name'].lower() not in {'qwen2.5:0.5b', 'qwen2.5:3b'}]
    # Yalnızca kurulu, belleğe sığan seçenekler. Bilinmeyen özel modellerin sırasını koru.
    tested = {'gemma3:4b', 'qwen3:4b-instruct-2507-q4_k_m'}
    weaker = {'llama3.1:8b', 'mistral:7b', 'qwen2.5:7b'}
    if any(m['name'].lower() in tested for m in preferred):
        preferred = [m for m in preferred if m['name'].lower() not in weaker]
    options = sorted(preferred or fits, key=lambda m: (m['size'],m['name']))
    if review:
        # Tekil rol seçiminde tercih korunur. İncelemede diğer uygun yerel modelleri de kullan.
        options += sorted([m for m in fits if m not in options], key=lambda m:(m['size'],m['name']))
        order = {'plan':0,'check':1,'risk':2}
        if review not in order:
            raise ValueError('Geçersiz değerlendirme rolü')
        choices = {}
        for m in options:
            choices.setdefault(str(m.get('digest') or m['name']).lower(), m['name'])
        model = list(choices.values())[order[review] % len(choices)]
    else:
        model = options[-1 if len(question)>170 else 0]['name']
    payload = {'model':model,'prompt':question,'stream':False,'options':{'num_predict':192,'temperature':0,'num_ctx':2048},'keep_alive':'1m'}
    if classifier:
        payload['format']={'type':'string','enum':['FAILED','SKIPPED','PENDING','EMPTY','PASSED']}
        payload['options']['num_predict']=16
    data = call('/api/generate',payload)
    answer = str(data.get('response') or '').strip()
    if data.get('model',model)!=model or data.get('done') is not True or not answer:
        raise ValueError('Yerel model yanıtı eksik')
    if classifier:
        answer={'FAILED':'sorun','SKIPPED':'eksik','PENDING':'eksik','EMPTY':'eksik','PASSED':'normal'}.get(json.loads(answer))
        if not answer:
            raise ValueError('Geçersiz sınıflandırma')
    digest=next((m.get('digest','') for m in options if m['name']==model),'')
    return {'text': answer[:3000], 'data': {'model': model, 'digest':digest}}


# 57.6.0. Bir tarayıcıya veya bulut hesabına bağlı olmayan yerel kontrol.
# Sadece sayılar modele girer. Çıktının araçlara, komutlara veya bildirimlere yolu yoktur.
def check_counts(counts, ask=None):
    ask = ask or local_model
    fields=(('sorun','FAILED'),('atla','SKIPPED'),('bekliyor','PENDING'),('ok','PASSED'))
    if not isinstance(counts,dict) or any(type(counts.get(k)) is not int or not 0<=counts[k]<=1000000 for k,_ in fields):
        return {'state':'geçersiz ölçüm','models':0}
    expected = 'sorun' if counts['sorun'] else ('eksik' if counts['atla'] or counts['bekliyor'] or not counts['ok'] else 'normal')
    # Send only actual categories, in fixed order. Never include the expected label.
    events=', '.join(f'{label} x {counts[key]}' for key,label in fields if counts[key]) or 'EMPTY'
    question=CounterPrompt(
        'Select the most severe observed status. Copy one word from the input as a JSON string. '
        'Do not invent statuses. Priority: FAILED > SKIPPED > PENDING > EMPTY > PASSED.\n'
        'Input: PENDING x 4, PASSED x 3\nOutput: "PENDING"\n'
        'Input: FAILED x 2, PENDING x 6\nOutput: "FAILED"\n'
        'Input: PASSED x 8\nOutput: "PASSED"\n'
        'Input: SKIPPED x 3, PASSED x 6\nOutput: "SKIPPED"\n'
        'Input: EMPTY\nOutput: "EMPTY"\n'
        'Input: '+events+'\nOutput:')
    outputs = {}
    incomplete=False
    for role in ('plan','check','risk'):
        try:
            result = ask(question,review=role)
            digest = str(result['data'].get('digest','')).lower().removeprefix('sha256:')
            if not re.fullmatch('[a-f0-9]{64}',digest):
                incomplete=True
                continue
            answer = result['text'].casefold().strip().rstrip('.')
            if answer in ('normal','eksik','sorun'):
                if digest in outputs and outputs[digest]!=answer:
                    return {'state':'uyuşmazlık','models':len(outputs)}
                outputs[digest]=answer
            else:
                incomplete=True
        except (OSError,ValueError,KeyError,TypeError,AttributeError):
            incomplete=True
            continue
    state = ('uyuşmazlık' if any(value!=expected for value in outputs.values()) else
             'eksik yanıt' if incomplete and outputs else
             'eşleşti' if len(outputs)>=2 else 'ikinci model gerekli' if outputs else 'model doğrulanamadı')
    return {'state':state, 'models':len(outputs)}


class Observer:
    """Bir süreç içindeki başarılı nöbetçi tur örnekleri. Başka sürümlerden süre devralınmaz."""
    def __init__(self):
        self.lock = threading.Lock()
        self.first = self.last = self.wall = None
        self.samples = self.gaps = self.sequence = 0
        self.check = {'state':'bekliyor','models':0}
        self.due = 0
        self.counts = {}

    def sample(self, now, wall, agents):
        counts = dict(ok=0,sorun=0,atla=0,bekliyor=0)
        for a in agents:
            state = a.get('durum')
            counts[state if state in counts else 'bekliyor'] += 1
        with self.lock:
            if self.last is not None and not (0 < now-self.last <= 90 and 0 < wall-self.wall <= 90 and abs((wall-self.wall)-(now-self.last))<5):
                self.gaps += 1
                self.samples = 0
                self.first = None
                self.check = {'state':'kesinti','models':0}
            if self.first is None:
                self.first=now
            self.last,self.wall=now,wall
            self.samples+=1
            if counts!=self.counts:
                self.sequence+=1
                self.check={'state':'yeni ölçüm bekleniyor','models':0}
            self.counts=counts

    def review(self, now, ask=None):
        with self.lock:
            if not self.counts or self.last is None or now-self.last>90 or now<self.due:
                return
            self.due=now+1800
            counts,seq,gaps=self.counts.copy(),self.sequence,self.gaps
        result=check_counts(counts,ask)
        with self.lock:
            if (seq,gaps)==(self.sequence,self.gaps):
                self.check=result

    def report(self, now):
        with self.lock:
            fresh=self.last is not None and 0<=now-self.last<=90
            elapsed=int(self.last-self.first) if fresh else 0
            return dict(version=VERSION,seconds=elapsed,samples=self.samples,gaps=self.gaps,
                        fresh=fresh,counts=self.counts.copy(),review=self.check.copy() if fresh else {'state':'ölçüm eski','models':0})


OBSERVER=Observer()


def review_loop():
    while True:
        try:
            if cfg.get('yerel_gozlem') is True:
                OBSERVER.review(time.monotonic())
        except Exception:
            # Ağ, model ve donanım hataları nöbetçi denetimlerini durdurmaz.
            with OBSERVER.lock:
                OBSERVER.check={'state':'inceleme hatası','models':0}
        time.sleep(30)


def tool(name, args, onay):
    """Tek bir izinli işlemi yapar. {'text': ..., 'image'?: base64, 'data'?: {...}} döndürür."""
    a = [str(x) for x in (args or [])]
    a0 = a[0] if a else ''
    if name in RISKY and not onay and not (name == 'guc' and fold(a0) == 'iptal'):
        raise PermissionError('Bu işlem için uygulamada onay gerekiyor.')
    if name == 'yerel_gozlem':
        data=OBSERVER.report(time.monotonic())
        data['enabled']=cfg.get('yerel_gozlem') is True
        return {'text':'Yerel nöbetçi ölçümü', 'data':data}
    if name == 'yerel_model':
        return local_model(a0,review=a[1] if len(a)>1 else '')
    if name == 'mcp_liste':
        return mcp_list()
    if name == 'gev_durum':
        return gev_durum()
    if name == 'gev_baslat':
        return gev_baslat()
    if name == 'gev_kur':
        return gev_kur()
    if name == 'gev_sor':
        return gev_sor(a0, '|'.join(a[1:]) if len(a) > 1 else '{}')
    if name == 'mcp_cagir':
        return mcp_call(a0, a[1] if len(a) > 1 else '', '|'.join(a[2:]) if len(a) > 2 else '{}', onay)
    if name == 'durum':
        return {'text': f'{platform.node()} · {platform.system()} {platform.release()} · JARVIS yardımcı {VERSION}'}
    if name in ('klasor_analiz', 'klasor_duzenle', 'klasor_geri_al'):
        return folder_tidy(name, a0, onay)
    if name in ('ac', 'aç'):
        k = fold(a0)
        if not k:
            raise ValueError('Açılacak programın adı gerekli')
        cmd = next((v for n, v in APPS.items() if fold(n) == k), None)
        if not cmd and os.path.exists(a0):  # tam yol: dosya, klasör veya program
            open_target(a0); return {'ok': False, 'text': 'İstek gönderildi, hedefin açıldığı doğrulanamadı.'}
        if not cmd and a0.startswith(('http://', 'https://', 'ms-settings:')):
            open_target(a0); return {'ok': False, 'text': 'İstek gönderildi, hedefin açıldığı doğrulanamadı.'}
        if not cmd and WIN:
            # kurulu tüm programlar: Başlat menüsündeki uygulamalar (Store uygulamaları dahil)
            qq = a0.replace("'", "''")
            if len(qq) > 100 or any(ord(c) < 32 for c in qq):
                raise ValueError('Uygulama adını kontrol et')
            hit = ps(f"$apps = @(Get-StartApps | Where-Object {{ $_.Name -eq '{qq}' }}); if ($apps.Count -eq 1) {{ $app = $apps[0]; Start-Process ('shell:AppsFolder\\' + $app.AppID); Write-Output $app.Name }}", 20).strip()
            if hit:
                front = front_after_open(hit)
                return {'ok': bool(front), 'on': bool(front), 'text': hit + (' ön planda' if front else ' için istek verildi. Pencere doğrulanamadı.')}
        if not cmd:
            candidates = {v for n, v in APPS.items() if len(k) >= 3 and k in fold(n)}
            if len(candidates) > 1:
                raise ValueError('Birden fazla uygulama eşleşti. Tam adını söyle.')
            cmd = next(iter(candidates), None)
        if not cmd:
            raise ValueError(f'“{a0}” adlı program bulunamadı. Kurulu programları görmek için: programlar')
        if cmd.startswith(('http://', 'https://')):
            return tool('url', [cmd], False)
        if cmd.endswith(':'):
            try:
                open_target(cmd)
            except OSError:
                web = {'whatsapp:': 'https://web.whatsapp.com/', 'spotify:': 'https://open.spotify.com/', 'tg:': 'https://web.telegram.org/', 'msteams:': 'https://teams.microsoft.com/'}.get(cmd)
                if not web:
                    raise ValueError(f'“{a0}” bu bilgisayarda kurulu değil')
                return tool('url', [web], False)
        elif WIN:
            subprocess.Popen(['cmd', '/c', 'start', '', cmd], creationflags=NO_WINDOW)
        else:
            raise RuntimeError('Yalnız Windows')
        exe0 = (PROC.get(cmd) or '').lower()
        front = front_after_open('', (exe0,), 6.0) if WIN and exe0 else ''
        if not front:
            time.sleep(1.0)
        running = proc_running(PROC.get(cmd)) if PROC.get(cmd) else None
        return {'ok': bool(front or running), 'on': bool(front), 'text': a0 + (' ön planda.' if front else ' işlemi çalışıyor. Ön plan doğrulanamadı.' if running else ' için istek gönderildi. Çalıştığı doğrulanamadı.')}
    if name == 'programlar':
        q = fold(a0)
        names = [x for x in ps("Get-StartApps | Sort-Object Name | ForEach-Object { $_.Name }", 30).splitlines() if x.strip()]
        if q:
            names = [x for x in names if q in fold(x)]
        return {'text': f'{len(names)} program: ' + ', '.join(names[:150])}
    if name == 'servisler':
        return {'text': ps("Get-Service | Where-Object Status -eq 'Running' | Sort-Object DisplayName | Select-Object -First 60 | ForEach-Object { $_.Name + ' — ' + $_.DisplayName }", 20)}
    if name == 'servis':
        act, svc = fold(a0), ''.join(c for c in (a[1] if len(a) > 1 else '') if c.isalnum() or c in '._-')
        verb = {'baslat': 'Start-Service', 'durdur': 'Stop-Service', 'yeniden': 'Restart-Service'}.get(act)
        if not verb or not svc:
            raise ValueError('servis|baslat/durdur/yeniden|servis adı')
        if not onay:
            raise PermissionError('Servis işlemi için onay gerekiyor.')
        ps(f"{verb} -Name '{svc}' -ErrorAction Stop", 60)
        return {'text': f'{svc}: ' + ps(f"(Get-Service -Name '{svc}').Status", 10)}
    if name == 'ag_bilgi':
        return {'text': ps("Get-NetIPConfiguration | ForEach-Object { $_.InterfaceAlias + ' · ' + ($_.IPv4Address.IPAddress -join ',') + ' · ağ geçidi ' + ($_.IPv4DefaultGateway.NextHop -join ',') }", 20) or 'Ağ bilgisi yok'}
    if name == 'suruculer':
        out = []
        for d in drives():
            try:
                u = shutil.disk_usage(d); out.append(f'{d} {u.free / 2**30:.0f} GB boş / {u.total / 2**30:.0f} GB')
            except OSError:
                pass
        return {'text': ' · '.join(out)}
    if name == 'kapat':
        k = fold(a0); cmd = next((v for n, v in APPS.items() if fold(n) == k), None)
        exe = PROC.get(cmd or '', None) or (a0 if a0.lower().endswith('.exe') else None)
        if not exe:  # YouTube, Instagram gibi web uygulamaları ya da listede olmayan program: başlığından pencere/sekme kapatılır
            label = {'youtube': 'YouTube', 'youtube studio': 'YouTube Studio', 'gmail': 'Gmail', 'instagram': 'Instagram', 'whatsapp web': 'WhatsApp'}.get(k, a0)
            t = close_by_title(label) if WIN else ''
            if not t:
                raise ValueError(f'“{a0}” adlı açık bir pencere/sekme bulunamadı (sekme arkadaysa önce onu öne al)')
            return {'text': f'“{t}” kapatıldı'}
        subprocess.run(['taskkill', '/IM', exe], capture_output=True, creationflags=NO_WINDOW)
        time.sleep(1.2)
        return {'text': f'{a0} ' + ('kapandı (doğrulandı)' if not proc_running(exe) else 'kapatma isteği gönderildi; kaydedilmemiş belge sorusu açık olabilir')}
    if name == 'sistem' or name == 'sistem_ozet':
        load, total, used = mem_info(); cpu = cpu_load()
        data = {'CPU': f'%{cpu}' if cpu >= 0 else '?', 'RAM': f'{used:.1f}/{total:.1f} GB (%{load})', 'Disk': disk_text()}
        if name == 'sistem_ozet':
            return {'text': 'ok', 'data': data}
        top = ''
        if WIN:
            try:
                top = ps("Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 6 | ForEach-Object { '{0} {1:N0} MB' -f $_.ProcessName, ($_.WorkingSet64/1MB) }", 20)
            except Exception:
                pass
        up = ''
        if WIN:
            ms = ctypes.windll.kernel32.GetTickCount64(); up = f', açık kalma {ms // 3600000} sa'
        return {'text': f"CPU %{cpu}, RAM {data['RAM']}, disk {data['Disk']}{up}. En çok bellek kullananlar: " + top.replace('\r', '').replace('\n', '; ')}
    if name == 'baslangic':
        return {'text': ps("Get-CimInstance Win32_StartupCommand | ForEach-Object { $_.Name + ' — ' + $_.Location }", 20) or 'Başlangıç programı bulunamadı'}
    if name == 'dosya_ara':
        q = fold(a0); where = a[1] if len(a) > 1 else ''
        if not q:
            raise ValueError('Aranacak ad gerekli')
        if fold(where) in ('tum', 'hepsi', 'tum_diskler', 'bilgisayar'):
            roots = drives()
        elif where:
            r = inside_home(where)
            if not r or not os.path.isdir(r):
                raise ValueError('Arama klasörü bulunamadı')
            roots = [r]
        else:
            roots = [os.path.join(HOME, x) for x in ('Desktop', 'Documents', 'Downloads', 'Pictures', 'Videos', 'Music', 'OneDrive')]
        found, t0 = [], time.time()
        skip = {'node_modules', 'appdata', '$recycle.bin', 'windows', 'winsxs', 'system volume information', '.git', 'programdata'}
        for root in roots:
            for dp, dn, fn in os.walk(root):
                dn[:] = [d for d in dn if not d.startswith('.') and d.lower() not in skip]
                for f in fn + dn:
                    if q in fold(f):
                        found.append(os.path.join(dp, f))
                if len(found) >= 40 or time.time() - t0 > 20:
                    break
            if len(found) >= 40 or time.time() - t0 > 20:
                break
        return {'text': '\n'.join(found[:40]) or 'Bulunamadı' + (' (süre doldu, daha dar bir klasör dene)' if time.time() - t0 > 20 else '')}
    if name == 'dosya_oku':
        p = inside_home(a0)
        if not p or not os.path.isfile(p):
            raise ValueError('Dosya bulunamadı')
        with open(p, 'rb') as f:
            head = f.read(4096)
        if b'\x00' in head and not p.lower().endswith(TEXT_EXT):
            raise ValueError('Bu bir metin dosyası değil (ikili dosya). PDF/Office için: donustur veya dosya_al')
        with open(p, encoding='utf-8', errors='replace') as f:
            return {'text': f.read(12000)}
    if name == 'dosya_olustur':
        os.makedirs(WORK, exist_ok=True)
        p = os.path.join(WORK, safe_name(a0))
        with open(p, 'w', encoding='utf-8') as f:
            f.write('|'.join(a[1:]) if len(a) > 1 else '')
        ok = os.path.isfile(p)
        return {'text': f'Dosya oluşturuldu: {p} ({os.path.getsize(p)} bayt, doğrulandı)' if ok else 'Dosya oluşturulamadı'}
    if name == 'klasor_ac':
        p = inside_home(a0 or WORK) or WORK
        os.makedirs(p, exist_ok=True) if p == WORK else None
        open_target(p); return {'text': 'Klasör açıldı: ' + p}
    if name == 'ekran':
        p, b64, geo = screenshot(); return {'text': 'Ekran görüntüsü alındı: ' + p, 'image': b64, 'mime': 'image/png' if p.endswith('.png') else 'image/jpeg', 'screen': geo}
    if name == 'ses':
        k = fold(a0); vk = {'yukari': 0xAF, 'arttir': 0xAF, 'asagi': 0xAE, 'azalt': 0xAE, 'kapat': 0xAD, 'sessiz': 0xAD, 'ac': 0xAD}.get(k)
        if not vk:
            raise ValueError('ses: yukari / asagi / kapat')
        for _ in range(1 if vk == 0xAD else 5):
            key_press(vk)
        return {'text': 'Ses ayarlandı: ' + a0}
    if name == 'oynatici':
        act = fold(a0) or 'durum'; act = {'duraklat': 'durdur', 'devam': 'oynat', 'ileri': 'sar', 'geri': 'sar'}.get(act, act)
        if act == 'tamekran':
            d = oynatici('durum'); app = fold((d or {}).get('uygulama', ''))
            w = find_win('', tuple(b for b in BROWSERS if b.split('.')[0].replace('msedge', 'edge') in app) or BROWSERS)
            if not w:
                raise ValueError('Açık tarayıcı penceresi yok')
            force_front(w[0]); sayfa_odak(w[0]); time.sleep(0.3); key_press(0x46); return {'text': 'Tam ekran tuşu (F) gönderildi: ' + w[1]}
        if act not in ('durum', 'durdur', 'oynat', 'sonraki', 'onceki', 'sar'):
            raise ValueError('oynatici: durum / durdur / oynat / sonraki / onceki / ileri|sn / geri|sn / tamekran')
        sn = int(float(a[1])) if act == 'sar' and len(a) > 1 else 0
        r = oynatici(act, -sn if fold(a0) == 'geri' else sn)
        if r is None:
            return {'text': 'Bilgisayarda çalan bir film ya da müzik görünmüyor.', 'data': {'yok': True,'ok':act=='durum'}}
        ok = {'durdur': r['durum'] != 'Playing', 'oynat': r['durum'] == 'Playing', 'sar': r['kabul'] and abs(r['konum'] - r['once']) > max(2, abs(sn) * 0.5)}.get(act, r['kabul'])
        ad = r['ad'] or r['uygulama']
        if act == 'durum':
            return {'text': f"{ad} · {'oynuyor' if r['durum'] == 'Playing' else 'duraklatılmış'} · {r['konum'] // 60} dk", 'data': r}
        return {'text': (f"{ad}: " + {'durdur': 'duraklatıldı', 'oynat': 'oynuyor', 'sonraki': 'sonrakine geçildi', 'onceki': 'öncekine geçildi', 'sar': f"{r['konum'] // 60}:{r['konum'] % 60:02d} konumuna sarıldı"}[act]) if ok else f'{ad} bu komutu kabul etmedi.', 'data': {**r, 'ok': ok}}
    if name == 'medya':
        vk = {'oynat': 0xB3, 'durdur': 0xB3, 'duraklat': 0xB3, 'sonraki': 0xB0, 'onceki': 0xB1}.get(fold(a0))
        if not vk:
            raise ValueError('medya: oynat / sonraki / onceki')
        key_press(vk); return {'text': 'Medya: ' + a0}
    if name == 'kilitle':
        if not WIN:
            raise RuntimeError('Yalnız Windows')
        ctypes.windll.user32.LockWorkStation(); return {'text': 'Bilgisayar kilitlendi'}
    if name == 'url':
        if not a0.startswith(('http://', 'https://')):
            raise ValueError('Adres http(s) ile başlamalı')
        accepted = webbrowser.open(a0)
        front = front_after_open('', BROWSERS, 5.0) if accepted and WIN else ''
        return {'ok': bool(front), 'on': bool(front), 'page_verified': False, 'text': 'Tarayıcı ön planda. Sayfa yüklenmesi doğrulanmadı.' if front else 'Tarayıcı penceresi doğrulanamadı.'}
    if name == 'pano':
        text = '|'.join(a)
        ps("Set-Clipboard -Value '" + text.replace("'", "''") + "'", 10)
        return {'text': 'Metin bilgisayarın panosuna kopyalandı (Ctrl+V ile yapıştır)'}
    if name == 'pano_al':
        return {'text': ps('Get-Clipboard -Raw', 10)[:6000] or '(pano boş)'}
    if name == 'gunluk':
        return {'text': ps("Get-WinEvent -FilterHashtable @{LogName='System';Level=1,2} -MaxEvents 12 -ErrorAction SilentlyContinue | ForEach-Object { $_.TimeCreated.ToString('dd.MM HH:mm') + ' ' + $_.ProviderName + ': ' + ($_.Message -split \"`n\")[0] }", 30) or 'Son kritik/hata kaydı yok'}
    if name == 'guncelleme':
        open_target('ms-settings:windowsupdate')
        hf = ''
        try:
            hf = ps("Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 3 | ForEach-Object { $_.HotFixID + ' ' + $_.InstalledOn }", 20)
        except Exception:
            pass
        return {'text': 'Windows Update ekranı açıldı. Son yüklenenler: ' + (hf.replace('\r', '').replace('\n', '; ') or 'bilinmiyor')}
    if name == 'tarama':
        ps('Start-MpScan -ScanType QuickScan', 900)
        res = ps("Get-MpThreatDetection | Select-Object -First 5 | ForEach-Object { $_.ThreatID }", 20)
        return {'text': 'Defender hızlı tarama bitti. ' + ('Tespit: ' + res if res else 'Tehdit bulunmadı.')}
    if name in ('temizlik', 'temizlik_sil'):
        tmp = tempfile.gettempdir(); size = 0; files = []; old = time.time() - 86400
        for dp, dn, fn in os.walk(tmp):
            for f in fn:
                fp = os.path.join(dp, f)
                try:
                    st = os.stat(fp)
                    if st.st_mtime < old:  # yalnız 24 saattir dokunulmamış dosyalar: kurulum/güncelleme sırasındaki dosyalar korunur
                        size += st.st_size; files.append(fp)
                except OSError:
                    pass
        if name == 'temizlik':
            return {'text': f'Silinebilir geçici dosyalar (24 saatten eski): {len(files)} dosya, {size / 2**20:.0f} MB ({tmp}). Silmek için onaylı “temizlik_sil”.'}
        freed = 0
        for fp in files:
            try:
                s = os.path.getsize(fp); os.remove(fp); freed += s
            except OSError:
                pass
        return {'text': f'{freed / 2**20:.0f} MB geçici dosya silindi (kullanımdaki dosyalar atlandı).'}
    if name == 'yedekle':
        src = inside_home(a0)
        if not src or not os.path.isdir(src):
            raise ValueError('Yedeklenecek klasör bulunamadı')
        dst = os.path.join(WORK, 'Yedekler', os.path.basename(src) + datetime.datetime.now().strftime('-%Y%m%d-%H%M'))
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        out = shutil.make_archive(dst, 'zip', src)
        with zipfile.ZipFile(out) as z:
            n = len(z.namelist())
        return {'text': f'Yedek alındı ve doğrulandı: {out} ({n} dosya, {os.path.getsize(out) / 2**20:.1f} MB)'}
    if name == 'yazici':
        return {'text': ps('Get-Printer | ForEach-Object { $_.Name + " (" + $_.PrinterStatus + ")" }', 20) or 'Yazıcı yok'}
    if name == 'monitor':
        return {'text': ps('Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.Screen]::AllScreens | ForEach-Object { $_.DeviceName + " " + $_.Bounds.Width + "x" + $_.Bounds.Height + $(if($_.Primary){" (ana)"}) }', 15)}
    if name == 'powershell':
        cmd = '|'.join(a)
        if any(x in cmd.lower() for x in ('format-volume', 'remove-item c:\\windows', 'bcdedit', 'diskpart', 'cipher /w')):
            raise PermissionError('Bu komut güvenlik nedeniyle engellendi')
        return {'text': (ps(cmd, 60) or '(çıktı yok)')[:5000]}
    if name == 'yaz':
        text = '|'.join(a)
        esc = ''.join('{' + c + '}' if c in '+^%~(){}[]' else c for c in text)
        ps("$w=New-Object -ComObject WScript.Shell; Start-Sleep -Milliseconds 600; $w.SendKeys('" + esc.replace("'", "''") + "')", 20)
        return {'text': 'Metin etkin pencereye yazıldı'}
    if name == 'word_olustur':
        os.makedirs(WORK, exist_ok=True)
        base = os.path.splitext(safe_name(a0))[0]; path = os.path.join(WORK, base + '.docx'); txt = os.path.join(WORK, base + '.tmp.txt')
        with open(txt, 'w', encoding='utf-8') as f:
            f.write('|'.join(a[1:]))
        ps(f"""$w=New-Object -ComObject Word.Application; $w.Visible=$false; $d=$w.Documents.Add(); $d.Content.Text=[IO.File]::ReadAllText('{txt}',[Text.Encoding]::UTF8); $d.SaveAs2('{path}',16); $d.Close(); $w.Quit()""", 90)
        os.remove(txt)
        if not os.path.isfile(path):
            raise RuntimeError('Word belgesi oluşturulamadı (Word kurulu olmayabilir)')
        return {'text': f'Word belgesi oluşturuldu ve doğrulandı: {path}'}
    if name == 'excel_olustur':
        os.makedirs(WORK, exist_ok=True)
        base = os.path.splitext(safe_name(a0))[0]; csvp = os.path.join(WORK, base + '.csv'); path = os.path.join(WORK, base + '.xlsx')
        rows = '|'.join(a[1:]).replace('\\n', '\n')
        with open(csvp, 'w', encoding='utf-8-sig') as f:
            f.write(rows)
        try:
            ps(f"""$x=New-Object -ComObject Excel.Application; $x.Visible=$false; $x.DisplayAlerts=$false; $b=$x.Workbooks.Open('{csvp}'); $b.SaveAs('{path}',51); $b.Close($false); $x.Quit()""", 90)
        except Exception:
            pass
        if os.path.isfile(path):
            return {'text': f'Excel dosyası oluşturuldu ve doğrulandı: {path}'}
        return {'text': f'Excel kurulu değil; CSV olarak kaydedildi (Excel/LibreOffice açar): {csvp}'}
    if name == 'donustur':
        src = inside_home(a0)
        if not src or not os.path.isfile(src):
            raise ValueError('Dosya bulunamadı')
        ext = os.path.splitext(src)[1].lower(); out = os.path.splitext(src)[0] + '.pdf'
        if ext in ('.doc', '.docx', '.rtf', '.txt'):
            ps(f"$w=New-Object -ComObject Word.Application; $d=$w.Documents.Open('{src}'); $d.SaveAs2('{out}',17); $d.Close(); $w.Quit()", 120)
        elif ext in ('.xls', '.xlsx', '.csv'):
            ps(f"$x=New-Object -ComObject Excel.Application; $x.DisplayAlerts=$false; $b=$x.Workbooks.Open('{src}'); $b.ExportAsFixedFormat(0,'{out}'); $b.Close($false); $x.Quit()", 120)
        elif ext in ('.ppt', '.pptx'):
            ps(f"$p=New-Object -ComObject PowerPoint.Application; $d=$p.Presentations.Open('{src}',$true,$false,$false); $d.SaveAs('{out}',32); $d.Close(); $p.Quit()", 120)
        else:
            raise ValueError('Desteklenen: Word, Excel, PowerPoint, metin')
        if not os.path.isfile(out):
            raise RuntimeError('PDF oluşturulamadı (Office kurulu olmayabilir)')
        return {'text': f'PDF oluşturuldu ve doğrulandı: {out}'}
    if name == 'tikla':
        x, y = int(float(a[0])), int(float(a[1]))
        if not WIN:
            raise RuntimeError('Yalnız Windows')
        ctypes.windll.user32.SetCursorPos(x, y); ctypes.windll.user32.mouse_event(2, 0, 0, 0, 0); ctypes.windll.user32.mouse_event(4, 0, 0, 0, 0)
        return {'text': f'({x}, {y}) noktasına tıklandı'}
    if name == 'kur':
        pkg = ''.join(c for c in a0 if c.isalnum() or c in '.-_ ').strip()
        if not pkg:
            raise ValueError('Paket adı gerekli (ör. VideoLAN.VLC)')
        out = subprocess.run(['winget', 'install', '-e', '--accept-package-agreements', '--accept-source-agreements', pkg], capture_output=True, timeout=900, creationflags=NO_WINDOW)
        txt = (out.stdout or b'').decode('utf-8', 'replace')[-1500:]
        if out.returncode != 0:
            raise RuntimeError('Kurulum başarısız: ' + txt[-400:])
        return {'text': 'Kurulum tamamlandı: ' + pkg}
    if name == 'yazdir':
        p = inside_home(a0)
        if not p or not os.path.isfile(p):
            raise ValueError('Yazdırılacak dosya bulunamadı')
        ps(f"Start-Process -FilePath '{p}' -Verb Print", 60)
        return {'text': 'Yazdırma isteği varsayılan yazıcıya gönderildi: ' + os.path.basename(p)}
    if name == 'kaldir':
        for k in ('gh', 'gist', 'anahtar'):
            cfg.pop(k, None)
        save_cfg(cfg)
        return {'text': 'Telefon köprüsü eşleşmesi kaldırıldı'}
    if name == 'pencereler':
        return {'text': ps("Get-Process | Where-Object { $_.MainWindowTitle } | Sort-Object ProcessName | ForEach-Object { $_.ProcessName + ' — ' + $_.MainWindowTitle }", 20) or 'Açık pencere yok'}
    if name == 'pencere':
        act, q = fold(a0), (a[1] if len(a) > 1 else '')
        if not q:
            raise ValueError('Biçim: pencere|odakla/küçült/büyüt/kapat|başlıktan bir parça')
        if act in ('monitor', 'diger_ekran'):
            if not WIN:
                raise RuntimeError('Yalnız Windows')
            return diger_monitor(q)
        if act == 'odakla' and WIN:  # arka plandan SetForegroundWindow çoğu kez yok sayılır; öne geldiğini ölçerek bildir
            w = find_win(q)
            if w:
                force_front(w[0]); time.sleep(0.2); on = ctypes.windll.user32.GetForegroundWindow() == w[0]
                return {'text': f'Pencere “{w[1]}” ' + ('önde' if on else 'öne getirilemedi; Windows izin vermedi'), 'on': on}
        code = {'odakla': 9, 'kucult': 6, 'buyut': 3, 'geri': 9}.get(act)
        qq = q.replace("'", "''")
        script = ("Add-Type -Name W -Namespace U -MemberDefinition '[DllImport(\"user32.dll\")] public static extern bool ShowWindow(IntPtr h,int c); [DllImport(\"user32.dll\")] public static extern bool SetForegroundWindow(IntPtr h);'; "
                  f"$p = Get-Process | Where-Object {{ $_.MainWindowTitle -like '*{qq}*' -or $_.ProcessName -like '*{qq}*' }} | Where-Object {{ $_.MainWindowHandle -ne 0 }} | Select-Object -First 1; "
                  "if (-not $p) { Write-Output 'YOK'; exit } ")
        if act == 'kapat':
            if not onay:
                raise PermissionError('Pencere kapatmak için onay gerekiyor.')
            script += "$null = $p.CloseMainWindow(); Write-Output $p.MainWindowTitle"
        elif code:
            script += f"[U.W]::ShowWindow($p.MainWindowHandle,{code}) | Out-Null; " + ("[U.W]::SetForegroundWindow($p.MainWindowHandle) | Out-Null; " if code == 9 else '') + "Write-Output $p.MainWindowTitle"
        else:
            raise ValueError('İşlem: odakla, küçült, büyüt, kapat')
        out = ps(script, 20)
        if out.strip() == 'YOK':
            raise ValueError(f'“{q}” adlı pencere bulunamadı')
        return {'text': f'Pencere “{out.strip()}” → {a0}'}
    if name in ('surecler', 'süreçler'):
        return {'text': ps("Get-Process | Sort-Object CPU -Descending | Select-Object -First 12 | ForEach-Object { '{0} · CPU {1:N0} sn · {2:N0} MB' -f $_.ProcessName, $_.CPU, ($_.WorkingSet64/1MB) }", 20)}
    if name == 'surec_kapat':
        exe = ''.join(c for c in a0 if c.isalnum() or c in '._-')
        if not exe:
            raise ValueError('Süreç adı gerekli')
        exe = exe if exe.lower().endswith('.exe') else exe + '.exe'
        if exe.lower() in ('explorer.exe', 'csrss.exe', 'winlogon.exe', 'svchost.exe', 'lsass.exe', 'services.exe', 'system', 'pythonw.exe', 'python.exe'):
            raise PermissionError('Bu sistem süreci güvenlik nedeniyle kapatılmaz')
        subprocess.run(['taskkill', '/IM', exe, '/F'], capture_output=True, creationflags=NO_WINDOW)
        time.sleep(1)
        return {'text': exe + (' kapatıldı (doğrulandı)' if not proc_running(exe) else ' kapatılamadı')}
    if name == 'ses_ayarla':
        lvl = max(0, min(100, int(float(a0))))
        for _ in range(50):
            key_press(0xAE)
        for _ in range(round(lvl / 2)):
            key_press(0xAF)
        return {'text': f'%{lvl} için ses tuşları gönderildi. Son düzey doğrulanamadı.', 'verified':False}
    if name == 'parlaklik':
        lvl = max(0, min(100, int(float(a0))))
        ps(f"(Get-CimInstance -Namespace root/WMI -ClassName WmiMonitorBrightnessMethods).WmiSetBrightness(1,{lvl})", 15)
        cur = ps("(Get-CimInstance -Namespace root/WMI -ClassName WmiMonitorBrightness).CurrentBrightness", 10)
        return {'text': f'Parlaklık %{cur or lvl} (yalnız dizüstü ekranlarda çalışır)'}
    if name == 'guc':
        act = fold(a0)
        cmd = {'uyku': ['rundll32.exe', 'powrprof.dll,SetSuspendState', '0,1,0'], 'yeniden_baslat': ['shutdown', '/r', '/t', '60'], 'kapat': ['shutdown', '/s', '/t', '60'], 'iptal': ['shutdown', '/a']}.get(act.replace(' ', '_'))
        if not cmd:
            raise ValueError('guc: uyku / yeniden_baslat / kapat / iptal')
        if act != 'iptal' and not onay:
            raise PermissionError('Güç işlemi için onay gerekiyor.')
        subprocess.run(cmd, creationflags=NO_WINDOW)
        return {'text': {'uyku': 'Bilgisayar uykuya alınıyor', 'iptal': 'Bekleyen kapatma/yeniden başlatma iptal edildi'}.get(act, f'Bilgisayar 60 saniye içinde {"yeniden başlayacak" if "yeniden" in act else "kapanacak"} (iptal için: güç iptal)')}
    if name == 'wifi':
        return {'text': ps('netsh wlan show interfaces', 15)[:1500] or 'Kablosuz bağdaştırıcı yok'}
    if name == 'pil':
        out = ps("Get-CimInstance Win32_Battery | ForEach-Object { 'Pil %' + $_.EstimatedChargeRemaining + ' · durum ' + $_.BatteryStatus }", 15)
        return {'text': out or 'Pil yok (masaüstü bilgisayar)'}
    if name == 'kisayol':
        keys = fold(a0).replace(' ', '')
        names = {'ctrl': 0x11, 'alt': 0x12, 'shift': 0x10, 'win': 0x5B, 'tab': 0x09, 'enter': 0x0D, 'esc': 0x1B, 'space': 0x20, 'bosluk': 0x20, 'sil': 0x2E, 'delete': 0x2E, 'backspace': 0x08, 'yukari': 0x26, 'asagi': 0x28, 'sol': 0x25, 'sag': 0x27, 'home': 0x24, 'end': 0x23, 'pageup': 0x21, 'pagedown': 0x22, 'printscreen': 0x2C}
        names.update({f'f{i}': 0x6F + i for i in range(1, 13)})
        seq = []
        for k in keys.split('+'):
            if k in names:
                seq.append(names[k])
            elif len(k) == 1 and k.isalnum():
                seq.append(ord(k.upper()))
            else:
                raise ValueError('Bilinmeyen tuş: ' + k)
        if not WIN:
            raise RuntimeError('Yalnız Windows')
        for vk in seq:
            ctypes.windll.user32.keybd_event(vk, 0, 0, 0)
        for vk in reversed(seq):
            ctypes.windll.user32.keybd_event(vk, 0, 2, 0)
        return {'text': 'Kısayol gönderildi: ' + a0}
    if name == 'fare':
        if not WIN:
            raise RuntimeError('Yalnız Windows')
        act = fold(a0)
        if act == 'git':
            ctypes.windll.user32.SetCursorPos(int(float(a[1])), int(float(a[2]))); return {'text': 'Fare taşındı'}
        if act == 'kaydir':
            ctypes.windll.user32.mouse_event(0x0800, 0, 0, int(float(a[1] if len(a) > 1 else -3) * 120), 0); return {'text': 'Kaydırıldı'}
        if act == 'sagtik':
            ctypes.windll.user32.mouse_event(8, 0, 0, 0, 0); ctypes.windll.user32.mouse_event(16, 0, 0, 0, 0); return {'text': 'Sağ tıklandı'}
        if act == 'ciftik':
            for _ in range(2):
                ctypes.windll.user32.mouse_event(2, 0, 0, 0, 0); ctypes.windll.user32.mouse_event(4, 0, 0, 0, 0)
            return {'text': 'Çift tıklandı'}
        raise ValueError('fare: git|x|y, kaydir|adim, sagtik, ciftik')
    if name == 'klasor_listele':
        p = inside_home(a0 or HOME)
        if not p or not os.path.isdir(p):
            raise ValueError('Klasör bulunamadı')
        rows = []
        for e in os.scandir(p):
            try:
                st = e.stat(); rows.append((st.st_mtime, e.is_dir(), e.name, st.st_size))
            except OSError:
                continue
        rows.sort(reverse=True)
        return {'text': p + '\n' + '\n'.join(('📁 ' if d else '📄 ') + n + ('' if d else f' ({sz // 1024} KB)') for _, d, n, sz in rows[:50])}
    if name == 'son_dosyalar':
        root = os.path.join(HOME, 'Downloads'); out = []
        for base in (os.path.join(HOME, 'Downloads'), os.path.join(HOME, 'Desktop'), os.path.join(HOME, 'Documents')):
            if os.path.isdir(base):
                out += [e for e in os.scandir(base) if e.is_file()]
        out.sort(key=lambda e: e.stat().st_mtime, reverse=True)
        return {'text': '\n'.join(f'{datetime.datetime.fromtimestamp(e.stat().st_mtime):%d.%m %H:%M}  {e.path}' for e in out[:15]) or 'Dosya yok'}
    if name in ('dosya_tasi', 'dosya_kopyala'):
        src, dst = inside_home(a0, name == 'dosya_tasi'), inside_home(a[1] if len(a) > 1 else '', True)
        if not src or not os.path.exists(src) or not dst:
            raise ValueError('Kaynak bulunamadı veya hedef korumalı bir sistem klasörü')
        if not onay:
            raise PermissionError('Dosya taşıma/kopyalama için onay gerekiyor.')
        if os.path.isdir(dst):
            dst = os.path.join(dst, os.path.basename(src))
        (shutil.move if name == 'dosya_tasi' else (shutil.copytree if os.path.isdir(src) else shutil.copy2))(src, dst)
        return {'text': f'{"Taşındı" if name == "dosya_tasi" else "Kopyalandı"} ve doğrulandı: {dst}' if os.path.exists(dst) else 'İşlem doğrulanamadı'}
    if name == 'dosya_sil':
        p = inside_home(a0, True)
        if not p or not os.path.exists(p):
            raise ValueError('Dosya bulunamadı veya sistem klasöründe (korumalı)')
        if not onay:
            raise PermissionError('Silme için onay gerekiyor.')
        pp = p.replace("'", "''")
        ps(f"Add-Type -AssemblyName Microsoft.VisualBasic; [Microsoft.VisualBasic.FileIO.FileSystem]::{'DeleteDirectory' if os.path.isdir(p) else 'DeleteFile'}('{pp}','OnlyErrorDialogs','SendToRecycleBin')", 30)
        return {'text': ('Geri Dönüşüm Kutusu’na taşındı (geri alınabilir): ' + p) if not os.path.exists(p) else 'Silinemedi'}
    if name == 'dosya_al':
        p = inside_home(a0)
        if not p or not os.path.isfile(p):
            raise ValueError('Dosya bulunamadı')
        size = os.path.getsize(p)
        if size > 8 * 2**20:
            raise ValueError('Dosya 8 MB’tan büyük')
        with open(p, 'rb') as f:
            return {'text': f'{os.path.basename(p)} hazır ({size // 1024} KB)', 'file': {'name': os.path.basename(p), 'data': base64.b64encode(f.read()).decode()}}
    if name == 'dosya_kaydet':
        os.makedirs(os.path.join(WORK, 'Gelen'), exist_ok=True)
        nm = ''.join(c for c in a0 if c.isalnum() or c in ' ._-()').strip()[:100] or 'dosya'
        data = base64.b64decode(a[1] if len(a) > 1 else '')
        path = os.path.join(WORK, 'Gelen', nm)
        with open(path, 'wb') as f:
            f.write(data)
        return {'text': f'Dosya bilgisayara kaydedildi ve doğrulandı: {path} ({len(data) // 1024} KB)'}
    if name == 'bildirim':
        msg = '|'.join(a)[:250].replace("'", "''")
        ps("Add-Type -AssemblyName System.Windows.Forms; $n=New-Object System.Windows.Forms.NotifyIcon; $n.Icon=[System.Drawing.SystemIcons]::Information; $n.Visible=$true; "
           f"$n.ShowBalloonTip(10000,'JARVIS','{msg}',[System.Windows.Forms.ToolTipIcon]::Info); Start-Sleep -Seconds 6; $n.Dispose()", 20)
        return {'text': 'Bilgisayarda bildirim gösterildi'}
    if name == 'web_al':  # takvim (iCal) gibi tarayıcının CORS yüzünden okuyamadığı metni getirir; yalnız https, en fazla 3 MB
        if not a0.lower().startswith('https://'):
            raise ValueError('Yalnız https adresleri okunabilir')
        yt = urllib.parse.urlparse(a0).hostname in ('www.youtube.com', 'youtube.com', 'm.youtube.com')
        hd = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36', 'Accept-Language': 'tr-TR,tr;q=0.9', 'Cookie': 'CONSENT=YES+1; SOCS=CAI'} if yt else {'User-Agent': 'JARVIS-PC/' + VERSION}
        req = urllib.request.Request(a0, headers=hd)
        data = urllib.request.urlopen(req, timeout=25).read(3_000_001)
        if len(data) > 3_000_000:
            raise ValueError('Sayfa çok büyük (3 MB üstü)')
        return {'text': data.decode('utf-8', 'replace')}
    if name == 'kendini_guncelle':
        code = urllib.request.urlopen('https://beyhanerden64-rgb.github.io/jarvis/pc/jarvis_pc.py?v=' + str(int(time.time())), timeout=30).read()
        compile(code, 'jarvis_pc.py', 'exec')  # bozuk indirme kurulmaz
        latest = (code.decode('utf-8', 'replace').split("VERSION = '", 1)[1].split("'", 1)[0]) if b"VERSION = '" in code else '?'
        def ver(v):
            if not re.fullmatch(r'[0-9]+[.][0-9]+[.][0-9]+', v):
                raise ValueError('Güncelleme sürümü geçersiz')
            return tuple(map(int, v.split('.')))
        if ver(latest) <= ver(VERSION):
            raise ValueError('Daha yeni sürüm yok')
        verify_update(code)
        me = os.path.abspath(__file__)
        shutil.copy2(me, me + '.eski')
        fd, tmp = tempfile.mkstemp(dir=BASE, suffix='.update')
        try:
            with os.fdopen(fd, 'wb') as f:
                f.write(code)
                f.flush()
                os.fsync(f.fileno())
            os.replace(tmp, me)
        finally:
            if os.path.exists(tmp):
                os.remove(tmp)
        vbs = os.path.join(BASE, 'JARVIS-PC.vbs')
        if WIN and os.path.isfile(vbs):  # 3 sn sonra yeni sürümü başlat; bu kopya 1 sn sonra çıkar
            subprocess.Popen(['powershell', '-NoProfile', '-WindowStyle', 'Hidden', '-Command', f"Start-Sleep 3; wscript.exe '{vbs}'"], creationflags=NO_WINDOW)
        threading.Timer(1.5, lambda: os._exit(0)).start()
        return {'text': f'{VERSION} → {latest} kuruldu; yardımcı birkaç saniye içinde yeni sürümle açılıyor.'}
    if name == 'nobet':
        st = nb_state(); bad = [a for a in st['ajanlar'] if a['durum'] == 'sorun']
        open_inc = [i for i in st['olaylar'] if i['durum'] in ('açık', 'onay bekliyor')]
        return {'text': f"{st['ajan']} nöbetçi ajan ({st['calisan']} etkin), {st['tur']} denetim yapıldı. Sorun: {len(bad)}. " + ' | '.join(a['ad'] + ': ' + a['mesaj'] for a in bad[:10]) + (' Açık olaylar: ' + ' | '.join(f"[{i['id']}] {i['ad']}: {i['mesaj']} ({i['durum']}{', önerilen: ' + i['onarim'] if i['onarim'] else ''}){' — teşhis: ' + i['teshis'] if i.get('teshis') else ''}" for i in open_inc[:10]) if open_inc else ''), 'data': st}
    if name == 'nobet_onay':
        inc = nb_approve(a0, fold(a[1] if len(a) > 1 else 'evet') in ('evet', 'onay', 'onayla', 'tamam', '1', 'true'))
        return {'text': f"{inc['ad']}: {inc['durum']} {inc['sonuc']}"}
    if name == 'nobet_tara':
        for ag in list(NB['agents'].values()):
            ag['son'] = 0
        return {'text': f"{len(NB['agents'])} nöbetçi yeniden taramaya alındı; sonuçlar 1-3 dakikada gelir."}
    if name == 'posta_oku':
        n = max(1, min(30, int(a0 or 10))) if str(a0 or '10').isdigit() else 10
        if not WIN:
            raise ValueError('E-posta okuma Windows’taki Outlook ile çalışır')
        script = ("$ErrorActionPreference='Stop'; $o=New-Object -ComObject Outlook.Application; $ns=$o.GetNamespace('MAPI'); $in=$ns.GetDefaultFolder(6); "
                  "$it=$in.Items; $it.Sort('[ReceivedTime]',$true); $i=0; foreach($m in $it){ if($i -ge %d){break}; if($m.Class -ne 43){continue}; $i++; "
                  "$b=($m.Body -replace '\\s+',' '); if($b.Length -gt 220){$b=$b.Substring(0,220)}; "
                  "[Console]::Out.WriteLine(($(if($m.UnRead){'●'}else{'○'})) + ' ' + $m.ReceivedTime.ToString('dd.MM HH:mm') + ' | ' + $m.SenderName + ' | ' + $m.Subject + ' | ' + $b) }") % n
        try:
            out = ps(script, 60)
        except Exception as e:
            raise ValueError('Outlook okunamadı (Outlook masaüstü uygulaması kurulu ve bir hesap ekli olmalı): ' + str(e)[:120])
        lines = [l for l in (out or '').splitlines() if l.strip()]
        if not lines:
            return {'text': 'GELEN KUTUSU boş ya da Outlook’ta hesap yok.'}
        return {'text': f'GELEN KUTUSU (son {len(lines)}, ● okunmamış):\n' + '\n'.join('• ' + l for l in lines)}
    if name == 'uyandirma':
        k = fold(a0)
        if k in ('ac', 'aç', 'acik'):
            cfg['uyandirma'] = True; save_cfg(cfg)
            if os.path.exists(WAKE_OFF):
                os.remove(WAKE_OFF)
        elif k in ('kapat', 'kapali'):
            cfg['uyandirma'] = False; save_cfg(cfg)
        return {'text': f"Sesli uyandırma: {EXTRA.get('uyandirma', 'bilinmiyor')} · tepsi: {EXTRA.get('tepsi', '?')} · son uyanma: {EXTRA.get('son_uyanma', '—')}"}
    raise ValueError('Bilinmeyen işlem: ' + name)


def proc_running(exe):
    if not WIN or not exe:
        return None
    r = subprocess.run(['tasklist', '/FI', f'IMAGENAME eq {exe}', '/NH'], capture_output=True, creationflags=NO_WINDOW)
    return exe.lower() in r.stdout.decode('utf-8', 'replace').lower()


def run_logged(name, args, onay):
    stamp = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    try:
        out = tool(name, args, onay)
        ok = out.get('ok') is not False and not (isinstance(out.get('data'), dict) and out['data'].get('ok') is False)
        if not ok:
            out.setdefault('error', out.get('text') or 'İşlem doğrulanamadı')
    except Exception as e:  # her hata kullanıcıya açıkça bildirilir
        out = {'error': str(e) or e.__class__.__name__}; ok = False
    try:
        os.makedirs(WORK, exist_ok=True)
        with open(os.path.join(WORK, 'islem-kaydi.txt'), 'a', encoding='utf-8') as f:
            label = name if re.fullmatch(r'[a-z_]{1,45}', str(name)) else 'islem'
            f.write(f"{stamp}\t{'OK' if ok else 'HATA'}\t{label}\n")
    except OSError:
        out['log_error'] = True
    out['ok'] = ok
    return out


class Handler(BaseHTTPRequestHandler):
    def cors(self):
        o = self.headers.get('Origin', '')
        if o in ORIGINS:
            self.send_header('Access-Control-Allow-Origin', o)
            self.send_header('Vary', 'Origin')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, X-Jarvis-Token')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Private-Network', 'true')

    def reply(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode('utf-8')
        self.send_response(code); self.cors()
        self.send_header('Content-Type', 'application/json; charset=utf-8'); self.send_header('Content-Length', str(len(body)))
        self.end_headers(); self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204); self.cors(); self.end_headers()

    def allowed(self):
        if self.client_address[0] not in ('127.0.0.1', '::1'):
            return False
        if self.headers.get('Origin', '') not in ORIGINS:
            return False
        token = self.headers.get('X-Jarvis-Token', '').strip().upper()
        if not token.isascii() or not token or not cfg.get('kod'):
            return False
        return hmac.compare_digest(token, cfg['kod'])

    def do_GET(self):
        if self.path.startswith('/durum'):
            if not self.allowed():
                return self.reply(401, {'ok': False, 'error': 'Erişim kodu yanlış. Bağlantı sekmesine yardımcı penceresindeki kodu gir.'})
            return self.reply(200, {'ok': True, 'pc': platform.node(), 'version': VERSION, 'relay': bool(cfg.get('gist')), 'full': cfg.get('tam_erisim', True), 'uyandirma': EXTRA.get('uyandirma', 'kapalı'), 'tepsi': EXTRA.get('tepsi', 'kapalı'), 'kanal': 'bağlı' if cfg.get('kanal') and cfg.get('pin') else 'kurulmadı'})
        self.reply(404, {'ok': False})

    def do_POST(self):
        if not self.allowed():
            return self.reply(401, {'ok': False, 'error': 'Erişim kodu yanlış. Bağlantı sekmesine yardımcı penceresindeki kodu gir.'})
        try:
            n = int(self.headers.get('Content-Length', '0') or 0)
        except ValueError:
            return self.reply(400, {'ok': False, 'error': 'Geçersiz boyut'})
        if not 0 < n <= 2_000_000:
            return self.reply(413, {'ok': False, 'error': 'Geçersiz boyut'})
        try:
            d = json.loads(self.rfile.read(min(n, 2_000_000)) or b'{}')
            if not isinstance(d, dict):
                raise ValueError
        except Exception:
            return self.reply(400, {'ok': False, 'error': 'Geçersiz istek'})
        if self.path == '/eslestir':
            cfg.update({k: v for k, v in {'gh': d.get('token'), 'gist': d.get('gist'), 'anahtar': d.get('anahtar'), 'ntfy': d.get('ntfy'), 'tam_erisim': d.get('tam_erisim'), 'gemini': d.get('gemini'), 'nobet_ai': d.get('nobet_ai'), 'telegram': d.get('telegram'), 'kanal': d.get('kanal'), 'pin': d.get('pin'), 'uygulama': d.get('uygulama')}.items() if v is not None}); save_cfg(cfg)
            print('Telefon köprüsü eşleştirildi.')
            return self.reply(200, {'ok': True})
        if self.path == '/run':
            if not isinstance(d.get('tool'), str) or not isinstance(d.get('args', []), list) or not isinstance(d.get('onay', False), bool):
                return self.reply(400, {'ok': False, 'error': 'Komut biçimi geçersiz'})
            out = run_logged(fold(d['tool']).replace(' ', '_'), d.get('args', []), d.get('onay') is True)
            return self.reply(200 if out['ok'] else 422, out)
        self.reply(404, {'ok': False})

    def log_message(self, *a):
        pass


def push(title, msg):
    """Telefona anlık bildirim (ntfy.sh, ücretsiz)."""
    topic = cfg.get('ntfy')
    if not topic:
        return
    try:
        body = json.dumps({'topic': topic, 'message': msg, 'title': title, 'tags': ['computer']}).encode('utf-8')
        req = urllib.request.Request('https://ntfy.sh/', data=body, method='POST', headers={'Content-Type': 'application/json'})
        urllib.request.urlopen(req, timeout=10)
    except Exception:
        pass


def watch_loop():
    """Eski basit izleyici; görevi artık nöbetçiler yapıyor (iş parçacığı adı korunur)."""
    while True:
        time.sleep(3600)


def relay_loop():
    """Telefon köprüsü: Gist'teki imzalı komutları okur, sonuçları yazar."""
    seen = set()
    while True:
        time.sleep(4)
        if not (cfg.get('gh') and cfg.get('gist') and cfg.get('anahtar')):
            continue
        try:
            req = urllib.request.Request('https://api.github.com/gists/' + cfg['gist'], headers={'Authorization': 'Bearer ' + cfg['gh'], 'Accept': 'application/vnd.github+json', 'Cache-Control': 'no-cache'})
            files = json.load(urllib.request.urlopen(req, timeout=15))['files']
            cmds = json.loads((files.get('pc-komut.json') or {}).get('content') or '{}').get('komutlar', [])
            try:
                results = json.loads((files.get('pc-sonuc.json') or {}).get('content') or '{}')
            except Exception:
                results = {}
            changed = False
            for c in cmds:
                cid = c.get('id')
                if not cid or cid in seen or cid in results:
                    continue
                seen.add(cid)
                msg = f"{cid}{c.get('tool')}{json.dumps(c.get('args'), ensure_ascii=False, separators=(',', ':'))}{c.get('ts')}"
                good = hmac.compare_digest(hmac.new(bytes.fromhex(cfg['anahtar']), msg.encode('utf-8'), hashlib.sha256).hexdigest(), str(c.get('sig')))
                # Onay gerektiren işlemde onayın aynı komuta ait olduğu da doğrulanır.
                if c.get('sig2') or c.get('onay'):
                    signed = json.dumps([cid, c.get('tool'), c.get('args'), c.get('ts'), bool(c.get('onay'))], ensure_ascii=False, separators=(',', ':'))
                    expected = hmac.new(bytes.fromhex(cfg['anahtar']), signed.encode('utf-8'), hashlib.sha256).hexdigest()
                    good = good and hmac.compare_digest(expected, str(c.get('sig2', '')))
                fresh = abs(time.time() * 1000 - float(c.get('ts') or 0)) < 40_000
                if not good or not fresh:
                    results[cid] = {'ok': False, 'error': 'İmza veya zaman geçersiz; komut reddedildi'}
                else:
                    print('Telefondan doğrulanmış komut alındı.')
                    out = run_logged(fold(c.get('tool')).replace(' ', '_'), c.get('args') or [], bool(c.get('onay')))
                    out.pop('image', None) if len(out.get('image', '')) > 600_000 else None
                    if len(json.dumps(out.get('file', ''))) > 700_000:
                        out.pop('file', None); out['text'] = out.get('text', '') + ' (dosya telefon köprüsü için çok büyük; bilgisayardan aç)'
                    results[cid] = out
                changed = True
            if changed:
                results = dict(list(results.items())[-20:])
                body = json.dumps({'files': {'pc-sonuc.json': {'content': json.dumps(results, ensure_ascii=False)}}}).encode('utf-8')
                urllib.request.urlopen(urllib.request.Request('https://api.github.com/gists/' + cfg['gist'], data=body, method='PATCH', headers={'Authorization': 'Bearer ' + cfg['gh'], 'Accept': 'application/vnd.github+json', 'Content-Type': 'application/json'}), timeout=20)
        except Exception as e:
            if '401' in str(e):
                print('GitHub anahtarı geçersiz; telefon köprüsü durdu.')
                time.sleep(60)



# =====================================================================================
#  NÖBETÇİLER — 7/24 çalışan, kendi kendini onaran izleme ajanları
#  Her ajan bir şeyi denetler; sorun bulursa güvenli onarımı kendisi yapar, riskli onarımı
#  Beyhan'ın onayına bırakır ve telefona bildirir. Yapay zekâ teşhisi yalnız gerçek sorunda
#  ve günlük bütçeyle çalışır. Bütün ajanlar hata yakalar; biri çökse diğerleri sürer.
# =====================================================================================
NB_FILE = os.path.join(WORK, 'nobet.json')
NB = {'agents': {}, 'incidents': [], 'runs': 0, 'started': time.time(), 'ai_day': '', 'ai_used': 0}
NB_LOCK = threading.Lock()
NB_CACHE = {}
SVC_SKIP = {'gupdate', 'gupdatem', 'edgeupdate', 'edgeupdatem', 'sppsvc', 'remoteregistry', 'mapsbroker', 'trustedinstaller', 'wuauserv', 'bits',
            'dmwappushservice', 'cdpsvc', 'onesyncsvc', 'wbiosrvc', 'tabletinputservice', 'sysmain', 'diagtrack', 'clicktorunsvc', 'gamingservices',
            'brokerinfrastructure', 'tiledatamodelsvc', 'ws-management', 'winrm', 'msiserver', 'wsearch_delayed'}


def nb_load():
    try:
        with open(NB_FILE, encoding='utf-8') as f:
            d = json.load(f)
        NB['incidents'] = d.get('incidents', [])[-200:]
        NB['baseline'] = d.get('baseline', {})
    except Exception:
        NB['baseline'] = {}


def nb_save():
    try:
        os.makedirs(WORK, exist_ok=True)
        tmp = NB_FILE + '.tmp'
        with open(tmp, 'w', encoding='utf-8') as f:
            json.dump({'incidents': NB['incidents'][-200:], 'baseline': NB.get('baseline', {})}, f, ensure_ascii=False)
        os.replace(tmp, NB_FILE)
    except Exception:
        pass


def agent(aid, ad, grup, her):
    """Ajan kaydı: fonksiyon {'durum': 'ok'|'sorun'|'atla', 'mesaj', 'onem', 'onarim': (ad, fn, guvenli)} döndürür."""
    def deco(fn):
        NB['agents'][aid] = {'id': aid, 'ad': ad, 'grup': grup, 'her': her, 'fn': fn, 'son': 0, 'durum': 'bekliyor', 'mesaj': '', 'ardisik': 0}
        return fn
    return deco


def ok(msg=''):
    return {'durum': 'ok', 'mesaj': msg}


def sorun(msg, onem='uyarı', onarim=None, esik=1):
    return {'durum': 'sorun', 'mesaj': msg, 'onem': onem, 'onarim': onarim, 'esik': esik}


def atla(msg='bu bilgisayarda geçerli değil'):
    return {'durum': 'atla', 'mesaj': msg}


def incident_for(aid):
    return next((i for i in reversed(NB['incidents']) if i['ajan'] == aid and i['durum'] in ('açık', 'onay bekliyor')), None)


DEPENDS_NET = {'kopru', 'saat', 'surum', 'veri_yedek'}  # internet yokken bunların sorunu ayrı olay sayılmaz (kök neden: internet)


def anomaly(aid, x, floor, k=3.0):
    """Öğrenen eşik: değerin bu bilgisayardaki normalini (EWMA ortalama/sapma) öğrenir; normalin çok üstü ve tabanın üstüyse True."""
    e = NB.setdefault('baseline', {}).setdefault('ewma', {}).setdefault(aid, {'m': x, 'v': 25.0, 'n': 0})
    sd = max(3.0, e['v'] ** 0.5)
    hit = e['n'] >= 20 and x >= floor and x > e['m'] + k * sd
    if not hit:  # anormal değerler normali bozmasın
        e['m'] = e['m'] * 0.95 + x * 0.05; e['v'] = e['v'] * 0.95 + (x - e['m']) ** 2 * 0.05; e['n'] += 1
    return hit, round(e['m'])


def playbook(aid, okd=None):
    pb = NB.setdefault('baseline', {}).setdefault('playbook', {}).setdefault(aid, {'ok': 0, 'fail': 0})
    if okd is not None:
        pb['ok' if okd else 'fail'] += 1
    return pb


def try_fix(inc, fn, aid):
    inc['deneme'] = inc.get('deneme', 0) + 1; inc['son_deneme'] = time.time()
    try:
        out = fn()
        inc.update(durum='açık', dogrula=True, sonuc='Yeniden denetim bekleniyor. '+str(out or '')[:240])
        return True
    except Exception as e:
        playbook(aid, False)
        inc.update(durum='açık', sonuc=f'otomatik onarım denemesi {inc["deneme"]} başarısız: ' + str(e)[:200]); return False


def nb_run_agent(a):
    try:
        r = a['fn']()
        if not isinstance(r,dict) or r.get('durum') not in ('sorun','ok','atla'):
            r = atla('Denetim sonucu yok')
    except Exception as e:
        r = {'durum': 'atla', 'mesaj': 'denetim yapılamadı: ' + str(e)[:120]}
    net = NB['agents'].get('internet')
    if r['durum'] == 'sorun' and a['id'] in DEPENDS_NET and net and net['durum'] == 'sorun':
        r = {'durum': 'atla', 'mesaj': 'internet yok (kök neden: İnternet bağlantısı)'}
    a['son'] = time.time(); a['durum'] = r['durum']; a['mesaj'] = r.get('mesaj', '')
    NB['runs'] += 1
    inc = incident_for(a['id'])
    if r['durum'] == 'atla':
        a['ardisik'] = 0
        return
    if r['durum'] == 'ok':
        a['ardisik'] = 0
        if inc:
            NB_FIXES.pop(inc['id'],None)
            if inc.pop('dogrula',False):
                playbook(a['id'],True)
                inc.update(durum='onarıldı',sonuc='Sonraki denetimde doğrulandı.',bitis=time.time())
            else:
                inc.update(durum='kendiliğinden düzeldi', bitis=time.time())
            nb_save()
        return
    a['ardisik'] += 1
    fix = r.get('onarim')
    if inc and inc.get('durum')=='onay bekliyor':
        if fix: NB_FIXES[inc['id']]=fix[1]
        else: NB_FIXES.pop(inc['id'],None)
        return
    if inc and inc.pop('dogrula',False):
        playbook(a['id'],False)
        inc['sonuc']='Yeniden denetimde sorun devam ediyor.'
        if inc.get('deneme',0)>=3 and fix:
            inc['durum']='onay bekliyor'
            NB_FIXES[inc['id']]=fix[1]
        nb_save()
        return
    # açık olayda güvenli onarımı artan aralıklarla yeniden dene (10, 20, 40 dk); 3 denemeden sonra Beyhan'a bırak
    if inc and inc['durum'] == 'açık' and fix and fix[2] and inc.get('deneme', 0) < 3 and time.time() - inc.get('son_deneme', 0) > 600 * 2 ** (inc.get('deneme', 1) - 1):
        if not try_fix(inc, fix[1], a['id']) and inc['deneme'] >= 3:
            inc['durum'] = 'onay bekliyor'; NB_FIXES[inc['id']] = fix[1]
            push('JARVIS nöbetçi · ' + inc['ad'], inc['mesaj'] + ' → otomatik onarım 3 kez başarısız, onayını bekliyor')
            threading.Thread(target=nb_ai, args=(inc,), daemon=True).start()
        nb_save(); return
    if a['ardisik'] < r.get('esik', 1) or inc:
        return
    day_ago = time.time() - 86400
    repeat = sum(1 for i in NB['incidents'] if i['ajan'] == a['id'] and i['zaman'] > day_ago)
    msg, onem = r['mesaj'], r.get('onem', 'uyarı')
    if repeat >= 2:
        msg += f' — TEKRARLAYAN SORUN (24 saatte {repeat + 1}. kez)'
        if onem == 'bilgi':
            onem = 'uyarı'
        elif repeat >= 3:
            onem = 'kritik'
    inc = {'id': secrets.token_hex(4), 'ajan': a['id'], 'ad': a['ad'], 'grup': a['grup'], 'mesaj': msg, 'onem': onem,
           'zaman': time.time(), 'durum': 'açık', 'onarim': fix[0] if fix else '', 'guvenli': bool(fix and fix[2]), 'sonuc': '', 'teshis': ''}
    with NB_LOCK:
        NB['incidents'].append(inc)
    pb = playbook(a['id'])
    if fix and fix[2] and not (pb['fail'] >= 3 and pb['ok'] == 0):
        try_fix(inc, fix[1], a['id'])
    elif fix:
        inc['durum'] = 'onay bekliyor'
        if fix[2]:
            inc['sonuc'] = 'bu onarım daha önce hep başarısız oldu; otomatik denenmedi'
        NB_FIXES[inc['id']] = fix[1]
    if inc['onem'] == 'kritik' or inc['durum'] == 'onay bekliyor' or (inc['durum'] == 'açık' and inc['onem'] != 'bilgi'):
        threading.Thread(target=nb_ai, args=(inc,), daemon=True).start()
        push('JARVIS nöbetçi · ' + inc['ad'], inc['mesaj'] + ' → ' + inc['durum'] + (': ' + inc['onarim'] if inc['onarim'] else ''))
    elif inc['durum'] == 'onarıldı' and inc['onem'] != 'bilgi':
        push('JARVIS onardı · ' + inc['ad'], inc['mesaj'] + ' → ' + inc['sonuc'])
    nb_save()


NB_FIXES = {}


def nb_approve(iid, yes):
    inc = next((i for i in NB['incidents'] if i['id'] == iid), None)
    if not inc or inc['durum'] != 'onay bekliyor':
        raise ValueError('Onay bekleyen böyle bir olay yok')
    fn = NB_FIXES.pop(iid, None)
    if yes and not fn:
        raise ValueError('Güncel onarım adımı yok. Yeniden denetim gerekli.')
    if not yes:
        inc.update(durum='reddedildi' if not yes else 'onarım yok', bitis=time.time()); nb_save(); return inc
    try:
        inc.update(durum='açık', dogrula=True, sonuc='Doğrulama bekleniyor. '+str(fn() or '')[:240])
    except Exception as e:
        inc.update(durum='açık', sonuc='onarım başarısız: ' + str(e)[:200])
    nb_save(); return inc


def nb_ai(inc):
    """Gerçek sorunda Gemini ile kısa teşhis (günlük 30 istek bütçesi)."""
    key = cfg.get('gemini')
    if not key or cfg.get('nobet_ai') is not True or cfg.get('yerel_gozlem') is True:
        return
    day = datetime.date.today().isoformat()
    if NB['ai_day'] != day:
        NB['ai_day'] = day; NB['ai_used'] = 0
    if NB['ai_used'] >= 30:
        return
    NB['ai_used'] += 1
    # No event logs, paths, command lines or free-form incident text leave this process.
    group=inc.get('grup','')
    category=group if group in ('Bellek','Disk','Ağ','Sistem','Güvenlik','İnternet','Pil','İşlemci') else 'Sistem'
    level=inc.get('onem')
    if level not in ('bilgi','uyarı','kritik'):
        level='uyarı'
    prompt=f'Windows denetimi. Kategori {category}, önem {level}. Genel öneri ver. Türkçe, en fazla 3 kısa cümle. Kesin tanı koyma.'
    body = json.dumps({'contents': [{'role': 'user', 'parts': [{'text': prompt}]}], 'generationConfig': {'maxOutputTokens': 300}}).encode('utf-8')
    for model in ('gemini-flash-lite-latest', 'gemini-2.5-flash-lite', 'gemini-flash-latest'):
        try:
            req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent', data=body, method='POST', headers={'Content-Type': 'application/json', 'x-goog-api-key': key})
            d = json.load(urllib.request.urlopen(req, timeout=30))
            inc['teshis'] = ''.join(p.get('text', '') for p in d['candidates'][0]['content']['parts']).strip()[:800]
            nb_save(); return
        except Exception:
            continue


def one(text):
    """PowerShell JSON çıktısı: tek kayıt, liste (ör. iki pil) veya boş/bozuk olabilir → tek sözlük ya da {}."""
    try:
        d = json.loads(text or 'null')
    except ValueError:
        return {}
    if isinstance(d, list):
        d = next((x for x in d if isinstance(x, dict)), {})
    return d if isinstance(d, dict) else {}


def nb_services():
    """Otomatik başlayan servislerin durumu (2 dakikada bir tek PowerShell çağrısı, tüm servis ajanları paylaşır)."""
    c = NB_CACHE.get('svc')
    if c and time.time() - c[0] < 110:
        return c[1]
    try:
        rows = json.loads(ps("Get-CimInstance Win32_Service -Filter \"StartMode='Auto'\" | Select-Object Name,DisplayName,State,ExitCode | ConvertTo-Json -Compress", 40) or '[]')
    except ValueError:
        rows = []
    rows = [r for r in (rows if isinstance(rows, list) else [rows]) if isinstance(r, dict) and r.get('Name')]
    d = {r['Name']: r for r in rows}
    NB_CACHE['svc'] = (time.time(), d)
    return d


def nb_register_services():
    if not WIN:
        return
    try:
        svcs = nb_services()
    except Exception:
        return
    for name, r in svcs.items():
        if name.lower() in SVC_SKIP or name.lower().endswith(('_', 'svc_')) or '_' in name:  # kullanıcıya özel servis kopyaları atlanır
            continue
        def make(n=name, disp=r.get('DisplayName') or name):
            def chk():
                s = nb_services().get(n)
                if not s:
                    return atla('servis kaldırılmış')
                if s.get('State') == 'Running':
                    return ok('çalışıyor')
                if (s.get('ExitCode') or 0) == 0:
                    return ok('durmuş ama hata yok (isteğe bağlı başlar)')
                return sorun(f'“{disp}” servisi çöktü (çıkış kodu {s.get("ExitCode")})', 'uyarı', ('servisi yeniden başlat', lambda: ps(f"Start-Service -Name '{n}' -ErrorAction Stop; (Get-Service '{n}').Status", 40), True), esik=2)
            return chk
        agent('servis:' + name, (r.get('DisplayName') or name)[:60], 'Windows servisleri', 120)(make())


def nb_register():
    for d in drives():
        def mk(dr=d):
            def chk():
                u = shutil.disk_usage(dr); free = u.free / u.total
                if free < 0.05:
                    return sorun(f'{dr} diski neredeyse dolu: {u.free / 2**30:.1f} GB boş', 'kritik', ('geçici dosyaları temizle', lambda: tool('temizlik_sil', [], True)['text'], False))
                if free < 0.10:
                    return sorun(f'{dr} diskinde yer azaldı: %{free * 100:.0f} boş', 'uyarı', ('geçici dosyaları temizle', lambda: tool('temizlik_sil', [], True)['text'], False), esik=2)
                return ok(f'%{free * 100:.0f} boş')
            return chk
        agent('disk:' + d, f'{d} disk alanı', 'Depolama', 600)(mk())

    @agent('bellek', 'Bellek (RAM) baskısı', 'Performans', 60)
    def _():
        load, total, used = mem_info()
        hit, norm = anomaly('bellek', load, 85)
        if load >= 92 or hit:
            top = ps("Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First 3 | ForEach-Object { $_.ProcessName + ' ' + [int]($_.WorkingSet64/1MB) + 'MB' }", 15).replace('\r', '').replace('\n', ', ') if WIN else ''
            return sorun(f'Bellek %{load} dolu (bu bilgisayarın normali %{norm}). En çok kullanan: {top}', 'uyarı', esik=3)
        return ok(f'%{load} · normali %{norm}')

    @agent('islemci', 'İşlemci yükü', 'Performans', 60)
    def _():
        c = cpu_load()
        if c < 0:
            return atla()
        hit, norm = anomaly('islemci', c, 85)
        if c >= 95 or hit:
            top = ps("Get-Process | Sort-Object CPU -Descending | Select-Object -First 3 | ForEach-Object { $_.ProcessName }", 15).replace('\r', '').replace('\n', ', ') if WIN else ''
            return sorun(f'İşlemci sürekli %{c} yükte (normali %{norm}). Olası: {top}', 'uyarı', esik=4)
        return ok(f'%{c} · normali %{norm}')

    @agent('internet', 'İnternet bağlantısı', 'Ağ', 120)
    def _():
        import socket
        try:
            socket.setdefaulttimeout(5); socket.gethostbyname('www.google.com')
        except Exception:
            return sorun('Alan adı çözülemiyor (DNS) — internet yok veya DNS bozuk', 'uyarı', ('DNS önbelleğini temizle', lambda: subprocess.run(['ipconfig', '/flushdns'], capture_output=True, creationflags=NO_WINDOW) and 'DNS önbelleği temizlendi', True) if WIN else None, esik=2)
        try:
            urllib.request.urlopen('https://www.google.com/generate_204', timeout=8)
        except Exception:
            return sorun('İnternete erişilemiyor (DNS çalışıyor, bağlantı yok)', 'uyarı', esik=2)
        return ok('çevrimiçi')

    @agent('defender', 'Virüs koruması (Defender)', 'Güvenlik', 900)
    def _():
        if not WIN:
            return atla()
        d = one(ps('Get-MpComputerStatus | Select-Object RealTimeProtectionEnabled,AntivirusEnabled,AntivirusSignatureAge | ConvertTo-Json -Compress', 30))
        if not d:
            return atla('Defender bilgisi yok (başka bir virüs programı kullanılıyor olabilir)')
        if d.get('AntivirusEnabled') is False or d.get('RealTimeProtectionEnabled') is False:
            return sorun('Gerçek zamanlı virüs koruması KAPALI', 'kritik', ('korumayı aç (yönetici izni gerekebilir)', lambda: ps('Set-MpPreference -DisableRealtimeMonitoring $false', 30) or 'açıldı', False))
        if (d.get('AntivirusSignatureAge') or 0) > 3:
            return sorun(f'Virüs tanımları {d.get("AntivirusSignatureAge")} gündür güncellenmemiş', 'uyarı', ('tanımları güncelle', lambda: ps('Update-MpSignature', 300) or 'güncellendi', True))
        return ok('açık, tanımlar güncel')

    @agent('tehdit', 'Algılanan tehditler', 'Güvenlik', 1800)
    def _():
        if not WIN:
            return atla()
        t = ps("Get-MpThreatDetection | Where-Object { $_.InitialDetectionTime -gt (Get-Date).AddDays(-1) } | ForEach-Object { $_.ThreatID }", 30)
        return sorun('Son 24 saatte Defender tehdit algıladı: ' + t.replace('\n', ', '), 'kritik') if t.strip() else ok('tehdit yok')

    @agent('guvenlik_duvari', 'Güvenlik duvarı', 'Güvenlik', 1800)
    def _():
        if not WIN:
            return atla()
        off = ps("Get-NetFirewallProfile | Where-Object { -not $_.Enabled } | ForEach-Object { $_.Name }", 20).strip()
        return sorun('Güvenlik duvarı kapalı: ' + off.replace('\n', ', '), 'kritik', ('güvenlik duvarını aç (yönetici izni gerekebilir)', lambda: ps('Set-NetFirewallProfile -All -Enabled True', 30) or 'açıldı', False)) if off else ok('açık')

    @agent('hosts', 'Hosts dosyası bütünlüğü', 'Güvenlik', 1800)
    def _():
        hp = r'C:\Windows\System32\drivers\etc\hosts' if WIN else '/etc/hosts'
        try:
            h = hashlib.sha256(open(hp, 'rb').read()).hexdigest()
        except Exception:
            return atla('okunamadı')
        base = NB.setdefault('baseline', {})
        if not base.get('hosts'):
            base['hosts'] = h; nb_save(); return ok('temel kayıt alındı')
        if base['hosts'] != h:
            return sorun('Hosts dosyası değişti — zararlı yazılım siteleri yönlendiriyor olabilir', 'kritik', ('değişikliği bilinen olarak kabul et', lambda: base.update(hosts=h) or nb_save() or 'yeni hâl kaydedildi', False))
        return ok('değişmedi')

    @agent('baslangic_yeni', 'Yeni başlangıç programları', 'Güvenlik', 1800)
    def _():
        if not WIN:
            return atla()
        cur = sorted(x for x in ps("Get-CimInstance Win32_StartupCommand | ForEach-Object { $_.Name }", 20).splitlines() if x.strip())
        base = NB.setdefault('baseline', {})
        if 'startup' not in base:
            base['startup'] = cur; nb_save(); return ok(f'{len(cur)} program kaydedildi')
        new = [x for x in cur if x not in base['startup']]
        if new:
            return sorun('Bilgisayar açılışına yeni program eklendi: ' + ', '.join(new), 'uyarı', ('bilinen olarak kabul et', lambda: base.update(startup=cur) or nb_save() or 'kabul edildi', False))
        return ok(f'{len(cur)} program, yeni yok')

    @agent('olay_gunlugu', 'Sistem hata kayıtları', 'Sistem sağlığı', 600)
    def _():
        if not WIN:
            return atla()
        n = ps("(Get-WinEvent -FilterHashtable @{LogName='System';Level=1,2;StartTime=(Get-Date).AddMinutes(-15)} -ErrorAction SilentlyContinue | Measure-Object).Count", 20).strip() or '0'
        return sorun(f'Son 15 dakikada {n} sistem hatası kaydedildi', 'uyarı', esik=2) if int(n) >= 5 else ok(f'{n} hata')

    @agent('cokmeler', 'Program çökmeleri', 'Sistem sağlığı', 900)
    def _():
        if not WIN:
            return atla()
        out = ps("Get-WinEvent -FilterHashtable @{LogName='Application';Id=1000;StartTime=(Get-Date).AddHours(-1)} -ErrorAction SilentlyContinue | ForEach-Object { ($_.Properties[0].Value) } | Group-Object | ForEach-Object { $_.Name + ' x' + $_.Count }", 20).strip()
        return sorun('Son 1 saatte çöken programlar: ' + out.replace('\n', ', '), 'uyarı') if out else ok('çökme yok')

    @agent('disk_saglik', 'Disk donanım sağlığı', 'Depolama', 3600)
    def _():
        if not WIN:
            return atla()
        bad = ps("Get-PhysicalDisk | Where-Object { $_.HealthStatus -ne 'Healthy' } | ForEach-Object { $_.FriendlyName + ' ' + $_.HealthStatus }", 20).strip()
        return sorun('Disk sağlığı bozuluyor: ' + bad + ' — hemen yedek al', 'kritik', ('Belgeler klasörünü yedekle', lambda: tool('yedekle', [os.path.join(HOME, 'Documents')], True)['text'], False)) if bad else ok('sağlıklı')

    @agent('gezgin', 'Masaüstü (Gezgin) çalışıyor', 'Sistem sağlığı', 120)
    def _():
        if not WIN:
            return atla()
        if proc_running('explorer.exe') is False:
            return sorun('Görev çubuğu ve masaüstü (explorer) kapanmış', 'uyarı', ('Gezgini yeniden başlat', lambda: subprocess.Popen(['explorer.exe']) and 'başlatıldı', True))
        return ok('çalışıyor')

    @agent('saat', 'Saat doğruluğu', 'Sistem sağlığı', 3600)
    def _():
        try:
            d = urllib.request.urlopen('https://www.google.com/generate_204', timeout=8).headers.get('Date')
            from email.utils import parsedate_to_datetime
            drift = abs(time.time() - parsedate_to_datetime(d).timestamp())
        except Exception:
            return atla('internet yok')
        if drift > 120:
            return sorun(f'Bilgisayar saati {int(drift)} saniye kaymış', 'uyarı', ('saati eşitle', lambda: subprocess.run(['w32tm', '/resync'], capture_output=True, creationflags=NO_WINDOW) and 'eşitleme istendi', True) if WIN else None)
        return ok(f'{int(drift)} sn fark')

    @agent('yeniden_baslatma', 'Bekleyen yeniden başlatma', 'Güncellemeler', 3600)
    def _():
        if not WIN:
            return atla()
        p = ps("Test-Path 'HKLM:\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\WindowsUpdate\\Auto Update\\RebootRequired'", 10).strip()
        return sorun('Güncellemeler için bilgisayarın yeniden başlatılması bekleniyor', 'bilgi') if p == 'True' else ok('yok')

    @agent('guncelleme', 'Windows güncellemeleri', 'Güncellemeler', 21600)
    def _():
        if not WIN:
            return atla()
        d = ps("(Get-HotFix | Sort-Object InstalledOn -Descending | Select-Object -First 1).InstalledOn.ToString('yyyy-MM-dd')", 30).strip()
        try:
            days = (datetime.date.today() - datetime.date.fromisoformat(d)).days
        except Exception:
            return atla('tarih okunamadı')
        return sorun(f'Son Windows güncellemesi {days} gün önce', 'uyarı', ('Windows Update ekranını aç', lambda: open_target('ms-settings:windowsupdate') or 'açıldı', True)) if days > 40 else ok(f'{days} gün önce')

    @agent('yazici_kuyruk', 'Yazıcı kuyruğu', 'Aygıtlar', 600)
    def _():
        if not WIN:
            return atla()
        n = ps("(Get-Printer | ForEach-Object { Get-PrintJob -PrinterName $_.Name -ErrorAction SilentlyContinue } | Where-Object { $_.JobStatus -match 'Error|Blocked' } | Measure-Object).Count", 20).strip() or '0'
        return sorun(f'{n} yazdırma işi takıldı', 'uyarı', ('yazdırma hizmetini yeniden başlat', lambda: ps('Restart-Service Spooler -Force', 40) or 'yeniden başlatıldı', False)) if int(n) else ok('takılan iş yok')

    @agent('pil', 'Pil durumu', 'Aygıtlar', 300)
    def _():
        if not WIN:
            return atla()
        d = one(ps('Get-CimInstance Win32_Battery | Select-Object EstimatedChargeRemaining,BatteryStatus | ConvertTo-Json -Compress', 15))
        if not d:
            return atla('pil yok')
        lvl, st = d.get('EstimatedChargeRemaining', 100), d.get('BatteryStatus')
        return sorun(f'Pil %{lvl} ve şarj olmuyor', 'uyarı') if lvl < 15 and st == 1 else ok(f'%{lvl}')

    @agent('temp', 'Geçici dosya birikimi', 'Depolama', 21600)
    def _():
        size = 0; tmp = tempfile.gettempdir()
        for dp, dn, fn in os.walk(tmp):
            for f in fn:
                try:
                    size += os.path.getsize(os.path.join(dp, f))
                except OSError:
                    pass
        return sorun(f'Geçici dosyalar {size / 2**30:.1f} GB yer kaplıyor', 'bilgi', ('geçici dosyaları temizle', lambda: tool('temizlik_sil', [], True)['text'], False)) if size > 5 * 2**30 else ok(f'{size / 2**20:.0f} MB')

    # --- yardımcının kendi sağlığı (kendi kendini onarma) ---
    @agent('yardimci_iplikler', 'JARVIS yardımcısı iş parçacıkları', 'Kendi kendini onarma', 60)
    def _():
        dead = [n for n, t in THREADS.items() if not t.is_alive()]
        if dead:
            def revive():
                for n in dead:
                    start_thread(n)
                return 'yeniden başlatıldı: ' + ', '.join(dead)
            return sorun('Durmuş iş parçacığı: ' + ', '.join(dead), 'uyarı', ('yeniden başlat', revive, True))
        return ok('hepsi çalışıyor')

    @agent('yardimci_ayar', 'Yardımcı ayar dosyası', 'Kendi kendini onarma', 600)
    def _():
        try:
            with open(CONFIG, encoding='utf-8') as f:
                json.load(f)
            return ok('sağlam')
        except Exception:
            return sorun('Ayar dosyası bozulmuş', 'uyarı', ('bellekteki ayarlardan yeniden yaz', lambda: save_cfg(cfg) or 'onarıldı', True))

    @agent('yardimci_kayit', 'İşlem kaydı boyutu', 'Kendi kendini onarma', 3600)
    def _():
        lp = os.path.join(WORK, 'islem-kaydi.txt')
        if os.path.isfile(lp) and os.path.getsize(lp) > 5 * 2**20:
            def rotate():
                os.replace(lp, lp + '.' + datetime.date.today().isoformat()); return 'kayıt arşivlendi'
            return sorun('İşlem kaydı 5 MB’ı geçti', 'bilgi', ('arşivle ve yeniden başlat', rotate, True))
        return ok('normal')

    @agent('kopru', 'Telefon köprüsü (eşitleme)', 'Bağlantılar', 900)
    def _():
        if not cfg.get('gist'):
            return atla('eşitleme kurulmamış')
        try:
            req = urllib.request.Request('https://api.github.com/gists/' + cfg['gist'], headers={'Authorization': 'Bearer ' + cfg.get('gh', ''), 'Accept': 'application/vnd.github+json'})
            urllib.request.urlopen(req, timeout=15)
            return ok('erişilebilir')
        except urllib.error.HTTPError as e:
            return sorun('Telefon köprüsü çalışmıyor: GitHub ' + str(e.code) + (' (anahtar geçersiz/süresi dolmuş)' if e.code == 401 else ''), 'uyarı', esik=2)
        except Exception:
            return atla('internet yok')

    @agent('veri_yedek', 'JARVIS verisi günlük yedek', 'Veri koruma', 3600)
    def _():
        if not cfg.get('gist'):
            return atla('eşitleme kurulmamış')
        day = datetime.date.today().isoformat(); dst = os.path.join(WORK, 'Yedekler', 'jarvis-veri-' + day + '.enc')
        if os.path.isfile(dst):
            return ok('bugünün yedeği var')
        def backup():
            req = urllib.request.Request('https://api.github.com/gists/' + cfg['gist'], headers={'Authorization': 'Bearer ' + cfg.get('gh', ''), 'Accept': 'application/vnd.github+json'})
            f = json.load(urllib.request.urlopen(req, timeout=20))['files'].get('jarvis.enc', {})
            content = f.get('content') or (urllib.request.urlopen(f['raw_url'], timeout=20).read().decode() if f.get('raw_url') else '')
            if not content:
                raise RuntimeError('veri yok')
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            with open(dst, 'w', encoding='utf-8') as fh:
                fh.write(content)
            old = sorted(x for x in os.listdir(os.path.dirname(dst)) if x.startswith('jarvis-veri-'))
            for x in old[:-30]:
                os.remove(os.path.join(os.path.dirname(dst), x))
            return 'şifreli yedek alındı: ' + os.path.basename(dst)
        return sorun('Bugünün JARVIS veri yedeği alınmadı', 'bilgi', ('şifreli yedeği al', backup, True))

    @agent('surum', 'Yardımcı sürümü', 'Kendi kendini onarma', 21600)
    def _():
        try:
            latest = urllib.request.urlopen('https://beyhanerden64-rgb.github.io/jarvis/pc/version.txt', timeout=10).read().decode().strip()
        except Exception:
            return atla('kontrol edilemedi')
        if re.fullmatch(r'[0-9]+(?:[.][0-9]+){2}',latest) and tuple(map(int,latest.split('.'))) > tuple(map(int,VERSION.split('.'))):
            def update():
                return tool('kendini_guncelle', [], True)['text']
            return sorun(f'Yeni yardımcı sürümü var: {latest} (şu an {VERSION})', 'bilgi', ('güncelle', update, True))
        return ok('güncel')

    nb_register_services()


def nobet_loop():
    nb_load()
    try:
        nb_register()
    except Exception as e:
        print('nöbetçi kaydı hatası:', e)
    while True:
        due = [a for a in list(NB['agents'].values()) if time.time() - a['son'] >= a['her']]
        for a in due[:40]:  # tur başına sınır: bilgisayarı yormaz
            nb_run_agent(a)
            time.sleep(0.2)
        OBSERVER.sample(time.monotonic(), time.time(), list(NB['agents'].values()))
        if time.time() - NB.get('saved_at', 0) > 600:
            NB['saved_at'] = time.time(); nb_save()
        time.sleep(15)


def nb_state():
    ag = list(NB['agents'].values())
    groups = {}
    for a in ag:
        g = groups.setdefault(a['grup'], {'toplam': 0, 'sorun': 0, 'atla': 0})
        g['toplam'] += 1; g['sorun'] += a['durum'] == 'sorun'; g['atla'] += a['durum'] == 'atla'
    return {'ajan': len(ag), 'calisan': sum(a['durum'] != 'atla' for a in ag), 'sorun': sum(a['durum'] == 'sorun' for a in ag), 'tur': NB['runs'],
            'baslangic': NB['started'], 'gruplar': groups, 'ai_kullanim': NB['ai_used'],
            'ajanlar': [{k: a[k] for k in ('id', 'ad', 'grup', 'durum', 'mesaj', 'son')} for a in ag if a['durum'] in ('sorun',)] + [{k: a[k] for k in ('id', 'ad', 'grup', 'durum', 'mesaj', 'son')} for a in ag if a['durum'] not in ('sorun',)][:400],
            'olaylar': NB['incidents'][-60:]}



# =====================================================================================
#  TELEGRAM KANALI — Beyhan JARVIS'e Telegram'dan yazar; yardımcı Gemini ile cevaplar ve
#  güvenli bilgisayar işlemlerini yapar. Riskli işlemler buradan yapılmaz (uygulamada onay ister).
#  Eşleştirme: bota "/start ERİŞİM-KODU". Yalnız eşleşen sohbet cevap alır.
# =====================================================================================
TG_SAFE = ['durum', 'sistem_ozet', 'sistem', 'pil', 'wifi', 'programlar', 'surecler', 'pencereler', 'dosya_ara', 'son_dosyalar', 'klasor_listele',
           'ag_bilgi', 'gunluk', 'pano_al', 'servisler', 'nobet', 'nobet_tara', 'ac', 'url', 'ses', 'medya', 'kilitle', 'bildirim', 'ses_ayarla', 'temizlik', 'monitor']
TG_HIST = {}


def tg_api(method, data=None, files=None, timeout=60):
    url = f"https://api.telegram.org/bot{cfg['telegram']}/{method}"
    if files:
        b = '----jarvis' + secrets.token_hex(8); body = b''
        for k, v in (data or {}).items():
            body += f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
        for k, (fn, content, ct) in files.items():
            body += f'--{b}\r\nContent-Disposition: form-data; name="{k}"; filename="{fn}"\r\nContent-Type: {ct}\r\n\r\n'.encode() + content + b'\r\n'
        body += f'--{b}--\r\n'.encode()
        req = urllib.request.Request(url, data=body, method='POST', headers={'Content-Type': 'multipart/form-data; boundary=' + b})
    else:
        req = urllib.request.Request(url, data=json.dumps(data or {}).encode('utf-8'), method='POST', headers={'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(req, timeout=timeout))


def tg_send(chat, text):
    for i in range(0, max(1, len(text)), 3900):
        tg_api('sendMessage', {'chat_id': chat, 'text': text[i:i + 3900] or '…'})


def tg_gemini(chat, text):
    key = cfg.get('gemini')
    if not key:
        return 'Gemini anahtarı yardımcıya verilmemiş. JARVIS → OTOMASYON → Telegram → “Bilgisayar yardımcısına bağla”ya bas.'
    hist = TG_HIST.setdefault(chat, [])
    hist.append({'role': 'user', 'parts': [{'text': text}]})
    sysmsg = (f'Sen JARVIS’sin: fizyoterapist Beyhan Erden’in kişisel asistanı. Şu an Telegram’dan yazıyor; sen onun Windows bilgisayarındaki yardımcıda çalışıyorsun ({platform.node()}). '
              f'Kısa, doğal Türkçe yaz. Bilgisayarla ilgili işler için pc aracını kullan. Silme, kurma, kapatma, PowerShell gibi riskli işleri buradan YAPAMAZSIN; '
              f'bunları JARVIS uygulamasından onaylayarak yapmasını söyle. Saat: {datetime.datetime.now().strftime("%d.%m.%Y %H:%M")}.')
    tools = [{'functionDeclarations': [{'name': 'pc', 'description': 'Bilgisayarda güvenli bir işlem yapar ve sonucu döndürür. ac: program/site aç; url: adres aç; ses: yukari/asagi/kapat; medya: oynat/sonraki/onceki; dosya_ara: sorgu; klasor_listele: yol; nobet: izleme ajanlarının raporu; bildirim: ekrana mesaj.',
                                        'parameters': {'type': 'OBJECT', 'properties': {'komut': {'type': 'STRING', 'enum': TG_SAFE}, 'argumanlar': {'type': 'ARRAY', 'items': {'type': 'STRING'}}}, 'required': ['komut']}}]}]
    contents = hist[-12:]
    for _ in range(5):
        body = json.dumps({'systemInstruction': {'parts': [{'text': sysmsg}]}, 'contents': contents, 'tools': tools, 'generationConfig': {'maxOutputTokens': 1200}}).encode('utf-8')
        d = None
        for model in ('gemini-flash-lite-latest', 'gemini-2.5-flash-lite', 'gemini-flash-latest', 'gemini-2.5-flash'):
            try:
                req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent', data=body, method='POST', headers={'Content-Type': 'application/json', 'x-goog-api-key': key})
                d = json.load(urllib.request.urlopen(req, timeout=45)); break
            except Exception:
                continue
        if not d:
            return 'Yapay zekâya şu an ulaşılamadı (kota dolmuş olabilir). /durum, /nobet, /ekran komutları yine çalışır.'
        parts = d.get('candidates', [{}])[0].get('content', {}).get('parts', [])
        calls = [p['functionCall'] for p in parts if 'functionCall' in p]
        if not calls:
            out = ''.join(p.get('text', '') for p in parts).strip() or 'Tamam.'
            hist.append({'role': 'model', 'parts': [{'text': out}]}); del hist[:-12]
            return out
        contents = contents + [{'role': 'model', 'parts': parts}]
        resp = []
        for c in calls:
            args = c.get('args', {}); cmd = fold(args.get('komut', '')).replace(' ', '_')
            if cmd not in TG_SAFE:
                res = 'Bu işlem Telegram’dan yapılamaz; JARVIS uygulamasından onaylayarak yap.'
            else:
                out = run_logged(cmd, args.get('argumanlar') or [], False)
                res = out.get('text') if out.get('ok') else 'HATA: ' + str(out.get('error'))
            resp.append({'functionResponse': {'name': 'pc', 'response': {'sonuc': str(res)[:3000]}}})
        contents = contents + [{'role': 'user', 'parts': resp}]
    return 'İşlem çok uzadı; daha kısa bir istekle dene.'


def tg_handle(msg):
    chat = msg['chat']['id']; text = (msg.get('text') or '').strip()
    if text.startswith('/start'):
        code = text[6:].strip().upper()
        if code and hmac.compare_digest(code, cfg['kod']):
            cfg['tg_chat'] = chat; save_cfg(cfg)
            return tg_send(chat, 'Eşleşme tamam, Beyhan. Ben JARVIS. Bana buradan yaz. Komutlar: /durum /nobet /ekran /kilitle')
        return tg_send(chat, 'Eşleşmek için: /start ERİŞİM-KODU (JARVIS yardımcısının kodu)')
    if chat != cfg.get('tg_chat'):
        return tg_send(chat, 'Bu sohbet JARVIS’e bağlı değil.')
    if text == '/ekran':
        d = tool('ekran', [], False)
        return tg_api('sendPhoto', {'chat_id': chat, 'caption': 'Ekran'}, {'photo': ('ekran.jpg', base64.b64decode(d['image']), 'image/jpeg')})
    if text in ('/durum', '/nobet', '/kilitle'):
        return tg_send(chat, run_logged({'/durum': 'sistem_ozet', '/nobet': 'nobet', '/kilitle': 'kilitle'}[text], [], False).get('text') or 'tamam')
    if text:
        tg_api('sendChatAction', {'chat_id': chat, 'action': 'typing'}, timeout=10)
        tg_send(chat, tg_gemini(chat, text))


def telegram_loop():
    off = 0
    while True:
        if not cfg.get('telegram'):
            time.sleep(20); continue
        try:
            r = tg_api('getUpdates', {'offset': off, 'timeout': 50, 'allowed_updates': ['message']}, timeout=65)
            for u in r.get('result', []):
                off = u['update_id'] + 1
                if 'message' in u:
                    try:
                        tg_handle(u['message'])
                    except Exception as e:
                        try:
                            tg_send(u['message']['chat']['id'], 'Hata: ' + str(e)[:200])
                        except Exception:
                            pass
        except urllib.error.HTTPError as e:
            time.sleep(300 if e.code in (401, 404) else 30)
        except Exception:
            time.sleep(15)


# =====================================================================================
#  9.2 — SESLİ UYANDIRMA (“Hey Jarvis / Hey Satürn”), SİSTEM TEPSİSİ, SİRİ KOMUT KANALI
#  Uyandırma: Windows’un kendi konuşma tanıması (System.Speech, çevrimdışı, ücretsiz) yalnız uyandırma
#  sözcüklerini dinler; ses kaydetmez, internete göndermez. Duyunca Satürn’ü dinleme modunda açar.
#  Tepsi: saatin yanındaki simge — Satürn’ü aç · Sesli komut · Uyandırma aç/kapat · Yardımcıyı kapat.
#  Siri kanalı: iPhone’daki “Satürn’e ilet” kestirmesinin bıraktığı, PIN’i doğru ve “bilgisayarda …”
#  ile başlayan komutları bilgisayardaki Satürn’de açar (Satürn kendi onay kurallarıyla yürütür).
# =====================================================================================
EXTRA = {}
APP_URL = 'https://beyhanerden64-rgb.github.io/jarvis/'
WAKE_OFF = os.path.join(WORK, 'uyandirma_kapali')
WAKE_WORDS = ['hey jarvis', 'hey saturn', 'hey satürn', 'okay jarvis', 'jarvis wake up']


def app_url(q=None, listen=False):
    base = cfg.get('uygulama') or APP_URL
    if listen:
        return base + '?dinle=1'
    if q:
        return base + '?q=' + urllib.parse.quote(q)
    return base


WAKE_PS = r"""
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$rec = $null
foreach ($c in @('en-US', 'en-GB', 'tr-TR')) { try { $rec = New-Object System.Speech.Recognition.SpeechRecognitionEngine([System.Globalization.CultureInfo]::new($c)); break } catch {} }
if (-not $rec) { $rec = New-Object System.Speech.Recognition.SpeechRecognitionEngine }
$ch = New-Object System.Speech.Recognition.Choices
foreach ($w in @(__WORDS__)) { $ch.Add($w) }
$gb = New-Object System.Speech.Recognition.GrammarBuilder
$gb.Culture = $rec.RecognizerInfo.Culture
$gb.Append($ch)
$rec.LoadGrammar((New-Object System.Speech.Recognition.Grammar($gb)))
$rec.SetInputToDefaultAudioDevice()
[Console]::Out.WriteLine('READY ' + $rec.RecognizerInfo.Culture.Name); [Console]::Out.Flush()
while ($true) {
  $r = $rec.Recognize([TimeSpan]::FromSeconds(4))
  if ($r -ne $null) { [Console]::Out.WriteLine('WAKE ' + $r.Confidence.ToString([System.Globalization.CultureInfo]::InvariantCulture) + ' ' + $r.Text); [Console]::Out.Flush() }
}
"""


def wake_script():
    words = ', '.join("'" + w.replace("'", "") + "'" for w in WAKE_WORDS)
    return WAKE_PS.replace('__WORDS__', words)


def wake_decide(line, last, now, off=False, min_conf=0.80, gap=8.0):
    """Tanıyıcı satırından uyandırma kararı (test edilebilir saf işlev): (uyan_mı, sebep)."""
    if not line.startswith('WAKE '):
        return False, 'satır değil'
    parts = line.split(' ', 2)
    try:
        conf = float(parts[1])
    except Exception:
        return False, 'güven okunamadı'
    if off:
        return False, 'uyandırma kapalı'
    if conf < min_conf:
        return False, f'güven düşük ({conf:.2f})'
    if now - last < gap:
        return False, 'çok sık'
    return True, parts[2] if len(parts) > 2 else ''


def wake_loop():
    if not WIN:
        EXTRA['uyandirma'] = 'yalnız Windows'
        return
    last = 0.0
    while True:
        if not cfg.get('uyandirma', True):
            EXTRA['uyandirma'] = 'kapalı (ayar)'; time.sleep(30); continue
        try:
            p = subprocess.Popen(['powershell', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', wake_script()], stdout=subprocess.PIPE, stderr=subprocess.PIPE, creationflags=NO_WINDOW, text=True, encoding='utf-8', errors='replace')
            EXTRA['wake_pid'] = p.pid
            for line in p.stdout:
                line = line.strip()
                if line.startswith('READY'):
                    EXTRA['uyandirma'] = 'dinliyor (“Hey Jarvis”, ' + line[6:] + ')'
                    continue
                ok_, why = wake_decide(line, last, time.time(), os.path.exists(WAKE_OFF))
                if ok_:
                    last = time.time(); EXTRA['son_uyanma'] = datetime.datetime.now().strftime('%H:%M:%S')
                    print('Uyandırma:', why)
                    webbrowser.open(app_url(listen=True))
            err = (p.stderr.read() or '')[-300:]
            EXTRA['uyandirma'] = 'tanıyıcı yok — Windows Ayarlar → Saat ve dil → Konuşma: “Konuşma tanıma” dil paketini (İngilizce) kur' if 'Recognizer' in err or 'tanıyıcı' in err or 'No recognizer' in err else ('hata: ' + err.strip()[:120] if err.strip() else 'yeniden başlıyor')
        except Exception as e:
            EXTRA['uyandirma'] = 'hata: ' + str(e)[:100]
        time.sleep(30)


TRAY_PS = r"""
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
$helper = __PID__
$off = '__OFF__'
$app = '__APP__'
$ni = New-Object System.Windows.Forms.NotifyIcon
$ni.Icon = [System.Drawing.SystemIcons]::Information
$ni.Text = 'SATÜRN yardımcısı'
$ni.Visible = $true
$m = New-Object System.Windows.Forms.ContextMenuStrip
$a1 = $m.Items.Add('SATÜRN''ü aç'); $a1.add_Click({ Start-Process $app })
$a2 = $m.Items.Add('Sesli komut (dinle)'); $a2.add_Click({ Start-Process ($app + '?dinle=1') })
$a3 = $m.Items.Add('Uyandırma: aç/kapat'); $a3.add_Click({ if (Test-Path $off) { Remove-Item $off -Force; $ni.ShowBalloonTip(2000, 'SATÜRN', '“Hey Jarvis” uyandırması AÇIK', 'Info') } else { New-Item -ItemType File -Force -Path $off | Out-Null; $ni.ShowBalloonTip(2000, 'SATÜRN', 'Uyandırma KAPALI', 'Info') } })
[void]$m.Items.Add('-')
$a4 = $m.Items.Add('Yardımcıyı kapat'); $a4.add_Click({ try { Stop-Process -Id $helper -Force } catch {}; $ni.Visible = $false; $ni.Dispose(); [System.Windows.Forms.Application]::Exit() })
$ni.ContextMenuStrip = $m
$ni.add_MouseClick({ param($s, $e) if ($e.Button -eq [System.Windows.Forms.MouseButtons]::Left) { Start-Process $app } })
$t = New-Object System.Windows.Forms.Timer
$t.Interval = 10000
$t.add_Tick({ if (-not (Get-Process -Id $helper -ErrorAction SilentlyContinue)) { $ni.Visible = $false; $ni.Dispose(); [System.Windows.Forms.Application]::Exit() } })
$t.Start()
[System.Windows.Forms.Application]::Run()
"""


def tray_script():
    return TRAY_PS.replace('__PID__', str(os.getpid())).replace('__OFF__', WAKE_OFF.replace("'", "''")).replace('__APP__', app_url().replace("'", "''"))


def tray_loop():
    if not WIN:
        EXTRA['tepsi'] = 'yalnız Windows'
        return
    while True:
        try:
            p = subprocess.Popen(['powershell', '-NoProfile', '-STA', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-Command', tray_script()], creationflags=NO_WINDOW)
            EXTRA['tepsi'] = 'görünüyor'; EXTRA['tray_pid'] = p.pid
            p.wait()
            EXTRA['tepsi'] = 'kapandı — yeniden açılıyor'
        except Exception as e:
            EXTRA['tepsi'] = 'hata: ' + str(e)[:100]
        time.sleep(20)


def kanal_filter(lines, pin, seen):
    """ntfy JSON satırlarından yalnız PIN’i doğru ve “bilgisayarda” ile başlayan yeni komutlar (saf işlev)."""
    out = []
    for line in lines:
        try:
            j = json.loads(line)
        except Exception:
            continue
        if j.get('event') != 'message' or j.get('id') in seen:
            continue
        seen.add(j.get('id'))
        if str(j.get('title', '')).strip() != str(pin):
            continue
        msg = str(j.get('message', '')).strip()
        low = fold(msg)
        if not low.startswith('bilgisayarda') or len(msg) > 500:
            continue
        cmd = msg[len('bilgisayarda'):].lstrip(' :,')
        if cmd:
            out.append(cmd)
    return out


def kanal_loop():
    seen = set(); since = '1m'
    while True:
        time.sleep(5)
        k, pin = cfg.get('kanal'), cfg.get('pin')
        if not (k and pin):
            continue
        try:
            txt = urllib.request.urlopen(f'https://ntfy.sh/{urllib.parse.quote(k)}/json?poll=1&since={since}', timeout=15).read().decode('utf-8', 'replace')
            since = str(int(time.time()) - 10)
            for cmd in kanal_filter(txt.splitlines(), pin, seen):
                print('Siri/telefon komutu:', cmd)
                EXTRA['son_kanal'] = cmd[:80]
                webbrowser.open(app_url(q=cmd))
            if len(seen) > 500:
                seen = set(list(seen)[-200:])
        except Exception:
            time.sleep(20)

THREADS = {}


def acilis_loop():
    """9.6: günün ilk açılışında (sabah 05:00'ten sonra, bilgisayar açılınca ya da uykudan uyanınca) SATÜRN tarayıcıda kendiliğinden açılır,
    Beyhan'a 'merhaba' deyip günün raporunu verir. Kapatmak için Belgeler/JARVIS/acilis_kapali.txt dosyası oluşturulur."""
    f = os.path.join(WORK, 'acilis_gun.txt'); off = os.path.join(WORK, 'acilis_kapali.txt')
    time.sleep(20)
    while True:
        try:
            d = datetime.date.today().isoformat()
            last = open(f, encoding='utf-8').read().strip() if os.path.exists(f) else ''
            if not os.path.exists(off) and datetime.datetime.now().hour >= 5 and last != d:
                with open(f, 'w', encoding='utf-8') as h: h.write(d)
                webbrowser.open('https://beyhanerden64-rgb.github.io/jarvis/?acilis=1')
        except Exception:
            pass
        time.sleep(300)


def start_thread(name):
    t = threading.Thread(target={'inceleme':review_loop,'relay': relay_loop, 'watch': watch_loop, 'nobet': nobet_loop, 'telegram': telegram_loop, 'uyandirma': wake_loop, 'tepsi': tray_loop, 'kanal': kanal_loop, 'acilis': acilis_loop}[name], daemon=True, name=name)
    t.start(); THREADS[name] = t


class Server(ThreadingHTTPServer):
    """Windows'ta SO_REUSEADDR aynı portu ikinci kopyaya da açar; özel kullanım ile tek kopya garanti edilir."""
    allow_reuse_address = not WIN
    daemon_threads = True

    def server_bind(self):
        if WIN and hasattr(socket, 'SO_EXCLUSIVEADDRUSE'):
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()


def main():
    os.makedirs(WORK, exist_ok=True)
    print('=' * 56)
    print(f'  JARVIS bilgisayar yardımcısı {VERSION}')
    print(f'  ERİŞİM KODU:  {cfg["kod"]}')
    print('  JARVIS → BAĞLANTI → “Yardımcı erişim kodu” kutusuna yaz.')
    print('  Bu pencere açık kaldıkça JARVIS bilgisayarını kullanabilir.')
    print('=' * 56)
    try:
        srv = Server(('127.0.0.1', PORT), Handler)
    except OSError:
        print('Yardımcı zaten çalışıyor.'); return
    # yalnız portu alan tek kopya arka plan işlerini başlatır (bekçi görevi her 10 dk yeni kopya denese de çoğalmaz)
    for n in ('relay', 'watch', 'nobet', 'telegram', 'uyandirma', 'tepsi', 'kanal', 'acilis'):
        start_thread(n)
    if cfg.get('yerel_gozlem') is True:
        start_thread('inceleme')
    push('JARVIS', f'Bilgisayar yardımcısı başladı ({platform.node()}, {VERSION})')
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        pass


if __name__ == '__main__':
    if '--yerel-inceleme' in sys.argv:
        if len(sys.argv)!=3 or sys.argv[2] not in ('ac','kapat'):
            raise SystemExit('--yerel-inceleme ac veya --yerel-inceleme kapat')
        cfg['yerel_gozlem']=sys.argv[2]=='ac'
        save_cfg(cfg)
        print('Yerel inceleme tercihi kaydedildi. Yardımcı yeniden başlayınca uygulanır.')
    elif '--kodu-yenile' in sys.argv:
        cfg['kod'] = '-'.join(secrets.token_hex(3).upper() for _ in range(2))
        save_cfg(cfg)
        print('Yeni kod kaydedildi. Yardımcıyı yeniden başlat ve Bağlantı ekranından eşleştir.')
    elif '--kod' in sys.argv:
        print(cfg['kod'])
    elif '--test' in sys.argv:
        print(json.dumps(run_logged(sys.argv[2], sys.argv[3:], True), ensure_ascii=False))
    else:
        main()
