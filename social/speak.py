# Character voices for the 17 second videos. Free, runs on this machine. speak.py lines.json outdir -> voice.wav (44100) + talk.json (mouth, 30 a second)
import json,sys,os,re,numpy as np,soundfile as sf,wave
L=json.load(open(sys.argv[1]));O=sys.argv[2];M=os.environ.get('VOICE_MODELS') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'models')
from kokoro_onnx import Kokoro
k=Kokoro(M+'/kokoro-v1.0.onnx',M+'/voices-v1.0.bin');SR=44100;B=60/112;n=int(32*B*SR);out=np.zeros(n+SR*3)
# who: voice, semitones up, speed.  mood changes them a little
W=dict(mug=('bm_fable',4.5,1.05),friend=('bf_isabella',2.5,1.05),posh=('bf_emma',0,1.0),station=('bm_george',0,.98))
MOOD=dict(happy=(1.2,1.06),smug=(-.6,.95),side=(-.8,.95),sweat=(1.5,1.12),shock=(2.2,1.0),dead=(-2.2,.84),cry=(1.8,.95),calm=(0,1))
def clean(t):
    t=re.sub('<[^>]+>','',t);t=re.sub(r'^\s*POV:\s*','',t);t=t.translate(str.maketrans({'’':"'",'“':'','”':'','‘':''})).strip()
    t=t[0].upper()+t[1:];return t if t[-1] in '.!?' else t+'.'
def make(t,who,mood,slot):
    v,p,s=W[who];a,b=MOOD.get(mood,(0,1));r=2**((p+a)/12);s*=b
    for _ in range(4):
        y,sr=k.create(t,voice=v,speed=float(np.clip(s/r,.5,2)),lang='en-gb')
        i=np.flatnonzero(np.abs(y)>.012);y=y[max(0,i[0]-300):i[-1]+1200]
        z=np.interp(np.arange(0,len(y)-1,r*sr/SR),np.arange(len(y)),y);d=len(z)/SR
        if d<=slot:break
        s*=min(1.25,d/slot*1.03)
    if who=='station':
        F=np.fft.rfft(z);f=np.fft.rfftfreq(len(z),1/SR);F*=np.clip((f-250)/150,0,1)*np.clip((4200-f)/900,0,1);z=np.fft.irfft(F,len(z));z=np.tanh(z*4)*.4;e=np.zeros(len(z)+int(.35*SR));e[:len(z)]+=z
        for q,g in((.09,.35),(.19,.2),(.3,.1)):j=int(q*SR);e[j:j+len(z)]+=z*g
        z=e
    q=int(.006*SR);z[:q]*=np.linspace(0,1,q);z[-q:]*=np.linspace(1,0,q)
    act=z[np.abs(z)>.02];z=z*(.16/np.sqrt((act**2).mean()));z=np.tanh(z*1.2)/1.2
    return z,s/W[who][2]/b
for x in L:
    slot=x['slot']*B;z,f=make(clean(x['text']),x['who'],x.get('mood'),slot);i=int(x['beat']*B*SR);out[i:i+len(z)]+=z
    print(('voice ok ' if len(z)/SR<=slot+.36 and f<1.4 else 'FIX: too many words to say: ')+x['who'],round(x['beat'],1),round(len(z)/SR,2),'of',round(slot,2),'s, pace',round(f,2),'|',clean(x['text']))
out=out[:n];h=SR//30;e=np.array([np.sqrt((out[i:i+h]**2).mean()) for i in range(0,n-h,h)]);e=np.clip(e/.2,0,1);json.dump([round(float(v),3) for v in e],open(O+'/talk.json','w'))
w=wave.open(O+'/voice.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes());w.close()
