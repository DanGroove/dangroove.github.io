(()=>{
'use strict';const W=window.WK,el=W.el;
// Flip books. Every view of a book shares one page size, snapped to the screen's pixel grid, so the cover glides into the spreads without a jump.
// A turn draws the pages exactly as the resting sheets do (pictures, fold shade or punched holes, paper, page edges), so nothing blinks when it starts or lands.
const NS='http://www.w3.org/2000/svg',node=(tag,a)=>{const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);return e;};
const dpr=()=>window.devicePixelRatio||1,snap=x=>Math.round(x*dpr())/dpr(),clamp=x=>Math.max(0,Math.min(1,x)),n2=x=>Math.round(x*100)/100;
W._coil=part=>part.binding==='coil';
// A spread is bound in the middle, a cover or a loose sheet on its left, the back cover on its right.
const bound=(part,i)=>part.book.views[i].span===2?'middle':part.book.mode==='booklet'&&i>0?'right':'left';
// Coil binding to scale: four holes an inch along the bound edge (8.5 in for a landscape letter page, 7.5 in for a 16:9 page, 11 in for a portrait page), each 0.175 in from the edge.
const coilSpec=(part,h)=>{const inches=part.book.page<1?11:part.book.page>1.5?7.5:8.5,pitch=h*.25/inches,count=Math.floor((inches-.45)/.25)+1;return {pitch,count,first:(h-(count-1)*pitch)/2,d:pitch*.7,hole:pitch*.29,wire:pitch*.24};};
const overhang=part=>W._coil(part)&&part.book.mode==='sheets'?(c=>c.d+c.wire)(coilSpec(part,1)):0;
// How many page heights wide the book gets at its widest.
W._bookReach=part=>part.book.page*(part.book.mode==='booklet'?2:1)+overhang(part);
W._pageHeight=(read,part)=>{const r=read.getBoundingClientRect();return Math.min(r.height*(part.book.mode==='booklet'&&!W.phone()?.86:1),r.width/W._bookReach(part));};
// A view's box in the reading area: the page height, page width and position, all on whole screen pixels.
W._viewBox=(read,part,i)=>{const r=read.getBoundingClientRect(),h=snap(W._pageHeight(read,part)),P=snap(h*part.book.page),width=P*part.book.views[i].span,over=overhang(part)*h,left=snap(r.left+(r.width-width-over)/2+over)-r.left,top=snap(r.top+(r.height-h)/2)-r.top;return {left,top,width,height:h,P,h};};

// The coil: each loop's front half runs from its hole over the bound edge; past an edge with no page beside it the back half shows too.
const wires=(part,h,{left=false,right=false}={})=>{
 const c=coilSpec(part,h),X=c.d+c.wire*2,s=node('svg',{class:'wk-coil wk-dress',viewBox:`${n2(-X)} 0 ${n2(2*X)} ${n2(h)}`,'aria-hidden':'true'});Object.assign(s.style,{width:2*X+'px',height:h+'px',marginLeft:-X+'px'});
 const curve=(y,a,b)=>{let d='';for(let k=0;k<=8;k++){const phi=a+(b-a)*k/8;d+=(k?'L':'M')+n2(c.d*Math.cos(phi))+' '+n2(y+c.pitch*phi/(2*Math.PI));}return d;};
 let front='',backL='',backR='';for(let k=0;k<c.count;k++){const y=c.first+k*c.pitch;front+=curve(y,0,Math.PI);backL+=curve(y,Math.PI,1.5*Math.PI);backR+=curve(y,1.5*Math.PI,2*Math.PI);}
 const path=(d,cls,width,dx=0,dy=0)=>{const p=node('path',{d,class:cls,'stroke-width':n2(width)});if(dx||dy)p.setAttribute('transform',`translate(${n2(dx)} ${n2(dy)})`);return p;};
 const gl=node('g',{class:'wk-coil-under'}),gr=node('g',{class:'wk-coil-under'});gl.append(path(backL,'wk-coil-back',c.wire*.9));gr.append(path(backR,'wk-coil-back',c.wire*.9));gl.style.opacity=left?'1':'0';gr.style.opacity=right?'1':'0';
 s.append(gl,gr,path(front,'wk-coil-shade',c.wire*1.1,c.pitch*.1,c.pitch*.16),path(front,'wk-coil-wire',c.wire),path(front,'wk-coil-shine',c.wire*.32,-c.wire*.18,-c.wire*.22));return s;
};
const holes=(part,h,xs,width)=>{const c=coilSpec(part,h),s=node('svg',{class:'wk-holes wk-dress',viewBox:`0 0 ${n2(width)} ${n2(h)}`,'aria-hidden':'true'});Object.assign(s.style,{width:width+'px',height:h+'px'});for(const x of xs)for(let k=0;k<c.count;k++)s.append(node('circle',{cx:n2(x),cy:n2(c.first+k*c.pitch),r:n2(c.hole)}));return s;};
// What a view draws over its pictures: the fold's shade on a spread, or the punched holes (and, on a resting sheet, the coil).
const dress=(box,part,i,b,sheet)=>{
 for(const e of box.querySelectorAll(':scope>.wk-dress'))e.remove();const v=part.book.views[i],where=bound(part,i);
 if(!W._coil(part)){if(v.span===2)for(const side of ['l','r']){const g=el('span','wk-fold wk-fold-'+side+' wk-dress');g.style.left=(side==='l'?b.P-12:b.P)+'px';box.append(g);}return;}
 const c=coilSpec(part,b.h);box.append(holes(part,b.h,where==='middle'?[b.P-c.d,b.P+c.d]:where==='left'?[c.d]:[b.P-c.d],b.P*v.span));
 if(sheet){const s=wires(part,b.h,{left:where==='left',right:where==='right'});s.style.left=(where==='left'?0:b.P)+'px';box.append(s);}
};
W._sheet=(part,i)=>{const v=part.book.views[i],sheet=el('div','wk-reading-sheet'+(v.pics.length===2?' wk-reading-spread':''));for(const n of v.pics)sheet.append(W.image(n,part,{full:true}));W._pictureOwner(sheet);sheet.dataset.view=i;if(part.book.mode==='sheets'&&!W._coil(part)&&i===part.book.views.length-1&&part.pages<=part.pics.length)sheet.style.boxShadow='8px 12px 26px var(--tone-18)';return sheet;};
W._placeSheet=(read,sheet,part,i)=>{const b=W._viewBox(read,part,i);Object.assign(sheet.style,{left:b.left+'px',top:b.top+'px',width:b.width+'px',height:b.height+'px'});sheet._wkBox=b;dress(sheet,part,i,b,true);return b;};

// A flat copy of a view's pages as its sheet shows them right now, for the leaf and the pages under it.
const shownSrc=im=>{const over=im&&[...im.parentElement.children].find(e=>e!==im&&e.matches('.wk-full-image')&&e.dataset.wkName===im.dataset.wkName);return over&&+getComputedStyle(over).opacity>=.5?over.currentSrc||over.src:im?.currentSrc||im?.src;};
const layer=(part,i,b,sheet)=>{const v=part.book.views[i],l=el('div','wk-turn-pages'+(v.pics.length===2?' wk-reading-spread':''));Object.assign(l.style,{width:b.P*v.span+'px',height:b.h+'px'});const shown=[...sheet.querySelectorAll('img[data-wk-name]:not(.wk-full-image)')];for(const n of v.pics){const im=el('img');im.alt='';im.draggable=false;im.src=shownSrc(shown.find(e=>e.dataset.wkName===n))||W.pic(n).src;l.append(im);}dress(l,part,i,b,false);return l;};
const blank=(part,b)=>{const l=el('div','wk-turn-pages wk-turn-blank');Object.assign(l.style,{width:b.P+'px',height:b.h+'px'});const c=coilSpec(part,b.h);l.append(holes(part,b.h,[b.P-c.d],b.P));return l;};
const decoded=root=>Promise.all([...root.querySelectorAll('img')].map(im=>im.decode().catch(()=>{})));

// The leaf: twelve strips chained from the binding, each with a front and a back face, so the page bends like paper as it turns. Each face reaches a little under its neighbours (the bleed) so no seam shows between them.
const leafOf=(leaf,P,front,back,bleed=1/dpr())=>{
 const count=12,xs=Array.from({length:count+1},(_,j)=>snap(j*P/count)),strips=[],tones=[];let parent=leaf;
 for(let j=0;j<count;j++){
  const w=xs[j+1]-xs[j],strip=el('div','wk-turn-strip');strip.style.width=w+'px';if(j)strip.style.left=xs[j]-xs[j-1]+'px';parent.append(strip);parent=strip;strips.push(strip);
  for(const side of [front,back]){
   const isBack=side===back,a=j?bleed:0,b=j<count-1?bleed:0,face=el('div','wk-turn-face'+(isBack?' wk-turn-back':' wk-turn-front')),l=side.make(),tone=el('span','wk-turn-tone');
   // Front faces show the page right of the binding from the left; back faces show the page that lands left of it, mirrored back by the face's own turn.
   Object.assign(face.style,{left:-a+'px',width:w+a+b+'px'});l.style.left=-(isBack?side.offset+P-xs[j+1]-b:side.offset+xs[j]-a)+'px';face.append(l,tone);strip.append(face);tones.push({node:tone,j,back:isBack});
  }
 }
 return {xs,strips,tones};
};
const posesOf=({forward,xs,strips,P,distance,sweep,bendAt})=>Array.from({length:61},(_,k)=>k/60).map(q=>{
 const p=forward?q:1-q,bend=bendAt(p),angles=strips.map((_,j)=>-sweep*p+bend*(.5-j/(strips.length-1)));let x=0,z=0;
 for(const [j,a] of angles.entries()){const s=xs[j+1]-xs[j];x+=s*Math.cos(a*Math.PI/180);z-=s*Math.sin(a*Math.PI/180);}
 return {q,p,angles,edge:x*distance/(distance-z),lift:clamp(z/P)};
});
const animateLeaf=(motion,{strips,tones},poses)=>{
 for(const {node,j,back} of tones)motion(node,poses.map(p=>({offset:p.q,opacity:.5*(1-Math.max(0,Math.cos(p.angles[j]*Math.PI/180)*(back?-1:1)))})));
 for(const [j,s] of strips.entries())motion(s,poses.map(p=>({offset:p.q,transform:`rotateY(${Math.round((p.angles[j]-(j?p.angles[j-1]:0))*1000)/1000}deg)`})));
};

// A booklet turn (folded, or coil-bound like 1 King): the leaf turns over the binding while the book slides when it opens or closes, so each view ends centred.
W._paperTurn=async function(root,oldSheet,newSheet,part,from,to){
 if(!W._drawn(oldSheet)||!W._drawn(newSheet)){await W.idle();if(!W._drawn(oldSheet)||!W._drawn(newSheet))return;}
 const views=part.book.views,forward=to>from,low=Math.min(from,to),high=Math.max(from,to),closed=views[low].span===1,ending=views[high].span===1,coil=W._coil(part);if(closed&&ending)return;
 const sheetOf=i=>i===from?oldSheet:newSheet,book=W._viewBox(root,part,closed?high:low),P=book.P,h=book.h,width=2*P;
 const slideAt=p=>(closed?(1-p)*(W._viewBox(root,part,low).left-book.left-P):0)+(ending?p*(W._viewBox(root,part,high).left-book.left):0),slide=[`translateX(${slideAt(forward?0:1)}px)`,`translateX(${slideAt(forward?1:0)}px)`];
 const overlay=el('div','wk-turn'),scene=el('div','wk-turn-book'),base=el('div','wk-turn-base'),leaf=el('div','wk-turn-leaf'),cast=el('div','wk-turn-cast');
 Object.assign(overlay.style,{left:book.left+'px',top:book.top+'px',width:width+'px',height:h+'px',perspective:width*2.5+'px'});overlay.append(scene);
 const under=(i,side)=>{const n=el('div','wk-turn-under wk-turn-'+side),l=layer(part,i,book,sheetOf(i));l.style.left=(side==='right'?-P:0)+'px';n.append(l);return n;};
 scene.append(base);if(!closed)scene.append(under(low,'left'));if(!ending)scene.append(under(high,'right'));scene.append(cast,leaf);
 const parts=leafOf(leaf,P,{make:()=>layer(part,low,book,sheetOf(low)),offset:views[low].span===2?P:0},{make:()=>layer(part,high,book,sheetOf(high)),offset:0});
 const poses=posesOf({forward,xs:parts.xs,strips:parts.strips,P,distance:width*2.5,sweep:180,bendAt:p=>(coil?30:56)*Math.sin(2*Math.PI*p)});
 const covered=p=>clamp(-p.edge/P),uncovered=p=>clamp(p.edge/P);
 let art=null;if(coil){art=wires(part,h,{left:closed,right:ending});art.style.left=P+'px';overlay.append(art);}
 await decoded(overlay);if(!root.isConnected)return;
 oldSheet.style.visibility='hidden';newSheet.style.visibility='hidden';root.append(overlay);
 const animations=[],timing={duration:900,easing:'cubic-bezier(.45,0,.25,1)',fill:'both'},motion=(n,k)=>{const a=n.animate(k,timing);animations.push(a);return a;};
 motion(scene,{transform:slide});
 if(closed||ending)motion(base,poses.map(p=>{const l=closed?P-P*covered(p):0,r=ending?P+P*uncovered(p):width;return {offset:p.q,left:l+'px',width:Math.max(0,r-l)+'px'};}));
 animateLeaf(motion,parts,poses);
 cast.style.width=P*.1+'px';motion(cast,poses.map(p=>({offset:p.q,transform:`translateX(${p.edge-P*.05}px) scaleX(${.6+2.4*p.lift})`,opacity:.38*Math.sin(Math.PI*p.p)*(1-.65*p.lift)})));
 if(art){motion(art,{transform:slide});const [gl,gr]=art.querySelectorAll('.wk-coil-under');if(closed)motion(gl,poses.map(p=>({offset:p.q,opacity:1-covered(p)})));if(ending)motion(gr,poses.map(p=>({offset:p.q,opacity:1-uncovered(p)})));}
 try{await W._track(animations[0].finished.catch(()=>{}));}finally{newSheet.style.visibility='';oldSheet.style.visibility='';overlay.remove();W._resumeFull(newSheet);W._resumeFull(oldSheet);animations.forEach(a=>a.cancel());}
};

// A cubic-bezier easing as a function, to tell where an eased animation is at a given moment.
const bezier=(x1,y1,x2,y2)=>t=>{let lo=0,hi=1;for(let i=0;i<32;i++){const u=(lo+hi)/2;if(3*(1-u)*(1-u)*u*x1+3*(1-u)*u*u*x2+u*u*u<t)lo=u;else hi=u;}const u=(lo+hi)/2;return 3*(1-u)*(1-u)*u*y1+3*(1-u)*u*u*y2+u*u*u;};
// The view for a coil turn rides one bump over the turn: it eases up from 0 to 1 in a half cosine, may hold, and eases back down to 0 in another, so it starts and stops without a jolt. The scale drops by A times the bump and the stack slides right by B times it, so the zoom and the slide move together as one camera.
// moments: {t, left, fit} at even times from 0 to 1 (left: how far the sheet reaches left of the coil; fit: the largest scale at which the sheet and the stack fit in the reading area then).
// Of the bumps that keep everything in the reading area, it takes the one whose stack corners move slowest at their fastest, zooming out at most a fiftieth more than the widest moment needs (or any amount, when that can't be done).
const coilCamera=(moments,{P,h,lead,spare})=>{
 const n=moments.length,N=40,need=moments.map(o=>1-o.fit),most=Math.max(0,...need),far=moments.map(o=>o.left);
 // ramp[i][j]: how far a half-cosine ramp i/N long has got by the j-th moment (counted from the start; from the end for the way down).
 const ramp=Array.from({length:N},(_,i)=>i?moments.map(o=>o.t>=i/N?1:(1-Math.cos(Math.PI*o.t*N/i))/2):null),bumpAt=(i,k,j)=>moments[j].t<i/N?ramp[i][j]:moments[j].t<=k/N?1:ramp[N-k][n-1-j];
 const plan=cap=>{let best=null;
  for(let i=1;i<N;i++)for(let k=i;k<N;k++){
   const speed=Math.max(N/i,N/(N-k));let A=0,B=0;
   for(let j=1;j<n-1&&A<=cap;j++)if(need[j]>0){const v=bumpAt(i,k,j);A=v>0?Math.max(A,need[j]/v):Infinity;}
   if(!(A<=cap)||best&&speed*A*Math.max(P,h)/2>=best.cost)continue;
   for(let j=1;j<n-1;j++){const v=bumpAt(i,k,j),lo=lead+(1-A*v)*far[j];if(lo>0)B=v>0?Math.max(B,lo/v):Infinity;}
   const cost=speed*Math.max(Math.hypot(B,A*h/2),Math.hypot(B-A*P,A*h/2));
   if(!isFinite(cost)||best&&cost>=best.cost)continue;
   let fits=true;for(let j=1;j<n-1&&fits;j++){const v=bumpAt(i,k,j);fits=B*v<=spare+A*v*P+.5;}
   if(fits)best={cost,A,B,i,k};
  }
  return best;};
 const best=plan(most*1.02+.002)||plan(Infinity);
 if(best)return moments.map((o,j)=>{const v=j&&j<n-1?bumpAt(best.i,best.k,j):0;return {offset:o.t,s:1-best.A*v,tx:best.B*v};});
 return moments.map(o=>{const s=o.fit;return {offset:o.t,s,tx:Math.min(Math.max(0,lead+s*o.left),spare+(1-s)*P)};});
};
const turnEase=[.45,0,.25,1];

// A coil-bound stack of loose sheets turns the way a real one does: the top sheet lifts off the stack, swings over the coil and on round to the back, where the stack hides it; going back, the sheet before it comes round from behind the stack and lands on top. While the sheet is out to the side the view pulls back, about as far as it takes to keep the whole sheet in the reading area, easing out from the start of the turn and back in by its end.
W._coilFlip=async function(root,oldSheet,newSheet,part,from,to){
 if(!W._drawn(oldSheet)||!W._drawn(newSheet)){await W.idle();if(!W._drawn(oldSheet)||!W._drawn(newSheet))return;}
 const forward=to>from,turning=forward?from:to,moving=forward?oldSheet:newSheet,stack=forward?newSheet:oldSheet,b=W._viewBox(root,part,turning),P=b.P,h=b.h,D=P*5,ox=P/2,oy=h/2;
 const overlay=el('div','wk-turn wk-turn-coil'),clip=el('div','wk-turn-clip'),scene=el('div','wk-turn-book'),leaf=el('div','wk-turn-leaf'),cast=el('div','wk-turn-cast');
 Object.assign(overlay.style,{left:b.left+'px',top:b.top+'px',width:P+'px',height:h+'px',transformOrigin:'0 50%'});Object.assign(clip.style,{perspective:D+'px',perspectiveOrigin:ox+'px '+oy+'px'});clip.append(scene);scene.append(cast,leaf);overlay.append(clip);
 // Seen nearly edge-on, a sheet squeezes its strips thin, so they overlap by more.
 const parts=leafOf(leaf,P,{make:()=>layer(part,turning,b,moving),offset:0},{make:()=>blank(part,b),offset:0},3);
 const poses=posesOf({forward,xs:parts.xs,strips:parts.strips,P,distance:D,sweep:285,bendAt:p=>22*Math.sin(2*Math.PI*p)});
 const art=wires(part,h,{left:true});art.style.left='0px';overlay.append(art);const ready=decoded(overlay);
 // Where each pose draws, as the eye sees it: the free edge, how far the sheet reaches left of the coil and how much taller its near end looks.
 const c=coilSpec(part,h),wire=c.d+c.wire*2,shapeOf=angles=>{let x=0,z=0,edge=0,left=wire,tall=1;for(const [j,a] of angles.entries()){const s=parts.xs[j+1]-parts.xs[j];x+=s*Math.cos(a*Math.PI/180);z-=s*Math.sin(a*Math.PI/180);const k=D/(D-z);edge=ox+(x-ox)*k;left=Math.max(left,-edge);tall=Math.max(tall,k);}return {edge,left,tall,lift:clamp(z/P)};},shapes=poses.map(p=>shapeOf(p.angles));
 // The view runs on the clock, not on the sheet's easing: it eases out from the moment the turn starts and back in until it ends, so it never has to rush to keep up with the sheet's fastest stretch. At every moment the sheet and the stack stay inside the reading area.
 const r=root.getBoundingClientRect(),m=8,roomW=Math.max(r.width-2*m,P+wire),roomH=Math.max(r.height-2*m,h),from0=Math.min(m,b.left-wire),to0=Math.max(r.width-m,b.left+P),eased=bezier(...turnEase);
 const clock=Array.from({length:116},(_,k)=>{const f=eased(k/115)*60,i=Math.min(59,Math.floor(f)),o=shapeOf(poses[i].angles.map((a,j)=>a+(poses[i+1].angles[j]-a)*(f-i)));return {t:k/115,left:o.left,fit:Math.min(1,roomW/(o.left+P),roomH/(h*o.tall))};});
 const camera=coilCamera(clock,{P,h,lead:from0-b.left,spare:to0-b.left-P}).map(o=>({offset:o.offset,transform:`translateX(${n2(o.tx)}px) scale(${Math.round(o.s*1e4)/1e4})`}));
 // Once the sheet is past the coil's far side it is behind the stack, so only what shows beside the coil is drawn; just past three quarters of the way round it is out of sight, and the turn ends there.
 const far=4*Math.max(P,h),all=`polygon(${-far}px ${-far}px,${far}px ${-far}px,${far}px ${far}px,${-far}px ${far}px)`,beside=`polygon(${-far}px ${-far}px,0px ${-far}px,0px ${far}px,${-far}px ${far}px)`;
 await ready;if(!root.isConnected)return;
 const stackArt=stack.querySelector('.wk-coil');moving.style.visibility='hidden';if(stackArt)stackArt.style.visibility='hidden';stack.style.transformOrigin='0 50%';root.append(overlay);
 const animations=[],timing={duration:1150,easing:`cubic-bezier(${turnEase})`,fill:'both'},motion=(n,k,how=timing)=>{const a=n.animate(k,how);animations.push(a);return a;},clocked={...timing,easing:'linear'};
 animateLeaf(motion,parts,poses);motion(overlay,camera,clocked);motion(stack,camera,clocked);motion(clip,poses.map(p=>({offset:p.q,clipPath:p.angles[0]<-180?beside:all})));
 cast.style.width=P*.1+'px';motion(cast,poses.map((p,i)=>{const th=-p.angles[0],o=shapes[i];return {offset:p.q,transform:`translateX(${n2(Math.max(0,o.edge)-P*.05)}px) scaleX(${.6+2.4*o.lift})`,opacity:th>0&&th<90?.38*Math.sin(Math.PI*th/90)*(1-.65*o.lift):0};}));
 try{await W._track(animations[0].finished.catch(()=>{}));}finally{moving.style.visibility='';if(stackArt)stackArt.style.visibility='';stack.style.transformOrigin='';overlay.remove();W._resumeFull(newSheet);W._resumeFull(oldSheet);animations.forEach(a=>a.cancel());}
};
})();
