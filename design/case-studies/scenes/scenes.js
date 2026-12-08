/* Classic scene module. Pictures and optional clips/page come from the case record. */
(function (global) {
  "use strict";
  function attr(value) { return String(value).replace(/[&<>"']/g, function (c) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
  global.scene = function (kind, pics, options) {
    options = options || {};
    var counts = {flyer:3,phone:3,laptop:1,tv:1,monitor:1,report:2,cards:2};
    if (!counts[kind] || !Array.isArray(pics) || pics.length !== counts[kind]) throw new TypeError("Invalid scene pictures: " + kind);
    var images = pics.map(function (p, i) {
      var size = p.width && p.height ? ' width="'+p.width+'" height="'+p.height+'"' : '';
      return '<img '+(options.defer?'data-src':'src')+'="'+attr(p.src)+'" alt="'+attr(p.alt)+'"'+size+(p.dataIm?' data-im':'')+(i===0?' data-scene-cover':'')+' decoding="async" draggable="false">';
    });
    function media(i) {
      var clip = (options.clips || []).find(function (c) { return c.at === i; });
      var page = kind === 'monitor' && options.page ? ' data-sc-page="'+attr(JSON.stringify(options.page))+'"' : '';
      var moving = !clip ? '' : clip.lottie ? '<div class="sc-lottie" style="aspect-ratio:'+clip.lottie.stage[0]+' / '+clip.lottie.stage[1]+'" data-sc-lottie="'+attr(JSON.stringify({cards:clip.lottie.cards,stage:clip.lottie.stage}))+'" aria-hidden="true"></div>' : '<video data-sc-clip data-src="'+attr(clip.src)+'" '+(options.defer?'data-poster':'poster')+'="'+attr(pics[i].src)+'" muted playsinline loop preload="none" aria-hidden="true" tabindex="-1"></video>';
      return '<div class="sc-media"'+page+'>'+images[i]+moving+'</div>';
    }
    function phone(i, post) {
      var inside = post ? '<div class="sc-post"><div class="sc-post-head" aria-hidden="true"><i></i><b></b><b></b></div><div class="sc-post-image">'+media(i)+'</div><div class="sc-post-marks" aria-hidden="true"><i></i><i></i><i></i></div></div>' : media(i);
      return '<div class="sc-frame sc-phone'+(post?' sc-post-phone':'')+'"><div class="sc-screen">'+inside+'</div><span class="sc-phone-camera" aria-hidden="true"></span><span class="sc-phone-home" aria-hidden="true"></span></div>';
    }
    var markup;
    if (kind === 'flyer') markup = '<div class="sc-object sc-flyer"><div class="sc-paper-pair sc-flyer-pair"><div class="sc-sheet sc-flyer-spread">'+images[1]+'</div><div class="sc-sheet sc-flyer-cover" data-scene-face>'+images[0]+'</div></div>'+phone(2,true)+'</div>';
    if (kind === 'phone') markup = '<div class="sc-object sc-phones">'+phone(0)+phone(1)+phone(2)+'</div>';
    if (kind === 'laptop') markup = '<div class="sc-object sc-laptop"><div class="sc-frame sc-laptop-display"><div class="sc-screen">'+media(0)+'</div><span class="sc-laptop-camera" aria-hidden="true"></span></div><div class="sc-laptop-base" aria-hidden="true"></div></div>';
    if (kind === 'tv') markup = '<div class="sc-object sc-tv"><div class="sc-frame sc-tv-display"><div class="sc-screen">'+media(0)+'</div></div><div class="sc-tv-neck" aria-hidden="true"></div><div class="sc-frame sc-tv-foot" aria-hidden="true"></div></div>';
    if (kind === 'monitor') markup = '<div class="sc-object sc-monitor"><div class="sc-frame sc-monitor-display"><div class="sc-screen">'+media(0)+'</div></div><div class="sc-monitor-neck" aria-hidden="true"></div><div class="sc-frame sc-monitor-foot" aria-hidden="true"></div></div>';
    if (kind === 'report') markup = '<div class="sc-object sc-report"><div class="sc-paper-pair sc-report-pair"><div class="sc-sheet sc-report-open">'+images[1]+'</div><div class="sc-sheet sc-report-book" data-scene-face>'+images[0]+'</div></div></div>';
    if (kind === 'cards') markup = '<div class="sc-object sc-cards"><div class="sc-sheet sc-card sc-card-back">'+images[1]+'</div><div class="sc-sheet sc-card sc-card-front" data-scene-face>'+images[0]+'</div></div>';
    return '<div class="sc-scene sc-scene--'+kind+'" data-scene="'+kind+'"><span class="sc-contact" aria-hidden="true"></span>'+markup+'</div>';
  };

  global.bindScene = function (root, options) {
    options = options || {};
    var target = options.target || root.parentElement, active = false, generation = 0, pageImage = null;
    var fine = matchMedia('(hover: hover) and (pointer: fine)'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
    // The closed copy is one half of its spread; its cropped cover remains a separate image.
    var pair=root.querySelector('.sc-paper-pair');
    if(pair){
      var spread=pair.firstElementChild,face=pair.querySelector('[data-scene-face]'),phone=root.querySelector('.sc-post-phone');
      var fitPaper=function(){
        var w=parseFloat(getComputedStyle(face).width),h=parseFloat(getComputedStyle(spread).height),angle=(phone?3:2)*Math.PI/180;
        if(!h)return;
        var edge=phone?0:parseFloat(getComputedStyle(root).width)*.007;
        face.style.bottom=(Math.sin(angle)*w/2+(Math.cos(angle)-1)*h/2+edge-parseFloat(getComputedStyle(pair).bottom))+'px';
        if(phone)phone.style.transform='scale('+(.54*h/parseFloat(getComputedStyle(phone).height))+')';
      };
      spread.querySelector('img').addEventListener('load',fitPaper);fitPaper();
      // Watched from the next frame on: started with the page, Safari delivers this box's first size on its own and then
      // skips the first sizes of the shallower boxes the case's pieces watch, warning of a ResizeObserver loop.
      requestAnimationFrame(function(){new ResizeObserver(fitPaper).observe(pair);});
    }
    var clips = Array.from(root.querySelectorAll('[data-sc-clip]'));
    clips.forEach(function (v) { v.muted = true; v.defaultMuted = true; });
    function startClip(v, turn) {
      clearTimeout(v.scReset);v.pause();try { v.currentTime = 0; } catch (_) {}
      if (!v.hasAttribute('src')) v.src = v.dataset.src;
      function ready() { if(active && generation === turn) v.classList.add('sc-ready'); }
      var playing = v.play();
      if (playing) playing.then(function () { if(!active || generation !== turn){v.pause();return;} if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(ready);else if(v.readyState>=2)ready();else v.addEventListener('loadeddata',ready,{once:true}); }).catch(function () {});
    }
    // Lottie cards (the page's lottieSeq) play in turn on a loop, with a hold on the finished cards, while the scene is active.
    var lots = Array.from(root.querySelectorAll('[data-sc-lottie]')).map(function (el) { return {el:el, spec:JSON.parse(el.dataset.scLottie), seq:null, raf:0}; });
    function startLottie(L, turn) {
      if (typeof lottieSeq !== 'function') return;
      if (!L.seq) L.seq = lottieSeq(L.el, L.spec.cards, L.spec.stage);
      L.seq.load().then(function () {
        if (!active || generation !== turn) return;
        var t0 = performance.now(), hold = 1.6;
        L.seq.seek(0); L.el.classList.add('sc-ready');
        var step = function (now) {
          if (!active || generation !== turn) return;
          var t = (now - t0) / 1000; if (t >= L.seq.total + hold) { t0 = now; t = 0; }
          L.seq.seek(Math.min(t, L.seq.total)); L.raf = requestAnimationFrame(step);
        };
        L.raf = requestAnimationFrame(step);
      }, function () {});
    }
    function restLottie(L) { cancelAnimationFrame(L.raf); L.el.classList.remove('sc-ready'); }
    function rollPage() {
      var holder = root.querySelector('[data-sc-page]');if (!holder) return;
      if (!pageImage) {
        var data = JSON.parse(holder.dataset.scPage);pageImage = new Image();pageImage.className='sc-page-image';pageImage.alt='';pageImage.draggable=false;pageImage.setAttribute('data-im','');
        if(data.width){pageImage.width=data.width;pageImage.height=data.height;}
        pageImage.onload=function(){pageImage.classList.add('in');pageImage.style.opacity='1';pageImage.style.transition='none';pageImage.style.transform='translateY(0px)';void pageImage.offsetWidth;requestAnimationFrame(function(){if(active)rollPage();});};holder.append(pageImage);pageImage.src=data.src;return;
      }
      if (!pageImage.complete || !pageImage.naturalWidth) return;
      var box = getComputedStyle(holder), distance = Math.max(0,parseFloat(box.width)/pageImage.naturalWidth*pageImage.naturalHeight-parseFloat(box.height));
      pageImage.style.transition='transform 4s var(--ease), opacity .2s';pageImage.style.transform='translateY(-'+distance+'px)';
    }
    function start() {
      if(active || !fine.matches || reduce.matches || options.canStart && !options.canStart()) return;
      active=true;generation++;root.classList.add('sc-active');clips.forEach(function(v){startClip(v,generation);});lots.forEach(function(L){startLottie(L,generation);});rollPage();
    }
    function rest(immediate) {
      active=false;generation++;if(immediate)root.classList.add('sc-rest');root.classList.remove('sc-active');
      clips.forEach(function(v){clearTimeout(v.scReset);v.classList.remove('sc-ready');v.pause();var reset=function(){try{v.currentTime=0;}catch(_){}};if(immediate)reset();else v.scReset=setTimeout(reset,200);});
      lots.forEach(restLottie);
      if(pageImage){pageImage.style.transition=immediate?'none':'transform .6s var(--ease), opacity .2s';pageImage.style.transform='translateY(0px)';}
      if(immediate){void root.offsetWidth;root.classList.remove('sc-rest');}
    }
    target.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'&&(e.movementX||e.movementY))start();});
    target.addEventListener('pointerleave',function(){rest(false);});
    fine.addEventListener('change',function(){rest(true);});reduce.addEventListener('change',function(){rest(true);});
    return {rest:rest,measure:pair?fitPaper:null,get active(){return active;}};
  };
}(window));
