# Emma (narrator) and George (student) with Kokoro, plus our own soft music. Free, runs locally.
import json,sys,os,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
D=os.path.dirname(os.path.abspath(__file__));M=os.environ.get('MODELS',D+'/models');O=sys.argv[2];os.makedirs(O,exist_ok=True)
v=json.load(open(sys.argv[1]))['video'];s=v['say'];SR=24000
k=Kokoro(M+'/kokoro-v1.0.onnx',M+'/voices-v1.0.bin')
def say(t,who,sp=1.0):
    a,_=k.create(t.replace('’',"'"),voice={'E':'bf_emma','G':'bm_george'}[who],speed=sp,lang='en-gb')
    i=np.where(np.abs(a)>.004)[0];a=a[max(0,i[0]-240):i[-1]+1200];r=np.sqrt(np.mean(a[np.abs(a)>.01]**2));a=a*.13/r;m=np.abs(a).max();return (a/m*.93 if m>.93 else a).astype('float32')
C=[];t=.55
def add(key,text,who,gap,sp=1.0):
    global t
    a=say(text,who,sp);C.append((t,a));T[key]=[round(t,3),round(t+len(a)/SR,3)];t+=len(a)/SR+gap
T={}
add('question',s['question'],'E',.35);add('weak',v['weak'],'G',.75);add('after',s['after'],'E',.45);add('title',s['title'],'E',.45)
for i,x in enumerate(v['steps']):add(f'l{i}',s['labels'][i],'E',.22);add(f's{i}',x['line'],'G',.5)
t+=.15;add('turn',s['turn'],'E',.45);add('end',s['end'],'E',0);T['total']=round(t+1.5,2)
n=int(T['total']*SR);vo=np.zeros(n)
for st,a in C:i=int(st*SR);vo[i:i+len(a)]+=a[:n-i]
# music: warm plucked chords
mu=np.zeros(n+SR*3);bt=60/92
def pl(f,st,d,g):
    i=int(st*SR);x=np.arange(int(d*SR))/SR;y=(np.sin(2*np.pi*f*x)+.35*np.sin(4*np.pi*f*x)*np.exp(-4*x)+.12*np.sin(6*np.pi*f*x)*np.exp(-8*x))*np.exp(-2.6*x)*np.minimum(1,x/.006)*g
    if i<len(mu):y=y[:len(mu)-i];mu[i:i+len(y)]+=y
N=lambda m:440*2**((m-69)/12);CH=[(48,[64,67,71,76]),(45,[64,67,72,76]),(41,[65,69,72,76]),(43,[62,67,71,74])];b=0;st=0
while st<T['total']:
    r,c=CH[b%4];pl(N(r),st,2.4,.5)
    for q,j in enumerate([0,1,2,3,2,1,2,1]):pl(N(c[j]),st+q*bt/2,1.3,.2 if q%2 else .27)
    st+=bt*4;b+=1
mu=mu[:n];mu/=np.abs(mu).max()
e=np.convolve(np.abs(vo),np.ones(4800)/4800,'same');duck=1-.55*np.clip(e/.05,0,1);duck=np.convolve(duck,np.ones(3600)/3600,'same')
x=np.arange(n)/SR;mu=mu*.16*duck*np.clip(x/.6,0,1)*np.clip((T['total']-x)/1.6,0,1)
def pop(st,f):
    i=int(st*SR);y=np.arange(int(.13*SR))/SR;w=np.sin(2*np.pi*(f+f*1.2*y/.13)*y)*np.exp(-28*y)*.13
    if i+len(w)<n:mu[i:i+len(w)]+=w
pop(T['weak'][0]-.12,430)
for i in range(3):pop(T[f'l{i}'][0]-.05,480+70*i)
pop(T['turn'][0]-.05,620)
mix=vo+mu;mix*=min(1,.95/np.abs(mix).max());sf.write(O+'/mix.wav',mix,SR);json.dump(T,open(O+'/times.json','w'));print(T)
