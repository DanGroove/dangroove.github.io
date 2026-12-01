import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {ROOT,readData} from './pack.mjs';
const require=createRequire(import.meta.url);
export const {chromium}=require('playwright');
export const DATA=readData(),UI=DATA.ui;
export const OUT=process.env.OUT || '/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out';
export const PHASE=process.env.PHASE||'2';
export const URL=process.env.BASE||'file://'+path.join(ROOT,'dist/case-studies.html');
export const rows={3:['spadina','buildings','hmc-report'],4:['spadina','buildings','hmc-report','oneburlington'],5:['spadina','buildings','move','hmc-report','oneburlington'],6:['spadina','buildings','move','hmc-report','oneburlington','spadina'],7:DATA.ROW,8:[...DATA.ROW,DATA.ROW[0]]};
export const query=n=>'?review'+(n===7?'':'&row='+rows[n].join(','));
export async function open(browser,w,h,n=7,options={}){
 const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<720,isMobile:w<720,deviceScaleFactor:1,reducedMotion:process.env.RM==='1'?'reduce':'no-preference',...options}),p=await ctx.newPage(),errors=[],requests=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});p.on('request',r=>requests.push(r.url()));
 p.on('requestfailed',r=>errors.push('Request failed '+r.url()+' '+r.failure()?.errorText));
 p.on('response',r=>{if(r.status()>=400)errors.push('HTTP '+r.status()+' '+r.url());});
 await ctx.route('**/*',r=>r.request().url().startsWith(URL.slice(0,URL.lastIndexOf('/')+1))||/^(data:|blob:)/.test(r.request().url())?r.continue():(errors.push('Outside request '+r.request().url()),r.abort()));
 await p.goto(URL+query(n));await p.waitForTimeout(400);return {ctx,p,errors,requests};
}
export const wait=(p,ms=1150)=>p.waitForTimeout(ms);
export async function click(p,selector){const rect=await p.locator(selector).first().boundingBox();if(!rect)throw Error('Missing input target '+selector);if(rect.x+rect.width/2<0||rect.x+rect.width/2>p.viewportSize().width||rect.y+rect.height/2<0||rect.y+rect.height/2>p.viewportSize().height)throw Error('Input target outside viewport '+selector);await p.mouse.click(rect.x+rect.width/2,rect.y+rect.height/2);}
export async function move(p,selector){const q=await p.locator(selector).first().boundingBox();await p.mouse.move(q.x+Math.min(q.width/2,100),q.y+Math.min(q.height/2,30));await wait(p,650);}
export async function next(p,ms=1150){await click(p,'.go-next');await wait(p,ms);}
export const label=p=>p.locator('.go-t').textContent();
export const shot=(p,name)=>p.screenshot({path:path.join(OUT,'shots-'+PHASE,name+'.png')});
export async function rowState(p){return p.evaluate(()=>{
 const ix=document.querySelector('.h-index'),R=ix.getBoundingClientRect(),r=e=>e.getBoundingClientRect(),q=sel=>r(ix.querySelector(sel)),fade=r(document.querySelector('.a-scrim')).top;
 const visible=e=>{const a=r(e),s=getComputedStyle(e);return !e.closest('.left-out')&&a.width>0&&a.right>8&&a.left<innerWidth-8&&s.visibility!=='hidden'&&s.display!=='none';};
 const low=sel=>Math.max(0,...[...ix.querySelectorAll(sel)].filter(visible).map(e=>r(e).bottom));
 const high=sel=>Math.min(...[...ix.querySelectorAll(sel)].filter(visible).map(e=>r(e).top));
 const cur=ix.querySelector('.h-item.cur'),star=q('.h-star svg'),chest=cur&&r(cur.querySelector('.a-chest')),dug=q('.h-dugh'),trail=q('.h-trail'),x=star.left+star.width/2,y=star.top+star.height/2;
 const round=v=>Math.round(v*100)/100;
 const items=[...ix.querySelectorAll('.h-item')],step=items.length>1?items[1].offsetLeft-items[0].offsetLeft:1;
 const item=cur?.dataset.id,cam=Number.parseFloat(ix.querySelector('.h-dig').style.getPropertyValue('--camx'))||0;
 return {label:document.querySelector('.go-t').textContent,scroll:round(ix.scrollTop),fade:round(fade),button:round(low('.h-item .pill')),picture:round(low('.h-item .fit > *')),chestTop:round(high('.h-item .a-chest')),current:item,track:ix.classList.contains('track'),trackOffset:-cam,trackStop:Math.round(-cam/step),currentIndex:items.indexOf(cur),crafts:[...ix.querySelectorAll('.h-item .crafts')].filter(visible).length,dug:ix.classList.contains('dug'),gap:round(chest?x-chest.left-chest.width/2:0),lineError:round(dug.right-x),heightError:round(y-trail.top-2),hash:location.hash,backDirection:document.querySelector('.go').dataset.b,currentWhole:!!cur&&r(cur).left>=R.left+parseFloat(getComputedStyle(ix.querySelector('.h-items')).paddingLeft)-1&&r(cur).right<=R.right-parseFloat(getComputedStyle(ix.querySelector('.h-items')).paddingRight)+1,leftOut:items.filter(e=>e.classList.contains('left-out')).map(e=>e.dataset.id)};
 });}
export async function caseState(p){return p.evaluate(()=>{
 const sc=document.querySelector('.a-case:not([hidden])'),fade=document.querySelector('.a-scrim').getBoundingClientRect().top;
 const bounds=e=>{const r=e.getBoundingClientRect();return {top:Math.round(r.top),bottom:Math.round(r.bottom),left:Math.round(r.left),right:Math.round(r.right),height:Math.round(r.height)};};
 return {id:sc.dataset.case,label:document.querySelector('.go-t').textContent,scroll:Math.round(sc.scrollTop),fade,rows:[...sc.querySelectorAll('.a-layer:not([data-always])')].map(e=>({id:e.dataset.stage,on:e.classList.contains('on'),...bounds(e.querySelector('.niche')),picture:bounds(e.querySelector('.fit > *'))})),hash:location.hash};
 });}
export async function walkBed(p){for(let i=0;i<14;i++){if(await label(p)===UI.surface)return;await next(p);}throw Error('No bedrock stop');}
export function write(name,data){fs.writeFileSync(path.join(OUT,PHASE+'-'+name),typeof data==='string'?data:JSON.stringify(data,null,2)+'\n');}
export async function swipe(p,x0,y0,x1,y1,hold){const cdp=await p.context().newCDPSession(p);const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});await touch('touchStart',x0,y0);for(let i=1;i<=10;i++){await touch('touchMove',x0+(x1-x0)*i/10,y0+(y1-y0)*i/10);await wait(p,20);}if(hold)await hold();await touch('touchEnd');await cdp.detach();}
export async function settleRow(p) {
 await p.waitForFunction(()=>{
   const ix=document.querySelector('.h-index');if(!ix||ix.hidden)return false;
   if(!ix.classList.contains('dug'))return true;
   const current=ix.querySelector('.h-item.cur');if(!current)return false;
   const star=ix.querySelector('.h-star svg').getBoundingClientRect(),chest=current.querySelector('.a-chest').getBoundingClientRect(),line=ix.querySelector('.h-dugh').getBoundingClientRect(),trail=ix.querySelector('.h-trail').getBoundingClientRect();
   const x=star.left+star.width/2,y=star.top+star.height/2;
   const cam=ix.querySelector('.h-cam'),target=parseFloat(ix.querySelector('.h-dig').style.getPropertyValue('--camx'))||0,matrix=new DOMMatrixReadOnly(getComputedStyle(cam).transform);
   return Math.abs(x-chest.left-chest.width/2-48)<.1&&Math.abs(line.right-x)<.1&&Math.abs(y-trail.top-2)<.1&&Math.abs(matrix.m41-target)<.1&&parseFloat(getComputedStyle(cam).opacity)>.999&&[...ix.querySelectorAll('.h-item')].every((e,i,items)=>e.classList.contains('left-out')===(ix.classList.contains('track')&&e.offsetLeft-items[0].offsetLeft< -target-1)&&Math.abs(parseFloat(getComputedStyle(e).opacity)-(e.classList.contains('left-out')?0:1))<.001);
 },null,{timeout:4000});
}
