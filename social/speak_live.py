# The lively voices (Chatterbox, free, MIT licence). speak_live.py lines.json outdir -> voice.wav (44100) + talk.json. Records several takes of each line and keeps the best.
import json,sys,os,re,time,hashlib,warnings;warnings.filterwarnings('ignore')
import numpy as np,torch,librosa,wave,pyworld as pw,sherpa_onnx as so
from chatterbox.tts import ChatterboxTTS
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);torch.set_num_threads(os.cpu_count() or 2)
L=json.load(open(sys.argv[1]));O=sys.argv[2];R=os.environ.get('VOICE_REFS') or HERE+'/voices';TAKES=int(os.environ.get('TAKES','6'))
D=(os.environ.get('LISTEN_MODEL') or HERE+'/models/sherpa-onnx-whisper-base.en')+'/base.en-'
ear=so.OfflineRecognizer.from_whisper(encoder=D+'encoder.int8.onnx',decoder=D+'decoder.int8.onnx',tokens=D+'tokens.txt',language='en',task='transcribe')
m=ChatterboxTTS.from_pretrained('cpu');SR=44100;B=60/112;n=int(32*B*SR);out=np.zeros(n+SR*3)
CAST=json.loads(os.environ.get('CAST','{}'));W=dict(mug='mug',friend='friend',posh='posh',station='mug');W.update(CAST);UP=float(os.environ.get('MUG_UP','1.5'))
# feeling: how dramatic, how closely it follows the calm recording, loudness, natural pitch movement in semitones (from, to).
# Measured on 30 December 2026: real people move 7 to 10 semitones in a sentence. Above about 14 the voice cracks. Never raise "how dramatic" above .85.
F=dict(calm=(.45,.5,1,5,9),happy=(.65,.45,1.04,7,12),excited=(.8,.4,1.1,8,14),proud=(.6,.45,1.03,6,11),smug=(.55,.45,.96,5,10),sarcastic=(.55,.5,.98,4,9),side=(.45,.45,.9,4,9),confused=(.65,.45,.98,6,12),sweat=(.7,.45,1,6,12),panic=(.85,.4,1.12,8,15),shock=(.85,.4,1.14,8,15),dead=(.35,.5,.92,2,8),cry=(.75,.4,.98,6,12),whisper=(.35,.45,.8,3,9))
def natural(y,sr):
    """How the take sounds, in numbers: cracks (the pitch breaks in an instant and stays there), movement in semitones, and how the end moves (+ up, - down)."""
    y=np.asarray(y,dtype=np.float64);f,t=pw.harvest(y,sr,f0_floor=55,f0_ceil=600,frame_period=5);v=f>0
    if v.sum()<12:return 1,0,0
    p=np.full(len(f),np.nan);p[v]=12*np.log2(f[v]/100);h=sr//100;e=np.array([np.sqrt((y[a:a+h]**2).mean()) for a in range(0,len(y)-h,h)]);e=np.interp(t,np.arange(len(e))/100,e);loud=e>.35*np.percentile(e,95);n=0;i=6
    while i<len(p)-8:
        a,b=p[i-6:i],p[i+2:i+8]
        if not np.isnan(p[i-6:i+8]).any() and loud[i-6:i+8].all() and np.ptp(a)<2 and np.ptp(b)<2 and abs(np.median(a)-np.median(b))>4:n+=1;i+=10
        else:i+=1
    q=p[v];return n,float(np.percentile(q,92)-np.percentile(q,8)),float(np.median(q[-20:])-np.median(q))
def syll(t):return max(1,sum(max(1,len(re.findall('[aeiouy]+',re.sub('e$','',w)))) for w in re.findall('[a-z]+',t.lower())))
def clean(t):
    t=re.sub('<[^>]+>','',t);t=re.sub(r'^\s*POV:\s*','',t);t=t.translate(str.maketrans({'’':"'",'“':'','”':'','‘':''})).strip();t=t[0].upper()+t[1:]
    t=re.sub(r'\b[A-Z]{3,}\b',lambda q:q[0].lower(),t);return t if t[-1] in '.!?…:' else t+'.'
NUM={'400':'four hundred','2009':'two thousand and nine','1998':'nineteen ninety eight','60':'sixty'}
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
    g=[F.get(b,F['calm']) for a,b in P];ex=sum(z[0] for z in g)/len(g);cf=sum(z[1] for z in g)/len(g);loud=sum(z[2] for z in g)/len(g);lo=min(z[3] for z in g);hi=max(z[4] for z in g);best=None;r=2**(UP/12) if x['who']=='mug' else 1
    os.makedirs(O+'/lines',exist_ok=True);C=O+'/lines/'+hashlib.md5(json.dumps(['v2',t,ex,cf,loud,x['who'],round(slot,2),os.environ.get('SEED','1')]).encode()).hexdigest()[:12]
    if os.path.exists(C+'.json'):i,said=json.load(open(C+'.json'));z=np.load(C+'.npy');i=int(x['beat']*B*SR);out[i:i+len(z)]+=z;print(said,'(kept)',flush=True);continue
    ask=t.rstrip().endswith('?') and not re.match(r"(what|why|how|who|where|when|which)\b",re.split(r'[.!?:]\s+',t.rstrip('?'))[-1].lower())
    for q in range(TAKES+3):
        if q>=TAKES and best and best[0]>.9:break
        if best and best[1]>=11.5 and not best[7] and best[5]<=hi+1 and q>=2:break # already a natural take
        torch.manual_seed(100*k+q+int(os.environ.get('SEED','1')));y=m.generate(t,audio_prompt_path=f"{R}/{W[x['who']]}.wav",exaggeration=ex,cfg_weight=cf,temperature=.7)[0].numpy();y=trim(y,24000);h=hear(y,24000);ok=right(t,h);d=len(y)/24000/r
        cr,mv,end=natural(y,24000);rate=syll(t)/max(.2,d);fits=d<=slot*1.05
        s=round(ok,2)*10+(2 if fits else -8*(d/slot-1.05)) # the words come first, and it must fit
        s-=4*cr+.5*max(0,mv-hi)+.4*max(0,lo-mv) # no cracks, and a natural amount of movement
        s-=.8*max(0,rate-6.2)+.8*max(0,2.2-rate) # people say about 3 to 6 syllables a second
        s-=.35*max(0,end-2) if not ask else .35*max(0,-end) # statements come down at the end, yes/no questions go up
        if best is None or s>best[1]:best=(ok,s,y,h,fits,round(mv,1),q,cr)
    ok,_,y,h,fits,mv,q,cr=best;over=len(y)/24000/r/slot
    if over>1:y=librosa.effects.time_stretch(y,rate=min(1.08,over)) # never squeeze the voice more than 8 per cent
    z=np.interp(np.arange(0,len(y)-1,r*24000/SR),np.arange(len(y)),y);e=int(.018*SR);z[:e]*=np.linspace(0,1,e);z[-e:]*=np.linspace(1,0,e);z=z*(.15/np.sqrt((z[np.abs(z)>.02]**2).mean()))*loud;pk=np.abs(z).max();z=z*min(1,.92/pk) # turned down, never squashed, so it cannot distort
    i=int(x['beat']*B*SR);out[i:i+len(z)]+=z;said=f"{'voice ok' if ok>.85 and len(z)/SR<=slot+.12 and not cr and mv<=hi+3 else 'FIX:'} {x['who']} {x['beat']:.1f} {len(z)/SR:.2f} of {slot:.2f} s, take {q+1}, cracks {cr}, movement {mv} (natural {lo} to {hi}) | wrote: {t} | heard: {h}";print(said,flush=True);np.save(C+'.npy',z);json.dump([i,said],open(C+'.json','w'))
out=out[:n];h=SR//30;e=np.clip(np.array([np.sqrt((out[i:i+h]**2).mean()) for i in range(0,n-h,h)])/.24,0,1);json.dump([round(float(v),3) for v in e],open(O+'/talk.json','w'))
w=wave.open(O+'/voice.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes());w.close()
