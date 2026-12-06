import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {ROOT,readData} from './pack.mjs';
const OUT=process.env.OUT;
if(!OUT)throw Error('Set OUT to RUN/2p');
const records=[],failures=[];
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?(e.name==='dist'?[]:walk(path.join(d,e.name))):[path.join(d,e.name)]);
for(const f of walk(ROOT).filter(f=>/\.(js|mjs|cjs)$/.test(f))){
  const r=spawnSync('node',['--check',f],{encoding:'utf8'});
  records.push({file:path.relative(ROOT,f),code:r.status,error:r.stderr});
}
for(const name of ['case-studies.html','preview-body.html']){
  for(const [i,s] of [...fs.readFileSync(path.join(ROOT,'dist',name),'utf8').matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].entries()){
    if(!s[1].trim())continue;
    const f=path.join(OUT,name+'-script-'+i+'.js');fs.writeFileSync(f,s[1]);
    const r=spawnSync('node',['--check',f],{encoding:'utf8'});
    records.push({file:name+' script '+i,code:r.status,error:r.stderr});
  }
}
const checks=[];
for(const args of [[],['--packed','dist/case-studies.html']]){
  const r=spawnSync('node',['tools/check.mjs',...args],{cwd:ROOT,encoding:'utf8'}),name=args.length?'check-packed':'check';
  fs.writeFileSync(path.join(OUT,name+'.json'),r.stdout);
  checks.push({name,code:r.status,stderr:r.stderr});
}
const before=readData(path.join(OUT,'data-before.js')),after=readData();
const expected=structuredClone(before),c=expected.CASES.find(c=>c.id==='spadina');
for(const field of [c.brief,c.took,...c.layers.filter(l=>['flyer','anim'].includes(l.id)).map(l=>l.part)])delete field.draft;
delete c.order;
for(const k of ['watch','watchSteps','stop'])delete expected.ui[k];
if(JSON.stringify(expected)!==JSON.stringify(after))failures.push('Data changed beyond the four flags, order and replay UI words');
const dig=fs.readFileSync(path.join(ROOT,'src/30-dig.js'),'utf8');
if(/\btour\b|startTour|stopTour|touring|a-tour|v\.process|c\.order/.test(dig))failures.push('Replay code remains');
if(!dig.includes('hooks[s.id] = { load, hit, play: w.play, rest: w.rest, pause: w.pause, stop: w.stop, hold: w.hold, measure: w.measure };'))failures.push('Hooks changed');
const result={scripts:records.length,syntaxErrors:records.filter(r=>r.code).length,records,checks,failures,unusedLayerHooks:['play','rest','hold','pause']};
fs.writeFileSync(path.join(OUT,'static.json'),JSON.stringify(result,null,2)+'\n');
process.stdout.write(JSON.stringify({...result,records:undefined},null,2)+'\n');
if(result.syntaxErrors||checks.some(r=>r.code)||failures.length)process.exitCode=1;
