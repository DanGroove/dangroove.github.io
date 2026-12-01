import fs from 'node:fs';
import path from 'node:path';
import {pack,readData,ROOT} from './pack.mjs';
import {chromium,OUT,write} from './drive.mjs';
const media=process.argv[2];if(!media)throw Error('Pass the hand-off media folder');
const clone=()=>JSON.parse(JSON.stringify(readData())),base=path.join(OUT,'variants-2');fs.mkdirSync(base,{recursive:true});
const records=[],errors=[],failures=[];const check=(ok,message)=>{if(!ok)failures.push(message);};
function variant(name,change){const data=clone();change(data);const file=path.join(base,name+'-data.js');fs.writeFileSync(file,'const DATA = '+JSON.stringify(data,null,2).replace(/[\u007f-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))+';\n');const output=path.join(base,name);pack(['--media',media,'--data',file,'--out',output]);return 'file://'+path.join(output,'case-studies.html')+'?review';}
const buried=variant('buried',d=>{const c=d.CASES.find(c=>c.id==='lennietv');c.open=false;c.layers=[];c.final=null;});
const eight=variant('eight',d=>{const c=JSON.parse(JSON.stringify(d.CASES[0]));c.id='eighth';d.CASES.push(c);d.ROW.push(c.id);});
const empty=variant('empty',d=>{d.CASES.find(c=>c.id==='move').layers=[];});
const unknown=variant('unknown',d=>{d.CASES[0].layers[0].kind='future-piece';d.CASES[0].layers[0].futureField='Ignored';});
const missing=clone();missing.CASES[0].cover='missing-piece';const missingFile=path.join(base,'missing-data.js');fs.writeFileSync(missingFile,'const DATA = '+JSON.stringify(missing).replace(/[\u007f-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))+';');
try{pack(['--media',media,'--data',missingFile,'--out',path.join(base,'missing')]);failures.push('Missing key did not stop packing');}catch(e){check(e.message.includes('missing-piece.webp'),'Missing message');records.push({test:'missing media',message:e.message,outputWritten:fs.existsSync(path.join(base,'missing'))});}
const browser=await chromium.launch();
async function click(p,selector){const b=await p.locator(selector).boundingBox();await p.mouse.click(b.x+b.width/2,b.y+b.height/2);}
async function next(p){await click(p,'.go-next');await p.waitForTimeout(1200);}
async function state(p){return p.evaluate(()=>{const e=document.querySelector('.h-index'),b=e.querySelector('.is-buried'),c=e.querySelector('.cur'),star=e.querySelector('.h-star svg').getBoundingClientRect(),chest=c.querySelector('.a-chest').getBoundingClientRect(),line=e.querySelector('.h-dugh').getBoundingClientRect();return {hash:location.hash,current:c.dataset.id,dug:e.classList.contains('dug'),scroll:e.scrollTop,label:document.querySelector('.go-t').textContent,gap:star.left+star.width/2-chest.left-chest.width/2,line:line.right-star.left-star.width/2,opacity:b?Number(getComputedStyle(b.querySelector('.fit > *')).opacity):null,arrow:b?.querySelectorAll('.pill svg').length,disabled:b?.querySelector('.pill').getAttribute('aria-disabled'),burst:b?.querySelectorAll('.a-burst').length};});}
try{for(const[w,h]of [[1920,950],[1440,900],[412,730]]){
 const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<720,isMobile:w<720}),p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 try{await p.goto(buried+'#lennietv');await p.waitForTimeout(800);const landing=await state(p);check(!landing.hash&&!landing.dug&&landing.opacity===0,'Buried cold landing');records.push({test:w+' buried cold',...landing});await next(p);await p.waitForTimeout(2200);if((await state(p)).label==='Keep digging')await next(p);
 for(let i=0;i<3;i++){await p.keyboard.press('ArrowRight');await p.waitForTimeout(1100);}const at=await state(p);check(at.current==='lennietv'&&at.opacity===1&&at.arrow===0&&at.disabled==='true'&&at.burst===0,'Buried current '+w);check(Math.abs(at.gap-48)<=1&&Math.abs(at.line)<=1,'Buried star '+w);
 for(const sel of['.pill','.t-cell']){const b=await p.locator('.is-buried '+sel).boundingBox();if(w<720)await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);else await p.mouse.click(b.x+b.width/2,b.y+b.height/2);await p.waitForTimeout(200);check(!(await state(p)).hash,'Buried press '+w);}
 // Tab reaches the still-buried button once in each circuit.
 let hits=0;for(let i=0;i<12;i++){await p.keyboard.press('Tab');await p.waitForTimeout(200);const hit=await p.evaluate(()=>document.activeElement.closest('.is-buried')?.dataset.id);if(hit){hits++;await p.keyboard.press('Enter');await p.keyboard.press('Space');check(!(await state(p)).hash,'Buried keyboard '+w);}}
 records.push({test:w+' buried current',...at,tabHits:hits});check(hits===1,'Buried one Tab stop '+w);
 await p.goto(buried+'#move');await p.waitForTimeout(750);for(let i=0;i<5;i++){if(await p.locator('.go-t').textContent()==='Back to the surface')break;await next(p);}await click(p,'.a-case:not([hidden]) .a-nextc');await p.waitForTimeout(850);check(await p.evaluate(()=>location.hash)==='#hmc-website','Skip buried '+w);records.push({test:w+' Next skips buried',hash:await p.evaluate(()=>location.hash)});
 await p.goto(eight);await p.waitForTimeout(500);await next(p);await p.waitForTimeout(2200);if((await state(p)).label==='Keep digging')await next(p);for(let i=1;i<8;i++){await next(p);const s=await state(p);check(Math.abs(s.gap-48)<=1&&Math.abs(s.line)<=1,'Eight star '+w);records.push({test:w+' eighth variant '+i,...s});}
 await p.goto(unknown+'#spadina');await p.waitForTimeout(700);await next(p);const piece=await p.locator('.a-case:not([hidden]) [data-stage="web"] .tocome').textContent();check(piece==='Piece to come','Unknown widget '+w);records.push({test:w+' unknown widget',piece});
 await p.goto(empty+'#move');await p.waitForTimeout(650);const labels=[await p.locator('.go-t').textContent()];check(await p.locator('.a-case:not([hidden]) .a-toc,.a-case:not([hidden]) .a-tour').count()===0,'Empty layers controls '+w);await next(p);labels.push(await p.locator('.go-t').textContent());await next(p);labels.push(await p.locator('.go-t').textContent());check(JSON.stringify(labels)===JSON.stringify(['Dig down','Next: Bedrock','Back to the surface']),'Empty layers stops '+w);records.push({test:w+' empty layers',labels});
 }finally{await ctx.close();}
}}finally{await browser.close();}
write('variants.json',{records,errors,failures});console.log(`${records.length} observations; ${errors.length} errors; ${failures.length} failures`);if(errors.length||failures.length)process.exitCode=1;
