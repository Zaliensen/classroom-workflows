const assert=require('node:assert/strict');const music=require('../missing-music-core.cjs'),crew=require('../letter-crew-core.cjs');
for(let scene=0;scene<6;scene++)for(const level of [1,2,3]){const q=music.makeTask(scene,level);assert.equal(q.choices.filter(c=>c.correct).length,1);assert.equal(q.choices.length,level===1?2:3);}
assert.throws(()=>music.makeTask(6,1));
const base={id:101,line:'A leaf is here.',target:'leaf',prompt:'Find the leaf.'};
assert.equal(crew.makeTask({...base,type:'word'},1).steps.length,1);assert.equal(crew.makeTask({...base,type:'word'},3).steps.length,2);
assert.equal(crew.makeTask({...base,type:'drag',target:'leaf:basket'},1).steps[0].kind,'object');assert.equal(crew.makeTask({...base,type:'drag',target:'leaf:basket'},2).steps[0].kind,'drag');
assert.equal(crew.makeTask({...base,type:'rhythm'},1).steps[0].count,1);assert.equal(crew.makeTask({...base,type:'rhythm'},3).steps[0].count,3);
assert.equal(crew.makeTask({...base,type:'multi',target:'leaf,stone'},1).steps.length,1);assert.equal(crew.makeTask({...base,type:'multi',target:'leaf,stone'},3).steps.length,2);
console.log('PASS 18 Missing Music configurations and Letter Crew word, drag, rhythm and multi-step adaptations; invalid scene rejected');
