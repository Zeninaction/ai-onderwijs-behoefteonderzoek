import {useEffect,useRef,useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {ArrowDown,ArrowLeft,ArrowRight,ArrowUpRight,Check,ChevronRight,Clock3,MessagesSquare,ShieldCheck,Sparkles,Share2} from 'lucide-react';
import type {Answers,Question,Version} from './model';
import {hasValue,isOther,questionFor,select,tidy,visible} from './model';
import {api,copy,localGet,localSet,message} from './client';
import type {Survey} from './client';
import hero from './hero.webp';

const privacyHint = 'Vermeld geen persoonsgegevens van leerlingen, studenten of collega’s.';
export const Brand = ({survey}: {survey?:Survey}) => <Link className="brand" to="/" aria-label="AI in het onderwijs, naar startpagina">
  {survey?.settings.logo ? <img className="brand-logo" referrerPolicy="no-referrer" src={survey.settings.logo} alt={survey.settings.organization || 'Organisatielogo'} /> : <span className="brand-mark"><Sparkles size={21}/></span>}
  <span>AI in het <strong>onderwijs</strong><small>BEHOEFTEONDERZOEK</small></span>
</Link>;
export function Footer({survey}:{survey:Survey}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return <footer className="footer"><div className="shell footer-row"><span>{survey.settings.organization || 'AI in het onderwijs'}</span><button className="link-button" onClick={()=>dialog.current?.showModal()}>Privacy</button></div>
    <dialog ref={dialog} onClick={e=>{if(e.target===e.currentTarget) dialog.current?.close();}}>
      <h2>Privacyverklaring</h2><p className="pre">{survey.settings.privacy}</p><p>Bewaartermijn: {survey.settings.retention_days} dagen.</p><button className="button secondary" onClick={()=>dialog.current?.close()}>Sluiten</button>
    </dialog></footer>;
}
export function Header({survey}:{survey?:Survey}) {
  return <header className="top"><div className="shell top-row"><Brand survey={survey}/><Link className="admin-link" to="/login">Beheeromgeving <ArrowUpRight size={15}/></Link></div></header>;
}
export function Welcome({survey}:{survey:Survey}) {
  return <><Header survey={survey}/><main id="main">
    <div className="hero shell">
      <div className="hero-copy"><span className="eyebrow"><span/> VOOR ONDERWIJSPROFESSIONALS</span>
        <h1>{survey.settings.title === 'AI in het onderwijs' ? <>AI in het<br/><em>onderwijs.</em></> : survey.settings.title}</h1>
        <h2>Wat heb jij nodig om verder te komen?</h2>
        <p>{survey.settings.intro.split('\n\n')[0]}</p>
        {survey.open ? <Link to="/onderzoek" className="button primary">Start het behoefteonderzoek <ArrowRight size={19}/></Link> : <p className="notice">Het behoefteonderzoek is op dit moment gesloten.</p>}
        <a className="intro-link" href="#over">Over het onderzoek <ArrowDown size={15}/></a>
      </div>
      <figure className="hero-figure"><img src={hero} alt="Twee onderwijsprofessionals werken samen aan een laptop"/><div className="hero-tint"/>
        <figcaption><span className="caption-icon"><Sparkles size={22}/></span><span>Samen ontdekken<small>Primair onderwijs · Voortgezet onderwijs · MBO</small></span></figcaption>
        <div className="hero-dots" aria-hidden="true"/>
      </figure>
    </div>
    <div className="shell"><div className="feature-strip">
      <div><span className="feature-icon"><Clock3 size={22}/></span><span><strong>5–8 minuten</strong><small>Vul in op jouw moment</small></span></div>
      <div><span className="feature-icon"><ShieldCheck size={22}/></span><span><strong>Anoniem invullen</strong><small>Geen account nodig</small></span></div>
      <div><span className="feature-icon purple"><MessagesSquare size={22}/></span><span><strong>Jouw perspectief telt</strong><small>Geen goede of foute antwoorden</small></span></div>
    </div></div>
    <section className="about" id="over"><div className="shell about-grid">
      <div><span className="eyebrow"><span/> OVER HET ONDERZOEK</span><h2>Jouw ervaring geeft<br/>richting.</h2></div>
      <div className="pre about-text">{survey.settings.intro.includes('\n\n') ? survey.settings.intro.split('\n\n').slice(1).join('\n\n') : survey.settings.intro}</div>
    </div></section>
  </main><Footer survey={survey}/></>;
}
type Draft = {id:string; version:Version; answers:Answers; current:string};
const draftKey = 'ai-onderzoek-draft';
function newDraft(version:Version):Draft {
  return {id:crypto.randomUUID(),version,answers:{},current:''};
}
export function SurveyFlow({survey,preview=false,onExit}:{survey:Survey;preview?:boolean;onExit?:()=>void}) {
  const [draft,setDraft] = useState(()=> (!preview && localGet<Draft>(draftKey)) || newDraft(survey.version));
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const inFlight = useRef(false);
  const [trap,setTrap] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const navigate = useNavigate();
  const questions = draft.version.questions.filter(q=>visible(q,draft.answers));
  const index = Math.max(0,questions.findIndex(q=>q.id===draft.current));
  const base = questions[index];
  const q = base && questionFor(base,draft.answers);
  useEffect(()=>{if(!preview) localSet(draftKey,draft);},[draft,preview]);
  useEffect(()=>{heading.current?.focus();},[q?.id]);
  if (!survey.open && !preview) return <><Header survey={survey}/><main className="shell centered" id="main"><h1>Het onderzoek is gesloten</h1><p>Je kunt op dit moment geen antwoorden versturen.</p><Link className="button primary" to="/">Naar de welkomstpagina</Link></main><Footer survey={survey}/></>;
  if (!q) return <p className="notice">Er zijn geen actieve vragen.</p>;
  const answer = draft.answers[q.id] ?? {};
  const picked = Array.isArray(answer.value) ? answer.value : answer.value === undefined ? [] : [answer.value];
  const other = q.options?.some(o=>isOther(o) && picked.includes(o.id));
  const update = (patch:Answers[string]) => {
    setError('');
    setDraft(d=>({...d,answers:tidy(d.version.questions,{...d.answers,[q.id]:{...d.answers[q.id],...patch}})}));
  };
  const goto = (i:number) => {setError('');setDraft(d=>({...d,current:questions[i].id}));};
  const next = async () => {
    if (q.required && !hasValue(answer.value)) {setError('Geef eerst een antwoord om verder te gaan.');return;}
    if (index < questions.length-1) return goto(index+1);
    if (preview) {onExit?.();return;}
    if (inFlight.current) return;
    inFlight.current = true;
    setBusy(true);
    setError('');
    try {
      const result = await api<{id:string}>('submit',{id:draft.id,version_id:draft.version.id,answers:draft.answers,website:trap});
      if (result.id !== draft.id) throw Error('De inzending kon niet worden bevestigd.');
      try { sessionStorage.setItem('ai-onderzoek-receipt',result.id); localStorage.removeItem(draftKey); } catch { /* Storage can be disabled. */ }
      navigate('/bedankt',{replace:true,state:{confirmed:true}});
    } catch (e) {setError(message(e));}
    finally {inFlight.current=false;setBusy(false);}
  };
  return <>{!preview && <Header survey={survey}/>}<main id={preview ? undefined : 'main'} className="flow shell">
    <div className="flow-top"><span>Vraag {index+1} van {questions.length}</span><span>{Math.round((index+1)/questions.length*100)}%</span></div>
    <progress aria-label="Voortgang" value={index+1} max={questions.length}/>
    <div className="question-panel" key={q.id}>
      <span className="eyebrow"><span/> {q.label}</span>
      <h1 tabIndex={-1} ref={heading}>{q.title}</h1>
      <p className="muted">{q.kind==='multi' ? q.limit ? `Kies maximaal ${q.limit} opties · nog ${Math.max(0,q.limit-picked.length)} beschikbaar` : 'Je kunt meerdere antwoorden kiezen.' : q.kind==='scale' ? 'Kies een cijfer van 0 tot 10.' : q.kind==='text' ? q.required ? 'Vul je antwoord in.' : 'Deze vraag is optioneel.' : 'Kies één antwoord.'}</p>
      {q.kind==='scale' && <><div className="scale" role="group" aria-label="Schaal van 0 tot 10">{Array.from({length:11},(_,n)=><button type="button" className="choice" key={n} aria-pressed={answer.value===n} onClick={()=>update({value:n})}>{n}</button>)}</div><div className="scale-labels"><span>{q.minLabel}</span><span>{q.maxLabel}</span></div></>}
      {q.options && <div className="choices" role="group" aria-label="Antwoordmogelijkheden">{q.options.map(o=><button type="button" key={o.id} className="choice" aria-pressed={picked.includes(o.id)} onClick={()=>update({value:q.kind==='single' ? o.id : select(q,picked.map(String),o)})}>
        <span className={'choice-mark '+(q.kind==='single' ? 'radio':'')}>{picked.includes(o.id) && <Check size={13}/>}</span>{o.label}</button>)}</div>}
      {q.kind==='text' && <label className="text-field">Jouw antwoord<textarea maxLength={2000} rows={6} value={String(answer.value??'')} placeholder={q.placeholder} onChange={e=>update({value:e.target.value})}/><small>{privacyHint}</small></label>}
      {other && <label className="text-field">Namelijk…<input maxLength={2000} value={answer.other??''} onChange={e=>update({other:e.target.value})}/><small>{privacyHint}</small></label>}
      {q.note && <label className="text-field">{q.note}<textarea maxLength={2000} rows={3} value={answer.note??''} onChange={e=>update({note:e.target.value})}/><small>{privacyHint}</small></label>}
      {!preview&&<label className="trap" aria-hidden="true">Website<input autoComplete="off" tabIndex={-1} value={trap} onChange={e=>setTrap(e.target.value)}/></label>}
      {error && <p className="error" role="alert">{error}</p>}
      <div className="flow-actions">
        {index>0 ? <button className="button secondary" disabled={busy} onClick={()=>goto(index-1)}><ArrowLeft size={17}/> Vorige</button> : preview ? <button className="button secondary" onClick={onExit}>Sluiten</button> : <Link className="button secondary" to="/"><ArrowLeft size={17}/> Welkom</Link>}
        <button className="button primary" disabled={busy} onClick={next}>{busy ? 'Versturen…' : index===questions.length-1 ? preview ? 'Voorbeeld sluiten' : 'Antwoorden versturen' : !q.required && !hasValue(answer.value) && !answer.note && !answer.other ? 'Overslaan' : 'Volgende'} <ChevronRight size={18}/></button>
      </div>
    </div>
  </main>{!preview && <Footer survey={survey}/>}</>;
}
export function Thanks({survey,confirmed}:{survey:Survey;confirmed:boolean}) {
  const [status,setStatus] = useState('');
  if (!confirmed) return <><Header survey={survey}/><main id="main" className="shell centered"><Link className="button primary" to="/">Naar de welkomstpagina</Link></main><Footer survey={survey}/></>;
  return <><Header survey={survey}/><main id="main" className="shell centered"><span className="confirmation"><Check size={36}/></span><h1>Bedankt voor jouw bijdrage!</h1><p className="pre">{survey.settings.closing}</p><button className="button primary" onClick={async()=>{try{ const url=survey.publicUrl||location.origin; if(navigator.share) await navigator.share({title:survey.settings.title,url});else{await copy(url);setStatus('Link gekopieerd.');}}catch(e){if((e as Error).name!=='AbortError')setStatus('De link kon niet worden gedeeld.');}}}><Share2 size={18}/> Deel met collega’s</button><p role="status">{status}</p></main><Footer survey={survey}/></>;
}
