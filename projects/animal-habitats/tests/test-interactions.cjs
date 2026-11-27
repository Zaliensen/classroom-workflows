'use strict';
// Run only the reviewed demo adapter with an in-memory DOM and a controlled clock.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const dir=path.resolve(__dirname,'..'),nodes=new Map();let now=1000,active=null;
function element(){return {children:[],dataset:{},value:'',disabled:false,classList:{add(){},remove(){},toggle(){return false}},setAttribute(){},append(n){this.children.push(n)},replaceChildren(){this.children=[]},querySelectorAll(){return this.children.filter(n=>n.dataset)},querySelector(){return this.querySelectorAll()[0]||null},focus(){active=this;}};}
const document={getElementById(id){if(!nodes.has(id))nodes.set(id,element());return nodes.get(id)},createElement:element,createTextNode:text=>({textContent:text}),body:element()};
document.getElementById('level').value='2';document.getElementById('learner').value='Demo learner A';
const context={window:{LessonCore:require(path.join(dir,'source-core.js'))},document,performance:{now:()=>now}};
vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(dir,'lesson-data.js'),'utf8'),context);vm.runInContext(fs.readFileSync(path.join(dir,'app.js'),'utf8'),context);
const click=id=>document.getElementById(id).onclick();
const options=()=>document.getElementById('choices').querySelectorAll('button');
const answer=value=>options().find(b=>b.dataset.value===value).onclick();
const task=context.window.LESSON_DATA.pages[0].tasks[0];
const wrong=options().find(b=>b.dataset.value!==task.answer);wrong.onclick();
assert.equal(active.dataset.value,wrong.dataset.value,'retry keeps backup focus on the same choice');
assert.equal(vm.runInContext('state.progress.complete',context),false);
now+=301;answer(task.answer);assert.equal(document.getElementById('next').disabled,false);
click('next');click('confirm');click('next');
const word=context.window.LESSON_DATA.pages[0].tasks[2].word;
const firstIndex=options().findIndex(b=>b.dataset.value===word[0]);
options()[firstIndex].onclick();const acceptedFeedback=document.getElementById('feedback').textContent;
options()[firstIndex].onclick();
assert.equal(vm.runInContext('state.progress.wordStep',context),1,'rapid second tap cannot choose the newly positioned letter');
assert.equal(vm.runInContext('state.progress.attempts',context),1,'one burst is one accepted attempt');
assert.equal(document.getElementById('feedback').textContent,acceptedFeedback);
now+=301;answer(word[1]);assert.equal(vm.runInContext('state.progress.wordStep',context),2,'deliberate next tap works after settling');
click('reset');answer(task.answer);assert.equal(vm.runInContext('state.progress.complete',context),true,'reset clears the settling guard');
console.log('PASS retry focus, rapid-tap protection, deliberate next input, and reset readiness');
