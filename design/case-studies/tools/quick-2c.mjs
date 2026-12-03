// The short part 2c check: two row windows, one line strip and one arrival-hint press.
import fs from 'node:fs';
import path from 'node:path';
import {chromium,open,next,click,wait,label,rowState,settleRow,swipe,OUT,URL,query,UI,write} from './drive.mjs';
const browser=await chromium.launch(),records=[],frames=[],failures=[],errors=[],requests=[];
const folder=path.join(OUT,'shots-2c');fs.mkdirSync(folder,{recursive:true});
const check=(ok,message)=>{if(!ok)failures.push(message);};
const read=p=>p.evaluate(()=>{
 const ix=document.querySelector('.h-index'),dig=ix.querySelector('.h-dig'),cam=ix.querySelector('.h-cam'),rail=document.querySelector('.h-rail'),track=rail.firstElementChild,thumb=track.firstElementChild,items=[...ix.querySelectorAll('.h-item')],cs=getComputedStyle(ix.querySelector('.h-items'));
 const r=e=>{const q=e.getBoundingClientRect();return{x:q.x,y:q.y,w:q.width,h:q.height,right:q.right,bottom:q.bottom};};
 const room=dig.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),total=items.at(-1).offsetLeft+items.at(-1).offsetWidth-items[0].offsetLeft,stops=[0];
 for(let i=1;i<items.length&&total-stops.at(-1)>room+1;i++)stops.push(Math.round(items[i].offsetLeft-items[0].offsetLeft));
 const box=r(track),t=r(thumb),cell=r(items[0].querySelector('.t-cell')),words=r(items[0].querySelector('.lede')),offset=-new DOMMatrixReadOnly(getComputedStyle(cam).transform).m41;
 return{box,thumb:t,room,total,stops,offset,widthError:t.w-Math.max(32,box.w*room/total),placeError:t.x-box.x-(box.w-t.w)*Math.max(0,Math.min(1,offset/stops.at(-1))),above:box.y-cell.bottom,below:words.y-box.bottom,on:rail.classList.contains('on'),opacity:Number(getComputedStyle(rail).opacity),cursor:getComputedStyle(thumb).cursor,hidden:rail.getAttribute('aria-hidden'),tab:rail.tabIndex,selected:getSelection().toString(),hash:location.hash,history:history.length,badColumns:items.map(e=>({id:e.dataset.id,rect:r(e.querySelector('.a-chest')),opacity:Number(getComputedStyle(e).opacity)})).filter(e=>e.rect.right>0&&e.rect.x<innerWidth&&e.opacity!==1),chestTop:Math.min(...items.map(e=>r(e.querySelector('.a-chest')).y))};
});
async function state(p,test){await settleRow(p);const s={test,...await rowState(p),bar:await read(p)};records.push(s);check(Math.abs(s.bar.widthError)<=.5,test+' thumb width');check(Math.abs(s.bar.placeError)<=.5,test+' thumb place');if(s.dug){check(Math.abs(s.gap-48)<=1&&Math.abs(s.lineError)<=1&&Math.abs(s.heightError)<=1,test+' star');}check(!s.bar.selected&&!s.hash,test+' selection/address');return s;}
async function sample(p,name,action,strip=false){
 const promise=p.evaluate(ms=>new Promise(resolve=>{const a=[],start=performance.now();function frame(){setTimeout(()=>{const ix=document.querySelector('.h-index'),cam=ix.querySelector('.h-cam'),items=[...ix.querySelectorAll('.h-item')],rail=document.querySelector('.h-rail-track'),t=rail.firstElementChild.getBoundingClientRect(),r=rail.getBoundingClientRect(),cs=getComputedStyle(ix.querySelector('.h-items')),room=ix.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight),total=items.at(-1).offsetLeft+items.at(-1).offsetWidth-items[0].offsetLeft,stops=[0];for(let i=1;i<items.length&&total-stops.at(-1)>room+1;i++)stops.push(Math.round(items[i].offsetLeft-items[0].offsetLeft));const offset=-new DOMMatrixReadOnly(getComputedStyle(cam).transform).m41;const bad=items.map(e=>({id:e.dataset.id,q:e.querySelector('.a-chest').getBoundingClientRect(),o:Number(getComputedStyle(e).opacity)})).filter(e=>e.q.right>0&&e.q.left<innerWidth&&e.o!==1).map(e=>({id:e.id,opacity:e.o,left:e.q.left,right:e.q.right}));a.push({time:performance.now()-start,offset,error:t.left-r.left-(r.width-t.width)*Math.max(0,Math.min(1,offset/stops.at(-1))),bad,earlier:items.filter(e=>e.classList.contains('left-out')).map(e=>Number(getComputedStyle(e).opacity))});if(performance.now()-start<ms)requestAnimationFrame(frame);else resolve(a);},0);}requestAnimationFrame(frame);}),1600);
 await wait(p,30);const started=Date.now(),operation=action(),pictures=[];
 if(strip)for(const t of [0,140,300,460,560,700,900]){await wait(p,Math.max(0,t-(Date.now()-started)));const filename='quick-1416-edge-frame-'+pictures.length+'.png';await p.screenshot({path:path.join(folder,filename)});pictures.push({file:filename,time:Date.now()-started});}
 await operation;const samples=await promise;await settleRow(p);const maxError=Math.max(...samples.map(s=>Math.abs(s.error))),bad=samples.filter(s=>s.bad.length);check(maxError<=.5,name+' frame thumb place '+maxError);check(!bad.length,name+' chest opacity');frames.push({name,samples,maxError,badFrames:bad.length,pictures});return samples;
}
try{
 for(const [w,h,touch]of [[1416,900,false],[412,730,true]]){
  const c=await open(browser,w,h,7,{hasTouch:touch,isMobile:touch});const p=c.p;
  try{
   const before=await read(p);check(!before.on&&before.opacity===0,w+' surface hidden');await next(p,3200);if(await label(p)===UI.keep)await next(p,1300);await state(p,w+' dug');
   await p.screenshot({path:path.join(folder,`quick-${w}x${h}-stop-0.png`)});
   for(const dx of [100,-100]){const b=await read(p),x=b.thumb.x+b.thumb.w/2,y=b.box.y+3,target=b.stops.at(-1)*Math.max(0,Math.min(1,(b.thumb.x-b.box.x+dx)/(b.box.w-b.thumb.w))),expected=b.stops.reduce((a,v,i)=>Math.abs(v-target)<Math.abs(b.stops[a]-target)?i:a,0);
    await sample(p,`${w} thumb ${dx}`,async()=>{if(touch)await swipe(p,x,y,x+dx,y);else{await p.mouse.move(x,y);check((await read(p)).cursor==='grab','mouse thumb grab');await p.mouse.down();await p.mouse.move(x+dx,y,{steps:12});check((await read(p)).cursor==='grabbing','mouse thumb grabbing');await p.mouse.up();}});
    const s=await state(p,`${w} thumb ${dx} settled`);check(s.trackStop===expected,w+' nearest stop '+expected);check(s.bar.history===before.history,w+' unchanged history');
   }
   let b=await read(p);const press=async(x,y)=>touch?p.touchscreen.tap(x,y):p.mouse.click(x,y);
   await sample(p,w+' track press',()=>press(b.box.right-2,b.box.y+3));let s=await state(p,w+' track press settled');check(s.trackStop===1,w+' one-stop track press');
   await p.screenshot({path:path.join(folder,`quick-${w}x${h}-stop-1.png`)});
   b=await read(p);await press(b.box.x+2,b.box.y+3);await wait(p,1350);await settleRow(p);
   const currentBeforeNext=touch?0:3;
   for(let i=0;i<8&&(await rowState(p)).currentIndex<currentBeforeNext;i++){await p.keyboard.press('ArrowRight');await wait(p,550);}
   await sample(p,w+' Next',()=>click(p,'.go-next'));s=await state(p,w+' Next settled');check(s.trackStop===1,w+' Next moved camera');
   if(!touch){await sample(p,w+' edge arrow',()=>click(p,'.h-edge-right'),true);s=await state(p,w+' edge settled');check(s.trackStop===2,w+' edge moved one stop');b=await read(p);await p.mouse.move(b.thumb.x+b.thumb.w/2,b.box.y+3);await p.screenshot({path:path.join(folder,'quick-1416x900-thumb-hover.png')});}
  }catch(e){errors.push(w+' '+e.stack);}finally{errors.push(...c.errors);requests.push(...c.requests);await c.ctx.close();}
 }
 const c=await open(browser,1440,900),p=c.p;try{
  await p.goto(URL+query(7)+'#hmc-website');await wait(p,400);if(await p.locator('.a-case:not([hidden])').getAttribute('data-surface-stop'))await next(p,1200);await click(p,'.go-next');await p.waitForFunction(()=>document.querySelector('.a-case:not([hidden]) .a-row[data-stage="pages"]')?.classList.contains('on'));await wait(p,1000);
  const get=()=>p.evaluate(()=>{const e=document.querySelector('.a-case:not([hidden]) .w-long');return{y:-new DOMMatrixReadOnly(getComputedStyle(e.querySelector('.w-long-img.on')).transform).m42,label:e.querySelector('.w-long-go').textContent.trim()};});
  const before=await get();await click(p,'.a-case:not([hidden]) .w-long-go');await wait(p,400);const rolling=await get();await click(p,'.a-case:not([hidden]) .w-long-go');await wait(p,100);const stopped=await get();await wait(p,400);const still=await get();check(rolling.y>before.y+5,'long page first press rolls');check(stopped.y===still.y,'long page second press stops');records.push({test:'long page press 1 s after arrival',before,rolling,stopped,still});
 }catch(e){errors.push(e.stack);}finally{errors.push(...c.errors);requests.push(...c.requests);await c.ctx.close();}
}finally{await browser.close();}
write('quick.json',{records,frames,failures,errors,requests,browserClosed:true});console.log(`${records.length} observations; ${frames.reduce((n,r)=>n+r.samples.length,0)} frames; ${failures.length} flags; ${errors.length} errors`);if(failures.length||errors.length)process.exitCode=1;
