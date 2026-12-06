import {fs,path,chromium,OUT,sc,save,open,press,stable,film} from './part2ob-lib.mjs';
import {swipe} from './drive.mjs';
import {readData} from './pack.mjs';
const phase=process.argv[2]||'after',data=readData(),records=[],failures=[];
const w=Number(process.env.WIDTH||390),h=({390:844,360:740,768:1024,1440:900})[w],id=process.env.CASE||'spadina',s=sc+' .w-flip';
const name=`book-${phase}-${id}-${w}`,check=(ok,name,details)=>{if(!ok)failures.push({name,details});};
const browser=await chromium.launch({headless:true});
const read=p=>p.locator(s).evaluate(root=>({page:Number(root.dataset.page),sheet:root.querySelector('.w-pg.cur .w-sheet').getBoundingClientRect().toJSON(),caption:root.querySelector('.w-cap .sr').textContent,zoom:root.querySelector('.zm-cap').textContent,dots:[...root.querySelectorAll('.w-dots i')].findIndex(e=>e.classList.contains('on')),open:root.classList.contains('zm-open'),focus:document.activeElement.className}));
async function action(p,to,from){
 if(w>=720)return press(p,s+(to>from?' .zm-next':' .zm-prev'));
 const b=await p.locator(s+' .w-sheet.zm-on').boundingBox();
 return swipe(p,b.x+b.width*(to>from?.8:.2),b.y+b.height/2,b.x+b.width*(to>from?.2:.8),b.y+b.height/2);
}
async function capture(p,from,to,label,zoom=true){
 const start=await read(p),stop=await film(p,name+'-'+label);
 await p.locator(s).evaluate(root=>{
  window.__obFrames=[];window.__obStop=false;const plans=new WeakMap(),r=e=>e?.getBoundingClientRect().toJSON();
  const local=(el,last)=>{const cs=getComputedStyle(el),a=last===undefined?null:el.getAnimations()[0],keys=a?.effect.getKeyframes(),key=keys?.[last?keys.length-1:0],t=key?.transform||cs.transform,o=cs.transformOrigin.split(' ').map(parseFloat);return new DOMMatrix().translate(parseFloat(cs.left)||0,parseFloat(cs.top)||0).translate(o[0],o[1],o[2]||0).multiply(t==='none'?new DOMMatrix():new DOMMatrix(t)).translate(-o[0],-o[1],-(o[2]||0));};
  const points=(node,turn,last,half)=>{
   const cs=getComputedStyle(node),W=parseFloat(cs.width),H=parseFloat(cs.height),xs=half==='left'?[0,W/2]:half==='right'?[W/2,W]:[0,W];
   let pts=[[xs[0],0],[xs[1],0],[xs[1],H],[xs[0],H]].map(([x,y])=>new DOMPoint(x,y));
   for(let el=node;el!==turn;el=el.parentElement){const m=local(el,last);pts=pts.map(p=>m.transformPoint(p));const par=el.parentElement,style=getComputedStyle(par);if(style.perspective!=='none'){const d=parseFloat(style.perspective),o=style.perspectiveOrigin.split(' ').map(parseFloat),pm=new DOMMatrix().translate(o[0],o[1]).multiply(new DOMMatrix([1,0,0,0,0,1,0,0,0,0,1,-1/d,0,0,0,1])).translate(-o[0],-o[1]);pts=pts.map(p=>pm.transformPoint(p));}}
   const q=r(turn);return pts.map(p=>({x:q.x+p.x/p.w,y:q.y+p.y/p.w}));
  };
  const box=pts=>{const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y);return{x:Math.min(...xs),y:Math.min(...ys),width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)};};
  const tick=()=>{
   const turn=root.querySelector('.w-turn');if(turn){
    const strips=[...turn.querySelectorAll('.w-turn-strip')],a=strips[0].getAnimations()[0],time=a?.currentTime;
    if(!plans.has(turn)){const f=turn.querySelector('.w-turn-front .w-turn-raster'),b=turn.querySelector('.w-turn-back .w-turn-raster');plans.set(turn,{startFront:box(points(f,turn,false)),startBack:box(points(b,turn,false)),endFront:box(points(f,turn,true)),endBack:box(points(b,turn,true)),animations:[...turn.querySelectorAll('*'),turn,...root.querySelectorAll('.turn-end')].flatMap(el=>el.getAnimations().map(a=>({cls:el.className,keys:a.effect.getKeyframes(),timing:a.effect.getTiming()})))});}
    const book=turn.querySelector('.w-turn-book'),leaf=turn.querySelector('.w-turn-leaf'),scene=turn.querySelector('.w-turn-scene'),matrix=e=>new DOMMatrixReadOnly(getComputedStyle(e).transform),bm=matrix(book),lm=matrix(leaf),sm=scene?matrix(scene):new DOMMatrix(),scale=m=>Math.hypot(m.m11,m.m12,m.m13),common=scale(sm)*scale(bm),leafScale=common*scale(lm);
    const under=[...turn.querySelectorAll('.w-turn-under')],faces=[...turn.querySelectorAll('.w-turn-face')].filter(e=>{const m=matrix(e.parentElement);let angle=0;for(let st=e.parentElement;st.classList.contains('w-turn-strip');st=st.parentElement){const t=matrix(st);angle+=Math.atan2(t.m31,t.m11);}return Math.cos(angle)*(e.classList.contains('w-turn-back')?-1:1)>0;});
    const pts=[...under.flatMap(e=>points(e,turn,undefined,e.classList.contains('left')?'left':'right')),...faces.flatMap(e=>points(e,turn))];
    window.__obFrames.push({time,box:box(pts),common,leafScale,scaleError:Math.abs(leafScale/common-1),underScales:under.map(()=>common),faceScales:faces.map(()=>leafScale),coverage:Number(getComputedStyle(turn).opacity)+[...root.querySelectorAll('.turn-end')].reduce((n,e)=>n+Number(getComputedStyle(e).opacity),0),blank:[...turn.querySelectorAll('img')].filter(e=>!e.complete||!e.naturalWidth).length,opacity:Number(getComputedStyle(turn).opacity),plan:window.__obFrames.length?undefined:plans.get(turn),front:box(points(turn.querySelector('.w-turn-front .w-turn-raster'),turn)),back:box(points(turn.querySelector('.w-turn-back .w-turn-raster'),turn))});
   }if(!window.__obStop)requestAnimationFrame(tick);
  };requestAnimationFrame(tick);
 });
 if(zoom)await action(p,to,from);else await press(p,s+(to>from?' .w-next':' .w-prev'));
 await p.waitForTimeout(1100);await stable(p);await p.evaluate(()=>window.__obStop=true);
 const frames=await p.evaluate(()=>window.__obFrames),filmFrames=await stop(),end=await read(p),plan=frames[0]?.plan;
 const delta=(a,b)=>a&&b?Math.max(...['x','y','width','height'].map(k=>Math.abs(a[k]-b[k]))):Infinity;
 const side=w<720?12:40,top=w<720?58:76,bottom=h-(w<720?76:96),active=frames.filter(f=>f.opacity>.001);
 const metrics={samples:frames.length,filmFrames,scaleStart:frames[0]?.common,scaleEnd:frames.at(-1)?.common,maxScaleError:Math.max(...frames.map(f=>f.scaleError)),left:Math.min(...active.map(f=>f.box.x)),right:Math.min(...active.map(f=>w-f.box.x-f.box.width)),top:Math.min(...active.map(f=>f.box.y)),bottom:Math.min(...active.map(f=>h-f.box.y-f.box.height)),side,roomTop:top,roomBottom:h-bottom,startDelta:delta(to>from?plan?.startFront:plan?.startBack,start.sheet),endDelta:delta(to>from?plan?.endBack:plan?.endFront,end.sheet),minimumCoverage:Math.min(...frames.map(f=>f.coverage)),blanks:frames.reduce((n,f)=>n+f.blank,0)};
 check(frames.length>5&&filmFrames>5,label+' captured',metrics);check(!metrics.blanks&&metrics.minimumCoverage>.999,label+' no blank frames',metrics);
 check(metrics.startDelta<=.5&&metrics.endDelta<=.5,label+' endpoints',metrics);
 if(phase==='after'&&zoom&&w!==1440&&label!=='spread'){check(metrics.maxScaleError<=.005,label+' common scale',metrics);check(metrics.left>=side-2&&metrics.right>=side-2&&metrics.top>=top-2&&metrics.bottom>=h-bottom-2,label+' margins and room',metrics);}
 check(end.page===to&&end.dots===to&&end.caption.includes((to+1)+data.ui.of)&&(!zoom||end.zoom.includes(end.caption)),label+' caption and pager',end);
 const rec={label,from,to,zoom,start,end,metrics,frames};records.push(rec);save(name,{w,h,id,records,failures});
 await p.screenshot({path:path.join(OUT,name+'-'+label+'.png')});console.log(label,JSON.stringify(metrics));
}
try{
 const {ctx,p,errors}=await open(browser,w,h,id);
 try{
  for(let j=0;j<2;j++){await press(p,'.go-next');await p.waitForTimeout(1100);await stable(p);}
  await p.waitForFunction(()=>document.querySelector('.a-case:not([hidden]) .w-flip')?.closest('.a-row').classList.contains('piece-ready'));
  await press(p,s+' .w-grow');await p.waitForTimeout(650);await stable(p);
  const n=data.CASES.find(c=>c.id===id).layers.find(l=>l.kind==='flip').pages.length;
  await capture(p,0,1,'front');
  if(w===390){await capture(p,1,0,'front-return');await action(p,1,0);await p.waitForTimeout(1000);}
  if(w===390){await capture(p,1,2,'spread');await action(p,1,2);await p.waitForTimeout(1000);}
  for(let j=1;j<n-2;j++){await action(p,j+1,j);await p.waitForTimeout(1000);}
  await capture(p,n-2,n-1,'back');
  if(w===390){await capture(p,n-1,n-2,'back-return');await action(p,n-1,n-2);await p.waitForTimeout(1000);}
  const focus=[];for(let j=0;j<7;j++){await p.keyboard.press('Tab');focus.push(await p.locator(s).evaluate(root=>({within:root.contains(document.activeElement),cls:document.activeElement.className})));}
  check(focus.every(f=>f.within&&/\bzm-(?:on|x|prev|next)\b/.test(f.cls)),'Tab loop',focus);
  await p.keyboard.press('Escape');await p.waitForTimeout(650);const closed=await read(p);check(!closed.open&&closed.page===n-1&&/w-grow|w-sheet/.test(closed.focus),'Escape and focus',closed);records.push({label:'close',closed,focus});
  if(w===390){await capture(p,n-1,n-2,'home',false);}
  check(!errors.length,'browser errors',errors);records.push({label:'browser',errors});
 }finally{await ctx.close();}
}finally{await browser.close();save(name,{w,h,id,records,failures});}
console.log(JSON.stringify({name,failures:failures.length}));if(failures.length)process.exitCode=1;
