// 2026-12-07, NOTES-1207B N6 (Dan: "moving the map or zooming pauses the flame and light animations"): one Explore drag, one
// wheel zoom and one stop-to-stop glide at 1440x900 and 390x844, on the frozen v37n4 and on the build, each traced frame by
// frame on a virtual clock (no timing is measured). Per layer: paints and their pixels and raster tiles; per element: the
// attribute writes made while the camera moves. The beacon is lit first (its endless turn and the longship's lamp) and, on
// the build, Toronto too. Layers other than the animated pieces must not grow.
// Usage: node tools/notes1207b-trace.mjs [dist folder] [frozen folder]
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
const S = '/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad', O = join(S, 'review1207b/trace');
const root = resolve(process.argv[2] || 'dist'), frozen = resolve(process.argv[3] || join(S, 'crit37/v37n4'));
const require = createRequire(join(S, 'crit37/r1/integrity/s/lib.cjs')), { chromium } = require('playwright');
const clock = readFileSync(new URL('./sideways-test.mjs', import.meta.url), 'utf8').match(/const clock = (`[^\n]+`);/)[1];
const clockSource = Function('return ' + clock)();
mkdirSync(O, { recursive: true });
// The pieces that now animate through a move (their idle layers, the lit turn's HTML layer, the lamp inside the ship's layer).
const ANIMATED = /bc-flame|bc-light|bc-glow|tc-lights|ls-rock|bc-spin/;
const NAMED = '.bc-flame,.bc-light,.bc-glow,.tc-lights,.ls-lamp,.bc-spin-clip';
// In-page: attribute writes while the camera moves, keyed by layer piece, element and attribute. An idle layer's own svg is
// keyed "layer", not by its id: the ids are numbered, and Toronto's new layer shifts every later number by one.
const recorder = `(()=>{const w=window.__w={on:false,moving:{},still:{}};new MutationObserver(ms=>{if(!w.on)return;const st=window.__g?.FD.st,moving=!!(st&&(st.gliding||st.exploreMoving));
 for(const m of ms){if(m.type!=='attributes')continue;const e=m.target;if(m.oldValue===e.getAttribute(m.attributeName))continue;
  const layer=e.closest?.('svg.idle-layer'),host=layer?'idle:'+(layer.dataset.probe||layer.id):(e.closest?.('svg')?.id?'svg#'+e.closest('svg').id:e.closest?.('[id]')?.id||e.tagName);
  const key=host+' | '+(e===layer?'layer':e.id||(e.getAttribute('class')||e.tagName).split(' ').slice(0,2).join('.'))+' | '+m.attributeName+(e.closest?.(${JSON.stringify(NAMED)})||${ANIMATED}.test(host)?' | named':'');
  const box=moving?w.moving:w.still;box[key]=(box[key]||0)+1;}}).observe(document,{attributes:true,subtree:true,attributeOldValue:true});})()`;
async function open(dir, label, w, h) {
  let html = readFileSync(join(dir, 'journey-joined.html'), 'utf8'); const mark = '// ---- main.mjs ----', at = html.indexOf('</script>', html.indexOf(mark));
  html = html.slice(0, at) + '\nwindow.__g={FD,JOURNEY,TRIP_EL};\n' + html.slice(at);
  const file = join(O, 'page-' + label + '.html'); writeFileSync(file, html.replace('<head>', '<head><base href="file://' + dir + '/">'));
  const browser = await chromium.launch({ timeout: 60000, args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: w < 641, isMobile: w < 641, reducedMotion: 'no-preference' });
  await ctx.route(/^https?:/, r => r.abort()); await ctx.addInitScript(clockSource); await ctx.addInitScript(recorder);
  const p = await ctx.newPage(), errors = []; p.on('pageerror', e => errors.push(e.message));
  await p.goto('file://' + file + '?t'); await p.waitForFunction(() => window.__jm && window.__g, null, { timeout: 60000 });
  const cdp = await ctx.newCDPSession(p);
  const adv = async ms => { for (let t = 0; t < ms; t += 50) await p.evaluate(m => __vc.advance(m), Math.min(50, ms - t)); await p.evaluate(() => __vc.present()); };
  const frame = async () => { await p.evaluate(() => __vc.advance(1000 / 60)); await p.evaluate(() => __vc.present()); return p.evaluate(() => { const s = __g.FD.st; return !!(s && (s.gliding || s.exploreMoving)); }); };
  await p.evaluate(() => document.fonts.ready); await adv(6000); await p.evaluate(() => __jm.go('map', { instant: true })); await adv(3000);
  return { browser, ctx, p, cdp, adv, frame, errors };
}
// Light the beacon (three notes, then the pyre) and, where it exists, Toronto, by Enter on their focus; then let the turn settle.
async function light(t) {
  const { p, adv } = t;
  for (let i = 0; i < 8; i++) {
    const s = await p.evaluate(() => __jm.finds.state('beacon')); if (s.fire === 3 && s.finalDone) break;
    await p.evaluate(() => document.querySelector('#f-beacon').focus()); await p.keyboard.press('Enter'); await adv(3500);
  }
  await adv(9000); for (let i = 0; i < 2; i++) { await p.keyboard.press('Escape'); await adv(1200); }
  // The same page time either way, so the finds' own idle life (the rat's runs, the glints, the well's rings) falls in the
  // same frames on every page: a page without Toronto waits out its three seconds too.
  if (!process.env.TRACE_NO_TORONTO && await p.evaluate(() => !!document.querySelector('#f-toronto'))) { await p.evaluate(() => document.querySelector('#f-toronto').focus()); await p.keyboard.press('Enter'); await adv(3000); } else await adv(3000);
  await p.evaluate(() => document.activeElement?.blur?.()); await adv(2000);
  return p.evaluate(() => ({ beacon: __jm.finds.state('beacon').fire === 3 && __jm.finds.state('beacon').finalDone, lamp: __jm.finds.state('longship').lamp, toronto: __jm.finds.state('toronto')?.lit ?? null }));
}
async function trace(t, act) {
  const { p, cdp, frame } = t;
  // Name each idle layer by its piece, so layers match across builds (their numbers differ).
  await p.evaluate(() => { for (const q of __g.FD.idleLayers || []) q.el.dataset.probe = q.trailGroup ? 'trail' : q.bits ? 'bits' : (q.node.id || q.node.getAttribute('class') || q.node.tagName); });
  const probe = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('svg.idle-layer')].map(s => [s.id, s.dataset.probe || s.id])));
  const events = [], layers = {}; const onData = e => { for (const v of e.value) events.push(v); }, onTree = e => { if (e.layers) for (const l of e.layers) layers[l.layerId] = l; };
  cdp.on('Tracing.dataCollected', onData); cdp.on('LayerTree.layerTreeDidChange', onTree); await cdp.send('LayerTree.enable');
  await cdp.send('Tracing.start', { traceConfig: { includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'cc'], recordMode: 'recordAsMuchAsPossible' }, transferMode: 'ReportEvents' });
  await p.evaluate(() => { __w.moving = {}; __w.still = {}; __w.on = true; });
  const flags = []; await act(async () => { const m = await frame(); flags.push(m); return m; });
  await p.evaluate(() => { __w.on = false; }); const writes = await p.evaluate(() => ({ moving: __w.moving, still: __w.still }));
  const done = new Promise(r => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await done;
  cdp.off('Tracing.dataCollected', onData); cdp.off('LayerTree.layerTreeDidChange', onTree); await cdp.send('LayerTree.disable');
  const nameNode = n => { const id = n.match(/id='([^']+)'/)?.[1], cls = n.match(/class='([^']+)'/)?.[1]; if (id && probe[id]) return 'idle:' + probe[id]; return n.split(' ')[0] + (id ? '#' + id : cls ? '.' + cls.split(' ')[0] : ''); };
  const paints = {}; for (const e of events) if (e.name === 'Paint' && e.args?.data) { const d = e.args.data, c = d.clip || [], k = nameNode(d.nodeName || '?'), q = paints[k] ||= { n: 0, px: 0 }; q.n++; if (c.length === 8) q.px += Math.abs((c[2] - c[0]) * (c[5] - c[3])); }
  const tiles = {}; for (const e of events) if (e.name === 'RasterTask') { const id = e.args?.tileData?.layerId; tiles[id] = (tiles[id] || 0) + 1; }
  const raster = {};
  for (const [id, n] of Object.entries(tiles)) {
    let k = 'cc layer'; const l = layers[id];
    if (l?.backendNodeId) try { const d = (await cdp.send('DOM.describeNode', { backendNodeId: l.backendNodeId })).node, a = {}; for (let i = 0; i < (d.attributes || []).length; i += 2) a[d.attributes[i]] = d.attributes[i + 1]; k = a.id && probe[a.id] ? 'idle:' + probe[a.id] : d.nodeName.toLowerCase() + (a.id ? '#' + a.id : a.class ? '.' + a.class.split(' ')[0] : ''); } catch { }
    raster[k] = (raster[k] || 0) + n;
  }
  return { frames: flags.length, moving: flags.filter(Boolean).length, paints, raster, writes };
}
const drag = (t, w, h) => async step => {
  const { p, cdp } = t, x = w * .5, y = h * .5, touch = w < 641;
  for (let i = 0; i < 10; i++) await step();
  if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] }); else { await p.mouse.move(x, y); await p.mouse.down(); }
  for (let i = 1; i <= 30; i++) { const q = { x: x + i * (touch ? 3 : 6), y: y + i * (touch ? 2 : 3) }; if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ ...q, id: 1 }] }); else await p.mouse.move(q.x, q.y); await step(); }
  if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); else await p.mouse.up();
  for (let i = 0; i < 40; i++) await step();
};
const wheel = (t, w, h) => async step => {
  const { p, cdp } = t, at = await p.evaluate(() => __jm.finds.place('beacon')), x = Math.max(20, Math.min(w - 20, at?.[0] ?? w / 2)), y = Math.max(20, Math.min(h - 20, at?.[1] ?? h / 2));
  for (let i = 0; i < 10; i++) await step();
  for (let i = 0; i < 8; i++) { await cdp.send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: -60 }); await step(); }
  for (let i = 0; i < 70; i++) await step();
};
const glide = t => async step => {
  const { p } = t;
  for (let i = 0; i < 10; i++) await step();
  await p.evaluate(() => document.querySelector('.go-next').click());
  let still = 0; for (let i = 0; i < 900 && still < 20; i++) { const m = await step(); const busy = await p.evaluate(() => __g.JOURNEY.moving); still = m || busy ? 0 : still + 1; }
};
const results = {}, E = process.env, SIZES = (E.TRACE_SIZES || '1440x900,390x844').split(',').map(s => s.split('x').map(Number)), GESTURES = (E.TRACE_GESTURES || 'drag,wheel,glide').split(',');
const PAGES = E.TRACE_PAGES ? E.TRACE_PAGES.split(',').map(s => s.split('=')) : [['v37n4', frozen], ['build', root]];
for (const [w, h] of SIZES) for (const [label, dir] of PAGES) {
  const key = label + ' ' + w + 'x' + h, out = results[key] = {};
  // Explore: drag, then wheel.
  { const t = await open(dir, label + '-' + w, w, h);
    try {
      out.lit = await light(t);
      await t.p.evaluate(() => __jm.go('end', { instant: true })); await t.adv(3000);
      for (let i = 0; i < 60 && !(await t.p.evaluate(() => !!__g.TRIP_EL.exploreReady)); i++) { await t.adv(500); await t.p.waitForTimeout(200); }
      await t.p.evaluate(() => document.querySelector('.go-next').click()); await t.adv(6000);
      if (GESTURES.includes('drag')) { out.drag = await trace(t, drag(t, w, h)); await t.adv(2000); }
      if (GESTURES.includes('wheel')) out.wheel = await trace(t, wheel(t, w, h)); out.errors = t.errors;
    } finally { await t.browser.close(); } }
  // Journey: Laurier's stop to the next by the Next button.
  if (GESTURES.includes('glide')) { const t = await open(dir, label + '-' + w + '-g', w, h);
    try {
      await light(t); await t.p.evaluate(() => __jm.go('laurier', { instant: true })); await t.adv(4000);
      out.glide = await trace(t, glide(t)); out.glideErrors = t.errors;
    } finally { await t.browser.close(); } }
  console.log(key, JSON.stringify(out.lit), GESTURES.map(g => g + ' ' + out[g].frames + '/' + out[g].moving).join(', '));
}
writeFileSync(join(O, (E.TRACE_TAG || 'trace') + '.json'), JSON.stringify(results, null, 1));
// Compare layer by layer: anything outside the animated pieces must not grow; the animated pieces' paint pixels per frame.
const fails = [], report = [];
for (const [w, h] of SIZES) for (const g of GESTURES) {
  const a = results[PAGES[0][0] + ' ' + w + 'x' + h][g], b = results[PAGES[1][0] + ' ' + w + 'x' + h][g], size = w + 'x' + h;
  const keys = new Set([...Object.keys(a.paints), ...Object.keys(b.paints)]);
  for (const k of keys) {
    const x = a.paints[k] || { n: 0, px: 0 }, y = b.paints[k] || { n: 0, px: 0 };
    if (ANIMATED.test(k)) report.push(`${size} ${g} animated ${k}: paints ${x.n} -> ${y.n}, pixels per frame ${(x.px / a.frames).toFixed(0)} -> ${(y.px / b.frames).toFixed(0)}`);
    else if (y.n > x.n || y.px > x.px * 1.001 + 1) fails.push(`${size} ${g} ${k}: paints ${x.n} -> ${y.n}, pixels ${x.px.toFixed(0)} -> ${y.px.toFixed(0)}`);
  }
  for (const k of new Set([...Object.keys(a.raster), ...Object.keys(b.raster)])) {
    const x = a.raster[k] || 0, y = b.raster[k] || 0;
    if (ANIMATED.test(k)) report.push(`${size} ${g} animated ${k}: raster tiles ${x} -> ${y}`);
    else if (y > x) fails.push(`${size} ${g} ${k}: raster tiles ${x} -> ${y}`);
  }
  const moved = o => Object.entries(o.writes.moving), named = o => moved(o).filter(([k]) => k.endsWith('| named')).reduce((s, [, n]) => s + n, 0), other = o => moved(o).filter(([k]) => !k.endsWith('| named')).reduce((s, [, n]) => s + n, 0);
  report.push(`${size} ${g}: frames ${a.frames}/${b.frames} (moving ${a.moving}/${b.moving}); writes while moving, named pieces ${named(a)} -> ${named(b)}, the rest ${other(a)} -> ${other(b)}`);
  for (const [k, n] of moved(b)) if (!k.endsWith('| named') && n > (a.writes.moving[k] || 0)) fails.push(`${size} ${g} more writes while moving: ${k} ${a.writes.moving[k] || 0} -> ${n}`);
}
writeFileSync(join(O, (E.TRACE_TAG || 'report') + '.txt'), report.join('\n') + '\n\nFAILS\n' + fails.join('\n') + '\n');
console.log(report.join('\n')); console.log(fails.length ? 'FAIL\n' + fails.join('\n') : 'ok: no layer outside the animated pieces grew; no new writes while moving outside them');
