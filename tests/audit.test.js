// Expectations reflect the previous manual audit. Each test checks a specific
// behaviour rather than claiming every word of the output is correct.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const analyse=text=>runAnalysis(text,'2026-12-30');
const {analyse:runAnalysis,questions}=require('../engine');
const cases=require('./audit-cases.json');
const checks=[
 'payments','gallery','gallery','gallery','payments','blog','checkout'
].map(id=>t=>t.excluded(id));
checks.push(
 t=>t.conflict('gallery'),t=>t.conflict('gallery'),
 t=>t.condition('gallery'),t=>t.condition('blog'),
 t=>{t.only('blog');t.open('gallery')},
 t=>t.only('gallery'),t=>t.only('form'),
 t=>t.only(),t=>t.only('form'),t=>{t.only('checkout');t.excluded('login')},
 t=>{t.open('blog');t.open('gallery');t.only()},
 t=>{t.only('project');t.open('style');t.open('timing')},
 t=>{t.only('project');t.open('style')},
 t=>t.confirm('onboarding'),
 t=>{t.confirm('filters');t.confirm('localisation')},
 t=>{t.confirm('project');t.confirm('access')},
 t=>{t.confirm('booking');t.ask('bookingFlow')},
 t=>{t.confirm('booking','reserve a table');t.ask('bookingFlow')},
 t=>t.confirm('accessibility','WCAG 2.2 AA compliant'),
 t=>t.confirm('performance','loads within two seconds on 4G'),
 t=>{t.open('other0');assert.match(t.row('other0').value,/contcat form/)},
 t=>t.excluded('payments'),
 t=>{t.open('other0');t.missing('timing')},
 ...['up to ₹25,000','₹1.5 lakh','₹2 crore','₹50 thousand','₹25,000 to ₹40,000'].map(v=>t=>t.confirm('budget',v)),
 t=>t.conflict('budget'),t=>t.missing('budget'),t=>t.missing('budget'),
 t=>t.confirm('budget','must not exceed ₹80,000'),t=>t.confirm('budget','₹1,250.50'),
 t=>t.confirm('timing','15 May 2027'),
 ...Array.from({length:3},()=>t=>t.open('timing')),
 ...Array.from({length:2},()=>t=>{t.confirm('timing','15 May 2027');assert.equal(t.row('timing').spans.length,2)}),
 t=>t.conflict('timing'),t=>t.missing('timing'),t=>t.confirm('timing','no earlier than 15 May 2027'),t=>t.missing('timing'),
 ...Array.from({length:2},()=>t=>{t.confirm('photos');t.only('gallery','project')}),
 t=>t.conflict('pages'),
 t=>{t.open('pages');assert.equal(t.row('pages').value,'3-5 pages')},
 t=>{t.confirm('project','website');t.confirm('project_mobile_app','mobile app');t.only('project','project_mobile_app')},
 t=>{t.only('blog','project');t.excluded('payments')},
 t=>t.only('project'),t=>t.only('project'),
 t=>{t.confirm('photos');t.only('form')},
 t=>{t.confirm('form');t.ask('formFields')}
);
assert.equal(cases.length,60);
assert.equal(checks.length,cases.length);
cases.forEach(({id,input,expected},i)=>test(id+' '+expected,()=>{
  assert.equal(id,'T'+String(i+1).padStart(2,'0'));
  const rows=analyse(input);
  const row=k=>{const result=rows.find(r=>r.id===k);assert(result,'Missing '+k);return result};
  const ask=k=>assert(questions(rows).some(r=>r.id===k),'No question for '+k);
  for(const r of rows){
    for(const s of r.spans)assert.equal(input.slice(s.start,s.end),s.text);
    if(r.conflict||r.status!=='Confirmed'||r.stance==='no')assert(!r.task);
  }
  checks[i]({
    row,ask,
    only:(...ids)=>assert.deepEqual(rows.filter(r=>r.task).map(r=>r.id).sort(),ids.sort()),
    confirm:(k,v)=>{assert.equal(row(k).status,'Confirmed');if(v)assert.equal(row(k).value,v)},
    open:k=>{assert.equal(row(k).status,'Unclear');ask(k)},
    missing:k=>assert.equal(row(k).status,'Missing'),
    condition:k=>{assert.equal(row(k).reason,'conditional');ask(k)},
    excluded:k=>{assert.equal(row(k).stance,'no');assert.equal(row(k).status,'Confirmed')},
    conflict:k=>{assert(row(k).conflict);ask(k)}
  });
}));
