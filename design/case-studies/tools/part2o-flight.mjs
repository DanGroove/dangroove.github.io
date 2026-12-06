import {fs,path,chromium,OUT,sc,save,open,press,stable,ready,film} from './part2o-lib.mjs';
import {readData} from './pack.mjs';
const records=[],failures=[],browser=await chromium.launch({headless:true});
async function watch(p,name,action){
 const stopFilm=await film(p,name);
 await p.evaluate(()=>{window.__oFrames=[];window.__oStop=false;const t0=performance.now(),r=e=>e?.getBoundingClientRect().toJSON();const tick=()=>{
 const fly=document.querySelector('img.cover-flight'),frame=document.querySelector('.cover-flight-frame'),unit=document.querySelector('.a-case:not([hidden]) [data-fly]');
 window.__oFrames.push({t:performance.now()-t0,picture:r(fly),frame:r(frame),proxy:r(frame?.querySelector('img')),opacity:frame?Number(getComputedStyle(frame).opacity):null,clipRadius:fly?parseFloat(getComputedStyle(fly).borderBottomLeftRadius):null,naturalWidth:fly?.naturalWidth,browser:!!frame?.querySelector('.w-win'),frameRadius:frame?.querySelector('.w-win')?parseFloat(getComputedStyle(frame.querySelector('.w-win')).borderBottomLeftRadius):null,settledRadius:unit?.matches('.w-win')?parseFloat(getComputedStyle(unit).borderBottomLeftRadius):null,settled:r(unit),settledVisibility:unit&&getComputedStyle(unit).visibility,decoded:fly?fly.complete&&fly.naturalWidth>0:true});if(!window.__oStop)requestAnimationFrame(tick);
 };requestAnimationFrame(tick);});
 await action();await p.waitForTimeout(1300);await p.evaluate(()=>window.__oStop=true);
 const frames=await p.evaluate(()=>window.__oFrames),filmFrames=await stopFilm();
 return {frames,filmFrames};
}
function analyze(record,framed,home){
 const flies=record.frames.filter(f=>f.picture),paired=flies.filter(f=>f.proxy),maxFollow=Math.max(0,...paired.flatMap(f=>['x','y','width','height'].map(k=>Math.abs(f.picture[k]-f.proxy[k]))));
 const last=paired.at(-1),settled=record.frames.findLast(f=>!f.picture&&f.settled&&f.settledVisibility==='visible');
 const landing=!home&&last&&settled?Math.max(...['x','y','width','height'].map(k=>Math.abs(last.frame[k]-settled.settled[k]))):0;
 const cornerLanding=!home&&last?.browser&&settled?Math.abs(last.clipRadius*last.picture.width/last.naturalWidth-settled.settledRadius):0;
 const frameCornerLanding=!home&&last?.browser&&settled?Math.abs(last.frameRadius-settled.settledRadius):0;
 const op=paired.map(f=>f.opacity),wrongOpacity=op.slice(1).some((v,i)=>home?v>op[i]+.001:v<op[i]-.001);
 const metrics={flyFrames:flies.length,paired:paired.length,maxFollow,landing,cornerLanding,frameCornerLanding,firstOpacity:op[0],lastOpacity:op.at(-1),wrongOpacity,filmFrames:record.filmFrames};
 if(!flies.length||framed&&(paired.length!==flies.length||maxFollow>.5||landing>.5||cornerLanding>.5||frameCornerLanding>.5||wrongOpacity||(!home&&op.at(-1)<.999)||(home&&op[0]<.95))||record.frames.some(f=>!f.decoded))failures.push({name:record.name,metrics});
 return metrics;
}
try{for(const [w,h] of [[1440,900],[390,844]])for(const id of ['buildings','move','spadina','hmc-website']){
 const {ctx,p,errors}=await open(browser,w,h);
 try{
 await press(p,'.go-next');await p.waitForTimeout(1900);await stable(p,'.h-index');
 for(let j=0;j<readData().ROW.indexOf(id);j++){await p.keyboard.press('ArrowRight');await p.waitForTimeout(150);}
 await p.waitForTimeout(850);await stable(p,'.h-index');
 const out={name:`D-${id}-${w}-out`,...await watch(p,`D-${id}-${w}-out`,()=>press(p,`.h-item[data-id="${id}"] .pill`))};
 await ready(p);out.metrics=analyze(out,id!=='spadina',false);records.push({w,h,id,direction:'out',...out,errors});
 const home={name:`D-${id}-${w}-home`,...await watch(p,`D-${id}-${w}-home`,()=>press(p,sc+' .a-back'))};
 home.metrics=analyze(home,id!=='spadina',true);records.push({w,h,id,direction:'home',...home,errors});
 if(errors.length)failures.push({id,w,errors});console.log(id,w,JSON.stringify([out.metrics,home.metrics]));save('flight',{records,failures});
 }finally{await ctx.close();}
}}finally{await browser.close();save('flight',{records,failures});}
console.log(JSON.stringify({flights:records.length,failures:failures.length}));if(failures.length)process.exitCode=1;
