import {geometry,soilInk} from './margin-tools.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {chromium,open,next,label,wait,rowState,settleRow,OUT,URL,DATA,UI,write,PHASE} from './drive.mjs';
const browser=await chromium.launch(),records=[],errors=[];let ink=null;
fs.mkdirSync(path.join(OUT,'margins-'+PHASE),{recursive:true});
async function ready(p){await next(p,3200);if(await label(p)===UI.keep)await next(p);await settleRow(p);}
try{await Promise.allSettled([[1440,900],[1024,768],[768,1024],[412,730]].map(async([w,h])=>{
 const actual=await open(browser,w,h),control=await open(browser,w,h),p=actual.p,ref=control.p,cache=new Map();
 try{
 await ready(p);if(!ink)ink=await soilInk(p);
 for(let i=0;i<DATA.ROW.length;i++){
   await settleRow(p);const state=await rowState(p),meta=await geometry(p),first=state.trackStop;
   let base=cache.get(first);
   if(!base){const ids=[...DATA.ROW.slice(first),...DATA.ROW.slice(0,first)];await ref.goto('about:blank');await ref.goto(URL+'?review&row='+ids.join(','));await wait(ref,450);await ready(ref);
     const name=`${w}x${h}-camera-${first}-control.png`;await ref.screenshot({path:path.join(OUT,'margins-'+PHASE,name)});base={file:name,geometry:await geometry(ref)};cache.set(first,base);
   }
   const name=`${w}x${h}-chest-${i}.png`;await p.screenshot({path:path.join(OUT,'margins-'+PHASE,name)});
   records.push({w,h,current:i,state,file:name,geometry:meta,control:base});write('margins-partial.json',{records,errors,ink});
   if(i<DATA.ROW.length-1)await next(p);
 }
 }catch(e){errors.push(e.stack);}finally{errors.push(...actual.errors,...control.errors);await actual.ctx.close();await control.ctx.close();}
}));}finally{await browser.close();}
write('margins.json',{records,errors,ink});console.log(`${records.length} margin pairs; ${errors.length} errors`);if(errors.length)process.exitCode=1;
