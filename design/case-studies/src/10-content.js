const {UI, ROW, CASES, CLIENTS, CRAFTS} = {UI: DATA.ui, ...DATA};
const raw = v => v && typeof v === 'object' ? v.text || '' : v || '';
const esc = v => String(raw(v)).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const copy = v => v && v.draft ? `<span class="d">${esc(v)}</span>` : esc(v);
const nick = c => raw(c.short) || raw(c.title);
const counts = new Map();
const requested = new URLSearchParams(location.search).get('row');
const selected = (requested ? requested.split(',') : ROW).filter(id => CASES.some(c => c.id === id));
const rowCases = (selected.length ? selected : ROW).map(id => {
  const count = (counts.get(id) || 0) + 1; counts.set(id, count);
  return {...CASES.find(c => c.id === id), id: id + (count > 1 ? '-' + count : ''), sourceId: id};
});
const caseById = id => rowCases.find(c => c.id === id) || CASES.find(c => c.id === id);
const canOpen = id => { const c=caseById(id); return !!c && c.opens !== false; };
const hdr = () => `<header class="hdr"><span class="hdr-mark" role="img" aria-label="${esc(UI.mark)}">${MARK}</span><nav class="hdr-links label" aria-label="${esc(UI.siteMenu)}"><span class="w">${esc(UI.journey)}</span><span aria-current="page">${esc(UI.caseStudies)}</span><span class="w">${esc(UI.work)}</span><span class="w">${esc(UI.contact)}</span><span class="m">${esc(UI.menu)}</span></nav></header>`;
const appTile = a => `<span class="app app-${esc(a)}" aria-hidden="true">${DATA.apps[a] == null ? ICON[a] || '' : esc(DATA.apps[a])}</span>`;
const craftList = (on, cls = '') => `<ul class="crafts ${cls}" aria-label="${esc(UI.crafts)}">${CRAFTS.map((c, i) => `<li class="${on[i] ? 'on' : ''}">${esc(c)}${on[i] ? '' : `<span class="sr">${esc(UI.notUsed)}</span>`}</li>`).join('')}</ul>`;
const chip = c => { const k = CLIENTS[c.client]; return !k ? '' : `<span class="chip" style="--chip:${k.chip};--chtx:${k.tx}">${esc(k.name)}</span>`; };
const ratio = (key, fallback = 1.6) => PICTURES[key] && PICTURES[key].width / PICTURES[key].height || fallback;
const toCome = (ar = 1.6) => `<span class="tocome" style="--ar:${ar}"><span>${esc(UI.piece)}</span></span>`;
function img(key, alt = '', cls = '', fallback = 1.6) {
  const p = PICTURES[key];
  if (!p) return toCome(fallback).replace('class="tocome"', `class="tocome ${cls}"`);
  if (p.svg) return `<span class="vector ${cls}" style="--ar:${ratio(key)}" role="img" aria-label="${esc(alt)}">${p.svg.replace(/\s(?:role|aria-label)="[^"]*"/g, '')}</span>`;
  return `<img class="${cls}" style="--ar:${ratio(key)}" src="${p.src}" width="${p.width}" height="${p.height}" alt="${esc(alt)}" draggable="false" decoding="async">`;
}
