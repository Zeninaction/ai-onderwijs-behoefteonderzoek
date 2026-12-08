create table public.survey_versions (
  id bigint primary key,
  questions jsonb not null check (jsonb_typeof(questions) = 'array'),
  created_at timestamptz not null default now()
);
create table public.survey_settings (
  id smallint primary key check (id = 1),
  config jsonb not null check (jsonb_typeof(config) = 'object')
);
create table public.admin_roles (
  user_id uuid primary key references auth.users(id) on delete cascade
);
create table public.survey_responses (
  id uuid primary key,
  submitted_at timestamptz not null default now(),
  version_id bigint not null references public.survey_versions(id),
  answers jsonb not null check (jsonb_typeof(answers) = 'object'),
  statuses jsonb not null check (jsonb_typeof(statuses) = 'object'),
  labels jsonb not null default '{}'
);
create index survey_responses_date_idx on public.survey_responses (submitted_at desc,id);
create table public.survey_rate (
  bucket text primary key,
  expires timestamptz not null,
  hits integer not null
);
alter table public.survey_versions enable row level security;
alter table public.survey_settings enable row level security;
alter table public.admin_roles enable row level security;
alter table public.survey_responses enable row level security;
alter table public.survey_rate enable row level security;
revoke all on public.survey_versions,public.survey_settings,public.admin_roles,public.survey_responses,public.survey_rate from public,anon,authenticated;
grant all on public.survey_versions,public.survey_settings,public.admin_roles,public.survey_responses,public.survey_rate to service_role;

create function public.survey_take_rate(bucket text, maximum int) returns boolean language plpgsql set search_path = '' as $$
declare used int;
begin
  insert into public.survey_rate as limits values ($1,now()+interval '10 minutes',1)
  on conflict on constraint survey_rate_pkey do update set
    hits=case when limits.expires <= now() then 1 else limits.hits+1 end,
    expires=case when limits.expires <= now() then excluded.expires else limits.expires end
  returning hits into used;
  return used <= maximum;
end;
$$;
create function public.survey_submit(submission jsonb) returns void language plpgsql set search_path = '' as $$
declare settings jsonb;
begin
  select config into settings from public.survey_settings where id=1 for share;
  if exists(select 1 from public.survey_responses where id=(submission->>'id')::uuid) then return; end if;
  if not coalesce((settings->>'is_open')::boolean,false)
    or (settings->>'starts_at')::timestamptz > now()
    or (settings->>'ends_at')::timestamptz <= now() then
    raise exception 'Research closed';
  end if;
  insert into public.survey_responses(id,version_id,answers,statuses)
  values ((submission->>'id')::uuid,(submission->>'version_id')::bigint,submission->'answers',submission->'statuses')
  on conflict do nothing;
end;
$$;
create function public.survey_save_settings(config_input jsonb,question_input jsonb,expected bigint) returns void language plpgsql set search_path = '' as $$
declare version bigint;
begin
  select (config->>'active_version')::bigint into version from public.survey_settings where id=1 for update;
  if version is distinct from expected then raise exception 'Version changed'; end if;
  if question_input is not null then
    version=version+1;
    insert into public.survey_versions(id,questions) values(version,question_input);
  end if;
  update public.survey_settings set config=config_input||jsonb_build_object('active_version',version) where id=1;
end;
$$;
create function public.survey_set_labels(response_id uuid,answer_key text,new_labels jsonb) returns void language sql set search_path = '' as $$
  update public.survey_responses set labels=jsonb_set(labels,array[answer_key],new_labels,true) where id=response_id;
$$;
create function public.survey_purge_expired() returns void language sql set search_path = '' as $$
  delete from public.survey_responses where submitted_at < now() - make_interval(days => (select (config->>'retention_days')::int from public.survey_settings where id=1));
  delete from public.survey_rate where expires <= now();
$$;
revoke all on function public.survey_take_rate(text,int),public.survey_submit(jsonb),public.survey_save_settings(jsonb,jsonb,bigint),public.survey_set_labels(uuid,text,jsonb),public.survey_purge_expired() from public,anon,authenticated;
grant execute on function public.survey_take_rate(text,int),public.survey_submit(jsonb),public.survey_save_settings(jsonb,jsonb,bigint),public.survey_set_labels(uuid,text,jsonb),public.survey_purge_expired() to service_role;
