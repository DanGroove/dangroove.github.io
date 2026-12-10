import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=f=>fs.readFileSync(f,'utf8');
const safe=v=>JSON.stringify(v).replace(/\bAi\b/g,'\\u0041i').replace(/</g,'\\u003c').replace(/[\u007f-\uffff]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'));
export function pack(args=process.argv.slice(2)){
 let out=path.join(ROOT,'dist'),media=null,review=false,cards=null,makeCards=false;
 for(let i=0;i<args.length;i++){if(args[i]==='--out')out=path.resolve(args[++i]);else if(args[i]==='--media')media=path.resolve(args[++i]);else if(args[i]==='--cards')cards=path.resolve(args[++i]);else if(args[i]==='--make-cards')makeCards=true;else if(args[i]==='--review')review=true;else throw Error('Unknown argument: '+args[i]);}
 if(!media)throw Error('--media needs a folder');if(cards&&makeCards)throw Error('Choose --cards or --make-cards');
 const data=JSON.parse(read(path.join(ROOT,'data.json'))),sizes=data.pictureSizes,files=new Set(),loops=new Set();
 for(const j of data.jobs)for(const p of j.parts){for(const n of p.pics)files.add(n+'.webp');for(const v of p.book?.views||[])for(const n of v.pics)files.add(n+'.webp');if(p.clip)files.add(p.clip);for(const clip of p.clips||[])if(clip)files.add(clip);for(const motion of p.lotties||[])if(motion)files.add(motion);for(const loop of [...(p.loops||[]),...(p.loopsBig||[])])if(loop){files.add(loop);loops.add(loop);}}
 const missing=[...files].filter(n=>!fs.existsSync(path.join(media,n))||n.endsWith('.webp')&&!loops.has(n)&&!sizes[n.slice(0,-5)]);if(missing.length)throw Error('Missing media: '+missing.join(', '));
 // Animated loops play from their own files and get no small card.
 const pictures=[...files].filter(n=>n.endsWith('.webp')&&!loops.has(n)),cardNames=[];
 // Long pages in device/email faces are cropped at the top. Keep enough pixels
 // along the side filling that face: 352 covers a 146 CSS px road face at 2.4.
 // Natural/contain pictures keep their existing 292-long recipe.
 const cropped=new Set();
 for(const j of data.jobs)for(const p of j.parts)if(p.kind==='long'&&p.pics[0]&&['screen','phone','tv','email'].includes(p.objects?.[0]||p.object))cropped.add(p.pics[0]+'.webp');
 const cardSize=(file,full)=>{const scale=Math.min(1,(cropped.has(file)?352:292)/(cropped.has(file)?Math.min(full.w,full.h):Math.max(full.w,full.h)));return {w:Math.round(full.w*scale),h:Math.round(full.h*scale)};};
 // Credential inspection is a preflight: no output, including directories, is written first.
 if(makeCards){const labelled=[...files].filter(n=>{const b=fs.readFileSync(path.join(media,n));return ['com.anthropic.claude.provided','jumdc2pa'].some(m=>b.includes(Buffer.from(m)));});if(labelled.length)throw Error('Content Credential; cannot make cards: '+labelled.join(', '));}
 const dimensions=file=>{const [format,width,height]=execFileSync('identify',['-format','%m %w %h',file],{encoding:'utf8'}).trim().split(/\s+/);return{format,w:+width,h:+height};};
 if(cards){const wrong=[];for(const file of pictures){const source=path.join(cards,file),full=dimensions(path.join(media,file));if(!fs.existsSync(source)){wrong.push(file+' (missing)');continue;}const small=dimensions(source),target=cardSize(file,full),side=cropped.has(file)?'min':'max';if(Math[side](small.w,small.h)!==Math[side](target.w,target.h)||small.format!=='WEBP'||Math.abs(small.w-target.w)>1||Math.abs(small.h-target.h)>1)wrong.push(file+' (dimensions/proportions)');else cardNames.push(file.slice(0,-5));}if(wrong.length)throw Error('Invalid card files: '+wrong.join(', '));}
 if(makeCards)cardNames.push(...pictures.map(n=>n.slice(0,-5)));
 const font=fs.readFileSync(path.join(ROOT,'pieces/holding/fonts/outfit-latin-wght-normal.woff2')).toString('base64');
 const chips=Object.entries(data.clients).flatMap(([k,v])=>[['chip-'+k,v.chip],['chip-'+k+'-text',v.tx]]);
 let css='@font-face{font-family:Outfit;src:url(data:font/woff2;base64,'+font+') format("woff2");font-weight:100 900;font-style:normal;font-display:block;}\n:root{'+[...Object.entries(data.tokens),...chips].map(([k,v])=>'--'+k+':'+v+';').join('')+'}\n';
 for(const f of ['base.css','winds.css'])css+=read(path.join(ROOT,'css',f))+'\n';
 const blocks=['window.WK_DATA='+safe(data)+';window.WK_SIZES=window.WK_DATA.pictureSizes;window.WK_REVIEW='+review+';window.WK_CARDS='+safe(cardNames)+';',...['mark.js','core.js','address.js','paper.js','open.js','winds.js','start.js'].map(f=>read(path.join(ROOT,'src',f)))];
 const body='<title>'+data.words.document.cross+'</title>\n<style>\n'+css+'</style>\n'+read(path.join(ROOT,'shell.html')).replace('{{title}}',data.words.title.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'))+'\n'+blocks.map(s=>'<script>\n'+s.replace(/<\/script/gi,'<\\/script')+'\n</script>').join('\n');
 fs.rmSync(path.join(out,'media'),{recursive:true,force:true});fs.rmSync(path.join(out,'pieces'),{recursive:true,force:true});
 fs.mkdirSync(path.join(out,'media'),{recursive:true});for(const f of files)fs.copyFileSync(path.join(media,f),path.join(out,'media',f));
 fs.cpSync(path.join(ROOT,'pieces'),path.join(out,'pieces'),{recursive:true});
 if(cardNames.length){fs.mkdirSync(path.join(out,'media','card'),{recursive:true});for(const name of cardNames){const file=name+'.webp',dest=path.join(out,'media','card',file);if(cards)fs.copyFileSync(path.join(cards,file),dest);else {const full=dimensions(path.join(media,file)),target=cardSize(file,full);if(target.w===full.w&&target.h===full.h)fs.copyFileSync(path.join(media,file),dest);else execFileSync('convert',[path.join(media,file),'-resize',cropped.has(file)?target.w+'x'+target.h+'!':'292x292>','-quality','82',dest]);}}}else fs.rmSync(path.join(out,'media','card'),{recursive:true,force:true});
 fs.writeFileSync(path.join(out,'work.html'),body);fs.writeFileSync(path.join(out,'open-me.html'),'<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"></head><body>\n'+body+'\n</body></html>\n');
 console.log('Packed '+data.jobs.length+' jobs, '+data.jobs.reduce((n,j)=>n+j.parts.length,0)+' parts, '+files.size+' media files into '+out);return {out};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))try{pack();}catch(e){console.error('Pack: '+e.message);process.exitCode=1;}
