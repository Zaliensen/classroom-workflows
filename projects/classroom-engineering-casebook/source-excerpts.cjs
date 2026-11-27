// Recovered generic functions; wrappers below are new review harnesses.
// No original learner state, media, storage or network code is included.
'use strict';
function createPathfinder(grid){
 const MAP_H=grid.length,MAP_W=grid[0]?.length||0;
 const isWalkable=(x,y)=>x>=0&&y>=0&&x<MAP_W&&y<MAP_H&&grid[y][x]===0;
 function findPath(sx,sy,tx,ty){
    if(tx<0||ty<0||tx>=MAP_W||ty>=MAP_H)return [];
    if(!isWalkable(tx,ty)){
      const near=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>({x:tx+dx,y:ty+dy})).filter(p=>isWalkable(p.x,p.y));
      if(!near.length)return [];
      near.sort((a,b)=>Math.abs(a.x-sx)+Math.abs(a.y-sy)-Math.abs(b.x-sx)-Math.abs(b.y-sy));
      tx=near[0].x;ty=near[0].y;
    }
    const q=[[sx,sy]],seen=new Set([`${sx},${sy}`]),prev=new Map();
    while(q.length){
      const [x,y]=q.shift();if(x===tx&&y===ty)break;
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const nx=x+dx,ny=y+dy,k=`${nx},${ny}`;
        if(!seen.has(k)&&isWalkable(nx,ny)){seen.add(k);prev.set(k,[x,y]);q.push([nx,ny]);}
      }
    }
    if(!seen.has(`${tx},${ty}`))return [];
    const path=[];let cur=[tx,ty];
    while(cur[0]!==sx||cur[1]!==sy){path.push({x:cur[0],y:cur[1]});cur=prev.get(`${cur[0]},${cur[1]}`);}
    return path.reverse();
  }
 return findPath;
}
function dialogueDelayFor(line){const words=(line||'').trim().split(/\s+/).filter(Boolean).length||1;return Math.max(2500,Math.round(words*520))}
function activityMode(level,stopIndex,studentIndex=0){
 const low=['mailbox','pictureWord','sentenceReveal','wordStamp','sentenceChoice','listenChoice','symbolChoice','readMatchPicture'];
 const mid=['mailbox','missingWord','sentenceChunkOrder','readMatchPicture','findKeyWord','punctuation','capitalFix','wordOrder','wordStamp','fixSentence','listenChoice'];
 const adv=['typeFocus','wordOrder','sentenceChunkOrder','fixType','capitalFix','punctuation','expandSentence','findKeyWord','readMatchPicture','wordOrder'];
 if(level==='low')return low[(stopIndex+studentIndex)%low.length];
 if(level==='advanced')return adv[(stopIndex+studentIndex)%adv.length];
 return mid[(stopIndex+studentIndex)%mid.length];
}
function chunkSentence(sentence){
 const words=sentence.replace(/\./g,' .').split(' ').filter(Boolean);
 if(words.length<=4)return [words.slice(0,2).join(' '),words.slice(2).join(' ')];
 const split=Math.ceil(words.length/2);
 return [words.slice(0,split).join(' '),words.slice(split).join(' ')];
}
function createChaseSelector(){let lastMode=null; function pickMode(level,stopIndex,studentIndex){const pools={low:['bigChoice','listenChoice','revealChoice','symbolChoice'],middle:['threeChoice','sentenceFrame','chunkBuilder','wordOrder','editVersion'],advanced:['typeOpen','typePhrase','expandSentence','editSentence']};const pool=pools[level];let ordered=[];for(let i=0;i<pool.length;i++)ordered.push(pool[(studentIndex+stopIndex+i)%pool.length]);const chosen=ordered.find(m=>m!==lastMode)||ordered[0];lastMode=chosen;return chosen}; return pickMode;}
function createPrepositionSelector(participantIndex=0){
 const currentStudent={name:'Demo turn '+participantIndex},lastTaskByStudent={};
 let lastAssignedActivity=null,roundStudentIndex=participantIndex;
 function activityFor(level,round,pageNo){
 let pool;
 if(level==='low'){
   pool=['sameDifferent','errorlessChoice','revealAnimal','buildScene','touchPrepSymbol','listenFind','mysteryDoor','colorAnswer','backpackClue','placeAnimal','touchAnimal','touchObject'];
 }
 else if(level==='advanced'){
   pool=['writeWord','typeFullSentence','fixExplain','comparePictures','createScene','whereQuestion','riddle','multipleCorrect','transformSentence','sortJustify','storySequence','buildFullSentence','fixSentence','findWord','readAndPlace','detective'];
 }
 else{
   pool=['chooseFullSentence','sentenceToPicture','listenChooseSentence','readAndPlace','fixScene','detective','whichWord','twoStep','makeSentence','finishSentence','matchScene','sortPreps','traceWord'];
 }
 const key=currentStudent.name||'Class';
 const lastForStudent=lastTaskByStudent[key];
 let ordered=[];
 for(let i=0;i<pool.length;i++) ordered.push(pool[(pageNo+round+roundStudentIndex+i)%pool.length]);
 let chosen=ordered.find(a=>a!==lastForStudent && a!==lastAssignedActivity) || ordered.find(a=>a!==lastForStudent) || ordered[0];
 lastTaskByStudent[key]=chosen;
 lastAssignedActivity=chosen;
 return chosen;
}
 return activityFor;
}
module.exports={createPathfinder,dialogueDelayFor,activityMode,chunkSentence,createChaseSelector,createPrepositionSelector};
