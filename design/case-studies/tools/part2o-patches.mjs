import fs from 'node:fs';
import path from 'node:path';
import {ROOT} from './pack.mjs';
const run=process.env.OUT;
if(!run)throw Error('Set OUT to RUN/2o');
const files=['data.js',...fs.readdirSync(path.join(ROOT,'src')).filter(f=>f.endsWith('.js')).map(f=>'src/'+f),...fs.readdirSync(path.join(ROOT,'css')).filter(f=>f.endsWith('.css')).map(f=>'css/'+f)];
const sources=new Map(files.map(f=>[f,fs.readFileSync(path.join(ROOT,f),'utf8')])),records=[],tokenValues={};
for(const file of fs.readdirSync(path.join(run,'patches')).filter(f=>f.endsWith('.json')).sort()){
 const patch=JSON.parse(fs.readFileSync(path.join(run,'patches',file),'utf8'));
 for(const pair of patch.pairs){
  const hits=[...sources].filter(([,s])=>s.includes(pair.find));
  if(hits.length!==1)throw Error(file+': expected one source match: '+pair.what);
  const [f,s]=hits[0];let replacement=pair.replace;
  if(file==='cases-phone-camera.json'){let n=0;replacement=replacement.replace(/#[\da-f]{6}/gi,value=>{const token=n++?'phone-camera-rim':'phone-camera';tokenValues[token]=value;return 'var(--'+token+')';});}
  if(file==='cases-email-room.json')replacement=replacement.replace(/rgb\([\d, ]+\)/g,value=>{tokenValues['email-margin']=value;return 'var(--email-margin)';});
  sources.set(f,s.replace(pair.find,replacement));records.push({patch:file,file:f,what:pair.what,why:patch.why});
 }
}
let data=sources.get('data.js');data=data.replace('"tokens": {','"tokens": {\n'+Object.entries(tokenValues).map(([k,v])=>'    '+JSON.stringify(k)+': '+JSON.stringify(v)+',').join('\n'));sources.set('data.js',data);
for(const [f,s] of sources)if(s!==fs.readFileSync(path.join(ROOT,f),'utf8'))fs.writeFileSync(path.join(ROOT,f),s);
fs.writeFileSync(path.join(run,'patches-source.json'),JSON.stringify(records,null,2)+'\n');
console.log(records.length+' pairs from '+new Set(records.map(r=>r.patch)).size+' patches');
