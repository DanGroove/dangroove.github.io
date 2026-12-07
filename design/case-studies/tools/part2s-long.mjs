import fs from 'node:fs';
import path from 'node:path';
import {chromium,DATA,swipe} from './drive.mjs';
import {ROOT} from './pack.mjs';
const OUT=process.env.OUT;if(!OUT)throw Error('Set OUT');
const browser=await chromium.launch({headless:true}),records=[],failures=[],errors=[];
const check=(ok,msg)=>{if(!ok)failures.push(msg);};
async function press(p,sel,phone){const b=await p.locator(sel).boundingBox();if(!b||b.y<0||b.y+b.height>p.viewportSize().height)throw Error('Outside '+sel);if(phone)await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);else await p.mouse.click(b.x+b.width/2,b.y+b.height/2);}
try{for(const width of [1440,390]){
 const phone=width===390,ctx=await browser.newContext({viewport:{width,height:phone?844:900},hasTouch:phone,isMobile:phone,deviceScaleFactor:1}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
 for(const [id,stage] of [['spadina','listing'],['hmc-website','pages']]){
 await p.goto('about:blank');await p.goto('file://'+path.join(ROOT,'dist/case-studies.html')+'?review#'+id);await p.waitForTimeout(1300);
 const c=DATA.CASES.find(c=>c.id===id);for(let i=0;i<c.layers.findIndex(l=>l.id===stage)+2;i++){await press(p,'.go-next',phone);await p.waitForTimeout(1500);}
 const sel='[data-stage="'+stage+'"]',snap=()=>p.locator(sel).evaluate(el=>{const r=e=>{const q=e.getBoundingClientRect();return{left:q.left,right:q.right,top:q.top,bottom:q.bottom,width:q.width,height:q.height};},bar=el.querySelector('.w-win-bar'),rail=el.querySelector('.w-long-rail'),txt=el.querySelector('.a-txt'),pit=el.querySelector('.niche');return{words:r(txt),pit:r(pit),bar:r(bar),tabs:[...el.querySelectorAll('[role="tab"]')].map(e=>({text:e.textContent,selected:e.getAttribute('aria-selected'),...r(e)})),scroll:el.closest('.a-case').scrollTop,position:rail.getAttribute('aria-valuenow'),pageTransform:el.querySelector('.w-long-img.on').style.transform,closer:el.querySelectorAll('.w-grow,.w-clip-grow,[aria-expanded]').length,fade:document.querySelector('.a-scrim').getBoundingClientRect().top};});
 const r={id,width,before:await snap()};const rail=await p.locator(sel+' .w-long-rail').boundingBox();
 if(phone)await swipe(p,rail.x+rail.width/2,rail.y+8,rail.x+rail.width/2,rail.y+rail.height*.7);
 else{const v=await p.locator(sel+' .w-long-view').boundingBox();await p.mouse.move(v.x+v.width/2,v.y+v.height*.8);await p.mouse.down();await p.mouse.move(v.x+v.width/2,v.y+v.height*.2,{steps:10});await p.mouse.up();}
 await p.waitForTimeout(300);r.scrolled=await snap();check(Number(r.scrolled.position)>0,id+'/'+width+' inside scroll');check(r.before.scroll===r.scrolled.scroll,id+'/'+width+' outer scroll');
 if(id==='hmc-website'){
  check(r.before.tabs.length===3&&r.before.tabs.every(t=>t.left>=r.before.bar.left&&t.right<=r.before.bar.right),id+'/'+width+' tabs fit');
  await press(p,sel+' [role="tab"]:nth-child(3)',phone);await p.waitForTimeout(400);r.tab=await snap();check(r.tab.tabs[2].selected==='true',id+'/'+width+' third tab');
 }
 records.push(r);fs.writeFileSync(path.join(OUT,'long.json'),JSON.stringify({records,failures,errors},null,2)+'\n');
 }
 await ctx.close();
}}finally{await browser.close();}
console.log(JSON.stringify({records:records.length,failures,errors}));if(failures.length||errors.length)process.exitCode=1;
