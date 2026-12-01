import fs from 'node:fs';
import path from 'node:path';
import {chromium,open,next,click,wait,swipe,OUT,URL,query,DATA} from './drive.mjs';

const folder=path.join(OUT,'shots-2f');fs.mkdirSync(folder,{recursive:true});
const baseline=JSON.parse(fs.readFileSync(path.join(OUT,'2f-before.json'),'utf8'));
const records=[],failures=[],errors=[],browser=await chromium.launch();
const check=(ok,message)=>{if(!ok)failures.push(message);};
const selector=stage=>`.a-case:not([hidden]) .a-row[data-stage="${stage}"] .w-flip`;
async function arrive(c,id,stage){await c.p.goto(URL+query(7)+'#'+id);await wait(c.p,450);for(let j=0;j<(id==='spadina'?2:1);j++)await next(c.p,1500);await c.p.waitForFunction(s=>[...document.querySelectorAll(s+' img')].every(im=>im.complete&&im.naturalWidth>0),selector(stage));}
async function watch(p,s){await p.evaluate(s=>{
 window.bookAudit={turns:[],frames:[]};const root=document.querySelector(s),read=()=>{
  const turn=root.querySelector('.w-turn');if(!turn)return;
  const leaf=turn.querySelector('.w-turn-leaf'),matrix=new DOMMatrix(getComputedStyle(leaf).transform),animation=leaf.getAnimations()[0];
  window.bookAudit.frames.push({time:performance.now(),epoch:Date.now(),animationTime:animation?.currentTime,angleDegrees:Math.atan2(matrix.m31,matrix.m11)*180/Math.PI,blank:[...turn.querySelectorAll('img')].filter(im=>!im.complete||!im.naturalWidth).length,angle:matrix.m11,filter:[turn,...turn.querySelectorAll('*')].some(el=>getComputedStyle(el).filter!=='none')});
 };
 const observer=new MutationObserver(es=>{for(const e of es)for(const el of e.addedNodes)if(el.nodeType===1&&el.matches('.w-turn')){const record={epoch:Date.now(),start:performance.now(),end:null};window.bookAudit.turns.push(record);const tick=()=>{if(el.isConnected){read();requestAnimationFrame(tick);}else record.end=performance.now();};requestAnimationFrame(tick);}});observer.observe(root,{childList:true,subtree:true});
 },s);}
async function box(p,s){return p.locator(s+' .w-pg.cur img').boundingBox();}
async function capture(p,s,name,action,from,to){
 const cdp=await p.context().newCDPSession(p),frames=[];
 cdp.on('Page.screencastFrame',e=>{frames.push({epoch:e.metadata.timestamp*1000,data:e.data});cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{});});
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:p.viewportSize().width,maxHeight:p.viewportSize().height,everyNthFrame:1});
 await wait(p,100);const start=Date.now();await action();
 await p.waitForSelector(s+'.turning',{timeout:2500});await wait(p,340);
 const faces=await p.locator(s+' .w-turn').evaluate(el=>[...el.querySelectorAll('.w-turn-face')].map(face=>{
  const im=face.querySelector('img'),cs=getComputedStyle(im),pane=getComputedStyle(face),iw=parseFloat(cs.width),left=parseFloat(cs.left),fw=parseFloat(pane.width);
  return {src:im.getAttribute('src'),side:face.dataset.half,page:Number(face.dataset.page),width:fw,height:parseFloat(pane.height),imageWidth:iw,imageHeight:parseFloat(cs.height),left,naturalWidth:im.naturalWidth,naturalHeight:im.naturalHeight,sourceX:-left/iw*im.naturalWidth,sourceWidth:fw/iw*im.naturalWidth};
 }));
 await wait(p,650);await cdp.send('Page.stopScreencast');await cdp.detach();
 const audit=await p.evaluate(()=>window.bookAudit),turn=audit.turns.at(-1),samples=[];
 const before=frames.filter(f=>f.epoch<(turn?.epoch||start)).at(-1)||frames[0];
 for(const target of [0,...Array.from({length:14},(_,i)=>(i+1)*60)]){
  const f=target===0?before:frames.reduce((a,b)=>Math.abs(b.epoch-turn.epoch-target)<Math.abs(a.epoch-turn.epoch-target)?b:a);
  const file=name+'-'+String(target).padStart(3,'0')+'.jpg';fs.writeFileSync(path.join(folder,file),Buffer.from(f.data,'base64'));samples.push({target,time:f.epoch-turn.epoch,file});
 }
 const pages=DATA.CASES.find(c=>c.id===(name.startsWith('hmc')?'hmc-report':'spadina')).layers.find(l=>l.kind==='flip').pages,low=Math.min(from,to),high=Math.max(from,to);
 const expected=[[low,low===0?'full':'right'],[high,'left']];
 faces.forEach((f,j)=>{
  const [page,side]=expected[j],x=side==='right'?f.naturalWidth/2:0,w=side==='full'?f.naturalWidth:f.naturalWidth/2;
  f.cropError=Math.max(Math.abs(f.sourceX-x),Math.abs(f.sourceWidth-w));f.shapeError=Math.abs(f.imageWidth-f.imageHeight*f.naturalWidth/f.naturalHeight);
  check(f.src.endsWith('/'+pages[page][1]+'.webp')&&f.side===side,name+' face '+j+' artwork');check(f.cropError<=.5&&f.shapeError<=.5,name+' face '+j+' source half');
 });
 const rest=await box(p,s),base=baseline.find(b=>b.id===(name.startsWith('hmc')?'hmc-report':'spadina')&&b.page===to),restError=base&&p.viewportSize().width===1416?Math.max(...['x','y','width','height'].map(k=>Math.abs(rest[k]-base.box[k]))):null;
 if(restError!==null)check(restError<=.5,name+' resting box');check(!(await p.locator(s+' .w-turn').count()),name+' turn ends');
 records.push({test:'turn',name,from,to,turn,rest,restError,faces,samples});
}
try{
 for(const[id,stage,label]of [['spadina','flyer','spadina'],['hmc-report','report','hmc']]){
  const c=await open(browser,1416,900),p=c.p,s=selector(stage);
  try{
   await arrive(c,id,stage);await watch(p,s);const view=await p.locator(s+' .w-flip-view').boundingBox();records.push({test:'view',label,view});
   for(const[from,to,button]of [[0,1,'next'],[1,2,'next'],[2,1,'prev'],[1,0,'prev']])await capture(p,s,`${label}-${from}-${to}`,()=>click(p,s+' .w-'+button),from,to);
   await click(p,s+' .w-next');await wait(p,120);await click(p,s+' .w-next');await wait(p,1050);
   check(await p.locator(s).getAttribute('data-page')==='2',label+' two quick presses add up');
   await click(p,s+' .w-grow');await wait(p,700);const zoom=await p.locator(s+' .w-sheet.zm-on img').evaluate(im=>({src:im.getAttribute('src'),width:im.naturalWidth,height:im.naturalHeight,box:im.getBoundingClientRect().toJSON()}));
   const pages=DATA.CASES.find(c=>c.id===id).layers.find(l=>l.kind==='flip').pages;check(zoom.src.endsWith(pages[2][1]+'.webp'),label+' zoom whole second spread');check(await p.locator(s+' .w-turn').count()===0,label+' no turn under zoom');await p.keyboard.press('Escape');await wait(p,650);
   // Browsing in zoom jumps without turning; keys on the booklet still turn one spread.
   await click(p,s+' .w-grow');await wait(p,600);await p.keyboard.press('ArrowRight');await wait(p,600);check(await p.locator(s).getAttribute('data-page')==='3',label+' zoom browse');check(await p.locator(s+' .w-turn').count()===0,label+' zoom jump no turn');await p.keyboard.press('Escape');await wait(p,650);await p.keyboard.press('ArrowLeft');await wait(p,1000);check(await p.locator(s).getAttribute('data-page')==='2',label+' booklet key');
   const audit=await p.evaluate(()=>window.bookAudit);check(audit.frames.every(f=>!f.blank&&!f.filter),label+' loaded faces without filter');records.push({test:'input',label,zoom,audit});
  }finally{errors.push(...c.errors);await c.ctx.close();}
 }
 const c=await open(browser,412,730,7,{hasTouch:true,isMobile:true}),p=c.p,s=selector('flyer');
 try{await arrive(c,'spadina','flyer');await watch(p,s);const b=await p.locator(s+' .w-flip-view').boundingBox();records.push({test:'view',label:'412',view:b});await capture(p,s,'phone-0-1',()=>swipe(p,b.x+b.width*.85,b.y+b.height/2,b.x+b.width*.15,b.y+b.height/2),0,1);check(await p.locator(s).getAttribute('data-page')==='1','touch swipe turns');const audit=await p.evaluate(()=>window.bookAudit);check(audit.frames.every(f=>!f.blank),'touch loaded faces');records.push({test:'touch',audit});}finally{errors.push(...c.errors);await c.ctx.close();}
 for(const[id,stage]of [['spadina','flyer'],['hmc-report','report']]){
  const c=await open(browser,1416,900,7,{reducedMotion:'reduce'}),p=c.p,s=selector(stage);
  try{await arrive(c,id,stage);await watch(p,s);await click(p,s+' .w-next');await click(p,s+' .w-next');await wait(p,120);const audit=await p.evaluate(()=>window.bookAudit);check(await p.locator(s).getAttribute('data-page')==='2',id+' reduced page');check(audit.turns.length===0,id+' reduced no turn');records.push({test:'reduced',id,audit});}finally{errors.push(...c.errors);await c.ctx.close();}
 }
}catch(e){errors.push(e.stack);}finally{await browser.close();}
fs.writeFileSync(path.join(OUT,'2f-book-turns.json'),JSON.stringify({records,failures,errors,browserClosed:true},null,2)+'\n');
console.log(JSON.stringify({records:records.length,failures,errors}));if(failures.length||errors.length)process.exitCode=1;
