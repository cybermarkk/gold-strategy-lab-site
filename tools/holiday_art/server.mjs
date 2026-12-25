import http from "node:http";import fs from "node:fs";import path from "node:path";
const T={".html":"text/html",".js":"text/javascript",".png":"image/png",".webp":"image/webp"};
http.createServer((q,r)=>{const u=new URL(q.url,"http://x");
 if(q.method==="POST"){const b=[];q.on("data",d=>b.push(d)).on("end",()=>{fs.writeFileSync(path.join("out",path.basename(u.pathname)),Buffer.concat(b));r.end("ok")});return}
 const f=path.join(process.cwd(),path.normalize(u.pathname));fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{"Content-Type":T[path.extname(f)]||"application/octet-stream"});r.end(e?"":d)})}).listen(8791,"127.0.0.1");
