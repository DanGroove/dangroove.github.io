import fs from 'node:fs';
import path from 'node:path';
import {chromium,open,next,click,wait,label,rowState,settleRow,shot,write,URL,query,UI,OUT} from './drive.mjs';
const browser=await chromium.launch(),records=[],failures=[],errors=[],requests=[];
fs.mkdirSync(path.join(OUT,'shots-2c'),{recursive:true});
const check=(ok,why)=>{if(!ok)failures.push(why);};
export async function barState(p){return p.evaluate(()=>{
 const ix=document.querySelector('.h-index'),dig=ix.querySelector('.h-dig'),cam=ix.querySelector('.h-cam'),rail=ix.querySelector('.h-rail'),thumb=rail.querySelector('i'),track=rail.firstElementChild,items=[...ix.querySelectorAll('.h-item')],r=e=>{const q=e.getBoundingClientRect();return{x:q.x,y:q.y,width:q.width,height:q.height,right:q.right,bottom:q.bottom};},cs=getComputedStyle(ix.querySelector('.h-items')),gl=parseFloat(cs.paddingLeft),gr=parseFloat(cs.paddingRight),d=r(dig),q=r(rail),t=r(track),th=r(thumb),cell=r(items[0].querySelector('.t-cell')),words=r(items[0].querySelector('.lede')),total=items.at(-1).offsetLeft+items.at(-1).offsetWidth-items[0].offsetLeft,room=d.width-gl-gr,step=items[1].offsetLeft-items[0].offsetLeft,stops=[0];
 for(let i=1;i<items.length&&total-stops.at(-1)>room+1;i++)stops.push(Math.round(items[i].offsetLeft-items[0].offsetLeft));
 const offset=-new DOMMatrixReadOnly(getComputedStyle(cam).transform).m41,last=stops.at(-1),expectedWidth=Math.max(32,t.width*room/total),expectedLeft=(t.width-th.width)*Math.max(0,Math.min(1,offset/(last||1)));
 return {rail:q,trackBox:t,thumb:th,cell,words,gl,gr,room,total,stops,step,last,offset,widthError:th.width-expectedWidth,leftError:th.x-t.x-expectedLeft,above:t.y-cell.bottom,below:words.y-t.bottom,on:rail.classList.contains('on'),opacity:Number(getComputedStyle(rail).opacity),hidden:rail.getAttribute('aria-hidden'),tab:rail.tabIndex,cursor:getComputedStyle(thumb).cursor,selection:getSelection().toString(),history:history.length,hash:location.hash,camOpacity:Number(getComputedStyle(cam).opacity),pulling:ix.classList.contains('pulling'),columns:items.map(e=>({id:e.dataset.id,opacity:Number(getComputedStyle(e).opacity),hidden:e.classList.contains('left-out'),item:r(e),chest:r(e.querySelector('.a-chest'))}))};
 });}
async function state(p,test){await settleRow(p);await wait(p,350);const s={test,...await rowState(p),...await barState(p)};records.push(s);check(Math.abs(s.widthError)<=.5,test+' width '+s.widthError);check(Math.abs(s.leftError)<=.5,test+' left '+s.leftError);if(s.dug&&s.label!==UI.surface){check(Math.abs(s.gap-48)<=1&&Math.abs(s.lineError)<=1&&Math.abs(s.heightError)<=1,test+' star');check(s.currentWhole,test+' whole current');}check(!s.hash,test+' route');check(!s.selection,test+' selection');return s;}
async function ready(p,rm){await next(p,rm?100:3200);if(await label(p)===UI.keep)await next(p,rm?100:1300);await settleRow(p);}
async function run(name,w,h,options,fn){const c=await open(browser,w,h,7,options);try{await fn(c.p);}catch(e){errors.push(name+' '+e.stack);}finally{errors.push(...c.errors);requests.push(...c.requests);await c.ctx.close();}write((process.env.REPORT||'scrollbar-input.json').replace('.json','-partial.json'),{records,failures,errors});console.log(name+' complete');}
const opts=(rm,touch=false,dsf=1)=>({reducedMotion:rm?'reduce':'no-preference',hasTouch:touch,isMobile:touch&&false,deviceScaleFactor:dsf});
async function geometry(w,h,touch,dsf,rm){await run(`geometry-${w}-${h}-${touch}-${dsf}-${rm}`,w,h,{...opts(rm,touch,dsf),isMobile:touch&&w<720},async p=>{
 let s=await state(p,`geometry ${w}x${h} ${touch}/${dsf}/${rm} surface`);check(!s.on&&s.opacity===0,s.test+' hidden');
 for(let i=0;i<13;i++){await next(p,i===0?(rm?120:3200):(rm?120:1350));s=await state(p,`geometry ${w}x${h} ${touch}/${dsf}/${rm} ${i}`);const show=s.track&&s.dug&&s.label!==UI.surface;check(s.on===show&&s.opacity===(show?1:0),s.test+' visibility');check(s.hidden==='true'&&s.tab===-1,s.test+' a11y');if(show){check(Math.abs(s.rail.x-s.gl)<=.5&&Math.abs(s.rail.right-(w-s.gr))<=.5,s.test+' box');check(Math.abs(s.above-s.below)<=.5,s.test+' centered');check(s.above>=3&&s.below>=3,s.test+' clearance');}
 if(!rm&&dsf===1&&((w===1416&&!touch)||(w===1024)||(w===412))&&show&&[0,1,s.stops.length-1].includes(s.trackStop))await shot(p,`7-${w}x${h}-camera-${s.trackStop}`);
 if(s.label===UI.surface)break;
 }
 await p.goto(URL+query(7)+'#move');await wait(p,450);const b=await barState(p);check(!b.on&&b.opacity===0,`geometry ${w}/${rm} case hidden`);records.push({test:`case hidden ${w}/${touch}/${rm}`,on:b.on,opacity:b.opacity});
 });}
async function setCamera(p,k,rm){for(let i=0;i<10;i++){const s=await rowState(p);if(s.trackStop===k)break;const b=await barState(p),x=s.trackStop<k?b.trackBox.right-1:b.trackBox.x+1;await p.mouse.click(x,b.trackBox.y+3);await wait(p,rm?80:1350);}await settleRow(p);}
async function drags(w,h,touch,dsf,rm){await run(`drag-${w}-${touch}-${dsf}-${rm}`,w,h,{...opts(rm,touch,dsf),isMobile:touch&&w<720},async p=>{
 await ready(p,rm);const press=(x,y)=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y);const initial=await barState(p),starts=[0,Math.floor((initial.stops.length-1)/2),initial.stops.length-1],cdp=touch?await p.context().newCDPSession(p):null;
 const send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
 for(const k of starts)for(const distance of [30,100,250,600])for(const direction of [-1,1]){
  await setCamera(p,k,rm);const before=await barState(p),rs=await rowState(p),x=before.thumb.x+before.thumb.width/2,y=before.trackBox.y+3,dx=direction*distance;
  // A CDP touch can extend beyond the viewport, as a captured pointer can. Mouse input uses the same real coordinates.
  if(touch){await send('touchStart',x,y);for(let j=1;j<=6;j++){await send('touchMove',x+dx*j/6,y);await wait(p,12);}}
  else{await p.mouse.move(x,y);check((await barState(p)).cursor==='grab','thumb grab cursor');await p.mouse.down();await p.mouse.move(x+dx,y,{steps:8});}
  await wait(p,40);const held=await barState(p);check(held.pulling,'thumb pulling');check(held.cursor==='grabbing','thumb grabbing cursor');const target=initial.last*Math.max(0,Math.min(1,(before.thumb.x-before.trackBox.x+dx)/(before.trackBox.width-before.thumb.width)));check(Math.abs(held.offset-target)<=.5,'thumb scale follow');
  if(!rm&&!touch&&dsf===1&&k===0&&distance===250&&direction===1)await shot(p,'7-1416x900-thumb-halfway');
  if(touch)await send('touchEnd');else await p.mouse.up();await wait(p,rm?80:1350);const after=await state(p,`drag ${w}/${touch}/${dsf}/${rm} k${k} ${dx}`),nearest=initial.stops.reduce((a,b,i)=>Math.abs(b-target)<Math.abs(initial.stops[a]-target)?i:a,0);
  check(after.trackStop===nearest,after.test+' nearest '+nearest+' got '+after.trackStop);check(after.history===before.history,after.test+' history');
  const whole=after.columns.map((c,i)=>({i,...c.item})).filter(c=>c.x>=after.gl-1&&c.right<=w-after.gr+1).map(c=>c.i),expected=whole.includes(rs.currentIndex)?rs.currentIndex:whole.reduce((a,b)=>Math.abs(a-rs.currentIndex)<=Math.abs(b-rs.currentIndex)?a:b);check(after.currentIndex===expected,after.test+' swipe star policy');
  const full=after.columns.map((c,i)=>({i,left:c.chest.x-30,right:c.chest.x-30+before.step}));records.push({test:after.test+' held',before:rs,dx,target,nearest,held,after:after.trackStop,full});
 }
 if(cdp)await cdp.detach();
 await setCamera(p,0,rm);const b=await barState(p);if(!rm&&!touch&&dsf===1){await p.mouse.move(b.thumb.x+b.thumb.width/2,b.trackBox.y+3);await shot(p,'7-1416x900-thumb-hover');}
 const h0=b.history;await press(b.trackBox.right-1,b.trackBox.y+3);await wait(p,30);await press(b.trackBox.right-1,b.trackBox.y+3);await wait(p,rm?100:1350);let s=await state(p,`press ${w}/${touch}/${dsf}/${rm} quick2`);check(s.trackStop===Math.min(2,initial.stops.length-1),s.test+' two steps');
 await press(b.trackBox.x+1,b.trackBox.y+3);await wait(p,rm?100:1350);s=await state(p,`press ${w}/${touch}/${dsf}/${rm} back`);check(s.trackStop===1,s.test+' one back');check(s.history===h0,s.test+' history');
 // At the extremes a press on the endpoint is a thumb press/release and cannot navigate.
 for(const k of [0,initial.stops.length-1]){await setCamera(p,k,rm);const c=await barState(p);await press(k?c.trackBox.right-1:c.trackBox.x+1,c.trackBox.y+3);await wait(p,rm?80:1350);s=await state(p,`press ${w}/${touch}/${dsf}/${rm} end ${k}`);check(s.trackStop===k&&s.history===h0,s.test+' end');}
 });}
async function long(delay,rm){await run(`long-${delay}-${rm}`,1440,900,opts(rm),async p=>{
 await p.goto(URL+query(7)+'#hmc-website');await wait(p,450);await click(p,'.go-next');
 await p.waitForFunction(()=>document.querySelector('.a-case:not([hidden]) .a-row[data-stage="pages"]')?.classList.contains('on'));
 await wait(p,delay);const read=()=>p.evaluate(()=>{const root=document.querySelector('.a-case:not([hidden]) .w-long'),im=root.querySelector('.w-long-img.on');return {y:-new DOMMatrixReadOnly(getComputedStyle(im).transform).m42,label:root.querySelector('.w-long-go').textContent.trim(),height:root.querySelector('.w-long-view').clientHeight};});
 const before=await read();await click(p,'.a-case:not([hidden]) .w-long-go');await wait(p,400);const started=await read();await click(p,'.a-case:not([hidden]) .w-long-go');await wait(p,100);const stopped=await read();await wait(p,450);const still=await read();
 check(started.y>before.y+5,`long ${delay}/${rm} first press rolls`);if(!rm)check(still.y===stopped.y,`long ${delay} second stops`);else check(stopped.y>started.y,`long RM next screen`);records.push({test:`long ${delay}/${rm}`,before,started,stopped,still});
 });}
const sizes=[[1416,900,false,1],[1416,900,false,1.25],[1440,900],[1440,780],[1366,650],[1280,720],[1024,768],[1000,850],[768,1024],[768,1024,true],[412,730,true],[390,844,true],[360,640,true],[1748,900],[1920,950]];
const jobs=[...[false,true].flatMap(rm=>sizes.map(([w,h,touch=false,dsf=1])=>({group:'geometry',fn:()=>geometry(w,h,touch,dsf,rm)}))),...[false,true].flatMap(rm=>[[1416,900,false,1],[1416,900,false,1.25],[412,730,true,1],[768,1024,true,1]].map(([w,h,t,dsf])=>({group:'drag',fn:()=>drags(w,h,t,dsf,rm)}))),...[false,true].flatMap(rm=>[1000,2000].map(delay=>({group:'long',fn:()=>long(delay,rm)})))].filter(j=>!process.env.TEST_GROUPS||process.env.TEST_GROUPS.split(',').includes(j.group)).filter((j,i)=>!process.env.JOBS||process.env.JOBS.split(',').map(Number).includes(i));
let at=0;try{async function worker(){while(at<jobs.length)await jobs[at++].fn();}const done=await Promise.allSettled(Array.from({length:Number(process.env.WORKERS||3)},()=>worker()));for(const r of done)if(r.status==='rejected')errors.push(r.reason.stack);}finally{await browser.close();}
write(process.env.REPORT||'scrollbar-input.json',{records,failures,errors,requests});console.log(`${records.length} observations; ${failures.length} failures; ${errors.length} errors`);if(failures.length||errors.length)process.exitCode=1;
