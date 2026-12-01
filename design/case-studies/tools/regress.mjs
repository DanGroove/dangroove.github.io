import fs from 'node:fs';
import path from 'node:path';
import {ROOT} from './pack.mjs';
import {chromium,OUT,write,PHASE} from './drive.mjs';
import {serve} from './serve.mjs';
const server=await serve(path.join(ROOT,'dist'),0,process.env.NORANGE==='1'),browser=await chromium.launch(),records=[],errors=[],requests=[];
fs.mkdirSync(path.join(OUT,'runs-'+PHASE),{recursive:true});
const specs=[['t-zoom','spadina'],['t-clips','spadina'],['t-long','hmc-website'],['t-misc','oneburlington'],['t-row',''],['p-row',''],['p-case','buildings'],['t-ltv','lennietv'],['p-ltv','lennietv'],['x-focus','buildings'],['x-resize','spadina'],['x-wide',''],['x-tiles','lennietv']];
const windows=[[1440,900],[412,730],[1920,950],[768,1024]],jobs=windows.flatMap(([w,h])=>[false,true].flatMap(rm=>specs.map(([step,id])=>({w,h,rm,step,id})))).filter(j=>(!process.env.STEPS||process.env.STEPS.split(',').includes(j.step))&&(!process.env.WINDOWS||process.env.WINDOWS.split(',').includes(j.w+'x'+j.h))&&(!process.env.MOTION||process.env.MOTION===(j.rm?'reduce':'normal')));
const helper=fs.readFileSync(path.join(ROOT,'tools/steps/_h.js'),'utf8');let at=0;
try{async function worker(){while(at<jobs.length){const job=jobs[at++],{w,h,rm,step,id}=job,name=`${step}-${w}x${h}-${rm?'reduce':'normal'}${process.env.NORANGE?'-no-range':''}`,log=[],failures=[],cleanup=[];let walking=true;
 const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,hasTouch:w<960,isMobile:w<720,reducedMotion:rm?'reduce':'no-preference'}),p=await ctx.newPage();p.setDefaultTimeout(12000);
 p.on('pageerror',e=>failures.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')failures.push('CONSOLE '+m.text());});p.on('requestfailed',r=>(walking?failures:cleanup).push('REQFAIL '+r.url()+' '+r.failure()?.errorText));p.on('response',r=>{if(r.status()>=400)failures.push('HTTP '+r.status()+' '+r.url());});p.on('request',r=>{const u=r.url();requests.push({name,url:u});if(!u.startsWith(server.base+'/')&&!/^(data:|blob:)/.test(u))failures.push('OUTSIDE '+u);});
 try{
 await p.goto(server.base+'/case-studies.html?review'+(id?'#'+id:''));await p.waitForTimeout(650);
 const wait=ms=>p.waitForTimeout(ms),shot=n=>p.screenshot({path:path.join(OUT,'runs-'+PHASE,n+'.png')}),entry=(...a)=>log.push(a);
 async function clickInput(sel,opts={}){if(sel.includes('.w-clip-frame')&&await p.locator('.zm.on').count()&&!await p.locator(sel).first().evaluate(e=>e.classList.contains('zm-on'))){await p.keyboard.press('Escape');await wait(650);}const q=await p.locator(sel).evaluateAll(es=>{const e=es.find(e=>{const q=e.getBoundingClientRect();return e.offsetParent&&q.width&&q.left+q.width/2>=0&&q.right-q.width/2<=innerWidth&&q.top+q.height/2>=0&&q.bottom-q.height/2<=innerHeight;});if(!e)return null;const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2};});if(!q)throw Error('No visible input '+sel);if(sel.includes('.zm-veil')){q.x=2;q.y=40;}else if(opts.position){const b=await p.locator(sel).boundingBox();q.x=b.x+opts.position.x;q.y=b.y+opts.position.y;}await p.mouse.click(q.x,q.y);}
 async function tapInput(sel){const q=await p.locator(sel).boundingBox();if(!q)throw Error('No touch target '+sel);await p.touchscreen.tap(q.x+q.width/2,q.y+q.height/2);}
 async function focusInput(sel){for(let i=0;i<180;i++){if(await p.evaluate(s=>document.activeElement.matches(s),sel))return;await p.keyboard.press('Tab');await wait(35);}throw Error('Tab could not reach '+sel);}
 async function toBed(){for(let i=0;i<14;i++){if(await p.locator('.go-t').textContent()==='Back to the surface')return;await clickInput('.go-next');await wait(1650);}throw Error('Bedrock not reached');}
 async function goCase(hash){
  const wanted=hash.replace(/^#/,'');
  if(await p.locator('.zm.on').count()){await p.keyboard.press('Escape');await wait(600);}
  if(await p.locator('.a-case:not([hidden])').count()){await p.keyboard.press('Escape');await wait(900);}
  if(!wanted||wanted==='chests')return;
  const ix='.h-item[data-id="'+wanted+'"]';if(!await p.locator(ix).count())throw Error('Unknown real input route '+wanted);
  let l=await p.locator('.go-t').textContent();if(l==='Back to the surface'){await clickInput('.go-back');await wait(1000);l=await p.locator('.go-t').textContent();}
  if(l==='Dig here'){await clickInput('.go-next');await wait(3200);}
  if(await p.locator('.go-t').textContent()==='Keep digging'){await clickInput('.go-next');await wait(1000);}
  for(let i=0;i<12;i++){const q=await p.locator(ix).boundingBox();if(q.x>=4&&q.x+q.width<=p.viewportSize().width-4)break;await p.keyboard.press(q.x<4?'ArrowLeft':'ArrowRight');await wait(1050);}
  await clickInput(ix+' .pill');await wait(1000);
 }
 async function growClip(i){const f=`.a-row[data-stage="episodes"] .w-clip:nth-child(${i+1})`;if(await p.locator('.zm.on').count())await p.keyboard.press('Escape');await wait(650);const hidden=await p.locator(f+' .w-clip-home').evaluate(e=>getComputedStyle(e).display==='none');await clickInput(f+(hidden?' .w-clip-frame':' .w-clip-grow'));}
 const source=helper+'\n'+fs.readFileSync(path.join(ROOT,'tools/steps',step+'.js'),'utf8');
 await new Function('p','shot','wait','log','NAME','PHONE','clickInput','tapInput','focusInput','goCase','toBed','growClip','return (async()=>{'+source+'})()')(p,shot,wait,entry,name,w<960,clickInput,tapInput,focusInput,goCase,toBed,growClip);
 }catch(e){failures.push(e.stack);}finally{walking=false;await ctx.close();}
 const record={name,...job,log,failures,cleanup};records.push(record);fs.writeFileSync(path.join(OUT,'runs-'+PHASE,name+'.json'),JSON.stringify(record,null,2)+'\n');errors.push(...failures.map(e=>name+' '+e));write((process.env.REPORT||'regress.json').replace('.json','-partial.json'),{records,errors,requests});console.log(name+': '+log.length+' log entries; '+failures.length+' errors');
 }}const done=await Promise.allSettled(Array.from({length:Number(process.env.WORKERS||4)},()=>worker()));for(const r of done)if(r.status==='rejected')errors.push(r.reason.stack);
}finally{await browser.close();await server.close();}
write(process.env.REPORT||'regress.json',{records,errors,requests});console.log(`${records.length} runs; ${errors.length} errors`);if(errors.length)process.exitCode=1;
