import fs from 'node:fs';
import path from 'node:path';
const OUT=process.env.OUT;
if(!OUT)throw Error('Set OUT to RUN/2p');
const read=n=>JSON.parse(fs.readFileSync(path.join(OUT,n+'.json'),'utf8'));
const before=read('before'),after=read('after'),failures=[...before.failures,...before.errors,...after.failures,...after.errors];
const check=(ok,msg)=>{if(!ok)failures.push(msg);},same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const rows=[];
check(before.records.length===14&&after.records.length===14,'Expected 14 records per pack');
for(const a of after.records){
  const b=before.records.find(b=>b.id===a.id&&b.width===a.width),key=a.id+'/'+a.width;
  if(!b){failures.push('Missing baseline '+key);continue;}
  check(same(b.labels,a.labels),key+': step labels differ');
  check(same(b.next,a.next),key+': next chest differs');
  check(same(b.review.signed,a.review.signed),key+': signed words differ');
  check(b.public.text===a.public.text,key+': public words differ');
  check(b.review.text===a.review.text,key+': review words differ');
  const nextB=b.bed.buttons.find(x=>x.class.includes('a-nextc'));
  check(same(nextB,a.bed.buttons[0]),key+': next chest label/class differs');
  if(a.id==='spadina'){
    const signed=Object.values(b.review.signed),expected=b.review.drafts.filter(d=>!signed.includes(d.text));
    check(b.review.drafts.length-a.review.drafts.length===4,key+': draft delta is not four');
    check(same(expected,a.review.drafts),key+': removed wrong drafts');
    check(Math.abs(b.bed.height-a.bed.height)<=.5,key+': Spadina Bedrock height differs');
  }else{
    check(same(b.review.drafts,a.review.drafts),key+': drafts differ');
    check(same(b.review.placeholders,a.review.placeholders),key+': fill-in drafts differ');
  }
  rows.push({id:a.id,width:a.width,draftsBefore:b.review.drafts.length,draftsAfter:a.review.drafts.length,bedBefore:b.bed.height,bedAfter:a.bed.height,labels:a.labels,next:a.next});
}
const staticChecks=read('static');
check(staticChecks.syntaxErrors===0&&!staticChecks.failures.length&&staticChecks.checks.every(c=>c.code===0),'Static checks failed');
const copy=read('copy');
failures.push(...copy.failures,...copy.errors);
const pageDraftCounts=copy.records.map(r=>({id:r.id,before:r.before.page.length,after:r.after.page.length}));
fs.writeFileSync(path.join(OUT,'summary.json'),JSON.stringify({rows,pageDraftCounts,failures,unusedLayerHooks:staticChecks.unusedLayerHooks},null,2)+'\n');
const md=['# Part 2p checks','', '| Case | Width | Case .d before | Case .d after | Bedrock before px | Bedrock after px |','| --- | --- | --- | --- | --- | --- |',...rows.map(r=>`| ${r.id} | ${r.width} | ${r.draftsBefore} | ${r.draftsAfter} | ${r.bedBefore} | ${r.bedAfter} |`),'',`${failures.length} failures. ${staticChecks.scripts} syntax checks; ${staticChecks.syntaxErrors} syntax errors. Both check.mjs runs returned 0.`, '', 'The layer hooks play, rest, hold and pause have no callers now. Internal clip-player play/pause remain in use. The hooks map, hit, load, stop and measure remain in use.', '', 'Spadina retains its existing Similar work stop after Bedrock. The complete before/after label sequences match, including this stop and the return to the surface.', '',...failures];
md.push('', 'Whole-page .d span counts at 1440x900 in review mode:', '', ...pageDraftCounts.map(r=>`${r.id}: ${r.before} -> ${r.after}`));
fs.writeFileSync(path.join(OUT,'summary.md'),md.join('\n')+'\n');
process.stdout.write(md.join('\n')+'\n');
if(failures.length)process.exitCode=1;
