// 2026-12-07, NOTES-1207: selected content frames check entrances and timeline dates, never elapsed performance.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
const S='/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad';
const O=join(S,'codex/notes1207'), label=process.argv[2]||'build', root=resolve(process.argv[3]||(label==='before'?join(S,'crit37/v37s1'):'dist'));
const require=createRequire(join(S,'crit37/r1/integrity/s/lib.cjs')), {chromium}=require('playwright');
const clock=readFileSync(new URL('./sideways-test.mjs',import.meta.url),'utf8').match(/const clock = (`[^\n]+`);/)[1];
const clockSource=Function('return '+clock)();
const failures=[], errors=[], results=[];
const check=(yes,message)=>{if(!yes)failures.push(message);};
const old=label==='before'?null:JSON.parse(readFileSync(join(O,'notes-before.json'),'utf8'));
mkdirSync(join(O,'pics'),{recursive:true});
const selected=process.env.NOTES_CASES?.split(',');
for(const [w,h] of [[1440,900],[390,844]]) {
 if(selected&&!selected.includes(String(w)))continue;
 const key=`${w}x${h}`, browser=await chromium.launch({timeout:60000,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try {
  const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,hasTouch:w<641,isMobile:w<641,reducedMotion:'no-preference'});
  await ctx.route(/^https?:/,r=>r.abort()); await ctx.addInitScript(clockSource);
  const p=await ctx.newPage(); p.on('pageerror',e=>errors.push(key+' '+e.message));
  await p.route('file://**',async r=>{
   if(!new URL(r.request().url()).pathname.endsWith('.html'))return r.continue();
   let src=readFileSync(new URL(r.request().url()),'utf8'), at=src.indexOf('// ---- main.mjs ----'),end=src.indexOf('</script>',at);
   src=src.slice(0,end)+'\nglobalThis.__notes={STOPS,STOP_DATES,PIECES,dateAt,progressForDate,progressForStop,yearOf,TOTAL_P,DATE_NOW,TL,SC};\n'+src.slice(end);
   await r.fulfill({body:src,contentType:'text/html'});
  });
  await p.goto('file://'+join(root,'journey-joined.html')+'?t');
  await p.waitForFunction(()=>window.__jm&&window.__notes,null,{timeout:60000});
  const adv=ms=>p.evaluate(ms=>__vc.advance(ms),ms), present=()=>p.evaluate(()=>__vc.present());
  await p.evaluate(()=>document.fonts.ready);await adv(6000);
  for(let n=0;n<240&&!(await p.evaluate(()=>!!window.__heroJoin?.stars?.count));n++){await p.waitForTimeout(25);await adv(100);}
  await present();
  const cdp=await ctx.newCDPSession(p);
  // Native input presses the rendered centre; entrances keep the existing press lock and pointer events.
  const press=async selector=>{
   const [x,y]=await p.locator(selector).evaluate(e=>{const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2];});
   if(w<641){await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
   else await p.mouse.click(x,y);
   await present();
  };
  const land=async()=>{await adv(100);for(let n=0;n<500&&await p.evaluate(()=>__jm.moving);n++)await adv(50);check(!await p.evaluate(()=>__jm.moving),key+' move finished');};
  const dragProbe=async()=>{
  // A real pointer drag samples its requested date while held; releasing retains the ordinary snap behaviour.
  await p.evaluate(()=>{window.__captureEntrance=false;for(const a of window.__entrances?.at(-1)||[])a.finish();__jm.go('map',{instant:true});});await adv(3000);await present();
  const drag=await p.evaluate(()=>{const {TL,DATE_NOW}=__notes;return{x:TL.viewRect.left+TL.viewW*.3,y:TL.el.getBoundingClientRect().bottom-4,viewX:TL.viewRect.left,trackW:TL.trackW,phone:__notes.TL.trackW!==__notes.TL.viewW&&innerWidth<641,date:TL.lastDate,now:DATE_NOW};});
  // Native pointer coordinates avoid subpixel rounding in the injected input, and the phone gesture moves forward in date.
  await p.evaluate(()=>{window.__dragInput={};document.addEventListener('pointerdown',e=>window.__dragInput.start=e.clientX,{once:true,capture:true});document.addEventListener('pointermove',e=>window.__dragInput.end=e.clientX,{capture:true});});
  await p.mouse.move(drag.x,drag.y);await p.mouse.down();await p.mouse.move(drag.x+(drag.phone?-40:40),drag.y,{steps:8});await adv(100);await present();
  const dragResult=await p.evaluate(()=>({P:__jm.P,date:__notes.dateAt(__jm.P),dateStart:__notes.TL.dateStart,input:window.__dragInput}));
  dragResult.expected=drag.phone?dragResult.dateStart-(dragResult.input.end-dragResult.input.start)/drag.trackW*(drag.now-2016):2016+(dragResult.input.end-drag.viewX)/drag.trackW*(drag.now-2016);
  check(Math.abs(dragResult.date-dragResult.expected)<1e-7,key+' real timeline drag lands on requested date');await p.mouse.up();await land();return dragResult;
  };
  if(process.env.NOTES_DRAG_ONLY){results.push({key,drag:await dragProbe()});await cdp.detach();await ctx.close();continue;}
  // Pause only entrance animations at their first painted frame, then sample each display frame explicitly.
  const armEntrance=()=>p.evaluate(()=>{
   window.__entrances=[];window.__captureEntrance=true;
   new MutationObserver(()=>{const go=document.querySelector('.go');if(!window.__captureEntrance||!go?.classList.contains('go-reveal')||go.__captured)return;go.__captured=true;const a=go.getAnimations({subtree:true}).filter(a=>['goReveal','goRevealEnd','goRise'].includes(a.animationName));for(const q of a){q.pause();q.currentTime=0;}window.__entrances.push(a);}).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['class']});
  });
  await armEntrance();
  const entrance=async name=>{
   await present();
   const samples=[];
   for(let n=0;n<=36;n++) {
    const t=n*1000/60;
    samples.push(await p.evaluate(t=>{
     const a=window.__entrances?.at(-1)||[];for(const q of a)q.currentTime=Math.min(t,q.effect.getComputedTiming().endTime);
     const read=selector=>{const e=document.querySelector(selector),s=getComputedStyle(e);return {opacity:+s.opacity,translate:s.translate,transform:s.transform,shine:e.classList.contains('go-shining')};};
     return {t,back:read('.go-back'),next:read('.go-next'),rowOpacity:+getComputedStyle(document.querySelector('.go')).opacity,rowTransform:getComputedStyle(document.querySelector('.go')).transform,animations:a.map(q=>({name:q.animationName,target:q.effect.target.className,end:q.effect.getComputedTiming().endTime,delay:q.effect.getTiming().delay,duration:q.effect.getTiming().duration}))};
    },t));
    await present();
   }
   const a=samples[0], b=samples.at(-1), mid=samples[3], number=v=>v==='none'?0:parseFloat(v.split(' ').at(-1));
   check(samples.every(s=>s.rowTransform===a.rowTransform),key+' '+name+' row centring transform retained');
   check(a.back.opacity===0&&a.next.opacity===0&&number(a.back.translate)===14&&number(a.next.translate)===14,key+' '+name+' both start 14px below and transparent');
   check(mid.back.opacity>0&&mid.next.opacity===0,key+' '+name+' back leads next');
   check(b.back.opacity===1&&b.next.opacity===1&&number(b.back.translate)===0&&number(b.next.translate)===0,key+' '+name+' buttons land opaque at rest');
   check(a.animations.some(q=>q.name==='goRise'&&q.duration===500&&q.delay===80&&q.target.includes('go-next')),key+' '+name+' 500ms next entrance with 80ms lead');
   check(!samples.filter(s=>s.t<580).some(s=>s.next.shine),key+' '+name+' first shine waits for landing');
   await p.evaluate(()=>{window.__captureEntrance=false;for(const a of window.__entrances?.at(-1)||[])a.finish();});await present();
   const after=await p.evaluate(()=>({reveal:document.querySelector('.go').classList.contains('go-reveal'),shine:document.querySelector('.go-next').classList.contains('go-shining')}));
   check(!after.reveal,key+' '+name+' row reveal completes');
   if(name==='map')check(after.shine,key+' first shine starts after Set out lands');
   return {name,samples,after};
  };
  await press('.jm-start'); await land();
  check(await p.evaluate(()=>__jm.P===__jm.beats.find(b=>b.id==='map').P),key+' real hero press reaches overview');
  const record={key,entrances:[await entrance('map')],stops:[]};console.log(key+' map entrance sampled');
  // Dense whole-trip and inverse samples identify a backwards date independently of the rendered star.
  record.dates=await p.evaluate(()=>{
   const {dateAt,progressForDate,progressForStop,STOP_DATES,PIECES,STOPS,TOTAL_P,yearOf,DATE_NOW}=__notes;
   let prior=dateAt(0),drops=0,maxInverseError=0;for(let n=1;n<=100000;n++){const d=dateAt(TOTAL_P*n/100000);if(d<prior-1e-10)drops++;prior=d;}
   for(let n=0;n<=2000;n++){const d=STOP_DATES[0][0]+(DATE_NOW-STOP_DATES[0][0])*n/2000;maxInverseError=Math.max(maxInverseError,Math.abs(dateAt(progressForDate(d))-d));}
   return {drops,samples:100001,maxInverseError,stops:STOPS.map((s,i)=>({id:s.id,dates:STOP_DATES[i],rest:dateAt(progressForStop(i)),pieces:PIECES.slice(i*2,i*2+2),inside:s.spans.some(sp=>dateAt(progressForStop(i))>=yearOf(sp[0])&&dateAt(progressForStop(i))<=yearOf(sp[1],1))}))};
  });
  check(record.dates.drops===0,key+' dateAt monotonic');check(record.dates.maxInverseError<1e-8,key+' progressForDate inverse');
  if(old)for(const row of record.dates.stops.filter(r=>r.id!=='hmc1')){const before=old.results.find(r=>r.key===key).dates.stops.find(r=>r.id===row.id);check(JSON.stringify(row)===JSON.stringify(before),key+' '+row.id+' dates, rest and pieces unchanged');}
  for(const row of record.dates.stops){
   await press('.go-next');await land();await adv(3000);await present();
   const state=await p.evaluate(id=>{
    const {TL,STOPS,dateAt}=__notes,i=STOPS.findIndex(s=>s.id===id),head=TL.head.getBoundingClientRect(),x=head.x+head.width/2;
    const bars=[...document.querySelectorAll('.tl-blk[data-i="'+i+'"]')].map(e=>{const b=e.getBoundingClientRect();return{x:b.x,right:b.right};});
    return {id,P:__jm.P,date:dateAt(__jm.P),x,bars,inside:bars.some(b=>x>=b.x-1&&x<=b.right+1),open:document.querySelector('#stop-'+id).dataset.state==='open'};
   },row.id);
   check(row.inside&&state.inside&&state.open,key+' '+row.id+' rest star inside own span and bar');record.stops.push(state);console.log(key+' '+row.id+' rest '+state.date);
  }
  // The end row is reached by a real Next from the X, and gets the same child entrance.
  await press('.go-next');await land();await adv(3000);
  await p.evaluate(()=>{window.__captureEntrance=true;document.querySelector('.go').__captured=false;});
  await press('.go-next');await land();record.entrances.push(await entrance('end'));
  await p.screenshot({path:join(O,'pics',label+'-'+key+'-end-row.png')});
  // A second real hero journey presses Set out midway through its entrance, while it remains interactive.
  await p.reload();await p.waitForFunction(()=>window.__jm&&window.__notes,null,{timeout:60000});
  await p.evaluate(()=>document.fonts.ready);await adv(6000);
  for(let n=0;n<240&&!(await p.evaluate(()=>!!window.__heroJoin?.stars?.count));n++){await p.waitForTimeout(25);await adv(100);}
  await armEntrance();await present();
  await press('.jm-start');await land();
  await p.evaluate(()=>{for(const a of window.__entrances?.at(-1)||[])a.currentTime=200;});await present();
  record.pressDuring=await p.evaluate(()=>({reveal:document.querySelector('.go').classList.contains('go-reveal'),opacity:+getComputedStyle(document.querySelector('.go-next')).opacity,translate:getComputedStyle(document.querySelector('.go-next')).translate}));
  check(record.pressDuring.reveal&&record.pressDuring.opacity>0&&record.pressDuring.opacity<1,key+' Set out is mid-entrance at press');
  await press('.go-next');await land();record.pressDuring.destination=await p.evaluate(()=>__jm.P);
  check(await p.evaluate(()=>__jm.P===__jm.beats.find(b=>b.id==='laurier').P),key+' press during entrance reaches Laurier');
  record.drag=await dragProbe();
  // At rest the full timeline is fitted, so the separated 2020 HMC bar remains a real press target.
  await p.evaluate(()=>__jm.go('mohawk',{instant:true}));await adv(3000);await present();
  await press('.tl-blk[data-i="1"] >> nth=1');await land();
  record.barPress=await p.evaluate(()=>({P:__jm.P,hmc:__jm.beats.find(b=>b.id==='hmc1').P}));check(record.barPress.P===record.barPress.hmc,key+' 2020 HMC bar goes to HMC Connections');
  results.push(record);await cdp.detach();await ctx.close();
 }catch(e){failures.push(key+' '+e.stack);}finally{await browser.close();}
}
check(!errors.length,'page errors: '+errors.join('; '));
writeFileSync(join(O,'notes-'+label+(process.env.NOTES_DRAG_ONLY?'-drag':'')+(selected?'-retry-'+selected.join('_'):'')+'.json'),JSON.stringify({label,root,results,failures,errors},null,2)+'\n');
console.log(JSON.stringify({label,results:results.map(r=>({key:r.key,dates:r.dates,pressDuring:r.pressDuring,drag:r.drag,barPress:r.barPress})),failures,errors},null,2));
if(failures.length)process.exitCode=1;
