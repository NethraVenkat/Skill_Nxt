// Extra speaking time reuses the existing module; it does not replace its 33 minutes.
export const practiceKey='hook-studio-practice-v1';
export const participation=['Partner A spoke','Partner B spoke','Partner A listened and responded','Partner B listened and responded'];
export const checkpoints=[
 'Learners guessed the speaker and gave the bag another line.',
 'Learners chose an opening and explained why it made them curious.',
 'Learners heard all three hook types and answered the existing prompts.',
 'Learners matched the moon openings to hook types and read a favourite aloud.',
 'Pairs created a question and a sound opening for the pencil; volunteers voiced them.',
 'Each learner has two different hooks for one topic and has whisper-read both.',
 'Both partners spoke, used the feedback frame, and chose or revised a hook.',
 'Each hook sheet has a title, two hooks, and a star; volunteers shared and listeners responded.'
];
export const practiceTracks={
 lab:{title:'Speaking lab',minutes:25,rounds:[
  {title:'Hear the three ways',step:2,minutes:4,cues:['Say all three examples','Name each hook type','Answer the card prompts'],guide:'In pairs, take turns reading the three original animal openings. Name each hook type and answer the question already printed on its card. Then swap speaker and listener.'},
  {title:'Explain the clue',step:3,minutes:4,cues:['Read a moon opening','Detect the hook type','Explain the clue; swap'],guide:'Use the three original moon openings. One partner reads; the other identifies the hook type and explains the word or punctuation that helped. Swap roles so both speak and explain.'},
  {title:'Rehearse your two hooks',step:5,minutes:5,cues:['Read both personal hooks','Pause after each','Swap and repeat'],guide:'Use the two hooks already written for the same talk. Each partner rehearses both, pauses after each opening, and tries again. Written lines are welcome; no extra writing is required.'},
  {title:'Try a different listener',step:6,minutes:6,cues:['Both hooks; new listener','Use the feedback frame','Compare; choose or revise'],guide:'Meet a different listener if one is available. Each speaker reads both personal hooks. The listener uses the exact feedback frame on this page. Compare this response with the earlier response, then choose or revise the starred hook. If working as one pair, swap roles and repeat.'},
  {title:'Share in a small circle',step:7,minutes:6,cues:['Two pairs join','Each shares a starred hook','Respond with curiosity'],guide:'Join two pairs, where possible. Each learner reads their starred opening without revealing what comes next. Listeners answer the existing question: “What are you curious about now?” Written lines are welcome. Whole-class sharing remains voluntary.'}
 ]},
 revisit:{title:'Quick revisit',minutes:8,rounds:[
  {title:'Recall the three ways',step:2,minutes:2,cues:['Reopen the three cards','Say the examples','Name each hook type'],guide:'Return to the three original animal examples. Both partners say the openings and recall the three hook types using the existing cards.'},
  {title:'A fresh listener',step:6,minutes:4,cues:['Read both saved hooks','Use the feedback frame','Swap speaker and listener'],guide:'Read both saved personal hooks to a new listener if one is available. Use the exact feedback frame shown on this page. Swap roles so each learner speaks and listens.'},
  {title:'Confirm your choice',step:7,minutes:2,cues:['Look at your saved sheet','Confirm or revise the star','Share the chosen hook'],guide:'Confirm the starred hook after listening to feedback. Use “Edit my hooks” if a revision is needed, then return to this round from the Teacher guide. Each partner shares their chosen opening.'}
 ]}
};
const flags=n=>Array.from({length:n},()=>false);
export function emptyPractice(){return {active:null,index:0,checks:{lab:practiceTracks.lab.rounds.map(()=>flags(4)),revisit:practiceTracks.revisit.rounds.map(()=>flags(4))},checkpoints:flags(8)}}
export function normalizePractice(value){
 const p=emptyPractice();if(!value||typeof value!=='object')return p;
 p.active=Object.hasOwn(practiceTracks,value.active)?value.active:null;
 const rounds=p.active?practiceTracks[p.active].rounds.length:1;
 p.index=Number.isInteger(value.index)?Math.max(0,Math.min(rounds-1,value.index)):0;
 for(const track of Object.keys(p.checks))p.checks[track]=p.checks[track].map((row,i)=>row.map((_,j)=>value.checks?.[track]?.[i]?.[j]===true));
 p.checkpoints=p.checkpoints.map((_,i)=>value.checkpoints?.[i]===true);return p;
}
export function readPractice(){try{return normalizePractice(JSON.parse(localStorage.getItem(practiceKey)))}catch{return emptyPractice()}}
export function confirmedRounds(state,track){return state.checks[track].filter(row=>row.every(Boolean)).length}
