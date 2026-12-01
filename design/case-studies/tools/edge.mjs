import fs from 'node:fs';
import path from 'node:path';
import {chromium,open,wait,next,click,label,rowState,caseState,walkBed,write,URL,query,OUT,DATA,UI} from './drive.mjs';
const b=await chromium.launch(),records=[],errors=[],requests=[];
try{
 const c=await open(b,768,1024,6);const p=c.p;
 try{
 for(const row of ['unknown','unknown,'+DATA.ROW[0],DATA.ROW[0]+','+DATA.ROW[0]]){
 await p.goto('about:blank');await p.goto(URL+'?review&row='+row);await wait(p,350);records.push({test:'row query',row,ids:await p.locator('.h-item').evaluateAll(es=>es.map(e=>e.dataset.id))});}
 const repeated=DATA.ROW[0]+'-2';await p.goto(URL+'?review&row='+DATA.ROW[0]+','+DATA.ROW[0]+'#'+repeated);await wait(p,450);records.push({test:'repeat address',case:await caseState(p)});
 await p.goto('about:blank');await p.goto(URL+query(4));await wait(p,350);await next(p,2400);await p.keyboard.press('ArrowRight');await wait(p,1100);await p.keyboard.press('ArrowRight');await wait(p,1100);const before=await rowState(p);await click(p,`.h-item[data-id="${DATA.ROW.at(-1)}"] .pill`);await wait(p,900);await p.keyboard.press('Escape');await wait(p,600);records.push({test:'tablet last return',before,after:await rowState(p)});
 // Cold entry leaves the row at the surface.
 for(const id of [DATA.ROW.find(id=>DATA.CASES.find(c=>c.id===id).client==='hmc'),DATA.CASES.find(c=>c.layers.length).id]){await p.goto('about:blank');await p.goto(URL+query(4)+'#'+id);await wait(p,400);const state=await caseState(p);await p.keyboard.press('Escape');await wait(p,500);records.push({test:'cold',id,case:state,row:await rowState(p)});}
 // Viewer wrapper uses the review body in a frame with its own hash history.
 const body=fs.readFileSync(path.resolve(new globalThis.URL(URL).pathname,'../preview-body.html'),'utf8');
 const viewer=path.join(OUT,'viewer.html');
 const escaped=body.replace(/&/g,'&amp;').replace(/"/g,'&quot;');
 fs.writeFileSync(viewer,`<!doctype html><html><body style="margin:0"><iframe style="width:100vw;height:100vh;border:0" srcdoc="${escaped}"></iframe></body></html>`);
 await p.goto('file://'+viewer);await wait(p,450);const frame=p.frames()[1];
 let target=await frame.locator('.go-next').boundingBox();await p.mouse.click(target.x+target.width/2,target.y+target.height/2);await wait(p,2400);
 target=await frame.locator('.h-item .pill').first().boundingBox();await p.mouse.click(target.x+target.width/2,target.y+target.height/2);await wait(p,900);
 const frameHash=await frame.evaluate(()=>location.hash);await p.goBack();await wait(p,500);
 records.push({test:'viewer hash history',opened:frameHash,returned:await frame.evaluate(()=>location.hash),review:await frame.locator('.d').first().evaluate(e=>getComputedStyle(e).textDecorationLine)});
 // Same packed pictures, with unknown kind and an extra field, outside the repository.
 const packed=fs.readFileSync(new globalThis.URL(URL),'utf8');const fixture=path.join(OUT,'unknown-kind.html');fs.writeFileSync(fixture,packed.replace('"kind": "sketch"','"futureField": 123, "kind": "future"'));
 await p.goto('file://'+fixture+'?review#'+DATA.CASES.find(c=>c.layers.length).id);await wait(p,450);await walkBed(p);records.push({test:'unknown evidence',placeholders:await p.locator('.a-case .tocome').count(),state:await caseState(p)});
 }finally{errors.push(...c.errors);requests.push(...c.requests);await c.ctx.close();}
}finally{await b.close();}
write('edge.json',{records,errors});write('network-edge.json',requests);console.log(`${records.length} observations; ${errors.length} errors`);if(errors.length)process.exitCode=1;
