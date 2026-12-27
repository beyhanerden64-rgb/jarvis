import json,os,subprocess,sys,wave,numpy as np,time
from faster_whisper import WhisperModel
kosul,ist=os.environ['KOSUL'],os.environ['ISTEM']=='1'
S=json.load(open('bg/stt-sozler.json'));V=['tr_TR-fahrettin-medium','tr_TR-dfki-medium','tr_TR-fettah-medium']
P="Satürn, YouTube'u aç. Cizre'de hava nasıl? Satürn, Ayşe, Jarvis, Beyhan, Fizyovita, Cizre, Şırnak, YouTube, WhatsApp, Instagram, Kripto Radar."
from huggingface_hub import hf_hub_download, list_repo_files
H=[f for f in list_repo_files('rhasspy/piper-voices') if f.startswith('tr/tr_TR/') and f.endswith('.onnx')];print('SESLER',H)
V=[]
for f in H: V.append(hf_hub_download('rhasspy/piper-voices',f)); hf_hub_download('rhasspy/piper-voices',f+'.json')
M=WhisperModel('deepdml/faster-whisper-large-v3-turbo-ct2',device='cpu',compute_type='int8',cpu_threads=4);rng=np.random.default_rng(1);R=[]
for i,s in enumerate(S):
    v=V[i%len(V)];w=f'/tmp/{i}.wav'
    subprocess.run([sys.executable,'-m','piper','-m',v,'-f',w,'--length-scale','0.7' if kosul=='hizli' else '1.0'],input=s['t'].encode(),check=True)
    f=wave.open(w);sr=f.getframerate();a=np.frombuffer(f.readframes(f.getnframes()),np.int16).astype(np.float32)/32768
    n=int(len(a)*16000/sr);a=np.interp(np.arange(n)*sr/16000,np.arange(len(a)),a).astype(np.float32);a=np.concatenate([np.zeros(4800,np.float32),a,np.zeros(8000,np.float32)])
    if kosul=='gurultu': g=rng.normal(size=len(a)).astype(np.float32);p=np.sqrt((a**2).mean());a=a+g*p/10**(10/20)
    t0=time.time();seg,_=M.transcribe(a,language='tr',temperature=0,initial_prompt=P if ist else None,beam_size=1,condition_on_previous_text=False);seg=list(seg)
    r=dict(g=s['g'],re=s['re'],t=s['t'],d=' '.join(x.text.strip() for x in seg),lp=min([x.avg_logprob for x in seg],default=-9),v=os.path.basename(v),sn=round(time.time()-t0,1));print('STT '+json.dumps(r,ensure_ascii=False),flush=True)
