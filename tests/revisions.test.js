const {test}=require('node:test'),assert=require('node:assert/strict');
const {analyse,resolve,replyWarning,draft}=require('../engine');
const tasks=rows=>rows.filter(r=>r.task).map(r=>r.id).sort();
for (const [text,expected] of [
 ['Add a gallery now and payments in version two.',['gallery']],
 ['Include a gallery and defer the newsletter.',['gallery']],
 ['Build a website with a blog in version 2.',['project']],
 ['Pick between a gallery and a blog, plus login.',['login']],
 ['Include a map and ditch the shopping cart.',['map']],
 ['Add a menu, not live chat.',['menu']],
 ['A blog and a newsletter. Drop the latter.',['blog']],
 ['Implement refund tracking and a wishlist.',['refund_tracker','wishlist']],
 ['Add a gallery. A gallery is prohibited.',[]],
 ['Do not omit search.',['search']],
 ['Exclude dark mode. Stock alerts in phase four.',[]]
])test(text,()=>assert.deepEqual(tasks(analyse(text)),expected));
test('Choice is exclusive and the reply must match the selected option',()=>{
 const rows=analyse('Choose between a gallery and a blog.');
 assert.deepEqual(tasks(rows),[]);
 assert.ok(replyWarning(rows.find(r=>r.id==='blog'),'Use the gallery','yes'));
 const next=resolve(rows,'gallery','Choose the gallery','yes');
 assert.deepEqual(tasks(next),['gallery']);
 assert.equal(next.find(r=>r.id==='blog').stance,'no');
});
test('Unseen nouns become questions with exact source text and require confirmation',()=>{
 const text='Include a pollen forecast widget and a carbon savings calculator.';
 const rows=analyse(text);
 assert.deepEqual(tasks(rows),[]);
 const candidates=rows.filter(x=>x.reason==='candidate');
 assert.deepEqual(candidates.map(x=>x.title),['Pollen forecast widget','Carbon savings calculator']);
 for(const r of candidates)assert.equal(text.slice(r.spans[0].start,r.spans[0].end),r.spans[0].text);
 assert.deepEqual(tasks(resolve(rows,candidates[0].id,'Yes, include it.','yes')),[candidates[0].id]);
});
for(const reply of ['Waiting on our sponsor','Only once the board agrees','Pending legal sign-off','If approved','We are still waiting for clearance'])
 test('Block '+reply,()=>{
 const rows=analyse('Maybe add a form. A blog is optional.');
 for(const choice of ['exclude','yes']){
 const next=resolve(rows,'blog',reply,choice);
 assert.equal(next.find(r=>r.id==='blog').status,'Unclear');
 assert.deepEqual(tasks(next),[]);
 }
});
for(const [text,want] of [
 ['Launch by 6 May 2035.','By 6 May 2035'],
 ['Launch on or before 5 April 2034.','on or before 5 April 2034'],
 ['The maximum spend is ₹78,900.','maximum spend is ₹78,900'],
 ['Our budget is at most two lakh rupees.','Up to ₹2,00,000']
])test(text,()=>assert.ok(draft(analyse(text)).includes(want)));
