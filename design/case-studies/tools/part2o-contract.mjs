import {fs,path,OUT,save} from './part2o-lib.mjs';
import {readData} from './pack.mjs';
let packed=fs.readFileSync(path.join(OUT,'before/case-studies.html'),'utf8');
const failures=[],patches=[];
for(const file of fs.readdirSync(path.join(OUT,'patches')).filter(f=>f.endsWith('.json')).sort()){
 const patch=JSON.parse(fs.readFileSync(path.join(OUT,'patches',file),'utf8'));
 for(const pair of patch.pairs){if(!packed.includes(pair.find))throw Error('Baseline missing '+file+' '+pair.what);packed=packed.replace(pair.find,pair.replace);}
 patches.push({file,pairs:patch.pairs.length});
}
function extract(s){const start=s.indexOf('const DATA = ')+13;let depth=0,quoted=false,escape=false;for(let i=start;i<s.length;i++){const c=s[i];if(quoted){if(escape)escape=false;else if(c==='\\')escape=true;else if(c==='"')quoted=false;}else if(c==='"')quoted=true;else if(c==='{')depth++;else if(c==='}'&&--depth===0)return JSON.parse(s.slice(start,i+1));}throw Error('No data');}
const expected=extract(packed),current=readData();
expected.CASES.find(c=>c.id==='spadina').final.items[3]={k:'phone',img:'spa-anim-details',h:1,post:{name:'Lennard Commercial Realty',text:{text:'39 Spadina Road, Toronto: 8,368 SF available for sale near the corner of Spadina Road and Bloor Street W, 10 minutes from Toronto\u2019s downtown core.',draft:true}},alt:'The listing animation in a LinkedIn post on a phone'};
for(const field of ['CASES','ROW','CRAFTS','CLIENTS','layout','apps'])if(JSON.stringify(expected[field])!==JSON.stringify(current[field]))failures.push(field+' differs beyond the brief');
for(const field of ['tokens','ui'])for(const [key,value] of Object.entries(expected[field]))if(JSON.stringify(current[field][key])!==JSON.stringify(value))failures.push(field+'.'+key+' changed');
const words=['Search','Follow','Like','Comment','Repost','Send','Home','Video','My Network','Notifications','Jobs'];
const newWords=Object.entries(current.ui).filter(([k])=>!(k in expected.ui)).map(([,v])=>v);
if(JSON.stringify(words)!==JSON.stringify(newWords))failures.push('Post vocabulary differs');
const drafts=current.CASES.find(c=>c.id==='spadina');
if(![drafts.brief,drafts.took,drafts.layers.find(l=>l.id==='flyer').part,drafts.layers.find(l=>l.id==='anim').part].every(v=>v.draft===true))failures.push('Draft flags');
save('contract',{patches,pairs:patches.reduce((a,r)=>a+r.pairs,0),cases:current.CASES.length,layers:current.CASES.reduce((a,c)=>a+c.layers.length,0),newWords,failures});
console.log(JSON.stringify({patches:patches.length,pairs:patches.reduce((a,r)=>a+r.pairs,0),failures}));if(failures.length)process.exitCode=1;
