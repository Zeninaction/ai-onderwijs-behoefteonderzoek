import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';

test('migraties beschermen tabellen, bewaren versies en dedupliceren inzendingen',async()=>{
  const db=new PGlite();
  try {
    await db.exec(`create role anon;
      create role authenticated;
      create role service_role bypassrls;
      create schema auth;
      create table auth.users(id uuid primary key);`);
    for (const file of ['202612080001_survey.sql','202612080002_initial.sql'])
      await db.exec(await readFile('supabase/migrations/'+file,'utf8'));
    for (const role of ['anon','authenticated']) {
      await db.exec('set role '+role);
      await assert.rejects(db.exec('select * from public.survey_responses'),/permission denied/);
      await assert.rejects(db.exec('select * from public.admin_roles'),/permission denied/);
      await assert.rejects(db.exec(`select public.survey_submit('{}')`),/permission denied/);
      await db.exec('reset role');
    }
    await db.exec('set role service_role');
    const config=(await db.query<{config:Record<string,unknown>}>('select config from public.survey_settings')).rows[0].config;
    assert.equal(config.is_open,false);
    const submission={id:'11111111-2222-4333-8444-555555555555',version_id:1,answers:{sector:{value:'0'}},statuses:{sector:'beantwoord'}};
    await assert.rejects(db.query('select public.survey_submit($1)',[submission]),/Research closed/);
    const {active_version:_active,...settings}=config;
    const questions=(await db.query<{questions:unknown[]}>('select questions from public.survey_versions')).rows[0].questions;
    assert.equal(questions.length,20);
    await db.query('select public.survey_save_settings($1,$2,1)',[{...settings,is_open:true},JSON.stringify(questions)]);
    await db.query('select public.survey_submit($1)',[submission]);
    await db.query('select public.survey_submit($1)',[submission]);
    assert.equal((await db.query('select version_id from public.survey_responses')).rows.length,1);
    assert.equal((await db.query('select id from public.survey_versions')).rows.length,2);
    await db.query('select public.survey_set_labels($1,$2,$3)',[submission.id,'sector.other','["Techniek"]']);
    assert.equal((await db.query<{labels:Record<string,string[]>}>('select labels from public.survey_responses')).rows[0].labels['sector.other'][0],'Techniek');
    assert.equal((await db.query<{ok:boolean}>(`select public.survey_take_rate('demo-hash',1) ok`)).rows[0].ok,true);
    assert.equal((await db.query<{ok:boolean}>(`select public.survey_take_rate('demo-hash',1) ok`)).rows[0].ok,false);
    await db.exec(`update public.survey_responses set submitted_at=now()-interval '900 days';
                   select public.survey_purge_expired();`);
    assert.equal((await db.query('select id from public.survey_responses')).rows.length,0);
  } finally {await db.close();}
});
