import subprocess, numpy as np, os, json, sys
from PIL import Image, ImageDraw, ImageFont
R="/Users/avsa/Dev/Triangle-shorts/"; L=os.path.dirname(os.path.abspath(__file__))+"/"; SR=48000; FPS=30
V={"A":R+"video/web/short-06a-living.mp4","B":R+"output/videos/short-06b-atoms.mp4","C":R+"output/videos/short-06c-compton.mp4","D":R+"output/videos/short-09-wavelengths.mp4","E":R+"output/videos/short-08-coldest.mp4"}
T={"A":"short-06a-living","B":"short-06b-atoms","C":"short-06c-compton","D":"short-09-wavelengths","E":"short-08-coldest"}
q=lambda t: round(t*FPS)/FPS
def run(*a): subprocess.run(["ffmpeg","-y","-loglevel","error",*a],check=True)
def dec(path):
    raw=subprocess.run(["ffmpeg","-v","error","-i",path,"-ac","2","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout
    return np.frombuffer(raw,np.float32).reshape(-1,2).astype(np.float64)
AUD={k:dec(v) for k,v in V.items()}
BED={k:np.fromfile(L+T[k]+"/bed.f32",np.float32).reshape(-1,2).astype(np.float64) for k in T}
for k in T:   # the beds against the renders' own sound, after the last word
    n=min(len(AUD[k]),len(BED[k])); a=AUD[k][n-int(2.5*SR):n-int(0.5*SR)]; b=BED[k][n-int(2.5*SR):n-int(0.5*SR)]
    print(k,"len",round(len(AUD[k])/SR,2),round(len(BED[k])/SR,2),"tail rms render %.4f bed %.4f diff %.4f"%(np.sqrt((a**2).mean()),np.sqrt((b**2).mean()),np.sqrt(((a-b)**2).mean())))
dur=lambda k: len(AUD[k])/SR
# ---- the plan: pieces of picture; holds with a suggested line
HOLDS={"H0":("C",q(20.72),3.4,["TO GET THERE,","WE START WITH *US.*"],("A",0.0)),
       "H1":("A",q(93.5),3.4,["LET'S KEEP *GOING* DOWN,","BELOW THE *MOLECULES.*"],("B",q(10.75))),
       "H2":("B",q(175.95),3.8,["BUT LET'S GO *BACK* DOWN,","BELOW THE *ATOMS.*"],("C",q(20.72))),
       "J3":("C",q(141.6),1.0,[],("D",0.0)),
       "H4":("D",q(173.4),5.4,["ON THE *CHART,*","ALL THAT *LIGHT*","LIVES ON ONE *LINE:*","THE *THIRD EDGE.*"],("E",q(35.1)))}
SEQ=[("P","C",0.0,q(20.72)),("H","H0"),("P","A",0.0,q(93.5)),("H","H1"),("P","B",q(10.75),q(175.95)),("H","H2"),("P","C",q(20.72),q(141.6)),("H","J3"),("P","D",0.0,q(173.4)),("H","H4"),("P","E",q(35.1),q(dur("E"))-1/30)]
VF="scale=720:1280:flags=lanczos,fps=30,format=yuv420p"; ENC=["-c:v","libx264","-preset","veryfast","-crf","21","-an","-video_track_timescale","15360"]
font=ImageFont.truetype(L+"barlow.ttf",66)
def cap(txt,path):
    im=Image.new("RGBA",(720,1280),(0,0,0,0)); d=ImageDraw.Draw(im); parts=[]; 
    for i,p in enumerate(txt.split("*")): 
        if p: parts.append((p,(255,213,61) if i%2 else (255,255,255)))
    w=sum(d.textlength(p,font=font) for p,_ in parts); x=360-w/2
    for p,c in parts: d.text((x,1118),p,font=font,fill=c,stroke_width=5,stroke_fill=(0,0,0)); x+=d.textlength(p,font=font)
    im.save(path)
files=[]; O=0.0; out_t=[]
for i,s in enumerate(SEQ):
    f=L+f"p{i:02d}.mp4"; files.append(f)
    if s[0]=="P":
        _,k,a,b=s; out_t.append((s,O)); O+=b-a
        if "--audio-only" not in sys.argv and not ("--keep" in sys.argv and os.path.exists(f)): run("-ss",f"{a:.4f}","-i",V[k],"-t",f"{b-a:.4f}","-vf",VF,*ENC,f)
    else:
        k,t,H,caps,(k2,t2)=HOLDS[s[1]]; out_t.append((s,O)); O+=H
        if "--audio-only" in sys.argv: continue
        run("-ss",f"{t:.4f}","-i",V[k],"-frames:v","1","-vf","scale=1440:2560:flags=lanczos",L+"h0.png"); run("-ss",f"{t2:.4f}","-i",V[k2],"-frames:v","1","-vf","scale=720:1280:flags=lanczos",L+"h1.png")
        n=int(round(H*FPS)); X=0.7   # the last X seconds dissolve into the next chapter's first frame
        fc=f"[0:v]zoompan=z='1+0.02*on/{n}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={n}:s=720x1280:fps=30,format=yuv420p[a];[1:v]loop=loop={n}:size=1,fps=30,format=yuv420p,trim=duration={X}[b];[a][b]xfade=transition=fade:duration={X}:offset={H-X}[v0]"
        ins=["-i",L+"h0.png","-i",L+"h1.png"]; last="v0"
        for j,c in enumerate(caps):
            cap(c,L+f"c{j}.png"); ins+=["-loop","1","-t",f"{H}","-i",L+f"c{j}.png"]; t0=0.25+j*(H-1.0)/len(caps); t1=0.25+(j+1)*(H-1.0)/len(caps)
            fc+=f";[{last}][{j+2}:v]overlay=enable='between(t,{t0:.2f},{t1:.2f})'[v{j+1}]"; last=f"v{j+1}"
        run(*ins,"-filter_complex",fc,"-map",f"[{last}]","-t",f"{H}",*ENC,f)
TOT=O; out=np.zeros((int(round(TOT*SR))+SR,2))
def put(src,t0,t1,at,fi=0.05,fo=0.05):
    a=int(round(t0*SR)); b=min(int(round(t1*SR)),len(src)); x=src[max(a,0):b].copy(); n=len(x)
    if a<0: at+=-t0
    e=np.ones(n); i=min(n,int(fi*SR)); o=min(n,int(fo*SR))
    if i: e[:i]*=np.sin(np.linspace(0,np.pi/2,i))**2
    if o: e[n-o:]*=np.cos(np.linspace(0,np.pi/2,o))**2
    p=int(round(at*SR)); out[p:p+n]+=x*e[:,None]
P=[(s,o) for s,o in out_t]; X=0.06
def O_of(i): return P[i][1]
# P0 (C opening, voiced) then H0: C's bed carries on, out before A starts
put(AUD["C"],0,q(20.72),O_of(0),0.0,X); put(BED["C"],q(20.72)-X,q(20.72)+3.4+2.5,O_of(1)-X,X,3.5)
# A whole; its bed's tail under H1 with B's bed coming in
put(AUD["A"],0,93.4,O_of(2),0.0,X); put(BED["A"],93.4-X,q(93.5)+3.4,O_of(2)+93.4-X,X,2.4); put(BED["B"],q(10.75)-3.4,q(10.75),O_of(4)-3.4,2.4,X)
put(AUD["B"],q(10.75)-X,175.85,O_of(4)-X,X,X); put(BED["B"],175.85-X,q(175.95)+3.8,O_of(4)+175.85-q(10.75)-X,X,2.6); put(BED["C"],q(20.72)-3.8,q(20.72),O_of(6)-3.8,2.6,X)
put(AUD["C"],q(20.72)-X,140.64,O_of(6)-X,X,0.04); put(BED["C"],140.6,q(141.6)+1.0+2.0,O_of(6)+140.6-q(20.72),0.04,3.0)
put(AUD["D"],0,173.3,O_of(8),0.0,X); put(BED["D"],173.3-X,q(173.4)+5.4,O_of(8)+173.3-X,X,4.5); put(BED["E"],q(35.1)-5.4,q(35.1),O_of(10)-5.4,0.6,X)
put(AUD["E"],q(35.1)-X,dur("E"),O_of(10)-X,X,0.0)
out=out[:int(round(TOT*SR))]; print("total",round(TOT,2),"peak",round(np.abs(out).max(),3))
subprocess.run(["ffmpeg","-y","-v","error","-f","f32le","-ar",str(SR),"-ac","2","-i","-","-c:a","pcm_s16le",L+"long.wav"],input=out.astype(np.float32).tobytes(),check=True)
json.dump([(str(s),round(o,3)) for s,o in out_t],open(L+"timeline.json","w"),indent=0)
if "--audio-only" not in sys.argv:
    open(L+"list.txt","w").write("".join(f"file '{f}'\n" for f in files))
    run("-f","concat","-safe","0","-i",L+"list.txt","-i",L+"long.wav","-c:v","copy","-c:a","aac","-b:a","192k","-shortest","-movflags","+faststart",L+"lower-limit-draft1.mp4"); print("built")
