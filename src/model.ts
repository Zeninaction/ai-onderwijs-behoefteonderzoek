import initial from './questions.json' with {type:'json'};

export type Option = { id: string; label: string };
export type Question = {
  id: string; number: string; label: string; title: string;
  kind: 'single' | 'multi' | 'scale' | 'text';
  required: boolean; active: boolean; options?: Option[]; limit?: number;
  note?: string; placeholder?: string; minLabel?: string; maxLabel?: string; alternateTitle?: string;
};
export type Answers = Record<string, { value?: string | number | string[]; note?: string; other?: string }>;
export type Status = 'beantwoord' | 'onbeantwoord' | 'overgeslagen' | 'geen behoefte';
export type Response = { id: string; submitted_at: string; version_id: number; answers: Answers; statuses: Record<string, Status>; labels: Record<string, string[]> };
export type Version = { id: number; questions: Question[] };
export type Settings = {
  title: string; intro: string; closing: string; organization: string; logo: string;
  is_open: boolean; starts_at: string | null; ends_at: string | null; active_version: number;
  privacy: string; retention_days: number; activities: { name: string; question: string; option: string }[];
};
export const initialQuestions = initial as Question[];
export const defaults: Settings = {
  title: 'AI in het onderwijs',
  intro: 'AI biedt steeds meer mogelijkheden binnen het onderwijs. Van het ontwikkelen van lesmateriaal tot het bouwen van interactieve toepassingen en het oplossen van onderwijsvraagstukken.\n\nWij willen onze activiteiten laten aansluiten bij wat jij daadwerkelijk nodig hebt.\n\nDaarom zijn we benieuwd naar jouw ervaringen, behoeften en ideeën. Of je nu net begint met AI, er dagelijks mee werkt of er op dit moment geen behoefte aan hebt: jouw mening is waardevol.\n\nMet jouw antwoorden geven we richting aan ons toekomstige aanbod.',
  closing: 'Jouw antwoorden helpen ons om toekomstige AI-activiteiten beter te laten aansluiten bij wat onderwijsprofessionals daadwerkelijk nodig hebben.\n\nSamen ontdekken we welke mogelijkheden AI biedt voor het onderwijs.',
  organization: '', logo: '', is_open: true, starts_at: null, ends_at: null, active_version: 1,
  privacy: 'We gebruiken de antwoorden om het aanbod over AI in het onderwijs af te stemmen op onderwijsprofessionals. We vragen niet om contactgegevens en slaan geen IP-adressen op bij antwoorden. Vermeld geen persoonsgegevens in tekstvelden. De beheerder vermeldt vóór publicatie de verantwoordelijke organisatie, contactgegevens en informatie over hosting en verwerking.',
  retention_days: 365, activities: [],
};

const practical = ['duur', 'tijd', 'locatie', 'frequentie'];
export function visible(q: Question, a: Answers) {
  return q.active && !(q.id === 'ondersteuning' && a.ondersteuning_omvang?.value === 0)
    && !(q.id === 'inspiratie' && a.inspiratie_omvang?.value === 0)
    && !(practical.includes(q.id) && ['3','4'].includes(String(a.behoefte?.value)));
}
export function questionFor(q: Question, a: Answers): Question {
  if (q.id !== 'deelname_reden' || a.deelname?.value !== '3') return q;
  return { ...q, title: q.alternateTitle || q.title, options: q.options?.filter(o => !['3','4','5','6','13'].includes(o.id)) };
}
export const isOther = (o: Option) => o.label.trim().toLowerCase() === 'anders';
export const exclusive = (o: Option) => /^(geen van bovenstaande|niets houdt mij tegen|geen voorkeur)$/i.test(o.label);
export function hasValue(v: Answers[string]['value']) {
  return typeof v === 'number' || (Array.isArray(v) ? v.length > 0 : Boolean(v?.trim()));
}
export function tidy(questions: Question[], answers: Answers): Answers {
  const clean: Answers = {};
  for (const original of questions) {
    if (!visible(original, answers) || !answers[original.id]) continue;
    const q = questionFor(original, answers);
    const {value, note, other} = answers[q.id];
    const valid = q.options?.map(o => o.id) ?? [];
    const filtered = Array.isArray(value) ? value.filter(v => valid.includes(v)) :
      q.kind === 'single' && !valid.includes(String(value)) ? undefined : value;
    const chosen = Array.isArray(filtered) ? filtered : [filtered];
    const otherAllowed = q.options?.some(o => isOther(o) && chosen.includes(o.id));
    if (hasValue(filtered) || (q.note && note?.trim()) || (otherAllowed && other?.trim())) {
      clean[q.id] = {value: filtered, ...(q.note && note?.trim() ? {note} : {}), ...(otherAllowed && other?.trim() ? {other} : {})};
    }
  }
  return clean;
}
export function select(q: Question, current: string[], option: Option) {
  if (current.includes(option.id)) return current.filter(id => id !== option.id);
  if (exclusive(option)) return [option.id];
  const rest = current.filter(id => !q.options?.some(o => o.id === id && exclusive(o)));
  return rest.length >= (q.limit ?? Infinity) ? rest : [...rest, option.id];
}
export function validate(questions: Question[], input: unknown): { answers: Answers; statuses: Response['statuses'] } {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw Error('Ongeldige antwoorden.');
  const raw = input as Answers;
  for (const [id, answer] of Object.entries(raw)) {
    const original = questions.find(q => q.id === id);
    if (!original || !answer || typeof answer !== 'object' || Array.isArray(answer)) throw Error('Ongeldige vraag.');
    const q = questionFor(original, raw);
    const {value, note, other} = answer;
    const ids = q.options?.map(o => o.id) ?? [];
    const shortText = (t: unknown) => typeof t === 'string' && t.length <= 2000;
    let valid = value === undefined;
    if (q.kind === 'text') valid ||= shortText(value);
    if (q.kind === 'scale') valid ||= typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 10;
    if (q.kind === 'single') valid ||= typeof value === 'string' && ids.includes(value);
    if (q.kind === 'multi' && Array.isArray(value)) {
      valid = new Set(value).size === value.length && value.length <= (q.limit ?? ids.length) &&
        value.every(v => ids.includes(v)) && (value.length < 2 || !q.options?.some(o => exclusive(o) && value.includes(o.id)));
    }
    if (!valid || (note !== undefined && !shortText(note)) || (other !== undefined && !shortText(other))) throw Error('Ongeldig antwoord bij vraag ' + q.number + '.');
  }
  const answers = tidy(questions, raw);
  const statuses: Response['statuses'] = {};
  for (const q of questions.filter(q => q.active)) {
    if (!visible(q, raw)) { statuses[q.id] = 'overgeslagen'; continue; }
    const a = answers[q.id];
    if (q.required && !hasValue(a?.value)) throw Error('Beantwoord vraag ' + q.number + '.');
    const choices = Array.isArray(a?.value) ? a.value : [a?.value];
    const noNeed = (['ondersteuning_omvang','inspiratie_omvang'].includes(q.id) && a?.value === 0) ||
      (q.id === 'behoefte' && ['3','4'].includes(String(a?.value))) ||
      q.options?.some(o => choices.includes(o.id) && /^geen behoefte/i.test(o.label));
    statuses[q.id] = noNeed ? 'geen behoefte' : a ? 'beantwoord' : 'onbeantwoord';
  }
  return {answers, statuses};
}
export function openNow(settings: Settings, now = Date.now()) {
  return settings.is_open && (!settings.starts_at || Date.parse(settings.starts_at) <= now) &&
    (!settings.ends_at || Date.parse(settings.ends_at) > now);
}
