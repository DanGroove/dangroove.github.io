import fs from 'node:fs';
import path from 'node:path';
import {chromium} from './drive.mjs';
import {ROOT} from './pack.mjs';
const OUT=process.env.OUT;if(!OUT)throw Error('Set OUT');
const browser=await chromium.launch({headless:true}),records=[],failures=[],errors=[];
const press=async(p,sel)=>{const b=await p.locator(sel).first().boundingBox();if(!b||b.y<0||b.y+b.height>900)throw Error('Outside '+sel);await p.mouse.click(b.x+b.width/2,b.y+b.height/2);};
const clips=p=>p.locator('[data-stage="episodes"] .w-clip').evaluateAll(es=>es.map(e=>{const v=e.querySelector('video');return{state:e.dataset.s,paused:v.paused,muted:v.muted,t:v.currentTime,big:getComputedStyle(e.querySelector('.w-clip-big')).opacity,src:v.currentSrc};}));
try{
 const ctx=await browser.newContext({viewport:{width:1440,height:900}}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
 await p.goto('file://'+path.join(ROOT,'dist/case-studies.html')+'?review#buildings');await p.waitForTimeout(1300);for(let i=0;i<3;i++){await press(p,'.go-next');await p.waitForTimeout(1500);}
 await press(p,'[data-stage="episodes"] .w-clip:first-child .w-clip-frame');await p.waitForTimeout(700);records.push({at:'first',clips:await clips(p)});
 if(await p.locator('[data-stage="episodes"] .zm').isHidden()){await press(p,'[data-stage="episodes"] .w-clip:first-child .w-clip-grow');await p.waitForTimeout(650);}
 await press(p,'[data-stage="episodes"] .zm-ctl .w-clip-snd');await p.waitForTimeout(150);records.push({at:'sound-off',clips:await clips(p)});
 await press(p,'[data-stage="episodes"] .zm-next');await p.waitForTimeout(600);await press(p,'[data-stage="episodes"] .zm-ctl .w-clip-play');await p.waitForTimeout(700);records.push({at:'second',clips:await clips(p)});
 if(!records[0].clips[1].paused||records[0].clips[0].paused||records[0].clips[0].big!=='0')failures.push('first play/big mark');
 if(!records[1].clips[0].muted)failures.push('sound off');
 if(!records[2].clips[0].paused||records[2].clips[1].paused||!records[2].clips[1].muted)failures.push('one clip/sound persists');
 await p.keyboard.press('Escape');await p.waitForTimeout(650);records.push({at:'close',clips:await clips(p)});
 await press(p,'.go-next');await p.waitForTimeout(1500);records.push({at:'offscreen',clips:await clips(p)});if(records.at(-1).clips.some(v=>!v.paused))failures.push('offscreen pause');
 await ctx.close();
}finally{await browser.close();fs.writeFileSync(path.join(OUT,'invariants.json'),JSON.stringify({records,failures,errors},null,2)+'\n');}
console.log(JSON.stringify({records:records.length,failures,errors}));if(failures.length||errors.length)process.exitCode=1;
