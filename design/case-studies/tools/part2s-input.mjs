import fs from 'node:fs';
import path from 'node:path';
import {chromium,DATA,swipe} from './drive.mjs';
import {ROOT} from './pack.mjs';
const OUT=process.env.OUT;if(!OUT)throw Error('Set OUT');
const browser=await chromium.launch({headless:true}),records=[],failures=[],errors=[];
const base='file://'+path.join(ROOT,'dist/case-studies.html');
const check=(ok,msg)=>{if(!ok)failures.push(msg);};
const save=()=>fs.writeFileSync(path.join(OUT,'input.json'),JSON.stringify({records,failures,errors},null,2)+'\n');
async function press(p,sel,phone=false){const b=await p.locator(sel).first().boundingBox();if(!b||b.y<0||b.y+b.height>p.viewportSize().height+.5)throw Error('Outside '+sel+' '+JSON.stringify(b));if(phone)await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);else await p.mouse.click(b.x+b.width/2,b.y+b.height/2);}
async function fresh(p,id,stage,phone=false){await p.goto('about:blank');await p.goto(base+'?review#'+id);await p.waitForTimeout(1200);const c=DATA.CASES.find(c=>c.id===id);for(let i=0;i<c.layers.findIndex(l=>l.id===stage)+2;i++){await press(p,'.go-next',phone);await p.waitForTimeout(1000);}await p.waitForTimeout(150);}
const control=(sel,c)=>sel+' '+c+':visible, '+sel.split(' .w-clip')[0]+' .zm-ctl '+c+':visible';
const state=(p,sel)=>p.locator(sel).first().evaluate(el=>{const v=el.querySelector('video'),s=el.closest('.w-clips').querySelector('.zm-ctl .w-clip-line')||el.querySelector('.w-clip-line'),r=s.getBoundingClientRect();return {state:el.dataset.s,t:v.currentTime,duration:v.duration,paused:v.paused,seeking:v.seeking,ready:v.readyState,poster:getComputedStyle(el.querySelector('.w-clip-poster')).opacity,aria:s.getAttribute('aria-valuenow'),max:s.getAttribute('aria-valuemax'),text:s.getAttribute('aria-valuetext'),label:s.getAttribute('aria-label'),knob:getComputedStyle(s.querySelector('b')).opacity,slider:{x:r.x,y:r.y,width:r.width,height:r.height},scroll:el.closest('.a-case').scrollTop,barAt:s.closest('.zm-ctl')?'zoom':'home',zoom:el.closest('.w-clips').querySelector('.zm-cap').textContent,focus:document.activeElement===s};});
async function point(p,sel,f,yoff=0,phone=false){const b=await p.locator(control(sel,'.w-clip-line')).first().boundingBox();if(phone)await p.touchscreen.tap(b.x+b.width*f,b.y+b.height/2+yoff);else await p.mouse.click(b.x+b.width*f,b.y+b.height/2+yoff);}
async function tabSlider(p,sel){for(let i=0;i<25;i++){if(await p.locator(control(sel,'.w-clip-line')).first().evaluate(e=>document.activeElement===e))return;await p.keyboard.press('Tab');}throw Error('Tab cannot reach slider');}
try{
 for(const width of [1440,390]){
 const phone=width===390,ctx=await browser.newContext({viewport:{width,height:phone?844:900},hasTouch:phone,isMobile:phone,deviceScaleFactor:1}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
 const sel='[data-stage="anim"] .w-clip';await fresh(p,'spadina','anim',phone);const r={case:'spadina',width,before:await state(p,sel)};records.push(r);save();
 await point(p,sel,.5,0,phone);await p.waitForTimeout(1200);r.preplay=await state(p,sel);save();check(r.preplay.paused&&r.preplay.state==='pause'&&r.preplay.poster==='0'&&Math.abs(r.preplay.t-14)<.6,width+' preplay');
 if(phone){const b=await p.locator(control(sel,'.w-clip-line')).boundingBox();await swipe(p,b.x+b.width*.25,b.y+b.height/2,b.x+b.width*.75,b.y+b.height/2);await p.waitForTimeout(700);r.touchDrag=await state(p,sel);check(Math.abs(r.touchDrag.t-r.touchDrag.duration*.75)<.3&&r.touchDrag.scroll===r.preplay.scroll,'touch drag');}
 else{
 await press(p,sel+' .w-clip-play');await p.waitForTimeout(600);r.play=await state(p,sel);
 const b=await p.locator(control(sel,'.w-clip-line')).boundingBox();await p.mouse.move(b.x+b.width*.25,b.y+b.height/2);await p.mouse.down();r.drag=[];
 for(const f of [.25,.4,.55,.75]){await p.mouse.move(b.x+b.width*f,b.y+b.height/2);await p.waitForTimeout(120);r.drag.push(await state(p,sel));}
 await p.screenshot({path:path.join(OUT,'scrubber-mid-drag-1440.png')});await p.mouse.up();await p.waitForTimeout(700);r.released=await state(p,sel);check(!r.released.paused&&r.released.t>20,'playing resumes');check(r.drag.every(x=>x.knob==='1'),'drag knob');
 await point(p,sel,.4,-10);await p.waitForTimeout(400);r.above=await state(p,sel);check(Math.abs(r.above.t-r.above.duration*.4)<.7,'10px hit');
 await p.mouse.move(700,100);await p.waitForTimeout(100);r.away=await state(p,sel);check(r.away.knob==='0','knob hides');
 await press(p,sel+' .w-clip-play');await p.keyboard.press('Tab');r.keyboardStart=await state(p,sel);check(r.keyboardStart.focus&&r.keyboardStart.knob==='1','keyboard Tab/knob');r.keys=[];
 for(const k of ['ArrowRight','ArrowRight','ArrowRight','ArrowLeft','End','Home']){await p.keyboard.press(k);await p.waitForTimeout(250);r.keys.push({key:k,...await state(p,sel)});}
 check(r.keys.every(x=>x.scroll===r.keyboardStart.scroll),'keys do not scroll');check(Math.abs(r.keys[2].t-r.keyboardStart.t-3)<.1&&Math.abs(r.keys[3].t-r.keyboardStart.t-2)<.1,'keyboard seconds');check(Math.abs(r.keys[4].t-r.keys[4].duration)<.1&&r.keys[5].t<.1,'keyboard ends');
 await press(p,sel+' .w-clip-grow');await p.waitForTimeout(700);await tabSlider(p,sel);r.zoomStart=await state(p,sel);r.zoomKeys=[];
 for(const k of ['ArrowRight','ArrowRight','ArrowLeft','End','Home']){await p.keyboard.press(k);await p.waitForTimeout(200);r.zoomKeys.push({key:k,...await state(p,sel)});}
 const z=await p.locator(control(sel,'.w-clip-line')).boundingBox();await p.mouse.move(z.x+z.width*.2,z.y+z.height/2);await p.mouse.down();await p.mouse.move(z.x+z.width*.65,z.y+z.height/2,{steps:10});await p.mouse.up();await p.waitForTimeout(500);r.zoomDrag=await state(p,sel);check(r.zoomDrag.barAt==='zoom'&&Math.abs(r.zoomDrag.t-r.zoomDrag.duration*.65)<.2,'zoom drag');check(r.zoomKeys.every(x=>x.zoom===r.zoomStart.zoom),'zoom keys keep piece');
 await p.keyboard.press('Escape');await p.waitForTimeout(650);r.closed=await state(p,sel);check(r.closed.barAt==='home','bar comes home');
 }
 save();await ctx.close();
 }
 const ctx=await browser.newContext({viewport:{width:1440,height:900}}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
 for(const [id,stage,tiles] of [['buildings','intro'],['move','anim'],['lennietv','show',true],['oneburlington','anim']]){
  await fresh(p,id,stage);const sel='[data-stage="'+stage+'"] .w-clip';
  if(tiles){await press(p,sel+' .w-clip-frame');await p.waitForTimeout(650);}
  await point(p,sel,.5);await p.waitForTimeout(700);const jumped=await state(p,sel);if(jumped.paused)await press(p,sel+' .w-clip-play');await p.waitForTimeout(700);const playing=await state(p,sel);const extra={};
  if(tiles){
    await tabSlider(p,sel);extra.zoomBefore=await state(p,sel);
    await p.keyboard.press('ArrowRight');await p.keyboard.press('ArrowLeft');await p.waitForTimeout(250);extra.zoomAfter=await state(p,sel);check(extra.zoomBefore.zoom===extra.zoomAfter.zoom&&extra.zoomAfter.focus,id+' slider keeps tile');
    await p.keyboard.press('End');await p.waitForTimeout(350);extra.end=await state(p,sel);check(extra.end.paused&&Math.abs(extra.end.t-extra.end.duration)<.1,id+' playing End');
    await p.keyboard.press('Home');await p.waitForTimeout(250);extra.home=await state(p,sel);check(extra.home.paused&&extra.home.t<.1,id+' Home paused');
    await p.keyboard.press('Escape');await p.waitForTimeout(650);extra.closed=await state(p,sel);check(extra.closed.barAt==='home'&&extra.closed.paused,id+' tiles close');
  }
  records.push({case:id,width:1440,jumped,playing,...extra});check(Math.abs(jumped.t-jumped.duration*.5)<.9&&!playing.paused&&playing.t>jumped.t,id+' jump/play');save();
 }
 await ctx.close();
}finally{await browser.close();save();}
console.log(JSON.stringify({records:records.length,failures,errors},null,2));if(failures.length||errors.length)process.exitCode=1;
