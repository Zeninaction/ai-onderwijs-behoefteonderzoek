import test from 'node:test';
import assert from 'node:assert/strict';
import {initialQuestions, defaults, openNow, questionFor, select, tidy, validate, visible} from '../src/model';
import type {Answers,Response} from '../src/model';
import {distribution,filterRows,mean,openItems} from '../src/stats';
import {csv,safeCell} from '../src/export';

const questions=initialQuestions;
const version={id:1,questions};
const q=(id:string)=>questions.find(q=>q.id===id)!;
export const required:Answers={
  sector:{value:'0'},niveau:{value:'0'},ondersteuning_omvang:{value:0},inspiratie_omvang:{value:0},
  deelname:{value:'3'},behoefte:{value:'3'},intentie:{value:0},
};
test('alle vragen en keuzes zijn geldig in hun versie',()=>{
  assert.equal(questions.length,20);
  assert.deepEqual(questions.map(q=>q.number),['1','2','3A','3B','3C','3D','4','5','6','7A','7B','8A','8B','8C','8D','8E','9','10A','10B','11']);
  for (const question of questions) {
    const base=structuredClone(required);
    base.ondersteuning_omvang={value:7};
    base.inspiratie_omvang={value:8};
    base.deelname={value:'0'};
    base.behoefte={value:'0'};
    base.duur={value:'0'};
    base.frequentie={value:'0'};
    const values=question.kind==='scale'?[0,1,2,3,4,5,6,7,8,9,10]:
      question.kind==='text'?['Een voorbeeld']:question.options!.map(o=>question.kind==='multi'?[o.id]:o.id);
    for(const value of values){
      const result=validate(questions,{...base,[question.id]:{value}});
      assert.deepEqual(result.answers[question.id].value,value,question.title);
    }
  }
});
test('onderscheid tussen geen behoefte, geen antwoord en automatisch overgeslagen',()=>{
  const {answers,statuses}=validate(questions,{...required,ondersteuning:{note:'verouderd'},duur:{value:'2'},werkvorm:{note:'Alleen toelichting'},inspiratie:{value:['0']}});
  for(const id of ['ondersteuning','inspiratie','duur','tijd','locatie','frequentie']){
    assert.equal(statuses[id],'overgeslagen');
    assert.equal(answers[id],undefined);
  }
  assert.equal(statuses.ondersteuning_omvang,'geen behoefte');
  assert.equal(statuses.behoefte,'geen behoefte');
  assert.equal(statuses.intentie,'beantwoord');
  assert.equal(statuses.werkvorm,'beantwoord');
  assert.equal(statuses.toekomst,'onbeantwoord');
});
test('wijziging eerdere antwoorden verwijdert irrelevante keuzes en Anders-tekst',()=>{
  const draft={...required,sector:{value:'2',other:'rest'},deelname_reden:{value:['3','13','0','14'],other:'tekst'},ondersteuning:{value:['0']}};
  const cleaned=tidy(questions,draft);
  assert.equal(cleaned.sector.other,undefined);
  assert.equal(cleaned.ondersteuning,undefined);
  assert.deepEqual(cleaned.deelname_reden.value,['0','14']);
  assert.match(questionFor(q('deelname_reden'),draft).title,/kunnen tegenhouden/);
  assert.equal(visible(q('locatie'),draft),false);
  assert.equal(tidy(questions,{...draft,deelname_reden:{value:['0'],other:'ook weg',note:'bewaren'}}).deelname_reden.note,'bewaren');
});
test('schalen, exclusieve opties, maximale keuzes en tekstlimiet',()=>{
  const interests=q('interesse');
  assert.deepEqual(select(interests,['0','1','2'],interests.options![3]),['0','1','2']);
  assert.deepEqual(select(interests,['0','1'],interests.options![13]),['13']);
  assert.deepEqual(select(interests,['13'],interests.options![1]),['1']);
  assert.throws(()=>validate(questions,{...required,interesse:{value:['1','2','3','4']}}));
  assert.throws(()=>validate(questions,{...required,belemmeringen:{value:['0','10']}}));
  assert.throws(()=>validate(questions,{...required,intentie:{value:11}}));
  assert.throws(()=>validate(questions,{...required,intentie:{value:undefined}}));
  assert.throws(()=>validate(questions,{...required,aanbod:{value:'x'.repeat(2001)}}));
});
test('filters, responsbasis en open antwoorden gebruiken echte inzendingen',()=>{
  const data=[
    {...required,werkvorm:{value:['0','1']},aanbod:{value:'Lesmateriaal'}},
    {...required,sector:{value:'1'},intentie:{value:10},werkvorm:{value:['1']}},
    {...required,sector:{value:'2'}},
  ];
  const rows=data.map((a,i)=>({id:String(i),version_id:1,submitted_at:'2026-12-08T23:30:00Z',...validate(questions,a),labels:{}})) as Response[];
  const result=distribution(rows,[version],q('werkvorm'));
  assert.equal(result.answered,2);
  assert.equal(result.unanswered,1);
  assert.equal(result.points[0].pct,100);
  assert.equal(result.points[1].pct,50);
  assert.equal(distribution(rows,[version],q('inspiratie')).skipped,3);
  assert.equal(mean(rows,'intentie'),'3,3');
  assert.equal(filterRows(rows,{sector:'1',intentie:'10',from:'2026-12-09',to:'2026-12-09',version:'1'}).length,1);
  assert.equal(openItems(rows,[version])[0].text,'Lesmateriaal');
});
test('planning en CSV-formulebeveiliging',()=>{
  const now=Date.parse('2026-12-08T12:00Z');
  assert.equal(openNow(defaults,now),true);
  assert.equal(openNow({...defaults,is_open:false},now),false);
  assert.equal(openNow({...defaults,starts_at:'2026-12-09T12:00Z'},now),false);
  assert.equal(openNow({...defaults,ends_at:'2026-12-08T12:00Z'},now),false);
  assert.equal(safeCell(' =1+1'),"' =1+1");
  assert.equal(safeCell('@tekst'),"'@tekst");
  assert.equal(safeCell(0),0);
  assert.ok(csv([{Toelichting:'=1+1',Sector:'PO "tekst"'}]).includes(`"'=1+1";"PO ""tekst"""`));
});
