import {useEffect,useState} from 'react';
import {Check,Copy,Download,ExternalLink,Printer} from 'lucide-react';
import QRCode from 'qrcode';
import {Link} from 'react-router-dom';
import {api,copy,message,nlDate} from './client';
import type {AdminData,Survey} from './client';
import type {Question,Response,Version} from './model';
import {cellValue,exportOpen,exportRows,exportSummary,openItems} from './stats';
import type {OpenItem} from './stats';
import {download,exportFile} from './export';

export function Responses({rows,versions}:{rows:Response[];versions:Version[]}) {
  const [selected,setSelected]=useState('');
  const item=rows.find(r=>r.id===selected);
  const version=versions.find(v=>v.id===item?.version_id);
  return <div className="stack">
    <article className="panel admin-table"><h2>Individuele antwoorden</h2>{rows.length ? <table>
      <thead><tr>{['Ingediend','Onderwijssector','Versie','Details'].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{rows.map(r=><tr key={r.id}><td>{nlDate.format(new Date(r.submitted_at))}</td><td>{cellValue(versions,r,'sector').value||'—'}</td><td>{r.version_id}</td><td><button className="link-button" aria-pressed={selected===r.id} onClick={()=>setSelected(selected===r.id?'':r.id)}>{selected===r.id?'Sluiten':'Bekijken'}</button></td></tr>)}</tbody>
    </table>:<p className="muted">Geen inzendingen in deze selectie.</p>}</article>
    {item&&<article className="panel admin-table"><h2>Inzending van {nlDate.format(new Date(item.submitted_at))}</h2><p className="helper">{item.id} · versie {item.version_id}</p><table>
      <thead><tr>{['Vraag','Antwoord','Toelichting','Status'].map(h=><th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>{version?.questions.filter(q=>q.active).map(q=>{
        const a=cellValue(versions,item,q.id);
        return <tr key={q.id}><th scope="row">{q.number} · {q.label}</th><td className="table-v">{a.value||'—'}</td><td className="table-v">{[a.note,a.other].filter(Boolean).join('\n')||'—'}</td><td>{a.status}</td></tr>;
      })}</tbody>
    </table></article>}
  </div>;
}
const categories=['Inspiratie','Ondersteuning','Kennisdeling','Werkdruk','Tijd','Privacy','Techniek','Onderwijsontwikkeling','Organisatie','Nieuwe ideeën'];
function OpenCard({item,token,reload}:{item:OpenItem;token:string;reload:()=>Promise<void>}) {
  const [labels,setLabels]=useState(item.labels);
  const [custom,setCustom]=useState('');
  const [status,setStatus]=useState('');
  const [busy,setBusy]=useState(false);
  const change=(name:string)=>setLabels(v=>v.includes(name)?v.filter(x=>x!==name):v.length<15?[...v,name]:v);
  return <article className="panel open-item">
    <strong>{item.question}</strong><p className="helper">{nlDate.format(new Date(item.response.submitted_at))} · versie {item.response.version_id}</p>
    <blockquote className="pre">{item.text}</blockquote>
    <div className="labels">{[...new Set([...categories,...labels])].map(c=><button type="button" className="pill" aria-pressed={labels.includes(c)} onClick={()=>change(c)} key={c}>{c}</button>)}</div>
    <div className="row"><input aria-label="Handmatig label" placeholder="Eigen label" value={custom} maxLength={60} onChange={e=>setCustom(e.target.value)}/><button className="button secondary" onClick={()=>{if(custom.trim()&&!labels.includes(custom.trim()))change(custom.trim());setCustom('');}}>Label toevoegen</button></div>
    <div className="row"><button className="link-button" onClick={()=>copy(item.text).then(()=>setStatus('Antwoord gekopieerd.')).catch(()=>setStatus('Kopiëren is mislukt.'))}><span className="row"><Copy size={15}/> Kopiëren</span></button>
      <button className="link-button" disabled={busy} onClick={async()=>{setBusy(true);try {await api('labels',{id:item.response.id,key:item.key,labels},token);await reload();setStatus('Labels opgeslagen.');}catch(e){setStatus(message(e));}finally{setBusy(false);}}}>Labels opslaan</button>
      <span className="helper" role="status">{status}</span>
    </div>
  </article>;
}
export function OpenAnswers({rows,versions,token,reload}:{rows:Response[];versions:Version[];token:string;reload:()=>Promise<void>}) {
  const [search,setSearch]=useState('');
  const [group,setGroup]=useState('');
  const [tag,setTag]=useState('');
  const items=openItems(rows,versions);
  const filtered=items.filter(i=>(!group||i.key===group)&&(!tag||i.labels.includes(tag))&&i.text.toLocaleLowerCase('nl').includes(search.toLocaleLowerCase('nl').trim()));
  const questions=[...new Map(items.map(item=>[item.key,item.question]))];
  return <div className="stack">
    <article className="panel"><div className="filter-grid">
      <label className="text-field">Zoeken<input type="search" value={search} onChange={e=>setSearch(e.target.value)}/></label>
      <label className="text-field">Vraag<select value={group} onChange={e=>setGroup(e.target.value)}><option value="">Alle open velden ({items.length})</option>{questions.map(([key,label])=><option key={key} value={key}>{label} ({items.filter(i=>i.key===key).length})</option>)}</select></label>
      <label className="text-field">Label<select value={tag} onChange={e=>setTag(e.target.value)}><option value="">Alle labels</option>{[...new Set(items.flatMap(i=>i.labels))].sort().map(l=><option key={l}>{l}</option>)}</select></label>
    </div><div className="row"><button className="button secondary" onClick={()=>{void exportFile(exportOpen(filtered),'csv','open-antwoorden');}}><Download size={17}/> Exporteer open antwoorden</button><span className="helper">{filtered.length} open antwoorden</span></div></article>
    {filtered.map(item=><OpenCard key={item.response.id+':'+item.key+':'+item.labels.join('|')} item={item} token={token} reload={reload}/>)}
    {!filtered.length&&<p className="muted">Geen open antwoorden in deze selectie.</p>}
  </div>;
}
export function Exports({data,rows,questions}:{data:AdminData;rows:Response[];questions:Question[]}) {
  const [scope,setScope]=useState('filtered');
  const [format,setFormat]=useState<'csv'|'json'|'xlsx'>('xlsx');
  const [status,setStatus]=useState('');
  const [busy,setBusy]=useState(false);
  async function run() {
    setBusy(true);
    try {
      const result= scope==='summary' ? exportSummary(rows,data.versions,questions) : scope==='open' ? exportOpen(openItems(rows,data.versions)) :
        exportRows(scope==='all'?data.responses:rows,data.versions);
      await exportFile(result,format,'ai-in-het-onderwijs-'+scope);
      setStatus('Export aangemaakt.');
    } catch (e) {setStatus(message(e));}
    finally {setBusy(false);}
  }
  return <div className="stack"><article className="panel"><h2>Onderzoeksgegevens downloaden</h2><div className="filter-grid">
    <label className="text-field">Selectie<select value={scope} onChange={e=>setScope(e.target.value)}><option value="filtered">Gefilterde antwoorden ({rows.length})</option><option value="all">Alle antwoorden ({data.responses.length})</option><option value="open">Open antwoorden uit deze selectie</option><option value="summary">Samenvatting van deze selectie</option></select></label>
    <label className="text-field">Bestandsformaat<select value={format} onChange={e=>setFormat(e.target.value as typeof format)}><option value="xlsx">Excel (.xlsx)</option><option value="csv">CSV</option><option value="json">JSON</option></select></label>
  </div><button className="button primary" disabled={busy} onClick={run}><Download size={17}/> Download export</button> <span role="status">{status}</span></article>
  <article className="panel"><h2>Rapportage</h2><p>Druk de rapportage van je huidige selectie af of kies ‘Opslaan als PDF’ in het afdrukvenster.</p><button className="button secondary" onClick={()=>window.print()}><Printer size={17}/> Afdrukken of opslaan als PDF</button></article></div>;
}
export function Share({survey}:{survey:Survey}) {
  const url=survey.publicUrl|| (survey.demo ? location.origin+'/' : '');
  const [qr,setQr]=useState('');
  const [status,setStatus]=useState('');
  useEffect(()=>{
    let active=true;
    if (url) QRCode.toDataURL(url,{width:800,margin:3,color:{dark:'#14243a'}}).then(data=>{if(active)setQr(data);}).catch(()=>{if(active)setStatus('De QR-code kon niet worden gemaakt.');});
    return ()=>{active=false;};
  },[url]);
  const subject='Wat heb jij nodig op het gebied van AI in het onderwijs?';
  const email=subject+'\n\nWij willen onze AI-activiteiten beter laten aansluiten bij jouw behoeften. Daarom zijn we benieuwd naar jouw ervaringen, wensen en ideeën.\n\nOf je nu net begint, dagelijks met AI werkt of er op dit moment geen behoefte aan hebt: jouw mening is waardevol.\n\nHet invullen duurt ongeveer 5–8 minuten en is anoniem.\n\nVia onderstaande link kun je deelnemen.\n'+url+'\n\nAlvast bedankt voor jouw bijdrage.';
  const invitation=[['Uitnodigingsmail',email],['WhatsApp-bericht',subject+' Vul ons anonieme behoefteonderzoek in (5–8 minuten). Alle ervaringen tellen. '+url],['Interne nieuwsbrief','Denk mee over AI in het onderwijs\n\nWelke ondersteuning, inspiratie of werkvorm past bij jou? Deel je ervaringen en ideeën in ons anonieme behoefteonderzoek. Invullen duurt ongeveer 5–8 minuten.\n\nDoe mee: '+url]];
  const copied=(text:string)=>copy(text).then(()=>setStatus('Gekopieerd.')).catch(()=>setStatus('Kopiëren is mislukt.'));
  return <div className="stack">
    {!url&&<p className="notice">Stel PUBLIC_SURVEY_URL in bij de hosting om de onderzoeklink en QR-code te tonen.</p>}
    {survey.demo&&<p className="notice">Deze link opent de demonstratieomgeving.</p>}
    {!survey.open&&<p className="notice">Het onderzoek kan op dit moment geen nieuwe inzendingen ontvangen.</p>}
    <div className="share-grid"><article className="panel"><h2>Publieke URL</h2><label className="text-field">Onderzoeklink<input readOnly value={url}/></label><div className="row"><button disabled={!url} className="button primary" onClick={()=>{void copied(url);}}><Copy size={16}/> Kopieer URL</button>{url&&<a href={url} className="button secondary" target="_blank" rel="noreferrer">Open link <ExternalLink size={16}/></a>}</div></article>
      <article className="panel qr-panel"><h2>QR-code</h2>{qr&&<><img src={qr} alt="QR-code met de onderzoeklink"/><button className="button secondary" onClick={()=>download(qr,'qr-ai-behoefteonderzoek.png')}><Download size={16}/> Download PNG</button></>}</article>
    </div><span className="helper" role="status">{status}</span>
    {invitation.map(([title,text])=><article key={title} className="panel share-card"><h2>{title}</h2><pre>{text}</pre><button className="button secondary" disabled={!url} onClick={()=>{void copied(text);}}><Copy size={16}/> Kopieer tekst</button></article>)}
  </div>;
}
export function SettingsEditor({data,survey,token,reload}:{data:AdminData;survey:Survey;token:string;reload:()=>Promise<void>}) {
  const [settings,setSettings]=useState(data.settings);
  const [questions,setQuestions]=useState(data.versions.find(v=>v.id===data.settings.active_version)?.questions??[]);
  const [savedQuestions,setSavedQuestions]=useState(JSON.stringify(questions));
  const [expected,setExpected]=useState(settings.active_version);
  const [status,setStatus]=useState('');
  const [busy,setBusy]=useState(false);
  const [confirm,setConfirm]=useState('');
  const [preview,setPreview]=useState(false);
  const [activity,setActivity]=useState({name:'',question:'',option:''});
  const update=(i:number,patch:Partial<Question>)=>setQuestions(v=>v.map((q,n)=>n===i?{...q,...patch}:q));
  const move=(i:number,d:number)=>setQuestions(v=>{const next=[...v];[next[i],next[i+d]]=[next[i+d],next[i]];return next;});
  const configFields=[['title','Titel'],['organization','Organisatienaam'],['logo','Organisatielogo (HTTPS-URL)'],['intro','Introductietekst'],['closing','Afsluittekst'],['privacy','Privacyverklaring']] as const;
  const toInput=(s:string|null)=>s ? new Date(Date.parse(s)-new Date(s).getTimezoneOffset()*60000).toISOString().slice(0,16) : '';
  const datetime=(key:'starts_at'|'ends_at',v:string)=>setSettings(x=>({...x,[key]:v ? new Date(v).toISOString() : null}));
  const save=async()=>{
    setBusy(true);
    try {
      const edited=JSON.stringify(questions)!==savedQuestions;
      await api('settings',{settings,expected,...(edited?{questions}:{})},token);
      if(edited){setSavedQuestions(JSON.stringify(questions));setExpected(expected+1);}
      await reload();setStatus(edited?'Opgeslagen als nieuwe vragenlijstversie.':'Instellingen opgeslagen.');
    }catch(e){setStatus(message(e));}finally{setBusy(false);}
  };
  return <div className="stack settings-editor">
    <article className="panel"><h2>Onderzoek en privacy</h2><div className="settings-columns">
      {configFields.map(([key,label])=><label key={key} className="text-field">{label}{['intro','closing','privacy'].includes(key)?<textarea rows={5} value={settings[key]} onChange={e=>setSettings({...settings,[key]:e.target.value})}/>:<input value={settings[key]} onChange={e=>setSettings({...settings,[key]:e.target.value})}/>}</label>)}
      <label className="text-field">Startdatum en -tijd<input type="datetime-local" value={toInput(settings.starts_at)} onChange={e=>datetime('starts_at',e.target.value)}/></label>
      <label className="text-field">Einddatum en -tijd<input type="datetime-local" value={toInput(settings.ends_at)} onChange={e=>datetime('ends_at',e.target.value)}/></label>
      <label className="text-field">Bewaartermijn in dagen<input type="number" min={1} max={3650} value={settings.retention_days} onChange={e=>setSettings({...settings,retention_days:Number(e.target.value)})}/></label>
    </div><label className="row text-field" style={{flexDirection:'row'}}><input type="checkbox" checked={settings.is_open} onChange={e=>setSettings({...settings,is_open:e.target.checked})}/> Onderzoek openstellen</label>
    <p className="helper">Datums worden weergegeven in de tijdzone van je browser.</p></article>
    <article className="panel"><h2>Huidige activiteiten</h2><p className="helper">Koppel elke activiteit aan de antwoordoptie die de belangstelling ervoor het beste meet.</p><div className="filter-grid">
      <label className="text-field">Activiteit<input value={activity.name} onChange={e=>setActivity({...activity,name:e.target.value})}/></label>
      <label className="text-field">Vraag<select value={activity.question} onChange={e=>setActivity({...activity,question:e.target.value,option:''})}><option value="">Kies vraag</option>{questions.filter(q=>q.active&&q.options?.length).map(q=><option value={q.id} key={q.id}>{q.label}</option>)}</select></label>
      <label className="text-field">Antwoordoptie<select value={activity.option} onChange={e=>setActivity({...activity,option:e.target.value})}><option value="">Kies antwoordoptie</option>{questions.find(q=>q.id===activity.question)?.options?.map(o=><option key={o.id} value={o.id}>{o.label}</option>)}</select></label>
    </div><button className="button secondary" disabled={!activity.name.trim()||!activity.question||!activity.option} onClick={()=>{setSettings({...settings,activities:[...settings.activities,activity]});setActivity({name:'',question:'',option:''});}}>Activiteit toevoegen</button>
    {settings.activities.map((a,i)=><div className="row" key={i}><strong>{a.name}</strong><span className="helper">{questions.find(q=>q.id===a.question)?.options?.find(o=>o.id===a.option)?.label??'Verwijderde optie'}</span><button className="link-button" onClick={()=>setSettings({...settings,activities:settings.activities.filter((_,n)=>n!==i)})}>Verwijderen</button></div>)}</article>
    <article className="panel"><h2>Vragenlijst · versie {expected}</h2><p className="helper">Een wijziging aan vragen maakt bij opslaan een nieuwe versie. Bestaande inzendingen behouden hun oorspronkelijke versie.</p>
      {questions.map((q,i)=><details key={q.id}><summary>{q.number} · {q.label}{q.active?'':' (inactief)'}</summary>
        <div className="settings-columns">
          <label className="text-field">Nummer<input value={q.number} onChange={e=>update(i,{number:e.target.value})}/></label>
          <label className="text-field">Korte naam<input value={q.label} onChange={e=>update(i,{label:e.target.value})}/></label>
          <label className="text-field">Vraagtekst<textarea rows={2} value={q.title} onChange={e=>update(i,{title:e.target.value})}/></label>
          {q.alternateTitle!==undefined&&<label className="text-field">Vraagtekst voor nieuwe deelnemers<textarea rows={2} value={q.alternateTitle} onChange={e=>update(i,{alternateTitle:e.target.value})}/></label>}
          <label className="text-field">Toelichtingsvraag<input value={q.note??''} onChange={e=>update(i,{note:e.target.value})}/></label>
          {q.kind==='text'&&<label className="text-field">Voorbeeldtekst<input value={q.placeholder??''} onChange={e=>update(i,{placeholder:e.target.value})}/></label>}
          {q.kind==='scale'&&<><label className="text-field">Label bij 0<input value={q.minLabel??''} onChange={e=>update(i,{minLabel:e.target.value})}/></label><label className="text-field">Label bij 10<input value={q.maxLabel??''} onChange={e=>update(i,{maxLabel:e.target.value})}/></label></>}
          {q.kind==='multi'&&<label className="text-field">Maximaal aantal keuzes<input type="number" min={1} max={40} value={q.limit??''} onChange={e=>update(i,{limit:e.target.value?Number(e.target.value):undefined})}/></label>}
          {q.id.startsWith('eigen_')&&<label className="text-field">Vraagtype<select value={q.kind} onChange={e=>{const kind=e.target.value as Question['kind'];update(i,{kind,options:['single','multi'].includes(kind)?q.options??[{id:'optie_1',label:'Nieuwe optie'}]:undefined,limit:kind==='multi'?q.limit:undefined});}}><option value="text">Open tekst</option><option value="single">Enkele keuze</option><option value="multi">Meerdere keuzes</option><option value="scale">Schaal</option></select></label>}
        </div>
        {q.options?.map((o,j)=><div key={o.id} className="row"><label className="text-field short-input">Optie {j+1}<input value={o.label} onChange={e=>update(i,{options:q.options?.map((old,n)=>n===j?{...old,label:e.target.value}:old)})}/></label><button className="link-button" onClick={()=>update(i,{options:q.options?.filter((_,n)=>n!==j)})}>Verwijder optie {j+1}</button></div>)}
        {q.options&&<button className="link-button" onClick={()=>update(i,{options:[...q.options!,{id:'o_'+crypto.randomUUID().replaceAll('-',''),label:'Nieuwe optie'}]})}>Antwoordoptie toevoegen</button>}
        <div className="row"><label><input type="checkbox" checked={q.required} onChange={e=>update(i,{required:e.target.checked})}/> Verplicht</label><label><input type="checkbox" checked={q.active} onChange={e=>update(i,{active:e.target.checked})}/> Actief</label>
          <button className="button secondary" disabled={i===0} onClick={()=>move(i,-1)}>Omhoog</button><button className="button secondary" disabled={i===questions.length-1} onClick={()=>move(i,1)}>Omlaag</button>
        </div></details>)}
      <div className="row"><button className="button secondary" onClick={()=>setQuestions(v=>[...v,{id:'eigen_'+crypto.randomUUID().replaceAll('-',''),number:String(v.length+1),label:'Nieuwe vraag',title:'Nieuwe vraag',kind:'text',required:false,active:true}])}>Vraag toevoegen</button><button className="button secondary" onClick={()=>setPreview(v=>!v)}>{preview?'Voorbeeld sluiten':'Voorbeeld bekijken'}</button></div>
      {preview&&<Preview survey={{...survey,settings,version:{id:expected,questions}}} close={()=>setPreview(false)}/>}
    </article>
    <div className="row"><button className="button primary" disabled={busy} onClick={save}><Check size={17}/> Instellingen opslaan</button><Link className="button secondary" to="/admin/exporteren">Resultaten exporteren</Link><span role="status">{status}</span></div>
    <article className="panel"><h2>Onderzoeksgegevens verwijderen</h2><p>Dit verwijdert alle ingezonden antwoorden en labels. Typ VERWIJDER om te bevestigen.</p><div className="row"><input className="short-input" aria-label="Typ VERWIJDER" value={confirm} onChange={e=>setConfirm(e.target.value)}/><button className="button danger" disabled={busy||confirm!=='VERWIJDER'} onClick={async()=>{setBusy(true);try{await api('delete',{confirm},token);setConfirm('');await reload();setStatus('Onderzoeksgegevens verwijderd.');}catch(e){setStatus(message(e));}finally{setBusy(false);}}}>Verwijder alle resultaten</button></div></article>
  </div>;
}
import {SurveyFlow} from './Survey';
function Preview({survey,close}:{survey:Survey;close:()=>void}) {
  return <section aria-label="Voorbeeld vragenlijst"><SurveyFlow survey={survey} preview onExit={close}/></section>;
}
