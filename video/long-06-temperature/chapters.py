import json,re,difflib,subprocess,functools,os
exec(open('edl1.py').read())
src=open('edl1.py').read()
S=[];beat=[]
for l in src.split('\n'):
    m=re.match(r' \((T|O),"(\w+)".*?\),\s+# (.*)$',l)
    if m:
        t=re.sub(r'\s*\((the pause|the author).*\)$','',m.group(3)).replace("'","’")
        for w in t.split(): S.append(w);beat.append(m.group(2))
json.dump(S,open('S.json','w'))
C=json.load(open('v1/ctc.json')); n=lambda w:re.sub('[^a-z]','',w.lower())
A=[n(w) for w in S];B=[n(c[0]) for c in C];N,M=len(A),len(B)
@functools.lru_cache(None)
def r(a,b): return 1-difflib.SequenceMatcher(None,a,b).ratio()
INF=1e9;D=[[INF]*(M+1) for _ in range(N+1)];P=[[0]*(M+1) for _ in range(N+1)];D[0][0]=0
for i in range(N+1):
  for j in range(max(0,i*M//N-60),min(M,i*M//N+60)+1):
    if i==j==0: continue
    o=[]
    if i and j:o.append((D[i-1][j-1]+r(A[i-1],B[j-1]),0))
    if i:o.append((D[i-1][j]+.6,1))
    if j:o.append((D[i][j-1]+.6,2))
    D[i][j],P[i][j]=min(o)
T=[None]*N;i,j=N,M;ex=[]
while i or j:
  p=P[i][j]
  if p==0:
    i-=1;j-=1;T[i]=[C[j][1],C[j][2]]
    if r(A[i],B[j])>.5:ex.append((S[i],C[j][0],C[j][1]))
  elif p==1:i-=1;ex.append((S[i],'-',0))
  else:j-=1;ex.append(('-',C[j][0],C[j][1]))
k=0
while k<N:
  if T[k] is None:
    q=k
    while q<N and T[q] is None:q+=1
    a=T[k-1][1] if k else 0;b=T[q][0] if q<N else a+.3
    if b-a<.12: a=(T[k-1][0]+T[k-1][1])/2;T[k-1][1]=a
    for z in range(k,q):T[z]=[a+(b-a)*(z-k)/(q-k),a+(b-a)*(z-k+1)/(q-k)]
    k=q
  k+=1
print(ex[::-1])
W=[[w,round(a,2),round(max(b,a+.05),2)] for w,(a,b) in zip(S,T)]
print('order',[x for x,y in zip(W,W[1:]) if y[1]<x[1]],len(W))
json.dump({'W':W,'beat':beat},open('W.json','w'),ensure_ascii=False)
# chapters: cut half way through the pause between them
ch=[('a-water','fish','em'),('b-chart','chart','history'),('c-forces','strong','ceiling'),('d-condensation','open','end')]
end=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0','b1/edit.wav'],capture_output=True,text=True).stdout)
st=[]
for nme,b0,b1 in ch: st.append((nme,beat.index(b0),N-1-beat[::-1].index(b1)))
cut=[0]+[ (W[st[k][2]][2]+W[st[k+1][1]][1])/2 for k in range(3)]+[end]
cut[3]=W[st[3][1]][1]-1.0
print([round(c,2) for c in cut])
json.dump(cut,open('cut.json','w'))
for k,(nme,i0,i1) in enumerate(st):
    t='long-06'+nme; os.makedirs('ch/'+t,exist_ok=True)
    subprocess.run(['ffmpeg','-v','error','-y','-ss',f'{cut[k]:.4f}','-to',f'{cut[k+1]:.4f}','-i','b1/edit.wav','-ac','1','-c:a','aac','-b:a','192k',f'ch/{t}/audio.m4a'],check=True)
    w=[[x,round(a-cut[k],2),round(b-cut[k],2)] for x,a,b in W[i0:i1+1]]
    json.dump({"audio":"audio.m4a","duration":round(cut[k+1]-cut[k],2),"stage":"landscape","credits":3 if k==3 else 0.01,"words":w},open(f'ch/{t}/words.json','w'),ensure_ascii=False,separators=(',',':'))
    print(t,round(cut[k+1]-cut[k],2),w[0],w[-1])
