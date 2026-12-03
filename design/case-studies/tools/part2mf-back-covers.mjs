import{stable,step as next}from'./part2mf-lib.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {chromium,open,wait,DATA,OUT,URL,query} from './drive.mjs';
const folder=path.join(OUT,'shots-2g');fs.mkdirSync(folder,{recursive:true});
const browser=await chromium.launch(),records=[],failures=[],errors=[];
const check=(ok,m)=>{if(!ok)failures.push(m);};
try{
 for(const [w,h] of [[1416,900],[412,730]])for(const [id,stage] of [['spadina','flyer'],['hmc-report','report']]){
  const c=await open(browser,w,h,7,{hasTouch:w<720,isMobile:w<720}),p=c.p,s=`.a-case:not([hidden]) .a-row[data-stage="${stage}"] .w-flip`,L=DATA.CASES.find(c=>c.id===id).layers.find(l=>l.id===stage),n=L.pages.length;
  try{
   await p.goto(URL+query(7)+'#'+id);await stable(p);
   for(let j=0;j<=DATA.CASES.find(c=>c.id===id).layers.findIndex(l=>l.id===stage)+(await p.locator('.a-case:not([hidden])').getAttribute('data-surface-stop')?1:0);j++)await next(p,1500);
   await p.waitForFunction(s=>[...document.querySelectorAll(s+' .w-pg img[src]')].every(im=>im.complete&&im.naturalWidth>0),s);
   const front=await p.locator(s+' .w-pg.cur img').boundingBox();
   const press=async button=>{const r=await p.locator(s+' .w-'+button).boundingBox();if(w<720)await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);else{await p.mouse.click(r.x+r.width/2,r.y+r.height/2);await p.mouse.move(2,2);}};
   for(let j=0;j<n-2;j++){await press('next');await p.waitForFunction(({s,k})=>{const r=document.querySelector(s);return Number(r.dataset.page)===k&&!r.classList.contains('turning');},{s,k:j+1});await stable(p);}
   for(const [button,from,to] of [['next',n-2,n-1],['prev',n-1,n-2]]){
    const name=`back-${id}-${w}-${from}-${to}`,cdp=await c.ctx.newCDPSession(p),frames=[];
    const clip=await p.locator(s+' .w-flip-view').evaluate(el=>{const r=el.getBoundingClientRect();return{x:r.x-16,y:r.y-20,width:r.width+32,height:r.height+75};});
    await p.evaluate(s=>{const root=document.querySelector(s);window.backAudit=[];if(window.backWatching)return;window.backWatching=true;const tick=()=>{const t=root.querySelector('.w-turn');if(t){const imgs=[...t.querySelectorAll('img')];window.backAudit.push({time:performance.now(),blank:imgs.filter(i=>!i.complete||!i.naturalWidth).length,slices:t.querySelectorAll('.w-turn-strip').length});}requestAnimationFrame(tick);};requestAnimationFrame(tick);},s);
    cdp.on('Page.screencastFrame',e=>{frames.push({time:e.metadata.timestamp*1000,data:e.data});cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{});});
    await cdp.send('Page.startScreencast',{format:'jpeg',quality:94,maxWidth:w,maxHeight:h,everyNthFrame:1});await wait(p,100);
    const start=Date.now();await press(button);await p.waitForSelector(s+'.turning');await stable(p);await cdp.send('Page.stopScreencast');await cdp.detach();
    const audit=await p.evaluate(()=>window.backAudit),back=await p.locator(s+' .w-pg.cur img').boundingBox(),caption=await p.locator(s+' .w-cap-visible').textContent();
    check(!audit.some(f=>f.blank),name+' loaded faces');check(audit.every(f=>f.slices===12),name+' chained strips');check(await p.locator(s).getAttribute('data-page')===String(to),name+' page');
    const centreError=to===n-1?Math.abs(back.x+back.width/2-front.x-front.width/2):null;
    if(centreError!==null)check(centreError<=.5,name+' centred back');
    const shots=[];for(const time of [0,120,240,360,480,600,720,840,960,1100]){const f=frames.reduce((a,b)=>Math.abs(b.time-start-time)<Math.abs(a.time-start-time)?b:a),file=name+'-'+time+'.jpg';fs.writeFileSync(path.join(folder,file),Buffer.from(f.data,'base64'));shots.push({file,time,actual:f.time-start});}
    records.push({id,w,h,from,to,front,back,centreError,caption,blank:audit.reduce((a,f)=>a+f.blank,0),frames:audit.length,clip,shots});
   }
  }finally{errors.push(...c.errors);await c.ctx.close();}
 }
}catch(e){errors.push(e.stack);}finally{await browser.close();}
fs.writeFileSync(path.join(OUT,'2g-back-covers.json'),JSON.stringify({records,failures,errors,browserClosed:true},null,2)+'\n');console.log(JSON.stringify({turns:records.length,blanks:records.reduce((a,r)=>a+r.blank,0),centreErrors:records.filter(r=>r.centreError!==null).map(r=>r.centreError),failures,errors}));if(failures.length||errors.length)process.exitCode=1;
