// Pause every turn animation through the 30 ms flat windows and either side of their hand-offs,
// 0.5 ms apart. --covers compares front opening/closing with back closing/opening.
import fs from 'node:fs';
import path from 'node:path';
import {chromium,open,next,wait,URL,query,DATA} from '/home/user/dangroove.github.io/design/case-studies/tools/drive.mjs';
const OUTD=process.argv[2], covers=process.argv.includes('--covers');fs.mkdirSync(OUTD,{recursive:true});
const browser=await chromium.launch(),log=[],errors=[];
try{
 for(const [w,h] of [[1416,900],[412,730]])for(const [id,stage] of [['spadina','flyer'],['hmc-report','report']]){
  const c=await open(browser,w,h,7);const p=c.p,s=`.a-case:not([hidden]) .a-row[data-stage="${stage}"] .w-flip`;
  await p.goto(URL+query(7)+'#'+id);await wait(p,450);for(let j=0;j<(DATA.CASES.find(c=>c.id===id).layers.findIndex(l=>l.id===stage)+1);j++)await next(p,1500);
  await p.waitForFunction(s=>[...document.querySelectorAll(s+' img')].every(im=>im.complete&&im.naturalWidth),s);
  await p.mouse.move(2,2);
  const n=DATA.CASES.find(c=>c.id===id).layers.find(l=>l.id===stage).pages.length;
  const turns=covers?[[0,1,'next'],[1,0,'prev'],[n-2,n-1,'next'],[n-1,n-2,'prev']]:[[0,1,'next'],[1,2,'next'],[2,1,'prev'],[1,0,'prev']];
  for(const [from,to,btn] of turns){
   const at=Number(await p.locator(s).getAttribute('data-page'));
   for(let j=at;j<from;j++){const b=await p.locator(s+' .w-next').boundingBox();if(w<720)await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);else await p.mouse.click(b.x+b.width/2,b.y+b.height/2);await wait(p,1050);}

   const r=await p.locator(s+' .w-'+btn).boundingBox();
   if(w<720)await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);else{await p.mouse.click(r.x+r.width/2,r.y+r.height/2);await p.mouse.move(2,2);}
   await p.waitForSelector(s+'.turning',{timeout:2500});
   const view=await p.evaluate(s=>{const root=document.querySelector(s);window.__an=document.getAnimations().filter(a=>a.effect&&a.effect.target&&root.contains(a.effect.target));window.__an.forEach(a=>a.pause());const v=root.querySelector('.w-flip-view').getBoundingClientRect();return {x:v.x,y:v.y,w:v.width,h:v.height,n:window.__an.length};},s);
   const clip={x:Math.max(0,view.x-60),y:Math.max(0,view.y-50),width:Math.min(w-Math.max(0,view.x-60),view.w+120),height:Math.min(h-Math.max(0,view.y-50),view.h+110)};
   for(const q of [0.5,2.5,5,7.5,10,12.5,15,17.5,20,22.5,25,27.5,30,870,872.5,875,877.5,880,882.5,885,887.5,890,892.5,895,897.5,899.5]){
    const T=q;
    for(const [k,dt] of [['a',-0.25],['b',0.25]]){
     await p.evaluate(t=>{window.__an.forEach(a=>{a.currentTime=t;});},T+dt);await p.waitForTimeout(80);
     await p.screenshot({path:path.join(OUTD,`${id}-${w}-${from}${to}-q${q}-${k}.png`),clip});
    }
    const pager=await p.locator(s+' .w-pager').boundingBox();
    log.push({id,w,turn:`${from}-${to}`,type:Math.min(from,to)===0?'front':'back',q,T:Math.round(T*100)/100,anims:view.n,clip,pager});
   }
   await p.evaluate(()=>window.__an.forEach(a=>a.play()));await wait(p,1300);
  }
  await c.ctx.close();errors.push(...c.errors);
 }
}finally{await browser.close();}
fs.writeFileSync(path.join(OUTD,'swap-log.json'),JSON.stringify(log,null,1));
fs.writeFileSync(path.join(OUTD,'swap-errors.json'),JSON.stringify({errors,browserClosed:true},null,2)+'\n');
console.log(log.length,'points;',errors.length,'errors');if(errors.length)process.exitCode=1;
