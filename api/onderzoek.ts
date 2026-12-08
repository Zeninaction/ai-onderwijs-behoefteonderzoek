import {createClient} from '@supabase/supabase-js';
import {createHmac, randomUUID} from 'node:crypto';
import type {IncomingMessage, ServerResponse} from 'node:http';
import {defaults, initialQuestions, openNow, validate} from '../src/model.ts';
import type {Question, Response, Settings, Version} from '../src/model.ts';

type Store = { settings: Settings; versions: Version[]; responses: Response[] };
type ReadStore = () => Store;
type WriteStore = (store: Store) => void;
export const emptyStore = (): Store => ({settings: structuredClone(defaults), versions: [{id:1, questions: initialQuestions}], responses: []});
class HttpError extends Error {
  readonly status:number;
  constructor(status:number,message:string) {
    super(message);
    this.status=status;
  }
}
function fail(status: number, message: string): never {throw new HttpError(status,message);}
async function payload(req: IncomingMessage) {
  let total = 0;
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    total += chunk.length;
    if (total > 256_000) fail(413,'De aanvraag is te groot.');
    chunks.push(Buffer.from(chunk));
  }
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString());
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error();
    return data;
  } catch { return fail(400,'Ongeldige aanvraag.'); }
}
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
function validateQuestions(input: unknown): Question[] {
  if (!Array.isArray(input) || !input.length || input.length > 60) fail(400,'Gebruik 1 tot 60 vragen.');
  const ids = new Set<string>();
  for (const q of input) {
    if (!q || typeof q.id !== 'string' || !/^[a-z0-9_]{1,60}$/.test(q.id) || ids.has(q.id) ||
      !['single','multi','scale','text'].includes(q.kind) || typeof q.required !== 'boolean' || typeof q.active !== 'boolean' ||
      ['label','title','number'].some(k => typeof q[k] !== 'string' || !q[k].trim() || q[k].length > 500) ||
      ['note','placeholder','minLabel','maxLabel','alternateTitle'].some(k => q[k] !== undefined && (typeof q[k] !== 'string' || q[k].length > 500)))
      fail(400,'Controleer de vraagteksten en vraag-ID’s.');
    ids.add(q.id);
    if (['single','multi'].includes(q.kind)) {
      if (!Array.isArray(q.options) || !q.options.length || q.options.length > 40 ||
        q.options.some((o: unknown) => !o || typeof o !== 'object' || !('id' in o) || typeof o.id !== 'string' || !/^[a-z0-9_]{1,60}$/.test(o.id) ||
          !('label' in o) || typeof o.label !== 'string' || !o.label.trim() || o.label.length > 500) ||
        new Set(q.options.map((o: {id:string}) => o.id)).size !== q.options.length)
        fail(400,'Controleer de antwoordmogelijkheden.');
    }
    if (q.limit !== undefined && (!Number.isInteger(q.limit) || q.limit < 1 || q.limit > 40)) fail(400,'Ongeldig maximaal aantal keuzes.');
  }
  if (!input.some(q => q.active)) fail(400,'Activeer minstens één vraag.');
  return input;
}
function validateSettings(input: unknown): Omit<Settings,'active_version'> {
  if (!input || typeof input !== 'object') fail(400,'Ongeldige instellingen.');
  const s = input as Settings;
  const {title,intro,closing,organization,logo,is_open,starts_at,ends_at,privacy,retention_days,activities} = s;
  if ([title,intro,closing,organization,logo,privacy].some(t => typeof t !== 'string' || t.length > 12000) || !title.trim() ||
    typeof is_open !== 'boolean' || !Number.isInteger(retention_days) || retention_days < 1 || retention_days > 3650 ||
    [starts_at,ends_at].some(t => t !== null && (typeof t !== 'string' || !Number.isFinite(Date.parse(t)))) ||
    (starts_at && ends_at && Date.parse(starts_at) >= Date.parse(ends_at)) ||
    (logo && !/^https:\/\/[^\s]+$/i.test(logo)) ||
    !Array.isArray(activities) || activities.length > 100 || activities.some(a => !a || [a.name,a.question,a.option].some(t => typeof t !== 'string' || !t.trim() || t.length > 500))) fail(400,'Controleer de instellingen, datums en logo-URL.');
  return {title,intro,closing,organization,logo,is_open,starts_at,ends_at,privacy,retention_days,activities};
}
const demoTokens = new Map<string, number>();
const demoLimits = new Map<string, {hits:number; expires:number}>();
export function handler(demo?: {read: ReadStore; write: WriteStore}) {
  return async (req: IncomingMessage, res: ServerResponse) => {
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Content-Type','application/json; charset=utf-8');
    const send = (data: unknown, status = 200) => { res.statusCode = status; res.end(JSON.stringify(data)); };
    try {
      const url = new URL(req.url ?? '/', 'http://localhost');
      const path = url.searchParams.get('operation') ?? url.pathname.replace(/^\/api\//,'');
      const method = req.method;
      const env = process.env;
      const client = !demo && env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY
        ? createClient(env.SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}}) : null;
      if (!demo && (!client || !env.SUPABASE_ANON_KEY)) fail(503,'De onderzoeksdatabase is nog niet geconfigureerd.');
      const db = <T>(result: {data: T; error: unknown}): T => {
        if (result.error) fail(503,'De database is tijdelijk niet beschikbaar.');
        return result.data;
      };
      const store = demo?.read();
      const settings = store?.settings ?? db(await client!.from('survey_settings').select('config').eq('id',1).single())!.config as Settings;
      const getVersion = async (id: number) => store ? store.versions.find(v => v.id === id) :
        db(await client!.from('survey_versions').select('id,questions').eq('id',id).maybeSingle()) as Version | null;
      const token = req.headers.authorization?.replace(/^Bearer /,'') ?? '';
      const loginRate = async (scope: string, maximum: number) => {
        const peer = demo ? req.socket.remoteAddress : req.headers['x-vercel-forwarded-for'] ?? req.socket.remoteAddress;
        const key = createHmac('sha256',env.RATE_LIMIT_SECRET || (demo ? 'local-demo' : fail(503,'Inzendingen zijn nog niet geconfigureerd.'))).update(scope + ':' + String(peer)).digest('hex');
        if (demo) {
          const now = Date.now();
          for (const [k,v] of demoLimits) if (v.expires < now) demoLimits.delete(k);
          const entry = demoLimits.get(key) ?? {hits:0,expires:now+600_000};
          if (++entry.hits > maximum) fail(429,'Te veel aanvragen. Probeer het over enkele minuten opnieuw.');
          demoLimits.set(key,entry);
        } else if (!db(await client!.rpc('survey_take_rate',{bucket:key, maximum}))) {
          fail(429,'Te veel aanvragen. Probeer het over enkele minuten opnieuw.');
        }
      };
      if (path === 'survey' && method === 'GET') {
        const {activities: _activities, ...publicSettings} = settings;
        return send({settings:publicSettings, version:await getVersion(settings.active_version), open:openNow(settings), demo:Boolean(demo), publicUrl:env.PUBLIC_SURVEY_URL || ''});
      }
      if (path === 'submit' && method === 'POST') {
        const body = await payload(req);
        if (String(body.website ?? '').trim() || !uuid.test(String(body.id)) || !Number.isSafeInteger(body.version_id)) fail(400,'Ongeldige inzending.');
        const existing = store ? store.responses.find(r => r.id === body.id) :
          db(await client!.from('survey_responses').select('id').eq('id',body.id).maybeSingle());
        if (existing) return send({id:body.id});
        await loginRate('submit',120);
        if (!openNow(settings)) fail(409,'Dit onderzoek is gesloten.');
        const version = body.version_id <= settings.active_version ? await getVersion(body.version_id) : null;
        if (!version) return fail(409,'De vragenlijst is gewijzigd. Vernieuw de pagina.');
        let checked;
        try { checked = validate(version.questions,body.answers); }
        catch (e) {return fail(400,(e as Error).message);}
        const row = {id:body.id,version_id:version.id,...checked};
        if (store) {
          const current = demo!.read();
          if (!openNow(current.settings)) fail(409,'Dit onderzoek is gesloten.');
          if (!current.responses.some(r => r.id === row.id)) {
            current.responses.push({...row,submitted_at:new Date().toISOString(),labels:{}});
            demo!.write(current);
          }
        } else {
          const saved = await client!.rpc('survey_submit',{submission:row});
          if (saved.error?.code === 'P0001') fail(409,'Dit onderzoek is gesloten.');
          db(saved);
        }
        return send({id:row.id});
      }
      if (path === 'login' && method === 'POST') {
        await loginRate('login',15);
        const body = await payload(req);
        if (typeof body.email !== 'string' || typeof body.password !== 'string' || body.password.length > 256) fail(400,'Vul je inloggegevens in.');
        if (demo) {
          if (body.email !== 'beheer@demo.local' || body.password !== 'demobeheer') fail(401,'Onjuiste inloggegevens.');
          const accessToken = randomUUID();
          for (const [key,expiry] of demoTokens) if (expiry < Date.now()) demoTokens.delete(key);
          demoTokens.set(accessToken,Date.now()+3_600_000);
          return send({token:accessToken});
        }
        const auth = createClient(env.SUPABASE_URL!,env.SUPABASE_ANON_KEY!,{auth:{persistSession:false,autoRefreshToken:false}});
        const {data,error} = await auth.auth.signInWithPassword({email:body.email,password:body.password});
        if (error || !data.session || !data.user) return fail(401,'Onjuiste inloggegevens.');
        const role = db(await client!.from('admin_roles').select('user_id').eq('user_id',data.user.id).maybeSingle());
        if (!role) fail(403,'Dit account heeft geen beheerdersrechten.');
        return send({token:data.session.access_token});
      }
      if (!['admin','settings','labels','delete','logout'].includes(path)) fail(404,'Pagina niet gevonden.');
      if (demo) {
        if ((demoTokens.get(token) ?? 0) <= Date.now()) fail(401,'Log opnieuw in.');
      } else {
        const {data} = await client!.auth.getUser(token);
        if (!data.user) return fail(401,'Log opnieuw in.');
        if (!db(await client!.from('admin_roles').select('user_id').eq('user_id',data.user.id).maybeSingle())) fail(403,'Geen beheerdersrechten.');
      }
      if (path === 'logout' && method === 'POST') {
        if (demo) demoTokens.delete(token);
        else await client!.auth.admin.signOut(token,'local');
        return send({ok:true});
      }
      if (path === 'admin' && method === 'GET') {
        const cutoff = new Date(Date.now()-settings.retention_days*86400000).toISOString();
        if (store) {
          store.responses = store.responses.filter(r => r.submitted_at >= cutoff);
          demo!.write(store);
          return send(store);
        }
        const responses: Response[] = [];
        const versions: Version[] = [];
        for (let offset=0;;offset+=500) {
          const page = db(await client!.from('survey_responses').select('*').gte('submitted_at',cutoff).order('submitted_at',{ascending:false}).order('id').range(offset,offset+499));
          responses.push(...page as Response[]);
          if (!page || page.length < 500) break;
        }
        for (let offset=0;;offset+=500) {
          const page = db(await client!.from('survey_versions').select('id,questions').order('id').range(offset,offset+499));
          versions.push(...page as Version[]);
          if (!page || page.length < 500) break;
        }
        return send({settings,versions,responses});
      }
      if (path === 'settings' && method === 'POST') {
        const body = await payload(req);
        const config = validateSettings(body.settings);
        const questions = body.questions === undefined ? null : validateQuestions(body.questions);
        if (store) {
          const current = demo!.read();
          if (body.expected !== current.settings.active_version) fail(409,'De vragenlijst is intussen gewijzigd.');
          const id = current.settings.active_version + Number(Boolean(questions));
          if (questions) current.versions.push({id,questions});
          current.settings = {...config,active_version:id};
          demo!.write(current);
        } else {
          const result = await client!.rpc('survey_save_settings',{config_input:config,question_input:questions,expected:body.expected});
          if (result.error?.code === 'P0001') fail(409,'De vragenlijst is intussen gewijzigd.');
          db(result);
        }
        return send({ok:true});
      }
      if (path === 'labels' && method === 'POST') {
        const {id,key,labels} = await payload(req);
        if (!uuid.test(String(id)) || typeof key !== 'string' || !/^[a-z0-9_]+\.(note|other|value)$/.test(key) ||
          !Array.isArray(labels) || labels.length > 15 || labels.some(t => typeof t !== 'string' || t.length > 60)) fail(400,'Ongeldige labels.');
        if (store) {
          const current = demo!.read();
          const item = current.responses.find(r => r.id === id);
          if (!item) return fail(404,'Antwoord niet gevonden.');
          item.labels[key] = labels;
          demo!.write(current);
        } else db(await client!.rpc('survey_set_labels',{response_id:id,answer_key:key,new_labels:labels}));
        return send({ok:true});
      }
      if (path === 'delete' && method === 'POST') {
        const body = await payload(req);
        if (body.confirm !== 'VERWIJDER') fail(400,'Bevestig het verwijderen.');
        if (store) { const current = demo!.read(); current.responses = []; demo!.write(current); }
        else db(await client!.from('survey_responses').delete().not('id','is',null));
        return send({ok:true});
      }
      fail(405,'Deze aanvraag wordt niet ondersteund.');
    } catch (e) {
      if (e instanceof HttpError) return send({error:e.message},e.status);
      return send({error:'Er ging iets mis. Probeer het opnieuw.'},500);
    }
  };
}
export default handler();
