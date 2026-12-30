# The lively voices (Chatterbox, free, MIT licence). speak_live.py lines.json outdir -> voice.wav (44100) + talk.json. Records several takes of each line and keeps the best.
import json,sys,os,re,time,hashlib,warnings;warnings.filterwarnings('ignore')
import numpy as np,torch,librosa,wave,pyworld as pw,sherpa_onnx as so
from chatterbox.tts import ChatterboxTTS
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);torch.set_num_threads(os.cpu_count() or 2)
L=json.load(open(sys.argv[1]));O=sys.argv[2];R=os.environ.get('VOICE_REFS') or HERE+'/voices';TAKES=int(os.environ.get('TAKES','2'))
D=(os.environ.get('LISTEN_MODEL') or HERE+'/models/sherpa-onnx-whisper-base.en')+'/base.en-'
ear=so.OfflineRecognizer.from_whisper(encoder=D+'encoder.int8.onnx',decoder=D+'decoder.int8.onnx',tokens=D+'tokens.txt',language='en',task='transcribe')
m=ChatterboxTTS.from_pretrained('cpu');SR=44100;B=60/112;n=int(32*B*SR);out=np.zeros(n+SR*3)
CAST=json.loads(os.environ.get('CAST','{}'));W=dict(mug='mug',friend='friend',posh='posh',station='mug');W.update(CAST);UP=float(os.environ.get('MUG_UP','1.5'))
# feeling: how dramatic, how strictly it follows the calm reference, loudness
F=dict(calm=(.55,.45,1),happy=(.8,.35,1.08),excited=(1.0,.3,1.2),proud=(.75,.35,1.05),smug=(.7,.3,.95),sarcastic=(.8,.28,1),side=(.5,.35,.85),confused=(.8,.35,.98),sweat=(.95,.35,1.05),panic=(1.15,.3,1.25),shock=(1.25,.28,1.3),dead=(.3,.3,.85),cry=(1.1,.3,1),whisper=(.4,.3,.7))
def clean(t):
    t=re.sub('<[^>]+>','',t);t=re.sub(r'^\s*POV:\s*','',t);t=t.translate(str.maketrans({'’':"'",'“':'','”':'','‘':''})).strip();t=t[0].upper()+t[1:]
    t=re.sub(r'\b[A-Z]{3,}\b',lambda q:q[0].lower(),t);return t if t[-1] in '.!?…:' else t+'.'
NUM={'400':'four hundred','2009':'two thousand and nine'}
def words(t):
    t=t.lower().replace("'re"," are").replace("'ll"," will").replace("'s"," is").replace('all right','alright')
    for a,b in NUM.items():t=t.replace(a,b)
    return re.findall('[a-z0-9]+',t)
def right(a,b):
    a,b=words(a),words(b);i=0;hit=0
    for w in a:
        if w in b[i:]:i+=b[i:].index(w)+1;hit+=1
    return (hit/len(a) if a else 1)-.12*max(0,len(b)-len(a))
def hear(y,sr):
    s=ear.create_stream();s.accept_waveform(16000,librosa.resample(np.concatenate([np.zeros(sr//4),y,np.zeros(sr//4)]).astype(np.float32),orig_sr=sr,target_sr=16000));ear.decode_stream(s);return s.result.text.strip()
def trim(y,sr):
    e=librosa.feature.rms(y=y,frame_length=1024,hop_length=256)[0];i=np.flatnonzero(e>max(.012,e.max()*.05));return y[max(0,(i[0]-2)*256):(i[-1]+5)*256]
log=[]
for k,x in enumerate(L):
    slot=x['slot']*B;P=x['text'] if isinstance(x['text'],list) else [[x['text'],x.get('mood') or 'calm']];t=' '.join((clean(a) if i==0 or P[i-1][0].strip()[-1] in '.!?:' else a.strip()) if i==len(P)-1 or a.strip()[-1] in '.!?,:…' else a.strip()+' ...' for i,(a,b) in enumerate(P));t=clean(t)
    g=[F.get(b,F['calm']) for a,b in P];ex,cf,_=g[-1] if len(g)==1 else [max(z[0] for z in g),min(z[1] for z in g),0];loud=max(z[2] for z in g);best=None;r=2**(UP/12) if x['who']=='mug' else 1
    os.makedirs(O+'/lines',exist_ok=True);C=O+'/lines/'+hashlib.md5(json.dumps([t,ex,cf,loud,x['who'],round(slot,2),os.environ.get('SEED','1')]).encode()).hexdigest()[:12]
    if os.path.exists(C+'.json'):i,said=json.load(open(C+'.json'));z=np.load(C+'.npy');i=int(x['beat']*B*SR);out[i:i+len(z)]+=z;print(said,'(kept)',flush=True);continue
    for q in range(TAKES+3):
        if q>=TAKES and best and best[0]>.9 and best[4]:break
        torch.manual_seed(100*k+q+int(os.environ.get('SEED','1')));y=m.generate(t,audio_prompt_path=f"{R}/{W[x['who']]}.wav",exaggeration=ex,cfg_weight=cf if q<TAKES else .5,temperature=.8)[0].numpy();y=trim(y,24000);h=hear(y,24000);ok=right(t,h);d=len(y)/24000/r
        f,_=pw.harvest(y.astype(np.float64),24000,f0_floor=65,f0_ceil=500);f=f[f>0];mv=min(14,np.percentile(12*np.log2(f),90)-np.percentile(12*np.log2(f),10)) if len(f)>9 else 0
        fits=d<=slot*1.12;s=round(ok,2)*10+(3 if fits else -4*(d/slot-1.12))+(mv*.18 if ex>.5 else -mv*.1)
        if best is None or s>best[1]:best=(ok,s,y,h,fits,round(float(mv),1),q)
    ok,_,y,h,fits,mv,q=best;y=librosa.effects.time_stretch(y,rate=min(1.15,len(y)/24000/r/slot)) if len(y)/24000/r>slot else y
    z=np.interp(np.arange(0,len(y)-1,r*24000/SR),np.arange(len(y)),y);e=int(.012*SR);z[:e]*=np.linspace(0,1,e);z[-e:]*=np.linspace(1,0,e);z=z*(.15/np.sqrt((z[np.abs(z)>.02]**2).mean()));z=np.tanh(z*loud*1.15)/1.15
    i=int(x['beat']*B*SR);out[i:i+len(z)]+=z;said=f"{'voice ok' if ok>.85 and len(z)/SR<=slot+.12 else 'FIX:'} {x['who']} {x['beat']:.1f} {len(z)/SR:.2f} of {slot:.2f} s, take {q+1} | wrote: {t} | heard: {h}";print(said,flush=True);np.save(C+'.npy',z);json.dump([i,said],open(C+'.json','w'))
out=out[:n];h=SR//30;e=np.clip(np.array([np.sqrt((out[i:i+h]**2).mean()) for i in range(0,n-h,h)])/.24,0,1);json.dump([round(float(v),3) for v in e],open(O+'/talk.json','w'))
w=wave.open(O+'/voice.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes());w.close()
