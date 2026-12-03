// The related email window and its Next stop, with real mouse, touch and keyboard input.
import fs from 'node:fs';
import path from 'node:path';
import {chromium,open,wait,label,DATA,UI,OUT,URL,query} from './drive.mjs';
const tag=process.env.PHASE||'2i';
const size=Number(process.env.SIZE)||0,folder=path.join(OUT,'shots-2i');fs.mkdirSync(folder,{recursive:true});
const browser=await chromium.launch(),records=[],failures=[],errors=[],requests=[];
const check=(ok,m)=>{if(!ok)failures.push(m);},sc='.a-case:not([hidden])',mail=sc+' .a-similar-emails',widget=mail+' .w-long';
const C=DATA.CASES.find(c=>c.id==='spadina'),pages=C.similar.emails.pages;
const record=r=>{records.push(r);fs.writeFileSync(path.join(OUT,`${tag}-related-input-${size}-partial.json`),JSON.stringify({records,failures,errors},null,2)+'\n');};
const read=p=>p.locator(mail).evaluate(root=>{const R=e=>e.getBoundingClientRect().toJSON(),w=root.querySelector('.w-long'),v=w.querySelector('.w-long-view'),im=w.querySelector('.w-long-img.on'),go=w.querySelector('.w-long-go'),bar=w.querySelector('.w-win-bar');return{section:R(root),title:R(root.querySelector('h3')),piece:R(w),view:R(v),image:R(im),src:im.getAttribute('src'),alt:im.alt,natural:[im.naturalWidth,im.naturalHeight],name:w.querySelector('[role="tab"][aria-selected="true"]').textContent,y:-new DOMMatrixReadOnly(getComputedStyle(im).transform).m42,position:w.querySelector('.w-long-pos').textContent,button:go.textContent.trim(),state:go.dataset.s,bar:R(bar),dots:[...bar.querySelectorAll('i')].map(e=>getComputedStyle(e).display),tabs:[...bar.querySelectorAll('[role="tab"]')].map(e=>({name:e.textContent,box:R(e),scroll:e.scrollWidth,client:e.clientWidth})),stepper:R(document.querySelector('.go')),fade:R(document.querySelector('.a-scrim'))};});
const variants=urls=>urls.filter(s=>/\/sim-email-(?:324-dundas|141-adelaide|1270-central)(?:-p)?\.webp$/.test(s));
try{
 for(const[w,h]of[[1416,900],[412,730]].filter(([w])=>!size||size===w)){
  const c=await open(browser,w,h,7,{hasTouch:w<720,isMobile:w<720}),p=c.p;
  const press=async selector=>{const r=await p.locator(selector).first().boundingBox();if(!r)throw Error('Missing '+selector);check(r.x+r.width/2>=0&&r.x+r.width/2<=w&&r.y+r.height/2>=0&&r.y+r.height/2<=h,w+' visible target '+selector);if(w<720)await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);else{await p.mouse.click(r.x+r.width/2,r.y+r.height/2);await p.mouse.move(2,2);}};
  try{
   check(!c.requests.some(u=>u.endsWith('.mp4')),w+' no MP4 before a hover or press');await p.goto(URL+query(7)+'#spadina');await wait(p,600);
   const layers=await p.locator(sc+' .a-row:not([data-always])').evaluateAll(es=>es.map(e=>e.dataset.stage)),toc=await p.locator(sc+' .a-toc button').evaluateAll(es=>es.map(e=>e.dataset.to));check(JSON.stringify(layers)===JSON.stringify(C.layers.map(l=>l.id))&&JSON.stringify(toc)===JSON.stringify(layers),w+' existing contents and replay layers');
   const stops=[];
   if(await p.locator(sc).getAttribute('data-surface-stop')){await press('.go-next');await wait(p,1500);}
   for(const stage of [...layers,'bedrock','similar','similar-emails']){
    await press('.go-next');await wait(p,1600);const state=await p.locator(sc).evaluate((e,stage)=>({stage,scroll:e.scrollTop,label:document.querySelector('.go-t').textContent,overflow:e.scrollWidth-e.clientWidth}),stage);stops.push(state);check(!state.overflow,w+' '+stage+' page width');console.log(w+' '+stage);
    if(stage==='similar'){
     check(state.label===UI.next+UI.similarEmails,w+' Similar work names email stop');const covers=sc+' .w-similar';check(await p.locator(covers+' .w-similar-tile').count()===8,w+' eight covers');
     await press(covers+' .w-similar-tile');await wait(p,600);const cap=await p.locator(covers+' .zm-cap').textContent();check(cap.startsWith(C.similar.items[0].name+UI.pageSeparator),w+' cover closer label');await p.keyboard.press('Escape');await wait(p,600);check(await p.locator(covers+' .zm.on').count()===0&&await p.evaluate(()=>location.hash)==='#spadina',w+' closer Escape stays in case');record({test:'cover closer',w,caption:cap});
    }
   }
   const initial=await read(p);record({test:'email geometry',w,h,state:initial});check(await label(p)===UI.surface,w+' emails are last stop');check(stops.every((s,j)=>!j||s.scroll>stops[j-1].scroll+8),w+' distinct Next stops');
   check(initial.title.top>=0&&initial.piece.bottom<=Math.min(initial.stepper.top-4,initial.fade.top-4),w+' complete window above fade and stepper');check(w<720?Math.abs(initial.view.width-initial.section.width)<=.5:initial.view.width>=560&&initial.view.width<=680,w+' page-area width');
   check(initial.tabs.length===3&&initial.tabs.every(t=>t.box.left>=initial.bar.left&&t.box.right<=initial.bar.right+.5&&t.scroll<=t.client+1)&&Math.max(...initial.tabs.map(t=>t.box.y))-Math.min(...initial.tabs.map(t=>t.box.y))<.5,w+' three tabs fit without wrap or clipping');
   const chooseKey=j=>initial.view.width<480?pages[j].imgp:pages[j].img;
   const lazy=()=>pages.slice(1).filter(pg=>c.requests.some(u=>u.endsWith('/'+pg.img+'.webp')||u.endsWith('/'+pg.imgp+'.webp')));
   check(!lazy().length,w+' unselected tabs lazy on arrival');
   await press(widget+' .w-long-go');await wait(p,500);const rolling=await read(p);check(rolling.y>initial.y+1&&rolling.state==='run',w+' first email rolls');await p.waitForFunction(s=>document.querySelector(s+' .w-long-go')?.dataset.s==='end',widget,{timeout:60000});const end=await read(p);check(Math.abs(end.image.bottom-end.view.bottom)<=1,w+' first email reaches full end');check(end.position===pages[0].name+UI.pageSeparator+'100'+UI.percent,w+' end note');check(!lazy().length,w+' other tabs still lazy after complete first roll');
   await press(widget+' .w-long-go');await p.waitForFunction(s=>Math.abs(new DOMMatrixReadOnly(getComputedStyle(document.querySelector(s+' .w-long-img.on')).transform).m42)<.5,widget,{timeout:5000});await wait(p,100);const top=await read(p);check(top.position===pages[0].name+UI.pageSeparator+'0'+UI.percent&&top.button===UI.scrollPage,w+' back to top');record({test:'first email roll',w,initial,rolling,end,top});await p.screenshot({path:path.join(folder,`similar-emails-${w}.png`)});
   const opened=[];
   for(let j=0;j<3;j++){
    if(j){check(!c.requests.some(u=>u.endsWith('/'+chooseKey(j)+'.webp')),w+' tab '+j+' lazy before selection');if(w>=720&&j===2)await p.keyboard.press('ArrowRight');else await press(widget+' [role="tab"]:nth-child('+(j+1)+')');}
    await p.waitForFunction(({s,key})=>{const im=document.querySelector(s+' .w-long-img.on');return im?.getAttribute('src')?.endsWith('/'+key+'.webp')&&im.complete&&im.naturalWidth>0;},{s:widget,key:chooseKey(j)});await wait(p,300);const state=await read(p),narrow=state.view.width<480;check(state.name===pages[j].name&&state.natural[0]===(narrow?pages[j].wp:pages[j].w)&&state.natural[1]===(narrow?pages[j].hp:pages[j].h),w+' tab '+j+' own artwork');check(state.position===pages[j].name+UI.pageSeparator+'0'+UI.percent,w+' tab '+j+' note');opened.push(state);
   }
   if(w>=720){await p.keyboard.press('ArrowLeft');await wait(p,250);check((await read(p)).name===pages[1].name,w+' arrow left second tab');await p.keyboard.press('ArrowLeft');await wait(p,250);check((await read(p)).name===pages[0].name,w+' arrow left first tab');}
   const fetched=variants(c.requests),wrong=fetched.filter(u=>w<720?!u.endsWith('-p.webp'):u.endsWith('-p.webp'));check(!wrong.length&&new Set(fetched).size===3,w+' only three selected size variants fetched');record({test:'tabs and requests',w,opened,requests:fetched,wrong});
   await press('.go-next');await wait(p,1600);check(await p.locator(sc).evaluate(e=>e.scrollTop)===0&&await label(p)===UI.down,w+' Next returns to surface');record({test:'Next stops',w,stops,surfaceScroll:await p.locator(sc).evaluate(e=>e.scrollTop)});
  }finally{errors.push(...c.errors);requests.push(...c.requests);await c.ctx.close();}
 }
}catch(e){errors.push(e.stack);}finally{await browser.close();}
fs.writeFileSync(path.join(OUT,`${tag}-related-input-${size}.json`),JSON.stringify({records,failures,errors,requests,browserClosed:true},null,2)+'\n');console.log(JSON.stringify({records:records.length,failures,errors}));if(failures.length||errors.length)process.exitCode=1;
