const app = $('#app'), root = $('#case-studies'), dig = makeDig();
app.classList.toggle('nodraft', !PACKED_REVIEW && !new URLSearchParams(location.search).has('review'));
dig.init(root);
function goTo(id = '') {
  const hash = id ? '#' + id : '';
  if (location.hash !== hash) location.hash = hash;
  else route();
}
function route() {
  const id = decodeURIComponent(location.hash.slice(1));
  dig.show(caseById(id) ? id : '');
}
document.addEventListener('keydown', e => { if(!e.target.closest('input, textarea, select')) dig.key(e); });
let resizeFrame = 0;
addEventListener('resize', () => { cancelAnimationFrame(resizeFrame); resizeFrame = requestAnimationFrame(() => dig.resize()); });
addEventListener('hashchange', route);
(document.fonts?.ready || Promise.resolve()).then(() => { route(); dig.resize(); });
