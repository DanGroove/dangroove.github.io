import {chromium,open,next,click,wait,label,rowState,caseState,walkBed,write,URL,query,DATA,UI} from './drive.mjs';
const browser=await chromium.launch(),records=[],errors=[],requests=[];
const sample=DATA.CASES.find(c=>c.layers.length),openIds=DATA.ROW.filter(id=>DATA.CASES.find(c=>c.id===id).opens!==false);
const log=(test,state)=>records.push({test,...state});
async function fresh(p,n=7,hash=''){await p.goto('about:blank');await p.goto(URL+query(n)+hash);await wait(p,400);}
async function reveal(p,id){for(let i=0;i<12;i++){const q=await p.locator(`.h-item[data-id="${id}"] .pill`).boundingBox(),w=p.viewportSize().width;if(q.x>=4&&q.x+q.width<=w-4)return;await p.keyboard.press(q.x<4?'ArrowLeft':'ArrowRight');await wait(p,1050);}throw Error('Could not reveal '+id);}
async function rowReady(p){await next(p,3200);if(await label(p)===UI.keep)await next(p);}
async function routes(w,h){const c=await open(browser,w,h),p=c.p;
try{
 await rowReady(p);
 for(const id of openIds){await reveal(p,id);for(const target of['.pill','.t-cell'])for(const method of['Back','All','Escape']){
 const before=await rowState(p);await click(p,`.h-item[data-id="${id}"] ${target}`);await wait(p,850);
 log(`${w} open ${id} ${target} ${method}`,{before,case:await caseState(p)});
 if(method==='Back')await p.goBack();else if(method==='All')await click(p,'.a-case:not([hidden]) .a-back');else await p.keyboard.press('Escape');
 await wait(p,600);log(`${w} return ${id} ${target} ${method}`,{before,after:await rowState(p)});
 }}
 await fresh(p);await rowReady(p);const before=await rowState(p);await click(p,`.h-item[data-id="${openIds[0]}"] .pill`);await wait(p,850);log(w+' chain first',{before,case:await caseState(p)});
 for(let i=0;i<openIds.length;i++){await walkBed(p);log(w+' chain bed '+i,{state:await caseState(p),button:await p.locator('.a-case:not([hidden]) .a-nextc').textContent()});await click(p,'.a-case:not([hidden]) .a-nextc');await wait(p,600);log(w+' chain next '+i,i<openIds.length-1?{case:await caseState(p)}:{row:await rowState(p)});}
 await p.goBack();await wait(p,600);log(w+' chain Back',{case:await caseState(p)});await p.goForward();await wait(p,600);log(w+' chain Forward',{row:await rowState(p)});
 await fresh(p);await rowReady(p);await p.keyboard.press('ArrowRight');await wait(p,1050);const saved=await rowState(p);
 await p.goto(URL+query(7)+'#'+sample.id);await wait(p,500);await walkBed(p);log(w+' non-row bed',{saved,case:await caseState(p),button:await p.locator('.a-case:not([hidden]) .a-nextc').textContent()});await click(p,'.a-case:not([hidden]) .a-nextc');await wait(p,600);log(w+' non-row return',{saved,row:await rowState(p)});
 for(const id of['hmc-website',sample.id]){await fresh(p,7,'#'+id);log(w+' cold '+id,{case:await caseState(p)});await p.keyboard.press('Escape');await wait(p,600);log(w+' cold return '+id,{row:await rowState(p)});}
 const buried=DATA.CASES.find(c=>c.opens===false);await fresh(p,7,'#'+buried.id);log(w+' cold buried',{row:await rowState(p),cases:await p.locator('.a-case').count()});
 await fresh(p,5);await rowReady(p);await click(p,`.h-item[data-id="${sample.id}"] .pill`);await wait(p,900);log(w+' five sample',{case:await caseState(p)});await p.goBack();await wait(p,600);log(w+' five sample Back',{row:await rowState(p)});
 await fresh(p);await p.keyboard.press('Tab');await wait(p,1100);await p.keyboard.press('Enter');await wait(p,600);await p.keyboard.press('Escape');await wait(p,600);log(w+' keyboard open and return',{row:await rowState(p)});
}finally{errors.push(...c.errors);requests.push(...c.requests);await c.ctx.close();}}
async function fly(w,h){const c=await open(browser,w,h),p=c.p;try{await rowReady(p);const id=openIds[0],source=await p.locator(`.h-item[data-id="${id}"] .fit > img`).boundingBox();await click(p,`.h-item[data-id="${id}"] .pill`);await wait(p,40);const start=await p.locator('.a-case:not([hidden]) [data-pic]').first().boundingBox(),transform=await p.locator('.a-case:not([hidden]) [data-pic]').first().evaluate(e=>e.style.transform);await wait(p,900);const end=await p.locator('.a-case:not([hidden]) [data-pic]').first().boundingBox();log(w+' cover fly',{id,source,start,transform,end});}finally{errors.push(...c.errors);requests.push(...c.requests);await c.ctx.close();}}
try{const done=await Promise.allSettled([routes(1920,950),routes(1440,900),routes(412,730),fly(1920,950),fly(412,730)]);for(const r of done)if(r.status==='rejected')errors.push(r.reason.stack);}finally{await browser.close();}
write('history.json',{records,errors});write('network-history.json',requests);console.log(`${records.length} observations; ${errors.length} browser or runner errors`);if(errors.length)process.exitCode=1;
