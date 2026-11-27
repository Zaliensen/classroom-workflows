const assert=require('node:assert/strict'),{position,prompt}=require('../sequence-core.cjs');
assert.deepEqual(position(0),{segment:0,step:0});assert.deepEqual(position(18),{segment:1,step:1});assert.deepEqual(position(36),{segment:2,step:2});
assert.deepEqual(position(54),{segment:3,step:0});assert.deepEqual(position(60),{segment:3,step:1});assert.deepEqual(position(66),{segment:3,step:2});assert.deepEqual(position(72),{segment:4,step:0});
const steps=['Open the box.','Put in a block.','Close the box.'];assert.equal(prompt(steps,0),steps[0]);assert.equal(prompt(steps,3,1),'What came next?');assert.equal(prompt(steps,4,0,2),'What comes last?');
assert.throws(()=>position(-1));assert.throws(()=>prompt(steps,5));console.log('PASS timeline boundaries, first/next/last prompts and invalid state rejection');
