import {chromium,open,next,wait,label,shot,write,DATA,UI,URL,query} from './drive.mjs';
export const sizes=[[1440,900],[412,730],[2560,1300],[1920,950],[1366,650],[1280,720],[1440,780],[1024,768],[1000,850],[1100,700],[1200,800],[768,1024],[820,1180],[390,844],[384,760],[375,667],[412,800],[360,720],[3840,2000],[375,600],[360,640]];
// The hand-off's audit, with the real stop's layer selected and no preview bar.
export async function probe(p,id){return p.evaluate(id=>{
 const sc=document.querySelector('.a-case:not([hidden])'),W=innerWidth,H=innerHeight,R=e=>{if(!e)return null;const r=e.getBoundingClientRect();return {l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height};};
 const best=id==='bedrock'?sc.querySelector('.a-bed'):sc.querySelector(`.a-row[data-stage="${id}"]`),go=R(document.querySelector('.go')),fade=R(document.querySelector('.a-scrim'));
 const txt=R(best.querySelector('.a-txt')),pit=R(best.querySelector('.niche')),piece=R(best.querySelector('.niche .fit > *')),fit=R(best.querySelector('.niche .fit')),flags=[];
 const top=Math.min(txt?.t??1e9,pit?.t??1e9),bottom=Math.max(txt?.b??-1e9,pit?.b??-1e9);
 if(pit){if(top<0)flags.push('TOP-CUT '+top.toFixed(2));if(bottom>H)flags.push('BOTTOM-CUT '+(bottom-H).toFixed(2));else if(go&&bottom>go.t+1)flags.push('under-stepper '+(bottom-go.t).toFixed(2));}
 for(const[k,q]of [['txt',txt],['pit',pit]])if(q&&(q.l< -1||q.r>W+1))flags.push('SIDE '+k+' '+q.l.toFixed(2)+'..'+q.r.toFixed(2));
 if(piece&&fit&&(piece.l<fit.l-1||piece.r>fit.r+1||piece.t<fit.t-1||piece.b>fit.b+1))flags.push('PIECE-OUT '+Math.max(fit.l-piece.l,piece.r-fit.r).toFixed(2)+','+Math.max(fit.t-piece.t,piece.b-fit.b).toFixed(2));
 if(document.documentElement.scrollWidth>W+1||sc.scrollWidth>sc.clientWidth+1)flags.push('WIDE '+document.documentElement.scrollWidth+'/'+sc.scrollWidth);
 best.querySelectorAll('.w-note,.w-cap,.w-wipe-tags span,.w-clip-time,figcaption,.zm-cap,.w-seg button,.w-long-go').forEach(e=>{
  if(e.offsetParent&&e.scrollWidth>e.clientWidth+1)flags.push('TEXT-CLIP '+e.className+' '+e.scrollWidth+'/'+e.clientWidth);
  const q=e.getBoundingClientRect();if(e.offsetParent&&pit&&(q.left<pit.l-1||q.right>pit.r+1))flags.push('TEXT-OUT '+e.className+' '+q.left.toFixed(2)+'..'+q.right.toFixed(2));
 });
 return {stage:id,label:document.querySelector('.go-t').textContent,scroll:sc.scrollTop,txt,pit,piece,fit,go,fade,flags,scrollWidth:sc.scrollWidth,clientWidth:sc.clientWidth,pendingImages:[...sc.querySelectorAll('img[src]')].filter(im=>!im.complete||!im.naturalWidth).length};
},id);}
const browser=await chromium.launch(),records=[],errors=[],requests=[];
const jobs=sizes.flatMap(([w,h])=>DATA.CASES.map(c=>({w,h,c}))),selected=process.env.SIZES?jobs.filter(j=>process.env.SIZES.split(',').includes(j.w+'x'+j.h)):jobs;let at=0;
try{
 async function worker(){while(at<selected.length){const{w,h,c}=selected[at++];if(process.env.CASES&&!process.env.CASES.split(',').includes(c.id))continue;const ctx=await open(browser,w,h),p=ctx.p;try{
  await p.goto(URL+query(7)+'#'+c.id);await wait(p,600);
  const stages=['final',...c.layers.map(l=>l.id),'bedrock'];
  for(let i=0;i<stages.length;i++){
   if(i)await next(p,1800);if(i&&stages[i]!=='bedrock')await p.waitForFunction(id=>{const e=document.querySelector(`.a-case:not([hidden]) .a-row[data-stage="${id}"]`),w=e?.querySelector('.fit > *');return e?.classList.contains('on')&&(!w||getComputedStyle(w).transform==='none');},stages[i],{timeout:6000});const s=await probe(p,stages[i]);records.push({id:c.id,w,h,stop:i,...s});
   if((w===1920&&h===950)||(w===412&&h===730))await shot(p,`${c.id}-${w}x${h}-${i}-${stages[i]}`);
  }
  console.log(`${c.id} ${w}x${h}: ${stages.length} stops`);write('case-audit-partial.json',{records,errors,requests});
 }catch(e){errors.push(c.id+' '+w+'x'+h+' '+e.stack);}finally{errors.push(...ctx.errors);requests.push(...ctx.requests);await ctx.ctx.close();}}}
 const done=await Promise.allSettled(Array.from({length:Number(process.env.WORKERS||8)},()=>worker()));for(const r of done)if(r.status==='rejected')errors.push(r.reason.stack);
}finally{await browser.close();}
write(process.env.REPORT||'case-audit.json',{records,errors,requests});
write('case-audit.txt',records.map(r=>`${r.id} | ${r.w}x${r.h} | ${r.stop} ${r.stage} | ${r.label} | scroll ${r.scroll} | txt ${r.txt?.t.toFixed(2)}..${r.txt?.b.toFixed(2)} | pit ${r.pit?.t.toFixed(2)}..${r.pit?.b.toFixed(2)} | ${r.flags.join('; ')}`).join('\n')+'\n');
console.log(`${records.length} stops; ${records.filter(r=>r.flags.length).length} misses; ${errors.length} errors`);if(errors.length||records.some(r=>r.flags.length))process.exitCode=1;
