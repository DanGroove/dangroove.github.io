import {chromium,open,next,click,wait,label,rowState,caseState,walkBed,write,URL,query,DATA,UI,settleRow} from './drive.mjs';
const browser=await chromium.launch(),records=[],errors=[],requests=[],failures=[],ids=DATA.ROW.filter(id=>DATA.CASES.find(c=>c.id===id).open!==false);
const log=(test,state)=>records.push({test,...state}),check=(ok,msg)=>{if(!ok)failures.push(msg);};
async function fresh(p,hash=''){await p.goto('about:blank');await p.goto(URL+query(7)+hash);await wait(p,500);}
async function ready(p){await next(p,3200);if(await label(p)===UI.keep)await next(p);await settleRow(p);}
async function reveal(p,id){for(let i=0;i<12;i++){const q=await p.locator(`.h-item[data-id="${id}"]`).boundingBox(),w=p.viewportSize().width,pad=await p.locator('.h-items').evaluate(e=>parseFloat(getComputedStyle(e).paddingLeft));if(q.x>=pad-1&&q.x+q.width<=w-pad+1)return;await p.keyboard.press(q.x<pad?'ArrowLeft':'ArrowRight');await wait(p,1050);}throw Error('Could not reveal '+id);}
async function routes(w,h){const c=await open(browser,w,h),p=c.p;try{
 await ready(p);
 for(const id of ids){await reveal(p,id);for(const target of['.pill','.t-cell'])for(const method of['Back','All','Escape']){
  const before=await rowState(p);await click(p,`.h-item[data-id="${id}"] ${target}`);await wait(p,950);const opened=await caseState(p);check(opened.hash==='#'+id,w+' open '+id);
  if(method==='Back')await p.goBack();else if(method==='All')await click(p,'.a-case:not([hidden]) .a-back');else await p.keyboard.press('Escape');await wait(p,850);await settleRow(p);const after=await rowState(p);
  check(after.hash===''&&after.scroll===before.scroll&&after.current===id,w+' return '+id+' '+method);log(`${w} return ${id} ${target} ${method}`,{before,opened,after});
 }}
 await fresh(p);await ready(p);await click(p,'.h-item:first-child .pill');await wait(p,900);
 for(let i=0;i<ids.length;i++){
  await walkBed(p);const before=await caseState(p),button=await p.locator('.a-case:not([hidden]) .a-nextc').textContent();await click(p,'.a-case:not([hidden]) .a-nextc');await wait(p,850);const after=await caseState(p);check(after.id===ids[(i+1)%ids.length]&&after.scroll===0,w+' Next chest wrap '+i);log(w+' Next chest '+i,{before,button,after});
 }
 await p.goBack();await wait(p,850);log(w+' chain Back',{case:await caseState(p)});await p.goForward();await wait(p,850);log(w+' chain Forward',{case:await caseState(p)});
 await p.keyboard.press('Escape');await wait(p,850);log(w+' chain Escape',{row:await rowState(p)});
 for(const id of ['hmc-website','move']){
  await fresh(p,'#'+id);const before=await caseState(p),source=await p.locator('.a-case:not([hidden]) [data-cover]').boundingBox();await click(p,'.a-case:not([hidden]) .a-back');await wait(p,30);
  const flying=await p.locator(`.h-item[data-id="${id}"] .fit > img`).evaluate(e=>({transform:e.style.transform,rect:(()=>{const q=e.getBoundingClientRect();return{x:q.x,y:q.y,width:q.width,height:q.height};})()}));await wait(p,950);await settleRow(p);const after=await rowState(p),end=await p.locator(`.h-item[data-id="${id}"] .fit > img`).boundingBox();check(after.dug&&after.current===id&&after.scroll>0,w+' cold return '+id);check(flying.transform!=='',w+' cold fly '+id);log(w+' cold All '+id,{before,source,flying,end,after});
 }
 await fresh(p,'#unknown-address');await wait(p,500);const unknown=await rowState(p);check(unknown.hash===''&&!unknown.dug,w+' unknown');log(w+' unknown',{row:unknown});
 await fresh(p,'#spadina');await next(p,1700);await click(p,'.a-case:not([hidden]) [data-stage="web"] .w-tile');await wait(p,650);const grown=await p.locator('.zm.on').count();await p.keyboard.press('Escape');await wait(p,650);const closed={hash:await p.evaluate(()=>location.hash),grown:await p.locator('.zm.on').count()};check(grown===1&&closed.grown===0&&closed.hash==='#spadina',w+' first Escape');await p.keyboard.press('Escape');await wait(p,800);const after=await rowState(p);check(after.hash===''&&after.current==='spadina'&&after.dug,w+' second Escape');log(w+' Escape twice',{grown,closed,after});
 await fresh(p);await p.keyboard.press('Tab');await wait(p,1050);await p.keyboard.press('Enter');await wait(p,850);const key=await caseState(p);await p.keyboard.press('Escape');await wait(p,850);log(w+' keyboard open',{case:key,row:await rowState(p)});
}finally{errors.push(...c.errors);requests.push(...c.requests);await c.ctx.close();}}
async function fly(w,h){const c=await open(browser,w,h),p=c.p;try{await ready(p);const source=await p.locator('.h-item:first-child .fit > img').boundingBox();await click(p,'.h-item:first-child .pill');await wait(p,30);const frame=await p.locator('.a-case:not([hidden]) [data-fly]').evaluate(e=>({transform:e.style.transform,rect:(()=>{const q=e.getBoundingClientRect();return{x:q.x,y:q.y,width:q.width,height:q.height};})()}));await wait(p,950);const end=await p.locator('.a-case:not([hidden]) [data-cover]').boundingBox();log(w+' forward fly',{source,frame,end});}finally{errors.push(...c.errors);requests.push(...c.requests);await c.ctx.close();}}
try{const done=await Promise.allSettled([routes(1920,950),routes(1440,900),routes(412,730),fly(1920,950),fly(412,730)]);for(const r of done)if(r.status==='rejected')errors.push(r.reason.stack);}finally{await browser.close();}
write('history.json',{records,errors,failures});write('network-history.json',requests);console.log(`${records.length} observations; ${errors.length} errors; ${failures.length} failures`);if(errors.length||failures.length)process.exitCode=1;
