(()=>{
'use strict';
const W=window.WK,el=W.el,btn=W.button;let current=null,zoom=null,dialogKey=null;document.addEventListener('keydown',e=>dialogKey?.(e),true);
// A small drawn i in a circle, for a note that sits beside a piece.
const infoMark=()=>{const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 16 16');svg.setAttribute('aria-hidden','true');for(const [tag,a] of [['circle',{cx:8,cy:8,r:7.2}],['path',{d:'M8 7v5'}],['circle',{cx:8,cy:4.6,r:.95,class:'f'}]]){const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(a))n.setAttribute(k,v);svg.append(n);}return svg;};
// See-through loops (animated WebP) are fetched once; each play gets its own address, so it starts again on its first frame.
const loopBlobs=new Map(),loopReady=new Map(),loopBlob=name=>{if(!loopBlobs.has(name))loopBlobs.set(name,fetch('media/'+name).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.blob();}).then(b=>{loopReady.set(name,b);return b;},e=>{loopBlobs.delete(name);throw e;}));return loopBlobs.get(name);};
// A video with sound plays it when you press Play; the speaker button turns it off and on for every such video.
let soundOn=true;
const fit=(root,ratio,node)=>{const resize=()=>{const r=root.getBoundingClientRect(),w=Math.min(r.width,r.height*ratio);node.style.width=w+'px';node.style.height=w/ratio+'px';};const ro=new ResizeObserver(resize);ro.observe(root);resize();return ()=>ro.disconnect();};
// In a live demo, a link that would leave (mail, a new tab, another site) stays put, and a short note in the demo says where it goes on the real page.
const keepInside=(win,frame,width)=>{const doc=win.document,css=getComputedStyle(document.documentElement);let note=null,timer=0;
 doc.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a)return;let url;try{url=new URL(a.getAttribute('href'),doc.baseURI);}catch{return;}const mail=url.protocol==='mailto:';if(!mail&&a.target!=='_blank'&&url.origin===win.location.origin)return;e.preventDefault();e.stopImmediatePropagation();
  const site=url.hostname.replace(/^www\./,''),scale=frame.getBoundingClientRect().width/width||1;
  if(!note){note=doc.createElement('div');note.setAttribute('role','status');Object.assign(note.style,{position:'fixed',left:'50%',bottom:'6%',zIndex:'2147483647',maxWidth:'86%',padding:'.65em 1.1em',borderRadius:'999px',background:css.getPropertyValue('--piece-tone-8'),color:css.getPropertyValue('--paper'),font:'500 1em/1.3 Outfit,system-ui,sans-serif',textAlign:'center',pointerEvents:'none',transform:'translateX(-50%)',opacity:'0',transition:W.rm()?'none':'opacity .2s'});doc.body.append(note);}
  note.style.fontSize=Math.round(14/scale)+'px';note.textContent=mail?W.word('demoMail'):W.word('demoLink',{name:{'linkedin.com':'LinkedIn','youtube.com':'YouTube'}[site]||site});note.getBoundingClientRect();note.style.opacity='1';clearTimeout(timer);timer=setTimeout(()=>note.style.opacity='0',2600);},true);
 doc.addEventListener('auxclick',e=>{if(e.target.closest?.('a[href]'))e.preventDefault();},true);};
// Look closer: the picture at twice its size to pan around, or the whole of it when that fits and is clearly bigger. A before and after shows both halves whenever they fit at a fifth bigger, and otherwise opens on the before half.
function closer(source){
 if(zoom)return;const plane=W._picture(source),im=plane?.tagName==='IMG'?plane:plane?.querySelector('img');if(!im)return;
 if(!W._drawn(source))return;const zoomOpener=document.activeElement,box=el('div','wk-zoom'),view=el('div','wk-zoom-view'),space=el('div','wk-zoom-space'),copy=im.dataset.wkName?W.image(im.dataset.wkName,W.part(W.opened.part),{full:true}):im.cloneNode();W._unwait(copy);box.tabIndex=0;box.setAttribute('role','button');box.setAttribute('aria-label',W.word('back'));copy.loading='eager';copy.draggable=false;copy.removeAttribute('data-wk-pic');space.append(copy);const sideNames=im.dataset.wkName&&W.part(W.opened.part)?.sides,sides=sideNames?W._sides(sideNames):null;if(sides){sides.style.opacity='0';space.append(sides);}view.append(space);box.append(view);document.body.append(box);const zoomLoaded=W.loader(box);if(im.dataset.wkName)W.requestFull([im.dataset.wkName],'high').then(zoomLoaded);else zoomLoaded();
 let closing=false,gesture=null,skipClick=false,initializing=true;
 const layout=()=>{const original=im.dataset.wkName?W.pic(im.dataset.wkName):null,nw=original?.w||im.naturalWidth||im.width,nh=original?.h||im.naturalHeight||im.height;if(!nw||!nh)return;const r=im.getBoundingClientRect(),cs=getComputedStyle(im),stage=cs.objectFit==='cover'?Math.max(r.width/nw,r.height/nh):Math.min(r.width/nw,r.height/nh),fit=Math.min(view.clientWidth/nw,view.clientHeight/nh,2),scale=fit<stage*(sides?1.2:1.5)?Math.min(stage*2,2):fit,w=nw*scale,h=nh*scale;copy.style.width=w+'px';copy.style.height=h+'px';space.style.width=Math.max(view.clientWidth,w)+'px';space.style.height=Math.max(view.clientHeight,h)+'px';copy.style.left=Math.max(0,(view.clientWidth-w)/2)+'px';copy.style.top=Math.max(0,(view.clientHeight-h)/2)+'px';if(sides)Object.assign(sides.style,{left:copy.style.left,top:copy.style.top,width:w+'px',height:h+'px'});view.scrollLeft=sides?0:(view.scrollWidth-view.clientWidth)/2;view.scrollTop=(view.scrollHeight-view.clientHeight)/2;};
 layout();const observer=new ResizeObserver(layout);observer.observe(view);
 const leave=window.stgOver?.(()=>back()),clean=()=>{leave?.(true);observer.disconnect();document.removeEventListener('keydown',key,true);box.remove();zoom=null;};
 const back=async()=>{if(closing)return;closing=true;leave?.();if(sides)sides.style.opacity='0';await W.fly(copy,im,{ms:450});clean();if(zoomOpener?.isConnected)zoomOpener.focus({preventScroll:true});};
 const key=e=>{if(e.key==='Escape'||e.key==='Enter'||e.key===' '){e.preventDefault();e.stopImmediatePropagation();back();}else if(e.key==='Tab'){e.preventDefault();box.focus();}};
 box.addEventListener('pointerdown',e=>{skipClick=false;gesture={x:e.clientX,y:e.clientY,left:view.scrollLeft,top:view.scrollTop,mouse:e.pointerType==='mouse',pan:view.contains(e.target)};if(gesture.mouse&&gesture.pan)view.setPointerCapture(e.pointerId);});
 box.addEventListener('pointermove',e=>{if(!gesture)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;if(Math.hypot(dx,dy)>5)skipClick=true;if(skipClick&&gesture.mouse&&gesture.pan){view.scrollLeft=gesture.left-dx;view.scrollTop=gesture.top-dy;}});
 box.addEventListener('pointerup',()=>gesture=null);box.addEventListener('pointercancel',()=>{gesture=null;skipClick=true;});view.addEventListener('scroll',()=>{if(!initializing)skipClick=true;},{passive:true});box.addEventListener('click',()=>{if(skipClick){skipClick=false;return;}back();});
 document.addEventListener('keydown',key,true);zoom={close:back,remove:clean};W.fly(im,copy,{ms:450}).then(()=>{initializing=false;skipClick=false;if(sides&&!closing)sides.style.opacity='1';});box.focus({preventScroll:true});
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
  if(part.link){const line=el('p','wk-out'),to=part.link.href?el('a','',part.link.words):el('span','d',part.link.words);if(part.link.href){to.href=part.link.href;to.target='_blank';to.rel='noopener';}to.append(W.arrow());line.append(to);column.append(line);}
  if(job.role){const r=el('div','wk-role');r.append(el('div','wk-eyebrow',W.word('myPart')),el('p','d',job.role));column.append(r);}
  if(job.note)column.append(el('p','wk-note d',job.note));
  if(job.parts.length>1){const ps=el('div','wk-parts');for(const p of job.parts){const b=btn(p.label+(p.kind==='pages'?W.word('pagesSuffix',{n:p.pages}):''),async()=>{stopEmbedded();W.prefetchPart(p,'high');await W.ensureCards(W.firstPictures(p));if(!alive||closing)return;part=p;item={job:job.id,part:p.id};W.opened=item;const replacement=opts.onJump?.({...item});if(Array.isArray(replacement)){list=normalize(replacement);at=list.findIndex(x=>x.job===job.id&&(!x.part||x.part===part.id));}redraw(0);});b.setAttribute('aria-pressed',String(p===part));ps.append(b);}column.append(ps);}
  column.append(W.apps(part.apps),W.crafts(job.crafts,{words:true}));
  if(job.caseStudy){const b=btn(W.word('caseStudy'),()=>W.toast(W.word('caseStub')),'wk-pill wk-case-link');b.prepend(W.chest(22));column.append(b);}
  if(opts.roads&&job.parts.some(p=>p.craft!==part.craft)){const roads=el('div','wk-roads');roads.append(el('h3','', W.word('otherRoads')));for(const p of job.parts.filter(p=>p.craft!==part.craft)){const b=btn('',async()=>{stopEmbedded();W.prefetchPart(p,'high');await W.ensureCards(W.firstPictures(p));if(!alive||closing)return;part=p;item={job:job.id,part:p.id};W.opened=item;const replacement=opts.onJump?.({...item});if(Array.isArray(replacement)){list=normalize(replacement);at=list.findIndex(x=>x.job===job.id&&(!x.part||x.part===part.id));if(at<0)at=list.findIndex(x=>x.job===job.id);}else{const found=list.findIndex(x=>x.job===job.id&&(!x.part||x.part===part.id));if(found>=0)at=found;}redraw(0);},'');b.append(el('span','',p.label),el('span','wk-eyebrow',p.craft));roads.append(b);}column.append(roads);}
  if(job.placeholder){const n=el('p','wk-aside');n.append(infoMark(),el('span',W.data.drafts?.jobs?.[job.id]?.placeholder?'d':'',job.placeholder));column.append(n);}
  alignAside();
 }
 // A note beside a piece: beside it, the bottom of its last line sits on the bottom edge of the piece's frame; stacked on phones, it follows the words.
 function alignAside(){const n=column.querySelector(':scope>.wk-aside');if(!n)return;n.style.marginTop='';if(W.phone()){const after=column.querySelector(':scope>.wk-note')||column.querySelector(':scope>.wk-role')||column.querySelector(':scope>.wk-words');if(after&&after.nextElementSibling!==n)after.after(n);return;}if(column.lastElementChild!==n)column.append(n);const frame=stage.querySelector('.wk-reading-sheet');if(!frame)return;const gap=frame.getBoundingClientRect().bottom-(n.getBoundingClientRect().bottom+column.scrollTop);if(gap>0)n.style.marginTop=(parseFloat(getComputedStyle(n).marginTop)+gap)+'px';}

 function drawStage(){
  dispose();dispose=()=>{};stopEmbedded=()=>{};stageStep=null;stageInput=()=>{};stage.replaceChildren();const main=el('div','wk-stage-main'),controls=el('div','wk-stage-controls');stage.append(main);const cleanup=[];dispose=()=>{cleanup.forEach(f=>f());stopEmbedded();stage.querySelectorAll('video').forEach(v=>v.pause());};
  const phoneSize=measure=>{let lastWidth=-1,lastCap=-1;const size=()=>{if(!W.phone()||matchMedia('(orientation:landscape) and (max-height:420px)').matches){main.style.height='';lastWidth=-1;return;}const width=main.clientWidth,cap=innerHeight*.6;if(width===lastWidth&&cap===lastCap)return;lastWidth=width;lastCap=cap;main.style.height=measure(width,cap)+'px';};const ro=new ResizeObserver(size);ro.observe(main);addEventListener('resize',size);cleanup.push(()=>{ro.disconnect();removeEventListener('resize',size);});size();};
  if(part.kind==='pages'){
   const views=part.book.views;let index=0,busy=false;const read=el('div','wk-reading');main.append(read);const shown=views.reduce((n,v)=>n+v.span,0),labelAt=i=>{let start=1;for(let k=0;k<i;k++)start+=views[k].span;start=Math.min(start,part.pages);const end=Math.min(start+views[i].span-1,part.pages);return i===views.length-1&&part.pages>shown?W.word('pagesFirst',{shown,total:part.pages}):W.word('pageLabel',{start,end:end>start?W.word('pageEnd',{n:end}):'',total:part.pages});};const label=el('span','wk-page-label');label.setAttribute('aria-live','polite');const labels=el('span','wk-page-labels');labels.append(label,...views.map((_,i)=>{const size=el('span','wk-page-size',labelAt(i));size.setAttribute('aria-hidden','true');return size;}));const back=btn('',()=>turn(-1),'wk-round wk-page-back'),next=btn('',()=>turn(1),'wk-round wk-page-next');back.setAttribute('aria-label',W.word('back'));next.setAttribute('aria-label',W.word('forward'));back.append(W.arrow('left'));next.append(W.arrow());controls.append(back,labels,next);stage.append(controls);
   let unfit=()=>{};cleanup.push(()=>unfit());
   phoneSize((width,cap)=>Math.min(cap,width/W._bookReach(part)));
   function paint(){unfit();const v=views[index],sheet=W._sheet(part,index);read.replaceChildren(sheet);{const loaded=W.loader(read);W.requestFull(v.pics,'high').then(loaded);}const resize=()=>{W._placeSheet(read,sheet,part,index);alignAside();};const ro=new ResizeObserver(resize);ro.observe(read);resize();unfit=()=>ro.disconnect();const focused=document.activeElement;back.disabled=index===0;next.disabled=index===views.length-1;if(focused===next&&next.disabled)back.focus({preventScroll:true});else if(focused===back&&back.disabled)next.focus({preventScroll:true});label.textContent=labelAt(index);const neighbour=views[index+1],preload=()=>{if(neighbour)for(const n of neighbour.pics){W.requestFull([n],'low');}};if(W._initialPiece)W.ready.then(preload);else preload();}
   // A booklet's next view is painted with nothing showing (it still loads and fades in as usual) until the turn's leaf covers it, so its pages never flash in early.
   async function turn(dir){if(busy||index+dir<0||index+dir>=views.length)return;busy=true;const upcoming=views[index+dir];W.requestFull(upcoming.pics,'high');const waiting=W.loader(read);await W.ensureCards(upcoming.pics);waiting();if(!alive||closing){busy=false;return;}const old=read.firstElementChild,from=index;index+=dir;if(W.rm()){paint();busy=false;return;}if(part.book.mode==='sheets'&&W._coil(part)){paint();const incoming=read.firstElementChild;read.append(old);await W._coilFlip(read,old,incoming,part,from,index);old.remove();}else if(part.book.mode==='sheets'){paint();const incoming=read.firstElementChild;if(!W._drawn(old)||!W._drawn(incoming)){read.append(old);await W.idle();if(!W._drawn(old)||!W._drawn(incoming)){old.remove();busy=false;return;}if(dir<0)old.remove();}if(dir>0){read.append(old);await W.animate(old,[{transform:'translateX(0) rotate(0deg)',opacity:1},{transform:'translateX(-120%) rotate(-8deg)',opacity:0}],{duration:450});old.remove();}else await W.animate(incoming,[{transform:'translateX(-120%) rotate(-8deg)',opacity:0},{transform:'none',opacity:1}],{duration:450});}else{paint();const nextSheet=read.firstElementChild;nextSheet.style.clipPath='inset(50%)';read.append(old);await W._paperTurn(read,old,nextSheet,part,from,index);nextSheet.style.clipPath='';old.remove();}busy=false;}
   stageStep=turn;let gesture=null;read.style.touchAction='pan-y pinch-zoom';read.addEventListener('pointerdown',e=>{if(!e.isPrimary){gesture=null;return;}gesture={x:e.clientX,y:e.clientY};});read.addEventListener('pointercancel',()=>gesture=null);read.addEventListener('pointerup',e=>{if(!gesture)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;gesture=null;if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.3)turn(dx<0?1:-1);});paint();return;
  }
  function shape(node,index){if(part.kind!=='long'||!part.picNames)return;const object=node.querySelector('.wk-object');object.classList.remove('wk-object-screen');object.classList.add('wk-object-'+['screen','tablet','phone'][index]);if(index>0){const ratio=index===1?.75:9/19.5;node._wkFit=()=>{const r=node.getBoundingClientRect(),w=Math.min(r.width,r.height*ratio);object.style.width=w+'px';object.style.height=w/ratio+'px';};node._wkFit();}}
  phoneSize((width,cap)=>{const probe=el('div','wk-size-probe');Object.assign(probe.style,{position:'absolute',visibility:'hidden',pointerEvents:'none',left:'-20000px',top:'0',width:width+'px',height:cap+'px'});main.append(probe);let height=0;for(let i=0;i<Math.max(1,part.pics.length);i++){const model=W.thing(part,{pic:i});probe.append(model);shape(model,i);model._wkFit();height=Math.max(height,model.querySelector('.wk-object').getBoundingClientRect().height);model.remove();}probe.remove();return height;});
  let picIndex=part.cover||0,target=picIndex,tagSync=()=>{},settle=null,slideDone=Promise.resolve(),look=null,motion=null,motionTimer=0;let thing,scroll=null,tour=0,tourDone=null;const stopTour=()=>{tour++;tourDone?.();tourDone=null;};stageInput=stopTour;for(const name of ['pointerdown','wheel','touchstart']){document.addEventListener(name,stopTour,{passive:true,capture:true});cleanup.push(()=>document.removeEventListener(name,stopTour,true));}cleanup.push(stopTour);
  // One picture gives way to the next: the same shape slides the way you go, another shape crossfades (a short crossfade under reduced motion).
  const shapeOf=t=>{const o=t?.querySelector('.wk-object'),r=o?.getBoundingClientRect();return r?.height?{kind:[...o.classList].find(c=>/^wk-object-(?!flight)/.test(c)),ratio:r.width/r.height}:null;};
  const slide=(old,from,box,dir,leaving)=>{
   Object.assign(old.style,{position:'absolute',left:box.left+'px',top:box.top+'px',width:box.width+'px',height:box.height+'px',margin:'0',transform:'none',pointerEvents:'none'});old.classList.add('wk-leaving');old.inert=true;old.setAttribute('aria-hidden','true');main.prepend(old);
   const to=shapeOf(thing),same=!W.rm()&&from&&to&&from.kind===to.kind&&Math.abs(from.ratio-to.ratio)<=.04*to.ratio,ms=same?420:W.rm()?200:380,easing='cubic-bezier(.45,0,.25,1)';let runs;
   if(same){const d=dir*main.clientWidth;main.style.clipPath='inset(-100vh 0)';runs=[old.animate([{translate:'0 0'},{translate:-d+'px 0'}],{duration:ms,easing,fill:'forwards'}),thing.animate([{translate:d+'px 0'},{translate:'0 0'}],{duration:ms,easing})];}
   else runs=[old.animate([{opacity:1},{opacity:0}],{duration:ms,fill:'forwards'}),thing.animate([{opacity:0},{opacity:1}],{duration:ms})];
   let done=false;const finish=()=>{if(done)return;done=true;for(const run of runs)run.cancel();old.remove();leaving?.stop();main.style.clipPath='';if(settle===finish)settle=null;};settle=finish;
   slideDone=W._track(Promise.all(runs.map(run=>run.finished)).then(finish,finish));
  };
  // Motion in a set (a clip or a Lottie animation) shows its first frame, plays 0.4 s after it shows and loops with a hold at each end.
  const motionAt=i=>part.clips?.[i]?{clip:part.clips[i]}:part.lotties?.[i]?{lottie:part.lotties[i],box:part.lottieBoxes?.[i]||[0,0,1,1]}:part.loops?.[i]?{loop:part.loops[i],big:part.loopsBig?.[i]}:null;
  // A loop is drawn from its larger copy when the frame is wider than about 600 device pixels.
  const loopFile=m=>{const face=thing?.querySelector('.wk-face');return m.big&&face&&face.getBoundingClientRect().width*(devicePixelRatio||1)>600?m.big:m.loop;};
  const untilPlaying=(v,host)=>{if(v.readyState>=3)return;const done=W.loader(host),events=['playing','pause','error','emptied'],end=()=>{done();for(const n of events)v.removeEventListener(n,end);};for(const n of events)v.addEventListener(n,end);};
  const motionReady=i=>{const m=motionAt(i);return m?.lottie?Promise.all([W.lottieLib(),W.lottieData(m.lottie)]).catch(()=>{}):m?.loop?loopBlob(loopFile(m)).catch(()=>{}):Promise.resolve();};
  const motionLabel=()=>{if(!look||look===liveButton)return;const m=motionAt(picIndex),on=!!motion?.playing;look.textContent=W.word(m?(on?'pause':'play'):'look');if(m)look.setAttribute('aria-pressed',String(on));else look.removeAttribute('aria-pressed');};
  function mount(late){
   const m=motionAt(picIndex),face=thing?.querySelector('.wk-face');if(!m||!face)return null;
   if(m.clip){const v=el('video','wk-video');v.muted=true;v.defaultMuted=true;v.loop=true;v.playsInline=true;v.preload='auto';v.src='media/'+m.clip;v.addEventListener('play',motionLabel);v.addEventListener('pause',motionLabel);face.append(v);return {get playing(){return !v.paused;},play(){untilPlaying(v,face);v.play().catch(motionLabel);},pause(){v.pause();},stop(){v.pause();v.removeAttribute('src');v.load();v.remove();}};}
   if(m.loop){
    // The still underneath is the loop's held frame, and every play starts on it, so the hand-over doesn't show. Paused, the still stands in.
    const blob=loopReady.get(loopFile(m));if(!blob)return null;let on=false,turn=0,img=null,url='';
    const drop=()=>{turn++;on=false;img?.remove();img=null;face.classList.remove('wk-looping');if(url){URL.revokeObjectURL(url);url='';}};
    return {loop:true,get playing(){return on;},play(){drop();on=true;const t=turn,im=el('img','wk-loop');url=URL.createObjectURL(blob);im.alt='';im.setAttribute('aria-hidden','true');im.draggable=false;im.src=url;im.decode().catch(()=>{}).then(()=>{if(t!==turn||!face.isConnected)return;img=im;face.append(im);face.classList.add('wk-looping');});motionLabel();},pause(){drop();motionLabel();},stop(){drop();}};
   }
   const lib=W.lottieNow(),text=W.lottieText(m.lottie);if(!lib||text==null)return null;
   const box=el('div','wk-lottie'),[l,t,w,h]=m.box;Object.assign(box.style,{left:l*100+'%',top:t*100+'%',width:w*100+'%',height:h*100+'%'});box.setAttribute('aria-hidden','true');face.append(box);
   let anim;try{anim=lib.loadAnimation({container:box,renderer:'svg',loop:false,autoplay:false,animationData:JSON.parse(text),rendererSettings:{preserveAspectRatio:'xMidYMid meet'}});}catch{box.remove();return null;}
   if(late)box.animate([{opacity:0},{opacity:1}],{duration:200});
   let on=false,hold=0;anim.addEventListener('complete',()=>{if(on)hold=setTimeout(()=>{anim.goToAndStop(0,true);hold=setTimeout(()=>{if(on)anim.play();},500);},2000);});
   return {get playing(){return on;},play(){on=true;clearTimeout(hold);if(anim.currentFrame>=anim.totalFrames-1)anim.goToAndStop(0,true);anim.play();motionLabel();},pause(){on=false;clearTimeout(hold);anim.pause();motionLabel();},stop(){on=false;clearTimeout(hold);anim.destroy();box.remove();}};
  }
  const motionStop=()=>{clearTimeout(motionTimer);motion?.stop();motion=null;motionLabel();};
  const motionToggle=async()=>{if(!alive||closing||!motionAt(picIndex))return;clearTimeout(motionTimer);if(!motion){const at=picIndex,loaded=W.loader(thing.querySelector('.wk-object')||thing);await motionReady(at);loaded();if(!alive||closing||at!==picIndex||motion)return;motion=mount(true);if(!motion)return;}if(motion.playing)motion.pause();else motion.play();motionLabel();};
  const autoplay=()=>{clearTimeout(motionTimer);if(W.rm()||!motionAt(picIndex))return;const at=picIndex,gate=slideDone;Promise.resolve().then(()=>Promise.all([entrance,gate])).then(()=>{if(!alive||closing||at!==picIndex)return;clearTimeout(motionTimer);motionTimer=setTimeout(()=>{if(alive&&!closing&&at===picIndex&&!motion?.playing)motionToggle();},400);});};
  if(part.lotties)Promise.resolve().then(()=>entrance).then(()=>{if(!alive)return;W.lottieLib().catch(()=>{});for(const name of part.lotties)if(name)W.lottieData(name).catch(()=>{});});
  const picture=(dir=0,leaving=null)=>{
   settle?.();const old=dir&&thing?.isConnected?thing:null,from=shapeOf(old),m=main.getBoundingClientRect(),r=old?.getBoundingClientRect(),box=r&&{left:r.left-m.left,top:r.top-m.top,width:r.width,height:r.height};
   main.replaceChildren();thing=W.thing(part,{pic:picIndex,full:true});main.append(thing);thing._wkFit();{const shown=part.pics[picIndex];if(shown){const loaded=W.loader(thing.querySelector('.wk-object')||thing);W.requestFull([shown],'high').then(loaded);}}
   if(part.kind==='long'){
    shape(thing,picIndex);
    scroll=thing.querySelector('.wk-face');scroll.classList.add('wk-long-scroll');scroll.tabIndex=0;scroll.setAttribute('aria-label',W.word('scroll'));
    let start=null;const stop=stopTour;for(const name of ['wheel','touchstart','keydown'])scroll.addEventListener(name,stop,{passive:true});scroll.addEventListener('pointerdown',e=>{stop();if(e.pointerType==='mouse'){start={y:e.clientY,top:scroll.scrollTop};scroll.setPointerCapture(e.pointerId);}});scroll.addEventListener('pointermove',e=>{if(start)scroll.scrollTop=start.top+start.y-e.clientY;});scroll.addEventListener('pointerup',()=>start=null);scroll.addEventListener('pointercancel',()=>start=null);cleanup.push(stop);
   }
   if(part.pics[picIndex+1])W.requestFull([part.pics[picIndex+1]],'low');
   if(!W.rm())motion=mount(false);
   if(old)slide(old,from,box,dir,leaving);else{leaving?.stop();slideDone=Promise.resolve();}
   tagSync();
  };picture();
  let liveButton=null,liveFrame=null,liveEpoch=0,liveTimer=0,liveObserver=null,liveResize=null,liveScroll=0,liveLoading=null;
  if(part.live){
   stopEmbedded=()=>{liveEpoch++;clearTimeout(liveTimer);liveLoading?.();liveLoading=null;liveObserver?.disconnect();liveObserver=null;if(liveResize)removeEventListener('resize',liveResize);liveResize=null;liveFrame?.remove();liveFrame=null;if(layer.classList.contains('wk-live-full')){layer.classList.remove('wk-live-full','wk-live-grow','wk-live-low');main.style.removeProperty('--wk-live-height');main.style.removeProperty('--wk-live-base-height');main.style.removeProperty('--wk-live-monitor-height');thing._wkFit();layer.scrollTop=liveScroll;}layer.classList.remove('wk-live-on');if(liveButton){liveButton.textContent=W.word('tryLive');liveButton.setAttribute('aria-pressed','false');}};
   const toggle=()=>{
    if(!alive||closing)return;
    if(liveFrame){stopEmbedded();return;}
    const live=part.live,epoch=++liveEpoch,face=thing.querySelector('.wk-face'),view=live.views[part.pics[picIndex]],frame=el('iframe','wk-embed wk-live-frame');
    const full=live.fullBelow>0&&face.getBoundingClientRect().width/view[0]<live.fullBelow;let doc=null;
    liveScroll=layer.scrollTop;
    // While it loads the frame is see-through and can't be pressed, not visibility:hidden: Firefox runs a hidden frame's
    // animation frames about once a second, which held back the piece's own start and the ready check by seconds.
    liveFrame=frame;frame.title=live.title??W.word('liveFrame');frame.tabIndex=0;Object.assign(frame.style,{opacity:'0',pointerEvents:'none'});frame.setAttribute('aria-hidden','true');
    Object.assign(frame.style,{width:view[0]+'px',height:view[1]+'px'});
    const resize=()=>{if(epoch!==liveEpoch)return;const shown=full&&layer.classList.contains('wk-live-full');let base=main.getBoundingClientRect().height,tail=0;if(shown){const low=matchMedia('(orientation:landscape) and (max-height:420px)').matches,phone=W.phone()&&!low,style=getComputedStyle(layer),gap=parseFloat(getComputedStyle(stage).rowGap)||0,rows=[...stage.children].filter(n=>n!==main);tail=rows.reduce((h,n)=>h+n.getBoundingClientRect().height,0)+rows.length*gap;base=phone?parseFloat(main.style.height):(low?innerHeight-112:layer.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom))-tail;main.style.setProperty('--wk-live-base-height',base+'px');main.style.setProperty('--wk-live-monitor-height',(phone?innerHeight*.6:Math.max(1,base))+'px');thing._wkFit();}const scale=face.getBoundingClientRect().width/view[0];if(live.fullBelow>0&&(scale<live.fullBelow)!==full){stopEmbedded();return;}if(full){const box=thing.querySelector('.wk-object').getBoundingClientRect(),root=main.getBoundingClientRect(),width=Math.round(Math.max(box.width,root.width,Math.min(320,innerWidth)));Object.assign(frame.style,{left:box.left-root.left+(box.width-width)/2+'px',width:width+'px',transform:'none'});if(doc){const height=doc.body.getBoundingClientRect().height,grow=height>base;frame.style.height=height+'px';frame.style.top=box.top-root.top+(grow?0:(box.height-height)/2)+'px';main.style.setProperty('--wk-live-height',height+'px');if(shown){layer.classList.toggle('wk-live-grow',grow);const low=matchMedia('(orientation:landscape) and (max-height:420px)').matches,footer=innerHeight-(W.phone()||low?16:32)-layer.querySelector('.wk-stepper').getBoundingClientRect().height;layer.classList.toggle('wk-live-low',matchMedia('(orientation:landscape)').matches&&root.top+layer.scrollTop+Math.max(base,height)+tail>footer);}}}else frame.style.transform='scale('+scale+')';};
    const fail=()=>{if(epoch===liveEpoch)stopEmbedded();};
    liveButton.setAttribute('aria-pressed','true');liveLoading=W.loader(face,{delay:0});liveTimer=setTimeout(fail,live.timeout??6000);frame.addEventListener('error',fail);
    frame.addEventListener('load',async()=>{
     try{
      const win=frame.contentWindow;keepInside(win,frame,view[0]);if(full){doc=win.document;liveObserver.observe(doc.body,{box:'border-box'});resize();}await win.document.fonts.ready;
      await new Promise(resolve=>{const check=()=>{if(epoch!==liveEpoch)return resolve();if(live.ready?win.document.querySelector(live.ready):win.__hpReady&&win.document.querySelector('[data-chain] .hp-link[transform]'))win.requestAnimationFrame(()=>win.requestAnimationFrame(resolve));else win.requestAnimationFrame(check);};check();});
      if(epoch!==liveEpoch||!alive||closing)return;
      clearTimeout(liveTimer);liveLoading?.();liveLoading=null;if(full){main.style.setProperty('--wk-live-base-height',main.getBoundingClientRect().height+'px');main.style.setProperty('--wk-live-monitor-height',thing.getBoundingClientRect().height+'px');layer.classList.add('wk-live-full');resize();if(epoch!==liveEpoch)return;if(!W.rm())frame.animate([{opacity:0},{opacity:1}],{duration:240});}Object.assign(frame.style,{opacity:'',pointerEvents:''});frame.removeAttribute('aria-hidden');layer.classList.add('wk-live-on');liveButton.replaceChildren(el('span','wk-live-dot'),W.word('liveOn'));
      win.addEventListener('keydown',e=>{if(e.key==='Escape'){if(live.keepEscape&&win.document.querySelector(live.keepEscape))return;e.preventDefault();e.stopImmediatePropagation();api.close();}},true);
      frame.focus();win.focus();
     }catch{fail();}
    });
    frame.src=live.src;(full?main:face).append(frame);resize();liveObserver=new ResizeObserver(resize);liveObserver.observe(face);if(live.fullBelow>0){liveObserver.observe(main);liveResize=resize;addEventListener('resize',liveResize);}
   };
   liveButton=btn(W.word('tryLive'),toggle);liveButton.setAttribute('aria-label',W.word('tryLiveName'));liveButton.setAttribute('aria-pressed','false');
  }
  if(part.kind!=='long'){main.style.touchAction='pan-y pinch-zoom';stage.style.touchAction='pan-y pinch-zoom';}
  // The stage outlives each drawing of it, so a drawing takes its swipe listeners with it when it goes.
  let swipe=null,swipeMoved=false;const swipes=new AbortController();cleanup.push(()=>swipes.abort());
  stage.addEventListener('pointerdown',e=>{swipeMoved=false;if(!e.isPrimary){swipe=null;return;}if(part.kind==='long'||e.target.closest('button,.wk-thumbs'))return;swipe={x:e.clientX,y:e.clientY};(main.contains(e.target)?main:stage).setPointerCapture(e.pointerId);},{signal:swipes.signal});
  stage.addEventListener('pointerup',e=>{if(!swipe)return;const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;swipe=null;if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.3){swipeMoved=true;if(stageStep)stageStep(dx<0?1:-1);else step(dx<0?1:-1);}},{signal:swipes.signal});
  stage.addEventListener('pointercancel',()=>swipe=null,{signal:swipes.signal});
  // Every piece keeps one line of thumbnails, so objects keep one size: one picture gets one thumbnail. Each box takes its picture's shape; long pages show their top.
  const many=part.pics.length>1,thumbs=el('div','wk-thumbs'),topRatio=i=>part.kind!=='long'?0:part.picNames?[1.31,.75,9/19.5][i]??1.31:part.object==='email'?3/4:1.31;let back=null,next=null;
  const keepInView=smooth=>{const b=thumbs.children[picIndex];if(!b||thumbs.scrollWidth<=thumbs.clientWidth+1)return;const r=b.getBoundingClientRect(),s=thumbs.getBoundingClientRect();thumbs.scrollTo({left:thumbs.scrollLeft+r.left+r.width/2-s.left-s.width/2,behavior:smooth&&!W.rm()?'smooth':'auto'});};
  function update(smooth){const focused=document.activeElement;if(back){back.disabled=picIndex===0;next.disabled=picIndex===part.pics.length-1;if(focused===next&&next.disabled)back.focus({preventScroll:true});else if(focused===back&&back.disabled)next.focus({preventScroll:true});}if(many)[...thumbs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===picIndex)));motionLabel();keepInView(smooth);}
  const choose=async i=>{const n=Math.max(0,Math.min(part.pics.length-1,i));target=n;if(n===picIndex)return;if(part.live)stopEmbedded();W.requestFull([part.pics[n]],'high');await Promise.all([W.ensureCards([part.pics[n]]),motionReady(n)]);if(!alive||closing||target!==n||n===picIndex)return;const dir=n>picIndex?1:-1;stopTour();clearTimeout(motionTimer);const leaving=motion;motion=null;if(!leaving?.loop)leaving?.pause();picIndex=n;picture(dir,leaving);update(true);autoplay();};
  for(const [i,name]of part.pics.entries()){const b=many?btn('',()=>choose(i),'wk-thumb'):el('div','wk-thumb');if(many)b.setAttribute('aria-label',part.picNames?.[i]||W.word('thumbnailName',{label:part.label,n:i+1}));else b.setAttribute('aria-hidden','true');const k=topRatio(i);if(k){b.classList.add('wk-thumb-top');b.style.setProperty('--wk-thumb-ratio',k);}const im=W.image(name,part,{defer:true});im.removeAttribute('data-wk-pic');im.alt='';if(part.board)im.classList.add('wk-on-board');b.append(im);thumbs.append(b);W._requestImage(im);}
  thumbs.addEventListener('wheel',e=>{if(e.ctrlKey||W.zoomed()||thumbs.scrollWidth<=thumbs.clientWidth+1||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;e.preventDefault();thumbs.scrollLeft+=e.deltaY;},{passive:false});
  if(part.kind==='long'){
   const glide=btn(W.word('scroll'),()=>{if(!scroll)return;stopTour();const sc=scroll,token=++tour,start=sc.scrollTop,distance=sc.scrollHeight-sc.clientHeight-start;if(W.rm()){sc.scrollTop=sc.scrollHeight;return;}W._track(new Promise(resolve=>tourDone=resolve));let t0;const tick=t=>{if(token!==tour||!alive)return;t0??=t;const k=Math.min(1,(t-t0)/5000);sc.scrollTop=start+distance*k;if(k<1)requestAnimationFrame(tick);else stopTour();};requestAnimationFrame(tick);});controls.append(glide);
  }else if(part.kind==='video'){
   const face=thing.querySelector('.wk-face'),mark=W.playMark(part),pill=btn(W.word('play'),()=>play.click()),playing=on=>{if(mark)mark.hidden=on;play.setAttribute('aria-label',W.word(on?'pause':'play'));pill.textContent=W.word(on?'pause':'play');pill.setAttribute('aria-pressed',String(on));};
   const play=btn('',async()=>{
    if(!alive||closing)return;
    if(part.clip){let v=face.querySelector('video');if(!v){v=el('video','wk-video');v.muted=!part.sound||!soundOn;v.defaultMuted=v.muted;v.loop=!part.sound;v.playsInline=true;v.preload='none';v.src='media/'+part.clip;v.addEventListener('play',()=>playing(true));v.addEventListener('pause',()=>playing(false));face.append(v);}if(v.paused){untilPlaying(v,face);await v.play().catch(e=>{if(e?.name==='NotAllowedError'&&!v.muted){v.muted=true;soundOn=false;markSound?.();return v.play().catch(()=>{});}});}else v.pause();}
    else if(part.youtube){stopEmbedded();const frame=el('iframe','wk-embed wk-youtube');frame.title=job.title;frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';const loaded=W.loader(face,{delay:0});frame.addEventListener('load',loaded,{once:true});frame.src=W.word('youtubeBase',{id:part.youtube});frame.tabIndex=0;play.remove();pill.disabled=true;face.append(frame);frame.focus();stopEmbedded=()=>{loaded();frame.remove();pill.disabled=false;if(face.isConnected&&!play.isConnected)face.append(play);};}
   },'wk-video-button');play.setAttribute('aria-label',W.word('play'));pill.setAttribute('aria-pressed','false');if(mark)play.append(mark);face.querySelector('.wk-play-mark')?.remove();face.append(play);controls.append(pill);
   let markSound=null;if(part.sound&&part.clip){const sound=btn('',()=>{soundOn=!soundOn;markSound();const v=face.querySelector('video');if(v)v.muted=!soundOn;},'wk-round wk-sound');sound.append(W.svg('<path class="f" d="M1 4.3h2.2L6.4 1.6v8.8L3.2 7.7H1z"/><path class="on" d="M8.6 3.9a3 3 0 010 4.2M10.4 2.2a5.4 5.4 0 010 7.6"/><path class="off" d="M8.9 4.1l3.6 3.8M12.5 4.1L8.9 7.9"/>',14,'wk-sound-mark','0 0 14 12'));markSound=()=>{sound.setAttribute('aria-pressed',String(soundOn));sound.setAttribute('aria-label',W.word(soundOn?'soundOn':'soundOff'));};markSound();const pair=el('span','wk-pair');pill.replaceWith(pair);pair.append(pill,sound);}
  }else{
   look=liveButton||btn(W.word('look'),()=>motionAt(picIndex)?motionToggle():closer(thing));
   if(many){back=btn('',()=>choose(target-1),'wk-round');next=btn('',()=>choose(target+1),'wk-round');back.setAttribute('aria-label',W.word('back'));next.setAttribute('aria-label',W.word('forward'));back.append(W.arrow('left'));next.append(W.arrow());controls.append(back,look,next);stageStep=dir=>choose(target+dir);}else controls.append(look);
   if(part.clips||part.lotties||part.loops){stopEmbedded=motionStop;main.addEventListener('click',e=>{if(!swipeMoved&&(e.target===main||thing.contains(e.target)))motionToggle();});}
  }
  stage.append(thumbs,controls);update(false);autoplay();
  if(part.tocome||part.kind==='video'&&part.length||part.tags){
   const text=()=>part.tags?part.picNames[picIndex]:part.tocome?W.word('still'):W.word('videoLength',{length:part.length}),tag=el('span','wk-eyebrow wk-still',text());
   if(W.phone()){controls.classList.add('wk-controls-caption');controls.prepend(tag);tagSync=()=>{tag.textContent=text();};}
   else{
    // Beside the thumbnails, lined up with the object's left edge (layout boxes, so a slide in progress doesn't move it).
    stage.append(tag);const place=()=>{const o=thing.querySelector('.wk-object');if(!o)return;tag.style.left=main.offsetLeft+thing.offsetLeft+o.offsetLeft+'px';tag.style.top=thumbs.offsetTop+(thumbs.offsetHeight-tag.offsetHeight)/2+'px';};
    const ro=new ResizeObserver(place);ro.observe(stage);let watched=null;const watch=()=>{if(watched)ro.unobserve(watched);watched=thing.querySelector('.wk-object');if(watched)ro.observe(watched);place();};cleanup.push(()=>ro.disconnect());watch();tagSync=()=>{tag.textContent=text();watch();};
   }
  }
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

 // Moving between pieces: the shown piece lifts out of the layout and leaves the way you're going while the next arrives from the other side, its words and badges just behind. Part and road changes crossfade; so does everything under reduced motion. Both boxes are measured before either lifts out, since on phones the words sit under the stage and would move up.
 let stepSettle=null;
 function redraw(dir){
  stepSettle?.();const focusIn=column.contains(document.activeElement),boxes=[stage,column].map(src=>[src.getBoundingClientRect(),src.scrollTop]),ghosts=[stage,column].map((src,i)=>{const [r,top]=boxes[i],g=src.cloneNode(false);g.append(...src.childNodes);g.classList.add('wk-ghost');g.inert=true;g.setAttribute('aria-hidden','true');Object.assign(g.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',margin:'0',pointerEvents:'none'});layer.insertBefore(g,stage);g.scrollTop=top;g.querySelectorAll('video').forEach(v=>v.pause());return g;});
  render();
  if(focusIn||document.activeElement===document.body)(column.querySelector('.wk-parts [aria-pressed="true"]')||layer).focus({preventScroll:true});
  const rm=W.rm(),d=dir&&!rm?Math.min(280,innerWidth*.2)*dir:0,ms=rm?250:dir?500:300,easing='cubic-bezier(.45,0,.25,1)',runs=[],go=(e,from,to,delay,fill)=>runs.push(e.animate(d?[{opacity:from,translate:(from?0:d)+'px 0'},{opacity:from?0:0,offset:from?.6:.35},{opacity:to,translate:(to?0:-d)+'px 0'}]:[{opacity:from},{opacity:to}],{duration:ms,delay,easing,fill}));
  go(ghosts[0],1,0,0,'forwards');go(ghosts[1],1,0,d?60:0,'forwards');go(stage,0,1,0,'backwards');go(column,0,1,d?80:0,'backwards');
  let done=false;const finish=()=>{if(done)return;done=true;for(const run of runs)run.cancel();for(const g of ghosts)g.remove();if(stepSettle===finish)stepSettle=null;};stepSettle=finish;
  W._track(Promise.all(runs.map(run=>run.finished)).then(finish,finish));
 }
 let renderEpoch=0;
 function render(){const epoch=++renderEpoch;W.prefetchPart(part,'high').then(()=>{if(epoch===renderEpoch&&alive&&!closing&&list[at+1])W.prefetchPart(list[at+1].part||W.lead(list[at+1].job),'low');});W.address.piece(item.part);W.opened=item;layer.setAttribute('aria-label',job.title);drawColumn();drawStage();updateStepper();if(W.phone()||matchMedia('(orientation:landscape) and (max-height:420px)').matches)layer.scrollTop=0;}
 let stepping=false;
 async function step(dir){if(stepping)return;if(at+dir<0||at+dir>=list.length)return;stepping=true;stopEmbedded();const upcoming=list[at+dir],nextPart=upcoming.part?W.part(upcoming.part):W.lead(upcoming.job);W.prefetchPart(nextPart,'high');await W.ensureCards(W.firstPictures(nextPart));stepping=false;if(!alive||closing)return;at+=dir;const entry=list[at];job=W.job(entry.job);part=entry.part?W.part(entry.part):W.lead(job);item={job:job.id,part:part.id};redraw(dir);opts.onStep?.(entry);}
 const key=e=>{
  if(zoom)return;stageInput();if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();api.close();}
  else if(e.key==='Tab'){if(closing)return;const fs=[...layer.querySelectorAll('button,a,iframe,[tabindex="0"]')].filter(e=>!e.disabled&&e.getClientRects().length&&!e.closest('[hidden],[inert],[aria-hidden="true"]')),i=fs.indexOf(document.activeElement);e.preventDefault();fs[i<0?(e.shiftKey?fs.length-1:0):(i+(e.shiftKey?-1:1)+fs.length)%fs.length]?.focus();}
  else if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(e.target.closest('.wk-long-scroll'))return;e.preventDefault();e.stopImmediatePropagation();if(e.target.closest('.wk-stage')&&stageStep)stageStep(e.key==='ArrowRight'?1:-1);else step(e.key==='ArrowRight'?1:-1);}
 };
 dialogKey=key;
 const api={closed,get closing(){return closing;},async close(toCross=false){if(closing||!alive)return;stopEmbedded();stepSettle?.();W.address.close();closing=true;if(toCross){layer.classList.add('wk-returning');inertRoots.forEach(r=>r.inert=false);opts.onReturnStart?.();}await entrance;if(!alive)return;zoom?.remove();const dest=opts.tileFor?.(item)||(!opts.tileFor?opts.from:null);await W._track(move(stage,dest?.isConnected?dest:null,false));api.remove();if(!toCross&&dest?.isConnected)(dest.closest('button,a,[tabindex]')||dest).focus?.({preventScroll:true});else if(!toCross&&opener?.isConnected)opener.focus?.({preventScroll:true});opts.onClose?.();},remove(){if(!alive)return;alive=false;moving?.remove();zoom?.remove();dispose();stepper.destroy();layer.remove();inertRoots.forEach(r=>r.inert=false);if(current===api){current=null;dialogKey=null;W.opened=null;}closedResolve();}};
 current=api;render();entrance=W._track(opts.instant?(layer.style.opacity='1',Promise.resolve()):move(opts.from,stage,true)).then(()=>{if(alive&&!closing)close.focus({preventScroll:true});});return api;
};
W._pieceClosing=()=>!!current?.closing;
W._closePiece=()=>{if(!current)return Promise.resolve();const api=current;api.close();return api.closed;};
W._closeNow=()=>current?.remove();
})();
