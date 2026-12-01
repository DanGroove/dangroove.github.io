import fs from 'node:fs';
import path from 'node:path';
import {chromium,open,next,click,wait,label,rowState,settleRow,shot,write,URL,query,DATA,UI,OUT,PHASE} from './drive.mjs';
const browser=await chromium.launch(),records=[],failures=[],errors=[],requests=[];
const check=(ok,why)=>{if(!ok)failures.push(why);};
async function details(p){return p.evaluate(()=>{
 const ix=document.querySelector('.h-index'),dig=ix.querySelector('.h-dig'),cam=ix.querySelector('.h-cam'),items=[...ix.querySelectorAll('.h-item')],cells=items.map(e=>e.querySelector('.t-cell')),cs=getComputedStyle(ix.querySelector('.h-items')),r=e=>{const q=e.getBoundingClientRect();return{x:q.x,y:q.y,width:q.width,height:q.height,right:q.right,bottom:q.bottom};},d=r(dig),cell=r(cells[0]),step=items[1].offsetLeft-items[0].offsetLeft;
 const full=items.map((e,i)=>({i,q:r(e)})).filter(({q})=>q.x>=d.x+parseFloat(cs.paddingLeft)-1&&q.right<=d.right-parseFloat(cs.paddingRight)+1).map(({i})=>i);
 const gl=parseFloat(cs.paddingLeft),gr=parseFloat(cs.paddingRight),matrix=new DOMMatrixReadOnly(getComputedStyle(cam).transform);
 const edges=[...ix.querySelectorAll('.h-edge')].map((e,i)=>({side:i?'right':'left',...r(e),opacity:Number(getComputedStyle(e).opacity),display:getComputedStyle(e).display,pointer:getComputedStyle(e).pointerEvents,on:e.classList.contains('on'),tab:e.tabIndex,hidden:e.getAttribute('aria-hidden'),disabled:e.disabled,duration:parseFloat(getComputedStyle(e).transitionDuration),centerX:r(e).x+r(e).width/2,centerY:r(e).y+r(e).height/2}));
 return {full,step,dig:d,pictureBand:cell.y+cell.height/2,gl,gr,edges,actual:-matrix.m41,drag:parseFloat(dig.style.getPropertyValue('--drag'))||0,pulling:ix.classList.contains('pulling'),dragging:cam.classList.contains('drag'),veil:cam.classList.contains('veil'),opacity:Number(getComputedStyle(cam).opacity),selection:getSelection().toString(),cursor:getComputedStyle(dig).cursor,tx:dig.style.getPropertyValue('--tx'),duration:parseFloat(getComputedStyle(cam).transitionDuration),earlier:items.filter(e=>e.classList.contains('left-out')).map(e=>({id:e.dataset.id,opacity:Number(getComputedStyle(e).opacity)})),history:history.length,href:location.href,hash:location.hash,fine:matchMedia('(hover:hover) and (pointer:fine)').matches};
 });}
async function state(p,test,expectedCamera,before){await settleRow(p);const s=await rowState(p),d=await details(p);records.push({test,...s,...d});
 if(s.dug){check(Math.abs(s.gap-48)<=1,test+' star');check(Math.abs(s.lineError)<=1,test+' line');check(Math.abs(s.heightError)<=1,test+' height');}
 check(Math.abs(d.actual-s.trackOffset)<1,test+' on stop');
 if(expectedCamera!==undefined)check(s.trackStop===expectedCamera,test+' camera expected '+expectedCamera+' got '+s.trackStop);
 if(s.track&&s.label!==UI.dig&&s.label!==UI.surface){check(s.currentWhole,test+' whole current');const following=DATA.CASES.find(c=>c.id===DATA.ROW[s.currentIndex+1]);const expected=UI.next+(following?(following.short||following.title):UI.bedrock);check(s.label===UI.keep||s.label===expected,test+' label '+s.label);}
 check(d.earlier.every(e=>e.opacity<.001),test+' faded earlier columns');check(!d.pulling&&!d.dragging&&!d.veil&&d.opacity===1,test+' resting state');
 if(before){const previous=before.currentIndex,expected=d.full.includes(previous)?previous:d.full.reduce((a,b)=>Math.abs(a-previous)<=Math.abs(b-previous)?a:b);check(s.currentIndex===expected,test+' swipe star policy');}
 return {...s,...d};}
async function ready(p,rm){await next(p,rm?150:3200);if(await label(p)===UI.keep)await next(p,rm?100:1150);await settleRow(p);}
async function fresh(p,rm){await p.goto('about:blank');await p.goto(URL+query(7));await wait(p,450);await ready(p,rm);}
async function run(name,w,h,options,fn){const c=await open(browser,w,h,7,options),start=records.length,oldFailures=failures.length;try{await fn(c.p);}catch(e){errors.push(name+' '+e.stack);}finally{errors.push(...c.errors);requests.push(...c.requests);await c.ctx.close();}write('mouse-'+name+'.json',{records:records.slice(start),failures:failures.slice(oldFailures),errors:c.errors});console.log(name+' complete');}
async function drags(dsf,rm){await run(`drags-${dsf}-${rm}`,1416,900,{deviceScaleFactor:dsf,reducedMotion:rm?'reduce':'no-preference'},async p=>{
 async function pull(test,dx,source='picture',expected=0,{reset=true,guard=false,halfShot=false}={}){
  if(reset)await fresh(p,rm);
  const target=source==='gap'?'.h-trail':`.h-item:nth-child(4) ${source==='picture'?'.t-cell':source==='title'?'h2':'.pill'}`,q=await p.locator(target).boundingBox();
  const x=source==='gap'?(dx>0?180:1130):q.x+q.width/2,y=source==='gap'?q.y+2:q.y+q.height/2;
  await p.mouse.move(x,y);await wait(p,550);const before=await state(p,`${dsf}/${rm} ${test} before`);
  await p.mouse.down();await p.mouse.move(x+Math.sign(dx)*8,y+1);await wait(p,50);const small=await details(p);check(!small.dragging,`${dsf}/${rm} ${test} 8 px not started`);
  const mid=dx/2;await p.mouse.move(x+mid,y+2,{steps:8});await wait(p,50);const halfway=await details(p);
  check(halfway.dragging,`${dsf}/${rm} ${test} drag start`);check(halfway.selection==='',`${dsf}/${rm} ${test} selected text`);
  if(halfShot)await shot(p,'7-1416x900-drag-halfway');
  await p.mouse.move(x+dx,y+2,{steps:8});await wait(p,40);const held=await details(p),heldRow=await rowState(p);
  const last=930,raw=before.trackOffset-dx,shown=raw<0?raw*.3:raw>last?last+(raw-last)*.3:raw;
  check(Math.abs(held.actual-shown)<=1,`${dsf}/${rm} ${test} follow`);check(heldRow.current===before.current,`${dsf}/${rm} ${test} pointing while pulling`);check(held.selection==='',`${dsf}/${rm} ${test} selection while held`);
  if(held.earlier.length)check(held.earlier.every(e=>e.opacity===1),`${dsf}/${rm} ${test} left incoming visible`);
  await p.mouse.up();await wait(p,30);const released=await details(p);check(!released.veil,`${dsf}/${rm} ${test} settle veil`);check(rm?released.duration===0:released.duration>=.42&&released.duration<=.95,`${dsf}/${rm} ${test} settle duration`);
  if(guard){const b=await p.locator('.h-item.cur .pill').boundingBox();await p.mouse.click(b.x+b.width/2,b.y+b.height/2);await wait(p,50);check(await p.evaluate(()=>location.hash)==='',`${dsf}/${rm} ${test} guarded click`);}
  await wait(p,rm?60:1050);const after=await state(p,`${dsf}/${rm} ${test} after`,expected,before);check(after.selection==='',`${dsf}/${rm} ${test} selection after`);check(after.hash===''&&after.history===before.history,`${dsf}/${rm} ${test} route changed`);
  records.push({test:`${dsf}/${rm} ${test} pull`,source,dx,small,halfway,held,released,before,after});return after;
 }
 await pull('350',-350,'picture',1,{guard:true,halfShot:dsf===1&&!rm});
 await wait(p,380);await click(p,'.h-item.cur .pill');await wait(p,850);check(await p.evaluate(()=>location.hash)!=='',`${dsf}/${rm} plain click opens`);records.push({test:`${dsf}/${rm} plain click`,hash:await p.evaluate(()=>location.hash)});await p.goBack();await wait(p,850);
 await pull('800',-800,'title',3);
 await pull('right end spring',100,'button',0);
 await pull('30',-30,'title',0);
 await pull('50',-50,'button',1);
 await pull('gap350',-350,'gap',1);
 await pull('800 back',800,'gap',0,{reset:false});
 // The threshold depends on both axes; a mostly vertical movement never starts a camera drag.
 await fresh(p,rm);await p.mouse.move(1130,194);await p.mouse.down();await p.mouse.move(1142,204);const diagonal=await details(p);check(!diagonal.dragging,'diagonal threshold '+dsf+'/'+rm);await p.mouse.move(1145,204);const started=await details(p);check(started.dragging,'diagonal starts '+dsf+'/'+rm);await p.mouse.up();await wait(p,rm?60:1100);await state(p,`${dsf}/${rm} diagonal after`,0);records.push({test:`${dsf}/${rm} diagonal`,diagonal,started});
 await fresh(p,rm);await p.mouse.move(1130,194);await p.mouse.down({button:'right'});await p.mouse.move(780,194,{steps:6});await p.mouse.up({button:'right'});await p.keyboard.press('Escape');await state(p,`${dsf}/${rm} right button ignored`,0);
 await fresh(p,rm);await p.mouse.move(1130,194);await p.mouse.down();await p.mouse.move(1135,10);await p.mouse.up();const target=await p.locator('.h-item:nth-child(4) h2').boundingBox();await p.mouse.move(target.x+target.width/2,target.y+target.height/2);await wait(p,600);const outside=await state(p,`${dsf}/${rm} release outside then point`,0);check(outside.currentIndex===3,`${dsf}/${rm} pending pointer cleared outside`);
 });}
async function wheels(rm){await run('wheels-'+rm,1416,900,{reducedMotion:rm?'reduce':'no-preference'},async p=>{
 async function setup(){await fresh(p,rm);const q=await p.locator('.h-item:first-child .t-cell').boundingBox();await p.mouse.move(q.x+q.width/2,q.y+q.height/2);await wait(p,550);}
 async function push(dx,dy,ms=1100){await p.mouse.wheel(dx,dy);await wait(p,ms);}
 await setup();let before=await state(p,`${rm} wheel single before`,0);await push(180,0);await state(p,`${rm} wheel single after`,1,before);
 await setup();before=await state(p,`${rm} coast before`,0);const coast=[];for(const power of[320,260,210,170,135,105,80,58,40,26,15,7,2]){await p.mouse.wheel(power,0);await wait(p,80);coast.push({power,at:await p.evaluate(()=>performance.now()),...await rowState(p)});}await wait(p,1100);await state(p,`${rm} coast after`,1,before);records.push({test:`${rm} coast events`,coast});
 await setup();before=await state(p,`${rm} steady before`,0);const steady=[];const start=Date.now();for(let i=0;i<20;i++){await p.mouse.wheel(80,0);await wait(p,60);steady.push({at:Date.now()-start,...await rowState(p)});}await wait(p,1100);await state(p,`${rm} steady after`,3);records.push({test:`${rm} steady events`,steady});
 await setup();before=await state(p,`${rm} shift before`,0);await p.keyboard.down('Shift');await push(0,140);await p.keyboard.up('Shift');await state(p,`${rm} shift after`,1,before);
 await setup();before=await state(p,`${rm} first end before`,0);await push(-200,0);let after=await state(p,`${rm} first end after`,0,before);check(before.history===after.history&&before.href===after.href,`${rm} first wheel history`);
 for(let i=0;i<3;i++)await push(200,0,1100);before=await state(p,`${rm} last end before`,3);await push(200,0);after=await state(p,`${rm} last end after`,3,before);check(before.history===after.history&&before.href===after.href,`${rm} last wheel history`);
 await fresh(p,rm);await p.mouse.move(700,200);await p.mouse.wheel(0,1000);await wait(p,900);const dug=await rowState(p);check(dug.scroll>0&&dug.dug,`${rm} plain wheel digs`);await p.mouse.wheel(0,-2000);await wait(p,900);const up=await state(p,`${rm} plain wheel up`,0);check(up.scroll===0&&!up.dug,`${rm} plain wheel surfaces`);records.push({test:`${rm} vertical wheel`,dug,up});
 await setup();before=await state(p,`${rm} ctrl before`,0);await p.keyboard.down('Control');await push(140,0,500);await p.keyboard.up('Control');after=await state(p,`${rm} ctrl ignored`,0);records.push({test:`${rm} ctrl`,before,after});
 });}
async function arrows(w,h,rm,touch=false){await run(`arrows-${w}x${h}-${rm}-${touch}`,w,h,{hasTouch:touch,isMobile:touch&&w<720,reducedMotion:rm?'reduce':'no-preference'},async p=>{
 function validate(s,stage){const allowed=s.fine&&s.track&&s.dug&&s.label!==UI.dig&&s.label!==UI.surface;
  for(const e of s.edges){const desired=allowed&&(e.side==='left'?s.trackStop>0:s.trackStop<Math.max(0,7-(w>=1280?4:w>=960?3:w>=720?2:1)));
   check(e.on===desired,`${w}/${rm} ${stage} ${e.side} class`);check(e.opacity===(desired?1:0)||e.display==='none',`${w}/${rm} ${stage} ${e.side} opacity`);check(e.tab===-1&&e.hidden==='true',`${w}/${rm} ${stage} arrow accessibility`);
   if(e.display!=='none'){const x=e.side==='left'?s.dig.x+Math.max(8,s.gl/2-23)+23:s.dig.right-Math.max(8,(s.gr+48)/2-23)-23;check(Math.abs(e.centerX-x)<1&&Math.abs(e.centerY-s.pictureBand)<1,`${w}/${rm} ${stage} arrow position`);check(e.width===46&&e.height===46,`${w}/${rm} ${stage} arrow size`);check(e.duration===(rm?0:.3),`${w}/${rm} ${stage} arrow fade`);}
  }
 }
 let s=await state(p,`${w}/${rm}/${touch} surface`);validate(s,'surface');
 await click(p,'.go-next');const fades=[];for(let i=0;i<24;i++){await wait(p,30);fades.push((await details(p)).edges.map(e=>e.opacity));}await wait(p,2300);s=await state(p,`${w}/${rm}/${touch} dug`);validate(s,'dug');if(s.track&&s.fine)check(rm?fades.every(es=>es.every(x=>x===0||x===1)):fades.some(es=>es.some(x=>x>0&&x<1)),`${w}/${rm} arrow fade sampling`);records.push({test:`${w}/${rm}/${touch} fade samples`,fades});
 if(s.track&&!touch&&[1416,1440,1366,1280,1024].includes(w)){
  // Visit every chest stop with the existing Next bar, including the Keep digging correction.
  for(let i=0;i<10;i++){s=await state(p,`${w}/${rm} next stop ${i}`);validate(s,'next '+i);if(s.label===UI.surface)break;await next(p,rm?60:1150);}
  await fresh(p,rm);s=await state(p,`${w}/${rm} arrow camera0`,0);if(w===1416&&!rm)await shot(p,'7-1416x900-camera-0');
  const max=7-(w>=1280?4:3);
  for(let i=1;i<=max;i++){const before=await rowState(p);await click(p,'.h-edge-right');await wait(p,rm?80:1100);s=await state(p,`${w}/${rm} arrow right ${i}`,i,before);validate(s,'right '+i);if(!rm&&w===1416&&(i===1||i===max))await shot(p,`7-1416x900-camera-${i===max?'last':i}`);if(!rm&&w===1024&&i===1)await shot(p,'7-1024x768-camera-1');}
  for(let i=max-1;i>=0;i--){const before=await rowState(p);await click(p,'.h-edge-left');await wait(p,rm?80:1100);s=await state(p,`${w}/${rm} arrow left ${i}`,i,before);validate(s,'left '+i);}
  await click(p,'.h-edge-right');await wait(p,40);await click(p,'.h-edge-right');await wait(p,rm?80:1150);s=await state(p,`${w}/${rm} two quick arrows`,2);validate(s,'quick2');
 }
 // The arrow must also be absent on bedrock and inside an opened case.
 for(let i=0;i<12&&await label(p)!==UI.surface;i++)await next(p,rm?80:1100);s=await state(p,`${w}/${rm}/${touch} bedrock`);validate(s,'bedrock');
 await p.goto(URL+query(7)+'#move');await wait(p,500);const caseEdges=await details(p);check(caseEdges.edges.every(e=>!e.on&&e.opacity===0||e.display==='none'),`${w}/${rm} case arrows`);records.push({test:`${w}/${rm}/${touch} case arrows`,...caseEdges});
 });}
const jobs=[...[false,true].flatMap(rm=>[1,1.25].map(dsf=>({name:`drag-${dsf}-${rm}`,fn:()=>drags(dsf,rm)}))),...[false,true].map(rm=>({name:'wheel-'+rm,fn:()=>wheels(rm)})),...[false,true].flatMap(rm=>[[1416,900],[1440,900],[1366,650],[1280,720],[1024,768],[1748,900],[1920,950],[2560,1300],[412,730,true],[390,844,true],[768,1024,true]].map(([w,h,touch=false])=>({name:`arrow-${w}-${rm}`,fn:()=>arrows(w,h,rm,touch)})))].filter(j=>!process.env.TEST_GROUPS||process.env.TEST_GROUPS.split(',').some(x=>j.name.startsWith(x)));
let at=0;
try{async function worker(){while(at<jobs.length){const j=jobs[at++];await j.fn();write('mouse-input-partial.json',{records,errors,failures,requests});}}
 const done=await Promise.allSettled(Array.from({length:Number(process.env.WORKERS||4)},()=>worker()));for(const r of done)if(r.status==='rejected')errors.push(r.reason.stack);
}finally{await browser.close();}
write(process.env.REPORT||'mouse-input.json',{records,errors,failures,requests});console.log(`${records.length} observations; ${errors.length} errors; ${failures.length} assertion failures`);if(errors.length||failures.length)process.exitCode=1;
