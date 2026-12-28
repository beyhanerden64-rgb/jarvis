"""Saturn Windows. Yalnızca mevcut kullanıcı altında ayrı bir test görevi oluşturur."""
import os, sys, json, subprocess, time, runpy
from pathlib import Path
from datetime import datetime, timezone, timedelta
HERE=Path(__file__).resolve().parent
SRC=HERE.parents[1]
HOME=Path(os.environ.get('LOCALAPPDATA','.' ))/'JARVIS-PC'
ROOT=HOME/'Saturn-Denetim-571-6a84a6f'
APP=ROOT/'app'
BIN=ROOT/'env'/'Scripts'
MON=APP/'pc'/'denetim571'/'monitor.py'
DATA=MON.parent/'data'
TASK='Saturn-571-Denetim-6a84a6f'
TAG='Saturn 57.1.0 - 6a84a6f - WebKit 24h Chromium 72h'
SCRIPT=r"""
$ErrorActionPreference='Stop'
$name=$env:SATURN_TASK
$user=[System.Security.Principal.WindowsIdentity]::GetCurrent().Name
$arg='-I -X utf8 -B "'+$env:SATURN_MON+'" --run'
$action=New-ScheduledTaskAction -Execute $env:SATURN_PY -Argument $arg
$set=New-ScheduledTaskSettingsSet -MultipleInstances IgnoreNew -ExecutionTimeLimit ([TimeSpan]::Zero) -StartWhenAvailable -RestartCount 3 -RestartInterval (New-TimeSpan -Minutes 2) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
$trigger=New-ScheduledTaskTrigger -AtLogOn -User $user
$principal=New-ScheduledTaskPrincipal -UserId $user -LogonType Interactive -RunLevel Limited
$def=New-ScheduledTask -Action $action -Settings $set -Trigger $trigger -Principal $principal -Description $env:SATURN_TAG
if ([System.Xml.XmlConvert]::ToTimeSpan($def.Settings.ExecutionTimeLimit).Ticks -ne 0){throw 'Task timeout'}
if($env:SATURN_MODE -eq 'dry'){Write-Output 'DEFINITION_OK';exit 0}
$old=Get-ScheduledTask -TaskName $name -TaskPath '\' -ErrorAction SilentlyContinue
if ($old -and ($old.Description -ne $env:SATURN_TAG -or $old.Actions.Count -ne 1 -or $old.Actions[0].Execute -ne $env:SATURN_PY -or $old.Actions[0].Arguments -ne $arg)){throw 'Task name in use'}
if($env:SATURN_MODE -eq 'remove'){
 if($old){Unregister-ScheduledTask -TaskName $name -TaskPath '\' -Confirm:$false}
 exit 0
}
if($env:SATURN_MODE -eq 'check'){if($old){Write-Output $old.State}else{Write-Output 'Absent'};exit 0}
if($env:SATURN_MODE -ne 'start'){throw 'Mode'}
if(!$old){Register-ScheduledTask -TaskName $name -TaskPath '\' -InputObject $def | Out-Null}
if(!$old -or $old.State -eq 'Ready'){Start-ScheduledTask -TaskName $name -TaskPath '\'}
"""
def task(mode):
    cmd=Path(os.environ['SystemRoot'])/'System32'/'WindowsPowerShell'/'v1.0'/'powershell.exe'
    return subprocess.check_output([str(cmd),'-NoProfile','-NonInteractive','-Command',SCRIPT],
        env=dict(os.environ,SATURN_TASK=TASK,SATURN_PY=str(BIN/'pythonw.exe'),SATURN_MODE=mode,
                 SATURN_MON=str(MON),SATURN_TAG=TAG)).decode('ascii','replace').strip()
def read():
    try:return json.loads((DATA/'status.json').read_text('utf8'))
    except (OSError,ValueError):return {}
def report():
    obj=read()
    print('Kayıt dizini',DATA)
    print('Görev',task('check'))
    if not obj:
        print('Henüz ilk ölçüm yok. Varsa errors.jsonl dosyasını inceleyin.')
        return
    when=datetime.fromisoformat(obj['at'])
    old=(datetime.now(timezone.utc)-when).total_seconds()>140
    print('Son durum TSİ',when.astimezone(timezone(timedelta(hours=3))).isoformat(timespec='seconds'))
    tools=runpy.run_path(str(MON))
    for k,v in obj['lanes'].items():
        last=v.get('last',{})
        state=v['result']
        if state=='PASS':
            print(k,state,tools['audit'](DATA/v['log'],k))
        else:
            if old:state='ESKİ KAYIT, ÇALIŞMA DOĞRULANAMADI'
            print(k,state,v.get('reason',''),round(last.get('elapsed',0)/3600,3),'saat',
                  last.get('seq',-1)+1,'örnek',last.get('utc',''))
    events=DATA/'events.jsonl'
    if events.exists():
        breaks=[x for x in events.read_text('utf8').splitlines() if '"BREAK"' in x]
        print('Kesinti sayısı',len(breaks))
        if breaks:print('Son kesinti',breaks[-1])
def stage():
    files=runpy.run_path(str(HERE/'monitor.py'))['verify']()
    for rel in ['paket.json','pc/denetim571/monitor.py','pc/denetim571/kur.py']:
        files[rel]=(SRC/rel).read_bytes()
    for rel,data in files.items():
        dest=APP/rel
        dest.parent.mkdir(parents=True,exist_ok=True)
        if dest.exists():
            if dest.read_bytes()!=data:raise RuntimeError('Mevcut dosya farklı, üzerine yazılmadı. '+rel)
        else:
            with dest.open('xb') as f:f.write(data)
    runpy.run_path(str(MON))['verify']()
def install():
    if not (HOME/'jarvis_pc.py').is_file():
        print('Ana yardımcı standart dizinde bulunamadı. Yalnızca bağımsız test kopyası kuruluyor.')
    if task('check') in ('Running','Queued'):
        print('Etkin görev korunuyor.')
        report()
        return
    ROOT.mkdir(parents=True,exist_ok=True)
    stage()
    dependencies()
    (DATA/'stop').unlink(missing_ok=True)
    task('start')
    print('İlk iki örnek bekleniyor...',flush=True)
    for _ in range(60):
        time.sleep(2)
        obj=read()
        states=list(obj.get('lanes',{}).values())
        if len(states)==2 and all(v['result']=='PASS' or (
            v['result']=='RUNNING' and v.get('last',{}).get('event')=='SAMPLE' and
            0<=(datetime.now(timezone.utc)-datetime.fromisoformat(v['last']['utc'])).total_seconds()<100)
            for v in states):
            report()
            return
        if any(v['result']=='RETRY' for v in states):break
    report()
    raise RuntimeError('İki oturumun başlangıcı doğrulanamadı. DURUM.cmd ile kontrol edin.')
def main(mode):
    if sys.platform!='win32' or sys.version_info<(3,10):raise RuntimeError('Windows ve Python 3.10+ gerekli.')
    if mode=='dry':print(task('dry'))
    elif mode=='status':report()
    elif mode=='install':install()
    elif mode=='remove':
        task('check')
        if DATA.exists():(DATA/'stop').touch()
        task('remove')
        print('Yalnızca denetimin otomatik çalışması kaldırıldı. Kayıtlar korunuyor.')
    else:raise ValueError(mode)


def dependencies():
    py=str(BIN/'python.exe')
    if not (ROOT/'ready').exists():
        subprocess.run([sys.executable,'-I','-m','venv',str(ROOT/'env')],check=True)
        subprocess.run([py,'-I','-m','pip','--isolated','install','--disable-pip-version-check',
                        '--only-binary=:all:','playwright==1.56.0'],check=True)
        subprocess.run([py,'-I','-m','playwright','install','chromium','webkit'],check=True,
                       env=dict(os.environ,PLAYWRIGHT_BROWSERS_PATH=str(ROOT/'browsers')))
        (ROOT/'ready').write_text('1.56.0','ascii')
    if not (BIN/'pythonw.exe').is_file():raise RuntimeError('pythonw.exe bulunamadı')
if __name__=='__main__':main(sys.argv[1])
