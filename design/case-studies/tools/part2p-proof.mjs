import fs from 'node:fs';
import path from 'node:path';
import {chromium, DATA, UI} from './drive.mjs';
import {ROOT} from './pack.mjs';

const OUT=process.env.OUT;
if(!OUT)throw Error('Set OUT to RUN/2p');
const phase=process.argv[2];
if(!['before','after'].includes(phase))throw Error('Supply before or after');
process.env.TMPDIR=OUT;
const base='file://'+path.join(phase==='before'?path.join(OUT,'before'):path.join(ROOT,'dist'),'case-studies.html');
const browser=await chromium.launch({headless:true});
const ids=process.env.CASES?process.env.CASES.split(','):DATA.ROW;
const previous=process.env.CASES&&fs.existsSync(path.join(OUT,phase+'.json'))?JSON.parse(fs.readFileSync(path.join(OUT,phase+'.json'),'utf8')):{records:[],failures:[],errors:[]};
const failures=previous.failures.filter(f=>!ids.some(id=>f.startsWith(id+'/'))),errors=previous.errors,records=previous.records.filter(r=>!ids.includes(r.id));
const check=(ok,msg)=>{if(!ok)failures.push(msg);};
const wait=p=>p.waitForTimeout(1150);
const shown='.a-case:not([hidden])';
async function press(p,sel,phone){
  const b=await p.locator(sel).boundingBox();
  if(!b||b.x<0||b.y<0||b.x+b.width>p.viewportSize().width+.5||b.y+b.height>p.viewportSize().height+.5)throw Error('Input outside viewport: '+sel+' '+JSON.stringify(b));
  if(phone)await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
  else await p.mouse.click(b.x+b.width/2,b.y+b.height/2);
  await wait(p);
}
async function fresh(p,id,review=true){
  await p.goto(base+(review?'?review':'')+'#'+id);
  await p.locator(shown+'[data-case="'+id+'"]').waitFor();
  await p.evaluate(()=>document.fonts.ready);
  await wait(p);
}
async function snapshot(p){
  return p.locator(shown).evaluate(el=>({
    drafts:[...el.querySelectorAll('.d')].map(e=>({stage:e.closest('[data-stage]')?.dataset.stage||'case',text:e.textContent})),
    signed:{brief:el.querySelector('.a-bed-in > .lede').textContent,took:el.querySelector('.a-took p:last-child').textContent,flyer:el.querySelector('[data-stage="flyer"] .a-part > span:last-child')?.textContent,anim:el.querySelector('[data-stage="anim"] .a-part > span:last-child')?.textContent},
    placeholders:[...el.querySelectorAll('.a-bed .d')].map(e=>e.textContent),
    // textContent includes deferred layers without requiring synthetic scrolling.
    text:[...el.children].map(e=>e.textContent).join('').replace(el.querySelector('.a-acts').textContent,'')
  }));
}
try{
  await Promise.all([[1440,900],[390,844]].map(async([width,height])=>{
    const phone=width===390,ctx=await browser.newContext({viewport:{width,height},hasTouch:phone,isMobile:phone,deviceScaleFactor:1});
    const p=await ctx.newPage();
    p.on('pageerror',e=>errors.push(width+': '+e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(width+': '+m.text());});
    for(const id of ids){
      const c=DATA.CASES.find(c=>c.id===id),r={id,width,height};
      await fresh(p,id);r.review=await snapshot(p);
      await fresh(p,id,false);r.public=await snapshot(p);
      await fresh(p,id);r.labels=[await p.locator('.go-t').textContent()];
      const bedIndex=c.layers.length+2;
      for(let i=1;i<=bedIndex;i++){
        await press(p,'.go-next',phone);r.labels.push(await p.locator('.go-t').textContent());
      }
      r.bed=await p.locator(shown).evaluate(el=>({height:el.querySelector('.a-bed').getBoundingClientRect().height,tours:el.querySelectorAll('.a-tour').length,buttons:[...el.querySelectorAll('.a-acts button')].map(b=>({class:b.className,text:b.textContent})),scroll:el.scrollTop}));
      if(phase==='after'){
        check(r.bed.tours===0,id+'/'+width+': replay button');
        check(r.bed.buttons.length===1&&r.bed.buttons[0].class.includes('a-nextc'),id+'/'+width+': actions');
        await p.screenshot({path:path.join(OUT,'bedrock-'+id+'-'+width+'.png')});
      }
      // Spadina retains its existing Similar work stop after Bedrock.
      for(let i=0;i<5&&r.labels.at(-1)!==UI.surface;i++){
        await press(p,'.go-next',phone);r.labels.push(await p.locator('.go-t').textContent());
      }
      check(r.labels.at(-1)===UI.surface,id+'/'+width+': no return label');
      await press(p,'.go-next',phone);
      await p.waitForFunction(()=>document.querySelector('.a-case:not([hidden])').scrollTop===0,null,{timeout:5000});
      r.labels.push(await p.locator('.go-t').textContent());
      r.returnScroll=await p.locator(shown).evaluate(el=>el.scrollTop);
      check(r.returnScroll===0,id+'/'+width+': no surface return');
      // Fresh address again, then exercise Next chest at Bedrock using input only.
      await fresh(p,id);
      for(let i=0;i<bedIndex;i++)await press(p,'.go-next',phone);
      await press(p,shown+' .a-nextc',phone);
      r.next={hash:await p.evaluate(()=>location.hash),id:await p.locator(shown).getAttribute('data-case')};
      check(r.next.id===DATA.ROW[(DATA.ROW.indexOf(id)+1)%DATA.ROW.length],id+'/'+width+': next chest');
      records.push(r);
      fs.writeFileSync(path.join(OUT,phase+'.json'),JSON.stringify({records,failures,errors},null,2)+'\n');
      process.stdout.write(phase+' '+id+' '+width+' bed='+r.bed.height+' drafts='+r.review.drafts.length+'\n');
    }
    await ctx.close();
  }));
}finally{await browser.close();}
fs.writeFileSync(path.join(OUT,phase+'.json'),JSON.stringify({records,failures,errors},null,2)+'\n');
if(failures.length||errors.length){process.stdout.write(JSON.stringify({failures,errors},null,2)+'\n');process.exitCode=1;}
