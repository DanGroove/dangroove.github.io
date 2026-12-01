import path from 'node:path';
import {ROOT} from './pack.mjs';
import {chromium,DATA,OUT,write} from './drive.mjs';
import {serve} from './serve.mjs';
const ranged=await serve(path.join(ROOT,'dist')),whole=await serve(path.join(ROOT,'dist'),0,true),browser=await chromium.launch(),records=[],errors=[],failures=[],requests=[],responses=[],cleanup=[];
const check=(ok,m)=>{if(!ok)failures.push(m);},jobs=[ranged,whole].flatMap(server=>[[1920,950],[412,730]].flatMap(([w,h])=>[false,true].map(rm=>({server,w,h,rm,noRange:server===whole}))));let at=0;
async function click(p,s,touch){const r=await p.locator(s).boundingBox();if(touch)await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);else await p.mouse.click(r.x+r.width/2,r.y+r.height/2);}
try{async function worker(){while(at<jobs.length){const{server,w,h,rm,noRange}=jobs[at++],name=`${w}x${h}-${rm?'reduce':'normal'}-${noRange?'whole':'range'}`,ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<720,isMobile:w<720,reducedMotion:rm?'reduce':'no-preference'}),p=await ctx.newPage();let walking=true;
 p.on('pageerror',e=>errors.push(name+' '+e.message));p.on('console',m=>{if(m.type()==='error')errors.push(name+' '+m.text());});p.on('request',r=>{requests.push({name,url:r.url()});if(!r.url().startsWith(server.base+'/')&&!/^(data:|blob:)/.test(r.url()))failures.push('Outside '+r.url());});p.on('requestfailed',r=>(walking?errors:cleanup).push(name+' '+r.url()+' '+r.failure()?.errorText));p.on('response',r=>{if(r.url().endsWith('.mp4'))responses.push({name,url:r.url(),status:r.status(),range:r.headers()['content-range']||'',acceptRanges:r.headers()['accept-ranges']||''});if(r.status()>=400)errors.push(name+' HTTP '+r.status()+' '+r.url());});
 try{for(const c of DATA.CASES){if(!c.layers.some(l=>l.kind==='clip'))continue;
 await p.goto(server.base+'/case-studies.html?review#'+c.id);await p.waitForTimeout(600);
 const idle=await p.locator('.a-case:not([hidden]) video').evaluateAll(es=>es.map(v=>({preload:v.preload,src:v.getAttribute('src')})));check(idle.every(v=>v.preload==='none'&&!v.src),name+' lazy '+c.id);records.push({test:name+' lazy '+c.id,idle});
 let step=0;
 for(let i=0;i<c.layers.length;i++){const layer=c.layers[i];if(layer.kind!=='clip')continue;while(step<i+1){await click(p,'.go-next',w<720);await p.waitForTimeout(rm?80:1250);step++;}
 for(let j=0;j<layer.clips.length;j++){
 const prefix=`.a-case:not([hidden]) [data-stage="${layer.id}"] .w-clip:nth-child(${j+1})`,frame=prefix+' .w-clip-frame';await click(p,frame,w<720);
 await p.waitForFunction(sel=>{const f=document.querySelector(sel),v=f.querySelector('video');return f.dataset.s==='play'&&v.currentTime>.15&&v.readyState>=2;},prefix,{timeout:15000});
 const read=()=>p.locator(prefix).evaluate(f=>{const v=f.querySelector('video');return {state:f.dataset.s,time:v.currentTime,paused:v.paused,muted:v.muted,ready:v.readyState,error:v.error?.code||0,preload:v.preload,source:v.getAttribute('src'),grown:!!document.querySelector('.zm.on'),playing:[...document.querySelectorAll('video')].filter(v=>!v.paused).length};});
 const played=await read();check(played.playing===1&&!played.error,name+' play '+layer.clips[j].src);check(layer.clips[j].sound||played.muted,name+' silent '+layer.clips[j].src);
 await p.waitForTimeout(350);const later=await read();check(later.time>played.time,name+' advances '+layer.clips[j].src);
 await click(p,frame,w<720);await p.waitForTimeout(100);const paused=await read();check(paused.paused,name+' pauses '+layer.clips[j].src);
 if(played.grown){await p.keyboard.press('Escape');await p.waitForTimeout(rm?20:600);}
 records.push({test:name+' clip '+layer.clips[j].src,played,later,paused});
 }
 }
 }
 }catch(e){errors.push(name+' '+e.stack);}finally{walking=false;await ctx.close();}
 console.log(name+' done');write('clips-partial.json',{records,errors,failures,requests,responses,cleanup});
 }}const done=await Promise.allSettled(Array.from({length:3},()=>worker()));for(const r of done)if(r.status==='rejected')errors.push(r.reason.stack);
}finally{await browser.close();await ranged.close();await whole.close();}
write('clips.json',{records,errors,failures,requests,responses,cleanup});console.log(`${records.length} observations; ${errors.length} errors; ${failures.length} failures; ${cleanup.length} cleanup cancellations`);if(errors.length||failures.length)process.exitCode=1;
