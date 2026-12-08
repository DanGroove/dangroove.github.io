// 2026-12-07, NOTES-1207 S2: compare round 2 gaps, body-only scrolling and pinned controls; normal cards use v37w1.
// 2026-12-07, SIDEWAYS-1206: real presses and scroll inputs on the frozen joined page and the build.
// The seeded clock selects content frames, as in crit37-test; it never measures elapsed performance.
// 2026-12-08, NOTES-1208E: the map's sliced build now waits for the hero (3f4a901). Under this frozen clock only its 15 s
// fallback releases it, and a wait polled on requestAnimationFrame never checks again, so the boot waits poll every 100 ms.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { STEPS, CAMERA } from '../data.mjs';
const S = '/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad';
const O = join(S, 'codex/notes1207'), label = process.argv[2] || 'build';
const root = resolve(process.argv[3] || (label === 'before' ? join(S, 'crit37/v37s1') : 'dist'));
const require = createRequire(join(S, 'crit37/r1/integrity/s/lib.cjs'));
const { chromium } = require('playwright');
const clock = `(()=>{const real=requestAnimationFrame.bind(window);let now=0,id=0;const q=new Map();window.requestAnimationFrame=f=>(q.set(++id,f),id);window.cancelAnimationFrame=i=>q.delete(i);Object.defineProperty(performance,'now',{value:()=>now});let seed=7127;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);window.__vc={async advance(ms){const end=now+ms;while(now<end-.0001){now=Math.min(end,now+50);const a=[...q.values()];q.clear();for(const f of a)f(now);await Promise.resolve();}},present:()=>new Promise(r=>real(()=>real(r)))};})();`;
const ids = ['laurier', 'hmc1', 'mohawk', 'hmc2', 'interkom', 'lennard'];
const rows = [], normal = [], failures = [], errors = [];
mkdirSync(join(O, 'pics'), { recursive: true });
const check = (yes, message) => { if (!yes) failures.push(message); };
const baseline = label === 'before' ? null : JSON.parse(readFileSync(join(O, 'before.json'), 'utf8'));
const sizes = [[915,412,false],[844,390,false],[915,356,false],[844,331,false],[740,360,false],[667,340,false],[844,390,true],[844,331,true],[1440,900,true],[390,844,true]];
// A failed case can be rerun alone without repeating successful window checks.
const selected = process.env.SIDEWAYS_CASES?.split(',');
const selectedRows = process.env.SIDEWAYS_ROWS?.split(',');
for (const [w,h,shown] of sizes) {
  const key = `${w}x${h}-${shown ? 'shown' : 'launch'}`, short = w > 640 && h <= 440;
  if (selected && !selected.includes(key)) continue;
  const browser = await chromium.launch({ timeout:60000, args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage'] });
  try {
    const ctx = await browser.newContext({ viewport:{width:w,height:h}, deviceScaleFactor:1, hasTouch:short || w<641, isMobile:short || w<641, reducedMotion:'no-preference' });
    await ctx.route(/^https?:/, r => r.abort());
    await ctx.addInitScript(clock);
    const p = await ctx.newPage();
    p.on('pageerror', e => errors.push(key+' '+e.message));
    await p.route('file://**', async r => {
      if (!new URL(r.request().url()).pathname.endsWith('.html')) return r.continue();
      let src = readFileSync(new URL(r.request().url()), 'utf8');
      if (!shown) src = src.replace('</head>', '<style>.jm-review{display:none!important}</style></head>');
      const at = src.indexOf('// ---- main.mjs ----'), end = src.indexOf('</script>', at);
      src = src.slice(0,end)+'\nglobalThis.__sideways={VIEW,cardsList,JOURNEY};\n'+src.slice(end);
      await r.fulfill({body:src,contentType:'text/html'});
    });
    await p.goto('file://'+join(!short&&label==='before'?join(S,'crit37/v37w1'):root,'journey-joined.html'));
    await p.waitForFunction(()=>window.__jm && window.__sideways, null, {timeout:60000, polling:100});
    const adv = ms => p.evaluate(ms=>__vc.advance(ms),ms);
    const present = () => p.evaluate(()=>__vc.present());
    await p.evaluate(()=>document.fonts.ready);
    await adv(6000);
    // Joined boot must finish before a real press; late font/image layout is allowed to settle first.
    for (let n=0;n<240 && !(await p.evaluate(()=>!!window.__heroJoin?.stars?.count));n++) { await p.waitForTimeout(25); await adv(100); }
    await p.evaluate(()=>__jm.go('map',{instant:true})); await adv(3000); await present();
    const cdp = await ctx.newCDPSession(p);
    const press = async () => {
      const [x,y] = await p.locator('.go-next').evaluate(e=>{const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2];});
      await present();
      if (short || w<641) {
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
        await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      } else await p.mouse.click(x,y);
      await present(); await adv(100);
      for (let n=0;n<200 && await p.evaluate(()=>__jm.moving);n++) await adv(100);
      check(!(await p.evaluate(()=>__jm.moving)),key+' move did not finish');
      await adv(3000);
      await p.evaluate(()=>{for(const a of document.getAnimations())if(Number.isFinite(a.effect?.getComputedTiming().endTime))a.finish();});
      await present();
    };
    for (const id of ids) {
      await press();
      if(selectedRows&&!selectedRows.includes(key+':'+id)&&!selectedRows.includes(key+':*'))continue;
      // At desktop Lennard, finish the depth look at a fixed content frame before the strict pixel read.
      // 2026-12-07, round 2: a fixed off-card pointer and settled depth frame make strict normal-card pixels reproducible after the new entrance.
      if(!short&&w===1440&&['laurier','mohawk','lennard'].includes(id)){await p.mouse.move(0,0);await adv(10000);}
      // Native image decoding runs independently of the selected content clock.
      await p.waitForFunction(id=>{const im=document.querySelector('#stop-'+id+' .c-piece img');return !im||im.complete&&im.naturalWidth>0;},id,{timeout:30000});
      const row = await p.evaluate(({id,key})=>{
        const el=document.querySelector('#stop-'+id), c=__sideways.cardsList().find(c=>c.el===el);
        const b=e=>{if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height,bottom:r.bottom,right:r.right};};
        const card=b(c.card), panel=el.querySelector('.c-panel'), take=b(el.querySelector('.c-take')), button=b(el.querySelector('.c-btn')), crafts=b(el.querySelector('.c-crafts')), go=b(document.querySelector('.go'));
        // Compare both natural layouts before restoring the cap; the button moves only for a real saving.
        const body=el.querySelector('.c-body'), classes=el.className, limit=panel.style.maxHeight, bodyLimit=body.style.maxHeight;
        const scroll=el.classList.contains('c-scroll')&&getComputedStyle(body).overflowY==='auto'?body:panel;
        panel.style.maxHeight=''; body.style.maxHeight=''; el.classList.remove('c-scroll','c-up'); const originalH=c.inn.scrollHeight;
        el.classList.add('c-up'); const raisedH=c.inn.scrollHeight;
        el.className=classes; panel.style.maxHeight=limit; body.style.maxHeight=bodyLimit;
        return {key,id,originalH,raisedH,buttonHit:{width:el.querySelector('.c-btn').offsetWidth,height:el.querySelector('.c-btn').offsetHeight},raised:el.classList.contains('c-up'),capped:el.classList.contains('c-scroll'),open:el.dataset.state==='open'&&!c.face.inert,gap:go.y-card.bottom,card,go,button,take,crafts,moved:Math.abs(button.x-take.x)<1&&button.y>=take.bottom-1&&button.bottom<=crafts.y+1,scrolls:/auto|scroll/.test(getComputedStyle(scroll).overflowY)&&scroll.scrollHeight>scroll.clientHeight+1,panel:b(panel),scrollBox:b(scroll),scrollSelector:scroll===body?'.c-body':'.c-panel',range:scroll.scrollHeight-scroll.clientHeight,header:b(el.querySelector('.c-top')),title:b(el.querySelector('.c-h')),shadowH:c.shadowBox.style.height,H:c.H,mask:getComputedStyle(scroll).maskImage,panelMask:getComputedStyle(panel).maskImage,image:{box:b(el.querySelector('.c-piece img')),src:el.querySelector('.c-piece img')?.getAttribute('src'),focus:el.querySelector('.c-piece img')?.style.objectPosition,loaded:!el.querySelector('.c-piece img')||el.querySelector('.c-piece img').complete&&el.querySelector('.c-piece img').naturalWidth>0},P:__jm.P};
      },{id,key});
      check(row.open,key+' '+id+' real Next did not open card');
      // The desktop depth transform projects a 44 px button below 44 screen px; test its actual layout hit area.
      check(row.buttonHit.height>=44&&row.buttonHit.width>=44,key+' '+id+' button hit area');
      check(row.image.loaded,key+' '+id+' picture not loaded');
      if (short) {
        // Reserve room above the same step control rather than moving its hit box.
        if(baseline){const old=baseline.rows.find(r=>r.key===key&&r.id===id);check(old&&JSON.stringify(row.go)===JSON.stringify(old.go),key+' '+id+' step control changed');}
        check(row.raised===(!row.capped&&row.raisedH<row.originalH),key+' '+id+' move only when shorter');
        if(row.raised)check(row.moved,key+' '+id+' button below take and above crafts');
        check(!row.capped||row.scrolls,key+' '+id+' capped panel must accept scroll inputs');
        check(row.gap>=(row.scrolls?12:4),key+' '+id+' gap '+row.gap);
        check(row.card.height===row.H&&parseFloat(row.shadowH)===row.H,key+' '+id+' capped depth boxes');
        if (row.scrolls) {
          // One native swipe traverses the panel; selected animation frames do not synthesize scrolling.
          const x=row.scrollBox.x+25, y=row.scrollBox.bottom-8, end=Math.max(1,y-row.range-20);
          // 2026-12-07, round 2: test the pinned row at both scroll ends with a real intercepted button press.
          const bottom = async stage => {
            const state=await p.locator('#stop-'+id).evaluate(el=>{
              const panel=el.querySelector('.c-panel'), foot=el.querySelector('.c-foot'), btn=el.querySelector('.c-btn'), crafts=el.querySelector('.c-crafts');
              const b=e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
              const panelBox=b(panel), f=b(foot), button=b(btn), craft=b(crafts), x=button.x+button.width/2,y=button.y+button.height/2;
              return {panel:panelBox,foot:f,button,craft,inside:[f,button,craft].every(r=>r.width>0&&r.y>=panelBox.y-.01&&r.bottom<=panelBox.bottom+.01&&r.x>=panelBox.x-.01&&r.right<=panelBox.right+.01),unfaded:[foot,panel,btn,crafts].every(e=>getComputedStyle(e).maskImage==='none'&&getComputedStyle(e).opacity==='1'),hit:document.elementFromPoint(x,y)?.closest('.c-btn')===btn,x,y};
            });
            await p.evaluate(()=>{window.__buttonPress=null;document.addEventListener('click',e=>{window.__buttonPress=!!e.target.closest('.c-btn');e.preventDefault();e.stopImmediatePropagation();},{capture:true,once:true});});
            await p.mouse.click(state.x,state.y); await present();
            state.pressed=await p.evaluate(()=>window.__buttonPress);
            row[stage]=state;
            check(state.inside&&state.unfaded&&state.hit&&state.pressed,key+' '+id+' '+stage+' bottom row visible, unfaded, button receives press');
          };
          await bottom('bottomStart');
          check(!row.raised&&row.scrollSelector==='.c-body'&&row.panelMask==='none',key+' '+id+' only body scrolls, button stays down, panel solid');
          await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});
          for (let n=1;n<=10;n++) {
            await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y+(end-y)*n/10,id:1}]}); await present();
          }
          await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}); await present(); await adv(500);
          const read = () => p.locator('#stop-'+id+' '+row.scrollSelector).evaluate(e=>({top:e.scrollTop,end:e.scrollHeight-e.clientHeight,P:__jm.P,mask:getComputedStyle(e).maskImage,header:e.closest('.c-in').querySelector('.c-top').getBoundingClientRect().y,title:e.closest('.c-in').querySelector('.c-h').getBoundingClientRect().y}));
          row.swipe=await read();
          check(Math.abs(row.swipe.top-row.swipe.end)<=1&&row.swipe.P===row.P,key+' '+id+' swipe reaches end without stepping');
          check(row.swipe.header===row.header.y&&row.swipe.title===row.title.y,key+' '+id+' fixed name and title');
          check(row.mask!=='none'&&row.swipe.mask!=='none',key+' '+id+' top fade remains at end');
          await bottom('bottomEnd');
          if(w===844&&h===331)await p.screenshot({path:join(O,'pics',label+'-'+key+'-'+id+'-end.png')});
          if(w===844&&h===390) {
            await p.locator('#stop-'+id+' '+row.scrollSelector).evaluate(e=>e.scrollTop=0); await present();
            await p.mouse.move(x,y); await p.mouse.wheel(0,row.range+40); await present(); await adv(500);
            row.wheel=await read();
            check(Math.abs(row.wheel.top-row.wheel.end)<=1&&row.wheel.P===row.P,key+' '+id+' wheel reaches end without stepping');
          }
          
          await p.locator('#stop-'+id+' '+row.scrollSelector).evaluate(e=>e.scrollTop=0); await present();
        }
        if(w===844&&h===331&&(row.scrolls||['mohawk','interkom'].includes(id)))await p.screenshot({path:join(O,'pics',label+'-'+key+'-'+id+'-start.png')});
        rows.push(row);
      } else {
        // Capture each painted card at a fixed rest to compare its unchanged surface pixel for pixel.
        const path=join(O,'pics',label+'-'+key+'-'+id+'.png');
        await p.locator('#stop-'+id+' .c-card').screenshot({path,animations:'disabled'});
        row.picture=path;
        if (baseline) {
          const old=baseline.normal.find(r=>r.key===key&&r.id===id);
          // 2026-12-08, NOTES-1208 part 2 (Dan: the phone step buttons as on desktop): on a phone the band under the timeline grew
          // from the old 52 px bar to STEPS.nav.bar, so every phone card sits exactly that much higher; its size and picture are unchanged.
          const lift = w <= CAMERA.phoneMax ? STEPS.nav.bar - 52 : 0;
          row.boxMatch=['x','y','width','height'].every(k=>Math.abs(row.card[k]+(k==='y'?lift:0)-old.card[k])<.01);
          row.pictureMatch=readFileSync(path).equals(readFileSync(old.picture));
          check(row.boxMatch,key+' '+id+' box changed'); check(row.pictureMatch,key+' '+id+' picture changed');
        }
        normal.push(row);
      }
      console.log(key+' '+id+' '+JSON.stringify({gap:row.gap,moved:row.moved,scrolls:row.scrolls,originalH:row.originalH,raisedH:row.raisedH,swipe:row.swipe,wheel:row.wheel,boxMatch:row.boxMatch,pictureMatch:row.pictureMatch}));
      // The next real press occurs at the panel's end, including a scrollable last card.
      if(row.scrolls)await p.locator('#stop-'+id+' '+row.scrollSelector).evaluate(e=>e.scrollTop=e.scrollHeight);
    }
    await press();
    check(await p.evaluate(()=>Math.abs(__jm.P-__jm.beats.find(b=>b.id==='x').P)<.01),key+' Next at Lennard panel end');
    await cdp.detach(); await ctx.close();
  } catch (e) { failures.push(key+' '+e.stack); }
  finally { await browser.close(); }
}
check(!errors.length,'page errors: '+errors.join('; '));
const suffix=selected?'-retry-'+selected.join('_'):'';
writeFileSync(join(O,label+suffix+'.json'),JSON.stringify({label,root,rows,normal,failures,errors},null,2)+'\n');
console.log(JSON.stringify({short:rows.length,normal:normal.length,failures,errors},null,2));
if(failures.length)process.exitCode=1;
