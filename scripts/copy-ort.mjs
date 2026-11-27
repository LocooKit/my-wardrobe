import {mkdir,copyFile,readdir} from 'node:fs/promises';
await mkdir('public/ort',{recursive:true});
for(const f of await readdir('node_modules/onnxruntime-web/dist')) if(f.startsWith('ort-wasm')&&(f.endsWith('.wasm')||f.endsWith('.mjs'))) await copyFile('node_modules/onnxruntime-web/dist/'+f,'public/ort/'+f);
