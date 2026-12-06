import {fs,path,chromium,OUT,sc,save,open,landingOpen} from './part2o-lib.mjs';
const records=[],failures=[],b=await chromium.launch({headless:true});
try{for(const [w,h] of [[1920,890],[1440,900],[390,844],[360,740]])for(const entry of ['fresh','click']){
 const {ctx,p,errors}=await open(b,w,h,entry==='fresh'?'spadina':'');
 try{
  if(entry==='click')await landingOpen(p);
  const facts=await p.locator(sc).evaluate(c=>{
   const r=e=>e.getBoundingClientRect().toJSON(),units=[...c.querySelectorAll('.w-final > .final-unit')],phone=units[3],screen=phone.querySelector('.dev-scr'),card=phone.querySelector('.post-card'),im=card.querySelector('img'),words=phone.querySelector('.post-words'),range=document.createRange();range.selectNodeContents(words);
   const room=r(c.querySelector('.a-csky')),column=r(c.querySelector('.a-cfinal')),fade=r(document.querySelector('.a-scrim')).top;
   return{units:units.map(r),room,column,fade,screen:r(screen),card:r(card),image:r(im),parts:[...phone.querySelectorAll('.post-top,.post-head,.post-words,.post-picture,.post-actions,.post-tabs')].map(e=>({cls:e.className,box:r(e)})),words:words.textContent,lines:range.getClientRects().length,role:phone.getAttribute('role'),name:phone.getAttribute('aria-label'),hidden:phone.querySelector('.post-feed').getAttribute('aria-hidden'),draftMarks:phone.querySelectorAll('.d').length,controls:phone.querySelectorAll('button,a,input,[tabindex]').length,actions:phone.querySelector('.post-actions').textContent,tabs:phone.querySelector('.post-tabs').textContent,pictureFiles:[...phone.querySelectorAll('img')].map(e=>e.getAttribute('src')),stacked:c.querySelector('.w-final').classList.contains('final-stacked'),screenOverflow:screen.scrollWidth-screen.clientWidth};
  });
  const rec={w,h,entry,...facts,errors};
  rec.squareError=Math.abs(facts.image.width-facts.image.height);rec.fullWidthError=Math.abs(facts.image.width-facts.card.width);
  rec.unitClearance=Math.min(...facts.units.map(u=>facts.fade-u.bottom));
  rec.roomError=Math.max(0,...facts.units.flatMap(u=>[facts.column.left-u.left,u.right-facts.column.right,facts.room.top-u.top,u.bottom-facts.room.bottom]));
  rec.phoneHeightError=Math.abs(facts.units[2].height-facts.units[3].height);
  if(rec.squareError>.5||rec.fullWidthError>.5||rec.unitClearance<-.5||rec.roomError>.5||rec.phoneHeightError>.5||facts.lines<2||facts.lines>3||facts.hidden!=='true'||facts.draftMarks||facts.controls||facts.screenOverflow>.5||errors.length)failures.push(rec);
  await p.screenshot({path:path.join(OUT,`post-${w}-${entry}.png`)});
  // The enlarged crop is evidence only; the viewport screenshot above is the actual opening.
  await p.locator(sc+' .final-unit:nth-child(4)').screenshot({path:path.join(OUT,`post-phone-${w}-${entry}.png`)});
  records.push(rec);console.log(w,entry,JSON.stringify({square:rec.squareError,width:rec.fullWidthError,lines:facts.lines,clearance:rec.unitClearance,room:rec.roomError,phoneHeight:rec.phoneHeightError}));
 }finally{await ctx.close();}
}}finally{await b.close();save('post',{records,failures});}
console.log(JSON.stringify({views:records.length,failures:failures.length}));if(failures.length)process.exitCode=1;
