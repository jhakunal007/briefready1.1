'use strict';
// Measure a frozen comparison set outside the training process.

const rows=require('./comparison.json');
const model=require('../scope-model');
const engine=require('../engine');
const training=require('./examples.json');
const signature=t=>{
  const words=t.toLowerCase().match(/[a-z]+/g).filter(w=>!['a','an','the'].includes(w));
  return [...new Set([...words,...words.slice(1).map((w,i)=>words[i]+' '+w)])].sort().join('|');
};
const seen=new Set(Object.values(training).flat().map(signature));
const results=[];
for(const row of rows){
 const s=signature(row.phrase);
 if(seen.has(s))throw Error('Repeated evaluation input '+row.id);
 seen.add(s);
 const score=model.score(row.phrase);
 const text=row.phrase.replace(/\bitem\b/i,row.feature);
 const finding=engine.analyse(text,'2026-12-31').find(x=>x.id===row.field);
 results.push({...row,text,score,model:score>=0.59?'review':'clear',
   app:!finding?'missing':finding.task?'clear':'review'});
}
for(const key of ['model','app']){
 const right=results.filter(r=>r[key]===r.label);
 const missed=results.filter(r=>r.label==='review'&&r[key]!=='review').length;
 const blocked=results.filter(r=>r.label==='clear'&&r[key]!=='clear').length;
 console.log(key,{correct:right.length,total:results.length,missed,blocked});
}
if(process.argv.includes('--details'))console.log(JSON.stringify(results));
