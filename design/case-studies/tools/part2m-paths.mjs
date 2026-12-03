import{fs,path,DATA,UI,OUT,URL,chromium,open,press,step,stable,ready,landingOpen,read,delta,save,stacked}from'./part2m-lib.mjs';
const b=await chromium.launch(),records=[],failures=[],errors=[],jobs=[];for(const[w,h]of stacked)for(const id of DATA.ROW)for(const delay of[0,1200])for(const route of['a','b','c','d','e','f','g'])jobs.push({w,h,id,delay,route});for(const[w,h]of[[360,740],[412,730]])for(const id of['spadina','move'])for(const delay of[0,1200])jobs.push({w,h,id,delay,route:'h'});
if(process.env.ONLY){const wanted=JSON.parse(process.env.ONLY);jobs.splice(0,jobs.length,...jobs.filter(j=>wanted.some(w=>['w','h','id','delay','route'].every(k=>j[k]===w[k]))));}
const check=(v,m)=>{if(!v)failures.push(m);};let cursor=0;
async function job(q){const{w,h,id,delay,route}=q,prev=DATA.ROW[(DATA.ROW.indexOf(id)+6)%7],c=await open(b,w,h,{id:['a','f'].includes(route)?id:route==='h'?prev:'',delay}),p=c.p;try{
if(['b','g'].includes(route))await landingOpen(p,id);
if(route==='c')await landingOpen(p,id,true);
if(['d','e'].includes(route)){await p.goto(URL+'?review#'+id);await ready(p,id);}
if(route==='e'){await p.goBack();await p.waitForSelector('.h-index:not([hidden])');await p.goForward();await ready(p,id);}
if(route==='g'){await press(p,scoped('.a-back'));await p.waitForSelector('.h-index:not([hidden])');await p.waitForTimeout(1050);await press(p,`.h-item[data-id="${id}"] .pill`);await ready(p,id);}
if(route==='f'){await ready(p,id);await p.keyboard.press('End');await p.waitForFunction(text=>document.querySelector('.go-t').textContent===text,UI.surface);await stable(p);await step(p);await ready(p,id);}
if(route==='h'){await ready(p,prev);if(prev==='spadina'){for(let k=0;k<7;k++)await step(p);}else{await p.keyboard.press('End');await stable(p);}await press(p,scoped('.a-nextc'));await ready(p,id);}
if(route==='a')await ready(p,id);
const s=await read(p);check(s.scroll===0,JSON.stringify(q)+' not opening '+s.scroll);const top=Math.min(...s.units.map(u=>u.top)),bottom=Math.max(...s.units.map(u=>u.bottom));check(Math.abs(s.final.height-(bottom-top))<=1,JSON.stringify(q)+' box vs drawn '+(s.final.height-bottom+top));if(id==='spadina'&&w===360&&h===640)check(new Set(s.units.map(u=>Math.round(u.bottom))).size===1,'360640 one row '+route);records.push({...q,state:s});
}catch(e){errors.push({...q,error:e.stack});}finally{errors.push(...c.errors.map(error=>({...q,error})));await c.ctx.close();}}
function scoped(s){return '.a-case:not([hidden]) '+s;}
try{await Promise.all(Array.from({length:6},async()=>{while(cursor<jobs.length){const q=jobs[cursor++];await job(q);if(records.length%42===0){save('paths-partial',{records,failures,errors});console.log(records.length+'/'+jobs.length+' flags '+failures.length+' errors '+errors.length);}}}));for(const r of records){const a=records.find(x=>x.route==='a'&&x.id===r.id&&x.w===r.w&&x.h===r.h&&x.delay===r.delay);if(a){r.delta=delta(r.state,a.state);check(r.delta<=1,JSON.stringify({...r,state:undefined})+' path delta '+r.delta);}}}finally{await b.close();}save(process.env.TAG||'paths',{records,failures,errors});console.log(JSON.stringify({records:records.length,failures,errors}));if(failures.length||errors.length)process.exitCode=1;
