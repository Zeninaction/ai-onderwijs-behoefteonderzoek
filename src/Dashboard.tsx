import {useState} from 'react';
import {Bar,BarChart,CartesianGrid,ResponsiveContainer,Tooltip,XAxis,YAxis} from 'recharts';
import {BarChart3,Download,SlidersHorizontal} from 'lucide-react';
import type {Question,Response,Version} from './model';
import type {AdminData} from './client';
import {answered,daily,distribution,filterFields,formatPct,mean,noMeeting,openItems,percent,previous,scale,valueOf,yesMeeting} from './stats';
import type {Filters,Point} from './stats';
import {chartPng} from './export';

export const sections:Record<string,string[]> = {
  ondersteuning:['ondersteuning_omvang','ondersteuning'],
  inspiratie:['inspiratie_omvang','inspiratie'],
  belemmeringen:['belemmeringen'],interesse:['interesse'],werkvormen:['werkvorm'],
  bijeenkomsten:['behoefte','duur','tijd','locatie','frequentie'],
  deelname:['deelname','deelname_reden','intentie'],
};
export function allQuestions(data:AdminData) {
  const versions=[...data.versions].sort((a,b)=>a.id-b.id);
  const known=new Map<string,Question>();
  for (const v of versions) for (const q of v.questions) known.set(q.id,q);
  return [...known.values()];
}
export function FilterControls({questions,versions,filters,setFilters,total}:{questions:Question[];versions:Version[];filters:Filters;setFilters:(f:Filters)=>void;total:number}) {
  const set=(id:string,v:string)=>setFilters({...filters,[id]:v});
  return <details className="panel filter-panel"><summary><span className="row"><SlidersHorizontal size={17}/> Filters <small className="helper">{total} respondenten · {Object.values(filters).filter(Boolean).length} actief</small></span></summary>
    <div className="filter-grid">
      {filterFields.map(id=>{
        const q=questions.find(q=>q.id===id);
        if (!q) return null;
        return <label key={id} className="text-field">{q.label}<select aria-label={q.label} value={filters[id]??''} onChange={e=>set(id,e.target.value)}><option value="">Alle</option>{q.kind==='scale' ? scale.map(n=><option key={n}>{n}</option>) : q.options?.map(o=><option key={o.id} value={o.id}>{o.label}</option>)}</select></label>;
      })}
      <label className="text-field">Vanaf<input type="date" value={filters.from??''} onChange={e=>set('from',e.target.value)}/></label>
      <label className="text-field">Tot en met<input type="date" value={filters.to??''} onChange={e=>set('to',e.target.value)}/></label>
      <label className="text-field">Vragenlijstversie<select value={filters.version??''} onChange={e=>set('version',e.target.value)}><option value="">Alle</option>{versions.map(v=><option key={v.id} value={v.id}>Versie {v.id}</option>)}</select></label>
    </div><button className="button secondary" onClick={()=>setFilters({})}>Alle filters resetten</button>
  </details>;
}
export function Empty({filtered=false}:{filtered?:boolean}) {
  return <div className="panel empty"><BarChart3 size={28}/><h2>{filtered?'Geen overeenkomende antwoorden':'Nog geen antwoorden'}</h2><p>{filtered?'Pas de filters aan om meer resultaten te zien.':'Zodra deelnemers het onderzoek invullen, verschijnen de resultaten hier.'}</p></div>;
}
function Chart({title,points,subtitle,horizontal=false}:{title:string;points:Point[];subtitle:string;horizontal?:boolean}) {
  return <article className="panel chart"><h2>{title}</h2><span className="helper">{subtitle}</span>
    <div className="chart-body" aria-hidden="true">
      <ResponsiveContainer width="100%" height={horizontal?Math.max(145,points.length*32+29):215}>
        <BarChart data={points} layout={horizontal?'vertical':'horizontal'} margin={{right:13,top:4,left:0,bottom:3}}>
          <CartesianGrid stroke="#e1ebeb" strokeDasharray="3 3" horizontal={!horizontal} vertical={horizontal}/>
          {horizontal ? <><XAxis type="number" allowDecimals={false} tick={{fontSize:11}}/><YAxis type="category" dataKey="label" width={118} tick={{fontSize:10,fill:'#425a69'}} tickFormatter={v=>String(v).length>20?String(v).slice(0,19)+'…':String(v)}/></>:
            <><XAxis dataKey="label" tick={{fontSize:10,fill:'#425a69'}} tickFormatter={v=>String(v).length>12?String(v).slice(0,11)+'…':String(v)}/><YAxis width={33} allowDecimals={false} tick={{fontSize:11}}/></>}
          <Tooltip formatter={(value:unknown,_name:unknown,p:{payload?:Point})=>[String(value)+' ('+formatPct(p.payload?.pct??0)+')','Respondenten']} cursor={{fill:'#e5f1ee'}}/>
          <Bar dataKey="count" fill="#148174" radius={4} maxBarSize={45} isAnimationActive={false}/>
        </BarChart>
      </ResponsiveContainer>
    </div><div className="row"><button className="link-button" onClick={()=>chartPng(title,points,subtitle)}><span className="row"><Download size={15}/> PNG</span></button></div>
    <details className="chart-details"><summary>Bekijk aantallen en percentages</summary><ul>{points.map(p=><li key={p.label}>{p.label} · {p.count} ({formatPct(p.pct)})</li>)}</ul></details>
  </article>;
}
export function Dashboard({rows,data,questions,section}:{rows:Response[];data:AdminData;questions:Question[];section:string}) {
  if (!rows.length) return <Empty filtered={data.responses.length>0}/>;
  const meetings=rows.filter(r=>answered(r,'behoefte')).length;
  const earlier=rows.filter(r=>answered(r,'deelname')).length;
  const ratio=(n:number,d:number)=>d ? formatPct(percent(n,d)) : '—';
  const sectors=questions.find(q=>q.id==='sector');
  const kpis=[
    ['Respondenten',rows.length],
    ...(sectors?distribution(rows,data.versions,sectors).points.map(p=>[p.label,p.count]):[]),
    ['Gem. ondersteuningsbehoefte',mean(rows,'ondersteuning_omvang')],
    ['Gem. inspiratiebehoefte',mean(rows,'inspiratie_omvang')],
    ['Gem. deelname-intentie',mean(rows,'intentie')],
    ['Behoefte aan bijeenkomsten',ratio(rows.filter(yesMeeting).length,meetings)],
    ['Geen behoefte aan bijeenkomsten',ratio(rows.filter(noMeeting).length,meetings)],
    ['Eerder deelgenomen',ratio(rows.filter(previous).length,earlier)],
    ['Inzendingen afgelopen 7 dagen',rows.filter(r=>Date.parse(r.submitted_at)>=Date.now()-604800000).length],
  ];
  return <>{!section && <div className="admin-grid">{kpis.map(([label,value])=><article className="panel kpi" key={label}><span>{label}</span><strong>{value}</strong></article>)}</div>}
    <div className="charts">
      {!section && <Chart title="Inzendingen per dag" points={daily(rows)} subtitle={`${rows.length} respondenten`}/>}
      {questions.filter(q=>q.kind!=='text' && (!section || sections[section]?.includes(q.id))).map(q=>{
        const d=distribution(rows,data.versions,q);
        return <Chart key={q.id} title={q.label} horizontal={q.kind!=='scale' && q.id!=='sector'} points={d.points}
          subtitle={`${rows.length} respondenten · ${d.answered} beantwoord · ${d.unanswered} onbeantwoord · ${d.skipped} overgeslagen${d.unavailable ? ' · '+d.unavailable+' niet in versie':''}${q.kind==='multi'?' · Percentages kunnen samen hoger zijn dan 100%.':''}`}/>;
      })}
    </div>
  </>;
}
const smallN=10;
const groupings = [
  {label:'Onderwijssector',groups:[['PO',(r:Response)=>valueOf(r,'sector')==='0'],['VO',(r:Response)=>valueOf(r,'sector')==='1'],['MBO',(r:Response)=>valueOf(r,'sector')==='2']]},
  {label:'AI-ervaring',groups:[['Beginnend',(r:Response)=>['0','1','2'].includes(String(valueOf(r,'niveau')))],['Ervaren',(r:Response)=>['3','4','5'].includes(String(valueOf(r,'niveau')))]]},
  {label:'Eerdere deelname',groups:[['Eerder deelgenomen',previous],['Nieuwe deelnemers',(r:Response)=>['2','3'].includes(String(valueOf(r,'deelname')))]]},
  ...['ondersteuning_omvang','inspiratie_omvang'].map((id,i)=>({label:i?'Inspiratiebehoefte':'Ondersteuningsbehoefte',groups:[
    ['Weinig (0–3)',(r:Response)=>typeof valueOf(r,id)==='number'&&Number(valueOf(r,id))<=3],
    ['Veel (7–10)',(r:Response)=>typeof valueOf(r,id)==='number'&&Number(valueOf(r,id))>=7]]})),
  {label:'Behoefte aan bijeenkomsten',groups:[['Met behoefte',yesMeeting],['Zonder behoefte',noMeeting]]},
] as {label:string;groups:[string,(r:Response)=>boolean][]}[];

function evidence(rows:Response[],data:AdminData,questions:Question[]) {
  return data.settings.activities.map(a=>{
    const base=rows.filter(r=>answered(r,a.question));
    const hits=base.filter(r=>{
      const v=valueOf(r,a.question);
      return Array.isArray(v)?v.includes(a.option):v===a.option;
    }).length;
    const q=questions.find(q=>q.id===a.question);
    return {...a,hits,base:base.length,rate:percent(hits,base.length),label:q?.options?.find(o=>o.id===a.option)?.label??a.option};
  });
}
export function Analysis({rows,data,questions}:{rows:Response[];data:AdminData;questions:Question[]}) {
  const [comparison,setComparison]=useState(0);
  const activities=evidence(rows,data,questions);
  const topics=questions.filter(q=>['ondersteuning','inspiratie','interesse','werkvorm','belemmeringen'].includes(q.id)).flatMap(q=>{
    const d=distribution(rows,data.versions,q);
    return d.points.filter(p=>p.count>0 && !/^(anders|geen|niets)/i.test(p.label)).slice(0,2).map(p=>({...p,base:d.answered,question:q.label}));
  }).sort((a,b)=>b.pct-a.pct);
  const barriers=questions.find(q=>q.id==='deelname_reden');
  const reason=barriers&&distribution(rows,data.versions,barriers);
  const leadingReason=reason?.points.find(p=>p.count && !/^(anders|ik neem al regelmatig)/i.test(p.label));
  const candidates=[
    {label:'Behouden',hint:'Activiteiten met gemeten belangstelling bij minimaal 40% van de beantwoorders.',items:activities.filter(a=>a.base>=smallN&&a.rate>=40)},
    {label:'Aanpassen',hint:'Toets bij activiteiten met 15–39% belangstelling of een andere opzet beter aansluit. Bekijk de gemeten drempels.',items:activities.filter(a=>a.base>=smallN&&a.rate>=15&&a.rate<40)},
    {label:'Stoppen',hint:'Onderzoek bij minder dan 15% belangstelling of stoppen passend is. Valideer dit eerst bij de doelgroep.',items:activities.filter(a=>a.base>=smallN&&a.rate<15)},
  ];
  return <div className="stack">
    <article className="panel"><h2>Van behoefte naar toekomstig aanbod</h2><p>De aantallen en percentages zijn gemeten. De categorieën hieronder zijn interpretaties met vaste drempels per gekoppeld onderwerp.</p>
    {rows.length<smallN&&<p className="notice">Kleine groep (n={rows.length}). De resultaten kunnen sterk schommelen en geven geen basis voor een breed besluit.</p>}
    {!activities.length&&<p className="muted">Koppel bestaande activiteiten aan antwoordopties bij Instellingen om het huidige aanbod te beoordelen.</p>}
    {activities.filter(a=>a.base<smallN).map(a=><p className="helper" key={a.name}>{a.name} · {a.hits}/{a.base} · te weinig antwoorden voor een suggestie.</p>)}</article>
    <div className="admin-grid">
      {candidates.slice(0,2).map(c=><article key={c.label} className="panel"><h3>{c.label}</h3><p className="helper">{c.hint}</p>{c.items.length ? c.items.map(a=><p key={a.name}><strong>{a.name}</strong> · {a.hits}/{a.base} ({formatPct(a.rate)}) koos {a.label.toLowerCase()}.</p>) : <p className="muted">Nog geen onderbouwde suggestie.</p>}{c.label==='Aanpassen'&&leadingReason&&reason&&<p className="helper">Vaak genoemde drempel: {leadingReason.label} · {leadingReason.count}/{reason.answered} ({formatPct(leadingReason.pct)}).</p>}</article>)}
      <article className="panel"><h3>Ontwikkelen</h3><p className="helper">Onderzoek een nieuw aanbod rond deze gemeten interesses.</p>{topics.filter(t=>t.base>=smallN&&t.question!=='Belemmeringen'&&!activities.some(a=>a.label===t.label)).slice(0,3).map(t=><p key={t.question+t.label}>{t.label} · {t.count}/{t.base} ({formatPct(t.pct)})</p>)}{!topics.some(t=>t.base>=smallN&&t.question!=='Belemmeringen'&&!activities.some(a=>a.label===t.label))&&<p className="muted">Nog geen onderbouwde suggestie.</p>}</article>
      <article className="panel"><h3>Stoppen</h3><p className="helper">{candidates[2].hint}</p>{candidates[2].items.length ? candidates[2].items.map(a=><p key={a.name}>{a.name} · {a.hits}/{a.base} ({formatPct(a.rate)})</p>) : <p className="muted">Nog geen onderbouwde suggestie.</p>}</article>
    </div>
    <article className="panel admin-table"><h2>Vergelijk groepen</h2><label className="text-field short-input">Vergelijken op<select value={comparison} onChange={e=>setComparison(Number(e.target.value))}>{groupings.map((g,i)=><option key={g.label} value={i}>{g.label}</option>)}</select></label>
    <p className="helper">Groepen met minder dan {smallN} respondenten zijn klein. Middenscores (4–6) en onzekere keuzes vallen buiten de overeenkomstige uiterste groepen.</p>
    <table><thead><tr>{['Groep','N','Ondersteuning','Inspiratie','Intentie','Bijeenkomstbehoefte'].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead><tbody>
      {groupings[comparison].groups.map(([label,where])=>{
        const group=rows.filter(where);
        const base=group.filter(r=>answered(r,'behoefte')).length;
        return <tr key={label}><th scope="row">{label}</th><td>{group.length}{group.length<smallN?' · klein':''}</td><td>{mean(group,'ondersteuning_omvang')}</td><td>{mean(group,'inspiratie_omvang')}</td><td>{mean(group,'intentie')}</td><td>{base?formatPct(percent(group.filter(yesMeeting).length,base)):'—'}</td></tr>;
      })}
    </tbody></table></article>
    <article className="panel"><h2>Open antwoorden bij de analyse</h2>{openItems(rows,data.versions).filter(x=>/^(aanbod|prioriteit|toekomst)\./.test(x.key)).slice(0,5).map(x=><p className="pre" key={x.response.id+x.key}><strong>{x.question}: </strong>“{x.text}”</p>)}</article>
  </div>;
}
export function Report({rows,data,questions}:{rows:Response[];data:AdminData;questions:Question[]}) {
  const keys=['sector','niveau','ondersteuning_omvang','ondersteuning','inspiratie_omvang','inspiratie','belemmeringen','interesse','werkvorm','behoefte','intentie'];
  const texts=openItems(rows,data.versions).filter(x=>/^(aanbod|prioriteit|toekomst)\./.test(x.key)).slice(0,7);
  const activities=evidence(rows,data,questions).filter(a=>a.base>=smallN);
  return <article className="report"><h1>{data.settings.title} · onderzoeksrapport</h1><p>{rows.length} respondenten in de huidige selectie.</p>
    <h2>Belangrijkste bevindingen</h2><p>Gemiddelde ondersteuningsbehoefte {mean(rows,'ondersteuning_omvang')} · inspiratiebehoefte {mean(rows,'inspiratie_omvang')} · deelname-intentie {mean(rows,'intentie')}.</p>
    {keys.map(key=>{
      const q=questions.find(q=>q.id===key);
      if (!q) return null;
      const d=distribution(rows,data.versions,q);
      return <section key={key}><h2>{q.label}</h2><p>{d.answered} beantwoord · {d.skipped} overgeslagen · {d.unanswered} onbeantwoord</p><ul>{d.points.filter(p=>p.count).sort((a,b)=>b.count-a.count).slice(0,5).map(p=><li key={p.label}>{p.label} · {p.count} ({formatPct(p.pct)})</li>)}</ul></section>;
    })}
    <h2>Open antwoorden</h2>{texts.length?texts.map(x=><p className="pre" key={x.response.id+x.key}>{x.question}: “{x.text}”</p>):<p>Geen open antwoorden binnen deze selectie.</p>}
    <h2>Mogelijke vervolgstappen</h2><p>Toets de belangrijkste thema’s en belemmeringen met onderwijsprofessionals uit de betrokken sectoren.</p>
    {activities.map(a=><p key={a.name}>{a.name} · {a.hits}/{a.base} ({formatPct(a.rate)}). {a.rate>=40?'Toets of behoud passend is.':a.rate>=15?'Toets wijzigingen in de vorm of inhoud.':'Verken met de doelgroep of stoppen passend is.'}</p>)}
    <h2>Beperkingen</h2><p>Deelname is vrijwillig. Kleine groepen en een lage respons kunnen het resultaat vertekenen. Percentages bij meerkeuzevragen kunnen samen hoger zijn dan 100%. Open antwoorden zijn een selectie uit de ontvangen reacties.</p>
  </article>;
}
