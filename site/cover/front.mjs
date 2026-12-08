// The site preview's front page: it hands straight over to the site, as the domain opens on the journey.
// The staging cover is an artifact of its own. It links into the preview by a plain #name (letters, digits and
// hyphens are all of a preview's address the viewer passes on to the page), and this page turns that name into the
// site address it stands for: a page, a page with its draft marks, or a sketch to try.

// The #name of a page (the journey is the preview itself), and of the same page with its draft marks.
export const pageRoute = (p, review = false) => (p.key === 'journey' ? (review ? 'review' : '') : p.key + (review ? '-review' : ''));

// Every #name the front page knows, with the site address it opens.
export function routes(pages) {
  const at = (p, review) => {
    const dir = p.out.replace(/index\.html$/, ''), hash = p.hash || '';
    return dir + (review ? '?review' : '') + hash;
  };
  const table = {};
  for (const p of pages) {
    table[pageRoute(p)] = at(p, false);
    table[pageRoute(p, true)] = at(p, true);
  }
  const journey = pages.find(p => p.key === 'journey'), cases = pages.find(p => p.key === 'case-studies');
  // The sketches: Let's chat on the journey (with the drop-down menu, which leads to it on a phone), the phone menu
  // on Case studies, and any pair of the two on Case studies.
  for (const k of ['a', 'b']) {
    if (journey) table[`talk-${k}`] = at(journey) + `?talk=${k}&menu=a`;
    if (cases) {
      table[`menu-${k}`] = at(cases) + `?menu=${k}`;
      for (const m of ['a', 'b']) table[`pair-${k}-${m}`] = at(cases) + `?talk=${k}&menu=${m}`;
    }
  }
  return table;
}

// The page itself: Ink, then the site. It waits for its own load (the viewer's part of the page is set up by then),
// leaves no entry of its own in the history (Back never lands here), and shows a way on if nothing has happened
// after two seconds. It first clears the site's mark on the tab (the kit's SEEN), so opening the preview, or opening
// it again in the same tab, plays the journey's loader as a first visit does.
export function renderFront(table) {
  for (const k of Object.keys(table)) if (!/^[a-z0-9-]*$/.test(k)) throw new Error(`front page: #${k} is not a plain name`);
  return `<title>Site Preview</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
:root{color-scheme:dark}
:root[data-theme=light],:root[data-theme=dark]{color-scheme:dark}
html,body{margin:0;min-height:100%;background:#151314}
.late{position:fixed;left:0;right:0;bottom:max(32px,env(safe-area-inset-bottom,0px));margin:0;padding:0 16px;text-align:center;font:300 14px/1.5 system-ui,sans-serif;color:#9A948D;opacity:0;animation:late 0s 2s forwards}
.late a{color:#F7F6F3}
@keyframes late{to{opacity:1}}
</style>
<p class="late">Opening the site. If it does not open, <a href="${table['']}">open it here</a>.</p>
<script>{
try { sessionStorage.removeItem('stg-site'); } catch (_) {}
const to = ${JSON.stringify(table)};
const go = () => { const k = location.hash.slice(1); location.replace(Object.prototype.hasOwnProperty.call(to, k) ? to[k] : to['']); };
if (document.readyState === 'complete') setTimeout(go); else addEventListener('load', () => setTimeout(go), { once: true });
}</script>
`;
}
