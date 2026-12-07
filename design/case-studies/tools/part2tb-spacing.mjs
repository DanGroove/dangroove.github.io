import fs from 'node:fs';
import path from 'node:path';
import {chromium} from './drive.mjs';
import {ROOT,readData} from './pack.mjs';
const OUT=process.env.OUT;if(!OUT)throw Error('Set OUT');process.env.TMPDIR=OUT;
const browser=await chromium.launch({headless:true}),records=[],errors=[];
try {
 for(const [phase,folder] of [['0bca58d',path.resolve(OUT,'../2t/before')],['before',path.join(OUT,'before')],['after',path.join(ROOT,'dist')]]) {
  const ctx=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1});
  try { for(const id of readData().ROW) {
   const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
   await p.goto('file://'+path.join(folder,'case-studies.html')+'?review#'+id);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1500);
   const b=await p.locator('.go-next').boundingBox();await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await p.waitForTimeout(1500);
   const spacing=await p.locator('.a-case:not([hidden]):not(.out)').evaluate(el=>{
    const root=el.querySelector('.a-facts').getBoundingClientRect().top;
    const boxes=[...el.querySelectorAll('.a-facts > div,.crafts,.a-toc > .eyebrow,.a-toc li')].map(e=>{const r=e.getBoundingClientRect();return{text:e.textContent,top:r.top-root,bottom:r.bottom-root,height:r.height,margin:getComputedStyle(e).marginTop};});
    return {boxes,gaps:boxes.slice(1).map((b,i)=>b.top-boxes[i].bottom)};
   });records.push({phase,id,...spacing});await p.close();
  }}finally{await ctx.close();}
 }
 fs.writeFileSync(path.join(OUT,'phone-spacing.json'),JSON.stringify({records,errors},null,2)+'\n');
 console.log(records.length+' phone spacing samples; '+errors.length+' browser errors');
}finally{await browser.close();}
