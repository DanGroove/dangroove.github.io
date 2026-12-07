import path from 'node:path';
import {chromium} from './drive.mjs';
import {ROOT,readData} from './pack.mjs';
const OUT=process.env.OUT;if(!OUT)throw Error('Set OUT');
const browser=await chromium.launch({headless:true});
try{const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}),p=await ctx.newPage();for(const id of readData().ROW){await p.goto('file://'+path.join(ROOT,'dist/case-studies.html')+'?review#'+id);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(1500);for(let i=1;i<=2;i++){const b=await p.locator('.go-next').boundingBox();await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await p.waitForTimeout(1600);await p.screenshot({path:path.join(OUT,'shots-after',id+'-390-stop-'+i+'.png')});}console.log(id+' surface shots');}await ctx.close();}finally{await browser.close();}
