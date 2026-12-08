import type {Question, Response, Settings, Version} from './model';

export type Survey = {settings:Settings; version:Version; open:boolean; demo:boolean; publicUrl:string};
export type AdminData = {settings:Settings; versions:Version[]; responses:Response[]};
export class ApiError extends Error {
  constructor(public status:number,message:string) {super(message);}
}
export async function api<T>(path:string, body?:unknown, token?:string):Promise<T> {
  const response = await fetch('/api/'+path,{
    method:body === undefined ? 'GET' : 'POST',
    headers:{...(body === undefined ? {} : {'Content-Type':'application/json'}),...(token ? {Authorization:'Bearer '+token} : {})},
    body:body === undefined ? undefined : JSON.stringify(body),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(response.status,result.error ?? 'De server is tijdelijk niet bereikbaar.');
  return result;
}
export function localGet<T>(key:string):T | undefined {
  try {return JSON.parse(localStorage.getItem(key) ?? 'null') ?? undefined;} catch {return undefined;}
}
export function localSet(key:string,value:unknown) {
  try {localStorage.setItem(key,JSON.stringify(value));} catch { /* Storage can be disabled. */ }
}
export const message = (error:unknown) => error instanceof Error ? error.message : 'Er ging iets mis.';
export async function copy(value:string) {
  await navigator.clipboard.writeText(value);
}
export const nlDate = new Intl.DateTimeFormat('nl-NL',{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Amsterdam'});
export const day = new Intl.DateTimeFormat('sv-SE',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Europe/Amsterdam'});
export const titleFor = (q:Question) => q.label;
