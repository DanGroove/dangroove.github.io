(()=>{
'use strict';const W=window.WK,el=W.el;
W._paperTurn=async function(root,oldSheet,newSheet,part,from,to){
 if(!W._drawn(oldSheet)||!W._drawn(newSheet)){await W.idle();if(!W._drawn(oldSheet)||!W._drawn(newSheet))return;}
 const forward=to>from,low=Math.min(from,to),high=Math.max(from,to),views=part.book.views,closed=views[low].span===1,ending=views[high].span===1;
 const viewBox=root.getBoundingClientRect(),large=(views[from].span===2?oldSheet:newSheet).getBoundingClientRect();
 const height=large.height,pageWidth=height*part.book.page,width=pageWidth*2;
 const left=viewBox.width/2-pageWidth,top=(viewBox.height-height)/2;
 const overlay=el('div','wk-turn'),book=el('div','wk-turn-book'),leaf=el('div','wk-turn-leaf'),cast=el('div','wk-turn-cast'),shadow=el('div','wk-turn-shadow');
 Object.assign(overlay.style,{left:left+'px',top:top+'px',width:width+'px',height:height+'px',perspective:width*2.5+'px'});overlay.append(shadow,book);book.append(cast,leaf);
 const info=(view,side)=>{const v=views[view],single=v.span===1||v.pics.length===2,name=v.pics[v.pics.length===2&&side==='right'?1:0];return {name,src:W.pic(name).src,width:single?pageWidth:width,offset:single||side!=='right'?0:pageWidth};};
 const half=(view,side)=>{const node=el('div','wk-turn-under wk-turn-'+side),s=info(view,side),im=W.image(views[view].pics[views[view].pics.length===2&&side==='right'?1:0],part,{full:true,proxy:true});im.removeAttribute('data-wk-pic');W._unwait(im);Object.assign(im.style,{position:'absolute',left:-s.offset+'px',top:0,width:s.width+'px',height:height+'px',maxWidth:'none'});node.append(im);return node;};
 if(!closed)book.prepend(half(low,'left'));if(!ending)book.insertBefore(half(high,'right'),cast);
 const strips=[],tones=[],gutters=[],faces=[],count=12,step=pageWidth/count,bleed=1.2;let parent=leaf;
 const gutter=(node,x)=>{const g=el('span','wk-turn-gutter');g.style.width=width*.03+'px';g.style.left=x+'px';node.append(g);gutters.push(g);};
 for(const node of book.querySelectorAll('.wk-turn-under'))gutter(node,node.classList.contains('wk-turn-left')?pageWidth-width*.015:-width*.015);
 for(let j=0;j<count;j++){
  const strip=el('div','wk-turn-strip');strip.style.width=step+'px';parent.append(strip);parent=strip;strips.push(strip);
  for(const [back,view,side]of [[false,low,closed?'full':'right'],[true,high,'left']]){
   const piece=back?count-1-j:j,s=info(view,side),a=j?bleed/2:0,b=j<count-1?bleed/2:0,face=el('div','wk-turn-face'+(back?' wk-turn-back':' wk-turn-front')),tone=el('span','wk-turn-tone');
   Object.assign(face.style,{left:-a+'px',width:step+a+b+'px',backgroundImage:'url("'+s.src+'")',backgroundSize:s.width+'px '+height+'px',backgroundPosition:-(piece*step+s.offset-(back?b:a))+'px 0px'});W.backgroundPicture(face,s.name);face.append(tone);strip.append(face);faces.push(face);tones.push({node:tone,j,back});if(!j&&(back||!closed))gutter(face,(back?step+b:a)-width*.015);
  }
 }
 const clamp=x=>Math.max(0,Math.min(1,x)),ramp=x=>{x=clamp(x);return x*x*(3-2*x);};
 const offsets=[...new Set([.005,.02,.98,.995,...Array.from({length:61},(_,i)=>i/60)])].sort((a,b)=>a-b);
 const poses=offsets.map(q=>{const p=forward?q:1-q,bend=56*Math.sin(2*Math.PI*p),start=1-ramp((q-.005)/.015),end=ramp((q-.98)/.015),ink=1-start-end,angles=strips.map((_,j)=>-180*p+bend*(.5-j/(count-1)));let x=0,z=0;for(const a of angles){x+=step*Math.cos(a*Math.PI/180);z-=step*Math.sin(a*Math.PI/180);}const lift=clamp(z/pageWidth),distance=width*2.5;return {q,p,ink,angles,edge:x*distance/(distance-z),softness:.6+2.4*lift,shade:.38*Math.sin(Math.PI*p)*(1-.65*lift)};});
 cast.style.width=pageWidth*.1+'px';root.append(overlay);oldSheet.style.visibility='hidden';newSheet.style.visibility='hidden';
 const animations=[],timing={duration:900,easing:'cubic-bezier(.45,0,.25,1)',fill:'both'};
 const motion=(node,keyframes)=>{const a=node.animate(keyframes,timing);animations.push(a);return a;};
 const lowBox=(from===low?oldSheet:newSheet).getBoundingClientRect(),highBox=(from===high?oldSheet:newSheet).getBoundingClientRect(),startSlide=closed?lowBox.left-viewBox.left-left-pageWidth:0,endSlide=ending?highBox.left-viewBox.left-left:0;
 motion(book,{transform:(forward?[startSlide,endSlide]:[endSlide,startSlide]).map(x=>`translateX(${x}px)`)});
 for(const node of [...faces,...book.querySelectorAll('.wk-turn-under')])motion(node,poses.map(p=>({offset:p.q,opacity:p.ink})));
 const shadowAt=sheet=>{const r=sheet.getBoundingClientRect();return `translate(${r.left-viewBox.left-left}px,${r.top-viewBox.top-top}px) scale(${r.width/width},${r.height/height})`;};motion(shadow,{transform:[shadowAt(oldSheet),shadowAt(newSheet)],opacity:[.65,.65]});
 for(const g of gutters)motion(g,poses.map(p=>({offset:p.q,opacity:.35*(closed?p.p:ending?1-p.p:1)})));
 motion(cast,poses.map(p=>({offset:p.q,transform:`translateX(${p.edge-pageWidth*.05}px) scaleX(${p.softness})`,opacity:p.shade*p.ink})));
 for(const {node,j,back}of tones)motion(node,poses.map(p=>({offset:p.q,opacity:p.ink*.5*(1-Math.max(0,Math.cos(p.angles[j]*Math.PI/180)*(back?-1:1)))})));
 for(const [j,s]of strips.entries())motion(s,poses.map(p=>({offset:p.q,transform:`rotateY(${p.angles[j]-(j?p.angles[j-1]:0)}deg)`})));
 const oldFlat=oldSheet.cloneNode(true),newFlat=newSheet.cloneNode(true);W._unwait(oldFlat);W._unwait(newFlat);for(const [node,original]of [[oldFlat,oldSheet],[newFlat,newSheet]]){const r=original.getBoundingClientRect();node.removeAttribute('data-wk-pic');Object.assign(node.style,{visibility:'visible',position:'absolute',left:r.left-viewBox.left-left+'px',top:r.top-viewBox.top-top+'px',width:r.width+'px',height:r.height+'px',zIndex:3});await W._inheritPictures(node,original,{proxy:true});overlay.append(node);W._resumeFull(node);}
 motion(oldFlat,[{offset:0,opacity:1,easing:'steps(1,end)'},{offset:.02,opacity:0},{offset:1,opacity:0}]);motion(newFlat,[{offset:0,opacity:0,easing:'steps(1,end)'},{offset:.98,opacity:1},{offset:1,opacity:1}]);
 try{await W._track(animations[0].finished.catch(()=>{}));}finally{newSheet.style.visibility='';oldSheet.style.visibility='';W._handoffPictures(newFlat,newSheet);overlay.remove();W._resumeFull(newSheet);W._resumeFull(oldSheet);animations.forEach(a=>a.cancel());}
};
})();
