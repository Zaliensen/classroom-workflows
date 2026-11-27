/* Selected original functions; reviewed source reference, not a restored app.
 * Creator/workflow designer: Zachary Halaby. AI coding assistance acknowledged.
 * New wrappers provide invented inputs only; original records and media excluded. */
'use strict';
let run={scene:0},demoLevel=1;
function active(){return {level:demoLevel};}
function options(letters,correct){return letters.map(x=>({value:x,label:x,correct:x===correct}));}
function buildTask(){const n=run.scene,l=active().level;let q;
 if(l===1){const target='ABCDEF'[n],other=['B','A','D','B','F','E'][n];q={type:'letters',skill:'Match an uppercase letter',prompt:`Find the same letter: ${target}`,choices:options(n%2?[other,target]:[target,other],target)};}
 else if(l===2){const letter=['A','B','C','E','D','F'][n],word={A:'apple',B:'ball',C:'cat',D:'drum',E:'egg',F:'fan'}[letter];q={type:'letters',skill:'Beginning sound',prompt:`Which letter starts ${word}?`,example:letter,picture:word,choices:options([['A','E','B'],['D','B','F'],['B','A','C'],['F','E','C'],['D','B','C'],['B','E','F']][n],letter)};}
 else{const qs=[{prompt:'Blend c · a · b. Find the cab.',skill:'Blend a CVC word',choices:[{value:'bed',label:'bed',picture:'bed'},{value:'cab',label:'cab',picture:'cab'},{value:'dad',label:'dad',picture:'dad'}],answer:'cab'},{prompt:'What did A and B find?',skill:'Story detail',choices:[{value:'bell',label:'bell',picture:'bell'},{value:'drum',label:'drum',picture:'drum'},{value:'fan',label:'fan',picture:'fan'}],answer:'bell'},{prompt:'Which word starts with the same sound as drum?',skill:'Beginning sound discrimination',choices:[{value:'cab',label:'cab',picture:'cab'},{value:'bed',label:'bed',picture:'bed'},{value:'dad',label:'dad',picture:'dad'}],answer:'dad'},{prompt:'What helped blow the bubbles back?',skill:'Story cause and effect',choices:[{value:'egg',label:'egg',picture:'egg'},{value:'fan',label:'fan',picture:'fan'},{value:'cat',label:'cat',picture:'cat'}],answer:'fan'},{prompt:'Blend b · e · d. Find the bed.',skill:'Blend a CVC word',choices:[{value:'cab',label:'cab',picture:'cab'},{value:'dad',label:'dad',picture:'dad'},{value:'bed',label:'bed',picture:'bed'}],answer:'bed'},{prompt:'What happened last?',skill:'Story sequence',choices:[{value:'bounce',label:'B scattered the sounds',symbol:'○'},{value:'concert',label:'The band played music',symbol:'♫'},{value:'bell',label:'A and B found a bell',picture:'bell'}],answer:'concert'}];q=qs[n];q.choices=q.choices.map(x=>({...x,correct:x.value===q.answer}));q.type='pictures';}
 return q;
}
module.exports.makeTask=(scene,level)=>{if(!Number.isInteger(scene)||scene<0||scene>5||![1,2,3].includes(level))throw Error('Unsupported demo scene/level');run={scene};demoLevel=level;return buildTask();};
