import {chromium,open,next,label,shot,rowState,settleRow,write,UI} from './drive.mjs';
const sizes=[[1920,950],[1440,900],[1440,780],[1366,650],[1280,720],[1024,768],[1000,850],[768,1024],[412,730],[390,844],[375,600]];
const browser=await chromium.launch(),results=[];
try{
 const jobs=(process.env.COUNTS?process.env.COUNTS.split(',').map(Number):[3,4,5,6,7,8]).flatMap(n=>sizes.filter(([w,h])=>!process.env.SIZES||process.env.SIZES.split(',').includes(w+'x'+h)).map(([w,h])=>({n,w,h})));
 let i=0;
 async function worker(){while(i<jobs.length){const {n,w,h}=jobs[i++],{ctx,p,errors,requests}=await open(browser,w,h,n),stops=[];
 try{for(let k=0;k<14;k++){
   await settleRow(p);const s=await rowState(p);const rowStop=k>0&&s.label!==UI.surface,pending=s.label===UI.keep;
   s.flags=[];
   if(rowStop){if(s.button>s.fade+4)s.flags.push('BUTTON+'+Math.round(s.button-s.fade));if(s.picture>s.fade+4)s.flags.push('PICTURE+'+Math.round(s.picture-s.fade));if(s.chestTop<4)s.flags.push('CHEST-CUT');if(Math.abs(s.gap-48)>1)s.flags.push('STAR-GAP');if(Math.abs(s.lineError)>1)s.flags.push('LINE-END');if(Math.abs(s.heightError)>1)s.flags.push('STAR-HEIGHT');}
   s.pending=pending;stops.push(s);
   if(!process.env.NO_SHOTS&&n===7&&[[1920,950],[1440,900],[412,730]].some(([x,y])=>x===w&&y===h))await shot(p,`${n}-${w}x${h}-${k===0?'landing':s.label===UI.surface?'bedrock':k===1?'dug-in':'stop-'+k}`);
   if(k>0&&s.label===UI.surface)break;
   await next(p,k===0?3200:1150);
 }
 results.push({n,w,h,stops,errors,requests:requests.filter(s=>!s.startsWith('data:'))});write('row-matrix-partial.json',results);
 console.log(`${n} ${w}x${h}: ${stops.length} stops, ${stops.filter(s=>s.flags.length&&!s.pending).length} flagged, ${errors.length} errors`);
 }finally{await ctx.close();}}
 }
 const done=await Promise.allSettled(Array.from({length:Number(process.env.WORKERS||8)},()=>worker()));for(const result of done)if(result.status==='rejected')throw result.reason;
}finally{await browser.close();}
results.sort((a,b)=>a.n-b.n||sizes.findIndex(([w,h])=>w===a.w&&h===a.h)-sizes.findIndex(([w,h])=>w===b.w&&h===b.h));
write(process.env.REPORT||'row-matrix.json',results);
write('row-stops.txt',results.flatMap(r=>r.stops.map((s,i)=>`${r.n} | ${r.w}x${r.h} | ${i} | ${s.label} | scroll ${s.scroll} | fade ${s.fade} | button ${s.button} | picture ${s.picture} | chest ${s.chestTop} | current ${s.current} | crafts ${s.crafts} | gap ${s.gap} | line ${s.lineError} | height ${s.heightError} | ${s.flags.join(' ')}${s.pending?' [before Keep digging]':''}`)).join('\n')+'\n');
if(results.some(r=>r.errors.length||r.stops.some(s=>!s.pending&&s.flags.some(f=>!(r.w===1366&&r.h===650&&f.startsWith('BUTTON+')&&s.button-s.fade<=19)))))process.exitCode=1;
