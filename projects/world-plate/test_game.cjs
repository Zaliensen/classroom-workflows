'use strict';
// Runs the audited public copy only. Timers, storage and DOM are simulated;
// this is not a browser or accessibility test.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const elements=new Map(),storage=new Map([['worldPlate_egypt','legacy untouched']]);
function element(id){if(!elements.has(id))elements.set(id,{value:'',style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},querySelector(){return element('child')},animate(){},textContent:'',innerHTML:''});return elements.get(id);}
const sandbox={console,Math,Date,JSON,Map,Set,confirm:()=>true,setTimeout:()=>1,clearTimeout(){},setInterval:()=>1,clearInterval(){},assetPath:()=>'',document:{getElementById:element,querySelectorAll:()=>[],body:{className:''}},window:{addEventListener(){},scrollTo(){}},localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)||null,removeItem:k=>storage.delete(k)}};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname,'game.js'),'utf8')+'\nthis.TEST_GAME=Game;this.TEST_DATA=DATA;',sandbox,{timeout:2000});
const G=sandbox.TEST_GAME,D=sandbox.TEST_DATA;let scenarios=0;
const sourceRenderTables=G.renderTables;
for(const name of ['toast','speak','showScreen','renderQuiz','renderGuide','renderRestaurant','renderAssembly','animateIngredient','rewardAnimation','playTone','renderOrders','renderTables','updatePlayer','updateTopbar','updateCounterStation','updateDayPanel','tableReward','renderManage','renderCities','renderHome'])G[name]=()=>{};
for(const mode of ['egypt','spain']){
 G.mode=mode;G.data=D[mode];G.state=G.freshState(mode);G.save();
 assert(storage.has('portfolioDemo_worldPlate_v1_'+mode));assert.equal(storage.get('worldPlate_egypt'),'legacy untouched');
 G.load(mode);assert.equal(G.state.owner,'Demo Chef');assert.equal(G.state.restaurantName,'World Plate Demo');scenarios++;
 G.currentOrders=[];sourceRenderTables.call(G);assert(element('tablesLayer').innerHTML.includes('empty-seat'));
 if(mode==='egypt'){
  assert.equal(G.avatarChoices().presets.length,6);assert.equal(G.state.avatarProfile.spriteId,undefined);
  assert(G.avatarMarkup(G.state.avatarProfile).includes('avatar-figure'));assert(!G.avatarMarkup(G.state.avatarProfile).includes('<img'));
  assert(!G.avatarMarkup(G.customerProfile(0)).includes('<img'));
 }scenarios++;
 G.quizIndex=0;G.quizScore=0;G.answerQuiz('wrong');assert.equal(G.quizScore,0);assert.equal(G.quizIndex,1);
 for(let i=1;i<5;i++)G.answerQuiz(G.quizQuestions()[i].answer);
 assert.equal(G.quizScore,4);assert.equal(G.quizIndex,5);G.completeLesson();assert.equal(G.state.lessonDone,true);scenarios++;
 for(const food of G.data.foods){element('name_'+food.id).value='<fake>';element('price_'+food.id).value='999';}
 G.saveMenu();for(const food of G.data.foods){assert.equal(G.state.menu[food.id].custom,food.name);assert.equal(G.state.menu[food.id].price,14);}scenarios++;
 for(const food of G.data.foods){
  G.currentOrders=[{id:1,food,table:0,status:'waiting',patience:45,maxPatience:45}];G.carryingOrderId=null;G.dayStats={cost:0,revenue:0,tips:0,speedBonus:0,served:0,missed:0};G.dayRunning=true;
  G.openAssembly(1);assert.equal(G.currentOrders[0].status,'cooking');const time=G.assembly.time;
  G.selectIngredient('wrong');assert.equal(G.assembly.selected.length,0);assert.equal(G.assembly.time,time-1);
  for(const ingredient of food.ingredients)G.selectIngredient(ingredient);
  assert.equal(G.assembly.selected.join('|'),food.ingredients.join('|'));const before=G.state.money;
  G.submitAssembly();const cost=Math.max(1,food.cost-G.state.equipment.fridge*.45);assert.equal(G.dayStats.cost,cost);assert.equal(G.state.money,before-cost);assert.equal(G.currentOrders[0].status,'ready');
  G.pickupReady(1);assert.equal(G.carryingOrderId,1);assert.equal(G.currentOrders[0].status,'carrying');
  const order=G.currentOrders[0];G.deliverOrder(order);assert.equal(G.currentOrders.length,0);assert.equal(G.carryingOrderId,null);assert.equal(G.dayStats.served,1);const after=G.state.money;G.deliverOrder(order);assert.equal(G.state.money,after);scenarios++;
 }
 G.state=G.freshState(mode);G.state.money=10000;G.state.completedDays=0;G.hireStaff('chef');assert.equal(G.state.staff.chef,0);
 G.state.completedDays=2;G.hireStaff('chef');assert.equal(G.state.staff.chef,1);assert(G.staffDailyWages()>0);scenarios++;
 G.dayRunning=true;G.currentOrders=[];G.dayStats={revenue:100,tips:10,speedBonus:5,cost:20,served:2,missed:0};const balance=G.state.money,wages=G.staffDailyWages(),oldDay=G.state.day;
 G.endDay(false);assert.equal(G.state.money,balance-32-wages);assert.equal(G.state.day,oldDay+1);assert.equal(G.dayRunning,false);scenarios++;
}
G.mode=null;G.resetAllProgress();assert.equal(storage.has('portfolioDemo_worldPlate_v1_egypt'),false);assert.equal(storage.has('portfolioDemo_worldPlate_v1_spain'),false);assert.equal(storage.get('worldPlate_egypt'),'legacy untouched');scenarios++;
console.log(JSON.stringify({passed:true,behavior_scenarios:scenarios,scope:'Both modes: fresh/load/save namespace isolation, later-version empty-seat markup and Egypt CSS avatars, correct/incorrect quiz answers, fixed menu labels and price caps, all eight recipe sequences with incorrect input/cost/pickup/delivery/duplicate-delivery guard, staff unlock/wages, daily expenses, reset isolation. DOM, timers and storage are stubbed; no original source app is executed.'},null,2));
