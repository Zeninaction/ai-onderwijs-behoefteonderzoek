import {day,nlDate} from './client';
import type {Question, Response, Version} from './model';
import {initialQuestions} from './model';

export type Filters = Record<string,string>;
export const filterFields = ['sector','niveau','ondersteuning_omvang','inspiratie_omvang','deelname','behoefte','intentie'];
export const scale = Array.from({length:11},(_,n)=>n);
export const formatPct = (value:number) => new Intl.NumberFormat('nl-NL',{maximumFractionDigits:1}).format(value)+'%';
export const percent = (n:number,total:number) => total ? n/total*100 : 0;
export const valueOf = (r:Response,id:string) => r.answers[id]?.value;
export const questionOf = (versions:Version[],r:Response,id:string) => versions.find(v=>v.id===r.version_id)?.questions.find(q=>q.id===id);
export const answered = (r:Response,id:string) => ['beantwoord','geen behoefte'].includes(r.statuses[id]);
export function filterRows(rows:Response[],f:Filters) {
  return rows.filter(r=>filterFields.every(id=>!f[id] || String(valueOf(r,id))===f[id])
    && (!f.version || String(r.version_id)===f.version)
    && (!f.from || day.format(new Date(r.submitted_at))>=f.from)
    && (!f.to || day.format(new Date(r.submitted_at))<=f.to));
}
export type Point = {label:string; count:number; pct:number};
export function distribution(rows:Response[],versions:Version[],q:Question) {
  const relevant = rows.filter(r=>r.statuses[q.id] !== undefined);
  const base = relevant.filter(r=>answered(r,q.id));
  const counts = new Map<string,number>();
  if (q.kind==='scale') scale.forEach(n=>counts.set(String(n),0));
  else q.options?.forEach(o=>counts.set(o.label,0));
  for (const r of base) {
    const v = valueOf(r,q.id);
    const question = questionOf(versions,r,q.id);
    const labels = (Array.isArray(v)?v:[v]).flatMap(choice=>{
      if (typeof choice==='number') return [String(choice)];
      const option = question?.options?.find(o=>o.id===choice);
      return option ? [option.label] : [];
    });
    for (const label of new Set(labels)) counts.set(label, (counts.get(label) ?? 0)+1);
  }
  const points = Array.from(counts,([label,count])=>({label,count,pct:percent(count,base.length)}));
  if (q.kind==='multi') points.sort((a,b)=>b.count-a.count);
  return {points,answered:base.length,skipped:relevant.filter(r=>r.statuses[q.id]==='overgeslagen').length,unanswered:relevant.filter(r=>r.statuses[q.id]==='onbeantwoord').length,unavailable:rows.length-relevant.length};
}
export function daily(rows:Response[]):Point[] {
  const grouped = new Map<string,number>();
  for (const r of rows) {
    const k=day.format(new Date(r.submitted_at));
    grouped.set(k,(grouped.get(k)??0)+1);
  }
  return [...grouped].sort(([a],[b])=>a.localeCompare(b)).map(([label,count])=>({label,count,pct:percent(count,rows.length)}));
}
export function mean(rows:Response[],id:string) {
  const values=rows.map(r=>valueOf(r,id)).filter((v):v is number=>typeof v==='number');
  return values.length ? (values.reduce((a,b)=>a+b,0)/values.length).toLocaleString('nl-NL',{maximumFractionDigits:1,minimumFractionDigits:1}) : '—';
}
export const yesMeeting = (r:Response) => ['0','1'].includes(String(valueOf(r,'behoefte')));
export const noMeeting = (r:Response) => ['3','4'].includes(String(valueOf(r,'behoefte')));
export const previous = (r:Response) => ['0','1'].includes(String(valueOf(r,'deelname')));
export type OpenItem = {response:Response; key:string; question:string; text:string; labels:string[]};
export function openItems(rows:Response[],versions:Version[]):OpenItem[] {
  return rows.flatMap(response => Object.entries(response.answers).flatMap(([id,answer])=>{
    const q=questionOf(versions,response,id);
    return (['value','note','other'] as const).flatMap(field=>{
      const text=answer[field];
      const key=id+'.'+field;
      return typeof text==='string' && (field!=='value' || q?.kind==='text') && text.trim()
        ? [{response,key,question:(field==='note' ? q?.note : q?.label) || id,text,labels:response.labels[key]??[]}] : [];
    });
  }));
}
export function cellValue(versions:Version[],r:Response,id:string) {
  const q=questionOf(versions,r,id);
  const answer=r.answers[id];
  const value=answer?.value;
  const label=(v:unknown)=>q?.options?.find(o=>o.id===v)?.label??String(v??'');
  return {value:Array.isArray(value)?value.map(label).join(' | '):label(value),note:answer?.note??'',other:answer?.other??'',status:r.statuses[id]??'Niet in deze versie'};
}
export function exportRows(rows:Response[],versions:Version[]) {
  const ids = [...new Set(versions.flatMap(v=>v.questions.map(q=>q.id)))];
  return rows.map(r=>{
    const record:Record<string,string|number>={'Inzendings-ID':r.id,'Ingediend op (UTC)':r.submitted_at,'Vragenlijstversie':r.version_id};
    for (const id of ids) {
      const q=questionOf(versions,r,id) ?? versions.flatMap(v=>v.questions).find(q=>q.id===id)!;
      const column=q.label+' ['+id+']';
      const cell=cellValue(versions,r,id);
      record[column]=cell.value;
      record[column+' · status']=cell.status;
      if (q.note || cell.note) record[column+' · toelichting']=cell.note;
      if (q.options?.some(o=>o.label.toLowerCase()==='anders') || cell.other) record[column+' · anders']=cell.other;
    }
    return record;
  });
}
export function exportOpen(items:OpenItem[]) {
  return items.map(x=>({'Inzendings-ID':x.response.id,'Ingediend op':nlDate.format(new Date(x.response.submitted_at)),Versie:x.response.version_id,Vraag:x.question,Sector:initialQuestions[0].options?.find(o=>o.id===valueOf(x.response,'sector'))?.label??'',Antwoord:x.text,Labels:x.labels.join(' | ')}));
}
export function exportSummary(rows:Response[],versions:Version[],questions:Question[]) {
  return questions.filter(q=>q.kind!=='text').flatMap(q=>{
    const d=distribution(rows,versions,q);
    return d.points.map(p=>({Vraag:q.label,Antwoord:p.label,Aantal:p.count,Percentage:p.pct,Respondenten:rows.length,Beantwoord:d.answered,Onbeantwoord:d.unanswered,Overgeslagen:d.skipped,'Niet in versie':d.unavailable}));
  });
}
