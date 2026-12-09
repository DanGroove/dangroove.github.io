const DIG = (() => {
  const BANDS = DATA.bands;
  const WAVES = [[12, 'C150 4 260 20 420 12S700 6 860 14 1080 18 1200 10'], [10, 'C120 18 300 16 460 10S760 4 900 12 1100 16 1200 12'], [14, 'C200 6 320 8 480 14S720 20 880 12 1060 6 1200 12']];
  const soil = (() => { const r = rng(11); let s = ''; for (let i = 0; i < 30; i++) { const x = (r() * 420).toFixed(0), y = (r() * 420).toFixed(0); s += r() < .25 ? `<path d='M${x} ${y}h${(3 + r() * 5).toFixed(0)}' stroke='${DATA.tokens.paper}' stroke-opacity='.1' stroke-linecap='round'/>` : `<circle cx='${x}' cy='${y}' r='${(.6 + r() * .7).toFixed(1)}' fill='${DATA.tokens.paper}' fill-opacity='${(.06 + r() * .1).toFixed(2)}'/>`; } return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='420' height='420'>${s}</svg>`)}")`; })();
  const chest = () => `<svg class="chest" viewBox="-30 -56 60 56" aria-hidden="true"><g class="lid2"><path class="in" d="M-30 -34L-27 -57Q0 -68 27 -57L30 -34Z"/><path class="t" d="M-24 -34L-22 -54Q0 -62 22 -54L24 -34"/></g><g class="lid"><path class="g" d="M-30 -34Q0 -56 30 -34Z"/><path class="t" d="M-18 -42V-34M18 -42V-34"/></g><rect class="g" x="-30" y="-34" width="60" height="34" rx="2"/><path class="t" d="M-18 -34V0M18 -34V0M-30 -22H30"/><rect class="pf" x="-4.5" y="-27" width="9" height="10" rx="1.5"/></svg>`;
  const burst = Array.from({ length: 8 }, (_, i) => `<i style="--a:${i * 45 + 22}deg;--r:${i % 2 ? 46 : 62}"></i>`).join('');
  const wave = i => { const [y, c] = WAVES[i % WAVES.length]; return `<svg class="a-wave" viewBox="0 0 1200 26" preserveAspectRatio="none" aria-hidden="true"><path class="f" d="M0 -2V${y}${c}V-2Z"/><path class="s" d="M0 ${y}${c}"/></svg>`; };
  // things left in the ground (line drawings, as on the map)
  const spiral = (() => { const P = a => { const r = 2.1 * Math.exp(.158 * a); return (32 + Math.cos(a) * r).toFixed(1) + ' ' + (34 + Math.sin(a) * r).toFixed(1); }; let p = '', ribs = ''; for (let i = 0; i <= 64; i++) p += (i ? 'L' : 'M') + P(i / 64 * Math.PI * 5.2); for (let i = 34; i <= 62; i += 4) { const a = i / 64 * Math.PI * 5.2; ribs += 'M' + P(a - Math.PI * 2) + 'L' + P(a); } return `<path d="${p}"/><path d="${ribs}" stroke-opacity=".2"/>`; })();
  const GLY = {
    roots: '<path d="M10 0c2 10-3 14 0 24s-2 12 1 20M10 14c6 4 8 2 12 8M11 30c-5 3-5 7-9 9M30 0c-1 8 3 10 1 18s2 9 0 14M31 12c5 2 5 6 9 7M50 0c2 7-2 9 0 15"/>',
    pebbles: '<ellipse cx="16" cy="42" rx="11" ry="6.5"/><ellipse cx="40" cy="48" rx="8" ry="5"/><ellipse cx="33" cy="31" rx="5.5" ry="3.6"/>',
    spiral,
    stone: '<path d="M13 58C7 40 9 15 29 8c19-5 28 14 23 50Z"/><path d="M23 44V22l8 6-8 6 9 9M38 44V26M38 30l6-5M38 36l6-5" stroke-opacity=".22"/>',
    disk: '<path d="M12 10h33l9 9v35H12Z"/><path d="M21 10v13h19V10M34 13v7M19 54V37h28v17" stroke-opacity=".22"/>',
    cursor: '<path d="M22 8v38l9-8 7 15 6-3-7-14h12Z" stroke-dasharray="3 3"/>',
  };
  const bury = (k, css) => `<svg class="bury" viewBox="0 0 64 64" style="${css}" aria-hidden="true">${GLY[k]}</svg>`;
  const spine = () => `<div class="a-spine"><svg class="a-dots" aria-hidden="true"><line x1="2" y1="14" x2="2" y2="100%"/></svg><div class="a-trav"><svg viewBox="-14 -14 28 28" aria-hidden="true"><path d="${starD(0, 0, 12)}"/></svg></div></div>`;
  // The rock at the bottom of a case study, and what was left in it: line drawings like the ground above, one red stone,
  // and a few slow glints. Decoration only.
  const strata = (() => { const r = rng(29), P = DATA.tokens.paper; let s = '';
    for (let i = 0; i < 9; i++) { const y = 20 + i * 38 + r() * 14; let d = `M-10 ${y.toFixed(0)}`; for (let x = 0; x <= 660; x += 60) d += `Q${x + 30} ${(y + (r() - .5) * 16).toFixed(0)} ${x + 60} ${(y + (r() - .5) * 8).toFixed(0)}`; s += `<path d='${d}' fill='none' stroke='${P}' stroke-opacity='${(.035 + r() * .04).toFixed(3)}'/>`; }
    for (let i = 0; i < 7; i++) { let x = r() * 640, y = r() * 360, d = `M${x.toFixed(0)} ${y.toFixed(0)}`; for (let k = 0; k < 3; k++) { x += 6 + r() * 14; y += (r() - .3) * 12; d += `L${x.toFixed(0)} ${y.toFixed(0)}`; } s += `<path d='${d}' fill='none' stroke='${P}' stroke-opacity='.08' stroke-linecap='round'/>`; }
    for (let i = 0; i < 40; i++) s += `<circle cx='${(r() * 640).toFixed(0)}' cy='${(r() * 360).toFixed(0)}' r='${(.5 + r() * .8).toFixed(1)}' fill='${P}' fill-opacity='${(.04 + r() * .08).toFixed(2)}'/>`;
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360'>${s}</svg>`)}")`; })();
  const fish = (() => { let ribs = ''; [14, 19, 24, 29, 34, 39, 44].forEach((x, i) => { const h = 5 + Math.sin((i + 1) / 8 * Math.PI) * 6; ribs += `M${x} 33c1-3 3-${(h * .7).toFixed(1)} 5-${h.toFixed(1)}M${x} 33c1 3 3 ${(h * .7).toFixed(1)} 5 ${h.toFixed(1)}`; });
    return `<path d="M9 33H48"/><path d="M48 33c3-6 8-8 12-5 2 2 2 8 0 10-4 3-9 1-12-5Z"/><circle cx="55" cy="31.4" r="1.1"/><path d="M9 33 3 26M9 33l-6 7" stroke-opacity=".7"/><path d="${ribs}" stroke-opacity=".6"/>`; })();
  const trilobite = (() => { let seg = ''; for (let y = 25; y <= 49; y += 4) { const w = 17 - (y - 25) * .38; seg += `M${(32 - w).toFixed(1)} ${y}q${w.toFixed(1)} 3 ${(2 * w).toFixed(1)} 0`; }
    return `<path d="M32 7c10 0 17 6 18 15 1 13-6 30-18 35-12-5-19-22-18-35 1-9 8-15 18-15Z"/><path d="M15 21c6-4 11-5 17-5s11 1 17 5"/><path d="M27 17c-2 12-1 27 5 39M37 17c2 12 1 27-5 39" stroke-opacity=".6"/><path d="${seg}" stroke-opacity=".45"/><path d="M24 13c1-2 3-2 4 0M36 13c1-2 3-2 4 0" stroke-opacity=".7"/>`; })();
  const fern = (() => { const s = [12, 58], u = [.62, -.78], n = [.78, .62]; let d = 'M12 58C22 44 34 28 52 8';
    for (let i = 1; i <= 7; i++) { const p = [s[0] + u[0] * i * 8, s[1] + u[1] * i * 8], L = 13 - i * 1.2;
      [1, -1].forEach(k => { const t = [p[0] + n[0] * L * k + u[0] * 3, p[1] + n[1] * L * k + u[1] * 3], c1 = [p[0] + n[0] * L * .55 * k + u[0] * 5, p[1] + n[1] * L * .55 * k + u[1] * 5], c2 = [p[0] + n[0] * L * .55 * k - u[0] * 1, p[1] + n[1] * L * .55 * k - u[1] * 1];
        d += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}Q${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${t[0].toFixed(1)} ${t[1].toFixed(1)}Q${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`; }); }
    return `<path d="${d}"/>`; })();
  const FIND = {
    ammonite: spiral,
    fish, trilobite, fern,
    crystals: '<path d="M27 58 23 24l8-14 8 14-4 34M14 58l-3-18 6-8 6 8-2 18M41 58l1-22 6-7 6 7-4 22"/><path d="m23 24 8 6 8-6M31 30v28M11 40l6 4 6-4M17 44v14M42 36l6 4 6-4M48 40v18" stroke-opacity=".5"/><path d="M5 58.5h54" stroke-opacity=".45"/>',
    gem: '<path class="a-gem" d="M20 26l8-9h8l8 9-12 26Z"/><path d="M20 26h24M28 17l-2 9 6 26 6-26-2-9" stroke-opacity=".55"/>',
    shell: '<path d="M32 50 12 31c2-12 10-18 20-18s18 6 20 18Z"/><path d="M32 50 18 21M32 50l-7-35M32 50V13M32 50l7-35M32 50l14-29" stroke-opacity=".5"/><path d="M27 50h10"/>',
    key: '<circle cx="15" cy="32" r="8"/><circle cx="15" cy="32" r="3.5" stroke-opacity=".6"/><path d="M23 32h33M50 32v7M45 32v5M56 32v4"/>',
    coin: `<circle cx="32" cy="32" r="13"/><circle cx="32" cy="32" r="10" stroke-opacity=".45"/><path d="${starD(32, 32, 5.5)}" stroke-opacity=".7"/>`,
    roots: GLY.roots, pebbles: GLY.pebbles,
  };
  // [find, left %, top px, size px, turn deg, 1 = not on phones, glint [x %, y % of the find, delay s] or 0, on phones [left %, top px]]
  const FINDS = [
    ['roots', 9, -2, 64, 0, 0, 0, 8, -2], ['roots', 61, -2, 56, 0, 1, 0], ['ammonite', 17, 64, 88, -14, 0, 0, 14, 64],
    ['fish', 41, 46, 118, 5, 0, 0, 52, 30], ['crystals', 73, 30, 98, 0, 0, [48.4, 15.6, 0], 78, 108], ['gem', 82, 128, 34, 12, 0, [44, 27, 2.7], 26, 196],
    ['trilobite', 30, 150, 66, 18, 1, 0], ['fern', 91, 140, 84, -8, 1, 0], ['shell', 56, 168, 56, -10, 0, 0, 56, 190],
    ['key', 5, 196, 62, -22, 1, 0], ['coin', 64, 122, 34, 0, 1, [66, 30, 5.1]], ['pebbles', 38, 236, 60, 0, 1, 0], ['pebbles', 87, 262, 52, 0, 0, 0, 88, 262],
    ['ammonite', 24, 330, 46, 30, 1, 0], ['crystals', 49, 300, 58, 0, 1, [48.4, 15.6, 3.8]], ['trilobite', 76, 340, 48, -20, 1, 0],
  ];
  const rockTop = '<svg class="a-rock-top" viewBox="0 0 1200 30" preserveAspectRatio="none" aria-hidden="true"><path class="f" d="M0 -2V14L46 9 96 15 150 7 214 13 262 10 330 17 392 9 458 12 520 6 590 14 660 9 716 15 790 8 858 13 920 9 984 16 1050 10 1110 14 1160 8 1200 12V-2Z"/><path class="s" d="M0 14L46 9 96 15 150 7 214 13 262 10 330 17 392 9 458 12 520 6 590 14 660 9 716 15 790 8 858 13 920 9 984 16 1050 10 1110 14 1160 8 1200 12"/></svg>';
  const rock = () => `<div class="a-rock" aria-hidden="true">${rockTop}${FINDS.map(([k, x, y, s, a, far, g, xp = x, yp = y]) => `<span class="a-find${far ? ' far' : ''}${k === 'gem' ? ' red' : ''}" style="--x:${x}%;--y:${y}px;--xp:${xp}%;--yp:${yp}px;--s:${s}px;--a:${a}deg"><svg viewBox="0 0 64 64">${FIND[k]}</svg>${g ? `<i class="a-glint" style="left:${g[0]}%;top:${g[1]}%;--d:${g[2]}s"></i>` : ''}</span>`).join('')}</div>`;
  return { BANDS, soil, strata, chest, burst, wave, bury, spine, rock };
})();

function makeDig() {
  const N = rowCases.length;
  const { BANDS, soil, strata, chest, burst, wave, bury, spine, rock } = DIG;
  const QUART = t => 1 - Math.pow(1 - t, 4);
  const PAST = 48;
  let root, go, goT, goBack, idx, cas, cur = null, raf = 0, stick = 378, dragEnd = 0, pointerReady = 0, digRun = 0, rowSeen = false, flight = null, focusRestoring = false;
  const cache = new Map();
  const later = (fn, ms) => setTimeout(fn, RM ? 0 : ms);
  function keepFocus(el) {
    el.addEventListener('focusin',e=>{
      if(focusRestoring||ZOOM||!e.target.matches(':focus-visible')||e.target===el||el===idx?.el&&e.target.matches('.h-item .pill'))return;
      const q=e.target.getBoundingClientRect(),fade=root.clientHeight-(isPhone()?104:132);
      if(q.bottom>fade-8)el.scrollTop+=q.bottom-fade+8;
      else if(q.top<8)el.scrollTop+=q.top-8;
    });
  }
  // "My part", then the note (an i in a circle). A wide piece keeps the two together in the column beside its words.
  const pn = s => { const part = s.part ? `<p class="a-part"><span class="eyebrow">${esc(UI.part)}</span><span>${copy(s.part)}</span></p>` : '', note = s.note ? `<p class="a-note">${ICON.info}<span>${copy(s.note)}</span></p>` : ''; return s.wide && note ? `<div class="a-pn">${part}${note}</div>` : part + note; };
  // A link's words with its arrow kept on the last word's line.
  const outWords = l => { const t = esc(l).split(' '), last = t.pop(), w = `${t.join(' ')} <span class="a-nw">${last}&nbsp;${UPR}</span>`; return l.draft ? `<span class="d">${w}</span>` : w; };
  function buildIndex() {
    const box = c => `<div class="a-chest">${chest()}${c.open===false?'':`<span class="a-burst">${burst}</span>`}</div>`;
    const meta = c => `<p class="a-meta">${chip(c)}<span class="eyebrow">${copy(c.when)}</span></p>`;
    const see = c => `<button type="button" class="pill a-open"${c.open===false?' aria-disabled="true"':''} aria-label="${esc(c.open===false?raw(c.title)+UI.buriedAria:UI.seeAria+raw(c.title))}">${c.open===false?copy(UI.stillBuried):esc(UI.see)+' '+ARR}</button>`;
    // On a phone the row's pictures wait (they stay hidden until Dig here): they load after the first screen, or on Dig here.
    const sleeping = isPhone(), still = s => { const was = DEFER_MEDIA; DEFER_MEDIA = sleeping; try { return s(); } finally { DEFER_MEDIA = was; } };
    const rowPicture = c => c.scene ? scene(c.scene.kind,c.scene.pics.map((key,i)=>({...PICTURES[key],alt:i?'':raw(c.title),dataIm:true})),{clips:(c.scene.clips||[]).map(clip=>clip.layer?{...clip,lottie:c.layers.find(l=>l.id===clip.layer).clips.find(x=>x.cards)}:{...clip,src:'media/'+clip.src+'.mp4'}),page:c.scene.page?PICTURES[c.scene.page.img]:null,defer:sleeping}) : still(()=>img(c.cover,c.title));
    const pic = (c, i) => `<button type="button" class="t-cell a-open${c.scene&&c.open!==false?' has-scene':''}" tabindex="-1" aria-label="${esc(c.open===false?raw(c.title)+UI.buriedAria:UI.seeAria+raw(c.title))}"${c.open===false?' aria-disabled="true"':''}>${i ? '<i class="t-div"></i>' : ''}<span class="fit">${c.open===false?toCome('var(--pit-ar)'):rowPicture(c)}</span></button>`;
    const bed = `<p class="eyebrow">${esc(UI.bedrock)}</p><h2 class="t800">${copy(UI.bedTitle)}</h2><p class="lede">${copy(UI.bedLine)}</p><div class="a-links"><button type="button" class="up a-stub">${esc(UI.work)} ${UPR}</button><button type="button" class="up a-stub">${esc(UI.talk)} ${UPR}</button></div>`;
    const row = `<ol class="h-items t-row">${rowCases.map((c,i)=>`<li class="h-item${c.open===false?' is-buried':''}" data-id="${esc(c.id)}" style="--i:${i}">${box(c)}${meta(c)}<h2 class="t800">${title(c)}</h2>${pic(c,i)}<p class="lede">${copy(c.line)}</p>${craftList(c.crafts)}${see(c)}</li>`).join('')}</ol>`;
    const el = html(`<div class="a-scroll a-index h-index h-trench" style="--n:${N}" tabindex="-1" hidden>
      ${hdr()}<section class="a-sky">${starField(120,7)}<div class="a-head"><p class="eyebrow">${esc(UI.caseStudies)}</p><h1 class="t800">${copy(UI.landingTitle)}</h1><p class="lede">${copy(UI.landingLine)}</p></div></section>
      <section class="a-ground"><div class="h-dig"><div class="h-cam">
        <svg class="h-walk" aria-hidden="true"><line x1="100%" y1="2" x2="0" y2="2"/></svg><p class="a-xlab"><b>${esc(UI.xTitle)}</b><span>${esc(UI.xLine)}</span></p><svg class="a-x" viewBox="-22 -22 44 44" aria-hidden="true"><path d="M-13 -13L13 13M13 -13L-13 13"/></svg>
        ${bury('roots','left:33%;top:0') + bury('roots','left:89%;top:0;transform:scaleX(-1)')}
        <div class="h-path" aria-hidden="true"><svg class="h-spine"><line x1="2" y1="22" x2="2" y2="100%"/></svg><svg class="h-trail"><line x1="2" y1="2" x2="100%" y2="2"/></svg><i class="h-ring"></i><i class="h-dugv"></i><i class="h-dugh"></i><div class="h-star"><div><svg viewBox="-14 -14 28 28"><path d="${starD(0,0,12)}"/></svg></div></div></div>${row}
      </div><button type="button" class="h-edge h-edge-left" tabindex="-1" aria-hidden="true">${ARRB}</button><button type="button" class="h-edge h-edge-right" tabindex="-1" aria-hidden="true">${ARR}</button><div class="h-rail" aria-hidden="true"><div class="h-rail-track"><i></i></div></div></div><div class="a-bed"><div class="a-bed-in">${bed}</div></div></section></div>`);
    // The page's one h1 comes in the served page; the index takes it in place of the one it made.
    const served = $(':scope > .cx-h1', root), made = $('.a-head h1', el);
    if (served) { served.className = made.className; served.innerHTML = made.innerHTML; made.replaceWith(served); }
    const v = { el, top:0, dig:$('.h-dig',el), cam:$('.h-cam',el), ground:$('.a-ground',el), spineEl:$('.h-spine',el), trailEl:$('.h-trail',el), row:$('.h-items',el),
      pointerChest:null, sceneReady:0, edges:$$('.h-edge',el), rail:$('.h-rail',el), thumb:$('.h-rail-track i',el), gesture:false, frame:0, barRun:null, items:$$('.h-item',el).map(li=>({el:li,id:li.dataset.id,chest:$('.a-chest',li),fit:$('.fit',li),title:nick(caseById(li.dataset.id))})),
      k:0, hot:0, at:0, part:0, dug:false, n:1, stops:[0], first:[0], names:[], X:[], d:0, hx:94, ty:112, strip:80, digY:0, max:0, bed:true };
    keepFocus(el);
    ['pointerdown','mousedown'].forEach(type=>el.addEventListener(type,e=>{v.pointerChest=e.target.closest('.h-item .pill');},{capture:true}));
    el.addEventListener('click',()=>{v.pointerChest=null;},true);
    // Vertical input owns a gesture; camera and application moves do not.
    let vertical=null, idleTimer=0, verticalRun=null, program=false, held=false, touchHeld=false;
    const stopVertical=()=>{clearTimeout(idleTimer);if(verticalRun){verticalRun.stop();verticalRun=null;}vertical=null;};
    const curve=getComputedStyle(root).getPropertyValue('--ease').match(/[\d.]+/g).map(Number),cubic=(t,a,b)=>3*(1-t)*(1-t)*t*a+3*(1-t)*t*t*b+t*t*t;
    const settleEase=t=>{let lo=0,hi=1;for(let j=0;j<18;j++){const m=(lo+hi)/2;if(cubic(m,curve[0],curve[2])<t)lo=m;else hi=m;}return cubic((lo+hi)/2,curve[1],curve[3]);};
    const glideVertical=to=>{stopVertical();program=true;const from=el.scrollTop;let done=false;const run=tween(300,t=>{el.scrollTop=lerp(from,to,t);},()=>{done=true;verticalRun=null;program=false;update();},settleEase);verticalRun=done?null:run;};
    const finishVertical=()=>{clearTimeout(idleTimer);idleTimer=setTimeout(()=>{
      if(held||!vertical||program||cur!==v)return;
      const now=performance.now(),idle=now-Math.max(vertical.input,vertical.scroll);
      if(idle<149){finishVertical();return;}
      const from=vertical.start,st=el.scrollTop,dy=st-from,travel=Math.max(Math.abs(dy),vertical.touchTravel||0);vertical=null;
      if(st<=0||st>=v.digY)return;
      const to=travel<48?from:dy>0?v.digY:from>v.digY?(st<v.digY/2?0:v.digY):0;
      glideVertical(to);
    },150);};
    const inputVertical=()=>{
      const now=performance.now(),st=el.scrollTop,wasRunning=!!verticalRun;
      if(verticalRun){verticalRun.stop();verticalRun=null;el.scrollTo({top:st,behavior:'auto'});}
      if(program){el.scrollTo({top:st,behavior:'auto'});program=false;}
      if(!vertical||wasRunning||(!held&&now-Math.max(vertical.input,vertical.scroll)>=150))vertical={start:st,input:now,scroll:now};
      else vertical.input=now;
      finishVertical();
    };
    v.verticalInput=inputVertical;v.verticalGlide=glideVertical;
    v.verticalProgram=()=>{stopVertical();program=true;};
    el.addEventListener('wheel',e=>{if(!e.ctrlKey&&!(Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.shiftKey&&e.deltaY))inputVertical();},{passive:false,capture:true});
    el.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.clientX>=el.getBoundingClientRect().right-14){held=true;inputVertical();}},{passive:true,capture:true});
    el.addEventListener('pointermove',e=>{if(held&&e.pointerType!=='mouse')inputVertical();},{passive:true,capture:true});
    const releaseVertical=e=>{if(touchHeld&&e?.type?.startsWith('pointer'))return;if(!held)return;held=false;if(vertical)vertical.input=performance.now();finishVertical();};
    addEventListener('pointerup',releaseVertical);addEventListener('pointercancel',releaseVertical);
    el.addEventListener('touchstart',e=>{touchHeld=held=true;inputVertical();vertical.touchY=e.touches[0]?.clientY;vertical.touchTravel=0;},{passive:true});
    el.addEventListener('touchmove',e=>{inputVertical();if(vertical&&vertical.touchY!=null)vertical.touchTravel=Math.max(vertical.touchTravel||0,Math.abs(e.touches[0].clientY-vertical.touchY));},{passive:true});
    const touchEnd=()=>{touchHeld=false;releaseVertical();};addEventListener('touchend',touchEnd);addEventListener('touchcancel',touchEnd);
    el.addEventListener('scroll',()=>{
      restScenes(v);v.sceneReady=performance.now()+120;
      if(!raf)raf=requestAnimationFrame(()=>{raf=0;update();});
      if(vertical&&!program){vertical.scroll=performance.now();finishVertical();}
      else if(program&&!verticalRun){clearTimeout(idleTimer);idleTimer=setTimeout(()=>{program=false;},150);}
    },{passive:true});
    $$('.a-open',el).forEach(b=>{
      const intent=()=>preloadFinal(caseById(b.closest('.h-item').dataset.id));
      ['pointerenter','focusin','pointerdown','touchstart'].forEach(t=>b.addEventListener(t,intent,{passive:true}));
      b.addEventListener('click',()=>{intent();goTo(b.closest('.h-item').dataset.id);});
    });
    v.items.forEach((it,i)=>{
      const sc=$('.sc-scene',it.el);
      if(sc)it.scene=bindScene(sc,{target:$('.t-cell',it.el),canStart:()=>!flight&&cur===v&&v.dug&&it.el.classList.contains('on')&&!v.gesture&&!v.cam.classList.contains('veil')&&performance.now()>=Math.max(pointerReady,v.sceneReady)&&Math.abs(cameraOffset(v)-v.stops[v.k])<.01});
      const point=e=>{
        if(v.gesture||e.pointerType!=='mouse'||performance.now()<pointerReady||(!e.movementX&&!e.movementY))return;
        if(needsTrack(v)&&!v.dug)return;
        if(v.n>1&&!wholeVisible(v,i))return;
        selectCurrent(i);
      };
      it.el.addEventListener('pointermove',point);
      it.el.addEventListener('focusin',e=>{
        if(focusRestoring)return;
        if(e.target.matches('.pill')&&e.target!==v.pointerChest)focusChest(i);
        else if(v.n<2)selectCurrent(i);
      });
    });
    let g = null, wheelAt = -Infinity, wheelStep = -Infinity, wheelPower = 0;
    v.dig.addEventListener('pointerdown', e => {
      if(v.n<2||!v.dug||e.button||e.target.closest('.h-edge,.h-rail'))return;
      const mouse=e.pointerType==='mouse';
      g={id:e.pointerId,x:e.clientX,y:e.clientY,on:false,mouse,k:v.k,base:v.stops[v.k],shown:v.stops[v.k]};v.gesture=true;
    });
    v.dig.addEventListener('pointermove', e => {
      if(!g||e.pointerId!==g.id)return;
      const dx=e.clientX-g.x,dy=e.clientY-g.y;
      if(!g.on){
        if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.3){
          g.on=true;beginPull(v);
          if(g.mouse)getSelection()?.removeAllRanges();
          try{v.dig.setPointerCapture(g.id);}catch(_){}
        }else if(Math.abs(dy)>14){g=null;v.gesture=false;return;}else return;
      }
      if(g.mouse){
        const raw=g.base-dx,last=v.stops[v.n-1];
        g.shown=raw<0?raw*.3:raw>last?last+(raw-last)*.3:raw;
        v.dig.style.setProperty('--drag',(g.base-g.shown).toFixed(1)+'px');e.preventDefault();
      }else{
        const edge=(v.k===0&&dx>0)||(v.k===v.n-1&&dx<0);
        v.dig.style.setProperty('--drag',(edge?dx*.3:dx).toFixed(1)+'px');
      }
    });
    const end=e=>{
      if(!g||e.pointerId!==g.id)return;const was=g;g=null;v.gesture=false;if(!was.on)return;
      const dx=e.clientX-was.x;void v.cam.offsetWidth;
      v.cam.classList.remove('drag');v.el.classList.remove('pulling');v.dig.style.setProperty('--drag','0px');dragEnd=performance.now();
      if(was.mouse){
        const pull=e.type==='pointerup'?was.base-dx:was.base;
        let j=v.stops.reduce((best,x,i)=>Math.abs(x-pull)<Math.abs(v.stops[best]-pull)?i:best,0);
        if(e.type==='pointerup'&&j===was.k&&Math.abs(dx)>44)j=clamp(j+(dx<0?1:-1),0,v.n-1);
        const step=v.stops[1]||1,left=Math.abs(v.stops[j]-was.shown),ms=Math.round(420+530*Math.min(1,left/step));
        setK(j,{glide:true,force:true,ms});
      }else if(e.type==='pointerup'&&Math.abs(dx)>44)setK(v.k+(dx<0?1:-1));
    };
    v.dig.addEventListener('pointerup',end);v.dig.addEventListener('pointercancel',end);
    addEventListener('pointerup',end);addEventListener('pointercancel',end);
    v.dig.addEventListener('click',e=>{if(performance.now()-dragEnd<350){e.stopPropagation();e.preventDefault();}},true);
    v.dig.addEventListener('dragstart',e=>{if(v.n>1&&v.dug)e.preventDefault();});
    const sideWheel=e=>{
      if(e.ctrlKey||v.n<2||!v.dug||cur!==v)return;
      const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY),side=horizontal||e.shiftKey&&e.deltaY;
      if(!side)return;e.preventDefault();
      const d=horizontal?e.deltaX:e.deltaY,power=Math.abs(d),now=performance.now(),fresh=now-wheelAt>=160||power>=wheelPower;
      wheelAt=now;wheelPower=power;
      if(v.gesture||now-wheelStep<420||!fresh)return;
      const j=clamp(v.k+Math.sign(d),0,v.n-1);
      if(j!==v.k){wheelStep=now;setK(j);}
    };
    v.dig.addEventListener('wheel',sideWheel,{passive:false});
    v.rail.addEventListener('wheel',e=>{sideWheel(e);if(!e.defaultPrevented&&!e.ctrlKey){v.verticalInput();v.el.scrollTop+=e.deltaY*(e.deltaMode===1?32:1);e.preventDefault();}},{passive:false});
    v.edges.forEach((button,i)=>{
      button.addEventListener('pointerdown',e=>e.preventDefault());
      button.addEventListener('click',()=>{if(cur===v&&v.n>1&&v.dug)setK(v.k+(i?1:-1));});
    });
    bindRail(v);
    v.sleeping = sleeping; rowKeys(v);
    return v;
  }
  // The row's pictures, when they waited: after the first screen, or at once when the row is needed.
  function wakeRow() {
    if (!idx?.sleeping) return; idx.sleeping = false;
    $$('.h-items img[data-src]', idx.el).forEach(im => { im.src = im.dataset.src; delete im.dataset.src; });
    $$('.h-items video[data-poster]', idx.el).forEach(v => { v.poster = v.dataset.poster; delete v.dataset.poster; });
  }
  // Before the dig the row's buttons are dimmed and mostly off screen, and bedrock's are under the ground, so Tab passes
  // them by (the next stop after the page's header is Dig here); they join the order with the dig.
  function rowKeys(v) { $$('.h-item > .pill, .a-bed-in .a-stub', v.el).forEach(b => { if (v.dug) b.removeAttribute('tabindex'); else b.tabIndex = -1; }); }
  // A card the keyboard lands on while it is off the screen is brought on: the nearest stop that shows all of it.
  function needsTrack(v) {
    const cs=getComputedStyle(v.row);
    return (v.dig.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight))/N<230;
  }
  function wholeAt(v,i,k) {
    const x=v.items[i].el.offsetLeft-v.items[0].el.offsetLeft;
    const cs=getComputedStyle(v.row),room=v.dig.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);
    return x>=v.stops[k]-1&&x+v.items[i].el.offsetWidth<=v.stops[k]+room+1;
  }
  function wholeVisible(v,i) {
    const box=v.items[i].el.getBoundingClientRect(),screen=v.el.getBoundingClientRect(),cs=getComputedStyle(v.row);
    return box.left>=screen.left+parseFloat(cs.paddingLeft)-1&&box.right<=screen.right-parseFloat(cs.paddingRight)+1;
  }
  // Keep the camera where it is when the requested chest already shows whole.
  function stopFor(v,i) {
    const x=v.items.map(it=>it.el.offsetLeft),room=v.dig.clientWidth-x[0]-parseFloat(getComputedStyle(v.row).paddingRight);
    let j=clamp(v.k,0,v.n-1);
    while(j>0&&x[i]-x[0]<v.stops[j]-1)j--;
    while(j<v.n-1&&x[i]-x[0]+v.items[i].el.offsetWidth-v.stops[j]>room+1)j++;
    return j;
  }
  function selectCurrent(i,focus=false) {
    const v=idx;i=clamp(i,0,N-1);
    if(v.n<2){if(v.hot!==i){v.hot=i;place('side',460);}return;}
    if(v.n>1&&!v.dug&&!focus)i=0;
    const j=stopFor(v,i),old=v.k;
    if(v.hot===i&&old===j)return;
    v.hot=i;v.k=j;
    if(Math.abs(j-old)>1)veil(()=>place('none'));
    else place('side',j===old?460:950);
    update();
  }
  function focusChest(i) {
    if(Math.abs(idx.el.scrollTop-idx.digY)>.5)idx.verticalGlide(idx.digY);
    selectCurrent(i,true);
  }
  // Restore incoming columns before the first moving frame; only hide outgoing ones after settling.
  function reveal(el) {
    if(!el.classList.contains('left-out'))return;
    el.classList.add('opaque');el.classList.remove('left-out');void el.offsetWidth;el.classList.remove('opaque');
  }
  const cameraOffset=v=>-new DOMMatrixReadOnly(getComputedStyle(v.cam).transform).m41;
  const railLeft=(v,offset)=>(v.room-v.thumb.getBoundingClientRect().width)*clamp(offset/Math.max(1,v.stops[v.n-1]),0,1);
  function followCamera(v) {
    const tick=()=>{
      v.frame=0;const offset=cameraOffset(v),target=v.stops[v.k]||0;
      if(!v.barRun)v.thumb.style.transform=`translateX(${railLeft(v,offset)}px)`;
      if(!v.gesture&&Math.abs(offset-target)<.01){
        v.items.forEach((it,i)=>it.el.classList.toggle('left-out',v.n>1&&i<v.first[v.k]));
      }else v.frame=requestAnimationFrame(tick);
    };
    if(v.frame)cancelAnimationFrame(v.frame);
    // Read after style changes, before the next paint, including a pull's first frame.
    if(RM)tick();else v.frame=requestAnimationFrame(tick);
  }
  function restScenes(v,immediate=false) { v.items.forEach(it=>{if(it.scene)it.scene.rest(immediate);}); }
  function beginPull(v) {
    restScenes(v);
    if(v.barRun){v.barRun.stop();v.barRun=null;}
    v.items.forEach(it=>reveal(it.el));v.cam.classList.add('drag');v.el.classList.add('pulling');followCamera(v);
  }
  function bindRail(v) {
    const rail=v.rail;let drag=null;
    rail.addEventListener('pointerdown',e=>{
      if(e.button||!rail.classList.contains('on'))return;
      e.preventDefault();e.stopPropagation();
      const t=v.thumb.getBoundingClientRect(),r=rail.getBoundingClientRect();
      if(e.clientX<t.left||e.clientX>t.right){setK(v.k+(e.clientX<t.left?-1:1));return;}
      drag={id:e.pointerId,x:e.clientX,left:t.left-r.left};v.gesture=true;
      // Freeze the world at the rendered position if a press interrupts a move.
      const offset=cameraOffset(v);v.dig.style.setProperty('--drag',(v.stops[v.k]-offset)+'px');
      beginPull(v);rail.classList.add('drag');getSelection()?.removeAllRanges();rail.setPointerCapture(e.pointerId);
    });
    rail.addEventListener('pointermove',e=>{
      if(!drag||e.pointerId!==drag.id)return;e.preventDefault();
      const travel=Math.max(1,v.room-v.thumb.getBoundingClientRect().width),left=clamp(drag.left+e.clientX-drag.x,0,travel);
      const offset=v.stops[v.n-1]*left/travel;
      v.dig.style.setProperty('--drag',(v.stops[v.k]-offset)+'px');
    });
    const drop=e=>{
      if(!drag||e.pointerId!==drag.id)return;e.preventDefault();drag=null;v.gesture=false;dragEnd=performance.now();
      const offset=cameraOffset(v),j=v.stops.reduce((best,x,i)=>Math.abs(x-offset)<Math.abs(v.stops[best]-offset)?i:best,0);
      const ms=Math.round(420+530*Math.min(1,Math.abs(v.stops[j]-offset)/(v.stops[1]||1)));
      void v.cam.offsetWidth;rail.classList.remove('drag');v.cam.classList.remove('drag');v.el.classList.remove('pulling');v.dig.style.setProperty('--drag','0px');
      setK(j,{glide:true,force:true,ms});
    };
    rail.addEventListener('pointerup',drop);rail.addEventListener('pointercancel',drop);
  }
  // The trench, before anything is measured. Columns under 230 px wide cannot be read, so the row turns into a track of cards.
  // And the pictures give way before the buttons do: no taller than leaves the row clear of the stepper, as long as a picture keeps 96 px
  // inside a 14 px margin.
  function fitTrench() {
    const v = idx, sc = v.el, row = v.row, cs = getComputedStyle(row), fade = isPhone() ? 104 : 132;
    sc.classList.toggle('track', (v.dig.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) / N < 230);
    row.style.removeProperty('--ch'); row.style.removeProperty('--cp');
    const cell = row.querySelector('.t-cell'), nat = cell.offsetHeight, pad = parseFloat(getComputedStyle(cell).paddingTop), least = Math.min(nat, 96 + 2 * 14);
    const pill = Math.max(...[...row.querySelectorAll('.pill')].map(b => b.getBoundingClientRect().bottom)), room = sc.clientHeight - fade - 16;
    const over1 = pill - v.dig.getBoundingClientRect().top + v.strip - room;                    // at the dig stop: how far the buttons run into the stepper's fade
    const bar = 8;
    const over2 = pill - v.items[0].chest.getBoundingClientRect().top - (room - bar);           // one stop on: the row, chests and all, against the room under the top bar
    const h = over1 <= 0 ? nat : nat - over1 >= least ? nat - over1 : over2 > 0 ? Math.max(least, nat - over2) : nat;
    if (h < nat) { row.style.setProperty('--ch', Math.floor(h) + 'px'); row.style.setProperty('--cp', clamp(pad - (nat - h) / 2, 14, pad).toFixed(1) + 'px'); }   // the pit's margin gives way first, then the picture
  }
  // Where things are. Runs on show and on resize.
  function hMeasure() {
    const v = idx, sc = v.el, mid = r => r.left + r.width / 2;
    v.strip = isPhone() ? 72 : 80; root.style.setProperty('--strip', v.strip + 'px');
    fitTrench();
    v.items.forEach(it=>{if(it.scene?.measure)it.scene.measure();});
    const cam = v.cam.getBoundingClientRect();
    v.hx = v.spineEl.getBoundingClientRect().left - cam.left + 2; v.ty = Math.round(v.trailEl.getBoundingClientRect().top - cam.top + 2);
    v.X = v.items.map(it => mid(it.chest.getBoundingClientRect()) - cam.left - v.hx);
    const r = v.items.map(it => it.el.getBoundingClientRect()), x0 = r[0].left, end = r[N-1].right - x0;
    const room = v.dig.clientWidth - (x0-cam.left) - parseFloat(getComputedStyle(v.row).paddingRight);
    v.stops=[0]; v.first=[0];
    for(let i=1;i<N && end-v.stops[v.stops.length-1]>room+1;i++){v.stops.push(Math.round(r[i].left-x0));v.first.push(i);}
    v.n = v.stops.length; if(v.n>1){if(!v.dug)v.hot=0;v.k=v.dug?stopFor(v,v.hot):0;} v.names = v.first.map(i => i < N ? v.items[i].title : UI.bedrock); v.k = clamp(v.k, 0, v.n - 1);
    const bedrock = $('.a-bed-in', sc); bedrock.style.paddingTop = '';
    v.max = sc.scrollHeight - sc.clientHeight; v.digY = Math.max(0, Math.min(v.max, v.ground.offsetTop - v.strip));
    // on a short screen the row can be taller than what shows: one more stop brings up the rest of it
    const pills = [...sc.querySelectorAll('.h-item .pill')].map(b => b.getBoundingClientRect().bottom), low = Math.max(...pills) - sc.getBoundingClientRect().top + sc.scrollTop;
    v.lowY = Math.min(v.max, Math.round(low - (sc.clientHeight - (isPhone() ? 104 : 132) - 16))); if (v.lowY < v.digY + 24) v.lowY = 0;
    if (v.lowY) {                                                                // ...but keep the chests whole under the top bar, if that leaves the buttons clear of the stepper
      const keep = Math.round(v.items[0].chest.getBoundingClientRect().top + sc.scrollTop - 8);
      if (v.lowY > keep && v.lowY - 44 <= keep) v.lowY = keep;
    }
    // Words stand whole above the stepper's fade at a stop, or wait. At the landing the row's labels and titles wait for the dig;
    // at the dig stop, on a screen too short for the row, its lines and buttons wait until the page goes on down; and at the
    // row's last stop the bedrock's words wait below the window.
    const H = sc.clientHeight, line = H - (isPhone() ? 104 : 132), top0 = sc.getBoundingClientRect().top - sc.scrollTop;
    const span = (sel, from) => { const q = from.flatMap(e => $$(sel, e)).filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect());
      return q.length ? {top: Math.min(...q.map(r => r.top)) - top0, bottom: Math.max(...q.map(r => r.bottom)) - top0} : null; };
    const items = v.items.map(it => it.el), cut = (s, y) => !!s && s.top - y < H && s.bottom - y > line + .5;
    sc.classList.toggle('hold', cut(span(':scope > .a-meta, :scope > h2', items), 0));
    const wait = v.lowY ? ['lede', 'crafts', 'pill'].find(k => cut(span(':scope > .' + k, items), v.digY)) : null;
    if (wait) sc.dataset.wait = wait; else delete sc.dataset.wait;
    const words = span(':scope > *', [bedrock]), y = v.lowY || v.digY;
    if (cut(words, y)) { bedrock.style.paddingTop = parseFloat(getComputedStyle(bedrock).paddingTop) + Math.ceil(H + 8 - (words.top - y)) + 'px'; v.max = sc.scrollHeight - sc.clientHeight; }
    v.items.forEach(it => { const c = it.chest.getBoundingClientRect(), f = it.fit.getBoundingClientRect(), p = it.fit.firstElementChild; it.fit.style.setProperty('--fx', (mid(c) - f.left - p.offsetLeft - p.offsetWidth / 2).toFixed(1) + 'px'); it.fit.style.setProperty('--fy', (c.top + c.height / 2 - f.top - p.offsetTop - p.offsetHeight / 2).toFixed(1) + 'px'); });
    const cell=v.row.querySelector('.t-cell').getBoundingClientRect(),dig=v.dig.getBoundingClientRect();
    v.dig.style.setProperty('--edge-y',(cell.top+cell.height/2-dig.top).toFixed(2)+'px');
    v.room=room;v.total=end;
    v.thumb.style.width=Math.max(32,room*room/end)+'px';
    place('none');
  }
  // Put the camera and the star where the state says. mode: how the star gets there.
  //   down: straight down the spine, then along   up: back along, then up   side: along the trail   none: at once
  function place(mode = 'side', ms = 700) {
    const v = idx, st = v.dig.style, jump = mode === 'none';
    if(Math.abs(cameraOffset(v)-(v.stops[v.k]||0))>.01)restScenes(v);
    if (jump) v.el.classList.add('jump');
    const at = v.first[v.k], hot = v.hot;
    v.items.forEach((it,i)=>{it.el.classList.toggle('cur',i===hot);if(jump)it.el.classList.toggle('left-out',v.n>1&&i<at);else if(i>=at)reveal(it.el);});
    let x = 0, y = 36;
    if (v.dug) { y = v.ty; x = v.X[hot] + PAST; }
    st.setProperty('--tx', (mode === 'down' ? 380 : ms) + 'ms'); st.setProperty('--tv', '300ms');
    st.setProperty('--dx', (mode === 'down' ? 300 : 0) + 'ms'); st.setProperty('--dy', (mode === 'up' ? ms : 0) + 'ms');
    st.setProperty('--camx', -(v.stops[v.k] || 0) + 'px');
    st.setProperty('--px', x.toFixed(1) + 'px'); st.setProperty('--qh', Math.max(0, (x - 5) / 100).toFixed(4)); st.setProperty('--py', y + 'px'); st.setProperty('--qv', (v.dug ? 1 : 36 / (v.ty - 4)).toFixed(4));
    if (jump) { void v.el.offsetWidth; v.el.classList.remove('jump'); }
    followCamera(v);
  }
  // A far move goes through a short fade, so nothing has to fly across the screen.
  function veil(fn) { const v=idx,c=v.cam; if (RM) { fn(); return; } c.classList.add('veil'); setTimeout(() => { const from=railLeft(v,cameraOffset(v));fn();if(v.barRun)v.barRun.stop();const to=railLeft(v,v.stops[v.k]);v.barRun=tween(300,t=>{v.thumb.style.transform=`translateX(${lerp(from,to,t)}px)`;},()=>{v.barRun=null;followCamera(v);}); requestAnimationFrame(() => requestAnimationFrame(() => c.classList.remove('veil'))); }, 190); }
  // Swiping changes the camera one stop, retaining the current chest when possible.
  function setK(j,{glide=false,force=false,ms=950}={}) {
    const v=idx;j=clamp(j,0,v.n-1);if(j===v.k&&!force)return;
    const old=v.k;v.k=j;
    if(!wholeAt(v,v.hot,j)){
      const visible=v.items.map((_,i)=>i).filter(i=>wholeAt(v,i,j));
      v.hot=visible.reduce((best,i)=>Math.abs(i-v.hot)<Math.abs(best-v.hot)?i:best,visible[0]);
    }
    if(Math.abs(j-old)>1&&!glide)veil(()=>place('none'));else place('side',ms);
    update();
  }
  function digIn() {
    const v=idx,run=++digRun;v.dug=true;v.el.classList.add('dug','been');wakeRow();rowKeys(v);place('down');
    v.items.forEach((it,i)=>later(()=>{
      if(run!==digRun||!v.dug)return;
      it.el.classList.add(canOpen(it.id)?'on':'found');
    },320+i*260));
  }
  function surfaceOut() {
    const v=idx;v.dug=false;digRun++;if(v.n>1)v.hot=0;v.el.classList.remove('dug');rowKeys(v);
    v.items.forEach(it=>it.el.classList.remove('found'));
    if(v.k){v.k=0;veil(()=>place('none'));}
    else place('up',260+(v.n<2?v.hot:0)*130);
  }
  const atBed = (v, st) => v.bed && v.max > v.digY + 8 && st >= v.max - 4;
  function hUpdate() {
    const v = idx, st = v.el.scrollTop;
    if (!v.dug && st >= v.digY * .5 && v.digY > 0) digIn(); else if (v.dug && st < v.digY * .2) surfaceOut();
    const dig = st >= v.digY - 8, bed = atBed(v, st);
    v.el.classList.toggle('past', st > v.digY + 8);
    v.at = bed ? 3 : v.lowY && st >= v.lowY - 8 ? 2 : dig && v.digY > 0 ? 1 : 0; v.part = v.digY ? st / v.digY : 0;      // which stop the page is on, for a resize
    let label = UI.dig, dir = 'down';
    if (bed) { label = UI.surface; dir = 'up'; }
    else if (dig && v.lowY && st < v.lowY - 8) label = UI.keep;
    else if(dig&&v.n>1&&v.hot<N-1){label=UI.next+v.items[v.hot+1].title;dir='right';}
    else if (dig && v.bed && v.max > v.digY + 8) label = UI.next + UI.bedrock;
    else if (dig) { label = UI.surface; dir = 'up'; }
    say(label); go.dataset.n = dir; go.dataset.b = dig && !bed && v.n>1 && v.hot>0 ? 'left' : 'up'; goBack.disabled = st < 8;
  }
  function hStep(dir) {
    const v = idx, sc = v.el, st = sc.scrollTop, dig = st >= v.digY - 8, bed = atBed(v, st);
    const up = () => { if(v.n>1)v.hot=0; if (v.k) { v.k = 0; veil(() => place('none')); } scrollTo(sc, 0); };
    if (dir > 0) {
      if (bed) up();
      else if (!dig) scrollTo(sc, v.digY);
      else if (v.lowY && st < v.lowY - 8) scrollTo(sc, v.lowY);                 // on a short screen: bring the rest of the row up first
      else if(v.n>1&&v.hot<N-1)selectCurrent(v.hot+1);
      else if (v.bed && v.max > v.digY + 8) scrollTo(sc, v.max);
      else up();
    } else if (bed) scrollTo(sc, v.lowY && v.lowY < v.max - 8 ? v.lowY : v.digY);
    else if(dig&&v.n>1&&v.hot>0)selectCurrent(v.hot-1);
    else if (v.lowY && st >= v.lowY - 8) scrollTo(sc, v.digY);
    else scrollTo(sc, 0);
  }

  function buildCase(c) {
    const wasDeferred = DEFER_MEDIA; DEFER_MEDIA = true;
    const L = c.layers, opening = rowCases.filter(c => c.open !== false), pos = opening.findIndex(x => x.id === c.id), nextc = pos < 0 ? null : opening[(pos + 1) % opening.length];
    const facts = [[UI.role, c.role], [UI.tools, c.tools], [UI.formats, c.formats]].filter(([,t]) => raw(t)).map(([k, t]) => `<div><dt>${k}</dt><dd>${k===UI.role?copy(t):esc(t)}</dd></div>`).join('') + (c.withWhom ? `<div class="full"><dt>${esc(UI.withLabel)}</dt><dd>${copy(c.withWhom)}</dd></div>` : '');
    const el = html(`<div class="a-scroll a-case opening${c.similar ? ' has-similar' : ''}" data-surface-stop="1" data-surface-stops="1" data-case="${esc(c.id)}" tabindex="-1" hidden>
      ${hdr()}
      <section class="a-sky a-csky">${starField(120, 19)}
        <div class="a-chead a-fade"><button type="button" class="txtbtn a-back">${ARRB} ${esc(UI.all)}</button><p class="a-meta">${chip(c)}<span class="eyebrow">${c.when}</span></p><h1 class="t800">${title(c)}</h1><p class="lede">${copy(c.line)}</p></div>
        <div class="a-cfinal"></div>
      </section>
      <section class="a-ground"><div class="a-dig a-fade">${spine()}<ol class="a-rows">
        <li class="a-row a-layer on" data-stage="final" data-always="1" style="--bg:${BANDS[0]}">${bury('roots', 'right:5%;top:0')}<div class="a-in"><div class="a-chest">${chest()}</div>
          <div class="a-txt"><p class="a-meta"><span class="eyebrow">${copy(UI.surfaceStrat)}</span></p><h2 class="t800">${copy(UI.finalTitle)}</h2><p class="lede">${copy(c.final.text)}</p>
            <section class="a-brief a-surface-note"><h3 class="eyebrow">${esc(UI.brief)}</h3><p>${c.brief ? copy(c.brief) : d(UI.briefBlank)}</p></section>
            ${raw(c.happened) ? `<section class="a-happened a-surface-note"><h3 class="eyebrow">${esc(UI.happened)}</h3><p>${copy(c.happened)}</p>${c.happened.note ? `<p class="a-note">${ICON.info}<span>${copy(c.happened.note)}</span></p>` : ''}</section>` : ''}
            <section class="a-took a-surface-note"><h3 class="eyebrow">${esc(UI.took)}</h3><p>${c.took ? copy(c.took) : d(UI.tookBlank)}</p></section></div>
          <div class="a-side"><dl class="a-facts">${facts}</dl>${craftList(c.crafts)}
            ${L.length ? `<nav class="a-toc" aria-label="${esc(UI.jump)}"><p class="eyebrow">${esc(UI.under)}</p><ol>${L.map(s => `<li><button type="button" data-to="${s.id}">${appTile(s.app)}<span>${s.name}</span><span>${s.tool}</span>${ARR}</button></li>`).join('')}</ol></nav>` : ''}</div>
        </div></li></ol><i class="a-end"></i></div>
        ${c.similar ? `<section class="a-similar a-fade" data-stage="similar"><p class="eyebrow">${esc(UI.similar)}</p><h2 class="t800">${copy(c.similar.title)}</h2><p class="lede">${copy(c.similar.text)}</p><div class="a-similar-pieces"></div>${c.similar.emails ? `<section class="a-similar-emails" data-stage="similar-emails"><div class="a-similar-email-words"><h3 class="t800">${copy(c.similar.emails.title)}</h3><p class="lede">${copy(c.similar.emails.text)}</p></div><div class="a-similar-email-box fit"></div></section>` : ''}</section>` : ''}
        <div class="a-bed a-fade${c.similar ? '' : ' soil'}" style="--bg:${c.similar ? 'var(--deep)' : BANDS[Math.min(L.length, BANDS.length - 1)]}"><div class="a-bed-in">
          <div class="a-acts"><button type="button" class="pill a-nextc">${pillTail(nextc ? UI.nextChest + nick(nextc) : UI.all)}</button></div></div>${rock()}</div>
      </section></div>`);
    let related, relatedEmails;
    if (c.similar) { related = wSimilar(c.similar); $('.a-similar-pieces', el).append(related); }
    if (c.similar?.emails) { relatedEmails = evidence({ ...c.similar.emails, kind: 'long' }); $('.a-similar-email-box', el).append(relatedEmails); }
    const fin = evidence({kind:'final',items:c.final.items}); $('.a-cfinal', el).append(fin);
    // Final-cut frames are decoded and painted as whole units.       // the cover's own frame arrives by flying in (see swap)
    const list = $('.a-rows', el), hooks = {};
    L.forEach((s, i) => {
      const w = evidence(s);
      const li = html(`<li class="a-row a-layer${s.wide ? ' wide' : ''}" data-stage="${s.id}" style="--bg:${BANDS[i + 1]};--pbg:${BANDS[i]}">${wave(i)}<span class="a-strat">${s.when}</span>${i % 2 ? bury(['pebbles', 'spiral', 'stone'][(i >> 1) % 3], `left:${12 + i * 5}%;bottom:26px`) : ''}<div class="a-in"><div class="a-mark">${appTile(s.app)}</div>
        <div class="a-txt"><div class="a-words"><p class="a-meta"><span class="eyebrow">${s.tool}</span></p><h2 class="t800">${copy(s.title)}</h2><p class="lede">${copy(s.text)}</p>${s.link ? `<p class="a-out">${s.link.href ? `<a class="up" href="${esc(s.link.href)}" target="_blank" rel="noopener">` : '<span class="up">'}${outWords(s.link)}${s.link.href ? '</a>' : '</span>'}</p>` : ''}</div>${pn(s)}</div>
        <div class="niche" style="--nard:${s.nar || 1.6};--narp:${s.narp || s.nar || 1.6}"><div class="fit"></div></div></div></li>`);
      $('.fit', li).append(w); list.append(li);
      let loading = null, ready = false, hinted = false; w.inert = true;
      const hit = () => { if (ready && !hinted && w.hint) { hinted = true; setTimeout(w.hint, RM ? 0 : 700); } };
      const load = () => loading || (loading = Promise.resolve(loadPiece(w)).then(() => { ready = true; li.classList.add('piece-ready'); w.inert = false; if (li.classList.contains('on')) hit(); }));
      hooks[s.id] = { load, hit, play: w.play, rest: w.rest, pause: w.pause, stop: w.stop, hold: w.hold, measure: w.measure };
    });
    const v = { el, id: c.id, similar: $('.a-similar', el), similarEmails: $('.a-similar-emails', el), related, relatedEmails, final:fin, top: 0, first: UI.down, rows: $$('.a-row', el).map(r => ({ el: r, mark: $('.a-chest, .a-mark', r), fit: $('.fit', r), always: !!r.dataset.always, on: !!r.dataset.always, name: (L.find(s => s.id === r.dataset.stage) || {}).name || '', ...(hooks[r.dataset.stage] || {}) })) };
    const other = (box, w) => { if (!box || !w) return null; let loading; w.inert = true; return {el:box, load:()=>loading || (loading=Promise.resolve(loadPiece(w)).then(()=>{box.classList.add('piece-ready');w.inert=false;}))}; };
    const mediaRows = v.rows.filter(r=>!r.always);
    v.mediaRows = mediaRows;
    v.lazyStops = [null, null, ...mediaRows];
    if (v.similar) v.lazyStops.push(v.similarLazy = other($('.a-similar-pieces',el),related));
    if (v.similarEmails) v.lazyStops.push(v.emailLazy = other($('.a-similar-email-box',el),relatedEmails));
    v.lazyStops.push(null); v.rock = $('.a-rock', el);
    v.started = false;
    v.loadInitial = () => v.initial || (v.initial = fin.load().then(()=>mediaRows[0]?.load()));
    v.loadAt = k => { for(let j=Math.max(1,k);j<=Math.min(v.lazyStops.length-1,k+2);j++)v.lazyStops[j]?.load?.(); };
    v.startLoading = () => { v.started=true; v.loadAt(v.k||0); };
    keepFocus(el); el.addEventListener('scroll', () => { if(cur===v&&el.scrollTop>0&&!v.started)v.startLoading();if (!raf) raf = requestAnimationFrame(() => { raf = 0; update(); }); }, {passive:true});
    el.addEventListener('wheel',()=>v.startLoading(),{passive:true});
    el.addEventListener('touchmove',()=>v.startLoading(),{passive:true});
    el.addEventListener('pointermove',e=>{if(e.buttons)v.startLoading();},{passive:true});
    el.addEventListener('keydown',e=>{if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(e.key))v.startLoading();});
    $('.a-back', el).addEventListener('click', () => goTo(''));
    $$('.a-toc button', el).forEach(b => b.addEventListener('click', () => { const j=L.findIndex(s => s.id === b.dataset.to)+1+v.surfaceStops; v.startLoading();v.loadAt(j);scrollTo(el,v.stops[j]); }));
    $('.a-nextc', el).addEventListener('click', () => goTo(nextc?.id));
    DEFER_MEDIA = wasDeferred; return v;
  }
  function cMeasure(v) {
    const sc=v.el,H=sc.clientHeight,head=8,fade=H-(isPhone()?104:132),room=fade-8;
    v.rock.style.height='';
    v.related?.measure?.();
    sc.style.setProperty('--opening-ground',room+'px');sc.style.setProperty('--surface-padding',(H-room+8)+'px');
    if(v.similar)v.similar.style.paddingBottom='';
    if(v.similarEmails){v.similarEmails.style.marginTop='';$('.a-similar-email-box',v.similarEmails).style.height='';}
    const origin=()=>sc.getBoundingClientRect().top-sc.scrollTop,doc=e=>{const q=e.getBoundingClientRect(),o=origin();return{top:q.top-o,bottom:q.bottom-o,height:q.height};};
    sc.style.removeProperty('--head-drop');
    const available=room-doc($('.a-chead > .lede',sc)).bottom-32;
    v.opening=v.final.layoutOpening(available,isCompact());
    if(v.opening)sc.style.setProperty('--head-drop',Math.max(0,available-v.opening.height)/2+'px');
    const layers=v.rows.filter(r=>!r.always),surface=v.rows.find(r=>r.always);
    (v.pushed||[]).forEach(e=>e.style.marginTop='');v.pushed=[];$('.a-acts',sc).style.marginTop='';
    v.rows.forEach(r=>{r.el.style.paddingBottom='';const n=$('.niche',r.el);if(n){n.style.maxHeight='';r.measure?.(n);r.nativeHeight=n.getBoundingClientRect().height;r.floor=Math.min(r.nativeHeight,Math.max(240,r.nativeHeight*2/3));n.dataset.nativeHeight=r.nativeHeight;n.dataset.floor=r.floor;}});
    const read=()=>v.rows.forEach(r=>{const m=r.mark.getBoundingClientRect();r.y=m.top+m.height/2-origin();r.high=Math.min(...$$('.niche,.a-txt',r.el).map(e=>doc(e).top));r.low=Math.max(...$$('.niche,.a-side,.a-txt',r.el).map(e=>doc(e).bottom));
      if(r.fit){const f=r.fit.getBoundingClientRect();r.fit.style.setProperty('--fx',(m.left+m.width/2-f.left-f.width/2).toFixed(1)+'px');r.fit.style.setProperty('--fy',(m.top+m.height/2-f.top-f.height/2).toFixed(1)+'px');}});
    const position=r=>{const j=v.rows.indexOf(r),prev=j?v.rows[j-1].low+1:0,d=doc($('.a-strat',r.el)),n=$('.niche',r.el),required=()=>Math.max(0,r.low-room,prev);
      let ceiling=Math.floor(Math.min(r.high-head,d.top-head));
      for(let pass=0;pass<3&&required()>ceiling+.01&&n;pass++){
        const q=n.getBoundingClientRect(),txt=$('.a-txt',r.el).getBoundingClientRect();if(q.height<=r.floor+.01||q.bottom<txt.bottom-.5)break;
        n.style.maxHeight=Math.max(r.floor,q.height-(required()-ceiling)-1)+'px';read();
      }
      const need=required();r.dateFallback=need>ceiling+.01;
      if(r.dateFallback)ceiling=Math.floor(r.high-head);
      const low=r.dateFallback?Math.max(need,d.bottom):need;
      const landing=Math.max(0,Math.ceil(clamp(r.y-stick+PAST,low,Math.max(low,ceiling))));
      const eye=doc($('.a-txt .eyebrow',r.el));
      return eye.top-landing<head?Math.max(landing,Math.ceil(Math.max(eye.bottom,doc(r.mark).bottom))):landing;
    };
    read();layers.forEach(position);read();
    // A note beside a piece: the bottom of its last line sits on the bottom edge of the piece's frame. Stacked, it follows the words.
    // Over a wide piece it stays under "My part", where it was put.
    layers.forEach(r=>{const note=$('.a-note',r.el);if(!note)return;note.style.marginTop='';if(isCompact()||r.el.classList.contains('wide'))return;
      const f=$('.w-clip-frame, .w-tile, .w-pic, .w-wipe',$('.niche',r.el));if(!f)return;
      // the piece may still sit small inside its chest: measure it where it lands
      const w=$('.fit',r.el).firstElementChild,was=w.style.transform;w.style.transition='none';w.style.transform='none';
      const gap=f.getBoundingClientRect().bottom-note.getBoundingClientRect().bottom;
      w.style.transform=was;void w.offsetWidth;w.style.transition='';
      if(gap>0)note.style.marginTop=(parseFloat(getComputedStyle(note).marginTop)+gap)+'px';});
    read();
    // The usual line for a section's label: where it stands when the section's top is at the head line.
    const reference=head+parseFloat(getComputedStyle(sc).getPropertyValue('--rt'));
    // Measure the existing surface boxes without adding space inside the side column.
    const surfaceBoxes = $$('.a-facts > div,.crafts,.a-toc > .eyebrow,.a-toc li', surface.el);
    const groups = [];
    surfaceBoxes.forEach(e => {
      const q = doc(e), previous = groups.at(-1);
      if (e.parentElement.matches('.a-facts') && previous?.[0].parentElement === e.parentElement && Math.abs(doc(previous[0]).top - q.top) < 1) previous.push(e);
      else groups.push([e]);
    });
    const bounds = g => ({top: Math.min(...g.map(e => doc(e).top)), bottom: Math.max(...g.map(e => doc(e).bottom))});
    const eye = $('.a-txt .eyebrow', surface.el), text = $('.a-txt', surface.el);
    let surfaceY = Math.ceil(doc(eye).top - reference);
    const more = [];   // the surface's further stops, on a narrow window
    if (!isCompact()) {
      const high = Math.min(doc(text).top, ...groups.map(g => bounds(g).top)), low = Math.max(doc(text).bottom, ...groups.map(g => bounds(g).bottom));
      surfaceY = Math.ceil(Math.max(doc($('.a-csky', sc)).bottom, Math.min(high - head, Math.max(surfaceY, low - room))));
    } else {
      surfaceY = Math.ceil(Math.max(surfaceY, doc(text).bottom - room));
      // A group of the side that doesn't stand whole above the fade waits for the next stop, below the window, so no line
      // stands half under the control (a whole side that fits one screen goes there together).
      const factsTop = doc($('.a-facts', surface.el)).top, sideBottom = Math.max(...groups.map(g => bounds(g).bottom));
      const item = g => g[0].matches('.a-toc li'), label = g => g[0].matches('.a-toc > .eyebrow');
      for (let y = surfaceY, last = null, pass = 0; pass < 4; pass++) {
        const first = groups.find(g => bounds(g).bottom - y > fade + .5);
        if (!first || first === last) break;
        // The list's last item doesn't go on alone, and the list's label goes on with its first item.
        let k = groups.indexOf(first); const floor = last ? groups.indexOf(last) : -1;
        if (k === groups.length - 1 && item(first) && k - 1 > floor && item(groups[k - 1])) k--;
        if (item(groups[k]) && k - 1 > floor && label(groups[k - 1])) k--;
        const from = pass === 0 && sideBottom - factsTop <= fade - head ? groups[0] : groups[k], top = bounds(from).top - y;
        if (top < H + 8) from.forEach(e => { e.style.marginTop = parseFloat(getComputedStyle(e).marginTop) + Math.ceil(H + 8 - top) + 'px'; v.pushed.push(e); });
        y = Math.floor(bounds(from).top - head); more.push(y); last = from;
      }
    }
    v.surfaceStops = 1 + more.length; sc.dataset.surfaceStops = v.surfaceStops;
    // The next section's head (its date, label and title) stands whole above the fade at a stop, or waits below the window.
    const head2=r=>r&&[$('.a-strat',r.el),$('.a-txt',r.el)].filter(Boolean);
    // After the surface, any other line of that section that shows there counts too: a piece's caption under the fade
    // sends the whole section below the window with its head. At the side's own further stop, the section always waits.
    // The piece is measured where it lands, not small in its chest.
    const cutLine=(el,y)=>{if(!el)return false;const o=origin(),pieces=$$('.fit > *',el),was=pieces.map(p=>[p.style.transition,p.style.transform]);let cut=false;
      pieces.forEach(p=>{p.style.transition='none';p.style.transform='none';});
      const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
      for(let n;!cut&&(n=w.nextNode());){if(!n.textContent.trim()||n.parentElement.closest('svg,[aria-hidden="true"]'))continue;const t=document.createRange();t.selectNodeContents(n);
        cut=[...t.getClientRects()].some(q=>q.height>=1&&q.top-o-y<H&&q.bottom-o-y>fade);}
      pieces.forEach((p,i)=>{p.style.transform=was[i][1];void p.offsetWidth;p.style.transition=was[i][0];});
      return cut;};
    const addGap=(r,y,h,all,wait)=>{if(!h?.length)return;const q=h.map(doc),top=Math.min(...q.map(b=>b.top))-y,bottom=Math.max(...q.map(b=>b.bottom))-y;if(top<H&&(wait||bottom>fade||cutLine(all,y)))r.el.style.paddingBottom=Math.ceil(H+8-top)+'px';};
    addGap(surface,more.at(-1) ?? surfaceY,head2(layers[0]),layers[0]?.el,more.length>0);
    const after=v.similar&&[$(':scope > .eyebrow',v.similar),$(':scope > h2',v.similar)];
    layers.forEach((r,i)=>{ read(); const y=position(r); addGap(r,y,layers[i+1]?[$('.a-strat',layers[i+1].el),$('.a-txt .eyebrow',layers[i+1].el),$('h2',layers[i+1].el)].filter(Boolean):after); });
    read();
    const last=layers.at(-1);
    let lastY=position(last), similarY=null, emailY=null;
    if(v.similar){
      similarY=Math.ceil(doc($(':scope > .eyebrow',v.similar)).top-reference);
      if(v.similarEmails){
        const section=v.similarEmails,box=$('.a-similar-email-box',section),heading=$('h3',section),covers=$('.a-similar-pieces',v.similar),ref=doc($(':scope > .eyebrow',v.similar)).top-similarY;
        const needed=ref+1-(doc(heading).top-doc(covers).bottom);if(needed>0)section.style.marginTop=(parseFloat(getComputedStyle(section).marginTop)+Math.ceil(needed))+'px';
        const atSimilar=doc(heading),top=atSimilar.top-similarY;
        if(top<H&&atSimilar.bottom-similarY>fade+1)section.style.marginTop=(parseFloat(getComputedStyle(section).marginTop)+Math.ceil(H+8-top))+'px';
        const h=doc(heading).top,offset=doc(box).top-h,targetBottom=fade-48;
        box.style.height=Math.max(240,targetBottom-ref-offset)+'px';
        emailY=Math.round(doc(heading).top-ref);
      }
    }
    // The end of the dig: the Next chest button right under the last section, then the rock. The last stop is the page's
    // end, with the button and some of the rock above the fade; every line of the last section is whole there, or above the window.
    const button=doc($('.a-nextc',sc)), rockTop=doc(v.rock).top, rockMin=isPhone()?150:220;
    const before=emailY??similarY??lastY;
    // A line's ink, not its box: a big heading's descenders hang below its box.
    const ink=e=>{const b=doc(e),r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect();if(!q.height)return b;const o=origin();return{top:Math.min(b.top,q.top-o),bottom:Math.max(b.bottom,q.bottom-o)};};
    const texts=(v.similarEmails?$$('h3, .lede',v.similarEmails):v.similar?$$(':scope > .eyebrow, :scope > h2, :scope > .lede, .a-similar-pieces figcaption',v.similar):[...$$('.a-txt p, .a-txt h2, .a-txt h3',last.el),$('.a-strat',last.el)]).map(ink);
    const top=v.similarEmails?doc($('h3',v.similarEmails)).top:v.similar?doc($(':scope > .eyebrow',v.similar)).top:Math.min(last.high,doc($('.a-strat',last.el)).top);
    // Move a stop down until no line is cut at the window's top and the first line below has some air above it.
    const clear=y=>{for(let pass=0;pass<24;pass++){const t=texts.find(q=>q.top<y+20&&q.bottom>y+.5);if(!t)break;y=Math.ceil(t.bottom+1);}return y;};
    const want=Math.ceil(rockTop+rockMin-fade);
    let endY, shared=false;
    if(want<=before){endY=before;shared=true;}
    else if(want-before<120&&top-want>=head){endY=want;shared=true;}
    else endY=clear(Math.max(want,before+120));
    // The rock ends the page exactly at the last stop.
    v.rock.style.height=Math.ceil(endY+H-rockTop)+'px';
    v.max=sc.scrollHeight-H;
    if(v.max>endY){v.rock.style.height=(parseFloat(v.rock.style.height)-(v.max-endY))+'px';v.max=sc.scrollHeight-H;}
    if(shared){if(v.similarEmails)emailY=v.max;else if(v.similar)similarY=v.max;else lastY=v.max;}
    v.stops=[0,surfaceY,...more,...layers.map(r=>clamp(r===last?lastY:position(r),0,v.max))];
    v.names=['',raw(UI.surfaceStrat),...more.map((_,i)=>i?null:UI.under),...layers.map(r=>r.name)];
    v.lazyStops=[null,...Array(v.surfaceStops).fill(null),...v.mediaRows];
    if(v.similar){v.stops.push(clamp(similarY,0,v.max));v.names.push(UI.similar);v.lazyStops.push(v.similarLazy);}
    if(v.similarEmails){v.stops.push(clamp(emailY,0,v.max));v.names.push(UI.similarEmails);v.lazyStops.push(v.emailLazy);}
    if(!shared){
      // At the stop before the end, the button stands whole above the fade or waits below the window, never in the fade
      // behind the control; the last section stays whole either way.
      const j=v.stops.length-1,y=v.stops[j],low=Math.max(...texts.map(q=>q.bottom),v.similar?0:last.low);
      if(button.top<y+H-.5&&button.bottom>y+fade+.5){
        const down=Math.ceil(button.bottom+8-fade),up=Math.floor(button.top-H-8);
        if(top-down>=head&&endY-down>=120)v.stops[j]=down;else if(up-v.stops[j-1]>=120&&low<=up+room)v.stops[j]=up;
        else{   // neither: the button waits below the window there, a little further under the last section
          const acts=$('.a-acts',sc);acts.style.marginTop=parseFloat(getComputedStyle(acts).marginTop)+Math.ceil(y+H+8-button.top)+'px';v.max=sc.scrollHeight-H;
        }
      }
      v.stops.push(v.max);v.names.push(UI.bottom);v.lazyStops.push(null);
    }
  }
  const scrollerHeight = v => v.el.clientHeight;
  function cUpdate() {
    const v = cur; if (!v.stops) return; const st = v.el.scrollTop, line = st + stick + 2;v.el.classList.toggle('opening',st<8);
    v.rows.forEach(r => { if (!r.on && r.y <= line) { r.on = true; r.el.classList.add('on'); if (r.hit) r.hit(); } });
    const k = v.stops.reduce((a, s, i) => s <= st + 8 ? i : a, 0), end = k >= v.stops.length - 1 || st >= v.max - 4;
    v.k = k; v.end = end; v.rock.classList.toggle('on', st > v.max - v.el.clientHeight);
    if (v.started) {
      v.loadAt(k);
      v.lazyStops.forEach(r=>{if(!r)return;const b=r.el.getBoundingClientRect();if(b.bottom>0&&b.top<scrollerHeight(v)*2.5)r.load?.();});
    }
    const s0 = v.stops[k], s1 = v.stops[Math.min(k + 1, v.stops.length - 1)];       // where the page is, for a resize: on a stop, or part of the way to the next
    v.on = Math.abs(st - s0) <= 8; v.frac = s1 > s0 ? clamp((st - s0) / (s1 - s0), 0, 1) : 0;
    const to = v.names[k + 1]; say(end ? UI.surface : st < 8 ? v.first : to === null ? UI.keep : UI.next + to);
    go.dataset.n = end ? 'up' : 'down'; go.dataset.b = 'up'; goBack.disabled = st < 8;
  }
  function cStep(dir) {
    const v = cur, st = v.el.scrollTop; v.startLoading();v.loadAt(dir>0?v.k+1:Math.max(0,v.k-1));
    if (dir > 0) scrollTo(v.el, v.end ? 0 : v.stops[v.k + 1]);
    else scrollTo(v.el, st > v.stops[v.k] + 8 ? v.stops[v.k] : v.stops[Math.max(0, v.k - 1)]);
  }
  const measure = v => v === idx ? hMeasure() : cMeasure(v);
  function updateEdges(){
    if(!idx)return;const v=idx,st=v.el.scrollTop,show=cur===v&&v.n>1&&v.dug&&st>=v.digY-8&&!atBed(v,st)&&matchMedia('(hover:hover) and (pointer:fine)').matches;
    const rowShow=cur===v&&v.n>1&&v.dug&&st>=v.digY-8&&!atBed(v,st);
    let clear=false;
    if(cur===v){
      const bottom=Math.max(...v.items.map(it=>$('.pill',it.el).getBoundingClientRect().bottom)),top=bottom+14;
      v.rail.style.top=(top-root.getBoundingClientRect().top)+'px';
      clear=top+28<=Math.min(root.getBoundingClientRect().bottom,go.getBoundingClientRect().top-24);
    }
    v.rail.classList.toggle('on',rowShow&&clear);
    v.edges.forEach((button,i)=>{const on=show&&(i?v.k<v.n-1:v.k>0);button.classList.toggle('on',on);button.disabled=!on;});
  }
  function update() { if (cur) cur === idx ? hUpdate() : cUpdate(); updateEdges(); }
  function scrollTo(sc, top) { if(sc===idx?.el)idx.verticalProgram();sc.scrollTo({ top, behavior: RM ? 'auto' : 'smooth' }); }

  function swap(to) {
    if(flight)flight.stop();
    const from=cur;if(ZOOM)ZOOM.close(true);
    if(from&&(to===idx||from===idx))wakeRow();
    if(from&&from!==idx){from.rows.forEach(r=>r.stop&&r.stop());from.related?.stop();from.relatedEmails?.stop();}
    const returning=to===idx,cv=returning?from:from===idx?to:null;
    const rowImage=id=>$(`.h-item[data-id="${id}"] [data-scene-cover], .h-item[data-id="${id}"] .fit > img`,idx.el);
    const visible=r=>r&&r.width>40&&r.corners.every(p=>p.x>=0&&p.y>=0&&p.x<=root.clientWidth&&p.y<=root.clientHeight);
    const a=cv&&!RM?(returning?$('[data-cover]',from.el):rowImage(cv.id)):null,r0=a?coverPlane(a):null;
    if(from)from.top=from.el.scrollTop;
    restScenes(idx,true);
    const cold=returning&&!rowSeen&&cv,rowIndex=returning&&cv?idx.items.findIndex(it=>it.id===cv.id):-1;
    cur=to;cas=returning?null:to;if(returning)pointerReady=performance.now()+(RM?0:380);
    to.el.hidden=false;to.el.inert=false;to.el.classList.remove('out');setVh();
    if(cold&&rowIndex>=0){
      idx.el.classList.add('jump','still');idx.dug=true;idx.el.classList.add('dug','been');rowKeys(idx);
      idx.items.forEach(it=>it.el.classList.add(canOpen(it.id)?'on':'found'));
    }
    if(returning&&idx.dug&&rowIndex>=0)idx.hot=rowIndex;
    measure(to);
    if(returning&&idx.dug&&rowIndex>=0){idx.k=stopFor(idx,rowIndex);idx.hot=rowIndex;place('none');}
    if(cold)to.top=idx.digY;
    if(returning)idx.verticalProgram();
    to.el.scrollTop=returning?to.top:0;
    if(returning)rowSeen=true;
    const frame=cv&&visible(r0)?returning?rowImage(cv.id):$('[data-fly]',to.el):null;
    const inner=frame&&(returning?frame:$('[data-cover]',to.el)),r1=inner?coverPlane(inner):null,flies=!!inner&&visible(r1);
    if(from){from.el.inert=true;from.el.classList.add('out');setTimeout(()=>{if(cur!==from){from.el.hidden=true;from.el.inert=true;}from.el.classList.remove('out');},RM?0:360);}
    if(!returning){to.el.classList.remove('arrive');to.el.classList.toggle('flying',flies);void to.el.offsetWidth;if(from)to.el.classList.add('arrive');}
    update();if(flies){
      const dy=returning&&idx.dug?idx.el.scrollTop-idx.digY:0;
      const end=Math.abs(dy)>.5?{...r1,y:r1.y+dy,corners:r1.corners.map(p=>({...p,y:p.y+dy}))}:r1;
      fly(a,inner,r0,end);
    }
    // Back to the row, its chest takes the focus. Back to a landing that was never dug (the case opened from a card under
    // it), the landing stays as it was: no glide down to the row.
    const home=returning&&cv&&idx.dug?idx.items.find(it=>it.id===cv.id):null;
    if(home){focusRestoring=true;$('.pill',home.el).focus({preventScroll:true});focusRestoring=false;focusChest(rowIndex);}else to.el.focus({preventScroll:true});
  }
  // Recover the painted picture plane, including contain letterboxes and every ancestor's turn/scale.
  function coverPlane(image) {
    const cs=getComputedStyle(image),w=parseFloat(cs.width),h=parseFloat(cs.height),nw=image.naturalWidth||Number(image.getAttribute('width')),nh=image.naturalHeight||Number(image.getAttribute('height'));
    if(!nw||!nh||!w||!h)return null;
    let matrix=new DOMMatrix();
    for(let el=image;el&&el!==root.parentElement;el=el.parentElement){const t=getComputedStyle(el).transform;if(t!=='none')matrix=new DOMMatrix(t).multiply(matrix);}
    const {a,b,c,d}=matrix,r=image.getBoundingClientRect(),origin=root.getBoundingClientRect();
    const tx=r.left-origin.left-Math.min(0,a*w,c*h,a*w+c*h),ty=r.top-origin.top-Math.min(0,b*w,d*h,b*w+d*h);
    const scale=cs.objectFit==='contain'?Math.min(w/nw,h/nh):null,pw=scale?nw*scale:w,ph=scale?nh*scale:h;
    const x=tx+a*(w-pw)/2+c*(h-ph)/2,y=ty+b*(w-pw)/2+d*(h-ph)/2;
    const corners=[[0,0],[pw,0],[pw,ph],[0,ph]].map(([u,v])=>({x:x+a*u+c*v,y:y+b*u+d*v}));
    return {x,y,width:Math.hypot(a,b)*pw,height:Math.hypot(c,d)*ph,angle:Math.atan2(b,a)*180/Math.PI,corners,nw,nh};
  }
  function fly(from,to,start,end) {
    const copy=from.cloneNode();copy.removeAttribute('data-im');copy.removeAttribute('data-scene-cover');copy.removeAttribute('data-cover');copy.className='cover-flight';copy.alt='';copy.setAttribute('aria-hidden','true');
    const a=from.closest('.final-unit')||from.closest('[data-scene-face]')||from.closest('.sc-media')||from,b=to.closest('.final-unit')||to.closest('[data-scene-face]')||to.closest('.sc-media')||to,av=a.style.visibility,bv=b.style.visibility;
    const screens=[from.closest('.sc-screen'),to.closest('.sc-screen')].filter(Boolean);screens.forEach(screen=>screen.classList.add('sc-vacant'));
    Object.assign(copy.style,{width:start.nw+'px',height:start.nh+'px'});
    // The settled unit supplies the frame's local coordinates. Apply the picture's exact
    // plane to that frame on every tick; its hidden picture is the registration point.
    const framed = [from, to].find(im => im.closest('.final-unit:is(.dev-phone,.w-win)'));
    let frame = null, local = null;
    const home = !!from.closest('.final-unit');
    if (framed) {
      const unit = framed.closest('.final-unit'), u = unit.getBoundingClientRect(), p = coverPlane(framed);
      local = { x: p.x - (u.left - root.getBoundingClientRect().left), y: p.y - (u.top - root.getBoundingClientRect().top), width: p.width, height: p.height, radius: unit.matches('.w-win') ? parseFloat(getComputedStyle(unit).borderBottomLeftRadius) * start.nw / p.width : 0 };
      frame = html('<div class="w-final cover-flight-frame" aria-hidden="true"></div>');
      Object.assign(frame.style, { width: u.width + 'px', height: u.height + 'px' });
      const shell = unit.cloneNode(true);
      Object.assign(shell.style, { position: 'relative', width: '100%', height: '100%', left: 'auto', bottom: 'auto', visibility: 'visible', opacity: '1', animation: 'none', transform: 'none' });
      shell.removeAttribute('data-fly');
      $$('img', shell).forEach(im => { im.removeAttribute('data-cover'); im.removeAttribute('data-im'); im.style.visibility = 'hidden'; });
      frame.append(shell); root.append(frame);
    }
    const draw=t=>{
      const x=lerp(start.x,end.x,t),y=lerp(start.y,end.y,t),angle=lerp(start.angle,end.angle,t),w=lerp(start.width,end.width,t),h=lerp(start.height,end.height,t);
      copy.style.transform=`translate(${x}px,${y}px) rotate(${angle}deg) scale(${w/start.nw},${h/start.nh})`;
      if(frame){
        const sx=w/local.width,sy=h/local.height,rad=angle*Math.PI/180,dx=local.x*sx,dy=local.y*sy;
        frame.style.transform=`translate(${x-dx*Math.cos(rad)+dy*Math.sin(rad)}px,${y-dx*Math.sin(rad)-dy*Math.cos(rad)}px) rotate(${angle}deg) scale(${sx},${sy})`;
        const time=1-Math.pow(1-t,.25); // inverse of QUART: fade over half the flight's time
        const opacity=clamp(home?2*(1-time):2*time,0,1);frame.style.opacity=opacity;
        // The browser's lower corners clip its picture as well as its body.
        if(local.radius)copy.style.borderRadius=`0 0 ${local.radius*opacity}px ${local.radius*opacity}px`;
      }
    };
    let cleared=false;
    const clear=()=>{if(cleared)return;cleared=true;a.style.visibility=av;b.style.visibility=bv;screens.forEach(screen=>screen.classList.remove('sc-vacant'));copy.remove();frame?.remove();flight=null;};
    draw(0);a.style.visibility='hidden';b.style.visibility='hidden';root.append(copy);
    const unit=to.closest('.final-unit');if(unit)unit.classList.add('landing');
    const landed=()=>Promise.resolve(unit?.ready).then(()=>requestAnimationFrame(()=>requestAnimationFrame(clear)));
    const run=tween(760,draw,landed,QUART);flight={stop(){run.stop();clear();}};
  }
  // The pill's words. On phones the pill keeps one width whatever they say: up to two balanced lines at 14 px, else 13, else 12.
  let said = '';
  function say(t) { if (t === said) return; said = t; goT.textContent = t; fitWords(); }
  function fitWords() {
    goT.style.fontSize = '';
    if (!isPhone()) return;
    for (const px of [14, 13, 12]) {
      goT.style.fontSize = px + 'px';
      const lines = Math.round(goT.getBoundingClientRect().height / parseFloat(getComputedStyle(goT).lineHeight));
      if (lines <= 2 && goT.scrollWidth <= goT.clientWidth + .5) return;
    }
  }
  function setVh() { const h = root.clientHeight; root.style.setProperty('--vh', h + 'px'); stick = h * .42; }

  return {
    init(r) {
      root=r;root.addEventListener('load', e => { if(e.target.matches?.('img[data-im]'))e.target.classList.add('in'); },true);root.style.setProperty('--soil',soil);root.style.setProperty('--strata',strata);idx=buildIndex();
      go=html(`<div class="go a-go" data-n="down" data-b="up"><button type="button" class="go-back" aria-label="${esc(UI.back)}">${ARR}</button><button type="button" class="go-next"><span class="go-t">${esc(UI.dig)}</span>${ARR}</button></div>`);
      root.append(idx.el,html('<div class="a-scrim"></div>'),idx.rail,go);goT=$('.go-t',go);goBack=$('.go-back',go);
      goBack.addEventListener('click',()=>{cur===idx?hStep(-1):cStep(-1);});
      go.addEventListener('wheel',e=>{if(e.ctrlKey||!cur)return;if(cur!==idx)cur.startLoading();if(cur===idx)idx.verticalInput();cur.el.scrollTop+=e.deltaY*(e.deltaMode===1?32:1);e.preventDefault();},{passive:false});
      $('.go-next',go).addEventListener('click',()=>cur===idx?hStep(1):cStep(1));
      const wake=()=>setTimeout(wakeRow,300);
      if(document.readyState==='complete')wake();else addEventListener('load',wake,{once:true});
    },
    show(id) {
      let to=idx;
      if(id&&canOpen(id)){if(!cache.has(id)){const c=buildCase(caseById(id));$$('img[data-im]',c.el).forEach(im=>{if(im.complete&&im.naturalWidth)im.classList.add('in');});cache.set(id,c);root.append(c.el);}to=cache.get(id);}
      if(cur!==to)swap(to);else to.el.focus({preventScroll:true});
      if(to!==idx)to.loadInitial();
    },
    resize() {
      if(!cur)return;
      if(flight)flight.stop();
      restScenes(idx,true);
      const zoom=ZOOM; zoom?.beforeResize();
      const v=cur,at=v.at,part=v.part,k=v.k,on=v.on,end=v.end,frac=v.frac,surfaceStops=v.surfaceStops;
      setVh();fitWords();measure(v);
      if(v===idx)v.verticalProgram();
      if(v===idx)v.el.scrollTop=at===3?v.max:at===2?v.lowY||v.digY:at===1?v.digY:Math.round(part*v.digY);
      else { const mapped=k>surfaceStops?k+v.surfaceStops-surfaceStops:Math.min(k||0,v.surfaceStops),j=Math.min(mapped,v.stops.length-1), s0=v.stops[j],s1=v.stops[Math.min(j+1,v.stops.length-1)];v.el.scrollTop=end?v.stops[v.stops.length-1]:on?s0:Math.round(lerp(s0,s1,frac||0)); }
      update(); zoom?.resize();
    },
    key(e) {
      if(cur===idx){
        idx.pointerChest=null;
        if(e.key==='Tab'){
          const tabs=$$('button,a[href],input,select,textarea,[tabindex]',root).filter(el=>el.tabIndex>=0&&!el.disabled&&!el.closest('[hidden],[inert]')&&el.getBoundingClientRect().width>0&&getComputedStyle(el).visibility!=='hidden');
          const at=tabs.indexOf(document.activeElement),target=at<0?(e.shiftKey?null:tabs[0]):tabs[at+(e.shiftKey?-1:1)];
          if(target?.matches('.h-item .pill')){e.preventDefault();target.focus({preventScroll:true});return;}
        }
      }
      if(e.key==='Escape'&&ZOOM){ZOOM.close();return;}
      if(e.key==='Escape'&&cur!==idx){goTo();return;}
      if(cur===idx&&idx.el.contains(document.activeElement)){
        const st=idx.el.scrollTop,D=idx.digY,k=e.key,down=['ArrowDown','PageDown',' '].includes(k)&&!e.shiftKey,up=['ArrowUp','PageUp'].includes(k)||k===' '&&e.shiftKey;
        if((st<1&&down)||(Math.abs(st-D)<8&&up)){e.preventDefault();idx.verticalGlide(down?D:0);return;}
        if(k==='Home'||k==='End'){e.preventDefault();scrollTo(idx.el,k==='Home'?0:idx.max);return;}
        if(['ArrowDown','ArrowUp','PageDown','PageUp',' '].includes(k))idx.verticalInput();
      }
      if(cur!==idx||!idx.dug||(e.key!=='ArrowRight'&&e.key!=='ArrowLeft'))return;
      const focused=!!document.activeElement.closest?.('.h-item .pill');
      const dir=e.key==='ArrowRight'?1:-1;e.preventDefault();
      if(idx.n>1)selectCurrent(idx.hot+dir);
      else{const h=clamp(idx.hot+dir,0,N-1);if(h!==idx.hot){idx.hot=h;place('side',460);}}
      if(focused)$('.pill',idx.items[idx.hot].el).focus({preventScroll:true});
    }
  };
}
