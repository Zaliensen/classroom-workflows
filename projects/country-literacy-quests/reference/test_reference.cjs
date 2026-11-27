'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
// Only the three reviewed generic extracts are evaluated. No original app is loaded.
const text=fs.readFileSync(path.join(__dirname,'code_reference.js.txt'),'utf8');
const LESSONS=Array.from({length:8},(_,index)=>({index,label:'Example lesson '+index}));
const state={settings:{lessonMode:'full'}};
const context=vm.createContext({LESSONS,state,Math});
new vm.Script(text,{filename:'reviewed generic code references'}).runInContext(context,{timeout:1000});
assert.equal(context.getLessonList(),LESSONS);
state.settings.lessonMode='quick';assert.deepEqual(Array.from(context.getLessonList(),x=>x.index),[0,2,3,5,7]);
const positions=Array.from({length:40},(_,i)=>context.boardCoordinates(i));
assert.equal(new Set(positions.map(p=>p.x+','+p.y)).size,40);
for(const p of positions){assert(Number.isFinite(p.x)&&Number.isFinite(p.y));assert(p.x>0&&p.x<100);assert(p.y>0&&p.y<100);assert(p.tilt>=-5&&p.tilt<=5);}
for(let row=0;row<5;row++)for(let col=0;col<7;col++){const a=positions[row*8+col].x,b=positions[row*8+col+1].x;assert(row%2===0?b>a:b<a);}
for(const [i,phase] of ['story','explore','quiz','piece'].entries()){
 const html=context.guidedSteps(phase);assert.equal((html.match(/class="guided-step /g)||[]).length,4);assert.equal((html.match(/ active/g)||[]).length,1);assert.equal((html.match(/ done/g)||[]).length,i);
}
console.log(JSON.stringify({passed:true,reviewed_extracts:3,test_groups:4,scope:'Quick/full lesson selection with eight synthetic fixtures; 40 unique bounded board coordinates; alternating serpentine direction; four guided-phase indicator states. No full original application or source data executed.'},null,2));
