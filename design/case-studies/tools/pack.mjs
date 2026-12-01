import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import {fileURLToPath} from 'node:url';
export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
export function readData(){const box={};vm.runInNewContext(fs.readFileSync(path.join(ROOT,'data.js'),'utf8')+';this.data=DATA;',box);return box.data;}
export function dimensions(b,ext){
  if(ext==='png')return [b.readUInt32BE(16),b.readUInt32BE(20)];
  if(ext==='gif')return [b.readUInt16LE(6),b.readUInt16LE(8)];
  if(ext==='webp'){
    const type=b.toString('ascii',12,16);
    if(type==='VP8X')return [b.readUIntLE(24,3)+1,b.readUIntLE(27,3)+1];
    if(type==='VP8L'){const n=b.readUInt32LE(21);return [(n&16383)+1,((n>>>14)&16383)+1];}
    return [b.readUInt16LE(26)&16383,b.readUInt16LE(28)&16383];
  }
  if(ext==='jpg'||ext==='jpeg'){
    let p=2;while(p<b.length){if(b[p++]!==255)continue;const m=b[p++],len=b.readUInt16BE(p);if([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(m))return [b.readUInt16BE(p+5),b.readUInt16BE(p+3)];p+=len;}
  }
  throw Error('Unsupported raster dimensions: '+ext);
}
export function pack(args=process.argv.slice(2)){
  const data=readData(),pictures={},source=fs.readFileSync(path.join(ROOT,'data.js'),'utf8');
  let folder;for(let i=0;i<args.length;i++){if(args[i]==='--pictures')folder=args[++i];else if(args[i]!=='--review')throw Error('Unknown argument: '+args[i]);}
  if(folder)for(const name of fs.readdirSync(folder).sort()){
    const ext=path.extname(name).slice(1).toLowerCase(),key=path.basename(name,path.extname(name));
    if(!['svg','png','webp','jpg','jpeg','gif'].includes(ext))continue;
    const b=fs.readFileSync(path.join(folder,name));
    if(ext==='svg'){let svg=b.toString('utf8').replace(/<\?xml[^>]*>|<!DOCTYPE[^>]*>/g,'');const view=svg.match(/viewBox=["']([^"']+)/)?.[1].trim().split(/[ ,]+/).map(Number);pictures[key]={svg,width:view?.[2]||1,height:view?.[3]||1};}
    else {const [width,height]=dimensions(b,ext);pictures[key]={width,height,src:`data:image/${ext==='jpg'?'jpeg':ext};base64,${b.toString('base64')}`};}
  }
  const font=fs.readFileSync(path.join(ROOT,'../../public/holding/fonts/outfit-latin-wght-normal.woff2')).toString('base64');
  const css=['base.css','widgets.css','a.css','h.css'].map(f=>fs.readFileSync(path.join(ROOT,'css',f),'utf8')).join('\n');
  const scripts=fs.readdirSync(path.join(ROOT,'src')).filter(f=>f.endsWith('.js')).sort().map(f=>fs.readFileSync(path.join(ROOT,'src',f),'utf8')).join('\n');
  const tokens=':root{'+Object.entries(data.tokens).map(([k,v])=>`--${k}:${v};`).join('')+'}';
  const shell=fs.readFileSync(path.join(ROOT,'shell.html'),'utf8');
  const render=review=>shell.replace('{{TITLE}}',()=>data.ui.title).replace('{{FONT}}',()=>font).replace('{{TOKENS}}',()=>tokens).replace('{{CSS}}',()=>css).replace('{{JS}}',()=>`(()=>{\n'use strict';\nconst PACKED_REVIEW=${review};\nconst PICTURES=${JSON.stringify(pictures).replace(/<\/script/gi,'<\\/script')};\n${source}\n${scripts}\n})();`);
  const body=render(true),full='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"></head><body>'+render(args.includes('--review'))+'</body></html>';
  fs.mkdirSync(path.join(ROOT,'dist'),{recursive:true});
  for(const [f,s] of [['case-studies.html',full],['preview-body.html',body]]){fs.writeFileSync(path.join(ROOT,'dist',f),s);console.log(`${f}: ${Buffer.byteLength(s)} bytes`);}
  console.log(`${Object.keys(pictures).length} pictures; font ${Buffer.from(font,'base64').length} bytes; CSS ${Buffer.byteLength(css)} bytes; scripts ${Buffer.byteLength(source+scripts)} bytes`);
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))pack();
