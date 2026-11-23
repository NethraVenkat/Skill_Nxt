import test from 'node:test';
import assert from 'node:assert/strict';
import {learningSummary,compareReadings,csvReadings} from '../src/learning-records.js';

test('progress counts only known lessons and resumes the first incomplete mission task',()=>{
  const summary=learningSummary([['one'],['two']],['one','one','old'],{movement:{tasks:{0:{complete:true},2:{complete:true}}}},[],{},'');
  assert.equal(summary.lessons,1);
  assert.equal(summary.percent,50);
  assert.equal(summary.nextLesson,'two');
  assert.equal(summary.missions[0].next,1);
  assert.equal(summary.tasks,2);
});
test('legacy solved missions and saved evidence survive the progress upgrade',()=>{
  const summary=learningSummary([],[],{image:{solved:true}},[{values:[0,0,-1000]}],{challengeEvidence:{one:{}}},'My prediction');
  assert.equal(summary.solved,1);
  assert.equal(summary.evidence,1);
  assert.equal(summary.predicted,true);
  assert.equal(summary.percent,0);
});
test('comparison preserves signed changes and reports ties',()=>{
  const result=compareReadings({values:[0,0,-1000]},{values:[500,-500,-866]});
  assert.deepEqual(result.axes.map(axis=>axis.delta),[500,-500,134]);
  assert.deepEqual(result.largest,['X','Y']);
  assert.equal(result.maximum,500);
  assert.equal(compareReadings({values:[0,0]},{values:[1,2,3]}),null);
});
test('CSV exports escape movement names containing commas, quotes and newlines',()=>{
  const csv=csvReadings([{motion:'Tilt, "left"\ntrial',source:'Physical',values:[1,2,3]}]);
  assert.ok(csv.includes('"Tilt, ""left""\ntrial"'));
  assert.ok(csv.includes('"Physical","1","2","3"'));
});
