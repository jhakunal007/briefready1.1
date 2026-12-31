const test=require('node:test');
const assert=require('node:assert/strict');
const analyse=text=>runAnalysis(text,'2026-12-30');
const {analyse:runAnalysis,resolve,questions,draft}=require('../engine.js');
function review(text){
 const rows=analyse(text);
 for(const r of rows){
   if(r.status==='Missing')assert.equal(r.spans.length,0);
   else assert.ok(r.spans.length);
   for(const span of r.spans)assert.equal(span.text,text.slice(span.start,span.end));
   if(r.status!=='Confirmed')assert.equal(r.task,false);
 }
 return rows;
}
const row=(rs,key)=>rs.find(r=>r.id===key);
const tasks=rs=>rs.filter(r=>r.task).map(r=>r.id);
test('01 Vague request confirms only a website',()=>{
 const rs=review('Build a modern website quickly.');
 assert.deepEqual(tasks(rs),['project']);assert.equal(row(rs,'style').status,'Unclear');
 assert.equal(row(rs,'timing').status,'Unclear');assert.equal(row(rs,'pages').status,'Missing');
});
test('02 Named pages retain names and count without a form',()=>{
 const rs=review('Build three pages: Home, About and Contact.');
 assert.equal(row(rs,'pages').value,'three pages: Home, About and Contact');
 assert(!row(rs,'form'));assert(!row(questions(rs),'pages'));
});
test('03 Feature and vague style have separate quotes',()=>{
 const rs=review('A simple site with a contact form.');
 assert.equal(row(rs,'form').value,'contact form');assert.equal(row(rs,'style').value,'simple');
 assert.equal(row(rs,'project').status,'Confirmed');
});
test('04 Excluded payment never becomes work',()=>{
 const rs=review('Build a shop. No online payments.');
 assert.equal(row(rs,'payments').stance,'no');assert.deepEqual(tasks(rs),['project']);
});
test('05 Gallery conflict has two sources, one top question, no task',()=>{
 const rs=review('Add a gallery. No gallery.');
 assert.equal(row(rs,'gallery').spans.length,2);assert.equal(questions(rs)[0].id,'gallery');
 assert.equal(questions(rs).filter(x=>x.id==='gallery').length,1);assert.deepEqual(tasks(rs),[]);
});
test('06 Tentative blog stays open',()=>assert.equal(row(review('We might need a blog.'),'blog').status,'Unclear'));
test('07 Separate owners, no made-up deadline',()=>{
 const rs=review('I will send the photos. You write the copy.');
 assert.match(row(rs,'photos').value,/I will/);assert.match(row(rs,'copy').value,/You write/);
 assert.equal(row(rs,'timing').status,'Missing');
});
test('08 Budget ceiling and deadline remain separate',()=>{
 const rs=review('Budget up to ₹25,000. Launch by 15 May 2027.');
 assert.equal(row(rs,'budget').value,'up to ₹25,000');assert.equal(row(rs,'timing').value,'15 May 2027');assert.deepEqual(tasks(rs),[]);
});
test('09 Approval condition retained without an address',()=>{
 const rs=review('Done when the contact form sends an email to our team.');
 assert.match(row(rs,'approval').value,/email to our team/);assert(!draft(rs).includes('@'));
});
test('10 Date reply leaves original state available for Undo',()=>{
 const original=review('Build a website ASAP.');
 const next=resolve(original,'timing','Launch on 15 May 2027.','yes');
 assert(row(questions(original),'timing'));assert(!row(questions(next),'timing'));
 assert.match(draft(next),/15 May 2027/);assert.equal(row(next,'timing').spans[0].text,'ASAP');
});
test('11 Separate outputs and fresh analyses do not inherit edits',()=>{
 const rs=review('Create a website with a gallery.');
 row(rs,'gallery').value='EDITED GALLERY';assert.match(draft(rs),/EDITED/);
 assert(!questions(rs).some(q=>q.q.includes('EDITED')));assert(!row(review('Build an app.'),'gallery'));
});
test('12 Blank and oversized requests rejected, markup treated as text',()=>{
 assert.throws(()=>analyse('   '));assert.throws(()=>analyse('a'.repeat(5001)));
 assert(review('<b>site</b>').length>0);
});
test('Partial client reply resolves only supplied photos',()=>{
 const rs=resolve(review('Build a website.'),'content','I’ll send the photos','yes');
 assert(row(questions(rs),'copy'));assert(!row(questions(rs),'photos'));
});
test('Dates in conflict are never settled by position',()=>{
 const rs=review('Launch by 15 May 2027. Launch by 28 June 2027.');
 assert.equal(questions(rs)[0].id,'timing');assert(row(rs,'timing').conflict);
});
test('Do not turn a negative website request into a task',()=>{
 const rs=review('We do not want a website. Build a logo.');assert(!tasks(rs).includes('project'));
});
test('Currency decimals remain intact',()=>assert.equal(row(review('Budget ₹1,250.50.'),'budget').value,'₹1,250.50'));
test('Gallery cannot be confirmed from “not required”',()=>assert(!row(review('A gallery is not required.'),'gallery').task));
test('Image dates are not interpreted as launch dates',()=>{
 const rs=review('I will send the photos by 15 May 2027.');assert.equal(row(rs,'timing').status,'Missing');
});
test('Words after a negation must not create tasks',()=>assert.deepEqual(tasks(review('No gallery or blog.')),[]));
test('Vague wording with an explicit date maintains quote offsets',()=>{
 const rs=review('Launch ASAP by 15 May 2027.');assert.equal(row(rs,'timing').value,'15 May 2027');
});

test('A trailing exclusion does not erase positive requests',()=>{
 const rs=review('Build a website with a blog, contact form and no gallery.');
 assert(row(rs,'form').task);assert(row(rs,'blog').task);assert(!row(rs,'gallery').task);
 assert.equal(row(rs,'gallery').spans[0].text,'no gallery');
});
test('No currency is invented for bare numbers',()=>{
 assert.equal(row(review('Budget is 20000.'),'budget').status,'Unclear');
});
test('Project description retains the business',()=>{
 assert.equal(row(review('A website for my restaurant.'),'project').value,'website for my restaurant');
});
test('Excluded or unresolved replies do not make checklist commitments',()=>{
 const rs=review('Maybe a gallery.');
 for(const v of ['exclude','open'])assert(!row(resolve(rs,'gallery','Not now',v),'gallery').task);
});
