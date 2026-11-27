/* Selected original functions; reviewed source reference, not a restored app.
 * Creator/workflow designer: Zachary Halaby. AI coding assistance acknowledged.
 * New wrappers provide invented inputs only; original records and media excluded. */
'use strict';
let node,sub,roundOptions,used;
function shuffle(a){return a.map(v=>({v,r:Math.random()})).sort((a,b)=>a.r-b.r).map(x=>x.v)}
function currentCorrect(){if(node?.type==='spell')return node.word[sub];if(node?.type==='sort')return node.correctOrder[sub];return node?.correct;}
function makeOptions(){if(node.wordChoice&&node.id!=='book_again'){const words=node.storyText.match(/[A-Za-z]+/g)||[];const target=node.targetWord.toLowerCase();const others=[...new Set(words.map(x=>x.toLowerCase()))].filter(x=>x!==target);roundOptions=[{id:node.correct,label:words.find(x=>x.toLowerCase()===target)||target,icon:node.choices.find(x=>x.id===node.correct)?.icon||target},...others.slice(-2).map(x=>({id:x,label:words.find(w=>w.toLowerCase()===x)||x,icon:x}))];return}if(node.type==='spell'){const letter=node.word[sub],pool='ABEFIKLMNOPRSTX'.split('').filter(x=>x!==letter);roundOptions=shuffle([{id:letter,label:letter},...shuffle(pool).slice(0,2).map(x=>({id:x,label:x}))]);}else if(node.type==='sort'){roundOptions=shuffle(node.items.filter(x=>!used.has(x.id)))}else roundOptions=shuffle(node.choices||[]);}
module.exports.optionsFor=(item,step=0,usedIds=[])=>{
 if(!item||!Number.isInteger(step)||step<0)throw Error('Invalid synthetic task');
 if(item.type==='spell'&&(typeof item.word!=='string'||step>=item.word.length))throw Error('Invalid spelling position');
 if(item.type==='sort'&&(!Array.isArray(item.items)||!Array.isArray(item.correctOrder)||step>=item.correctOrder.length))throw Error('Invalid sequence position');
 node=JSON.parse(JSON.stringify(item));sub=step;used=new Set(usedIds);roundOptions=[];makeOptions();return {correct:currentCorrect(),options:roundOptions};
};
