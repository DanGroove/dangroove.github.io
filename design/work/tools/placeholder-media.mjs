import fs from 'node:fs';
import path from 'node:path';
import {ROOT} from './pack.mjs';

// Test-only media: a 2 x 2 grey WebP, a 0.2 second 16 x 16 H.264 MP4 and an empty 16 x 16 Lottie.
const WEBP=Buffer.from('UklGRiQAAABXRUJQVlA4IBgAAABQAQCdASoCAAIAAgA0JaQABHQAAORAAAA=','base64');
const MP4=Buffer.from('AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAAMMbW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAAMgAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAlt0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAAMgAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAABAAAAAQAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAADIAAAAAAABAAAAAAHTbWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAAAoAAAACABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABfm1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAT5zdGJsAAAAvnN0c2QAAAAAAAAAAQAAAK5hdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAABAAEABIAAAASAAAAAAAAAABDExhdmMgbGlieDI2NAAAAAAAAAAAAAAAAAAAAAAAAAAAGP//AAAANGF2Y0MBZAAK/+EAF2dkAAqs2V7ARAAAAwAEAAADAFA8SJZYAQAGaOvjyyLA/fj4AAAAABBwYXNwAAAAAQAAAAEAAAAUYnRydAAAAAAAAHBYAABwWAAAABhzdHRzAAAAAAAAAAEAAAACAAAEAAAAABRzdHNzAAAAAAAAAAEAAAABAAAAHHN0c2MAAAAAAAAAAQAAAAEAAAACAAAAAQAAABxzdHN6AAAAAAAAAAAAAAACAAACwwAAAAwAAAAUc3RjbwAAAAAAAAABAAADPAAAAD11ZHRhAAAANW1ldGEAAAAAAAAAIWhkbHIAAAAAAAAAAG1kaXJhcHBsAAAAAAAAAAAAAAAACGlsc3QAAAAIZnJlZQAAAtdtZGF0AAACrgYF//+q3EXpvebZSLeWLNgg2SPu73gyNjQgLSBjb3JlIDE2NCByMzEwOCAzMWUxOWY5IC0gSC4yNjQvTVBFRy00IEFWQyBjb2RlYyAtIENvcHlsZWZ0IDIwMDMtMjAyMyAtIGh0dHA6Ly93d3cudmlkZW9sYW4ub3JnL3gyNjQuaHRtbCAtIG9wdGlvbnM6IGNhYmFjPTEgcmVmPTMgZGVibG9jaz0xOjA6MCBhbmFseXNlPTB4MzoweDExMyBtZT1oZXggc3VibWU9NyBwc3k9MSBwc3lfcmQ9MS4wMDowLjAwIG1peGVkX3JlZj0xIG1lX3JhbmdlPTE2IGNocm9tYV9tZT0xIHRyZWxsaXM9MSA4eDhkY3Q9MSBjcW09MCBkZWFkem9uZT0yMSwxMSBmYXN0X3Bza2lwPTEgY2hyb21hX3FwX29mZnNldD0tMiB0aHJlYWRzPTEgbG9va2FoZWFkX3RocmVhZHM9MSBzbGljZWRfdGhyZWFkcz0wIG5yPTAgZGVjaW1hdGU9MSBpbnRlcmxhY2VkPTAgYmx1cmF5X2NvbXBhdD0wIGNvbnN0cmFpbmVkX2ludHJhPTAgYmZyYW1lcz0zIGJfcHlyYW1pZD0yIGJfYWRhcHQ9MSBiX2JpYXM9MCBkaXJlY3Q9MSB3ZWlnaHRiPTEgb3Blbl9nb3A9MCB3ZWlnaHRwPTIga2V5aW50PTI1MCBrZXlpbnRfbWluPTEwIHNjZW5lY3V0PTQwIGludHJhX3JlZnJlc2g9MCByY19sb29rYWhlYWQ9NDAgcmM9Y3JmIG1idHJlZT0xIGNyZj0yMy4wIHFjb21wPTAuNjAgcXBtaW49MCBxcG1heD02OSBxcHN0ZXA9NCBpcF9yYXRpbz0xLjQwIGFxPTE6MS4wMACAAAAADWWIhAA7//73Tr8CCdkAAAAIQZohbEN//uA=','base64');
const LOTTIE=Buffer.from(JSON.stringify({v:'5.7.4',fr:30,ip:0,op:30,w:16,h:16,nm:'placeholder',ddd:0,assets:[],layers:[]}));
const args=process.argv.slice(2);
if(args.length!==1)throw Error('Usage: node placeholder-media.mjs <folder>');
const folder=path.resolve(args[0]),data=JSON.parse(fs.readFileSync(path.join(ROOT,'data.json'),'utf8')),files=new Set();
// Keep this file list in step with pack.mjs.
for(const job of data.jobs)for(const part of job.parts){
 for(const name of part.pics)files.add(name+'.webp');
 for(const view of part.book?.views||[])for(const name of view.pics)files.add(name+'.webp');
 if(part.clip)files.add(part.clip);
 for(const clip of part.clips||[])if(clip)files.add(clip);
 for(const motion of part.lotties||[])if(motion)files.add(motion);
 for(const loop of [...(part.loops||[]),...(part.loopsBig||[])])if(loop)files.add(loop);
}
fs.mkdirSync(folder,{recursive:true});
let written=0;
for(const file of files){
 const target=path.join(folder,file);
 if(fs.existsSync(target))continue;
 fs.mkdirSync(path.dirname(target),{recursive:true});
 try{fs.writeFileSync(target,file.endsWith('.webp')?WEBP:file.endsWith('.json')?LOTTIE:MP4,{flag:'wx'});written++;}catch(error){if(error.code!=='EEXIST')throw error;}
}
console.log('Wrote '+written+' placeholder files; skipped '+(files.size-written)+' existing files. Test builds only.');
