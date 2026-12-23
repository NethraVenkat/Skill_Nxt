import test from 'node:test';
import assert from 'node:assert/strict';
import {topicExamples,guides,normalizeAppearance,normalizeProgress,defaultAppearance,topicKey} from '../src/learning.js';
test('every supported topic has five distinct complete interactive examples',()=>{
 for(const examples of Object.values(topicExamples)){assert.equal(examples.length,5);assert.equal(new Set(examples.map(e=>e.line)).size,5);for(const e of examples){for(const field of ['title','object','line','why','action','question'])assert.ok(e[field]);assert.ok(e.choices[e.answer]);assert.equal(e.choices.length,2)}}
 assert.equal(guides.filter(guide=>!guide.pet).length,4);
 assert.deepEqual(guides.filter(guide=>guide.pet).map(guide=>guide.pet),['dog','owl']);
});
test('all lesson and learner topics resolve to real examples',()=>{for(let i=0;i<8;i++)for(const topic of ['What if animals could talk?','My shoes can fly','Our classroom clock runs backwards','My own idea'])assert.ok(topicExamples[topicKey(i,topic)]);assert.equal(topicKey(5,'My shoes can fly'),'shoes')});
test('appearance recovery validates stored preferences without touching learning progress',()=>{assert.deepEqual(normalizeAppearance(null),defaultAppearance);assert.deepEqual(normalizeAppearance({guide:'unknown',color:'bad',hair:'invalid',outfit:'bad',accessory:'bad'}),defaultAppearance);const saved={guide:'kai',color:'#8164af',hair:'long',outfit:'astronaut',accessory:'glasses'};assert.deepEqual(normalizeAppearance(saved),saved)});
test('saved studio progress recovers each learner and example independently',()=>{
 const a={index:1,examples:[{stage:2,choice:0},{stage:7,choice:99}]};
 const b={index:4,examples:[{stage:2,choice:1,completed:true}]};
 const progress=normalizeProgress({'pair-a:0:bag':a,'pair-b:0:bag':b,'unknown:0:bag':a});
 assert.deepEqual(Object.keys(progress),['pair-a:0:bag','pair-b:0:bag']);
 assert.equal(progress['pair-a:0:bag'].index,1);
 assert.deepEqual(progress['pair-a:0:bag'].examples[0],{stage:2,choice:0,completed:true});
 assert.deepEqual(progress['pair-a:0:bag'].examples[1],{stage:0,choice:null,completed:false});
 assert.equal(progress['pair-b:0:bag'].examples[0].completed,true);
 assert.equal(normalizeAppearance({guide:'olive',skin:'#694530',hairColor:'#45365d',animation:'walk'}).animation,'walk');
});
