const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{performance}=require('node:perf_hooks');
const folder=path.resolve(process.argv[2]||'..'),e=require(path.join(folder,'engine.js'));
const cases=[],date='2026-12-31';let group='';
for(const line of fs.readFileSync('cases.txt','utf8').trim().split(/\r?\n/)){
 if(line.startsWith('# ')){group=line.slice(2);continue;}
 const [text,work,checks,reply]=line.split('|');
 const ids=work.split(' ').filter(Boolean),actual=e.analyse(text,date),qs=e.questions(actual).map(x=>x.id);
 const tasks=actual.filter(x=>x.status==='Confirmed'&&x.task).map(x=>x.id);
 const extra=tasks.filter(id=>!ids.includes(id)),missing=ids.filter(id=>!tasks.includes(id));
 let errors=[],quotes=0,invalid=0,orphans=0,action='';
 for(const row of actual){
  for(const s of row.spans){quotes++;if(!s.text||s.start<0||s.end>text.length||text.slice(s.start,s.end)!==s.text)invalid++}
  if(row.status!=='Missing'&&!row.spans.length)invalid++;
  if(row.status!=='Confirmed'&&!qs.includes(row.id))orphans++;
 }
 if(invalid||orphans)errors.push('Evidence/question error');
 for(const test of checks.split(' ').filter(Boolean)){
  const [id,want]=test.split(':'),r=actual.find(x=>x.id===id),v=r?.value??'',ok=r?.status==='Confirmed',open=r?.status==='Unclear';
  let hit;
  if(['=','~'].includes(want[0])){
   const target=want.slice(1).replaceAll('_',' ');
   hit=ok&&(want[0]==='='?v===target:v.includes(target));
  }else hit=({
   '+':ok,'-':ok&&r?.stance==='no','?':r?.status==='Missing',conflict:open&&r?.conflict,
   hold:!!r&&(!ok||r.stance==='no'),off:!tasks.includes(id),open,
   cap:ok&&/90,000/.test(v)&&/maximum|cap|up to|limit/i.test(v),
   lower:!ok||/no sooner|no earlier|on or after/i.test(v)
  })[want];
  assert.notEqual(typeof hit,'undefined',test);
  if(!hit)errors.push(test+' got '+(r?r.status+' '+v:'absent'));
 }
 if(reply){
  const [id,choice,answer,expect]=reply.split('/'),r=actual.find(x=>x.id===id);
  if(!r||r.status==='Confirmed'){errors.push('no open reply field');action='unavailable'}
  else {
   const warning=e.replyWarning(r,answer,choice);
   const all=e.resolve(actual,id,answer,choice),n=all.find(a=>a.id===id);
   const accepted=n?.status==='Confirmed'&&!warning&&n.reply===answer;
   action=warning?'blocked':n.status+' '+n.value;
   const hit=expect==='block'?!!warning&&!n.task&&!accepted:
    accepted&&(expect==='add'?n.task&&all.some(a=>a.id==='formFields'):expect==='exclude'?n.stance==='no'&&!n.task:expect==='accept'||n.value===expect);
   if(!hit)errors.push('reply expected '+expect+' got '+action);
  }
 }
 cases.push({id:'J'+String(cases.length+1).padStart(3,'0'),group,text,work:ids,tasks,checks,reply:reply||'',action,extra,missing,errors,quotes,invalid,orphans,pass:!(extra.length+missing.length+errors.length),result:actual.map(r=>r.id+' ['+r.status+'] '+r.value).join(' | ')});
}
assert.equal(new Set(cases.map(r=>r.text)).size,100);
const prior=fs.readdirSync(path.join(folder,'tests')).map(x=>fs.readFileSync(path.join(folder,'tests',x),'utf8')).join('\n')+fs.readFileSync(path.join(folder,'training','examples.json'),'utf8')+ (fs.existsSync(path.join(folder,'training','comparison.json'))?fs.readFileSync(path.join(folder,'training','comparison.json'),'utf8'):'');
const overlaps=cases.filter(x=>prior.toLowerCase().includes(x.text.toLowerCase())).map(x=>x.id);
const sum=(a,f)=>a.reduce((s,x)=>s+Number(f(x)),0);
function metrics(a){
 const tp=sum(a,x=>x.tasks.length-x.extra.length),fp=sum(a,x=>x.extra.length),fn=sum(a,x=>x.missing.length);
 return {pass:sum(a,x=>x.pass),extraCases:sum(a,x=>!!x.extra.length),missingCases:sum(a,x=>!!x.missing.length),exactChecklist:sum(a,x=>!(x.extra.length+x.missing.length)),tp,fp,fn,precision:tp/(tp+fp),recall:tp/(tp+fn),f1:2*tp/(2*tp+fp+fn),quotes:sum(a,x=>x.quotes),invalid:sum(a,x=>x.invalid),orphans:sum(a,x=>x.orphans)}
}
const groups=Object.fromEntries([...new Set(cases.map(x=>x.group))].map(g=>[g,metrics(cases.filter(x=>x.group===g))]));
const performanceReport={};
function bench(name,inputs,n){
 let times=[];
 for(let i=0;i<n+30;i++){
  const text=inputs[i%inputs.length],t=performance.now();e.analyse(text,date);if(i>=30)times.push(performance.now()-t);
 }
 times.sort((a,b)=>a-b);
 performanceReport[name]={n,median:times[Math.floor(n/2)],p95:times[Math.ceil(.95*n)-1]};
}
bench('100 cases',cases.map(r=>r.text),1000);
bench('5000 characters',['Add a blog. No gallery. Include a contact form. '.repeat(120).slice(0,5000)],100);
const boundary=['','   \n','x'.repeat(5001)].map(s=>{try{e.analyse(s,date);return false}catch{return true}});
const total=metrics(cases);
console.log({total,overlaps,performanceReport,boundary});
for(const [g,m] of Object.entries(groups))console.log(g,m.pass,m.extraCases,m.missingCases);
for(const c of cases.filter(c=>!c.pass))console.log(c.id,'+',c.extra.join(','),'-',c.missing.join(','),c.errors.join('; '));
fs.writeFileSync('audit.json',JSON.stringify({date,overlaps,performanceReport,boundary,total,groups,cases},null,2));
const keys=['id','group','text','pass','work','tasks','extra','missing','checks','reply','action','errors','quotes','result'];
const field=x=>'"'+String(Array.isArray(x)?x.join('; '):x).replaceAll('"','""')+'"';
fs.writeFileSync('BriefReady-100-Cases.csv','\uFEFF'+[keys.join(','),...cases.map(r=>keys.map(k=>field(r[k])).join(','))].join('\r\n'));
