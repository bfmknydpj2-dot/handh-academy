# No voice: our own upbeat music, and a timeline that lands on the beat. Free, no downloads.
import json,sys,os,numpy as np,wave
O=sys.argv[2];os.makedirs(O,exist_ok=True);v=json.load(open(sys.argv[1]))['video']
SR=44100;B=60/112;q=lambda b:round(b*B,3)
T=dict(question=[q(.5),q(6)],weak=[q(6),q(9)],after=[q(9),q(13)],title=[q(14),q(17)])
for i in range(3):T[f'l{i}']=[q(17+8*i),q(18.5+8*i)];T[f's{i}']=[q(18.5+8*i),q(24.5+8*i)]
T['turn']=[q(42),q(48)];T['end']=[q(48),q(54)];T['total']=q(56);T['beat']=B
n=int(T['total']*SR);L=np.zeros(n+SR*4);R=np.zeros(n+SR*4);rng=np.random.default_rng(4);N=lambda m:440*2**((m-69)/12)
def put(s,y,g=1,p=0):
    i=int(s*SR);L[i:i+len(y)]+=y*g*(1-max(0,p));R[i:i+len(y)]+=y*g*(1+min(0,p))
def mar(f,d=.55):
    x=np.arange(int(d*SR))/SR;return (np.sin(2*np.pi*f*x)*np.exp(-6*x)+.32*np.sin(2*np.pi*3.93*f*x)*np.exp(-17*x)+.08*np.sin(2*np.pi*9.2*f*x)*np.exp(-40*x))*np.minimum(1,x/.002)
def bass(f,d):
    x=np.arange(int(d*SR))/SR;e=np.minimum(1,x/.008)*np.exp(-3*x)*np.clip((d-x)/.03,0,1);return (np.sin(2*np.pi*f*x)+.3*np.sin(4*np.pi*f*x)+.1*np.sin(6*np.pi*f*x))*e
def pad(ms,d):
    x=np.arange(int(d*SR))/SR;e=np.minimum(1,x/.25)*np.clip((d-x)/.3,0,1);return sum(np.sin(2*np.pi*N(m)*z*x+k) for k,m in enumerate(ms) for z in(.998,1.002))*e/6
x=np.arange(int(.22*SR))/SR;kick=np.sin(2*np.pi*(48*x+60*(1-np.exp(-32*x))/32))*np.exp(-15*x)*np.minimum(1,x/.001)
def noise(d,k):
    y=rng.standard_normal(int(d*SR));y=np.diff(y,prepend=0);z=np.arange(len(y))/SR;return y*np.exp(-k*z)
shk=noise(.06,70);cl=np.zeros(int(.16*SR))
for o in(0,.011,.022):
    y=noise(.12,34);cl[int(o*SR):int(o*SR)+len(y)]+=y

CH=[(43,[59,62,67,71]),(40,[59,64,67,71]),(36,[60,64,67,72]),(38,[57,62,66,69])];PT=[0,2,1,3,2,3,1,2]
for bar in range(14):
    r,c=CH[bar%4];s=bar*4*B;brk=bar==3 or bar>=13
    put(s,pad([m for m in c],4*B),.10)
    for e in range(8):
        if bar>=13 and e>0:break
        put(s+e*B/2,mar(N(c[PT[e]]+12)),.20 if e%2 else .27,-.3 if e%2 else .3)
        if bar>1 and not brk:put(s+e*B/2,shk,.05 if e%2 else .028,.4)
    if bar>=8 and not brk:
        for e,k in((1,3),(3,2),(6,3)):put(s+e*B/2+B/4,mar(N(c[k]+24),.3),.09,-.5)
    for b in range(4):
        if bar>0 and not brk:put(s+b*B,kick,.52)
        if bar>1 and not brk and b%2:put(s+b*B,cl,.085)
    for b,d in((0,1.4),(1.5,.5),(2,1),(3,.9)):
        if bar>0 and not brk:put(s+b*B,bass(N(r),d*B),.30)
y=np.stack([L[:n],R[:n]]);d=np.arange(n)/SR;y*=np.clip(d/.02,0,1)*np.clip((T['total']-d)/.9,0,1);y=np.tanh(y*1.15);y*=.89/np.abs(y).max()
w=wave.open(O+'/mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y.T*32767).astype('<i2').tobytes());w.close();json.dump(T,open(O+'/times.json','w'));print(T['total'],'seconds')
