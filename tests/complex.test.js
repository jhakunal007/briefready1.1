'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const engine=require('../engine.js');
const {cases,evaluate}=require('./evaluate.js');
assert.equal(cases.length,500);
assert.equal(new Set(cases.map(c=>c.text)).size,500);
assert.equal(new Set(cases.map(c=>c.id)).size,500);
for(const scenario of cases){
  test(scenario.id+' '+scenario.category+' · '+scenario.text.replace(/\s+/g,' '),()=>{
    assert.deepEqual(evaluate(engine,scenario),[],scenario.text);
  });
}
