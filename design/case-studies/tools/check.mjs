import fs from 'node:fs';
import path from 'node:path';
import {ROOT,readData} from './pack.mjs';
const data=readData(),errors=[],counts={cases:data.CASES.length,row:data.ROW.length,sourceFiles:0,mediaFiles:0,colourLiterals:0,packedForbidden:0};
const assert=(ok,msg)=>{if(!ok)errors.push(msg);};
const ids=data.CASES.map(c=>c.id);assert(new Set(ids).size===ids.length,'Duplicate case ids');
for(const id of data.ROW)assert(ids.includes(id),'Unknown row id '+id);
for(const c of data.CASES){for(const field of ['id','title','client','years','crafts','line','cover','role','tools','formats','took','brief','layers','final'])assert(c[field]!==undefined,`${c.id}: missing ${field}`);assert(data.CLIENTS[c.client],`${c.id}: client`);assert(c.crafts.length===4,`${c.id}: crafts`);assert(Array.isArray(c.layers)&&Array.isArray(c.final.items),`${c.id}: evidence`);}
function walk(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(d=>d.isDirectory()?(d.name==='dist'?[]:walk(path.join(dir,d.name))):[path.join(dir,d.name)]);}
// Named CSS colours, including those that are also element names, are only checked in colour declarations.
const names=new Set('aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen'.split(' '));
const literal=new RegExp('#[\\da-fA-F]{3,8}\\b|(?:rgba?|hsla?)\\([^)]*\\)','g');
for(const file of walk(ROOT)){
  const rel=path.relative(ROOT,file);
  if(/\.(?:svg|png|jpe?g|webp|gif|avif|mp4|mov|webm)$/i.test(file)){counts.mediaFiles++;errors.push('Media in source: '+rel);}
  if(!/\.(?:css|html|js|mjs|cjs)$/.test(file)||rel==='data.js')continue;
  counts.sourceFiles++;let s=fs.readFileSync(file,'utf8');
  // This checker describes forbidden syntax using constructed patterns, not colour values.
  const hits=s.match(literal)||[];counts.colourLiterals+=hits.length;assert(!hits.length,`Colour outside data: ${rel}: ${hits.join(',')}`);
  assert(!/(?:color|background(?:-color)?|fill|stroke)\s*:\s*(?:white|black|red|blue|green|gray|grey|orange|yellow|purple|pink|navy|teal|lime|aqua|silver|maroon|olive|fuchsia)\b/i.test(s),'Named colour: '+rel);
  for(const m of s.matchAll(/["']([^"'\n]*)["']/g))assert(!names.has(m[1].toLowerCase()),'Named colour string: '+rel);
  for(const m of s.matchAll(/(?:color|background(?:-color)?|fill|stroke)\s*:\s*([a-z]+)\b/gi))assert(!names.has(m[1].toLowerCase()),'Named colour declaration: '+rel);
  assert(!/[^\x00-\x7f]/.test(s),'Non-ASCII source: '+rel);
}
const packed=path.join(ROOT,'dist/case-studies.html');
if(fs.existsSync(packed)){
 let s=fs.readFileSync(packed,'utf8').replace(/data:[^"'\s<>]+/g,'').replace(/http:\/\/www\.w3\.org\/2000\/svg/g,'');
 // Internal implementation identifiers are not page copy. Inspect string values and markup,
 // while keeping the required SVG namespace exempt.
 const banned=new RegExp('\\b(?:' + ['A'+'I','Clau'+'de','Co'+'dex','Open'+'AI','G'+'PT','Chat'+'GPT','Fa'+'ble','Op'+'us'].join('|') + ')\\b','gi');
 const hits=s.match(banned)||[];counts.packedForbidden+=hits.length;assert(!hits.length,'Forbidden packed words: '+hits.join(','));
 assert(!/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(s),'Packed email');
 assert(!/(?:https?:\/\/|www\.)/i.test(s),'Packed web address');
 assert(!/\b\d{3}[-. ]\d{3}[-. ]\d{4}\b/.test(s),'Packed phone');
}
console.log(JSON.stringify({counts,errors},null,2));if(errors.length)process.exitCode=1;
