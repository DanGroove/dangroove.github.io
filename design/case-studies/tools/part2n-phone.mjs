import {fs,path,chromium,OUT,sc,save,open,landingOpen} from './part2n-lib.mjs';
const phase=process.argv[2]||'after',records=[],failures=[],browser=await chromium.launch({headless:true});
const before=phase==='before'?null:JSON.parse(fs.readFileSync(path.join(OUT,'phone-before.json'),'utf8'));
try{
 for(const [w,h] of [[1920,890],[1440,900],[390,844],[360,740]])for(const entry of ['hash','click']){
  const {ctx,p,errors}=await open(browser,w,h,entry==='hash'?'spadina':'');
  try{
   if(entry==='click')await landingOpen(p);
   const data=await p.locator(sc).evaluate(c=>{
    const r=e=>e.getBoundingClientRect().toJSON(),screen=c.querySelector('.w-final .dev-scr'),im=screen.querySelector('img'),s=getComputedStyle(im),cs=getComputedStyle(screen),ib=r(im),sb=r(screen);
    const scale=Math.max(ib.width/im.naturalWidth,ib.height/im.naturalHeight);
    return{units:[...c.querySelectorAll('.w-final>.final-unit')].map(r),screen:sb,image:ib,natural:[im.naturalWidth,im.naturalHeight],src:im.getAttribute('src'),background:cs.backgroundColor,radius:parseFloat(cs.borderTopLeftRadius),fit:s.objectFit,position:s.objectPosition,scale,widthScale:sb.width/1080,drawn:[im.naturalWidth*scale,im.naturalHeight*scale],topRow:/^50% 0(?:px|%)$/.test(s.objectPosition)};
   });
   const rec={w,h,entry,...data,errors};
   await p.screenshot({path:path.join(OUT,`phone-${phase}-${w}-${entry}.png`)});
   if(before){
    const old=before.records.find(r=>r.w===w&&r.h===h&&r.entry===entry);
    rec.unitDelta=Math.max(...data.units.flatMap((u,i)=>['x','y','width','height'].map(k=>Math.abs(u[k]-old.units[i][k]))));
    rec.screenDelta=Math.max(...['x','y','width','height'].map(k=>Math.abs(data.image[k]-data.screen[k])));
    if(rec.unitDelta>.5||rec.screenDelta>.5||Math.abs(data.scale-data.widthScale)>1e-8||!data.topRow||data.natural[1]!==10806||errors.length)failures.push({w,entry,rec});
   }
   records.push(rec);console.log(phase,w,entry,'screen',data.screen.width,data.screen.height,'unit delta',rec.unitDelta);
  }finally{await ctx.close();}
 }
}finally{await browser.close();save('phone-'+phase,{records,failures});}
if(failures.length)process.exitCode=1;
