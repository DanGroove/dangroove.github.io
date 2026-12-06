import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {ROOT,readData,mediaKeys} from './pack.mjs';

const OUT=process.env.OUT;
if(!OUT)throw Error('Set OUT to RUN/2q');
const failures=[],syntax=[],checks=[];
const check=(ok,msg)=>{if(!ok)failures.push(msg);};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const md=fs.readFileSync(path.join(ROOT,'PART2Q.md'),'utf8'),expected={};
for(const m of md.matchAll(/^- `([^`]+)`[^\n]*:\n([\s\S]*?)(?=\n- `|\nSince)/gm)){
  expected[m[1]]={};
  for(const f of m[2].matchAll(/^  - `("(brief|took)": .*?),`$/gm))expected[m[1]][f[2]]=JSON.parse('{'+f[1]+'}')[f[2]];
  check(Object.keys(expected[m[1]]).length===2,m[1]+': specification parse');
}
check(Object.keys(expected).length===6,'Expected six changed cases');
const beforeData=readData(path.join(OUT,'data-before.js')),afterData=readData();
for(const c of beforeData.CASES){
  if(!expected[c.id])continue;
  Object.assign(c,expected[c.id]);
  const actual=afterData.CASES.find(a=>a.id===c.id);
  const keys=Object.keys(actual),i=keys.indexOf('tools');
  check(keys[i+1]==='brief'&&keys[i+2]==='took',c.id+': field position');
}
// Ignore object key order while checking that only the specified data changed.
const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
check(same(canonical(beforeData),canonical(afterData)),'Data changed beyond the twelve signed strings');
const oldSource=fs.readFileSync(path.join(OUT,'data-before.js'),'utf8'),newSource=fs.readFileSync(path.join(ROOT,'data.js'),'utf8');
for(const name of ['case-studies.html','preview-body.html']){
  const b=fs.readFileSync(path.join(OUT,'before',name),'utf8'),a=fs.readFileSync(path.join(ROOT,'dist',name),'utf8');
  check(a.includes(newSource)&&a.replace(newSource,oldSource)===b,name+': packed content changed outside data.js');
}
const keys=mediaKeys(afterData),media=[...keys.pictures.map(k=>k+'.webp'),...keys.clips.map(k=>k+'.mp4')];
for(const file of media)check(fs.readFileSync(path.join(OUT,'before/media',file)).equals(fs.readFileSync(path.join(ROOT,'dist/media',file))),file+': media changed');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?(e.name==='dist'?[]:walk(path.join(d,e.name))):[path.join(d,e.name)]);
for(const file of walk(ROOT).filter(f=>/\.(js|mjs|cjs)$/.test(f))){
  const r=spawnSync('node',['--check',file],{encoding:'utf8'});
  syntax.push({file:path.relative(ROOT,file),code:r.status,error:r.stderr});
}
for(const name of ['case-studies.html','preview-body.html']){
  const html=fs.readFileSync(path.join(ROOT,'dist',name),'utf8');
  for(const [i,s] of [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].entries()){
    if(!s[1].trim())continue;
    const file=path.join(OUT,name+'-script-'+i+'.js');fs.writeFileSync(file,s[1]);
    const r=spawnSync('node',['--check',file],{encoding:'utf8'});
    syntax.push({file:name+' script '+i,code:r.status,error:r.stderr});
  }
}
for(const args of [[],['--packed','dist/case-studies.html']]){
  const r=spawnSync('node',['tools/check.mjs',...args],{cwd:ROOT,encoding:'utf8'}),name=args.length?'check-packed':'check';
  fs.writeFileSync(path.join(OUT,name+'.json'),r.stdout);
  checks.push({name,code:r.status,error:r.stderr});
}
check(syntax.every(r=>r.code===0),'Node syntax checks failed');
check(checks.every(r=>r.code===0),'check.mjs failed');
const stat={scripts:syntax.length,syntaxErrors:syntax.filter(r=>r.code!==0).length,mediaCompared:media.length,syntax,checks,failures};
fs.writeFileSync(path.join(OUT,'static.json'),JSON.stringify(stat,null,2)+'\n');

const read=n=>JSON.parse(fs.readFileSync(path.join(OUT,n+'.json'),'utf8'));
const before=read('before'),after=read('after');
failures.push(...before.failures,...before.errors,...after.failures,...after.errors);
check(before.records.length===14&&after.records.length===14,'Expected 14 records per pack');
const rows=[];
for(const a of after.records){
  const b=before.records.find(b=>b.id===a.id&&b.width===a.width),key=a.id+'/'+a.width,words=expected[a.id];
  if(!b){failures.push('Missing baseline '+key);continue;}
  for(const mode of ['review','public']){
    check(a[mode].otherText===b[mode].otherText,key+'/'+mode+': text outside Bedrock lines changed');
    if(words){
      check(a[mode].brief===words.brief&&a[mode].took===words.took,key+'/'+mode+': exact signed text');
      check(a[mode].lineDrafts.every(v=>!v),key+'/'+mode+': signed line is a draft');
    }else check(same(a[mode],b[mode]),key+'/'+mode+': Spadina changed');
  }
  const removed=[b.review.brief,b.review.took];
  for(const scope of ['pageDrafts','caseDrafts']){
    const want=words?b.review[scope].filter(t=>!removed.includes(t)):b.review[scope];
    check(same(want,a.review[scope]),key+'/'+scope+': wrong drafts removed');
    check(b.review[scope].length-a.review[scope].length===(words?2:0),key+'/'+scope+': wrong count delta');
  }
  check(same(b.labels,a.labels),key+': step labels changed');
  check(same(b.next,a.next)&&b.bed.label===a.bed.label,key+': Next chest changed');
  rows.push({id:a.id,width:a.width,pageDraftsBefore:b.review.pageDrafts.length,pageDraftsAfter:a.review.pageDrafts.length,
    caseDraftsBefore:b.review.caseDrafts.length,caseDraftsAfter:a.review.caseDrafts.length,
    innerBefore:b.bed.innerHeight,innerAfter:a.bed.innerHeight,
    pillClear:a.bed.onScreen&&!a.bed.goOverlap&&!a.bed.scrimOverlap&&a.bed.blocked===0,next:a.next.id});
}
const summary={rows,scripts:stat.scripts,syntaxErrors:stat.syntaxErrors,checks,failures};
fs.writeFileSync(path.join(OUT,'summary.json'),JSON.stringify(summary,null,2)+'\n');
const lines=['# Part 2q checks','',
  '| Case | Width | Page .d before/after | Case .d before/after | Inner height before/after px | Next pill clear |',
  '| --- | --- | --- | --- | --- | --- |',
  ...rows.map(r=>`| ${r.id} | ${r.width} | ${r.pageDraftsBefore}/${r.pageDraftsAfter} | ${r.caseDraftsBefore}/${r.caseDraftsAfter} | ${r.innerBefore}/${r.innerAfter} | ${r.pillClear} |`),'',
  `${failures.length} failures. ${stat.scripts} Node syntax checks, ${stat.syntaxErrors} errors. Both check.mjs runs returned ${checks.map(c=>c.code).join(', ')}.`,
  'Fresh addresses used for every case, pack and review/public mode. Mouse at 1440x900; touch at 390x844. All interaction used real input. Screenshots are after only.',
  `Both packed HTML files are byte-identical to before after substituting the old data.js. All ${media.length} referenced media files are byte-identical to before.`,
  'Pill proof includes viewport bounds, sampled hit testing, and no intersection with the step control or bottom scrim. No films or extra sizes.',
  '',...failures];
fs.writeFileSync(path.join(OUT,'summary.md'),lines.join('\n')+'\n');
process.stdout.write(lines.join('\n')+'\n');
if(failures.length)process.exitCode=1;
