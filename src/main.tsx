import {lazy,Suspense,useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {BrowserRouter,Link,Route,Routes,useLocation} from 'react-router-dom';
import {Header,SurveyFlow,Thanks,Welcome} from './Survey';
import {api,message} from './client';
import type {Survey} from './client';
import '@fontsource-variable/inter';
import '@fontsource-variable/manrope';
import './style.css';

const Admin = lazy(()=>import('./Admin'));
function App() {
  const location = useLocation();
  const [survey,setSurvey] = useState<Survey>();
  const [error,setError] = useState('');
  const load = () => api<Survey>('survey').then(s=>{setSurvey(s);setError('');}).catch(e=>setError(message(e)));
  useEffect(()=>{void load();window.scrollTo(0,0);},[location.pathname]);
  if (!survey) return <><Header/><main className="shell centered" id="main">{error ? <><p role="alert" className="error">{error}</p><button className="button primary" onClick={load}>Opnieuw proberen</button></> : <p role="status">Onderzoek laden…</p>}</main></>;
  return <><a href="#main" className="skip-link">Ga naar inhoud</a>{survey.demo && <div className="demo-banner">Demonstratieomgeving <span>·</span> Gebruik geen echte onderzoeksgegevens</div>}<Suspense fallback={<p className="shell" role="status">Beheer laden…</p>}><Routes>
    <Route path="/" element={<Welcome survey={survey}/>}/>
    <Route path="/onderzoek" element={<SurveyFlow survey={survey}/>}/>
    <Route path="/bedankt" element={<Thanks survey={survey} confirmed={Boolean(location.state?.confirmed || sessionStorage.getItem('ai-onderzoek-receipt'))}/>}/>
    <Route path="/login" element={<Admin survey={survey} refreshSurvey={load}/>}/>
    <Route path="/admin/*" element={<Admin survey={survey} refreshSurvey={load}/>}/>
    <Route path="*" element={<main className="shell centered" id="main"><h1>Pagina niet gevonden</h1><Link to="/" className="button primary">Naar de startpagina</Link></main>}/>
  </Routes></Suspense></>;
}
createRoot(document.getElementById('root')!).render(<BrowserRouter><App/></BrowserRouter>);
