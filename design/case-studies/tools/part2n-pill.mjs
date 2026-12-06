import {fs,path,chromium,OUT,sc,save,open,press,stable} from './part2n-lib.mjs';
const phase=process.argv[2]||'after',records=[],failures=[],browser=await chromium.launch({headless:true});
const before=phase==='before'?null:JSON.parse(fs.readFileSync(path.join(OUT,'pill-before.json'),'utf8'));
const read=p=>p.locator('.go-next').evaluate(e=>{
 const s=getComputedStyle(e),a=e.querySelector('.arr'),as=getComputedStyle(a);
 return{box:e.getBoundingClientRect().toJSON(),shadow:s.boxShadow,outline:[s.outlineWidth,s.outlineStyle,s.outlineColor,s.outlineOffset],paper:s.backgroundColor,transform:s.transform,arrow:as.transform,focus:e.matches(':focus-visible'),label:e.textContent,current:document.querySelector('.h-item.cur')?.dataset.id,scroll:document.querySelector('.h-index').scrollTop,caseScroll:document.querySelector('.a-case:not([hidden])')?.scrollTop};
});
try{
 for(const [w,h] of [[1440,900],[390,844]])for(const stop of ['landing','chest','layer']){
  const {ctx,p,errors}=await open(browser,w,h,stop==='layer'?'spadina':'');
  try{
   if(stop==='chest'){await press(p,'.go-next');await p.waitForTimeout(1900);await stable(p,'.h-index');}
   if(stop==='layer'){for(let i=0;i<2;i++){await press(p,'.go-next');await p.waitForTimeout(1200);await stable(p);}}
   await p.mouse.move(1,1);await p.waitForTimeout(250);
   const rest=await read(p),stem=`pill-${phase}-${w}-${stop}`;
   const crop={x:Math.floor(rest.box.x)-8,y:Math.floor(rest.box.y)-8,width:Math.ceil(rest.box.width)+16,height:Math.ceil(rest.box.height)+16};
   await p.screenshot({path:path.join(OUT,stem+'-rest.png'),clip:crop});
   // Tab away and back from pointer focus; enter backward from the document.
   // This reaches the pill without tabbing through chests or changing the stop.
   let tabs=0;
   if(await p.locator('.go-next').evaluate(e=>e===document.activeElement)){
    await p.keyboard.press('Shift+Tab');await p.keyboard.press('Tab');tabs=2;
   }else do{await p.keyboard.press('Shift+Tab');tabs++;if(tabs>90)throw Error('Pill not reached by Tab');}while(!await p.locator('.go-next').evaluate(e=>e===document.activeElement));
   await p.waitForTimeout(300);
   const focus=await read(p);
   await p.screenshot({path:path.join(OUT,stem+'-focus.png'),clip:crop});
   const r=await p.locator('.go-next').boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.waitForTimeout(300);
   const hover=await read(p);let active;
   // Pointer/touch down is sampled before release so the native :active state is visible.
   await p.mouse.down();active=await read(p);await p.mouse.move(1,1);await p.mouse.up();
   const rec={w,h,stop,rest,focus,hover,active,tabs,crop,errors};
   const m=s=>s==='none'?[1,0,0,1,0,0]:s.slice(7,-1).split(',').map(Number);
   rec.nudge=Math.hypot(m(hover.arrow)[4]-m(rest.arrow)[4],m(hover.arrow)[5]-m(rest.arrow)[5]);
   if(before){
    const old=before.records.find(r=>r.w===w&&r.stop===stop);
    rec.sizeDelta=Math.max(...['width','height'].map(k=>Math.abs(rest.box[k]-old.rest.box[k])));
    if(rest.shadow!=='none'||!focus.focus||focus.outline[0]!=='2px'||focus.outline[3]!=='2px'||focus.outline[2]!==rest.paper||Math.abs(rec.nudge-2)>.01||active.transform!=='matrix(0.97, 0, 0, 0.97, 0, 0)'||rec.sizeDelta>.5||hover.arrow!==old.hover.arrow||active.transform!==old.active.transform||focus.label!==rest.label||focus.scroll!==rest.scroll||focus.caseScroll!==rest.caseScroll||focus.current!==rest.current||errors.length)failures.push(rec);
   }
   records.push(rec);console.log(phase,w,stop,'Tab',tabs,rest.shadow,'arrow',hover.arrow,'press',active.transform);
  }finally{await ctx.close();}
 }
}finally{await browser.close();save('pill-'+phase,{records,failures});}
if(failures.length)process.exitCode=1;
