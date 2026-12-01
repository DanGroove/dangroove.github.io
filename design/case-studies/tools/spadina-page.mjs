import path from 'node:path';
import {chromium,open,wait,OUT,write} from './drive.mjs';
const browser=await chromium.launch(),c=await open(browser,1416,900,7,{deviceScaleFactor:2}),p=c.p,errors=[],failures=[],records=[];
try{
 await c.ctx.unroute('**/*');await c.ctx.route('**/*',r=>r.request().url().startsWith('file://'+path.resolve('design/case-studies')+'/')||r.request().url().startsWith('data:')?r.continue():r.abort());await p.goto('file://'+path.resolve('design/case-studies/scenes/demo.html')+'?capture=large');await wait(p,650);
 const selector='.large-card:first-child',q=await p.locator(selector+' .sc-scene').boundingBox(),cdp=await c.ctx.newCDPSession(p);
 async function quad(sel){const {root}=await cdp.send('DOM.getDocument'),{nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:sel}),{quads}=await cdp.send('DOM.getContentQuads',{nodeId});return quads[0];}
 for(const hover of [false,true]){
  if(hover){await p.mouse.move(q.x+q.width/2,q.y+q.height/2);await wait(p,1200);}else await p.mouse.move(1405,5);
  const full=await quad(selector+' .sc-page-face'),crop=await quad(selector+' .sc-cover-crop'),f=1740/2001;
  const expected=[full[0],full[1],full[2],full[3],full[2]+(full[4]-full[2])*f,full[3]+(full[5]-full[3])*f,full[0]+(full[6]-full[0])*f,full[1]+(full[7]-full[1])*f];
  const error=Math.max(...[0,2,4,6].map(i=>Math.hypot(crop[i]-expected[i],crop[i+1]-expected[i+1])));
  const images=await p.locator(selector+' .sc-flyer-cover').evaluate(e=>({background:getComputedStyle(e).backgroundColor,images:[...e.querySelectorAll('img')].map(im=>({src:im.getAttribute('src'),w:im.naturalWidth,h:im.naturalHeight,opacity:getComputedStyle(im).opacity}))}));
  if(error>1)failures.push('crop alignment '+error);if(parseFloat(images.background.split(',').at(-1))!==0)failures.push('added paper background');if(images.images[0].h!==2001||images.images[1].h!==1740)failures.push('wrong artwork');
  records.push({hover,rect:q,error,full,crop,images});await p.screenshot({path:path.join(OUT,'shots-2e','spadina-page-'+(hover?'hover':'rest')+'.png')});
 }
 await cdp.detach();
}finally{errors.push(...c.errors);await c.ctx.close();await browser.close();}
write('spadina-page.json',{records,errors,failures,browserClosed:true});console.log(JSON.stringify({records:records.map(r=>({hover:r.hover,error:r.error,images:r.images})),errors,failures}));if(errors.length||failures.length)process.exitCode=1;
