import fs from 'node:fs';
import path from 'node:path';
import {chromium,open,next,label,wait,rowState,settleRow,OUT,URL,DATA,UI,write} from './drive.mjs';
const browser=await chromium.launch(),records=[],errors=[];let ink=null;
fs.mkdirSync(path.join(OUT,'margins-1c'),{recursive:true});
async function ready(p){await next(p,3200);if(await label(p)===UI.keep)await next(p);await settleRow(p);}
async function geometry(p){return p.evaluate(()=>{
 const ix=document.querySelector('.h-index'),cam=ix.querySelector('.h-cam'),items=[...ix.querySelectorAll('.h-item')],cs=getComputedStyle(ix.querySelector('.h-items')),pad=parseFloat(cs.paddingLeft),r=e=>e.getBoundingClientRect(),box=r(cam),before=getComputedStyle(cam,'::before');
 const shown=items.filter(e=>!e.classList.contains('left-out')&&r(e).left<innerWidth-8&&r(e).right>pad);
 const top=Math.floor(Math.min(...shown.map(e=>r(e.querySelector('.a-chest')).top))-8),bottom=Math.ceil(Math.max(...shown.map(e=>r(e.querySelector('.pill')).bottom))),trail=r(ix.querySelector('.h-trail'));
 const decor=[...ix.querySelectorAll('.bury')].map(e=>{const q=r(e);return [q.left-2,q.top-2,q.right+2,q.bottom+2];});
 return {area:[0,Math.max(0,top),Math.ceil(pad),Math.min(innerHeight,bottom)],origin:[box.left+parseFloat(before.left),box.top+parseFloat(before.top)],exclude:[[0,trail.top-4,innerWidth,trail.top+11],...decor],soil:before.backgroundImage,columns:items.map(e=>({id:e.dataset.id,left:r(e).left,right:r(e).right,opacity:Number(getComputedStyle(e).opacity),hidden:e.classList.contains('left-out')}))};
 });}
async function soilInk(p){return p.evaluate(async()=>{
 const css=getComputedStyle(document.querySelector('.h-cam'),'::before').backgroundImage,uri=css.slice(4,-1).replace(/^["']|["']$/g,''),im=new Image();im.src=uri;await im.decode();const canvas=new OffscreenCanvas(420,420),ctx=canvas.getContext('2d');ctx.drawImage(im,0,0);const px=ctx.getImageData(0,0,420,420).data,ink=[];for(let y=0;y<420;y++)for(let x=0;x<420;x++)if(px[(y*420+x)*4+3])ink.push([x,y]);return ink;
 });}
try{await Promise.allSettled([[1440,900],[1024,768],[768,1024],[412,730]].map(async([w,h])=>{
 const actual=await open(browser,w,h),control=await open(browser,w,h),p=actual.p,ref=control.p,cache=new Map();
 try{
 await ready(p);if(!ink)ink=await soilInk(p);
 for(let i=0;i<DATA.ROW.length;i++){
   await settleRow(p);const state=await rowState(p),meta=await geometry(p),first=state.trackStop;
   let base=cache.get(first);
   if(!base){const ids=[...DATA.ROW.slice(first),...DATA.ROW.slice(0,first)];await ref.goto('about:blank');await ref.goto(URL+'?review&row='+ids.join(','));await wait(ref,450);await ready(ref);
     const name=`${w}x${h}-camera-${first}-control.png`;await ref.screenshot({path:path.join(OUT,'margins-1c',name)});base={file:name,geometry:await geometry(ref)};cache.set(first,base);
   }
   const name=`${w}x${h}-chest-${i}.png`;await p.screenshot({path:path.join(OUT,'margins-1c',name)});
   records.push({w,h,current:i,state,file:name,geometry:meta,control:base});write('margins-partial.json',{records,errors,ink});
   if(i<DATA.ROW.length-1)await next(p);
 }
 }catch(e){errors.push(e.stack);}finally{errors.push(...actual.errors,...control.errors);await actual.ctx.close();await control.ctx.close();}
}));}finally{await browser.close();}
write('margins.json',{records,errors,ink});console.log(`${records.length} margin pairs; ${errors.length} errors`);if(errors.length)process.exitCode=1;
