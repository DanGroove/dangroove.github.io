import fs from 'node:fs';
import path from 'node:path';
import {serve} from './serve.mjs';
import {ROOT} from './pack.mjs';
const local=process.env.MEDIA_HTTP==='1'?await serve(path.join(ROOT,'dist')):null;
if(local)process.env.BASE=local.base+'/case-studies.html';
const {chromium,open,next,click,wait,OUT,URL,query}=await import('./drive.mjs');
const browser=await chromium.launch(),records=[],failures=[],errors=[],requests=[];
const check=(ok,s)=>{if(!ok)failures.push(s);};
const videos=(p,sel)=>p.locator(sel).evaluateAll(es=>es.map(v=>({src:v.getAttribute('src'),time:v.currentTime,duration:Number.isFinite(v.duration)?v.duration:null,paused:v.paused,ended:v.ended,width:v.videoWidth,height:v.videoHeight,error:v.error?.code||0})));
let row,study;
try{
 row=await open(browser,1416,900);await next(row.p,3200);
 check(!row.requests.some(u=>u.endsWith('.mp4')),'row no clips before hover');
 const pit=await row.p.locator('.h-item[data-id="buildings"] .t-cell').boundingBox(),started=Date.now();await row.p.mouse.move(pit.x+pit.width/2,pit.y+pit.height/2);
 await row.p.waitForFunction(()=>[...document.querySelectorAll('.h-item[data-id="buildings"] video')].length===3&&[...document.querySelectorAll('.h-item[data-id="buildings"] video')].every(v=>v.currentTime>0&&!v.paused),null,{timeout:2000});
 const first=await videos(row.p,'.h-item[data-id="buildings"] video'),startMs=Date.now()-started;await wait(row.p,350);const moving=await videos(row.p,'.h-item[data-id="buildings"] video');
 check(first.length===3&&moving.every((v,i)=>v.time>first[i].time),'three scene phones advance');check(moving[2].src.endsWith('nbs-w7.mp4')&&Math.abs(moving[2].duration-18.2)<.15,'week 7 source and duration');records.push({test:'three phones',startMs,first,moving});
 await row.p.mouse.move(2,2);await wait(row.p,300);
 const spa=await row.p.locator('.h-item[data-id="spadina"] .t-cell').boundingBox();await row.p.mouse.move(spa.x+spa.width/2,spa.y+spa.height/2);
 await row.p.waitForFunction(()=>document.querySelector('.h-item[data-id="spadina"] video')?.currentTime>0,null,{timeout:2000});
 const phoneStart=await videos(row.p,'.h-item[data-id="spadina"] video');check(phoneStart[0].src.endsWith('spa-anim-full.mp4')&&Math.abs(phoneStart[0].duration-28)<.15,'scene whole animation');
 study=await open(browser,1416,900);await study.p.goto(URL+query(7)+'#spadina');await wait(study.p,500);for(let i=0;i<3;i++)await next(study.p,1600);
 check(!study.requests.some(u=>u.endsWith('.mp4')),'study no clips before press');
 const clip='.a-case:not([hidden]) .a-row[data-stage="anim"]';await click(study.p,clip+' .w-clip-play');await study.p.waitForFunction(s=>document.querySelector(s+' video')?.currentTime>0,clip,{timeout:2000});
 const caseStart=await videos(study.p,clip+' video');check(caseStart[0].src.endsWith('spa-anim-full.mp4')&&Math.abs(caseStart[0].duration-28)<.15,'case whole animation');
 const start=Date.now(),samples=[];
 while(Date.now()-start<29500){await wait(study.p,1000);samples.push({elapsed:Date.now()-start,phone:(await videos(row.p,'.h-item[data-id="spadina"] video'))[0],case:(await videos(study.p,clip+' video'))[0]});}
 check(samples.some(s=>s.case.time>26),'case plays beyond 26 seconds');check(samples.at(-1).case.ended,'case reaches full end');check(samples.some(s=>s.phone.time>20),'phone plays beyond 20 seconds');check(samples.every(s=>!s.phone.paused&&!s.phone.error&&!s.case.error),'clip playback no media errors');
 records.push({test:'full animation',phoneStart,caseStart,samples});
}catch(e){errors.push(e.stack);}finally{for(const c of [row,study])if(c){errors.push(...c.errors);requests.push(...c.requests);await c.ctx.close();}await browser.close();if(local)await local.close();}
fs.writeFileSync(path.join(OUT,local?'2f-media-http.json':'2f-media.json'),JSON.stringify({records,failures,errors,requests,browserClosed:true,serverClosed:!!local},null,2)+'\n');
console.log(JSON.stringify({records:records.length,failures,errors}));if(failures.length||errors.length)process.exitCode=1;
