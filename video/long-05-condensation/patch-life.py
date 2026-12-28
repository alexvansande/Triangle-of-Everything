# patch-life.py: rec116b = rec116 with "light" (287.16 s) made "life": the "li" kept, its "t" replaced by the "f" of "faded" (284.66 s).
# Everything after it comes SHIFT s earlier (the words file and the edl have it).
import numpy as np,wave,json
w=wave.open('w/audio/rec116.wav');P=w.getparams();sr=P.framerate;dt={2:'<i2',4:'<i4'}[P.sampwidth];x=np.frombuffer(w.readframes(P.nframes),dtype=dt).reshape(-1,P.nchannels).astype(float);full=2**(8*P.sampwidth-1)
i=lambda t:int(round(t*sr)); n=i(.008); up=np.sqrt(np.linspace(0,1,n))[:,None]; dn=up[::-1]
f=x[i(284.66):i(284.66)+i(.09)].copy()/full; f*=10**(-29/20)/np.sqrt((f**2).mean()); k=i(.03); f[-k:]*=np.linspace(1,.4,k)[:,None]; f*=full
def xf(a,b,m=n): r=np.linspace(0,1,m)[:,None]; return np.concatenate([a[:-m],a[-m:]*np.sqrt(1-r)+b[:m]*np.sqrt(r),b[m:]])
y=xf(xf(x[:i(287.32)],f),x[i(287.545):],i(.012)); S=(len(x)-len(y))/sr
o=wave.open('w/audio/rec116b.wav','wb');o.setparams(P);o.writeframes(y.round().astype(dt).tobytes());o.close()
W=json.load(open('w/rec116.words.json')); json.dump([[a,round(b-(S if b>287.4 else 0),2),round(c-(S if c>287.4 else 0),2)] for a,b,c in W],open('w/rec116b.words.json','w')); print('shift',round(S,3))
