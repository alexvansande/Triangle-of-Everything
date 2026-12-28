import math,subprocess
from PIL import Image,ImageDraw,ImageFont
import os;O=os.path.dirname(os.path.abspath(__file__))+"/"
W,H=1080,1350;q=2;s=34;cx,cy=540,490
f=lambda z,b=0:ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial%s.ttf"%(" Bold" if b else ""),z*q)
D=[(1,0),(1,-1),(0,-1),(-1,0),(-1,1),(0,1)]
def ring(r):
    a,b=D[4][0]*r,D[4][1]*r;o=[]
    for k in range(6):
        for _ in range(r): o.append((a,b));a+=D[k][0];b+=D[k][1]
    assert (a,b)==o[0] and len(set(o))==6*r;return o
R=[(8,"1/8","#5f7dff"),(4,"1/4","#3fd0c9"),(2,"1/2","#ffd23f"),(1,"1","#ff4b3e")]
P={r:ring(r) for r,_,_ in R}
rgb=lambda h:tuple(int(h[i:i+2],16) for i in(1,3,5))
mix=lambda a,b,k:tuple(round(b[i]+(a[i]-b[i])*k) for i in range(3))
base=rgb("#10151d")
def xy(a,b): return cx+s*1.5*a*1.02*.98, cy+s*math.sqrt(3)*(b+a/2)
s=31
def frame(t):
    im=Image.new("RGB",(W*q,H*q),"#07090d");d=ImageDraw.Draw(im);c={}
    for r,_,h in R:
        for i,p in enumerate(P[r]): c[p]=mix(rgb(h),base,.2)
        L=len(P[r])
        for k in range(min(t,L-1,max(2,r*2)),-1,-1): c[P[r][(t-k)%L]]=rgb(h) if k==0 else mix(rgb(h),base,.2+.5*(1-k/(max(2,r*2)+1)))
    for a in range(-8,9):
        for b in range(-8,9):
            if abs(a+b)>8: continue
            x,y=xy(a,b);z=s*.94
            pts=[((x+z*math.cos(math.pi/3*k))*q,(y+z*math.sin(math.pi/3*k))*q) for k in range(6)]
            d.polygon(pts,fill="#3a4250" if (a,b)==(0,0) else c.get((a,b),base))
    for i,(r,e,h) in enumerate(R):
        x=(80+i*245)*q;n=t//(6*r)
        d.rounded_rectangle((x,1005*q,x+26*q,1031*q),6*q,fill=h)
        d.text((x+38*q,1018*q),e+" Planck",font=f(28,1),fill="white",anchor="lm")
        d.text((x,1062*q),"%d pixel%s out"%(r,"" if r==1 else "s"),font=f(23),fill="#b8c2cf",anchor="lm")
        d.text((x,1125*q),str(n),font=f(56,1),fill=h,anchor="lm");d.text((x+44*q,1132*q),"lap" if n==1 else "laps",font=f(24),fill="#b8c2cf",anchor="lm")
    d.text((540*q,1225*q),"Every dot moves one pixel per frame, the speed limit.",font=f(28),fill="white",anchor="mm")
    d.text((540*q,1268*q),"The only way to go round faster is a smaller circle.",font=f(28),fill="white",anchor="mm")
    return im.resize((W,H),Image.LANCZOS)
p=subprocess.Popen(["ffmpeg","-y","-v","error","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{H}","-r","6","-i","-","-r","24","-c:v","libx264","-crf","18","-pix_fmt","yuv420p","-movflags","+faststart",O+"planck-circles.mp4"],stdin=subprocess.PIPE)
for t in list(range(49))+[48]*15: p.stdin.write(frame(t).tobytes())
p.stdin.close();assert p.wait()==0
