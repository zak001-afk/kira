// node render.js <dossier> [workers]            -> toutes les images
// node render.js <dossier> 1 t1,t2,...           -> images de controle
const{chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');
const out=process.argv[2],nw=+process.argv[3]||4,ts=process.argv[4]&&process.argv[4].split(',').map(Number);fs.mkdirSync(out,{recursive:true});
(async()=>{const srv=http.createServer((q,r)=>{const f=path.join(__dirname,path.basename(q.url)||'index.html');fs.readFile(f,(e,d)=>{r.writeHead(e?404:200,{'content-type':f.endsWith('js')?'text/javascript':f.endsWith('html')?'text/html':'font/woff2'});r.end(d)})}).listen(0);
const list=ts||[...Array(1800).keys()].map(i=>i/30);let next=0;
await Promise.all([...Array(nw)].map(async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto(`http://127.0.0.1:${srv.address().port}/index.html`);await p.evaluate(()=>init());
 while(next<list.length){const i=next++;const u=await p.evaluate(t=>{const g=c.getContext('2d',{willReadFrequently:true});render(g,t);return c.toDataURL('image/jpeg',.94)},list[i]);fs.writeFileSync(`${out}/${String(i).padStart(5,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'))}
 await b.close()}));srv.close()})()
