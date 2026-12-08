// Resting text line boxes, in hero CSS pixels. Called only at layout/boot measurement, never while drawing.
// Shared verbatim with the inline loader; its worker receives these rectangles from the main thread.
export function readStarLabels(hero, box) {
  const doc = hero.ownerDocument;
  if (!doc?.createRange) return [];
  const rects = [], range = doc.createRange();
  for (const el of hero.querySelectorAll('[data-nav] a, [data-cue], [data-pause]')) {
    const transform = el.style.transform;
    // The entrance translates these elements. Homes protect their settled line boxes.
    el.style.transform = '';
    try {
      const walker = doc.createTreeWalker(el, 4);
      while (walker.nextNode()) {
        const text = walker.currentNode;
        if (!text.data.trim()) continue;
        range.selectNodeContents(text);
        for (const r of range.getClientRects()) if (r.width && r.height) {
          rects.push({ left: r.left - box.left, top: r.top - box.top, right: r.right - box.left, bottom: r.bottom - box.top });
        }
      }
    } finally { el.style.transform = transform; }
  }
  return rects;
}
// JURY: the box the loader's mark keeps clear of now that the name and the intro show over the loader (staging's launch spec D,
// the jury's fix 3): their text lines, in hero CSS pixels, 24 px round. On the wide layout the say block later rises by up to
// about 41 px (page-layout.mjs, --say-rise), so the box is read where the block sits unrisen and reaches 48 px higher.
// Shared verbatim with the inline loader, like readStarLabels.
export function readMarkAvoid(hero, box) {
  const doc = hero.ownerDocument;
  if (!doc?.createRange) return null;
  const range = doc.createRange(), rects = [], rise = parseFloat(hero.style.getPropertyValue('--say-rise')) || 0;
  for (const el of hero.querySelectorAll('[data-name], [data-lede]')) {
    const walker = doc.createTreeWalker(el, 4);
    while (walker.nextNode()) {
      if (!walker.currentNode.data.trim()) continue;
      range.selectNodeContents(walker.currentNode);
      for (const r of range.getClientRects()) if (r.width && r.height) rects.push(r);
    }
  }
  if (!rects.length) return null;
  const pad = 24, up = box.width >= 720 ? 48 : 0;
  return { left: Math.min(...rects.map(r => r.left)) - box.left - pad, top: Math.min(...rects.map(r => r.top)) + rise - box.top - pad - up,
    right: Math.max(...rects.map(r => r.right)) - box.left + pad, bottom: Math.max(...rects.map(r => r.bottom)) + rise - box.top + pad };
}
