import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {ROOT,readData,mediaKeys} from './pack.mjs';
const OUT=process.env.OUT;if(!OUT)throw Error('Set OUT');
const failures=[],known=[],numbers={},check=(ok,msg)=>{if(!ok)failures.push(msg);},read=name=>JSON.parse(fs.readFileSync(path.join(OUT,name+'.json'),'utf8'));
const before=read('layout-before'),after=read('layout-after');
check(!before.errors.length&&!after.errors.length,'layout browser errors');
const near=(a,b)=>Math.abs(a-b)<.01;
const at=(r,id,index)=>r.stops[index].layers.find(l=>l.id===id);
for(const a of after.records){
 const b=before.records.find(r=>r.id===a.id&&r.width===a.width),tag=a.id+'/'+a.width;
 check(a.stops.every((s,i)=>s.label===b.stops[i]?.label),tag+' labels');
 const data=readData().CASES.find(c=>c.id===a.id),bedIndex=data.layers.length+2,ab=a.stops[bedIndex],bb=b.stops[bedIndex];
 if(a.id==='spadina'){
  check(ab.bed.space>=72&&ab.bed.space<=bb.bed.space,tag+' space bounds');check(ab.similar.bottom<=ab.fade||ab.similar.top>=a.height,tag+' heading/fade');
  const listing=at(a,'listing',4),flyer=at(a,'flyer',2);
  if(a.width>=960){for(const col of ['words','pit'])for(const v of ['left','width'])check(near(listing[col][v],flyer[col][v]),tag+' '+col+' '+v);for(const col of ['words','pit'])check(near(listing[col].top-listing.row.top,flyer[col].top-flyer.row.top),tag+' '+col+' row offset');check(listing.aspect==='1.3 / 1',tag+' aspect');}
  else check(listing.partMargin===flyer.partMargin&&listing.partMargin==='18px',tag+' phone margin');
  check(listing.eyebrow.top>=0&&listing.words.bottom<=a.stops[4].fade&&listing.pit.top>=0&&listing.pit.bottom<=a.stops[4].fade,tag+' listing fits');
  const next=at(a,'email',4);check(next.heading.bottom<=a.stops[4].fade||next.heading.top>=a.height,tag+' next heading');
  numbers[a.width]={mockBefore:at(b,'listing',4).mock,mockAfter:listing.mock,spaceBefore:bb.bed.space,spaceAfter:ab.bed.space,headingBefore:bb.similar,headingAfter:ab.similar,fade:ab.fade,marginBefore:at(b,'listing',4).partMargin,marginAfter:listing.partMargin};
 }else{
  check(near(ab.bed.height,bb.bed.height),tag+' Bedrock height');check(near(ab.bed.pill.top-ab.bed.top,bb.bed.pill.top-bb.bed.top),tag+' Bedrock inner geometry');
  const deltas=a.stops.map((s,i)=>s.scroll-b.stops[i].scroll);
  if(a.id==='hmc-website'){known.push({check:tag+' absolute stop coordinates',deltas,reason:'The required pages layout changes the row height. Bedrock height and relative landing are unchanged.'});}
  else check(deltas.every(d=>Math.abs(d)<.01),tag+' unchanged stops');
 }
}
for(const name of ['input','long','invariants','stall','guards']){const r=read(name);check(!r.failures.length&&!r.errors.length,name+' checks');}
const baseline=fs.readFileSync(path.join(OUT,'before/case-studies.html'),'utf8'),m=/const DATA = ([\s\S]*?);\n/.exec(baseline),box={};vm.runInNewContext('this.data='+m[1],box);const expected=box.data;
expected.ui.position='Position: ';for(const [id,layer]of [['spadina','listing'],['hmc-website','pages']]){const l=expected.CASES.find(c=>c.id===id).layers.find(l=>l.id===layer);delete l.wide;delete l.nart;l.nar=1.3;}
const canonical=v=>Array.isArray(v)?v.map(canonical):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().map(k=>[k,canonical(v[k])])):v;
check(JSON.stringify(canonical(readData()))===JSON.stringify(canonical(expected)),'exact data contract');
const keys=mediaKeys(readData()),files=[...keys.pictures.map(k=>k+'.webp'),...keys.clips.map(k=>k+'.mp4')];
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');for(const file of files)check(hash(path.join(OUT,'before/media',file))===hash(path.join(ROOT,'dist/media',file)),'media '+file);
const scripts=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()?(d.name==='dist'?[]:scripts(path.join(dir,d.name))):/\.(?:js|mjs|cjs)$/.test(d.name)?[path.join(dir,d.name)]:[]);
const syntax=path.join(OUT,'syntax');fs.mkdirSync(syntax,{recursive:true});const all=scripts(ROOT);
for(const file of ['case-studies.html','preview-body.html']){const text=fs.readFileSync(path.join(ROOT,'dist',file),'utf8');let i=0;for(const s of text.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)){const f=path.join(syntax,file+'-'+i+++'.js');fs.writeFileSync(f,s[1]);all.push(f);}}
for(const file of all){const r=spawnSync(process.execPath,['--check',file],{encoding:'utf8',env:{...process.env,TMPDIR:OUT}});check(r.status===0,'syntax '+file+' '+r.stderr);}
const sourceChecks={};for(const [name,args]of [['source',[]],['packed',['--packed','dist/case-studies.html']]]){const r=spawnSync(process.execPath,['tools/check.mjs',...args],{cwd:ROOT,encoding:'utf8',env:{...process.env,TMPDIR:OUT}});fs.writeFileSync(path.join(OUT,'check-'+name+'.json'),r.stdout);check(r.status===0,name+' check.mjs');sourceChecks[name]=JSON.parse(r.stdout);}
known.push({check:'Similar work eyebrow at top',reason:'The baseline final section is shorter than the viewport, so max scroll keeps its eyebrow at about 317 / 362 / 258 px. The after positions differ by less than 1 px; no extra bottom space was added.'},{check:'Long-page Look closer',reason:'No control or zoom integration exists in eec3006 wLong. Retained under the scope rule; inner scrolling and HMC tabs are checked.'},{check:'Similar work emails stop',reason:'The supplied Spadina data has no similar.emails. Existing Similar work and return labels are unchanged.'});
const result={syntax:all.length,media:files.length,numbers,known,failures,checks:sourceChecks};fs.writeFileSync(path.join(OUT,'summary.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify({syntax:all.length,media:files.length,known,failures},null,2));if(failures.length)process.exitCode=1;
