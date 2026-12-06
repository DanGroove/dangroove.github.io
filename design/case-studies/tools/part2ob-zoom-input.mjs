import {chromium,OUT,sc,save,open,press,stable} from './part2ob-lib.mjs';
const phase=process.argv[2]||'after',records=[],failures=[],b=await chromium.launch({headless:true});
try{for(const [w,h] of [[1440,900],[390,844]])for(const id of ['spadina','hmc-report']){
 const {ctx,p,errors}=await open(b,w,h,id),s=sc+' .w-flip';
 try{
  for(let j=0;j<2;j++){await press(p,'.go-next');await p.waitForTimeout(1000);await stable(p);}
  await press(p,s+' .w-grow');await p.waitForTimeout(600);
  await press(p,s+' .zm-next');await p.waitForTimeout(120);await press(p,s+' .zm-x');await p.waitForTimeout(650);await stable(p);
  const read=()=>p.locator(s).evaluate(root=>({page:Number(root.dataset.page),turns:root.querySelectorAll('.w-turn').length,open:root.classList.contains('zm-open'),focus:document.activeElement.className,caption:root.querySelector('.w-cap .sr').textContent}));
  const interrupted=await read();if(interrupted.page!==1||interrupted.turns||interrupted.open)failures.push({id,w,interrupted});
  await press(p,s+' .w-grow');await p.waitForTimeout(600);
  await p.keyboard.press('ArrowRight');await p.waitForTimeout(1000);await stable(p);const keyed=await read();
  await press(p,s+' .zm-prev');await p.waitForTimeout(1000);await stable(p);const previous=await read();
  if(keyed.page!==2||previous.page!==1)failures.push({id,w,keyed,previous});
  if(w<720)await p.touchscreen.tap(4,40);else await p.mouse.click(4,80);
  await p.waitForTimeout(650);await stable(p);const veil=await read();
  if(veil.open||veil.page!==1||veil.turns)failures.push({id,w,veil});
  records.push({id,w,interrupted,keyed,previous,veil,errors});
  if(errors.length)failures.push({id,w,errors});
 }finally{await ctx.close();}
}}finally{await b.close();save('zoom-input-'+phase,{records,failures});}
console.log(JSON.stringify({records:records.length,failures:failures.length}));if(failures.length)process.exitCode=1;
