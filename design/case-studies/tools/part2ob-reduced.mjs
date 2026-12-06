import {chromium,BASE,sc,save,press,stable} from './part2ob-lib.mjs';
const records=[],failures=[],browser=await chromium.launch({headless:true});
try{for(const [w,h] of [[390,844],[360,740],[768,1024],[1440,900]])for(const id of ['spadina','hmc-report']){
 const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<720,isMobile:w<720,reducedMotion:'reduce'}),p=await ctx.newPage(),s=sc+' .w-flip';
 try{
  await p.goto(BASE+'?review#'+id);await p.waitForSelector(sc);
  for(let j=0;j<2;j++){await press(p,'.go-next');await p.waitForTimeout(150);await stable(p);}
  await p.waitForFunction(()=>document.querySelector('.a-case:not([hidden]) .w-flip')?.closest('.a-row').classList.contains('piece-ready'));
  await press(p,s+' .w-grow');await stable(p);await press(p,s+' .zm-next');
  const record=await p.locator(s).evaluate(root=>({page:Number(root.dataset.page),turns:root.querySelectorAll('.w-turn').length,caption:root.querySelector('.w-cap .sr').textContent,zoom:root.querySelector('.zm-cap').textContent}));
  records.push({w,h,id,...record});if(record.page!==1||record.turns||!record.zoom.includes(record.caption))failures.push({w,id,record});
 }finally{await ctx.close();}
}}finally{await browser.close();save('reduced',{records,failures});}
console.log(JSON.stringify({records:records.length,failures}));if(failures.length)process.exitCode=1;
