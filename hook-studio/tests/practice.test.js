import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons} from '../src/content.js';
import {checkpoints,confirmedRounds,emptyPractice,normalizePractice,practiceTracks} from '../src/practice.js';

test('practice adds separate time and only uses existing lesson pages',()=>{
 assert.equal(lessons.reduce((sum,page)=>sum+page.time,0),33);
 for(const track of Object.values(practiceTracks)){
  assert.equal(track.rounds.reduce((sum,round)=>sum+round.minutes,0),track.minutes);
  for(const round of track.rounds){assert.ok(lessons[round.step]);assert.equal(round.cues.length,3)}
 }
 assert.deepEqual(practiceTracks.lab.rounds.map(r=>r.step),[2,3,5,6,7]);
 assert.deepEqual(practiceTracks.revisit.rounds.map(r=>r.step),[2,6,7]);
 assert.equal(checkpoints.length,8);
});
test('practice recovery rejects invalid tracks, indices and non-boolean confirmations',()=>{
 for(const value of [null,42,'broken',{},[]])assert.deepEqual(normalizePractice(value),emptyPractice());
 const recovered=normalizePractice({active:'revisit',index:99,checks:{revisit:[[true,1,'yes',true]]},checkpoints:[true,'true']});
 assert.equal(recovered.index,2);assert.deepEqual(recovered.checks.revisit[0],[true,false,false,true]);
 assert.deepEqual(recovered.checkpoints.slice(0,2),[true,false]);
 assert.equal(normalizePractice({active:'toString',index:2}).active,null);
});
test('round completion requires all four explicit participation observations',()=>{
 const p=emptyPractice();p.checks.lab[0]=[true,true,true,false];assert.equal(confirmedRounds(p,'lab'),0);
 p.checks.lab[0][3]=true;assert.equal(confirmedRounds(p,'lab'),1);assert.equal(confirmedRounds(p,'revisit'),0);
 assert.deepEqual(normalizePractice(p),p);
 const another=emptyPractice();assert.equal(another.checks.lab[0][0],false);
});
