import fs from 'node:fs';
import path from 'node:path';
import {chromium,open,next,click,wait,OUT,URL,query} from './drive.mjs';
const browser=await chromium.launch(),records=[],failures=[],errors=[];
const check=(ok,message)=>{if(!ok)failures.push(message);};
try{
 const c=await open(browser,1416,900),p=c.p,s='.a-case:not([hidden]) .a-row[data-stage="flyer"] .w-flip';
 try{
  let release;const held=new Promise(resolve=>{release=resolve;});
  await p.route('**/spa-s2.webp',async route=>{await held;await route.continue();});
  await p.goto(URL+query(7)+'#spadina');await wait(p,400);await next(p,1500);await next(p,1500);
  await click(p,s+' .w-next');await wait(p,100);await click(p,s+' .w-next');await wait(p,250);
  const waiting=await p.locator(s).evaluate(el=>({page:el.dataset.page,turn:!!el.querySelector('.w-turn'),shown:el.querySelector('.w-pg.cur img').getAttribute('src')}));
  check(waiting.page==='1'&&!waiting.turn,'pending page keeps first spread');release();await wait(p,1100);
  const page=await p.locator(s).getAttribute('data-page');check(page==='2','pending turn press retained');records.push({test:'pending artwork',waiting,after:page});
  await click(p,s+' .w-prev');await wait(p,1000);await click(p,s+' .w-prev');await wait(p,1000);
  await click(p,s+' .w-next');await wait(p,100);const r=await p.locator(s+' .w-flip-view').boundingBox();await p.mouse.click(r.x+r.width/2,r.y+r.height/2);await wait(p,650);
  const grown=await p.locator(s).evaluate(el=>({open:el.classList.contains('zm-open'),turn:!!el.querySelector('.w-turn'),src:el.querySelector('.w-sheet.zm-on img')?.getAttribute('src')}));
  check(grown.open&&!grown.turn&&grown.src?.endsWith('spa-s1.webp'),'mid-turn press grows the whole first spread');records.push({test:'mid-turn press',grown});await p.keyboard.press('Escape');await wait(p,650);
  // One turn without screen recording: requestAnimationFrame intervals only.
  const sample=p.evaluate(s=>new Promise(resolve=>{const root=document.querySelector(s),a=[];let began=false;function frame(t){const on=!!root.querySelector('.w-turn');if(on){began=true;a.push(t);}if(began&&!on){resolve(a);return;}requestAnimationFrame(frame);}requestAnimationFrame(frame);}),s);
  await click(p,s+' .w-next');const times=await sample,intervals=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b);
  records.push({test:'frame times',frames:times.length,median:intervals[Math.floor(intervals.length/2)],p95:intervals[Math.ceil(intervals.length*.95)-1],max:Math.max(...intervals),over25:intervals.filter(x=>x>25).length});
 }finally{errors.push(...c.errors);await c.ctx.close();}
 const h=await open(browser,1416,900),p2=h.p,s2='.a-case:not([hidden]) .a-row[data-stage="report"] .w-flip';
 try{
  await p2.goto(URL+query(7)+'#hmc-report');await wait(p2,400);await next(p2,1500);await next(p2,1500);
  await p2.evaluate(s=>{const root=document.querySelector(s);window.replayTurns=[];new MutationObserver(es=>{for(const e of es)for(const n of e.addedNodes)if(n.nodeType===1&&n.matches('.w-turn')){const entry={start:performance.now(),end:null};window.replayTurns.push(entry);const tick=()=>{if(n.isConnected)requestAnimationFrame(tick);else entry.end=performance.now();};requestAnimationFrame(tick);}}).observe(root,{childList:true,subtree:true});},s2);
  await click(p2,'.a-case:not([hidden]) .a-tour');await p2.waitForFunction(()=>window.replayTurns.length===2&&window.replayTurns[1].end!==null,null,{timeout:7000});
  const turns=await p2.evaluate(()=>window.replayTurns);check(turns[1].start>=turns[0].end-20,'replay turns sequentially');check(await p2.locator(s2).getAttribute('data-page')==='2','replay second spread');records.push({test:'replay',turns});await click(p2,'.go-next');
 }finally{errors.push(...h.errors);await h.ctx.close();}
}catch(e){errors.push(e.stack);}finally{await browser.close();}
fs.writeFileSync(path.join(OUT,'2f-book-input.json'),JSON.stringify({records,failures,errors,browserClosed:true},null,2)+'\n');console.log(JSON.stringify({records,failures,errors}));if(failures.length||errors.length)process.exitCode=1;
