(()=>{
'use strict';const W=WK;
document.body.classList.toggle('review',!!window.WK_REVIEW||new URLSearchParams(location.search).has('review'));
async function start(){const root=document.getElementById('wk-winds');root.setAttribute('aria-label',W.word('section'));const images=W._beginImages(root,true);try{await W._concepts.winds.mount(root);}catch(e){W._failed('winds',e);throw e;}await W._imagesMounted(images);W._ready();}
document.fonts.load('16px Outfit').catch(()=>[]).then(()=>document.fonts.ready).then(start);
})();
