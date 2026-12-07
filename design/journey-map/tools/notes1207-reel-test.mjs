// 2026-12-07, NOTES-1207 N3 (Dan: the memory reel belongs to the right of Muninn): real presses open the reel from the overview at each size,
// then read where it sits and whether it stays. Selected content frames only, never elapsed performance.
// Usage: node tools/notes1207-reel-test.mjs [dist folder] [frozen folder]; the frozen copy (default S/crit37/v37n3, 33dd852) supplies the unchanged sizes.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
const S='/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad', O=join(S,'codex/notes1207/reel');
const root=resolve(process.argv[2]||'dist'), frozen=resolve(process.argv[3]||join(S,'crit37/v37n3'));
const require=createRequire(join(S,'crit37/r1/integrity/s/lib.cjs')), {chromium}=require('playwright');
const clock=readFileSync(new URL('./sideways-test.mjs',import.meta.url),'utf8').match(/const clock = (`[^\n]+`);/)[1];
const clockSource=Function('return '+clock)();
mkdirSync(O,{recursive:true});
// beside: laptops, desktops and short sideways windows; above: narrower windows with room over the birds; same: phones, and the in-between windows that fit neither (old clamp).
// 2026-12-07, NOTES-1207B 3b: 900x700 and 700x600 (room neither beside nor above) now shrink the reel to fit at Muninn's right.
const cases=[['beside',[[1024,768],[1280,720],[1366,768],[1440,900],[1536,864],[1920,950],[1920,1080],[2560,1440],[844,390],[915,412],[740,360]]],['above',[[700,900],[768,1024],[800,1000],[820,1180]]],['shrunk',[[900,700],[700,600]]],['same',[[390,844],[412,915]]]];
const failures=[], errors=[], results=[];
const check=(yes,message)=>{if(!yes)failures.push(message);};
const overlap=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];
const open=async(dir,w,h)=>{
 const browser=await chromium.launch({timeout:60000,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
  const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,hasTouch:w<641,isMobile:w<641,reducedMotion:'no-preference'});
  await ctx.route(/^https?:/,r=>r.abort()); await ctx.addInitScript(clockSource);
  const p=await ctx.newPage(); p.on('pageerror',e=>errors.push(w+'x'+h+' '+e.message));
  await p.goto('file://'+join(dir,'journey-joined.html')+'?t');
  await p.waitForFunction(()=>window.__jm,null,{timeout:60000});
  const adv=ms=>p.evaluate(ms=>__vc.advance(ms),ms), present=()=>p.evaluate(()=>__vc.present());
  await p.evaluate(()=>document.fonts.ready); await adv(6000);
  await p.evaluate(()=>__jm.go('map',{instant:true})); await adv(3000); await present();
  // Native input at the rendered point: the overview marker first, then the ravens themselves (Huginn's thought, then Muninn's reel).
  const press=async q=>{if(w<641){const c=await ctx.newCDPSession(p);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:q[0],y:q[1],id:1}]});await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach();}else await p.mouse.click(q[0],q[1]);await present();};
  await press(await p.evaluate(()=>{const r=document.querySelector('#mk-ravens').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2];})); await adv(5000); await present();
  await press(await p.evaluate(()=>__jm.finds.place('ravens'))); await adv(4800); await present();
  const read=()=>p.evaluate(()=>{const r=s=>{const e=document.querySelector(s);if(!e)return null;const b=e.getBoundingClientRect();return[b.left,b.top,b.right,b.bottom];};
   return {stage:__jm.finds.state('ravens').stage,player:r('#sheet .player'),close:r('#sheet .reel-close'),huginn:r('.rv-a'),muninn:r('.rv-b'),tree:r('.rv-tree'),go:r('.go'),tl:r('#tl')};});
  const d=await read(), film=[];
  // It stays: the reel box is read again through four seconds of playing.
  for(let n=0;n<8;n++){await adv(500);await present();film.push((await read()).player);}
  d.moved=film.filter(f=>!f||!d.player||f.some((v,i)=>Math.abs(v-d.player[i])>0.5)).length;
  return d;
 }finally{await browser.close();}
};
for(const [kind,sizes] of cases) for(const [w,h] of sizes){
 const key=w+'x'+h;
 try{
  const d=await open(root,w,h), row={key,kind,...d};
  check(d.stage==='reel'&&!!d.player,key+' reel open after two real presses');
  if(d.player){
   const p=d.player, m=d.muninn, birds=[d.huginn,d.muninn,d.tree];
   check(p[0]>=0&&p[1]>=0&&p[2]<=w&&p[3]<=h,key+' reel inside the window');
   check(!overlap(p,d.go),key+' reel clear of the step buttons');
   check(d.moved===0,key+' reel stays while it plays');
   if(kind==='beside'){
    // The 12 px side gap is placed when the reel opens; Muninn can settle up to about 2 px after that.
    check(p[0]>=Math.max(...birds.map(b=>b[2]))+8,key+' reel opens to the right of Muninn and the tree');
    check(p[0]-m[2]<=14,key+' reel sits next to Muninn');
    check(Math.abs((p[1]+p[3])/2-(m[1]+m[3])/2)<=2,key+' reel level with Muninn');
    check(!overlap(p,d.tl),key+' reel clear of the timeline');
   }
   // 2026-12-07, NOTES-1207B 3b: smaller, still 12 px right of Muninn and level with him unless the window's height holds it.
   if(kind==='shrunk'){
    check(p[0]>=Math.max(...birds.map(b=>b[2]))+8,key+' shrunk reel to the right of Muninn and the tree');
    check(p[0]-m[2]<=14,key+' shrunk reel sits next to Muninn');
    check(p[2]<=w-8+.5,key+' shrunk reel keeps 8 px from the right edge');
    check(!overlap(p,d.tl),key+' shrunk reel clear of the timeline');
    row.level=+Math.abs((p[1]+p[3])/2-(m[1]+m[3])/2).toFixed(1);
   }
   if(kind==='above'){
    check(p[3]<=Math.min(...birds.map(b=>b[1]))-12+.5,key+' reel above the birds with 12 px');
    check(!birds.some(b=>overlap(p,b)),key+' reel clear of the birds and tree');
    check(!overlap(p,d.tl),key+' reel clear of the timeline');
   }
   if(kind==='same'){
    const f=await open(frozen,w,h); row.frozen=f.player;
    check(!!f.player&&f.player.every((v,i)=>Math.abs(v-p[i])<=.5),key+' reel unchanged from 33dd852');
   }
  }
  results.push(row); console.log(key,kind,JSON.stringify(d.player),'muninn',JSON.stringify(d.muninn),'moved',d.moved);
 }catch(e){failures.push(key+' '+e.stack);}
}
check(!errors.length,'page errors: '+errors.join('; '));
writeFileSync(join(O,'reel-test.json'),JSON.stringify({root,frozen,results,failures,errors},null,1)+'\n');
console.log(JSON.stringify({failures,errors},null,1));
if(failures.length)process.exitCode=1;
