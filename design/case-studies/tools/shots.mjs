import {chromium,open,next,click,wait,shot,write,URL,DATA} from './drive.mjs';
const browser=await chromium.launch(),records=[],errors=[];
try{for(const[w,h]of [[1920,950],[412,730]]){const c=await open(browser,w,h),p=c.p;try{
 await p.goto(URL+'?review#spadina');await wait(p,600);await next(p,1700);await click(p,'.a-case:not([hidden]) [data-stage="web"] .w-tile');await wait(p,650);await shot(p,`grown-${w}x${h}`);records.push({test:w+' grown',rectangle:await p.locator('.zm-on').boundingBox()});await p.keyboard.press('Escape');
 await p.goto(URL+'?review#lennietv');await wait(p,600);await next(p,1700);await next(p,1700);await shot(p,`lennietv-${w}x${h}-clip-tiles`);records.push({test:w+' clip tiles',count:await p.locator('.a-case:not([hidden]) [data-stage="show"] .w-clip').count()});
 }finally{errors.push(...c.errors);await c.ctx.close();}}
 const c=await open(browser,1440,900),p=c.p;try{await p.goto(URL+'?review#hmc-website');await wait(p,650);await next(p,1900);await wait(p,2400);await click(p,'.a-case:not([hidden]) .w-long-go');await wait(p,2000);await click(p,'.a-case:not([hidden]) .w-long-go');await wait(p,200);await shot(p,'hmc-website-1440x900-long-part-way');records.push({test:'long part way',position:await p.locator('.a-case:not([hidden]) .w-long-pos').textContent()});}finally{errors.push(...c.errors);await c.ctx.close();}
}finally{await browser.close();}
write('review-shots.json',{records,errors});if(errors.length)process.exitCode=1;
