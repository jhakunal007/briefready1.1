'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const engine=require('../engine.js');
const byId=(rows,id)=>rows.find(r=>r.id===id);
const get=text=>byId(engine.analyse(text),'budget');
for(const [text,expected] of [
 ['Our maximum budget is two lakh fifty thousand rupees.','Up to ₹2,50,000'],
 ['We can spend fifty thousand rupees.','₹50,000'],
 ['Budget: INr two crore five lakh sixty thousand.','₹2,05,60,000'],
 ['My budget is twenty-five thousand dollars.','$25,000'],
 ['Budget is one hundred and fifty thousand euros.','€150,000'],
 ['Our budget is three million dollars.','$3,000,000'],
 ['Budget is between sixty thousand and ninety thousand rupees.','₹60,000 – ₹90,000'],
 ['Minimum budget is two lakh rupees.','At least ₹2,00,000'],
 ['Budget: two lakh and fifty thousand rupees.','₹2,50,000']
])test('Currency words · '+text,()=>{
  const b=get(text);assert.equal(b.status,'Confirmed');assert.equal(b.value,expected);
  for(const sp of b.spans)assert.equal(text.slice(sp.start,sp.end),sp.text);
});
for(const text of ['Budget about fifty thousand rupees.', 'Budget one lakh or two lakh rupees.', 'The budget is between one and two lakh rupees.', 'Budget is fifty thousand.', 'Tickets cost two hundred rupees each.', 'We paid fifty thousand rupees for the old website.','Budget is one lakh plus tax in rupees.','Budget ₹two thousand dollars.'])
 test('Withhold ambiguous amount · '+text,()=>assert.notEqual(get(text).status,'Confirmed'));
test('The original reply and normalized amount are both retained',()=>{
 const reply='Our maximum budget is two lakh fifty thousand rupees.';
 const b=byId(engine.resolve(engine.analyse('Build a shop.'),'budget',reply,'yes'),'budget');
 assert.equal(b.reply,reply);assert.equal(b.value,'Up to ₹2,50,000');
});
for(const [text,expected] of [
 ['Budget do lakh rupaye hai.','₹2,00,000'],
 ['Budget do lakh pachaas hazaar rupaye hai.','₹2,50,000'],
 ['बजट दो लाख पचास हजार रुपये है।','₹2,50,000'],
 ['Budget cannot exceed fifty thousand rupees.','Up to ₹50,000']
])test('Additional currency phrases · '+text,()=>assert.equal(get(text).value,expected));
test('Unsupported number words do not produce a partial charge',()=>{
 assert.equal(get('Budget do lakh sattavan hazaar rupaye hai.').status,'Unclear');
});
