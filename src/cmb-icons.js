// The observable universe and Our Universe (everything inside the cosmic event horizon) turn live, in 3D, wherever they're on screen,
// in the videos only (the author, 2026-12-25; in the app too from 2026-11-03 until then). The site's chart shows the
// stills, content/icons/observable-universe.webp and our-universe.webp (scripts/export-cmb-icon.mjs); ?cmb3d=1 turns
// them live there. Each one's code loads the first time it's in view; ?cmb3d=0 keeps the still pictures in a video. An object with a `backdrop` (Our Universe) gets a
// frosted pane under its disc: the chart shows through it blurred, not a black hole in the grid
// (the author, 2026-11-09).
const LIVE={
 'observable-universe':()=>import('./cmb-object.js').then(m=>m.cmbObject()),
 'our-universe':()=>import('./event-horizon-object.js').then(m=>m.liveEventHorizonObject()),
};
export async function startCmbIcons(chart,{busy=()=>false}={}){
 const q=new URLSearchParams(location.search);if(q.get('cmb3d')==='0')return;
 const panes=document.createElement('div');panes.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none';chart.append(panes);const pane={};
 const overlay=document.createElement('canvas');overlay.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';chart.append(overlay);const ctx=overlay.getContext('2d');
 const state=Object.fromEntries(Object.keys(LIVE).map(slug=>[slug,{object:null,loading:false,failed:false}])),selector=Object.keys(LIVE).map(slug=>`image.obj-icon[data-slug="${slug}"]`).join(',');
 // Before the first draw the canvas size and contents are unknown.
 let empty;
 function draw(cull = false){
  const mounted = cull ? chart.querySelectorAll(selector) : null;
  // A transparent overlay stays clear until a live icon mounts again.
  // Resize and redraw unconditionally outside interactive zoom frames.
  if (cull && !mounted.length && empty) return;
  empty = false;
  const box=chart.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1),W=Math.round(box.width*dpr),H=Math.round(box.height*dpr);if(overlay.width!==W||overlay.height!==H){overlay.width=W;overlay.height=H;}ctx.clearRect(0,0,W,H);
  const images=[...(mounted ?? chart.querySelectorAll(selector))].filter(im=>{const r=im.getBoundingClientRect();return r.width>2&&r.right>box.left&&r.left<box.right&&r.bottom>box.top&&r.top<box.bottom});
  for(const el of Object.values(pane))el.style.display='none';
  if(!images.length){empty=true;window.__cmbIconPending=0;return;}
  let pending=0;
  for(const im of images){const st=state[im.dataset.slug];
   if(!st.object&&!st.loading&&!st.failed){st.loading=true;LIVE[im.dataset.slug]().then(o=>{st.object=o;st.failed=!o;st.loading=false}).catch(e=>{st.failed=true;st.loading=false;console.warn('CMB icon: keeping still image',im.dataset.slug,e)})}
   if(!st.failed&&!st.object?.ready())pending=1;}
  window.__cmbIconPending=pending;
  const rect=chart.querySelector('#clip rect'),g=chart.querySelector('g[clip-path="url(#clip)"]'),m=g?.getScreenCTM();ctx.save();let cx=0,cy=0,paint=null;if(rect&&m){const a=new DOMPoint(rect.x.baseVal.value,rect.y.baseVal.value).matrixTransform(m),b=new DOMPoint(rect.x.baseVal.value+rect.width.baseVal.value,rect.y.baseVal.value+rect.height.baseVal.value).matrixTransform(m);ctx.beginPath();ctx.rect((a.x-box.left)*dpr,(a.y-box.top)*dpr,(b.x-a.x)*dpr,(b.y-a.y)*dpr);ctx.clip();
   // Only during interactive scale changes. Keep two pixels of padding
   // beyond the canvas clip so partially visible icons still draw.
   if (cull && b.x > a.x && b.y > a.y) {
    const pad = Math.max(2, 2 / dpr);
    paint = { left:a.x-pad, top:a.y-pad, right:b.x+pad, bottom:b.y+pad };
   }
   cx=a.x-box.left;cy=a.y-box.top;panes.style.left=cx+'px';panes.style.top=cy+'px';panes.style.width=(b.x-a.x)+'px';panes.style.height=(b.y-a.y)+'px';panes.style.inset='';}else{panes.style.cssText='position:absolute;inset:0;overflow:hidden;pointer-events:none';}
  for(const im of images){const slug=im.dataset.slug,object=state[slug].object;if(!object?.ready())continue;
   const r=im.getBoundingClientRect();
   let alpha=1;
   for(let n=im;n&&n!==chart;n=n.parentElement)alpha*=+getComputedStyle(n).opacity;
   if(alpha<.01)continue;
   const outside = paint && (r.right < paint.left || r.left > paint.right ||
                              r.bottom < paint.top || r.top > paint.bottom);
   if (!outside) {
    const size=Math.max(64,Math.min(1024,Math.ceil(r.width*dpr/64)*64));
    object.draw(size,window.__cmbIconTime??performance.now()/1000);
   }
   im.style.visibility='hidden';
   ctx.globalAlpha=alpha;
   if (!outside) ctx.drawImage(object.canvas,(r.left-box.left)*dpr,(r.top-box.top)*dpr,r.width*dpr,r.height*dpr);
   if(object.backdrop){const el=pane[slug]??(pane[slug]=panes.appendChild(Object.assign(document.createElement('div'),{style:'position:absolute;border-radius:50%;pointer-events:none'}))),d=r.width*object.backdrop.fill,blur=Math.min(14,Math.max(1.5,d*object.backdrop.blur)).toFixed(1)+'px';
    el.style.display='';el.style.opacity=alpha;el.style.left=(r.left-box.left-cx+(r.width-d)/2)+'px';el.style.top=(r.top-box.top-cy+(r.height-d)/2)+'px';el.style.width=el.style.height=d+'px';el.style.backdropFilter=el.style.webkitBackdropFilter=`blur(${blur})`;}
  }ctx.restore();
 }
 function tick(){requestAnimationFrame(tick);if(!busy())draw()}
 requestAnimationFrame(tick);
 return { draw, get hasImages() { return empty === false; } };
}
