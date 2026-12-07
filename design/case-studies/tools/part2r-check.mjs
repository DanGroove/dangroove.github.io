import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {ROOT,readData,mediaKeys} from './pack.mjs';

const OUT=process.env.OUT;
if(!OUT)throw Error('Set OUT to RUN/2r');
process.env.TMPDIR=OUT;
const failures=[],syntax=[],checks=[],packed=[];
const check=(ok,msg)=>{if(!ok)failures.push(msg);};
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const before=JSON.parse(fs.readFileSync(path.join(OUT,'before.json'),'utf8'));
const after=JSON.parse(fs.readFileSync(path.join(OUT,'after.json'),'utf8'));
failures.push(...before.failures,...before.errors,...after.failures,...after.errors);
check(before.records.length===14&&after.records.length===14,'Expected all seven cases at both sizes');
const channels=(...n)=>'rgb'+'('+n.join(', ')+')';
const expected={hs:channels(255,122,89),dr:channels(0,156,222)};
const changed=a=>/\bapp-(hs|dr)\b/.exec(a.classes)?.[1];
const valid=a=>a.background===expected[changed(a)]&&a.colour===channels(255,255,255)&&a.shadow==='none';
let unchangedBadges=0,changedBadges=0;
for(const a of after.records){
  const b=before.records.find(b=>b.id===a.id&&b.width===a.width),key=a.id+'/'+a.width;
  check(!!b&&b.badges.length===a.badges.length,key+': badge count');
  check(a.allBadgeCount===b.allBadgeCount,key+': generic badge count');
  a.badges.forEach((badge,i)=>{
    if(changed(badge)){
      changedBadges++;
      check(valid(badge),key+': brand paint '+badge.classes);
      const {background,colour,shadow,...identity}=badge;
      const {background:bg,colour:fg,shadow:sh,...oldIdentity}=b.badges[i];
      check(same(identity,oldIdentity),key+': changed badge identity');
    }else{unchangedBadges++;check(same(badge,b.badges[i]),key+': other badge changed '+badge.classes);}
  });
}
for(const width of [1440,390]){
  const surface=after.surfaces.find(s=>s.width===width);
  for(const app of ['hs','dr']){
    check(surface?.badges.some(b=>changed(b)===app&&valid(b)),width+': missing list proof '+app);
    check(after.marks.some(b=>b.width===width&&b.app===app&&valid(b)),width+': missing visible round mark proof '+app);
  }
}
const oldData=fs.readFileSync(path.join(OUT,'data-before.js'),'utf8'),newData=fs.readFileSync(path.join(ROOT,'data.js'),'utf8');
const oldCSS=fs.readFileSync(path.join(OUT,'base-before.css'),'utf8'),newCSS=fs.readFileSync(path.join(ROOT,'css/base.css'),'utf8');
const data=readData(),oldTokens=readData(path.join(OUT,'data-before.js')).tokens;
const genericRule='.app-all { background: var(--land); color: var(--note); box-shadow: inset 0 0 0 1px var(--mid); }';
const genericRuleAndTokensUnchanged=newCSS.includes(genericRule)&&oldCSS.includes(genericRule.replace('.app-all {','.app-all, .app-dr, .app-hs {'))&&['land','note','mid'].every(token=>data.tokens[token]===oldTokens[token]);
check(genericRuleAndTokensUnchanged,'Generic badge rule or tokens changed');
const newTokens=Object.entries(data.tokens).map(([k,v])=>`--${k}:${v};`).join('');
const beforeTokens=Object.entries(oldTokens).map(([k,v])=>`--${k}:${v};`).join('');
for(const name of ['case-studies.html','preview-body.html']){
  const b=fs.readFileSync(path.join(OUT,'before',name),'utf8'),a=fs.readFileSync(path.join(ROOT,'dist',name),'utf8');
  const onlySpecified=a.includes(newData)&&a.includes(newCSS)&&a.includes(newTokens)&&a.replace(newData,oldData).replace(newCSS,oldCSS).replace(newTokens,beforeTokens)===b;
  check(onlySpecified,name+': content outside specified tokens and CSS changed');
  const diff=spawnSync('diff',['-u',path.join(OUT,'before',name),path.join(ROOT,'dist',name)],{encoding:'utf8',maxBuffer:4000000});
  fs.writeFileSync(path.join(OUT,name+'.diff'),diff.stdout);
  packed.push({name,bytesBefore:Buffer.byteLength(b),bytesAfter:Buffer.byteLength(a),onlySpecified});
}
const keys=mediaKeys(data),media=[...keys.pictures.map(k=>k+'.webp'),...keys.clips.map(k=>k+'.mp4')];
for(const name of media)check(fs.readFileSync(path.join(OUT,'before/media',name)).equals(fs.readFileSync(path.join(ROOT,'dist/media',name))),name+': media changed');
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
check(syntax.every(r=>r.code===0),'Node syntax errors');
check(checks.every(r=>r.code===0),'check.mjs errors');
const summary={unchangedBadges,changedBadges,genericBadgeCounts:after.records.map(r=>({id:r.id,width:r.width,count:r.allBadgeCount})),genericRuleAndTokensUnchanged,visibleMarks:after.marks,packed,mediaCompared:media.length,scripts:syntax.length,syntaxErrors:syntax.filter(r=>r.code!==0).length,checks,syntax,failures};
fs.writeFileSync(path.join(OUT,'summary.json'),JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify({...summary,syntax:undefined},null,2));
if(failures.length)process.exitCode=1;
