import fs from 'node:fs';
import path from 'node:path';
import {OUT} from './part2o-lib.mjs';
const original=path.resolve(OUT,'../ref2/media'),folder=path.join(OUT,'media-pack');
fs.mkdirSync(folder,{recursive:true});
for(const name of fs.readdirSync(original)){
 const target=path.join(name==='spa-s6.webp'?path.join(OUT,'media'):original,name),dest=path.join(folder,name);
 if(fs.existsSync(dest))continue;
 fs.symlinkSync(target,dest);
}
console.log('Linked '+fs.readdirSync(folder).length+' files; gallery override in '+path.join(OUT,'media'));
