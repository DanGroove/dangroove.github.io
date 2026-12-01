import fs from 'node:fs';
import path from 'node:path';
import {chromium,open,next,click,wait,OUT,URL,query} from './drive.mjs';
const folder=path.join(OUT,'shots-2f/handover');fs.mkdirSync(folder,{recursive:true});
const browser=await chromium.launch(),records=[],errors=[];
try{
 for(const[width,height,touch]of [[1416,900,false],[412,730,true]])for(const[id,stage]of [['spadina','flyer'],['hmc-report','report']]){
  const c=await open(browser,width,height,7,{hasTouch:touch,isMobile:touch}),p=c.p,s=`.a-case:not([hidden]) .a-row[data-stage="${stage}"] .w-flip`;
  try{
   await p.goto(URL+query(7)+'#'+id);await wait(p,450);for(let j=0;j<(id==='spadina'?2:1);j++)await next(p,1500);
   await p.waitForFunction(s=>[...document.querySelectorAll(s+' img')].every(im=>im.complete&&im.naturalWidth),s);
   await p.evaluate(s=>{const root=document.querySelector(s);window.handover=[];new MutationObserver(es=>{for(const e of es){for(const n of e.addedNodes)if(n.nodeType===1&&n.matches('.w-turn'))window.handover.push({event:'add',epoch:Date.now()});for(const n of e.removedNodes)if(n.nodeType===1&&n.matches('.w-turn'))window.handover.push({event:'remove',epoch:Date.now()});}}).observe(root,{childList:true,subtree:true});},s);
   for(const[from,to,button]of [[0,1,'next'],[1,2,'next'],[2,1,'prev'],[1,0,'prev']]){
    const name=`${id}-${width}-${from}-${to}`,cdp=await c.ctx.newCDPSession(p),frames=[];
    const geometry=await p.locator(s).evaluate(el=>{
     const rect=e=>e.getBoundingClientRect().toJSON(),cap=el.querySelector('.w-cap'),range=document.createRange();range.selectNodeContents(cap);const a=range.getBoundingClientRect(),b=cap.getBoundingClientRect();
     return {view:rect(el.querySelector('.w-flip-view')),pager:rect(el.querySelector('.w-pager')),masks:[...el.querySelectorAll('.w-pager button,.w-dots i')].map(rect).filter(r=>r.width),captionBox:b.toJSON(),captionInk:{x:Math.max(a.left,b.left),y:a.top,right:Math.min(a.right,b.right),bottom:a.bottom}};
    });
    await p.screenshot({path:path.join(folder,name+'-before.png')});
    cdp.on('Page.screencastFrame',e=>{frames.push({epoch:e.metadata.timestamp*1000,data:e.data});cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{});});
    await cdp.send('Page.startScreencast',{format:'png',maxWidth:width,maxHeight:height,everyNthFrame:1});await wait(p,100);
    const r=await p.locator(s+' .w-'+button).boundingBox();if(touch)await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);else await p.mouse.click(r.x+r.width/2,r.y+r.height/2);
    await wait(p,1100);await p.mouse.move(2,2);await wait(p,120);
    await p.screenshot({path:path.join(folder,name+'-after.png')});
    await wait(p,60);await cdp.send('Page.stopScreencast');await cdp.detach();
    const events=await p.evaluate(()=>window.handover),add=events.at(-2),remove=events.at(-1),inside=frames.filter(f=>f.epoch>=add.epoch&&f.epoch<remove.epoch);
    if(add?.event!=='add'||remove?.event!=='remove'||!inside.length)throw Error('Missing handover frames '+name);
    const before=frames.filter(f=>f.epoch<add.epoch).at(-1),after=frames.find(f=>f.epoch>=remove.epoch);
    if(!before||!after)throw Error('Missing adjacent resting frames '+name);
    for(const[k,f]of [['before-stream',before],['first',inside[0]],['last',inside.at(-1)],['after-stream',after]])fs.writeFileSync(path.join(folder,name+'-'+k+'.png'),Buffer.from(f.data,'base64'));
    records.push({name,width,height,touch,id,from,to,...geometry,firstMs:inside[0].epoch-add.epoch,lastMs:inside.at(-1).epoch-add.epoch,duration:remove.epoch-add.epoch,frames:inside.length});
   }
  }finally{errors.push(...c.errors);await c.ctx.close();}
 }
}catch(e){errors.push(e.stack);}finally{await browser.close();}
fs.writeFileSync(path.join(OUT,'2f-handover.json'),JSON.stringify({records,errors,browserClosed:true},null,2)+'\n');console.log(JSON.stringify({turns:records.length,errors}));if(errors.length)process.exitCode=1;
