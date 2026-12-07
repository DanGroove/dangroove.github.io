import fs from 'node:fs';
import path from 'node:path';
import {chromium, DATA, swipe} from './drive.mjs';
import {ROOT} from './pack.mjs';

const OUT=process.env.OUT;
if(!OUT)throw Error('Set OUT to RUN/2r');
process.env.TMPDIR=OUT;
const phase=process.argv[2];
if(!['before','after'].includes(phase))throw Error('Supply before or after');
const base='file://'+path.join(phase==='before'?path.join(OUT,'before'):path.join(ROOT,'dist'),'case-studies.html');
const records=[],surfaces=[],marks=[],errors=[],failures=[];
const browser=await chromium.launch({headless:true});
const shown='.a-case:not([hidden])';
const paint=e=>{const s=getComputedStyle(e);return {classes:e.className,text:e.textContent,background:s.backgroundColor,colour:s.color,shadow:s.boxShadow,place:e.closest('.a-toc')?'toc':e.closest('.a-mark')?'mark':'other',stage:e.closest('[data-stage]')?.dataset.stage};};
async function press(p,selector,phone){
  const b=await p.locator(selector).boundingBox(),v=p.viewportSize();
  if(!b||b.x+b.width/2<0||b.x+b.width/2>v.width||b.y+b.height/2<0||b.y+b.height/2>v.height)throw Error('Input outside viewport '+selector);
  if(phone)await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
  else await p.mouse.click(b.x+b.width/2,b.y+b.height/2);
  await p.waitForTimeout(1150);
}
try{
  await Promise.all([[1440,900],[390,844]].map(async([width,height])=>{
    const phone=width===390,ctx=await browser.newContext({viewport:{width,height},hasTouch:phone,isMobile:phone,deviceScaleFactor:1});
    try{
      const p=await ctx.newPage();
      p.on('pageerror',e=>errors.push(width+': '+e.message));
      p.on('console',m=>{if(m.type()==='error')errors.push(width+': '+m.text());});
      p.on('requestfailed',r=>errors.push(width+': '+r.url()+' '+r.failure()?.errorText));
      for(const id of DATA.ROW){
        await p.goto(base+'#'+id);
        await p.locator(shown+'[data-case="'+id+'"]').waitFor();
        await p.evaluate(()=>document.fonts.ready);
        await p.waitForTimeout(1150);
        const badges=await p.locator(shown+' .app').evaluateAll((els,source)=>{const paint=eval('('+source+')');return els.map(paint);},paint.toString());
        records.push({id,width,height,badges,allBadgeCount:await p.locator('.app-all').count()});
        if(id!=='spadina')continue;
        await press(p,'.go-next',phone);
        const toc=p.locator(shown+' .a-toc');
        for(let i=0;i<5;i++){
          const b=await toc.boundingBox();
          if(b.y>=20&&b.y+b.height<=height-90)break;
          if(phone)await swipe(p,350,650,350,b.y+b.height>height-90?450:750);
          else {await p.mouse.move(1100,450);await p.mouse.wheel(0,b.y+b.height>height-90?180:-180);}
          await p.waitForTimeout(700);
        }
        const box=await toc.boundingBox();
        if(box.y<0||box.y+box.height>height-70)failures.push(width+': list not fully visible');
        surfaces.push({width,height,box,badges:await toc.locator('.app').evaluateAll((els,source)=>{const paint=eval('('+source+')');return els.map(paint);},paint.toString())});
        if(phase==='after')await p.screenshot({path:path.join(OUT,'spadina-under-surface-'+width+'.png')});
        // Visit both changed layers with the existing step control using real input.
        for(let step=0;step<DATA.CASES.find(c=>c.id===id).layers.length;step++){
          await press(p,'.go-next',phone);
          for(const app of ['dr','hs']){
            const badge=p.locator(shown+' .a-mark .app-'+app);
            const b=await badge.boundingBox();
            if(b&&b.y>=0&&b.y+b.height<height-70){
              const style=await badge.evaluate((e,source)=>eval('('+source+')')(e),paint.toString());
              if(!marks.some(r=>r.width===width&&r.app===app))marks.push({width,app,...style});
            }
          }
        }
      }
    }finally{await ctx.close();}
  }));
}finally{
  await browser.close();
  records.sort((a,b)=>a.width-b.width||DATA.ROW.indexOf(a.id)-DATA.ROW.indexOf(b.id));
  fs.writeFileSync(path.join(OUT,phase+'.json'),JSON.stringify({records,surfaces,marks,errors,failures},null,2)+'\n');
}
console.log(JSON.stringify({phase,records:records.length,surfaces:surfaces.length,marks:marks.length,errors,failures}));
if(errors.length||failures.length)process.exitCode=1;
