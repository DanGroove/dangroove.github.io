import {fs,path,chromium,OUT,sc,save,open,press,stable} from './part2o-lib.mjs';
import {readData} from './pack.mjs';
const data=readData(),c=data.CASES.find(c=>c.id==='spadina'),records=[],failures=[],b=await chromium.launch({headless:true});
try{for(const [w,h] of [[1440,900],[390,844]]){
 const {ctx,p,errors}=await open(b,w,h,'spadina');
 try{
 const facts=await p.locator(sc).evaluate(c=>({camera:getComputedStyle(c.querySelector('.dev-phone'),'::after').cssText,cameraPaint:getComputedStyle(c.querySelector('.dev-phone'),'::after').backgroundColor,cameraRim:getComputedStyle(c.querySelector('.dev-phone'),'::after').boxShadow,toc:[...c.querySelectorAll('.a-toc button')].map(e=>e.textContent),replay:c.querySelectorAll('.a-tour').length,similar:[...c.querySelectorAll('.w-similar-grid figcaption')].map(e=>e.textContent),similarText:c.querySelector('.a-similar > .lede').textContent,tracks:getComputedStyle(c.querySelector('.w-similar-grid')).gridTemplateColumns,similarEmails:c.querySelectorAll('.a-similar-emails').length,emailPages:c.querySelectorAll('[data-stage="email"] .w-long-img').length,web:c.querySelector('[data-stage="listing"] .a-txt').textContent,flyer:c.querySelector('[data-stage="flyer"] .a-part').textContent,anim:c.querySelector('[data-stage="anim"] .a-part').textContent,bed:c.querySelector('.a-bed').textContent,drafts:[...c.querySelectorAll('[data-stage="flyer"] .a-part .d,[data-stage="anim"] .a-part .d,.a-bed .d')].length}));
 records.push({w,h,facts,stops:[],errors});const rec=records.at(-1);
 if(facts.cameraPaint!==('rgb'+'(5, 5, 5)')||facts.replay||facts.similarEmails||facts.emailPages!==1||facts.similar.length!==2)failures.push({w,facts});
 await p.screenshot({path:path.join(OUT,`patch-${w}-camera.png`)});
 for(let j=1;j<=8;j++){
  await press(p,'.go-next');await p.waitForTimeout(900);await stable(p);
  const label=await p.locator('.go-t').textContent();
  const state=await p.locator(sc).evaluate(c=>({scroll:c.scrollTop,label:document.querySelector('.go-t').textContent,visible:[...c.querySelectorAll('.a-row,.a-bed,.a-similar')].filter(e=>{const r=e.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0;}).map(e=>e.dataset.stage||'bed'),email:[...c.querySelectorAll('[data-stage="email"] .w-long-img')].map(e=>({width:e.getBoundingClientRect().width,margin:getComputedStyle(e.parentElement).backgroundColor}))}));
  rec.stops.push(state);await p.screenshot({path:path.join(OUT,`patch-${w}-stop-${j}.png`)});
  if(label==='Back to the surface')break;
 }
 }finally{await ctx.close();}
}
 const drafts=[c.brief,c.took,c.layers.find(l=>l.id==='flyer').part,c.layers.find(l=>l.id==='anim').part].map(x=>x.draft);
 if(drafts.some(x=>x!==true))failures.push({drafts});
 save('patch-check',{patches:11,pairs:23,drafts,records,failures});
}finally{await b.close();}
console.log(JSON.stringify({views:records.length,screenshots:records.reduce((a,r)=>a+r.stops.length+1,0),failures:failures.length}));
if(failures.length)process.exitCode=1;
