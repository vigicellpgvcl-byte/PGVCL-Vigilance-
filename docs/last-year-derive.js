// Static (GitHub Pages) mode only: builds the FY 2025-26 comparison blocks from an uploaded FY 2025-26 master.
// Annual targets stay as approved; checked / detected / assessment are recalculated from the uploaded rows.
import {exclusionReason} from './report-scope.js';
import {cumulativeReports} from './cumulative-reports.js';
import {fiscalMonths} from './year-comparison.js';
const KEYS=['checked','sheets','detected','assessment'];
export function deriveLastYear(rows,approved,meta={}){
 const prev=fiscalMonths(2025),now=fiscalMonths(2026),valid=rows.filter(r=>!exclusionReason(r)&&prev.includes(r.prm));
 if(!valid.length)throw Error('No FY 2025–26 PRM rows were found in the uploaded file.');
 const monthly=prev.map((p,i)=>{const mapped=valid.filter(r=>r.prm===p).map(r=>({...r,prm:now[i]})),res=cumulativeReports(mapped,{guvnlTargets:null,checkingSheets:'detected',approvedPosts:false}),out={};
  for(const type of ['guvnl','corp','om'])out[type]=res.reports.find(r=>r.type===type).circles.map(c=>({code:c.code,checked:c.checked||0,sheets:c.sheets||0,detected:c.detected||0,assessment:c.assessment||0}));return out;});
 const annual=structuredClone(approved);
 for(const report of annual.reports){
  const types=report.type==='all'?['guvnl','corp','om']:[report.type];
  for(const row of report.circles){for(const k of KEYS)row[k]=monthly.reduce((s,m)=>s+types.reduce((n,t)=>n+(m[t].find(r=>r.code===row.code)?.[k]||0),0),0);row.detectionRate=row.checked?row.detected/row.checked:null;row.targetRate=row.target?row.assessment/row.target:null;}
  const total={sr:'',code:'TOTAL',subtotal:true};for(const k of ['target',...KEYS])total[k]=report.circles.reduce((n,r)=>n+(r[k]||0),0);total.detectionRate=total.checked?total.detected/total.checked:null;total.targetRate=total.target?total.assessment/total.target:null;
  report.total=total;report.rows=[...report.circles,total];
 }
 annual.source={fileName:meta.fileName||'Uploaded FY 2025–26 master',sheetName:meta.sheetName||'MASTER DATA',range:'Calculated from the uploaded FY 2025–26 master; annual targets as approved'};
 return {annual,monthly};
}
