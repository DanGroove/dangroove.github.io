// A single completion accent, started by the last count landing (the twelfth since 2026-12-07, NOTES-1207B N7).
import { FINDS, FIND_PLAY, C } from './data.mjs';
import { clamp01, VIEW } from './trip.mjs';
import { JOURNEY, stepsFocus, stepsRelease } from './steps.mjs';
import { FD, attr, ease, findSvg, findView } from './findkit.mjs';

export function findAll(svg) {
  const A = FIND_PLAY.all, frame = svg.querySelector('rect[x="18"][y="18"]'), knots = [...svg.querySelectorAll('.chart-knot')], markers = FINDS.filter(f => f.n).map(f => ({ el: svg.querySelector('#mk-' + f.id), at: f.mark }));
  const comet = findSvg('rect', { class: 'l', x: A.frame[0], y: A.frame[1], width: A.frame[2], height: A.frame[3], pathLength: A.length, 'stroke-dasharray': A.dash.join(' '), 'stroke-dashoffset': A.length, 'pointer-events': 'none', opacity: 0 }); comet.style.strokeWidth = A.width; svg.querySelector('#finds').appendChild(comet);
  const o = { done: false, ts: null, wide: null, knotAt: null, inv: 0 };
  // 2026-12-07, NOTES-1207B N8: the knots invert (.knot-inv) for the visit, each as the comet reaches it; a last chest after the
  // comet: in its order once the map is free (findkit). RM: at once.
  o.invert = () => {
    if (o.knotAt || !FD.list.hoards?.items.every(h => h.open)) return; const Q = FIND_PLAY.all, P = 2 * (Q.frame[2] + Q.frame[3]), comet = o.ts !== null && !FD.rm;
    o.knotAt = Q.corners.map(c => FD.rm ? 0 : comet ? o.ts + Q.time * c / P : FD.now + Q.knotStep * Q.corners.filter(d => d < c).length);
  };
  o.start = () => {
    if (o.done) return; o.done = true; o.ts = FD.now;
    const Q = FIND_PLAY.all;
    // A find that has the camera hands it to the whole chart while the comet goes round, then takes it back.
    if (!FD.rm && JOURNEY.focus) { o.wide = JOURNEY.focus; stepsFocus(o.wide, Q.view); o.ts += Q.wait; }
    else if (!FD.rm && stepsFocus('all-found', Q.view)) { o.chart = true; o.ts += Q.wait; }
    o.invert();
    if (FD.rm) attr(frame, 'stroke-opacity', Q.frameAlpha);
    else {
      const wait = (o.ts - FD.now) * 1000;
      // D5: a soft paper sprite underlays the dash, keeping the particle pool last; native motion needs no frame writer.
      // F4: brighten the core; short windows retain clearance.
      const gradient=findSvg('radialGradient',{id:'comet-glow'});gradient.innerHTML='<stop stop-color="'+C.paper+'"/><stop offset=".35" stop-color="'+C.paper+'"/><stop offset="1" stop-color="'+C.paper+'" stop-opacity="0"/>';svg.querySelector('defs').append(gradient);
      const head=findSvg('circle',{class:'comet-head',r:(VIEW.h>720?10:4.5)/VIEW.s0,fill:'url(#comet-glow)',opacity:0,'pointer-events':'none'});comet.parentElement.prepend(head);o.head=head;const[x,y,w,h]=Q.frame;head.style.offsetPath='path("M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z")';head.style.offsetRotate='0deg';head.style.willChange='offset-distance,opacity';
      head.animate([{offsetDistance:Q.dash[0]+'%'},{offsetDistance:(100+Q.dash[0])+'%'}],{delay:wait,duration:Q.time*1000,easing:'linear',fill:'forwards'});
      head.animate([{opacity:1,offset:0},{opacity:1,offset:Q.time/(Q.time+Q.fade)},{opacity:0,offset:1}],{delay:wait,duration:(Q.time+Q.fade)*1000,easing:'linear',fill:'forwards'});
      comet.animate([{ strokeDashoffset: Q.length }, { strokeDashoffset: 0 }], { delay: wait, duration: Q.time * 1000, fill: 'forwards' });
      frame.animate([{ strokeOpacity: frame.getAttribute('stroke-opacity') }, { strokeOpacity: Q.frameAlpha }], { delay: wait + Q.time * 1000, duration: Q.fade * 1000, fill: 'forwards' });
    }
  };
  o.tick = t => {
    if (o.knotAt && o.inv < knots.length) knots.forEach((k, i) => { if (!k.inv && t >= o.knotAt[i]) { k.inv = true; o.inv++; k.classList.add('knot-inv'); } });
    if (o.ts === null || FD.rm) return;
    const Q = FIND_PLAY.all, age = t - o.ts, perimeter = 2 * (Q.frame[2] + Q.frame[3]);
    attr(comet, 'opacity', age < 0 ? 0 : age <= Q.time ? 1 : 1 - clamp01((age - Q.time) / Q.fade));
    knots.forEach((knot, i) => { const q = clamp01((age - Q.time * Q.corners[i] / perimeter) / Q.knotTime), at = Q.knots[i]; attr(knot, 'transform', `translate(${at[0]} ${at[1]}) rotate(${FIND_PLAY.kit.turn * ease(q)})`); });
    const pulse = Math.sin(Math.PI * clamp01(age / Q.markerTime)); markers.forEach(m => { const p = m.at; attr(m.el, 'transform', `translate(${p[0]} ${p[1]}) scale(${1 + (Q.markerScale - 1) * pulse}) translate(${-p[0]} ${-p[1]})`); });
    if (age >= Q.time + Math.max(Q.fade, Q.knotTime)) { o.ts = null; if (o.chart && JOURNEY.focus === 'all-found') queueMicrotask(stepsRelease); else if (o.wide && JOURNEY.focus === o.wide) queueMicrotask(() => stepsFocus(o.wide, findView(o.wide))); }
  };
  return o;
}
