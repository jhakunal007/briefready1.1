'use strict';
const $=s=>document.querySelector(s), app=$('#app'), modal=$('#modal');
const shapes={
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 2.8c-1 .5-1 1-1 2M12 17h.01',
 plus:'M5 12h14M12 5v14', close:'M6 6l12 12M6 18 18 6', down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',
 copy:'M10 9h10a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1V10a1 1 0 0 1 1-1M15 5V3H3v12h2',
 doc:'M14 2H5v20h14V7l-5-5v6h5M9 12h6m-6 5h6',
 edit:'M4 16 16 4a2.85 2.85 0 0 1 4 4L8 20l-5 1 1-5M14 6l4 4',
 chat:'M20 16a2 2 0 0 1-2 2H9l-6 4V6a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2zM7 9h9m-9 4h6',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3',
 list:'M10 6h11M10 12h11M10 18h11M3 5l1.5 1.5L7 4M3 11l1.5 1.5L7 10M3 17l1.5 1.5L7 16',
 Confirmed:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12l3 3 5-6',
 Unclear:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7.5v5M12 16h.01',
 Missing:'M10 3.2a9 9 0 0 0-5 3M3.2 10a9 9 0 0 0 1 6M7 19.5a9 9 0 0 0 6 1.5M16.5 20a9 9 0 0 0 4-5M21 11a9 9 0 0 0-2.5-5M16 4l-2-.8M9 12h6',
 undo:'m8 4-5 5 5 5M3 9h11a6 6 0 0 1 0 12h-3',
 scan:'M3 8V3h5M16 3h5v5m0 8v5h-5m-8 0H3v-5M3 12h18',
 sample:'M3 5h7l2 2h9v13H3zM7 12h10m-10 4h6'
};
const icon=(name,n=18,c='')=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" class="${c}" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${shapes[name]}"/></svg>`;
document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i,19));
const art=`<svg class="art" aria-hidden="true" viewBox="0 0 158 150">
<path d="M10 102q22-35 40-71t76 2q51 70-9 95t-107-26" fill="#dce3ff"/>
<g transform="rotate(12 80 75)"><rect x="55" y="17" width="76" height="112" rx="9" fill="#9faeff"/></g>
<g transform="rotate(-10 75 74)"><rect x="34" y="20" width="83" height="110" rx="8" fill="#b2bffa"/><rect x="32" y="16" width="83" height="110" rx="8" fill="white" stroke="#b0befe" stroke-width="1.6"/>
<rect x="44" y="31" width="39" height="7" rx="3" fill="#475cde"/>
<path d="M46 50h54M46 58h39M62 78h34M62 95h27M62 110h31" stroke="#cad3f3" stroke-width="4" stroke-linecap="round"/>
<path d="M44 76l4 4 7-8m-11 21 4 4 7-8m-11 19 4 4 7-8" fill="none" stroke="#24b896" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></g>
<g transform="rotate(36 119 82)"><rect x="110" y="31" width="17" height="73" rx="2" fill="#4c60e9"/><path fill="#8295ff" d="M110 32h6v70h-6z"/><path fill="#ffcda2" d="M110 103h17l-8.5 21z"/><path fill="#27356c" d="m115 115 3.5 9 3.5-9z"/><rect x="110" y="25" width="17" height="12" rx="4" fill="#ff998a"/><path fill="#263b99" d="M110 34h17v6h-17z"/></g>
<path d="M17 24v15m-7-7h14m106 79v12m-6-6h12" stroke="#5069eb" stroke-width="3" stroke-linecap="round"/><circle cx="25" cy="121" r="3" fill="#8393f2"/></svg>`;
const examples=[
 ['Restaurant website','I need a modern website for my restaurant with an online booking system and a contact form. We’ll provide the photos. Our budget is ₹25,000. We need it live ASAP.'],
 ['Studio portfolio','Build a simple portfolio website. Add a gallery. No gallery. Include a contact form. Launch by 15 May 2027.'],
 ['Online shop','Build a shop with a shopping cart and product catalogue. No online payments. We might need a blog. Budget up to ₹50,000.'],
 ['Budget in words','Build a shop. A booking system is off the table. After launch, add online payments. Our maximum budget is two lakh fifty thousand rupees. Include a custom gift wrapping selector. Launch no later than 31 May 2028.'],
 ['Uncertain scope','Build a bakery website with a contact form. The board shelved the newsletter. No online payments. Our maximum budget is two lakh fifty thousand rupees.'],
 ['Indirect requests','Build a shop. A booking system is off the table. After launch, add online payments. The maximum budget is ₹60,000.'],
 ['Scope and budget','Build a website. Please refrain from implementing online payments. Our budget is ₹2 crore. Launch by 31 February 2027. Include a gallery only if the sponsor approves.'],
 ['Vague enquiry','Build a modern website quickly.']
];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(action,txt,ico='',cls='',id='')=>`<button data-do="${action}" data-id="${esc(id)}" class="${cls}">${ico?icon(ico,16):''}${esc(txt)}</button>`;
const statuses=['Confirmed','Unclear','Missing'];
let model, historyStack=[], tab='Findings', filter='All', expanded='', editing=false, raw='', page=0, timer;
const byId=id=>model.rows.find(r=>r.id===id);
const questions=()=>BriefEngine.questions(model.rows);
const privacy='Your request stays in this browser.';
function analyseRequest(){
  start(raw);
  openReview();
}
function start(text,sample=-1){
  modal.replaceChildren();
  model={text,rows:(text?BriefEngine.analyse(text):[]),sample,tasks:{},changes:{},qEdits:{}};
  historyStack=[];tab='Findings';filter='All';expanded='';editing=!text;raw=text;page=0;render();
  window.scrollTo(0,0);
  if(editing)$('#request').focus();
}
function save(){historyStack.push(JSON.stringify(model));if(historyStack.length>80)historyStack.shift();}
function toast(text){clearTimeout(timer);$('#toast').textContent=text;timer=setTimeout(()=>$('#toast').textContent='',2800);}
function show(title,html){
  modal.innerHTML=`<div class="spread"><h2 id="dialogtitle">${esc(title)}</h2><button class="plain" aria-label="Close" data-do="close">${icon('close')}</button></div>${html}`;
  if(!modal.open)modal.showModal();
  modal.querySelector('textarea,input')?.focus();
}
function confirmReplace(html){
  show('Replace this request?',`<p>Starting another review will clear this request, its replies and any edits. Copy anything you want to keep first.</p><div class="actions">${btn('close','Cancel')}${html}</div>`);
}
function highlight(){
 const text=model.text;
 const spans=model.rows.flatMap(r=>r.spans.map(s=>({...s,id:r.id,status:r.status,active:expanded===r.id})));
 const cuts=[...new Set([0,text.length,...spans.flatMap(s=>[s.start,s.end])])].sort((a,b)=>a-b);
 return cuts.slice(1).map((end,i)=>{
  const start=cuts[i],val=esc(text.slice(start,end));
  const candidates=spans.filter(s=>s.start<=start&&s.end>=end);
  const sp=candidates.find(s=>s.active)||candidates[0];
  if(!sp)return val;
  return `<mark class="${sp.active?'active':sp.status}" data-do="locate" data-id="${sp.id}">${val}</mark>`;
 }).join('');
}
function source(){
 if(editing)return `<div class="panel source"><div class="spread"><h2><label for="request">Client request</label></h2>${model.text?btn('cancel','Cancel','','plain'):btn('clear','Clear','','plain')}</div>
 <textarea id="request" class="editor" placeholder="Paste a client email or chat message here…" aria-describedby="privacy" spellcheck="false">${esc(raw)}</textarea>
 <div class="request-meta"><small id="privacy">${icon('lock',15)}<span>${privacy}</span></small><small id="length">${raw.length} / 5000</small></div>
 <div class="error" role="alert" id="error"></div><button data-do="analyse" aria-describedby="privacy" class="primary">${icon('scan',18)}Analyse Request</button></div>`;
 return `<div class="panel source"><div class="spread"><div class="row">${icon('chat',21,'titleIcon')}<h2>Client request</h2></div>${btn('edit','Edit','edit','plain')}</div>
 <div class="request" id="original" tabindex="0" aria-label="Original request">${highlight()}</div>
 <div class="legend"><span class="key"><b class="dot Confirmed"></b>Confirmed</span><span class="key"><b class="dot Unclear"></b>Unclear</span></div></div>
 <section class="banner"><div><h2>${tab==='Draft brief'?'Client questions':'Your draft brief'}</h2><p>${tab==='Draft brief'?'Clarify open decisions with your client.':'Review the scope and deliverables before sharing.'}</p>${btn('tab',tab==='Draft brief'?'View questions':'View draft brief',tab==='Draft brief'?'chat':'doc','',tab==='Draft brief'?'Questions':'Draft brief')}</div>${art}</section>`;
}
const decisionLabel=r=>r.conflict?'Conflict':r.stance==='no'?'Excluded':r.reason==='later'?'Later':r.reason==='conditional'?'Conditional':r.reason==='choice'?'Choice':r.reason==='candidate'?'Review':r.status;
const statusTag=r=>`<span class="badge ${r.conflict?'warn':r.status}">${decisionLabel(r)}</span>`;
function details(r){
 return `<div class="details">
 ${r.reason==='review'?'<p class="notice">The wording may limit this feature. Confirm it with the client before including it.</p>':''}
 ${r.conflict?'<p><b>Conflicting instructions.</b> This item is off the checklist until the client confirms it.</p>':''}
 ${r.spans.length?'<p>Original wording · '+[...new Set(r.spans.map(s=>'“'+esc(s.text)+'”'))].join(' / ')+'</p>':!r.edited?'<p>The original request doesn’t specify this detail.</p>':''}
 ${r.reply?'<p>Client reply · '+esc(r.reply)+'</p>':''}
 ${r.status!=='Confirmed'?'<b>'+esc(r.q)+'</b>':'<b>'+esc(r.value)+'</b>'}
 <div class="actions">${r.status!=='Confirmed'?btn('answer','Record reply','chat','primary',r.id):''}${btn('correct','Edit finding','edit','',r.id)}${btn('remove','Remove','','plain danger',r.id)}</div></div>`;
}
function findings(){
 const rows=model.rows;
 return `<div class="filter" aria-label="Filter findings">${['All',...statuses].map(s=>`<button data-do="filter" data-id="${s}" aria-pressed="${s===filter}" class="${s===filter?'on':''}">${s==='All'?'':icon(s,15)}${s} <span>${s==='All'?rows.length:rows.filter(r=>r.status===s).length}</span></button>`).join('')}</div>`+
 (rows.filter(r=>filter==='All'||r.status===filter).map(r=>{
 const open=r.id===expanded;
 const sub=r.id==='budget'&&r.status==='Confirmed'?(r.qualifier||'')+r.value:r.edited?'User edit · '+r.value:r.reply?'Client reply · '+r.reply:r.spans.length?[...new Set(r.spans.map(s=>'“'+s.text+'”'))].join(' / '):r.q;
 return `<div class="item ${r.status}"><button data-do="toggle" data-id="${r.id}" aria-expanded="${open}" class="finding"><span class="state">${icon(r.status,19)}</span><span class="text">${esc(r.title)}<span class="sub">${esc(sub)}</span></span>${statusTag(r)}${icon('right',17,'chev')}</button>${open?details(r):''}</div>`;
 }).join('')||'<div class="pad"><p>No findings in this category.</p></div>')+`<div class="pad">${btn('add','Add finding','plus','plain link')}</div>`;
}
const briefText=()=>model.rows.map(r=>model.changes[r.id]!==undefined?r.title+' — '+model.changes[r.id]+' [User edit]':BriefEngine.line(r)).join('\n');
const tasks=()=>model.rows.filter(r=>r.status==='Confirmed'&&r.task);
const taskText=r=>model.tasks[r.id]?.name||((r.id==='project'||r.kind==='project')?'Build '+r.value:r.id==='pages'?'Create '+r.value:r.kind==='feature'&&!r.reply?'Include '+r.value:r.value);
function draft(){
 return `<div class="pad"><div class="spread"><h2>Project brief</h2>${btn('copyBrief','Copy brief','copy','primary mini')}</div>
 <p>Select a line to edit the draft. User edits stay separate from client quotes.</p>
 ${model.rows.map(r=>`<button class="briefline" data-do="editLine" data-id="${r.id}"><strong>${esc(r.title)}</strong><span>${esc(model.changes[r.id]??(r.status==='Confirmed'?(r.qualifier||'')+r.value:'To be confirmed'))}${r.id in model.changes||r.edited?' · User edit':r.reply?' · Client reply':''}</span>${icon('edit',15)}</button>`).join('')}
 <div class="spread deliverables"><h2>Deliverables</h2>${btn('copyTasks','Copy list','copy','mini')}</div>
 ${tasks().map(r=>`<div class="task"><input type="checkbox" aria-label="Mark item complete" data-check="${r.id}" id="check-${r.id}" ${model.tasks[r.id]?.done?'checked':''}><label for="check-${r.id}">${esc(taskText(r))}${model.tasks[r.id]?.name||r.edited?' · User edit':''}</label>${btn('editTask','Edit','','plain link mini',r.id)}</div>`).join('')||'<p>No confirmed deliverables yet.</p>'}
 </div>`;
}
const qText=r=>model.qEdits[r.id]||r.q;
const currentQs=()=>questions().slice(page*5,page*5+5);
function questionView(){
 let q=questions();page=Math.max(0,Math.min(page,Math.ceil(q.length/5)-1));
 return `<div class="pad"><div class="spread"><h2>Client questions</h2>${q.length?btn('copyQ','Copy questions','copy','primary mini'):''}</div>
 <p>${q.length?'In priority order. Copy up to five at a time.':'There are no open questions. Check your brief before sharing.'}</p>
 ${currentQs().map((r,i)=>`<section class="q"><div class="row"><strong>${i+1+page*5}. ${esc(r.title)}</strong>${statusTag(r)}</div><p>${esc(qText(r))}</p><div class="row">${btn('answer','Record reply','chat','mini link',r.id)}${btn('editQ','Edit','edit','plain mini',r.id)}</div></section>`).join('')}
 <div class="spread">${page?btn('previous','Previous','','mini'):''}${(page+1)*5<q.length?btn('next','More questions','','mini'):''}</div>
 ${model.rows.filter(r=>r.reply).map(r=>`<div class="notice">Client reply · ${esc(r.title)}<br>${esc(r.reply)}</div>`).join('')}</div>`;
}
function render(){
 const reviewing=!editing&&model.text;
 document.querySelector('header [data-do=new]').hidden=editing&&!model.text;
 app.innerHTML=`<div class="spread heading"><div><h1>${reviewing?'Project review':model.text?'Edit request':'New request'}</h1><p>${reviewing?'Check the scope, resolve open questions and prepare your brief.':'Turn a client message into a project brief.'}</p></div>
 <div class="row">${reviewing&&historyStack.length?btn('undo','Undo','undo'):''}${btn('examples',model.sample>=0&&!editing?'Example: '+examples[model.sample][0]:'Try an example','sample','examples').replace('</button>',icon('down',15)+'</button>')}</div></div>
 <div class="grid"><aside class="left">${source()}</aside>
 <section id="review" class="panel" aria-label="Request review">${reviewing?`<nav class="tabs" aria-label="Review sections">${[['Findings','list'],['Draft brief','doc'],['Questions','chat']].map(([s,ico])=>`<button data-do="tab" data-id="${s}" aria-pressed="${s===tab}" class="${s===tab?'on':''}">${icon(ico,18)}${s}${s==='Questions'?'<span class="count">'+questions().length+'</span>':''}</button>`).join('')}</nav>${tab==='Findings'?findings():tab==='Draft brief'?draft():questionView()}`:`<div class="blank">${art}<h2>Review your client’s request</h2><p>See confirmed requirements, unclear wording and missing details alongside the original message.</p></div>`}</section></div>`;
}


function copyText(text){
 if(!text.trim())return toast('Nothing to copy yet.');
 function fallback(){show('Copy manually','<p>Select and copy this text with your device’s copy command.</p><textarea readonly aria-label="Text to copy" rows="9">'+esc(text)+'</textarea>');modal.querySelector('textarea').select();}
 if(!navigator.clipboard)return fallback();
 navigator.clipboard.writeText(text).then(()=>toast('Copied to clipboard'),fallback);
}
function refreshScope(rows){
 const next=BriefEngine.refresh(rows);
 for(const key of ['bookingFlow','formFields']){
   if(!next.some(row=>row.id===key)){
     delete model.changes[key];delete model.tasks[key];delete model.qEdits[key];
   }
 }
 return next;
}
function editBox(action,r){
 const opts={
   answer:['Record client reply',qText(r),''],
   editQ:['Edit question','Question for your client',qText(r)],
   editLine:['Edit draft line','This changes the draft only. Use Edit finding to change the scope.',model.changes[r.id]??(r.status==='Confirmed'?(r.qualifier||'')+r.value:'To be confirmed')],
   editTask:['Edit checklist item','This changes only the checklist wording.',taskText(r)],
   correct:['Edit finding','Corrections will be marked as user edits.',r.value],
   add:['Add finding','This will be marked as a user edit.','']
 };
 const [title,desc,value]=opts[action];
 const inclusion=r.kind==='feature'||r.kind==='project'||['features','pages','project'].includes(r.id);
 const manual=['correct','add'].includes(action);
 show(title,`<form id="change"><p>${esc(desc)}</p>
 ${manual?'<label class="field" for="topic">Topic</label><input type="text" id="topic" maxlength="60" required value="'+esc(r.title)+'">':''}
 <label class="field" for="entry">${manual?'Details':esc(r.title)}</label>
 <textarea required id="entry" maxlength="1000" rows="3">${esc(value)}</textarea>
 ${action==='answer'?`${r.reason==='choice'&&r.options?'<p>Including this option will exclude the other open alternatives.</p>':''}<label class="field" for="choice">How does the reply affect this decision?</label><select id="choice"><option value="open">Keep open</option><option value="yes">${inclusion?'Include in scope':'Confirm this answer'}</option><option value="exclude">Exclude from scope</option></select>`:''}
 ${manual?`<label class="field" for="classification">Status</label><select id="classification">${statuses.map(s=>`<option ${(r.status||'Unclear')===s?'selected':''}>${s}</option>`).join('')}</select><label class="field"><input type="checkbox" id="task" ${r.task?'checked':''}> Include as a task when confirmed</label>`:''}
 <div class="actions">${btn('close','Cancel')}<button type="submit" class="primary">Save changes</button></div></form>`);
 const clearWarning=()=>$('#entry').setCustomValidity('');
 $('#entry').oninput=clearWarning;
 if(action==='answer')$('#choice').onchange=clearWarning;
 $('#change').onsubmit=e=>{
  e.preventDefault();
  const v=$('#entry').value.trim(),key=r.id;
  if(!v||manual&&!$('#topic').value.trim()){const el=!v?$('#entry'):$('#topic');el.setCustomValidity('Please enter text.');el.reportValidity();el.oninput=()=>el.setCustomValidity('');return;}
  if(action==='answer'){
    const warning=BriefEngine.replyWarning(r,v,$('#choice').value);
    if(warning){$('#entry').setCustomValidity(warning);$('#entry').reportValidity();return;}
  }
  save();
  if(action==='answer'){
    model.rows=refreshScope(BriefEngine.resolve(model.rows,key,v,$('#choice').value));
    delete model.changes[key];delete model.tasks[key];
  }else if(action==='editQ')model.qEdits[key]=v;
  else if(action==='editLine')model.changes[key]=v;
  else if(action==='editTask')model.tasks[key]={...model.tasks[key],name:v};
  else{
    const title=$('#topic').value.trim(),status=$('#classification').value;
    Object.assign(r,{status,title,value:v,qualifier:'',stance:'',reason:'',edited:true,conflict:false,task:status==='Confirmed'&&$('#task').checked,q:r.q||'Could you clarify '+title+'?'});
    if(action==='add')model.rows.push(r);
    model.rows=refreshScope(model.rows);
    delete model.changes[key];delete model.tasks[key];
  }
  modal.close();filter='All';expanded='';render();toast('Changes saved. Use Undo to revert.');
 };
}
function openReview(){
 const top=$('#review').getBoundingClientRect().top;
 if(top<0||top>window.innerHeight*.52)$('#review').scrollIntoView({block:'start'});
}
let serial=0;
document.addEventListener('input',e=>{
 if(e.target.id==='request'){raw=e.target.value;$('#length').textContent=raw.length+' / 5000';$('#error').textContent='';}
});
document.addEventListener('change',e=>{
 const k=e.target.dataset.check;if(!k)return;
 save();model.tasks[k]={...model.tasks[k],done:e.target.checked};render();$('#check-'+k)?.focus();
});
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-do]');if(!button)return;
 e.preventDefault();
 const {do:a,id}=button.dataset,r=byId(id);
 const dirty=historyStack.length||editing&&raw.trim()!==model.text.trim()||model.sample<0&&model.text;
 switch(a){
  case 'help':show('How BriefReady works',`<div class="helpText">
    <p><b>1. Paste a request.</b> Select Analyse Request to create a draft.</p>
    <p><b>2. Check the findings.</b> Select a finding to see its source. Only confirmed work goes on the checklist.</p>
    <p><b>3. Resolve open questions.</b> Record client replies, then review and copy your brief or list.</p>
    <p>Analysis runs in this browser. Refreshing clears this review.</p>
  </div>${btn('close','Got it','','primary')}`);break;
  case 'close':modal.close();break;
  case 'new':if(dirty)confirmReplace(btn('reset','New request','','primary'));else start('');break;
  case 'reset':modal.close();start('');break;
  case 'examples':show('Try an example',examples.map(([name,text],i)=>`<button class="option" data-do="sample" data-id="${i}">${icon('doc')}<span>${esc(name)}<small>${esc(text)}</small></span></button>`).join(''));break;
  case 'sample':if(dirty){confirmReplace(btn('load','Load example','','primary',id));break;}
  case 'load':modal.close();start(examples[+id][1],+id);break;
  case 'edit':editing=true;raw=model.text;render();$('#request').focus();break;
  case 'clear':raw='';render();$('#request').focus();break;
  case 'cancel':editing=false;raw=model.text;render();break;
  case 'analyse':
    if(!raw.trim()||raw.length>5000){$('#error').textContent='Enter a request between 1 and 5,000 characters.';$('#request').focus();break;}
    if(historyStack.length){confirmReplace(btn('replace','Replace review','','primary'));break;}
    analyseRequest();break;
  case 'replace':
    modal.addEventListener('close',()=>analyseRequest(),{once:true});
    modal.close();break;
  case 'tab':tab=id;filter='All';expanded='';page=0;render();openReview();break;
  case 'filter':filter=id;expanded='';render();break;
  case 'locate':case 'toggle':{
    if(a==='locate'){filter='All';tab='Findings';}
    expanded=a==='toggle'&&expanded===id?'':id;render();
    const target=$('[data-do="toggle"][data-id="'+id+'"]');
    if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'nearest'});}
    const mark=$('mark.active');
    if(mark){
      const box=$('#original');box.scrollTop+=mark.getBoundingClientRect().top-box.getBoundingClientRect().top-40;
      if(innerWidth<=840&&a==='toggle')mark.scrollIntoView({block:'nearest'});
    }
    break;
  }
  case 'undo':if(historyStack.length){model=JSON.parse(historyStack.pop());expanded='';filter='All';render();toast('Last change undone');}break;
  case 'add':editBox(a,{id:'manual'+(++serial),title:'',spans:[],value:''});break;
  case 'correct':case 'answer':case 'editQ':case 'editLine':case 'editTask':editBox(a,r);break;
  case 'remove':save();model.rows=model.rows.filter(x=>x.id!==id);if(['form','booking'].includes(id))model.rows=refreshScope(model.rows);expanded='';render();toast('Finding removed. Use Undo to restore.');break;
  case 'previous':page--;render();openReview();break;
  case 'next':page++;render();openReview();break;
  case 'copyQ':copyText(currentQs().map((x,i)=>i+1+'. '+qText(x)).join('\n'));break;
  case 'copyTasks':copyText(tasks().map(x=>(model.tasks[x.id]?.done?'[x] ':'[ ] ')+taskText(x)+(model.tasks[x.id]?.name||x.edited?' [User edit]':'')).join('\n'));break;
  case 'copyBrief':copyText(briefText());break;
 }
 if(!modal.open&&e.detail===0&&!document.activeElement?.matches('input,textarea,button')){
  [...document.querySelectorAll('button[data-do]')].find(b=>b.dataset.do===a&&b.dataset.id===id)?.focus({preventScroll:true});
 }
});
start('');

