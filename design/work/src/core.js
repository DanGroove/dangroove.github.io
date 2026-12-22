(()=>{
'use strict';
const W=window.WK={},D=window.WK_DATA,S=window.WK_SIZES;
W.word=(key,values={})=>{let value=key.split('.').reduce((v,k)=>v[k],D.words);return typeof value==='string'?value.replace(/\{(\w+)\}/g,(_,k)=>String(values[k])):value;};
W.data=D;W.jobs=D.jobs;W.parts=[];const jobs=new Map(),parts=new Map();
for(const j of W.jobs){jobs.set(j.id,j);for(const p of j.parts){p.job=j;W.parts.push(p);parts.set(p.id,p);}}
W.job=id=>typeof id==='object'?id:jobs.get(id);W.part=id=>typeof id==='object'?id:parts.get(id);W.client=id=>D.clients[id];
const cardFiles=new Set(window.WK_CARDS||[]),fullFiles=new Map(),cardLoads=new Map(),pictureUsers=new Map(),backgroundUsers=new Map();
const cardPath=name=>'media/'+(cardFiles.has(name)?'card/':'')+name+'.webp';
W.cardMode=cardFiles.size>0;
const fullPath=name=>cardFiles.has(name)&&Math.max(S[name].w,S[name].h)<=292?cardPath(name):'media/'+name+'.webp';
W.pic=name=>{const p=S[name];if(!p)throw Error('Unknown picture: '+name);return {src:fullFiles.get(name)?.decoded?fullPath(name):cardPath(name),w:p.w,h:p.h};};
W.fullPic=name=>({...W.pic(name),src:fullPath(name)});
// A file that fails is forgotten, so the next picture that needs it asks again, and so does one that is still on the page (the header's script keeps the time).
const askAgain=(name,arrived)=>window.stgAgain?.(name,arrived?null:()=>{const wanted=[...pictureUsers.get(name)||[]].some(r=>r.full&&r.im.isConnected)||backgroundUsers.get(name)?.size;if(wanted&&!fullFiles.has(name))W.requestFull([name],'high');else window.stgAgain(name);});
W.requestFull=(names,priority='low')=>Promise.all(names.map(name=>{
 if(fullPath(name)===cardPath(name)&&decodedPictures.has(name))return Promise.resolve();
 let file=fullFiles.get(name);if(file){if(priority==='high'){file.im.fetchPriority='high';if(!file.arrived&&file.priority!=='high'){file.priority='high';const hint=document.createElement('link');hint.rel='preload';hint.as='image';hint.fetchPriority='high';hint.href=file.src;file.priorityHint=hint;document.head.append(hint);}}return file.done;}
 const im=new Image();let resolve;const done=new Promise(r=>resolve=r);file={im,name,priority,src:fullPath(name),asked:true,arrived:false,decoded:false,stalled:false,done};fullFiles.set(name,file);im.decoding='async';im.fetchPriority=priority;
 const finish=ok=>{if(file.arrived)return;file.arrived=true;file.decoded=ok;file.priorityHint?.remove();clearTimeout(file.timer);if(ok){for(const user of pictureUsers.get(name)||[])upgradePicture(user);for(const user of backgroundUsers.get(name)||[])user();}else fullFiles.delete(name);askAgain(name,ok);resolve();};
 im.onload=()=>im.decode().then(()=>finish(true),()=>finish(false));im.onerror=()=>finish(false);file.timer=setTimeout(()=>file.stalled=true,4000);im.src=file.src;return done;
}));
W.ensureCards=(names,priority='low')=>Promise.all(names.map(name=>{
 if(decodedPictures.has(name)||fullFiles.get(name)?.decoded)return Promise.resolve();
 const ready=card=>{const full=fullFiles.get(name);return full?Promise.race([card,full.done.then(()=>full.decoded?undefined:new Promise(()=>{}))]):card;};let r=cardLoads.get(name);if(r)return ready(r.done);const im=new Image();let resolve;const done=new Promise(r=>resolve=r);r={im,src:cardPath(name),arrived:false,stalled:false,done};cardLoads.set(name,r);im.fetchPriority=priority;im.decoding='async';
 const finish=ok=>{r.arrived=true;clearTimeout(r.timer);if(ok)decodedPictures.add(name);else cardLoads.delete(name);resolve();};im.onload=()=>im.decode().then(()=>finish(true),()=>finish(false));im.onerror=()=>finish(false);r.timer=setTimeout(()=>{r.stalled=true;resolve();},4000);im.src=r.src;return ready(done);
}));
W.firstPictures=part=>part.book?.views?.[0]?.pics||part.pics.slice(part.cover||0,(part.cover||0)+1);
W.prefetchPart=(part,priority='low')=>W.requestFull(W.firstPictures(W.part(part)),priority);
W.backgroundPicture=(node,name)=>{
 if(!backgroundUsers.has(name))backgroundUsers.set(name,new Set());
 const upgrade=()=>{const file=fullFiles.get(name);if(!file?.decoded||!node.isConnected||node.style.backgroundImage.includes(file.src))return;
 const over=W.el('div','wk-full-surface');Object.assign(over.style,{position:'absolute',inset:'0',backgroundImage:'url("'+file.src+'")',backgroundSize:node.style.backgroundSize,backgroundPosition:node.style.backgroundPosition,backgroundRepeat:'no-repeat',pointerEvents:'none',opacity:'0'});node.prepend(over);W._track(W._fadeOpacity(over).then(()=>{node.style.backgroundImage='url("'+file.src+'")';over.remove();}));backgroundUsers.get(name).delete(upgrade);
 };backgroundUsers.get(name).add(upgrade);if(fullFiles.get(name)?.decoded)upgrade();node._wkBackgroundCleanup=()=>backgroundUsers.get(name)?.delete(upgrade);
};
function upgradePicture(r,{from=0,start=document.timeline.currentTime}={}){
 const file=fullFiles.get(r.name);if(!file?.decoded||!r.im.isConnected||(r.im.getAttribute('src')||'').endsWith(file.src)||r.upgrading)return;
 if(!r.arrived){if(!r.asked){r.src=file.src;return;}r.src=file.src;r.im.src=file.src;r.im.decode().then(()=>arrive(r),()=>{});return;}if(!r.drawn||r.fading&&!r.full||getComputedStyle(r.im).visibility==='hidden'){r.upgradeWaiting=true;return;}
 r.upgradeWaiting=false;
 const im=r.im;if(!r.full){im.src=file.src;return;}
 r.upgrading=true;const over=im.cloneNode();over.removeAttribute('data-wk-pic');over.removeAttribute('data-wk-wait');over.classList.add('wk-full-image');over.setAttribute('aria-hidden','true');over.alt='';over.src=file.src;over.style.opacity=String(from);over.style.visibility='';im.after(over);
 const place=()=>{Object.assign(over.style,{position:'absolute',left:im.offsetLeft+'px',top:im.offsetTop+'px',width:getComputedStyle(im).width,height:getComputedStyle(im).height,maxWidth:'none',pointerEvents:'none'});};place();const ro=new ResizeObserver(place);ro.observe(im);
 W._track(W._fadeOpacity(over,{from,start,proxy:r.proxy}).then(()=>{im.src=file.src;over.remove();ro.disconnect();r.upgrading=false;}));
}

const imagesIn=root=>[...(root?.matches?.('img')?[root]:[]),...(root?.querySelectorAll?.('img:not(.wk-full-image)')||[])];
const namedImage=(root,name)=>imagesIn(root).find(im=>im.dataset.wkName===name);
const qualityOver=im=>im?.parentElement&&[...im.parentElement.children].find(e=>e!==im&&e.matches?.('.wk-full-image')&&e.dataset.wkName===im.dataset.wkName);
W._resumeFull=root=>{for(const im of imagesIn(root)){const r=im._wkArrival;if(r?.upgradeWaiting){const from=r.flightPhase||0;r.flightPhase=0;upgradePicture(r,{from,start:document.timeline.currentTime-from*250});}}};
W._inheritPictures=async(root,source,{proxy=false}={})=>{
 const records=[];for(const im of imagesIn(root)){const name=im.dataset.wkName;if(!name)continue;const src=namedImage(source,name),over=qualityOver(src),phase=over?+getComputedStyle(over).opacity:0;qualityOver(im)?.remove();
 const r={im,name,full:true,proxy,src:im.getAttribute('src'),owner:im,session:null,asked:true,arrived:true,drawn:true,cached:true,fading:false,upgradeWaiting:true,flightPhase:phase};im._wkArrival=r;imageRecords.add(r);if(!pictureUsers.has(name))pictureUsers.set(name,new Set());pictureUsers.get(name).add(r);records.push(r);
 }await Promise.all(records.filter(r=>!decodedPictures.has(r.name)&&!fullFiles.get(r.name)?.decoded).map(r=>r.im.decode().catch(()=>{})));
};
W._handoffPictures=(copy,destination)=>{for(const im of imagesIn(destination)){const name=im.dataset.wkName,r=im._wkArrival,source=namedImage(copy,name),file=fullFiles.get(name);if(!r||!source||!file?.decoded)continue;const over=qualityOver(source),full=(source.getAttribute('src')||'').endsWith(file.src);r.upgradeWaiting=false;
 if(full){im.src=file.src;continue;}im.src=source.currentSrc||source.src;const from=over?+getComputedStyle(over).opacity:0;upgradePicture(r,{from,start:document.timeline.currentTime-from*250});
 }};
W.lead=(job,craft)=>{job=W.job(job);return job?.parts.find(p=>p.craft===craft)||job?.parts[0];};
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
W.rm=()=>reducedMotion.matches;W.phone=()=>innerWidth<720;
// Pinched in, or zoomed with a trackpad: the wheel then moves around the page.
W.zoomed=()=>(window.visualViewport?.scale||1)>1.01;
// The grey and white checkerboard that stands for a see-through background: 18 by 32 squares over a 9:16 frame, white at the top left.
{const css=getComputedStyle(document.documentElement),tone=k=>css.getPropertyValue(k).trim();let d='';for(let y=0;y<32;y++)for(let x=(y+1)%2;x<18;x+=2)d+='M'+x+' '+y+'h1v1h-1z';document.documentElement.style.setProperty('--board','url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 32" preserveAspectRatio="none" shape-rendering="crispEdges"><rect width="18" height="32" fill="'+tone('--board-light')+'"/><path fill="'+tone('--board-dark')+'" d="'+d+'"/></svg>')+'")');}
W.el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const el=W.el;W.button=(label,fn,cls='wk-pill')=>{const b=el('button',cls,label);b.type='button';if(fn)b.addEventListener('click',fn);return b;};
W.svg=(markup,size,cls,view='0 0 24 24')=>{const t=document.createElement('template');t.innerHTML='<svg class="'+cls+'" viewBox="'+view+'" width="'+size+'" height="'+size+'" aria-hidden="true">'+markup+'</svg>';return t.content.firstChild;};
W.star=(size=24)=>W.svg('<path d="M12 0Q12 12 24 12Q12 12 12 24Q12 12 0 12Q12 12 12 0Z"/>',size,'wk-star');
W.chest=(size=30)=>W.svg('<path d="M-30 -34Q0 -56 30 -34Z M-18 -42v8M18 -42v8"/><rect x="-30" y="-34" width="60" height="34" rx="2"/><path d="M-18 -34V0M18 -34V0M-30 -22H30"/><rect x="-4.5" y="-27" width="9" height="10" rx="1.5" fill="var(--paper)"/>',size,'wk-chest','-32 -58 64 60');
W.chip=(id,{button=false}={})=>{const c=W.client(id);const e=el(button?'button':'span','wk-chip'+(c.outline?' wk-outline':''),c.name);if(button)e.type='button';e.style.setProperty('--wk-chip',c.chip);e.style.setProperty('--wk-chip-text',c.tx);return e;};
W.crafts=(list=[],{words=false,counts}={})=>{const e=el('ul','wk-crafts'+(words?' wk-crafts-words':''));e.setAttribute('aria-label',list.join(', '));for(const c of D.crafts){const li=el('li',list.includes(c)?'wk-on':'');if(words)li.textContent=c+(counts&&counts[c]!==undefined?' '+counts[c]:'');else li.title=c;e.append(li);}return e;};
W.crafts.list=D.crafts;W.crafts[Symbol.iterator]=()=>D.crafts[Symbol.iterator]();for(const method of ['map','forEach','filter','indexOf','includes','join','slice','reduce','flatMap','every','some','find','entries','keys','values'])W.crafts[method]=D.crafts[method].bind(D.crafts);D.crafts.forEach((c,i)=>W.crafts[i]=c);Object.defineProperty(W.crafts,'length',{value:4});W.craftOrder=D.crafts;
// App badges: Adobe's tiles are their letters; these apps' badges are their own marks.
let appMarkId=0;const appMarks={Fg:()=>W.svg('<path fill="#00B6FF" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z"/><path fill="#24CB71" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z"/><path fill="#FF7237" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z"/><path fill="#FF3737" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z"/><path fill="#874FFF" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z"/>',15.4,'wk-app-mark','0 0 38 57'),
 Sq:()=>W.svg('<path fill="currentColor" d="M22.655 8.719c-1.802-1.801-4.726-1.801-6.564 0l-7.351 7.35c-.45.45-.45 1.2 0 1.65.45.449 1.2.449 1.65 0l7.351-7.351c.899-.899 2.362-.899 3.264 0 .9.9.9 2.364 0 3.264l-7.239 7.239c.9.899 2.362.899 3.263 0l5.589-5.589c1.836-1.838 1.836-4.763.037-6.563zm-2.475 2.437c-.451-.45-1.201-.45-1.65 0l-7.354 7.389c-.9.899-2.361.899-3.262 0-.45-.45-1.2-.45-1.65 0s-.45 1.2 0 1.649c1.801 1.801 4.726 1.801 6.564 0l7.351-7.35c.449-.487.449-1.239.001-1.688zm-2.439-7.35c-1.801-1.801-4.726-1.801-6.564 0l-7.351 7.351c-.45.449-.45 1.199 0 1.649s1.2.45 1.65 0l7.395-7.351c.9-.899 2.371-.899 3.27 0 .451.45 1.201.45 1.65 0 .421-.487.421-1.199-.029-1.649h-.021zm-2.475 2.437c-.45-.45-1.2-.45-1.65 0l-7.351 7.389c-.899.9-2.363.9-3.265 0-.9-.899-.9-2.363 0-3.264l7.239-7.239c-.9-.9-2.362-.9-3.263 0L1.35 8.719c-1.8 1.8-1.8 4.725 0 6.563 1.801 1.801 4.725 1.801 6.564 0l7.35-7.351c.451-.488.451-1.238 0-1.688h.002z"/>',14,'wk-app-mark'),
 Pp:()=>{const id='wk-pp-'+(++appMarkId);return W.svg('<defs><linearGradient id="'+id+'a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F88744"/><stop offset="1" stop-color="#EA3400"/></linearGradient><linearGradient id="'+id+'b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#DD563E"/><stop offset="1" stop-color="#BA1F21"/></linearGradient></defs><circle cx="13.6" cy="12" r="9.4" fill="url(#'+id+'a)"/><rect x="1.4" y="6.2" width="11.6" height="11.6" rx="2.4" fill="url(#'+id+'b)"/><path fill="#fff" d="M4.9 8.9h3.3a2.4 2.4 0 0 1 0 4.8H6.6v1.6H4.9zm1.7 1.4v2h1.5a1 1 0 0 0 0-2z"/>',22,'wk-app-mark');}};
W.apps=(list=[])=>{const e=el('div','wk-apps');for(const app of list){const mark=appMarks[app],a=el('span','wk-app wk-app-'+app,mark?undefined:app);if(mark)a.append(mark());a.title=D.apps[app]||app;a.setAttribute('aria-label',a.title);a.setAttribute('role','img');e.append(a);}return e;};
W.header=()=>{const h=el('header','wk-header');const b=W.button(D.words.header[0],()=>W.toast(W.word('pageStub')),'wk-header-mark');b.innerHTML=window.WK_MARK;b.setAttribute('aria-label',D.words.header[0]);const links=el('nav','wk-header-links');links.setAttribute('aria-label',W.word('headerNav'));for(const name of D.words.header){const a=el('a','',name);a.href='#';if(name===D.words.header[2])a.setAttribute('aria-current','page');a.addEventListener('click',e=>{e.preventDefault();W.toast(W.word('pageStub'));});links.append(a);}h.append(b,links);return h;};
let toastTimer;W.toast=text=>{const e=document.getElementById('wk-toast');e.textContent=text;e.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.hidden=true,2400);};
let active=0;W._track=p=>{active++;return Promise.resolve(p).finally(()=>active--);};
W.animate=(e,frames,opts={})=>{if(W.rm())return Promise.resolve();const a=e.animate(frames,{duration:450,easing:'cubic-bezier(.2,.8,.2,1)',...opts});return W._track(a.finished.catch(()=>{}).then(()=>a.cancel()));};
W._picture=e=>e?.matches?.('img,[data-wk-pic]')?e:e?.querySelector?.('[data-wk-pic]');
let flightCleanup=null;
W.fly=(fromEl,toEl,{ms=500}={})=>W._track((async()=>{
 flightCleanup?.();const a=W._picture(fromEl),b=W._picture(toEl);if(!a||!b||W.rm())return;
 if(!W._drawn(fromEl)||!W._drawn(toEl))return;
 const av=a.style.visibility,bv=b.style.visibility,aq=a.tagName==='IMG'?qualityOver(a):null,bq=b.tagName==='IMG'?qualityOver(b):null,aqv=aq?.style.visibility,bqv=bq?.style.visibility;let copy=null,live=true;
 const clear=()=>{if(!live)return;live=false;a.style.visibility=av;b.style.visibility=bv;if(aq)aq.style.visibility=aqv;if(bq)bq.style.visibility=bqv;if(copy)W._handoffPictures(copy,b);W._resumeFull(a);W._resumeFull(b);if(copy){copy.getAnimations().forEach(animation=>animation.cancel());copy.remove();}if(flightCleanup===clear)flightCleanup=null;};flightCleanup=clear;b.style.visibility='hidden';if(bq)bq.style.visibility='hidden';
 try{
  if(!W.cardMode)await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));if(!live)return;
  const image=b.tagName==='IMG'?b:b.querySelector('img');if(image&&!image.complete&&!(W.cardMode&&(decodedPictures.has(image.dataset.wkName)||fullFiles.get(image.dataset.wkName)?.decoded)))await Promise.race([image.decode().catch(()=>{}),new Promise(r=>setTimeout(r,800))]);if(!live)return;
  const ar=a.getBoundingClientRect(),br=b.getBoundingClientRect();if(!ar.width||!br.width)return;
  copy=a.cloneNode(true);if(a.tagName==='IMG'){const im=copy;copy=el('div');Object.assign(im.style,{position:'absolute',inset:'0',width:'100%',height:'100%',maxWidth:'none',maxHeight:'none',objectFit:getComputedStyle(a).objectFit,objectPosition:getComputedStyle(a).objectPosition});copy.append(im);}W._unwait(copy);copy.removeAttribute('id');copy.removeAttribute('data-wk-pic');copy.className=(typeof copy.className==='string'?copy.className:'')+' wk-flight';copy.setAttribute('aria-hidden','true');
  const cs=getComputedStyle(a);Object.assign(copy.style,{left:ar.left+'px',top:ar.top+'px',width:ar.width+'px',height:ar.height+'px',objectFit:cs.objectFit,objectPosition:cs.objectPosition,overflow:cs.overflow,borderRadius:cs.borderRadius,outline:cs.outline,padding:cs.padding,background:cs.background,color:cs.color,font:cs.font,visibility:'visible'});
  const sourceImages=a.querySelectorAll?.('img')||[],copyImages=copy.querySelectorAll?.('img')||[];sourceImages.forEach((im,i)=>{const style=getComputedStyle(im);Object.assign(copyImages[i].style,{objectFit:style.objectFit,objectPosition:style.objectPosition});});copy.querySelectorAll?.('video,iframe').forEach(v=>v.remove());
  await W._inheritPictures(copy,a);a.style.visibility='hidden';if(aq)aq.style.visibility='hidden';document.body.append(copy);W._resumeFull(copy);copy.scrollTop=a.scrollTop;
  await W.animate(copy,[{transform:'translate(0,0) scale(1,1)'},{transform:`translate(${br.left-ar.left}px,${br.top-ar.top}px) scale(${br.width/ar.width},${br.height/ar.height})`}],{duration:ms});
 }finally{clear();}
})());
const observer=new ResizeObserver(entries=>{for(const {target}of entries)target._wkFit?.();});
const imageRecords=new Set(),decodedPictures=new Set();let imageSession=null;
const onScreen=e=>{if(!e?.isConnected)return false;const r=e.getBoundingClientRect();if(!r.width||!r.height||r.right<=0||r.bottom<=0||r.left>=innerWidth||r.top>=innerHeight)return false;for(let n=e;n&&n.nodeType===1;n=n.parentElement){const c=getComputedStyle(n);if(c.display==='none'||c.visibility==='hidden'||n!==e&&+c.opacity===0)return false;}return true;};
// The 250 ms arrival clock describes painted opacity. Divide out an ancestor's
// entrance instead of multiplying two ramps; keep a per-frame ceiling as well.
const opacityFades=new Set();let opacityFrame=null;const opacityParents=new Map();
const parentOpacity=e=>{if(!e)return 1;if(opacityParents.has(e))return opacityParents.get(e);const value=+getComputedStyle(e).opacity*parentOpacity(e.parentElement);opacityParents.set(e,value);return value;};
W._composeOpacity=()=>{opacityParents.clear();for(const paint of opacityFades)paint();};
W._fadeOpacity=(owner,{instant=false,start=document.timeline.currentTime,spur=null,strength=1,from=0,proxy=false}={})=>{
 if(instant||W.rm()){owner.style.opacity='1';if(spur)spur.style.strokeOpacity=String(strength);return Promise.resolve();}
 return new Promise(resolve=>{let parentAtStart=1;for(let e=owner.parentElement;e;e=e.parentElement)parentAtStart*=+getComputedStyle(e).opacity;let previous=from*parentAtStart,frameStart=previous,last=null,first=null,done=false;
 const paint=t=>{if(done)return false;if(!owner.isConnected){done=true;opacityFades.delete(paint);resolve();return false;}if(t!==undefined&&t!==last){frameStart=previous;last=t;if(first===null)first=t;if(opacityFrame!==t){opacityParents.clear();opacityFrame=t;}}if(last===null)return true;const parent=parentOpacity(owner.parentElement);
 const desired=Math.max(from,Math.min(1,(last-first)/250)),visible=Math.min(desired,parent,frameStart+.085),alpha=parent?Math.min(1,visible/parent):desired;previous=visible;owner.style.opacity=String(alpha);if(spur)spur.style.strokeOpacity=String(alpha*strength);
 if(desired>=1&&alpha>=.99999&&(parent>=.99999||parent<=.00001)){done=true;opacityFades.delete(paint);owner.style.opacity='1';resolve();return false;}return true;};
 opacityFades.add(paint);const tick=t=>{if(paint(t))requestAnimationFrame(tick);};requestAnimationFrame(tick);});
};
const paintArrival=(r,instant=false,start=document.timeline.currentTime)=>{if(r.drawn)return r.fade||Promise.resolve();if(!r.arrived||r.owner._wkPictures?.some(x=>!x.arrived))return Promise.resolve();if(r.reseat&&!r.reseat.released){if(r.reseat.records.every(x=>x.arrived))r.reseat.release();return Promise.resolve();}const owner=r.owner,group=owner._wkPictures||[r],card=owner.closest('.w-card');if(card&&(card._wkLeaving||card.closest('.c-winds')?.dataset.moving==='true'&&+card.style.opacity<.5)){r.releaseLater=true;return Promise.resolve();}if(r.releaseLater)instant=false;for(const x of group){x.drawn=true;x.releaseLater=false;x.fading=!instant&&!W.rm();}owner.dataset.wkWait='';const fade=W._fadeOpacity(owner,{instant,start,spur:r.spur,strength:r.spurBase});for(const x of group)if(x.full&&x.upgradeWaiting)upgradePicture(x);const done=fade.then(()=>{for(const x of group){x.fading=false;if(x.upgradeWaiting)upgradePicture(x);}});for(const x of group)x.fade=done;return done;};
const windPictures=new WeakMap();
W._showPictures=card=>{let pictures=windPictures.get(card);if(!pictures){pictures=[...card.querySelectorAll('img')];windPictures.set(card,pictures);}for(const im of pictures){const r=im._wkArrival;if(r?.releaseLater)paintArrival(r,r.cached);}};
const releaseOthers=s=>{if(!s||s.released)return;s.released=true;for(const r of s.records)if(!r.asked)askPicture(r,'low');};
const releaseFirst=s=>{if(!s||s.firstReleased)return;s.firstReleased=true;clearTimeout(s.cap);const start=document.timeline.currentTime,fades=[];for(const r of s.first)if(r.arrived)fades.push(paintArrival(r,r.cached,start));releaseOthers(s);Promise.all(fades).then(()=>s.resolve());};
const arrive=r=>{if(r.arrived)return;r.arrived=true;r.cached=r.cached||(!r.waited&&decodedPictures.has(r.name));clearTimeout(r.stallTimer);if(r.im.naturalWidth)decodedPictures.add(r.name);if(fullFiles.get(r.name)?.decoded)r.upgradeWaiting=true;const s=r.session;if(s?.retired){if(r.im.isConnected)paintArrival(r,r.cached);return;}if(s?.first.has(r)&&!s.firstReleased){if(r.direct)paintArrival(r,r.cached);if([...s.first].every(x=>x.arrived))releaseFirst(s);}else paintArrival(r,r.cached);};
function askPicture(r,priority='low'){if(r.asked)return;r.asked=true;r.im.fetchPriority=priority;r.im.loading='eager';if(!r.arrived)r.stallTimer=setTimeout(()=>{r.stalled=true;},4000);r.im.src=r.src;if(decodedPictures.has(r.name)||cardFiles.has(r.name)&&fullFiles.get(r.name)?.decoded&&r.src===fullPath(r.name)){r.cached=true;arrive(r);}else if(r.im.complete&&r.im.naturalWidth){if(decodedPictures.has(r.name)){r.cached=true;arrive(r);}else r.im.decode().catch(()=>{}).then(()=>arrive(r));}}
W._beginImages=(root,defer=false)=>{if(imageSession){imageSession.retired=true;clearTimeout(imageSession.cap);imageSession.resolve();}let resolve;const done=new Promise(r=>resolve=r);imageSession={root,defer,records:[],first:new Set(),released:!defer,firstReleased:false,resolve,done};return imageSession;};
W.firstView=(root,objects)=>{const s=imageSession;if(!s||s.root!==root||s.seated)return;s.seated=true;const allowed=objects?new Set(objects.flatMap(e=>[...e.querySelectorAll('img')])):null;for(const r of s.records)if(allowed?allowed.has(r.im):onScreen(r.owner))s.first.add(r);for(const r of s.first)askPicture(r,'high');s.cap=setTimeout(()=>releaseFirst(s),800);if([...s.first].every(r=>r.arrived))releaseFirst(s);};
W._imagesMounted=s=>{if(!s.seated&&!s.defer)W.firstView(s.root);return s.done;};
W._pressImages=()=>{if(imageSession)imageSession.pressed=true;releaseOthers(imageSession);};
document.addEventListener('pointerdown',e=>{if(e.target.closest('.cx'))W._pressImages();},true);document.addEventListener('keydown',e=>{if(e.target.closest('.cx')||e.target===document.body&&imageSession?.root&&!imageSession.root.hidden)W._pressImages();},true);
W._pictureOwner=(root,owner=root)=>{const rs=[...root.querySelectorAll('img')].map(im=>im._wkArrival).filter(Boolean);if(!rs.length)return;owner._wkPictures=rs;for(const r of rs){r.owner.style.opacity='';r.owner=owner;owner.dataset.wkWait='';}owner.style.opacity=rs.every(r=>r.drawn)?'1':'0';};
W.pictureSpur=(root,spur,strength)=>{const r=root.querySelector('img')?._wkArrival;if(!r)return;r.spur=spur;r.spurBase=strength??(+getComputedStyle(spur).strokeOpacity||.43);spur.style.strokeOpacity=r.drawn?String(r.spurBase):'0';};
W._drawn=e=>{const rs=[...(e?.matches?.('img')?[e]:[]),...(e?.querySelectorAll?.('img')||[])].map(im=>im._wkArrival).filter(Boolean);return rs.every(r=>r.drawn&&!r.fading);};
W._unwait=e=>{for(const n of [e,...e.querySelectorAll('[data-wk-wait]')]){if(n.hasAttribute('data-wk-wait'))n.style.opacity='1';n.removeAttribute('data-wk-wait');if(n._wkArrival){n._wkArrival.drawn=true;n._wkArrival.fading=false;}}};
Object.defineProperty(W,'pending',{get:()=>[...new Set([...imageRecords].filter(r=>r.asked&&!r.arrived&&r.im.isConnected).map(r=>r.src.slice(6)).concat([...fullFiles.values(),...cardLoads.values()].filter(r=>!r.arrived).map(r=>r.src.slice(6))))]});
W.reseatPictures=objects=>{
 const records=objects.flatMap(e=>[...e.querySelectorAll('img')].map(im=>im._wkArrival).filter(Boolean));if(!records.length)return;
 let resolve;const done=new Promise(r=>resolve=r),gate={records,released:false,release(){if(gate.released)return;gate.released=true;clearTimeout(gate.cap);const start=document.timeline.currentTime;Promise.all(records.filter(r=>r.arrived).map(r=>paintArrival(r,false,start))).then(resolve);}};
 for(const r of records){r.reseat=gate;r.drawn=false;r.owner.style.opacity='0';if(r.spur)r.spur.style.strokeOpacity='0';}
 gate.cap=setTimeout(()=>gate.release(),800);if(records.every(r=>r.arrived))gate.release();W._track(done);
};
W._requestImage=im=>{if(W._initialPiece)return;if(im?._wkArrival)askPicture(im._wkArrival,'low');};
W.image=(name,part,{defer=false,full=false,proxy=false}={})=>{const s=W.pic(name),im=el('img');im.width=s.w;im.height=s.h;im.style.aspectRatio=s.w+'/'+s.h;im.alt=part.picNames?.[part.pics.indexOf(name)]||W.word('imageName',{label:part.label,title:part.job.title});im.loading='lazy';im.decoding='async';im.draggable=false;im.setAttribute('data-wk-pic','');im.dataset.wkWait='';im.style.opacity='0';const session=imageSession?.root?.isConnected&&(!W.opened||W._initialPiece)?imageSession:null,r={im,name,full,proxy,direct:full&&W._initialPiece&&W.cardMode,src:s.src,owner:im,session,asked:false,arrived:false,drawn:false,cached:false};im.dataset.wkName=name;im._wkArrival=r;if(!pictureUsers.has(name))pictureUsers.set(name,new Set());pictureUsers.get(name).add(r);if(full)W.requestFull([name],'high');requestAnimationFrame(()=>r.waited=true);imageRecords.add(r);session?.records.push(r);im.addEventListener('load',()=>{const decode=()=>im.decode().catch(()=>{}).then(()=>arrive(r));if(session&&session.firstReleased&&!session.first.has(r)&&!session.pressed)session.done.then(decode);else decode();},{once:true});im.addEventListener('error',()=>arrive(r),{once:true});if(!defer&&(!session?.defer||session.released))askPicture(r,'low');return im;};
new MutationObserver(records=>{for(const record of records)for(const node of record.removedNodes){if(node.nodeType!==1||node.isConnected)continue;for(const im of [node,...node.querySelectorAll('img')])if(im._wkArrival){imageRecords.delete(im._wkArrival);pictureUsers.get(im._wkArrival.name)?.delete(im._wkArrival);clearTimeout(im._wkArrival.stallTimer);}node._wkBackgroundCleanup?.();for(const e of node.querySelectorAll('.wk-turn-face'))e._wkBackgroundCleanup?.();if(node.matches('.wk-thing'))observer.unobserve(node);for(const thing of node.querySelectorAll('.wk-thing'))observer.unobserve(thing);}}).observe(document.body,{childList:true,subtree:true});
// A loader over something on its way: three dots after a short wait (none if it arrives first), faded out once it's done.
W.loader=(host,{delay=250}={})=>{const e=W.el('span','wk-loader');e.setAttribute('role','status');e.setAttribute('aria-label',W.word('loading'));e.append(W.el('i'),W.el('i'),W.el('i'));let shown=false,over=false;const show=()=>{if(over||!host.isConnected)return;host.append(e);e.getBoundingClientRect();e.classList.add('wk-on');shown=true;},timer=delay>0?setTimeout(show,delay):(show(),0);return ()=>{if(over)return;over=true;clearTimeout(timer);if(!shown)return;e.classList.remove('wk-on');setTimeout(()=>e.remove(),220);};};
// Lottie animations (lottie-web 5.12.2, light build, in pieces/lottie) load on first use; each animation's JSON is fetched once and parsed per player.
let lottieLib=null,lottieNow=null;const lottieFiles=new Map(),lottieTexts=new Map();
W.lottieLib=()=>lottieLib??=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='pieces/lottie/lottie_light.min.js';s.onload=()=>window.lottie?resolve(lottieNow=window.lottie):reject(Error('lottie'));s.onerror=()=>{lottieLib=null;s.remove();reject(Error('lottie'));};document.head.append(s);});
W.lottieData=name=>{if(!lottieFiles.has(name))lottieFiles.set(name,fetch('media/'+name).then(r=>{if(!r.ok)throw Error(name);return r.text();}).then(text=>{lottieTexts.set(name,text);return text;},e=>{lottieFiles.delete(name);throw e;}));return lottieFiles.get(name);};
W.lottieNow=()=>lottieNow;W.lottieText=name=>lottieTexts.get(name);
W.playMark=part=>{if(part.play===false)return null;const mark=el('span','wk-play-mark');mark.append(W.svg('<path d="M7 4l12 8-12 8Z"/>',14,'wk-play-icon'));if(Array.isArray(part.play))Object.assign(mark.style,{left:part.play[0]*100+'%',top:part.play[1]*100+'%',right:'auto',bottom:'auto',transform:'translate(-50%,-50%)'});return mark;};
// A picture of two things side by side (before and after) carries a name over each half; the picture's own alt names both.
W._sides=names=>{const sides=el('div','wk-sides');sides.setAttribute('aria-hidden','true');for(const n of names)sides.append(el('span','wk-eyebrow',n));return sides;};
W.thing=(part,{align='center',long,pic,shadow=true,full=false}={})=>{
 part=W.part(part);pic??=part.cover||0;const name=part.pics[pic]||part.pics[0],size=name?W.pic(name):{w:16,h:9},natural=part.kind!=='long',object=part.objects?.[pic]||part.object,kind=object==='video'&&!name?'tv':object,device=['screen','phone','laptop','tv'].includes(kind),video=part.kind==='video'||object==='video';
 const root=el('div','wk-thing'+(align==='bottom'||align==='bottom left'?' wk-bottom':'')+(align==='bottom left'||align==='center left'?' wk-left':'')+(natural?'':' wk-long')),obj=el('div','wk-object wk-object-'+kind+(natural?' wk-natural':''));root.append(obj);
 const edge=['flyer','booklet','report'].includes(kind)||kind==='post'&&part.pics.length>1?3:0;if(edge){obj.style.marginBottom=edge+'px';obj.style.marginRight=edge+'px';}let ratio=size.w/size.h;
 if(!natural){if(kind==='screen')ratio=1.31;else if(kind==='laptop')ratio=1.58;else if(kind==='tv')ratio=1.62;else if(kind==='phone')ratio=9/19.5;else if(kind==='email')ratio=3/4;}
 if(shadow)obj.append(el('span','wk-contact'));
 if(kind==='flyer'||kind==='post'&&part.pics.length>1)obj.append(el('span','wk-paper-second'));
 if(kind==='booklet'||kind==='report')obj.append(el('span','wk-page-edges'));
 const face=el('div','wk-face'+(part.board?' wk-on-board':''));let frame=null,neck=null,foot=null;
 if(name)face.append(W.image(name,part,{full}));if(name&&full&&part.sides)face.append(W._sides(part.sides));if(!name){const card=el('div','wk-title-card');card.setAttribute('data-wk-pic','');card.append(el('strong','',part.job.title));if(part.length)card.append(el('span','wk-eyebrow',part.length));face.append(card);}
 if(device||kind==='email'){frame=el('div','wk-device');face.setAttribute('data-wk-pic','');face.querySelector('img')?.removeAttribute('data-wk-pic');frame.append(face);neck=el('span','wk-device-neck');foot=el('span','wk-device-foot');obj.append(frame,neck,foot);}else obj.append(face);
 if(video){const play=W.playMark(part);if(play)face.append(play);}
 const dimensions=sw=>{const sh=sw/ratio,b=kind==='tv'?5:6,fw=sw+2*b,fh=sh+2*b;if(kind==='phone')return {w:fw,h:fh,fw,fh};if(kind==='laptop'){const w=fw/.88,stand=Math.max(3,w*.035);return {w,h:fh+stand,fw,fh,stand};}const stand=Math.max(6,fw*(kind==='tv'?.08:.15));return {w:fw,h:fh+stand,fw,fh,stand};};
 root._wkFit=()=>{const r=root.getBoundingClientRect();if(!r.width||!r.height)return;let w,h;
  if(natural&&device){let lo=0,hi=Math.max(long||r.width,long||r.height)*Math.max(2,ratio*2);for(let i=0;i<45;i++){const mid=(lo+hi)/2,d=dimensions(mid),fits=long?Math.max(d.w,d.h)<=long:d.w<=r.width&&d.h<=r.height;if(fits)lo=mid;else hi=mid;}const d=dimensions(lo);w=d.w;h=d.h;Object.assign(frame.style,{inset:'auto',left:(w-d.fw)/2+'px',top:'0px',width:d.fw+'px',height:d.fh+'px'});if(kind!=='phone'){const footHeight=kind==='laptop'?d.stand:Math.max(2,w*(kind==='tv'?.015:.025));Object.assign(foot.style,{left:kind==='laptop'?'0px':'34%',width:kind==='laptop'?'100%':'32%',height:footHeight+'px',bottom:'0px'});Object.assign(neck.style,{bottom:footHeight+'px',height:Math.max(0,d.stand-footHeight+2)+'px'});}}
  else if(natural&&kind==='video'){const max=long||Infinity;let lo=0,hi=Math.max(long||r.width,long||r.height)*Math.max(2,ratio*2);for(let i=0;i<45;i++){const sw=(lo+hi)/2,fw=sw+2,fh=sw/ratio+2;if((long?Math.max(fw,fh)<=max:fw<=r.width&&fh<=r.height))lo=sw;else hi=sw;}w=lo+2;h=lo/ratio+2;}
  else{if(long){w=ratio>=1?long:long*ratio;h=w/ratio;}else{w=Math.min(r.width-edge,(r.height-edge)*ratio);h=w/ratio;}}
  obj.style.width=w+'px';obj.style.height=h+'px';obj.style.setProperty('--wk-card-w',face.clientWidth+'px');const card=face.querySelector('.wk-title-card');if(card)card.style.setProperty('--wk-card-w',face.clientWidth+'px');
 };
 W._pictureOwner(root,obj);observer.observe(root);root._wkFit();return root;
};
W.arrow=(direction='right')=>{const s=W.svg('<path d="M1 5h12M9 1l4 4-4 4"/>',14,'wk-arrow','0 0 14 10');s.style.transform='rotate('+({right:0,down:90,left:180,up:270}[direction]||0)+'deg)';return s;};
// Part 3 shared control: remove this helper and its call to restore the old label size.
const sharedStepperLabel=true;
const stepperFonts=new Map();let stepperLabels;
function fitStepperLabel(next){
 if(!sharedStepperLabel)return;
 const style=getComputedStyle(next),width=next.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight),key=[width,style.fontFamily,style.fontWeight].join('|');
 if(width<=0)return;
 if(!stepperFonts.has(key)){
  if(!stepperLabels){const labels=[W.word('crossroads'),...W.data.crafts.map((craft,r)=>W.word('head',{direction:W.data.words.directions[r],craft}))];
   for(const craft of W.data.crafts){const list=W.parts.filter(p=>p.craft===craft).sort((a,b)=>b.job.date.localeCompare(a.job.date)||W.jobs.indexOf(a.job)-W.jobs.indexOf(b.job));list.forEach((p,i)=>{const name=i>0&&list[i-1].job.id===p.job.id?p.label:p.job.title;labels.push(W.word('next',{name}),name);});labels.push(craft);}stepperLabels=[...new Set(labels)];
  }
  const probe=el('div');Object.assign(probe.style,{position:'fixed',left:'0',top:'0',visibility:'hidden',pointerEvents:'none',width:width+'px',fontFamily:style.fontFamily,fontWeight:style.fontWeight,lineHeight:'1.15',whiteSpace:'normal',textWrap:'balance'});
  const labels=stepperLabels.map(text=>{const label=el('span','',text);label.style.display='block';probe.append(label);return label;});document.body.append(probe);
  const fits=label=>label.scrollWidth<=width+.5&&label.getBoundingClientRect().height<=2*parseFloat(probe.style.fontSize)*1.15+.5;
  let size=12;for(const candidate of [14,13,12]){probe.style.fontSize=candidate+'px';if(labels.every(fits)){size=candidate;break;}}
  probe.style.fontSize=size+'px';const overflow=new Set(labels.filter(label=>!fits(label)).map(label=>label.textContent));
  probe.remove();stepperFonts.set(key,{size,overflow});
 }
 const {size,overflow}=stepperFonts.get(key),label=next.querySelector('.wk-next-label'),full=next._wkLabel||'';
 next.style.fontSize=size+'px';if(label)label.textContent=overflow.has(full)&&next._wkShort?next._wkShort:full;
}

W._fitStepperLabel=fitStepperLabel;
// With onForward the bar is three buttons: a back arrow, the pill (arrow 'none' makes it a name) and a next arrow, the arrows fixed either side of the pill.
W.stepper=(root,opts={})=>{
 const e=el('div','wk-stepper'),back=W.button('',()=>opts.onBack?.(),'wk-round wk-back'),next=W.button('',()=>opts.onNext?.(),'wk-next'),label=el('span','wk-next-label');back.append(W.arrow('left'));next.append(label);e.append(back,next);
 const forward=opts.onForward?W.button('',()=>opts.onForward?.(),'wk-round wk-forward'):null;if(forward){forward.append(W.arrow());e.append(forward);}root.append(e);
 const fitLabel=()=>fitStepperLabel(next),observer=new ResizeObserver(fitLabel);observer.observe(next);
 const set=o=>{Object.assign(opts,o);const named=opts.arrow==='none';next.dataset.direction=named?'none':opts.arrow||'right';next.classList.toggle('wk-next-named',named);next._wkLabel=opts.label||'';next._wkShort=opts.shortLabel||'';label.textContent=next._wkLabel;next.querySelector('svg')?.remove();next.append(W.arrow(named?'right':opts.arrow));next.disabled=!!opts.nextDisabled;back.setAttribute('aria-label',opts.backLabel||W.word('back'));back.disabled=!!opts.backDisabled;back.hidden=!!opts.backHidden;if(forward){forward.setAttribute('aria-label',opts.forwardLabel||W.word('forward'));forward.hidden=!!opts.forwardHidden;}e.hidden=!!opts.hidden;fitLabel();};set(opts);return {el:e,set,destroy(){observer.disconnect();e.remove();}};
};
W.idle=async()=>{for(let tries=0;tries<400;tries++){await new Promise(r=>setTimeout(r,20));const waiting=[...imageRecords].some(r=>r.asked&&r.im.isConnected&&(!r.arrived&&!r.stalled||r.fading&&onScreen(r.owner)));if(active===0&&!waiting&&![...fullFiles.values(),...cardLoads.values()].some(r=>!r.arrived&&!r.stalled)){await new Promise(r=>requestAnimationFrame(r));return;}}throw Error('Kit animation did not settle');};
W._concepts={};W._failures={};W.concept=(id,definition)=>{W._concepts[id]=definition;};W._failed=(id,error)=>{W._failures[id]=String(error);};
let resolveReady;W.ready=new Promise(r=>resolveReady=r);W._ready=resolveReady;W.opened=null;
})();
