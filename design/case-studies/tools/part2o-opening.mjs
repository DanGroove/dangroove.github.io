import {fs,path,chromium,OUT,sc,save,open} from './part2o-lib.mjs';
import {readData} from './pack.mjs';
const phase=process.argv[2]||'after',records=[],failures=[],b=await chromium.launch({headless:true});
const before=phase==='before'?null:JSON.parse(fs.readFileSync(path.join(OUT,'opening-before.json'),'utf8'));
try{for(const [w,h] of [[1440,900],[1920,890],[390,844],[360,740]])for(const c of readData().CASES){
 const {ctx,p,errors}=await open(b,w,h,c.id);
 try{
  const data=await p.locator(sc).evaluate(c=>{const rect=e=>e.getBoundingClientRect().toJSON(),col=c.querySelector('.a-cfinal'),units=[...col.querySelectorAll('.final-unit')];return{column:rect(col),units:units.map(rect),stacked:col.querySelector('.w-final').classList.contains('final-stacked')};});
  const rec={w,h,id:c.id,...data,errors};rec.rightGap=data.column.right-data.units.at(-1).right;
  if(before){const old=before.records.find(x=>x.w===w&&x.h===h&&x.id===c.id);rec.authorizedPostChange=!!(data.stacked&&c.final.items.some(it=>it.post));rec.delta=Math.max(...data.units.flatMap((u,i)=>['x','y','width','height'].map(k=>Math.abs(u[k]-old.units[i][k]))));if(data.stacked?!rec.authorizedPostChange&&rec.delta>.5:Math.abs(rec.rightGap)>.5)failures.push(rec);}
  if(errors.length)failures.push({w,id:c.id,errors});records.push(rec);
 }finally{await ctx.close();}
}}finally{await b.close();save('opening-'+phase,{records,failures});}
console.log(JSON.stringify({phase,records:records.length,maxRightGap:Math.max(...records.filter(r=>!r.stacked).map(r=>Math.abs(r.rightGap))),stackedMaxDelta:Math.max(0,...records.filter(r=>r.stacked&&!r.authorizedPostChange).map(r=>r.delta||0)),failures:failures.length}));
if(failures.length)process.exitCode=1;
