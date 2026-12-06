import {execFileSync} from 'node:child_process';
import {fs,path,OUT,save} from './part2ob-lib.mjs';
const reports=fs.readdirSync(OUT).filter(n=>/^book-after-.*\.json$/.test(n)).map(n=>JSON.parse(fs.readFileSync(path.join(OUT,n),'utf8'))),rows=[],failures=reports.flatMap(r=>r.failures.map(f=>({id:r.id,w:r.w,...f}))),changed=[];
const f=n=>n.toFixed(3);
for(const r of reports.sort((a,b)=>a.w-b.w||a.id.localeCompare(b.id))){
 const front=r.records.find(r=>r.label==='front').metrics,back=r.records.find(r=>r.label==='back').metrics;
 rows.push({id:r.id,w:r.w,h:r.h,front,back});
 if(r.w!==1440)changed.push(...r.records.filter(r=>['front','back','front-return','back-return'].includes(r.label)));
}
for(const name of ['unchanged','reduced','zoom-input-before','zoom-input-after']){const r=JSON.parse(fs.readFileSync(path.join(OUT,name+'.json'),'utf8'));failures.push(...r.failures.map(f=>({test:name,...f})));}
const staticReport=JSON.parse(fs.readFileSync(path.join(OUT,'static.json'),'utf8'));
failures.push(...staticReport.records.filter(r=>r.code),...staticReport.checks.filter(r=>r.code));
const summary={time:execFileSync('date',['-u','+%Y-%m-%d %H:%M:%S UTC'],{encoding:'utf8'}).trim(),rows,changedTurns:changed.length,samples:changed.reduce((n,r)=>n+r.metrics.samples,0),filmFrames:changed.reduce((n,r)=>n+r.metrics.filmFrames,0),scaleError:Math.max(...changed.map(r=>r.metrics.maxScaleError)),endpointError:Math.max(...changed.flatMap(r=>[r.metrics.startDelta,r.metrics.endDelta])),sideExcursion:Math.max(0,...changed.flatMap(r=>[r.metrics.side-r.metrics.left,r.metrics.side-r.metrics.right])),roomExcursion:Math.max(0,...changed.flatMap(r=>[r.metrics.roomTop-r.metrics.top,r.metrics.roomBottom-r.metrics.bottom])),blanks:changed.reduce((n,r)=>n+r.metrics.blanks,0),syntaxChecks:staticReport.records.length,failures};
save('summary',summary);
const table=['| Book | Size | Front scale | Back scale | Front min L/R px | Back min L/R px | Max endpoint error px |','| --- | --- | --- | --- | --- | --- | --- |',...rows.map(r=>`| ${r.id} | ${r.w}x${r.h} | ${f(r.front.scaleStart)} to ${f(r.front.scaleEnd)} | ${f(r.back.scaleStart)} to ${f(r.back.scaleEnd)} | ${f(r.front.left)} / ${f(r.front.right)} | ${f(r.back.left)} / ${f(r.back.right)} | ${f(Math.max(r.front.startDelta,r.front.endDelta,r.back.startDelta,r.back.endDelta))} |`)];
fs.writeFileSync(path.join(OUT,'summary.md'),[summary.time,'',...table,'',`Changed turns: ${summary.changedTurns}; samples: ${summary.samples}; film frames: ${summary.filmFrames}; scale error: ${summary.scaleError}; endpoint error: ${f(summary.endpointError)} px; side excursion: ${f(summary.sideExcursion)} px; room excursion: ${f(summary.roomExcursion)} px; blanks: ${summary.blanks}; syntax checks: ${summary.syntaxChecks}; failures: ${failures.length}.`,'','Scale is relative to one page of the resting enlarged spread. L/R are distances to the viewport edges. Changed turns use 12 px side margins on phones and 40 px at 768. The 1440 turns retain the baseline geometry, including its perspective-related vertical room excursions. Equal animation keyframes and timing prove unchanged geometry throughout the desktop, spread and home comparisons.',''].join('\n'));
console.log(JSON.stringify({...summary,rows:rows.length}));if(failures.length)process.exitCode=1;
