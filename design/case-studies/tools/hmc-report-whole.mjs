import fs from 'node:fs';
import path from 'node:path';
import {chromium,open,wait,OUT,URL,query,DATA} from './drive.mjs';

const browser=await chromium.launch(),records=[],failures=[],errors=[];
const folder=path.join(OUT,'shots-2e');
fs.mkdirSync(folder,{recursive:true});
const pages=DATA.CASES.find(c=>c.id==='hmc-report').layers.find(l=>l.id==='report').pages;
const check=(ok,message)=>{if(!ok)failures.push(message);};
try{
 for(const [width,height,touch]of [[1416,900,false],[412,730,true]]){
  const c=await open(browser,width,height,7,{hasTouch:touch,isMobile:touch}),p=c.p;
  const press=async selector=>{
   const r=await p.locator(selector).boundingBox();
   if(!r)throw Error('Missing input target '+selector);
   if(touch)await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);
   else await p.mouse.click(r.x+r.width/2,r.y+r.height/2);
  };
  try{
   await p.goto(URL+query(7)+'#hmc-report');await wait(p,650);
   await press('.go-next');await wait(p,1800);
   const book='.a-case:not([hidden]) .a-row[data-stage="report"] .w-flip';
   for(let i=0;i<pages.length;i++){
    await p.locator(book+' .w-pg.cur img').waitFor({state:'visible'});
    await p.waitForFunction(selector=>{const im=document.querySelector(selector);return im?.complete&&im.naturalWidth>0;},book+' .w-pg.cur img');
    const drawn=await p.locator(book).evaluate(el=>{
     const im=el.querySelector('.w-pg.cur img'),sheet=im.closest('.w-sheet'),view=el.querySelector('.w-flip-view');
     const rect=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom};};
     return {src:im.getAttribute('src'),naturalWidth:im.naturalWidth,naturalHeight:im.naturalHeight,image:rect(im),sheet:rect(sheet),view:rect(view),fit:getComputedStyle(im).objectFit,caption:el.querySelector('.w-cap').textContent};
    });
    drawn.widthError=Math.abs(drawn.image.width-drawn.image.height*drawn.naturalWidth/drawn.naturalHeight);
    drawn.heightError=Math.abs(drawn.image.height-drawn.image.width*drawn.naturalHeight/drawn.naturalWidth);
    check(drawn.src.endsWith('/'+pages[i][1]+'.webp'),width+' page '+i+' artwork');
    check(drawn.naturalWidth>0&&drawn.widthError<=.5&&drawn.heightError<=.5,width+' page '+i+' natural shape');
    check(drawn.sheet.x>=drawn.view.x-.5&&drawn.sheet.y>=drawn.view.y-.5&&drawn.sheet.right<=drawn.view.right+.5&&drawn.sheet.bottom<=drawn.view.bottom+.5,width+' page '+i+' whole inside view');
    check(drawn.image.x>=-.5&&drawn.image.y>=-.5&&drawn.image.right<=width+.5&&drawn.image.bottom<=height+.5,width+' page '+i+' whole on screen');
    records.push({width,height,touch,page:i+1,...drawn});
    await p.screenshot({path:path.join(folder,`hmc-report-whole-${width}-page-${i+1}.png`)});
    if(i<pages.length-1){await press(book+' .w-next');await wait(p,500);}
   }
   check(!c.requests.some(u=>/\/hmc-r[234]\.webp(?:[?#]|$)/.test(u)),width+' no retired crop requests');
  }finally{errors.push(...c.errors);await c.ctx.close();}
 }
}finally{await browser.close();}
const report={records,failures,errors,browserClosed:true};
fs.writeFileSync(path.join(OUT,'hmc-report-whole.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({pages:records.length,maxWidthError:Math.max(...records.map(r=>r.widthError)),maxHeightError:Math.max(...records.map(r=>r.heightError)),failures,errors,browserClosed:true}));
if(failures.length||errors.length)process.exitCode=1;
