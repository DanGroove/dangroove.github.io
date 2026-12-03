import fs from'node:fs';import path from'node:path';import{execFileSync,spawnSync}from'node:child_process';import{ROOT}from'./pack.mjs';import{OUT}from'./drive.mjs';
const read=n=>JSON.parse(fs.readFileSync(path.join(OUT,n+'.json'),'utf8')),records=[],errors=[],walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?(e.name==='dist'?[]:walk(path.join(d,e.name))):[path.join(d,e.name)]);
for(const f of walk(ROOT).filter(f=>/\.(js|mjs|cjs)$/.test(f))){const r=spawnSync('node',['--check',f],{encoding:'utf8'});records.push({file:path.relative(ROOT,f),code:r.status,error:r.stderr});}
for(const[i,block]of [...fs.readFileSync(path.join(ROOT,'dist/case-studies.html'),'utf8').matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].entries()){if(!block[1].trim())continue;const f=path.join(OUT,'2l-packed-'+i+'.js');fs.writeFileSync(f,block[1]);const r=spawnSync('node',['--check',f],{encoding:'utf8'});records.push({file:'packed-'+i,code:r.status,error:r.stderr});}
const check=spawnSync('node',[path.join(ROOT,'tools/check.mjs')],{encoding:'utf8'});fs.writeFileSync(path.join(OUT,'2l-check.json'),check.stdout);if(check.status)errors.push(check.stderr||check.stdout);fs.writeFileSync(path.join(OUT,'2l-syntax.json'),JSON.stringify(records,null,2)+'\n');
const code=`from pathlib import Path
from PIL import Image
import numpy as np,json
p=Path(${JSON.stringify(OUT)})
files=sorted((p/'shots-2l').glob('wide-new-*.png'))
r=[]
for f in files:
 b=f.with_name(f.name.replace('wide-new-','wide-base-'))
 a=np.asarray(Image.open(f).convert('RGB')).astype('int16');z=np.asarray(Image.open(b).convert('RGB')).astype('int16');d=np.abs(a-z)
 r.append({'name':f.name,'changedPixels':int(np.any(d>0,axis=2).sum()),'maxLevels':int(d.max())})
(p/'2l-pixels.json').write_text(json.dumps(r,indent=2)+'\\n')
print(json.dumps({'pairs':len(r),'changed':sum(x['changedPixels']for x in r),'max':max(x['maxLevels']for x in r)}))
`;
console.log(execFileSync('python3',['-c',code],{encoding:'utf8'}));console.log(JSON.stringify({scriptBlocks:records.length,syntaxErrors:records.filter(r=>r.code).length,checkErrors:errors}));if(errors.length||records.some(r=>r.code))process.exitCode=1;
