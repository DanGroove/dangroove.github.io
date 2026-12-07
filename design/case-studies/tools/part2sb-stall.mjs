import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {chromium,DATA} from './drive.mjs';
import {ROOT} from './pack.mjs';
const OUT=process.env.OUT;if(!OUT)throw Error('Set OUT');
const root=path.join(ROOT,'dist'),target='/media/spa-anim-full.mp4',requests=[],held=new Set();let mode='play';
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname,file=path.join(root,pathname),range=req.headers.range;
 const record={mode,path:pathname,range:range||null,whole:pathname===target&&!range,at:performance.now()};requests.push(record);
 if(pathname===target&&mode==='404'){res.writeHead(404);res.end();return;}
 if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
 const size=fs.statSync(file).size,headers={'Accept-Ranges':'bytes','Cache-Control':'no-store','Content-Type':file.endsWith('.mp4')?'video/mp4':file.endsWith('.html')?'text/html':file.endsWith('.webp')?'image/webp':'application/octet-stream'};
 if(range){const m=/bytes=(\d+)-(\d*)/.exec(range),start=Number(m?.[1]||0);let end=m?.[2]?Math.min(size-1,Number(m[2])):size-1;
  if(pathname===target){const limit=Math.floor(size*.4);if(start>=limit){record.held=true;held.add(res);res.on('close',()=>held.delete(res));return;}end=Math.min(end,limit-1);}
  record.start=start;record.end=end;res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':end-start+1});fs.createReadStream(file,{start,end}).pipe(res);
 }else{record.whole=pathname===target;res.writeHead(200,{...headers,'Content-Length':size});fs.createReadStream(file).pipe(res);}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base=`http://127.0.0.1:${server.address().port}/case-studies.html`;
const browser=await chromium.launch({headless:true}),records=[],failures=[],errors=[];
const save=()=>fs.writeFileSync(path.join(OUT,(process.env.RECORD||'pausedseek')+'.json'),JSON.stringify({records,requests,failures,errors},null,2)+'\n');
const sel='[data-stage="anim"] .w-clip';
const snap=p=>p.locator(sel).evaluate(el=>{const v=el.querySelector('video');return{at:performance.now(),hidden:document.hidden,frame:el.querySelector('.w-clip-frame').getBoundingClientRect().toJSON(),t:v.currentTime,state:el.dataset.s,ready:v.readyState,seeking:v.seeking,paused:v.paused,ended:v.ended,src:v.currentSrc,aria:el.querySelector('.w-clip-line').getAttribute('aria-valuenow'),text:el.querySelector('.w-clip-time').textContent,icon:getComputedStyle(el.querySelector('.i-play')).display==='none'?'pause':'play',mark:Number(getComputedStyle(el.querySelector('.w-clip-big')).opacity),pulse:getComputedStyle(el.querySelector('.w-clip-line'),'::before').animationName};});
async function press(p,selector,f=.5){const r=await p.locator(selector).boundingBox();if(!r||r.y<0||r.y+r.height>900)throw Error('Outside '+selector);await p.mouse.click(r.x+r.width*f,r.y+r.height/2);}
try{
 for(const scenario of (process.env.SCENARIOS||'pausedseek').split(',')){
  mode=scenario;const ctx=await browser.newContext({viewport:{width:1440,height:900}}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base+'?review#spadina');await p.waitForTimeout(1200);for(let i=0;i<6;i++){await press(p,'.go-next');await p.waitForTimeout(1100);}
  const r={scenario,samples:[],started:performance.now()};records.push(r);
  if(scenario==='pausedseek'){
    await press(p,sel+' .w-clip-play');await p.waitForTimeout(700);await press(p,sel+' .w-clip-play');await p.waitForTimeout(300);
    await p.locator(sel).evaluate(el=>{window.__pausedFrames=[];window.__collect=true;const step=()=>{if(!window.__collect)return;const v=el.querySelector('video'),b=el.querySelector('.w-clip-bar');window.__pausedFrames.push({at:performance.now(),state:el.dataset.s,icon:getComputedStyle(b.querySelector('.i-play')).display==='none'?'pause':'play',mark:Number(getComputedStyle(el.querySelector('.w-clip-big')).opacity),pulse:getComputedStyle(b.querySelector('.w-clip-line'),'::before').animationName,t:v.currentTime,paused:v.paused});requestAnimationFrame(step);};step();});
    r.seekAt=performance.now();await press(p,sel+' .w-clip-line',.75);r.target=21;
  }else if(scenario==='paused'){
    await press(p,sel+' .w-clip-line',.75);r.guard=[];
    for(let i=0;i<20;i++){r.guard.push({...await snap(p),nodeAt:performance.now()});await p.waitForTimeout(200);}
    if(r.guard.some(s=>!s.paused)||requests.some(q=>q.mode===scenario&&q.whole))failures.push('paused guard');
    await press(p,sel+' .w-clip-play');r.target=21;
  }else await press(p,sel+' .w-clip-play');
  if(scenario==='drag'){
    await p.waitForTimeout(900);const b=await p.locator(sel+' .w-clip-line').boundingBox();await p.mouse.move(b.x+b.width*.75,b.y+b.height/2);await p.mouse.down();r.guard=[];
    for(let i=0;i<20;i++){r.guard.push({...await snap(p),nodeAt:performance.now()});await p.waitForTimeout(200);}
    if(requests.some(q=>q.mode===scenario&&q.whole))failures.push('drag guard');await p.mouse.up();r.target=21;
  }
  if(scenario==='seek'){await p.waitForTimeout(900);await press(p,sel+' .w-clip-line',.75);r.target=21;}
  for(let i=0;i<300;i++){
   r.samples.push({...await snap(p),nodeAt:performance.now()});if(i%10===0)save();const s=r.samples.at(-1);if(s.ended||s.state==='err'||scenario==='pausedseek'&&s.src.startsWith('blob:')&&s.paused&&!s.seeking&&s.state==='pause')break;await p.waitForTimeout(200);
  }
  r.done=r.samples.at(-1);r.ranges=requests.filter(q=>q.mode===scenario&&q.path===target);r.whole=r.ranges.filter(q=>q.whole).length;
  if(scenario==='pausedseek'){
   r.frames=await p.evaluate(()=>{window.__collect=false;return window.__pausedFrames;});
   const first=r.frames[0],pulse=r.frames.find(f=>f.pulse!=='none');r.pulseDelay=pulse?pulse.at-first.at:null;
   r.wholeDelay=r.ranges.find(q=>q.whole)?.at-r.seekAt;
   if(r.whole!==1||!r.done.paused||r.done.state!=='pause'||Math.abs(r.done.t-r.target)>.2)failures.push('pausedseek recovery/target/once');
   if(r.frames.some(f=>!f.paused||f.icon!=='play'||f.mark!==1))failures.push('pausedseek played/icon/mark');
   if(!pulse||r.pulseDelay<240||r.pulseDelay>600)failures.push('pausedseek wait delay');
   if(r.wholeDelay<2900||r.wholeDelay>3600)failures.push('pausedseek whole delay');
  }else if(scenario==='404'){if(r.done.state!=='err'||r.whole!==1)failures.push('404 fallback');}
  else{
   const blob=r.samples.find(s=>s.src.startsWith('blob:')&&s.t>0&&s.state==='play');r.resumed=blob;
   const last=r.samples.filter(s=>!s.src.startsWith('blob:')&&s.state==='play').at(-1),wait=r.samples.find(s=>s.state==='wait'&&s.t>1);
   r.lastPlaying=last;r.wait=wait;
   if(!r.done.ended||r.whole!==1||!blob)failures.push(scenario+' recovery/end/once');
   if(['seek','paused','drag'].includes(scenario)&&blob&&Math.abs(blob.t-r.target)>.5)failures.push('seek target delta');
   if(scenario==='play'&&blob&&last){r.resumeDelta=blob.t-last.t;if(Math.abs(r.resumeDelta)>.5)failures.push('play resume delta');}
  }
  save();process.stdout.write(scenario+' '+r.done.state+' t='+r.done.t+' whole='+r.whole+'\n');await ctx.close();
 }
}finally{await browser.close();for(const res of held)res.destroy();server.closeAllConnections();await new Promise(resolve=>server.close(resolve));save();}
console.log(JSON.stringify({failures,errors}));if(failures.length||errors.length)process.exitCode=1;
