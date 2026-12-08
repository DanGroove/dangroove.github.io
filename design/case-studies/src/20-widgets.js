// The ways a layer can show its piece. Every one returns an element whose size comes from its box (.fit), and may carry:
//   hint()  one small move the first time it is seen
//   stop()  called when the case study is left
//   play() / rest() / pause() / hold  retained optional animation hooks

// ---------- Still loading ----------
// Anything that waits for its pixels says so: after a quarter of a second, three dots pulse over it until they arrive.
const LOADING = '<span class="w-load" aria-hidden="true"><i></i><i></i><i></i></span>';
function busy(el, wait) {
  if (!el.busyCount) el.busyTimer = setTimeout(() => { el.dataset.busy = '1'; }, 250);
  el.busyCount = (el.busyCount || 0) + 1;
  const end = () => { if (--el.busyCount) return; clearTimeout(el.busyTimer); delete el.dataset.busy; };
  wait.then(end, end); return wait;
}

// ---------- Look closer ----------
// The piece you press grows to fill the page, over a veil. It is the same element: only its transform changes, so nothing is
// swapped or loaded. items: [{ el, cap, lift, max, clip }]. el grows; lift (default el) is what gets raised above the veil;
// max is the widest it should get, in px; clip is a clip player, which brings its controls along.
let ZOOM = null;                                                   // the one that is open, if any
function zoomable(root, items, opts = {}) {
  const n = items.length;
  const ui = html(`<div class="zm" hidden><div class="zm-veil"></div>
    <button type="button" class="w-rb ghost zm-x" aria-label="${esc(UI.close)}">${ICON.x}</button>
    <div class="zm-foot"><div class="zm-ctl"></div><div class="zm-row"><button type="button" class="w-rb ghost zm-prev" aria-label="${esc(UI.previous)}">${ARRB}</button><span class="zm-cap" aria-live="polite"></span><button type="button" class="w-rb ghost zm-next" aria-label="${esc(UI.nextPiece)}">${ARR}</button></div></div></div>`);
  const wait = html(LOADING); wait.classList.add('zm-wait');
  root.classList.add('zm-root'); root.append(ui, wait);
  const veil = $('.zm-veil', ui), cap = $('.zm-cap', ui), prev = $('.zm-prev', ui), next = $('.zm-next', ui), ctl = $('.zm-ctl', ui);
  if (n < 2) prev.hidden = next.hidden = true;
  const caption = i => n > 1 ? `${items[i].cap}${UI.pageSeparator}${i + 1}${UI.of}${n}` : items[i].cap;
  // Measure the whole set in the loaded page font, without changing the live caption.
  function measureCaption() {
    const row = $('.zm-row', ui), probe = cap.cloneNode(false);
    probe.removeAttribute('aria-live'); probe.style.cssText = 'position:absolute;visibility:hidden;flex:none;width:max-content;height:auto;max-width:none';
    row.append(probe);
    let width = 0;
    items.forEach((it, i) => { probe.textContent = caption(i); width = Math.max(width, probe.getBoundingClientRect().width); });
    const gap = parseFloat(getComputedStyle(row).gap), room = $('.zm-foot', ui).clientWidth - 32 - (n > 1 ? prev.getBoundingClientRect().width + next.getBoundingClientRect().width + gap * 2 : 0);
    width = Math.min(Math.ceil(width), Math.max(1, room)); probe.style.width = width + 'px';
    let height = 0;
    items.forEach((it, i) => { probe.textContent = caption(i); height = Math.max(height, probe.getBoundingClientRect().height); });
    cap.style.width = width + 'px'; cap.style.height = Math.ceil(height) + 'px'; probe.remove();
    if (items.some(it => it.clip)) {
      ctl.classList.add('reserved'); let height = 0;
      items.filter(it => it.clip).forEach(it => {
        const bar = it.clip.bar.cloneNode(true); bar.style.cssText = 'position:absolute;visibility:hidden'; ctl.append(bar);
        height = Math.max(height, bar.getBoundingClientRect().height); bar.remove();
      });
      ctl.style.minHeight = height + 'px';
    }
  }
  function placeViewer() {
    const P = cx().getBoundingClientRect(), R = root.getBoundingClientRect();
    ui.style.cssText = `left:${(P.left - R.left).toFixed(1)}px;top:${(P.top - R.top).toFixed(1)}px;width:${P.width}px;height:${P.height}px`;
  }

  let cur = -1, opener = null, swipe = null, swipedAt = 0, timers = [], pending = -1, readyToken = 0, waitTimer = 0;
  // The piece that is up waits for the next one's pixels: after a quarter of a second, the dots sit over its middle
  // (over the pressed piece, when none is up yet).
  const pend = i => {
    pending = i; if (waitTimer || wait.dataset.busy) return;
    waitTimer = setTimeout(() => {
      waitTimer = 0; if (pending < 0) return;
      const r = items[cur >= 0 ? cur : pending].el.getBoundingClientRect(), R = root.getBoundingClientRect();
      wait.style.left = (r.left + r.width / 2 - R.left).toFixed(1) + 'px'; wait.style.top = (r.top + r.height / 2 - R.top).toFixed(1) + 'px'; wait.dataset.busy = '1';
    }, 250);
  };
  const unpend = () => { pending = -1; clearTimeout(waitTimer); waitTimer = 0; delete wait.dataset.busy; };
  const cx = () => root.closest('.cx'), pit = () => root.closest('.niche'), sc = () => root.closest('.a-scroll'), lift = it => it.lift || it.el;
  // A piece that rises above the veil, or sinks back under it, wears the veil's own shade on the way, so its colour never jumps.
  const shadeOf = el => $(':scope > .zm-shade', el) || el.appendChild(html('<i class="zm-shade" aria-hidden="true"></i>'));
  const shadeNow = el => { const s = $(':scope > .zm-shade', el); return s ? +getComputedStyle(s).opacity : 0; };
  const shadeTo = (el, from, to, how = '') => { const s = shadeOf(el); s.style.transition = 'none'; s.style.opacity = from; void s.offsetWidth; s.style.transition = how; s.style.opacity = to; };
  const unshade = el => { const s = $(':scope > .zm-shade', el); if (s) { s.style.transition = 'none'; s.style.opacity = 0; } };
  // where the piece goes: the middle of the page, as large as leaves room for the bar under it
  function fit(i) {
    const it = items[i], el = it.el, P = cx().getBoundingClientRect();
    const was = el.style.transform; el.style.transition = 'none'; el.style.transform = 'none';
    const r = el.getBoundingClientRect(); el.style.transform = was; void el.offsetWidth; el.style.transition = '';
    const ph = isPhone(), side = ph ? 12 : 40, top = ph ? 58 : 76, bot = Math.max((ph ? 76 : 96) + (it.clip ? 52 : 0), $('.zm-foot', ui).getBoundingClientRect().height + 16), aw = P.width - 2 * side, ah = P.height - top - bot;
    let s = Math.min(aw / r.width, ah / r.height); if (it.max) s = Math.min(s, Math.max(1, it.max / r.width));
    const dx = P.left + P.width / 2 - (r.left + r.width / 2), dy = P.top + top + ah / 2 - (r.top + r.height / 2);
    el.style.setProperty('--zs', s.toFixed(3));                       // so the keyboard's ring keeps its own width on a piece that grew
    return `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(${s.toFixed(4)})`;
  }
  const focusables = () => [items[cur].el, ...$$('button, [role="slider"]', ui)].filter(b => b.matches('button, [role="slider"]') && !b.disabled && !b.hidden && b.offsetParent !== null);
  function onKey(e) {
    if (cur < 0) return;
    if (e.target.closest?.('.w-clip-line') && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const k = e.key, inBtn = e.target.closest && e.target.closest('button');
    if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); api.close(); }
    else if (k === 'ArrowRight' || k === 'ArrowLeft') { e.preventDefault(); e.stopPropagation(); const j = (pending >= 0 ? pending : cur) + (k === 'ArrowRight' ? 1 : -1); if (j >= 0 && j < n) { const had = document.activeElement === items[cur].el; api.open(j); if (had && items[j].el.focus) items[j].el.focus({ preventScroll: true }); } }
    else if (k === 'Tab') { e.preventDefault(); e.stopPropagation(); const f = focusables(), at = f.indexOf(document.activeElement); f[(at + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus({ preventScroll: true }); }
    else if (k === ' ' && !inBtn) { e.preventDefault(); e.stopPropagation(); if (items[cur].clip) items[cur].clip.toggle(); }
    else if (['PageDown', 'PageUp', 'Home', 'End', 'ArrowUp', 'ArrowDown'].includes(k)) { e.preventDefault(); e.stopPropagation(); }
  }
  const onScroll = () => api.close();
  // A clip's bar moves between its place under the clip and the veil. Moving an element drops the keyboard's focus, so it is put back.
  const carry = (bar, to) => { const a = document.activeElement, had = a && bar.contains(a); to.append(bar); if (had) (a.offsetParent !== null ? a : $('.w-clip-play', bar)).focus({ preventScroll: true }); };
  // Put a piece back. now: at once. hold: it stays where it is while it fades (a page turning in place), then goes home unseen.
  // to: the piece the zoom goes to next (none on a close). A piece that goes home at once is lowered by that, as `cur` has not moved on yet.
  function back(i, now, hold, to = -1) {
    const it = items[i], el = it.el, L = lift(it);
    if (it.clip) carry(it.clip.bar, it.clip.home);
    el.classList.remove('zm-on'); if (el.matches('button')) el.setAttribute('aria-expanded', 'false');
    const drop = c => { if (c < 0 || lift(items[c]) !== L) { L.classList.remove('zm-up'); unshade(el); } };
    const snap = c => { el.style.transition = 'none'; el.style.transform = ''; void el.offsetWidth; el.style.transition = ''; drop(c); };
    if (now || RM) snap(to);
    else if (hold) timers.push(setTimeout(() => { if (cur !== i) snap(cur); }, 380));
    else { if (to >= 0 && !RM) shadeTo(el, shadeNow(el), 1); el.style.transform = ''; timers.push(setTimeout(() => drop(cur), 540)); }
  }
  const api = {
    get at() { return cur; },
    open(i) {
      if(i<0||i>=n||getComputedStyle(root).transform!=='none')return;
      if(cur===i){unpend();readyToken++;return;}
      if(document.fonts.status !== 'loaded') { pend(i); const token=++readyToken; document.fonts.ready.then(()=>{if(token===readyToken){unpend();api.open(i);}}); return; }
      if(opts.ready && !opts.readyNow(i)){pend(i);const token=++readyToken;opts.ready(i).then(()=>{if(token!==readyToken)return;unpend();api.open(i);});return;}
      unpend();readyToken++;
      opts.settle && opts.settle();
      const previous = cur, first = cur < 0, barHadFocus = cur >= 0 && !!items[cur].clip && items[cur].clip.bar.contains(document.activeElement);
      if (first) {
        if (ZOOM && ZOOM !== api) ZOOM.close(true);
        ZOOM = api; opener = document.activeElement;
        placeViewer();
        timers.forEach(clearTimeout); timers = []; items.forEach((it, j) => { unshade(it.el); if (j !== i) { lift(it).classList.remove('zm-up'); if (it.el.style.transform && !it.el.classList.contains('zm-on')) it.el.style.transform = ''; } });
        ui.hidden = false; measureCaption(); void ui.offsetWidth; ui.classList.add('on'); root.classList.add('zm-open'); pit() && pit().classList.add('zoomed'); $('#app').classList.add('zooming');
        document.addEventListener('keydown', onKey, true); sc() && sc().addEventListener('scroll', onScroll, { passive: true });
      } else if (!opts.turn) back(cur, false, opts.fade, i);
      const from = first ? null : items[cur]; cur = i; const it = items[i];
      if (first || !opts.turn) opts.onShow && opts.onShow(i);
      const risen = lift(it).classList.contains('zm-up');
      lift(it).classList.add('zm-up'); it.el.classList.add('zm-on');
      if (!first && !opts.turn && !opts.fade && !RM) shadeTo(it.el, risen ? shadeNow(it.el) : 1, 0);
      const T = fit(i);
      if (!first && (opts.fade || opts.turn)) { it.el.style.transition = 'none'; it.el.style.transform = T; void it.el.offsetWidth; it.el.style.transition = ''; } else it.el.style.transform = T;
      if (it.el.matches('button')) it.el.setAttribute('aria-expanded', 'true');
      cap.textContent = caption(i); ends(prev, next, i, n);
      ctl.replaceChildren(); if (it.clip) carry(it.clip.bar, ctl);
      // the keyboard was on the bar of the clip that just went home: it comes along to this one
      if (barHadFocus) { const to = it.clip ? $('.w-clip-play', it.clip.bar) : it.el; to.focus({ preventScroll: true }); }
      if (!first && opts.turn) opts.turn(previous, i, () => back(previous, true, false, i));
    },
    beforeResize() {
      sc()?.removeEventListener('scroll', onScroll); opts.settle?.();
      if (cur >= 0) back(cur, true);
    },
    resize() {
      if (cur < 0) return;
      placeViewer(); measureCaption();
      const it = items[cur]; lift(it).classList.add('zm-up'); it.el.classList.add('zm-on');
      if (it.el.matches('button')) it.el.setAttribute('aria-expanded', 'true');
      it.el.style.transform = fit(cur); if (it.clip) carry(it.clip.bar, ctl);
      requestAnimationFrame(() => { if (cur >= 0) sc()?.addEventListener('scroll', onScroll, {passive:true}); });
    },
    close(now) {
      unpend();readyToken++;
      if (cur < 0) return; opts.settle && opts.settle(); const i = cur, inUi = ui.contains(document.activeElement); cur = -1; back(i, now);
      items.forEach(it => { const v = shadeNow(it.el); if (v > 0) { if (now || RM) unshade(it.el); else shadeTo(it.el, v, 0, 'opacity .35s'); } });
      ui.classList.remove('on'); $('#app').classList.remove('zooming');
      document.removeEventListener('keydown', onKey, true); sc() && sc().removeEventListener('scroll', onScroll);
      const done = () => { if (cur >= 0) return; ui.hidden = true; root.classList.remove('zm-open'); pit() && pit().classList.remove('zoomed'); };
      if (now || RM) done(); else timers.push(setTimeout(done, 540));
      if (ZOOM === api) ZOOM = null;
      if (inUi) { const el = items[i].el, to = el.matches('button, [role="button"]') && el.tabIndex >= 0 ? el : opts.home || opener; if (to && to.isConnected) to.focus({ preventScroll: true }); }
      opts.onClose && opts.onClose(i);
    },
    toggle(i) { cur === i ? api.close() : api.open(i); },
  };
  veil.addEventListener('click', () => api.close()); $('.zm-x', ui).addEventListener('click', () => api.close());
  prev.addEventListener('click', () => api.open((pending>=0?pending:cur) - 1)); next.addEventListener('click', () => api.open((pending>=0?pending:cur) + 1));
  // nothing under the veil moves while it is up, and a sideways swipe goes to the next piece
  root.addEventListener('wheel', e => { if (cur >= 0) e.preventDefault(); }, { passive: false });
  root.addEventListener('touchmove', e => { if (cur >= 0) e.preventDefault(); }, { passive: false });
  root.addEventListener('pointerdown', e => { swipe = cur >= 0 && e.pointerType !== 'mouse' ? { x: e.clientX, y: e.clientY, id: e.pointerId } : null; });
  root.addEventListener('pointerup', e => {
    if (!swipe || e.pointerId !== swipe.id) return; const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y; swipe = null;
    if (cur >= 0 && Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3) { swipedAt = performance.now(); const j = cur + (dx < 0 ? 1 : -1); if (j >= 0 && j < n) api.open(j); }
  });
  root.addEventListener('click', e => { if (performance.now() - swipedAt < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
  return api;
}
const GROW = `<span class="w-grow-tag" aria-hidden="true">${ICON.grow}</span>`;
// The two ends of a pager: at the first or the last, that button is off. If the keyboard was on it, the focus moves to the other one.
function ends(prev, next, i, n) { const a = document.activeElement; prev.disabled = i === 0; next.disabled = i === n - 1; if (a === prev && prev.disabled && !next.disabled) next.focus({ preventScroll: true }); if (a === next && next.disabled && !prev.disabled) prev.focus({ preventScroll: true }); }

// ---------- One picture ----------
function wPic(L) {
  const root = html(`<div class="w-pic" style="--ar:${L.ar}"><button type="button" class="w-tile zm-it" aria-label="${UI.look}${esc(L.alt)}" aria-expanded="false">${img(L.img, L.alt)}${GROW}</button></div>`);
  const z = zoomable(root, [{ el: root.firstElementChild, cap: L.name, max: L.max || 2000 }]);
  root.firstElementChild.addEventListener('click', () => z.toggle(0));
  root.stop = () => z.close(true);
  return root;
}

// ---------- Two pictures and a bar to drag between them ----------
// Left of the bar is `a`, right of it is `b`. What each side is stands under the picture, so nothing lies over the work.
function wWipe(L) {
  const root = html(`<div class="w-wipe-wrap" style="--ar:${L.ar}"><div class="w-wipe" role="slider" tabindex="0" aria-label="${UI.compare}${esc(L.what)}${UI.compareKeys}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">${img(L.b, L.altB, 'w-b')}${img(L.a, L.altA, 'w-a')}<span class="w-bar"><i><svg viewBox="0 0 16 10" aria-hidden="true"><path d="M5 1L1 5l4 4M11 1l4 4-4 4"/></svg></i></span></div>
    <p class="w-wipe-tags"><span>${L.la}</span><span>${L.lb}</span></p></div>`);
  const box = root.firstElementChild;
  let p = .5, nudged = false, nudge = null;
  const set = v => { p = clamp(v, .03, .97); box.style.setProperty('--p', p); box.setAttribute('aria-valuenow', Math.round(p * 100)); box.setAttribute('aria-valuetext', `${Math.round(p * 100)}${UI.percent} ${L.la}${UI.commaSeparator}${Math.round((1 - p) * 100)}${UI.percent} ${L.lb}`); };
  const at = e => { const r = box.getBoundingClientRect(); set((e.clientX - r.left) / r.width); };
  // A mouse takes the bar where it presses. A finger takes it once it moves sideways (or taps), so a finger that scrolls the page past it leaves it alone.
  let g = null;
  box.addEventListener('pointerdown', e => { if (e.button) return; nudge && nudge.stop(); nudged = true; const mouse = e.pointerType === 'mouse'; g = { id: e.pointerId, x: e.clientX, y: e.clientY, on: mouse }; try { box.setPointerCapture(e.pointerId); } catch (_) {} if (mouse) { box.classList.add('drag'); at(e); } });
  box.addEventListener('pointermove', e => { if (!g || e.pointerId !== g.id) return; if (!g.on) { const dx = Math.abs(e.clientX - g.x), dy = Math.abs(e.clientY - g.y); if (dx < 6 || dx < dy) return; g.on = true; box.classList.add('drag'); } at(e); });
  const up = e => { if (!g || e.pointerId !== g.id) return; if (e.type === 'pointerup' && !g.on) at(e); g = null; box.classList.remove('drag'); try { box.releasePointerCapture(e.pointerId); } catch (_) {} };
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { set(p - .05); e.preventDefault(); e.stopPropagation(); } if (e.key === 'ArrowRight') { set(p + .05); e.preventDefault(); e.stopPropagation(); } });
  // one small sweep the first time it is seen, so it reads as something to drag
  root.hint = () => { if (nudged || RM) return; nudged = true; const K = [[0, .5], [.35, .7], [.75, .34], [1, .5]]; nudge = tween(1700, t => { let i = 1; while (K[i][0] < t) i++; const [t0, v0] = K[i - 1], [t1, v1] = K[i]; set(lerp(v0, v1, easeIO((t - t0) / (t1 - t0)))); }, null, t => t); };
  root.play = () => { nudge && nudge.stop(); nudged = true; nudge = tween(1700, t => set(lerp(.95, .05, t))); };
  root.rest = () => { nudge && nudge.stop(); set(.5); };
  set(.5);
  return root;
}

// ---------- A booklet ----------
// Resting sheets remain the zoom targets. A temporary chain of narrow strips bends the same artwork during a turn.
function wFlip(L) {
  const P = L.pages, n = P.length;
  const root = html(`<div class="w-flip" style="--ar:${L.ar}">
    <div class="w-flip-view">${P.map(([cap, k, par], i) => `<div class="w-pg${i && !(L.backCover && i === n - 1) ? ' spread' : ''}${i ? '' : ' cur'}"><button type="button" class="w-sheet zm-it" style="--par:${par};--sw:${(Math.min(1, par / L.ar) * 100).toFixed(3)}%" tabindex="-1" aria-label="${UI.look}${esc(L.what)}${UI.commaSeparator}${esc(cap)}" aria-expanded="false">${img(k, `${L.what}${UI.captionSeparator}${cap}`)}</button></div>`).join('')}${LOADING}</div>
    <div class="w-pager"><button type="button" class="w-rb ghost w-prev" aria-label="${esc(UI.prevPage)}">${ARRB}</button><span class="w-cap" role="status" aria-live="polite" aria-atomic="true"><span class="sr"></span><span class="w-cap-visible" aria-hidden="true"></span></span><span class="w-dots" aria-hidden="true">${P.map(() => '<i></i>').join('')}</span><button type="button" class="w-rb ghost w-grow" aria-label="${esc(UI.growPage)}">${ICON.grow}</button><button type="button" class="w-rb ghost w-next" aria-label="${esc(UI.nextPage)}">${ARR}</button></div></div>`);
  const view = $('.w-flip-view', root), pgs = $$('.w-pg', root), sheets = $$('.w-sheet', root), cap = $('.w-cap', root), dots = $$('.w-dots i', root), prev = $('.w-prev', root), next = $('.w-next', root);
  const pictures = sheets.map(s => $('img', s)), decoded = new WeakMap();
  let i = 0, shown = 0, active = null, waiting = null, queue = [], replay = 0, enabled = !DEFER_MEDIA;
  const loaded = j => { const im = pictures[j]; if (!im) return Promise.resolve(); im.loading = 'eager'; if (!decoded.has(im)) decoded.set(im, imageReady(im)); return decoded.get(im); };
  const ahead = k => { if (enabled) for (let j = Math.max(0, k - 1); j <= Math.min(n - 1, k + 1); j++) loaded(j); };
  root.load = () => { enabled = true; return Promise.all([loaded(shown), loaded(Math.min(n - 1, shown + 1))]); };
  let captionPage = 0;
  // Too long for its room: where the dots show the place in the book, the page's name alone; otherwise the place alone.
  const caption = () => {
    const name = P[captionPage][0], where = `${captionPage + 1}${UI.of}${n}`, full = `${name}${UI.pageSeparator}${where}`;
    const spoken = $('.sr', cap), visible = $('.w-cap-visible', cap), over = () => visible.scrollWidth > visible.clientWidth;
    if (spoken.textContent !== full) spoken.textContent = full;
    visible.textContent = full;
    if (over()) { visible.textContent = getComputedStyle($('.w-dots', root)).display === 'none' ? where : name; if (over()) visible.textContent = where; }
  };
  new ResizeObserver(caption).observe(cap);
  const paint = k => { pgs.forEach((p, j) => p.classList.toggle('cur', j === k)); captionPage = k; caption(); dots.forEach((x, j) => x.classList.toggle('on', j === k)); ends(prev, next, k, n); root.dataset.page = k; ahead(k); };
  const picture = (k, side, cls) => {
    const el = html(`<div class="${cls} ${side}" data-page="${k}" data-half="${side}"></div>`), im = pictures[k].cloneNode();
    im.removeAttribute('data-im'); im.removeAttribute('style'); im.className = ''; im.alt = ''; el.append(im); return el;
  };
  function turn(from, to, done, enlarged = false) {
    const forward = to > from, low = Math.min(from, to), high = Math.max(from, to), frontCover = low === 0, backCover = !!L.backCover && high === n - 1, closed = frontCover || backCover;
    const overlay = html('<div class="w-turn" aria-hidden="true"><div class="w-turn-shadow"></div><div class="w-turn-shadow w-turn-cover-shadow"></div><div class="w-turn-book"><div class="w-turn-cast"></div><div class="w-turn-leaf"></div></div></div>');
    if (enlarged) overlay.classList.add('w-turn-zoom');
    const book = $('.w-turn-book', overlay), leaf = $('.w-turn-leaf', overlay), cast = $('.w-turn-cast', overlay), shadow = $('.w-turn-shadow', overlay), coverShadow = $('.w-turn-cover-shadow', overlay);
    if (!frontCover) book.prepend(picture(low, 'left', 'w-turn-under'));
    if (!backCover) book.insertBefore(picture(high, 'right', 'w-turn-under'), cast);
    const count = DATA.layout.flipStrips, bleed = DATA.layout.flipOverlap, viewBox = view.getBoundingClientRect(), box = sheets[backCover ? low : high].getBoundingClientRect(), cover = sheets[backCover ? n - 1 : 0].getBoundingClientRect(), pageWidth = box.width / 2, step = pageWidth / count;
    const pull = enlarged && closed && Math.abs(cover.width / pageWidth - 1) > .005;
    let scene;
    if (pull) {
      // Scale the whole projected booklet, including the pages beneath the leaf.
      // Project about the edge that stays put, then fit the actual bent outline.
      scene = html('<div class="w-turn-scene"></div>');
      Object.assign(scene.style, { position: 'absolute', inset: '0', transformOrigin: 'left top', perspective: box.width * DATA.layout.flipPerspective + 'px', perspectiveOrigin: `${frontCover ? 100 : 0}% 50%` });
      overlay.append(scene); scene.append(book); overlay.style.perspective = 'none';
    }
    Object.assign(overlay.style, { inset: 'auto', left: box.left - viewBox.left + 'px', top: box.top - viewBox.top + 'px', width: box.width + 'px', height: box.height + 'px' });
    if (!pull) overlay.style.perspective = box.width * DATA.layout.flipPerspective + 'px';
    overlay.style.setProperty('--flip-bleed', bleed + 'px');
    Object.assign(coverShadow.style, { inset: 'auto', left: cover.left - box.left + 'px', top: cover.top - box.top + 'px', width: cover.width + 'px', height: cover.height + 'px' });
    leaf.style.left = '0px'; leaf.style.transformOrigin = 'left top';
    const slices = [], tones = [], gutters = [], faces = []; let parent = leaf;
    const gutter = (el, left) => { const g = html('<span class="w-turn-gutter"></span>'); g.style.width = box.width * .03 + 'px'; g.style.left = left + 'px'; el.append(g); gutters.push(g); };
    $$('.w-turn-under', book).forEach(el => gutter(el, box.width * .485));
    for (let j = 0; j < count; j++) {
      const strip = html(`<div class="w-turn-strip" data-slice="${j}"></div>`); strip.style.width = step + 'px'; parent.append(strip); parent = strip; slices.push(strip);
      for (const [back, page, side] of [[false, low, frontCover ? 'full' : 'right'], [true, high, backCover ? 'full' : 'left']]) {
        // A back face's texture runs from the free edge towards the spine after the leaf turns over.
        const part = back ? count - 1 - j : j, imageWidth = side === 'full' ? pageWidth : pageWidth * 2;
        const a = j || (back ? !backCover : !frontCover) ? bleed / 2 : 0, b = j < count - 1 ? bleed / 2 : 0;
        const face = html(`<div class="w-turn-face w-turn-${back ? 'back' : 'front'}" data-page="${page}" data-half="${side}"><span class="w-turn-tone"></span></div>`);
        face.style.left = -a + 'px'; face.style.width = step + a + b + 'px';
        if (!j && !back && frontCover) face.style.borderRadius = '2px 0 0 2px';
        if (!j && back && backCover) face.style.borderRadius = '0 2px 2px 0';
        if (j === count - 1) face.style.borderRadius = back ? '2px 0 0 2px' : '0 2px 2px 0';
        face.style.backgroundImage = `url("${pictures[page].src}")`;
        face.style.backgroundSize = `${imageWidth}px ${box.height}px`;
        face.style.backgroundPosition = `${-(part * step + (side === 'right' ? pageWidth : 0) - (back ? b : a))}px 0px`;
        const raster = pictures[page].cloneNode(); raster.removeAttribute('data-im'); raster.removeAttribute('style'); raster.className = 'w-turn-raster'; raster.alt = '';
        const rasterWidth = side === 'full' ? cover.width : box.width, rasterHeight = side === 'full' ? cover.height : box.height;
        Object.assign(raster.style, { width: rasterWidth + 'px', height: rasterHeight + 'px', left: face.style.backgroundPosition.split(' ')[0], transform: `scale(${imageWidth / rasterWidth},${box.height / rasterHeight}) translateZ(.001px)` });
        face.style.backgroundImage = 'none'; face.insertBefore(raster, face.firstChild);
        strip.append(face); faces.push(face); tones.push({ el: $('.w-turn-tone', face), j, back });
        if (!j && (back ? !backCover : !frontCover)) gutter(face, (back ? step + b : a) - box.width * .015);
      }
    }
    // Keyframe offsets use eased progress. Define the flat windows in real milliseconds,
    // then convert through the configured curve, rather than treating offsets as time.
    const [x1, y1, x2, y2] = DATA.layout.flipEase.match(/[\d.]+/g).map(Number), duration = DATA.layout.flipTurn, flat = 30;
    const cubic = (u, a, b) => 3 * (1 - u) ** 2 * u * a + 3 * (1 - u) * u * u * b + u ** 3;
    const ease = t => { let lo = 0, hi = 1; for (let j = 0; j < 36; j++) { const u = (lo + hi) / 2; if (cubic(u, x1, x2) < t) lo = u; else hi = u; } return t <= 0 ? 0 : t >= 1 ? 1 : cubic((lo + hi) / 2, y1, y2); };
    const samples = DATA.layout.flipSamples * (pull ? 4 : 1);
    const times = [...new Set([flat + .25, flat + .5, flat + 1, duration - flat - 1, duration - flat - .5, duration - flat - .25, ...Array.from({ length: samples + 1 }, (_, f) => f * duration / samples), ...Array.from({ length: 13 }, (_, f) => f * flat / 12), ...Array.from({ length: 13 }, (_, f) => duration - flat + f * flat / 12)])].sort((a, b) => a - b);
    const poses = times.map(time => {
      const q = ease(time / duration), sampled = ease(clamp((time - flat) / (duration - 2 * flat), 0, 1));
      // The back cover's two cancelling image scales need an exact flat endpoint, not a residual 3D tilt.
      const progress = backCover && sampled < .000001 ? 0 : backCover && sampled > .999999 ? 1 : sampled;
      const p = forward ? progress : 1 - progress, bend = DATA.layout.flipBend * Math.sin(2 * Math.PI * p);
      const start = 1 - clamp(time / flat, 0, 1), end = clamp((time - (duration - flat)) / flat, 0, 1), ink = 1 - start - end;
      const angles = slices.map((_, j) => -180 * p + bend * (.5 - j / (count - 1)));
      let x = 0, z = 0;
      angles.forEach(a => { const rad = a * Math.PI / 180; x += step * Math.cos(rad); z -= step * Math.sin(rad); });
      const lift = clamp(z / pageWidth, 0, 1), distance = box.width * DATA.layout.flipPerspective;
      return { q, p, open: frontCover ? p : backCover ? 1 - p : 1, start, end, ink, angles, edge: x * distance / (distance - z), softness: .6 + 2.4 * lift, shadow: time <= flat || time >= duration - flat ? 0 : .38 * Math.sin(Math.PI * p) * (1 - .65 * lift), flat: time <= flat || time >= duration - flat };
    });
    cast.style.width = pageWidth * .1 + 'px';
    view.append(overlay); pgs[from].classList.add('turn-end'); pgs[to].classList.add('turn-end'); root.classList.add('turning');
    const timing = { duration: DATA.layout.flipTurn, easing: DATA.layout.flipEase, fill: 'both' }, clocks = [];
    let ended = false;
    const finish = () => { if (ended) return; ended = true; clocks.forEach(clock => clock.cancel()); shown = to; paint(to); root.classList.remove('turning'); pgs[from].classList.remove('turn-end'); pgs[to].classList.remove('turn-end'); overlay.remove(); active = null; done(); };
    active = { finish }; paint(to);
    const motion = (el, frames) => {
      const keys = Object.keys(frames[0]).filter(k => k !== 'offset');
      const same = (a, b) => keys.every(k => a[k] === b[k]);
      // Preserve the animation and its layers; only redundant interior samples are removed.
      const lean = frames.filter((f, j) => !j || j === frames.length - 1 || !same(f, frames[j - 1]) || !same(f, frames[j + 1]));
      const clock = el.animate(lean, timing); clocks.push(clock); return clock;
    };
    const slide = frontCover ? cover.left - box.left - pageWidth : cover.right - box.left - pageWidth;
    if (pull) {
      const room = root.closest('.cx').getBoundingClientRect(), side = isPhone() ? 12 : 40, top = room.top + (isPhone() ? 58 : 76), bottom = room.bottom - (isPhone() ? 76 : 96);
      motion(scene, poses.map(p => {
        const anchor = frontCover ? box.width : 0, distance = box.width * DATA.layout.flipPerspective;
        let x = pageWidth, z = 0, min = frontCover ? pageWidth : 0, max = frontCover ? box.width : pageWidth, height = box.height;
        const edge = (ex = x, ez = z) => {
          const projection = distance / (distance - ez), at = anchor + (ex - anchor) * projection;
          min = Math.min(min, at); max = Math.max(max, at); height = Math.max(height, box.height * projection);
        };
        edge();
        p.angles.forEach((angle, j) => {
          const rad = angle * Math.PI / 180, cos = Math.cos(rad), sin = Math.sin(rad), back = cos < 0;
          const a = j || (back ? !backCover : !frontCover) ? bleed / 2 : 0, b = j < count - 1 ? bleed / 2 : 0;
          edge(x - a * cos, z + a * sin);
          edge(x + (step + b) * cos, z - (step + b) * sin);
          x += step * cos; z -= step * sin;
        });
        const pin = lerp(frontCover ? cover.right : cover.left, frontCover ? box.right : box.left, p.open), cy = lerp(cover.top + cover.height / 2, box.top + box.height / 2, p.open);
        let scale = Math.min(cover.width / pageWidth, 2 * (cy - top) / height, 2 * (bottom - cy) / height);
        if (min < anchor - .001) scale = Math.min(scale, (pin - room.left - side) / (anchor - min));
        if (max > anchor + .001) scale = Math.min(scale, (room.right - side - pin) / (max - anchor));
        return { offset: p.q, transform: `translate(${pin - box.left - anchor * scale}px,${cy - box.top - box.height * scale / 2}px) scale(${scale})` };
      }));
    }
    motion(book, poses.map(p => {
      if (pull) return { offset: p.q, transform: 'none' };
      const x = frontCover ? slide * (1 - p.p) : backCover ? slide * p.p : 0;
      // Enlarged covers have their own fit and vertical centre. Carry that
      // difference inside the same paper turn; home turns retain their geometry.
      return { offset: p.q, transform: enlarged ? `translate(${x}px,${closed ? (cover.top - box.top) * (1 - p.open) : 0}px)` : `translateX(${x}px)` };
    }));
    motion(leaf, poses.map(p => ({ offset: p.q, transform: `translateX(${pageWidth}px) scale(${closed && !pull ? lerp(cover.width / pageWidth, 1, p.open) : 1},${closed && !pull ? lerp(cover.height / box.height, 1, p.open) : 1})` })));
    // Keep an opaque flat backing while the curved raster enters or leaves; two fading sheets would dim the artwork.
    motion(pgs[from], poses.map(p => ({ offset: p.q, opacity: p.start })));
    motion(pgs[to], poses.map(p => ({ offset: p.q, opacity: p.end })));
    motion(overlay, poses.map(p => ({ offset: p.q, opacity: p.ink })));
    // A page directly beneath the flat leaf must not bleed through its antialiased outline.
    $$('.w-turn-under', book).forEach(el => motion(el, poses.map(p => ({ offset: p.q, opacity: clamp((el.classList.contains('right') ? p.p : 1 - p.p) / .02, 0, 1) }))));
    motion(shadow, poses.map(p => ({ offset: p.q, opacity: p.open, transform: `translate(${closed ? (cover.left - box.left) * (1 - p.open) : 0}px,${closed ? (cover.top - box.top) * (1 - p.open) : 0}px) scale(${closed ? lerp(cover.width / box.width, 1, p.open) : 1},${closed ? lerp(cover.height / box.height, 1, p.open) : 1})` })));
    motion(coverShadow, poses.map(p => { const t = closed ? p.open : p.p; return { offset: p.q, opacity: closed ? 1 - p.open : 0, transform: `translate(${(box.left - cover.left) * t}px,${(box.top - cover.top) * t}px) scale(${lerp(1, box.width / cover.width, t)},${lerp(1, box.height / cover.height, t)})` }; }));
    gutters.forEach(el => motion(el, poses.map(p => ({ offset: p.q, opacity: .35 * p.open }))));
    motion(cast, poses.map(p => ({ offset: p.q, transform: `translateX(${p.edge - pageWidth * .05}px) scaleX(${p.softness})`, opacity: p.shadow })));
    tones.forEach(({ el, j, back }) => motion(el, poses.map(p => { const facing = Math.cos(p.angles[j] * Math.PI / 180) * (back ? -1 : 1); return { offset: p.q, opacity: facing > 0 ? .5 * (1 - facing) : 0 }; })));
    slices.forEach((strip, j) => { strip.style.left = '0px'; const clock = motion(strip, poses.map(p => ({ offset: p.q, transform: `translateX(${j ? step : 0}px) rotateY(${p.angles[j] - (j ? p.angles[j - 1] : 0)}deg)` }))); if (!j) clock.onfinish = finish; });
  }
  async function drain() {
    if (waiting || active || !queue.length) return;
    const entry = queue.shift(); waiting = entry;
    await busy(root, Promise.all([loaded(shown), loaded(entry.to)]));
    if (waiting !== entry) return; waiting = null;
    const done = () => { entry.resolve(); drain(); };
    if (RM || Math.abs(entry.to - shown) !== 1 || queue.length) { shown = entry.to; paint(shown); done(); }
    else turn(shown, entry.to, done);
  }
  const go = k => {
    const to = clamp(k, 0, n - 1); if (to === i) return Promise.resolve();
    if (active) active.finish(); i = to;
    return new Promise(resolve => { queue.push({ to, resolve }); drain(); });
  };
  const jump = k => {
    if (active) active.finish();
    if (waiting) { waiting.resolve(); waiting = null; }
    queue.forEach(e => e.resolve()); queue = []; i = shown = clamp(k, 0, n - 1); paint(i);
  };
  const z = zoomable(root, sheets.map((el, j) => ({ el, lift: pgs[j], cap: `${L.what}${UI.captionSeparator}${P[j][0]}`, max: 2000 })), { onShow: jump, ready: loaded, readyNow: j => pictures[j]?.dataset.decoded === '1', home: $('.w-grow', root),
    settle: () => active && active.finish(),
    turn: (from, to, done) => {
      replay++; i = to;
      if (RM || Math.abs(to - from) !== 1) { jump(to); done(); }
      else turn(from, to, done, true);
    }
  });
  const step = dir => { replay++; go(i + dir); };
  const grow = () => { const token=++replay;busy(root, loaded(i)).then(()=>{if(token!==replay)return;jump(i);z.open(i);}); };
  prev.addEventListener('click', () => step(-1)); next.addEventListener('click', () => step(1));
  $('.w-grow', root).addEventListener('click', grow);
  sheets.forEach((s, j) => s.addEventListener('click', () => { if (z.at >= 0) z.toggle(j); else grow(); }));
  view.addEventListener('click', e => { if (active && e.target === view) grow(); });
  root.addEventListener('keydown', e => { if (z.at >= 0 || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return; step(e.key === 'ArrowRight' ? 1 : -1); e.preventDefault(); e.stopPropagation(); });
  // a finger sideways turns the page
  let g = null, swipedAt = 0;
  view.addEventListener('pointerdown', e => { g = z.at < 0 && e.pointerType !== 'mouse' ? { x: e.clientX, y: e.clientY, id: e.pointerId } : null; });
  view.addEventListener('pointerup', e => { if (!g || e.pointerId !== g.id) return; const dx = e.clientX - g.x, dy = e.clientY - g.y; g = null; if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.3) { swipedAt = performance.now(); step(dx < 0 ? 1 : -1); } });
  view.addEventListener('pointercancel', () => { g = null; });
  view.addEventListener('click', e => { if (performance.now() - swipedAt < 350) { e.stopPropagation(); e.preventDefault(); } }, true);
  root.play = () => { jump(0); const token = ++replay; go(1).then(() => { if (token === replay) go(2); }); };
  root.rest = () => { replay++; jump(0); };
  root.stop = () => { replay++; jump(pictures[i]?.dataset.decoded === '1' ? i : shown); z.close(true); };
  root.hold = 2900;
  paint(0);
  return root;
}

// ---------- A clip ----------
// Press to play. One clip plays at a time, and it stops when it leaves the screen.
// The file is asked for on the first press.
const CLIPS = new Set(); let SOUND = true;
function makeClip(c) {
  const url = `media/${c.src}.mp4`, label = c.cap;
  const fig = html(`<figure class="w-clip">
    <div class="w-clip-frame zm-it ${c.phone ? 'dev dev-phone' : 'bare'}" style="--car:${c.ar}"><div class="w-clip-scr${c.phone ? ' dev-scr' : ''}${c.paper ? ' paper' : ''}"><video playsinline preload="none" tabindex="-1" aria-label="${label}"></video>${img(c.poster, '', 'w-clip-poster')}<span class="w-clip-big" aria-hidden="true">${ICON.play}</span></div></div>
    <div class="w-clip-home"><div class="w-clip-bar"><button type="button" class="w-rb w-clip-play">${ICON.play}${ICON.pause}</button><span class="w-clip-line" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="${c.len}" aria-valuenow="0" aria-valuetext="${fmtT(0)}${UI.of}${fmtT(c.len)}" aria-label="${esc(UI.position + label)}"><i></i><b></b></span><span class="w-clip-time">${fmtT(c.len)}</span>${c.sound ? `<button type="button" class="w-rb ghost w-clip-snd">${ICON.snd}</button>` : ''}<button type="button" class="w-rb ghost w-clip-grow" aria-label="${UI.look}${esc(label)}">${ICON.grow}</button></div></div>
    <figcaption class="w-note">${label}${c.sound ? '' : UI.noSound}</figcaption></figure>`);
  const v = $('video', fig), frame = $('.w-clip-frame', fig), bar = $('.w-clip-bar', fig), btn = $('.w-clip-play', fig), slider = $('.w-clip-line', fig), line = $('i', slider), time = $('.w-clip-time', fig), snd = $('.w-clip-snd', fig);
  let raf = 0, tried = false, s = 'idle', wanted = false, drag = null, pending = null, seeking = false, target = 0, seekSince = 0, touched = false, visible = false, fetching = false;
  let movedAt = performance.now(), lastTime = 0, watchdog = 0, waitSince = 0, downX = 0;
  // Play intent survives a paused seek and the temporary pause while dragging.
  const look = () => {
    fig.dataset.running = bar.dataset.running = wanted ? '1' : '0';
    bar.dataset.busy = s === 'wait' && !drag && performance.now() - waitSince >= 250 ? '1' : '0';
    btn.setAttribute('aria-label', (wanted ? UI.pause : UI.play) + label);
  };
  // Paused seeks need recovery too; resting clips need no standing timer.
  const watch = (reset = false) => {
    if (reset && watchdog) { clearInterval(watchdog); watchdog = 0; }
    const active = s !== 'err' && (wanted || seeking || pending !== null);
    if (active && !watchdog) watchdog = setInterval(tick, 250);
    else if (!active && watchdog) { clearInterval(watchdog); watchdog = 0; }
  };
  const duration = () => Number.isFinite(v.duration) && v.duration > 0 ? v.duration : c.len;
  const p = { c, fig, frame, bar, home: $('.w-clip-home', fig), grow: $('.w-clip-grow', fig), onFrame: null };
  const state = x => { const waiting = x === 'wait' && s !== 'wait'; if (waiting) waitSince = performance.now(); s = x; fig.dataset.s = bar.dataset.s = x; look(); watch(waiting); };
  const paint = () => {
    const t = pending !== null ? pending : seeking ? target : v.currentTime || 0, dur = duration(), f = clamp(t / dur, 0, 1);
    line.style.transform = `scaleX(${f.toFixed(4)})`; slider.style.setProperty('--at', (f * 100).toFixed(4) + '%');
    slider.setAttribute('aria-valuemax', dur); slider.setAttribute('aria-valuenow', Math.round(t * 100) / 100); slider.setAttribute('aria-valuetext', `${fmtT(t)}${UI.of}${fmtT(dur)}`);
    if (s !== 'err') time.textContent = s === 'idle' ? fmtT(c.len) : `${fmtT(t)}${UI.timeSlash}${fmtT(dur)}`;
  };
  const loop = () => { paint(); if (s === 'play') raf = requestAnimationFrame(loop); };
  const fail = () => { wanted = false; fetching = false; state('err'); time.textContent = UI.couldNotLoad; };
  const start = () => { const pr = v.play(); if (pr && pr.catch) pr.catch(e => { if (e && e.name === 'NotAllowedError' && !v.muted && wanted) { v.muted = true; const q = v.play(); q && q.catch && q.catch(() => {}); } }); };
  const loaded = () => { if (!fetching && !v.getAttribute('src')) { v.preload = 'auto'; v.src = url; v.load(); } };
  // Only one seek is assigned at a time. Later pointer positions replace the queued position.
  const seek = () => {
    if (pending === null || seeking || fetching || v.readyState < v.HAVE_METADATA) return;
    target = pending; pending = null;
    if (Math.abs(v.currentTime - target) < .01 && v.readyState >= v.HAVE_CURRENT_DATA) { settled(); return; }
    seeking = true; seekSince = performance.now();
    try { v.currentTime = target; } catch (_) { seeking = false; pending = target; }
  };
  const settled = () => {
    seeking = false; fig.dataset.frame = '1';
    if (pending !== null) { seek(); return; }
    if (v.currentTime >= duration() - .01) { wanted = false; v.pause(); state('end'); paint(); return; }
    if (wanted && !drag) { state('wait'); start(); }
    else { state('pause'); paint(); }
  };
  const jump = t => { touched = true; if (pending === null && !seeking) seekSince = performance.now(); pending = clamp(t, 0, duration()); state('wait'); loaded(); paint(); seek(); };
  // The same single whole-file road serves a network stall and the existing error retry.
  const whole = () => {
    if (tried) return; tried = true; fetching = true;
    const at = pending !== null ? pending : seeking ? target : v.currentTime || 0;
    pending = at; seeking = false; state('wait'); paint();
    // Release the hung media request before fetch, which can otherwise wait behind its cache lock.
    v.removeAttribute('src'); v.load();
    fetch(url).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => {
      fetching = false; v.src = URL.createObjectURL(b); v.load(); movedAt = performance.now();
    }).catch(fail);
  };
  p.mark = () => { if (!snd) return; snd.setAttribute('aria-pressed', String(SOUND)); snd.setAttribute('aria-label', SOUND ? UI.soundOn : UI.soundOff); };
  p.play = quiet => {
    CLIPS.forEach(o => { if (o !== p) o.pause(); }); wanted = true; movedAt = performance.now(); lastTime = v.currentTime;
    v.muted = !!quiet || !c.sound || !SOUND; loaded();
    if (v.ended) jump(0);
    if (s !== 'play') state('wait');
    if (!seeking && pending === null && !fetching && !drag) start();
  };
  p.pause = () => { wanted = false; if (!v.paused) v.pause(); else if (s === 'wait' || s === 'play') state(touched || v.currentTime > 0 ? 'pause' : 'idle'); look(); watch(); };
  p.toggle = () => wanted ? p.pause() : p.play();
  p.reset = () => { p.pause(); touched = false; pending = null; if (v.getAttribute('src')) { try { v.currentTime = 0; } catch (_) {} } delete fig.dataset.frame; state('idle'); paint(); };
  v.addEventListener('loadedmetadata', () => { paint(); seek(); if (wanted && pending === null && !seeking && !drag) start(); });
  v.addEventListener('seeked', () => { if (seeking) settled(); });
  v.addEventListener('playing', () => { if (!wanted || drag) return v.pause(); fig.dataset.frame = '1'; movedAt = performance.now(); lastTime = v.currentTime; state('play'); cancelAnimationFrame(raf); loop(); });
  v.addEventListener('pause', () => { cancelAnimationFrame(raf); if (s === 'err' || fetching || seeking || drag) return; state(v.ended ? 'end' : touched || v.currentTime > 0 ? 'pause' : 'idle'); paint(); });
  v.addEventListener('ended', () => { wanted = false; cancelAnimationFrame(raf); state('end'); paint(); });
  v.addEventListener('waiting', () => { if (wanted) state('wait'); });
  v.addEventListener('stalled', () => { if (wanted && v.readyState < v.HAVE_FUTURE_DATA) state('wait'); });
  v.addEventListener('timeupdate', () => {
    if (Math.abs(v.currentTime - lastTime) > .01) {
      lastTime = v.currentTime; movedAt = performance.now();
      if (wanted && !drag && !v.seeking && !v.paused && s === 'wait') { state('play'); cancelAnimationFrame(raf); loop(); }
    }
    paint();
  });
  v.addEventListener('error', () => { if (tried) { if (!fetching) fail(); } else whole(); });
  const tick = () => {
    look();
    const now = performance.now();
    if (document.hidden || !visible || drag || fetching) { movedAt = now; seekSince = now; return; }
    if (wanted && !v.seeking && Math.abs(v.currentTime - lastTime) > .01) { lastTime = v.currentTime; movedAt = now; }
    if (!tried && ((seeking || pending !== null) ? now - seekSince >= 3000 : wanted && now - movedAt >= 3000)) whole();
  };
  const point = e => { const r = slider.getBoundingClientRect(); jump((e.clientX - r.left) / r.width * duration()); };
  slider.addEventListener('pointerdown', e => {
    if (e.button) return; e.preventDefault(); e.stopPropagation(); slider.focus({ preventScroll: true });
    drag = e.pointerId; downX = e.clientX; slider.classList.add('drag'); slider.setPointerCapture(e.pointerId); v.pause(); point(e);
  });
  slider.addEventListener('pointermove', e => { if (drag !== e.pointerId) return; e.preventDefault(); e.stopPropagation(); if (Math.abs(e.clientX - downX) > 3) fig.dataset.drag = '1'; point(e); });
  const drop = e => {
    if (drag !== e.pointerId) return; e.preventDefault(); e.stopPropagation(); drag = null; delete fig.dataset.drag; slider.classList.remove('drag'); movedAt = seekSince = waitSince = performance.now(); look(); watch(true);
    seek(); if (wanted && !seeking && pending === null) start();
  };
  slider.addEventListener('pointerup', drop); slider.addEventListener('pointercancel', drop);
  slider.addEventListener('click', e => { e.stopPropagation(); });
  slider.addEventListener('keydown', e => {
    const t = pending !== null ? pending : seeking ? target : v.currentTime || 0;
    const to = { ArrowLeft: t - 1, ArrowRight: t + 1, Home: 0, End: duration() }[e.key];
    if (to === undefined) return; e.preventDefault(); e.stopPropagation(); jump(to);
  });
  btn.addEventListener('click', () => p.toggle());
  frame.addEventListener('click', () => p.onFrame ? p.onFrame() : p.toggle());
  if (snd) snd.addEventListener('click', () => { SOUND = !SOUND; CLIPS.forEach(o => o.mark()); v.muted = !SOUND; });
  new IntersectionObserver(es => es.forEach(e => { visible = e.intersectionRatio >= .2; if (!visible) p.pause(); }), { threshold: .2 }).observe(frame);
  CLIPS.add(p); state('idle'); p.mark();
  return p;
}
// ---------- Lottie cards, played in turn ----------
// Dan's own Lottie files, drawn by lottie-web's SVG player. One clock drives every card: after a short lead-in each plays once, in
// reading order, a quarter of a second after the one before, and keeps its last frame; before its turn a card shows its first.
// Seeking that clock is scrubbing. Card boxes are the canvases' places on a stage, in the stage's own pixels.
const LOTTIE_LEAD = .5, LOTTIE_GAP = .25;
function lottieSeq(stage, cards, size) {
  const [sw, sh] = size, pct = (v, of) => (v / of * 100).toFixed(4) + '%';
  stage.innerHTML = cards.map(c => `<div class="lt-card" role="img" aria-label="${esc(c.label)}" style="left:${pct(c.box[0], sw)};top:${pct(c.box[1], sh)};width:${pct(c.box[2], sw)};height:${pct(c.box[3], sh)}"></div>`).join('');
  const boxes = [...stage.children], anims = [], spans = [];
  let total = 0, job = null;
  const frameAt = (a, [s, len], t) => t <= s ? 0 : t >= s + len ? a.totalFrames - 1 : (t - s) / len * (a.totalFrames - 1);
  const seek = t => anims.forEach((a, i) => { const f = frameAt(a, spans[i], t); if (a.ltFrame !== f) { a.ltFrame = f; a.goToAndStop(f, true); } });
  const one = (c, i) => fetch(`media/${c.lottie}.json`).then(r => { if (!r.ok) throw Error(c.lottie); return r.json(); }).then(data => new Promise((done, fail) => {
    const a = lottie.loadAnimation({ container: boxes[i], renderer: 'svg', loop: false, autoplay: false, animationData: data, rendererSettings: { preserveAspectRatio: 'xMidYMid meet' } });
    anims[i] = a; a.addEventListener('data_failed', fail); if (a.isLoaded) done(); else a.addEventListener('DOMLoaded', done);
  }));
  const load = () => job || (job = (typeof lottie === 'undefined' ? Promise.reject(Error('lottie')) : Promise.all(cards.map(one))).then(() => {
    let t = LOTTIE_LEAD; anims.forEach((a, i) => { const len = (a.totalFrames - 1) / a.frameRate; spans[i] = [t, len]; t += len + LOTTIE_GAP; });
    total = t - LOTTIE_GAP; seek(total);
  }));
  return { load, seek, get total() { return total; } };
}

// A clip made of Lottie cards: the same frame, bar and Look closer as a video clip. At rest the cards show their finished state.
function makeLottie(c) {
  const label = c.cap;
  const fig = html(`<figure class="w-clip lt-clip">
    <div class="w-clip-frame zm-it bare" style="--car:${c.ar}"><div class="w-clip-scr${c.paper ? ' paper' : ''}">${img(c.poster, '', 'w-clip-poster')}<div class="lt-stage" role="group" aria-label="${esc(label)}"></div><span class="w-clip-big" aria-hidden="true">${ICON.play}</span></div></div>
    <div class="w-clip-home"><div class="w-clip-bar"><button type="button" class="w-rb w-clip-play">${ICON.play}${ICON.pause}</button><span class="w-clip-line" role="slider" tabindex="0" aria-valuemin="0" aria-valuemax="${c.len}" aria-valuenow="0" aria-valuetext="${fmtT(0)}${UI.of}${fmtT(c.len)}" aria-label="${esc(UI.position + label)}"><i></i><b></b></span><span class="w-clip-time">${fmtT(c.len)}</span><button type="button" class="w-rb ghost w-clip-grow" aria-label="${UI.look}${esc(label)}">${ICON.grow}</button></div></div>
    <figcaption class="w-note">${label}</figcaption></figure>`);
  const frame = $('.w-clip-frame', fig), scr = $('.w-clip-scr', fig), bar = $('.w-clip-bar', fig), btn = $('.w-clip-play', fig), slider = $('.w-clip-line', fig), line = $('i', slider), time = $('.w-clip-time', fig);
  const seq = lottieSeq($('.lt-stage', fig), c.cards, c.stage);
  let s = 'idle', wanted = false, t = 0, raf = 0, last = 0, drag = null, downX = 0, waitSince = 0, waitTimer = 0;
  const total = () => seq.total || c.len;
  const look = () => {
    fig.dataset.running = bar.dataset.running = wanted ? '1' : '0';
    bar.dataset.busy = s === 'wait' && performance.now() - waitSince >= 250 ? '1' : '0';
    btn.setAttribute('aria-label', (wanted ? UI.pause : UI.play) + label);
  };
  const state = x => { if (x === 'wait' && s !== 'wait') { waitSince = performance.now(); clearTimeout(waitTimer); waitTimer = setTimeout(look, 260); } s = x; fig.dataset.s = bar.dataset.s = x; look(); };
  const paint = () => {
    const d = total(), f = clamp(t / d, 0, 1);
    line.style.transform = `scaleX(${f.toFixed(4)})`; slider.style.setProperty('--at', (f * 100).toFixed(4) + '%');
    slider.setAttribute('aria-valuemax', Math.round(d * 100) / 100); slider.setAttribute('aria-valuenow', Math.round(t * 100) / 100); slider.setAttribute('aria-valuetext', `${fmtT(t)}${UI.of}${fmtT(d)}`);
    if (s !== 'err') time.textContent = s === 'idle' ? fmtT(d) : `${fmtT(t)}${UI.timeSlash}${fmtT(d)}`;
  };
  const halt = () => { cancelAnimationFrame(raf); raf = 0; };
  const loop = now => {
    t = Math.min(total(), t + Math.min(.1, (now - last) / 1000)); last = now; seq.seek(t); paint();
    if (t >= total()) { wanted = false; halt(); state('end'); paint(); return; }
    raf = requestAnimationFrame(loop);
  };
  const run = () => { halt(); seq.seek(t); state('play'); paint(); last = performance.now(); raf = requestAnimationFrame(loop); };
  const ready = () => seq.load().then(() => { scr.dataset.lottie = '1'; }, e => { wanted = false; halt(); state('err'); time.textContent = UI.couldNotLoad; throw e; });
  const p = { c, fig, frame, bar, home: $('.w-clip-home', fig), grow: $('.w-clip-grow', fig), onFrame: null, mark() {}, load: () => ready().catch(() => {}) };
  p.play = () => {
    if (s === 'err') return;
    CLIPS.forEach(o => { if (o !== p) o.pause(); }); wanted = true;
    if (s === 'idle' || s === 'end' || t >= total()) t = 0;
    if (seq.total) { if (!drag) run(); return; }
    state('wait'); paint(); ready().then(() => { if (wanted && !drag) run(); }, () => {});
  };
  p.pause = () => { wanted = false; halt(); if (s === 'play' || s === 'wait') state(t > 0 ? 'pause' : 'idle'); look(); };
  p.toggle = () => wanted ? p.pause() : p.play();
  p.reset = () => { p.pause(); t = 0; if (seq.total) seq.seek(seq.total); if (s !== 'err') state('idle'); paint(); };
  // scrubbing: the cards follow the bar; playing goes on from where it is let go
  const jump = to => { t = clamp(to, 0, total()); if (s === 'idle' || s === 'end') state('pause'); if (seq.total) seq.seek(t); else ready().then(() => seq.seek(t), () => {}); paint(); };
  const point = e => { const r = slider.getBoundingClientRect(); jump((e.clientX - r.left) / r.width * total()); };
  slider.addEventListener('pointerdown', e => {
    if (e.button || s === 'err') return; e.preventDefault(); e.stopPropagation(); slider.focus({ preventScroll: true });
    drag = e.pointerId; downX = e.clientX; slider.classList.add('drag'); slider.setPointerCapture(e.pointerId); halt(); point(e);
  });
  slider.addEventListener('pointermove', e => { if (drag !== e.pointerId) return; e.preventDefault(); e.stopPropagation(); if (Math.abs(e.clientX - downX) > 3) fig.dataset.drag = '1'; point(e); });
  const drop = e => {
    if (drag !== e.pointerId) return; e.preventDefault(); e.stopPropagation(); drag = null; delete fig.dataset.drag; slider.classList.remove('drag');
    if (wanted && seq.total) { if (t >= total()) t = 0; run(); } else if (!wanted && s === 'play') state('pause');
  };
  slider.addEventListener('pointerup', drop); slider.addEventListener('pointercancel', drop);
  slider.addEventListener('click', e => { e.stopPropagation(); });
  slider.addEventListener('keydown', e => {
    const to = { ArrowLeft: t - 1, ArrowRight: t + 1, Home: 0, End: total() }[e.key];
    if (to === undefined || s === 'err') return; e.preventDefault(); e.stopPropagation(); jump(to); if (wanted && seq.total) run();
  });
  btn.addEventListener('click', () => p.toggle());
  frame.addEventListener('click', () => p.onFrame ? p.onFrame() : p.toggle());
  new IntersectionObserver(es => es.forEach(e => { if (e.intersectionRatio < .2) p.pause(); }), { threshold: .2 }).observe(frame);
  CLIPS.add(p); state('idle'); paint();
  return p;
}

function wClips(L) {
  const list = L.clips, n = list.length, far = list[0].phone ? 632 / 1332 : list[0].ar, tiles = !!L.tiles && n > 1;
  const root = html(`<div class="w-clips${n > 1 ? ' multi' : ''}${n > 2 ? ' many' : ''}${tiles ? ' tiles' : ''}" style="--n:${n};--m:${n - 1};--far:${far}"><div class="w-clips-row"></div></div>`);
  const players = list.map(c => c.cards ? makeLottie(c) : makeClip(c)); players.forEach(p => root.firstElementChild.append(p.fig));
  // Lottie cards start loading with the piece; the piece is ready once its pictures are (the poster stands in until the cards draw).
  if (players.some(p => p.load)) root.load = () => { players.forEach(p => p.load && p.load()); return Promise.all($$('img', root).map(imageReady)); };
  // Several clips are tiles where the page hides their bars (a phone, a small pit, or a layer set as tiles): a tile plays once it has grown.
  const small = () => n > 1 && getComputedStyle(players[0].home).display === 'none';
  if (n > 1) players.forEach(p => {                                 // a tile may have no bar of its own, so the clip itself is a button
    p.frame.setAttribute('role', 'button'); p.frame.tabIndex = 0; p.frame.setAttribute('aria-label', `${tiles ? UI.playLarger : UI.playWord}: ${p.c.cap}`);
    p.frame.addEventListener('keydown', e => { if (e.target === p.frame && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.stopPropagation(); p.onFrame(); } });
  });
  if (tiles) {
    const quiet = list.every(c => !c.sound);
    players.forEach(p => { $('figcaption', p.fig).textContent = p.c.cap; });
    root.append(html(`<p class="w-note w-clips-note">${n}${UI.clipsWord}${quiet ? UI.noSoundComma : ''}${UI.pressPlay}</p>`));
  } else if (n > 2) root.append(html(`<p class="w-note w-clips-note">${n}${UI.clipsWord}${list.every(c => !c.sound) ? UI.noSoundComma : ''}${UI.pressPlay}</p>`));   // three or more side by side: tiles that play larger
  const z = zoomable(root, players.map(p => ({ el: p.frame, cap: p.c.cap, clip: p })), { onShow: i => players.forEach((p, k) => { if (k !== i) p.pause(); }), onClose: i => { if (small()) players[i].pause(); } });
  players.forEach((p, i) => {
    p.onFrame = () => { if (small() && z.at !== i) { z.open(i); p.play(); } else p.toggle(); };
    p.grow.addEventListener('click', () => z.toggle(i));
  });
  // Clips side by side: --bar is the room kept under them for their captions and the note (and their controls, where they show).
  // Captions that wrap need more, so the room follows what is really there, never less than the stylesheet's own. Once it grows
  // the clips are narrower and may wrap again, so it is measured until it holds. The dig measures it with the page, and the
  // piece's box is watched for later changes (a pit shortened to the window). Tiles keep their captions to one line.
  if (n > 1 && !tiles) {
    const tall = e => parseFloat(getComputedStyle(e).height) || 0, frames = players.map(p => p.frame), caps = players.map(p => $('figcaption', p.fig));
    let capw = 0;
    const room = () => {
      if (!capw) {                                                  // the widest caption on one line (see .w-clips.multi)
        const w = Math.max(...caps.map(c => { const q = c.cloneNode(true); q.style.cssText = 'position:absolute;visibility:hidden;width:max-content;margin:0'; c.after(q); const x = parseFloat(getComputedStyle(q).width) || 0; q.remove(); return x; }));
        if (w > 0) { capw = Math.ceil(w); root.style.setProperty('--capw', capw + 'px'); }
      }
      root.style.removeProperty('--bar');
      const fit = root.parentElement, own = parseFloat(getComputedStyle(root).getPropertyValue('--bar')) || 0;
      for (let bar = own, pass = 0; pass < 6; pass++) {
        const whole = tall(root), under = whole - Math.max(...frames.map(tall)), over = fit ? whole - tall(fit) : 0;
        if (under <= bar + .01 && over <= .01) return;
        bar = Math.max(Math.ceil(under), Math.ceil(bar + over)); root.style.setProperty('--bar', bar + 'px');
      }
    };
    let box = null; const watch = new ResizeObserver(room);
    root.measure = () => { const b = root.parentElement; if (b !== box) { if (box) watch.unobserve(box); if (b) watch.observe(b); box = b; } room(); };
  }
  root.play = () => players[0].play(true);
  root.rest = () => players.forEach(p => p.reset());
  root.pause = () => players.forEach(p => p.pause());
  root.stop = () => { z.close(true); players.forEach(p => p.pause()); };
  root.hold = 5200;
  return root;
}

// ---------- A set ----------
// Tiles together. Press one to look closer; the arrow keys walk the set.
// Graphics made to sit over video stand on a board: the see-through checkerboard, 18 squares across a 9:16 frame, white at the top left.
// Their loops play small in the set; looking closer puts in the full-size loop once its pixels are in. With reduced motion, the still.
const BOARD = (() => { let d = ''; for (let y = 0; y < 32; y++) for (let x = (y + 1) % 2; x < 18; x += 2) d += `M${x} ${y}h1v1h-1z`; return `<svg class="w-board" viewBox="0 0 18 32" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`; })();
let setSequence = 0;
function wSet(L) {
  const T = L.tiles, n = T.length, c = L.cols || n, cp = L.colsP || c, lines = T.some(t => t.line), seq = ++setSequence;
  const shown = t => RM && t.still && PICTURES[t.still] ? t.still : t.img, bigOf = i => !RM && T[i].big && PICTURES[T[i].big] ? PICTURES[T[i].big].src : '';
  // tiles that carry a short line are numbered, and their lines follow as a numbered list
  const line = i => `w-line-${seq}-${i}`;
  const root = html(`<div class="w-set${L.paper ? ' paper' : ''}${L.board ? ' board' : ''}${lines ? ' lines' : ''}" style="--cd:${c};--rd:${Math.ceil(n / c)};--cp:${cp};--rp:${Math.ceil(n / cp)};--tar:${L.tar}">
    <div class="w-set-grid" role="group" aria-label="${L.name}">${T.map((t, i) => `<button type="button" class="w-tile zm-it" tabindex="${i ? -1 : 0}" aria-label="${UI.look}${esc(t.cap)}"${lines ? ` aria-describedby="${line(i)}"` : ''} aria-expanded="false">${L.board ? BOARD : ''}${img(shown(t), t.cap)}${lines ? `<span class="w-set-n" aria-hidden="true">${i + 1}</span>` : ''}</button>`).join('')}</div>
    ${lines ? `<ol class="w-set-lines">${T.map((t, i) => `<li id="${line(i)}">${copy(t.line)}</li>`).join('')}</ol>` : ''}
    <p class="w-note">${n} ${L.noun}${UI.pressLook}</p></div>`);
  const tiles = $$('.w-tile', root);
  const rove = to => tiles.forEach((b, j) => { b.tabIndex = j === to ? 0 : -1; });
  // the full-size loop is fetched once a tile is pointed at, focused or pressed; a file that fails leaves the small one in place
  const jobs = [], swapped = [];
  const fetchBig = i => jobs[i] || (jobs[i] = new Promise(done => { const im = new Image(); im.decoding = 'async'; im.addEventListener('load', () => im.decode().then(() => done(true), () => done(true)), { once: true }); im.addEventListener('error', () => done(false), { once: true }); im.src = bigOf(i); }));
  const swapIn = i => fetchBig(i).then(ok => { const im = $('img', tiles[i]); if (swapped[i]) return; swapped[i] = true; if (!ok || !im) return; im.src = bigOf(i); return im.decode().catch(() => {}); });
  const z = zoomable(root, tiles.map((el, i) => ({ el, cap: T[i].cap, max: 1400 })), { onShow: rove, ready: swapIn, readyNow: i => !bigOf(i) || !!swapped[i] });
  tiles.forEach((b, i) => { b.addEventListener('click', () => z.toggle(i)); if (bigOf(i)) ['pointerenter', 'pointerdown', 'focus'].forEach(e => b.addEventListener(e, () => fetchBig(i), { passive: true })); });
  $('.w-set-grid', root).addEventListener('keydown', e => {
    if (z.at >= 0) return; const at = tiles.indexOf(document.activeElement), cols = isCompact() ? cp : c; if (at < 0) return;
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, ArrowDown: at + cols, ArrowUp: at - cols, Home: 0, End: n - 1 }[e.key];
    if (to === undefined) return; e.preventDefault(); e.stopPropagation(); if (to < 0 || to >= n) return;
    rove(to); tiles[to].focus({ preventScroll: true });
  });
  if (L.fitPit) root.measure = pit => {
    const cs = getComputedStyle(root), ps = getComputedStyle(pit), columns = Number(cs.getPropertyValue('--c')), rows = Math.ceil(n / columns);
    const gap = parseFloat(cs.getPropertyValue('--g')), bar = parseFloat(cs.getPropertyValue('--bar'));
    const width = pit.getBoundingClientRect().width, inner = width - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight);
    const tileHeight = (inner - (columns - 1) * gap) / columns / L.tar;
    const height = rows * tileHeight + (rows - 1) * gap + bar + parseFloat(ps.paddingTop) + parseFloat(ps.paddingBottom);
    pit.style.aspectRatio = String(width / height);
  };
  // In one column the lines go under the strip: the pit grows to the strip at full width plus the list. A shorter pit shrinks the
  // strip, never the lines, and a pit squeezed past 2:1 puts the lines beside the strip again.
  if (lines) root.measure = pit => {
    const ps = getComputedStyle(pit), width = pit.getBoundingClientRect().width, inner = width - parseFloat(ps.paddingLeft) - parseFloat(ps.paddingRight);
    // the list as it stands under the strip, at the pit's full width (offsetHeight: the piece may still be scaled down before it lands)
    const probe = $('.w-set-lines', root).cloneNode(true); $$('[id]', probe).forEach(e => e.removeAttribute('id'));
    probe.style.cssText = `position:absolute;visibility:hidden;left:0;top:0;width:${inner}px`; root.append(probe);
    const listHeight = probe.offsetHeight; probe.remove();
    root.style.setProperty('--lh', listHeight + 'px');
    if (!isCompact()) { pit.style.aspectRatio = ''; return; }
    const cs = getComputedStyle(root), columns = Number(cs.getPropertyValue('--c')), gap = parseFloat(cs.getPropertyValue('--g')), rowGap = parseFloat(cs.getPropertyValue('--sg'));
    const tileHeight = (inner - (columns - 1) * gap) / columns / L.tar, note = $('.w-note', root).offsetHeight;
    pit.style.aspectRatio = String(width / (tileHeight + listHeight + note + 2 * rowGap + parseFloat(ps.paddingTop) + parseFloat(ps.paddingBottom) + 1));
  };
  root.stop = () => z.close(true);
  return root;
}

// Related covers keep a common printed height, with their addresses underneath.
function wSimilar(S) {
  const T = S.items, root = html(`<div class="w-similar" style="--columns:${[...T.map(t => t.ar + 'fr'), ...(T.reduce((a, t) => a + t.ar, 0) < 6.7 ? [(6.7 - T.reduce((a, t) => a + t.ar, 0)).toFixed(3) + 'fr'] : [])].join(' ')};--max-ar:${Math.max(...T.map(t => t.ar))}"><div class="w-similar-grid">${T.map((t, i) => `<figure style="--iar:${t.ar}"><button type="button" class="w-similar-tile zm-it" style="--iar:${t.ar}" tabindex="${i ? -1 : 0}" aria-label="${esc(UI.look + t.name)}" aria-expanded="false">${img(t.img, UI.flyerFor + t.name)}</button><figcaption><span class="caption-words">${captionWords(t.name)}</span></figcaption></figure>`).join('')}</div></div>`);
  const tiles = $$('.w-similar-tile', root), rove = to => tiles.forEach((b, i) => { b.tabIndex = i === to ? 0 : -1; });
  const z = zoomable(root, tiles.map((el, i) => ({ el, cap: T[i].name, max: 2000 })), { onShow: rove });
  tiles.forEach((b, i) => b.addEventListener('click', () => z.toggle(i)));
  $('.w-similar-grid', root).addEventListener('keydown', e => {
    if (z.at >= 0) return;
    const i = tiles.indexOf(document.activeElement), cols = isCompact() ? 2 : T.length;
    const to = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + cols, ArrowUp: i - cols, Home: 0, End: T.length - 1 }[e.key];
    if (i < 0 || to === undefined || to < 0 || to >= T.length) return;
    e.preventDefault(); e.stopPropagation(); rove(to); tiles[to].focus({ preventScroll: true });
  });
  const captions=()=>{
    const narrow=isPhone(),grid=$('.w-similar-grid',root),g=grid.getBoundingClientRect(),gap=parseFloat(getComputedStyle(grid).columnGap),cell=(g.width-gap)/2;
    $$('.w-similar-grid figure',root).forEach((fig,i)=>{const cap=$('figcaption',fig),r=fig.getBoundingClientRect(),key=narrow?'phone':'wide';
      if(cap.dataset.layout!==key){$('.caption-words',cap).innerHTML=narrow?phoneCaption(T[i].name):captionWords(T[i].name);cap.dataset.layout=key;}
      cap.style.width=narrow&&r.width<120?Math.max(r.width,g.left+(i%2+1)*cell+(i%2)*gap-r.left)+'px':'';
    });
  };
  root.measure=captions;new ResizeObserver(captions).observe(root);captions();
  root.stop = () => z.close(true);
  return root;
}

// ---------- A long web page ----------
// A browser frame with the page in it. The page moves by its scroll bar, a drag, the arrow keys or the button under it.
// The wheel and a finger on the page are left alone: they still move the case study.
let longSequence = 0;
function wLong(L) {
  const P = L.pages, panelId = 'long-view-' + (++longSequence);
  const root = html(`<div class="w-long"><div class="w-win">
      <div class="w-win-bar"><i></i><i></i><i></i>${P.length === 1 ? `<span class="w-win-name">${esc(P[0].name)}</span>` : `<div class="w-seg" role="tablist" aria-label="${esc(UI.whichPage)}">${P.map((p, i) => `<button type="button" role="tab" id="${panelId}-tab-${i}" aria-controls="${panelId}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${p.name}</button>`).join('')}</div>`}</div>
      <div class="w-long-view" id="${panelId}" role="tabpanel"${P.length>1?` aria-labelledby="${panelId}-tab-0"`:``}>${P.map((p, i) => `<img class="w-long-img${i ? '' : ' on'}" ${p.imgp || DEFER_MEDIA ? '' : `${i ? 'data-' : ''}src="${src(p.img)}"`} alt="${L.what}${UI.captionSeparator}${p.name}${UI.fullLength}" style="--par:${p.w / p.h}" draggable="false" decoding="async">`).join('')}
        <div class="w-long-rail" role="slider" tabindex="0" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="${esc(UI.movePage)}"><i></i></div></div></div>
    <div class="w-long-bar"><button type="button" class="pill ghost sm w-long-go"><span>${esc(UI.scrollPage)}</span>${ARR}</button><span class="w-note w-long-pos"></span></div></div>`);
  const view = $('.w-long-view', root), imgs = $$('.w-long-img', root), rail = $('.w-long-rail', root), thumb = rail.firstElementChild, tabs = $$('[role="tab"]', root), goBtn = $('.w-long-go', root), goT = goBtn.firstElementChild, pos = $('.w-long-pos', root);
  let k = 0, y = 0, max = 0, vh = 0, th = 0, run = null, hinting = false, hinted = false, enabled = !DEFER_MEDIA;
  const dpr = () => window.devicePixelRatio || 1;
  const label = () => { goT.textContent = run && !hinting ? UI.stopPage : max > 0 && y >= max - 1 ? UI.backTop : UI.scrollPage; goBtn.dataset.s = run && !hinting ? 'run' : max > 0 && y >= max - 1 ? 'end' : 'idle'; };
  const set = v => {
    y = clamp(v, 0, max); const f = max ? y / max : 0;
    imgs[k].style.transform = `translate3d(0,${-Math.round(y * dpr()) / dpr()}px,0)`;
    thumb.style.transform = `translate3d(0,${((vh - th) * f).toFixed(1)}px,0)`;
    rail.setAttribute('aria-valuenow', Math.round(f * 100)); pos.textContent = `${P[k].name}${UI.pageSeparator}${Math.round(f * 100)}${UI.percent}`;
  };
  const measure = () => {
    if (!enabled) return;
    const f = max ? y / max : 0, p = P[k], width = parseFloat(getComputedStyle(view).width) || 0;
    // A responsive page waits for its own measured window, so its unused variant is never fetched.
    if (p.imgp && width <= 0) return;
    const narrow = !!p.imgp && width < 480, w = narrow ? p.wp : p.w, h = narrow ? p.hp : p.h;
    if (p.imgp || !imgs[k].getAttribute('src')) {
      const url = src(narrow ? p.imgp : p.img), im = imgs[k];
      if (im.getAttribute('src') !== url) { halt(); im.style.setProperty('--par', w / h); im.src = url; }
    }
    vh = view.clientHeight; const ih = (imgs[k].clientWidth || view.clientWidth) / (w / h);
    max = Math.max(0, ih - vh); th = Math.max(28, vh * Math.min(1, vh / ih));
    thumb.style.height = th + 'px'; rail.hidden = max <= 0; set(f * max); label();
  };
  const halt = () => { if (run) { run.stop(); run = null; } hinting = false; label(); };
  // (a move that is over at once, as with reduced motion, has ended before its handle comes back: it must not be kept as running)
  const glide = (to, ms, ease) => { halt(); const from = y; let over = false; const h = tween(ms, t => set(lerp(from, to, t)), () => { over = true; run = null; label(); }, ease); if (!over) run = h; label(); };
  let showToken=0;
  const show = i => {
    halt();hinted=true;const im=imgs[i],p=P[i],width=parseFloat(getComputedStyle(view).width)||0,narrow=!!p.imgp&&width<480,url=src(narrow?p.imgp:p.img),token=++showToken;
    if(im.getAttribute('src')!==url){im.style.setProperty('--par',(narrow?p.wp:p.w)/(narrow?p.hp:p.h));im.src=url;}
    imageReady(im).then(()=>{if(token!==showToken)return;paintTab(i);});
  };
  const paintTab = i => {
    halt(); k = i; hinted = true;
    imgs.forEach((im, j) => { if (j === i && im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } im.classList.toggle('on', j === i); if (j !== i) im.style.transform = ''; });
    tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; });
    if(tabs[i])view.setAttribute('aria-labelledby',tabs[i].id);
    y = 0; measure();
  };
  tabs.forEach((t, i) => { t.addEventListener('click', () => show(i)); t.addEventListener('keydown', e => { const to = e.key === 'Home' ? 0 : e.key === 'End' ? P.length-1 : e.key === 'ArrowRight' ? i+1 : e.key === 'ArrowLeft' ? i-1 : -1; if (to < 0 || to >= P.length) return; e.preventDefault(); e.stopPropagation(); show(to); tabs[to].focus({ preventScroll: true }); }); });
  // The button rolls the page to its end at a reading pace. With reduced motion it goes one screen at a press instead.
  goBtn.addEventListener('click', () => { hinted = true; if (run && !hinting) return halt(); halt(); if (y >= max - 1) return glide(0, 1100); if (RM) { set(y + vh * .85); return label(); } glide(max, (max - y) / clamp(vh * .3, 70, 190) * 1000, t => t); });
  // the scroll bar: drag the thumb, or press the track
  let dr = null;
  rail.addEventListener('pointerdown', e => { if (e.button) return; halt(); hinted = true; const r = rail.getBoundingClientRect(), t = thumb.getBoundingClientRect(); let off = e.clientY - t.top; if (off < 0 || off > t.height) { off = t.height / 2; set((e.clientY - r.top - off) / (vh - th) * max); } dr = { id: e.pointerId, off, top: r.top }; rail.setPointerCapture(e.pointerId); rail.classList.add('drag'); e.preventDefault(); });
  rail.addEventListener('pointermove', e => { if (dr && e.pointerId === dr.id) set((e.clientY - dr.top - dr.off) / Math.max(1, vh - th) * max); });
  const drop = e => { if (!dr || e.pointerId !== dr.id) return; dr = null; rail.classList.remove('drag'); label(); };
  rail.addEventListener('pointerup', drop); rail.addEventListener('pointercancel', drop);
  rail.addEventListener('keydown', e => { const step = { ArrowDown: 60, ArrowUp: -60, PageDown: vh * .85, PageUp: -vh * .85, Home: -1e9, End: 1e9 }[e.key]; if (step === undefined) return; e.preventDefault(); e.stopPropagation(); halt(); hinted = true; set(y + step); label(); });
  // a mouse can also take the page itself and pull it
  let pg = null;
  view.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button || e.target.closest('.w-long-rail')) return; halt(); hinted = true; pg = { id: e.pointerId, y0: e.clientY, at: y }; view.setPointerCapture(e.pointerId); view.classList.add('drag'); e.preventDefault(); });
  view.addEventListener('pointermove', e => { if (pg && e.pointerId === pg.id) set(pg.at - (e.clientY - pg.y0)); });
  const let_go = e => { if (!pg || e.pointerId !== pg.id) return; pg = null; view.classList.remove('drag'); label(); };
  view.addEventListener('pointerup', let_go); view.addEventListener('pointercancel', let_go);
  root.load = () => { enabled = true; measure(); return imageReady(imgs[k]); };
  new ResizeObserver(measure).observe(view);
  root.hint = () => { if (hinted || RM || max <= 0) return; hinted = true; hinting = true; const d0 = Math.min(max, vh * .3), K = [[0, 0], [.5, d0], [1, 0]]; run = tween(2200, t => { let i = 1; while (K[i][0] < t) i++; const [t0, v0] = K[i - 1], [t1, v1] = K[i]; set(lerp(v0, v1, easeIO((t - t0) / (t1 - t0)))); }, () => { run = null; hinting = false; label(); }, t => t); };
  root.play = () => { hinted = true; if (max > 0) glide(Math.min(max, vh * 1.6), 3400); };
  root.rest = () => { halt(); if (k) show(0); else set(0); label(); };
  root.stop = halt;
  root.hold = 3900;
  measure();
  return root;
}

// ---------- Everything that went out, standing side by side ----------
// items: [{ k: 'page' | 'phone' | 'win', img, ar, h, cover, alt }]. h is each one's height against the tallest (1).
// A static feed picture: its only accessible words are the opening unit's alt.
function postFeed(post, pic) {
  const paths = {
    search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
    message: '<path d="M3 4h18v13H9l-6 4Z"/><path d="M7 8h10M7 12h7"/>',
    globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 7h14M5 17h14"/>',
    like: '<path d="M7 21H3V10h4m0 11h11l3-11h-8l1-6c0-3-3-3-4 0l-3 6Z"/>',
    comment: '<path d="M3 3h18v14H9l-6 4Z"/>',
    repost: '<path d="m3 8 4-4 4 4M7 4v13h8m6-1-4 4-4-4m4 4V7H9"/>',
    send: '<path d="m2 3 20 9-20 9 4-9Zm4 9h16"/>',
    home: '<path d="m2 11 10-9 10 9M5 9v12h5v-7h4v7h5V9"/>',
    video: '<rect x="2" y="5" width="14" height="14" rx="2"/><path d="m16 10 6-4v12l-6-4"/>',
    network: '<circle cx="8" cy="7" r="4"/><path d="M1 22v-4a7 7 0 0 1 14 0v4M17 3a4 4 0 0 1 0 8m1 3a6 6 0 0 1 5 6v2"/>',
    notifications: '<path d="M4 17h16l-2-4V8a6 6 0 0 0-12 0v5Zm5 3a3 3 0 0 0 6 0"/>',
    jobs: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V3h8v4M2 12a23 23 0 0 0 20 0M10 13h4"/>'
  };
  const icon = key => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[key]}</svg>`;
  const logo = '<b class="post-logo">L</b>';
  const avatar = '<svg class="post-avatar" viewBox="0 0 24 24" aria-hidden="true"><circle class="post-avatar-bg" cx="12" cy="12" r="12"/><path class="post-avatar-body" d="M2 24v-3a10 10 0 0 1 20 0v3Z"/><ellipse class="post-avatar-face" cx="12" cy="10" rx="5" ry="6"/><path class="post-avatar-hair" d="M7 10V7c0-7 11-6 10 1l-2-2-5 2Z"/></svg>';
  return `<div class="post-feed" aria-hidden="true"><div class="post-top">${avatar}<span class="post-search">${icon('search')}${esc(UI.postSearch)}</span>${icon('message')}</div>
    <div class="post-stream"><div class="post-card"><div class="post-head">${logo}<span class="post-identity"><b>${esc(post.name)}</b>${icon('globe')}</span><span class="post-follow">+ ${esc(UI.postFollow)}</span></div>
      <p class="post-words">${esc(post.text)}</p><div class="post-picture">${pic}</div>
      <div class="post-actions">${[['like','postLike'],['comment','postComment'],['repost','postRepost'],['send','postSend']].map(([key,word])=>`<span>${icon(key)}<span>${esc(UI[word])}</span></span>`).join('')}</div></div>
      <div class="post-card post-next"><div class="post-head">${logo}<span class="post-lines"><i></i><i></i></span></div></div></div>
    <div class="post-tabs">${[['home','postHome'],['video','postVideo'],['network','postNetwork'],['notifications','postNotifications'],['jobs','postJobs']].map(([key,word])=>`<span>${icon(key)}<span>${esc(UI[word])}</span></span>`).join('')}</div></div>`;
}
const WINBAR = .062;                                                // a browser frame's top bar, as a share of its width
function wFinal(items) {
  const G = .045, far = it => it.k === 'phone' ? 632 / 1332 : it.k === 'win' ? 1 / (1 / it.ar + WINBAR) : it.ar;
  const sum = items.reduce((a, it) => a + it.h * far(it), 0), free = 1 - (items.length - 1) * G;
  const root = html(`<div class="w-final" style="--ar:${(sum / free).toFixed(4)};--g:${G * 100}%">${items.map(it => {
    const w = `width:${(it.h * far(it) / sum * free * 100).toFixed(3)}%`, pic = img(it.img, it.alt, it.cover ? 'in' : '', it.cover ? ' data-cover' : ''), fly = it.cover ? ' data-fly' : '';
    return it.k === 'phone' ? `<div class="dev dev-phone" style="${w}"${fly}${it.post ? ` role="img" aria-label="${esc(it.alt)}"` : ''}><div class="dev-scr${it.fill ? ' fill' : ''}${it.post ? ' post-screen' : ''}">${it.post ? postFeed(it.post, pic) : pic}</div></div>`
      : it.k === 'win' ? `<div class="w-win" style="${w};--iar:${it.ar}"${fly}><div class="w-win-bar"><i></i><i></i><i></i></div>${pic}</div>`
      : `<div class="w-f-page" style="${w};--iar:${it.ar}"${fly}>${pic}</div>`;
  }).join('')}</div>`);
  const radius = () => $$('.w-win',root).forEach(win=>win.style.setProperty('--window-radius',(win.getBoundingClientRect().width*.016)+'px'));
  new ResizeObserver(radius).observe(root);
  [...root.children].forEach(unit => { unit.classList.add('final-unit'); const im = $('img', unit); im.fetchPriority = 'high'; unit.ready = null; });
  root.load = () => Promise.all([...root.children].map(unit => unit.ready || (unit.ready = imageReady($('img', unit)).then(() => { unit.classList.add('ready'); }))));
  const units=[...root.children],widths=units.map(el=>el.style.width);
  root.layoutOpening=(room,stacked)=>{
    root.classList.remove('final-stacked');root.style.removeProperty('width');root.style.removeProperty('height');
    units.forEach((el,i)=>{el.style.width=widths[i];el.style.removeProperty('left');el.style.removeProperty('bottom');});
    if(!stacked){radius();return null;}
    const base=units.map((el,i)=>{const w=el.getBoundingClientRect().width;return{w,h:w/far(items[i]),pixels:Number($('img',el).getAttribute('width'))};}),column=root.parentElement.clientWidth,gap=root.getBoundingClientRect().width*G,H=Math.max(...base.map(it=>it.h));
    const sharp=Math.max(1,Math.min(...base.map(it=>it.pixels/(3*it.w))));
    const fit=rows=>{const heights=rows.map(row=>Math.max(...row.map(i=>base[i].h))),byWidth=Math.min(...rows.map(row=>(column-gap*(row.length-1))/row.reduce((sum,i)=>sum+base[i].w,0))),byHeight=(room-(rows.length-1)*12)/heights.reduce((a,b)=>a+b,0);return{rows,heights,scale:Math.max(0,Math.min(byWidth,byHeight,sharp))};};
    let layout=fit([base.map((_,i)=>i)]);
    if(base.length>=4&&H<room*.45){const half=Math.floor(base.length/2),candidate=fit([base.map((_,i)=>i).slice(0,half),base.map((_,i)=>i).slice(half)]);if(candidate.scale>layout.scale+.0001)layout=candidate;}
    const {rows,heights,scale}=layout,height=heights.reduce((a,b)=>a+b,0)*scale+(rows.length-1)*12,rowWidths=rows.map(row=>row.reduce((sum,i)=>sum+base[i].w*scale,0)+gap*(row.length-1));
    root.classList.add('final-stacked');root.style.width=Math.max(...rowWidths)+'px';root.style.height=height+'px';
    let bottom=0;for(let r=rows.length-1;r>=0;r--){let left=0;rows[r].forEach(i=>{const el=units[i];el.style.width=base[i].w*scale+'px';el.style.left=left+'px';el.style.bottom=bottom+'px';left+=base[i].w*scale+gap;});bottom+=heights[r]*scale+12;}
    radius();return{room,height,scale,rows:rows.length,baseHeight:H,sharp};
  };
  return root;
}

// Evidence is a registry. Unknown kinds do not require changes to the case builder.
const EVIDENCE = {pic: wPic, wipe: wWipe, flip: wFlip, clip: wClips, set: wSet, long: wLong, final: L => wFinal(L.items)};
const evidence = L => (EVIDENCE[L.kind] || (() => html(toCome())))(L);
