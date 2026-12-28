import P from "/Users/avsa/Dev/Triangle/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js"; const puppeteer=P.default||P;
const N=117,[,,k,K]=process.argv.map(Number),S0=7.5,S1=-31.5;
export const X=u=>.16*u+.84*u**3.2;
const b=await puppeteer.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",headless:"new",args:["--use-angle=metal","--enable-gpu","--ignore-gpu-blocklist"]});
const p=await b.newPage();await p.evaluateOnNewDocument(()=>{const P=CanvasRenderingContext2D.prototype;for(const k of ["fillText","strokeText"]){const o=P[k];P[k]=function(s,...a){if(/^(Images are abstract|Not meant as)/.test(s))return;return o.call(this,s,...a);};}});await p.setViewport({width:432,height:768,deviceScaleFactor:1.66667});p.setDefaultTimeout(180000);
await p.goto(`http://127.0.0.1:5188/tools/powers-of-ten.html?canopytest=1&renderZoom=1&ui=0&roll=0&crossings=0&grid=0&labels=0&stage=9x16&timeline=main&strand=1`,{waitUntil:'load',timeout:180000});
for(let i=0;i<240;i++){if(await p.evaluate("!!window.__narr"))break;await new Promise(r=>setTimeout(r,500));}
await p.evaluate(`import('/tools/powers-of-ten/zoom-timeline.js').then(m=>{window.__T=s=>{let lo=16,hi=173;for(let i=0;i<60;i++){const c=(lo+hi)/2,v=m.VIDEO_START_SCALE+(m.VIDEO_END_SCALE-m.VIDEO_START_SCALE)*m.zoomProgress(c);v>s?lo=c:hi=c}return(lo+hi)/2}})`);
const LIST=process.argv[4]?process.argv[4].split(',').map(Number):null;for(let i=k;i<(LIST?LIST.length:N);i+=K){const s=LIST?LIST[i]:S0+(S1-S0)*X(i/(N-1)),t=await p.evaluate(`window.__T(${s})`);
 await p.evaluate(`window.__narr.renderAt(${t})`);for(let j=0;j<150;j++){if(!(await p.evaluate("window.__narr.pending()")))break;await new Promise(r=>setTimeout(r,100));}
 await p.evaluate(`window.__narr.renderAt(${t})`);await p.screenshot({path:'/private/tmp/claude-501/s/284199266544/scratchpad/dive/'+String(i).padStart(3,'0')+'.webp',type:'webp',quality:82});if(i%20<K)console.log(i,s.toFixed(2),t.toFixed(1));}
setTimeout(()=>process.exit(0),2500);b.close();
