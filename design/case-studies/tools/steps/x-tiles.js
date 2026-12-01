// measure the clip tiles of LennieTV's second layer
await wait(900); await steps(2);
const m = await p.evaluate(() => [...document.querySelectorAll('.a-row[data-stage="show"] .w-clip')].map(f => { const q = s => { const e = f.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10]; }; const scr = f.querySelector('.w-clip-scr'); return { fig: q(':scope'), frame: q('.w-clip-frame'), scr: q('.w-clip-scr'), video: q('video'), img: q('img'), big: q('.w-clip-big'), cap: q('figcaption'), cols: getComputedStyle(scr).gridTemplateColumns, rows: getComputedStyle(scr).gridTemplateRows }; }));
m.forEach(x => log(J(x)));
log(J(await box('.a-row[data-stage="show"] .w-clips')), J(await box('.a-row[data-stage="show"] .fit')), J(await box('.a-row[data-stage="show"] .w-clips-note')));
