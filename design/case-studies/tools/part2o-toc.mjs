import {fs,path,chromium,OUT,sc,save,open,press,stable} from './part2o-lib.mjs';
import {readData} from './pack.mjs';
const records=[],failures=[],b=await chromium.launch({headless:true});
try{for(const [w,h] of [[1440,900],[390,844]])for(const c of readData().CASES){
 const {ctx,p,errors}=await open(b,w,h,c.id);
 try{
  await press(p,'.go-next');await p.waitForTimeout(1100);await stable(p);
  const facts=await p.locator(sc).evaluate(c=>({tools:[...c.querySelectorAll('.a-toc button')].map(e=>e.querySelector('span:nth-of-type(3)').textContent),replay:c.querySelectorAll('.a-tour').length}));
  const expected=c.layers.map(l=>l.tool);
  if(JSON.stringify(facts.tools)!==JSON.stringify(expected)||facts.replay!==(c.order==='process'?0:1)||errors.length)failures.push({w,id:c.id,facts,expected,errors});
  await p.screenshot({path:path.join(OUT,`toc-${c.id}-${w}.png`)});records.push({w,h,id:c.id,...facts,errors});
 }finally{await ctx.close();}
}}finally{await b.close();save('toc',{records,failures});}
console.log(JSON.stringify({views:records.length,failures:failures.length}));if(failures.length)process.exitCode=1;
