import {fs,path,OUT,save} from './part2ob-lib.mjs';
const records=[],failures=[];
const read=n=>JSON.parse(fs.readFileSync(path.join(OUT,n+'.json'),'utf8'));
for(const [id,w,labels] of [['spadina',1440,['front','back']],['spadina',390,['spread','home']],['hmc-report',390,['spread','home']]]){
 const a=read(`book-before-${id}-${w}`),b=read(`book-after-${id}-${w}`);
 for(const label of labels){
  const before=a.records.find(r=>r.label===label),after=b.records.find(r=>r.label===label);
  const animationsEqual=JSON.stringify(before.frames[0].plan.animations)===JSON.stringify(after.frames[0].plan.animations);
  const endpointsEqual=JSON.stringify(before.start.sheet)===JSON.stringify(after.start.sheet)&&JSON.stringify(before.end.sheet)===JSON.stringify(after.end.sheet);
  const record={id,w,label,animationsEqual,endpointsEqual,beforeSamples:before.metrics.samples,afterSamples:after.metrics.samples};records.push(record);
  if(!animationsEqual||!endpointsEqual)failures.push(record);
 }
}
for(const id of ['spadina','hmc-report'])for(const w of [1440,390]){
 const a=read('zoom-input-before').records.find(r=>r.id===id&&r.w===w),b=read('zoom-input-after').records.find(r=>r.id===id&&r.w===w),equal=JSON.stringify(a)===JSON.stringify(b);
 const record={id,w,label:'interrupt, keys, previous, veil and focus',equal};records.push(record);if(!equal)failures.push({record,a,b});
}
save('unchanged',{records,failures});console.log(JSON.stringify({records,failures}));if(failures.length)process.exitCode=1;
