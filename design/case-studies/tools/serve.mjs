import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
export async function serve(root,port=0,noRange=false){
 root=path.resolve(root);
 const server=http.createServer((req,res)=>{
  const u=decodeURIComponent(req.url.split('?')[0]);const file=path.resolve(root,'.'+(u==='/'?'/case-studies.html':u));
  if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  fs.stat(file,(e,st)=>{
   if(e||!st.isFile()){res.writeHead(404);res.end();return;}
   const type={'.html':'text/html; charset=utf-8','.webp':'image/webp','.mp4':'video/mp4'}[path.extname(file)]||'application/octet-stream';
   const range=!noRange&&req.headers.range&&/bytes=(\d*)-(\d*)/.exec(req.headers.range);
   let stream;
   if(range){const a=+(range[1]||0),b=range[2]?Math.min(+range[2],st.size-1):st.size-1;res.writeHead(206,{'Content-Type':type,'Content-Range':`bytes ${a}-${b}/${st.size}`,'Content-Length':b-a+1,'Accept-Ranges':'bytes'});stream=fs.createReadStream(file,{start:a,end:b});}
   else{res.writeHead(200,{'Content-Type':type,'Content-Length':st.size,...(noRange?{}:{'Accept-Ranges':'bytes'})});stream=fs.createReadStream(file);}
   stream.pipe(res);res.on('close',()=>stream.destroy());
  });
 });
 await new Promise(r=>server.listen(port,'127.0.0.1',r));
 return {server,base:`http://127.0.0.1:${server.address().port}`,close:()=>new Promise(r=>server.close(r))};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await serve(process.argv[2]||'.',+(process.argv[3]||8765),process.env.NORANGE==='1');
