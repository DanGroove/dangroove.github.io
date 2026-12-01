import fs from 'node:fs';
import path from 'node:path';
import {chromium,open,OUT,DATA,query,URL,click,next,label,wait,write} from './drive.mjs';
const REF=path.resolve(OUT,'../ref/preview/open-me.html');
fs.mkdirSync(path.join(OUT,'compare-1b'),{recursive:true});
const browser=await chromium.launch(),records=[],sample=DATA.CASES.find(c=>c.layers.length);
try{for(const[w,h]of [[1920,950],[1440,900]]){
 const {ctx,p,errors,requests}=await open(browser,w,h,5);const ref=await ctx.newPage(),refErrors=[];ref.on('pageerror',e=>refErrors.push(e.message));ref.on('console',m=>{if(m.type()==='error')refErrors.push(m.text());});await ref.goto('file://'+REF+'#trench');await wait(ref,500);
 async function capture(state){const mask=await ref.locator('#pv').boundingBox();
 const geometry=async p=>p.evaluate(()=>{const ix=document.querySelector('.h-index:not([hidden]),.a-case:not([hidden])');return Object.fromEntries(['.a-sky','.a-head','.a-ground','.h-item','.t-cell','.h-item .pill','.a-cfinal','.a-row','.a-mark','.niche','.w-final','.dev-phone','.dev-tab','.a-scrim'].map(s=>{const e=ix.querySelector(s)||document.querySelector(s),q=e?.getBoundingClientRect();return[s,q?{x:q.x,y:q.y,w:q.width,h:q.height}:null];}));});
 const prefix=`${w}x${h}-${state}`;await ref.screenshot({path:path.join(OUT,'compare-1b',prefix+'-ref.png')});await p.screenshot({path:path.join(OUT,'compare-1b',prefix+'-build.png')});records.push({w,h,state,mask,reference:await geometry(ref),build:await geometry(p),errors:[...errors,...refErrors]});}
 await capture('landing');await next(ref,2500);await next(p,2500);await capture('dug-in');
 for(const page of[ref,p]){const q=await page.locator('.h-item').nth(3).boundingBox();await page.mouse.move(q.x+80,q.y+20);await wait(page,650);}await capture('fourth-chest');
 for(const page of[ref,p]){for(let i=0;i<12;i++){if(await label(page)===DATA.ui.surface)break;await next(page);}}await capture('bedrock');
 for(const page of[ref,p]){await next(page,1200);await next(page,2500);const selector=page===ref?'.h-item[data-id="ksw"] .pill':`.h-item[data-id="${sample.id}"] .pill`;await click(page,selector);await wait(page,1500);}await capture('case-top');
 for(let i=1;i<=2;i++){await next(ref,1500);await next(p,1500);await capture('layer-'+i);}
 await ctx.close();
 }}finally{await browser.close();}
write('comparison.json',records);
