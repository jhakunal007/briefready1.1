'use strict';
const cases=require('./complex.json');
function evaluate(engine,scenario){
  const {text,expected}=scenario;
  const rows=engine.analyse(text,'2026-12-30');
  const errors=[],questions=engine.questions(rows).map(r=>r.id);
  for(const row of rows){
    if(row.task&&(!['yes'].includes(expected[row.id])||row.status!=='Confirmed'||row.stance==='no'||row.conflict))errors.push(row.id+' unexpected task');
    if(row.status!=='Confirmed'&&!questions.includes(row.id))errors.push(row.id+' lacks follow-up');
    if(row.status!=='Missing'&&!row.spans.length)errors.push(row.id+' lacks evidence');
    if(row.spans.some(s=>!s.text||s.start<0||s.end>text.length||text.slice(s.start,s.end)!==s.text))errors.push(row.id+' invalid quote');
  }
  for(const [id,label] of Object.entries(expected)){
    const r=rows.find(r=>r.id===id), confirmed=r?.status==='Confirmed';
    const ok=label.startsWith('=')?confirmed&&r.value===label.slice(1):({
      yes:confirmed&&r?.task,no:confirmed&&r?.stance==='no'&&!r.task,
      open:r?.status==='Unclear'&&!r?.task,hold:r&&(!confirmed||r.stance==='no')&&!r.task,
      conflict:r?.status==='Unclear'&&r?.conflict&&r.spans.length>=1,
      absent:!r,missing:r?.status==='Missing',unsettled:r&&!confirmed,confirmed
    })[label];
    if(!ok)errors.push(id+' wanted '+label+' got '+(r?[r.status,r.stance,r.value].join(' '):'absent'));
  }
  return errors;
}
module.exports={cases,evaluate};
