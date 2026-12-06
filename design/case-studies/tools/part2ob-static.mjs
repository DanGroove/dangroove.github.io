import {spawnSync} from 'node:child_process';
import {ROOT} from './pack.mjs';
import {fs,path,OUT,save} from './part2ob-lib.mjs';
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?(e.name==='dist'?[]:walk(path.join(d,e.name))):[path.join(d,e.name)]),records=[];
for(const f of walk(ROOT).filter(f=>/\.(js|mjs|cjs)$/.test(f))){const r=spawnSync('node',['--check',f],{encoding:'utf8'});records.push({file:path.relative(ROOT,f),code:r.status,error:r.stderr});}
for(const name of ['case-studies.html','preview-body.html'])for(const [i,s] of [...fs.readFileSync(path.join(ROOT,'dist',name),'utf8').matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].entries()){
 if(!s[1].trim())continue;
 const f=path.join(OUT,name+'-script-'+i+'.js');fs.writeFileSync(f,s[1]);
 const r=spawnSync('node',['--check',f],{encoding:'utf8'});records.push({file:name+' script '+i,code:r.status,error:r.stderr});
}
const checks=[];
for(const args of [[],['--packed','dist/case-studies.html']]){
 const r=spawnSync('node',['tools/check.mjs',...args],{cwd:ROOT,encoding:'utf8'}),name=args.length?'check-packed':'check';
 fs.writeFileSync(path.join(OUT,name+'.json'),r.stdout);checks.push({name,code:r.status,stderr:r.stderr});
}
save('static',{records,checks});
console.log(JSON.stringify({scripts:records.length,syntaxErrors:records.filter(r=>r.code).length,checks}));
if(records.some(r=>r.code)||checks.some(r=>r.code))process.exitCode=1;
