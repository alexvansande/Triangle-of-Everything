# draft 3 (2026-12-30): the alien laboratory line back in (rec117, 451.3-459.8 s, plain treatment, level matched on the line before it);
# chapter 1 now runs to the end of the nuclei (the line, the proton and the nuclei are one 3D picture); chapters 1 and 2 carry a tail for the dissolve
import json,subprocess,numpy as np
S="/private/tmp/claude-501/s/284199266544/scratchpad/"; O=S+"d3/old/"; P="public/narration/"; T=["long-06a-water","long-06b-chart","long-06c-forces"]; SR=48000
rd=lambda p,af="anull",*a: np.frombuffer(subprocess.run(["ffmpeg","-v","error",*a,"-i",p,"-af",af,"-ac","1","-ar","48000","-f","f32le","-"],capture_output=True,check=True).stdout,np.float32).copy()
run=rd(S+"l4/old/run.wav"); hp="highpass=f=80:poles=2"; raw=lambda a,b: rd(S+"l4/rec117.m4a",hp,"-ss",str(a),"-t",str(b-a))
B0=[0,3061/30,5017/30]; W=[json.load(open(O+t+"/words.json")) for t in T]; words=[[x,a+o,e+o] for w,o in zip(W,B0) for x,a,e in w["words"]]
i0=next(i for i,w in enumerate(words) if w[0]=="Beyond" and w[1]>200); a0,b0=words[i0-1][2],words[i0][1]; print("gap",round(a0,3),round(b0,3))
j=next(i for i in range(i0,0,-1) if words[i][0]=="This"); ref=run[int(words[j][1]*SR):int(a0*SR)]; rr=raw(947.36,950.1)
rms=lambda x: np.sqrt(np.mean(np.sort(x**2)[-len(x)//3:])); g=rms(ref)/rms(rr); clip=raw(451.30,459.80)*g; n=int(8.5*SR); clip=np.clip(clip[:n],-.84,.84); print("gain dB",round(20*np.log10(g),2),"loud",round(20*np.log10(rms(ref)),1),round(20*np.log10(rms(clip)),1),"peak",abs(clip).max())
cut=int((a0+0.35*(b0-a0)+0.06)*SR); f=int(.02*SR); r=np.linspace(0,1,f)
new=np.concatenate([run[:cut],clip,run[cut:]]); 
new[cut:cut+f]=run[cut:cut+f]*(1-r)+clip[:f]*r; e=cut+n; new[e-f:e]=clip[-f:]*(1-r)+run[cut-f:cut]*r
ct=[w for w in json.load(open("video/sources/2026-12-29/rec117.ctc.json")) if 451.3<w[1]<459.5]; ct=[["it's",451.42,451.62]]+[w for w in ct if w[1]>451.7]
say="It’s possible that this is the hottest temperature anywhere in the universe, except maybe for some alien laboratory somewhere.".split(); print(len(ct),len(say)); assert len(ct)==len(say)
off=cut/SR-451.30; ins=[[s,a+off,b+off] for s,(_,a,b) in zip(say,ct)]
words=words[:i0]+ins+[[x,a+8.5,b+8.5] for x,a,b in words[i0:]]
B=[0,3829/30,5017/30,len(new)//1600/30]; TAIL=[0.8,0.7,0]
for i,t in enumerate(T):
    ws=[[x,round(a-B[i],3),round(b-B[i],3)] for x,a,b in words if B[i]<=a<B[i+1]]; d=B[i+1]-B[i]+TAIL[i]; seg=new[int(B[i]*SR):int((B[i]+d)*SR)]
    subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar","48000","-ac","1","-i","-","-c:a","aac","-b:a","256k",P+t+"/audio.m4a"],input=seg.tobytes(),check=True)
    json.dump({**W[i],"duration":round(d,3),"words":ws},open(P+t+"/words.json","w"),ensure_ascii=False); print(t,round(B[i],3),round(d,3),ws[0],ws[-1])
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar","48000","-ac","1","-i","-","-c:a","aac","-b:a","128k",S+"d3/alien.m4a"],input=new[cut-6*SR:cut+14*SR].tobytes(),check=True)
