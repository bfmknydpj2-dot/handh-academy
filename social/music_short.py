# Our own music for the 17 second videos: four tunes, and a sound for everything that happens. Free, no downloads, no voices.
import json,sys,os,numpy as np,wave
v=json.load(open(sys.argv[1]));O=sys.argv[2];os.makedirs(O,exist_ok=True)
SR=44100;B=60/112;BARS=8;total=round(BARS*4*B,3);n=int(total*SR);rng=np.random.default_rng(4);N=lambda m:440*2**((m-69)/12)
mk=lambda:[np.zeros(n+SR*4),np.zeros(n+SR*4)];mus,fx=mk(),mk()
def put(bus,b,y,g=1,p=0):
    i=int(b*B*SR);bus[0][i:i+len(y)]+=y*g*(1-max(0,p));bus[1][i:i+len(y)]+=y*g*(1+min(0,p))
ax=lambda d:np.arange(int(d*SR))/SR
def mar(f,d=.55):
    x=ax(d);return (np.sin(2*np.pi*f*x)*np.exp(-6*x)+.32*np.sin(2*np.pi*3.93*f*x)*np.exp(-17*x)+.08*np.sin(2*np.pi*9.2*f*x)*np.exp(-40*x))*np.minimum(1,x/.002)
def pluck(f,d=.5):
    x=ax(d);return sum(np.sin(2*np.pi*f*k*x)/k*np.exp(-(5+3*k)*x) for k in range(1,7))*np.minimum(1,x/.002)*.7
def pizz(f,d=.25):
    x=ax(d);return sum(np.sin(2*np.pi*f*k*x)/k**1.3*np.exp(-(16+4*k)*x) for k in range(1,6))*np.minimum(1,x/.003)
def bass(f,d):
    x=ax(d);return (np.sin(2*np.pi*f*x)+.3*np.sin(4*np.pi*f*x)+.1*np.sin(6*np.pi*f*x))*np.minimum(1,x/.008)*np.exp(-3*x)*np.clip((d-x)/.03,0,1)
def pad(ms,d):
    x=ax(d);return sum(np.sin(2*np.pi*N(m)*z*x+k) for k,m in enumerate(ms) for z in(.998,1.002))*np.minimum(1,x/.25)*np.clip((d-x)/.3,0,1)/6
def noise(d,k):
    y=np.diff(rng.standard_normal(int(d*SR)),prepend=0);return y*np.exp(-k*np.arange(len(y))/SR)
x=ax(.22);kick=np.sin(2*np.pi*(48*x+60*(1-np.exp(-32*x))/32))*np.exp(-15*x)*np.minimum(1,x/.001);shk=noise(.06,70);cl=np.zeros(int(.16*SR))
for o in(0,.011,.022):
    y=noise(.12,34);cl[int(o*SR):int(o*SR)+len(y)]+=y
TU=[dict(ch=[(43,[59,62,67,71]),(40,[59,64,67,71]),(36,[60,64,67,72]),(38,[57,62,66,69])],pt=[0,2,1,3,2,3,1,2],ins=mar,pad=.10,clap=1),
    dict(ch=[(36,[60,64,67,72]),(43,[59,62,67,71]),(45,[60,64,69,72]),(41,[57,60,65,69])],pt=[0,3,2,3,1,3,2,1],ins=pluck,pad=.05,clap=1),
    dict(ch=[(45,[57,60,64,69]),(38,[57,62,65,69]),(40,[56,59,64,68]),(45,[57,60,64,69])],pt=[0,None,2,None,1,2,None,3],ins=pizz,pad=0,clap=0),
    dict(ch=[(41,[57,60,65,69]),(46,[58,62,65,70]),(43,[58,62,67,70]),(36,[55,60,64,67])],pt=[3,2,0,2,3,None,1,0],ins=pluck,pad=.08,clap=1)][v['tune']%4]
for bar in range(BARS):
    r,c=TU['ch'][bar%4];s=bar*4;last=bar==BARS-1
    if TU['pad']:put(mus,s,pad(c,4*B),TU['pad'])
    for e,k in enumerate(TU['pt']):
        if (last and e>0) or k is None:continue
        put(mus,s+e/2,TU['ins'](N(c[k]+12)),(.20 if e%2 else .27)*(1.5 if TU['ins'] is pizz else 1),-.3 if e%2 else .3)
        if bar>1 and not last:put(mus,s+e/2,shk,.05 if e%2 else .028,.4)
    if last:continue
    for b in range(4):
        if bar>0 and (TU['clap'] or b%2==0):put(mus,s+b,kick,.5)
        if bar>1 and b%2 and TU['clap']:put(mus,s+b,cl,.085)
        if not TU['clap'] and b%2:put(mus,s+b,pizz(N(r+12)),.4)
    for b,d in((0,1.4),(1.5,.5),(2,1),(3,.9)):put(mus,s+b,bass(N(r),d*B),.30 if TU['clap'] else .22)
def bell(f,d=1.1):
    x=ax(d);return sum(a*np.sin(2*np.pi*f*k*x)*np.exp(-w*x) for k,a,w in((1,.6,4),(2.76,.3,7),(5.4,.12,12)))*np.minimum(1,x/.002)
def sweep(a,b,d,k):
    x=ax(d);f=a+(b-a)*np.minimum(1,x/d);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-k*x)*np.minimum(1,x/.003)
x=ax(1.5);bf=42+95*np.exp(-9*x);boom=np.tanh(2.6*np.sin(2*np.pi*np.cumsum(bf)/SR)*np.exp(-2.3*x))+.25*noise(1.5,16)
duck=np.ones(n+SR*4)
for b,s in v['events']:
    if b>=BARS*4-.2:continue
    if s=='pop':put(fx,b,sweep(420,980,.09,18),.42)
    elif s=='send':put(fx,b,sweep(700,1250,.10,16),.34)
    elif s=='key':put(fx,b,noise(.03,160),.16);put(fx,b,sweep(1700,1300,.02,90),.12)
    elif s=='ding':put(fx,b,bell(1318.5,.8),.26)
    elif s=='tick':put(fx,b,mar(1250,.12),.5)
    elif s=='tock':put(fx,b,mar(940,.12),.28)
    elif s=='low':put(fx,b,bell(392,.7),.22)
    elif s=='rise':put(fx,b,sweep(260,900,.62,1.2),.13)
    elif s=='flap':[put(fx,b+k*.09,mar(1900+90*(k%3),.05),.10) for k in range(6)]
    elif s=='win':[put(fx,b+k*.17,bell(f),.34) for k,f in enumerate((1046.5,1318.5,1568))]
    elif s=='boom':
        put(fx,b,boom,.85);i=int((b-(.55 if v.get('voice') else 0))*B*SR);j=int((b+2.6)*B*SR);duck[i:j]=.02 if v.get('voice') else .10;k=int(.25*SR);duck[j:j+k]=np.linspace(.10,1,k)
vo=np.zeros(n);vd=np.ones(n);fg=1
if v.get('voice'):
    w=wave.open(v['voice']);vo[:]=np.resize(np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768,n);w.close()
    e=np.convolve(np.abs(vo)[::441],np.ones(28)/28,'same');vd=np.interp(np.arange(n),np.arange(len(e))*441,1-.62*np.clip(e/.02,0,1));fg=.62
y=np.stack([mus[c][:n]*duck[:n]*vd*(.8 if fg<1 else 1)+fx[c][:n]*fg+vo*1.75 for c in(0,1)]);d=np.arange(n)/SR;y*=np.clip(d/.01,0,1)*np.clip((total-d)/.5,0,1)
# Only the very top of a loud hit is rounded off. The voice is never squashed, because that made it crackle.
y*=.72;q=np.abs(y);y=np.where(q>.8,np.sign(y)*(.8+.15*np.tanh((q-.8)/.15)),y)
w=wave.open(O+'/mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((y.T*32767).astype('<i2').tobytes());w.close();json.dump(dict(total=total,beat=B),open(O+'/times.json','w'))
