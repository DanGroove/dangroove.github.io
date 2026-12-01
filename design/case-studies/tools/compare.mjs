import fs from 'node:fs';
import path from 'node:path';
import {chromium,OUT,URL,write} from './drive.mjs';
const reference='file:///tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/ref2/open-me.html',browser=await chromium.launch(),records=[],errors=[];
try{for(const[w,h]of [[1920,950],[412,730]])for(const[which,url]of [['reference',reference],['build',URL+'?review']]){
 const p=await browser.newPage({viewport:{width:w,height:h},hasTouch:w<720,isMobile:w<720});p.on('pageerror',e=>errors.push(e.message));
 await p.goto(url+'#lennietv');await p.waitForTimeout(700);
 for(let i=0;i<2;i++){const b=await p.locator('.go-next').boundingBox();await p.mouse.click(b.x+b.width/2,b.y+b.height/2);await p.waitForTimeout(1700);}
 const measurement=await p.evaluate(()=>{const row=document.querySelector('.a-case:not([hidden]) [data-stage="show"]'),r=e=>{const q=e.getBoundingClientRect();return {x:q.x,y:q.y,width:q.width,height:q.height};};return {pit:r(row.querySelector('.niche')),piece:r(row.querySelector('.fit > *')),frames:[...row.querySelectorAll('.w-clip-frame')].map(r),label:document.querySelector('.go-t').textContent};});
 records.push({w,h,which,measurement});await p.screenshot({path:path.join(OUT,`2-${which}-${w}-tiles.png`)});await p.close();
}}finally{await browser.close();}
write('reference.json',records);write('reference-errors.json',errors);if(errors.length)process.exitCode=1;
