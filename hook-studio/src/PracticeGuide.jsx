import React from 'react';
import {checkpoints,confirmedRounds,participation,practiceTracks} from './practice';
export default function PracticeGuide({practice,step,onStart,onStop}){
 const {state}=practice;
 return <details className="practice-guide" open={state.active?true:undefined}>
 <summary>Speaking practice & teacher checkpoints</summary>
 <p>The original eight-page lesson stays 33 minutes. Add the 25-minute lab after it, or use the separate 8-minute revisit later. These rounds reuse the existing examples and personal hooks.</p>
 <h3>Original lesson checkpoints</h3><p className="muted">Teacher observations, not scores. Tick only after hearing or seeing the work.</p>
 {step>=0?<label className="practice-check"><input type="checkbox" checked={state.checkpoints[step]} onChange={()=>practice.checkpoint(step)}/><span>Page {step+1}: {checkpoints[step]}</span></label>:<p className="muted">Open a lesson page to record its checkpoint.</p>}
 <p className="muted">{state.checkpoints.filter(Boolean).length} of 8 page checkpoints observed.</p>
 {Object.entries(practiceTracks).map(([id,track])=><section className="practice-track" key={id} aria-label={track.title}>
 <h3>{track.title} · {track.minutes} min</h3><p className="muted">{confirmedRounds(state,id)} of {track.rounds.length} rounds confirmed by the teacher.</p>
 <ol className="practice-rounds">{track.rounds.map((round,i)=><li key={round.title}>
 <strong>{round.title} · {round.minutes} min</strong><p>Page {round.step+1} · {round.guide}</p>
 <button className="secondary" onClick={()=>onStart(id,i)}>{state.active===id&&state.index===i?'Restart this round':`Start round ${i+1}`}</button>
 {state.checks[id][i].every(Boolean)&&<span className="muted"> Both partners spoke and listened.</span>}
 {state.active===id&&state.index===i&&<fieldset className="practice-participation"><legend>Confirm participation for this round</legend>{participation.map((label,j)=><label className="practice-check" key={label}><input type="checkbox" checked={state.checks[id][i][j]} onChange={()=>practice.toggle(id,i,j)}/><span>{label}</span></label>)}</fieldset>}
 </li>)}</ol><button className="text-button" onClick={()=>practice.clearTrack(id)}>Clear {track.title.toLowerCase()} checks</button>
 </section>)}
 {state.active&&<button className="secondary" onClick={onStop}>Return to original lesson</button>}
 <p className="muted">For classroom groups, confirm each pair you observe; one device does not track the whole class. Checks are saved on this device. Timers never advance a round automatically. Restarting a timer keeps participation checks; clear them above for another practice session.</p>
 </details>
}
