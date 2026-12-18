// Builds prepare-data.html: one standalone page (works by double-click, no server) that turns the master Excel into data/master-data.pgv.
import fs from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const xlsx=await fs.readFile(new URL('web/vendor/xlsx.full.min.js',root),'utf8');
const core=(await fs.readFile(new URL('web/import-core.js',root),'utf8')).replace(/^export /gm,'');
const tpl=await fs.readFile(new URL('scripts/converter-worker.tpl.js',root),'utf8');
const worker=xlsx+'\n'+core+'\n'+tpl;
const page=(await fs.readFile(new URL('scripts/converter-page.tpl.html',root),'utf8')).replace('__WORKER_B64__',Buffer.from(worker,'utf8').toString('base64'));
await fs.writeFile(new URL('prepare-data.html',root),page);console.log('prepare-data.html built',Math.round(page.length/1024),'KB');
