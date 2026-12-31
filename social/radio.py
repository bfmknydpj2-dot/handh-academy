# python radio.py voice.wav [from,to]  -> makes one part of the voice sound like a crackling loudspeaker
import wave,sys,json,numpy as np
from scipy.signal import butter,sosfilt
w=wave.open(sys.argv[1]);sr=w.getframerate();x=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;x=x.copy();w.close()
A,Z=json.loads(sys.argv[2]);a,b=int(A*sr),int(Z*sr);y=x[a:b].copy();n=len(y);t=np.arange(n)/sr;rng=np.random.default_rng(2)
y=sosfilt(butter(4,[450,2300],'band',fs=sr,output='sos'),y);y=np.tanh(y*14)*.3
# station echo
for d,g in((.11,.45),(.23,.25)):
    k=int(d*sr);z=y.copy();z[k:]+=g*y[:-k];y=z
nz=sosfilt(butter(2,[900,5000],'band',fs=sr,output='sos'),rng.standard_normal(n))
low=sosfilt(butter(4,380,'low',fs=sr,output='sos'),x[a:b])*2.6
env=np.zeros(n)
for s,e in((.38,.62),(.92,1.2),(1.42,1.98)):env[(t>s)&(t<e)]=1
env=np.convolve(env,np.ones(400)/400,'same')
y=y*(1-env*.93)+low*env+nz*(.035+.17*env*(.6+.4*np.sign(np.sin(2*np.pi*17*t))))
f=np.clip(t/.02,0,1)*np.clip((t[-1]-t)/.05,0,1);x[a:b]=y*f*.8
o=wave.open(sys.argv[1],'wb');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes());o.close()
