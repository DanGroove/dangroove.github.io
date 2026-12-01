import fs from 'node:fs';
import path from 'node:path';
import {chromium,open,wait,next,click,label,rowState,caseState,walkBed,write,URL,query,OUT,DATA,UI} from './drive.mjs';
const b=await chromium.launch(),records=[],errors=[],requests=[];
const record=value=>{records.push(value);console.log(value.test);write('edge-partial.json',{records,errors});};
try{
 const c=await open(b,768,1024,6);const p=c.p;p.setDefaultTimeout(8000);p.setDefaultNavigationTimeout(8000);
 try{
 for(const row of ['unknown','unknown,'+DATA.ROW[0],DATA.ROW[0]+','+DATA.ROW[0]]){
 await p.goto('about:blank');await p.goto(URL+'?review&row='+row);await wait(p,350);record({test:'row query',row,ids:await p.locator('.h-item').evaluateAll(es=>es.map(e=>e.dataset.id))});}
 const repeated=DATA.ROW[0]+'-2';await p.goto(URL+'?review&row='+DATA.ROW[0]+','+DATA.ROW[0]+'#'+repeated);await wait(p,450);record({test:'repeat address',case:await caseState(p)});
 await p.goto('about:blank');await p.goto(URL+query(7));await wait(p,350);await next(p,3200);for(let i=0;i<6;i++){const q=await p.locator(`.h-item[data-id="${DATA.ROW.at(-1)}"] .pill`).boundingBox();if(q.x+q.width<=768)break;await p.keyboard.press('ArrowRight');await wait(p,1100);}const before=await rowState(p);await click(p,`.h-item[data-id="${DATA.ROW.at(-1)}"] .pill`);await wait(p,900);await p.keyboard.press('Escape');await wait(p,600);record({test:'tablet last return',before,after:await rowState(p)});
 // Cold entry leaves the row at the surface.
 for(const id of ['hmc-website',DATA.CASES.find(c=>c.layers.length).id]){await p.goto('about:blank');await p.goto(URL+query(7)+'#'+id);await wait(p,400);const state=await caseState(p);await p.keyboard.press('Escape');await wait(p,500);record({test:'cold',id,case:state,row:await rowState(p)});}
 // Viewer wrapper uses the review body in a frame with its own hash history.
 const body=fs.readFileSync(path.resolve(new globalThis.URL(URL).pathname,'../preview-body.html'),'utf8');
 const viewer=path.join(OUT,'viewer.html');
 const escaped=body.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
 fs.writeFileSync(viewer,`<!doctype html><html><body style="margin:0"><iframe style="width:100vw;height:100vh;border:0" srcdoc="${escaped}"></iframe></body></html>`);
 console.log('viewer navigation');await p.goto('file://'+viewer);await wait(p,450);const frame=p.frames()[1];
 let target=await frame.locator('.go-next').boundingBox();await p.mouse.click(target.x+target.width/2,target.y+target.height/2);await wait(p,2400);
 target=await frame.locator('.h-item .pill').first().boundingBox();await p.mouse.click(target.x+target.width/2,target.y+target.height/2);await wait(p,900);
 console.log('viewer opened');const frameHash=await frame.evaluate(()=>location.hash);let frameBackWait='commit';await p.goBack({waitUntil:'commit',timeout:1500}).catch(e=>{if(e.name!=='TimeoutError')throw e;frameBackWait='main-frame wait timed out after iframe history changed';});await wait(p,500);
 record({test:'viewer hash history',navigationWait:frameBackWait,opened:frameHash,returned:await frame.evaluate(()=>location.hash),review:await frame.locator('.d').first().evaluate(e=>getComputedStyle(e).textDecorationLine)});
 // Same packed pictures, with unknown kind and an extra field, outside the repository.
 console.log('fixture navigation');const packed=fs.readFileSync(new globalThis.URL(URL),'utf8');const fixture=path.join(OUT,'unknown-kind.html');fs.writeFileSync(fixture,packed.replace('"kind": "sketch"','"futureField": 123, "kind": "future"'));
 await p.goto('file://'+fixture+'?review#'+DATA.CASES.find(c=>c.layers.length).id);await wait(p,450);await walkBed(p);record({test:'unknown evidence',placeholders:await p.locator('.a-case .tocome').count(),state:await caseState(p)});
 // Normal and review modes differ through the draft underline class.
 await p.goto(URL);await wait(p,400);const normal=await p.locator('.d').first().evaluate(e=>getComputedStyle(e).textDecorationLine);
 await p.goto(URL+'?review');await wait(p,400);record({test:'review modes',normal,review:await p.locator('.d').first().evaluate(e=>getComputedStyle(e).textDecorationLine)});
 for(const width of[1737,1738,1740]){await p.setViewportSize({width,height:950});await wait(p,450);record({test:'seven threshold',width,track:await p.locator('.h-index').evaluate(e=>e.classList.contains('track'))});}
 await p.goto(URL+'?review#make-the-move');await wait(p,400);record({test:'zero layer omissions',layers:await p.locator('.a-case .a-layer:not([data-always])').count(),toc:await p.locator('.a-case .a-toc').count(),replay:await p.locator('.a-case .a-tour').count(),took:await p.locator('.a-case .a-took').count(),facts:await p.locator('.a-case .a-facts > div').count(),finalItems:await p.locator('.a-case .a-cfinal [data-pic]').count()});
 }finally{errors.push(...c.errors);requests.push(...c.requests);await c.ctx.close();}
}finally{await b.close();}
write('edge.json',{records,errors});write('network-edge.json',requests);console.log(`${records.length} observations; ${errors.length} errors`);if(errors.length)process.exitCode=1;
