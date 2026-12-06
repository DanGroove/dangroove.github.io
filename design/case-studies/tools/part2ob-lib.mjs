import fs from 'node:fs';
import path from 'node:path';
export {fs,path};
export {chromium} from './drive.mjs';
import {URL} from './drive.mjs';
export const OUT=process.env.OUT;
if(!OUT)throw Error('Set OUT to RUN/2ob');
fs.mkdirSync(OUT,{recursive:true});
process.env.TMPDIR=OUT;process.env.TMP=OUT;process.env.TEMP=OUT;
export const BASE=process.env.BASE||URL, sc='.a-case:not([hidden])';
export const save=(name,value)=>fs.writeFileSync(path.join(OUT,name+'.json'),JSON.stringify(value,null,2)+'\n');
export async function stable(p,selector=sc){
 await p.waitForFunction(sel=>{
  const e=document.querySelector(sel);if(!e)return false;
  const key=[e.scrollTop,e.clientWidth,e.clientHeight].join(','),now=performance.now(),a=window.__oStable;
  const anims=[...e.getAnimations({subtree:true})].filter(a=>a.playState==='running'&&a.effect?.getTiming().iterations!==Infinity);
  if(!a||a.el!==e||a.key!==key||anims.length){window.__oStable={el:e,key,t:now};return false;}
  return document.fonts.status==='loaded'&&now-a.t>=200;
 },selector,{timeout:15000});
}
export async function ready(p){
 await p.waitForSelector(sc);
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
export async function landingOpen(p,id='spadina'){ await press(p,'.go-next');await p.waitForTimeout(1900);await stable(p,'.h-index');await press(p,`.h-item[data-id="${id}"] .pill`);await ready(p);}
export async function film(p,name){
 const folder=path.join(OUT,'films',name);fs.mkdirSync(folder,{recursive:true});
 const cdp=await p.context().newCDPSession(p),frames=[];
 cdp.on('Page.screencastFrame',async e=>{const file=String(frames.length).padStart(4,'0')+'.jpg';frames.push({file,metadata:e.metadata});fs.writeFileSync(path.join(folder,file),Buffer.from(e.data,'base64'));await cdp.send('Page.screencastFrameAck',{sessionId:e.sessionId}).catch(()=>{});});
 await cdp.send('Page.startScreencast',{format:'jpeg',quality:85,everyNthFrame:1});
 return async()=>{await cdp.send('Page.stopScreencast');await cdp.detach();fs.writeFileSync(path.join(folder,'index.json'),JSON.stringify(frames,null,2)+'\n');return frames.length;};
}
