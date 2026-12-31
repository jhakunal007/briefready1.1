const {test}=require('node:test');
const assert=require('node:assert/strict');
const analyse=text=>runAnalysis(text,'2026-12-30');
const {analyse:runAnalysis,questions,resolve,refresh,replyWarning,draft}=require('../engine');
const get=(rs,id)=>rs.find(r=>r.id===id);
const row=(text,id)=>get(analyse(text),id);
const tasks=text=>analyse(text).filter(r=>r.task).map(r=>r.id).sort();
const scenarios=[
  ['Please leave out the admin panel.',[]],
  ['Please do not skip the shopping cart.',['cart']],
  ['Avoid online payments and include a gallery.',['gallery']],
  ['A logo and a website are required.',['project','project_website']],
  ['Add a blog, but do not include checkout.',['blog']],
  ['If funding comes through, add a booking system.',[]],
  ['Contact form only after legal approval.',[]],
  ['We want a newsletter and possibly a map.', ['newsletter']],
  ['No checkout, login or shopping cart.',[]],
  ['A newsletter is strictly forbidden.',[]],
  ['We need an online shop without a blog.', ['project']],
  ['Remove login but keep checkout.', ['checkout']],
  ['The shop already exists. Add a gallery.', ['gallery']],
  ['ऑनलाइन payments नहीं चाहिए।',[]],
  ['Online payments mat lagana.',[]],
  ['Blog nahi chahiye lekin gallery chahiye.', ['gallery']],
  ['No need to add a gallery or a contact form.',[]],
  ['The client has not approved the booking system yet.',[]],
  ['Do not build a website with payments.',[]],
];
for(const [text,expected] of scenarios)test(text,()=>assert.deepEqual(tasks(text),expected));
for(const [input,expected] of [
 ['₹2.75 crore','₹2.75 crore'],['INR 1,50,000','INR 1,50,000'],['₹25K–₹40K','₹25K–₹40K'],['Rs. 80 thousand','Rs. 80 thousand'],
 ['between €2,500 and €3,000','between €2,500 and €3,000'],['₹3 gazillion',null],['₹7,00',null]
])test('Budget '+input,()=>{const r=row('Budget '+input+'.','budget');if(expected){assert.equal(r.value,expected);assert.equal(r.status,'Confirmed');}else assert.notEqual(r.status,'Confirmed');});
for(const [input,valid] of [['29 February 2028',true],['29 February 2100',false],['30 April 2029',true],['2028-04-31',false],['2031-13-12',false],['June 12th, 2027',true]])
 test('Deadline '+input,()=>assert.equal(row('Deadline '+input,'timing').status==='Confirmed',valid));
test('Unknown details next to known work stay visible',()=>assert(analyse('Build a website with geofencing.').some(r=>r.status==='Unclear'&&r.value.includes('geofencing'))));
test('No truncated budgets or impossible dates in output',()=>{
 const rs=analyse('Build a website. Please refrain from implementing online payments. Our budget is ₹2 crore. Launch by 31 February 2027.');
 assert.match(draft(rs),/Budget — ₹2 crore/);assert.doesNotMatch(draft(rs),/31 February/);assert.deepEqual(rs.filter(r=>r.task).map(r=>r.id),['project']);
});
test('Activating booking adds a question. Undo snapshot is untouched',()=>{
 const before=analyse('Maybe add a booking system.'),after=resolve(before,'booking','Yes, please include booking.','yes');
 assert(get(questions(after),'bookingFlow'));assert(!get(before,'bookingFlow'));
 assert(!get(refresh(after.filter(r=>r.id!=='booking')),'bookingFlow'));
});
test('A negative client reply cannot add booking',()=>{
 const rs=analyse('Maybe booking.'),no='No, we do not want online booking.';
 assert(replyWarning(get(rs,'booking'),no,'yes'));assert(!get(resolve(rs,'booking',no,'yes'),'booking').task);
 assert.equal(get(resolve(rs,'booking',no,'exclude'),'booking').stance,'no');
});
test('Conditional and conflicting replies trigger review',()=>{
 const r=row('Maybe login.','login');assert(replyWarning(r,'Only if approved','yes'));assert(replyWarning(r,'Yes, include login','exclude'));
});
test('Date reply validation',()=>assert(replyWarning(row('Build a site','timing'),'31 April 2028','yes')));
test('Repeated equivalent amounts agree',()=>assert.equal(row('Budget is ₹2 lakh. Budget ₹2,00,000.','budget').status,'Confirmed'));
test('Round-trip client quote offsets including emoji and decimals',()=>{
 const s='⭐ We supply photos and you build a site. Budget ₹2.5 lakh. Launch by 29 February 2028.';
 for(const r of analyse(s))for(const sp of r.spans)assert.equal(sp.text,s.slice(sp.start,sp.end));
});
test('Polite passive exclusions stay off the checklist',()=>assert.deepEqual(tasks('The website should have a blog but payments should be avoided.'),['blog','project']));
test('New work after historical context',()=>assert.deepEqual(tasks('We already have a website with a gallery and want to add a contact form.'),['form']));
test('Tax qualifications stay open',()=>assert.equal(row('Budget ₹2 crore plus GST.','budget').status,'Unclear'));
test('A project spending ceiling is preserved',()=>assert.equal(row('No more than ₹2 lakh for the website.','budget').value,'No more than ₹2 lakh'));
test('A qualified preference is uncertain',()=>assert.equal(row('We need a site, preferably without checkout.','checkout').status,'Unclear'));
