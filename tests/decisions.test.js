'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {analyse,replyWarning}=require('../engine');
for(const [text,id,expected] of [
 ['Add a wish list and a booking form.','booking',true],
 ['Please put the gallery into the first build.','gallery',true],
 ['Put the gallery in the release only if approved.','gallery',false],
 ['Our editor has not signed off on the newsletter.','newsletter',false],
 ['Our editor has signed off on the newsletter.','newsletter',true],
 ['We are getting pricing for the booking system before committing.','booking',false],
 ['Keep the blog.','blog',true],
 ['The owner is testing the waters with online payments.','payments',false],
 ['The founder is tempted by live chat but has doubts.','chat',false],
 ['The gallery is a contingency plan in case the shoot fails.','gallery',false]
])test('Scope check · '+text,()=>{
 const row=analyse(text).find(r=>r.id===id);
 assert.ok(row);
 assert.equal(row.task,expected);
 assert.equal(row.status,expected?'Confirmed':'Unclear');
});
test('An unapproved reply cannot close an open feature',()=>{
 const blog=analyse('Maybe add a blog.').find(r=>r.id==='blog');
 assert.ok(replyWarning(blog,'It has not been approved by our partners.','yes'));
});
