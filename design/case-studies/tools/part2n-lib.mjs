import fs from 'node:fs';
import path from 'node:path';
export {fs,path};
export {chromium} from './drive.mjs';
import {URL} from './drive.mjs';
export const OUT=process.env.OUT;
if(!OUT)throw Error('Set OUT to RUN/2n');
export const BASE=process.env.BASE||URL, sc='.a-case:not([hidden])';
export const save=(name,value)=>fs.writeFileSync(path.join(OUT,name+'.json'),JSON.stringify(value,null,2)+'\n');
export async function stable(p,selector=sc){
 await p.waitForFunction(sel=>{
  const e=document.querySelector(sel);if(!e)return false;
  const key=[e.scrollTop,e.clientWidth,e.clientHeight].join(','),now=performance.now(),a=window.__nStable;
  const anims=[...e.getAnimations({subtree:true})].filter(a=>a.playState==='running'&&a.effect?.getTiming().iterations!==Infinity);
  if(!a||a.el!==e||a.key!==key||anims.length){window.__nStable={el:e,key,t:now};return false;}
  return document.fonts.status==='loaded'&&now-a.t>=200;
 },selector,{timeout:15000});
}
export async function ready(p){
 await p.waitForSelector(sc+'[data-case="spadina"]');
 await p.waitForFunction(()=>{const c=document.querySelector('.a-case:not([hidden])');return c&&[...c.querySelectorAll('.final-unit')].every(e=>e.classList.contains('ready'))&&!document.querySelector('.cover-flight');});
 await stable(p);
}
export async function open(b,w,h,id=''){
 const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,hasTouch:w<720,isMobile:w<720}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 p.on('requestfailed',r=>errors.push(r.url()+' '+r.failure()?.errorText));
 await p.goto(BASE+'?review'+(id?'#'+id:''));
 if(id)await ready(p);else await stable(p,'.h-index');
 return{ctx,p,errors};
}
export async function press(p,selector){
 const r=await p.locator(selector).first().boundingBox();if(!r)throw Error('Missing '+selector);
 const x=r.x+r.width/2,y=r.y+r.height/2;if(x<0||y<0||x>p.viewportSize().width||y>p.viewportSize().height)throw Error('Offscreen '+selector);
 if(p.viewportSize().width<720)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
}
export async function landingOpen(p){await press(p,'.go-next');await p.waitForTimeout(1900);await stable(p,'.h-index');await press(p,'.h-item[data-id="spadina"] .pill');await ready(p);}
