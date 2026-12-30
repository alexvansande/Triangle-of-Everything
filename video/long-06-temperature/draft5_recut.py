# draft 5 (2026-12-30): "That's what we've been doing in places like the Large Hadron Collider." is out of chapter 3 (the author: "Cut the
# line since it takes some time for us to talk about it. Leave 2 seconds of pure music"): the chapter starts on the room alone, IF s of it,
# then "If electromagnetism". OLD holds the takes of draft 4; chapter 2's tail (0.7 s, the start of chapter 3's sound) is the room too.
import json,subprocess,numpy as np
OLD="/private/tmp/claude-501/s/284199266544/scratchpad/d3/old5/"; P="public/narration/"; SR=48000; IF=1.9; TAIL=0.7
rd=lambda p: np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar","48000","-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).copy()
def wr(p,x): subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar","48000","-ac","1","-i","-","-c:a","aac","-b:a","256k",p],input=x.astype(np.float32).tobytes(),check=True)
b,c="long-06b-chart","long-06c-forces"; wb,wc=[json.load(open(OLD+t+"/words.json")) for t in (b,c)]; ab,ac=rd(OLD+b+"/audio.m4a"),rd(OLD+c+"/audio.m4a")
i=next(k for k,w in enumerate(wc["words"]) if w[0]=="If"); t0,end=wc["words"][i][1],wc["words"][i-1][2]; cut=round((t0-IF)*30)/30; IF=t0-cut; print("If at",t0,"Collider ends",end,"out",round(cut,3))
# the quietest 0.6 s of the chapter between two phrases is the room
W=wc["words"]; gaps=[(x[2]+.12,y[1]-.12) for x,y in zip(W,W[1:]) if y[1]-x[2]>.7]; g=min(gaps,key=lambda q: np.mean(ac[int(q[0]*SR):int(q[1]*SR)]**2)); r=ac[int(g[0]*SR):int(g[1]*SR)]; print("room",g,round(20*np.log10(np.sqrt(np.mean(r**2))+1e-9)))
loop=np.concatenate([r,r[::-1]]); room=np.tile(loop,int(6*SR/len(loop))+1); f=int(.08*SR); u=np.linspace(0,1,f)
k=int((t0-.10)*SR); n=int((IF-.10)*SR); head=room[:n].copy(); tail=ac[k:].copy(); head[-f:]=head[-f:]*(1-u)+ac[k-f:k]*u if k-f>end*SR else head[-f:]; new=np.concatenate([head,tail])
wc["words"]=[[w,round(a-cut,3),round(e-cut,3)] for w,a,e in W[i:]]; wc["duration"]=round(wc["duration"]-cut,3); new=new[:int(wc["duration"]*SR)]
k=int((wb["duration"]-TAIL-.1)*SR); m=len(ab)-k; x=room[SR:SR+m].copy(); x[:f]=x[:f]*u+ab[k:k+f]*(1-u); ab[k:]=x
wr(P+c+"/audio.m4a",new); wr(P+b+"/audio.m4a",ab); json.dump(wc,open(P+c+"/words.json","w"),ensure_ascii=False); print("last word of b",wb["words"][-1],wb["duration"],"c",wc["duration"],[w for w in wc["words"] if w[0] in("bang.","reached","predict","lab.","Here,")])
