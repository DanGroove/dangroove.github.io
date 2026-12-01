import fs from 'node:fs';import path from 'node:path';
import {chromium,open,next,click,wait,label,rowState,settleRow,shot,write,swipe,URL,query,OUT,UI} from './drive.mjs';
const browser=await chromium.launch(),records=[],errors=[],failures=[],requests=[];fs.mkdirSync(path.join(OUT,'shots-2c'),{recursive:true});
const check=(b,s)=>{if(!b)failures.push(s);};
const geom=p=>p.evaluate(()=>{const ix=document.querySelector('.h-index'),r=e=>{const q=e.getBoundingClientRect();return{x:q.x,y:q.y,w:q.width,h:q.height,right:q.right,bottom:q.bottom};};return{thumb:r(ix.querySelector('.h-rail i')),rail:r(ix.querySelector('.h-rail-track')),cell:r(ix.querySelector('.h-item.cur .t-cell')),pill:r(ix.querySelector('.h-item.cur .pill')),target:parseFloat(ix.querySelector('.h-dig').style.getPropertyValue('--camx')),scroll:ix.scrollTop};});
async function ready(p,rm){await next(p,rm?100:3200);if(await label(p)===UI.keep)await next(p,rm?100:1350);await settleRow(p);}
async function capture(p,name,action,{strip=false}={}){
 const samples=p.evaluate(ms=>new Promise(resolve=>{const out=[],start=performance.now();function frame(){setTimeout(()=>{const ix=document.querySelector('.h-index'),cam=ix.querySelector('.h-cam'),rail=ix.querySelector('.h-rail-track'),thumb=rail.firstElementChild,items=[...ix.querySelectorAll('.h-item')],cs=getComputedStyle(ix.querySelector('.h-items')),room=ix.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),total=items.at(-1).offsetLeft+items.at(-1).offsetWidth-items[0].offsetLeft,stops=[0];for(let i=1;i<items.length&&total-stops.at(-1)>room+1;i++)stops.push(Math.round(items[i].offsetLeft-items[0].offsetLeft));const r=rail.getBoundingClientRect(),t=thumb.getBoundingClientRect(),offset=-new DOMMatrixReadOnly(getComputedStyle(cam).transform).m41,expected=(r.width-t.width)*Math.max(0,Math.min(1,offset/(stops.at(-1)||1))),bad=items.map(e=>({id:e.dataset.id,r:e.querySelector('.a-chest').getBoundingClientRect(),o:Number(getComputedStyle(e).opacity)})).filter(e=>e.r.right>0&&e.r.left<innerWidth&&e.o!==1);out.push({time:performance.now()-start,offset,thumb:t.x-r.x,error:t.x-r.x-expected,veil:cam.classList.contains('veil'),hidden:ix.hidden,opacity:Number(getComputedStyle(cam).opacity),bad:bad.map(e=>({id:e.id,opacity:e.o,left:e.r.left,right:e.r.right})),earlier:items.filter(e=>e.classList.contains('left-out')).map(e=>Number(getComputedStyle(e).opacity))});if(performance.now()-start<ms)requestAnimationFrame(frame);else resolve(out);},0);}requestAnimationFrame(frame);}),1900);
 await wait(p,60);const operation=action();const frames=[],frameTimes=[],frameStart=Date.now();if(strip){for(let i=0;i<7;i++){await wait(p,i?110:5);const file=path.join(OUT,'shots-2c',name+'-frame-'+i+'.png');await p.screenshot({path:file});frames.push(file);frameTimes.push(Date.now()-frameStart);}}
 await operation;const values=await samples;await wait(p,350);if(!await p.locator('.h-index').evaluate(e=>e.hidden))await settleRow(p);
 const relevant=values.filter(s=>!s.hidden&&!s.veil&&s.opacity>.999),max=Math.max(0,...relevant.map(s=>Math.abs(s.error))),bad=relevant.filter(s=>s.bad.length);
 check(max<=.5,name+' thumb gap '+max);check(!bad.length,name+' translucent visible chest '+bad.length);const after=await rowState(p);if(after.dug)check(Math.abs(after.gap-48)<=1&&Math.abs(after.lineError)<=1&&Math.abs(after.heightError)<=1,name+' star');
 records.push({name,frames,frameTimes,samples:values,maxError:max,badFrames:bad.length,after});write((process.env.REPORT||'scrollbar-frames.json').replace('.json','-partial.json'),{records,errors,failures,requests});console.log(name+': '+values.length+' frames; gap '+max.toFixed(3)+'; opacity misses '+bad.length);
}
async function run(w,h,touch,rm){const c=await open(browser,w,h,7,{hasTouch:touch,isMobile:touch&&w<720,reducedMotion:rm?'reduce':'no-preference'}),p=c.p;try{
 const reset=async()=>{await p.goto(URL+query(7));await wait(p,350);await ready(p,rm);await p.mouse.move(2,2);};await ready(p,rm);const prefix=w+'x'+h+'-'+(rm?'reduce':'normal');
 const names=['arrow','next','mouse','wheel','finger','thumb','back','track','key','tab','resize','return','veil'];
 for(const source of names){if(touch&&['arrow','mouse'].includes(source)||!touch&&source==='finger')continue;await reset();
 let action;
 const strip=!rm&&['arrow','next','mouse','wheel','finger','thumb','back'].includes(source);
 if(source==='arrow'){action=()=>click(p,'.h-edge-right');}
 if(source==='next'){for(let i=0;i<(w>=1280?3:w>=960?2:w>=720?1:0);i++)await next(p,rm?80:550);action=()=>click(p,'.go-next');}
 if(source==='mouse'){const g=await geom(p),x=Math.min(w-80,g.cell.x+g.cell.w/2),y=g.cell.y+g.cell.h/2;action=async()=>{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-350,y,{steps:15});await wait(p,70);await p.mouse.up();};}
 if(source==='wheel'){const g=await geom(p);await p.mouse.move(w/2,g.cell.y+20);action=()=>p.mouse.wheel(320,0);}
 if(source==='finger'){const g=await geom(p);action=()=>swipe(p,w-60,g.cell.y+g.cell.h/2,65,g.cell.y+g.cell.h/2);}
 if(source==='thumb'){const g=await geom(p),x=g.thumb.x+g.thumb.w/2,y=g.rail.y+3,dx=Math.min(250,g.rail.w-g.thumb.w);action=async()=>{if(touch){await swipe(p,x,y,x+dx,y);}else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y,{steps:18});await wait(p,80);await p.mouse.up();}};}
 if(source==='back'){const g=await geom(p);await p.mouse.click(g.rail.right-1,g.rail.y+3);await wait(p,rm?80:1350);const b=await geom(p);action=()=>p.mouse.click(b.rail.x+1,b.rail.y+3);}
 if(source==='track'){const g=await geom(p);action=()=>p.mouse.click(g.rail.right-1,g.rail.y+3);}
 if(source==='key'){for(let i=0;i<(w>=1280?3:w>=960?2:w>=720?1:0);i++){await p.keyboard.press('ArrowRight');await wait(p,rm?60:550);}action=()=>p.keyboard.press('ArrowRight');}
 if(source==='tab'){for(let i=0;i<30;i++){if(await p.evaluate(()=>document.activeElement.closest('.h-item')?.dataset.id==='lennietv'))break;await p.keyboard.press('Tab');await wait(p,rm?50:400);}action=()=>p.keyboard.press('Tab');}
 if(source==='resize'){action=()=>p.setViewportSize({width:w===1416?1024:390,height:h});}
 if(source==='return'){await click(p,'.h-item.cur .t-cell');await wait(p,900);action=()=>p.keyboard.press('Escape');}
 if(source==='veil'){action=async()=>{for(let i=0;i<10;i++){await p.keyboard.press('Tab');if(await p.evaluate(()=>document.activeElement.closest('.h-item')?.dataset.id==='oneburlington'))break;}};}
 await capture(p,prefix+'-'+source,action,{strip});if(source==='resize')await p.setViewportSize({width:w,height:h});
 }
 }catch(e){errors.push(w+'/'+rm+' '+e.stack);}finally{errors.push(...c.errors);requests.push(...c.requests);await c.ctx.close();}}
try{for(const rm of (process.env.MOTION?[process.env.MOTION==='reduce']:[false,true]))for(const[w,h,touch]of [[1416,900,false],[1024,768,false],[412,730,true]])if(!process.env.WINDOWS||process.env.WINDOWS.split(',').includes(w+'x'+h))await run(w,h,touch,rm);}finally{await browser.close();}
write(process.env.REPORT||'scrollbar-frames.json',{records,errors,failures,requests});console.log(`${records.length} moves; ${failures.length} failures; ${errors.length} errors`);if(failures.length||errors.length)process.exitCode=1;
