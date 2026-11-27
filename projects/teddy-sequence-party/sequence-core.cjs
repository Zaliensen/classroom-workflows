/* Selected original functions; reviewed source reference, not a restored app.
 * Creator/workflow designer: Zachary Halaby. AI coding assistance acknowledged.
 * New wrappers provide invented inputs only; original records and media excluded. */
'use strict';
let t=0,stop=0,EP=[],ep=0,target=0,orderStep=0;
function segment(){return Math.min(4,Math.floor(t/18))}
function currentStep(){const b=segment();if(b<3)return b;return Math.min(2,Math.floor((t%18)/6))}
function promptFor(){if(stop<3)return EP[ep].steps[stop];return stop===3?['What came first?','What came next?','What came last?'][target]:['What comes first?','What comes next?','What comes last?'][orderStep]}
module.exports.position=seconds=>{if(!Number.isFinite(seconds)||seconds<0||seconds>90)throw Error('Expected a demo time from 0 to 90 seconds');t=seconds;return {segment:segment(),step:currentStep()};};
module.exports.prompt=(steps,phase,targetIndex=0,sequenceIndex=0)=>{
 if(!Array.isArray(steps)||steps.length!==3||!steps.every(x=>typeof x==='string')||![0,1,2,3,4].includes(phase)||![0,1,2].includes(targetIndex)||![0,1,2].includes(sequenceIndex))throw Error('Invalid synthetic sequence');
 EP=[{steps:[...steps]}];ep=0;stop=phase;target=targetIndex;orderStep=sequenceIndex;return promptFor();
};
