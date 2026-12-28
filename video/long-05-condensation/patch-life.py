# patch-life.py: rec116b = rec116 with the end of "light" (from 287.32 s) clipped (the author, 2026-12-28: "just clip the syllable and
# add a little noise"): "li", then GAP s of the room, then "might". A soft puff goes there in the mix (`vanish`, scenes/long-05), as at everything
# else that goes out. The words after it come SHIFT s earlier (the words file and the edl have it).
import numpy as np,wave,json
GAP=.15
w=wave.open('w/audio/rec116.wav');P=w.getparams();sr=P.framerate;dt={2:'<i2',4:'<i4'}[P.sampwidth];x=np.frombuffer(w.readframes(P.nframes),dtype=dt).reshape(-1,P.nchannels).astype(float)
i=lambda t:int(round(t*sr)); g=i(GAP); e=np.array([(x[k:k+g]**2).mean() for k in range(i(280),i(300),i(.01))]); k=i(280)+int(e.argmin())*i(.01); room=x[k:k+g].copy()
def xf(a,b,m): r=np.linspace(0,1,m)[:,None]; return np.concatenate([a[:-m],a[-m:]*np.cos(r*np.pi/2)+b[:m]*np.sin(r*np.pi/2),b[m:]])
y=xf(xf(x[:i(287.335)],room,i(.022)),x[i(287.545):],i(.010)); S=(len(x)-len(y))/sr
o=wave.open('w/audio/rec116b.wav','wb');o.setparams(P);o.writeframes(y.round().astype(dt).tobytes());o.close()
W=json.load(open('w/rec116.words.json')); json.dump([[a,round(b-(S if b>287.4 else 0),2),round(c-(S if c>287.4 else 0),2)] for a,b,c in W],open('w/rec116b.words.json','w')); print('shift',round(S,3))
