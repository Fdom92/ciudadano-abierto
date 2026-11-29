import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { execFileSync } from 'node:child_process';
const files = {};
function collect(dir) {
  for (const item of readdirSync(dir, {withFileTypes:true})) {
    const path = join(dir, item.name);
    if (item.isDirectory()) collect(path);
    else files['/' + relative('web', path)] = readFileSync(path,'utf8');
  }
}
collect('web');
mkdirSync('dist/server', {recursive:true});
mkdirSync('dist/.openai', {recursive:true});
if(existsSync('.openai/hosting.json'))writeFileSync('dist/.openai/hosting.json',readFileSync('.openai/hosting.json'));
execFileSync('python3',['scripts/paquete.py']);
const zip=readFileSync('dist/codigo.zip').toString('base64');
writeFileSync('dist/server/index.js','const zip="'+zip+'";\nconst assets = '+JSON.stringify(files)+';\n'+readFileSync('service/api.mjs','utf8'));
