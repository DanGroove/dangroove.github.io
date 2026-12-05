(()=>{
'use strict';
const W=window.WK,el=W.el,btn=W.button;let current=null,zoom=null,dialogKey=null;document.addEventListener('keydown',e=>dialogKey?.(e),true);
const fit=(root,ratio,node)=>{const resize=()=>{const r=root.getBoundingClientRect(),w=Math.min(r.width,r.height*ratio);node.style.width=w+'px';node.style.height=w/ratio+'px';};const ro=new ResizeObserver(resize);ro.observe(root);resize();return ()=>ro.disconnect();};
function closer(source){
 if(zoom)return;const plane=W._picture(source),im=plane?.tagName==='IMG'?plane:plane?.querySelector('img');if(!im)return;
 if(!W._drawn(source))return;const zoomOpener=document.activeElement,box=el('div','wk-zoom'),view=el('div','wk-zoom-view'),space=el('div','wk-zoom-space'),copy=im.dataset.wkName?W.image(im.dataset.wkName,W.part(W.opened.part),{full:true}):im.cloneNode();W._unwait(copy);box.tabIndex=0;box.setAttribute('role','button');box.setAttribute('aria-label',W.word('back'));copy.loading='eager';copy.draggable=false;copy.removeAttribute('data-wk-pic');space.append(copy);view.append(space);box.append(view);document.body.append(box);
 let closing=false,gesture=null,skipClick=false,initializing=true;
 const layout=()=>{const original=im.dataset.wkName?W.pic(im.dataset.wkName):null,nw=original?.w||im.naturalWidth||im.width,nh=original?.h||im.naturalHeight||im.height;if(!nw||!nh)return;const r=im.getBoundingClientRect(),cs=getComputedStyle(im),stage=cs.objectFit==='cover'?Math.max(r.width/nw,r.height/nh):Math.min(r.width/nw,r.height/nh),fit=Math.min(view.clientWidth/nw,view.clientHeight/nh,2),scale=fit<stage*1.5?Math.min(stage*2,2):fit,w=nw*scale,h=nh*scale;copy.style.width=w+'px';copy.style.height=h+'px';space.style.width=Math.max(view.clientWidth,w)+'px';space.style.height=Math.max(view.clientHeight,h)+'px';copy.style.left=Math.max(0,(view.clientWidth-w)/2)+'px';copy.style.top=Math.max(0,(view.clientHeight-h)/2)+'px';view.scrollLeft=(view.scrollWidth-view.clientWidth)/2;view.scrollTop=(view.scrollHeight-view.clientHeight)/2;};
 layout();const observer=new ResizeObserver(layout);observer.observe(view);
 const clean=()=>{observer.disconnect();document.removeEventListener('keydown',key,true);box.remove();zoom=null;};
 const back=async()=>{if(closing)return;closing=true;await W.fly(copy,im,{ms:450});clean();if(zoomOpener?.isConnected)zoomOpener.focus({preventScroll:true});};
 const key=e=>{if(e.key==='Escape'||e.key==='Enter'||e.key===' '){e.preventDefault();e.stopImmediatePropagation();back();}else if(e.key==='Tab'){e.preventDefault();box.focus();}};
 box.addEventListener('pointerdown',e=>{skipClick=false;gesture={x:e.clientX,y:e.clientY,left:view.scrollLeft,top:view.scrollTop,mouse:e.pointerType==='mouse',pan:view.contains(e.target)};if(gesture.mouse&&gesture.pan)view.setPointerCapture(e.pointerId);});
 box.addEventListener('pointermove',e=>{if(!gesture)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;if(Math.hypot(dx,dy)>5)skipClick=true;if(skipClick&&gesture.mouse&&gesture.pan){view.scrollLeft=gesture.left-dx;view.scrollTop=gesture.top-dy;}});
 box.addEventListener('pointerup',()=>gesture=null);box.addEventListener('pointercancel',()=>{gesture=null;skipClick=true;});view.addEventListener('scroll',()=>{if(!initializing)skipClick=true;},{passive:true});box.addEventListener('click',()=>{if(skipClick){skipClick=false;return;}back();});
 document.addEventListener('keydown',key,true);zoom={close:back,remove:clean};W.fly(im,copy,{ms:450}).then(()=>{initializing=false;skipClick=false;});box.focus({preventScroll:true});
}

W.open=(jobId,opts={})=>{
 if(current)current.remove();let job=W.job(jobId);if(!job)throw Error('Unknown job: '+jobId);
 let closedResolve;const closed=new Promise(resolve=>closedResolve=resolve);
 let part=opts.part?W.part(opts.part):W.lead(job),item={job:job.id,part:part.id},alive=true,closing=false,dispose=()=>{},stageStep=null,stageInput=()=>{},stopEmbedded=()=>{};
 const layer=el('div','wk-open');layer.setAttribute('role','dialog');layer.setAttribute('aria-modal','true');layer.setAttribute('aria-label',job.title);layer.tabIndex=-1;
 const top=el('div','wk-open-top'),stage=el('div','wk-stage'),column=el('div','wk-column'),close=btn('',()=>api.close(),'wk-round wk-close');close.setAttribute('aria-label',W.word('close'));close.append(W.svg('<path d="M2 2l8 8M10 2l-8 8"/>',14,'wk-close-icon','0 0 12 12'));top.append(close);layer.append(top,stage,column);layer.style.opacity='0';document.body.append(layer);
 const opener=opts.from?.closest('button,a,[tabindex]')||document.activeElement;const inertRoots=[...document.querySelectorAll('.cx')];inertRoots.forEach(r=>r.inert=true);
 const normalize=xs=>xs.map(x=>typeof x==='string'?{job:x}:x);let list=normalize(opts.list||[]);let at=list.findIndex(x=>x.job===job.id&&(!x.part||x.part===part.id));if(at<0)at=list.findIndex(x=>x.job===job.id);
 let stepper=W.stepper(layer,{label:'',arrow:'right',onNext:()=>{if(closing)return;if(list[at+1])step(1);else if(opts.end)api.close(true).then(()=>opts.end.onEnd?.());},onBack:()=>step(-1),hidden:!list.length});
 function updateStepper(){const next=list[at+1],label=next?W.word('next',{name:next.job===job.id&&next.part?W.part(next.part).label:W.job(next.job).title}):opts.end?.label||'';const short=next?(next.job===job.id&&next.part?W.part(next.part).short:W.job(next.job).short):null;stepper.set({label,shortLabel:short?W.word('next',{name:short}):'',arrow:next?'right':opts.end?.arrow||'right',nextDisabled:false,backDisabled:at<=0,hidden:!list.length});const pill=stepper.el.querySelector('.wk-next'),focused=document.activeElement===pill;pill.hidden=!next&&!opts.end;if(pill.hidden&&focused)stepper.el.querySelector('.wk-back').focus({preventScroll:true});}
 function drawColumn(){
  column.replaceChildren();const meta=el('div','wk-meta');meta.append(W.chip(job.client),el('span','',job.year));column.append(meta,el('h2','wk-open-title',job.title),el('p','wk-words d',job.words));
  if(job.role){const r=el('div','wk-role');r.append(el('div','wk-eyebrow',W.word('myPart')),el('p','d',job.role));column.append(r);}
  if(job.note)column.append(el('p','wk-note d',job.note));
  if(job.parts.length>1){const ps=el('div','wk-parts');for(const p of job.parts){const b=btn(p.label+(p.kind==='pages'?W.word('pagesSuffix',{n:p.pages}):''),async()=>{stopEmbedded();W.prefetchPart(p,'high');await W.ensureCards(W.firstPictures(p));if(!alive||closing)return;part=p;item={job:job.id,part:p.id};W.opened=item;const replacement=opts.onJump?.({...item});if(Array.isArray(replacement)){list=normalize(replacement);at=list.findIndex(x=>x.job===job.id&&(!x.part||x.part===part.id));}render();});b.setAttribute('aria-pressed',String(p===part));ps.append(b);}column.append(ps);}
  column.append(W.apps(part.apps),W.crafts(job.crafts,{words:true}));
  if(job.caseStudy){const b=btn(W.word('caseStudy'),()=>W.toast(W.word('caseStub')),'wk-pill wk-case-link');b.prepend(W.chest(22));column.append(b);}
  if(opts.roads&&job.parts.some(p=>p.craft!==part.craft)){const roads=el('div','wk-roads');roads.append(el('h3','', W.word('otherRoads')));for(const p of job.parts.filter(p=>p.craft!==part.craft)){const b=btn('',async()=>{stopEmbedded();W.prefetchPart(p,'high');await W.ensureCards(W.firstPictures(p));if(!alive||closing)return;part=p;item={job:job.id,part:p.id};W.opened=item;const replacement=opts.onJump?.({...item});if(Array.isArray(replacement)){list=normalize(replacement);at=list.findIndex(x=>x.job===job.id&&(!x.part||x.part===part.id));if(at<0)at=list.findIndex(x=>x.job===job.id);}else{const found=list.findIndex(x=>x.job===job.id&&(!x.part||x.part===part.id));if(found>=0)at=found;}render();},'');b.append(el('span','',p.label),el('span','wk-eyebrow',p.craft));roads.append(b);}column.append(roads);}
 }
 function drawStage(){
  dispose();dispose=()=>{};stopEmbedded=()=>{};stageStep=null;stageInput=()=>{};stage.replaceChildren();const main=el('div','wk-stage-main'),controls=el('div','wk-stage-controls');stage.append(main);const cleanup=[];dispose=()=>{cleanup.forEach(f=>f());stopEmbedded();stage.querySelectorAll('video').forEach(v=>v.pause());};
  const phoneSize=measure=>{let lastWidth=-1,lastCap=-1;const size=()=>{if(!W.phone()||matchMedia('(orientation:landscape) and (max-height:420px)').matches){main.style.height='';lastWidth=-1;return;}const width=main.clientWidth,cap=innerHeight*.6;if(width===lastWidth&&cap===lastCap)return;lastWidth=width;lastCap=cap;main.style.height=measure(width,cap)+'px';};const ro=new ResizeObserver(size);ro.observe(main);addEventListener('resize',size);cleanup.push(()=>{ro.disconnect();removeEventListener('resize',size);});size();};
  if(part.kind==='pages'){
   const views=part.book.views;let index=0,busy=false;const read=el('div','wk-reading');main.append(read);const label=el('span','wk-page-label');label.setAttribute('aria-live','polite');const back=btn('',()=>turn(-1),'wk-round wk-page-back'),next=btn('',()=>turn(1),'wk-round wk-page-next');back.setAttribute('aria-label',W.word('back'));next.setAttribute('aria-label',W.word('forward'));back.append(W.arrow('left'));next.append(W.arrow());controls.append(back,label,next);stage.append(controls);
   let unfit=()=>{};cleanup.push(()=>unfit());
   const makeView=i=>{const v=views[i],sheet=el('div','wk-reading-sheet'+(v.pics.length===2?' wk-reading-spread':''));for(const n of v.pics)sheet.append(W.image(n,part,{full:true}));if(v.span===2)sheet.append(el('span','wk-reading-gutter'));W._pictureOwner(sheet);sheet.dataset.view=i;if(part.book.mode==='sheets'&&i===views.length-1&&part.pages<=part.pics.length)sheet.style.boxShadow='8px 12px 26px var(--tone-18)';return sheet;};
   phoneSize((width,cap)=>Math.min(cap,width/(part.book.page*Math.max(...views.map(v=>v.span)))));
   function paint(){unfit();const v=views[index],sheet=makeView(index);read.replaceChildren(sheet);const resize=()=>{const r=read.getBoundingClientRect(),h=W.phone()?Math.min(r.height,r.width/(part.book.page*v.span)):Math.min(r.height*(part.book.mode==='booklet'?.86:1),r.width/(part.book.page*(part.book.mode==='booklet'?2:1)));sheet.style.width=h*part.book.page*v.span+'px';sheet.style.height=h+'px';};const ro=new ResizeObserver(resize);ro.observe(read);resize();unfit=()=>ro.disconnect();const focused=document.activeElement;back.disabled=index===0;next.disabled=index===views.length-1;if(focused===next&&next.disabled)back.focus({preventScroll:true});else if(focused===back&&back.disabled)next.focus({preventScroll:true});let start=1;for(let k=0;k<index;k++)start+=views[k].span;start=Math.min(start,part.pages);const end=Math.min(start+v.span-1,part.pages),shown=views.reduce((n,v)=>n+v.span,0);label.textContent=index===views.length-1&&part.pages>shown?W.word('pagesFirst',{shown,total:part.pages}):W.word('pageLabel',{start,end:end>start?W.word('pageEnd',{n:end}):'',total:part.pages});const neighbour=views[index+1],preload=()=>{if(neighbour)for(const n of neighbour.pics){W.requestFull([n],'low');}};if(W._initialPiece)W.ready.then(preload);else preload();}
   async function turn(dir){if(busy||index+dir<0||index+dir>=views.length)return;busy=true;const upcoming=views[index+dir];W.requestFull(upcoming.pics,'high');await W.ensureCards(upcoming.pics);if(!alive||closing){busy=false;return;}const old=read.firstElementChild,from=index;index+=dir;if(W.rm()){paint();busy=false;return;}if(part.book.mode==='sheets'){paint();const incoming=read.firstElementChild;if(!W._drawn(old)||!W._drawn(incoming)){read.append(old);await W.idle();if(!W._drawn(old)||!W._drawn(incoming)){old.remove();busy=false;return;}if(dir<0)old.remove();}if(dir>0){read.append(old);await W.animate(old,[{transform:'translateX(0) rotate(0deg)',opacity:1},{transform:'translateX(-120%) rotate(-8deg)',opacity:0}],{duration:450});old.remove();}else await W.animate(incoming,[{transform:'translateX(-120%) rotate(-8deg)',opacity:0},{transform:'none',opacity:1}],{duration:450});}else{paint();const nextSheet=read.firstElementChild;read.append(old);await W._paperTurn(read,old,nextSheet,part,from,index);old.remove();}busy=false;}
   stageStep=turn;let gesture=null;read.style.touchAction='pan-y pinch-zoom';read.addEventListener('pointerdown',e=>{if(!e.isPrimary){gesture=null;return;}gesture={x:e.clientX,y:e.clientY};});read.addEventListener('pointercancel',()=>gesture=null);read.addEventListener('pointerup',e=>{if(!gesture)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null;if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.3)turn(dx<0?1:-1);});paint();return;
  }
  function shape(node,index){if(part.kind!=='long'||!part.picNames)return;const object=node.querySelector('.wk-object');object.classList.remove('wk-object-screen');object.classList.add('wk-object-'+['screen','tablet','phone'][index]);if(index>0){const ratio=index===1?.75:9/19.5;node._wkFit=()=>{const r=node.getBoundingClientRect(),w=Math.min(r.width,r.height*ratio);object.style.width=w+'px';object.style.height=w/ratio+'px';};node._wkFit();}}
  phoneSize((width,cap)=>{const probe=el('div','wk-size-probe');Object.assign(probe.style,{position:'absolute',visibility:'hidden',pointerEvents:'none',left:'-20000px',top:'0',width:width+'px',height:cap+'px'});main.append(probe);let height=0;for(let i=0;i<Math.max(1,part.pics.length);i++){const model=W.thing(part,{pic:i});probe.append(model);shape(model,i);model._wkFit();height=Math.max(height,model.querySelector('.wk-object').getBoundingClientRect().height);model.remove();}probe.remove();return height;});
  let picIndex=0;let thing,scroll=null,tour=0,tourDone=null;const stopTour=()=>{tour++;tourDone?.();tourDone=null;};stageInput=stopTour;for(const name of ['pointerdown','wheel','touchstart']){document.addEventListener(name,stopTour,{passive:true,capture:true});cleanup.push(()=>document.removeEventListener(name,stopTour,true));}cleanup.push(stopTour);const picture=()=>{
   main.replaceChildren();thing=W.thing(part,{pic:picIndex,full:true});main.append(thing);
   if(part.kind==='long'){
    shape(thing,picIndex);
    scroll=thing.querySelector('.wk-face');scroll.classList.add('wk-long-scroll');scroll.tabIndex=0;scroll.setAttribute('aria-label',W.word('scroll'));
    let start=null;const stop=stopTour;for(const name of ['wheel','touchstart','keydown'])scroll.addEventListener(name,stop,{passive:true});scroll.addEventListener('pointerdown',e=>{stop();if(e.pointerType==='mouse'){start={y:e.clientY,top:scroll.scrollTop};scroll.setPointerCapture(e.pointerId);}});scroll.addEventListener('pointermove',e=>{if(start)scroll.scrollTop=start.top+start.y-e.clientY;});scroll.addEventListener('pointerup',()=>start=null);scroll.addEventListener('pointercancel',()=>start=null);cleanup.push(stop);
   }
  if(part.pics[picIndex+1])W.requestFull([part.pics[picIndex+1]],'low');};picture();
  let liveButton=null,liveFrame=null,liveEpoch=0,liveTimer=0,liveObserver=null;
  if(part.live){
   stopEmbedded=()=>{liveEpoch++;clearTimeout(liveTimer);liveObserver?.disconnect();liveObserver=null;liveFrame?.remove();liveFrame=null;liveButton?.setAttribute('aria-pressed','false');};
   const toggle=()=>{
    if(!alive||closing)return;
    if(liveFrame){stopEmbedded();return;}
    const epoch=++liveEpoch,face=thing.querySelector('.wk-face'),view=part.live.views[part.pics[picIndex]],frame=el('iframe','wk-embed wk-live-frame');
    liveFrame=frame;frame.title=W.word('liveFrame');frame.tabIndex=0;frame.style.visibility='hidden';frame.setAttribute('aria-hidden','true');
    Object.assign(frame.style,{width:view[0]+'px',height:view[1]+'px'});
    const resize=()=>frame.style.transform='scale('+(face.getBoundingClientRect().width/view[0])+')';
    const fail=()=>{if(epoch===liveEpoch)stopEmbedded();};
    liveButton.setAttribute('aria-pressed','true');liveTimer=setTimeout(fail,6000);frame.addEventListener('error',fail);
    frame.addEventListener('load',async()=>{
     try{
      const win=frame.contentWindow;await win.document.fonts.ready;
      await new Promise(resolve=>{const check=()=>{if(epoch!==liveEpoch)return resolve();if(win.__hpReady&&win.document.querySelector('[data-chain] .hp-link[transform]'))win.requestAnimationFrame(()=>win.requestAnimationFrame(resolve));else win.requestAnimationFrame(check);};check();});
      if(epoch!==liveEpoch||!alive||closing)return;
      clearTimeout(liveTimer);frame.style.visibility='visible';frame.removeAttribute('aria-hidden');
      win.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();api.close();}},true);
      frame.focus();win.focus();
     }catch{fail();}
    });
    frame.src=part.live.src;face.append(frame);resize();liveObserver=new ResizeObserver(resize);liveObserver.observe(face);
   };
   liveButton=btn(W.word('tryLive'),toggle);liveButton.setAttribute('aria-label',W.word('tryLiveName'));liveButton.setAttribute('aria-pressed','false');
  }
  if(part.kind!=='long'){main.style.touchAction='pan-y pinch-zoom';stage.style.touchAction='pan-y pinch-zoom';}
  let swipe=null,swipeMoved=false;
  stage.addEventListener('pointerdown',e=>{swipeMoved=false;if(!e.isPrimary){swipe=null;return;}if(part.kind==='long'||e.target.closest('button'))return;swipe={x:e.clientX,y:e.clientY};(main.contains(e.target)?main:stage).setPointerCapture(e.pointerId);});
  stage.addEventListener('pointerup',e=>{if(!swipe)return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.3){swipeMoved=true;if(stageStep)stageStep(dx<0?1:-1);else step(dx<0?1:-1);}});
  stage.addEventListener('pointercancel',()=>swipe=null);
  if(part.kind==='long'){
   const glide=btn(W.word('scroll'),()=>{if(!scroll)return;stopTour();const sc=scroll,token=++tour,start=sc.scrollTop,distance=sc.scrollHeight-sc.clientHeight-start;if(W.rm()){sc.scrollTop=sc.scrollHeight;return;}W._track(new Promise(resolve=>tourDone=resolve));let t0;const tick=t=>{if(token!==tour||!alive)return;t0??=t;const k=Math.min(1,(t-t0)/5000);sc.scrollTop=start+distance*k;if(k<1)requestAnimationFrame(tick);else stopTour();};requestAnimationFrame(tick);});controls.append(glide);
   if(part.picNames)controls.classList.add('wk-device-controls');if(part.picNames)for(const [i,name]of part.picNames.entries()){const b=btn(name,async()=>{W.requestFull([part.pics[i]],'high');await W.ensureCards([part.pics[i]]);if(!alive||closing)return;picIndex=i;stopTour();picture();for(const c of controls.querySelectorAll('[aria-pressed]'))c.setAttribute('aria-pressed',String(c===b));});b.setAttribute('aria-pressed',String(i===0));controls.append(b);}stage.append(controls);
  }else if(part.kind==='video'){
   const face=thing.querySelector('.wk-face'),play=btn('',async()=>{
    if(!alive||closing)return;
    if(part.clip){let v=face.querySelector('video');if(!v){v=el('video','wk-video');v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.preload='none';v.src='media/'+part.clip;face.append(v);}if(v.paused){await v.play().catch(()=>{});play.querySelector('.wk-play-mark').hidden=true;play.setAttribute('aria-label',W.word('pause'));}else{v.pause();play.querySelector('.wk-play-mark').hidden=false;play.setAttribute('aria-label',W.word('play'));}}
    else if(part.youtube){stopEmbedded();const frame=el('iframe','wk-embed wk-youtube');frame.title=job.title;frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;frame.src=W.word('youtubeBase',{id:part.youtube});frame.tabIndex=0;play.remove();face.append(frame);frame.focus();stopEmbedded=()=>{frame.remove();if(face.isConnected&&!play.isConnected)face.append(play);};}
   },'wk-video-button');play.setAttribute('aria-label',W.word('play'));const mark=W.playMark(part);if(mark)play.append(mark);face.querySelector('.wk-play-mark')?.remove();face.append(play);
  }else{
   const multi=part.pics.length>1;if(multi){const thumbs=el('div','wk-thumbs');const choose=async i=>{stopEmbedded();const next=Math.max(0,Math.min(part.pics.length-1,i));W.requestFull([part.pics[next]],'high');await W.ensureCards([part.pics[next]]);if(!alive||closing)return;picIndex=next;picture();update();};const back=btn('',()=>choose(picIndex-1),'wk-round'),next=btn('',()=>choose(picIndex+1),'wk-round');back.setAttribute('aria-label',W.word('back'));next.setAttribute('aria-label',W.word('forward'));back.append(W.arrow('left'));next.append(W.arrow());let viewVideo=null;
   const clipLabel=()=>{if(!part.clips)return;const clip=part.clips[picIndex];look.textContent=W.word(clip?(viewVideo&&!viewVideo.paused?'pause':'play'):'look');if(clip)look.setAttribute('aria-pressed',String(!!viewVideo&&!viewVideo.paused));else look.removeAttribute('aria-pressed');};
   const toggleClip=()=>{if(!alive||closing||!part.clips?.[picIndex])return;if(!viewVideo){viewVideo=el('video','wk-video');viewVideo.muted=true;viewVideo.defaultMuted=true;viewVideo.loop=true;viewVideo.playsInline=true;viewVideo.preload='none';viewVideo.src='media/'+part.clips[picIndex];thing.querySelector('.wk-face').append(viewVideo);viewVideo.addEventListener('play',clipLabel);viewVideo.addEventListener('pause',clipLabel);}if(viewVideo.paused)viewVideo.play().catch(clipLabel);else viewVideo.pause();clipLabel();};
   const look=liveButton||btn(W.word('look'),()=>part.clips?.[picIndex]?toggleClip():closer(thing));
   if(part.clips){stopEmbedded=()=>{if(viewVideo){viewVideo.pause();viewVideo.removeAttribute('src');viewVideo.load();viewVideo.remove();viewVideo=null;}clipLabel();};main.addEventListener('click',e=>{if(!swipeMoved&&(e.target===main||thing.contains(e.target)))toggleClip();});}
   controls.append(back,look,next);for(const [i,name]of part.pics.entries()){const b=btn('',()=>choose(i),'wk-thumb');b.setAttribute('aria-label',part.picNames?.[i]||W.word('thumbnailName',{label:part.label,n:i+1}));const im=W.image(name,part,{defer:true});im.removeAttribute('data-wk-pic');b.append(im);thumbs.append(b);}function update(){const focused=document.activeElement;clipLabel();back.disabled=picIndex===0;next.disabled=picIndex===part.pics.length-1;[...thumbs.children].forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===picIndex));const neighbour=picIndex===part.pics.length-1?picIndex-1:picIndex+1;b.hidden=part.clips?Math.abs(i-picIndex)>1:i!==picIndex&&i!==neighbour;const im=b.firstElementChild;if(!b.hidden)W._requestImage(im);});if(part.clips&&thumbs.contains(focused)&&focused.hidden)thumbs.children[picIndex].focus({preventScroll:true});}update();stageStep=dir=>choose(picIndex+dir);stage.append(thumbs,controls);}else{controls.append(liveButton||btn(W.word('look'),()=>closer(thing)));stage.append(controls);}
  }
  if(part.tocome||part.kind==='video'&&part.length){const tag=el('span','wk-eyebrow wk-still',part.tocome?W.word('still'):W.word('videoLength',{length:part.length}));main.classList.add('wk-has-still');if(W.phone()){if(controls.isConnected){controls.classList.add('wk-controls-caption');controls.prepend(tag);}else stage.insertBefore(tag,main.nextSibling);}else main.append(tag);const place=()=>{const a=main.getBoundingClientRect(),b=thing.querySelector('.wk-object').getBoundingClientRect();tag.style.left=(b.left-a.left)+'px';tag.style.top=(b.bottom-a.top+8)+'px';};if(!W.phone()){const ro=new ResizeObserver(place);ro.observe(thing);cleanup.push(()=>ro.disconnect());place();}}
 }
 function objectAt(root){return root?.matches?.('.wk-object,.wk-reading-sheet')?root:root?.closest?.('.wk-object,.wk-reading-sheet')||root?.querySelector?.('.wk-object,.wk-reading-sheet');}
 let moving=null,entrance=Promise.resolve();
 async function move(from,to,opening){
  const a=objectAt(from),b=objectAt(to),piece=opening?b:a,canFly=!!(a&&b&&W._drawn(a)&&(opening||W._drawn(b)));
  if(W.rm()){layer.style.opacity='1';return;}
  layer.style.opacity=opening?'0':'1';if(opening&&canFly&&piece)piece.style.visibility='hidden';
  try{
   if(canFly)for(const im of piece?.querySelectorAll('img')||[]){im.loading='eager';await im.decode().catch(()=>{});}
   if(!alive)return;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));for(const t of stage.querySelectorAll('.wk-thing'))t._wkFit?.();
   let copy=null,transform='none';
   if(canFly){
    const ar=a.getBoundingClientRect(),br=b.getBoundingClientRect(),r=piece.getBoundingClientRect();
    if(ar.width&&br.width){
     copy=piece.cloneNode(true);W._unwait(copy);copy.classList.add('wk-object-flight');for(const im of copy.querySelectorAll('img[data-wk-name]')){const card=(opening?a:b)?.querySelector('img[data-wk-name="'+im.dataset.wkName+'"]');if(card)im.src=card.currentSrc||card.src;}copy.querySelectorAll('.wk-full-image').forEach(im=>im.remove());copy.setAttribute('aria-hidden','true');copy.querySelectorAll('video,iframe').forEach(v=>v.remove());for(const im of copy.querySelectorAll('img')){im.loading='eager';await im.decode().catch(()=>{});}
     Object.assign(copy.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',margin:'0',visibility:'visible',transformOrigin:'0 0',zIndex:'95',pointerEvents:'none',maxWidth:'none',maxHeight:'none'});
     const target=opening?ar:br,scale=target.width/r.width;transform='translate('+(target.left-r.left)+'px,'+(target.top-r.top)+'px) scale('+scale+')';copy.style.transform=opening?transform:'none';await W._inheritPictures(copy,opening?a:b);document.body.append(copy);W._resumeFull(copy);moving=copy;a.style.visibility='hidden';b.style.visibility='hidden';
    }
   }
   if(!copy&&piece)piece.style.visibility='';
   const ground=W.animate(layer,[{opacity:opening?0:1},{opacity:opening?1:0}],{duration:200,delay:opening?40:0,easing:'linear',fill:'both'});layer.style.opacity=opening?'1':'0';
   if(copy){await Promise.all([ground,W.animate(copy,opening?[{transform},{transform:'none'}]:[{transform:'none'},{transform}],{duration:500,easing:'cubic-bezier(.2,.8,.2,1)'})]);a.style.visibility='';b.style.visibility='';if(opening)W._handoffPictures(copy,b);copy.remove();moving=null;W._resumeFull(a);W._resumeFull(b);}else await ground;
  }finally{if(piece){piece.style.visibility='';W._resumeFull(piece);}}
 }

 let renderEpoch=0;
 function render(){const epoch=++renderEpoch;W.prefetchPart(part,'high').then(()=>{if(epoch===renderEpoch&&alive&&!closing&&list[at+1])W.prefetchPart(list[at+1].part||W.lead(list[at+1].job),'low');});W.address.piece(item.part);W.opened=item;layer.setAttribute('aria-label',job.title);drawColumn();drawStage();updateStepper();if(W.phone()||matchMedia('(orientation:landscape) and (max-height:420px)').matches)layer.scrollTop=0;}
 let stepping=false;
 async function step(dir){if(stepping)return;if(at+dir<0||at+dir>=list.length)return;stepping=true;stopEmbedded();const upcoming=list[at+dir],nextPart=upcoming.part?W.part(upcoming.part):W.lead(upcoming.job);W.prefetchPart(nextPart,'high');await W.ensureCards(W.firstPictures(nextPart));stepping=false;if(!alive||closing)return;at+=dir;const entry=list[at];job=W.job(entry.job);part=entry.part?W.part(entry.part):W.lead(job);item={job:job.id,part:part.id};render();opts.onStep?.(entry);}
 const key=e=>{
  if(zoom)return;stageInput();if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();api.close();}
  else if(e.key==='Tab'){if(closing)return;const fs=[...layer.querySelectorAll('button,a,iframe,[tabindex="0"]')].filter(e=>!e.disabled&&e.getClientRects().length&&!e.closest('[hidden],[inert],[aria-hidden="true"]')),i=fs.indexOf(document.activeElement);e.preventDefault();fs[i<0?(e.shiftKey?fs.length-1:0):(i+(e.shiftKey?-1:1)+fs.length)%fs.length]?.focus();}
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(e.target.closest('.wk-long-scroll'))return;e.preventDefault();e.stopImmediatePropagation();if(e.target.closest('.wk-stage')&&stageStep)stageStep(e.key==='ArrowRight'?1:-1);else step(e.key==='ArrowRight'?1:-1);}
 };
 dialogKey=key;
 const api={closed,get closing(){return closing;},async close(toCross=false){if(closing||!alive)return;stopEmbedded();W.address.close();closing=true;if(toCross){layer.classList.add('wk-returning');inertRoots.forEach(r=>r.inert=false);opts.onReturnStart?.();}await entrance;if(!alive)return;zoom?.remove();const dest=opts.tileFor?.(item)||(!opts.tileFor?opts.from:null);await W._track(move(stage,dest?.isConnected?dest:null,false));api.remove();if(!toCross&&dest?.isConnected)(dest.closest('button,a,[tabindex]')||dest).focus?.({preventScroll:true});else if(!toCross&&opener?.isConnected)opener.focus?.({preventScroll:true});opts.onClose?.();},remove(){if(!alive)return;alive=false;moving?.remove();zoom?.remove();dispose();stepper.destroy();layer.remove();inertRoots.forEach(r=>r.inert=false);if(current===api){current=null;dialogKey=null;W.opened=null;}closedResolve();}};
 current=api;render();entrance=W._track(opts.instant?(layer.style.opacity='1',Promise.resolve()):move(opts.from,stage,true)).then(()=>{if(alive&&!closing)close.focus({preventScroll:true});});return api;
};
W._pieceClosing=()=>!!current?.closing;
W._closePiece=()=>{if(!current)return Promise.resolve();const api=current;api.close();return api.closed;};
W._closeNow=()=>current?.remove();
})();
