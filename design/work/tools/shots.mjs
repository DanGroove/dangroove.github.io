import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {ROOT} from './pack.mjs';
import {serve} from './serve.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const manifest=JSON.parse(fs.readFileSync(path.join(ROOT,'sources.json'),'utf8'));
const server=await serve(ROOT,0),browser=await chromium.launch();
try{
 for(const [name,entry] of Object.entries(manifest.shots)){
  const context=await browser.newContext({viewport:{width:entry.viewport[0],height:entry.viewport[1]},deviceScaleFactor:entry.scale,reducedMotion:'reduce',colorScheme:'light'});
  await context.route('**/*',route=>{if(new URL(route.request().url()).hostname!=='127.0.0.1'){console.log('ABORT '+route.request().url());return route.abort();}return route.continue();});
  const page=await context.newPage();
  await page.goto(server.base+'/'+entry.page);
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForFunction(()=>window.__hpReady&&document.querySelectorAll('[data-chain] .hp-link[transform]').length>0);
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  await page.screenshot({path:path.join(process.argv[2],name+'.png')});
  await context.close();
 }
}finally{await browser.close();await server.close();}
