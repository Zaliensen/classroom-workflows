'use strict';
// Execute only the audited public copy in a small DOM/timer simulation.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const nodes=new Map(),cleared=new Set();let timer=0;
function node(id=''){return {id,children:[],handlers:{},style:{setProperty(){}},classList:{set:new Set(),add(c){this.set.add(c)},remove(c){this.set.delete(c)},contains(c){return this.set.has(c)},toggle(c,on){on?this.set.add(c):this.set.delete(c)}},dataset:{},textContent:'',innerHTML:'',disabled:false,addEventListener(k,fn){this.handlers[k]=fn},appendChild(n){this.children.push(n)},querySelectorAll(){return[]},getBoundingClientRect(){return {left:0,top:0,width:500,height:300}},setAttribute(){},setPointerCapture(){},remove(){},focus(){},cloneNode(){return node('clone')}};}
function $(key){if(!nodes.has(key))nodes.set(key,node(key));return nodes.get(key);}
const context={console,Math,Date,JSON,document:{querySelector:$,querySelectorAll:()=>[],createElement:()=>node(),documentElement:node(),addEventListener(){}},window:{scrollTo(){}},setTimeout:()=>++timer,clearTimeout:id=>cleared.add(id),setInterval:()=>++timer,clearInterval:id=>cleared.add(id),requestAnimationFrame:fn=>fn(),confirm:()=>true};
vm.createContext(context);
let code=fs.readFileSync(path.join(__dirname,'game.js'),'utf8');
const end=code.lastIndexOf('})();');assert(end>0);
code=code.slice(0,end)+'globalThis.TEST={DATA,state,chooseCountry,renderPlan,updatePlanNext,applyTruckStyle,addSticker,renderStickers,makeDraggable,buildRound,serveCustomer,finishGame,resetGame};\n'+code.slice(end);
vm.runInContext(code,context,{timeout:2000});const T=context.TEST;let scenarios=0;
for(const country of ['japan','egypt','spain']){
 T.chooseCountry(country);assert.equal(T.state.country,country);assert.equal(T.state.music,false);assert.equal(T.state.voice,false);assert($('#lessonScreen').classList.contains('active'));scenarios++;
 T.state.selections={name:0,slogan:0,colors:0};T.updatePlanNext();assert.equal($('#planNext').disabled,true);T.state.selections.food=0;T.updatePlanNext();assert.equal($('#planNext').disabled,false);T.applyTruckStyle();assert.equal($('#truckNameSign').textContent,T.DATA[country].names[0]);scenarios++;
 T.addSticker('★');T.addSticker('●');assert.equal($('#decorateNext').disabled,true);T.addSticker('◆');assert.equal($('#decorateNext').disabled,false);
 const decoration=node();T.makeDraggable(decoration,0);T.state.stickers[0].x=93;decoration.handlers.keydown({key:'ArrowRight',preventDefault(){}});assert.equal(T.state.stickers[0].x,94);T.state.stickers[0].y=11;decoration.handlers.keydown({key:'ArrowUp',preventDefault(){}});assert.equal(T.state.stickers[0].y,10);decoration.handlers.keydown({key:'Delete',preventDefault(){}});assert.equal(T.state.stickers.length,2);assert.equal($('#decorateNext').disabled,true);scenarios++;
 const touchDecoration=node();T.makeDraggable(touchDecoration,0);const item=T.state.stickers[0];
 const pointer=(pointerId,x=250,y=150)=>({pointerId,clientX:x,clientY:y,button:0,isPrimary:true,preventDefault(){}});
 touchDecoration.handlers.pointerdown(pointer(4));touchDecoration.handlers.pointermove(pointer(4));assert.equal(item.x,50);
 touchDecoration.handlers.pointermove(pointer(9,400));assert.equal(item.x,50,'other pointers do not move the decoration');
 touchDecoration.handlers.pointercancel(pointer(4));touchDecoration.handlers.pointermove(pointer(4,400));assert.equal(item.x,50,'cancel ends dragging');
 touchDecoration.handlers.pointerdown(pointer(5));touchDecoration.handlers.lostpointercapture(pointer(5));touchDecoration.handlers.pointermove(pointer(5,400));assert.equal(item.x,50,'lost capture ends dragging');
 touchDecoration.handlers.pointerdown(pointer(6));T.state.stickers.shift();assert.doesNotThrow(()=>touchDecoration.handlers.pointermove(pointer(6,400)),'removing a decoration during a drag is safe');scenarios++;
 T.state.served=0;T.state.stars=0;T.buildRound();T.serveCustomer(0);assert.equal(T.state.served,0);assert($('#feedback').textContent.includes('First'));
 const wrong=T.DATA[country].foods.findIndex(f=>f.name!==T.state.roundCustomers[0].food.name);T.state.selectedFood=wrong;T.serveCustomer(0);assert.equal(T.state.served,0);assert.equal(T.state.attempts,1);scenarios++;
 for(let round=0;round<2;round++){
  if(round)T.buildRound();
  for(let i=0;i<3;i++){T.state.selectedFood=T.DATA[country].foods.findIndex(f=>f.name===T.state.roundCustomers[i].food.name);T.serveCustomer(i);const count=T.state.served;T.state.selectedFood=0;T.serveCustomer(i);assert.equal(T.state.served,count);}
 }
 assert.equal(T.state.served,6);assert.equal(T.state.stars,6);T.finishGame();assert($('#finishScreen').classList.contains('active'));assert($('#finishMessage').textContent.includes('six correct'));scenarios++;
 const transition=T.state.transitionTimer;T.resetGame();assert(cleared.has(transition));assert.equal(T.state.country,null);assert.equal(T.state.served,0);assert.equal(T.state.stickers.length,0);T.buildRound();T.finishGame();assert($('#startScreen').classList.contains('active'));scenarios++;
}
console.log(JSON.stringify({passed:true,behavior_scenarios:scenarios,scope:'Three countries: lesson entry, all planning choices required, decoration minimum and keyboard bounds/removal, pointer identity/cancel/lost-capture/removal guards, missing/wrong food feedback, six matching deliveries, duplicate-response guard, completion and reset/transition cancellation. DOM and timers simulated; no real learner data or original app execution.'},null,2));
