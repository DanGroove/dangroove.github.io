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
const canOpen = id => { const c=caseById(id); return !!c && c.open !== false; };
const hdr = () => `<header class="hdr"><span class="hdr-mark" role="img" aria-label="${esc(UI.mark)}">${MARK}</span><nav class="hdr-links label" aria-label="${esc(UI.siteMenu)}"><span class="w">${esc(UI.journey)}</span><span aria-current="page">${esc(UI.caseStudies)}</span><span class="w">${esc(UI.work)}</span><span class="w">${esc(UI.contact)}</span><span class="m">${esc(UI.menu)}</span></nav></header>`;
const appTile = a => `<span class="app app-${esc(a)}" aria-hidden="true">${DATA.apps[a] == null ? ICON[a] || '' : esc(DATA.apps[a])}</span>`;
const craftList = (on, cls = '') => `<ul class="crafts ${cls}" aria-label="${esc(UI.crafts)}">${CRAFTS.map((c, i) => `<li class="${on[i] ? 'on' : ''}">${esc(c)}${on[i] ? '' : `<span class="sr">${esc(UI.notUsed)}</span>`}</li>`).join('')}</ul>`;
const chip = c => { const k = CLIENTS[c.client]; return !k ? '' : `<span class="chip" style="--chip:${k.chip};--chtx:${k.tx}">${esc(k.name)}</span>`; };
const d = s => `<span class="d">${esc(s)}</span>`;
const title = c => c.draft ? d(c.title) : esc(c.title);
const src = k => PICTURES[k]?.src || '';
const ratio = (k, fallback = 1.6) => PICTURES[k] ? PICTURES[k].width / PICTURES[k].height : fallback;
const toCome = (ar = 1.6) => `<span class="tocome" style="--ar:${ar}"><span>${esc(UI.piece)}</span></span>`;
let DEFER_MEDIA = false;
function img(k, alt = '', cls = '', more = '') {
 const p = PICTURES[k]; if (!p) return toCome();
 return `<img${cls ? ` class="${cls}"` : ''} style="--ar:${p.width/p.height}" ${DEFER_MEDIA ? 'data-src' : 'src'}="${p.src}" width="${p.width}" height="${p.height}" alt="${esc(alt)}" draggable="false" decoding="async" data-im${more}>`;
}

// Every visible piece waits for decoded pixels. Sources are activated by the case loader.
const imageJobs = new WeakMap(), intentImages = new Map();
function imageReady(im) {
  if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; }
  const url = im.getAttribute('src') || '', old = imageJobs.get(im);
  if (old && old.url === url) return old.promise;
  const promise = (im.getAttribute('src') && im.complete ? Promise.resolve() : new Promise(resolve => { im.addEventListener('load', resolve, {once:true}); im.addEventListener('error', resolve, {once:true}); }))
    .then(() => im.decode().catch(() => {})).then(() => { if (im.naturalWidth) { im.dataset.decoded = '1'; im.classList.add('in'); } });
  imageJobs.set(im, {url, promise}); return promise;
}
function preloadFinal(c) {
  if (!c || c.open === false) return;
  c.final.items.forEach(it => { const url = src(it.img); if (!url || intentImages.has(url)) return; const im = new Image(); im.fetchPriority = 'high'; im.decoding = 'async'; im.src = url; intentImages.set(url, imageReady(im)); });
}
const loadPiece = w => w ? w.load ? w.load() : Promise.all($$('img', w).map(imageReady)) : Promise.resolve();

const pillTail = value => { const words=String(raw(value)).split(' '), last=words.pop(); return `${esc(words.join(' '))} <span class="pill-tail">${esc(last)} ${ARR}</span>`; };
const captionWords = value => { const words=String(raw(value)).split(' '); if(words.length>1 && words[words.length-1].replace(/[^a-z]/gi,'').length<=4){const tail=words.splice(-2).join(' ');return `${esc(words.join(' '))} <span class="no-widow">${esc(tail)}</span>`;}return esc(value); };

const phoneCaption = value => {
  const words=String(raw(value)).split(' ');if(words.length>1){words[0]=words[0].replace(/([\u2013-])/g,'\u2060$1\u2060')+'\u00a0'+words[1];words.splice(1,1);}
  for(let i=1;i<words.length;i++)if(words[i].replace(/[^a-z]/gi,'').length===1){words[i-1]+='\u00a0'+words[i];words.splice(i--,1);}
  return esc(words.join(' '));
};
