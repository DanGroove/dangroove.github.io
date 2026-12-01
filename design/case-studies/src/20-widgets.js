// Each registry entry owns its construction and replay hooks.
const WIDGETS = {
  sketch(st) {
    const box = html(`<div class="paper" style="--ar:${ratio(st.pic)}">${img(st.pic, st.alt)}${st.tag ? `<span class="paper-tag">${copy(st.tag)}</span>` : ''}</div>`);
    return {el:box};
  },
  wipe(st) {
    const box = html(`<div class="w-wipe" style="--ar:${ratio(st.a)}" role="slider" tabindex="0" aria-label="${esc(st.aria)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">${img(st.b, st.altB, 'w-b')}${img(st.a, st.altA, 'w-a')}<span class="w-tag w-tl">${copy(st.labelA)}</span><span class="w-tag w-tr">${copy(st.labelB)}</span><span class="w-bar"><i><svg viewBox="0 0 16 10" aria-hidden="true"><path d="M5 1L1 5l4 4M11 1l4 4-4 4"/></svg></i></span></div>`);
    let p=.5, nudged=false, motion=null;
    const set = v => {p=clamp(v,.03,.97);box.style.setProperty('--p',p);box.setAttribute('aria-valuenow',Math.round(p*100));};
    const at = e => {const r=box.getBoundingClientRect();set((e.clientX-r.left)/r.width);};
    box.addEventListener('pointerdown',e=>{if(e.button)return;motion&&motion.stop();box.setPointerCapture(e.pointerId);box.classList.add('drag');at(e);});
    box.addEventListener('pointermove',e=>{if(box.hasPointerCapture(e.pointerId))at(e);});
    const up=e=>{box.classList.remove('drag');try{box.releasePointerCapture(e.pointerId);}catch(_){}};
    box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
    box.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){set(p+(e.key==='ArrowLeft'?-.05:.05));e.preventDefault();e.stopPropagation();}});
    const hint=()=>{if(nudged||RM)return;nudged=true;const K=[[0,.5],[.35,.7],[.75,.34],[1,.5]];motion=tween(1500,t=>{let i=1;while(K[i][0]<t)i++;const[t0,v0]=K[i-1],[t1,v1]=K[i];set(lerp(v0,v1,easeIO((t-t0)/(t1-t0))));},null,t=>t);};
    return {el:box,hint,play(){motion&&motion.stop();nudged=true;motion=tween(1400,t=>set(lerp(.95,.05,t)));}};
  },
  maps(st) {
    const views=st.views||[];
    const box=html(`<div class="w-maps tabs" style="--ar:${DATA.layout.mapBox}"><div class="w-maps-view">${views.map(v=>`<span class="w-view" data-view="${esc(v.id)}" role="img" aria-label="${esc(v.alt)}">${v.pics.map(p=>img(p)).join('')}</span>`).join('')}</div><div class="w-seg" role="tablist" aria-label="${esc(st.aria)}">${views.map(v=>`<button type="button" role="tab" data-k="${esc(v.id)}">${copy(v.caption)}</button>`).join('')}</div></div>`);
    let timers=[];
    const show=k=>{timers.forEach(clearTimeout);timers=[];$$('.w-seg button',box).forEach(b=>b.setAttribute('aria-selected',b.dataset.k===k));$$('.w-view',box).forEach(v=>{v.style.opacity=v.dataset.view===k?1:0;if(v.dataset.view!==k)return;const pics=$$('img',v);pics.forEach((p,i)=>{p.classList.toggle('wait',!RM&&i>0);if(i)timers.push(setTimeout(()=>p.classList.remove('wait'),RM?0:520*i));});});};
    $$('.w-seg button',box).forEach(b=>b.addEventListener('click',()=>show(b.dataset.k)));
    show(st.initial||views[0]?.id);
    return {el:box,play:()=>show(st.replay||views.at(-1)?.id),rest:()=>show(st.initial||views[0]?.id)};
  },
  flip(st) {
    const pages=st.pages||[];
    if(!pages.length)return {el:html(toCome())};
    const spread=pages.find(p=>p.pictures.length>1)||pages[0];
    const ar=spread.pictures.reduce((a,p)=>a+ratio(p.pic),0);
    const box=html(`<div class="w-flip" style="--ar:${DATA.layout.flipBox};--spread-ar:${ar}"><div class="w-flip-view"><div class="w-flip-strip">${pages.map(p=>`<div class="w-pg${p.pictures.length===1?' single':''}">${p.pictures.map(q=>img(q.pic,q.alt)).join('')}</div>`).join('')}</div></div><div class="w-flip-bar"><button type="button" class="w-prev" aria-label="${esc(UI.prevPages)}">${ARRB}</button><span class="w-flip-cap" aria-live="polite"></span><span class="w-dots" aria-hidden="true">${pages.map(()=>'<i></i>').join('')}</span><button type="button" class="w-next" aria-label="${esc(UI.nextPages)}">${ARR}</button></div></div>`);
    let i=0,timer=0;const strip=$('.w-flip-strip',box),view=$('.w-flip-view',box);
    const go=n=>{i=clamp(n,0,pages.length-1);strip.style.transform=`translateX(${-i*100}%)`;$('.w-flip-cap',box).textContent=raw(pages[i].caption)+UI.pageSeparator+(i+1)+UI.of+pages.length;$$('.w-dots i',box).forEach((d,k)=>d.classList.toggle('on',k===i));$('.w-prev',box).disabled=i===0;$('.w-next',box).disabled=i===pages.length-1;};
    $('.w-prev',box).addEventListener('click',()=>go(i-1));$('.w-next',box).addEventListener('click',()=>go(i+1));
    let sx=null;view.addEventListener('pointerdown',e=>{sx=e.clientX;});view.addEventListener('pointerup',e=>{if(sx===null)return;const dx=e.clientX-sx;sx=null;if(Math.abs(dx)>30)go(i+(dx<0?1:-1));else if(Math.abs(dx)<6)go(i===pages.length-1?0:i+1);});view.addEventListener('pointercancel',()=>{sx=null;});
    go(0);return {el:box,wide:true,play(){go(1);timer=setTimeout(()=>go(2),900);},rest(){clearTimeout(timer);go(0);},stop(){clearTimeout(timer);}};
  },
  phone: st => ({el:device(st,'phone'),tall:true}),
  tablet: st => ({el:device(st,'tablet'),tall:true}),
  final(st) {
    const ar=DATA.layout.finalRatio;
    const box=html(`<div class="w-final" style="--ar:${ar};--final-gap:${DATA.layout.finalGap}%"></div>`);
    (st.items||[]).forEach(item=>{const r=ratio(item.pic);const w=item.w==null?Math.min(100,100*r/ar):item.w;const el=item.kind==='page'?html(`<div class="w-f-page">${img(item.pic,item.alt)}</div>`):device(item,item.kind);el.dataset.pic=item.pic;el.style.setProperty('--w',w+'%');box.append(el);});
    return {el:box};
  }
};
function device(st,kind) {return html(`<div class="dev ${kind==='phone'?'dev-phone':'dev-tab'}" style="--ar:${ratio(st.pic)}">${img(st.pic,st.alt)}</div>`);}
function evidence(st) {return (WIDGETS[st.kind]||(()=>({el:html(toCome())})))(st);}
