import type {Point} from './stats';
import {formatPct} from './stats';

type RecordSet = Record<string,string|number>[];
export const safeCell = (value: string|number|undefined) =>
  typeof value==='string' && /^[\s\u0000-\u001f]*[=+\-@＝＋－＠]|^[\t\r\n]/u.test(value) ? "'"+value : value ?? '';
export function csv(rows:RecordSet) {
  const headers=[...new Set(rows.flatMap(r=>Object.keys(r)))];
  const quote=(s:string|number|undefined)=>'"'+String(safeCell(s)).replaceAll('"','""')+'"';
  return '\uFEFF'+[headers.map(quote),...rows.map(r=>headers.map(k=>quote(r[k])))].map(r=>r.join(';')).join('\r\n');
}
export function download(data:Blob|string,name:string) {
  const href=typeof data==='string'?data:URL.createObjectURL(data);
  const link=document.createElement('a');
  link.href=href;
  link.download=name;
  link.click();
  if (typeof data!=='string') setTimeout(()=>URL.revokeObjectURL(href),1000);
}
export async function exportFile(rows:RecordSet,format:'csv'|'json'|'xlsx',name:string) {
  if (format==='csv') return download(new Blob([csv(rows)],{type:'text/csv;charset=utf-8'}),name+'.csv');
  if (format==='json') return download(new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}),name+'.json');
  const {default:Excel}=await import('exceljs');
  const workbook=new Excel.Workbook();
  const sheet=workbook.addWorksheet('Onderzoek');
  const headers=[...new Set(rows.flatMap(r=>Object.keys(r)))];
  sheet.addRow(headers.map(safeCell)).font={bold:true};
  sheet.views=[{state:'frozen',ySplit:1}];
  for (const row of rows) sheet.addRow(headers.map(h=>safeCell(row[h])));
  sheet.columns.forEach(column=>{column.width=28;});
  const data=await workbook.xlsx.writeBuffer();
  download(new Blob([new Uint8Array(data)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),name+'.xlsx');
}
export function chartPng(title:string,points:Point[],subtitle:string) {
  const canvas=document.createElement('canvas');
  canvas.width=1260;
  canvas.height=137+points.length*40;
  const ctx=canvas.getContext('2d');
  if (!ctx) return;
  ctx.fillStyle='#fff';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  ctx.fillStyle='#14243a';
  ctx.font='bold 34px sans-serif';
  ctx.fillText(title,30,51,1200);
  ctx.font='18px sans-serif';
  ctx.fillText(subtitle,30,82,1200);
  const max=Math.max(1,...points.map(p=>p.count));
  for (const [i,p] of points.entries()) {
    const y=111+i*40;
    ctx.fillStyle='#14243a';
    ctx.fillText(p.label,30,y+18,443);
    ctx.fillStyle='#148174';
    ctx.fillRect(486,y,p.count/max*580,23);
    ctx.fillStyle='#14243a';
    ctx.fillText(p.count+' · '+formatPct(p.pct),1080,y+18,145);
  }
  canvas.toBlob(blob=>{if(blob) download(blob,title+'.png');});
}
