import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync,execFileSync} from 'node:child_process';
import {ROOT,readData,mediaKeys} from './pack.mjs';
const OUT=process.env.OUT;if(!OUT)throw Error('Set OUT');
const failures=[],assert=(ok,msg)=>{if(!ok)failures.push(msg);},read=n=>JSON.parse(fs.readFileSync(path.join(OUT,n+'.json'),'utf8'));
const before=read('layout-before'),after=read('layout-after'),zb=read('zoom-before'),za=read('zoom-after');
assert(after.records.length===35,'35 case-size walks');assert(za.records.length===10,'10 viewer walks');
const arrows=[];for(const r of za.records){const ref=r.frames[0];for(const f of r.frames){for(const name of ['prev','next','cap','ctl'])for(const dim of ['x','y','width','height'])assert(Math.abs(f[name][dim]-ref[name][dim])<=.5,`${r.stage} ${r.width} ${f.pass} ${f.i} ${name} ${dim}`);for(const b of f.textBoxes)assert(b.x>=f.cap.x-.5&&b.x+b.width<=f.cap.x+f.cap.width+.5&&b.y>=f.cap.y-.5&&b.y+b.height<=f.cap.y+f.cap.height+.5,`${r.stage} ${r.width} caption containment`);assert(f.disabled[0]===(f.i===0)&&f.disabled[1]===(f.i===r.n-1),`${r.stage} ${r.width} disabled ${f.pass} ${f.i}`);}
 assert(new Set(r.frames.map(f=>f.text)).size===r.n,`${r.stage} ${r.width} all pieces`);
 if(r.stage==='flyer'){
  const b=zb.records.find(b=>b.width===r.width&&b.stage==='flyer');
  for(const dim of ['x','y','width','height'])assert(Math.abs(r.pager[dim]-b.pager[dim])<=.5,`pager before ${r.width} ${dim}`);
  const own=data=>data.records.find(q=>q.id==='spadina'&&q.width===r.width).stops.find(s=>s.label==='Next: The gallery images').layers.find(l=>l.id==='flyer').pit;
  const oldPit=own(before),newPit=own(after);
  assert(Math.abs((r.pager.y-newPit.y)-(b.pager.y-oldPit.y))<=.5,`pager local ${r.width}`);
  if(r.frames[0].pager)for(const f of r.frames)for(let i=0;i<f.pager.length;i++)for(const dim of ['x','y','width','height']){
   assert(Math.abs(f.pager[i][dim]-r.frames[0].pager[i][dim])<=.5,`whole pager still ${r.width} ${i} ${dim}`);
   if(f.pager[i].height>0){const offset=dim==='y'?newPit.y-oldPit.y:0;assert(Math.abs(f.pager[i][dim]-b.frames[0].pager[i][dim]-offset)<=.5,`whole pager local ${r.width} ${i} ${dim}`);}
  }
 }
 arrows.push({set:r.stage,width:r.width,frames:r.frames.length,boxes:{prev:ref.prev,next:ref.next,caption:ref.cap,controls:ref.ctl},maxDrift:Math.max(...r.frames.flatMap(f=>['prev','next','cap','ctl'].flatMap(k=>['x','y','width','height'].map(d=>Math.abs(f[k][d]-ref[k][d])))))});
}
const shorts=[],ends=[],surface=[];
for(const r of after.records){const b=before.records.find(b=>b.id===r.id&&b.width===r.width);assert(JSON.stringify(r.stops[0].words)===JSON.stringify(b.stops[0].words),`words ${r.id} ${r.width}`);for(const [i,s]of r.stops.entries()){assert(!s.cuts.length,`top cut ${r.id} ${r.width} ${i}`);assert(!s.underFade.length,`fade ${r.id} ${r.width} ${i}`);if(i){const distance=s.scroll-r.stops[i-1].scroll;assert(distance>0,`increasing stops ${r.id} ${r.width} ${i}`);if(distance<120)shorts.push({id:r.id,width:r.width,from:i-1,to:i,distance});}}
 for(const layer of r.stops[0].layers){const old=b.stops[0].layers.find(l=>l.id===layer.id);for(const group of ['pit','words'])for(const dim of ['width','height'])assert(Math.abs(layer[group][dim]-old[group][dim])<=.5,`layer geometry ${r.id} ${r.width} ${layer.id} ${group} ${dim}`);}
 const count=Number(r.stops[1].surfaceStops);assert(count===(r.width<960?2:1),`surface count ${r.id} ${r.width}`);
 for(let i=1;i<=count;i++){const s=r.stops[i],notes=s.boxes.filter(b=>/a-surface-note/.test(b.name));if(i===1)for(const n of notes)assert(n.box.y>=0&&n.box.bottom<=s.fade,`surface words ${r.id} ${r.width}`);if(r.width>=960){const relevant=s.boxes.filter(b=>s.surface&&b.box.y>=s.surface.y&&b.box.bottom<=s.surface.bottom);for(const x of relevant)assert(x.box.y>=0&&x.box.bottom<=s.fade,`whole surface ${r.id} ${r.width} ${x.name}`);}surface.push({id:r.id,width:r.width,stop:i,scroll:s.scroll,label:s.label,fade:s.fade,boxes:s.boxes.filter(b=>b.box.y>=0&&b.box.y<s.fade)});}
 const end=r.stops.at(-1),bed=r.id==='spadina'?r.stops.find(s=>s.label==='Next: Similar work'):end;
 if(r.id!=='spadina'){assert(end.scroll===end.max,`end of page ${r.id} ${r.width}`);assert(end.last.words.bottom<=0,`end words ${r.id} ${r.width}`);assert(end.bed.label.y>=0&&end.bed.button.bottom<=end.fade,`end bed clear ${r.id} ${r.width}`);assert(end.bed.space>=(r.width===390?120:150),`usual bed space ${r.id} ${r.width}`);}
 else{const old=b.stops.find(s=>s.label==='Next: Similar work');assert(bed.bed.space>=72&&bed.bed.space<=old.bed.space,`Spadina space ${r.width}`);assert(bed.similar.bottom<=bed.fade,`Spadina heading clear ${r.width}`);}
 const last=r.stops.find(s=>s.label==='Next: Bedrock');if(last)assert(last.bed.button.bottom<=last.fade||last.bed.label.y>=r.height,`last layer bed clear ${r.id} ${r.width}`);
 ends.push({id:r.id,width:r.width,height:r.height,stops:r.stops.length,shape:r.id==='spadina'?'Bedrock then Similar work':'own Bedrock at page end',lastWordsBottom:end.last.words.bottom,bedHeight:bed.bed.box.height,bedLabel:bed.bed.label,button:bed.bed.button,space:bed.bed.space,similar:bed.similar,fade:bed.fade});
}
for(const file of ['input','input-resize']){if(fs.existsSync(path.join(OUT,file+'.json'))){const r=read(file);assert(!r.errors.length,file+' errors');assert(!r.failures.length,file+' failures');}else assert(false,file+' missing');}
const a=readData(),b=readData(path.join(OUT,'before-data.js'));assert(b.ui.brief==='The brief.','baseline brief label');b.ui.brief='The brief';assert(JSON.stringify(a)===JSON.stringify(b),'data identical except label');
const sourceBefore=rel=>execFileSync('git',['show','HEAD:design/case-studies/'+rel],{cwd:ROOT,encoding:'utf8'}),current=rel=>fs.readFileSync(path.join(ROOT,rel),'utf8');
const widgets=sourceBefore('src/20-widgets.js');assert(widgets.slice(widgets.indexOf('const GROW ='))===current('src/20-widgets.js').slice(current('src/20-widgets.js').indexOf('const GROW =')),'all widgets outside zoomable byte identical');
assert(sourceBefore('src/30-dig.js').split('  function buildCase(c)')[0]===current('src/30-dig.js').split('  function buildCase(c)')[0],'index code identical');
const keys=mediaKeys(a),media=[...keys.pictures.map(k=>k+'.webp'),...keys.clips.map(k=>k+'.mp4')],hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');for(const f of media)assert(hash(path.join(OUT,'before/media',f))===hash(path.join(ROOT,'dist/media',f)),'media '+f);
const files=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()?(d.name==='dist'?[]:files(path.join(dir,d.name))):/\.(?:js|mjs|cjs)$/.test(d.name)?[path.join(dir,d.name)]:[]),syntax=files(ROOT);fs.mkdirSync(path.join(OUT,'syntax'),{recursive:true});
for(const f of ['case-studies.html','preview-body.html']){let i=0;for(const m of current('dist/'+f).matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)){const file=path.join(OUT,'syntax',f+'-'+i+++'.js');fs.writeFileSync(file,m[1]);syntax.push(file);}}
for(const f of syntax){const r=spawnSync(process.execPath,['--check',f],{encoding:'utf8',env:{...process.env,TMPDIR:OUT}});assert(r.status===0,'syntax '+f+' '+r.stderr);}
const checks={};for(const [name,args]of [['source',[]],['packed',['--packed','dist/case-studies.html']]]){const r=spawnSync(process.execPath,['tools/check.mjs',...args],{cwd:ROOT,encoding:'utf8',env:{...process.env,TMPDIR:OUT}});fs.writeFileSync(path.join(OUT,'check-'+name+'.json'),r.stdout);checks[name]=JSON.parse(r.stdout);assert(r.status===0,name+' check');}
const summary={arrows,shorts,ends,surface,syntax:syntax.length,media:media.length,checks,failures};fs.writeFileSync(path.join(OUT,'checks.json'),JSON.stringify(summary,null,2)+'\n');console.log(JSON.stringify({syntax:syntax.length,media:media.length,arrows:arrows.length,shorts,failures},null,2));if(failures.length)process.exitCode=1;
