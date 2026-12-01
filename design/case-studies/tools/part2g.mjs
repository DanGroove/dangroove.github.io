// The new Spadina stops, process replay, gallery, listing and related covers, with real input.
import fs from 'node:fs';
import path from 'node:path';
import {chromium,open,next,click,wait,label,DATA,UI,OUT,URL,query,swipe} from './drive.mjs';
const folder=path.join(OUT,'shots-2g');fs.mkdirSync(folder,{recursive:true});
const browser=await chromium.launch(),records=[],failures=[],errors=[],requests=[];
const check=(ok,m)=>{if(!ok)failures.push(m);};
const caseSel='.a-case:not([hidden])',cdata=DATA.CASES.find(c=>c.id==='spadina');
const geometry=(p,stage)=>p.evaluate(stage=>{
 const sc=document.querySelector('.a-case:not([hidden])'),row=stage==='bedrock'?sc.querySelector('.a-bed'):sc.querySelector('[data-stage="'+stage+'"]'),r=e=>e?.getBoundingClientRect().toJSON(),fit=row.querySelector('.fit'),piece=fit?.firstElementChild;
 return {stage,scroll:sc.scrollTop,label:document.querySelector('.go-t').textContent,row:r(row),piece:r(piece),fit:r(fit),fade:r(document.querySelector('.a-scrim')),stepper:r(document.querySelector('.go')),overflow:sc.scrollWidth-sc.clientWidth};
},stage);
try{
 for(const [w,h] of [[1416,900],[412,730]]){
  const c=await open(browser,w,h,7,{hasTouch:w<720,isMobile:w<720}),p=c.p,stops=[];
  const press=async sel=>{const r=await p.locator(sel).first().boundingBox();if(!r)throw Error('Missing '+sel);if(w<720)await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);else{await p.mouse.click(r.x+r.width/2,r.y+r.height/2);await p.mouse.move(2,2);}};
  try{
   check(!c.requests.some(s=>/\.mp4(?:\?|$)/.test(s)),w+' no initial clips');
   await p.goto(URL+query(7)+'#spadina');await wait(p,500);
   const order=await p.locator(caseSel+' .a-row:not([data-always])').evaluateAll(els=>els.map(e=>e.dataset.stage));check(JSON.stringify(order)===JSON.stringify(['flyer','gallery','listing','anim']),w+' process DOM order');
   const toc=await p.locator(caseSel+' .a-toc button').evaluateAll(els=>els.map(e=>e.dataset.to));check(JSON.stringify(toc)===JSON.stringify(order),w+' contents order');
   for(const stage of [...order,'bedrock','similar']){
    await next(p,1800);const g=await geometry(p,stage);stops.push(g);check(!g.overflow,w+' '+stage+' page width');
    if(['gallery','listing','similar'].includes(stage))await p.screenshot({path:path.join(folder,`spadina-${stage}-${w}.png`)});
    if(stage==='gallery'){
     const root=caseSel+' [data-stage="gallery"] .w-set',tiles=await p.locator(root+' .w-tile').evaluateAll(els=>els.map(e=>({x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,w:e.getBoundingClientRect().width,h:e.getBoundingClientRect().height,alt:e.querySelector('img').alt,aria:e.getAttribute('aria-label'),natural:e.querySelector('img').naturalWidth})));
     check(tiles.length===13&&tiles.every((t,i)=>t.alt===cdata.layers.find(l=>l.id==='gallery').tiles[i].cap&&t.aria===UI.look+t.alt&&t.natural>0&&Math.abs(t.w/t.h-2)<.01),w+' gallery art/captions');
     const columns=tiles.filter(t=>Math.abs(t.y-tiles[0].y)<1).length;check(columns===(w<960?3:5),w+' gallery columns');
     await press(root+' .w-tile');await wait(p,600);const captions=[];
     for(let j=0;j<13;j++){const cap=await p.locator(root+' .zm-cap').textContent();captions.push(cap);check(cap.startsWith(cdata.layers.find(l=>l.id==='gallery').tiles[j].cap+UI.pageSeparator),w+' gallery closer '+j);if(j<12){await p.keyboard.press('ArrowRight');await wait(p,580);}}
     await p.keyboard.press('Escape');await wait(p,600);records.push({test:'gallery',w,columns,tiles,captions});
    }
    if(stage==='listing'){
     const root=caseSel+' [data-stage="listing"] .w-long';check(await p.locator(root+' .w-win-name').textContent()==='Listing page',w+' listing title');check(await p.locator(root+' [role="tab"]').count()===0,w+' single page no tabs');
     const r=await p.locator(root+' .w-long-rail').boundingBox(),t=await p.locator(root+' .w-long-rail i').boundingBox(),x=t.x+t.width/2,y=t.y+t.height/2,dy=r.height-t.height;
     if(w<720)await swipe(p,x,y,x,y+dy);else{await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x,y+dy,{steps:14});await p.mouse.up();}
     await wait(p,300);const state=await p.locator(root).evaluate(el=>{const v=el.querySelector('.w-long-view'),im=el.querySelector('.w-long-img'),a=im.getBoundingClientRect(),b=v.getBoundingClientRect();return{max:im.offsetHeight-v.clientHeight,y:-new DOMMatrixReadOnly(getComputedStyle(im).transform).m42,bottomError:a.bottom-b.bottom,natural:im.naturalWidth,label:el.querySelector('.w-long-go').textContent,title:el.querySelector('.w-win-name').textContent};});
     check(state.natural>0&&Math.abs(state.bottomError)<=1,w+' entire listing scrolls');records.push({test:'listing',w,...state});await p.screenshot({path:path.join(folder,`spadina-listing-bottom-${w}.png`)});
    }
    if(stage==='bedrock')check(await p.locator(caseSel+' .a-tour').textContent().then(t=>t.startsWith(UI.watchSteps)),w+' replay label');
    if(stage==='similar'){
     check(g.label===UI.surface,w+' similar last stop');const root=caseSel+' .w-similar';
     const covers=await p.locator(root+' .w-similar-grid figure').evaluateAll(els=>els.map(e=>{const im=e.querySelector('img'),r=im.getBoundingClientRect();return{alt:im.alt,name:e.querySelector('figcaption').textContent,w:r.width,h:r.height,natural:im.naturalWidth};}));
     check(covers.length===8&&covers.every((s,i)=>s.name===cdata.similar.items[i].name&&s.alt===UI.flyerFor+s.name&&s.natural>0),w+' related artwork and address');check(Math.max(...covers.map(c=>c.h))-Math.min(...covers.map(c=>c.h))<=.5,w+' covers same height');
     await press(root+' .w-similar-tile');await wait(p,600);const captions=[];
     for(let j=0;j<8;j++){const cap=await p.locator(root+' .zm-cap').textContent();captions.push(cap);check(cap.startsWith(cdata.similar.items[j].name+UI.pageSeparator),w+' related closer '+j);if(j<7){await p.keyboard.press('ArrowRight');await wait(p,580);}}
     await p.screenshot({path:path.join(folder,`spadina-similar-grown-${w}.png`)});await p.keyboard.press('Escape');await wait(p,600);records.push({test:'similar',w,covers,captions});
    }
   }
   records.push({test:'Next stops',w,stops});check(stops.every((s,i)=>!i||s.scroll>stops[i-1].scroll+8),w+' distinct stops');
   await next(p,1500);check(await p.locator(caseSel).evaluate(el=>el.scrollTop)===0,w+' back to surface');
   // Reach bedrock again through the controls, then let the complete process replay run.
   for(let j=0;j<5;j++)await next(p,1500);
   const seen=[];let previousY=null,previousStage=null;await press(caseSel+' .a-tour');
   for(let j=0;j<300;j++){await wait(p,100);const y=await p.locator(caseSel).evaluate(el=>el.scrollTop),on=stops.slice(0,4).find(s=>Math.abs(s.scroll-y)<8);if(on&&on.stage===previousStage&&Math.abs(y-previousY)<.5&&!seen.includes(on.stage))seen.push(on.stage);previousY=y;previousStage=on?.stage;if(await label(p)!==UI.stop)break;}
   const replayEnd=await p.locator(caseSel).evaluate(el=>el.scrollTop);check(JSON.stringify(seen)===JSON.stringify(order),w+' replay process order');check(replayEnd===0&&await label(p)!==UI.stop,w+' replay returns to top');records.push({test:'replay',w,seen,end:replayEnd,label:await label(p)});
  }finally{errors.push(...c.errors);requests.push(...c.requests);await c.ctx.close();}
 }
 // Resize the gallery through the row-audit sizes and measure its limiting edge.
 const c=await open(browser,1416,900),p=c.p;
 try{
  await p.goto(URL+query(7)+'#spadina');await wait(p,400);await next(p,1500);await next(p,1500);
  for(const [w,h] of [[1920,950],[1440,900],[1440,780],[1366,650],[1280,720],[1024,768],[1000,850],[768,1024],[412,730],[390,844],[375,600]]){
   await p.setViewportSize({width:w,height:h});await wait(p,900);
   const state=await p.evaluate(()=>{
    const row=document.querySelector('.a-case:not([hidden]) [data-stage="gallery"]'),pit=row.querySelector('.niche'),fit=row.querySelector('.fit'),set=row.querySelector('.w-set'),grid=row.querySelector('.w-set-grid'),txt=row.querySelector('.a-txt'),R=e=>e.getBoundingClientRect().toJSON(),cs=getComputedStyle(set),F=R(fit),S=R(set),T=[...grid.children].map(R),columns=Number(cs.getPropertyValue('--c')),rows=Math.ceil(T.length/columns),gap=parseFloat(cs.getPropertyValue('--g')),bar=parseFloat(cs.getPropertyValue('--bar'));
    const nominal=rows*T[0].height+(rows-1)*gap+bar,last=T.filter(t=>Math.abs(t.y-T.at(-1).y)<1),centre=(last[0].left+last.at(-1).right)/2;
    return {fit:F,pit:R(pit),set:S,words:R(txt),stepper:R(document.querySelector('.go')),tile:T[0],columns,rows,counts:[...new Set(T.map(t=>Math.round(t.y)))].map(y=>T.filter(t=>Math.round(t.y)===y).length),widthSlack:F.width-S.width,heightSlack:F.height-nominal,centeringError:centre-F.x-F.width/2,shapeError:Math.abs(T[0].width-2*T[0].height),pending:[...set.querySelectorAll('img')].filter(im=>!im.naturalWidth).length};
   });
   check(state.columns===(w<960?3:5),w+' resized gallery columns');
   check(Math.min(Math.abs(state.widthSlack),Math.abs(state.heightSlack))<=.5,w+' gallery fills limiting edge');
   check(Math.abs(state.centeringError)<=.5&&state.shapeError<=.1&&!state.pending,w+' gallery row alignment/artwork');
   check(Math.min(state.words.top,state.pit.top)>=0&&Math.max(state.words.bottom,state.pit.bottom)<=state.stepper.top-1,w+' gallery fits one screen');
   records.push({test:'gallery fit',w,h,...state});
  }
 }finally{errors.push(...c.errors);requests.push(...c.requests);await c.ctx.close();}
}catch(e){errors.push(e.stack);}finally{await browser.close();}
fs.writeFileSync(path.join(OUT,'2g-input.json'),JSON.stringify({records,failures,errors,requests,browserClosed:true},null,2)+'\n');console.log(JSON.stringify({records:records.length,failures,errors}));if(failures.length||errors.length)process.exitCode=1;
