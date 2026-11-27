const assert=require('node:assert/strict'),{optionsFor}=require('../task-options.cjs');
for(const [step,letter] of [...'CAT'].entries()){const result=optionsFor({id:'synthetic-spelling',type:'spell',word:'CAT'},step);assert.equal(result.correct,letter);assert(result.options.some(x=>x.id===letter));assert.equal(new Set(result.options.map(x=>x.id)).size,3);}
const order={id:'synthetic-sequence',type:'sort',items:[{id:'one',label:'First'},{id:'two',label:'Next'},{id:'three',label:'Last'}],correctOrder:['one','two','three']};
const next=optionsFor(order,1,['one']);assert.equal(next.correct,'two');assert(!next.options.some(x=>x.id==='one'));
const word=optionsFor({id:'synthetic-word',wordChoice:true,storyText:'A leaf is near a stone.',targetWord:'leaf',correct:'target',choices:[{id:'target',icon:'leaf'}]});assert.equal(word.correct,'target');assert(word.options.some(x=>x.label==='leaf'));
assert.throws(()=>optionsFor({type:'spell',word:'CAT'},3));console.log('PASS spelling target/order, unique distractors, used-sequence exclusion, word choices and invalid position');
