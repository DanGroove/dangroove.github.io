const app = $('#app'), root = $('#case-studies'), dig = makeDig();
app.classList.toggle('nodraft', !PACKED_REVIEW && !new URLSearchParams(location.search).has('review'));
dig.init(root);
let shownId = null, pendingEntry = null;
function goTo(id = '') {
  if(id&&!canOpen(id))return;
  if(!id&&shownId){
    const entry=history.state?.caseStudies;
    if(entry?.fromRow){history.go(-Math.max(1,entry.depth));return;}
    const url=new URL(location.href);url.hash='';history.replaceState({...history.state,caseStudies:{id:'',fromRow:false,depth:0}},'',url.href);route();return;
  }
  const hash=id?'#'+id:'';
  if(location.hash!==hash){const previous=history.state?.caseStudies;pendingEntry={id,fromRow:shownId===''||!!previous?.fromRow,depth:shownId===''?1:previous?.fromRow?(previous.depth||0)+1:0};location.hash=hash;}else route();
}
function route() {
  let id='';try{id=decodeURIComponent(location.hash.slice(1));}catch(_){}
  if(id&&!canOpen(id)){const url=new URL(location.href);url.hash='';history.replaceState(history.state,'',url.href);id='';}
  const saved=history.state?.caseStudies,entry=pendingEntry||(saved?.id===id?saved:{id,fromRow:false,depth:0});pendingEntry=null;
  history.replaceState({...history.state,caseStudies:entry},'',location.href);shownId=id;dig.show(id);
}
document.addEventListener('keydown', e => { if(!e.defaultPrevented&&!e.target.closest('input, textarea, select')) dig.key(e); });
let resizeFrame = 0;
addEventListener('resize', () => { cancelAnimationFrame(resizeFrame); resizeFrame = requestAnimationFrame(() => dig.resize()); });
addEventListener('hashchange', route);
(document.fonts?.ready || Promise.resolve()).then(() => { route(); dig.resize(); });
