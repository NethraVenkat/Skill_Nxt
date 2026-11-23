import {test} from 'node:test';
import assert from 'node:assert/strict';
import {WIDTH, HEIGHT, RADIUS, START, GOAL, DEFAULT_OBSTACLES, key, shortestPath, canMove, parseCode, toCode, sensors, efficiency, validateSaved} from '../src/forge-engine.js';

test('empty arena has the Manhattan optimum; blocked goal has no route', () => {
  assert.equal(shortestPath(START, GOAL, []).length-1, 22);
  assert.equal(shortestPath(START, GOAL, [key(GOAL)]), null);
  assert.equal(shortestPath(START, GOAL, Array.from({length:HEIGHT},(_,y)=>key([8,y]))), null);
});
test('default route takes a real detour and every full robot body clears obstacles', () => {
  const path = shortestPath(START, GOAL, DEFAULT_OBSTACLES);
  assert.ok(path.length-1 > 22);
  assert.deepEqual(path.at(-1), GOAL);
  for (let i=1; i<path.length; i++) {
    assert.ok(canMove(path[i-1],path[i],DEFAULT_OBSTACLES));
    for (let t=0;t<=1;t+=.05) {
      const p=path[i].map((v,a)=>v*t+path[i-1][a]*(1-t)+.5);
      for (const obstacle of DEFAULT_OBSTACLES) {
        const [x,y]=obstacle.split(',').map(Number);
        const distance=Math.hypot(p[0]-Math.max(x,Math.min(x+1,p[0])),p[1]-Math.max(y,Math.min(y+1,p[1])));
        assert.ok(distance > RADIUS);
      }
      assert.ok(p[0]>=RADIUS && p[0]<=WIDTH-RADIUS && p[1]>=RADIUS && p[1]<=HEIGHT-RADIUS);
    }
  }
});
test('code round trip, repeated moves and invalid movement rejection', () => {
  const path=shortestPath(START, GOAL,DEFAULT_OBSTACLES);
  assert.deepEqual(parseCode(toCode(path),DEFAULT_OBSTACLES),path);
  assert.equal(parseCode('N 7\nE 15',[]).length-1,22);
  for (const code of ['W 2','E 5','X 3','N 0','N 100','E','N 7\nE 15\nW\nE']) assert.throws(()=>parseCode(code,DEFAULT_OBSTACLES));
  assert.equal(canMove([0,0],[1,1],[]),false);
});
test('metrics measure actual distance, not elapsed time or remaining straight line', () => {
  assert.equal(efficiency(22,0,false),null);
  assert.equal(efficiency(22,10,false),null);
  assert.equal(efficiency(22,22,true),100);
  assert.equal(efficiency(22,44,true),50);
  const detour=parseCode('W\nE\nN 7\nE 15',[]);
  assert.equal(efficiency(22,detour.length-1,true),100*22/24);
});
test('sensor readings use body edge and respond to obstacles and boundaries', () => {
  assert.deepEqual(sensors([0,0],[]).map(r=>r.distance),[.18,17.18,11.18,.18]);
  assert.equal(sensors([1,1],['2,1'])[1].distance,.18);
});
test('saved plans are validated before restoration', () => {
  const data={version:1,obstacles:DEFAULT_OBSTACLES,code:toCode(shortestPath(START,GOAL,DEFAULT_OBSTACLES))};
  assert.deepEqual(validateSaved(JSON.parse(JSON.stringify(data))).path,shortestPath(START,GOAL,DEFAULT_OBSTACLES));
  for (const bad of [null,{}, {...data,obstacles:['99,99']},{...data,obstacles:[key(START)]},{...data,code:'W 99'}]) assert.throws(()=>validateSaved(bad));
});
test('deterministic varied maps always produce safe shortest routes or no route', () => {
  let seed=53; const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32;};
  for(let trial=0;trial<100;trial++) {
    const blocks=Array.from({length:WIDTH*HEIGHT},(_,i)=>[i%WIDTH,Math.floor(i/WIDTH)]).filter(p=>key(p)!==key(START)&&key(p)!==key(GOAL)&&random()<.3).map(key);
    const path=shortestPath(START,GOAL,blocks);
    if(path) {
      for(let i=1;i<path.length;i++) assert.ok(canMove(path[i-1],path[i],blocks));
      assert.deepEqual(parseCode(toCode(path),blocks),path);
    }
  }
});
