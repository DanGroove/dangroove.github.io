import fs from 'node:fs';
import path from 'node:path';
import {chromium,swipe} from './drive.mjs';
import {ROOT} from './pack.mjs';
import {serve} from './part2sb-server.mjs';
const OUT=process.env.OUT;if(!OUT)throw Error('Set OUT');
const phase=process.argv[2]||'after',server=await serve(phase==='before'?path.join(OUT,'before'):path.join(ROOT,'dist'));
const browser=await chromium.launch({headless:true}),records=[],failures=[],errors=[];
const sel='[data-stage="anim"] .w-clip';
const save=()=>fs.writeFileSync(path.join(OUT,'frames-'+phase+'.json'),JSON.stringify({records,failures,errors},null,2)+'\n');
const timerInit=()=>{
 const live=new Map();window.__timers=live;
 for(const kind of ['Interval','Timeout']){const set=window['set'+kind].bind(window),clear=window['clear'+kind].bind(window);window['set'+kind]=(fn,ms,...args)=>{const stack=new Error().stack;let id;id=set(()=>{if(kind==='Timeout')live.delete(id);fn(...args);},ms);live.set(id,{kind,ms,stack});return id;};window['clear'+kind]=id=>{live.delete(id);return clear(id);};}
};
async function press(p,selector,phone,f=.5){const b=await p.locator(selector).boundingBox();if(!b||b.y<0||b.y+b.height>p.viewportSize().height)throw Error('Outside '+selector);if(phone)await p.touchscreen.tap(b.x+b.width*f,b.y+b.height/2);else await p.mouse.click(b.x+b.width*f,b.y+b.height/2);}
const timers=p=>p.evaluate(()=>[...window.__timers.values()].filter(t=>/\bat (?:watch|makeClip)\b/.test(t.stack)).map(({kind,ms})=>({kind,ms})));
async function record(p,r,name,input,wait=550){
 await p.evaluate(({sel})=>{window.__frames=[];window.__recording=true;const step=()=>{if(!window.__recording)return;const e=document.querySelector(sel),b=e.querySelector('.w-clip-bar'),v=e.querySelector('video');window.__frames.push({at:performance.now(),state:e.dataset.s,icon:getComputedStyle(b.querySelector('.i-play')).display==='none'?'pause':'play',mark:Number(getComputedStyle(e.querySelector('.w-clip-big')).opacity),pulse:getComputedStyle(b.querySelector('.w-clip-line'),'::before').animationName,drag:e.dataset.drag==='1',pointer:b.querySelector('.w-clip-line').classList.contains('drag'),t:v.currentTime,paused:v.paused,seeking:v.seeking,preload:v.preload});requestAnimationFrame(step);};step();},{sel});
 await input();await p.waitForTimeout(wait);
 const frames=await p.evaluate(()=>{window.__recording=false;return window.__frames;});r.cases.push({name,frames,timers:await timers(p)});save();
 if(phase==='before')return;
 const bad=msg=>failures.push(r.width+' '+name+' '+msg);
 if(name!=='preplay-http'&&frames.some(f=>f.pulse!=='none'))bad('pulse');
 if(frames.some(f=>f.icon!==(name==='playing-drag'?'pause':'play')))bad('icon');
 if(['three-right','paused-line','preplay-http'].includes(name)&&frames.some(f=>f.mark!==1))bad('mark changed');
 if(name.includes('drag')){const dragging=frames.filter(f=>f.drag);if(!dragging.length||dragging.some(f=>f.mark!==0))bad('drag mark');const last=frames.at(-1);if(name==='paused-drag'&&(!last.paused||last.mark!==1))bad('paused release');if(name==='playing-drag'&&(last.paused||last.mark!==0))bad('playing release');}
 if(name==='preplay-http'){const last=frames.at(-1);if(!last.paused||Math.abs(last.t-14)>.2||last.preload!=='auto')bad('preload/landing');}
}
try{for(const width of [1440,390]){
 const phone=width===390,ctx=await browser.newContext({viewport:{width,height:phone?844:900},hasTouch:phone,isMobile:phone,deviceScaleFactor:1});await ctx.addInitScript(timerInit);const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
 await p.goto(server.base+'?review#spadina');await p.waitForTimeout(1200);for(let i=0;i<6;i++){await press(p,'.go-next',phone);await p.waitForTimeout(1100);}
 const r={width,cases:[],idleTimers:await timers(p)};records.push(r);
 await record(p,r,'preplay-http',()=>press(p,sel+' .w-clip-line',phone,.5),800);
 if(!phone)await record(p,r,'three-right',async()=>{for(let i=0;i<3;i++){await p.keyboard.press('ArrowRight');await p.waitForTimeout(180);}});
 await record(p,r,'paused-line',()=>press(p,sel+' .w-clip-line',phone,.4));
 async function drag(){const b=await p.locator(sel+' .w-clip-line').boundingBox(),y=b.y+b.height/2;if(phone)await swipe(p,b.x+b.width*.25,y,b.x+b.width*.75,y,()=>p.waitForTimeout(350));else{await p.mouse.move(b.x+b.width*.25,y);await p.mouse.down();await p.mouse.move(b.x+b.width*.75,y,{steps:12});await p.waitForTimeout(350);await p.mouse.up();}}
 await record(p,r,'paused-drag',drag);r.pausedTimers=await timers(p);
 await press(p,sel+' .w-clip-play',phone);await p.waitForTimeout(650);r.playingTimers=await timers(p);
 await record(p,r,'playing-drag',drag);await press(p,sel+' .w-clip-play',phone);await p.waitForTimeout(350);r.finalPausedTimers=await timers(p);await press(p,sel+' .w-clip-line',phone,1);await p.waitForTimeout(350);r.endedTimers=await timers(p);
 if(phase==='after'&&(r.idleTimers.length||r.pausedTimers.length||r.finalPausedTimers.length||r.endedTimers.length||r.playingTimers.length!==1))failures.push(width+' timer counts');
 save();await ctx.close();
}}finally{await browser.close();await server.close();save();}
console.log(JSON.stringify({phase,records:records.map(r=>({width:r.width,cases:r.cases.map(c=>({name:c.name,frames:c.frames.length,icons:[...new Set(c.frames.map(f=>f.icon))],mark:[Math.min(...c.frames.map(f=>f.mark)),Math.max(...c.frames.map(f=>f.mark))],pulse:[...new Set(c.frames.map(f=>f.pulse))]})),timers:[r.idleTimers.length,r.pausedTimers.length,r.playingTimers.length,r.finalPausedTimers.length,r.endedTimers?.length]})),failures,errors},null,2));if(failures.length||errors.length)process.exitCode=1;
