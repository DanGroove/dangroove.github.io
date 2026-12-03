// Part 2j measurements. Navigation uses real input; evaluation only reads layout.
import fs from 'node:fs';import path from 'node:path';
import {chromium,open,next,wait,DATA,OUT,URL,query} from './drive.mjs';
const tag=process.env.PHASE||'2j';
const mode=process.env.MODE||'audit',size=(process.env.SIZE||'1416x900').split('x').map(Number),ids=process.env.CASES?.split(',')||DATA.ROW;
const browser=await chromium.launch(),records=[],failures=[],errors=[];const sc='.a-case:not([hidden])';
const check=(ok,m)=>{if(!ok){failures.push(m);console.log("MISS "+m);}};
const folder=path.join(OUT,'shots-'+tag);fs.mkdirSync(folder,{recursive:true});
async function press(p,s,w){const r=await p.locator(s).first().boundingBox();if(!r)throw Error('Missing '+s);if(w<720)await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);else{await p.mouse.click(r.x+r.width/2,r.y+r.height/2);await p.mouse.move(2,2);}}
try{
 for(const id of ids){const[w,h]=size,c=await open(browser,w,h),p=c.p,C=DATA.CASES.find(c=>c.id===id);try{
 await p.goto(URL+query(7)+'#'+id);await wait(p,1250);
 const files=[...new Set(c.requests.filter(s=>s.endsWith('.webp')).map(s=>s.split('/').at(-1)))],casefiles=await p.locator(sc+' img[src]').evaluateAll(es=>[...new Set(es.map(e=>e.src.split('/').at(-1)))]);
 const bytes=casefiles.reduce((a,f)=>a+fs.statSync(path.join(path.dirname(new globalThis.URL(URL).pathname),'media',f)).size,0);records.push({id,w,h,test:'open',casefiles,bytes,files});if(id==='spadina')check(bytes<=1500000,`${id} ${w} open bytes ${bytes}`);
 const labels=await p.locator(sc).evaluate(root=>{const css=e=>{const s=getComputedStyle(e);return{size:s.fontSize,weight:s.fontWeight,spacing:s.letterSpacing};};return [...root.querySelectorAll('.eyebrow,.a-facts dt,.a-strat,.w-cap')].map(e=>({kind:e.className||e.tagName,...css(e)}));});records.push({test:'labels',id,w,labels});for(const l of labels)check(l.size==='12px'&&l.weight==='500'&&Math.abs(parseFloat(l.spacing)-2.16)<.01,`${id} ${w} label ${JSON.stringify(l)}`);
 const total=C.layers.length+1+(C.similar?1:0)+(C.similar?.emails?1:0);
 for(let k=1;k<=(mode==='open'?0:total);k++){
 await next(p,1100);
 const r=await p.locator(sc).evaluate((root,k)=>{
 const R=e=>{const r=e.getBoundingClientRect();return{top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width,height:r.height};},fade=document.querySelector('.a-scrim').getBoundingClientRect().top,sections=[...root.querySelectorAll('.a-row:not([data-always]),.a-bed,.a-similar-pieces,.a-similar-emails')],sel=sections[k-1],box=sel&&R(sel),controls=sel?[...sel.querySelectorAll('.niche,.w-pager,.w-bar,.w-long-go,.w-long-note,.w-long-pos,.w-clip-bar,.w-wipe-tags,[role=tablist],.a-acts .pill')].map(e=>({class:e.className,...R(e)})):[];
 const foreign=[];for(const e of root.querySelectorAll('h1,h2,h3,p,dt,dd,button,.niche,.w-final,.a-strat')){if(sel?.contains(e)||e.closest('.a-spine'))continue;const b=R(e),s=getComputedStyle(e);if(s.display==='none'||s.visibility==='hidden'||!b.height)continue;if(/^(H1|H2|H3|P|DT|DD)$/.test(e.tagName)){const range=document.createRange();range.selectNodeContents(e);for(const q of range.getClientRects())if(q.top<-.5&&q.bottom>.5)foreign.push({class:e.className,text:e.textContent.slice(0,45),top:q.top,bottom:q.bottom});}else if(b.top<-.5&&b.bottom>.5)foreign.push({class:e.className,text:e.textContent.slice(0,45),...b});}
 const headings=[...root.querySelectorAll('h2,h3')].filter(e=>!sel?.contains(e)).map(e=>({text:e.textContent,...R(e)})).filter(b=>b.bottom>fade&&b.top<innerHeight);
 const brief=root.querySelector('.a-bed-in'),br=R(brief),pills=[...brief.querySelectorAll('.pill')].map(e=>({...R(e),arrow:R(e.querySelector('svg'))})),line=brief.querySelector('.a-brief p')||brief.querySelector('p');
 const parts=[...root.querySelectorAll('.wide .a-part')].map(e=>({rule:R(e).right,pit:R(e.closest('.a-row').querySelector('.niche')).right}));
 return{k,stage:sel?.dataset.stage||sel?.className,scroll:root.scrollTop,overflow:root.scrollWidth-root.clientWidth,fade,label:document.querySelector('.go-t').textContent,box,controls,foreign,headings,bedrock:{right:br.right,pills,line:line&&R(line)},parts};},k);
 records.push({test:'stop',id,w,h,...r});check(!r.overflow,`${id} ${w} stop${k} overflow ${r.overflow}`);
 if(mode!=='bedrock'){for(const q of r.controls)check(q.bottom<=r.fade-7.5,`${id} ${w} stop${k} ${q.class} bottom ${q.bottom.toFixed(1)} fade ${r.fade}`);check(!r.foreign.length,`${id} ${w} stop${k} foreign ${JSON.stringify(r.foreign)}`);check(!r.headings.length,`${id} ${w} stop${k} next heading fade ${JSON.stringify(r.headings)}`);}
 if(k===C.layers.length+1){if(r.bedrock.line)check(r.bedrock.line.right<=r.bedrock.right+.5,`${id} ${w} brief right`);for(const q of r.bedrock.pills)check(q.right<=r.bedrock.right+.5&&q.height>=44&&q.arrow.right<=r.bedrock.right+.5,`${id} ${w} bed pill ${JSON.stringify(q)}`);if(w===375)await p.screenshot({path:path.join(folder,'bedrock-375-'+id+'.png')});}
 for(const part of (w>=960?r.parts:[]))check(Math.abs(part.rule-part.pit)<=.5,`${id} ${w} part edge ${JSON.stringify(part)}`);
 if(id==='spadina'&&(k>=C.layers.length+2))await p.screenshot({path:path.join(folder,`similar-${w}-${k}.png`)});
 }
 console.log(JSON.stringify({mode,id,w,stops:total,failures:failures.length}));
 }finally{errors.push(...c.errors);await c.ctx.close();}}
}catch(e){errors.push(e.stack);}finally{await browser.close();}
fs.writeFileSync(path.join(OUT,`${tag}-${mode}-${size.join('x')}-${ids.length===1?ids[0]:'all'}.json`),JSON.stringify({records,failures,errors,browserClosed:true},null,2)+'\n');console.log(JSON.stringify({records:records.length,failures,errors}));if(failures.length||errors.length)process.exitCode=1;
