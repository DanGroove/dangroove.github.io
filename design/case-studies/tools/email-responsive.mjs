// Resize the selected long email, using its real rail and the browser's viewport controls.
import fs from 'node:fs';
import path from 'node:path';
import {chromium,open,next,wait,DATA,OUT,URL,query} from './drive.mjs';
const browser=await chromium.launch(),records=[],failures=[],errors=[],requests=[];
const check=(ok,message)=>{if(!ok)failures.push(message);},root='.a-case:not([hidden]) [data-stage="email"] .w-long';
const read=p=>p.locator(root).evaluate(e=>{const v=e.querySelector('.w-long-view'),im=e.querySelector('.w-long-img.on'),y=-new DOMMatrixReadOnly(getComputedStyle(im).transform).m42,max=im.getBoundingClientRect().height-v.getBoundingClientRect().height;return{src:im.getAttribute('src'),natural:[im.naturalWidth,im.naturalHeight],width:parseFloat(getComputedStyle(v).width),y,max,fraction:max?y/max:0,percent:Number(e.querySelector('.w-long-rail').getAttribute('aria-valuenow')),note:e.querySelector('.w-long-pos').textContent};});
try{
 const c=await open(browser,1416,900),p=c.p;
 try{
  await p.goto(URL+query(7)+'#spadina');await wait(p,450);for(let i=0;i<=DATA.CASES.find(c=>c.id==='spadina').layers.findIndex(l=>l.id==='email');i++)await next(p,1600);
  const tab=await p.locator(root+' [role="tab"]').first().boundingBox();await p.mouse.click(tab.x+tab.width/2,tab.y+tab.height/2);await wait(p,150);
  const rail=await p.locator(root+' .w-long-rail').boundingBox(),thumb=await p.locator(root+' .w-long-rail i').boundingBox(),x=thumb.x+thumb.width/2;
  await p.mouse.move(x,thumb.y+thumb.height/2);await p.mouse.down();await p.mouse.move(x,rail.y+(rail.height-thumb.height)*.37+thumb.height/2,{steps:10});await p.mouse.up();await wait(p,150);
  const before=await read(p);records.push({test:'wide before resize',...before});check(before.width>=480&&before.src.endsWith('/spa-email-2025-04.webp'), 'wide asset before resize');
  for(const [w,h,key]of[[412,730,'spa-email-2025-04-p'],[1416,900,'spa-email-2025-04']]){
   await p.setViewportSize({width:w,height:h});await p.waitForFunction(({s,key})=>{const im=document.querySelector(s+' .w-long-img.on');return im?.getAttribute('src')?.endsWith('/'+key+'.webp')&&im.complete&&im.naturalWidth>0;},{s:root,key});await wait(p,850);
   const state=await read(p);records.push({test:'resize',w,h,...state});check(Math.abs(state.fraction-before.fraction)<.002,'resize '+w+' keeps fraction');check(state.percent>=0&&state.percent<=100,'resize '+w+' percentage range');check(state.src.endsWith('/'+key+'.webp'),'resize '+w+' asset');
  }
  check(!c.requests.some(url=>/spa-email-2025-07|spa-email-2026-04/.test(url)),'unselected tabs stay lazy through resize');
 }finally{errors.push(...c.errors);requests.push(...c.requests);await c.ctx.close();}
}catch(e){errors.push(e.stack);}finally{await browser.close();}
fs.writeFileSync(path.join(OUT,'2h2-resize.json'),JSON.stringify({records,failures,errors,requests,browserClosed:true},null,2)+'\n');console.log(JSON.stringify({records,failures,errors}));if(failures.length||errors.length)process.exitCode=1;
