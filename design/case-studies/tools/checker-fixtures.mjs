import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {ROOT} from './pack.mjs';
import {OUT,write} from './drive.mjs';
const packed=fs.readFileSync(path.join(ROOT,'dist/case-studies.html'),'utf8');
const cases=[['tile','Ai',0],['uppercase','AI',1],...['Claude','Codex','OpenAI','GPT','ChatGPT','Fable','Opus'].map(word=>[word,word[0].toLowerCase()+word.slice(1).toUpperCase(),1])];
const results=[];
for(const[name,line,expected]of cases){
 const fixture=path.join(OUT,'1c-check-'+name+'.html');fs.writeFileSync(fixture,packed.replace('<div id="app">','<div id="app">\n<!-- '+line+' -->\n'));
 const run=spawnSync(process.execPath,[path.join(ROOT,'tools/check.mjs'),'--packed',fixture],{encoding:'utf8'}),result=JSON.parse(run.stdout);
 results.push({name,line,expected,exit:run.status,...result});
}
write('checker-fixtures.json',results);
console.log(`${results.length} fixtures; ${results.filter(r=>r.counts.packedForbidden!==r.expected||r.exit!==(r.expected?1:0)).length} mismatches`);
if(results.some(r=>r.counts.packedForbidden!==r.expected||r.exit!==(r.expected?1:0)))process.exitCode=1;
