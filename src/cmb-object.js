// Isolated CMB icon: observed temperature shell around the zoom's own 3D cosmic web, as the zoom
// opens on it (tools/powers-of-ten, at about 220 Gly): the density cloud's supercluster knots, the
// brush strands and their grain, all inside the WMAP shell.
import {cmbSphere,CMB_OPACITY} from '../tools/powers-of-ten/cmb-sphere.js';
import {filamentSteps,grainSteps} from '../tools/powers-of-ten/cosmic-filaments.js';
import {cameraAt} from '../tools/powers-of-ten/math.js';
import {cosmicOrbit} from '../tools/powers-of-ten/cosmic-motion.js';
const lightingURL=new URL('../content/icons/src/sphere template.png',import.meta.url).href;
// the template's sphere inside its 233×225 picture (fitted to its outline): it goes exactly on the
// shell's disc, or the strip between the two was multiplied by its empty surround, a dark second rim
const TEMPLATE={x:114.6,y:116.7,r:100.7};
// the zoom's opening scale (log10 of the frame width in metres): where its knots and strands are brightest
// (exported: the cosmic event horizon's object, src/event-horizon-object.js, is built from the same pieces)
export const FILL=.92,TAN=Math.tan(20*Math.PI/180),DISTANCE=Math.sqrt(1+1/(FILL*TAN)**2);
const OPENING=27.1,LY=9.4607e15;export const ZOOM_SPHERE_PX=454;
// the cosmic event horizon, 16.6 Gly, as a fraction of the CMB's radius (scene.json: fractions.event_horizon)
export const HORIZON=16.6/45.31;   // the CMB's width in the zoom's frame at its opening
// radians a second: a turn in about 40 s, so it shows turning in the few seconds a video holds on it
// (the author, 2026-11-03: "the rotation makes it much better"; it was .035, a turn in 3 minutes)
export const SPIN=.15;
// the view both objects turn in: the zoom's camera at 176 Gly, turning
export const iconBasis=seconds=>cosmicOrbit(cameraAt(Math.log10(176e9*LY)),.8+seconds*SPIN);

// The density cloud's coarse points (video/powers-of-ten/generated/cosmic-web-v1, lod 1): every knot
// (lod 2, the comoving core), a sample of the sea of galaxies and of the first stars, 12 bytes each:
// int16 x,y,z; u8 weight, size, r,g,b, lod (public/powers-of-ten/cosmic-web-icon.bin).
export function knotCloud(url='/powers-of-ten/cosmic-web-icon.bin',alpha=.449){
 const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false});
 let program,buffer,count=0,failed=!gl;
 if(gl)try{
  const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
  program=gl.createProgram();
  // cosmic-web.js's shader at full projection (the CMB view)
  gl.attachShader(program,shader(gl.VERTEX_SHADER,`
   precision highp float;attribute vec3 aPosition,aColour;attribute vec2 aWK;
   uniform vec3 uR,uU,uN;uniform float uDistance,uAlpha,uPixel,uPass;varying vec3 vColour;varying float vAlpha;
   void main(){float weight=aWK.x*3.,knot=aWK.y,z=dot(aPosition,uN),w=uDistance-z;
    if(w<=.005){gl_Position=vec4(3.,3.,0.,1.);gl_PointSize=1.;vAlpha=0.;vColour=vec3(0.);return;}
    gl_Position=vec4(dot(aPosition,uR)*${1/TAN},dot(aPosition,uU)*${1/TAN},0.,w);
    float slab=.55+.45*clamp((z+1.)*.5,0.,1.),energy=(.7+2.8*knot)*weight*slab;
    gl_PointSize=mix(.85+1.25*knot,2.5+2.*knot,uPass)*uPixel*clamp(uDistance/max(w,.2),.65,2.);
    vColour=aColour;
    vAlpha=uAlpha*energy*mix(.95,.12*knot*knot,uPass);
   }`));
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`precision highp float;varying vec3 vColour;varying float vAlpha;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float a=vAlpha*exp(-3.5*r);gl_FragColor=vec4(vColour*a,0.);}`));
  gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  fetch(url).then(r=>{if(!r.ok)throw Error('knots missing');return r.arrayBuffer()}).then(raw=>{buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,raw,gl.STATIC_DRAW);count=raw.byteLength/12;}).catch(e=>{failed=true;console.warn('CMB icon: no knots',e)});
 }catch(e){failed=true;console.warn('CMB icon knots',e)}
 const loc=n=>gl.getUniformLocation(program,n);
 return{settled:()=>failed||count>0,draw(ctx,size,basis,pixel,gain=1){
  if(failed||!count)return;
  if(canvas.width!==size){canvas.width=canvas.height=size;}gl.viewport(0,0,size,size);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  const p=gl.getAttribLocation(program,'aPosition'),wk=gl.getAttribLocation(program,'aWK'),col=gl.getAttribLocation(program,'aColour');
  gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,3,gl.SHORT,true,12,0);gl.enableVertexAttribArray(wk);gl.vertexAttribPointer(wk,2,gl.UNSIGNED_BYTE,true,12,6);gl.enableVertexAttribArray(col);gl.vertexAttribPointer(col,3,gl.UNSIGNED_BYTE,true,12,8);
  for(const[name,v]of [['uR',basis.r],['uU',basis.u],['uN',basis.n]])gl.uniform3fv(loc(name),v);
  // the zoom's opening brightness: .22 × (.8 − .12) × 3
  gl.uniform1f(loc('uDistance'),DISTANCE);gl.uniform1f(loc('uAlpha'),alpha*gain);gl.uniform1f(loc('uPixel'),pixel);
  for(const pass of [1,0]){gl.uniform1f(loc('uPass'),pass);gl.drawArrays(gl.POINTS,0,count);}
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.drawImage(canvas,0,0);ctx.restore();
 }};
}

// The zoom's brush strands (cosmic-filaments.js filamentBrush) and their grain, as GPU points: the brush
// strokes ~3,400 strands as 2D paths, 118 ms a frame at 256 px, too slow for a picture that turns. Each
// strand becomes a row of overlapping points of its width, with the brush's strength shared out along
// the row; the grain is thinned to a quarter at four times the strength. Only what the zoom shows at
// its opening scale is kept (its visibility rule, extent 0.3 to 0.75).
// scale: the positions' scale (1: the CMB is the unit sphere); show: which shells of strands, by radius
// (default: the zoom's rule at its opening)
export function* strandSteps({scale=1,show=null}={}){
 const ramp=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a))),R=46e9*LY,frame=10**OPENING/(2*R),A=1.65*.5;  // the brush's alpha there, halved: as points they read twice as bright (checked against the zoom's opening frame)
 // a point's share of its stroke: the spacing over the width, both in the zoom's pixels
 const PX_PER_R=.5*ZOOM_SPHERE_PX/FILL/(TAN*DISTANCE);
 const visible=show||(radius=>{const e=radius/frame;return ramp(e,.3,.75)*(1-ramp(e,7,18));});
 // Build packed vertices in blocks instead of retaining millions of boxed
 // numbers alongside the final WebGL buffer.
 const chunks=[];
 let block=new Float32Array(16384*10),at=0;
 function push(p,c,alpha,size,grow,soft){
  if(at===block.length){chunks.push(block);block=new Float32Array(block.length);at=0;}
  block[at++]=p[0];block[at++]=p[1];block[at++]=p[2];
  block[at++]=c[0];block[at++]=c[1];block[at++]=c[2];
  block[at++]=alpha;block[at++]=size;block[at++]=grow;block[at++]=soft;
 }
 const strands=yield* filamentSteps();
 for(const l of strands){yield;const v=visible(l.radius);if(!v)continue;
  const width=l.brush===0?3.2:.65,step=l.brush===0?.0077:.0035,alpha=A*v*(.018+.008*l.brush),c=l.colour.map(x=>x/255);
  for(let i=0;i<l.pts.length-1;i++){const p=l.pts[i].map(x=>x*scale),q=l.pts[i+1].map(x=>x*scale),d=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]),n=Math.max(1,Math.ceil(d/step));
   for(let k=0;k<n;k++){const t=k/n;push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t],c,alpha*Math.min(1,(d/n)*PX_PER_R/width),width,0,0);}}
 }
 const grain=yield* grainSteps(strands,4);
 for(let i=0;i<grain.length;i+=10){   // every fourth point (10 floats each)
  if(i%2560===0)yield;const v=visible(grain[i+3]);if(!v)continue;const tint=grain[i+6],region=[grain[i+7],grain[i+8],grain[i+9]];
  const c=region.map(x=>x*.68+(x*.75+.25-x*.68)*tint);
  for(const pass of [1,0])push([grain[i]*scale,grain[i+1]*scale,grain[i+2]*scale],c,4*A*v*grain[i+4]*(pass?.045:.48),grain[i+5]*(pass?5:1.35),1,1);
 }
 const data=new Float32Array(chunks.length*block.length+at);
 chunks.forEach((chunk,i)=>data.set(chunk,i*block.length));
 data.set(block.subarray(0,at),chunks.length*block.length);
 return data;
}
export function completeStrands(steps){
 let next;do{next=steps.next()}while(!next.done);return next.value;
}
export function horizonPoints(){
 return completeStrands(strandSteps({scale:1/HORIZON,show:radius=>radius>.1?.22:radius>.02?.02:0}));
}
export function strandSprites({scale=1,show=null,prepared=null}={}){
 const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false});
 if(!gl)return {draw(){}};
 const data=prepared?prepared():completeStrands(strandSteps({scale,show}));
 const shader=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
 const program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,`precision highp float;attribute vec3 aP,aC;attribute float aA,aS,aGrow,aSoft;uniform vec3 uR,uU,uN;uniform float uDistance,uPixel;varying vec3 vC;varying float vA,vSoft;
  void main(){float w=uDistance-dot(aP,uN);if(w<.02){gl_Position=vec4(3.,3.,0.,1.);gl_PointSize=1.;vA=0.;return;}
   gl_Position=vec4(dot(aP,uR)*${1/TAN},dot(aP,uU)*${1/TAN},0.,w);
   gl_PointSize=max(1.,aS*uPixel*mix(1.,clamp(uDistance/w,.6,2.5),aGrow));vC=aC;vA=aA;vSoft=aSoft;}`));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`precision highp float;varying vec3 vC;varying float vA,vSoft;void main(){float r=length(gl_PointCoord*2.-1.);if(r>1.)discard;
  float a=vA*mix(1.-smoothstep(.6,1.,r),exp(-4.*r*r),vSoft);gl_FragColor=vec4(vC*a,0.);}`));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS)){console.warn('CMB icon strands',gl.getProgramInfoLog(program));return {draw(){}};}
 // On the fresh strand context, test the actual blend target including
 // dithering. Every channel must retain each byte after repeated additions.
 function roundsSmallAddsToZero(){
  const w=256,h=16;
  if(![gl.RED_BITS,gl.GREEN_BITS,gl.BLUE_BITS,gl.ALPHA_BITS].every(v=>gl.getParameter(v)===8))return false;
  // The first live draw may be exactly 256 by 256. Keep the target
  // square even when only the first sixteen rows are used by the test.
  canvas.width=canvas.height=w;gl.viewport(0,0,w,h);
  const probe=gl.createProgram(),b=gl.createBuffer();
  let pos=-1,v=null,p=null;
  try{
   v=shader(gl.VERTEX_SHADER,'attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}');
   p=shader(gl.FRAGMENT_SHADER,'precision highp float;uniform float stepValue;void main(){float ramp=mod(floor(gl_FragCoord.x)+17.*floor(gl_FragCoord.y),256.);float a=stepValue>0.?stepValue:ramp;gl_FragColor=vec4(vec3(a/255.),0.);}');
   gl.attachShader(probe,v);gl.attachShader(probe,p);gl.linkProgram(probe);
   if(!gl.getProgramParameter(probe,gl.LINK_STATUS))return false;
   gl.useProgram(probe);gl.bindBuffer(gl.ARRAY_BUFFER,b);
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   pos=gl.getAttribLocation(probe,'pos');if(pos<0)return false;
   gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
   const bytes=new Uint8Array(w*h*4);
   const matches=()=>{
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const o=4*(y*w+x),expected=(x+17*y)%256;
     if(bytes[o]!==expected||bytes[o+1]!==expected||bytes[o+2]!==expected||bytes[o+3]!==0)return false;
    }
    return true;
   };
   gl.drawArrays(gl.TRIANGLES,0,3);if(!matches())return false;
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
   gl.uniform1f(gl.getUniformLocation(probe,'stepValue'),.49);
   for(let i=0;i<8;i++)gl.drawArrays(gl.TRIANGLES,0,3);
   return matches()&&!gl.isContextLost();
  }catch{return false}finally{
   gl.disable(gl.BLEND);
   if(pos>=0)gl.disableVertexAttribArray(pos);
   gl.useProgram(null);gl.deleteBuffer(b);gl.deleteProgram(probe);
   if(v)gl.deleteShader(v);if(p)gl.deleteShader(p);
  }
 }
 let upload=data;
 if(prepared&&roundsSmallAddsToZero()){
  const compact=new Float32Array(data.length);
  let used=0;
  for(let i=0;i<data.length;i+=10){
   const peak=Math.max(data[i+3],data[i+4],data[i+5])*data[i+6];
   if(peak>=0&&peak*255<.47)continue;
   for(let k=0;k<10;k++)compact[used++]=data[i+k];
  }
  upload=compact.subarray(0,used);
 }
 const buffer=gl.createBuffer(),count=data.length/10,submitted=upload.length/10;
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,upload,gl.STATIC_DRAW);
 const loc=n=>gl.getUniformLocation(program,n);
 return {count,draw(ctx,size,basis,pixel){
  if(canvas.width!==size){canvas.width=canvas.height=size;}gl.viewport(0,0,size,size);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  for(const[name,n,off]of [['aP',3,0],['aC',3,12],['aA',1,24],['aS',1,28],['aGrow',1,32],['aSoft',1,36]]){const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n,gl.FLOAT,false,40,off);}
  for(const[name,v]of [['uR',basis.r],['uU',basis.u],['uN',basis.n]])gl.uniform3fv(loc(name),v);
  gl.uniform1f(loc('uDistance'),DISTANCE);gl.uniform1f(loc('uPixel'),pixel);gl.drawArrays(gl.POINTS,0,submitted);
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.drawImage(canvas,0,0);ctx.restore();
 }};
}

// The sphere template's light (content/icons/src/sphere template.png), screen-fixed, multiplied into
// a picture whose sphere fills FILL of the canvas (white where the template has none)
export function templateLight(){
 const lighting=new Image();lighting.src=lightingURL;let mask=null,maskSize=0;
 return {ready:()=>lighting.complete&&lighting.naturalWidth>0,shade(ctx,size){
  if(!lighting.complete||!lighting.naturalWidth)return;
  if(maskSize!==size){const c=document.createElement('canvas');c.width=c.height=size;const m=c.getContext('2d'),R=FILL*size/2;
   m.fillStyle='#fff';m.fillRect(0,0,size,size);m.drawImage(lighting,TEMPLATE.x-TEMPLATE.r,TEMPLATE.y-TEMPLATE.r,2*TEMPLATE.r,2*TEMPLATE.r,size/2-R,size/2-R,2*R,2*R);
   mask=m.getImageData(0,0,size,size).data;maskSize=size;}
  const pixels=ctx.getImageData(0,0,size,size),d=pixels.data;
  for(let i=0;i<d.length;i+=4)if(d[i+3])for(let k=0;k<3;k++)d[i+k]*=.3+.7*mask[i+k]/255;
  ctx.putImageData(pixels,0,0);
 }};
}

// look: how much of the shell and of what is inside shows, so the sphere reads as containing the
// cosmic event horizon (the author's values, 2026-11-08, set with the sliders of
// tools/cmb-icon-capture.html). red … blue: the shell's opacity for each colour of the map (the warm
// patches stay as paint and the cold ones are windows; it was .6 .5 .4 .3 .2); near,
// far: what each half of the shell keeps of that; limb: how much thicker it gets towards its edge;
// rind: the glow of the plasma behind the surface (both in cmb-sphere.js); inside: the brightness of the contents; ring: the
// horizon's dashed ring, inside the shell. Set on the object (object.look.blue=.2) or passed in.
// (the shell's values live with the shell, tools/powers-of-ten/cmb-sphere.js CMB_OPACITY: the zoom uses them too)
const [red,yellow,green,cyan,blue]=CMB_OPACITY.stops;
export const CMB_LOOK={red,yellow,green,cyan,blue,near:CMB_OPACITY.near,far:CMB_OPACITY.far,limb:CMB_OPACITY.limb,rind:CMB_OPACITY.rind,inside:2.13,ring:0};
export function cmbObject(look={}){
 const shell=cmbSphere('/powers-of-ten/wmap-ilc-5yr-2k.webp');
 if(!shell.available)return null;
 look={...CMB_LOOK,...look};
 const knots=knotCloud(),strands=strandSprites(),light=templateLight();
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),work=document.createElement('canvas'),wctx=work.getContext('2d');
 return {canvas,look,ready:()=>shell.ready()&&light.ready()&&knots.settled(),draw(size=512,seconds=0){
  if(canvas.width!==size){canvas.width=canvas.height=size;}
  // drawn at up to twice the size and scaled down: the shell's silhouette is a hard cut in its shader
  const S=Math.round(size*Math.min(2,Math.max(1,1536/size)));if(work.width!==S){work.width=work.height=S;}
  wctx.clearRect(0,0,S,S);
  const basis=iconBasis(seconds),pixel=FILL*S/ZOOM_SPHERE_PX;
  // the space inside the shell: the zoom's glow is tuned against black, and over the chart's colour
  // it washed out to a pale haze
  wctx.fillStyle='#03030c';wctx.beginPath();wctx.arc(S/2,S/2,FILL*S/2,0,7);wctx.fill();
  const stops=[look.red,look.yellow,look.green,look.cyan,look.blue];
  shell.draw(wctx,S,{dist:DISTANCE,a:.365*look.far,stops,limb:look.limb,rind:look.rind},basis,0);
  knots.draw(wctx,S,basis,pixel,look.inside);
  strands.draw(wctx,S,basis,pixel);
  if(look.ring>0){   // the horizon's sphere as the camera sees it, the zoom's dashed ring (full-journey.js drawSpheres)
   const r=Math.tan(Math.asin(HORIZON/DISTANCE))/TAN*S/2,dash=2*Math.PI*r/40;
   // over a dark line twice its width: the galaxies behind it are as bright as the ring
   wctx.save();wctx.globalAlpha=Math.min(1,look.ring);const w=Math.max(2,S/130);wctx.beginPath();wctx.arc(S/2,S/2,r,0,2*Math.PI);
   wctx.lineWidth=2.2*w;wctx.strokeStyle='rgba(3,3,12,.75)';wctx.stroke();
   wctx.setLineDash([dash*.57,dash*.43]);wctx.lineWidth=w;wctx.strokeStyle='rgb(185,215,255)';wctx.stroke();wctx.restore();}
  shell.draw(wctx,S,{dist:DISTANCE,a:.365*look.near,whole:true,stops,limb:look.limb,rind:look.rind},basis,1);   // what's inside seen through the near half
  ctx.clearRect(0,0,size,size);ctx.imageSmoothingQuality='high';ctx.drawImage(work,0,0,size,size);
  light.shade(ctx,size);
  return canvas;
 }};
}
