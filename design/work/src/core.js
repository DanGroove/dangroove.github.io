(()=>{
'use strict';
const W=window.WK={},D=window.WK_DATA,S=window.WK_SIZES;
W.word=(key,values={})=>{let value=key.split('.').reduce((v,k)=>v[k],D.words);return typeof value==='string'?value.replace(/\{(\w+)\}/g,(_,k)=>String(values[k])):value;};
W.data=D;W.jobs=D.jobs;W.parts=[];const jobs=new Map(),parts=new Map();
for(const j of W.jobs){jobs.set(j.id,j);for(const p of j.parts){p.job=j;W.parts.push(p);parts.set(p.id,p);}}
W.job=id=>typeof id==='object'?id:jobs.get(id);W.part=id=>typeof id==='object'?id:parts.get(id);W.client=id=>D.clients[id];
W.pic=name=>{const p=S[name];if(!p)throw Error('Unknown picture: '+name);return {src:'media/'+name+'.webp',w:p.w,h:p.h};};
W.lead=(job,craft)=>{job=W.job(job);return job?.parts.find(p=>p.craft===craft)||job?.parts[0];};
W.rm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;W.phone=()=>innerWidth<720;
W.el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const el=W.el;W.button=(label,fn,cls='wk-pill')=>{const b=el('button',cls,label);b.type='button';if(fn)b.addEventListener('click',fn);return b;};
W.svg=(markup,size,cls,view='0 0 24 24')=>{const t=document.createElement('template');t.innerHTML='<svg class="'+cls+'" viewBox="'+view+'" width="'+size+'" height="'+size+'" aria-hidden="true">'+markup+'</svg>';return t.content.firstChild;};
W.star=(size=24)=>W.svg('<path d="M12 0Q12 12 24 12Q12 12 12 24Q12 12 0 12Q12 12 12 0Z"/>',size,'wk-star');
W.chest=(size=30)=>W.svg('<path d="M-30 -34Q0 -56 30 -34Z M-18 -42v8M18 -42v8"/><rect x="-30" y="-34" width="60" height="34" rx="2"/><path d="M-18 -34V0M18 -34V0M-30 -22H30"/><rect x="-4.5" y="-27" width="9" height="10" rx="1.5" fill="var(--paper)"/>',size,'wk-chest','-32 -58 64 60');
W.chip=(id,{button=false}={})=>{const c=W.client(id);const e=el(button?'button':'span','wk-chip'+(c.outline?' wk-outline':''),c.name);if(button)e.type='button';e.style.setProperty('--wk-chip',c.chip);e.style.setProperty('--wk-chip-text',c.tx);return e;};
W.crafts=(list=[],{words=false,counts}={})=>{const e=el('ul','wk-crafts'+(words?' wk-crafts-words':''));e.setAttribute('aria-label',list.join(', '));for(const c of D.crafts){const li=el('li',list.includes(c)?'wk-on':'');if(words)li.textContent=c+(counts&&counts[c]!==undefined?' '+counts[c]:'');else li.title=c;e.append(li);}return e;};
W.crafts.list=D.crafts;W.crafts[Symbol.iterator]=()=>D.crafts[Symbol.iterator]();for(const method of ['map','forEach','filter','indexOf','includes','join','slice','reduce','flatMap','every','some','find','entries','keys','values'])W.crafts[method]=D.crafts[method].bind(D.crafts);D.crafts.forEach((c,i)=>W.crafts[i]=c);Object.defineProperty(W.crafts,'length',{value:4});W.craftOrder=D.crafts;
W.apps=(list=[])=>{const e=el('div','wk-apps');for(const app of list){const a=el('span','wk-app wk-app-'+app,app);a.title=D.apps[app]||app;a.setAttribute('aria-label',a.title);e.append(a);}return e;};
W.header=()=>{const h=el('header','wk-header');const b=W.button(D.words.header[0],()=>W.toast(W.word('pageStub')),'wk-header-mark');b.innerHTML=window.WK_MARK;b.setAttribute('aria-label',D.words.header[0]);const links=el('nav','wk-header-links');links.setAttribute('aria-label',W.word('headerNav'));for(const name of D.words.header){const a=el('a','',name);a.href='#';if(name===D.words.header[2])a.setAttribute('aria-current','page');a.addEventListener('click',e=>{e.preventDefault();W.toast(W.word('pageStub'));});links.append(a);}h.append(b,links);return h;};
let toastTimer;W.toast=text=>{const e=document.getElementById('wk-toast');e.textContent=text;e.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.hidden=true,2400);};
let active=0;W._track=p=>{active++;return Promise.resolve(p).finally(()=>active--);};
W.animate=(e,frames,opts={})=>{if(W.rm())return Promise.resolve();const a=e.animate(frames,{duration:450,easing:'cubic-bezier(.2,.8,.2,1)',...opts});return W._track(a.finished.catch(()=>{}).then(()=>a.cancel()));};
W._picture=e=>e?.matches?.('img,[data-wk-pic]')?e:e?.querySelector?.('[data-wk-pic]');
let flightCleanup=null;
W.fly=(fromEl,toEl,{ms=500}={})=>W._track((async()=>{
 flightCleanup?.();const a=W._picture(fromEl),b=W._picture(toEl);if(!a||!b||W.rm())return;
 if(!W._drawn(fromEl)||!W._drawn(toEl))return;
 const av=a.style.visibility,bv=b.style.visibility;let copy=null,live=true;
 const clear=()=>{if(!live)return;live=false;a.style.visibility=av;b.style.visibility=bv;if(copy){copy.getAnimations().forEach(animation=>animation.cancel());copy.remove();}if(flightCleanup===clear)flightCleanup=null;};flightCleanup=clear;b.style.visibility='hidden';
 try{
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));if(!live)return;
  const image=b.tagName==='IMG'?b:b.querySelector('img');if(image&&!image.complete)await Promise.race([image.decode().catch(()=>{}),new Promise(r=>setTimeout(r,800))]);if(!live)return;
  const ar=a.getBoundingClientRect(),br=b.getBoundingClientRect();if(!ar.width||!br.width)return;
  copy=a.cloneNode(true);W._unwait(copy);copy.removeAttribute('id');copy.removeAttribute('data-wk-pic');copy.className=(typeof copy.className==='string'?copy.className:'')+' wk-flight';copy.setAttribute('aria-hidden','true');
  const cs=getComputedStyle(a);Object.assign(copy.style,{left:ar.left+'px',top:ar.top+'px',width:ar.width+'px',height:ar.height+'px',objectFit:cs.objectFit,objectPosition:cs.objectPosition,overflow:cs.overflow,borderRadius:cs.borderRadius,outline:cs.outline,padding:cs.padding,background:cs.background,color:cs.color,font:cs.font,visibility:'visible'});
  const sourceImages=a.querySelectorAll?.('img')||[],copyImages=copy.querySelectorAll?.('img')||[];sourceImages.forEach((im,i)=>{const style=getComputedStyle(im);Object.assign(copyImages[i].style,{objectFit:style.objectFit,objectPosition:style.objectPosition});});copy.querySelectorAll?.('video').forEach(v=>v.remove());
  a.style.visibility='hidden';document.body.append(copy);copy.scrollTop=a.scrollTop;
  await W.animate(copy,[{transform:'translate(0,0) scale(1,1)'},{transform:`translate(${br.left-ar.left}px,${br.top-ar.top}px) scale(${br.width/ar.width},${br.height/ar.height})`}],{duration:ms});
 }finally{clear();}
})());
const observer=new ResizeObserver(entries=>{for(const {target}of entries)target._wkFit?.();});
const imageRecords=new Set(),decodedPictures=new Set();let imageSession=null;
const onScreen=e=>{if(!e?.isConnected)return false;const r=e.getBoundingClientRect();if(!r.width||!r.height||r.right<=0||r.bottom<=0||r.left>=innerWidth||r.top>=innerHeight)return false;for(let n=e;n&&n.nodeType===1;n=n.parentElement){const c=getComputedStyle(n);if(c.display==='none'||c.visibility==='hidden'||n!==e&&+c.opacity===0)return false;}return true;};
const paintArrival=(r,instant=false,start=document.timeline.currentTime)=>{if(r.drawn||!r.arrived||r.owner._wkPictures?.some(x=>!x.arrived))return Promise.resolve();const owner=r.owner,group=owner._wkPictures||[r];for(const x of group){x.drawn=true;x.fading=!instant&&!W.rm();}owner.dataset.wkWait='';if(!r.fading){owner.style.opacity='1';if(r.spur)r.spur.style.strokeOpacity=String(r.spurBase);return Promise.resolve();}const timing={duration:250,easing:'linear',fill:'both'},animations=[owner.animate([{opacity:0},{opacity:1}],timing)];if(r.spur)animations.push(r.spur.animate([{strokeOpacity:0},{strokeOpacity:r.spurBase}],timing));for(const animation of animations)animation.startTime=start;return Promise.all(animations.map(a=>a.finished.catch(()=>{}))).then(()=>{owner.style.opacity='1';if(r.spur)r.spur.style.strokeOpacity=String(r.spurBase);for(const x of group)x.fading=false;animations.forEach(a=>a.cancel());});};
const releaseOthers=s=>{if(!s||s.released)return;s.released=true;for(const r of s.records)if(!r.asked)askPicture(r,'low');};
const releaseFirst=s=>{if(!s||s.firstReleased)return;s.firstReleased=true;clearTimeout(s.cap);const start=document.timeline.currentTime,fades=[];for(const r of s.first)if(r.arrived)fades.push(paintArrival(r,r.cached,start));releaseOthers(s);Promise.all(fades).then(()=>s.resolve());};
const arrive=r=>{if(r.arrived)return;r.arrived=true;r.cached=r.cached||(!r.waited&&decodedPictures.has(r.name));clearTimeout(r.stallTimer);if(r.im.naturalWidth)decodedPictures.add(r.name);const s=r.session;if(s?.retired){if(r.im.isConnected)paintArrival(r,r.cached);return;}if(s?.first.has(r)&&!s.firstReleased){if([...s.first].every(x=>x.arrived))releaseFirst(s);}else paintArrival(r,r.cached);};
function askPicture(r,priority='low'){if(r.asked)return;r.asked=true;r.im.fetchPriority=priority;r.im.loading='eager';if(!r.arrived)r.stallTimer=setTimeout(()=>{r.stalled=true;},4000);r.im.src=r.src;if(r.im.complete&&r.im.naturalWidth){if(decodedPictures.has(r.name)){r.cached=true;arrive(r);}else r.im.decode().catch(()=>{}).then(()=>arrive(r));}}
W._beginImages=(root,defer=false)=>{if(imageSession){imageSession.retired=true;clearTimeout(imageSession.cap);imageSession.resolve();}let resolve;const done=new Promise(r=>resolve=r);imageSession={root,defer,records:[],first:new Set(),released:!defer,firstReleased:false,resolve,done};return imageSession;};
W.firstView=(root,objects)=>{const s=imageSession;if(!s||s.root!==root||s.seated)return;s.seated=true;const allowed=objects?new Set(objects.flatMap(e=>[...e.querySelectorAll('img')])):null;for(const r of s.records)if(allowed?allowed.has(r.im):onScreen(r.owner))s.first.add(r);for(const r of s.first)askPicture(r,'high');s.cap=setTimeout(()=>releaseFirst(s),800);if([...s.first].every(r=>r.arrived))releaseFirst(s);};
W._imagesMounted=s=>{if(!s.seated&&!s.defer)W.firstView(s.root);return s.done;};
W._pressImages=()=>{if(imageSession)imageSession.pressed=true;releaseOthers(imageSession);};
document.addEventListener('pointerdown',e=>{if(e.target.closest('.cx'))W._pressImages();},true);document.addEventListener('keydown',e=>{if(e.target.closest('.cx')||e.target===document.body&&imageSession?.root&&!imageSession.root.hidden)W._pressImages();},true);
W._pictureOwner=(root,owner=root)=>{const rs=[...root.querySelectorAll('img')].map(im=>im._wkArrival).filter(Boolean);if(!rs.length)return;owner._wkPictures=rs;for(const r of rs){r.owner.style.opacity='';r.owner=owner;owner.dataset.wkWait='';}owner.style.opacity=rs.every(r=>r.drawn)?'1':'0';};
W.pictureSpur=(root,spur,strength)=>{const r=root.querySelector('img')?._wkArrival;if(!r)return;r.spur=spur;r.spurBase=strength??(+getComputedStyle(spur).strokeOpacity||.43);spur.style.strokeOpacity=r.drawn?String(r.spurBase):'0';};
W._drawn=e=>{const rs=[...(e?.matches?.('img')?[e]:[]),...(e?.querySelectorAll?.('img')||[])].map(im=>im._wkArrival).filter(Boolean);return rs.every(r=>r.drawn&&!r.fading);};
W._unwait=e=>{for(const n of [e,...e.querySelectorAll('[data-wk-wait]')]){if(n.hasAttribute('data-wk-wait'))n.style.opacity='1';n.removeAttribute('data-wk-wait');if(n._wkArrival){n._wkArrival.drawn=true;n._wkArrival.fading=false;}}};
Object.defineProperty(W,'pending',{get:()=>[...new Set([...imageRecords].filter(r=>r.asked&&!r.arrived&&r.im.isConnected).map(r=>r.name))]});
W._requestImage=im=>{if(W._initialPiece)return;if(im?._wkArrival)askPicture(im._wkArrival,'low');};
W.image=(name,part,{defer=false}={})=>{const s=W.pic(name),im=el('img');im.width=s.w;im.height=s.h;im.alt=W.word('imageName',{label:part.label,title:part.job.title});im.loading='lazy';im.decoding='async';im.draggable=false;im.setAttribute('data-wk-pic','');im.dataset.wkWait='';im.style.opacity='0';const session=imageSession?.root?.isConnected&&(!W.opened||W._initialPiece)?imageSession:null,r={im,name,src:s.src,owner:im,session,asked:false,arrived:false,drawn:false,cached:false};im._wkArrival=r;requestAnimationFrame(()=>r.waited=true);imageRecords.add(r);session?.records.push(r);im.addEventListener('load',()=>{const decode=()=>im.decode().catch(()=>{}).then(()=>arrive(r));if(session&&session.firstReleased&&!session.first.has(r)&&!session.pressed)session.done.then(decode);else decode();},{once:true});im.addEventListener('error',()=>arrive(r),{once:true});if(!defer&&(!session?.defer||session.released))askPicture(r,'low');return im;};
new MutationObserver(records=>{for(const record of records)for(const node of record.removedNodes){if(node.nodeType!==1||node.isConnected)continue;for(const im of [node,...node.querySelectorAll('img')])if(im._wkArrival){imageRecords.delete(im._wkArrival);clearTimeout(im._wkArrival.stallTimer);}if(node.matches('.wk-thing'))observer.unobserve(node);for(const thing of node.querySelectorAll('.wk-thing'))observer.unobserve(thing);}}).observe(document.body,{childList:true,subtree:true});
W.thing=(part,{align='center',long,pic=0,shadow=true}={})=>{
 part=W.part(part);const name=part.pics[pic]||part.pics[0],size=name?W.pic(name):{w:16,h:9},natural=part.kind!=='long',kind=part.object==='video'&&!name?'tv':part.object,device=['screen','phone','laptop','tv'].includes(kind),video=part.kind==='video'||part.object==='video';
 const root=el('div','wk-thing'+(align==='bottom'||align==='bottom left'?' wk-bottom':'')+(align==='bottom left'||align==='center left'?' wk-left':'')+(natural?'':' wk-long')),obj=el('div','wk-object wk-object-'+kind+(natural?' wk-natural':''));root.append(obj);
 const edge=['flyer','booklet','report'].includes(kind)||kind==='post'&&part.pics.length>1?3:0;if(edge){obj.style.marginBottom=edge+'px';obj.style.marginRight=edge+'px';}let ratio=size.w/size.h;
 if(!natural){if(kind==='screen')ratio=1.31;else if(kind==='laptop')ratio=1.58;else if(kind==='tv')ratio=1.62;else if(kind==='phone')ratio=9/19.5;else if(kind==='email')ratio=3/4;}
 if(shadow)obj.append(el('span','wk-contact'));
 if(kind==='flyer'||kind==='post'&&part.pics.length>1)obj.append(el('span','wk-paper-second'));
 if(kind==='booklet'||kind==='report')obj.append(el('span','wk-page-edges'));
 const face=el('div','wk-face');let frame=null,neck=null,foot=null;
 if(name)face.append(W.image(name,part));else{const card=el('div','wk-title-card');card.setAttribute('data-wk-pic','');card.append(el('strong','',part.job.title));if(part.length)card.append(el('span','wk-eyebrow',part.length));face.append(card);}
 if(device||kind==='email'){frame=el('div','wk-device');face.setAttribute('data-wk-pic','');face.querySelector('img')?.removeAttribute('data-wk-pic');frame.append(face);neck=el('span','wk-device-neck');foot=el('span','wk-device-foot');obj.append(frame,neck,foot);}else obj.append(face);
 if(video){const play=el('span','wk-play-mark');play.append(W.svg('<path d="M7 4l12 8-12 8Z"/>',14,'wk-play-icon'));face.append(play);}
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
W.stepper=(root,opts={})=>{
 const e=el('div','wk-stepper'),back=W.button('',()=>opts.onBack?.(),'wk-round wk-back'),next=W.button('',()=>opts.onNext?.(),'wk-next'),label=el('span','wk-next-label');back.setAttribute('aria-label',opts.backLabel||W.word('back'));back.append(W.arrow('left'));next.append(label);e.append(back,next);root.append(e);
 const set=o=>{Object.assign(opts,o);label.textContent=opts.label||'';next.querySelector('svg')?.remove();next.append(W.arrow(opts.arrow));next.disabled=!!opts.nextDisabled;back.disabled=!!opts.backDisabled;back.hidden=!!opts.backHidden;e.hidden=!!opts.hidden;};set(opts);return {el:e,set,destroy(){e.remove();}};
};
W.idle=async()=>{for(let tries=0;tries<400;tries++){await new Promise(r=>setTimeout(r,20));const waiting=[...imageRecords].some(r=>r.asked&&r.im.isConnected&&(!r.arrived&&!r.stalled||r.fading&&onScreen(r.owner)));if(active===0&&!waiting){await new Promise(r=>requestAnimationFrame(r));return;}}throw Error('Kit animation did not settle');};
W._concepts={};W._failures={};W.concept=(id,definition)=>{W._concepts[id]=definition;};W._failed=(id,error)=>{W._failures[id]=String(error);};
let resolveReady;W.ready=new Promise(r=>resolveReady=r);W._ready=resolveReady;W.opened=null;
})();
