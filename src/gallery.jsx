import React, { useEffect, useState } from 'react';
import armPhoto from '../art/gallery-arm-photo.webp?inline';
import linePhoto from '../art/gallery-line-photo.webp?inline';
import { ArmMissionArt, LineMissionArt, RoverMissionArt, movementMs } from './gallery-motion.jsx';
import './gallery.css';

const trials = [
  {
    id: 'rover', name: 'Rover', title: 'Rubble Run', part: 'track',
    condition: ['Clear lane', 'Rubble in the lane'], command: ['Drive straight', 'Steer around rubble'],
    sensor: ['Camera sees a clear lane.', 'Camera sees rubble ahead.'],
    explanation: 'Compare how the two tracks turn the rover when rubble blocks its lane.',
  },
  {
    id: 'arm', name: 'Robot Arm', title: 'Sample Sort', part: 'motor',
    photo: armPhoto, photoAlt: 'A yellow robot arm carries an orange sample cube above a teal sorting tray.',
    condition: ['Tray nearby', 'Tray out of reach'], command: ['Keep the base fixed', 'Move the base closer'],
    sensor: ['Joint sensors show room to extend.', 'Joint sensors show the arm has reached its limit.'],
    explanation: 'Find out whether moving the base changes what the arm can reach.',
  },
  {
    id: 'line', name: 'Line Follower', title: 'Tape Gap', part: 'controller',
    photo: linePhoto, photoAlt: 'A small teal and yellow robot tracks the black S-shaped tape toward a green finish gate.',
    condition: ['Continuous tape', 'Gap in the tape'], command: ['Stop when tape is lost', 'Search across the gap'],
    sensor: ['Light sensor sees the dark tape.', 'Light sensor sees only the bright floor.'],
    explanation: 'Compare how two controller rules respond to the same missing tape.',
  },
];

export function trialOutcome(id, changed, response) {
  if (!changed) {
    return {
      rover: {passed:true, decision:'Keep both tracks at the same speed.', action:'The rover arrives at the dock.'},
      arm: {passed:true, decision:'Rotate the joints to the tray.', action:'The gripper releases the sample into the tray.'},
      line: {passed:true, decision:'Keep following the dark tape.', action:'The drive motors carry the robot to the finish.'},
    }[id];
  }
  return {
    rover: response
      ? {passed:true, decision:'Drive the tracks at different speeds to turn.', action:'The rover steers around the rubble and reaches the dock.'}
      : {passed:false, decision:'The straight-drive rule keeps both tracks equal.', action:'The safety stop holds the rover before the rubble.'},
    arm: response
      ? {passed:true, decision:'Roll the base closer, then extend again.', action:'The gripper drops the sample into the tray.'}
      : {passed:false, decision:'Hold the base and stop at the joint limit.', action:'The arm holds the sample short of the tray.'},
    line: response
      ? {passed:true, decision:'Sweep across the gap until the sensor detects tape again.', action:'The robot finds the tape and reaches the finish.'}
      : {passed:false, decision:'Stop both motors when the tape disappears.', action:'The robot waits at the gap.'},
  }[id];
}

const stages = ['Start', 'Sensor', 'Decision', 'Action'];
const checkpointMs = movementMs + 300;
const checkpointIcons = ['◉', '◇', '⚙'];
function Arena({ trial, run, step }) {
  const {id, title} = trial;
  return <div className="trial-arena" data-robot={id} data-step={step} data-condition={run.changed} data-passed={run.passed}
    aria-hidden="true">
    <div className="trial-arena-header"><strong>{title}</strong><span>{stages[step]}</span></div>
    {id === 'arm' ? <ArmMissionArt run={run} step={step} /> : id === 'line' ? <LineMissionArt run={run} step={step} /> :
      <RoverMissionArt run={run} step={step} />}
  </div>;
}

export function GalleryEvidence({ runs }) {
  return <div className="trial-evidence-list">
    {runs.map((run, index) => <article key={index} className="trial-evidence-item">
      <strong>{run.condition} · {run.command}</strong>
      <span className="trial-result" data-passed={run.passed}>{run.passed ? 'Mission complete' : 'Stopped short'}</span>
      <p>{run.action}</p>
    </article>)}
  </div>;
}

function comparisonPrompt([first, second]) {
  const changedCondition = first.condition !== second.condition;
  const changedRule = first.command !== second.command;
  if (changedCondition && changedRule) return 'Both settings changed. Repeat the test with one change to see which setting affected the result.';
  if (!changedCondition && !changedRule) return 'Both runs used the same settings. Change the condition or controller rule to test what it does.';
  return `${changedCondition ? 'Only the test condition changed.' : 'Only the controller rule changed.'} ${
    first.passed === second.passed ? 'Both runs reached the same result. Compare the actions.' : 'The mission result changed.'}`;
}

function Mission({ trial, saveEvidence }) {
  const [changed, setChanged] = useState(trial.id === 'rover');
  const [response, setResponse] = useState(trial.id === 'rover');
  const [run, setRun] = useState(null);
  const [runs, setRuns] = useState([]);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [showPhoto, setShowPhoto] = useState(Boolean(trial.photo));
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (step === stages.length - 1) {
        setPlaying(false);
        setRuns(previous => [...previous.slice(-1), run]);
      } else {
        setStep(step + 1);
      }
    }, step === 0 ? 600 : checkpointMs);
    return () => clearTimeout(timer);
  }, [playing, step, run]);

  function start() {
    const outcome = trialOutcome(trial.id, changed, response);
    setRun({...outcome, changed, condition: trial.condition[Number(changed)], command: trial.command[Number(response)]});
    setStep(0);
    setStatus('');
    setShowPhoto(false);
    setPlaying(true);
  }

  const evidence = run && [trial.sensor[Number(run.changed)], run.decision, run.action];
  return <>
    <div className="trial-console">
      {showPhoto ? <div className="trial-arena trial-photo" data-robot={trial.id}>
        <img src={trial.photo} alt={trial.photoAlt} width="1672" height="941" />
      </div> : <Arena trial={trial} run={run ?? {changed}} step={step} />}
      <section className="trial-controls" aria-labelledby="trial-settings">
        <h2 id="trial-settings">Set up the test</h2>
        <p>{trial.explanation}</p>
        <label>Test condition<select value={Number(changed)} disabled={playing} onChange={event=>setChanged(event.target.value === '1')}>
          {trial.condition.map((value, index)=><option key={value} value={index}>{value}</option>)}
        </select></label>
        <label>Controller rule<select value={Number(response)} disabled={playing} onChange={event=>setResponse(event.target.value === '1')}>
          {trial.command.map((value, index)=><option key={value} value={index}>{value}</option>)}
        </select></label>
        <button className="primary" type="button" onClick={start} disabled={playing}>{playing ? 'Running…' : run ? 'Run again' : 'Run mission'}</button>
        {trial.photo && run && <button className="secondary trial-photo-toggle" type="button" disabled={playing}
          onClick={()=>setShowPhoto(!showPhoto)}>{showPhoto ? 'Show test replay' : 'Show mission image'}</button>}
        <a className="trial-part-link" href={'#parts/'+trial.part}>Inspect the robot part →</a>
      </section>
    </div>
    <section className="trial-readout" aria-label="What happened">
      <div className="trial-steps" role="group" aria-label="Replay checkpoints">
        {stages.slice(1).map((name, index)=><button className="secondary" type="button" key={name} disabled={!run || playing}
          aria-pressed={!showPhoto && step === index+1} onClick={()=>{setStep(index+1);setShowPhoto(false);}}><strong><i aria-hidden="true">{checkpointIcons[index]}</i>{name}</strong>{run && <span>{!playing || step > index ? evidence[index] : 'Waiting…'}</span>}</button>)}
      </div>
      <p className="trial-live" role="status">{playing ? stages[step] : run?.action}</p>
    </section>
    {runs.length>0 && <section className="trial-comparison" aria-labelledby="trial-comparison-title">
      <h2 id="trial-comparison-title">{runs.length===2 ? 'Compare your last two runs' : 'First run recorded'}</h2>
      <p>{runs.length===1 ? 'Change one setting and run the mission again.' : comparisonPrompt(runs)}</p>
      <GalleryEvidence runs={runs} />
      {runs.length===2 && <div className="trial-save">
        <button className="secondary" type="button" onClick={()=>setStatus(saveEvidence(trial, runs) ? 'Comparison saved.' : 'Comparison available in this session.')}>Save comparison to Evidence Notebook</button>
        {status && <a href="#notebook/gallery">Open Evidence Notebook →</a>}
        <span role="status">{status}</span>
      </div>}
    </section>}
  </>;
}

export function Gallery({ Art, detail, saveEvidence }) {
  const trial = trials.find(({id})=>id===detail) ?? trials[0];
  return <div className="robot-trials">
    <header className="trial-heading"><h1>Robot Gallery</h1><p className="trial-intro">Pick a job. Test a robot.</p></header>
    <nav className="trial-picker" aria-label="Robot missions">
      {trials.map(item=><a key={item.id} href={'#gallery/'+item.id} aria-current={item.id===trial.id?'page':undefined}>
        {item.photo ? <img className="art" src={item.photo} alt="" /> : <Art name={item.id} />}
        <span><strong>{item.title}</strong>{item.name}</span>
      </a>)}
    </nav>
    <Mission key={trial.id} trial={trial} saveEvidence={saveEvidence} />
  </div>;
}
