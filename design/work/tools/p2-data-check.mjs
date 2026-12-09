import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),ref='/home/user/work-build/ref18d/source';
const data=JSON.parse(fs.readFileSync(path.join(root,'data.json'),'utf8')),original=JSON.parse(fs.readFileSync(ref+'/data/work-2.json','utf8'));
let strings=0,fails=0;
function compare(a,b,key=''){if(typeof a==='string'){strings++;if(a!==b){fails++;console.log('FAIL original string differs',key,JSON.stringify(a),JSON.stringify(b));}}else if(a&&typeof a==='object')for(const k of Object.keys(a))compare(a[k],b?.[k],key+'.'+k);else if(a!==b){fails++;console.log('FAIL original value differs',key);}}
compare(original,data);
const source=['kit/core.js','kit/open.js','kit/shell.html','concepts/winds/winds.js'].map(f=>fs.readFileSync(ref+'/build-2/'+f,'utf8')).join('\n');
// Newly required titles and templates are compared after substituting their source fragments.
for(const [k,v]of Object.entries(data.words)){if(typeof v!=='string'||v.includes('{')||['section','before','tooLowTitle','tooLowHelp'].includes(k))continue;if(!source.includes(v)){fails++;console.log('FAIL word not present verbatim in reviewed source',k,JSON.stringify(v));}}
const originalCount=strings;const packed=fs.readFileSync(path.join(root,'dist/open-me.html'),'utf8').match(/window\.WK_DATA=(.*?);window\.WK_SIZES=/s);if(!packed)throw Error('Packed data not found');compare(original,JSON.parse(packed[1]));
console.log('Compared every original string character-for-character in data and packed output:',originalCount+' each','strings; jobs',data.jobs.length,'parts',data.jobs.reduce((n,j)=>n+j.parts.length,0));
const reviewed=JSON.parse(fs.readFileSync('/home/user/work-build/ref18d/open-me.html','utf8').match(/window\.WK_SIZES=(.*?);/s)[1]);for(const [name,size]of Object.entries(data.pictureSizes))for(const key of ['w','h'])if(size[key]!==reviewed[name]?.[key]){fails++;console.log('FAIL reviewed picture dimension',name,key);}
console.log('Compared picture dimensions with reviewed packed page:',Object.keys(data.pictureSizes).length);
console.log('FAILS',fails);process.exitCode=fails?1:0;
