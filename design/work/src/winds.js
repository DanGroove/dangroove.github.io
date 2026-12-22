(() => {
'use strict';
const W = WK, C = W.data.crafts, angles = [-90, 0, 90, 180], dirs = W.data.words.directions;
let live;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const rad = d => d * Math.PI / 180;
const mix = (a, b, t) => a + (b - a) * t;
const ease = t => { let lo = 0, hi = 1, v = t; for (let i = 0; i < 12; i++) { v = (lo + hi) / 2; const x = 3 * .45 * (1-v)*(1-v)*v + 3 * .25 * (1-v)*v*v + v*v*v; if(x < t) lo=v; else hi=v; } return 3*(1-v)*v*v+v*v*v; };
const glide = t => t<.2?3.125*t*t:t>.8?1-3.125*(1-t)*(1-t):1.25*t-.125;
const box = (x,y,w,h) => ({x:x-w/2,y:y-h/2,w,h});
const hit = (a,b,g=8) => a.x < b.x+b.w+g && a.x+a.w+g > b.x && a.y < b.y+b.h+g && a.y+a.h+g > b.y;
const inside = (b,w,h,p=14) => b.x>=p-.02 && b.y>=p-.02 && b.x+b.w<=w-p+.02 && b.y+b.h<=h-p+.02;
function mount(root) {
 root.classList.add('w-seating');root.querySelector(':scope>h1.w-h1')?.remove();let firstSeating=true,tooLow=false;
 const abort = new AbortController(), signal=abort.signal;
 const on=(el,type,fn,opts={})=>el.addEventListener(type,fn,{...opts,signal});
 let frame=W.el('div','w-frame'), chart=W.el('div','w-chart'), header=W.header();
 header.classList.add('w-header');header.querySelectorAll('a').forEach(a=>a.classList.add('d')); root.append(header,frame);frame.append(chart);
 const lowMessage=W.el('div','w-too-low'),lowTitle=W.el('p','wk-title d',W.word('tooLowTitle')),lowHelp=W.el('p','d',W.word('tooLowHelp'));lowMessage.append(lowTitle,lowHelp);lowMessage.hidden=true;frame.append(lowMessage);
 const svgNS=W.svg('',0,'').namespaceURI;
 const sv=(tag,attrs={})=>{const el=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el;};
 let sea=sv('svg',{class:'w-sea','aria-hidden':'true'}),turn=sv('g');sea.append(turn);chart.append(sea);
 const lists=C.map(c=>W.parts.filter(p=>p.craft===c).sort((a,b)=>b.job.date.localeCompare(a.job.date)||W.jobs.indexOf(a.job)-W.jobs.indexOf(b.job)));
 let nodes=[], signs=[], signNames=[], points=[], years=[], mores=[], roadPaths=[], rhumbs=[], rings=[], seaMarks=[];
 for(let j=0;j<16;j++){if(j%4===0)continue;const a=rad(j*22.5),p=sv('path',{class:'w-rhumb'});turn.append(p);rhumbs.push({el:p,a});}
 for(let r=0;r<4;r++) {
  const a=rad(angles[r]),dx=Math.cos(a),dy=Math.sin(a);
  const line=sv('path',{class:'w-road-line'});turn.append(line);roadPaths.push({el:line,a});
  lists[r].forEach((p,i)=>{const d=250+190*i;const ring=sv('circle',{cx:dx*d,cy:dy*d,r:4.5,class:'w-ring','data-road':C[r],'data-index':i});turn.append(ring);rings.push({el:ring,r,i});});
 }
 for(let i=0;i<72;i++) {const x=((i*367+97)%2900)-1450,y=((i*571+163)%1900)-950;if(Math.abs(x)<160||Math.abs(y)<160)continue;const el=i%3?sv('circle',{cx:x,cy:y,r:i%2?1.4:2.2,class:'w-sea-dot'}):sv('path',{d:`M${x-4} ${y}Q${x} ${y} ${x} ${y-4}Q${x} ${y} ${x+4} ${y}Q${x} ${y} ${x} ${y+4}Q${x} ${y} ${x-4} ${y}`,class:'w-sea-mark'});turn.append(el);seaMarks.push({el,x,y});}
 let spurs=sv('svg',{class:'w-spurs','aria-hidden':'true'});chart.append(spurs);let defs=sv('defs'),clip=sv('clipPath',{id:'winds-chart-clip',clipPathUnits:'userSpaceOnUse'}),clipPath=sv('path',{'clip-rule':'evenodd'});clip.append(clipPath);defs.append(clip);sea.prepend(defs);let frameClip=sv('clipPath',{id:'winds-frame-clip',clipPathUnits:'userSpaceOnUse'}),frameClipPath=sv('path');frameClip.append(frameClipPath);defs.append(frameClip);sea.style.clipPath='url(#winds-frame-clip)';spurs.style.clipPath='url(#winds-frame-clip)';[...roadPaths,...rhumbs,...seaMarks].forEach(p=>p.el.style.clipPath='url(#winds-chart-clip)');
 let heading=W.el('div','w-heading'),h1=W.el('h1','w-h1'),crossTitle=W.el('span','wk-title d w-cross-title',W.word('title')),roadTitle=W.el('span','w-name-seat'),crossSubtitle=W.el('p','wk-eyebrow d w-cross-subtitle',W.word('subtitle'));let roadSubtitle=W.el('p','wk-eyebrow d w-road-subtitle');let title=crossTitle,subtitle=crossSubtitle,roadName=null;h1.append(crossTitle,roadTitle);heading.append(h1,crossSubtitle,roadSubtitle);roadSubtitle.hidden=true;frame.append(heading);
 let back=W.button(W.word('crossroads'),()=>cross(),'w-back wk-pill d');back.hidden=true;frame.append(back);
 let key=W.el('div','w-key wk-eyebrow');
 const ring=W.el('span','w-key-ring');
 [[W.word('keyPiece'),ring],[W.word('keyCase'),W.chest(19)],[W.word('keyYou'),W.star(16)]].forEach(([text,icon])=>{const item=W.el('span','w-key-item');item.append(icon,W.el('span','d',text));key.append(item);});frame.append(key);
 for(let r=0;r<4;r++) {
  const counts={};for(const p of lists[r])counts[p.object]=(counts[p.object]||0)+1;
  const plural=(o,n)=>W.word('kinds.'+o+'.'+(n===1?'one':'other'));
  const kinds=Object.entries(counts).sort((a,b)=>b[1]-a[1]), kindsText=kinds.slice(0,3).map(([k,n])=>W.word('kindCount',{n,kind:plural(k,n)})).join(', ')+(kinds.length>3?' '+W.word('andMore'):'');
  const b=W.button('',()=>choose(r),'w-sign');b.dataset.road=C[r];b.append(W.el('strong','d',C[r]),W.el('span','w-sign-count d',W.word('count.'+(lists[r].length===1?'one':'other'),{n:lists[r].length})),W.el('span','w-sign-kinds wk-eyebrow d',kindsText));b.dataset.kinds=JSON.stringify(kinds.map(([k,n])=>W.word('kindCount',{n,kind:plural(k,n)})));chart.append(b);signs.push(b);signNames.push(b.firstElementChild);on(b,'focus',()=>aim(r));on(b,'pointerenter',e=>{steer(r,e);queuePlans();});
  const more=W.el('div','w-more wk-eyebrow d');more.append(W.arrow(dirs[r]==='north'?'up':dirs[r]==='south'?'down':dirs[r]==='west'?'left':'right'),W.el('span'));chart.append(more);mores.push(more);
  lists[r].forEach((p,i)=>{
   const card=W.button('',()=>{if(turnMove||pendingTurn||retargetRequest){choose(r,i);return;}if(view==='cross')choose(r,i);else if(r!==road)choose(r,i);else openPiece(r,i);},'w-card');card.dataset.road=C[r];card.dataset.index=i;card.dataset.part=p.id;card.setAttribute('aria-label',W.word('imageName',{label:p.job.title,title:p.label}));
   const obj=W.el('div','w-object'),long=p.object==='phone'?124:146;
   obj.style.width='160px';obj.style.height='160px';obj.append(W.thing(p,{align:'center left',long}));
   const text=W.el('div','w-card-text'),t=W.el('span','w-card-title',p.job.title),meta=W.el('div','w-meta'),chip=W.chip(p.job.client),row=W.el('div','w-year-row');chip.classList.add('d');
   row.append(W.el('span','w-year-value d',p.job.year));if(p.job.caseStudy)row.append(W.chest(16));meta.append(chip,row);text.append(t);
   if(lists[r].filter(q=>q.job.id===p.job.id).length>1)text.append(W.el('span','w-part-label d',p.label));
   text.append(meta);card.append(obj,text);chart.append(card);
   const spur=sv('path',{class:'w-spur'});spurs.append(spur);W.pictureSpur(obj,spur,.43);card._windNode=obj._windNode=text._windNode=nodes.length;nodes.push({id:nodes.length,el:card,obj,text,spur,r,i,p,long,shown:false});on(card,'focus',()=>{aim(r);if(!planning&&!projecting&&card.matches(':focus-visible'))W.prefetchPart(p);});on(card,'pointerenter',e=>{if(e.pointerType!=='touch'&&!planning&&!projecting&&!motion&&!turnMove)W.prefetchPart(p);});for(const event of ['pointerenter','pointerleave'])on(card,event,()=>{if(projecting||motion||turnMove||pendingTurn||retargetRequest)return;if(!hoverRaf)hoverRaf=requestAnimationFrame(()=>{hoverRaf=0;layout();});});
   const latest=q=>q.startsWith(W.word('before'))?null:(q.match(/\d{4}/g)||[]).at(-1);
   const yr=latest(p.job.year),prev=lists[r].slice(0,i).map(q=>latest(q.job.year)).filter(Boolean).at(-1);
   if(yr&&yr!==prev){const year=W.el('div','w-year wk-eyebrow d',W.word('yearMark',{year:yr.slice(-2)})),tick=sv('path',{class:'w-year-tick'});year._windNode=nodes.length-1;year.dataset.road=C[r];year.dataset.index=i;chart.append(year);spurs.append(tick);years.push({el:year,tick,r,i});}
  });
 }
 let compass=W.button('',()=>view==='road'?cross():choose(needleRoad),'w-compass');compass.setAttribute('aria-label',W.word('crossroads'));compass.dataset.compass='';chart.append(compass);
 let rose=W.svg('<g class="wayfinder">\n  <circle class="o" r="42"/>\n  <circle class="t" r="34.4"/>\n  <g class="wf-runes"><path class="rn" transform="rotate(8) translate(-0.7 -40.5)" d="M0 0L0 4.6M0 0L1.4 1.2M1.4 1.2L0.8 1.7M0 4.6L1.4 3.5M1.4 3.5L0.8 2.9"/><path class="rn" transform="rotate(24.4) translate(-0.7 -40.5)" d="M0 4.6L0 0L1.4 1.2L0 2.3L1.4 4.6"/><path class="rn" transform="rotate(40.7) translate(0 -40.5)" d="M0 0L0 4.6"/><path class="rn" transform="rotate(57.1) translate(-0.7 -40.5)" d="M0.7 0L0.7 4.6M0 1.7L1.4 2.9"/><path class="rn" transform="rotate(73.5) translate(-0.7 -40.5)" d="M0.7 0L0.7 4.6M0 1.2L0.7 0L1.4 1.2"/><path class="rn" transform="rotate(89.8) translate(-0.7 -40.5)" d="M0 4.6L0 0L1.4 1.2L0 2.3"/><path class="rn" transform="rotate(106.2) translate(0 -40.5)" d="M0 0L0 4.6"/><path class="rn" transform="rotate(122.5) translate(-0.7 -40.5)" d="M0 0L0 4.6L1.4 0L1.4 4.6L0 0"/><path class="rn" transform="rotate(138.9) translate(-0.7 -40.5)" d="M0 4.6L0 0L0.7 1.2L1.4 0L1.4 4.6"/><path class="rn" transform="rotate(155.3) translate(-0.7 -40.5)" d="M0 4.6L1.4 2.3L0.7 0.9L0 2.3L1.4 4.6"/><path class="rn" transform="rotate(171.6) translate(-0.7 -40.5)" d="M0 4.6L0 0L1.4 1.7M1.4 4.6L1.4 0L0 1.7"/><path class="rn" transform="rotate(188) translate(-0.7 -40.5)" d="M0 4.6L1.4 2.3L0.7 0.9L0 2.3L1.4 4.6"/><path class="rn" transform="rotate(204.4) translate(-0.7 -40.5)" d="M0.7 0L0.7 4.6M0 1.2L0.7 0L1.4 1.2"/><path class="rn" transform="rotate(220.7) translate(0 -40.5)" d="M0 0L0 4.6"/><path class="rn" transform="rotate(237.1) translate(-0.7 -40.5)" d="M0 4.6L1.4 2.3L0.7 0.9L0 2.3L1.4 4.6"/><path class="rn" transform="rotate(253.5) translate(-0.7 -40.5)" d="M0.7 0L0.7 4.6M0 1.7L1.4 2.9"/><path class="rn" transform="rotate(269.8) translate(-0.7 -40.5)" d="M1.4 0L0 1.7L1.4 2.9L0 4.6"/><path class="rn" transform="rotate(286.2) translate(-0.6 -40.5)" d="M1.3 0L0 1.2L1.3 2.3"/><path class="rn" transform="rotate(302.5) translate(-0.7 -40.5)" d="M0 4.6L0 0L1.4 1.2L0 2.3L1.4 4.6"/><path class="rn" transform="rotate(318.9) translate(-0.7 -40.5)" d="M0 4.6L0 0L0.7 1.2L1.4 0L1.4 4.6"/><path class="rn" transform="rotate(335.3) translate(-0.7 -40.5)" d="M0 4.6L0 0L0.7 1.2L1.4 0L1.4 4.6"/><path class="rn" transform="rotate(351.6) translate(-0.7 -40.5)" d="M0.7 0L0.7 4.6M0 1.7L1.4 2.9"/></g>\n  <g class="wf-arm" data-i="0" transform="rotate(0)"><path class="l" d="M0 0V-31.08M0 -31.08l-4 -4M0 -31.08l4 -4M0 -31.08v-5"/></g>\n  <g class="wf-arm" data-i="1" transform="rotate(90)"><path class="l" d="M0 0V-31.08M0 -34.08m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/></g>\n  <g class="wf-arm" data-i="2" transform="rotate(180)"><path class="l" d="M0 0V-31.08M-4 -27.08L0 -33.08L4 -27.08"/></g>\n  <g class="wf-arm" data-i="3" transform="rotate(270)"><path class="l" d="M0 0V-31.08M-5 -31.08H5M-3 -35.08H3"/></g>\n  <g transform="rotate(45)"><path class="l" d="M0 0V-17.64M0 -17.64l-3 -3"/></g>\n  <g transform="rotate(135)"><path class="l" d="M0 0V-17.64M0 -17.64l3 -3"/></g>\n  <g transform="rotate(225)"><path class="l" d="M0 0V-17.64M-3 -17.64H3"/></g>\n  <g transform="rotate(315)"><path class="l" d="M0 0V-17.64M0 -17.64m-1.5 -2a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0"/></g>\n  <g class="wf-needle"><path class="pf" d="M0 -26L3 0L-3 0Z"/><path class="o" d="M0 26L3 0L-3 0Z"/></g>\n  <circle class="o wf-hub" r="3.4"/>\n</g>\n',144,'w-rose','-42 -42 84 84');compass.append(rose);
 let needle=rose.querySelector('.wf-needle');
 const hub=compass;
 for(let r=0;r<4;r++){const b=W.button('',()=>choose(r),'w-point');b.append(W.el('span','w-point-word d',C[r]));b.dataset.road=C[r];chart.append(b);points.push(b);on(b,'focus',()=>aim(r));on(b,'pointerenter',e=>{steer(r,e);queuePlans();});}
 let star=W.el('div','w-star');star.append(W.star(26));chart.append(star);
 let progress=W.el('div','w-progress'),progressRing=W.el('span','w-progress-ring');progress.append(progressRing);frame.append(progress);
 // In a road the bar is three buttons: back, the name of the one you're at (it opens it) and next; at a road's start the name is the road's, with nothing to open.
 let step=W.stepper(root,{label:W.word('head',{direction:dirs[0],craft:C[0]}),arrow:'up',backLabel:W.word('crossroads'),forwardHidden:true,onNext:()=>{if(view==='cross')choose(pillRoad);else if(focus>=0&&!turnMove&&!pendingTurn&&!retargetRequest)openPiece(road,focus);},onBack:()=>view==='cross'?null:advance(-1),onForward:()=>view==='cross'?null:advance(1)});
 // Going on along a road keeps focus on the bar button that was pressed; otherwise it lands on the next arrow.
 const goOn=()=>{if(!step.el.contains(document.activeElement)||document.activeElement.disabled)step.el.querySelector('.wk-forward').focus({preventScroll:true});};step.el.querySelector('.wk-next-label').classList.add('d');
 for(let i=0;i<4;i++){const knot=W.svg('<path d="M0 -7L7 0L0 7L-7 0ZM-10 0H10M0 -10V10"/>',22,'w-knot','-11 -11 22 22');knot.classList.add('w-knot-'+i);frame.append(knot);}
 let fw=0,fh=0,phone=false,short=false,view='cross',road=0,focus=-1,needleRoad=0,pillRoad=0,pillHover=false,pillFocus=false,pillRest=0,raf=0,resizeRaf=0,motion=null,drag=null,pointerRaf=0,hoverRaf=0,aimPointer=null,dragRaf=0,suppressClick=0,dead=false,wheelSum=0,wheelTimer=0,lastWheel=-Infinity,turnMove=null,turnOrigin=null,planning=false,projecting=false,paintSerial=0,planEpoch=0,idleJob=0,idleRaf=0,planWorld=null,planWork=null,pendingTurn=null,pendingRaf=0,pendingTimer=0,crossMemo=null,roadMemos=new Map(),readyForPlans=false,pieceReturning=false,pieceReturnStarted=false,returningTile=null,motionDone=null,emptyFrames=0,emptyTime=-1,paintedVelocity=null,carryFrame=null,retargetRequest=null,pointerPosition=null,roadFade=null,restFadeRaf=0,resizing=false,queuedPiece=null,navigationEpoch=0;
 // The crossroads pill holds its words while a mouse or pen is on it, or while it has keyboard focus (see aim()).
 const PILL_REST=400,pill=step.el.querySelector('.wk-next');
 on(pill,'pointerenter',e=>{if(e.pointerType==='touch')return;pillHover=true;clearTimeout(pillRest);});on(pill,'pointerleave',()=>{if(!pillHover)return;pillHover=false;restPill();});
 on(pill,'focus',()=>{pillFocus=pill.matches(':focus-visible');if(pillFocus)clearTimeout(pillRest);});on(pill,'blur',()=>{if(!pillFocus)return;pillFocus=false;restPill();});
 // Retain the painted interval before input, even when the ensuing plan blocks a frame.
 let frameClock=performance.now(),frameClockRaf=0,frameInterval=1000/60,hasFrameClock=false;const clockFrame=now=>{if(hasFrameClock)frameInterval=clamp(now-frameClock,4,34);frameClock=now;hasFrameClock=true;if(!dead)frameClockRaf=requestAnimationFrame(clockFrame);};frameClockRaf=requestAnimationFrame(clockFrame);
 const restFades=new Map();
 const plans=new Map(),planned=new Set();
 let state={th:0,s:1,ox:0,oy:0,f:-1,t:0,vx:0,vy:0},crossPlan=[],crossSigns=[],morePlan=[],roadSizes=[],crossSizes=[],gaps=[],firsts=[],crossCentre={x:0,y:0},fixedBoxes=[],clipBase='',freeTop=0,freeBottom=0,crossDiam=144,roadDiam=107.52,roadBase=0,progressBox=null,rawRoadDiameter=Infinity,roadMin=64,shortMin=72,phoneSet='small',keyless=false,keyRoom=0,cardShrink=false;
 const keyTop=()=>key.hidden?rect(step.el.querySelector('.wk-next')).y:rect(key).y;
 let frameBounds=null;
 const rect=el=>{const r=el.getBoundingClientRect(),f=frameBounds||frame.getBoundingClientRect(),scale=el.matches?.('.wk-next')?(parseFloat(getComputedStyle(el).scale)||1):1,w=r.width/scale,h=r.height/scale;return{x:r.x-(w-r.width)/2-f.x-1,y:r.y-(h-r.height)/2-f.y-1,w,h};};
 const setVisible=(el,v,control=false)=>{if(turnMove?.retarget&&turnMove.alphas?.has(el)){if(turnMove.chained)v=retargetOpacity(turnMove,el,turnMove.q,turnMove.ms);else{const pair=turnMove.alphas.get(el),a=pair[0],b=pair[1],q=turnMove.q,span=el===key||el===back||el===step.el.querySelector('.wk-back')||el===step.el.querySelector('.wk-forward')?250/turnMove.ms:.4;if(b<.01)v=a*(1-clamp(q/span,0,1));else if(el===roadSubtitle||el.matches('.w-compass,.w-point,.w-road-line,.w-rhumb'))v=mix(a,b,clamp((q-.6)/.4,0,1));else if(a<.01)v=b*clamp((q-(1-span))/span,0,1);else v=mix(a,b,q);}}if(!turnMove&&roadFade?.alphas.has(el)){const[a,b]=roadFade.alphas.get(el),q=roadFade.q;if(el.matches('.w-compass,.w-point,.w-road-line,.w-rhumb')){v=mix(a,b,clamp(q*roadFade.ms/300,0,1));}else v=b<.01?a*(1-clamp(q/.4,0,1)):a<1?mix(a,b,clamp((q-.6)/.4,0,1)):b;}if(!planning&&!projecting&&!firstSeating&&!resizing&&!turnMove&&!roadFade&&!W.rm()&&el.matches('.w-compass,.w-point,.w-road-line,.w-rhumb'))v=restOpacity(el,v);v=paintCardOpacity(el,v);
 if(carryFrame?.alphas.has(el))v=carryFrame.alphas.get(el);const alphaText=String(v);if(el.style.opacity!==alphaText)el.style.opacity=alphaText;if(el._windNode!==undefined&&nodes[el._windNode].el===el){if(!planning&&!projecting&&v>=.5&&!el._wkLeaving)W._showPictures(el);}const hiddenText=String(v<.01);if(el.getAttribute('aria-hidden')!==hiddenText)el.setAttribute('aria-hidden',hiddenText);if(control){el.tabIndex=v>.5?0:-1;el.style.pointerEvents=v>.5?'auto':'none';if(!planning&&(el===compass||points.includes(el)))el.inert=v<.5;}};
 const at=(el,x,y)=>{const value=`translate(${x}px,${y}px)`;if(el.style.transform!==value)el.style.transform=value;};
 function ink(el){const range=document.createRange();range.selectNodeContents(el);const b=range.getBoundingClientRect(),f=frameBounds||frame.getBoundingClientRect();return{x:b.x-f.x-1,y:b.y-f.y-1,w:b.width,h:b.height};}
 let inkMeasures=new Map(),textMeasures=new Map(),markMeasures=new Map(),pointMeasures=new Map();
 function textHeight(n){const key=n.p.id+'|'+n.text.style.width+'|'+n.text.style.display+'|'+n.text.querySelector('.w-card-title').style.textWrap+'|'+root.className+'|'+root.style.getPropertyValue('--card-font'),cached=textMeasures.get(key);if(cached){n.rows=cached.rows;return cached.height;}const a=rect(n.text),b=ink(n.text),rows=[...n.text.querySelectorAll('.w-card-title,.w-part-label,.wk-chip,.w-year-value,.wk-chest')].map(e=>e.matches('svg,.wk-chip')?rect(e):ink(e));n.rows=rows.map(q=>({...q,x:q.x-a.x,y:q.y-a.y}));const height=Math.max(n.text.offsetHeight,b.y+b.h-a.y,...rows.map(q=>q.y+q.h-a.y));textMeasures.set(key,{height,rows:n.rows});return height;}
 function dimensions(){for(const phase of dimensionSteps()){} }
 function* dimensionSteps(){
  const shortRoom=(innerWidth>=720||matchMedia('(orientation:landscape) and (max-height:420px)').matches)?Math.max(shortMin,Math.min(146,rect(progress).y-rect(heading).y-rect(heading).h-63.5)):72;
  let k=short?shortRoom/146:phone?Math.min(1,(fw/2-32)/146,(phoneSet==='large'?96:68)/146):Math.min(clamp(fh/760,.62,1),Math.max(.25,(fh-240)/500));
  root.classList.toggle('w-short',short);root.style.setProperty('--card-font',phone?(phoneSet==='large'?'12px':'10px'):'15px');
  for(const n of nodes){
   n.text.querySelector('.w-card-title').style.textWrap='wrap';
   const ob=n.obj.querySelector('.wk-object');n.bw=parseFloat(ob.style.width)||ob.offsetWidth;n.bh=parseFloat(ob.style.height)||ob.offsetHeight;
   const w=n.bw*k,h=n.bh*k,tw=short?w:phone?fw/2-28:Math.max(w,250);n.measure={w,h,tw};
   n.text.style.width=tw+'px';n.text.style.display=short?'none':'block';n.text.style.height='auto';
  }
  yield 'object-sizes';
  for(const n of nodes){const {w,tw}=n.measure;let textWidth=tw;if(!short){const measureKey=n.p.id+'|'+tw+'|'+root.style.getPropertyValue('--card-font')+'|'+phone+'|'+n.el.style.transform+'|'+n.text.style.transform,known=inkMeasures.get(measureKey);if(known!==undefined)n.inkWidth=known;else{const spanWidth=e=>{if(!e)return 0;const range=document.createRange();range.selectNodeContents(e);return range.getBoundingClientRect().width;};const chipWidth=n.text.querySelector('.wk-chip').offsetWidth,yearWidth=n.text.querySelector('.w-year-row').offsetWidth,metaWidth=phone?Math.max(chipWidth,yearWidth):chipWidth+9+yearWidth;n.inkWidth=Math.max(spanWidth(n.text.querySelector('.w-card-title')),spanWidth(n.text.querySelector('.w-part-label')),metaWidth);inkMeasures.set(measureKey,n.inkWidth);}textWidth=Math.min(tw,Math.ceil(Math.max(w,n.inkWidth))+1);}n.measure.textWidth=textWidth;}
  yield 'text-widths';
  for(const n of nodes){n.text.style.width=n.measure.textWidth+'px';n.text.querySelector('.w-card-title').style.textWrap='balance';}
  yield 'text-style';
  for(const n of nodes){const {w,h,textWidth}=n.measure,textH=short?0:textHeight(n);
   roadSizes[n.id]={w,h,tw:textWidth,htext:textH,k,width:Math.max(w,textWidth),height:h+(short?0:8+textH)};
   const ck=short?72/146:phone?76/146:clamp(Math.min(fw/1500,(fh-(innerWidth>=720&&innerHeight>420?54:0))/900),.45,.8);
   crossSizes[n.id]={w:n.bw*ck,h:n.bh*ck,tw:0,htext:0,k:ck,width:n.bw*ck,height:n.bh*ck};
  }
  yield 'text-heights';
  if(!short&&!phone){const maxText=Math.max(...roadSizes.map(z=>z.htext)),available=(freeBottom-8-70-52)/2;k=Math.min(k,Math.max(.25,(available-8-maxText)/146));nodes.forEach((n,i)=>{const z=roadSizes[i];z.k=k;z.w=n.bw*k;z.h=n.bh*k;z.tw=Math.min(z.tw,Math.ceil(Math.max(z.w,n.inkWidth))+1);n.text.style.width=z.tw+'px';});yield 'road-widths';nodes.forEach((n,i)=>{const z=roadSizes[i];z.htext=textHeight(n);z.width=Math.max(z.w,z.tw);z.height=z.h+8+z.htext;});}
  yield 'road-heights';
  for(const n of nodes){const card=n.obj.querySelector('.wk-title-card');if(!card)continue;const caption=n.caption=card.querySelector('strong'),length=n.duration=card.querySelector('.wk-eyebrow'),play=n.obj.querySelector('.wk-play-mark');const fits=k=>{n.obj.style.setProperty('--object-k',k);caption.hidden=false;caption.style.opacity='1';if(length)length.hidden=true;const range=document.createRange();range.selectNodeContents(caption);const scale=n.obj.getBoundingClientRect().width/n.obj.offsetWidth,mark=play.getBoundingClientRect(),face=card.getBoundingClientRect();return caption.scrollWidth<=caption.clientWidth&&caption.scrollHeight<=caption.clientHeight&&[...range.getClientRects()].every(b=>b.left>=face.left&&b.top>=face.top&&b.right<=face.right&&b.bottom<=face.bottom&&Math.max(b.left-mark.right,mark.left-b.right,b.top-mark.bottom,mark.top-b.bottom)>=2*scale/k);};n.crossCaptionFit=fits(crossSizes[n.id].k);n.roadCaptionFit=fits(roadSizes[n.id].k);yield 'caption';}
  years.forEach(y=>{const b=ink(y.el),e=rect(y.el);y.metric={w:b.w,h:b.h,dx:b.x-e.x,dy:b.y-e.y};});
  yield 'years';
  if(phone){
   const first=lists.map((list,r)=>roadSizes[nodes.indexOf(nodes.find(n=>n.r===r&&n.i===0))]);
   const wordHeight=Math.max(...points.map(p=>ink(p.firstElementChild).h)),yearHeight=Math.max(...years.map(y=>y.metric.h));
   const commonGap=Math.max(8.5,...first.map(z=>8.5+yearHeight+21.5-z.h/2));
   rawRoadDiameter=rect(progress).y-8.5-freeTop-33-2*wordHeight-commonGap-Math.max(...first.map(z=>z.height));roadDiam=clamp(rawRoadDiameter,roadMin,84.48);
   roadBase=freeTop+roadDiam/2+16+wordHeight;
   root.dataset.startGap=commonGap;
   C.forEach((c,r)=>{const word=compassWords(0,0,roadDiam,90-angles[r])[r];firsts[r]=word.y+word.h+commonGap+first[r].h/2;});
  }
  C.forEach((c,r)=>{const ns=nodes.filter(n=>n.r===r),ss=ns.map(n=>roadSizes[n.id]);gaps[r]=short?Math.max(...ss.map(z=>z.width))+(Math.max(...ss.map(z=>z.w))-Math.min(...ss.map(z=>z.w)))/2+8.5:phone?(Math.max(...ss.map(z=>z.height))+(Math.max(...ss.map(z=>z.h))-Math.min(...ss.map(z=>z.h)))/2)/2+5:(Math.max(...ss.map(z=>z.width))+(Math.max(...ss.map(z=>z.w))-Math.min(...ss.map(z=>z.w)))/2)/2+5;if(!phone){const ym=years.find(y=>y.r===r).metric,word=ink(points[r].firstElementChild);firsts[r]=Math.max(160,(short?roadDiam/2:53.76)+16+word.w+8.5+13+8.5+ym.w);}});
  if(short){const first=Math.max(160,...C.map((c,r)=>{const word=compassInk(0,0,roadDiam,-angles[r])[r],z=roadSizes[nodes.indexOf(nodes.find(n=>n.r===r&&n.i===0))];return word.x+word.w+.25+8.5+z.w/2;}));firsts.fill(first);}

 }
 function captionForms(){const shown=nodes.filter((n,i)=>n.caption&&crossPlan[i]?.shown),cross=shown.every(n=>n.crossCaptionFit),roads=C.map((c,r)=>short&&nodes.filter(n=>n.r===r&&n.caption).every(n=>n.roadCaptionFit));for(const n of nodes)if(n.caption){n.crossCaption=cross;n.roadCaption=roads[n.r];}}
 function fixed(){
  step.el.style.bottom=(root.clientHeight-frame.offsetTop-frame.clientHeight-1+(innerWidth<720?12:20))+'px';
  const seat=innerWidth<720?rect(frame.querySelector('.w-knot-0 path')).x+rect(frame.querySelector('.w-knot-0 path')).w+8:28;heading.style.left=seat+'px';heading.style.top=(short?8:phone?18:28)+'px';heading.style.width=phone?(view==='cross'?Math.max(0,fw/2-8.5-seat)+'px':'max-content'):'auto';
  back.classList.remove('w-back-raised');back.style.top='18px';back.style.right='18px';back.style.maxWidth=phone?'135px':'none';
  const pill=rect(step.el.querySelector('.wk-next')),round=rect(step.el.querySelector('.wk-back')),onward=rect(step.el.querySelector('.wk-forward'));if(short&&view==='road'&&(hit(rect(back),pill,8.5)||hit(rect(back),onward,8.5))){back.classList.add('w-back-raised');back.style.setProperty('--w-back-top',(Math.max(rect(heading).y+rect(heading).h,ink(heading).y+ink(heading).h)+8.75)+'px');}
  if(!key.hidden)keyRoom=rect(key).h+16;key.hidden=short||keyless;subtitle.hidden=short||(phone&&view==='cross'&&root.dataset.titleSingle==='true');
  key.style.left=(phone?18:28)+'px';key.style.bottom='26px';
  const kb=rect(key);if(!short&&!keyless&&(hit(kb,pill,16)||(view==='road'&&(hit(kb,round,16)||hit(kb,onward,16)))))key.style.bottom=(fh-pill.y+16)+'px';
  const finalKey=rect(key);progress.style.bottom=(fh-pill.y+(short?14:18))+'px';
  if(view==='road'&&!short&&!keyless&&hit(finalKey,rect(progress),16))progress.style.bottom=(fh-finalKey.y+18)+'px';
  progressBox=rect(progress);fixedBoxes=[rect(heading),pill];if(view==='road'){fixedBoxes.push(round,rect(back),progressBox);}if(!short&&!keyless)fixedBoxes.push(rect(key));
  const cut=q=>`M${q.x-8} ${q.y-8}h${q.w+16}v${q.h+16}h${-q.w-16}Z`;clipBase=`M7 7H${fw-7}V${fh-7}H7Z`+fixedBoxes.map(cut).join('')+cut(ink(heading));clipPath.setAttribute('d',clipBase);
  freeTop=Math.max(rect(heading).y+rect(heading).h,view==='road'?rect(back).y+rect(back).h:0)+12;
  freeBottom=Math.min(rect(progress).y-8,short?fh-70:keyless?rect(step.el.querySelector('.wk-next')).y-8.5:keyTop()-12);
 }
 function crossState(){return{th:0,s:1,ox:crossCentre.x,oy:crossCentre.y,f:-1,t:0,vx:0,vy:0};}
 function distance(i){return firsts[road]+gaps[road]*i;}
 function target(r,f=-1){
  const dir=phone?90:0;let th=dir-angles[r];while(th-state.th>180)th-=360;while(th-state.th < -180)th+=360;
  const ns=nodes.filter(n=>n.r===r),last=ns.at(-1),z=roadSizes[nodes.indexOf(last)],dlast=firsts[r]+gaps[r]*(ns.length-1),d=f<0?0:firsts[r]+gaps[r]*f;
  const desiredBase=phone?roadBase:back.classList.contains('w-back-raised')?Math.max(150,rect(back).x+rect(back).w+8.5+roadDiam/2+16+Math.max(...points.map(p=>ink(p.firstElementChild).w))):150,base=short?Math.min(desiredBase,...C.map((c,q)=>{const first=roadSizes[nodes.indexOf(nodes.find(n=>n.r===q&&n.i===0))];return fw-8.5-firsts[q]+first.w/2-Math.max(44,first.w);})):desiredBase,anchor=phone?freeTop+Math.max(...ns.map(n=>roadSizes[n.id].h))/2+9:short&&back.classList.contains('w-back-raised')?Math.max(fw*.42,rect(back).x+rect(back).w+8.75+Math.max(...ns.map(n=>roadSizes[n.id].w))/2):fw*.42;
  const limit=phone?rect(progress).y-24-(z.height-z.h/2):fw-7-24-(z.width-z.w/2);
  const lastExtent=phone?z.height-z.h/2:z.width-z.w/2,rawLimit=phone?rect(progress).y:fw-6,fitsWhole=rawLimit-(base+dlast+lastExtent)>=16,end=Math.min(base,limit-dlast),origin=f<0||fitsWhole?base:Math.max(end,Math.min(base,anchor-d));
  const tallest=Math.max(...ns.map(n=>roadSizes[n.id].height)),top=70+tallest+26,bottom=freeBottom-8-tallest-26;
  const grown=short&&roadSizes.some(z=>z.k>72/146+.001),titleBottom=rect(heading).y+rect(heading).h;
  let level=short?rect(progress).y-20.5:top<=bottom?(top+bottom)/2:(freeTop+freeBottom)/2;
  if(grown)level=(rect(progress).y+titleBottom+15+Math.max(...roadSizes.map(z=>z.k))*146+7.5)/2;

  return{th,s:1,ox:phone?fw/2:origin,oy:phone?origin:level,f,t:1,vx:Math.cos(rad(angles[r]))*d,vy:Math.sin(rad(angles[r]))*d};
 }
 function seatName(r,measured=null){const name=signNames[r];if(roadName&&roadName!==name)unseatName();if(name.parentElement===signs[r]){const b=measured||rect(name),space=W.el('span','w-sign-space');space.setAttribute('aria-hidden','true');space.style.width=b.w+'px';space.style.height=b.h+'px';space.style.flexShrink='0';name.before(space);}roadName=name;roadTitle.append(name);name.className='wk-title d w-road-title';return name;}
 function unseatName(){if(!roadName)return;const r=signNames.indexOf(roadName);roadName.className='d';roadName.setAttribute('style','');const space=signs[r].querySelector('.w-sign-space');if(space)space.replaceWith(roadName);else signs[r].prepend(roadName);roadName=null;}
 function words(seat=true,signBox=null){
  if(view!=='cross')pillRoad=needleRoad;
  if(view==='road')seatName(road,signBox);else unseatName();title=view==='cross'?crossTitle:roadName;subtitle=view==='cross'?crossSubtitle:roadSubtitle;crossTitle.hidden=view!=='cross';crossSubtitle.hidden=view!=='cross';roadSubtitle.hidden=view!=='road';[crossTitle,crossSubtitle,roadSubtitle].forEach(e=>e.setAttribute('aria-hidden',String(e.hidden)));
  if(view==='road'){root.dataset.titleSingle='false';title.style.fontSize='';title.style.whiteSpace='';subtitle.style.marginTop='';}compass.setAttribute('aria-label',view==='cross'?W.word('head',{direction:dirs[needleRoad],craft:C[needleRoad]}):W.word('crossroads'));const titleWords=view==='cross'?W.word('title'):C[road];if(title.textContent!==titleWords)title.textContent=titleWords;subtitle.textContent=view==='cross'?W.word('subtitle'):W.word('count.'+(lists[road].length===1?'one':'other'),{n:lists[road].length});if(!planning||document.activeElement!==back)back.hidden=view==='cross';setVisible(progress,view==='road'?1:0);
  const next=lists[road][focus+1],same=focus>=0&&next?.job.id===lists[road][focus].job.id;
  const here=focus>=0?lists[road][focus]:null,again=focus>0&&here.job.id===lists[road][focus-1].job.id,hereShort=here&&(again?here.short:here.job.short);
  const oldArrow=step.el.querySelector('.wk-next>svg');step.set(view==='cross'?{label:W.word('head',{direction:dirs[pillRoad],craft:C[pillRoad]}),shortLabel:'',arrow:['up','right','down','left'][pillRoad],nextDisabled:false,backLabel:W.word('crossroads'),backHidden:!(planning&&document.activeElement?.matches('.wk-back')),backDisabled:!(planning&&document.activeElement?.matches('.wk-back')),forwardHidden:!(planning&&document.activeElement?.matches('.wk-forward'))}:{label:here?(again?here.label:here.job.title):C[road],shortLabel:hereShort||'',arrow:'none',nextDisabled:!here,backLabel:W.word(focus<0?'crossroads':'back'),backHidden:false,backDisabled:false,forwardLabel:next?W.word('next',{name:same?next.label:next.job.title}):W.word('crossroads'),forwardHidden:false});const newArrow=step.el.querySelector('.wk-next>svg');if(oldArrow&&newArrow!==oldArrow){oldArrow.setAttribute('style',newArrow.getAttribute('style')||'');newArrow.replaceWith(oldArrow);}if(seat)fixed();
 }
 function roadEndAlphas(pose){
  const pg=progressBox||rect(progress),pr={x:pg.x+(focus<0?0:(focus+1)/lists[road].length)*pg.w-4.5,y:pg.y-3.5,w:9,h:9},cb=box(pose.ox,pose.oy,roadDiam,roadDiam),wb=compassWords(pose.ox,pose.oy,roadDiam,pose.th),cv=inside(cb,fw,fh,short?6.5:8)&&wb.every(b=>inside(b,fw,fh,short?6.5:8))&&!fixedBoxes.some(o=>hit(cb,o)||wb.some(b=>hit(b,o))),used=fixedBoxes.filter(o=>o!==progressBox),alphas=new Map(),shown=new Map();
  if(cv)used.push(cb,...wb);
  for(const n of nodes){const z=roadSizes[n.id],a=rad(angles[n.r]+pose.th),d=firsts[n.r]+gaps[n.r]*n.i,px=pose.ox+Math.cos(a)*d,py=pose.oy+Math.sin(a)*d,side=n.i%2?-1:1;
   let x=phone?(side>0?px+18:px-18-Math.max(z.w,z.tw)):px-z.w/2,oy=phone?py-z.h/2:side>0?py+26:py-26-z.h,ty=phone||side>0?oy+z.h+8:oy-8-z.htext;
   if(short){oy=py-15-z.h;ty=oy;}
   const y=Math.min(oy,ty),b={x,y,w:Math.max(z.w,z.tw),h:Math.max(z.h+oy-y,ty-y+z.htext)},fields=[{x,y:oy,w:z.w,h:z.h},...(short?[]:(n.rows||[]).map(q=>({...q,x:x+q.x,y:ty+q.y})))],v=n.r===road&&inside(b,fw,fh,8.5)&&inside(box(px,py,9,9),fw,fh,8.5)&&fields.every(q=>!hit(q,pg,8.75)&&!hit(q,pr,8.75))&&!used.some(o=>hit(b,o,fixedBoxes.includes(o)?9.5:8.49));
   alphas.set(n.el,+v);shown.set(n.r+':'+n.i,+v);if(v)used.push(b);
  }
  for(const y of years){const a=rad(angles[y.r]+pose.th),d=firsts[y.r]+gaps[y.r]*y.i,px=pose.ox+Math.cos(a)*d,py=pose.oy+Math.sin(a)*d,m=y.metric,vertical=Math.abs(Math.sin(a))>.5,b={x:vertical?px-m.w/2:px-21.5-m.w,y:vertical?py-21.5-m.h:py-m.h/2,w:m.w,h:m.h};alphas.set(y.el,+(y.r===road&&!!shown.get(y.r+':'+y.i)&&inside(b,fw,fh,8.5)&&!fixedBoxes.some(o=>hit(b,o,8.5))&&!hit(b,pr,8.5)));}
  alphas.set(compass,+cv);points.forEach(p=>alphas.set(p,+cv));roadPaths.forEach((p,r)=>alphas.set(p.el,r===road?1:+cv));rhumbs.forEach(p=>alphas.set(p.el,+cv));
  return alphas;
 }
 function stopRestFades(){cancelAnimationFrame(restFadeRaf);restFadeRaf=0;restFades.clear();}
 function pathOffset(path,time){const i=Math.min(path.length-1,Math.max(0,Math.floor(time/8))),a=path[i],b=path[Math.min(path.length-1,i+1)],q=b[0]>a[0]?clamp((time-a[0])/(b[0]-a[0]),0,1):0;return{x:mix(a[1],b[1],q),y:mix(a[2],b[2],q)};}
 function safetyCap(s,time){if(s.path&&s.arriving)return 1;if(s.arriving)return Math.min(1,.095+Math.max(0,time-s.clear)/192);let value=1;for(const [a,b] of s.runs){const distance=time<a?a-time:time>b?(s.leaving?0:time-b):0;value=Math.min(value,.095+distance/192);}return value;}
 function capCard(m,id,value){const ghost=m.ghostPlan?.get(id);if(ghost)value=Math.min(value,Math.max(0,(m.elapsed??m.q*m.ms)-ghost.clear)/192);const safety=m.cardSafety?.get(id);return safety?Math.min(value,safetyCap(safety,m.elapsed??m.q*m.ms)):value;}
 function baseCard(m,n){if(m.retarget&&m.alphas?.has(n.el)){if(m.chained)return retargetOpacity(m,n.el,m.q,m.ms);const [a,b]=m.alphas.get(n.el);return b<.01?a*(1-clamp(m.q/.4,0,1)):a<.01?b*clamp((m.q-.6)/.4,0,1):mix(a,b,m.q);}return turnAlpha(m.cross.cards[n.id],m.route.cards[n.id]);}
 function paintCardOpacity(el,value){const m=turnMove,id=el._windNode;if(!m||id===undefined)return value;const n=nodes[id];if(el===n.text){const before=baseCard(m,n),after=capCard(m,id,before);return after>0?clamp(Math.min(before*value,after, m.cardSafety?.get(id)?.textClear===undefined?1:.095+Math.max(0,(m.elapsed??m.q*m.ms)-m.cardSafety.get(id).textClear)/192)/after,0,1):value;}if(el===n.el||el!==n.obj)return capCard(m,id,value);return value;}
 function paintCardPaths(m){if(!m.cardSafety)return;for(const [id,s] of m.cardSafety){if(!s.path)continue;const d=pathOffset(s.path,m.q*m.ms),n=nodes[id];n.el.style.transform+=` translate(${d.x}px,${d.y}px)`;for(const y of years)if(y.el._windNode===id)y.el.style.transform+=` translate(${d.x}px,${d.y}px)`;
   if(n.pathData){const {ob,px,py,a}=n.pathData,x=ob.x+d.x,y=ob.y+d.y,ex=clamp(px,x,x+ob.w),ey=clamp(py,y,y+ob.h),len=Math.hypot(ex-px,ey-py);let sx=ex+(px-ex)*6/Math.max(1,len),sy=ey+(py-ey)*6/Math.max(1,len);if(Math.hypot(sx-px,sy-py)<.25){sx=px+.25*Math.cos(a+Math.PI/2);sy=py+.25*Math.sin(a+Math.PI/2);}n.spur.setAttribute('d',`M${sx} ${sy}L${px} ${py}`);}
  }}
 function restOpacity(el,value){const now=performance.now(),current=el.style.opacity===''?value:+el.style.opacity;let fade=restFades.get(el);if(fade&&fade.to!==value||!fade&&Math.abs(current-value)>.00001){fade={from:current,to:value,start:now};restFades.set(el,fade);holdMotion();}if(!fade)return value;const q=clamp((now-fade.start)/300,0,1),alpha=mix(fade.from,fade.to,q);if(q===1)restFades.delete(el);if(restFades.size&&!restFadeRaf)restFadeRaf=requestAnimationFrame(()=>{restFadeRaf=0;layout();if(!restFades.size){settleMotion();queuePlans();}});return alpha;}
 function turnFadeEnd(m){let end=m.ms;const target=id=>m.chained?(m.alphas.get(nodes[id].el)?.[1]||0):+(m.toCross?m.cross.cards[id]:m.route.cards[id]);for(const [id,g] of m.ghostPlan||[])if(target(id)>.05)end=Math.max(end,g.clear+192);for(const [id,s] of m.cardSafety||[])if(target(id)>.05){if(!s.path&&s.arriving)end=Math.max(end,s.clear+192);if(s.textClear!==undefined)end=Math.max(end,s.textClear+192);}return end;}
 function move(to,ms=450,held=false){if(dead)return;stopRestFades();pausePlans();drag=null;cancelAnimationFrame(dragRaf);cancelAnimationFrame(hoverRaf);hoverRaf=0;cancelAnimationFrame(raf);roadFade=!turnMove&&view==='road'&&!W.rm()?{q:0,ms:W.rm()?0:ms,alphas:new Map([...roadEndAlphas(to)].map(([e,b])=>[e,[+e.style.opacity||0,b]]))}:null;if(turnMove?.ghostPlan)root.dataset.motionNotes=JSON.stringify({step:!!turnMove.step,ghosts:[...turnMove.ghostPlan],conflicts:turnMove.ghostPlan.conflicts,exceptions:turnMove.ghostPlan.exceptions,selection:turnMove.ghostPlan.selection,bounds:turnMove.ghostPlan.bounds,ghostFallback:turnMove.ghostPlan.fallback,paths:[...(turnMove.initialClampNotes||[]),...(turnMove.cardSafety?.notes||[])]});if(turnMove){turnMove.elapsed=0;turnMove.fadeEnd=turnFadeEnd(turnMove);}state={...state};motion={turn:turnMove,from:{...state},to,start:turnMove?null:performance.now(),firstFrameInterval:turnMove?.firstFrameInterval??frameInterval,lastTime:performance.now(),ms:W.rm()?0:ms};root.dataset.moving=String(motion.ms>0);holdMotion();if(!motion.ms){state={...to};motion=null;const returnTo=finishTurn(true);layout();restoreTurnFocus(returnTo);openQueuedPiece();settleMotion();queuePlans();return;}if(!held)layout();const active=motion;raf=requestAnimationFrame(now=>tick(now,active));}
 // A planned turn first paints one saved frame interval into its shared clock.
 function tick(now,active=motion){if(!active||motion!==active||dead)return;if(active.turn!==turnMove){motion=null;return;}if(active.start===null)active.start=now-active.firstFrameInterval;const before={...state},dt=Math.max(.01,now-active.lastTime),q=clamp((now-active.start)/active.ms,0,1),e=active.turn?poseShare(active.turn,q,active.ms):ease(q),angle=active.turn?poseShare(active.turn,q,active.ms,true):e;for(const k of Object.keys(state))state[k]=mix(motion.from[k],motion.to[k],k==='th'?angle:k==='ox'||k==='oy'?e:active.turn?(active.turn.step?q:glide(q)):e);paintedVelocity={at:now,values:Object.fromEntries(Object.keys(state).map(k=>[k,(state[k]-before[k])/dt]))};active.lastTime=now;if(turnMove){turnMove.q=q;turnMove.elapsed=Math.max(0,now-active.start);}if(roadFade)roadFade.q=q;layout();noteCardFrame(now);if(q<1||active.turn&&now-active.start<active.turn.fadeEnd)raf=requestAnimationFrame(now=>tick(now,active));else{state={...motion.to};motion=null;roadFade=null;const completed=turnMove,returnTo=finishTurn(true);layout();restoreTurnFocus(returnTo);if(completed&&!completed.toCross)goOn();const active=document.activeElement;if(active?.matches('.w-card')&&active.getAttribute('aria-hidden')==='true')step.el.querySelector('.wk-next').focus({preventScroll:true});if(!completed&&focus>=0&&!W.opened)W.prefetchPart(lists[road][focus]);openQueuedPiece();settleMotion();queuePlans();}}
 function finishTurn(complete=false){if(!turnMove)return;const tm=turnMove;turnMove=null;for(const g of tm.ghosts||[]){g.space.replaceWith(g.el);g.el.setAttribute('class',g.cls);g.el.setAttribute('style',g.style);}for(const e of tm.subtitleGhosts||[])e.remove();const label=step.el.querySelector('.wk-next-label');label.style.opacity='';tm.lifts.forEach(([e,old])=>e.style.translate=old);root.classList.remove('w-turning');for(const[e,style]of tm.restore)e.setAttribute('style',style);words();if(complete&&tm.toCross&&!planning)W.address.settled();return complete&&tm.toCross?tm.returnTo:null;}
 function restoreTurnFocus(el){if(!el)return;let shown=el.isConnected;for(let e=el;e&&e!==root.parentElement;e=e.parentElement){const c=getComputedStyle(e);if(e.hidden||c.display==='none'||c.visibility==='hidden'||+c.opacity<.5)shown=false;}(shown?el:view==='road'?step.el.querySelector('.wk-forward'):step.el.querySelector('.wk-next')).focus({preventScroll:true});}
 function captureTurn(){return{cards:nodes.map(n=>n.shown),centre:{x:state.ox,y:state.oy},ends:roadPaths.map(p=>{const q=p.el.getPointAtLength(p.el.getTotalLength());return Math.hypot(q.x,q.y);}),marks:seaMarks.map(p=>+p.el.style.opacity>.5),years:years.map(y=>+y.el.style.opacity>.5),mores:mores.map(e=>({visible:+e.style.opacity>.5,text:e.lastElementChild.textContent,...rect(e)})),compass:+compass.style.opacity,key:{...rect(key),visible:!key.hidden},back:rect(back),round:rect(step.el.querySelector('.wk-back')),onward:rect(step.el.querySelector('.wk-forward')),progress:rect(progress),title:rect(title),subtitle:rect(subtitle),titleStyle:title.getAttribute('style')||'',subtitleStyle:subtitle.getAttribute('style')||'',headingStyle:heading.getAttribute('style')||'',heading:rect(heading)};}
 function noteCardFrame(now){if(emptyTime===now)return;emptyTime=now;emptyFrames=nodes.some(n=>+n.el.style.opacity>.05)?0:emptyFrames+1;}
 function holdMotion(){if(!motionDone){let resolve;const wait=new Promise(r=>resolve=r);motionDone=resolve;W._track(wait);}root.dataset.moving='true';}
 function settleMotion(){if(motion||pendingTurn||retargetRequest||pieceReturning||restFades.size||resizeWork)return;motionDone?.();motionDone=null;}
 function planKey(back,r,f,pose=state,sign=rect(signNames[r])){return[planEpoch,back,r,pose.th,pose.ox,pose.oy,pose.t,back?pose.f:f,sign.x,sign.y,sign.w,sign.h].join('|');}
 function modelFor(m){m.model={roadSizes:roadSizes.map(z=>({...z})),crossSizes:crossSizes.map(z=>({...z})),crossPlan:crossPlan.map(z=>({...z})),firsts:firsts.slice(),gaps:gaps.slice()};return m;}
 let durationGrid=null,durationGridSpan=1048576,durationGridCursor=524288,durationGridReady=false;
 function prepareDurationGrid(){if(!readyForPlans||dead||drag||motion||turnMove||pendingTurn||retargetRequest||W.opened||durationGridReady)return;if(!durationGrid){durationGrid=new Float64Array(1048577);durationGrid[1048576]=.4;}for(let count=0;count<32768&&!durationGridReady;count++){const half=durationGridSpan/2;durationGrid[durationGridCursor]=(durationGrid[durationGridCursor-half]+durationGrid[durationGridCursor+half])/2;durationGridCursor+=durationGridSpan;if(durationGridCursor>=1048576){durationGridSpan=half;if(durationGridSpan<2)durationGridReady=true;else durationGridCursor=durationGridSpan/2;}}if(!durationGridReady)queuePlans();}
 const nameMeasureCache=new Map(),durationGeometryCache=new Map();
 function durationName(m){
  const key=[planEpoch,m.r,m.name.style.fontSize].join('|');if(nameMeasureCache.has(key))return nameMeasureCache.get(key);
  const {host,body}=planScene(),connected=host.isConnected,saved=connected?null:[...body.childNodes],copy=root.cloneNode(false),fr=frame.cloneNode(false),hd=heading.cloneNode(false),head=h1.cloneNode(false),seat=roadTitle.cloneNode(false),name=m.name.cloneNode(true);copy.append(fr);fr.append(hd);hd.append(head);head.append(seat);seat.append(name);name.style.transform='none';name.style.translate='none';name.style.rotate='none';name.style.scale='none';if(!connected){body.replaceChildren();document.body.append(host);}body.append(copy);
  let value;try{const b=name.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(name);const i=range.getBoundingClientRect();value={box:{x:0,y:0,w:b.width,h:b.height},ink:{x:i.x-b.x,y:i.y-b.y,w:i.width,h:i.height}};}finally{copy.remove();if(!connected){host.remove();body.append(...saved);}}nameMeasureCache.set(key,value);return value;
 }
 function planScene(){
  if(!planWorld){const host=document.createElement('div');host.inert=true;host.setAttribute('aria-hidden','true');Object.assign(host.style,{position:'fixed',inset:'0',opacity:'0',pointerEvents:'none',contain:'layout style paint',zIndex:'-2147483648'});const shadow=host.attachShadow({mode:'closed'}),style=document.createElement('style');style.textContent=[...document.styleSheets].flatMap(sheet=>{try{return[...sheet.cssRules].filter(rule=>rule.type!==CSSRule.FONT_FACE_RULE).map(rule=>rule.cssText);}catch{return[];}}).join('\n')+'\n*{transition:none!important;animation:none!important}';const html=document.createElement('html'),body=document.createElement('body');html.setAttribute('style',document.documentElement.getAttribute('style')||'');body.className=document.body.className;html.append(body);shadow.append(style,html);document.body.append(host);planWorld={host,body};}
  return planWorld;
 }
 function copyWorld(){
  planScene();
  const original=[root,...root.querySelectorAll('*')],copy=root.cloneNode(true),cloned=[copy,...copy.querySelectorAll('*')],map=new Map(original.map((e,i)=>[e,cloned[i]]));
  copy.querySelectorAll('img,video,audio,source').forEach(e=>{e.removeAttribute('src');e.removeAttribute('srcset');e.removeAttribute('poster');});
  signs.forEach(e=>map.get(e).style.translate=getComputedStyle(e).translate);
  planWorld.body.className=document.body.className;planWorld.body.replaceChildren(copy);if(!planWorld.host.isConnected)document.body.append(planWorld.host);return{copy,map};
 }
 function saveContext(){const saved={root,frame,chart,sea,turn,spurs,defs,clip,clipPath,frameClip,frameClipPath,heading,h1,crossTitle,roadTitle,crossSubtitle,roadSubtitle,back,key,compass,rose,needle,star,progress,progressRing,title,subtitle,roadName,nodes,signs,signNames,points,years,mores,roadPaths,rhumbs,rings,seaMarks,state,view,road,focus,needleRoad,pillRoad,turnMove,turnOrigin,crossPlan,crossSigns,morePlan,roadSizes,crossSizes,gaps,firsts,crossCentre,fixedBoxes,clipBase,freeTop,freeBottom,crossDiam,roadDiam,roadBase,progressBox,rawRoadDiameter,roadMin,shortMin,phone,short,phoneSet,keyless,keyRoom,frameBounds,inkMeasures,textMeasures,markMeasures,pointMeasures,step,fw,fh,tooLow};return()=>{({root,frame,chart,sea,turn,spurs,defs,clip,clipPath,frameClip,frameClipPath,heading,h1,crossTitle,roadTitle,crossSubtitle,roadSubtitle,back,key,compass,rose,needle,star,progress,progressRing,title,subtitle,roadName,nodes,signs,signNames,points,years,mores,roadPaths,rhumbs,rings,seaMarks,state,view,road,focus,needleRoad,pillRoad,turnMove,turnOrigin,crossPlan,crossSigns,morePlan,roadSizes,crossSizes,gaps,firsts,crossCentre,fixedBoxes,clipBase,freeTop,freeBottom,crossDiam,roadDiam,roadBase,progressBox,rawRoadDiameter,roadMin,shortMin,phone,short,phoneSet,keyless,keyRoom,frameBounds,inkMeasures,textMeasures,markMeasures,pointMeasures,step,fw,fh,tooLow}=saved);};
 }
 function bindCopy(scene){const restore=saveContext(),oldStep=step;const map=scene.map,remap=e=>e?map.get(e):null;
  root=remap(root);
  frame=remap(frame);
  chart=remap(chart);
  sea=remap(sea);
  turn=remap(turn);
  spurs=remap(spurs);
  defs=remap(defs);
  clip=remap(clip);
  clipPath=remap(clipPath);
  frameClip=remap(frameClip);
  frameClipPath=remap(frameClipPath);
  heading=remap(heading);
  h1=remap(h1);
  crossTitle=remap(crossTitle);
  roadTitle=remap(roadTitle);
  crossSubtitle=remap(crossSubtitle);
  roadSubtitle=remap(roadSubtitle);
  back=remap(back);
  key=remap(key);
  compass=remap(compass);
  rose=remap(rose);
  needle=remap(needle);
  star=remap(star);
  progress=remap(progress);
  progressRing=remap(progressRing);
  title=remap(title);
  subtitle=remap(subtitle);
  roadName=remap(roadName);
  nodes=nodes.map(n=>Object.fromEntries(Object.entries(n).map(([k,v])=>[k,v instanceof Element?remap(v):v])));
  nodes.forEach(n=>n.el._windNode=n.obj._windNode=n.text._windNode=n.id);
  signs=signs.map(remap);
  signNames=signNames.map(remap);
  points=points.map(remap);
  years=years.map(n=>Object.fromEntries(Object.entries(n).map(([k,v])=>[k,v instanceof Element?remap(v):v])));
  years.forEach(y=>y.el._windNode=nodes.find(n=>n.r===y.r&&n.i===y.i).id);mores=mores.map(remap);
  roadPaths=roadPaths.map(n=>Object.fromEntries(Object.entries(n).map(([k,v])=>[k,v instanceof Element?remap(v):v])));
  rhumbs=rhumbs.map(n=>Object.fromEntries(Object.entries(n).map(([k,v])=>[k,v instanceof Element?remap(v):v])));
  rings=rings.map(n=>Object.fromEntries(Object.entries(n).map(([k,v])=>[k,v instanceof Element?remap(v):v])));
  seaMarks=seaMarks.map(n=>Object.fromEntries(Object.entries(n).map(([k,v])=>[k,v instanceof Element?remap(v):v])));
  step={el:remap(oldStep.el),set(o){const next=this.el.querySelector('.wk-next'),label=next.querySelector('.wk-next-label'),round=this.el.querySelector('.wk-back'),arrow=next.querySelector('svg');label.textContent=o.label;round.hidden=!!o.backHidden;round.disabled=!!o.backDisabled;next.disabled=!!o.nextDisabled;const onward=this.el.querySelector('.wk-forward');if(onward)onward.hidden=!!o.forwardHidden;next.classList.toggle('wk-next-named',o.arrow==='none');if(arrow)arrow.style.transform='rotate('+({up:-90,right:0,down:90,left:180}[o.arrow]||0)+'deg)';}};
  state={...state};crossPlan=crossPlan.map(z=>({...z}));crossSigns=crossSigns.map(z=>({...z,ink:{...z.ink}}));morePlan=morePlan.map(z=>({...z}));roadSizes=roadSizes.map(z=>({...z}));crossSizes=crossSizes.map(z=>({...z}));firsts=firsts.slice();gaps=gaps.slice();fixedBoxes=fixedBoxes.map(z=>({...z}));inkMeasures=new Map(inkMeasures);textMeasures=new Map(textMeasures);markMeasures=new Map(markMeasures);pointMeasures=new Map(pointMeasures);frameBounds=frame.getBoundingClientRect();
  return restore;
 }
 function pausePlans(){planWorld?.host.remove();if(idleJob)cancelIdleCallback(idleJob);idleJob=0;if(planWork?.key)planned.delete(planWork.key);planWork=null;}
 function invalidatePlans(){planWorld?.host.remove();nameMeasureCache.clear();durationGeometryCache.clear();planEpoch++;roadMemos.clear();plans.clear();planned.clear();if(idleJob)cancelIdleCallback(idleJob);cancelAnimationFrame(idleRaf);idleRaf=0;idleJob=0;planWork=null;cancelAnimationFrame(pendingRaf);clearTimeout(pendingTimer);pendingTurn=null;retargetRequest=null;}
 function queuePlans(){if(tooLow||W.rm()||dead||!readyForPlans||firstSeating||resizeWork||drag||motion||turnMove||pendingTurn||retargetRequest||W.opened||idleJob)return;idleJob=requestIdleCallback(planIdle,{timeout:1000});}
 function planIdle(deadline){const start=performance.now();try{planPiece(deadline);}finally{prepareDurationGrid();performance.measure('winds.plan.piece',{start,end:performance.now()});}}
 function planPiece(deadline){idleJob=0;if(dead||drag||motion||turnMove||pendingTurn||retargetRequest||W.opened)return;
  if(planWork?.prepare){const work=planWork;planWork=null;prepareIdle(work);return;}
  if(planWork){let result,slices=0;const until=performance.now()+8;do{result=planWork.job.next();}while(!result.done&&++slices<16&&performance.now()<until);if(result.done){plans.set(planWork.key,{ms:result.value,prepared:planWork.prepared,ghostPlan:planWork.ghostPlan,cardSafety:planWork.cardSafety});planWork=null;}queuePlans();return;}
  const priority=[...new Set([pillRoad,needleRoad,...C.map((c,r)=>r)])];
  const options=view==='cross'?[...priority.map(r=>[false,r,-1]),...nodes.filter(n=>n.shown).map(n=>[false,n.r,n.i])]:[[true,road,-1]];
  const option=options.find(([b,r,f])=>!planned.has(planKey(b,r,f)));if(!option){planWorld?.host.remove();return;}const[b,r,f]=option,key=planKey(b,r,f),scene=copyWorld();planWork={prepare:true,option,key,scene,serial:paintSerial};queuePlans();
 }
 function prepareIdle(work){const[b,r,f]=work.option,key=work.key;if(planKey(b,r,f)!==key||work.serial!==paintSerial){planWorld?.host.remove();queuePlans();return;}
  const restore=saveContext();let result,measured;planning=true;
  try{if(work.context)work.context();else{bindCopy(work.scene);work.job=prepareTurn(b,r,f);}let phases=0;const until=performance.now()+4;do{const start=performance.now();result=work.job.next();performance.measure('winds.plan.'+(result.done?'metrics':result.value),{start,end:performance.now()});}while(!result.done&&++phases<8&&performance.now()<until);work.context=saveContext();measured=inkMeasures;}
  finally{restore();planning=false;}
  for(const[k,v]of measured)if(!inkMeasures.has(k))inkMeasures.set(k,v);
  if(result.done){const reverse=new Map([...work.scene.map].map(([a,z])=>[z,a])),remapAlpha=alpha=>alpha?new Map([...alpha].filter(([e])=>reverse.has(e)).map(([e,a])=>[reverse.get(e),a])):null;if(result.value.prepared)result.value.prepared.endAlphas=remapAlpha(result.value.prepared.endAlphas);if(result.value.crossEndpoint&&crossMemo)crossMemo.endpoint={...result.value.crossEndpoint,alphas:remapAlpha(result.value.crossEndpoint.alphas)};if(!b&&f<0&&result.value.prepared)roadMemos.set(r,result.value.prepared);planWorld.host.remove();planned.add(key);planWork={key,...result.value};}else planWork=work;queuePlans();
 }
 function* prepareTurn(toCross,r,f){
  const heldFocus=document.activeElement;if(!toCross)turnOrigin=heldFocus?.matches('.w-card,.w-sign,.w-point,.w-compass,.wk-next')&&root.contains(heldFocus)?heldFocus:step.el.querySelector('.wk-next');
  const lifts=signs.map(e=>[e,e.style.translate,getComputedStyle(e).translate]);lifts.forEach(([e,old,current])=>e.style.translate=current);
  const from={...state},start=captureTurn(),sign=rect(signNames[r]),oldView=view,crossEndpoint=oldView==='cross'&&!phone&&!short?{end:start,alphas:readAlphas(true)}:null;yield 'start';
  if(toCross){view='cross';focus=-1;root.dataset.view=view;root.dataset.road='';words();}else{road=r;view='road';focus=f;needleRoad=r;root.dataset.view=view;root.dataset.road=C[r];words();}yield 'words';
  if(toCross){if(phone)recallCross();yield 'cross';}else yield* dimensionSteps();
  const to=toCross?crossState():target(r,f);while(to.th-from.th>180)to.th-=360;while(to.th-from.th < -180)to.th+=360;
  state={...to};projecting=true;layout();projecting=false;yield 'endpoint';
  const end=captureTurn(),endpointAlphas=!short?readAlphas(true):null,cross=toCross?end:start,route=toCross?start:end;if(toCross)end.back={...start.back};else start.back={...end.back};
  const name=signNames[r],restore=[heading,crossTitle,crossSubtitle,name,roadSubtitle,key,back,progress,step.el.querySelector('.wk-back'),step.el.querySelector('.wk-forward')].map(e=>[e,e.getAttribute('style')||'']);
  const m=turnMove={q:0,toCross,r,cross,route,start,end,from,to,returnTo:turnOrigin,sign:toCross?rect(signNames[r]):sign,name,restore,oldView,lifts,endAlphas:endpointAlphas};state=from;yield 'capture';
  turnView(m,heldFocus);m.ms=900;modelFor(m);yield 'name';
  const job=turnDuration(m);job.next();const prepared=!toCross&&!short?preparedCard(m):undefined;return{job,prepared,crossEndpoint,ghostPlan:m.ghostPlan,cardSafety:m.cardSafety};
 }

 function afterHeldFrame(fn){pendingRaf=requestAnimationFrame(now=>{noteCardFrame(now);pendingTimer=setTimeout(fn,0);});}
 function startPending(){const p=pendingTurn;if(!p||dead)return;if(!p.job){p.m.startEmpty=emptyFrames;modelFor(p.m);p.job=turnDuration(p.m);}let result;do{result=p.job.next();}while(!result.done);pendingTurn=null;if(turnMove!==p.m)return;const ms=result.value;p.m.ms=ms;root.dataset.turnMs=String(ms);move(p.to,ms,true);}

 function readAlphas(endpoint=false){return new Map([...root.querySelectorAll('*')].filter(e=>!e.closest('.wk-object')).map(e=>{const c=getComputedStyle(e);return[e,e.hidden||c.display==='none'||c.visibility==='hidden'?0:endpoint&&e.style.opacity!==''?+e.style.opacity:+c.opacity];}));}
 function effective(e){let o=1;for(let p=e;p&&p!==root;p=p.parentElement){const c=getComputedStyle(p);if(p.hidden||c.display==='none'||c.visibility==='hidden')return 0;o*=+c.opacity;}return o;}
 function clampInputCards(d){
  const notes=[];for(const n of d.initialStayers||[]){const b=rect(n.el),previous=d.boxes.get(n.el),dx=clamp(b.x,7,fw-7-b.w)-b.x,dy=clamp(b.y,7,fh-7-b.h)-b.y;if(Math.hypot(dx,dy)<.01)continue;
   if(!previous||Math.hypot(b.x+dx-previous.x,b.y+dy-previous.y)>56)continue;
   n.el.style.transform+=` translate(${dx}px,${dy}px)`;for(const y of years)if(y.r===n.r&&y.i===n.i)y.el.style.transform+=` translate(${dx}px,${dy}px)`;
   if(n.pathData){const ob=rect(n.obj),{px,py,a}=n.pathData,ex=clamp(px,ob.x,ob.x+ob.w),ey=clamp(py,ob.y,ob.y+ob.h),len=Math.hypot(ex-px,ey-py);let sx=ex+(px-ex)*6/Math.max(1,len),sy=ey+(py-ey)*6/Math.max(1,len);if(Math.hypot(sx-px,sy-py)<.25){sx=px+.25*Math.cos(a+Math.PI/2);sy=py+.25*Math.sin(a+Math.PI/2);}n.spur.setAttribute('d',`M${sx} ${sy}L${px} ${py}`);}
   notes.push({part:n.p.id,road:C[d.r],ms:0,from:0,to:16,reasons:['input already outside'],early:true,late:false,blink:false});
  }if(notes.length){d.initialClampNotes=notes;let prior={};try{prior=JSON.parse(root.dataset.motionNotes||'{}');}catch{}root.dataset.motionNotes=JSON.stringify({...prior,paths:[...(prior.paths||[]),...notes]});}return notes.length>0;
 }
 function requestRetarget(toCross,r,f,originBack){const old=turnMove;if(retargetRequest&&retargetRequest.toCross===toCross&&retargetRequest.r===r&&retargetRequest.f===f)return;if(!retargetRequest&&old&&old.toCross===toCross&&old.r===r&&(toCross||focus===f)){if(!toCross)goOn();return;}
  const alongStep=!toCross&&view==='road'&&r===road&&!!(old?.step||!old&&motion),running=!!(old||motion||pendingTurn||retargetRequest),roadChange=old?!!old.roadChange:!toCross&&view==='road'&&r!==road;
  const velocity=paintedVelocity?.values||{},endPose=toCross?crossState():target(r,f),dx=endPose.ox-state.ox,dy=endPose.oy-state.oy,oldSpeed=Math.hypot(velocity.ox||0,velocity.oy||0),carried=running&&oldSpeed>.0001&&Math.hypot(dx,dy)>.0001&&(velocity.ox*dx+velocity.oy*dy)>=0,angular=carried&&!!old&&Math.abs(velocity.th||0)>.0001&&(endPose.th-state.th)*velocity.th>0,priorMotion=motion;
  stopRestFades();cancelAnimationFrame(raf);cancelAnimationFrame(pendingRaf);clearTimeout(pendingTimer);motion=null;roadFade=null;pendingTurn=null;holdMotion();
  const firstFrameInterval=frameInterval,snapshot=()=>({toCross,r,f,originBack,running,roadChange,firstFrameInterval,step:alongStep,active:document.activeElement,pose:{...state},clip:clipPath.getAttribute('d'),alphas:readAlphas(),boxes:new Map([...root.querySelectorAll('.w-card,.w-sign,.w-year,.w-more,.w-compass,.w-point,.w-cross-title,.w-cross-subtitle,.w-road-subtitle,.w-key,.w-back,.w-progress')].map(e=>[e,rect(e)])),heading:rect(heading),name:roadName?{el:roadName,box:rect(roadName),style:roadName.getAttribute('style')||'',cls:roadName.className,opacity:effective(roadName)}:null,sign:rect(signNames[r]),signOpacity:effective(signNames[r]),label:step.el.querySelector('.wk-next-label').textContent,labelOpacity:+getComputedStyle(step.el.querySelector('.wk-next-label')).opacity,subtitleGhosts:(old?.subtitleGhosts||[]).map(el=>({el,box:rect(el),style:el.getAttribute('style')||'',opacity:effective(el)})),ghosts:(old?.ghosts||[]).map(g=>({el:g.el,box:rect(g.el),style:g.el.getAttribute('style')||'',cls:g.el.className,opacity:effective(g.el)})),subtitle:effective(roadSubtitle)>.01?{el:roadSubtitle,box:rect(roadSubtitle),style:roadSubtitle.getAttribute('style')||'',text:roadSubtitle.textContent,opacity:effective(roadSubtitle)}:null,cross:old?.cross});
  const d=snapshot();d.carrySpeed=carried?oldSpeed:0;d.angularSpeed=angular?Math.abs(velocity.th):0;
  d.initialStayers=[];if(running){let ends;if(toCross)ends=old?.cross?.cards||crossPlan.map(c=>c.shown);else{const priorRoad=road;try{road=r;ends=roadEndAlphas(endPose);}finally{road=priorRoad;}}d.initialStayers=nodes.filter(n=>(d.alphas.get(n.el)||0)>.1&&(ends instanceof Map?(ends.get(n.el)||0)>.05:!!ends[n.id]));}
  retargetRequest=d;
  pendingRaf=requestAnimationFrame(now=>{
   if(retargetRequest!==d||dead)return;
   const dt=Math.max(0,now-(paintedVelocity?.at??now));
   if(carried||angular){const before={...state};for(const k of Object.keys(state))if(k==='th'?angular:carried){let value=state[k]+(velocity[k]||0)*dt;if(priorMotion)value=clamp(value,Math.min(priorMotion.from[k],priorMotion.to[k]),Math.max(priorMotion.from[k],priorMotion.to[k]));state[k]=value;}
    carryFrame=d;layout();carryFrame=null;const label=step.el.querySelector('.wk-next-label');label.textContent=d.label;label.style.opacity=String(d.labelOpacity);
    paintedVelocity={at:now,values:Object.fromEntries(Object.keys(state).map(k=>[k,dt?(state[k]-before[k])/dt:0]))};
   }else paintedVelocity={at:now,values:Object.fromEntries(Object.keys(state).map(k=>[k,0]))};
   const clamped=clampInputCards(d);noteCardFrame(now);pendingTimer=setTimeout(()=>{if(carried||angular||clamped)Object.assign(d,snapshot());prepareRetarget(d);},0);
  });
 }
 function prepareRetarget(d){if(dead||retargetRequest!==d)return;state={...d.pose};
  const origin=turnOrigin;const m=beginTurn(d.toCross,d.r,d.f,d.originBack,true);turnOrigin=d.toCross?origin:d.active?.matches('.w-card,.w-sign,.w-point,.w-compass')?d.active:step.el.querySelector('.wk-next');m.returnTo=d.originBack?turnOrigin:step.el.querySelector('.wk-next');
  m.firstFrameInterval=d.firstFrameInterval;m.initialClampNotes=d.initialClampNotes||[];m.retarget=true;m.step=d.step;m.carrySpeed=d.carrySpeed;m.angularSpeed=d.angularSpeed;m.chained=d.running;m.roadChange=!d.toCross&&d.roadChange;m.fadeRoadName=m.chained&&m.roadChange;m.alphas=new Map();for(const[e,a]of d.alphas)m.alphas.set(e,[a,m.endAlphas.get(e)||0]);
  m.seat=d.heading;heading.style.left=d.heading.x+'px';heading.style.top=d.heading.y+'px';heading.style.width=d.heading.w+'px';heading.style.height=d.heading.h+'px';
  const current=d.name?.el===m.name?d.name.box:d.sign,end=short&&d.toCross?current:d.toCross?m.sign:m.route.title,stationary=!d.toCross&&d.name?.el!==m.name&&d.signOpacity<.01;m.retargetName={start:stationary?end:current,end};m.alphas.set(m.name,[d.name?.el===m.name?d.name.opacity:d.signOpacity,short&&d.toCross?0:1]);if(d.toCross&&!short){if(!m.signBase){const dy=translationY(getComputedStyle(signs[m.r]).translate);m.signBase={...m.sign,y:m.sign.y-dy};}handBackSeat(m);}
  m.ghosts=[];for(const prior of [...d.ghosts,...(d.name?[d.name]:[])]){if(prior.el===m.name||prior.opacity<=.01||m.ghosts.some(g=>g.el===prior.el))continue;const el=prior.el,b=rect(el),space=W.el('span','w-sign-space');space.style.width=b.w+'px';space.style.height=b.h+'px';el.before(space);const saved={el,space,cls:el.className,style:el.getAttribute('style')||''};heading.append(el);el.className=prior.cls;el.setAttribute('style',prior.style);el.hidden=false;el.style.position='absolute';el.style.left='0';el.style.top='0';el.style.transformOrigin='0 0';el.style.transform='none';const b0=rect(el);el.style.transform=`translate(${prior.box.x-d.heading.x}px,${prior.box.y-d.heading.y}px) scale(${prior.box.w/Math.max(1,b0.w)},${prior.box.h/Math.max(1,b0.h)})`;m.ghosts.push({...saved,opacity:prior.opacity});m.alphas.set(el,[prior.opacity,0]);}
  if(d.subtitle&&d.subtitle.text!==roadSubtitle.textContent){const outgoing=roadSubtitle,incoming=W.el('p','wk-eyebrow d w-road-subtitle',roadSubtitle.textContent),style=outgoing.getAttribute('style')||'';incoming.setAttribute('style',style);heading.append(incoming);roadSubtitle=incoming;subtitle=incoming;m.restore=m.restore.map(([e,st])=>[e===outgoing?incoming:e,st]);outgoing.textContent=d.subtitle.text;outgoing.setAttribute('style',d.subtitle.style);outgoing.style.transform=`translate(${d.subtitle.box.x-d.heading.x}px,${d.subtitle.box.y-d.heading.y}px)`;m.subtitleGhosts=[outgoing];m.alphas.set(outgoing,[d.subtitle.opacity,0]);m.alphas.set(incoming,[0,1]);}

  m.subtitleGhosts=m.subtitleGhosts||[];for(const prior of d.subtitleGhosts){if(prior.opacity<=.01)continue;const el=prior.el;heading.append(el);el.hidden=false;el.setAttribute('style',prior.style);el.style.transform=`translate(${prior.box.x-d.heading.x}px,${prior.box.y-d.heading.y}px)`;m.subtitleGhosts.push(el);m.alphas.set(el,[prior.opacity,0]);}
  m.alphas.set(roadSubtitle,[d.alphas.get(roadSubtitle)||0,d.toCross||short?0:1]);
  if(d.cross&&!d.toCross)m.cross=d.cross;
  m.labelStart=d.label;m.labelOpacity=d.labelOpacity;m.labelEnd=step.el.querySelector('.wk-next-label').textContent;m.labelBelow=m.labelOpacity<=.05;m.labelChanged=false;m.ms=900;m.corrections=[];
  projecting=true;layout();projecting=false;
  // A leaving subtitle keeps one fixed transform, so it is put back on its box once; a per-frame correction would add up on it.
  for(const[e,a]of d.boxes){if(e===compass||points.includes(e)||e===m.name||e===roadSubtitle)continue;const b=rect(e);if(Math.abs(a.x-b.x)+Math.abs(a.y-b.y)>.01){if(m.subtitleGhosts.includes(e))e.style.transform+=` translate(${a.x-b.x}px,${a.y-b.y}px)`;else m.corrections.push({e,dx:a.x-b.x,dy:a.y-b.y});}}
  prepareFades(m);retargetHeading(m);clipPath.setAttribute('d',d.clip);if(!d.toCross)goOn();
  pendingTurn={m,to:m.to,heldFocus:d.active,toCross:d.toCross,job:null};retargetRequest=null;root.dataset.moving='true';startPending();
 }
 function translationY(value){if(!value||value==='none')return 0;const parts=value.split(/\s+/);return parseFloat(parts[1]||'0')||0;}
 function handBackSeat(m){if(!m.signBase)return;const b=crossSigns[m.r],p=pointerPosition,f=frameBounds||frame.getBoundingClientRect(),fine=matchMedia('(hover:hover) and (pointer:fine)').matches,px=p?p.x-f.x-1:Infinity,py=p?p.y-f.y-1:Infinity,hover=fine&&p&&!p.touch&&px>=b.x&&px<=b.x+b.w&&py>=b.y-3&&py<=b.y+b.h;const prior=m.lifts.find(([e])=>e===signs[m.r])?.[1],dy=prior?translationY(prior):hover?-3:0;signs[m.r].style.translate='0 '+dy+'px';m.retargetName.end={...m.signBase,y:m.signBase.y+dy};}
 function retargetShare(m,q){const v=m.toCross?q:clamp((q-.3)/.7,0,1);return v*v*(3-2*v);}
 function retargetHeading(m){handBackSeat(m);const q=m.q,b=m.retargetName,a=b.start,z=b.end,s=retargetShare(m,q),name=m.name,canonical=m.route.title;name.style.transform=`translate(${mix(a.x,z.x,s)-m.seat.x}px,${mix(a.y,z.y,s)-m.seat.y}px) scale(${mix(a.w,z.w,s)/Math.max(1,canonical.w)},${mix(a.h,z.h,s)/Math.max(1,canonical.h)})`;setVisible(name,1);
  for(const g of m.ghosts||[])setVisible(g.el,g.opacity*(1-clamp(q/.4,0,1)));for(const e of m.subtitleGhosts||[])setVisible(e,0);
  if(m.chained)retargetLabel(m);else{const label=step.el.querySelector('.wk-next-label');if(m.labelStart!==m.labelEnd){label.textContent=q<.4?m.labelStart:m.labelEnd;label.style.opacity=String(q<.4?m.labelOpacity*(1-q/.4):clamp((q-.6)/.4,0,1));}else{label.textContent=m.labelEnd;label.style.opacity=String(mix(m.labelOpacity,1,clamp((q-.6)/.4,0,1)));}}
  for(const c of m.corrections||[])c.e.style.transform+=` translate(${c.dx*(1-s)}px,${c.dy*(1-s)}px)`;
 }
 function fadeBase(m,el,ms){return m.rayFades.has(el)?400:m.fastFades.has(el)?192:250;}
 function fadeOwn(m,el,q,ms,gate=0){const pair=m.alphas.get(el);if(!pair)return 1;const[a,b]=pair;if(q<=0)return a;if(el.matches('.w-compass,.w-point,.w-road-line,.w-rhumb'))return b<a?mix(a,b,clamp(q/.4,0,1)):mix(a,b,clamp((q-.6)/.4,0,1));const parent=m.textParents.get(el);if(parent){const pair=m.alphas.get(parent)||[0,0],start=a*pair[0],end=b*pair[1],step=q*ms/(end<.01?192:250),want=end<.01?Math.max(0,start-step):start>.05?(start<end?Math.min(end,start+step):Math.max(end,start-step)):Math.min(end,start+Math.max(0,q-gate)*ms/250),alpha=fadeOwn(m,parent,q,ms,gate);return alpha>0?clamp(want/alpha,0,1):q>=1?b:a;}if(el===m.name&&!m.fadeRoadName&&!short){const span=.4;return b<.01?a*(1-clamp(q/span,0,1)):a<.01?b*clamp((q-.6)/span,0,1):mix(a,b,q);}const step=q*ms/fadeBase(m,el,ms);if(b<.01)return Math.max(0,a-q*ms/192);if(a>.05)return a<b?Math.min(b,a+step):Math.max(b,a-step);return Math.min(b,a+Math.max(0,(q-gate)*ms)/fadeBase(m,el,ms));}
 function prepareCorrections(m){m.correctionOffsets=new Map();const offsets=new Map(m.corrections.map(c=>[c.e,c]));for(const el of [...nodes.flatMap(n=>[n.el,n.obj,n.text]),...years.map(y=>y.el),...mores,...signs,...points,...seaMarks.map(p=>p.el),crossTitle,crossSubtitle,roadSubtitle,key,back,progress]){let dx=0,dy=0;for(let e=el;e&&e!==root;e=e.parentElement){const c=offsets.get(e);if(c){dx+=c.dx;dy+=c.dy;}}if(dx||dy)m.correctionOffsets.set(el,{dx,dy});}}
 function prepareFades(m){if(!m.chained){prepareCorrections(m);return;}const label=step.el.querySelector('.wk-next-label');m.rayFades=new Set(rhumbs.map(p=>p.el));m.fastFades=new Set([label,m.name,...m.ghosts.map(g=>g.el)]);m.textParents=new Map(nodes.map(n=>[n.text,n.el]));m.fadeClocks=new Map();m.fadeChains=new Map();const chain=el=>{if(m.fadeChains.has(el))return m.fadeChains.get(el);const a=[];for(let e=el;e&&e!==root;e=e.parentElement)if(m.alphas.has(e))a.push(e);m.fadeChains.set(el,a);return a;};m.leaving=[];for(const el of m.alphas.keys()){if(!el.matches('.w-card,.w-card-text,.w-object,.w-year,.w-sign,.w-sign *,.w-more,.w-cross-title,.w-cross-subtitle,.w-road-subtitle,.w-road-title,.w-key,.w-back,.wk-next-label,.w-compass,.w-point'))continue;const a=chain(el),start=a.reduce((v,e)=>v*m.alphas.get(e)[0],1),end=a.reduce((v,e)=>v*m.alphas.get(e)[1],1);if(start>.05&&end<.01)m.leaving.push(a);}m.labelBelow=m.labelOpacity<=.05;m.labelChanged=false;prepareCorrections(m);}
 function fadeClock(m,ms){if(m.step)return {gate:0};if(m.fadeClocks.has(ms))return m.fadeClocks.get(ms);let gate=0;for(const chain of m.leaving){let lo=0,hi=.4;for(let i=0;i<20;i++){const q=(lo+hi)/2,alpha=chain.reduce((v,e)=>v*fadeOwn(m,e,q,ms),1);if(alpha>.05)lo=q;else hi=q;}gate=Math.max(gate,hi);}if(m.labelStart!==m.labelEnd&&m.labelOpacity>.05)gate=Math.max(gate,(m.labelOpacity-.05)*192/ms);const c={gate};m.fadeClocks.set(ms,c);return c;}
 function retargetOpacity(m,el,q,ms){const pair=m.alphas.get(el);if(q<=0||!m.fadeClocks)return pair?pair[0]:1;let value=fadeOwn(m,el,q,ms,fadeClock(m,ms).gate);if(m.arrivalCaps?.size){const parent=m.textParents.get(el),cap=Math.max(.1,clamp((q-.6)/.4,0,1));if(parent&&(m.arrivalCaps.has(parent)||m.arrivalCaps.has(el))){let want=value*fadeOwn(m,parent,q,ms,fadeClock(m,ms).gate);if(m.arrivalCaps.has(el))want=Math.min(want,cap);const alpha=retargetOpacity(m,parent,q,ms);value=alpha>0?clamp(want/alpha,0,1):value;}else if(m.arrivalCaps.has(el))value=Math.min(value,cap);}return m.toCross&&(el===crossTitle||el===crossSubtitle)&&pair[0]<=.05?Math.min(value,Math.max(pair[0],.04,clamp((q-.6)/.4,0,1))):value;}
 function retargetLabel(m){
  const label=step.el.querySelector('.wk-next-label'),elapsed=m.q*m.ms;
  if(m.q<=0){label.textContent=m.labelStart;label.style.opacity=String(m.labelOpacity);return;}
  if(m.labelStart===m.labelEnd){label.textContent=m.labelEnd;label.style.opacity=String(Math.min(1,m.labelOpacity+elapsed/192));return;}
  if(!m.labelChanged){const alpha=Math.max(0,m.labelOpacity-elapsed/192);label.textContent=m.labelStart;label.style.opacity=String(alpha);
   if(m.labelBelow){m.labelChanged=true;m.labelAt=elapsed;label.textContent=m.labelEnd;label.style.opacity='.04';}
   m.labelBelow=alpha<=.05;
  }else{label.textContent=m.labelEnd;label.style.opacity=String(Math.min(1,.04+(elapsed-m.labelAt)/192));}
 }

 function preparedCard(m){const fields=['bw','bh','rows','measure','inkWidth','crossCaptionFit','roadCaptionFit'];return{endAlphas:m.endAlphas,template:Object.fromEntries(['toCross','r','cross','route','start','end','from','to','sign','oldView','ghostPlan','cardSafety'].map(k=>[k,m[k]])),styles:m.restore.map(pair=>pair[1]),nodes:nodes.map(n=>Object.fromEntries(fields.map(k=>[k,n[k]]))),years:years.map(y=>({...y.metric})),roadSizes:roadSizes.map(z=>({...z})),crossSizes:crossSizes.map(z=>({...z})),firsts:firsts.slice(),gaps:gaps.slice(),roadDiam,roadBase,rawRoadDiameter,freeTop,freeBottom,fixedBoxes:fixedBoxes.map(z=>({...z})),progress:{...progressBox},progressIndex:fixedBoxes.indexOf(progressBox),clipBase,cardFont:root.style.getPropertyValue('--card-font'),startGap:root.dataset.startGap};}
 function sameEndpoint(a,b){return['s','ox','oy','f','t','vx','vy'].every(k=>a[k]===b[k])&&(a.th-b.th)%360===0;}
 function recallRoad(d){roadSizes=d.roadSizes.map(z=>({...z}));crossSizes=d.crossSizes.map(z=>({...z}));gaps=d.gaps.slice();firsts=d.firsts.slice();roadDiam=d.roadDiam;roadBase=d.roadBase;rawRoadDiameter=d.rawRoadDiameter;freeTop=d.freeTop;freeBottom=d.freeBottom;fixedBoxes=d.fixedBoxes.map(z=>({...z}));progressBox=d.progressIndex>=0?fixedBoxes[d.progressIndex]:{...d.progress};clipBase=d.clipBase;root.style.setProperty('--card-font',d.cardFont);if(d.startGap!==undefined)root.dataset.startGap=d.startGap;nodes.forEach((n,i)=>{Object.assign(n,d.nodes[i]);n.text.style.width=roadSizes[i].tw+'px';n.text.style.height='auto';n.text.style.display=short?'none':'block';n.text.firstElementChild.style.textWrap='balance';});years.forEach((y,i)=>y.metric={...d.years[i]});}
 function playCard(plan,r,f){const held=document.activeElement;turnOrigin=held?.matches('.w-card,.w-sign,.w-point,.w-compass,.wk-next')&&root.contains(held)?held:step.el.querySelector('.wk-next');const d=plan.prepared,lifts=signs.map(e=>[e,e.style.translate,getComputedStyle(e).translate]);lifts.forEach(([e,old,current])=>e.style.translate=current);
  road=r;view='road';focus=f;needleRoad=r;root.dataset.view=view;root.dataset.road=C[r];words(false,d.template.sign);
  roadSizes=d.roadSizes.map(z=>({...z}));crossSizes=d.crossSizes.map(z=>({...z}));gaps=d.gaps.slice();firsts=d.firsts.slice();roadDiam=d.roadDiam;roadBase=d.roadBase;rawRoadDiameter=d.rawRoadDiameter;freeTop=d.freeTop;freeBottom=d.freeBottom;fixedBoxes=d.fixedBoxes.map(z=>({...z}));progressBox=d.progressIndex>=0?fixedBoxes[d.progressIndex]:{...d.progress};clipBase=d.clipBase;root.style.setProperty('--card-font',d.cardFont);
  nodes.forEach((n,i)=>{Object.assign(n,d.nodes[i]);n.text.style.width=roadSizes[i].tw+'px';n.text.style.height='auto';n.text.style.display=short?'none':'block';n.text.firstElementChild.style.textWrap='balance';});years.forEach((y,i)=>y.metric={...d.years[i]});
  const name=signNames[r],elements=[heading,crossTitle,crossSubtitle,name,roadSubtitle,key,back,progress,step.el.querySelector('.wk-back'),step.el.querySelector('.wk-forward')],restore=elements.map((e,i)=>[e,d.styles[i]]);for(const[e,style]of restore)e.setAttribute('style',style);
  turnMove={...d.template,q:0,firstFrameInterval:frameInterval,from:{...state},name,restore,lifts,returnTo:step.el.querySelector('.wk-next'),ms:plan.ms};turnView(turnMove,held);root.dataset.turnMs=String(plan.ms);goOn();move(turnMove.to,plan.ms);
 }
 function turnView(m,heldFocus){const{start,cross,route,r,name,toCross}=m;
  root.classList.add('w-turning');const seat=start.heading;turnMove.seat=seat;heading.style.left=seat.x+'px';heading.style.top=seat.y+'px';heading.style.width=seat.w+'px';heading.style.height=seat.h+'px';
  seatName(r);for(const e of[crossTitle,crossSubtitle,name,roadSubtitle]){e.hidden=false;e.style.position='absolute';e.style.left='0';e.style.top='0';e.style.margin='0';e.style.transformOrigin='0 0';}
  crossTitle.setAttribute('style',cross.titleStyle+';position:absolute;left:0;top:0;margin:0;transform-origin:0 0');crossTitle.style.width=cross.title.w+'px';
  crossSubtitle.setAttribute('style',cross.subtitleStyle+';position:absolute;left:0;top:0;margin:0;transform-origin:0 0');crossSubtitle.style.width=cross.subtitle.w+'px';
  name.textContent=C[r];name.style.fontSize=(route.title.h/1.04)+'px';name.style.width='max-content';
  roadSubtitle.textContent=W.word('count.'+(lists[r].length===1?'one':'other'),{n:lists[r].length});roadSubtitle.style.width=route.subtitle.w+'px';
  for(const e of[key,back,progress,step.el.querySelector('.wk-back'),step.el.querySelector('.wk-forward')]){e.hidden=false;}if(toCross&&heldFocus?.matches('.wk-back'))heldFocus.disabled=false;
 }
 function beginTurn(toCross,r,f=-1,originBack=true,dry=false,interrupted=null){
  if(!dry&&!planning&&!interrupted){if(toCross)W.address.cross();else W.address.road(r,f);}
  if(!dry&&!interrupted&&(motion||turnMove||pendingTurn||retargetRequest||restFades.size)){requestRetarget(toCross,r,f,originBack);return;}
  if(!dry&&!toCross&&view==='cross'&&!short&&!W.rm()){const plan=plans.get(planKey(false,r,f));if(plan?.prepared){playCard(plan,r,f);return;}}
  const heldFocus=document.activeElement;if(!toCross)turnOrigin=heldFocus?.matches('.w-card,.w-sign,.w-point,.w-compass,.wk-next')&&root.contains(heldFocus)?heldFocus:step.el.querySelector('.wk-next');
  if(turnMove){finishTurn();}
  const lifts=signs.map(e=>[e,e.style.translate,getComputedStyle(e).translate]);lifts.forEach(([e,old,current])=>e.style.translate=current);
  const from={...state},start=captureTurn(),sign=rect(signNames[r]),oldView=view;
  if(!planning&&!dry&&!phone&&!short&&oldView==='cross'&&from.t===0&&from.th%360===0&&from.ox===crossCentre.x&&from.oy===crossCentre.y&&crossMemo&&!crossMemo.endpoint)crossMemo.endpoint={end:start,alphas:readAlphas(true)};
  const preparedEnd=dry&&!planning&&!phone&&!short?(toCross?crossMemo?.endpoint:f<0?roadMemos.get(r):null):null;
  if(toCross){view='cross';focus=-1;root.dataset.view=view;root.dataset.road='';words();if(!planning||phone)recallCross();}
  else{road=r;view='road';focus=f;needleRoad=r;root.dataset.view=view;root.dataset.road=C[r];words();const saved=dry&&!planning&&!phone&&!short&&roadMemos.get(r);if(saved)recallRoad(saved);else dimensions();}
  const to=toCross?crossState():target(r,f);while(to.th-from.th>180)to.th-=360;while(to.th-from.th < -180)to.th+=360;
  state={...to};let endAlphas,end;if((preparedEnd?.alphas||preparedEnd?.endAlphas)&&(toCross||sameEndpoint(preparedEnd.template.to,to))){endAlphas=preparedEnd.alphas||preparedEnd.endAlphas;end={...(toCross?preparedEnd.end:preparedEnd.template.end)};}else{projecting=true;layout();projecting=false;endAlphas=dry&&!planning?readAlphas(true):!planning&&!toCross&&!phone&&!short?(roadMemos.get(r)?.endAlphas||readAlphas(true)):null;end=captureTurn();}const cross=toCross?end:start,route=toCross?start:end;
  if(toCross)end.back={...start.back};else start.back={...end.back};
  let signBase=null;if(dry&&toCross&&!short){const priorTranslate=signs[r].style.translate;signs[r].style.translate='0 0';signBase=rect(signNames[r]);signs[r].style.translate=priorTranslate;}
  const name=signNames[r];const restore=[heading,crossTitle,crossSubtitle,name,roadSubtitle,key,back,progress,step.el.querySelector('.wk-back'),step.el.querySelector('.wk-forward')].map(e=>[e,e.getAttribute('style')||'']);
  turnMove={q:0,firstFrameInterval:frameInterval,toCross,r,cross,route,start,end,from,to,signBase,returnTo:originBack?turnOrigin:step.el.querySelector('.wk-next'),sign:toCross?rect(signNames[r]):sign,name,restore,oldView,lifts,endAlphas};state=from;
  turnView(turnMove,heldFocus);
  turnMove.ms=900;
  if(!toCross&&f<0&&!phone&&!short&&!planning&&!dry)roadMemos.set(r,preparedCard(turnMove));
  if(dry)return turnMove;
  if(interrupted){turnMove.retarget=true;turnMove.alphas=interrupted.alphas;turnMove.currentName=interrupted.name;turnMove.currentTitle=interrupted.title;turnMove.ghosts=interrupted.ghosts;}
  const m=turnMove,planId=planKey(toCross,r,f,from,sign),cached=!interrupted&&plans.get(planId);
  if(!toCross)goOn();
  if(W.rm()||cached){const ms=W.rm()?900:cached.ms;m.ghostPlan=cached?.ghostPlan;m.cardSafety=cached?.cardSafety;m.ms=ms;root.dataset.turnMs=String(ms);move(to,ms);}
  else {pendingTurn={m,to,heldFocus,toCross,job:null};holdMotion();layout();afterHeldFrame(startPending);}
  if(toCross&&!W.rm()&&heldFocus?.isConnected)heldFocus.focus({preventScroll:true});
 }
 // The normalized curve has the carried derivative at its start and zero at its end.
 function poseShare(m,q,ms,angle=false){
  if(q<=0)return 0;if(q>=1)return 1;
  const speed=angle?m.angularSpeed:m.carrySpeed,distance=angle?Math.abs(m.to.th-m.from.th):Math.hypot(m.to.ox-m.from.ox,m.to.oy-m.from.oy);
  if(!speed||distance<.0001)return m.step?q:glide(q);
  const a=speed*ms/distance;
  return a<=3?a*q+(3-2*a)*q*q+(a-2)*q*q*q:1-Math.pow(1-q,a);
 }
 function turnAlpha(c,r){if(!turnMove)return r?1:0;const u=turnMove.toCross?1-turnMove.q:turnMove.q;return c&&r?1:c?clamp(1-u/.4,0,1):r?clamp((u-.6)/.4,0,1):0;}
 function namePath(m,u,pose=state){
  const S=m.sign,N=m.route.title;if(short)return{x:N.x,y:N.y,g:1};
  const table=innerWidth<720?[
   ['rise',.1,.7,.1,.7,'smooth'],['away',.1,.6,.35,.6,'cubic'],['across',.5,.8,.71,.8,'smooth'],['rise',.05,.45,.25,.45,'cubic']
  ]:[
   ['compass',.1,.6,.35,.6,'cubic'],['rise',.1,.7,.1,.7,'smooth'],['rise',.3,.9,.3,.9,'smooth'],['across',.025,.5,.25,.5,'smooth']
  ];
  const[type,a,b,ga,gb,curve]=table[m.r],E=x=>{x=clamp(x,0,1);return curve==='cubic'?(x<.5?4*x*x*x:1-Math.pow(2-2*x,3)/2):x*x*(3-2*x);},s=E((u-a)/(b-a)),g=E((u-ga)/(gb-ga));
  if(type==='compass')return{x:pose.ox+mix(S.x-m.cross.centre.x,N.x-m.route.centre.x,s),y:pose.oy+mix(S.y-m.cross.centre.y,N.y-m.route.centre.y,s),g};
  let C=type==='rise'?{x:S.x,y:N.y}:{x:N.x,y:S.y};
  if(innerWidth<720&&m.r===2)C={x:1.55*N.x-.55*S.x,y:1.1*S.y-.1*N.y};
  if(type==='away'){const dx=S.x+S.w/2-m.cross.centre.x,dy=S.y+S.h/2-m.cross.centre.y,d=Math.hypot(dx,dy)||1;C={x:S.x+crossDiam/2*dx/d,y:S.y+crossDiam/2*dy/d};}
  return{x:(1-s)*(1-s)*S.x+2*(1-s)*s*C.x+s*s*N.x,y:(1-s)*(1-s)*S.y+2*(1-s)*s*C.y+s*s*N.y,g};
 }
 function durationGeometry(m){const key=JSON.stringify([planEpoch,root.style.getPropertyValue('--card-font'),nodes.map(n=>[n.text.style.width,n.text.style.display])]);let base=durationGeometryCache.get(key);if(!base){base={heights:nodes.map(n=>rect(n.text).h),years:years.map(y=>{const b=rect(y.el);return{...y.metric,box:{w:b.w,h:b.h}};})};durationGeometryCache.set(key,base);}const active=nodes.filter(n=>m.cross.cards[n.id]||m.route.cards[n.id]||m.alphas?.get(n.el)?.[0]>.1);return{textHeights:active.map(n=>[n.id,base.heights[n.id]]),name:!short&&(!m.retargetName||m.chained)?durationName(m):{box:{x:0,y:0,w:0,h:0},ink:{x:0,y:0,w:0,h:0}},years:base.years};}
 function nonChainAlpha(m,el,q,ms,fallback){const pair=m.alphas?.get(el);if(!pair)return fallback;const [a,b]=pair,span=el===key||el===back||el===step.el.querySelector('.wk-back')||el===step.el.querySelector('.wk-forward')?250/ms:.4;if(b<.01)return a*(1-clamp(q/span,0,1));if(el===roadSubtitle||el.matches('.w-compass,.w-point,.w-road-line,.w-rhumb'))return mix(a,b,clamp((q-.6)/.4,0,1));return a<.01?b*clamp((q-(1-span))/span,0,1):mix(a,b,q);}
 function* turnDuration(m){
  m.ghostPlan=new Map();m.ghostPlan.conflicts=[];m.cardSafety=new Map();m.cardSafety.notes=[];
  const {roadSizes,crossSizes,crossPlan,firsts,gaps}=m.model;
  const active=nodes.filter(n=>m.cross.cards[n.id]||m.route.cards[n.id]||m.alphas?.get(n.el)?.[0]>.1),geometry=m.model.geometry=durationGeometry(m),textHeights=new Map(geometry.textHeights),nameBox=geometry.name.box,nameInk=geometry.name.ink,ym=geometry.years;
  yield;
  const cardFacts=m.chained?active.map(n=>({d:firsts[n.r]+gaps[n.r]*n.i,crossD:Math.hypot(crossPlan[n.id].px-crossCentre.x,crossPlan[n.id].py-crossCentre.y),textHeight:textHeights.get(n.id)})):null;
  const factById=new Map(active.map((n,i)=>[n.id,cardFacts?.[i]]));
  const alpha=(c,r,u)=>c&&r?1:c?clamp(1-u/.4,0,1):r?clamp((u-.6)/.4,0,1):0;
  const channels=new Map();if(m.chained){const actors=new Set([...active.flatMap(n=>[n.el,n.text]),...years.map(y=>y.el),...mores,...points,m.name,key,back,progress,...signs,crossTitle,crossSubtitle,roadSubtitle,...seaMarks.map(p=>p.el)]);for(const el of actors){const pair=m.alphas.get(el);if(pair)channels.set(el,{a:pair[0],b:pair[1],base:fadeBase(m,el,900),compassFamily:points.includes(el),parent:null,name:el===m.name&&!m.fadeRoadName&&!short,cap:m.toCross&&(el===crossTitle||el===crossSubtitle)&&pair[0]<=.05});}for(const[el,c]of channels)c.parent=channels.get(m.textParents.get(el))||null;}
  const channelOpacity=(c,q,ms,gate,parentAlpha)=>{if(!c)return 1;const{a,b}=c;if(q<=0)return a;if(c.compassFamily)return b<a?mix(a,b,clamp(q/.4,0,1)):mix(a,b,clamp((q-.6)/.4,0,1));let value;if(c.parent){const start=a*c.parent.a,end=b*c.parent.b,step=q*ms/(end<.01?192:250),want=end<.01?Math.max(0,start-step):start>.05?(start<end?Math.min(end,start+step):Math.max(end,start-step)):Math.min(end,start+Math.max(0,q-gate)*ms/250),alpha=parentAlpha===undefined?channelOpacity(c.parent,q,ms,gate):parentAlpha;value=alpha>0?clamp(want/alpha,0,1):q>=1?b:a;}else if(c.name){const span=.4;value=b<.01?a*(1-clamp(q/span,0,1)):a<.01?b*clamp((q-.6)/span,0,1):mix(a,b,q);}else{const step=q*ms/c.base;value=b<.01?Math.max(0,a-q*ms/192):a>.05?(a<b?Math.min(b,a+step):Math.max(b,a-step)):Math.min(b,a+Math.max(0,(q-gate)*ms)/c.base);}return c.cap?Math.min(value,Math.max(a,.04,clamp((q-.6)/.4,0,1))):value;};
  const gateRanges=new Map(),gridValues=new Map([[0,0],[1048576,.4]]);
  const gridValue=index=>{if(durationGridReady)return durationGrid[index];if(gridValues.has(index))return gridValues.get(index);let lo=0,hi=.4,li=0,ui=1048576;while(ui-li>1){const mid=(lo+hi)/2,mi=(li+ui)/2;if(index<=mi){hi=mid;ui=mi;}else{lo=mid;li=mi;}}gridValues.set(index,hi);return hi;};
  const modelGate=ms=>{if(m.step)return 0;if(m.fadeClocks.has(ms))return m.fadeClocks.get(ms).gate;let gate=0;for(const chain of m.leaving){const value=index=>chain.reduce((v,e)=>v*fadeOwn(m,e,gridValue(index),ms),1),ref=gateRanges.get(chain);let index=0,hi=0,valid=false;if(ref&&chain.every(e=>{const[a,b]=m.alphas.get(e);return b<=a;})){index=clamp(Math.ceil(ref.hi*ref.ms/ms/(.4/1048576)),1,1048576);let steps=0;while(index<1048576&&value(index)>.05&&steps++<4)index++;while(index>1&&value(index-1)<=.05&&steps++<4)index--;valid=steps<4&&value(index)<=.05&&(index===1||value(index-1)>.05);if(valid)hi=gridValue(index);}if(!valid){let lo=0,li=0,ui=1048576;hi=.4;for(let i=0;i<20;i++){const q=(lo+hi)/2,mi=(li+ui)/2,alpha=chain.reduce((v,e)=>v*fadeOwn(m,e,q,ms),1);if(alpha>.05){lo=q;li=mi;}else{hi=q;ui=mi;}}index=ui;}gateRanges.set(chain,{ms,hi,index});gate=Math.max(gate,hi);}if(m.labelStart!==m.labelEnd&&m.labelOpacity>.05)gate=Math.max(gate,(m.labelOpacity-.05)*192/ms);m.fadeClocks.set(ms,{gate});return gate;};
  // Reuse the first duration pass to inspect the complete corrected paths. A risky arrival
  // keeps a monotone from-rest envelope; clear arrivals keep their existing fade.
  const arrivalChecks=[],sampleRefs=new Map();let collectArrivals=!!m.chained,tagSamples=!!m.chained;
  if(m.chained){m.arrivalCaps=new Set();for(const n of active){const a=m.alphas.get(n.el)||[0,0],b=m.alphas.get(n.text)||[0,0];if(a[0]<=.05&&a[1]>.05)arrivalChecks.push({el:n.el,parts:[n.el,n.obj,n.text]});else if(a[0]*b[0]<=.05&&a[1]*b[1]>.05)arrivalChecks.push({el:n.text,parts:[n.text]});}for(const y of years){const a=m.alphas.get(y.el);if(a&&a[0]<=.05&&a[1]>.05)arrivalChecks.push({el:y.el,parts:[y.el]});}}
  let arrivalSlots=null,obstacleSlots=null,includeHiddenPaths=false;
  const inspectArrivals=b=>{if(!arrivalSlots){arrivalSlots=arrivalChecks.map(c=>({el:c.el,slots:c.parts.map(e=>sampleRefs.get(e)).filter(i=>i!==undefined)}));obstacleSlots=[m.name,crossTitle,crossSubtitle,roadSubtitle,...points].filter(e=>{const a=m.alphas.get(e);return a&&(a[0]>.1||a[1]>.1);}).map(e=>sampleRefs.get(e)).filter(i=>i!==undefined);}
   for(const c of arrivalSlots){if(m.arrivalCaps.has(c.el))continue;for(const i of c.slots){const x=b[i],y=b[i+1],w=b[i+2],h=b[i+3];if(w<=0||h<=0)continue;let risk=x<7||y<7||x+w>fw-7||y+h>fh-7;if(!risk)for(const j of obstacleSlots)if(b[j+2]>0&&b[j+3]>0&&x<b[j]+b[j+2]+1&&x+w>b[j]-1&&y<b[j+1]+b[j+3]+1&&y+h>b[j+1]-1){risk=true;break;}if(risk){m.arrivalCaps.add(c.el);break;}}}
  };
  const sample=(q,ms=900,gate=0)=>{const e=poseShare(m,q,ms),angle=poseShare(m,q,ms,true),pose={};for(const k of Object.keys(m.from))pose[k]=mix(m.from[k],m.to[k],k==='th'?angle:k==='ox'||k==='oy'?e:m.step?q:glide(q));const {ox,oy,th,t}=pose,a=rad(th),cs=Math.cos(a),sn=Math.sin(a),dxs=[sn,cs,-sn,-cs],dys=[-cs,sn,cs,-sn],u=m.toCross?1-q:q,out=sampleBuffers?sampleBuffers[sampleBuffer++%5]:[];let outIndex=0;
   const correction=m.retarget?1-retargetShare(m,q):0,add=(x,y,w,h,o,el)=>{if(tagSamples&&el)sampleRefs.set(el,outIndex);const c=m.retarget&&m.correctionOffsets?.get(el),safety=el&&m.cardSafety?.get(el._windNode),offset=safety?.path?pathOffset(safety.path,q*ms):{x:0,y:0};x+=offset.x;y+=offset.y;if(safety){o=Math.min(o,safetyCap(safety,q*ms));if(safety.textClear!==undefined&&el===nodes[el._windNode].text)o=Math.min(o,.095+Math.max(0,q*ms-safety.textClear)/192);}if(sampleBuffers){const px=x+(c?c.dx*correction:0),py=y+(c?c.dy*correction:0);out[outIndex++]=px;out[outIndex++]=py;out[outIndex++]=w;out[outIndex++]=h;out[outIndex++]=o;out[outIndex++]=+(o>.1&&w+h>0&&px<fw&&px+w>0&&py<fh&&py+h>0);}else{out.push(x+(c?c.dx*correction:0),y+(c?c.dy*correction:0),w,h,o);outIndex+=5;}},opacity=(el,parentAlpha)=>channelOpacity(channels.get(el),q,ms,gate,parentAlpha),diam=mix(crossDiam,roadDiam,t);
   for(const n of active){const cardAlpha=m.chained?opacity(n.el):alpha(m.cross.cards[n.id],m.route.cards[n.id],u);if(!cardAlpha&&!collectArrivals&&!includeHiddenPaths){if(sampleBuffers)for(let j=0;j<18;j++)out[outIndex++]=0;else out.push(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);continue;}const fact=cardFacts?factById.get(n.id):null,c=crossPlan[n.id],rz=roadSizes[n.id],cz=crossSizes[n.id],w=mix(cz.w,rz.w,t),h=mix(cz.h,rz.h,t),tw=mix(cz.w,rz.tw,t),ht=rz.htext*t,dx=dxs[n.r],dy=dys[n.r],d=fact?fact.d:firsts[n.r]+gaps[n.r]*n.i,crossD=fact?fact.crossD:Math.hypot(c.px-crossCentre.x,c.py-crossCentre.y),dist=mix(crossD,d,t),px=ox+dist*dx,py=oy+dist*dy,side=n.i%2?-1:1;let rx,ry,tx,ty;
    if(phone){rx=side>0?px+18:px-18-Math.max(w,tw);ry=py-h/2;tx=rx;ty=ry+h+8;}else{rx=px-w/2;ry=side>0?py+26:py-26-h;tx=rx;ty=side>0?ry+h+8:ry-8-ht;}if(short){rx=px-w/2;ry=py-15-h;tx=rx;ty=ry;}
    const cx=ox+(c.x-crossCentre.x)*cs-(c.y-crossCentre.y)*sn,cy=oy+(c.x-crossCentre.x)*sn+(c.y-crossCentre.y)*cs,x=mix(cx,rx,t),y=mix(cy,Math.min(ry,ty),t),objY=mix(0,ry-Math.min(ry,ty),t),textY=short?0:phone||side>0?objY+h+8:objY-8-rz.htext,o=cardAlpha;
    add(x,y,Math.max(w,tw),t<.01?h:Math.max(h+objY,textY+ht),o,n.el);add(x,y+objY,w,h,o,n.obj);add(x,y+textY,rz.tw,(fact?fact.textHeight:textHeights.get(n.id)),m.chained?o*opacity(n.text,o):m.retarget?o*nonChainAlpha(m,n.text,q,ms,1):short?0:o*(m.cross.cards[n.id]?alpha(false,m.route.cards[n.id],u):m.route.cards[n.id]?1:0),n.text);
   }
   for(let i=0;i<years.length;i++){const yearAlpha=m.chained?opacity(years[i].el):alpha(false,m.route.years[i],u);if(!yearAlpha&&!collectArrivals&&!includeHiddenPaths){if(sampleBuffers)for(let j=0;j<6;j++)out[outIndex++]=0;else out.push(0,0,0,0,0);continue;}const y=years[i],z=ym[i],d=firsts[y.r]+gaps[y.r]*y.i,px=ox+dxs[y.r]*d,py=oy+dys[y.r]*d,vertical=Math.abs(dys[y.r])>.5;add((vertical?px-z.w/2:px-21.5-z.w)-z.dx,(vertical?py-21.5-z.h:py-z.h/2)-z.dy,z.box.w,z.box.h,yearAlpha,y.el);}
   m.cross.mores.forEach((z,i)=>{const dx=z.x-crossCentre.x,dy=z.y-crossCentre.y;add(ox+dx*cs-dy*sn,oy+dx*sn+dy*cs,z.w,z.h,m.chained?opacity(mores[i]):alpha(z.visible,false,u),mores[i]);});
   const words=compassWords(ox,oy,diam,th),wordInk=words.map((b,r)=>{const z=pointMeasure(r);return{x:b.x+z.ix,y:b.y+z.iy,w:z.iw,h:z.ih};}),cv=alpha(m.cross.compass>.5,m.route.compass>.5,u);
   words.forEach((b,r)=>{const ib=wordInk[r],a=rad(angles[r]+th),width=Math.max(44,ib.w+.5),height=44;let x=ib.x-(width-ib.w)/2+Math.cos(a)*((ib.w-width)/2+.25),y=ib.y-(height-ib.h)/2+Math.sin(a)*((ib.h-height)/2+.25);if(!short){const clear=clamp(1-t*2,0,1);if(r===1)y=mix(y,Math.max(y,crossSigns[1].y+crossSigns[1].h+.5),clear);if(r===3)y=mix(y,Math.min(y,crossSigns[3].y-height-.5),clear);}add(x,y,width,height,m.chained?opacity(points[r]):cv,points[r]);add(b.x,b.y,b.w,b.h,m.chained?opacity(points[r]):cv,points[r]);});
   if(m.retargetName){const a=m.retargetName.start,b=m.retargetName.end,s=retargetShare(m,q);const x=mix(a.x,b.x,s),y=mix(a.y,b.y,s),kx=mix(a.w,b.w,s)/Math.max(1,m.route.title.w),ky=mix(a.h,b.h,s)/Math.max(1,m.route.title.h),o=m.chained?opacity(m.name):m.retarget?nonChainAlpha(m,m.name,q,ms,1):1;add(x,y,m.chained?nameBox.w*kx:mix(a.w,b.w,s),m.chained?nameBox.h*ky:mix(a.h,b.h,s),o,m.name);if(m.chained)add(x+nameInk.x*kx,y+nameInk.y*ky,nameInk.w*kx,nameInk.h*ky,o);}else if(!short){const p=namePath(m,u,pose),sx=m.sign.w/Math.max(1,m.route.title.w),sy=m.sign.h/Math.max(1,m.route.title.h),kx=mix(sx,1,p.g),ky=mix(sy,1,p.g);add(p.x,p.y,nameBox.w*kx,nameBox.h*ky,1,m.name);add(p.x+(nameInk.x-nameBox.x)*kx,p.y+(nameInk.y-nameBox.y)*ky,nameInk.w*kx,nameInk.h*ky,1);}
   const ui=ease(q);for(const k of ['key','back','progress']){const a=m.start[k],b=m.end[k];add(mix(a.x,b.x,ui),mix(a.y,b.y,ui),a.w,a.h,m.chained?opacity({key,back,progress}[k]):k==='key'&&!short&&!keyless?1:k==='progress'?clamp((u-.6)/.4,0,1):k==='back'?1:0,({key,back,progress}[k]));}
   if(m.chained){signs.forEach((el,i)=>{const b=crossSigns[i];add(b.x,b.y,b.w,b.h,opacity(el),el);});const fade=1-((x)=>x*x*(3-2*x))(clamp(u/.3,0,1));add(m.cross.title.x,m.cross.title.y-24*(1-fade),m.cross.title.w,m.cross.title.h,opacity(crossTitle),crossTitle);add(m.cross.subtitle.x,m.cross.subtitle.y-24*(1-fade),m.cross.subtitle.w,m.cross.subtitle.h,opacity(crossSubtitle),crossSubtitle);add(m.route.subtitle.x,m.route.subtitle.y,m.route.subtitle.w,m.route.subtitle.h,opacity(roadSubtitle),roadSubtitle);seaMarks.forEach(p=>{add(ox+p.x*cs-p.y*sn-4,oy+p.x*sn+p.y*cs-4,8,8,opacity(p.el),p.el);});}
   if(sampleBuffers)out.length=outIndex;if(collectArrivals){inspectArrivals(out);tagSamples=false;}return out;
  };
  const touches=(a,i)=>a[i+2]+a[i+3]>0&&a[i]<fw&&a[i]+a[i+2]>0&&a[i+1]<fh&&a[i+1]+a[i+3]>0;
  const sampleBuffers=m.chained?[[],[],[],[],[]]:null;let sampleBuffer=0;
  const maxima=new Map();function* peak(ms){if(maxima.has(ms))return maxima.get(ms);const frames=[],gate=m.chained?modelGate(ms):0;let worst=0;const visit=b=>{for(const skip of [2,4]){if(frames.length<skip)continue;const a=frames[frames.length-skip];for(let i=0;i<a.length;i+=m.chained?6:5)if(m.chained?a[i+5]&&b[i+5]:a[i+4]>.1&&b[i+4]>.1&&touches(a,i)&&touches(b,i)){const dx=b[i]+b[i+2]/2-a[i]-a[i+2]/2,dy=b[i+1]+b[i+3]/2-a[i+1]-a[i+3]/2;worst=Math.max(worst,dx*dx+dy*dy);}}frames.push(b);if(frames.length>4)frames.shift();};for(let time=0;time<ms;time+=8){visit(sample(time/ms,ms,gate));if(time%64===0)yield;}visit(sample(1,ms,gate));const value=Math.sqrt(worst);collectArrivals=false;maxima.set(ms,value);return value;}
  let rawPathMS=null;const rawPaths=new Map();
  const rawPath=(time,ms)=>{if(rawPathMS!==ms){rawPaths.clear();rawPathMS=ms;}if(!rawPaths.has(time)){const savedSafety=m.cardSafety,hidden=includeHiddenPaths,tag=tagSamples;m.cardSafety=new Map();includeHiddenPaths=true;tagSamples=true;const data=sample(time/ms,ms,m.chained?modelGate(ms):0).slice();m.cardSafety=savedSafety;includeHiddenPaths=hidden;tagSamples=tag;rawPaths.set(time,data);}return rawPaths.get(time);};
  const readPath=(data,el,time,corrected)=>{const i=sampleRefs.get(el);if(i===undefined)return null;const value={x:data[i],y:data[i+1],w:data[i+2],h:data[i+3],o:data[i+4]},s=corrected&&m.cardSafety?.get(el._windNode);if(s){if(s.path){const d=pathOffset(s.path,time);value.x+=d.x;value.y+=d.y;}value.o=Math.min(value.o,safetyCap(s,time));}return value;};
  function* ghostPaths(ms){
   const arrivals=active.filter(n=>m.chained?(m.alphas.get(n.el)?.[0]||0)<=.05&&(m.alphas.get(n.el)?.[1]||0)>.05:!m.start.cards[n.id]&&m.end.cards[n.id]);
   if(!arrivals.length)return;
   includeHiddenPaths=true;tagSamples=true;
   const rows=[],clear=new Map(arrivals.map(n=>[n.id,0])),pastGhosts=[...(m.ghosts||[]).map(g=>({box:rect(g.el),alpha:g.opacity})),...(m.subtitleGhosts||[]).map(el=>({box:rect(el),alpha:m.alphas.get(el)?.[0]||0}))];
   const overlap=(a,b)=>a.x<b.x+b.w+.5&&a.x+a.w>b.x-.5&&a.y<b.y+b.h+.5&&a.y+a.h>b.y-.5;
   for(let time=0;time<=ms;time+=8){const q=Math.min(1,time/ms),data=rawPath(time,ms),read=el=>readPath(data,el,time,true),obstacles=[];
    for(const el of [m.name,...points,...(m.chained?[crossTitle,crossSubtitle,roadSubtitle]:[])]){const b=read(el);if(b&&b.o>.1&&b.w&&b.h)obstacles.push(b);}
    if(!m.chained){const u=m.toCross?1-q:q,z=clamp(u/.3,0,1),fade=1-z*z*(3-2*z),reveal=clamp((u-.6)/.4,0,1);if(fade>.1){obstacles.push({...m.cross.title,y:m.cross.title.y-24*(1-fade)});if(!short&&m.cross.subtitle.h)obstacles.push({...m.cross.subtitle,y:m.cross.subtitle.y-24*(1-fade)});}if(!short&&reveal>.1)obstacles.push(m.route.subtitle);}
    for(const g of pastGhosts)if(g.alpha-time/192>.1)obstacles.push(g.box);
    const objects=new Map();for(const n of arrivals){const b=read(n.obj);objects.set(n.id,b);if(b&&(b.x<7||b.y<7||b.x+b.w>fw-7||b.y+b.h>fh-7||obstacles.some(o=>overlap(b,o))))clear.set(n.id,time+8);}
    rows.push({time,objects,obstacles,cards:new Map(active.map(n=>[n.id,read(n.el)?.o||0]))});tagSamples=false;if(time%64===0)yield;
   }
   const ordered=[...arrivals].sort((a,b)=>clear.get(a.id)-clear.get(b.id)||a.id-b.id);
   const schedule=priority=>{m.ghostPlan.clear();m.ghostPlan.conflicts=[];const planned=[];for(const n of priority){let after=n===hint?0:clear.get(n.id);for(const prior of planned)for(const row of rows){if(row.time<prior.clear)continue;const a=row.objects.get(n.id),b=row.objects.get(prior.id);if(a&&b&&overlap(a,b))after=Math.max(after,row.time+8);}const entry={id:n.id,base:clear.get(n.id),clear:after,hint:n===hint,conflict:after+192>ms};m.ghostPlan.set(n.id,entry);planned.push(entry);if(entry.conflict)m.ghostPlan.conflicts.push({part:n.p.id,clear:after,ms});}};
   const countEmpty=(planned,limit=null)=>{if(limit!==null)delete m.ghostPlan.firstExcess;let run=m.startEmpty||0,worst=run;for(const row of rows){if(!row.time||row.time%16)continue;let shown=false;for(const [id,alpha] of row.cards){const g=planned?m.ghostPlan.get(id):null,v=g?Math.min(alpha,Math.max(0,row.time-g.clear)/192):alpha;if(v>.05){shown=true;break;}}run=shown?0:run+1;worst=Math.max(worst,run);if(limit!==null&&run>limit&&m.ghostPlan.firstExcess===undefined)m.ghostPlan.firstExcess=row.time;}return worst;};
   const single=countEmpty(false);
   const bound=m.step?0:single;let hint=null;schedule(ordered);
   const strict=countEmpty(true,bound);m.ghostPlan.bounds={single,bound,strict,start:m.startEmpty||0};m.ghostPlan.exceptions=[];
   if(strict>bound){
    const row=rows.find(row=>row.time>=(m.ghostPlan.firstExcess||0))||rows.at(-1);
    const area=(a,b)=>Math.max(0,Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x))*Math.max(0,Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));
    const score=n=>{const b=row.objects.get(n.id);if(!b)return Infinity;const inner={x:7,y:7,w:fw-14,h:fh-14},outside=b.w*b.h-area(b,inner);return outside+row.obstacles.reduce((v,o)=>v+area(b,o),0);};
    hint=[...ordered].sort((a,b)=>score(a)-score(b)||clear.get(a.id)-clear.get(b.id)||a.id-b.id)[0];
    schedule([hint,...ordered.filter(n=>n!==hint)]);m.ghostPlan.selection={time:row.time,hint:hint.id,candidates:ordered.map(n=>({id:n.id,overlap:score(n)}))};
    m.ghostPlan.exceptions=[{part:hint.p.id,from:0,to:clear.get(hint.id),bound,strict}];
   }
   includeHiddenPaths=false;tagSamples=false;
  }
  function* safetyPaths(ms){
   includeHiddenPaths=true;tagSamples=true;
   const frames=[],pill=rect(step.el.querySelector('.wk-next')),bounds=n=>m.chained?(m.alphas.get(n.el)||[0,0]):[+m.start.cards[n.id],+m.end.cards[n.id]],overlap=(a,b)=>a.x<b.x+b.w+4&&a.x+a.w>b.x-4&&a.y<b.y+b.h+4&&a.y+a.h>b.y-4;
   for(let cursor=0;cursor<=Math.ceil(ms/8)*8;cursor+=8){const time=Math.min(ms,cursor),q=time/ms,data=rawPath(time,ms),read=el=>readPath(data,el,time,false),u=m.toCross?1-q:q,backAlpha=m.chained?(read(back)?.o||0):clamp(u*ms/250,0,1),controls=[{...pill,o:1,name:'pill'},{...(m.start.round.w?m.start.round:m.end.round),o:backAlpha,name:'round'},{...(m.start.onward?.w?m.start.onward:m.end.onward||{x:0,y:0,w:0,h:0}),o:backAlpha,name:'onward'},{...read(back),o:backAlpha,name:'back'},{...read(key),o:short||keyless?0:(read(key)?.o||0),name:'key'}],parts=new Map();if(backAlpha>.1){const bar=[controls[0],controls[1],...(controls[2].w?[controls[2]]:[])],x=Math.min(...bar.map(b=>b.x)),y=Math.min(...bar.map(b=>b.y));controls[0]={x,y,w:Math.max(...bar.map(b=>b.x+b.w))-x,h:Math.max(...bar.map(b=>b.y+b.h))-y,o:1,name:'stepper'};controls[1].o=0;controls[2].o=0;}
    for(const n of active){const year=years.find(y=>y.r===n.r&&y.i===n.i);parts.set(n.id,[read(n.obj),read(n.text),...(year?[read(year.el)]:[])].filter(b=>b&&b.w&&b.h));}
    frames.push({time,controls,parts});tagSamples=false;if(cursor%64===0)yield;
   }
   const union=parts=>{const shown=parts.filter(p=>p.o>.01),bs=shown.length?shown:parts.slice(0,1);if(!bs.length)return{x:0,y:0,w:0,h:0};const x=Math.min(...bs.map(b=>b.x)),y=Math.min(...bs.map(b=>b.y));return{x,y,w:Math.max(...bs.map(b=>b.x+b.w))-x,h:Math.max(...bs.map(b=>b.y+b.h))-y};};
   for(const n of active){const [a,b]=bounds(n),staying=a>.05||b>.05,arriving=a<=.05&&b>.05,risks=[],reasons=new Set();
    for(const f of frames){const parts=f.parts.get(n.id)||[];if(staying&&parts.some(p=>p.o>.1&&(p.x<7||p.y<7||p.x+p.w>fw-7||p.y+p.h>fh-7))){risks.push(f.time);reasons.add('inner line');}for(const control of f.controls)if(control.o>.1&&parts.some(p=>p.o>.1&&overlap(p,control))){risks.push(f.time);reasons.add(control.name);}}
    if(!risks.length)continue;risks.sort((x,y)=>x-y);const runs=[];for(const time of [...new Set(risks)]){const last=runs.at(-1);if(last&&time-last[1]<=16)last[1]=Math.min(ms,time+8);else runs.push([Math.max(0,time-8),Math.min(ms,time+8)]);}
    const first=runs[0][0],last=runs.at(-1)[1],early=a>.095+first/192+.001,late=b>.095+(ms-last)/192+.001,blink=a>.05&&a<.3&&b<.3&&last-first<48,s={arriving,leaving:b<=.05,runs,clear:last};
    if(early||late||blink){
     const firstParts=frames[0].parts.get(n.id)||[],brightAt=firstParts.map((_,j)=>Math.max(0,(frames.find(f=>(f.parts.get(n.id)?.[j]?.o||0)>.1)?.time??Infinity)-8));
     const plannedBounds=f=>{const parts=f.parts.get(n.id)||[],base=parts[0];if(!base)return union(parts);const boxes=[base];for(let j=1;j<parts.length;j++){const p=parts[j],weight=clamp((f.time-brightAt[j]+192)/192,0,1);if(!weight)continue;boxes.push({x:mix(base.x,p.x,weight),y:mix(base.y,p.y,weight),w:mix(base.w,p.w,weight),h:mix(base.h,p.h,weight),o:1});}return union(boxes);};
     const shifted=frames.map(f=>{const box=plannedBounds(f);let x=0,y=0;if(staying){x=clamp(box.x,7,fw-7-box.w)-box.x;y=clamp(box.y,7,fh-7-box.h)-box.y;}return{f,box,x,y};});
     const direction=(box,c,dir)=>dir===0?Math.min(0,c.x-4-box.x-box.w):dir===1?Math.max(0,c.x+c.w+4-box.x):dir===2?Math.min(0,c.y-4-box.y-box.h):Math.max(0,c.y+c.h+4-box.y);
     const directions=[];for(let ci=0;ci<4;ci++){let best=null;for(let dir=0;dir<4;dir++){let cost=0,valid=true;for(let j=0;j<shifted.length;j++){const z=shifted[j],c=z.f.controls[ci],box={...z.box,x:z.box.x+z.x,y:z.box.y+z.y},delta=direction(box,c,dir),x=box.x+(dir<2?delta:0),y=box.y+(dir>=2?delta:0);if((j===0&&a>.1||j===shifted.length-1&&b>.1)&&Math.abs(delta)>.1)valid=false;if(c.o<=.1)continue;if(staying&&(x<6.99||y<6.99||x+box.w>fw-6.99||y+box.h>fh-6.99))valid=false;cost=Math.max(cost,Math.abs(delta));}if(valid&&(!best||cost<best.cost))best={dir,cost};}directions.push(best?.dir??2);}
     for(const z of shifted){for(let pass=0;pass<2;pass++){for(let ci=0;ci<4;ci++){const c=z.f.controls[ci];if(c.o<=.1)continue;const box={...z.box,x:z.box.x+z.x,y:z.box.y+z.y};const dir=directions[ci],delta=direction(box,c,dir);if(dir<2)z.x+=delta;else z.y+=delta;}if(staying){z.x+=clamp(z.box.x+z.x,7,fw-7-z.box.w)-(z.box.x+z.x);z.y+=clamp(z.box.y+z.y,7,fh-7-z.box.h)-(z.box.y+z.y);}}}
     s.path=shifted.map(z=>[z.f.time,z.x,z.y]);s.path[0]=[0,0,0];s.path[s.path.length-1]=[ms,0,0];
     if(!arriving){const extra=[];for(const z of shifted)if(Math.hypot(z.x,z.y)>.1){const run=extra.at(-1);if(run&&z.f.time-run[1]<=16)run[1]=z.f.time;else extra.push([z.f.time,z.f.time]);}const down=Math.max(0,(a-.095)*192),up=ms-Math.max(0,(b-.095)*192);s.runs=[...s.runs,...extra].map(([x,y])=>[Math.max(x,down),Math.min(y,up)]).filter(([x,y])=>x<=y);
      const near=[],bright=shifted.map(z=>safetyCap(s,z.f.time)>.1);let distance=Infinity;for(let j=0;j<shifted.length;j++){distance=bright[j]?0:distance+(j?shifted[j].f.time-shifted[j-1].f.time:0);near[j]=distance;}distance=Infinity;for(let j=shifted.length-1;j>=0;j--){distance=bright[j]?0:distance+(j<shifted.length-1?shifted[j+1].f.time-shifted[j].f.time:0);const weight=clamp(1-Math.max(0,Math.min(distance,near[j])-16)/80,0,1);s.path[j][1]*=weight;s.path[j][2]*=weight;}
     }
     m.cardSafety.notes.push({part:n.p.id,road:C[m.r],ms,from:first,to:last,reasons:[...reasons],early,late,blink});
    }
    const ta=m.alphas?.get(n.text),pa=m.alphas?.get(n.el),textStart=ta?ta[0]*(pa?.[0]??1):m.toCross?1:0,textEnd=ta?ta[1]*(pa?.[1]??1):m.toCross?0:+m.route.cards[n.id];
    if(!s.arriving&&textStart<=.05&&textEnd>.05&&s.runs.length)s.textClear=Math.max(...s.runs.map(run=>run[1]));
    m.cardSafety.set(n.id,s);yield;
   }
   includeHiddenPaths=false;tagSamples=false;
  }
  const minimum=m.step?450:900,first=yield* peak(minimum);let chosen=minimum;
  if(first>114){let hi=Math.max(Math.ceil(minimum/16),Math.ceil(minimum*first/114/16)),value=yield* peak(hi*16);while(value>114){hi=Math.max(hi+1,Math.ceil(hi*value/114));value=yield* peak(hi*16);}while(hi>Math.ceil(minimum/16)&&(yield* peak((hi-1)*16))<=114)hi--;chosen=hi*16;}
  yield* ghostPaths(chosen);yield* safetyPaths(chosen);
  // The second pass sees the corrected paths when it chooses each ghost's clock.
  m.ghostPlan.clear();m.ghostPlan.conflicts=[];yield* ghostPaths(chosen);
  // Visibility may finish after the pose; only the motion budget chooses its duration.
  maxima.clear();let corrected=yield* peak(chosen);m.cardSafety.checked=corrected;
  for(let pass=0;m.chained&&corrected>114&&pass<3;pass++){chosen=Math.ceil(chosen*corrected/114/16)*16;m.ghostPlan.clear();m.ghostPlan.conflicts=[];m.cardSafety.clear();m.cardSafety.notes=[];yield* ghostPaths(chosen);yield* safetyPaths(chosen);m.ghostPlan.clear();m.ghostPlan.conflicts=[];yield* ghostPaths(chosen);maxima.clear();corrected=yield* peak(chosen);m.cardSafety.checked=corrected;}
  return chosen;

 }
 function turnHeading(){if(!turnMove)return;const m=turnMove,u=m.toCross?1-m.q:m.q,c=m.cross,r=m.route,fade=1-((x)=>x*x*(3-2*x))(clamp(u/.3,0,1)),reveal=clamp((u-.6)/.4,0,1),travel=glide(u),nr=r.title,sg=m.sign,name=m.name;
  at(crossTitle,c.title.x-m.seat.x,c.title.y-m.seat.y-24*(1-fade));setVisible(crossTitle,fade);at(crossSubtitle,c.subtitle.x-m.seat.x,c.subtitle.y-m.seat.y-24*(1-fade));setVisible(crossSubtitle,short?0:fade);crossSubtitle.hidden=short||c.subtitle.h===0;
  const path=namePath(m,u),sx=sg.w/Math.max(1,nr.w),sy=sg.h/Math.max(1,nr.h);name.style.transform=`translate(${path.x-m.seat.x}px,${path.y-m.seat.y}px) scale(${mix(sx,1,path.g)},${mix(sy,1,path.g)})`;setVisible(name,short?reveal:1);at(roadSubtitle,r.subtitle.x-m.seat.x,r.subtitle.y-m.seat.y);setVisible(roadSubtitle,short?0:reveal);
  // A raised Back pill is placed by its class; during a turn it travels on its captured boxes instead, so the class comes off until the turn ends.
  back.classList.remove('w-back-raised');
  for(const[e,a,b]of[[key,m.start.key,m.end.key],[back,m.start.back,m.end.back],[progress,m.start.progress,m.end.progress]]){e.style.left='0';e.style.top='0';e.style.right='auto';e.style.bottom='auto';at(e,mix(a.x,b.x,ease(m.q)),mix(a.y,b.y,ease(m.q)));}
  setVisible(key,short||keyless?0:1);const controls=clamp(u*m.ms/250,0,1);setVisible(back,controls,true);setVisible(step.el.querySelector('.wk-back'),controls,true);setVisible(step.el.querySelector('.wk-forward'),controls,true);setVisible(progress,reveal);
 }
 function choose(r,f=-1){if(pieceReturning)pieceReturnStarted=true;W.address.road(r,f);if(tooLow){view='road';road=r;focus=f;root.dataset.view=view;root.dataset.road=C[r];root.dataset.focus=String(f);return;}if(turnMove||pendingTurn||retargetRequest){beginTurn(false,r,f);return;}if(view==='cross'){beginTurn(false,r,f);return;}if(r!==road){if(W.rm())beginTurn(false,r,f);else requestRetarget(false,r,f,true);return;}road=r;view='road';focus=f;needleRoad=r;root.dataset.view=view;root.dataset.road=C[r];words();dimensions();goOn();move(target(r,f),900);}
 function cross(originBack=true){if(pieceReturning)pieceReturnStarted=true;if(tooLow){W.address.cross();view='cross';focus=-1;root.dataset.view=view;root.dataset.road='';root.dataset.focus='-1';pieceReturning=false;root.dataset.moving='false';W.address.settled();settleMotion();return;}if(retargetRequest){requestRetarget(true,retargetRequest.r,-1,originBack);return;}if(view==='cross'&&!turnMove)return;beginTurn(true,road,-1,originBack);}
 // The crossroads pill names pillRoad, which follows the needle only when that can't change the words under someone about to press:
 // a keyboard focus or a touch moves both at once; a mouse or pen turns the needle at once and the words once it has rested
 // PILL_REST ms, so crossing the compass on the way down to the pill leaves them as they were; and while the pill is pointed at or
 // has keyboard focus they hold. A press of the pill goes where its words say; the compass itself still goes where the needle points.
 function aim(r,sweep=false){if(turnMove||pendingTurn||retargetRequest||view!=='cross')return;const follow=!sweep&&!pillHeld();if(needleRoad===r&&(!follow||pillRoad===r))return;if(needleRoad!==r){needleRoad=r;needle.style.transform='rotate('+(angles[r]+90)+'deg)';}if(follow)pillRoad=r;words();}
 function steer(r,e){const sweep=e.pointerType!=='touch';aim(r,sweep);if(sweep)restPill();}
 // Checked live, so a pill hidden or disabled under the pointer or the focus doesn't keep holding.
 function pillHeld(){return pillHover&&pill.matches(':hover')||pillFocus&&document.activeElement===pill;}
 function restPill(){clearTimeout(pillRest);pillRest=setTimeout(settlePill,PILL_REST);}
 function settlePill(){pillRest=0;if(dead||pillHeld()||pillRoad===needleRoad||turnMove||pendingTurn||retargetRequest||view!=='cross')return;pillRoad=needleRoad;words();}
 function advance(n){if(retargetRequest){const d=retargetRequest;if(d.toCross)return;const f=clamp(d.f+n,-1,lists[d.r].length-1);beginTurn(false,d.r,f,false);return;}if(view!=='road')return;if(n>0&&focus===lists[road].length-1||n<0&&focus===-1){cross(false);return;}if(turnMove||pendingTurn){beginTurn(false,road,clamp(focus+n,-1,lists[road].length-1),false);return;}if(motion&&!W.rm()){const nextFocus=clamp(focus+n,-1,lists[road].length-1);W.address.walk(road,nextFocus);requestRetarget(false,road,nextFocus,false);return;}focus=clamp(focus+n,-1,lists[road].length-1);W.address.walk(road,focus);words();move(target(road,focus));}
 function roadList(r){return lists[r].map(p=>({job:p.job.id,part:p.id}));}
 function jumpTo(item,instant=false){if(pieceReturning)pieceReturnStarted=true;if(tooLow){const p=W.part(item.part);road=C.indexOf(p.craft);focus=lists[road].indexOf(p);view='road';root.dataset.view=view;root.dataset.road=C[road];root.dataset.focus=String(focus);return roadList(road);}const n=nodes.find(n=>n.p.id===item.part);if(!n)return;finishTurn();road=n.r;focus=n.i;view='road';root.dataset.view=view;root.dataset.road=C[road];words();dimensions();const to=target(road,focus);if(instant){cancelAnimationFrame(raf);motion=null;roadFade=null;state={...to};layout();}else move(to);return roadList(road);}
 function openPiece(r,i,instant=false){focus=i;instant=instant||tooLow;words();if(!instant)move(target(r,i));const item=nodes.find(n=>n.r===r&&n.i===i);W.open(item.p.job.id,{from:instant?undefined:item.obj,instant,part:item.p.id,list:roadList(r),roads:true,onReturnStart:()=>{(tooLow?header.querySelector('button'):step.el.querySelector('.wk-next')).focus({preventScroll:true});},end:{label:W.word('crossroads'),arrow:phone?'up':'left',onEnd:()=>{pieceReturning=false;if(!pieceReturnStarted)cross(false);else{layout();settleMotion();queuePlans();}pieceReturnStarted=false;}},onJump:item=>jumpTo(item,true),onClose:()=>{const n=returningTile||nodes.find(n=>n.r===road&&n.i===focus);returningTile=null;(pieceReturning?step.el.querySelector('.wk-next'):n?.shown?n.el:view==='road'?step.el.querySelector('.wk-forward'):step.el.querySelector('.wk-next')).focus({preventScroll:true});if(n)n.el.disabled=false;},tileFor:item=>{const n=nodes.find(n=>n.p.id===item.part);return !tooLow&&n?.shown?n.obj:undefined;},onStep:item=>jumpTo(item)});}
 function pointMeasure(r){if(pointMeasures.has(r))return pointMeasures.get(r);const span=points[r].firstElementChild,w=span.offsetWidth,h=span.offsetHeight,i=ink(span),e=rect(span),m={w,h,ix:i.x-e.x,iy:i.y-e.y,iw:i.w,ih:i.h};pointMeasures.set(r,m);return m;}
 function compassWords(cx,cy,diam,th){return C.map((c,r)=>{const a=rad(angles[r]+th),dx=Math.cos(a),dy=Math.sin(a),{w,h}=pointMeasure(r),ex=diam/2+16+(Math.abs(dx)*w+Math.abs(dy)*h)/2;return{x:cx+dx*ex-w/2,y:cy+dy*ex-h/2+(dy>.9?1:0),w,h};});}
 function compassInk(cx,cy,diam,th){return compassWords(cx,cy,diam,th).map((b,r)=>{const m=pointMeasure(r);return{x:b.x+m.ix,y:b.y+m.iy,w:m.iw,h:m.ih};});}
 function fitPhoneTitle(){if(!phone)return;root.dataset.titleSingle='false';title.style.whiteSpace='';subtitle.hidden=false;title.replaceChildren(W.el('span','w-title-line',W.data.words.titleLines[0]),document.createTextNode(' '),W.el('span','w-title-line',W.data.words.titleLines[1]));subtitle.style.marginTop='5px';const available=fw/2-8.5-parseFloat(heading.style.left);let size=30,fit=false;for(;size>=22;size--){title.style.fontSize=size+'px';const words=[...title.querySelectorAll('.w-title-line')].map(ink),b=rect(heading);if(words.every(w=>w.w<=available+.01)&&Math.max(b.y+b.h,ink(heading).y+ink(heading).h)<=crossSigns[0].ink.y-12.75&&!morePlan.some(m=>hit(b,m,12.5))){fit=true;break;}}if(!fit){root.dataset.titleSingle='true';subtitle.hidden=true;title.style.whiteSpace='nowrap';title.textContent=W.word('title');for(size=30;size>=17;size--){title.style.fontSize=size+'px';if(ink(title).w<=available+.01&&Math.max(rect(heading).y+rect(heading).h,ink(heading).y+ink(heading).h)<=crossSigns[0].ink.y-12.75&&!morePlan.some(m=>hit(rect(heading),m,12.5)))break;}title.style.fontSize=Math.max(17,size)+'px';}root.dataset.titleSize=title.style.fontSize;fixed();}
 function kindsLine(el,kinds,take,legacy=false){el.replaceChildren();const shown=kinds.slice(0,take),more=kinds.length>take;shown.forEach((part,i)=>{if(i)el.append(document.createTextNode(' '));el.append(W.el('span','w-kind',part+(i<shown.length-1?',':more&&take>1&&!legacy?' '+W.word('andMore'):'')));});if(more&&(take===1||legacy))el.append(document.createTextNode(' '),W.el('span','w-kind',W.word('andMore')));}

 function crossTargets(words,bounds,isShort){return words.map((b,r)=>{const w=Math.max(44,b.w+.5),h=44;let x=b.x-(w-b.w)/2,y=b.y-(h-b.h)/2;if(r===0)y=b.y-.25;if(r===2)y=b.y+b.h+.25-h;if(r===1)x=b.x+b.w+.25-w;if(r===3)x=b.x-.25;if(!isShort){if(r===1)y=Math.max(y,bounds[1].y+bounds[1].h+.5);if(r===3)y=Math.min(y,bounds[3].y-h-.5);}return{x,y,w,h};});}
 function planShortCross(){
  crossDiam=48;crossSigns=signs.map(()=>({x:0,y:0,w:0,h:0,ink:{x:0,y:0,w:0,h:0}}));signs.forEach(s=>setVisible(s,0,true));mores.forEach(m=>m.classList.remove('w-more-compact'));
  const cx=fw/2,metrics=mores.map((m,r)=>{m.style.width='86px';m.lastElementChild.textContent=W.word('more',{n:lists[r].length});const e=rect(m),a=rect(m.firstElementChild),b=ink(m.lastElementChild),x=Math.min(a.x,b.x),y=Math.min(a.y,b.y);return{w:Math.max(a.x+a.w,b.x+b.w)-x,h:Math.max(a.y+a.h,b.y+b.h)-y,dx:x-e.x,dy:y-e.y};}),fixed=[...fixedBoxes],header=rect(heading),headerInk=ink(heading);header.h=Math.max(header.h,headerInk.y+headerInk.h-header.y);
  function scene(cy,raised=0){const cb=box(cx,cy,crossDiam,crossDiam),wb=compassInk(cx,cy,crossDiam,0),marks=metrics.map((m,r)=>({x:r===0?Math.min(fw-15.5-m.w,Math.max(cx+40,header.x+header.w+8.5)):r===1?fw-15.5-m.w:r===2?Math.min(fw-15.5-m.w,cx+80):15.5,y:r===0?15.5:r===2?rect(step.el.querySelector('.wk-next')).y-8.5-m.h:cy-m.h/2,...m}));
   if(!inside(cb,fw,fh,6.5)||wb.some(b=>!inside(b,fw,fh,6.5))||[cb,...wb].some(b=>fixed.some(f=>hit(b,f,8.49))))return null;
   for(const r of[1,3])if((raised&(r===1?1:2))||[cb,...wb,...fixed].some(f=>hit(marks[r],f,8.49)))marks[r].y=cy-15.5-marks[r].h;
   const all=[header,...fixed.filter(b=>b!==fixedBoxes[0]),cb,...wb,...marks];for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++)if(hit(all[i],all[j],8.49))return null;
   return{cb,wb,marks};
  }
  function place(scene,level){const plan=nodes.map(()=>({x:cx,y:level,px:cx,py:level,shown:false})),used=[...fixed,scene.cb,...scene.wb,...scene.marks],counts=[0,0,0,0],controls=crossTargets(scene.wb,[],true);
   for(const r of[1,3,0,2]){const ns=nodes.filter(n=>n.r===r),horizontal=r%2,dir=r===0||r===3?-1:1,zs=ns.map(n=>crossSizes[n.id]),spacing=horizontal?Math.max(...zs.map(z=>z.w))+8.5:Math.max(...zs.map(z=>z.h))/2+6,maxD=(r===0?level:r===1?fw-cx:r===2?fh-level:cx)-14.5;
    function build(start){let blocked=false;const placements=[],local=[];for(const n of ns){const z=crossSizes[n.id],d=start+spacing*n.i,px=cx+(horizontal?dir*d:0),py=level+(horizontal?0:dir*d),side=n.i%2?-1:1,x=horizontal?px-z.w/2:r===0?(side>0?cx+20:cx-20-z.w):(side>0?cx-20-z.w:cx+20),y=horizontal?level+15:py-z.h/2,b={x,y,w:z.w,h:z.h},rb=box(px,py,9,9),ex=clamp(px,x,x+z.w),ey=clamp(py,y,y+z.h),len=Math.hypot(ex-px,ey-py),sx=ex+(px-ex)*6/Math.max(1,len),sy=ey+(py-ey)*6/Math.max(1,len),sb={x:Math.min(sx,px),y:Math.min(sy,py),w:Math.abs(sx-px),h:Math.abs(sy-py)};
     const shown=!blocked&&inside(b,fw,fh,14.5)&&inside(rb,fw,fh,6.5)&&![...used,...local].some(o=>hit(b,o,8.49))&&!used.some(o=>hit(rb,o,8.49)||hit(sb,o,8.49))&&!controls.some(o=>hit(b,o,.25));if(!shown)blocked=true;else local.push(b);placements.push({x,y,px,py,shown});}return{placements,local,count:local.length};}
    let choice=build(crossDiam/2+13);for(let start=crossDiam/2+13.5;start<=maxD;start+=.5){const q=build(start);if(q.count>choice.count)choice=q;}choice.placements.forEach((p,i)=>plan[ns[i].id]=p);used.push(...choice.local);counts[r]=choice.count;
   }return{plan,counts};
  }
  function candidate(mode){
  let best=null,cy=66;for(let delta=0;delta<fh&&!best;delta+=.5){for(const y of delta?[66+delta,66-delta]:[66]){const q=scene(y,mode);if(q){best=q;cy=y;break;}}}
  if(!best){cy=Math.max(66,header.y+header.h+8.5+52);best={cb:box(cx,cy,48,48),wb:compassInk(cx,cy,48,0),marks:metrics.map((m,r)=>({x:r===1?fw-15.5-m.w:r===3?15.5:Math.min(fw-15.5-m.w,cx+40),y:r===0?15.5:r===2?rect(step.el.querySelector('.wk-next')).y-8.5-m.h:cy-28.5,...m}))};}
  let selected=place(best,cy);if(!selected.counts[1]||!selected.counts[3]){const alternative=rect(step.el.querySelector('.wk-next')).y-8.5-15-Math.max(...crossSizes.map(z=>z.h)),q=scene(alternative,mode);if(q){const p=place(q,alternative);if(p.counts[1]+p.counts[3]>selected.counts[1]+selected.counts[3]){best=q;cy=alternative;selected=p;}}}
   return{...selected,scene:best,cy,mode};
  }
  // A raised mode wins only with a scene the room check would pass: its fallback scene is placed unchecked, and beside the
  // phone's narrower pill it can put the compass's south word on the pill.
  const pillBox=rect(step.el.querySelector('.wk-next')),sound=q=>{const bs=[header,pillBox,q.scene.cb,...q.scene.wb,...q.scene.marks];return bs.every(b=>inside(b,fw,fh,7))&&bs.every((a,i)=>bs.slice(i+1).every(b=>!hit(a,b,7.99)));};
  const base=candidate(0);let selected=base;
  for(const mode of[1,2,3]){const q=candidate(mode);if(sound(q)&&q.counts[1]>=base.counts[1]&&q.counts[3]>=base.counts[3]&&q.counts[1]+q.counts[3]>selected.counts[1]+selected.counts[3])selected=q;}
  crossCentre={x:cx,y:selected.cy};morePlan=selected.scene.marks;crossPlan=selected.plan;root.dataset.armCapacity=selected.counts.join(',');

 }
 function planCross(requestedDiam){for(const phase of planCrossSteps(requestedDiam)){} }
 function* planCrossSteps(requestedDiam){
  if(short)return planShortCross();
  crossCentre={x:fw/2,y:short?(rect(step.el.querySelector('.wk-next')).x<=100+Math.max(...crossSizes.map(z=>z.w))/2+8.5?Math.min(66,rect(step.el.querySelector('.wk-next')).y-8.5-15-Math.max(...crossSizes.map(z=>z.h))):66):phone?Math.min(fh/2,fh-259+(keyless?keyRoom:0)):fh/2-(fh<560?20:0)};
  const diam=crossDiam=phone?(requestedDiam||Math.max(96,Math.min(111.36,fw-2*(16+ink(points[1].firstElementChild).w+13+15.5+crossSizes[nodes.indexOf(nodes.find(n=>n.r===1&&n.i===0))].w/2)))):(requestedDiam||144),cx=crossCentre.x,cy=crossCentre.y,cb=box(cx,cy,diam,diam),wb=compassInk(cx,cy,diam,0);
  const maxSign=phone?Math.max(44,Math.min(fw/2-(diam/2+40.32)-7,fw/2-14-(8.5+crossSizes[nodes.indexOf(nodes.find(n=>n.r===3&&n.i===0))].w)-8.5)):Math.min(180,fw/4-36);
  let take=3;for(;take>1;take--){let fits=true;for(const sign of signs){const kinds=JSON.parse(sign.dataset.kinds),el=sign.lastElementChild;kindsLine(el,kinds,take,true);el.style.textWrap='wrap';sign.style.width=maxSign+'px';const range=document.createRange();range.selectNodeContents(sign);sign.style.width=Math.ceil(range.getBoundingClientRect().width)+'px';kindsLine(el,kinds,take);el.style.textWrap='balance';if(el.offsetHeight>parseFloat(getComputedStyle(el).lineHeight)*2+1||[...el.children].some(group=>group.getBoundingClientRect().width>sign.clientWidth+.01))fits=false;}if(fits)break;}
  signs.forEach((sign,r)=>{const kinds=JSON.parse(sign.dataset.kinds);kindsLine(sign.lastElementChild,kinds,take,true);sign.lastElementChild.style.textWrap='wrap';sign.style.width=maxSign+'px';sign.style.height='auto';sign.style.textAlign=r===0||r===3?'right':'left';sign.style.alignItems=r===0||r===3?'flex-end':'flex-start';const range=document.createRange();range.selectNodeContents(sign);sign.style.width=Math.ceil(range.getBoundingClientRect().width)+'px';});
  signs.forEach(sign=>{kindsLine(sign.lastElementChild,JSON.parse(sign.dataset.kinds),take);sign.lastElementChild.style.textWrap='balance';});
  // On the full chart the counts by kind are 12 px and wrap within 180 px onto two balanced lines; each sign then keeps only
  // the width its words use, so the cards beside it keep their room.
  if(!phone)signs.forEach(sign=>{const lines=new Map();let need=Math.max(...[...sign.children].slice(0,2).map(e=>e.getBoundingClientRect().width));for(const part of sign.lastElementChild.children){const b=part.getBoundingClientRect(),top=Math.round(b.top),line=lines.get(top)||[Infinity,-Infinity];lines.set(top,[Math.min(line[0],b.left),Math.max(line[1],b.right)]);}for(const [left,right] of lines.values())need=Math.max(need,right-left);sign.style.width=Math.ceil(need+.5)+'px';});
  const reach=phone?diam/2+40.32:diam/2+42;
  const dims=signs.map(sign=>{const range=document.createRange();range.selectNodeContents(sign);const ink=range.getBoundingClientRect(),b=sign.getBoundingClientRect();return{w:ink.width,h:ink.height,ix:ink.x-b.x,iy:ink.y-b.y,bw:b.width,bh:b.height};});
  const sideReach=phone?Math.min(reach,fw/2-6.5-Math.max(dims[1].w,dims[3].w)):reach;
  crossSigns=dims.map((z,r)=>{const gap=phone?(sideReach<reach?17.5:r===1?15.5:14):20,flip=1;let ink;if(r===0)ink={x:flip>0?cx-gap-z.w:cx+gap,y:cy-reach-z.h,w:z.w,h:z.h};else if(r===1)ink={x:cx+sideReach,y:flip>0?cy-gap-z.h:cy+gap,w:z.w,h:z.h};else if(r===2)ink={x:flip>0?cx+gap:cx-gap-z.w,y:cy+reach,w:z.w,h:z.h};else ink={x:cx-sideReach-z.w,y:flip>0?cy+gap:cy-gap-z.h,w:z.w,h:z.h};return{x:ink.x-z.ix,y:ink.y-z.iy,w:z.bw,h:z.bh,ink};});
  if(!short&&!phone&&crossSigns.some(b=>!inside(b.ink,fw,fh,8.5)||fixedBoxes.some(o=>hit(b.ink,o,8.5)))){
   if(diam>96)return yield* planCrossSteps(Math.max(96,diam-2));
   short=true;root.classList.add('w-short');words();dimensions();fixed();return yield* planCrossSteps();
  }
  morePlan=[{x:cx+18,y:12,w:86,h:16},{x:phone?fw-82:fw-103,y:phone?cy+14:cy-6,w:phone?74:86,h:16},{x:phone?cx-110:cx+18,y:phone?keyTop()-24:Math.min(fh-90,keyTop()-28),w:86,h:16},{x:phone?8:17,y:phone?cy-30:cy-10,w:phone?74:86,h:16}];
  if(short){morePlan=[{x:cx+40,y:8,w:86,h:16},{x:fw-94,y:cy-20,w:86,h:16},{x:cx+80,y:rect(step.el.querySelector('.wk-next')).y-24,w:86,h:16},{x:8,y:cy-20,w:86,h:16}];}
  mores.forEach(m=>m.classList.remove('w-more-compact'));
  function markMetric(el,r,exactCount){const counts=exactCount!==undefined?[exactCount]:phone?[lists[r].length-1]:Array.from({length:lists[r].length},(_,i)=>i+1),key=r+'|'+el.className+'|'+el.style.width+'|'+counts.join(','),cached=markMeasures.get(key);if(cached){el.lastElementChild.textContent=W.word('more',{n:counts.at(-1)});return cached;}const copies=counts.map(count=>{const copy=el.cloneNode(true);copy.style.visibility='hidden';copy.lastElementChild.textContent=W.word('more',{n:count});return copy;}),fragment=document.createDocumentFragment();copies.forEach(copy=>fragment.append(copy));chart.append(fragment);let result=null;for(const copy of copies){const e=rect(copy),ar=rect(copy.firstElementChild),tx=ink(copy.lastElementChild),x=Math.min(ar.x,tx.x),y=Math.min(ar.y,tx.y),w=Math.max(ar.x+ar.w,tx.x+tx.w)-x,h=Math.max(ar.y+ar.h,tx.y+tx.h)-y;if(!result||w>result.w)result={w,h,dx:x-e.x,dy:y-e.y};else result.h=Math.max(result.h,h);}copies.forEach(copy=>copy.remove());el.lastElementChild.textContent=W.word('more',{n:counts.at(-1)});markMeasures.set(key,result);return result;}

  const metrics=mores.map((m,r)=>markMetric(m,r));
  const oldMore=morePlan.map((b,r)=>({...b,x:b.x+metrics[r].dx,y:b.y+metrics[r].dy,w:metrics[r].w,h:metrics[r].h}));
  morePlan=metrics.map((m,r)=>{let x=r===0?cx+18:r===1?fw-15.5-m.w:r===2?(phone?cx-110:cx+18):15.5,y=r===0?15.5:r===2?Math.min(oldMore[r].y,keyTop()-8.5-m.h):cy-m.h/2;
   if(phone&&r===1){x=cx+38.5;y=cy+diam/2+8.5;}if(phone&&r===2){x=fw-15.5-m.w;}if(phone&&r===3){x=14.5;y=cy-28.5;}
   if(short){if(r===0)x=cx+40;if(r===2){x=cx+80;y=rect(step.el.querySelector('.wk-next')).y-8.5-m.h;}}
   return{x,y,w:m.w,h:m.h,dx:m.dx,dy:m.dy};});
  if(!phone&&!short&&hit(morePlan[2],crossSigns[2].ink,8.5))morePlan[2].x=cx-18-morePlan[2].w;
  fitPhoneTitle();
  const controls=crossTargets(wb,crossSigns,false);let westBank=38,eastBank=38,northBank=18,southDrop=0;
  function prepareMarks(stacked){
   mores.forEach((m,r)=>m.classList.toggle('w-more-compact',stacked&&r%2===1));
   return mores.map((el,r)=>{el.style.width=stacked&&r%2===1?'28px':'86px';el.lastElementChild.textContent=W.word('more',{n:(lists[r].length-(phone?1:0))});const {w,h,dx:mdx,dy:mdy}=markMetric(el,r);let mx=r===1?fw-15.5-w:r===3?15.5:morePlan[r].x,my=r%2?cy-h/2:morePlan[r].y;
    if(phone){const n=nodes.find(n=>n.r===r&&n.i===0),z=crossSizes[n.id];let bx,by;
     if(r===0){northBank=Math.max(18,ink(title).x+ink(title).w+12.75-cx);bx=cx+northBank;by=wb[0].y-8.5-z.h;mx=bx;my=by-8.5-h;}
     // From 360 px wide, where every road shows a card here: a wide first card on the south road can reach under the west sign;
     // it then drops just below that sign, and its mark with it. Where the card clears the sign nothing moves.
     if(r===2){bx=cx-38-z.w;by=wb[2].y+wb[2].h+13-z.h/2;const sg=crossSigns[3].ink;southDrop=innerWidth>=360&&hit({x:bx,y:by,w:z.w,h:z.h},sg,8.49)?Math.max(0,sg.y+sg.h+8.5-by):0;by+=southDrop;mx=bx+z.w-w;my=by+z.h+8.5;}
     if(r===1){bx=fw-8.5-z.w;by=cy+eastBank;mx=Math.min(bx+z.w,fw-15.5)-w;my=by+z.h+8.5;const sg=crossSigns[2].ink;if(hit({x:mx,y:my,w,h},sg,12.5)){eastBank+=sg.y+sg.h+12.5-my;by=cy+eastBank;my=by+z.h+8.5;}}
     if(r===3){let px=Math.min(8.5+z.w/2,wb[3].x-13);bx=Math.max(6.25,px-z.w/2);by=cy-westBank-z.h;mx=Math.max(bx,14.5);my=by-8.5-h;const sg=crossSigns[0].ink;if(mx<sg.x+sg.w+12.5&&mx+w+12.5>sg.x&&my<sg.y+sg.h+12.5&&my+h+12.5>sg.y){westBank=cy-z.h-(sg.y-4);by=cy-westBank-z.h;my=by-8.5-h;}}
    }
    return{...morePlan[r],x:mx,y:my,w,h,dx:mdx,dy:mdy};});
  }
  function* arrange(marks,baseline){
   const used=[...fixedBoxes,cb,...wb,...(short?[]:crossSigns.map(b=>b.ink))],barriers=[...marks,...wb,...fixedBoxes,...crossSigns.map(s=>s.ink)],plan=[],counts=[0,0,0,0];
   if(baseline)nodes.forEach((n,id)=>{if(n.r%2){const p=baseline.plan[id],z=crossSizes[id];plan[id]=p;if(p.shown){used.push({x:p.x,y:p.y,w:z.w,h:z.h});counts[n.r]++;}}});
   for(let r=0;r<4;r++){if(baseline&&r%2)continue;
    const horizontal=r%2,dir=r===0||r===3?-1:1,ns=nodes.filter(n=>n.r===r),zs=ns.map(n=>crossSizes[n.id]);
    const spacing=horizontal?Math.max(...zs.map(z=>z.w))/2+6:Math.max(...zs.map(z=>z.h))/2+6,protectedSouth=baseline&&r===0?nodes.flatMap((n,id)=>n.r===2&&baseline.plan[id].shown?[{x:baseline.plan[id].x,y:baseline.plan[id].y,w:crossSizes[id].w,h:crossSizes[id].h}]:[]):[];
    let first=diam/2+48+(horizontal?zs[0].w/2:zs[0].h/2);
    if(!phone&&!horizontal){if(fh>fw)first=Math.max(first,reach+dims[r].h+9+zs[1].h/2-spacing);else if(r===0&&fh<560)first-=14;}
    if(horizontal&&!phone){const across=crossSigns[r===1?2:0].ink,own=crossSigns[r].ink;first=Math.max(first,(r===1?across.x+across.w-cx:cx-across.x)+8.5+zs[0].w/2,(r===1?own.x+own.w-cx:cx-own.x)+9+zs[1].w/2-spacing);}
    if(phone)first=horizontal?fw/2-8.5-zs[0].w/2:r===0?cy-wb[0].y+8.5+zs[0].h/2:wb[2].y+wb[2].h-cy+13+southDrop;
    if(short&&horizontal)first=fw/2-100;
    function build(start,search=false){const placed=[],local=[];let blocked=false;for(const n of ns){const z=crossSizes[n.id],i=n.i,side=i%2?-1:1,d=start+spacing*i;let px=cx+(horizontal?dir*d:0),py=cy+(horizontal?0:dir*d),gap=phone?14:20;
     let x=horizontal?px-z.w/2:(r===0?(side>0?cx+gap:cx-gap-z.w):(side>0?cx-gap-z.w:cx+gap)),y=horizontal?(r===1?(side>0?cy+gap:cy-gap-z.h):(side>0?cy-gap-z.h:cy+gap)):py-z.h/2;
     if(phone){if(r===0)x=side>0?cx+northBank:cx-northBank-z.w;else if(r===2)x=side>0?cx-38-z.w:cx+38;else if(r===1)y=side>0?cy+eastBank:cy-eastBank-z.h;else y=side>0?cy-westBank-z.h:cy+westBank;}
     if(!phone&&!short&&horizontal){const bank=Math.max(20,marks[r].h/2+8.75);y=r===1?(side>0?cy+bank:cy-bank-z.h):(side>0?cy-bank-z.h:cy+bank);}
     if(short&&horizontal)y=cy+15;if(!phone&&r===0)x=side>0?cx+30:cx-30-z.w;
     if(phone&&r===3&&i===0){const outer=wb[3].x-13;px=Math.min(px,outer);x=Math.max(6.25,px-z.w/2);}
     const b={x,y,w:z.w,h:z.h},rb=box(px,py,9,9),ex=clamp(px,x,x+z.w),ey=clamp(py,y,y+z.h),len=Math.hypot(ex-px,ey-py),sx=ex+(px-ex)*6/Math.max(len,1),sy=ey+(py-ey)*6/Math.max(len,1),sb={x:Math.min(sx,px),y:Math.min(sy,py),w:Math.abs(sx-px),h:Math.abs(sy-py)};
     const shown=!blocked&&inside(b,fw,fh,phone&&r===3&&i===0?6.25:8.5)&&!used.some(o=>hit(b,o,8.49))&&!local.some(o=>hit(b,o,8.49))&&!marks.some(o=>hit(b,o,8.49))&&!protectedSouth.some(o=>hit(b,o,8.49))&&!barriers.some(o=>hit(rb,o,8.49)||hit(sb,o,8.49))&&!controls.some(o=>hit(b,o,.25));if(!shown)blocked=true;else local.push(b);placed.push({x,y,px,py,shown});if(search&&!shown)break;}return{placed,local,count:local.length,first:start};}
    let best=build(first);if(!phone&&(horizontal||baseline)){const maxD=(r===0?cy:r===1?fw-cx:r===2?fh-cy:cx)-8.5;let iterations=0;for(let f=diam/2+13;f<=maxD;f+=.5){if(++iterations%64===0)yield 'cross-search';const q=build(f,true);if(q.count>best.count||q.count===best.count&&f<best.first)best=q;}}
    best=build(best.first);best.placed.forEach((v,i)=>plan[ns[i].id]=v);used.push(...best.local);counts[r]=best.count;
   }
   return{plan,counts,marks};
  }
  morePlan=prepareMarks(false);fitPhoneTitle();const rowBase=yield* arrange(morePlan),row=phone?rowBase:yield* arrange(morePlan,rowBase);let best=row;
  if(!phone&&!short){const stackedMarks=prepareMarks(true),stackedBase=yield* arrange(stackedMarks),stacked=yield* arrange(stackedMarks,stackedBase);if(stacked.counts[1]+stacked.counts[3]>row.counts[1]+row.counts[3])best=stacked;}
  if(best!==row&&((best.counts[1]===lists[1].length)!==(best.counts[3]===lists[3].length))){
   const r=best.counts[1]===lists[1].length?3:1,el=mores[r];el.classList.remove('w-more-compact');el.style.width='86px';const m=markMetric(el,r,lists[r].length-best.counts[r]),candidate={x:r===1?fw-15.5-m.w:15.5,y:cy-m.h/2,...m};
   const obstacles=[...fixedBoxes,cb,...wb,...crossSigns.map(s=>s.ink)];best.plan.forEach((p,id)=>{if(!p.shown)return;const z=crossSizes[id],ob={x:p.x,y:p.y,w:z.w,h:z.h},endX=clamp(p.px,ob.x,ob.x+ob.w),endY=clamp(p.py,ob.y,ob.y+ob.h),len=Math.hypot(endX-p.px,endY-p.py),sx=endX+(p.px-endX)*6/Math.max(1,len),sy=endY+(p.py-endY)*6/Math.max(1,len);obstacles.push(ob,box(p.px,p.py,9,9),{x:Math.min(sx,p.px),y:Math.min(sy,p.py),w:Math.abs(sx-p.px),h:Math.abs(sy-p.py)});});
   if(!obstacles.some(o=>hit(candidate,o,8.49))){best.marks[r]=candidate;best.rowForm=true;}
  }
  crossPlan=best.plan;morePlan=best.marks;mores.forEach((m,r)=>m.classList.toggle('w-more-compact',best!==row&&!best.rowForm&&r%2===1));
  if(phone&&!nodes.some((n,id)=>n.r===2&&crossPlan[id]?.shown))morePlan[2].x=cx-18-morePlan[2].w;
  if(phone&&innerWidth<360){for(const r of[1,3]){const m=morePlan[r],z=nodes.filter(n=>n.r===r).map(n=>crossPlan[n.id]);if(!z.some(p=>p.shown)||z.some(p=>p.shown&&hit(box(p.px,p.py,9,9),wb[r],8.5))||[...fixedBoxes,...crossSigns.map(s=>s.ink)].some(o=>hit(m,o,8.5))){z.forEach(p=>p.shown=false);m.x=r===1?fw-15.5-m.w:15.5;m.y=r===1?cy+15.5:cy-15.5-m.h;}}}
  // From 360 px wide every road shows a card at the crossroads: when no phone set fits at full size, a second pass shrinks the compass until one does.
  if(phone&&cardShrink&&diam>96&&best.counts.some(c=>!c))return yield* planCrossSteps(Math.max(96,diam-2));
  if(phone){const head=rect(heading),drawn=ink(heading);head.h=Math.max(head.h,drawn.y+drawn.h-head.y);const bs=[head,...fixedBoxes.slice(1),cb,...wb,...crossSigns.map(s=>s.ink),...morePlan];let invalid=bs.some(b=>!inside(b,fw,fh,6));for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++)if(hit(bs[i],bs[j],8.0))invalid=true;
   if(invalid){if(diam>96)return yield* planCrossSteps(Math.max(96,diam-2));short=true;phone=false;roadDiam=64;root.classList.add('w-short');words();dimensions();fixed();return planShortCross();}
  }
  if(!phone&&(!best.counts[1]||!best.counts[3])){short=true;roadDiam=64;root.classList.add('w-short');words();dimensions();fixed();return planShortCross();}


 }
 function layout(){
  if(tooLow&&!resizing)return;
  if(!planning)paintSerial++;
  captionForms();
  const pg=progressBox||rect(progress),share=focus<0?0:(focus+1)/lists[road].length,pr={x:pg.x+share*pg.w-4.5,y:pg.y-3.5,w:9,h:9};
  const{th,ox,oy,t}=state,diam=mix(crossDiam,roadDiam,t),cb=box(ox,oy,diam,diam),wb=compassWords(ox,oy,diam,th),cv=turnMove?turnAlpha(turnMove.cross.compass>.5,turnMove.route.compass>.5):inside(cb,fw,fh,short?6.5:8)&&wb.every(b=>inside(b,fw,fh,short?6.5:8))&&!fixedBoxes.some(o=>hit(cb,o)||wb.some(b=>hit(b,o)));
  turn.setAttribute('transform',`translate(${ox} ${oy}) rotate(${th})`);at(compass,ox-diam/2,oy-diam/2);compass.style.width=diam+'px';compass.style.height=diam+'px';rose.style.transform=`rotate(${th}deg)`;rose.querySelectorAll('.wayfinder>circle').forEach(e=>e.style.transform=`rotate(${-th}deg)`);setVisible(compass,+cv,true);
  if(view==='road')needle.style.transform='rotate('+(angles[road]+90)+'deg)';
  const pointInk=compassInk(ox,oy,diam,th);
  wb.forEach((b,r)=>{const p=points[r],ib=pointInk[r],a=rad(angles[r]+th),dx=Math.cos(a),dy=Math.sin(a),width=Math.max(44,ib.w+.5),height=44;let x=ib.x-(width-ib.w)/2+dx*((ib.w-width)/2+.25),y=ib.y-(height-ib.h)/2+dy*((ib.h-height)/2+.25);if(!short){const clear=clamp(1-t*2,0,1);if(r===1)y=mix(y,Math.max(y,crossSigns[1].y+crossSigns[1].h+.5),clear);if(r===3)y=mix(y,Math.min(y,crossSigns[3].y-height-.5),clear);}p.style.width=width+'px';p.style.height=height+'px';const word=p.firstElementChild;word.style.position='absolute';word.style.left=(b.x-x)+'px';word.style.top=(b.y-y)+'px';at(p,x,y);setVisible(p,+cv,true);});

  signs.forEach((sign,r)=>{const b=crossSigns[r];if(!b)return;at(sign,b.x,b.y);sign.style.textAlign=r===0||r===3?'right':'left';sign.style.alignItems=r===0||r===3?'flex-end':'flex-start';setVisible(sign,short?0:turnMove?turnAlpha(true,false):1-t,true);});
  const labelBoxes=[];const used=fixedBoxes.filter(o=>o!==progressBox);if(cv)used.push(cb,...wb);const counts=[0,0,0,0],showRings=new Map();
  for(const n of nodes){const id=n.id,c=crossPlan[id],rz=roadSizes[id],cz=crossSizes[id],w=mix(cz.w,rz.w,t),h=mix(cz.h,rz.h,t),tw=mix(cz.w,rz.tw,t),ht=rz.htext*t,k=mix(cz.k,rz.k,t),a=rad(angles[n.r]+th),dx=Math.cos(a),dy=Math.sin(a),d=firsts[n.r]+gaps[n.r]*n.i;
   const crossD=Math.hypot(c.px-crossCentre.x,c.py-crossCentre.y),dist=mix(crossD,d,t),px=ox+dist*dx,py=oy+dist*dy,side=n.i%2?-1:1;
   let rx,ry,tx,ty;
   if(phone){rx=side>0?px+18:px-18-Math.max(w,tw);ry=py-h/2;tx=rx;ty=ry+h+8;}
   else{rx=px-w/2;ry=side>0?py+26:py-26-h;tx=rx;ty=side>0?ry+h+8:ry-8-ht;}
   if(short){rx=px-w/2;ry=py-15-h;tx=rx;ty=ry;}
   const cx=ox+(c.x-crossCentre.x)*Math.cos(rad(th))-(c.y-crossCentre.y)*Math.sin(rad(th)),cy=oy+(c.x-crossCentre.x)*Math.sin(rad(th))+(c.y-crossCentre.y)*Math.cos(rad(th));
   const x=mix(cx,rx,t),y=mix(cy,Math.min(ry,ty),t),objY=mix(0,ry-Math.min(ry,ty),t),textY=short?0:phone||side>0?objY+h+8:objY-8-rz.htext,b={x,y,w:Math.max(w,tw),h:t<.01?h:Math.max(h+objY,textY+ht)},ob={x,y:y+objY,w,h},ringBox=box(px,py,9,9);
   if(n.caption){const words=t<.5?n.crossCaption:n.roadCaption;let length=words?0:1,wordOpacity=words?1:0;const changing=turnMove&&!turnMove.step&&n.crossCaption!==n.roadCaption;if(changing){const u=turnMove.toCross?1-turnMove.q:turnMove.q,smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x);},out=1-smooth(u/.4),incoming=smooth((u-.6)/.4);wordOpacity=n.crossCaption?out:incoming;length=n.crossCaption?incoming:out;}n.caption.hidden=changing?false:!words;if(n.duration)n.duration.hidden=changing?false:words;setVisible(n.caption,wordOpacity);if(n.duration)setVisible(n.duration,length);}
   n.el.style.width=b.w+'px';n.el.style.height=b.h+'px';at(n.el,x,y);n.obj.style.setProperty('--object-k',k);n.obj.style.width=n.bw+'px';n.obj.style.height=n.bh+'px';n.obj.style.transform=`translateY(${objY}px) scale(${k})`;n.obj.style.transformOrigin='0 0';n.text.style.width=rz.tw+'px';at(n.text,0,textY);setVisible(n.text,short?0:turnMove?(turnMove.cross.cards[id]?turnAlpha(false,turnMove.route.cards[id]):turnMove.route.cards[id]?1:0):t);n.text.inert=t<.5;
   const fields=[ob,...(short?[]:(n.rows||[]).map(q=>({...q,x:x+q.x,y:y+textY+q.y})))],progressClear=fields.every(q=>!hit(q,pg,8.75)&&!hit(q,pr,8.75));
   const shown=t<.01?c.shown:n.r===road&&inside(b,fw,fh,8.5)&&inside(ringBox,fw,fh,8.5)&&progressClear&&!used.some(o=>hit(b,o,fixedBoxes.includes(o)?9.5:8.49));n.shown=shown;const alpha=turnMove?turnAlpha(turnMove.cross.cards[id],turnMove.route.cards[id]):shown?1:0;n.shown=turnMove?alpha>.5:shown;n.el._wkLeaving=!!turnMove&&!(turnMove.toCross?turnMove.cross.cards[id]:turnMove.route.cards[id]);setVisible(n.el,alpha,true);if(roadFade&&!turnMove)n.shown=+n.el.style.opacity>.5;if(shown){used.push(b);counts[n.r]++;if(t>.5&&!short)labelBoxes.push({x,y:y+textY,w:rz.tw,h:ht});}const baseVisible=turnMove?baseCard(turnMove,n):+n.el.style.opacity;showRings.set(n.r+':'+n.i,baseVisible);
   if(n.el.matches(':hover'))ob.y-=3*k;const endX=clamp(px,ob.x,ob.x+ob.w),endY=clamp(py,ob.y,ob.y+ob.h),len=Math.hypot(endX-px,endY-py),sx=endX+(px-endX)*6/Math.max(1,len),sy=endY+(py-endY)*6/Math.max(1,len);let ex=sx,ey=sy;if(Math.hypot(ex-px,ey-py)<.25){ex=px+.25*Math.cos(a+Math.PI/2);ey=py+.25*Math.sin(a+Math.PI/2);}n.pathData={ob:{...ob},px,py,a};n.spur.setAttribute('d',`M${ex} ${ey}L${px} ${py}`);setVisible(n.spur,baseVisible); n.el.dataset.ringX=px;n.el.dataset.ringY=py;
  }
  rings.forEach(n=>{const id=nodes.findIndex(q=>q.r===n.r&&q.i===n.i),c=crossPlan[id],d=mix(Math.hypot(c.px-crossCentre.x,c.py-crossCentre.y),firsts[n.r]+gaps[n.r]*n.i,t),a=rad(angles[n.r]);n.el.setAttribute('cx',Math.cos(a)*d);n.el.setAttribute('cy',Math.sin(a)*d);setVisible(n.el,showRings.get(n.r+':'+n.i)||0);});
  const reach=a=>{const dx=Math.cos(a+rad(th)),dy=Math.sin(a+rad(th));return Math.max(diam/2,Math.min(Math.abs(dx)>.0001?(dx>0?fw-ox:-ox)/dx:Infinity,Math.abs(dy)>.0001?(dy>0?fh-oy:-oy)/dy:Infinity)+2);};
  for(const p of roadPaths){const r=roadPaths.indexOf(p),start=diam/2,dx=Math.cos(p.a),dy=Math.sin(p.a);let end=t<.01?Math.min(Math.abs(dx)>.1?(dx>0?fw-ox-10:ox-10):Infinity,Math.abs(dy)>.1?(dy>0?morePlan[2].y-oy-12:oy-10):Infinity):firsts[r]+gaps[r]*(lists[r].length-1);if(t<.01&&!phone&&!short&&r%2&&lists[r].length>counts[r]){const m=morePlan[r];end=r===1?m.x-8-ox:ox-m.x-m.w-8;}if(view==='road'&&phone&&r===road)end=Math.min(end,pg.y-8-oy);if(turnMove)end=mix(turnMove.cross.ends[r],turnMove.route.ends[r],t);end=Math.min(end,reach(p.a));p.el.setAttribute('d',`M${dx*start} ${dy*start}L${dx*end} ${dy*end}`);setVisible(p.el,r===road?1:+cv);p.el.dataset.road=C[r];}
  rhumbs.forEach(p=>{p.el.setAttribute('d',`M${Math.cos(p.a)*diam/2} ${Math.sin(p.a)*diam/2}L${Math.cos(p.a)*reach(p.a)} ${Math.sin(p.a)*reach(p.a)}`);setVisible(p.el,+cv);});
  seaMarks.forEach((p,i)=>{const a=rad(th),x=ox+p.x*Math.cos(a)-p.y*Math.sin(a),y=oy+p.x*Math.sin(a)+p.y*Math.cos(a),v=inside(box(x,y,8,8),fw,fh,7);setVisible(p.el,turnMove?turnAlpha(turnMove.cross.marks[i],turnMove.route.marks[i]):v?1:0);});
  const yearHoles=[];
  years.forEach(y=>{const d=firsts[y.r]+gaps[y.r]*y.i,a=rad(angles[y.r]+th),px=ox+Math.cos(a)*d,py=oy+Math.sin(a)*d,m=y.metric,vertical=Math.abs(Math.sin(a))>.5,x=vertical?px-m.w/2:px-21.5-m.w,ypos=vertical?py-21.5-m.h:py-m.h/2,b={x,y:ypos,w:m.w,h:m.h};at(y.el,x-m.dx,ypos-m.dy);const v=view==='road'&&y.r===road&&showRings.get(y.r+':'+y.i)&&inside(b,fw,fh,8.5)&&!fixedBoxes.some(o=>hit(b,o,8.5))&&!hit(b,pr,8.5);setVisible(y.el,turnMove?turnAlpha(false,turnMove.route.years[years.indexOf(y)]):v?1:0);setVisible(y.tick,0);if(v)yearHoles.push(`M${x-4} ${ypos-4}h${m.w+8}v${m.h+8}h${-m.w-8}Z`);});
  const wordHoles=cv?compassInk(ox,oy,diam,th).map(b=>`M${b.x-4} ${b.y-4}h${b.w+8}v${b.h+8}h${-b.w-8}Z`):[];const labels=[...labelBoxes,...(t<.5&&!short?crossSigns.map(b=>b.ink):[])].map(b=>`M${b.x-4} ${b.y-4}h${b.w+8}v${b.h+8}h${-b.w-8}Z`);clipPath.setAttribute('d',clipBase+yearHoles.join('')+wordHoles.join('')+labels.join(''));
  mores.forEach((m,r)=>{const b=morePlan[r];at(m,b.x-(b.dx||0),b.y-(b.dy||0));m.style.width=b.w+'px';const moreText=W.word('more',{n:(lists[r].length-counts[r])});if(!turnMove&&m.lastElementChild.textContent!==moreText)m.lastElementChild.textContent=moreText;if(turnMove){const p=turnMove.cross.mores[r],dx=p.x-crossCentre.x,dy=p.y-crossCentre.y,a=rad(th);at(m,ox+dx*Math.cos(a)-dy*Math.sin(a),oy+dx*Math.sin(a)+dy*Math.cos(a));if(m.lastElementChild.textContent!==p.text)m.lastElementChild.textContent=p.text;setVisible(m,turnAlpha(p.visible,false));}else setVisible(m,t<.01&&lists[r].length>counts[r]?1:0);});
  const a=rad(th),sx=ox+state.vx*Math.cos(a)-state.vy*Math.sin(a),sy=oy+state.vx*Math.sin(a)+state.vy*Math.cos(a);at(star,sx-13,sy-13);progressRing.style.transform=`translateX(${(focus<0?0:(focus+1)/lists[road].length)*pg.w-4.5}px)`;

  turnHeading();if(turnMove?.retarget)retargetHeading(turnMove);if(turnMove)paintCardPaths(turnMove);if(!planning&&!projecting)paintClip(th,ox,oy);root.dataset.focus=String(focus);root.dataset.moving=String(!!motion||!!pendingTurn||!!retargetRequest||pieceReturning||restFades.size>0);if(!planning&&!projecting)W._composeOpacity?.();
 }
 function paintClip(th,ox,oy){
  frameClipPath.setAttribute('d',`M7 7H${fw-7}V${fh-7}H7Z`);
  const opacities=new Map(),opacity=e=>{if(!e||e===root)return 1;if(opacities.has(e))return opacities.get(e);const st=e.style,v=e.hidden||st.display==='none'||st.visibility==='hidden'?0:(st.opacity===''?1:+st.opacity)*opacity(e.parentElement);opacities.set(e,v);return v;},visible=e=>opacity(e)>.1;
  const holes=[],add=(e,letters=true,pad=4)=>{if(!visible(e))return;const b=letters?ink(e):rect(e);if(b.w&&b.h)holes.push(`M${b.x-pad} ${b.y-pad}h${b.w+2*pad}v${b.h+2*pad}h${-b.w-2*pad}Z`);};
  for(const e of[crossTitle,crossSubtitle,roadName,roadSubtitle])if(e)add(e);
  points.forEach(p=>add(p.firstElementChild));signs.forEach(p=>[...p.children].filter(e=>!e.classList.contains('w-sign-space')).forEach(e=>add(e)));
  nodes.forEach(n=>{if(visible(n.el)&&visible(n.text))for(const e of n.text.querySelectorAll('.w-card-title,.w-part-label,.wk-chip,.w-year-value,.wk-chest'))add(e,!e.matches('svg,.wk-chip'));});
  years.forEach(y=>add(y.el));mores.forEach(e=>add(e,false));[key,back,step.el.querySelector('.wk-next'),step.el.querySelector('.wk-back'),step.el.querySelector('.wk-forward'),progress].forEach(e=>add(e,false,8));
  clip.setAttribute('transform',`rotate(${-th}) translate(${-ox} ${-oy})`);clipPath.setAttribute('d',`M7 7H${fw-7}V${fh-7}H7Z`+holes.join(''));
 }
 function rememberCross(){crossMemo={plan:crossPlan.map(z=>({...z})),signs:crossSigns.map(z=>({...z,ink:{...z.ink}})),mores:morePlan.map(z=>({...z})),centre:{...crossCentre},diam:crossDiam,title:crossTitle.innerHTML,titleStyle:crossTitle.getAttribute('style')||'',subtitleStyle:crossSubtitle.getAttribute('style')||'',subtitleHidden:crossSubtitle.hidden,single:root.dataset.titleSingle,size:root.dataset.titleSize,compact:mores.map(e=>e.classList.contains('w-more-compact'))};}
 function recallCross(){if(!crossMemo){planCross();return;}const c=crossMemo;crossPlan=c.plan.map(z=>({...z}));crossSigns=c.signs.map(z=>({...z,ink:{...z.ink}}));morePlan=c.mores.map(z=>({...z}));crossCentre={...c.centre};crossDiam=c.diam;crossTitle.innerHTML=c.title;crossTitle.setAttribute('style',c.titleStyle);crossSubtitle.setAttribute('style',c.subtitleStyle);crossSubtitle.hidden=c.subtitleHidden;if(c.single!==undefined)root.dataset.titleSingle=c.single;if(c.size!==undefined)root.dataset.titleSize=c.size;mores.forEach((e,r)=>e.classList.toggle('w-more-compact',c.compact[r]));if(phone)fixed();}
 // Test the same measured low geometry for both crossroads and every road start.
 function lowRoom(strict=true){
  if(!short)return true;
  const saved={view,road,focus,state:{...state}},valid=(boxes,except=[])=>boxes.every(b=>except.includes(b)||inside(b,fw,fh,7))&&boxes.every((a,i)=>boxes.slice(i+1).every(b=>!hit(a,b,7.99)));
  view='cross';focus=-1;words();fixed();state=crossState();
  const cb=box(state.ox,state.oy,crossDiam,crossDiam),wb=compassInk(state.ox,state.oy,crossDiam,0),head=rect(heading);head.h=Math.max(head.h,ink(heading).y+ink(heading).h-head.y);
  // The looser check asks instead that every piece of a road shows its card once the camera reaches it.
  const reached=r=>nodes.every(m=>{if(m.r!==r)return true;focus=m.i;const shown=!!roadEndAlphas(target(r,m.i)).get(m.el);focus=-1;return shown;});
  let fits=valid([head,rect(step.el.querySelector('.wk-next')),cb,...wb,...morePlan]);
  if(strict&&(!crossPlan.some((p,i)=>p.shown&&nodes[i].r===1)||!crossPlan.some((p,i)=>p.shown&&nodes[i].r===3)))fits=false;
  for(let r=0;r<4&&fits;r++){view='road';road=r;focus=-1;words();dimensions();fixed();const pose=target(r,-1),alphas=roadEndAlphas(pose),n=nodes.find(n=>n.r===r&&n.i===0);if(strict?!alphas.get(n.el):!nodes.some(m=>m.r===r&&alphas.get(m.el))||!reached(r))fits=false;const round=rect(step.el.querySelector('.wk-back')),onward=rect(step.el.querySelector('.wk-forward')),bs=[rect(heading),rect(back),rect(step.el.querySelector('.wk-next')),round,onward,rect(progress)];if(!valid(bs,[round,onward]))fits=false;}
  ({view,road,focus,state}=saved);words();dimensions();fixed();return fits;
 }
 function setLow(value){
  tooLow=value;root.classList.toggle('w-is-too-low',value);root.dataset.tooLow=String(value);lowMessage.hidden=!value;
  for(const e of[chart,heading,back,key,progress,step.el])e.inert=value;
  if(value){for(let size=18;size>=15;size--){lowTitle.style.fontSize=size+'px';if(lowTitle.scrollWidth<=lowTitle.clientWidth&&lowMessage.scrollHeight<=fh-32)break;}root.dataset.moving='false';}
 }
 // The phone sets from the roomiest down (large cards, small cards, small cards without the key), first at full size and then,
 // from 360 px wide, with the crossroads compass shrinking until every road shows a card. True once one fits; otherwise the short layout.
 function* phoneLayouts(){
  for(const shrink of innerWidth<360?[false]:[false,true]){cardShrink=shrink;for(const choice of innerWidth<360?['small','bare']:['large','small','bare']){
   phoneSet=choice==='bare'?'small':choice;keyless=choice==='bare';short=false;phone=true;roadDiam=84.48;root.classList.remove('w-short');view='road';road=0;focus=-1;root.dataset.view='road';words();yield* dimensionSteps();if(rawRoadDiameter<roadMin)continue;
   view='cross';root.dataset.view='cross';words();yield* dimensionSteps();fixed();yield* planCrossSteps();yield 'cross-plan';const counts=C.map((c,r)=>nodes.filter((n,id)=>n.r===r&&crossPlan[id]?.shown).length);if(!short&&(innerWidth<360||counts.every(n=>n>0)))return true;
  }}
  cardShrink=false;keyless=false;short=true;phone=false;roadDiam=64;root.classList.add('w-short');return false;
 }
 function drain(job){let step;do step=job.next();while(!step.done);return step.value;}
 // Only where the measured layouts leave no room (sizes that fit keep their layout). On a phone held upright the road compass
 // may first shrink to 48 px, the short layout's crossroads compass, before the phone sets give way to the short layout.
 // The short layout then stays when every view still fits inside the frame without overlaps and every piece shows its card
 // once reached, even where a side road shows no card at the crossroads or a road's start shows a later card rather than
 // its first. True when there is still no room.
 function* roomFallback(){
  const replan=function*(){view='cross';focus=-1;root.dataset.view='cross';words();yield* dimensionSteps();fixed();yield* planCrossSteps();yield 'cross-plan';rememberCross();};
  if(innerWidth<720&&fh>=320){
   roadMin=48;if(yield* phoneLayouts()){rememberCross();return false;}
   roadMin=64;yield* replan();
  }
  if(lowRoom(false))return false;
  // In a very short frame the short layout's cards (72 px on their long side) can stand taller than the room above the road:
  // let them shrink to that room, down to 48 px, and test once more.
  view='road';road=0;focus=-1;words();yield* dimensionSteps();fixed();const room=Math.floor(rect(progress).y-44);
  if(room<72&&room>=48){shortMin=room;yield* replan();return !lowRoom(false);}
  view='cross';words();yield* dimensionSteps();fixed();return true;
 }
 function resizeNow(){
  if(dead)return;const wasLow=tooLow;resizing=true;setLow(false);stopRestFades();
  invalidatePlans();crossMemo=null;
  inkMeasures=new Map();textMeasures=new Map();markMeasures=new Map();pointMeasures=new Map();
  if(nodes.some(n=>!n.obj.querySelector('.wk-object').offsetWidth)){resizeRaf=requestAnimationFrame(resizeNow);return;}
  frameBounds=frame.getBoundingClientRect();roadFade=null;finishTurn();const saved={view,road,focus};fw=frame.clientWidth;fh=frame.clientHeight;short=fh<320;keyless=false;cardShrink=false;roadMin=64;shortMin=72;phone=innerWidth<720&&!short;roadDiam=short?64:phone?84.48:107.52;root.classList.toggle('w-short',short);
  let prepared=false;
  if(innerWidth<720&&!short)prepared=drain(phoneLayouts());
  if(!prepared){view='cross';focus=-1;root.dataset.view='cross';words();dimensions();fixed();if(!short&&!phone&&Math.max(...roadSizes.map(z=>Math.max(z.w,z.h)))<61.75){short=true;roadDiam=64;root.classList.add('w-short');words();dimensions();fixed();}planCross();}
  rememberCross();let lacksRoom=!lowRoom();if(lacksRoom)lacksRoom=drain(roomFallback());
  root.dataset.phoneSet=short?'short':phone?phoneSet+(keyless?'-no-key':''):'desktop';
  view=saved.view;road=saved.road;focus=saved.focus;root.dataset.view=view;root.dataset.road=view==='road'?C[road]:'';
  if(view==='road'){words();dimensions();fixed();}state=view==='cross'?crossState():target(road,focus);motion=null;cancelAnimationFrame(raf);root.classList.remove('w-seating');layout();setLow(lacksRoom);if(firstSeating){firstSeating=false;const initial=W.address.initial;if(initial.kind==='piece'){W._initialPiece=true;W.address.apply(()=>openPiece(initial.r,initial.f,true));W._initialPiece=false;}W.firstView(root,W.opened?[document.querySelector('.wk-stage-main'),...document.querySelectorAll('.wk-thumb:not([hidden])')]:tooLow?[]:nodes.filter(n=>n.shown).map(n=>n.obj));}else if(wasLow&&!tooLow){W.reseatPictures?.(nodes.filter(n=>n.shown).map(n=>n.obj));}resizing=false;if(view==='cross')W.address.settled();openQueuedPiece();settleMotion();queuePlans();
 }

 let resizeWork=null,resizeEpoch=0;
 function* prepareResize(saved){
  inkMeasures=new Map();textMeasures=new Map();markMeasures=new Map();pointMeasures=new Map();
  crossMemo=null;setLow(false);
  frameBounds=frame.getBoundingClientRect();roadFade=null;finishTurn();fw=frame.clientWidth;fh=frame.clientHeight;short=fh<320;keyless=false;cardShrink=false;roadMin=64;shortMin=72;phone=innerWidth<720&&!short;roadDiam=short?64:phone?84.48:107.52;root.classList.toggle('w-short',short);
  let prepared=false;
  if(innerWidth<720&&!short)prepared=yield* phoneLayouts();
  if(!prepared){view='cross';focus=-1;root.dataset.view='cross';words();yield* dimensionSteps();fixed();if(!short&&!phone&&Math.max(...roadSizes.map(z=>Math.max(z.w,z.h)))<61.75){short=true;roadDiam=64;root.classList.add('w-short');words();yield* dimensionSteps();fixed();}yield* planCrossSteps();yield 'cross-plan';}
  rememberCross();let lacksRoom=!lowRoom();if(lacksRoom)lacksRoom=yield* roomFallback();
  root.dataset.phoneSet=short?'short':phone?phoneSet+(keyless?'-no-key':''):'desktop';
  view=saved.view;road=saved.road;focus=saved.focus;root.dataset.view=view;root.dataset.road=view==='road'?C[road]:'';
  if(view==='road'){words();yield* dimensionSteps();fixed();}state=view==='cross'?crossState():target(road,focus);motion=null;
  layout();return {lacksRoom};
 }
 function resize(){
  if(dead)return;
  if(firstSeating){resizeNow();return;}
  const size=frame.clientWidth+'x'+frame.clientHeight;if(resizeWork?.size===size)return;
  W._fitStepperLabel(step.el.querySelector('.wk-next'));cancelAnimationFrame(resizeRaf);const epoch=++resizeEpoch;emptyFrames=0;
  if(resizeWork){resizeWork.scene.copy.remove();resizeWork=null;}
  pausePlans();invalidatePlans();cancelAnimationFrame(raf);motion=null;roadFade=null;stopRestFades();finishTurn();
  holdMotion();const saved={view,road,focus},wasLow=tooLow,scene=copyWorld(),restore=bindCopy(scene);
  resizing=true;planning=true;
  resizeWork={epoch,size,scene,wasLow,saved,job:prepareResize(saved),context:saveContext()};
  restore();planning=false;resizing=false;
  resizeRaf=requestAnimationFrame(resizePiece);
 }
 function resizePiece(){
  const work=resizeWork;if(!work||work.epoch!==resizeEpoch||dead)return;
  // The worker owns geometry, never an animation started between its slices.
  const restore=saveContext(),liveMotion=motion,liveFade=roadFade;
  const restoreLive=()=>{restore();motion=liveMotion;roadFade=liveFade;};
  work.context();motion=null;roadFade=null;resizing=true;planning=true;let result;
  try{const end=performance.now()+6;do{result=work.job.next();}while(!result.done&&performance.now()<end);
   if(!result.done){work.context=saveContext();return;}
   const geometry={fw,fh,phone,short,view,road,focus,state,crossPlan,crossSigns,morePlan,roadSizes,crossSizes,gaps,firsts,crossCentre,fixedBoxes,clipBase,freeTop,freeBottom,crossDiam,roadDiam,roadBase,progressBox,rawRoadDiameter,roadMin,shortMin,phoneSet,keyless,keyRoom,frameBounds,inkMeasures,textMeasures,markMeasures,pointMeasures,crossMemo};
   const facts=nodes.map(n=>Object.fromEntries(['bw','bh','rows','measure','inkWidth','crossCaptionFit','roadCaptionFit','shown'].map(k=>[k,n[k]]))),metrics=years.map(y=>y.metric),titleHTML=crossTitle.innerHTML,kindHTML=signs.map(e=>e.querySelector('.w-sign-kinds').innerHTML);
   restoreLive();planning=false;resizing=true;
   // Navigation during a yielded plan invalidates its saved route. Rebuild the
   // latest route at this size rather than committing the previous piece.
   if(view!==work.saved.view||road!==work.saved.road||focus!==work.saved.focus){work.scene.copy.remove();resizeWork=null;resizing=false;resize();return;}
   cancelAnimationFrame(raf);motion=null;roadFade=null;finishTurn();
   ({fw,fh,phone,short,view,road,focus,state,crossPlan,crossSigns,morePlan,roadSizes,crossSizes,gaps,firsts,crossCentre,fixedBoxes,clipBase,freeTop,freeBottom,crossDiam,roadDiam,roadBase,progressBox,rawRoadDiameter,roadMin,shortMin,phoneSet,keyless,keyRoom,frameBounds,inkMeasures,textMeasures,markMeasures,pointMeasures,crossMemo}=geometry);
   nodes.forEach((n,i)=>Object.assign(n,facts[i]));years.forEach((y,i)=>y.metric=metrics[i]);words(false);
   for(const [live,copy] of work.scene.map){
    if(live.matches?.('img,video,audio,source')||live.closest?.('.wk-object'))continue;
    for(const name of ['style','class','hidden','tabindex','aria-hidden','disabled','d','transform','width','height','cx','cy']){if(copy.hasAttribute(name))live.setAttribute(name,copy.getAttribute(name));else live.removeAttribute(name);}
    for(const [key,value] of Object.entries(copy.dataset))live.dataset[key]=value;
   }
   crossTitle.innerHTML=titleHTML;signs.forEach((e,i)=>e.querySelector('.w-sign-kinds').innerHTML=kindHTML[i]);layout();setLow(result.value.lacksRoom);
   if(work.wasLow&&!tooLow)W.reseatPictures?.(nodes.filter(n=>n.shown).map(n=>n.obj));
   work.scene.copy.remove();planWorld.host.remove();resizeWork=null;resizing=false;
   if(view==='cross')W.address.settled();openQueuedPiece();settleMotion();queuePlans();
  }catch(error){
   // A failed generator/commit is finished, not resumable. Never schedule it
   // again; release its isolated DOM and the idle promise, then report once.
   restoreLive();work.scene.copy.remove();planWorld?.host.remove();
   if(resizeWork===work)resizeWork=null;
   planning=false;resizing=false;root.dataset.moving=String(!!motion);settleMotion();
   throw error;
  }finally{if(resizeWork===work){restoreLive();planning=false;resizing=false;resizeRaf=requestAnimationFrame(resizePiece);}}
 }

 on(window,'pointermove',e=>{pointerPosition={x:e.clientX,y:e.clientY,touch:e.pointerType==='touch'};},{passive:true});
 on(document,'click',e=>{if(!root.contains(e.target)||!e.target.closest('.w-frame,.wk-stepper'))return;const outward=retargetRequest?!retargetRequest.toCross:turnMove&&!turnMove.toCross;if(outward&&!W.opened)goOn();});
 on(document,'click',e=>{const button=e.target.closest('.wk-next');if(!W.opened||!button||root.contains(button)||button.textContent.trim()!==W.word('crossroads'))return;pieceReturning=true;pieceReturnStarted=false;holdMotion();const n=nodes.find(n=>n.r===road&&n.i===focus);returningTile=n;if(n)n.el.disabled=true;},{capture:true});
 on(window,'resize',()=>{if(firstSeating)invalidatePlans();else resize();});
 const ro=new ResizeObserver(()=>{if(firstSeating){cancelAnimationFrame(resizeRaf);resizeRaf=requestAnimationFrame(resize);}else resize();});ro.observe(frame);
 on(window,'keydown',e=>{if(W.opened||!root.contains(e.target)&&e.target!==document.body)return;if(e.key==='Escape'){e.preventDefault();if(view==='road')cross();return;}if(!e.key.startsWith('Arrow'))return;e.preventDefault();if(view==='cross'){choose({ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3}[e.key]);return;}const forward=phone?'ArrowDown':'ArrowRight',backward=phone?'ArrowUp':'ArrowLeft';if(e.key===forward)advance(1);else if(e.key===backward)advance(-1);else choose((road+(e.key==='ArrowDown'||e.key==='ArrowRight'?1:3))%4);});
 on(frame,'wheel',e=>{if(e.ctrlKey||W.zoomed()||view!=='road'||W.opened)return;e.preventDefault();clearTimeout(wheelTimer);wheelTimer=setTimeout(()=>{wheelSum=0;},200);const d=Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX;wheelSum+=d*(e.deltaMode===1?40:e.deltaMode===2?(phone?fh:fw):1);const now=performance.now();if(Math.abs(wheelSum)>=100&&now-lastWheel>=300){lastWheel=now;const dir=Math.sign(wheelSum);wheelSum-=dir*100;advance(dir);}},{passive:false});
 on(frame,'dragstart',e=>e.preventDefault());
 on(frame,'pointermove',e=>{if(drag||view!=='cross'||e.pointerType==='touch')return;restPill();aimPointer={x:e.clientX,y:e.clientY};if(pointerRaf)return;pointerRaf=requestAnimationFrame(()=>{pointerRaf=0;if(view!=='cross'||!aimPointer)return;const f=frame.getBoundingClientRect(),a=Math.atan2(aimPointer.y-f.y-state.oy,aimPointer.x-f.x-state.ox)*180/Math.PI;let best=0,dist=Infinity;angles.forEach((v,r)=>{const d=Math.abs(((a-v-state.th+540)%360+360)%360-180);if(d<dist){dist=d;best=r;}});aim(best,true);});});
 on(frame,'pointerdown',e=>{if(turnMove&&!turnMove.step||pendingTurn||retargetRequest||view!=='road'||W.opened||e.target.closest('.wk-stepper,.w-back,.w-point,.w-compass')||e.button!==0)return;if(e.pointerType==='mouse')e.preventDefault();drag={id:e.pointerId,start:phone?e.clientY:e.clientX,last:phone?e.clientY:e.clientX,origin:phone?state.oy:state.ox,f:focus,moved:false,stepSwipe:!!motion};});
 on(window,'pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const pos=phone?e.clientY:e.clientX;drag.last=pos;if(drag.stepSwipe){drag.moved=Math.abs(pos-drag.start)>=20;return;}if(Math.abs(pos-drag.start)<5&&!drag.moved)return;if(!drag.moved){cancelAnimationFrame(raf);motion=null;roadFade=null;stopRestFades();}drag.moved=true;state[phone?'oy':'ox']=drag.origin+pos-drag.start;if(!dragRaf)dragRaf=requestAnimationFrame(()=>{dragRaf=0;layout();});});
 function release(e){if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.moved)return;suppressClick=performance.now()+80;if(d.stepSwipe){advance(d.last<d.start?1:-1);return;}cancelAnimationFrame(dragRaf);const travel=(d.f<0?0:firsts[road]+gaps[road]*d.f)-(d.last-d.start),near=travel<firsts[road]/2?-1:clamp(Math.round((travel-firsts[road])/gaps[road]),0,lists[road].length-1);focus=near;W.address.walk(road,focus);words();move(target(road,focus),300);}
 on(window,'pointerup',release);on(window,'pointercancel',release);on(frame,'click',e=>{if(e.detail>0&&performance.now()<suppressClick){e.preventDefault();e.stopImmediatePropagation();}},{capture:true});
 W.ready.then(()=>{readyForPlans=true;queuePlans();});
 const initial=W.address.initial;view=initial.kind==='cross'?'cross':'road';road=initial.r;focus=initial.f;root.dataset.view=view;
 function openQueuedPiece(){if(!queuedPiece)return;const target=queuedPiece;queuedPiece=null;if(W.address.current.kind==='piece'&&W.address.current.part===target.part)W.address.apply(()=>openPiece(target.r,target.f));}
 W.address.bind(target=>{const epoch=++navigationEpoch;queuedPiece=null;const run=()=>{if(dead||epoch!==navigationEpoch)return;W.address.apply(()=>{if(target.kind==='cross'){cross();return;}if(target.kind==='road'){if(view==='road'&&road===target.r&&focus===target.f&&!turnMove&&!retargetRequest)return;choose(target.r,target.f);return;}if(W.opened?.part===target.part&&!W._pieceClosing())return;if(turnMove||motion||pendingTurn||retargetRequest){queuedPiece=target;choose(target.r,target.f);return;}jumpTo({part:target.part},true);openPiece(target.r,target.f);});};if(W.opened){if(target.kind==='piece'&&W.opened.part===target.part&&!W._pieceClosing())return;W.address.apply(()=>W._closePiece()).then(run);}else run();});
 requestAnimationFrame(resize);
 live={destroy(){dead=true;cancelAnimationFrame(frameClockRaf);stopRestFades();planWorld?.host.remove();invalidatePlans();motion=null;pieceReturning=false;settleMotion();abort.abort();ro.disconnect();cancelAnimationFrame(raf);cancelAnimationFrame(resizeRaf);cancelAnimationFrame(pointerRaf);cancelAnimationFrame(hoverRaf);cancelAnimationFrame(dragRaf);clearTimeout(wheelTimer);clearTimeout(pillRest);step.destroy();}};
}
W.concept('winds',{deferPictures:true,mount,unmount(){live?.destroy();live=null;}});
})();
