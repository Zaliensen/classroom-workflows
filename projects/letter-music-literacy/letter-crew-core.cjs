/* Selected original functions; reviewed source reference, not a restored app.
 * Creator/workflow designer: Zachary Halaby. AI coding assistance acknowledged.
 * New wrappers provide invented inputs only; original records and media excluded. */
'use strict';
let demoActivity,demoLevel;
function activity(){return demoActivity;}
function active(){return {level:demoLevel};}
// New adapter: normalize a word for the source builder's text lookup.
function cleanWord(word){return String(word).toLowerCase().replace(/[^a-z]/g,'');}
function step(kind,target,prompt,other={}){return {kind,target,prompt,...other};}
function buildStoryTask(){const a=activity(),l=active().level,words=a.line.split(' '),wordStep=t=>step('word',t,`Touch ${t} in the sentence.`,{index:words.findIndex(w=>cleanWord(w)===t)});let steps=[];
 switch(a.type){
 case 'word':steps=[wordStep(a.target)];if(l===3)steps.push(step('wordLetter',a.target[0],`Touch the first letter in ${a.target}.`,{wordIndex:words.findIndex(w=>cleanWord(w)===a.target)}));break;
 case 'letter':case 'allletters':steps=[step('letter',a.target,a.prompt,{all:a.type==='allletters'&&l>1,lowerOnly:a.id===35})];break;
 case 'match':steps=[wordStep(a.target),step('object',a.target,'Now touch the bell in the picture.')];if(l===1)steps=steps.slice(1);break;
 case 'drag':{const [from,to]=a.target.split(':');steps=l===1?[step('object',from,'Touch the glowing target to move it.')]:[step('drag',from,a.prompt,{destination:to})];break;}
 case 'multi':steps=(l===1?[a.target.split(',')[0]]:a.target.split(',')).map(t=>step('object',t,a.prompt));break;
 case 'sequence':steps=(l===1?[a.target.split(',')[0]]:a.target.split(',')).map((t,i)=>step('object',t,i?'Now pop the bubble.':'First press the fan.'));break;
 case 'notes':steps=(l===1?['note1']:a.target.split(',')).map((t,i)=>step('object',t,`Collect note ${i+1}.`));break;
 case 'invite':steps=(l===1?['A']:a.target.split(',')).map(t=>step('object',t,`${t}, come in! Read the invitation, then touch ${t}.`));break;
 case 'conduct':steps=(l===1?[]:a.target.split(',')).map(t=>step('object',t,`Touch ${t} to hear an instrument.`));steps.push(step('object','start','Touch the star to start the whole band.'));break;
 case 'build':steps=l===1?[step('object','build',`Touch ${a.target} to build it.`)]:[...a.target].map((t,i)=>step('object','tile'+t,`Choose letter ${i+1} to build ${a.target}.`,{phoneme:t}));break;
 case 'missing':steps=[step('object','tilef',a.prompt)];break;
 case 'repair':steps=[step('object','choicefan',a.prompt)];break;
 case 'rhythm':steps=[step('rhythm','drum',a.prompt,{count:l===3?3:l===1?1:2})];break;
 case 'predict':steps=[step('prediction',a.target,a.prompt)];break;
 case 'discover':steps=[step('discover','flower',a.prompt)];break;
 case 'memory':steps=[step('object',a.target,a.prompt)];break;
 default:steps=[step('object',a.target,a.prompt)];
 }
 return {...a,line:a.line,skill:a.type==='predict'?'Prediction':a.type==='discover'?'Story participation':a.type==='rhythm'?'Rhythm and listening':a.type==='word'||a.type==='letter'||a.type==='allletters'?'Print recognition':'Story action',steps,effect:'activity'+a.id};}
module.exports.makeTask=(item,level)=>{if(!item||typeof item.line!=='string'||typeof item.target!=='string'||![1,2,3].includes(level))throw Error('Invalid synthetic task');demoActivity=JSON.parse(JSON.stringify(item));demoLevel=level;return buildStoryTask();};
