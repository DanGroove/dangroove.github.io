import fs from 'node:fs';
import path from 'node:path';
import {geometry,soilInk} from './margin-tools.mjs';
import {chromium,open,next,click,label,wait,rowState,settleRow,OUT,URL,DATA,UI,write,PHASE} from './drive.mjs';
const browser=await chromium.launch(),records=[],errors=[],folder='margins-'+PHASE;let ink;
fs.mkdirSync(path.join(OUT,folder),{recursive:true});
async function ready(p,rm){await next(p,rm?150:3200);if(await label(p)===UI.keep)await next(p);await settleRow(p);}
async function run(dsf,rm){const actual=await open(browser,1416,900,7,{deviceScaleFactor:dsf,reducedMotion:rm?'reduce':'no-preference'}),control=await open(browser,1416,900,7,{deviceScaleFactor:dsf,reducedMotion:rm?'reduce':'no-preference'}),p=actual.p,ref=control.p,cache=new Map();let index=0;
 async function capture(method){await wait(p,rm?60:1100);await settleRow(p);const state=await rowState(p),meta=await geometry(p),first=state.trackStop;if(!ink)ink=await soilInk(p);
  let base=cache.get(first);if(!base){const ids=[...DATA.ROW.slice(first),...DATA.ROW.slice(0,first)];await ref.goto('about:blank');await ref.goto(URL+'?review&row='+ids.join(','));await wait(ref,450);await ready(ref,rm);const file=`pointer-${dsf}-${rm}-camera-${first}-control.png`;await ref.screenshot({path:path.join(OUT,folder,file)});base={file,geometry:await geometry(ref)};cache.set(first,base);}
  const file=`pointer-${dsf}-${rm}-${index++}-${method}.png`;await p.screenshot({path:path.join(OUT,folder,file)});records.push({w:1416,h:900,dsf,rm,method,current:state.currentIndex,state,file,geometry:meta,control:base});
 }
 async function pull(dx){const y=(await geometry(p)).exclude[0][1]-1,x=dx>0?180:1130;await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y+2,{steps:15});await p.mouse.up();}
 try{await ready(p,rm);await capture('start');for(let i=0;i<3;i++){await click(p,'.h-edge-right');await capture('arrow-right-'+i);}for(let i=0;i<3;i++){await click(p,'.h-edge-left');await capture('arrow-left-'+i);}
 await pull(-350);await capture('drag350');await pull(-800);await capture('drag800');await pull(800);await capture('drag-back');
 await p.mouse.move(700,194);await p.mouse.wheel(200,0);await capture('wheel');await wait(p,450);await p.keyboard.down('Shift');await p.mouse.wheel(0,200);await p.keyboard.up('Shift');await capture('shift-wheel');
 }catch(e){errors.push(e.stack);}finally{errors.push(...actual.errors,...control.errors);await actual.ctx.close();await control.ctx.close();}
}
let at=0;const specs=[[1,false],[1.25,false],[1,true],[1.25,true]];
try{async function worker(){while(at<specs.length){const [dsf,rm]=specs[at++];await run(dsf,rm);}}const done=await Promise.allSettled(Array.from({length:Number(process.env.WORKERS||2)},()=>worker()));for(const r of done)if(r.status==='rejected')errors.push(r.reason.stack);}finally{await browser.close();}
write('mouse-margins.json',{records,errors,ink});console.log(`${records.length} new-input pixel pairs; ${errors.length} errors`);if(errors.length)process.exitCode=1;
