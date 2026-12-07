import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
export async function serve(root) {
 const server=http.createServer((req,res)=>{
  const file=path.join(root,new URL(req.url,'http://localhost').pathname);
  if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  const size=fs.statSync(file).size,headers={'Accept-Ranges':'bytes','Cache-Control':'no-store','Content-Type':file.endsWith('.mp4')?'video/mp4':file.endsWith('.html')?'text/html':file.endsWith('.webp')?'image/webp':'application/octet-stream'};
  if(req.headers.range){const m=/bytes=(\d+)-(\d*)/.exec(req.headers.range),start=Number(m?.[1]||0),end=m?.[2]?Math.min(size-1,Number(m[2])):size-1;res.writeHead(206,{...headers,'Content-Range':`bytes ${start}-${end}/${size}`,'Content-Length':end-start+1});fs.createReadStream(file,{start,end}).pipe(res);}
  else {res.writeHead(200,{...headers,'Content-Length':size});fs.createReadStream(file).pipe(res);}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 return {base:`http://127.0.0.1:${server.address().port}/case-studies.html`,close:async()=>{server.closeAllConnections();await new Promise(r=>server.close(r));}};
}
