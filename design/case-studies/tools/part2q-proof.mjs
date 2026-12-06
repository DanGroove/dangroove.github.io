import fs from 'node:fs';
import path from 'node:path';
import {chromium,DATA} from './drive.mjs';
import {ROOT} from './pack.mjs';

const OUT=process.env.OUT;
if(!OUT)throw Error('Set OUT to RUN/2q');
process.env.TMPDIR=OUT;
const phase=process.argv[2];
if(!['before','after'].includes(phase))throw Error('Supply before or after');
const base='file://'+path.join(phase==='before'?path.join(OUT,'before'):path.join(ROOT,'dist'),'case-studies.html');
const browser=await chromium.launch({headless:true});
const ids=process.env.CASES?process.env.CASES.split(','):DATA.ROW;
const previous=process.env.CASES&&fs.existsSync(path.join(OUT,phase+'.json'))?JSON.parse(fs.readFileSync(path.join(OUT,phase+'.json'),'utf8')):{records:[],failures:[],errors:[]};
const records=previous.records.filter(r=>!ids.includes(r.id)),failures=previous.failures.filter(f=>!ids.some(id=>f.startsWith(id+'/'))),errors=previous.errors;
const shown='.a-case:not([hidden])';
const check=(ok,msg)=>{if(!ok)failures.push(msg);};
const save=()=>fs.writeFileSync(path.join(OUT,phase+'.json'),JSON.stringify({records,failures,errors},null,2)+'\n');
async function fresh(p,id,review){
  await p.goto(base+(review?'?review':'')+'#'+id);
  await p.locator(shown+'[data-case="'+id+'"]').waitFor();
  await p.evaluate(()=>document.fonts.ready);
  await p.waitForTimeout(1150);
}
async function press(p,selector,phone){
  const b=await p.locator(selector).boundingBox(),v=p.viewportSize();
  if(!b||b.x<0||b.y<0||b.x+b.width>v.width+.5||b.y+b.height>v.height+.5)throw Error('Input outside viewport: '+selector);
  if(phone)await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);
  else await p.mouse.click(b.x+b.width/2,b.y+b.height/2);
  await p.waitForTimeout(1150);
}
async function snapshot(p){
  return p.evaluate(()=>{
    const el=document.querySelector('.a-case:not([hidden])'),brief=el.querySelector('.a-bed-in > .lede'),took=el.querySelector('.a-took p:last-child');
    const clone=el.cloneNode(true);
    clone.querySelector('.a-bed-in > .lede').textContent='[BRIEF]';
    clone.querySelector('.a-took p:last-child').textContent='[TOOK]';
    return {
      brief:brief.textContent,took:took.textContent,
      lineDrafts:[brief,took].map(e=>e.matches('.d')||!!e.querySelector('.d')),
      pageDrafts:[...document.querySelectorAll('.d')].map(e=>e.textContent),
      caseDrafts:[...el.querySelectorAll('.d')].map(e=>e.textContent),
      text:el.textContent,otherText:clone.textContent
    };
  });
}
try{
  await Promise.all([[1440,900],[390,844]].map(async([width,height])=>{
    const phone=width===390,ctx=await browser.newContext({viewport:{width,height},hasTouch:phone,isMobile:phone,deviceScaleFactor:1});
    const p=await ctx.newPage();
    p.on('pageerror',e=>errors.push(width+': '+e.message));
    p.on('console',m=>{if(m.type()==='error')errors.push(width+': '+m.text());});
    p.on('requestfailed',r=>errors.push(width+': '+r.url()+' '+r.failure()?.errorText));
    for(const id of ids){
      const c=DATA.CASES.find(c=>c.id===id),key=id+'/'+width,r={id,width,height};
      await fresh(p,id,true);r.review=await snapshot(p);
      r.labels=[await p.locator('.go-t').textContent()];
      for(let i=0;i<c.layers.length+2;i++){
        await press(p,'.go-next',phone);r.labels.push(await p.locator('.go-t').textContent());
      }
      r.bed=await p.locator(shown).evaluate(el=>{
        const pill=el.querySelector('.a-nextc'),box=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};
        const b=box(pill),go=box(document.querySelector('.go')),scrim=box(document.querySelector('.a-scrim'));
        const intersect=(a,b)=>a.x<b.right&&a.right>b.x&&a.y<b.bottom&&a.bottom>b.y;
        const radius=Math.min(parseFloat(getComputedStyle(pill).borderTopLeftRadius),b.width/2,b.height/2);
        let blocked=0,samples=0;
        for(let y=b.y+4;y<b.bottom-3;y+=4)for(let x=b.x+8;x<b.right-7;x+=4){
          const cx=Math.max(b.x+radius,Math.min(x,b.right-radius)),cy=Math.max(b.y+radius,Math.min(y,b.bottom-radius));
          if((x-cx)**2+(y-cy)**2>(radius-1)**2)continue;
          samples++;const hit=document.elementFromPoint(x,y);if(hit!==pill&&!pill.contains(hit))blocked++;
        }
        return {innerHeight:el.querySelector('.a-bed-in').getBoundingClientRect().height,pill:b,go,scrim,
          onScreen:b.x>=0&&b.y>=0&&b.right<=innerWidth&&b.bottom<=innerHeight,
          goOverlap:intersect(b,go),scrimOverlap:intersect(b,scrim),blocked,samples,
          label:pill.textContent,scroll:el.scrollTop};
      });
      check(r.bed.onScreen&&!r.bed.goOverlap&&!r.bed.scrimOverlap&&r.bed.blocked===0,key+': pill not clear');
      if(phase==='after')await p.screenshot({path:path.join(OUT,'bedrock-'+id+'-'+width+'.png')});
      await press(p,shown+' .a-nextc',phone);
      r.next={id:await p.locator(shown).getAttribute('data-case'),hash:await p.evaluate(()=>location.hash)};
      check(r.next.id===DATA.ROW[(DATA.ROW.indexOf(id)+1)%DATA.ROW.length],key+': Next chest destination');
      await fresh(p,id,false);r.public=await snapshot(p);
      records.push(r);save();
      process.stdout.write(phase+' '+key+' .d='+r.review.pageDrafts.length+' inner='+r.bed.innerHeight+' clear='+(!r.bed.blocked&&!r.bed.goOverlap&&!r.bed.scrimOverlap&&r.bed.onScreen)+'\n');
    }
    await ctx.close();
  }));
}finally{await browser.close();save();}
if(failures.length||errors.length){process.stdout.write(JSON.stringify({failures,errors},null,2)+'\n');process.exitCode=1;}
