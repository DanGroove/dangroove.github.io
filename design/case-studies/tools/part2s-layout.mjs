import fs from 'node:fs';
import path from 'node:path';
import {chromium,DATA} from './drive.mjs';
import {ROOT} from './pack.mjs';
const OUT=process.env.OUT;if(!OUT)throw Error('Set OUT');
const phase=process.argv[2]||'after',base='file://'+path.join(phase==='before'?path.join(OUT,'before'):path.join(ROOT,'dist'),'case-studies.html');
const records=[],errors=[],browser=await chromium.launch({headless:true});
async function press(p,sel,phone){const b=await p.locator(sel).boundingBox();if(!b)throw Error(sel);if(phone)await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);else await p.mouse.click(b.x+b.width/2,b.y+b.height/2);await p.waitForTimeout(1600);}
try{await Promise.all([[1440,900],[1920,1000],[390,844]].map(async([width,height])=>{
 const phone=width===390,ctx=await browser.newContext({viewport:{width,height},hasTouch:phone,isMobile:phone,deviceScaleFactor:1}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
 for(const id of width===1920?['spadina']:DATA.ROW){
  const c=DATA.CASES.find(c=>c.id===id),r={id,width,height,stops:[]};await p.goto('about:blank');await p.goto(base+'?review#'+id);await p.locator('.a-case:not([hidden]):not(.out)').waitFor();await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1200);
  for(let i=0;i<=c.layers.length+4;i++){
   r.stops.push(await p.locator('.a-case:not([hidden]):not(.out)').evaluate(el=>{
    const rect=e=>{if(!e)return null;const q=e.getBoundingClientRect();return Object.fromEntries(['left','top','width','height','bottom'].map(k=>[k,q[k]]));};const bed=el.querySelector('.a-bed'),similar=el.querySelector('.a-similar'),pill=bed.querySelector('.a-nextc');
    return {scroll:el.scrollTop,label:document.querySelector('.go-t').textContent,bed:{...rect(bed),padding:getComputedStyle(bed).paddingBottom,pill:rect(pill),space:bed.getBoundingClientRect().bottom-pill.getBoundingClientRect().bottom},similar:rect(similar?.querySelector(':scope > h2')),similarEye:rect(similar?.querySelector(':scope > .eyebrow')),emails:rect(el.querySelector('.a-similar-emails h3')),fade:document.querySelector('.a-scrim').getBoundingClientRect().top,layers:[...el.querySelectorAll('.a-layer')].map(e=>({id:e.dataset.stage,row:rect(e),words:rect(e.querySelector('.a-txt')),pit:rect(e.querySelector('.niche')),window:rect(e.querySelector('.w-win')),mock:rect(e.querySelector('.w-long')),aspect:e.querySelector('.niche')?getComputedStyle(e.querySelector('.niche')).aspectRatio:null,heading:rect(e.querySelector('h2')),eyebrow:rect(e.querySelector('.eyebrow')),part:rect(e.querySelector('.a-part')),partMargin:e.querySelector('.a-part')?getComputedStyle(e.querySelector('.a-part')).marginTop:null}))};
   }));
   if(phase==='after'&&id==='spadina'&&(i===c.layers.length+2||width===1440&&i===c.layers.findIndex(l=>l.id==='listing')+2))await p.screenshot({path:path.join(OUT,(i===c.layers.length+2?'bedrock':'listing')+'-'+width+'.png')});
   if(i>=c.layers.length+2&&r.stops.at(-1).label===DATA.ui.surface)break;
   await press(p,'.go-next',phone);
  }
  records.push(r);fs.writeFileSync(path.join(OUT,'layout-'+phase+'.json'),JSON.stringify({records,errors},null,2)+'\n');process.stdout.write(phase+' '+id+' '+width+' '+r.stops.length+' stops\n');
 }
 await ctx.close();
}));}finally{await browser.close();}
