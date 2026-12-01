import {chromium,open,next,click,move,wait,label,rowState,caseState,walkBed,swipe,write,shot,URL,query,DATA,UI,settleRow} from './drive.mjs';
const browser=await chromium.launch(),results=[],sizes=[[1440,900],[1024,768],[768,1024],[412,730]];
const text=v=>v&&typeof v==='object'?v.text:v;
const short=id=>{const c=DATA.CASES.find(c=>c.id===id);return text(c.short)||text(c.title);};
const errors=[],failures=[];
function check(ok,message){if(!ok)failures.push(message);}
async function ready(p){await next(p,3200);if(await label(p)===UI.keep)await next(p);await settleRow(p);}
async function fresh(p,hash=''){await p.goto('about:blank');await p.goto(URL+query(7)+hash);await wait(p,450);}
async function state(p,name,expected){await settleRow(p);const s=await rowState(p);results.push({test:name,...s});if(s.dug){check(Math.abs(s.gap-48)<=1,name+' gap');check(Math.abs(s.lineError)<=1,name+' line');check(Math.abs(s.heightError)<=1,name+' height');check(s.currentWhole,name+' clipped current');}if(expected!==undefined)check(s.currentIndex===expected,name+' expected chest '+expected+', got '+s.currentIndex);return s;}
async function reveal(p,id){for(let i=0;i<10;i++){const q=await p.locator(`.h-item[data-id="${id}"]`).boundingBox(),gl=await p.locator('.h-items').evaluate(e=>parseFloat(getComputedStyle(e).paddingLeft));if(q.x>=gl-1&&q.x+q.width<=p.viewportSize().width-gl+1)return;await p.keyboard.press(q.x<gl?'ArrowLeft':'ArrowRight');await wait(p,1050);await settleRow(p);}throw Error('Reveal '+id);}
async function flow(w,h){const c=await open(browser,w,h),p=c.p;try{
 await ready(p);let previous=-1;
 for(let i=0;i<DATA.ROW.length;i++){
   const s=await state(p,`${w} next walk ${i}`,i);check(s.currentIndex>previous,`${w} next went backwards`);previous=s.currentIndex;
   check(s.label===(i===DATA.ROW.length-1?UI.next+UI.bedrock:UI.next+short(DATA.ROW[i+1])),`${w} next label ${i}`);
   check(s.backDirection===(i?'left':'up'),`${w} back direction ${i}`);
   if(DATA.CASES.find(c=>c.id===s.current).opens===false&&(w===1440||w===412))await shot(p,`7-${w}x${h}-still-buried-current`);
   if(i<DATA.ROW.length-1)await next(p);
 }
 await next(p);const bed=await state(p,w+' next walk bedrock');check(bed.label===UI.surface,w+' no bedrock');
 for(const target of['.t-cell','.pill'])for(const method of['All','Back']){
   await fresh(p);await ready(p);const id=DATA.ROW[2];await reveal(p,id);const before=await rowState(p);
   await click(p,`.h-item[data-id="${id}"] ${target}`);await wait(p,850);const opened=await caseState(p);
   if(method==='All')await click(p,'.a-case:not([hidden]) .a-back');else await p.goBack();await wait(p,650);
   const returned=await state(p,`${w} third ${target} ${method} return`,2);
   check(returned.scroll===before.scroll,`${w} third scroll`);check(returned.label===UI.next+short(DATA.ROW[3]),`${w} third next label`);
   await next(p);const after=await state(p,`${w} third ${target} ${method} next`,3);
   results.push({test:`${w} third case address`,target,method,hash:opened.hash,before,returned,after});
 }
}finally{errors.push(...c.errors);await c.ctx.close();}}
async function focus(w,h){const c=await open(browser,w,h),p=c.p;try{
 for(const[direction,count]of [['Tab',DATA.ROW.length+4],['Shift+Tab',DATA.ROW.length+3]])for(let i=0;i<count;i++){
   await p.keyboard.press(direction);await wait(p,1100);const s=await state(p,`${w} focus ${direction} ${i}`);
   const a=await p.evaluate(()=>{const e=document.activeElement,q=e.getBoundingClientRect(),fade=document.querySelector('.a-scrim').getBoundingClientRect().top;return {id:e.closest('.h-item')?.dataset.id,bar:!!e.closest('.go'),class:e.className,ring:e.matches(':focus-visible')&&getComputedStyle(e).outlineStyle==='solid',whole:q.left>=4&&q.right<=innerWidth-4&&q.top>=0&&(e.closest('.go')?q.bottom<=innerHeight:q.bottom<=fade+4)};});
   results.push({test:`${w} focus rectangle`,direction,...a});check(a.ring&&a.whole,`${w} focus bounds/ring`);if(a.id)check(a.id===s.current,`${w} focus current`);
   if(a.id&&DATA.CASES.find(c=>c.id===a.id).opens===false){await p.keyboard.press('Enter');await p.keyboard.press('Space');await wait(p,60);check(await p.evaluate(()=>location.hash)==='',`${w} buried key route`);results.push({test:`${w} buried keyboard`,hash:await p.evaluate(()=>location.hash),cases:await p.locator('.a-case').count()});}
 }
}finally{errors.push(...c.errors);await c.ctx.close();}}
async function pointKeys(w,h){const c=await open(browser,w,h),p=c.p;const point=async selector=>{await p.mouse.move(w/2,10);await move(p,selector);};try{await ready(p);
 for(let i=0;i<DATA.ROW.length;i++){
   const full=await p.locator('.h-item').evaluateAll(es=>{const row=es[0].parentElement,cs=getComputedStyle(row),l=parseFloat(cs.paddingLeft),r=innerWidth-parseFloat(cs.paddingRight);return es.map((e,i)=>({e,i,q:e.getBoundingClientRect()})).filter(({e,q})=>!e.classList.contains('left-out')&&q.left>=l-1&&q.right<=r+1).map(({i})=>i);});
   for(const j of full){await point(`.h-item:nth-child(${j+1})`);await state(p,`${w} point full camera/current ${i}/${j}`,j);}
   const peeks=await p.locator('.h-item').evaluateAll(es=>{const pad=parseFloat(getComputedStyle(es[0].parentElement).paddingRight);return es.map((e,i)=>({e,i,q:e.getBoundingClientRect()})).filter(({e,q})=>!e.classList.contains('left-out')&&q.left<innerWidth-pad-4&&q.right>innerWidth-pad+1).map(({i,q})=>({i,x:q.left+4,y:q.top+20}));});
   for(const q of peeks){const before=await rowState(p);await p.mouse.move(q.x,q.y);await wait(p,550);const after=await state(p,`${w} point peek ${q.i}`);check(after.current===before.current,`${w} peek took star`);}
   await point(`.h-item:nth-child(${i+1})`);await state(p,`${w} restore point ${i}`,i);
   if(i<DATA.ROW.length-1){await p.keyboard.press('ArrowRight');await wait(p,1100);await state(p,`${w} arrow forward ${i+1}`,i+1);}
 }
 for(let i=DATA.ROW.length-2;i>=0;i--){await p.keyboard.press('ArrowLeft');await wait(p,1100);await state(p,`${w} arrow backward ${i}`,i);}
 for(let i=1;i<DATA.ROW.length;i++){await p.keyboard.press('ArrowRight');await wait(p,1100);await state(p,`${w} arrow again ${i}`,i);}
}finally{errors.push(...c.errors);await c.ctx.close();}}
async function touch(w,h){const c=await open(browser,w,h,7,{hasTouch:true}),p=c.p;try{await ready(p);
 const drag=async(name,dx)=>{
   const before=await rowState(p),q=await p.locator('.h-item.cur h2').boundingBox(),y=q.y+q.height/2;
   await swipe(p,220,y,220+dx,y+2,async()=>results.push({test:`${w} ${name} held`,...await rowState(p),drag:await p.locator('.h-dig').evaluate(e=>e.style.getPropertyValue('--drag'))}));await wait(p,1150);const after=await state(p,`${w} ${name} release`);
   const full=await p.locator('.h-item').evaluateAll(es=>{const cs=getComputedStyle(es[0].parentElement),l=parseFloat(cs.paddingLeft),r=innerWidth-parseFloat(cs.paddingRight);return es.map((e,i)=>({i,q:e.getBoundingClientRect()})).filter(({q})=>q.left>=l-1&&q.right<=r+1).map(({i})=>i);});
   const nearest=full.includes(before.currentIndex)?before.currentIndex:full.reduce((a,b)=>Math.abs(a-before.currentIndex)<Math.abs(b-before.currentIndex)?a:b);
   check(after.currentIndex===nearest,`${w} swipe current ${name}`);check(Math.abs(after.trackStop-before.trackStop)<=1,`${w} swipe camera ${name}`);
   if(DATA.CASES.find(c=>c.id===after.current).opens===false){for(const selector of['.pill','.t-cell']){const b=await p.locator('.h-item.cur '+selector).boundingBox();await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await wait(p,400);check(await p.evaluate(()=>location.hash)==='',`${w} buried tap route`);check(await p.locator('.a-case').count()===0,`${w} buried tap case`);results.push({test:`${w} buried tap`,selector,hash:await p.evaluate(()=>location.hash),arrows:await p.locator('.h-item.cur .pill svg').count()});}}
   return after;
 };
 await drag('8 px',-8);await drag('20 px',-20);await drag('43 px',-43);await drag('45 px',-45);
 for(let i=0;i<DATA.ROW.length;i++)await drag('swipe next '+i,-160);
 await drag('end resistance',-100);
 for(let i=0;i<DATA.ROW.length;i++)await drag('swipe previous '+i,160);
 await drag('start resistance',100);
 const before=await rowState(p);await swipe(p,220,520,225,300);await wait(p,700);const after=await state(p,w+' vertical swipe');check(after.scroll>before.scroll,w+' vertical no scroll');
 await walkBed(p);await next(p,1200);await next(p,3200);if(await label(p)===UI.keep)await next(p);await state(p,w+' dug again',0);
 const q=await p.locator('.h-item.cur .pill').boundingBox();await p.touchscreen.tap(q.x+q.width/2,q.y+q.height/2);await wait(p,850);const opened=await caseState(p);check(opened.id===DATA.ROW[0],w+' tap after vertical');results.push({test:w+' tap after vertical',...opened});
}finally{errors.push(...c.errors);await c.ctx.close();}}
async function resize(){const c=await open(browser,1920,950),p=c.p;try{await ready(p);await move(p,'.h-item:last-child');await state(p,'resize later before',6);await p.setViewportSize({width:1440,height:900});await wait(p,700);await state(p,'resize later after',6);await p.keyboard.press('ArrowLeft');await wait(p,1100);await state(p,'resize later left',5);await p.keyboard.press('ArrowRight');await wait(p,1100);await state(p,'resize later right',6);
 await p.setViewportSize({width:1920,height:950});await fresh(p);await p.mouse.move(1100,735);await wait(p,550);results.push({test:'surface pointer before',...await rowState(p)});await p.setViewportSize({width:1440,height:900});await wait(p,700);const surface=await state(p,'surface pointer after',0);check(!surface.dug&&surface.scroll===0,'surface resize scroll');await next(p,3200);await state(p,'surface resize dig',0);await p.keyboard.press('ArrowRight');await wait(p,1100);await state(p,'surface resize first arrow',1);
}finally{errors.push(...c.errors);await c.ctx.close();}}
async function buried(){const c=await open(browser,2560,1300),p=c.p;try{
 const read=()=>p.locator('.is-buried').evaluate(e=>({opacity:Number(getComputedStyle(e.querySelector('.fit > *')).opacity),found:e.classList.contains('found'),dug:e.closest('.h-index').classList.contains('dug'),arrows:e.querySelectorAll('.pill svg').length,button:e.querySelector('.pill').textContent.trim(),disabled:e.querySelector('.pill').getAttribute('aria-disabled'),burst:e.querySelectorAll('.a-burst').length,lid:getComputedStyle(e.querySelector('.lid')).transform}));
 const landing=await read();results.push({test:'tall landing buried',...landing});check(landing.opacity===0&&!landing.found&&landing.arrows===0,'tall landing state');await shot(p,'7-2560x1300-landing');
 await click(p,'.go-next');let dugAt=null,foundAt=null,samples=[];const start=Date.now();
 while(Date.now()-start<3500){const r=await read(),now=Date.now()-start;if(r.dug&&dugAt===null)dugAt=now;if(r.found&&foundAt===null)foundAt=now;samples.push({at:now,...r});await wait(p,70);}
 results.push({test:'buried wave',dugAt,foundAt,delay:foundAt-dugAt,samples});check(samples.at(-1).opacity===1,'buried did not reveal');check(samples.some(s=>s.opacity>0&&s.opacity<1),'buried no fade sample');
 await walkBed(p);await next(p,1200);const surfaced=await read();results.push({test:'tall surface buried',...surfaced});check(surfaced.opacity===0&&!surfaced.found,'buried did not hide');
}finally{errors.push(...c.errors);await c.ctx.close();}}
async function maps(w,h){const c=await open(browser,w,h),p=c.p;try{const id=DATA.CASES.find(c=>c.layers.length).id;await fresh(p,'#'+id);for(let i=0;i<4;i++)await next(p,1400);const mark=await p.locator('.a-layer[data-stage="maps"] .app-illustrator').textContent();check(mark==='Ai',w+' Illustrator mark');await shot(p,`7-${w}x${h}-sample-maps`);results.push({test:w+' maps mark',mark,...await caseState(p)});}finally{errors.push(...c.errors);await c.ctx.close();}}
async function reduced(){const c=await open(browser,1440,900,7,{reducedMotion:'reduce'}),p=c.p;try{
 await next(p,30);await state(p,'reduced dig',0);
 for(let i=1;i<DATA.ROW.length;i++){await next(p,30);await state(p,'reduced next '+i,i);}
 const durations=await p.evaluate(()=>{const all=[...document.querySelectorAll('*')];return {transitionMax:Math.max(...all.flatMap(e=>getComputedStyle(e).transitionDuration.split(',').map(parseFloat))),animationMax:Math.max(...all.flatMap(e=>getComputedStyle(e).animationDuration.split(',').map(parseFloat)))};});
 check(durations.transitionMax===0&&durations.animationMax===0,'reduced durations');results.push({test:'reduced durations',...durations});
}finally{errors.push(...c.errors);await c.ctx.close();}}
const jobs=[...sizes.map(([w,h])=>()=>flow(w,h)),()=>pointKeys(1440,900),()=>pointKeys(1024,768),()=>touch(768,1024),()=>touch(412,730),...sizes.map(([w,h])=>()=>focus(w,h)),resize,buried,()=>maps(1920,950),()=>maps(412,730),reduced];const selected=process.env.JOBS?process.env.JOBS.split(',').map(Number):jobs.map((_,i)=>i);let at=0;
try{async function worker(){while(at<selected.length){const i=selected[at++];try{await jobs[i]();console.log('job '+i+' complete');write('track-input-partial.json',{records:results,errors,failures});}catch(e){errors.push(e.stack);}}}await Promise.allSettled(Array.from({length:4},()=>worker()));}finally{await browser.close();}
write(process.env.REPORT||'track-input.json',{records:results,errors,failures,jobs:selected});console.log(`${results.length} observations; ${errors.length} errors; ${failures.length} assertion failures`);if(errors.length||failures.length)process.exitCode=1;
