import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function readData(file=path.join(ROOT,'data.js')){const box={};vm.runInNewContext(fs.readFileSync(file,'utf8')+';this.data=DATA;',box);return box.data;}
export function dimensions(b,ext){
 if(ext==='webp'){
  const type=b.toString('ascii',12,16);
  if(type==='VP8X')return [b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1];
  if(type==='VP8L'){const n=b.readUInt32LE(21);return [(n&16383)+1,((n>>>14)&16383)+1];}
  return [b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383];
 }
 throw Error('Unsupported picture type: '+ext);
}
export function mediaKeys(data){
 const pictures=new Set(),clips=new Set(),lotties=new Set();
 function walk(v,key='',parent={}){
  if(!v)return;
  if(Array.isArray(v)){
   if(key==='pics')v.forEach(k=>pictures.add(k));
   else if(key==='pages'&&Array.isArray(v[0]))v.forEach(p=>pictures.add(p[1]));
   else v.forEach(x=>walk(x,'',parent));
  }else if(typeof v==='object')for(const [k,x]of Object.entries(v))walk(x,k,v);
  else if(typeof v==='string'){
   if(['cover','img','imgp','poster','big','still'].includes(key)||parent.kind==='wipe'&&['a','b'].includes(key))pictures.add(v);
   if(key==='src')clips.add(v);
   if(key==='lottie')lotties.add(v);
  }
 }
 walk(data.CASES);return {pictures:[...pictures].sort(),clips:[...clips].sort(),lotties:[...lotties].sort()};
}
// Every media file the data names: pictures, clips and Lottie animations.
export function mediaFiles(keys){
 return [...keys.pictures.map(k=>k+'.webp'),...keys.clips.map(k=>k+'.mp4'),...keys.lotties.map(k=>k+'.json')];
}
export function pack(args=process.argv.slice(2)){
 let folder,output=path.join(ROOT,'dist'),dataFile=path.join(ROOT,'data.js'),review=false;
 for(let i=0;i<args.length;i++){
  const a=args[i];if(a==='--media')folder=args[++i];else if(a==='--out')output=path.resolve(args[++i]);else if(a==='--data')dataFile=path.resolve(args[++i]);else if(a==='--review')review=true;else throw Error('Unknown argument: '+a);
 }
 if(!folder)throw Error('Supply --media <folder>; the real project media must be available.');
 const data=readData(dataFile),keys=mediaKeys(data),pictures={},files=mediaFiles(keys);
 const missing=files.filter(f=>!fs.existsSync(path.join(folder,f)));
 if(missing.length)throw Error('Missing media keys in '+folder+': '+missing.join(', '));
 const dest=path.join(output,'media');
 const retained=fs.existsSync(dest)?fs.readdirSync(dest).filter(f=>!files.includes(f)).sort():[];
 for(const k of keys.pictures){const [width,height]=dimensions(fs.readFileSync(path.join(folder,k+'.webp')),'webp');pictures[k]={width,height,src:'media/'+k+'.webp'};}
 const font=fs.readFileSync(path.join(ROOT,'../../public/holding/fonts/outfit-latin-wght-normal.woff2')).toString('base64');
 const sceneCSS=fs.readFileSync(path.join(ROOT,'scenes/scenes.css'),'utf8'),sceneJS=fs.readFileSync(path.join(ROOT,'scenes/scenes.js'),'utf8');
 const css=['base.css','widgets.css','a.css','h.css'].map(f=>fs.readFileSync(path.join(ROOT,'css',f),'utf8')).join('\n')+'\n'+sceneCSS;
 // lottie-web's SVG player (vendor/README.md) runs ahead of the page's own script, which finds it as `lottie`.
 const player=fs.readFileSync(path.join(ROOT,'vendor/lottie_light.min.js'),'utf8').trim();
 const scripts=fs.readdirSync(path.join(ROOT,'src')).filter(f=>f.endsWith('.js')).sort().map(f=>fs.readFileSync(path.join(ROOT,'src',f),'utf8')).join('\n');
 const source=fs.readFileSync(dataFile,'utf8'),tokens=':root{'+Object.entries(data.tokens).map(([k,v])=>`--${k}:${v};`).join('')+'}',shell=fs.readFileSync(path.join(ROOT,'shell.html'),'utf8');
 const text=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),title=text(data.ui.title);
 const h1=text(typeof data.ui.landingTitle==='string'?data.ui.landingTitle:data.ui.landingTitle?.text??'');
 const render=review=>shell.replace('{{TITLE}}',()=>title).replace('{{H1}}',()=>h1).replace('{{FONT}}',()=>font).replace('{{TOKENS}}',()=>tokens).replace('{{CSS}}',()=>css).replace('{{JS}}',()=>`${player}\n(()=>{\n'use strict';\nconst PACKED_REVIEW=${review};\nconst PICTURES=${JSON.stringify(pictures)};\n${source}\n${sceneJS}\n${scripts}\n})();`);
 // The full page carries its title in the head; the body-only preview keeps it at its top.
 const body=render(true),full='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>'+title+'</title></head><body>'+render(review).replace(/^<title>[^<]*<\/title>\n?/,'')+'</body></html>';
 fs.mkdirSync(dest,{recursive:true});
 fs.writeFileSync(path.join(output,'retained-media.json'),JSON.stringify(retained,null,2)+'\n');
 if(retained.length)console.log('Unused existing media retained: '+retained.join(', '));
 for(const f of files)fs.copyFileSync(path.join(folder,f),path.join(dest,f));
 for(const [f,s]of [['case-studies.html',full],['preview-body.html',body]]){fs.writeFileSync(path.join(output,f),s);console.log(`${f}: ${Buffer.byteLength(s)} bytes`);}
 console.log(`${keys.pictures.length} pictures; ${keys.clips.length} clips; ${keys.lotties.length} animations; media ${files.reduce((n,f)=>n+fs.statSync(path.join(dest,f)).size,0)} bytes; font ${Buffer.from(font,'base64').length} bytes`);
 return {output,keys};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){try{pack();}catch(e){console.error(e.message);process.exitCode=1;}}
