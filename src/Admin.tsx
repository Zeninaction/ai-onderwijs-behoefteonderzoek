import {useEffect,useMemo,useState} from 'react';
import type {FormEvent} from 'react';
import {Link,NavLink,useLocation,useNavigate} from 'react-router-dom';
import {BarChart3,CalendarDays,ChartNoAxesCombined,ClipboardList,Download,GraduationCap,LayoutDashboard,Lightbulb,LogOut,MessageCircle,RefreshCw,Settings,Share2,Shield,Users,Workflow} from 'lucide-react';
import {Brand,Header} from './Survey';
import {Analysis,Dashboard,FilterControls,Report,allQuestions} from './Dashboard';
import {Exports,OpenAnswers,Responses,SettingsEditor,Share} from './AdminTools';
import {ApiError,api,message} from './client';
import type {AdminData,Survey} from './client';
import {filterRows} from './stats';
import type {Filters} from './stats';

const menu=[
  ['', 'Overzicht',LayoutDashboard],
  ['ondersteuning','Ondersteuning',Users],['inspiratie','Inspiratie',Lightbulb],['belemmeringen','Belemmeringen',Shield],
  ['interesse','Inhoudelijke interesse',GraduationCap],['werkvormen','Werkvormen',Workflow],['bijeenkomsten','Bijeenkomsten',CalendarDays],
  ['deelname','Deelname',ChartNoAxesCombined],['open','Open antwoorden',MessageCircle],['antwoorden','Individuele antwoorden',ClipboardList],
  ['analyse','Analyse',BarChart3],['exporteren','Exporteren',Download],['delen','Delen',Share2],['instellingen','Instellingen',Settings],
] as const;
const tokenKey='ai-onderzoek-admin';
function Login({survey,onLogin}:{survey:Survey;onLogin:(value:string)=>void}) {
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const login=async(e:FormEvent)=>{
    e.preventDefault();
    setBusy(true);setError('');
    try {const {token}=await api<{token:string}>('login',{email,password});onLogin(token);}
    catch(e){setError(message(e));}finally{setBusy(false);}
  };
  return <><Header survey={survey}/><main id="main" className="shell login panel"><h1>Beheerderslogin</h1><p className="muted">Log in om onderzoeksresultaten en instellingen te beheren.</p>
    {survey.demo&&<p className="notice">Demo-account: beheer@demo.local<br/>Wachtwoord: demobeheer</p>}
    <form onSubmit={login}><label className="text-field">E-mailadres<input type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
    <label className="text-field">Wachtwoord<input type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/></label>
    {error&&<p className="error" role="alert">{error}</p>}<button className="button primary" disabled={busy}>{busy?'Inloggen…':'Inloggen'}</button></form></main></>;
}
export default function Admin({survey,refreshSurvey}:{survey:Survey;refreshSurvey:()=>Promise<void>}) {
  const [token,setToken]=useState(()=>sessionStorage.getItem(tokenKey)??'');
  const [data,setData]=useState<AdminData>();
  const [error,setError]=useState('');
  const [filters,setFilters]=useState<Filters>({});
  const navigate=useNavigate();
  const loc=useLocation();
  const section=loc.pathname.split('/')[2]??'';
  const row=menu.find(x=>x[0]===section);
  const clear=()=>{sessionStorage.removeItem(tokenKey);setToken('');setData(undefined);navigate('/login',{replace:true});};
  const reload=async()=>{
    try {const next=await api<AdminData>('admin',undefined,token);setData(next);setError('');await refreshSurvey();}
    catch(e){if(e instanceof ApiError&&[401,403].includes(e.status))clear();else setError(message(e));}
  };
  useEffect(()=>{if(token) void reload();},[token]);
  useEffect(()=>{if(!token&&loc.pathname.startsWith('/admin'))navigate('/login',{replace:true});if(token&&loc.pathname==='/login')navigate('/admin',{replace:true});},[token,loc.pathname,navigate]);
  const rows=useMemo(()=>filterRows(data?.responses??[],filters),[data,filters]);
  const questions=useMemo(()=>data ? data.versions.find(v=>String(v.id)===filters.version)?.questions ?? allQuestions(data) : [],[data,filters.version]);
  if(!token) return <Login survey={survey} onLogin={value=>{sessionStorage.setItem(tokenKey,value);setToken(value);navigate('/admin',{replace:true});}}/>;
  if(!data) return <><Header survey={survey}/><main id="main" className="shell centered" role={error?'alert':'status'}>{error||'Dashboard laden…'}{error&&<button className="button primary" onClick={reload}>Opnieuw proberen</button>}</main></>;
  let content;
  switch(section){
    case 'instellingen':content=<SettingsEditor data={data} survey={survey} token={token} reload={reload}/>;break;
    case 'delen':content=<Share survey={survey}/>;break;
    case 'analyse':content=<Analysis rows={rows} data={data} questions={questions}/>;break;
    case 'exporteren':content=<Exports data={data} rows={rows} questions={questions}/>;break;
    case 'open':content=<OpenAnswers rows={rows} versions={data.versions} token={token} reload={reload}/>;break;
    case 'antwoorden':content=<Responses rows={rows} versions={data.versions}/>;break;
    default:content=row?<Dashboard section={section} rows={rows} data={data} questions={questions}/>:<p>Onderdeel niet gevonden.</p>;
  }
  return <><div className="admin-layout"><aside className="sidebar"><Brand survey={survey}/><nav aria-label="Beheeromgeving">{menu.map(([key,label,Icon])=><NavLink key={key} to={'/admin'+(key?'/'+key:'')} end={!key}><Icon size={17}/>{label}</NavLink>)}</nav>
    <button className="logout" onClick={async()=>{try{await api('logout',{},token);}finally{clear();}}}><LogOut size={17}/> Uitloggen</button></aside>
    <main className="admin-main" id="main"><header className="admin-head"><div><h1>{section==='delen'?'Onderzoek delen':row?.[1]??'Beheer'}</h1><p className="muted">{data.settings.title} · vragenlijstversie {data.settings.active_version}</p></div><div className="row"><button className="button secondary" onClick={()=>void reload()}><RefreshCw size={16}/> Vernieuwen</button><Link className="button secondary" to="/">Bekijk onderzoek</Link></div></header>
    {error&&<p className="error" role="alert">{error}</p>}
    {!['instellingen','delen'].includes(section)&&<FilterControls questions={questions} versions={data.versions} filters={filters} setFilters={setFilters} total={rows.length}/>}
    {content}</main></div>
    {section==='exporteren'&&<Report rows={rows} data={data} questions={questions}/>}
  </>;
}
