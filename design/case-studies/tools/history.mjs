import {chromium,open,next,click,wait,label,rowState,caseState,walkBed,write,URL,query,DATA,UI} from './drive.mjs';
const browser=await chromium.launch(),records=[],errors=[],requests=[],sample=DATA.CASES.find(c=>c.layers.length);
const log=(test,state)=>records.push({test,...state});
async function reveal(p,index){const s=await rowState(p);if(!s.track)return;const q=await p.locator(`.h-item:nth-child(${index+1}) .pill`).boundingBox();if(q.x>=0&&q.x+q.width<=p.viewportSize().width)return;for(let j=0;j<index;j++){await p.keyboard.press('ArrowRight');await wait(p,1050);}}
async function rowReady(p){await next(p,2400);if(await label(p)===UI.keep)await next(p);}
async function routes(w,h){const c=await open(browser,w,h);const p=c.p;
try{
 for(let i=0;i<DATA.ROW.length;i++)for(const target of['.pill','.t-cell'])for(const method of['Back','All','Escape']){
 await p.goto('about:blank');await p.goto(URL+query(4));await wait(p,350);await rowReady(p);await reveal(p,i);const before=await rowState(p);const sel=`.h-item[data-id="${DATA.ROW[i]}"] ${target}`;
 if(target==='.t-cell'){const q=await p.locator(sel).boundingBox();await p.mouse.click(q.x+q.width/2,q.y+q.height/2);}else await click(p,sel);
 await wait(p,850);log(`${w} open ${i} ${target} ${method}`,{before,case:await caseState(p)});
 if(method==='Back')await p.goBack();else if(method==='All')await click(p,'.a-case:not([hidden]) .a-back');else await p.keyboard.press('Escape');await wait(p,500);log(`${w} return ${i} ${target} ${method}`,{before,after:await rowState(p)});
 }
 await p.goto('about:blank');await p.goto(URL+query(4));await wait(p,350);await rowReady(p);const before=await rowState(p);await click(p,`.h-item[data-id="${DATA.ROW[0]}"] .pill`);await wait(p,850);log(w+' chain first',{before,case:await caseState(p)});
 for(let i=0;i<DATA.ROW.length;i++){await walkBed(p);log(w+' chain bed '+i,{state:await caseState(p),button:await p.locator('.a-case:not([hidden]) .a-nextc').textContent()});await click(p,'.a-case:not([hidden]) .a-nextc');await wait(p,500);log(w+' chain next '+i,i<DATA.ROW.length-1?{case:await caseState(p)}:{row:await rowState(p)});}
 await p.goBack();await wait(p,500);log(w+' chain Back',{case:await caseState(p)});await p.goForward();await wait(p,500);log(w+' chain Forward',{row:await rowState(p)});
 // Non-row sample must preserve row state, including its current chest.
 await p.goto('about:blank');await p.goto(URL+query(4));await wait(p,350);await rowReady(p);await p.keyboard.press('ArrowRight');await wait(p,1050);const saved=await rowState(p);
 await p.goto(URL+query(4)+'#'+sample.id);await wait(p,500);await walkBed(p);log(w+' non-row bed',{saved,case:await caseState(p),button:await p.locator('.a-case:not([hidden]) .a-nextc').textContent()});await click(p,'.a-case:not([hidden]) .a-nextc');await wait(p,500);log(w+' non-row return',{saved,row:await rowState(p)});
 // Direct addresses in fresh documents.
 for(const id of['hmc',sample.id]){await p.goto('about:blank');await p.goto(URL+query(4)+'#'+id);await wait(p,500);log(w+' cold '+id,{case:await caseState(p)});await p.keyboard.press('Escape');await wait(p,500);log(w+' cold return '+id,{row:await rowState(p)});}
 await p.goto('about:blank');await p.goto(URL+query(5));await wait(p,350);await rowReady(p);await click(p,`.h-item[data-id="${sample.id}"] .pill`);await wait(p,900);log(w+' five sample',{case:await caseState(p)});await p.goBack();await wait(p,500);log(w+' five sample Back',{row:await rowState(p)});
 // A row opened at the surface must remain at the surface on return.
 await p.goto('about:blank');await p.goto(URL+query(4));await wait(p,350);await p.keyboard.press('Tab');await wait(p,1100);await p.keyboard.press('Enter');await wait(p,500);await p.keyboard.press('Escape');await wait(p,500);log(w+' keyboard open and return',{row:await rowState(p)});
}finally{errors.push(...c.errors);requests.push(...c.requests);await c.ctx.close();}}
async function fly(w,h){const c=await open(browser,w,h);const p=c.p;try{await rowReady(p);const id=DATA.ROW[0],source=await p.locator(`.h-item[data-id="${id}"] .fit > img`).boundingBox();await click(p,`.h-item[data-id="${id}"] .pill`);await wait(p,40);const start=await p.locator('.a-case:not([hidden]) [data-pic]').first().boundingBox();const transform=await p.locator('.a-case:not([hidden]) [data-pic]').first().evaluate(e=>e.style.transform);await wait(p,900);const end=await p.locator('.a-case:not([hidden]) [data-pic]').first().boundingBox();log(w+' cover fly',{id,source,start,transform,end});}finally{errors.push(...c.errors);requests.push(...c.requests);await c.ctx.close();}}
try{const results=await Promise.allSettled([routes(1920,950),routes(412,730),fly(1920,950),fly(412,730)]);for(const r of results)if(r.status==='rejected')errors.push(r.reason.stack);}catch(e){errors.push(e.stack);}finally{await browser.close();}
write('history.json',{records,errors});write('network-history.json',requests);console.log(`${records.length} observations; ${errors.length} browser or runner errors`);if(errors.length)process.exitCode=1;
