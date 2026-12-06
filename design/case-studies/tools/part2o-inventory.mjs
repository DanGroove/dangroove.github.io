import {fs,path,OUT,save} from './part2o-lib.mjs';
import {ROOT,mediaKeys,readData} from './pack.mjs';
import {createHash} from 'node:crypto';
const keys=mediaKeys(readData()),expected=new Set([...keys.pictures.map(k=>k+'.webp'),...keys.clips.map(k=>k+'.mp4')]),old=fs.readdirSync(path.join(OUT,'before/media')),removed=[];
for(const name of old)if(!expected.has(name)){const file=path.join(ROOT,'dist/media',name);if(fs.existsSync(file)){fs.unlinkSync(file);removed.push(name);}}
const digest=file=>createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const original=path.resolve(OUT,'../ref2/media'),compared=old.map(name=>({name,same:digest(path.join(original,name))===digest(path.join(OUT,'before/media',name))}));
save('inventory',{removed,originalMediaComparisons:compared,failures:compared.filter(r=>!r.same)});
console.log(JSON.stringify({removed:removed.length,originalCompared:compared.length,originalChanged:compared.filter(r=>!r.same).length}));
