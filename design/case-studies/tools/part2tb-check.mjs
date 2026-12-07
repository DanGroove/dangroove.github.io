import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync,spawnSync} from 'node:child_process';
import {ROOT,readData,mediaKeys} from './pack.mjs';
const OUT=process.env.OUT;if(!OUT)throw Error('Set OUT');
const read=n=>JSON.parse(fs.readFileSync(path.join(OUT,n+'.json'),'utf8'));
const before=read('layout-before'),after=read('layout-after'),zb=read('zoom-before'),za=read('zoom-after'),spacing=read('phone-spacing');
const failures=[],assert=(ok,msg)=>{if(!ok)failures.push(msg);};
const observations=[],shorts=[],ends=[],phone=[],walks=[];
assert(after.records.length===28,'28 case-size walks');
for(const r of after.records){
 const b=before.records.find(b=>b.id===r.id&&b.width===r.width);
 assert(r.stops[1].scroll===b.stops[1].scroll,`first surface landing ${r.id} ${r.width}`);
 assert(JSON.stringify(r.stops[0].words)===JSON.stringify(b.stops[0].words),`brief/took ${r.id} ${r.width}`);
 const steps=[];
 for(const [i,s] of r.stops.entries()){
  const current=i===0?'Opening':i===1?'The surface':r.stops[i-1].label.replace(/^Next: /,'');
  const delta=i?s.scroll-r.stops[i-1].scroll:null;
  steps.push({current,next:s.label,scroll:s.scroll,delta});
  if(i){assert(delta>0,`increasing ${r.id} ${r.width} ${i}`);if(delta<120)shorts.push({id:r.id,width:r.width,from:i-1,to:i,delta});}
  assert(!s.cuts.length,`text cut at top ${r.id} ${r.width} ${i}`);
  for(const x of s.topBoxes||[])observations.push({kind:'top box',id:r.id,width:r.width,stop:i,name:x.name,box:x.box});
  for(const x of s.underFade)observations.push({kind:'fade box',allowed:r.width===390&&i===1,id:r.id,width:r.width,stop:i,name:x.name,box:x.box});
 }
 for(const l of r.stops[0].layers){const old=b.stops[0].layers.find(x=>x.id===l.id);for(const k of ['pit','words'])for(const d of ['width','height'])assert(Math.abs(l[k][d]-old[k][d])<.5,`layer size ${r.id} ${r.width} ${l.id} ${k} ${d}`);}
 const surface=r.stops[1];
 for(const x of surface.boxes.filter(x=>/a-brief|a-took/.test(x.name)))assert(x.box.y>=0&&x.box.bottom<=surface.fade,`whole surface words ${r.id} ${r.width}`);
 if(r.width===390){
  const old=spacing.records.find(x=>x.id===r.id&&x.phase==='0bca58d'),now=spacing.records.find(x=>x.id===r.id&&x.phase==='after');
  const maxOffset=Math.max(...now.boxes.map((x,i)=>Math.abs(x.top-old.boxes[i].top))),maxGap=Math.max(...now.gaps.map((x,i)=>Math.abs(x-old.gaps[i])));
  assert(maxOffset===0&&maxGap===0,`phone spacing ${r.id}`);
  const one=r.stops[1],two=r.stops[2],boxes=one.spacing,sideBottom=Math.max(...boxes.map(x=>x.bottom)),fits=sideBottom<=one.fade-8;
  const first=boxes.find(x=>x.bottom+one.boxes.find(x=>x.text===boxes[0].text).box.y>one.fade+.5);
  const expected=fits?8:8+(boxes[0].top-first.top);
  const actual=two.boxes.find(x=>x.text===boxes[0].text).box.y;
  assert(actual>=expected&&actual<expected+1,`second surface alignment ${r.id}`);
  const next=two.layers[0].words;assert(next.bottom<=two.fade||next.y>=r.height,`next heading ${r.id}`);
  phone.push({id:r.id,maxOffset,maxGap,sideFits:fits,secondFactsTop:actual});
 }
 if(r.id!=='spadina'){const end=r.stops.at(-1),old=b.stops.at(-1);for(const k of ['picture','words'])for(const dim of ['x','y','width','height','bottom'])assert(Math.abs(end.last[k][dim]-old.last[k][dim])<.5,`unchanged end ${r.id} ${r.width} ${k} ${dim}`);}
 if(r.id==='spadina'){
  const end=r.stops.at(-1),shared=!r.stops.some(s=>s.label==='Next: Bedrock'),bed=shared?end:r.stops.at(-2);
  assert(bed.bed.space===72,`72 px below button ${r.width}`);
  assert(bed.bed.label.y>=8&&bed.bed.button.y>=8,`Bedrock clear top ${r.width}`);
  assert(bed.similar.bottom<=bed.fade,`Bedrock Similar heading ${r.width}`);
  assert(end.similarPieces.bottom<=end.fade&&end.similarEye.y>=8,`complete Similar work ${r.width}`);
  assert(end.bed.button.y>=0||end.bed.button.bottom<=0,`button not cut ${r.width}`);
  if(!shared)assert(Math.abs(end.similarEye.y-bed.bed.label.y)<1,`usual Similar label line ${r.width}`);
  ends.push({width:r.width,height:r.height,shape:shared?'shared Similar work':'Bedrock then Similar work',bedScroll:bed.scroll,similarScroll:end.scroll,pair:shared?null:end.scroll-bed.scroll,bedLabel:bed.bed.label.y,button:bed.bed.button,space:bed.bed.space,similarLabel:end.similarEye.y,similarBottom:end.similarPieces.bottom,fade:end.fade});
 }
 walks.push({id:r.id,width:r.width,height:r.height,count:r.stops.length,steps});
}
assert(shorts.length===0,'no pairs below 120 px');
const viewer=[];
for(const r of za.records){const b=zb.records.find(b=>b.width===r.width&&b.stage===r.stage);assert(r.frames.length===37,`gallery full walk ${r.width}`);let drift=0;
 for(const [i,f] of r.frames.entries()){
  for(const k of ['prev','next','cap','ctl'])for(const d of ['x','y','width','height'])drift=Math.max(drift,Math.abs(f[k][d]-b.frames[i][k][d]));
  assert(f.text===b.frames[i].text&&JSON.stringify(f.disabled)===JSON.stringify(b.frames[i].disabled),`gallery frame ${r.width} ${i}`);
 }
 assert(drift===0,`gallery boxes unchanged ${r.width}`);viewer.push({width:r.width,frames:r.frames.length,drift});
}
for(const data of [before,after,zb,za,spacing])assert(data.errors.length===0,'browser errors');
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const keys=mediaKeys(readData()),media=[...keys.pictures.map(k=>k+'.webp'),...keys.clips.map(k=>k+'.mp4')];
for(const f of media)assert(hash(path.join(OUT,'before/media',f))===hash(path.join(ROOT,'dist/media',f)),'media '+f);
const sourceBefore=rel=>execFileSync('git',['show','HEAD:design/case-studies/'+rel],{cwd:ROOT,encoding:'utf8'}),current=rel=>fs.readFileSync(path.join(ROOT,rel),'utf8');
for(const f of ['data.js','src/20-widgets.js','css/widgets.css','css/base.css','css/h.css'])assert(sourceBefore(f)===current(f),'unchanged '+f);
assert(sourceBefore('src/30-dig.js').split('  function cMeasure(v)')[0]===current('src/30-dig.js').split('  function cMeasure(v)')[0],'code before measurement unchanged');
assert(sourceBefore('src/30-dig.js').split('  function cMeasure(v)')[1].split('  const scrollerHeight')[1]===current('src/30-dig.js').split('  function cMeasure(v)')[1].split('  const scrollerHeight')[1],'code after measurement unchanged');
const scripts=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()?(d.name==='dist'?[]:scripts(path.join(dir,d.name))):/\.(?:js|mjs|cjs)$/.test(d.name)?[path.join(dir,d.name)]:[]),syntax=scripts(ROOT);
fs.mkdirSync(path.join(OUT,'syntax'),{recursive:true});
for(const f of ['case-studies.html','preview-body.html']){let i=0;for(const m of current('dist/'+f).matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)){const target=path.join(OUT,'syntax',f+'-'+i+++'.js');fs.writeFileSync(target,m[1]);syntax.push(target);}}
for(const f of syntax){const r=spawnSync(process.execPath,['--check',f],{encoding:'utf8',env:{...process.env,TMPDIR:OUT}});assert(r.status===0,'syntax '+f+' '+r.stderr);}
const checks={};for(const [name,args]of [['source',[]],['packed',['--packed','dist/case-studies.html']]]){const r=spawnSync(process.execPath,['tools/check.mjs',...args],{cwd:ROOT,encoding:'utf8',env:{...process.env,TMPDIR:OUT}});fs.writeFileSync(path.join(OUT,'check-'+name+'.json'),r.stdout);checks[name]=JSON.parse(r.stdout);assert(r.status===0,name+' check');}
const time=execFileSync('date',['-u'],{encoding:'utf8'}).trim();
const summary={time,walks,shorts,ends,phone,viewer,observations,syntax:syntax.length,media:media.length,checks,failures};
fs.writeFileSync(path.join(OUT,'checks.json'),JSON.stringify(summary,null,2)+'\n');
const lines=['# Part 2t-b proof','',time,'','Mouse at desktop sizes; touch at 390 x 844. All phone pages load dist/case-studies.html.','The before pack was made before any source change. The separate 0bca58d pack is used only for phone spacing. The first checker run mistook a last-layer Next label for a separate Bedrock stop; the checker was corrected, with no page change.','','## Checks','',`${syntax.length} Node syntax checks; both check.mjs runs: ${checks.source.errors.length}/${checks.packed.errors.length} errors.`,`${media.length} media hashes unchanged. Gallery: ${viewer.map(r=>r.width+': '+r.frames+' frames, '+r.drift+' px drift').join('; ')}.`,`${failures.length} failed assertions. Pairs below 120 px: ${shorts.length}.`,'','## Stop counts','','| Case | 1440 x 900 | 1920 x 1000 | 1366 x 768 | 390 x 844 |','| --- | --- | --- | --- | --- |'];
for(const id of readData().ROW)lines.push('| '+id+' | '+[1440,1920,1366,390].map(w=>walks.find(r=>r.id===id&&r.width===w).count).join(' | ')+' |');
lines.push('','## Spadina end','','| Size | Shape | Bedrock scroll | Similar scroll | Separate distance | Space under button | Similar label / bottom / fade |','| --- | --- | --- | --- | --- | --- | --- |');
for(const r of ends)lines.push(`| ${r.width} x ${r.height} | ${r.shape} | ${r.bedScroll} | ${r.similarScroll} | ${r.pair??'-'} | ${r.space} | ${r.similarLabel} / ${r.similarBottom} / ${r.fade} |`);
lines.push('','## Phone spacing','','All seven cases: maximum box-offset difference 0 px; maximum gap difference 0 px against 0bca58d.','Both surface screenshots for each case are in shots-after/<id>-390-stop-{1,2}.png.','Spadina end screenshots at all four sizes are in shots-before and shots-after.','','## Every stop','','Each row records current stop, scroll, distance from previous, and the displayed Next label.');
for(const r of walks){lines.push('',`### ${r.id}: ${r.width} x ${r.height}`,'','| Stop | Scroll | Distance | Displayed label |','| --- | --- | --- | --- |');for(const s of r.steps)lines.push(`| ${s.current} | ${s.scroll} | ${s.delta??'-'} | ${s.next} |`);}
lines.push('','## Top and fade observations','','No text is cut at the top; no Next chest button is cut at the top.','First surface stops on all seven phones have the permitted fade crossings.','The 1366 x 768 Spadina Bedrock stop has both Similar work picture tiles across the fade; its label, heading and words clear the fade. The next stop shows both pieces and captions whole.','Existing desktop final-layer artwork boxes cross the top at Bedrock for all six other cases at all three desktop sizes. Their layer dimensions and positions relative to Bedrock are unchanged.','Raw box coordinates, including every top/fade crossing, are in checks.json and layout-after.json.');
if(failures.length)lines.push('','## Failed assertions','',...failures.map(f=>'- '+f));
fs.writeFileSync(path.join(OUT,'summary.md'),lines.join('\n').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[\u2013\u2014]/g,'-')+'\n');
console.log(JSON.stringify({walks:walks.length,shorts,ends,phone,viewer,syntax:syntax.length,failures},null,2));
if(failures.length)process.exitCode=1;
