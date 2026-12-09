W,H=2520,1960; cx=1190; sp=112; yb=1800; rail=118
N=[("neutrino","almost no mass","",""),("gluon","no mass","",""),("photon","no mass","",""),
   ("electron","","6 billion K","0.49 pm"),("up quark","","26 billion K","0.11 pm"),("down quark","","55 billion K","53 fm"),
   ("muon","","1.2 trillion K","2.4 fm"),("pion","","1.6 trillion K","1.8 fm"),("proton","","10.89 trillion K","0.27 fm"),
   ("neutron","","10.90 trillion K","0.27 fm"),("tau","","21 trillion K","0.14 fm"),("W","","0.9 × 10¹⁵ K","3.1 × 10⁻¹⁸ m"),
   ("Z","","1.1 × 10¹⁵ K","2.7 × 10⁻¹⁸ m"),("Higgs","","1.5 × 10¹⁵ K","2.0 × 10⁻¹⁸ m"),("top quark","","2.0 × 10¹⁵ K","1.4 × 10⁻¹⁸ m")]
ix={n[0]:i+1 for i,n in enumerate(N)}; y=lambda i: yb-(i-1)*sp
GOLD,TEAL,PINK,VIO="#ffd54f","#6fe0c8","#ff9ec4","#b9a4ff"
# (from, to, colour, label or None)
L=[("photon","electron",GOLD,"two photons → an electron and its antiparticle"),("photon","muon",GOLD,"hotter light → a muon pair, and so on up"),
   ("gluon","proton",TEAL,"a proton: up, up, down, held by gluons"),("up quark","proton",TEAL,None),("down quark","proton",TEAL,None),
   ("gluon","neutron",TEAL,"a neutron: up, down, down, held by gluons"),("up quark","neutron",TEAL,None),("down quark","neutron",TEAL,None),
   ("up quark","pion",TEAL,"a pion: a quark and an antiquark"),("down quark","pion",TEAL,None),
   ("electron","neutron",PINK,"an electron pressed into a proton → a neutron"),("proton","neutron",PINK,None)]
R=[("neutron","proton",PINK,None),("neutron","electron",PINK,"a neutron → a proton, an electron, a neutrino"),("neutron","neutrino",PINK,None),
   ("pion","muon",PINK,"a pion → a muon, a neutrino"),("pion","neutrino",PINK,None),
   ("muon","electron",PINK,"a muon → an electron, two neutrinos"),("muon","neutrino",PINK,None),
   ("tau","muon",PINK,"a tau → a muon or an electron"),("tau","electron",PINK,None),
   ("W","electron",PINK,None),("W","neutrino",PINK,"a W → an electron and a neutrino"),
   ("Z","electron",PINK,"a Z → a particle and its antiparticle"),
   ("Higgs","Z",VIO,None),("Higgs","W",VIO,"a Higgs → two W or two Z"),("Higgs","photon",VIO,"a Higgs → two photons"),
   ("top quark","W",PINK,"a top quark → a W"),("electron","photon",GOLD,"electron meets antielectron → two photons")]
o=[f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Inter, Helvetica Neue, Arial, sans-serif">',
 '<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1430"/><stop offset="0.5" stop-color="#1a1438"/><stop offset="1" stop-color="#0a0f22"/></linearGradient></defs>',
 f'<rect width="{W}" height="{H}" fill="url(#bg)"/>',
 f'<text x="{cx}" y="70" text-anchor="middle" fill="#fff" font-size="46" font-weight="800">How particles turn into each other</text>',
 f'<text x="{cx-rail-40}" y="128" text-anchor="end" fill="#ffd9cc" font-size="24" font-weight="700" letter-spacing="2">↑ BECOMES · MAKES UP</text>',
 f'<text x="{cx+rail+40}" y="128" text-anchor="start" fill="#d3ecff" font-size="24" font-weight="700" letter-spacing="2">TURNS INTO ↓</text>',
 f'<text x="{cx-14}" y="128" text-anchor="end" fill="#ffd54f" font-size="17" font-weight="700" letter-spacing="1">TEMPERATURE</text>',
 f'<text x="{cx+14}" y="128" text-anchor="start" fill="#9fd8ff" font-size="17" font-weight="700" letter-spacing="1">WAVELENGTH</text>',
 f'<line x1="{cx}" x2="{cx}" y1="150" y2="{yb+50}" stroke="rgba(255,255,255,0.5)" stroke-width="2"/>']
lab=[]; pend={-1:[],1:[]}
def arc(a,b,col,text,side):
    ya,yc=y(ix[a]),y(ix[b]); r=abs(ya-yc)/2; ym=(ya+yc)/2; x0=cx+side*rail
    sweep=1   # left: from lower (a) up to upper (b), bulging left; right: from upper (a) down to lower (b), bulging right: both clockwise
    o.append(f'<path d="M{cx+side*70},{ya} L{x0},{ya} A{r},{r} 0 0 {sweep} {x0},{yc} L{cx+side*84},{yc}" fill="none" stroke="{col}" stroke-width="{3.2 if text else 2.2}" opacity="{0.95 if text else 0.6}"/>')
    o.append(f'<path d="M{cx+side*70},{yc} l{side*16},-8 l0,16 z" fill="{col}"/>')
    if text: pend[side].append([ym, x0+side*r, col, text])
for a,b,c,t in L: arc(a,b,c,t,-1)
for a,b,c,t in R: arc(a,b,c,t,1)
for side,colx in ((-1,cx-rail-475),(1,cx+rail+640)):
    rows=sorted(pend[side]); yy=[r[0] for r in rows]
    for k in range(1,len(yy)): yy[k]=max(yy[k],yy[k-1]+40)
    for (ym,ax,col,text),ly in zip(rows,yy):
        o.append(f'<path d="M{ax},{ym} L{ax+side*14},{ly} L{colx-side*10},{ly}" fill="none" stroke="{col}" stroke-width="1.5" stroke-dasharray="3 5" opacity="0.8"/><circle cx="{ax}" cy="{ym}" r="5" fill="{col}"/>')
        o.append(f'<text x="{colx}" y="{ly+8}" text-anchor="{"end" if side<0 else "start"}" fill="{col}" font-size="24" font-weight="700" paint-order="stroke" stroke="#141230" stroke-width="7">{text}</text>')
TYPE={"lepton":("#6fb6ff","leptons: electron, muon, tau, neutrino"),"quark":("#ff9f5a","quarks"),"baryon":("#a5e05a","baryons: three quarks"),
      "meson":("#ff6b6b","mesons: a quark and an antiquark"),"gauge":("#ffffff","bosons that carry a force: photon, gluon, W, Z"),"higgs":("#c9c9d6","the Higgs boson")}
KIND={"neutrino":"lepton","electron":"lepton","muon":"lepton","tau":"lepton","up quark":"quark","down quark":"quark","top quark":"quark",
      "proton":"baryon","neutron":"baryon","pion":"meson","photon":"gauge","gluon":"gauge","W":"gauge","Z":"gauge","Higgs":"higgs"}
for i,(n,sub,T,Lm) in enumerate(N):
    yy=y(i+1); w=max(120,len(n)*14+44); kc=TYPE[KIND[n]][0]
    o.append(f'<rect x="{cx-w/2}" y="{yy-22}" width="{w}" height="44" rx="22" fill="{kc}" stroke="#10142c" stroke-width="3"/><text x="{cx}" y="{yy+8}" text-anchor="middle" fill="#10142c" font-size="24" font-weight="800">{n}</text>')
    if T:
        o.append(f'<text x="{cx-10}" y="{yy+46}" text-anchor="end" fill="#ffd54f" font-size="16" font-weight="700">{T}</text><text x="{cx+10}" y="{yy+46}" text-anchor="start" fill="#9fd8ff" font-size="16" font-weight="700">{Lm}</text>')
    else: o.append(f'<text x="{cx}" y="{yy+46}" text-anchor="middle" fill="rgba(255,255,255,0.7)" font-size="16" font-weight="600" paint-order="stroke" stroke="#0d1026" stroke-width="5">{sub}</text>')
for k,(c,t) in enumerate(TYPE.values()): o.append(f'<rect x="70" y="{388+k*38}" width="50" height="26" rx="13" fill="{c}"/><text x="132" y="{408+k*38}" fill="{c}" font-size="20" font-weight="700">{t}</text>')
o.append('<text x="70" y="160" fill="rgba(255,255,255,0.7)" font-size="17" font-weight="700" letter-spacing="2">THE ARCS</text><text x="70" y="366" fill="rgba(255,255,255,0.7)" font-size="17" font-weight="700" letter-spacing="2">THE PARTICLES</text>')
lg=[(GOLD,"made from light, or back into light"),(TEAL,"made of (the strong force holds it)"),(PINK,"turns into (the weak force)"),(VIO,"the Higgs falling apart")]
for k,(c,t) in enumerate(lg): o.append(f'<line x1="70" x2="120" y1="{190+k*34}" y2="{190+k*34}" stroke="{c}" stroke-width="5"/><text x="132" y="{197+k*34}" fill="{c}" font-size="20" font-weight="700">{t}</text>')
o.append(f'<text x="{cx}" y="{H-58}" text-anchor="middle" fill="rgba(255,255,255,0.65)" font-size="19">Each particle sits at its own temperature: where the heat is enough to make it out of light. Wavelength: the peak of the glow there.</text>')
o.append(f'<text x="{cx}" y="{H-30}" text-anchor="middle" fill="rgba(255,255,255,0.65)" font-size="19">In order of mass, spacing not to scale. Left arcs go up, right arcs go down. Left out: the strange, charm and bottom quarks, and the antiparticles.</text>')
o.append('</svg>'); open("particles.svg","w").write("\n".join(o))
