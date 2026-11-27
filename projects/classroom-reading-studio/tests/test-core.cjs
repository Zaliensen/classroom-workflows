const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.resolve(__dirname,'..'),core=require(path.join(dir,'source-core.js')),context={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(dir,'lesson-data.js'),'utf8'),context);
const pages=JSON.parse(JSON.stringify(context.window.LESSON_DATA.pages));
let combinations=0;
for(const page of pages)for(const task of page.tasks)for(const level of [1,2,3]){
 const p=core.begin();
 while(!p.complete){
  const options=core.choices(task,{level,wordStep:p.wordStep,taskIdx:0,page:0});
  const wanted=task.kind==='build'?task.word[p.wordStep]:task.answer;
  assert(options.includes(wanted));assert.equal(new Set(options).size,options.length);assert(options.every(x=>typeof x==='string'));
  const wrong=options.find(x=>x!==wanted);assert.equal(core.respond(task,p,wrong).correct,false);assert.equal(p.complete,false);
  assert.equal(core.respond(task,p,wanted,true).correct,true);
 }
 assert(p.helpUsed);const attempts=p.attempts;assert.equal(core.respond(task,p,task.answer).accepted,false);assert.equal(p.attempts,attempts);combinations++;
}
assert.throws(()=>core.choices(pages[0].tasks[0],{level:0,wordStep:0,taskIdx:0,page:0}));
assert.throws(()=>core.choices(pages[0].tasks[2],{level:1,wordStep:99,taskIdx:0,page:0}));
assert.equal(core.escapeHtml('<x> & "'), '&lt;x&gt; &amp; &quot;');
console.log('PASS '+combinations+' task/choice-field combinations plus invalid-state and escaping checks');
