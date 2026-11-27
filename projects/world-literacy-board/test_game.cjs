'use strict';
// Exercise the public bonus/settings functions with controlled DOM and timers.
// No private source, browser, audio or network is loaded.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const lines = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').split(/\r?\n/);
const names = ['openActivity', 'celebrate', 'cancelCelebration', 'finishCelebration', 'nextTurn', 'openSetup', 'cancelSetup', 'saveSetup', 'rollDice'];
const declarations = lines.filter(line => line.startsWith('let celebrationTimer=') || names.some(name => line.startsWith(`function ${name}(`))).join('\n');

function scenario() {
  let advances = 0, points = 0;
  const timers = [], nodes = new Map();
  const element = () => ({style: {}, innerHTML: '', textContent: '', value: '', appendChild() {}, classList: {add() {}, remove() {}}});
  const $ = selector => { if (!nodes.has(selector)) nodes.set(selector, element()); return nodes.get(selector); };
  const context = {
    state: {finished: false, rolling: false, current: 0, score: [0, 0], country: 'egypt', level: '35', spaceCount: 24,
      students: [{name: 'Player 1', position: 5}, {name: 'Player 2', position: 0}, {name: 'Player 3', position: 0}]},
    COLORS: ['blue'], $, Math, document: {createElement: element},
    award: value => { points += value; },
    renderTokens: () => { advances++; }, speak() {}, setCountry() {}, setLevel() {}, buildBoard() {},
    setTimeout: (callback, delay) => { const timer = {id: timers.length + 1, callback, delay, cleared: false}; timers.push(timer); return timer.id; },
    clearTimeout: id => { const timer = timers.find(timer => timer.id === id); if (timer) timer.cleared = true; },
  };
  vm.createContext(context);
  vm.runInContext(declarations, context, {timeout: 1000});
  return {context, timers, $, points: () => points, advances: () => advances,
    // Deliberately call canceled callbacks too, covering an already-queued callback.
    flush: () => { for (const timer of [...timers].sort((a, b) => a.delay - b.delay)) timer.callback(); }};
}

let s = scenario();
s.context.openActivity('bonus');
assert.equal(s.points(), 2);
assert.equal(s.context.state.current, 0, 'bonus does not skip ahead before celebration ends');
s.flush();
assert.equal(s.context.state.current, 1, 'one bonus must advance exactly one player');
assert.equal(s.advances(), 1);
s.flush();
assert.equal(s.context.state.current, 1, 'a stale completion callback cannot advance again');

s = scenario();
s.context.openActivity('bonus');
s.context.rollDice();
assert.equal(s.context.state.rolling, false, 'dice activation waits for bonus completion');
assert.equal(s.timers.length, 1, 'only one bonus completion timer exists');

s = scenario();
s.context.openActivity('bonus');
s.context.openSetup();
assert.equal(s.context.state.current, 1, 'opening settings settles the awarded turn once');
s.context.cancelSetup();
s.flush();
assert.equal(s.context.state.current, 1, 'canceling settings does not leave a delayed extra turn');
assert(s.timers.every(timer => timer.cleared));

s = scenario();
s.context.openActivity('bonus');
s.$('#spaceCount').value = '32'; s.$('#setupCountry').value = 'japan'; s.$('#setupLevel').value = 'k2';
s.context.saveSetup();
s.flush();
assert.equal(s.context.state.current, 0, 'reset stays with the first player after old callbacks');
assert.deepEqual(Array.from(s.context.state.score), [0, 0]);
assert(s.context.state.students.every(student => student.position === 0));
assert.equal(s.context.state.spaceCount, 32);

s = scenario();
s.context.state.finished = true;
s.context.celebrate('Finished', 'Synthetic completion');
s.flush();
assert.equal(s.context.state.current, 0, 'finished game does not advance');

s = scenario();
s.context.celebrate('Old', 'Synthetic earlier overlay');
s.context.celebrate('New', 'Synthetic replacement overlay');
s.flush();
assert.equal(s.context.state.current, 1, 'replaced celebration invalidates its old callback');
console.log('PASS six bonus/settings scenarios: one advance, stale callback rejection, dice lock, settings cancel, reset, finish and replacement behavior. DOM/timers simulated.');
