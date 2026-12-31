'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path'),vm=require('node:vm');
const {analyse}=require('../engine');
for(const [text,id] of [
 ['The board shelved the newsletter.','newsletter'],
 ['Our team is still evaluating checkout.','checkout'],
 ['The founder has vetoed a blog.','blog'],
 ['The design team is exploring a gallery.','gallery'],
 ['The agency is weighing a newsletter.','newsletter'],
 ['An enquiry form is still under discussion.','form']
])test('Learned review signal for '+text,()=>{
 const r=analyse(text).find(row=>row.id===id);
 assert.equal(r.reason,'review');
 assert.equal(r.task,false);
 assert.equal(r.status,'Unclear');
 assert.equal(r.spans[0].text,text.slice(0,-1));
});
for(const [text,expected] of [
 ['We decided against adding a gallery and want a blog.',['blog']],
 ['Build a website with a newsletter in phase two.',['project']],
 ['Add a contact form. The board shelved the newsletter.',['form']],
 ['Build a shop. A booking system is off the table. After launch, add online payments. Include a custom gift wrapping selector.',['project','gift']],
 ['Build a web app with SSO and CRM.',['project','sso','crm']],
 ['A booking system was postponed by the board.',[]],
 ['We need the website with an optional blog.',['project']],
 ['We need a gallery. No gallery.',[]],
 ['The board shelved the newsletter. We need a gallery.',['gallery']]
])test('Checklist for '+text,()=>{
 assert.deepEqual(analyse(text).filter(r=>r.task).map(r=>r.id),expected);
});
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
test('The static entry point loads and produces a review with no network capability',()=>{
 const html=read('index.html');
 assert.match(html,/connect-src 'none'/);
 const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(scripts,['scope-model.js','engine.js','app.js']);
 const app={},handlers={};
 const nodes={'#app':app,'#modal':{replaceChildren(){}},'#request':{focus(){}},
   '#length':{},'#error':{},'#review':{getBoundingClientRect:()=>({top:5})},'header [data-do=new]':{}};
 const box=vm.createContext({window:{innerHeight:700,scrollTo(){}},
  document:{querySelector:s=>nodes[s],querySelectorAll:()=>[],addEventListener(k,f){handlers[k]=f;}}});
 for(const script of scripts){
   assert.doesNotMatch(read(script),/\b(fetch|XMLHttpRequest|WebSocket|sendBeacon|localStorage|sessionStorage|indexedDB)\b/);
   vm.runInContext(read(script),box);
 }
 assert.match(app.innerHTML,/Your request stays in this browser/);
 assert.equal(app.innerHTML.match(/data-do="analyse"/g).length,1);
 handlers.input({target:{id:'request',value:'Build a shop. The board shelved the newsletter. Our maximum budget is two lakh fifty thousand rupees.'}});
 handlers.click({preventDefault(){},detail:1,target:{closest:()=>({dataset:{do:'analyse'}})}});
 assert.match(app.innerHTML,/Up to ₹2,50,000/);
 assert.match(app.innerHTML,/View draft brief/);
 assert.match(app.innerHTML,/class="item Unclear".*?data-id="newsletter"/s);
});
