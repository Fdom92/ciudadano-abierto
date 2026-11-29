import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, sep } from 'node:path';
const root=fileURLToPath(new URL('../web/',import.meta.url));
const types={html:'text/html',css:'text/css',js:'text/javascript',json:'application/json',md:'text/plain'};
const port=Number(process.env.PORT || process.argv[process.argv.indexOf('--port')+1])||3000;
createServer(async(req,res)=>{
  try{
    const path=new URL(req.url,'http://localhost').pathname;
    const file=resolve(root,'.'+(path==='/'?'/index.html':path));
    if(!file.startsWith(resolve(root)+sep))throw Error();
    if(path==='/descarga.zip'){
      const bytes=await readFile(new URL('../dist/codigo.zip',import.meta.url));
      res.writeHead(200,{'Content-Type':'application/zip'});res.end(bytes);return;
    }
    const content=await readFile(file);
    res.writeHead(200,{'Content-Type':(types[file.split('.').at(-1)]||'text/plain')+'; charset=utf-8'});res.end(content);
  }catch{res.writeHead(404);res.end('Recurso no encontrado');}
}).listen(port,'0.0.0.0');
