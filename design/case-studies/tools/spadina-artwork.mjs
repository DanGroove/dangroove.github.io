import path from 'node:path';
import {chromium,open,next,wait,OUT,URL,query,DATA,write} from './drive.mjs';
const browser=await chromium.launch(),c=await open(browser,1416,900,7,{deviceScaleFactor:2}),p=c.p,records=[],failures=[];
const check=(ok,s)=>{if(!ok)failures.push(s);};
try{
 await p.goto(URL+query(7)+'#spadina');await wait(p,600);
 const cover=await p.locator('.a-case:not([hidden]) [data-cover]').evaluate(im=>({src:im.getAttribute('src'),w:im.naturalWidth,h:im.naturalHeight}));check(cover.src.endsWith('spa-page-1.webp')&&cover.h===2001,'surface full cover');records.push({test:'surface',cover});
 await p.screenshot({path:path.join(OUT,'shots-2e/spadina-case-surface.png')});
 await next(p,1600);await next(p,1800);
 const book=await p.locator('.a-case:not([hidden]) .a-row[data-stage="flyer"] .w-pg.cur img').evaluate(im=>({src:im.getAttribute('src'),w:im.naturalWidth,h:im.naturalHeight}));check(book.src.endsWith('spa-page-1.webp')&&book.h===2001,'booklet full cover');records.push({test:'booklet cover',book});await p.screenshot({path:path.join(OUT,'shots-2e/spadina-case-cover.png')});
 await next(p,1600);await next(p,2800);
 const compare=await p.locator('.a-case:not([hidden]) .a-row[data-stage="first"] .w-wipe img').evaluateAll(es=>es.map(im=>({src:im.getAttribute('src'),w:im.naturalWidth,h:im.naturalHeight})));check(compare.length===2&&compare.every(im=>im.h===2001),'comparison full pages');records.push({test:'comparison',compare});await p.screenshot({path:path.join(OUT,'shots-2e/spadina-case-compare.png')});
 check(!c.requests.some(u=>u.includes('spa-cover-')),'no retired crop requests');
 const s=DATA.CASES.find(c=>c.id==='spadina');check(s.cover==='spa-page-1'&&Math.abs(s.coverAr-1546/2001)<1e-10,'cover data ratio');
}finally{await c.ctx.close();await browser.close();}
write('spadina-artwork.json',{records,failures,errors:c.errors,requests:c.requests,browserClosed:true});console.log(JSON.stringify({records,failures,errors:c.errors}));if(failures.length||c.errors.length)process.exitCode=1;
