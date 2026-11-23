import test from 'node:test';
import assert from 'node:assert/strict';
import {simulateMovement,tiltReadings,safetyCases,TARGET_PIXELS,CORRUPTED_PIXELS,VERIFIED_DOCK_ROUTE,evaluateChallenge} from '../src/challenge-engine.js';

test('equal tracks reach the straight dock, while short runs do not',()=>{
  assert.equal(simulateMovement({steps:[{kind:'forward',duration:8}]}).success,true);
  assert.equal(simulateMovement({steps:[{kind:'forward',duration:2}]}).outcome,'Stopped short of the dock');
});
test('crate collisions and arena boundaries stop a run',()=>{
  const collision=simulateMovement({task:1,steps:[{kind:'forward',duration:8}]});
  assert.equal(collision.outcome,'Obstacle hit');
  assert.ok(collision.points.at(-1).x<collision.obstacle.x);
  assert.equal(simulateMovement({steps:[{kind:'reverse',duration:4}]}).outcome,'Boundary reached');
});
test('a valid sequence routes around the crate and docks facing east',()=>{
  const result=simulateMovement({task:1,steps:VERIFIED_DOCK_ROUTE});
  assert.equal(result.success,true);
  assert.ok(result.distance<.01);
  assert.ok(Math.abs(result.points.at(-1).heading)<.001);
  assert.equal(Math.round(result.elapsed),14);
  assert.ok(result.points.every(p=>p.x>=.28&&p.x<=9.72&&p.y>=.28&&p.y<=5.72));
});
test('the pictured two-second right turn heads west and reaches the boundary',()=>{
  const result=simulateMovement({task:1,steps:[{kind:'right',duration:2},{kind:'forward',duration:2},{kind:'forward',duration:2}]});
  assert.equal(result.outcome,'Boundary reached');
  assert.equal(result.success,false);
  assert.ok(Math.abs(Math.abs(result.points.at(-1).heading)-Math.PI)<.001);
});
test('the weakened left track causes drift and speed compensation corrects it',()=>{
  assert.equal(simulateMovement({task:2,steps:[{kind:'forward',duration:8}]}).success,false);
  const corrected=simulateMovement({task:2,left:100,right:65,steps:[{kind:'forward',duration:8},{kind:'forward',duration:4.25}]});
  assert.equal(corrected.success,true);
});
test('the model checks heading as well as dock position',()=>{
  const result=simulateMovement({steps:[{kind:'forward',duration:8},{kind:'left',duration:1}]});
  assert.equal(result.success,false);
  assert.equal(result.outcome,'Align with the dock');
});
test('stationary gravity readings retain magnitude at different orientations',()=>{
  assert.deepEqual(tiltReadings(0),[0,0,-1000]);
  for(const angle of [-60,-30,30,60])assert.ok(Math.abs(Math.hypot(...tiltReadings(angle))-1000)<1);
});
test('safety threshold uses a strict greater-than comparison',()=>{
  for(const threshold of [20,25,34])assert.ok(safetyCases(threshold).every(c=>c.stopped===c.expected));
  assert.ok(safetyCases(35).some(c=>c.stopped!==c.expected));
  assert.ok(safetyCases(19).some(c=>c.stopped!==c.expected));
});
test('repair task corrupts exactly three pixels',()=>{
  assert.equal(TARGET_PIXELS.length,25);
  assert.equal(CORRUPTED_PIXELS.filter((v,i)=>v!==TARGET_PIXELS[i]).length,3);
});

const workingTasks=[
  ['movement',0,{steps:[{kind:'forward',duration:8}],left:100,right:100,prediction:'Robo reaches the dock'}],
  ['movement',1,{steps:VERIFIED_DOCK_ROUTE,left:100,right:100,prediction:'Robo reaches the dock'}],
  ['movement',2,{steps:[{kind:'forward',duration:8},{kind:'forward',duration:4.25}],left:100,right:65,prediction:'Robo reaches the dock'}],
  ['image',0,{shades:['0','128','255']}],
  ['image',1,{pixels:[...TARGET_PIXELS],pixelPrediction:'An upward arrow'}],
  ['image',2,{pixels:[...TARGET_PIXELS],pixelPrediction:'The repaired arrow'}],
  ['sensor',0,{sensor:'Accelerometer'}],
  ['sensor',1,{axis:'X and Z',angle:30}],
  ['sensor',2,{threshold:25}],
];
for(const [mission,task,settings] of workingTasks)test(`${mission} task ${'ABC'[task]} accepts a correct solution and records evidence`,()=>{
  const result=evaluateChallenge(mission,task,settings);
  assert.equal(result.success,true);
  assert.equal(result.error,undefined);
  assert.ok(result.prediction);
  assert.ok(result.outcome);
  assert.ok(result.summary);
});
test('incomplete predictions and invalid durations give visible validation messages',()=>{
  assert.match(evaluateChallenge('movement',0,{steps:VERIFIED_DOCK_ROUTE,prediction:''}).error,/Choose/);
  assert.match(evaluateChallenge('movement',0,{steps:[{kind:'forward',duration:11}],prediction:'Dock'}).error,/Set each/);
  assert.match(evaluateChallenge('image',0,{shades:['','128','255']}).error,/Choose/);
  assert.match(evaluateChallenge('image',1,{pixels:TARGET_PIXELS,pixelPrediction:' '}).error,/Record/);
  assert.match(evaluateChallenge('sensor',0,{sensor:''}).error,/Choose/);
});
test('wrong pixel values, sensor choices, axes and unsafe thresholds cannot pass',()=>{
  assert.equal(evaluateChallenge('image',0,{shades:['255','128','0']}).success,false);
  assert.equal(evaluateChallenge('image',1,{pixels:Array(25).fill(0),pixelPrediction:'Arrow'}).success,false);
  assert.equal(evaluateChallenge('image',2,{pixels:CORRUPTED_PIXELS,pixelPrediction:'Arrow'}).success,false);
  assert.equal(evaluateChallenge('sensor',0,{sensor:'Motor'}).success,false);
  assert.equal(evaluateChallenge('sensor',1,{axis:'X and Z',angle:0}).success,false);
  assert.equal(evaluateChallenge('sensor',1,{axis:'Y only',angle:30}).success,false);
  assert.equal(evaluateChallenge('sensor',2,{threshold:35}).success,false);
});
