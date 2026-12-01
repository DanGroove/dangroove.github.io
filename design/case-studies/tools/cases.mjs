import {chromium,open,URL,query,next,label,shot,caseState,write,DATA,UI} from './drive.mjs';
const browser=await chromium.launch(),results=[];
const sample=DATA.CASES.find(c=>c.layers.length),empty=DATA.CASES.find(c=>c.id==='make-the-move'),sizes=[[1920,950],[1440,900],[1024,768],[412,730],[390,844]];
const jobs=[sample,empty].flatMap(c=>sizes.map(([w,h])=>({c,w,h}))).concat(DATA.CASES.filter(c=>c.opens!==false&&c!==sample&&c!==empty).flatMap(c=>[[1920,950],[412,730]].map(([w,h])=>({c,w,h}))));let j=0;
try{
 async function worker(){while(j<jobs.length){const {c,w,h}=jobs[j++],{ctx,p,errors,requests}=await open(browser,w,h);try{
 await p.goto(URL+query(7)+'#'+c.id);await p.waitForTimeout(450);const stops=[];
 for(let k=0;k<12;k++){
 const s=await caseState(p);if(k>0&&k<=c.layers.length){const row=s.rows[k-1],pic=row.picture;s.target=row.id;s.pictureWhole=pic.top>=0&&pic.bottom<=s.fade+4;s.canFit=pic.height<=s.fade;s.pictureTop=pic.top;s.pictureBottom=pic.bottom;}
 stops.push(s);
 if((w===1920||w===412)&&(k===0||s.label===UI.surface||c.layers.length))await shot(p,`7-${w}x${h}-${c.id}-${k===0?'top':s.label===UI.surface?'bedrock':'layer-'+k}`);
 if(k>0&&s.label===UI.surface)break;await next(p,1150);
 }
 results.push({id:c.id,w,h,stops,errors,requests:requests.filter(s=>!s.startsWith('data:'))});console.log(`${c.id} ${w}x${h}: ${stops.length} stops, ${errors.length} errors`);
 }finally{await ctx.close();}}}
 const done=await Promise.allSettled([worker(),worker(),worker()]);for(const result of done)if(result.status==='rejected')throw result.reason;
}finally{await browser.close();}
write('case-stops.json',results);if(results.some(r=>r.errors.length))process.exitCode=1;
