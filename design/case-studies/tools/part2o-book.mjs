import {fs,path,chromium,OUT,sc,save,open,press,stable,film} from './part2o-lib.mjs';
import {swipe} from './drive.mjs';
import {readData} from './pack.mjs';
const phase=process.argv[2]||'after',records=[],failures=[],browser=await chromium.launch({headless:true}),data=readData();
const baseline=phase==='before'?null:JSON.parse(fs.readFileSync(path.join(OUT,'book-before.json'),'utf8'));
const reportName=phase==='before'?'book-before':'book-'+(process.env.WIDTH||'all')+'-'+(process.env.CASE||'all');
const check=(ok,name,details)=>{if(!ok)failures.push({name,details});};
async function arrive(p){for(let j=0;j<2;j++){await press(p,'.go-next');await p.waitForTimeout(1100);await stable(p);}await p.waitForFunction(()=>document.querySelector('.a-case:not([hidden]) .w-flip')?.closest('.a-row').classList.contains('piece-ready'));}
const read=(p,s)=>p.locator(s).evaluate(root=>{const r=e=>e?.getBoundingClientRect().toJSON();return{partHeight:root.closest('.a-row').querySelector('.a-part')?.getBoundingClientRect().height||0,page:Number(root.dataset.page),sheet:r(root.querySelector('.w-pg.cur .w-sheet')),view:r(root.querySelector('.w-flip-view')),caption:root.querySelector('.w-cap .sr').textContent,dots:[...root.querySelectorAll('.w-dots i')].findIndex(e=>e.classList.contains('on')),zoom:root.querySelector('.zm-cap').textContent,expanded:root.querySelector('.w-sheet.zm-on')?.getAttribute('aria-expanded'),focus:document.activeElement?.className};});
async function capture(p,s,name,from,to,action){
 const start=await read(p,s),stopFilm=await film(p,name);
 await p.locator(s).evaluate((root,ends)=>{window.__oBookFrames=[];window.__oBookStop=false;const t0=performance.now(),r=e=>e?.getBoundingClientRect().toJSON(),plans=new WeakMap();
 const flatBox=(node,last,turn)=>{
  let matrix=new DOMMatrixReadOnly();const cs=getComputedStyle(node),w=parseFloat(cs.width),h=parseFloat(cs.height);
  for(let el=node;el!==turn;el=el.parentElement){
   const style=getComputedStyle(el),animation=el.getAnimations()[0],keys=animation?.effect?.getKeyframes(),key=keys?.[last?keys.length-1:0],transform=key?.transform||style.transform,origin=style.transformOrigin.split(' ').map(parseFloat);
   const local=transform==='none'?new DOMMatrix():new DOMMatrix(transform);
   matrix=new DOMMatrix().translate(parseFloat(style.left)||0,parseFloat(style.top)||0).translate(origin[0],origin[1],origin[2]||0).multiply(local).translate(-origin[0],-origin[1],-(origin[2]||0)).multiply(matrix);
  }
  const q=r(turn),points=[[0,0],[w,0],[w,h],[0,h]].map(([x,y])=>matrix.transformPoint(new DOMPoint(x,y))),xs=points.map(p=>p.x),ys=points.map(p=>p.y);
  return{x:q.x+Math.min(...xs),y:q.y+Math.min(...ys),width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)};
 };
 const tick=()=>{
 const turn=root.querySelector('.w-turn'),strips=turn?[...turn.querySelectorAll('.w-turn-strip')]:[],animation=strips[0]?.getAnimations()[0],time=animation?.currentTime;
 if(turn&&!plans.has(turn)){const front=turn.querySelector('.w-turn-front .w-turn-raster'),back=turn.querySelector('.w-turn-back .w-turn-raster');plans.set(turn,{startFront:flatBox(front,false,turn),startBack:flatBox(back,false,turn),endFront:flatBox(front,true,turn),endBack:flatBox(back,true,turn)});}
 const old=root.querySelectorAll('.w-pg')[ends.from],next=root.querySelectorAll('.w-pg')[ends.to];
 const pictures=turn?[...turn.querySelectorAll('img')]:[];
 const op=e=>e?Number(getComputedStyle(e).opacity):0;
 window.__oBookFrames.push({t:performance.now()-t0,time:typeof time==='number'?time:null,turn:!!turn,plan:turn&&plans.get(turn),zoom:turn?.classList.contains('w-turn-zoom'),slices:strips.length,blank:pictures.filter(e=>!e.complete||!e.naturalWidth).length,coverage:op(old)+op(next)+op(turn),front:r(turn?.querySelector('.w-turn-front .w-turn-raster')),back:r(turn?.querySelector('.w-turn-back .w-turn-raster')),old:r(old.querySelector('.w-sheet')),next:r(next.querySelector('.w-sheet')),oldOpacity:op(old),nextOpacity:op(next),overlayOpacity:op(turn),perspective:turn&&getComputedStyle(turn).perspective,turnBox:r(turn),bookTransform:turn&&getComputedStyle(turn.querySelector('.w-turn-book')).transform,angles:strips.map(e=>{const m=new DOMMatrixReadOnly(getComputedStyle(e).transform);return Math.atan2(m.m31,m.m11)*180/Math.PI;})});
 if(!window.__oBookStop)requestAnimationFrame(tick);};requestAnimationFrame(tick);
 },{from,to});
 await action();await p.waitForTimeout(1200);await stable(p);
 await p.evaluate(()=>window.__oBookStop=true);const frames=await p.evaluate(()=>window.__oBookFrames),filmFrames=await stopFilm(),end=await read(p,s),turns=frames.filter(f=>f.turn),duration=data.layout.flipTurn;
 const delta=(a,b)=>a&&b?Math.max(...['x','y','width','height'].map(k=>Math.abs(a[k]-b[k]))):null;
 const first=turns.filter(f=>f.time<=25),last=turns.filter(f=>f.time>=duration-25),forward=to>from;
 const fromDelta=Math.max(0,...first.map(f=>delta(forward?f.front:f.back,start.sheet)||0));
 const toDelta=Math.max(0,...last.map(f=>delta(forward?f.back:f.front,end.sheet)||0));
 const maxStationary=Math.max(0,...turns.map(f=>delta(f.old,start.sheet)||0)),maxIncoming=Math.max(0,...turns.map(f=>delta(f.next,end.sheet)||0));
 const plan=turns[0]?.plan,plannedFromDelta=delta(forward?plan?.startFront:plan?.startBack,start.sheet),plannedToDelta=delta(forward?plan?.endBack:plan?.endFront,end.sheet);
 const metrics={plannedFromDelta,plannedToDelta,frames:turns.length,filmFrames,blank:turns.reduce((n,f)=>n+f.blank,0),minimumCoverage:Math.min(...turns.map(f=>f.coverage)),firstFlatFrames:first.length,lastFlatFrames:last.length,fromDelta,toDelta,maxStationary,maxIncoming,bend:Math.max(...turns.map(f=>Math.abs(f.angles.reduce((a,b)=>a+b,0)-f.angles[0])))};
 check(turns.length>0,name+' turns',metrics);check(!metrics.blank&&metrics.minimumCoverage>.999,name+' no blanks',metrics);check(turns.every(f=>f.slices===data.layout.flipStrips&&f.zoom),name+' shared renderer above veil',metrics);
 check(plannedFromDelta<=.5&&plannedToDelta<=.5&&fromDelta<=.5&&toDelta<=.5,name+' flat endpoints',metrics);check(maxStationary<=.5&&maxIncoming<=.5,name+' both endpoints stay enlarged',metrics);
 check(end.page===to&&end.dots===to&&end.caption.includes((to+1)+data.ui.of)&&end.zoom.includes(end.caption),name+' home pager follows',end);
 const record={test:'zoom-turn',name,from,to,start,end,metrics,frames};records.push(record);save(reportName,{records,failures});console.log(name,JSON.stringify(metrics));return end;
}
try{
 for(const [w,h] of [[1440,900],[390,844]])for(const id of ['spadina','hmc-report']){
  const L=data.CASES.find(c=>c.id===id).layers.find(l=>l.kind==='flip'),s=sc+' .w-flip',n=L.pages.length,{ctx,p,errors}=await open(browser,w,h,id);
  try{
   if(process.env.WIDTH&&w!==Number(process.env.WIDTH)||process.env.CASE&&id!==process.env.CASE)continue;
   await arrive(p);
   const home=[];
   for(let j=0;j<n;j++){
    if(j){await press(p,s+' .w-next');await p.waitForTimeout(1050);await stable(p);}
    home.push(await read(p,s));
   }
   const rec={test:'home',w,h,id,pages:home,errors};
   if(baseline){const old=baseline.records.find(r=>r.test==='home'&&r.w===w&&r.id===id);rec.wordHeightDelta=home[0].partHeight-old.pages[0].partHeight;rec.allowedCopyShift=w<720&&id==='spadina'?rec.wordHeightDelta:0;rec.delta=Math.max(...home.flatMap((r,i)=>['x','y','width','height'].map(k=>Math.abs(r.sheet[k]-old.pages[i].sheet[k]-(k==='y'?rec.allowedCopyShift:0)))));check(rec.delta<=.5,id+' '+w+' home geometry unchanged apart from approved copy height',rec);}
   records.push(rec);
   if(phase==='before')continue;
   for(let j=n-1;j>0;j--){await press(p,s+' .w-prev');await p.waitForTimeout(970);}
   await stable(p);await press(p,s+' .w-grow');await p.waitForTimeout(650);await stable(p);
   const action=async(from,to,type)=>{
    if(type==='key')return p.keyboard.press(to>from?'ArrowRight':'ArrowLeft');
    if(w>=720)return press(p,s+(to>from?' .zm-next':' .zm-prev'));
    const box=await p.locator(s+' .w-sheet.zm-on').boundingBox(),x0=box.x+box.width*(to>from?.8:.2),x1=box.x+box.width*(to>from?.2:.8),y=box.y+box.height/2;
    return swipe(p,x0,y,x1,y);
   };
   for(const [from,to,type] of [[0,1,'button'],[1,2,'button'],[2,1,w>=720?'key':'swipe'],[1,0,w>=720?'key':'swipe']])await capture(p,s,`B-${id}-${w}-${from}-${to}`,from,to,()=>action(from,to,type));
   for(let j=0;j<n-2;j++){await action(j,j+1,'button');await p.waitForTimeout(1000);}
   await capture(p,s,`B-${id}-${w}-back`,n-2,n-1,()=>action(n-2,n-1,'button'));
   await capture(p,s,`B-${id}-${w}-back-home`,n-1,n-2,()=>action(n-1,n-2,w>=720?'key':'swipe'));
   // Focus stays in the veil through a full Tab loop, then Escape returns to the pager.
   const focus=[];for(let j=0;j<7;j++){await p.keyboard.press('Tab');focus.push(await p.locator(s).evaluate(root=>({inWidget:root.contains(document.activeElement),cls:document.activeElement.className})));}
   check(focus.every(f=>f.inWidget&&(/\bzm-(?:on|x|prev|next)\b/.test(f.cls))),id+' '+w+' focus loop',focus);
   await p.keyboard.press('Escape');await p.waitForTimeout(650);await stable(p);const closed=await read(p,s);
   check(closed.page===n-2&&!closed.expanded&&closed.focus.includes('w-grow'),id+' '+w+' close on selected page',closed);records.push({test:'close',id,w,closed,focus});
   check(!errors.length,id+' '+w+' browser errors',errors);
  }finally{await ctx.close();save(reportName,{records,failures});}
 }
 if(phase!=='before')for(const [w,h] of [[1440,900],[390,844]])for(const id of ['spadina','hmc-report']){
  const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<720,isMobile:w<720,reducedMotion:'reduce'}),p=await ctx.newPage(),s=sc+' .w-flip';
  try{
   if(process.env.WIDTH&&w!==Number(process.env.WIDTH)||process.env.CASE&&id!==process.env.CASE)continue;
   await p.goto((process.env.BASE||'file://'+path.resolve('dist/case-studies.html'))+'?review#'+id);await p.waitForSelector(sc);await arrive(p);await press(p,s+' .w-grow');
   await press(p,s+' .zm-next');const facts=await read(p,s),turns=await p.locator(s+' .w-turn').count();check(facts.page===1&&!turns,id+' '+w+' reduced immediate',{facts,turns});records.push({test:'reduced',id,w,facts,turns});
  }finally{await ctx.close();}
 }
}finally{await browser.close();save(reportName,{records,failures});}
console.log(JSON.stringify({phase,records:records.length,turns:records.filter(r=>r.test==='zoom-turn').length,failures:failures.length}));if(failures.length)process.exitCode=1;
