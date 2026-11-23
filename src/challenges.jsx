import React,{useEffect,useRef,useState} from 'react';
import {missionNames,taskNames,TARGET_PIXELS,CORRUPTED_PIXELS,DEFAULT_STEPS,VERIFIED_DOCK_ROUTE,STEP_NAMES,simulateMovement,tiltReadings,safetyCases,completedTasks,evaluateChallenge} from './challenge-engine.js';
import './challenges.css';
import {MissionIcon,ReferenceSprite} from './mission-art.jsx';

const ids=Object.keys(missionNames);
const titles={movement:['Get Robo to the charging dock','Guide Robo around the crate','Find out why Robo drifts'],image:['Turn numbers into shades','Reveal the hidden symbol','Repair a damaged image'],sensor:['Choose Robo’s tilt detector','Compare flat and tilted readings','Build a ramp safety rule']};
const instructions={movement:['Set both tracks, predict the movement, then test your idea.','Build up to five steps. Turn around the crate and approach the dock facing right.','The left track has a hidden weakness. Compare runs and balance the track speeds.'],image:['Match each brightness value to its shade.','Read the numbers and paint the matching 5 × 5 image.','Compare the damaged transmission with the reference. Repair three pixels.'],sensor:['Robo needs to detect a tilt, even while standing still. Which part can help?','Tilt the virtual board. Compare its X, Y and Z readings with the flat baseline.','Keep moving on gentle ramps. Stop before climbing steep ones.']};
const hints={movement:[['What happens when both tracks move equally?','Equal forward track speeds produce a straight path.','At full speed Robo travels one grid unit per second. The dock is eight units away.'],['Can you travel above the crate before turning toward the dock?','Turning in place changes direction without moving forward.','Try a left turn for 1 s, forward for 4 s, a right turn for 1 s, then forward for 8 s.'],['Watch which way Robo curves. Which track covers less ground?','The simulated left track delivers 65% of its commanded speed.','Keep the left command at 100%, set the right to 65%, and allow more travel time.']],image:[['Larger numbers mean brighter pixels.','Zero is black, 128 is middle gray, and 255 is white.','Compare the three shades before testing.'],['Work one row at a time.','Choose a shade, then select the matching cells.','The brightest pixels form an upward arrow.'],['Look for differences at the same row and column.','Exactly three pixels were changed to black.','Inspect row 2 column 3, row 3 column 3, and row 5 column 3.']],sensor:[['Which component measures acceleration?','Gravity affects an accelerometer even when the board is still.','A motor produces movement; an accelerometer measures acceleration.'],['Compare X and Z at 0° and at a larger tilt.','The Y axis stays at zero in this one-axis simulation.','X changes and Z becomes less negative. Gravity is being measured along different axes.'],['Test a threshold between the gentle and steep ramp angles.','The 20° ramp should allow travel; the 35° ramp should stop Robo.','Any threshold from 20° up to, but not including, 35° passes these supplied cases.']]};
const initialSettings=(id,task)=>({steps:DEFAULT_STEPS.map(s=>({...s})),left:100,right:100,prediction:'Robo reaches the dock',pixelPrediction:'',palette:255,pixels:task===2?[...CORRUPTED_PIXELS]:Array(25).fill(0),shades:['','',''],sensor:'',angle:0,axis:'',threshold:25});
const loadTask=(attempts,id,task)=>attempts[id]?.tasks?.[task]??{};
const fingerprint=settings=>{const {palette,...tested}=settings;return JSON.stringify(tested);};
function savedLocation(){try{const loc=JSON.parse(localStorage.getItem('robo-studio-challenge-location'));if(ids.includes(loc?.mission)&&Number.isInteger(loc.task)&&loc.task>=0&&loc.task<3)return loc;}catch{}return {mission:'movement',task:0};}

function requestedLocation(detail){const [mission,task]=String(detail??'').split('-');return ids.includes(mission)?{mission,task:['0','1','2'].includes(task)?Number(task):0}:savedLocation();}
export function Challenges({attempts,saveAttempts,saveEvidence,detail}) {
  const [mission,setMission]=useState(()=>requestedLocation(detail).mission);
  const [task,setTask]=useState(()=>requestedLocation(detail).task);
  useEffect(()=>{if(detail){const target=requestedLocation(detail);setMission(target.mission);setTask(target.task);}},[detail]);
  useEffect(()=>{try{localStorage.setItem('robo-studio-challenge-location',JSON.stringify({mission,task}));}catch{}},[mission,task]);
  return <Mission key={mission+task} {...{attempts,saveAttempts,saveEvidence,mission,task,setMission,setTask}} />;
}

function Mission({attempts,saveAttempts,saveEvidence,mission,task,setMission,setTask}) {
  const prior=loadTask(attempts,mission,task);
  const [settings,setSettings]=useState(()=>({...initialSettings(mission,task),...prior.settings,...(mission==='movement'&&task<2?{left:100,right:100}:{})}));
  const [runs,setRuns]=useState(prior.runs??[]);
  const [explanation,setExplanation]=useState(prior.explanation??'');
  const [stage,setStage]=useState(prior.stage??0);
  const [hint,setHint]=useState(0);
  const [status,setStatus]=useState('');
  const [saveStatus,setSaveStatus]=useState('Saved on this device');
  const [compare,setCompare]=useState(false);
  const [frame,setFrame]=useState(null);
  const [playing,setPlaying]=useState(false);
  const [playback,setPlayback]=useState(null);
  const [reference,setReference]=useState(false);
  const first=useRef(true), currentAttempts=useRef(attempts), currentSave=useRef(saveAttempts);
  currentAttempts.current=attempts;currentSave.current=saveAttempts;
  const latest=runs.at(-1);
  const currentRecord=loadTask(attempts,mission,task);
  const complete=currentRecord.complete??false;
  const total=ids.filter(id=>attempts[id]?.solved).length;
  const running=playing;
  const pausedPlayback=Boolean(playback&&frame!==null&&frame<playback.points.length-1&&!playing);
  function persist(patch={}) {
    const all=currentAttempts.current, previous=all[mission]??{};
    const record={...loadTask(all,mission,task),settings,runs,explanation,stage,...patch};
    const tasks={...previous.tasks,[task]:record};
    const solved=previous.solved||Object.values(tasks).filter(t=>t.complete).length===3;
    const next={...all,[mission]:{...previous,tasks,solved,count:Object.values(tasks).reduce((sum,t)=>sum+(t.runs?.length??0),0)}};
    currentAttempts.current=next;
    const ok=currentSave.current(next);
    setSaveStatus(ok===false?'Could not save. Keep this page open.':'Saved on this device');
  }
  useEffect(()=>{
    if(first.current){first.current=false;return;}
    persist();
  },[settings,runs,explanation,stage]);
  useEffect(()=>{
    if(!playing||!playback)return;
    let raf,last;
    const start=frame??0,remaining=playback.points.length-1-start;
    const duration=Math.min(6500,Math.max(1500,playback.elapsed*420))*remaining/(playback.points.length-1);
    const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.hasAttribute('data-motion-paused');
    if(reduce){setFrame(playback.points.length-1);setPlaying(false);return;}
    function tick(now){if(last===undefined)last=now;const progress=duration>0?Math.min(1,(now-last)/duration):1;setFrame(start+Math.floor(progress*remaining));if(progress<1)raf=requestAnimationFrame(tick);else setPlaying(false);}
    raf=requestAnimationFrame(tick);return()=>cancelAnimationFrame(raf);
  },[playing,playback]);
  function update(patch){setStage(0);setSettings(s=>({...s,...patch}));setFrame(null);setPlayback(null);setStatus('Settings changed. Test again to record this version.');}
  function run(){
    const result=evaluateChallenge(mission,task,settings);
    if(result.error){setStatus(result.error);return;}
    if(result.simulation){setReference(false);setPlayback(result.simulation);setFrame(0);setPlaying(true);}
    const record={...result,id:Date.now(),at:new Date().toISOString(),settings:structuredClone(settings)};
    setRuns(old=>[...old,record].slice(-12));setStage(1);setStatus(result.outcome+'. '+(result.success?'Explain what your evidence shows.':'Adjust your idea and try again.'));
  }
  function finish(){
    if(!latest?.success){setStatus('Complete a successful test before saving your explanation.');return;}
    if(explanation.trim().length<20){setStatus('Add a little more detail: describe what changed and why (at least 20 characters).');return;}
    const evidence={mission,missionName:missionNames[mission],task,taskName:taskNames[mission][task],prediction:latest.prediction,outcome:latest.outcome,summary:latest.summary,explanation:explanation.trim(),settings:latest.settings,simulation:latest.simulation,pixels:latest.pixels,cases:latest.cases,at:new Date().toISOString()};
    const evidenceSaved=saveEvidence(evidence);
    if(evidenceSaved===false){setStatus('Evidence could not be saved. Keep this page open and try again.');return;}
    persist({complete:true,explanation:explanation.trim(),stage:2});setStage(2);setStatus('Task complete. Your explanation is saved for review in the Evidence Notebook.');
  }
  const brief=mission==='movement'?['Reach the charging dock',task===1?'Avoid the crate. Use up to five steps.':'Stay inside the arena. Face right at the dock.','Dock reached without collision']:mission==='image'?['Decode the brightness values',task===2?'Repair the three damaged pixels.':'Use 0, 128 and 255.','Every required value matches']:['Understand Robo’s tilt sensor',task===2?'Allow gentle ramps; stop on steep ramps.':'Compare simulated evidence.','Pass the test and explain why'];
  const currentSimulation=mission==='movement'?(playback??(!reference&&latest?.simulation&&fingerprint(latest.settings)===fingerprint(settings)?latest.simulation:null)):null;
  const stale=latest&&fingerprint(latest.settings)!==fingerprint(settings);
  return <Dashboard {...{attempts,mission,task,setMission,setTask,settings,update,runs,latest,explanation,setExplanation,stage,setStage,hint,setHint,status,saveStatus,compare,setCompare,frame,setFrame,playing,setPlaying,playback,setPlayback,setReference,complete,total,running,pausedPlayback,brief,currentSimulation,stale,run,finish,setStatus}} />;
}

function Dashboard({attempts,mission,task,setMission,setTask,settings,update,runs,latest,explanation,setExplanation,stage,setStage,hint,setHint,status,saveStatus,compare,setCompare,frame,setFrame,playing,setPlaying,playback,setPlayback,setReference,complete,total,running,pausedPlayback,brief,currentSimulation,stale,run,finish,setStatus}) {
  const movement=mission==='movement';
  const needsAttention=/^(Choose|Set each|Record what|Add a little|Evidence could)/.test(status);
  const reset=()=>{setFrame(null);setPlayback(null);setReference(true);setStage(0);setStatus('Start position restored. Your evidence is kept.');};
  const next=()=>{if(task<2)setTask(task+1);else{setMission(ids[(ids.indexOf(mission)+1)%3]);setTask(0);}};
  const primaryAction=running?()=>setPlaying(false):pausedPlayback?()=>setPlaying(true):complete&&stage===2&&!stale?next:stage===2?finish:latest?.success&&!stale&&stage===1?()=>setStage(2):run;
  const primaryLabel=running?'Pause test':pausedPlayback?'Resume test':complete&&stage===2&&!stale?task<2?'Next task':'Next mission':stage===2?'Save explanation':latest?.success&&!stale&&stage===1?'Explain this result':latest?'Test again':'Test my prediction';
  return <section className="mc mc-exact" data-mission={mission} data-task={task} aria-label="Mission Control">
    <div className="mc-heading">
      <div><p className="mc-eyebrow">Build &amp; Test <span>/</span> <b>Challenges</b></p><h1>Mission Control</h1><p>Predict. Test. Explain. Make Robo work.</p></div>
      <div className="mc-progress"><strong>{total} of 3 missions complete</strong><div className="mc-progress-bars" aria-hidden="true">{ids.map(id=><i key={id} className={attempts[id]?.solved?'is-filled':''}/>)}</div><small role="status">{saveStatus==='Saved on this device'?'✓ ':''}{saveStatus}</small></div>
    </div>
    <div className="mc-missions" role="group" aria-label="Choose a mission">{ids.map((id,i)=><button key={id} className={id===mission?'is-active':''} aria-pressed={id===mission} disabled={running} onClick={()=>{setMission(id);setTask(0);}}><span className="mc-mission-number">0{i+1}</span><span><strong>{missionNames[id]}</strong><small>{attempts[id]?.solved?'3 of 3 tasks complete':id===mission?`Task ${task+1} of 3 · In progress`:Object.keys(attempts[id]?.tasks??{}).length?`${completedTasks(attempts[id])} of 3 tasks complete`:'Not started'}</small></span>{attempts[id]?.solved&&<span className="mc-mission-check" aria-label="Complete">✓</span>}</button>)}</div>
    <div className="mc-layout">
      <div className="mc-workspace">
        <p className="mc-eyebrow">Mission 0{ids.indexOf(mission)+1} / Task {'ABC'[task]}</p>
        <h2>{titles[mission][task]}</h2>
        <p className="mc-instruction">{movement&&task===1?'Build a movement sequence. Predict the route, then test it.':instructions[mission][task]}</p>
        <div className="mc-tasks" role="group" aria-label="Choose a task">{taskNames[mission].map((name,i)=><button key={name} disabled={running} className={task===i?'is-active':''} aria-pressed={task===i} onClick={()=>setTask(i)}>{'ABC'[i]} · {name}{loadTask(attempts,mission,i).complete&&<b aria-label="completed"> ✓</b>}</button>)}</div>
        <div className="mc-stages" aria-label="Learning stages">{['Predict','Test','Explain'].map((name,i)=><React.Fragment key={name}>{i>0&&<i className="mc-stage-line" aria-hidden="true"/>}<button disabled={running||(i>0&&!latest)} aria-current={stage===i?'step':undefined} onClick={()=>setStage(i)}><span>{i+1}</span>{name}</button></React.Fragment>)}
          {movement?<label className="mc-prediction-chip"><strong>Prediction:</strong><select aria-label="My prediction" disabled={running} value={settings.prediction} onChange={e=>update({prediction:e.target.value})}><option value="">Choose a prediction…</option>{['Robo reaches the dock','Robo stops short','Robo curves left','Robo curves right','Robo hits an obstacle','Robo leaves the arena'].map(p=><option key={p}>{p}</option>)}</select></label>:<span className="mc-stage-caption">{complete?'✓ Evidence saved':stage===0?'What do you expect?':stage===1?'Compare the result':'Explain your evidence'}</span>}
        </div>
        {movement?<>
          <Arena task={task} simulation={currentSimulation} frame={frame} playing={playing} paused={pausedPlayback} previous={compare?runs.at(-2)?.simulation:null} prediction={settings.prediction}/>
          <div className="mc-sequence-title"><h3>Your movement sequence</h3><div className="mc-sequence-tools">{task===1&&<button className="mc-route-preset" disabled={running} onClick={()=>update({steps:VERIFIED_DOCK_ROUTE.map(step=>({...step})),left:100,right:100,prediction:'Robo reaches the dock'})}>Load working route</button>}<small>{settings.steps.length} of 5 steps</small></div></div>
          <div className="mc-sequence" data-count={settings.steps.length}>{settings.steps.map((step,i)=><div className="mc-step" key={i}>
            <span className="mc-step-num">{i+1}</span>
            <label className="mc-step-command"><span className="sr-only">Movement step {i+1}</span><select disabled={running} value={step.kind} onChange={e=>update({steps:settings.steps.map((item,n)=>n===i?{...item,kind:e.target.value}:item)})}>{Object.entries(STEP_NAMES).map(([value,name])=><option key={value} value={value}>{name}</option>)}</select></label>
            <label className="mc-duration"><span aria-hidden="true">·</span><input aria-label={`Duration of step ${i+1} in seconds`} type="number" min="0.25" max="10" step="0.25" disabled={running} value={step.duration} onChange={e=>update({steps:settings.steps.map((item,n)=>n===i?{...item,duration:e.target.value}:item)})}/><span>s</span></label>
            <div className="mc-track-diagram" aria-hidden="true"><TrackArrow direction={step.kind==='left'?'reverse':step.kind==='stop'?'stop':step.kind==='reverse'?'reverse':'forward'}/><TrackArrow direction={step.kind==='right'?'reverse':step.kind==='stop'?'stop':step.kind==='reverse'?'reverse':'forward'}/></div>
            <button className="mc-remove" aria-label={`Remove step ${i+1}`} disabled={running||settings.steps.length===1} onClick={()=>update({steps:settings.steps.filter((_,n)=>i!==n)})}>×</button>
          </div>)}<button className="mc-add" disabled={running||settings.steps.length>=5} onClick={()=>update({steps:[...settings.steps,{kind:'forward',duration:2}]})}>+ Add step</button></div>
          {task===2&&<div className="mc-track-controls">{['left','right'].map(side=><label key={side}><span>{side} track <strong>{settings[side]}%</strong></span><input disabled={running} aria-label={`${side} track speed`} type="range" min="25" max="100" step="5" value={settings[side]} onChange={e=>update({[side]:Number(e.target.value)})}/></label>)}</div>}
        </>:mission==='image'?<PixelWorkspace {...{task,settings,update,latest,stale}}/>:<SensorWorkspace {...{task,settings,update,latest,stale}}/>}
        <div className="mc-actions"><div>
          {movement&&<button className="mc-button" disabled={running} onClick={reset}><MissionIcon name="reset" size={18}/>Reset position</button>}
          {movement&&<button className="mc-button" disabled={running||!latest?.simulation||stale} onClick={()=>{setPlayback(latest.simulation);setFrame(0);setPlaying(true);}}><MissionIcon name="replay" size={18}/>Replay</button>}
          <button className="mc-button" disabled={running||runs.length<2} aria-expanded={compare} onClick={()=>setCompare(!compare)}><MissionIcon name="compare" size={18}/>Compare attempts</button>
        </div><button className="mc-primary" onClick={primaryAction} disabled={!running&&!pausedPlayback&&stage===2&&!complete&&(!latest?.success||stale)}>{primaryLabel}<span aria-hidden="true"> →</span></button></div>
        <p className={needsAttention?'mc-status mc-attention':'mc-status sr-only'} role="status">{running?'Test running. Watch Robo and compare the paths.':pausedPlayback?'Simulation paused. Resume to finish watching the test.':status||(complete?'Task complete. Your explanation is saved.':latest?latest.outcome+'. Compare the evidence and explain why.':'Make a prediction, then test your settings.')}</p>
        {compare&&<div className="mc-comparison"><h3>Last two attempts</h3><div>{runs.slice(-2).map((result,i)=><article key={result.id}><small>Attempt {runs.length-1+i}</small><strong>{result.outcome}</strong><p>{result.summary}</p><p>Prediction: {result.prediction}</p></article>)}</div></div>}
      </div>
      <aside className="mc-aside">
        <section className="mc-brief"><h2>Mission brief</h2>
          <div className="mc-brief-row"><MissionIcon name="goal"/><div><h3>Goal</h3><p>{movement?'Reach the charging dock.':brief[0]}</p></div></div>
          <div className="mc-brief-row"><MissionIcon name="rules"/><div><h3>Rules</h3><p>{movement&&task===1?'Avoid the crate. Stay inside the arena.':brief[1]}</p></div></div>
          <div className="mc-brief-row mc-success-row"><MissionIcon name="success"/><div><h3>Success</h3>{movement?<><p>{latest?.success&&!running&&!pausedPlayback?'✓ ':'○ '}Dock reached</p><p>{latest?.simulation&&!['Obstacle hit','Boundary reached'].includes(latest.outcome)&&!running&&!pausedPlayback?'✓ ':'○ '}No collisions</p></>:<p>{latest?.success?'✓ ':''}{brief[2]}</p>}</div></div>
          <button className="mc-hint" aria-expanded={hint>0} onClick={()=>setHint(Math.min(3,hint+1))} disabled={hint===3}><svg className="mc-hint-chevron" viewBox="0 0 20 20" aria-hidden="true"><path d="m4 7 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg><span className="mc-hint-label">{hint===3?'All hints shown':hint?'Show another hint':'Need a hint?'}</span></button>
          {hint>0&&<ol className="mc-hints">{hints[mission][task].slice(0,hint).map(h=><li key={h}>{h}</li>)}</ol>}
        </section>
        <section className={'mc-evidence '+(stage===2?'is-explaining':'')}>
          <div className="mc-evidence-title"><h2>Your evidence</h2><small>{runs.length?`Attempt ${String(runs.length).padStart(2,'0')}`:'No tests yet'}</small></div>
          {latest?<>
            <div className="mc-evidence-cards"><div><h3>Predicted</h3><p>{latest.prediction}</p></div><div className={latest.success?'is-success':''}><h3>Observed</h3><p>{running?'Simulation playing…':pausedPlayback?'Simulation paused':latest.outcome}{latest.success&&movement&&!running&&!pausedPlayback?' · No collision.':''}</p></div></div>
            {stale&&<p className="mc-stale">Settings changed. Run a new test to update your evidence.</p>}
            <label className="mc-evidence-label">{runs.length>1?'What changed from your first attempt?':'What did your test reveal?'}<textarea aria-label="Your explanation" rows="4" value={explanation} onChange={e=>setExplanation(e.target.value)} placeholder={movement?'Explain how your turn helped…':'Explain what you noticed and why…'}/></label>
            <p className="mc-evidence-save"><MissionIcon name="info" size={18}/>{complete?'Your explanation is saved for review.':'Your draft saves on this device.'}</p>
            {complete&&<button className="mc-text-link" onClick={finish}>Update saved explanation</button>}
            <button className="mc-text-link mc-history" disabled={runs.length<2} onClick={()=>setCompare(!compare)}>View attempt history <span aria-hidden="true">→</span></button>
          </>:<div className="mc-empty"><MissionIcon name="notebook" size={52}/><p>Run a test to compare your prediction with Robo’s {movement?'path':'result'}.</p><small>Your evidence builds with every attempt.</small></div>}
        </section>
      </aside>
    </div>
    <div className="mc-footer"><MissionIcon name="curriculum" size={34}/><strong>Think like an engineer</strong><p>{movement?'How would a weaker left track change this route?':mission==='image'?'Can different numbers reveal the same shape?':'Could motion change the sensor readings too?'}</p><a href="#notebook/challenges">Open Evidence Notebook <span aria-hidden="true">↗</span></a></div>
  </section>;
}

function TrackArrow({direction}){return <svg viewBox="0 0 24 42"><path d={direction==='stop'?'M7 8h10v10H7Z':direction==='reverse'?'M12 3v22m-7-7 7 7 7-7':'M12 25V3M5 10l7-7 7 7'} fill="none" stroke="#70eaf0" strokeWidth="2.7" strokeLinejoin="round"/><rect x="3" y="28" width="18" height="12" rx="3" fill="#1a3240" stroke="#a6c3d2" strokeWidth="1.5"/><path d="M6 31h12M6 35h12M6 38h12" stroke="#7998aa"/></svg>;}

function MiniRobo(){return <svg viewBox="0 0 80 85" className="mc-mini-robo"><rect x="9" y="24" width="15" height="49" rx="6" fill="#38586b"/><rect x="56" y="24" width="15" height="49" rx="6" fill="#38586b"/>{[30,39,48,57,66].map(y=><path key={y} d={`M11 ${y}h11 M58 ${y}h11`} stroke="#7393a6" strokeWidth="2"/>)}<rect x="22" y="12" width="36" height="62" rx="12" fill="#d9e9ee"/><rect x="28" y="19" width="24" height="22" rx="6" fill="#102d3e"/><circle cx="35" cy="29" r="3" fill="#43e3ee"/><circle cx="46" cy="29" r="3" fill="#43e3ee"/><rect x="29" y="52" width="22" height="12" rx="5" fill="#22a8b9"/></svg>;}

function Arena({task,simulation,frame,playing,paused=false,previous,prediction}){
  const base=simulateMovement({task,steps:[]});
  const data=simulation??base;
  const points=simulation?(frame===null?simulation.points:simulation.points.slice(0,frame+1)):base.points;
  const end=points.at(-1);
  const point=(x,y)=>{const v=y/6,left=45+69*v,right=793-72*v;return {x:left+(right-left)*x/10,y:241-218*v};};
  const line=points=>points.map((p,i)=>{const q=point(p.x,p.y);return `${i?'L':'M'}${q.x.toFixed(2)},${q.y.toFixed(2)}`;}).join(' ');
  const dock=point(data.dock.x,data.dock.y),rover=point(end.x,end.y);
  const box=point(data.obstacle.x+data.obstacle.w/2,data.obstacle.y+data.obstacle.h/2);
  const predicted=task===1?[{x:1,y:1},{x:7.6,y:1},{x:7.6,y:3.5},{x:9,y:3.5},{x:9,y:5}]:[{x:1,y:1},{x:9,y:1}];
  const label=playing?'Test in progress':paused?'Paused':simulation?simulation.outcome:'Ready to test';
  return <div className="mc-arena">
    <div className="mc-scene-top"><span>▶ &nbsp;Simulation</span><span className={simulation?.success&&!playing&&!paused?'mc-result-good':''}>{label}{simulation?.success&&!playing&&!paused?' ✓':''}</span></div>
    <svg className="mc-scene-svg" viewBox="0 0 824 284" role="img" aria-label={`Robot test arena. ${label}. Charging dock at ${data.dock.x}, ${data.dock.y}.`}>
      <defs>
        <linearGradient id="mc-floor-shade" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#0d1e2c"/><stop offset="1" stopColor="#102a3c"/></linearGradient>
        <linearGradient id="mc-rail-shade" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#9babbb"/><stop offset=".5" stopColor="#617285"/><stop offset="1" stopColor="#354c60"/></linearGradient>
        <radialGradient id="mc-dock-glow"><stop stopColor="#22efff" stopOpacity=".35"/><stop offset="1" stopColor="#22efff" stopOpacity="0"/></radialGradient>
        <filter id="mc-object-shadow"><feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#000" floodOpacity=".6"/></filter>
      </defs>
      <polygon points="106,9 730,9 809,258 27,258" fill="url(#mc-rail-shade)" stroke="#90a7ba" strokeWidth="1"/>
      <polygon points="115,23 720,23 790,239 46,239" fill="url(#mc-floor-shade)" stroke="#142b3e" strokeWidth="3"/>
      {Array.from({length:21},(_,i)=>{const a=point(i/2,0),b=point(i/2,6);return <path key={'x'+i} d={`M${a.x},${a.y}L${b.x},${b.y}`} stroke={i%2?'#234054':'#345770'} strokeWidth={i%2?.45:.7}/>;})}
      {Array.from({length:13},(_,i)=>{const a=point(0,i/2),b=point(10,i/2);return <path key={'y'+i} d={`M${a.x},${a.y}L${b.x},${b.y}`} stroke={i%2?'#234054':'#345770'} strokeWidth={i%2?.45:.7}/>;})}
      <path d="M106 9H730L734 23H114Z" fill="#7a899b" opacity=".75"/><path d="m27 245 782 0v13H27Z" fill="#8c9bad" opacity=".85"/><path d="M27 259H809" stroke="#2d4359" strokeWidth="5"/>
      {[0,1,2,3,4,5,6,7,8,9,10].map(n=>{const p=point(n,0);return <text key={n} x={p.x} y="278" textAnchor="middle" fill="#c4d8e7" fontSize="13">{n}</text>;})}
      {[0,1,2,3,4,5,6].map(n=>{const p=point(0,n);return <text key={n} x={p.x-20} y={p.y+4} textAnchor="middle" fill="#c4d8e7" fontSize="13">{n}</text>;})}
      <path d="M18 261H814m-5-4 5 4-5 4M18 261 83 24m-5 4 5-4 2 6" fill="none" stroke="#a9c9db" strokeWidth="1.3"/><text x="816" y="265" fill="#d5e8f3" fontSize="14">x</text><text x="82" y="17" fill="#d5e8f3" fontSize="14">y</text>
      <ellipse cx={dock.x} cy={dock.y+15} rx="58" ry="29" fill="url(#mc-dock-glow)"/>
      {prediction==='Robo reaches the dock'&&<path d={line(predicted)} fill="none" stroke="#43e3ee" strokeWidth="3" strokeDasharray="9 8" strokeLinecap="round" strokeLinejoin="round" opacity=".9"/>}
      {previous&&<path d={line(previous.points)} fill="none" stroke="#b2a0f5" strokeWidth="3" opacity=".7"/>}
      {simulation&&<path d={line(points)} fill="none" stroke="#ffbd51" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>}
      <ReferenceSprite name="crate" x={box.x-52} y={box.y-119} width="105" height="123" filter="url(#mc-object-shadow)"/>
      <ReferenceSprite name="dock" x={dock.x-59} y={dock.y-47} width="118" height="73" filter="url(#mc-object-shadow)"/>
      <ReferenceSprite name="rover" x={rover.x-54} y={rover.y-75} width="107" height="88" filter="url(#mc-object-shadow)"/>
    </svg>
    <div className="mc-legend"><span><i className="predicted"/>Predicted route</span><span><i/>Actual route</span>{previous&&<span><i className="previous"/>Previous attempt</span>}</div>
  </div>;
}

function PixelWorkspace({task,settings,update,latest,stale}){
  const shades=[0,128,255];
  if(task===0)return <div className="mc-pixel-scene"><div className="mc-scene-top"><span>▦ Brightness lab</span><span>8-bit grayscale</span></div><h3>Match the number to the shade</h3><div className="mc-shade-matches">{shades.map((v,i)=><div key={v}><span className="mc-big-shade" style={{background:`rgb(${v},${v},${v})`}}/><strong>{['Black','Middle gray','White'][i]}</strong><label><span className="sr-only">Value for {['black','middle gray','white'][i]}</span><select value={settings.shades[i]} onChange={e=>update({shades:settings.shades.map((s,n)=>n===i?e.target.value:s)})}><option value="">Choose…</option>{shades.map(s=><option key={s} value={s}>{s}</option>)}</select></label></div>)}</div><p>Each pixel stores a number. A larger number means a brighter shade.</p></div>;
  const mismatches=latest&&!stale&&!latest.success;
  return <div className="mc-pixel-scene"><div className="mc-scene-top"><span>▦ Pixel investigation</span><span>{task===2?'Three corrupted pixels':'5 × 5 image'}</span></div><div className="mc-pixel-columns"><div><h3>{task===2?'Reference image':'Source values'}</h3><div className="mc-pixel-grid mc-reference">{TARGET_PIXELS.map((v,i)=><span key={i} style={task===2?{background:`rgb(${v},${v},${v})`,color:v>128?'#102437':'white'}:{}}>{task===2?'':v}</span>)}</div></div><div><h3>{task===2?'Repair the transmission':'Your reconstruction'}</h3><div className="mc-pixel-grid">{settings.pixels.map((v,i)=><button key={i} className={mismatches&&v!==TARGET_PIXELS[i]?'is-mismatch':''} aria-label={`Row ${Math.floor(i/5)+1}, column ${i%5+1}, value ${v}${mismatches&&v!==TARGET_PIXELS[i]?', mismatch':''}`} style={{background:`rgb(${v},${v},${v})`,color:v>128?'#102437':'white'}} onClick={()=>update({pixels:settings.pixels.map((p,n)=>n===i?settings.palette:p)})}>{v}</button>)}</div></div></div><div className="mc-palette" role="group" aria-label="Select paint brightness"><strong>Paint with</strong>{shades.map(v=><button key={v} aria-pressed={settings.palette===v} onClick={()=>update({palette:v})}><i style={{background:`rgb(${v},${v},${v})`}}/>{v}</button>)}</div><p className="mc-help">Choose a value, then select a pixel. {mismatches?'Orange borders mark values to investigate.':'Keyboard: Tab to a pixel, then Enter to paint.'}</p><label className="mc-prediction">My prediction<input value={settings.pixelPrediction} onChange={e=>update({pixelPrediction:e.target.value})} placeholder="What do you expect the picture to show?"/></label></div>;
}

function SensorWorkspace({task,settings,update,latest,stale}){
  const readings=tiltReadings(settings.angle),cases=safetyCases(settings.threshold);
  return <div className="mc-sensor-scene"><div className="mc-scene-top"><span>⌁ Sensor investigation</span><span>Simulated readings</span></div>{task===0?<><h3>Which part can detect a stationary tilt?</h3><div className="mc-components">{[['Battery','▰','Supplies electrical energy'],['Accelerometer','⌁','Measures acceleration along three axes'],['Motor','⚙','Turns electrical energy into movement'],['Camera','▣','Captures light as image data']].map(([name,icon,desc])=><button key={name} aria-pressed={settings.sensor===name} onClick={()=>update({sensor:name})}><span aria-hidden="true">{icon}</span><strong>{name}</strong><small>{desc}</small></button>)}</div></>:<><div className="mc-board-area"><div className="mc-board" style={{transform:`rotate(${-settings.angle*.6}deg)`}}><span className="mc-board-axis">X</span><div className="mc-board-chip">micro:bit</div><div className="mc-leds">{Array.from({length:25},(_,i)=><i key={i}/>)}</div><span className="mc-board-pins">▥ ▥ ▥ ▥ ▥</span></div><div><strong className="mc-angle">{settings.angle}°</strong><p>Board tilt</p><small>Flat baseline: 0, 0, −1000 mg</small></div></div><label className="mc-slider-label">Tilt the board<input aria-label="Board tilt in degrees" type="range" min="-60" max="60" value={settings.angle} onChange={e=>update({angle:Number(e.target.value)})}/><span>−60° <span>0°</span> +60°</span></label><div className="mc-readings">{readings.map((v,i)=><div key={i}><small>{'XYZ'[i]} AXIS</small><strong>{v}<small> mg</small></strong></div>)}</div><p className="mc-help">Gravity changes direction relative to the axes. This model tilts around Y; Y stays at zero.</p>{task===1?<label className="mc-prediction">My prediction: which readings change?<select value={settings.axis} onChange={e=>update({axis:e.target.value})}><option value="">Choose axes…</option>{['X only','Y only','X and Z','All three equally'].map(a=><option key={a}>{a}</option>)}</select></label>:<><label className="mc-rule">If estimated tilt exceeds <input type="number" min="0" max="60" aria-label="Stop threshold in degrees" value={settings.threshold} onChange={e=>update({threshold:Math.max(0,Math.min(60,Number(e.target.value)))})}/> °, stop Robo.</label><p className="mc-help">Allow 0°, 12° and 20°. Stop at 35° and 45°. Tilt is estimated from gravity at rest or during steady motion.</p><div className="mc-ramp-cases">{cases.map(c=><div key={c.angle}><strong>{c.angle}°</strong><span>{c.stopped?'Stop':'Move'}</span>{latest?.cases&&!stale&&<small>{c.stopped===c.expected?'✓ Pass':'× Revisit'}</small>}</div>)}</div></>}</>}{task===0&&<p className="mc-help">Select a component, then test your choice.</p>}</div>;
}

export function ChallengeEvidence({item}){
  return <section><h3>{item.missionName} · {item.taskName}</h3><p><strong>Prediction:</strong> {item.prediction}</p><p><strong>Observed:</strong> {item.outcome}</p><p>{item.summary}</p><p><strong>My explanation:</strong> {item.explanation}</p>{(item.simulation||item.pixels||item.cases)&&<details className="mc-notebook-details"><summary>Inspect saved test</summary><div className="mc">{item.simulation&&<Arena task={item.task} simulation={item.simulation} frame={null} playing={false} prediction={item.prediction}/>} {item.pixels&&<div className="mc-pixel-grid mc-reference" aria-label="Saved pixel values">{item.pixels.map((v,i)=><span key={i} style={{background:`rgb(${v},${v},${v})`,color:v>128?'#102437':'white'}}>{v}</span>)}</div>}{item.cases&&<div className="mc-ramp-cases">{item.cases.map(c=><div key={c.angle}><strong>{c.angle}°</strong><span>{c.stopped?'Stop':'Move'}</span><small>{c.stopped===c.expected?'✓ Pass':'× Revisit'}</small></div>)}</div>}</div></details>}<small>Saved {new Date(item.at).toLocaleString()}</small></section>;
}
