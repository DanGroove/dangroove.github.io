import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');

export async function serve(dist=path.join(ROOT,'dist'),port=0){
 dist=path.resolve(dist);
 const server=http.createServer((req,res)=>{
  let u;try{u=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);}catch{res.writeHead(400);res.end();return;}
  if(u==='/favicon.ico'){res.writeHead(204);res.end();return;}
  const media=u.startsWith('/media/'),root=media?path.join(dist,'media'):dist,rel=media?u.slice(7):u==='/'?'open-me.html':u.slice(1),file=path.resolve(root,rel);
  if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
  fs.stat(file,(err,st)=>{
   if(err||!st.isFile()){res.writeHead(404);res.end();return;}
   const headers={'Content-Type':({'.html':'text/html; charset=utf-8','.webp':'image/webp','.mp4':'video/mp4','.png':'image/png','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.json':'application/json; charset=utf-8','.md':'text/markdown; charset=utf-8'})[path.extname(file)]||'application/octet-stream','Accept-Ranges':'bytes','Cache-Control':'no-cache'};
   let start=0,end=st.size-1,status=200;
   if(req.headers.range){const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);if(!m){res.writeHead(416,{'Content-Range':'bytes */'+st.size});res.end();return;}if(!m[1]){start=Math.max(0,st.size-Number(m[2]));}else{start=Number(m[1]);if(m[2])end=Math.min(Number(m[2]),end);}if(start>end||start>=st.size){res.writeHead(416,{'Content-Range':'bytes */'+st.size});res.end();return;}status=206;headers['Content-Range']=`bytes ${start}-${end}/${st.size}`;}
   headers['Content-Length']=end-start+1;res.writeHead(status,headers);if(req.method==='HEAD'){res.end();return;}
   const stream=fs.createReadStream(file,{start,end});stream.on('error',()=>res.destroy());stream.pipe(res);res.on('close',()=>stream.destroy());
  });
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});
 return {server,base:'http://127.0.0.1:'+server.address().port,close:()=>new Promise(r=>{server.closeAllConnections();server.close(r);})};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 let dist=path.join(ROOT,'dist'),port=8700;const args=process.argv.slice(2);
 for(let i=0;i<args.length;i++){if(args[i]==='--dist')dist=path.resolve(args[++i]);else if(args[i]==='--port')port=Number(args[++i]);else throw Error('Unknown argument: '+args[i]);}
 const s=await serve(dist,port);console.log(s.base);for(const sig of ['SIGINT','SIGTERM'])process.on(sig,async()=>{await s.close();process.exit();});
}
