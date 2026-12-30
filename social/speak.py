# Character voices for the 17 second videos. Free, runs on this machine. speak.py lines.json outdir -> voice.wav (44100) + talk.json (mouth, 30 a second)
import json,sys,os,re,numpy as np,wave,pyworld as pw
L=json.load(open(sys.argv[1]));O=sys.argv[2];M=os.environ.get('VOICE_MODELS') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'models')
from kokoro_onnx import Kokoro
k=Kokoro(M+'/kokoro-v1.0.onnx',M+'/voices-v1.0.bin');SR=44100;B=60/112;n=int(32*B*SR);out=np.zeros(n+SR*3)
# who: voice, size of the character (semitones), speed
W=dict(mug=('bm_fable',4.0,1.05),friend=('bf_isabella',2.0,1.05),posh=('bf_emma',0,1.0),station=('bm_george',0,.98))
# HOW A LINE IS ACTED. up: higher or lower voice. range: how much the voice moves up and down. pace. loud. shape: where the voice goes at the end of the line. shake. air: breathy
MOOD=dict(
 calm=dict(up=0,range=1.25,pace=1.0,loud=1.0),
 happy=dict(up=2.5,range=1.7,pace=1.1,loud=1.12,shape=1.5),
 excited=dict(up=3,range=1.75,pace=1.2,loud=1.3,shape=2.5),
 proud=dict(up=.5,range=1.6,pace=.93,loud=1.12,shape=-1.5),
 smug=dict(up=-1,range=1.55,pace=.88,loud=.95,shape=-2.5),
 sarcastic=dict(up=-.5,range=1.8,pace=.86,loud=1.0,shape=-3),
 side=dict(up=-1.5,range=1.4,pace=.92,loud=.82,shape=-2),
 confused=dict(up=1.5,range=1.6,pace=.95,loud=.95,shape=5),
 sweat=dict(up=3,range=1.6,pace=1.17,loud=1.08,shape=2,shake=.35),
 panic=dict(up=3.8,range=1.6,pace=1.3,loud=1.32,shape=3,shake=.45),
 shock=dict(up=4.2,range=1.75,pace=.95,loud=1.38,shape=3.5,shake=.25),
 dead=dict(up=-2.5,range=.6,pace=.82,loud=.86,shape=-1.5),
 cry=dict(up=3,range=1.6,pace=.86,loud=1.0,shape=-3,shake=.8),
 whisper=dict(up=-.5,range=.9,pace=.9,loud=.62,air=.75))
def clean(t,end='.'):
    t=re.sub('<[^>]+>','',t);t=re.sub(r'^\s*POV:\s*','',t);t=t.translate(str.maketrans({'’':"'",'“':'','”':'','‘':''})).strip()
    t=t[0].upper()+t[1:];return t if t[-1] in '.!?…,:' else t+end
def say(t,who,mood,pace):
    v,size,s=W[who];m=dict(up=0,range=1,pace=1,loud=1,shape=0,shake=0,air=0);m.update(MOOD.get(mood,MOOD['calm']))
    if who=='station':m.update(range=1,up=0,shape=0)
    if who=='posh':m['up']*=.6
    r=2**(size/12);y,sr=k.create(t,voice=v,speed=float(np.clip(s*m['pace']*pace/r,.5,2)),lang='en-gb')
    i=np.flatnonzero(np.abs(y)>.012);y=y[max(0,i[0]-300):i[-1]+1500].astype(np.float64)
    f0,tm=pw.harvest(y,sr,f0_floor=60,f0_ceil=480);sp=pw.cheaptrick(y,f0,tm,sr);ap=pw.d4c(y,f0,tm,sr);on=f0>0
    if on.sum()>8:
        st=np.zeros_like(f0);st[on]=12*np.log2(f0[on]);mid=np.median(st[on]);x=np.arange(len(f0))/len(f0);d=np.clip(st-mid,-9,9)*m['range']+m['up']
        a=max(0,1-.5*sr/len(y))if len(y)>.8*sr else .35;d+=m['shape']*np.clip((x-a)/(1-a),0,1)**1.5   # the last half second is where the feeling is
        if m['shake']:d+=m['shake']*np.sin(2*np.pi*6.3*tm)*np.clip(tm/.2,0,1)
        d=np.where(d>7,7+(d-7)*.45,np.where(d<-7,-7+(d+7)*.45,d)) # keeps it human
        f0=np.where(on,np.clip(2**((mid+d)/12),55,620),0)
    if m['air']:ap=np.clip(ap+(1-ap)*m['air'],0,1)
    z=pw.synthesize(f0,sp,ap,sr);z=np.interp(np.arange(0,len(z)-1,r*sr/SR),np.arange(len(z)),z)
    if who=='station':
        F=np.fft.rfft(z);f=np.fft.rfftfreq(len(z),1/SR);F*=np.clip((f-250)/150,0,1)*np.clip((4200-f)/900,0,1);z=np.fft.irfft(F,len(z));z=np.tanh(z*4)*.4
    q=int(.006*SR);z[:q]*=np.linspace(0,1,q);z[-q:]*=np.linspace(1,0,q)
    act=z[np.abs(z)>.02];z=z*(.15/np.sqrt((act**2).mean()));return np.tanh(z*m['loud']*1.15)/1.15
# text is a line, or a list of [words, feeling] so that the feeling can change in the middle of a line
def make(t,who,mood,slot):
    P=[[clean(a,',' if i<len(t)-1 else '.'),b] for i,(a,b) in enumerate(t)] if isinstance(t,list) else [[clean(t),mood]];pace=1
    for _ in range(5):
        out=[]
        for i,(a,b) in enumerate(P):out+=([np.zeros(int(.13*SR/pace))] if i else [])+[say(a,who,b,pace)]
        z=np.concatenate(out);d=len(z)/SR
        if d<=slot or pace>1.6:break
        pace*=min(1.2,d/slot*1.02)
    return z,pace,' / '.join(f'{b or "calm"}: {a}' for a,b in P)
for x in L:
    slot=x['slot']*B;z,f,said=make(x['text'],x['who'],x.get('mood'),slot);i=int(x['beat']*B*SR);out[i:i+len(z)]+=z
    print(('voice ok ' if len(z)/SR<=slot+.05 and f<1.35 else 'FIX: too many words to say: ')+x['who'],round(x['beat'],1),round(len(z)/SR,2),'of',round(slot,2),'s, pace',round(f,2),'|',said)
out=out[:n];h=SR//30;e=np.array([np.sqrt((out[i:i+h]**2).mean()) for i in range(0,n-h,h)]);e=np.clip(e/.24,0,1);json.dump([round(float(v),3) for v in e],open(O+'/talk.json','w'))
w=wave.open(O+'/voice.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(out,-1,1)*32767).astype('<i2').tobytes());w.close()
