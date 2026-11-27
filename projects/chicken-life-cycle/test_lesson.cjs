'use strict';
const assert=require('node:assert/strict');
const L=require('./lesson.js');
let scenarios=0;
for(let stage=0;stage<8;stage++)for(const {id:family} of L.families)for(const level of [1,2,3]){
 const s=L.create(stage,family,level);
 while(!s.complete){
  const bank=L.options(s),expected=L.target(s);assert.equal(bank.length,level);assert.equal(new Set(bank).size,level);assert(bank.includes(expected));
  const before=s.index;
  if(level>1){const wrong=bank.find(x=>x!==expected);const r=L.choose(s,wrong);if(r.needsPlacement)L.place(s);assert.equal(s.index,before);assert.equal(s.complete,false);assert.equal(s.last,'retry');}
  const r=L.choose(s,expected);if(r.needsPlacement){assert.equal(s.index,before);assert.equal(s.selected,expected);L.place(s);}
  assert.equal(s.index,before+1);
 }
 assert.deepEqual(s.placed,L.targets(s));assert.equal(L.options(s).length,0);assert.equal(L.choose(s,'egg').accepted,false);
 assert.equal(s.misses,level===1?0:L.targets(s).length);scenarios++;
}
const s=L.create(7,'sequence',3);assert.equal(L.place(s).accepted,false);assert.equal(L.choose(s,'not-an-option').accepted,false);assert.equal(s.index,0);
const reset=L.create();assert.equal(reset.index,0);assert.equal(reset.misses,0);assert.equal(reset.selected,null);assert.equal(reset.complete,false);
assert.throws(()=>L.create(-1));assert.throws(()=>L.create(0,'unknown'));assert.throws(()=>L.create(0,'find',4));
console.log(JSON.stringify({passed:true,learning_scenarios:scenarios,scope:'Eight stages × six activity families × three choice settings; incorrect responses, explicit placement, completion lock, invalid input, fresh state. No original app or learner data executed.'},null,2));
