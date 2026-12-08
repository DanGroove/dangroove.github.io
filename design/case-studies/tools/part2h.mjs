// The HubSpot layer, lazy tabs, complete rolls, process replay and final lineup, with real input.
import fs from 'node:fs';
import path from 'node:path';
import {chromium,open,next,wait,label,DATA,UI,OUT,URL,query} from './drive.mjs';
const folder=path.join(OUT,'shots-2h');fs.mkdirSync(folder,{recursive:true});
const mode=process.env.MODE||'full',size=Number(process.env.SIZE)||0,tag=process.env.PHASE||'2h',pageOnly=process.env.PAGE===undefined?null:Number(process.env.PAGE);
const suffix=`${size}-${mode}${pageOnly===null?'':'-page'+pageOnly}`;
const browser=await chromium.launch(),records=[],failures=[],errors=[],requests=[];
const record=v=>{records.push(v);fs.writeFileSync(path.join(OUT,`${tag}-input-${suffix}-partial.json`),JSON.stringify({records,failures,errors},null,2)+'\n');};
const check=(ok,message)=>{if(!ok)failures.push(message);};
const sc='.a-case:not([hidden])',email=sc+' [data-stage="email"] .w-long';
const order=['flyer','gallery','listing','email','anim'];
const read=p=>p.locator(email).evaluate(root=>{
 const R=e=>e.getBoundingClientRect().toJSON(),v=root.querySelector('.w-long-view'),im=root.querySelector('.w-long-img.on'),t=root.querySelector('[role="tab"][aria-selected="true"]'),rail=root.querySelector('.w-long-rail');
 return {name:t.textContent,src:im.getAttribute('src'),naturalWidth:im.naturalWidth,naturalHeight:im.naturalHeight,view:R(v),image:R(im),emailColumnWidth:R(im).width*(im.getAttribute('src')?.endsWith('-p.webp')?340/360:600/680),y:-new DOMMatrixReadOnly(getComputedStyle(im).transform).m42,max:im.getBoundingClientRect().height-v.clientHeight,position:root.querySelector('.w-long-pos').textContent,button:root.querySelector('.w-long-go').textContent.trim(),state:root.querySelector('.w-long-go').dataset.s,percent:rail.getAttribute('aria-valuenow'),tabs:[...root.querySelectorAll('[role="tab"]')].map(e=>({name:e.textContent,box:R(e),scroll:e.scrollWidth,client:e.clientWidth})),bar:R(root.querySelector('.w-win-bar')),piece:R(root),pit:R(root.closest('.niche')),words:R(root.closest('.a-row').querySelector('.a-txt')),stepper:R(document.querySelector('.go'))};
});
try{
 for(const [w,h]of[[1416,900],[412,730]].filter(([w])=>!size||w===size)){
  const c=await open(browser,w,h,7,{hasTouch:w<720,isMobile:w<720}),p=c.p,stops=[];
  const press=async sel=>{const box=await p.locator(sel).first().boundingBox();if(!box)throw Error('Missing '+sel);check(box.x>=-1&&box.y>=-1&&box.x+box.width<=w+1&&box.y+box.height<=h+1,w+' target on screen '+sel);const x=box.x+box.width/2,y=box.y+box.height/2;if(w<720)await p.touchscreen.tap(x,y);else{await p.mouse.click(x,y);await p.mouse.move(2,2);}};
  try{
   check(!c.requests.some(s=>s.endsWith('.mp4')),w+' no clips before hover/press');
   await p.goto(URL+query(7)+'#spadina');await wait(p,650);
   const final=await p.locator(sc+' .w-final').evaluate(root=>[...root.children].map(e=>{const im=e.querySelector('img'),r=e.getBoundingClientRect();return{src:im.getAttribute('src'),natural:im.naturalWidth,width:r.width,height:r.height,bottom:r.bottom};}));
   check(final.length===4&&final[2].src.endsWith('/spa-email-2026-04-top.webp')&&final.every(x=>x.natural>0),w+' final four loaded items');
   check(Math.abs(final[0].height-final[2].height)<=.1,w+' phone same height as flyer');
   record({test:'final lineup',w,h,items:final});await p.screenshot({path:path.join(folder,`spadina-final-${w}.png`)});
   check(JSON.stringify(await p.locator(sc+' .a-row:not([data-always])').evaluateAll(els=>els.map(e=>e.dataset.stage)))===JSON.stringify(order),w+' DOM order');
   check(JSON.stringify(await p.locator(sc+' .a-toc button').evaluateAll(els=>els.map(e=>e.dataset.to)))===JSON.stringify(order),w+' contents order');
   if(await p.locator(sc).getAttribute('data-surface-stop'))await next(p,1500);
   for(const stage of [...order,'bedrock','similar']){
    await next(p,1750);
    const state=await p.evaluate(stage=>{const root=document.querySelector('.a-case:not([hidden])'),el=stage==='bedrock'?root.querySelector('.a-bed'):root.querySelector('[data-stage="'+stage+'"]'),R=e=>e?.getBoundingClientRect().toJSON();return{stage,scroll:root.scrollTop,label:document.querySelector('.go-t').textContent,pit:R(el.querySelector('.niche')),words:R(el.querySelector('.a-txt')),stepper:R(document.querySelector('.go')),overflow:root.scrollWidth-root.clientWidth};},stage);
    stops.push(state);console.log(w+' '+stage);check(!state.overflow,w+' '+stage+' no page overflow');
    if(stage==='email'){
     const initial=await read(p),later=c.requests.filter(s=>/spa-email-2025-07|spa-email-2026-04/.test(s));check(!later.length,w+' later email pictures remain unfetched');
     check(initial.tabs.length===3&&initial.tabs.every(t=>t.box.left>=initial.bar.left&&t.box.right<=initial.bar.right+.5&&t.scroll<=t.client+1),w+' three tabs fit');
     check(Math.min(initial.words.top,initial.pit.top)>=0&&Math.max(initial.words.bottom,initial.pit.bottom)<=initial.stepper.top-1,w+' whole email layer above stepper');
     check(w<720?Math.abs(initial.view.width-initial.piece.width)<=.1:initial.view.width>=560&&initial.view.width<=680,w+' email window width');
     record({test:'email arrival',w,h,initial,laterRequests:later});
     if(tag==='2h2'&&w<720&&mode==='walk'){await press(email+' [role="tab"]:first-child');await wait(p,150);await p.screenshot({path:path.join(folder,'spadina-email-narrow-412.png')});}
     if(mode!=='walk')await p.screenshot({path:path.join(folder,`spadina-email-first-${w}.png`)});
     if(mode!=='walk')for(let j=0;j<3;j++){
      if(pageOnly!==null&&pageOnly!==j)continue;
      const pending=DATA.CASES.find(c=>c.id==='spadina').layers.find(l=>l.id==='email').pages[j],narrow=initial.view.width<480&&!!pending.imgp,key=narrow?pending.imgp:pending.img;
      if(j)check(!c.requests.some(url=>url.endsWith('/'+key+'.webp')),w+' '+pending.name+' stays lazy before its tab');
      if(j===1)await press(email+' [role="tab"]:nth-child(2)');
      if(j===2){await press(email+' [role="tab"]:nth-child(2)');await p.keyboard.press('ArrowRight');}
      const page=DATA.CASES.find(c=>c.id==='spadina').layers.find(l=>l.id==='email').pages[j];
      await p.waitForFunction(({s,key})=>{const im=document.querySelector(s+' .w-long-img.on');return im?.getAttribute('src')?.endsWith(key+'.webp')&&im.naturalWidth>0;},{s:email,key});
      await wait(p,350);const before=await read(p);check(before.name===page.name&&before.naturalWidth===(narrow?page.wp:page.w)&&before.naturalHeight===(narrow?page.hp:page.h),w+' tab '+page.name+' own artwork');
      check(before.position===page.name+UI.pageSeparator+'0'+UI.percent||j===0,w+' tab '+page.name+' note starts at top');
      await press(email+' .w-long-go');await wait(p,500);const moving=await read(p);check(moving.y>before.y+1&&moving.state==='run',w+' button rolls '+page.name);
      await p.waitForFunction(s=>document.querySelector(s+' .w-long-go')?.dataset.s==='end',email,{timeout:60000});
      const end=await read(p);check(Math.abs(end.y-end.max)<=1&&Math.abs(end.image.bottom-end.view.bottom)<=1,w+' entire '+page.name+' reaches bottom');check(end.position===page.name+UI.pageSeparator+'100'+UI.percent,w+' bottom note '+page.name);
      if(j===0)await p.screenshot({path:path.join(folder,`spadina-email-end-${w}.png`)});
      await press(email+' .w-long-go');await p.waitForFunction(s=>{const im=document.querySelector(s+' .w-long-img.on');return im&&Math.abs(new DOMMatrixReadOnly(getComputedStyle(im).transform).m42)<.5;},email,{timeout:5000});await wait(p,100);const top=await read(p);check(top.percent==='0'&&top.button===UI.scrollPage,w+' '+page.name+' back to top');
      if(j===0)await p.screenshot({path:path.join(folder,`spadina-email-first-${w}.png`)});
      record({test:'email version',w,index:j,before,moving,end,top});
     }
     if(mode!=='walk'){await press(email+' [role="tab"]:nth-child(3)');await p.keyboard.press('ArrowLeft');await wait(p,350);check((await read(p)).name==='July 2025',w+' tabs left to July');await p.keyboard.press('ArrowLeft');await wait(p,350);check((await read(p)).name==='April 2025',w+' tabs left to April');}
    }
   }
   const emailRequests=c.requests.filter(url=>/spa-email-\d{4}-\d{2}(?:-p)?\.webp$/.test(url)),wrong=emailRequests.filter(url=>w<720?!url.endsWith('-p.webp'):url.endsWith('-p.webp'));check(!wrong.length,w+' only the matching email variants fetched');record({test:'email requests',w,requests:emailRequests,wrong});
   check(stops.every((s,i)=>!i||s.scroll>stops[i-1].scroll+8),w+' distinct Next stops');record({test:'Next stops',w,stops});
   if(mode==='versions')continue;
   // The related email window follows Similar work; then return to the surface.
   await next(p,1600);await next(p,1600);check(await p.locator(sc).evaluate(e=>e.scrollTop)===0,w+' surface after Similar work');for(let j=0;j<order.length+1+(await p.locator(sc).getAttribute('data-surface-stop')?1:0);j++)await next(p,1500);
   await press(sc+' .a-tour');const seen=[],emailMoves=[];let previousY=null,previousStage=null;
   for(let j=0;j<550;j++){await wait(p,100);const y=await p.locator(sc).evaluate(e=>e.scrollTop),on=stops.slice(0,order.length).find(s=>Math.abs(s.scroll-y)<8);if(on&&on.stage===previousStage&&Math.abs(y-previousY)<.5&&!seen.includes(on.stage))seen.push(on.stage);if(on?.stage==='email')emailMoves.push((await read(p)).y);previousY=y;previousStage=on?.stage;if(await label(p)!==UI.stop)break;}
   const end=await p.locator(sc).evaluate(e=>e.scrollTop);check(JSON.stringify(seen)===JSON.stringify(order),w+' replay includes email in process order');check(end===0&&await label(p)!==UI.stop,w+' replay returns to top');check(emailMoves.length>1&&Math.max(...emailMoves)>Math.min(...emailMoves)+5,w+' replay rolls the email');record({test:'replay',w,seen,end,emailMoves,label:await label(p)});
  }finally{errors.push(...c.errors);requests.push(...c.requests);await c.ctx.close();}
 }
}catch(e){errors.push(e.stack);}finally{await browser.close();}
const result={records,failures,errors,requests,browserClosed:true};fs.writeFileSync(path.join(OUT,`${tag}-input-${suffix}.json`),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({records:records.length,failures,errors}));if(failures.length||errors.length)process.exitCode=1;
