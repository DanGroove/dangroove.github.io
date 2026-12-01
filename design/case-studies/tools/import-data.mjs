import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {ROOT,readData} from './pack.mjs';
const args=process.argv.slice(2),file=args[args.indexOf('--source')+1];
if(!args.includes('--source')||!file)throw Error('Use --source <design data script> [--check]');
const box={};vm.runInNewContext(fs.readFileSync(file,'utf8')+';this.records={CASES,CLIENTS,CRAFTS};',box);
const incoming=JSON.parse(JSON.stringify(box.records)),data=readData();
// Scene choices belong to the build data and survive a later content hand-off.
incoming.CASES=incoming.CASES.map(c=>{
 const previous=data.CASES.find(old=>old.id===c.id)?.scene;
 return c.scene||!previous||!c.cover?c:{...c,scene:{...previous,pics:[c.cover,...previous.pics.slice(1)]}};
});
if(args.includes('--check')){
 const same=JSON.stringify(incoming.CASES)===JSON.stringify(data.CASES);console.log(`${incoming.CASES.length} projects; ${incoming.CASES.reduce((n,c)=>n+c.layers.length,0)} layers; project records identical: ${same}`);if(!same)process.exitCode=1;
}else{
 data.CASES=incoming.CASES;data.ROW=incoming.CASES.map(c=>c.id);data.CRAFTS=incoming.CRAFTS;data.CLIENTS=incoming.CLIENTS;
 for(const[k,c]of Object.entries(data.CLIENTS)){data.tokens['client-'+k]=c.chip;data.tokens['client-'+k+'-text']=c.tx;c.chip='var(--client-'+k+')';c.tx='var(--client-'+k+'-text)';}
 const source=JSON.stringify(data,null,2).replace(/[\u007f-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
 fs.writeFileSync(path.join(ROOT,'data.js'),'// Project records follow the hand-off shape. All page vocabulary and colours live here.\nconst DATA = '+source+';\n');
 console.log(`Imported ${data.CASES.length} projects; pack and run the checks next.`);
}
