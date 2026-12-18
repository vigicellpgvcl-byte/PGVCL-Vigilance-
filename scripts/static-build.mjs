// Builds the GitHub Pages version into docs/ (static files only, no server).
import fs from 'node:fs/promises';import zlib from 'node:zlib';import crypto from 'node:crypto';
import {COLUMNS,normalizeSheet} from '../web/import-core.js';
import {DEFAULT_TARGET_SETTINGS} from '../web/target-settings.js';
const root=new URL('../',import.meta.url),web=new URL('web/',root),out=new URL('docs/',root);
// Keep an existing data file when rebuilding, so a monthly upload is never overwritten by a rebuild.
let keep=null;try{keep=await fs.readFile(new URL('data/master-data.pgv',out));}catch{}
let keepTargets=null;try{keepTargets=await fs.readFile(new URL('data/targets.json',out));}catch{}
await fs.rm(out,{recursive:true,force:true});await fs.mkdir(new URL('data/',out),{recursive:true});
for(const f of await fs.readdir(web,{recursive:true,withFileTypes:true})){if(f.isDirectory())continue;const rel=(f.parentPath||f.path).replace(web.pathname,'').replace(/^\//,'');const dest=new URL((rel?rel+'/':'')+f.name,out);await fs.mkdir(new URL('./',dest),{recursive:true});await fs.copyFile(new URL((rel?rel+'/':'')+f.name,web),dest);}
// Admin-only server pages are not part of the static site.
for(const f of ['update.html','update.js','comparison-update.html','comparison-update.js','edit-targets.html','edit-targets.js','import-worker.js','records.json.gz','logo-source.txt'])await fs.rm(new URL(f,out),{force:true});
await fs.copyFile(new URL('static/static-shim.js',root),new URL('static-shim.js',out));
const routes={'complete-cases':'complete-cases.html','year-comparison':'year-comparison.html'};
for(const f of (await fs.readdir(out)).filter(n=>n.endsWith('.html'))){let h=await fs.readFile(new URL(f,out),'utf8');
 h=h.replace(/(href|src)="\/(complete-cases|year-comparison)(?=[?"])/g,(m,a,r)=>`${a}="./${routes[r]}`).replace(/(href|src)="\/(?!\/)/g,'$1="./');
 h=h.replace(/<head>/i,'<head><script src="./static-shim.js"></script>');await fs.writeFile(new URL(f,out),h);}
let rp=await fs.readFile(new URL('report-presentation.js',out),'utf8');rp=rp.replaceAll("'/complete-cases?","'./complete-cases.html?").replace("'/year-comparison'","'./year-comparison.html'");await fs.writeFile(new URL('report-presentation.js',out),rp);
// Starter data (one demo row) so the site opens before the first real upload.
if(keep)await fs.writeFile(new URL('data/master-data.pgv',out),keep);else{
 const gz=await fs.readFile(new URL('records.json.gz',web)),payload=JSON.parse(zlib.gunzipSync(gz));
 const {metadata}=normalizeSheet({getCell:(r,c)=>r===0?COLUMNS[c]?.[1]:payload.rows[r-1]?.[c],lastRow:payload.rows.length,fileName:'Demo data - upload your master',sheetName:'MASTER DATA'});
 metadata.fields=payload.fields;metadata.asOf=payload.asOf;metadata.compressedBytes=gz.length;metadata.sha256=crypto.createHash('sha256').update(gz).digest('hex');
 const m=Buffer.from(JSON.stringify(metadata)),h=Buffer.alloc(4);h.writeUInt32BE(m.length);await fs.writeFile(new URL('data/master-data.pgv',out),Buffer.concat([h,m,gz]));}
await fs.writeFile(new URL('data/targets.json',out),keepTargets||JSON.stringify(DEFAULT_TARGET_SETTINGS));
await fs.writeFile(new URL('.nojekyll',out),'');
console.log('Static site built in docs/');
