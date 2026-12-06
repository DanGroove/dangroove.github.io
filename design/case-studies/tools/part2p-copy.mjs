import fs from 'node:fs';
import path from 'node:path';
import {chromium,DATA} from './drive.mjs';
import {ROOT} from './pack.mjs';
const OUT=process.env.OUT;
if(!OUT)throw Error('Set OUT to RUN/2p');
process.env.TMPDIR=OUT;
const browser=await chromium.launch({headless:true}),records=[],failures=[],errors=[];
try{
  for(const id of DATA.ROW){
    const pair={id};
    for(const phase of ['before','after']){
      const ctx=await browser.newContext({viewport:{width:1440,height:900}}),p=await ctx.newPage();
      p.on('pageerror',e=>errors.push(e.message));
      const file=path.join(phase==='before'?path.join(OUT,'before'):path.join(ROOT,'dist'),'case-studies.html');
      await p.goto('file://'+file+'?review#'+id);
      await p.locator('.a-case:not([hidden])').waitFor();
      await p.waitForTimeout(400);
      pair[phase]=await p.evaluate(()=>({page:[...document.querySelectorAll('.d')].map(e=>e.textContent),case:[...document.querySelectorAll('.a-case:not([hidden]) .d')].map(e=>e.textContent)}));
      await ctx.close();
    }
    const c=DATA.CASES.find(c=>c.id===id),signed=id==='spadina'?[c.brief.text,c.took.text,...c.layers.filter(l=>['flyer','anim'].includes(l.id)).map(l=>l.part.text)]:[];
    for(const scope of ['page','case']){
      const expected=pair.before[scope].filter(t=>!signed.includes(t));
      if(JSON.stringify(expected)!==JSON.stringify(pair.after[scope]))failures.push(id+'/'+scope+': draft text mismatch');
    }
    if(pair.before.page.length-pair.after.page.length!==(id==='spadina'?4:0))failures.push(id+': page draft count mismatch');
    records.push(pair);
  }
}finally{await browser.close();}
fs.writeFileSync(path.join(OUT,'copy.json'),JSON.stringify({records,failures,errors},null,2)+'\n');
process.stdout.write(JSON.stringify({counts:records.map(r=>({id:r.id,before:r.before.page.length,after:r.after.page.length})),failures,errors},null,2)+'\n');
if(failures.length||errors.length)process.exitCode=1;
