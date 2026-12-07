import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {ROOT,readData,mediaKeys} from './pack.mjs';
const OUT=process.env.OUT;if(!OUT)throw Error('Set OUT');
const failures=[],check=(ok,msg)=>{if(!ok)failures.push(msg);};
for(const name of ['case-studies.html','preview-body.html']){
 const before=fs.readFileSync(path.join(OUT,'before',name),'utf8');let after=fs.readFileSync(path.join(ROOT,'dist',name),'utf8');
 const clip=/function makeClip\(c\) \{[\s\S]*?\n}\nfunction wClips/;
 check(clip.test(before)&&clip.test(after),name+' clip boundaries');after=after.replace(clip,before.match(clip)[0]);
 after=after.replace('.w-clip[data-running="1"] .w-clip-big { opacity: 0; }\n.w-clip[data-drag="1"] .w-clip-big { opacity: 0; transition: none; }','.w-clip:is([data-s="play"], [data-s="wait"]) .w-clip-big { opacity: 0; }').replace('.w-clip-bar[data-running="1"] .i-play, .w-clip-bar:not([data-running="1"]) .i-pause','.w-clip-bar:is([data-s="play"], [data-s="wait"]) .i-play, .w-clip-bar:not([data-s="play"], [data-s="wait"]) .i-pause').replace('.w-clip-bar[data-busy="1"] .w-clip-line::before','.w-clip-bar[data-s="wait"] .w-clip-line::before');
 check(after===before,name+' exact unchanged page outside clip fixes');
}
const keys=mediaKeys(readData()),files=[...keys.pictures.map(k=>k+'.webp'),...keys.clips.map(k=>k+'.mp4')],hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');for(const file of files)check(hash(path.join(OUT,'before/media',file))===hash(path.join(ROOT,'dist/media',file)),'media '+file);
const scripts=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()?(d.name==='dist'?[]:scripts(path.join(dir,d.name))):/\.(js|mjs|cjs)$/.test(d.name)?[path.join(dir,d.name)]:[]),all=scripts(ROOT),syntax=path.join(OUT,'syntax');fs.mkdirSync(syntax,{recursive:true});
for(const file of ['case-studies.html','preview-body.html']){let i=0;for(const m of fs.readFileSync(path.join(ROOT,'dist',file),'utf8').matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)){const name=path.join(syntax,file+'-'+i+++'.js');fs.writeFileSync(name,m[1]);all.push(name);}}
for(const file of all){const r=spawnSync(process.execPath,['--check',file],{encoding:'utf8',env:{...process.env,TMPDIR:OUT}});check(r.status===0,'syntax '+file+' '+r.stderr);}
const checks={};for(const [name,args]of [['source',[]],['packed',['--packed','dist/case-studies.html']]]){const r=spawnSync(process.execPath,['tools/check.mjs',...args],{cwd:ROOT,encoding:'utf8',env:{...process.env,TMPDIR:OUT}});fs.writeFileSync(path.join(OUT,'check-'+name+'.json'),r.stdout);check(r.status===0,name+' check.mjs');checks[name]=JSON.parse(r.stdout);}
const result={syntax:all.length,media:files.length,checks,failures};fs.writeFileSync(path.join(OUT,'checks.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));if(failures.length)process.exitCode=1;
