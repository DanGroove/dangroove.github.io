import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {ROOT} from './pack.mjs';
import {serve} from './serve.mjs';

const args=process.argv.slice(2);
if(args.length!==2&&args.length!==4||args.length===4&&args[2]!=='--scale')throw Error('Usage: node live-shot.mjs <part id> <out.png> [--scale 2]');
const [id,out]=args,scale=args.length===4?Number(args[3]):2;
if(!Number.isFinite(scale)||scale<=0)throw Error('--scale must be a positive number');
const data=JSON.parse(fs.readFileSync(path.join(ROOT,'data.json'),'utf8'));
const part=data.jobs.flatMap(job=>job.parts).find(part=>part.id===id);
if(!part?.live)throw Error('No live piece: '+id);
const live=part.live,view=live.views[part.pics[0]],timeout=live.timeout??6000;
if(!view||view.length!==2||!view.every(n=>Number.isInteger(n)&&n>0))throw Error('No valid first picture view: '+id);
const {chromium}=createRequire(import.meta.url)('playwright');
const server=await serve(ROOT,0);
let browser;
try{
 browser=await chromium.launch();
 const context=await browser.newContext({viewport:{width:view[0],height:view[1]},deviceScaleFactor:scale,reducedMotion:'reduce',colorScheme:'light'});
 await context.route('**/*',route=>new URL(route.request().url()).origin===server.base?route.continue():route.abort());
 const page=await context.newPage();
 await page.setContent('<!doctype html><html><head><style>html,body{margin:0;background:transparent}iframe{display:block;border:0}</style></head><body><iframe></iframe></body></html>');
 const iframe=page.locator('iframe');
 await iframe.evaluate((frame,{src,view,title})=>{frame.width=view[0];frame.height=view[1];frame.title=title;frame.src=src;},{src:new URL(live.src,server.base+'/').href,view,title:live.title??data.words.liveFrame});
 const frame=await (await iframe.elementHandle()).contentFrame();
 await frame.waitForURL(new URL(live.src,server.base+'/').href,{timeout});
 await frame.waitForLoadState('load');
 await frame.evaluate(()=>document.fonts.ready);
 await frame.waitForFunction(ready=>ready?document.querySelector(ready):window.__hpReady&&document.querySelector('[data-chain] .hp-link[transform]'),live.ready,{timeout});
 await frame.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 fs.mkdirSync(path.dirname(path.resolve(out)),{recursive:true});
 await iframe.screenshot({path:out,type:'png',omitBackground:true});
 console.log('Wrote '+out+' ('+Math.round(view[0]*scale)+' x '+Math.round(view[1]*scale)+')');
}finally{await browser?.close();await server.close();}
