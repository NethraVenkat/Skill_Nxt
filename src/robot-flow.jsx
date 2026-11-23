import React, { useEffect, useState } from 'react';
import './robot-flow.css';

const startOffset = -2.3;
const trackLimit = 4.5;
const sensorOffset = 1.25;
const lineHalfWidth = 1.55;
const commands = {
  left: {label:'Turn left', wheels:[20,60], shift:-.8},
  right: {label:'Turn right', wheels:[60,20], shift:.8},
  forward: {label:'Drive forward', wheels:[45,45], shift:0},
  stop: {label:'Stop', wheels:[0,0], shift:0},
};
const phases = ['Sense', 'Decide', 'Act'];
const positions = [['Left of line', startOffset], ['On the line', 0], ['Right of line', -startOffset]];

function sense(offset) {
  return [-sensorOffset, sensorOffset].map(sensor => Math.abs(offset + sensor) <= lineHalfWidth);
}
function decide([left, right], swapped) {
  if (left === right) return left ? 'forward' : 'stop';
  return left !== swapped ? 'left' : 'right';
}
function at(offset) {
  return {offset, sensors:sense(offset), phase:0, command:null, firstCommand:null, cycles:0};
}
function advance(state, swapped) {
  if (state.phase === 0) {
    const command = decide(state.sensors, swapped);
    return {...state, phase:1, command, firstCommand:state.firstCommand ?? command};
  }
  if (state.phase === 1) {
    const moved = state.offset + commands[state.command].shift;
    const offset = Math.max(-trackLimit, Math.min(trackLimit, Math.round(moved * 10) / 10));
    return {...state, phase:2, offset, cycles:state.cycles + 1};
  }
  return {...state, phase:0, sensors:sense(state.offset), command:null};
}

function Track({ offset, sensors, command, phase, cycles, onPlace }) {
  const direction = phase === 2 ? commands[command]?.shift ?? 0 : 0;
  const position = Math.abs(offset) <= .3 ? 'centered over the line' : offset < 0 ? 'left of the line' : 'right of the line';
  return <div className="robo-track">
    <div className="robo-track-line" aria-hidden="true" />
    <div className="robo-track-scale" aria-hidden="true"><span>Left</span><span>Line</span><span>Right</span></div>
    <div className="robo-rover" aria-hidden="true" style={{'--robo-x': offset * 6.6 + '%', '--robo-y': Math.min(cycles,6) * -2 + '%', '--robo-turn': direction * 19 + 'deg'}}>
      <div className="robo-sensors">{sensors.map((hit,i)=><b key={i} data-hit={hit}>{i ? 'R' : 'L'}</b>)}</div>
      <div className="robo-chassis"><span /><span /><i /></div>
    </div>
    <button className="robo-track-target" type="button" aria-label={'Place Robo on the track. Robo is ' + position + '.'} onClick={event => {
      if (event.detail === 0) { onPlace(0); return; }
      const rect = event.currentTarget.getBoundingClientRect();
      const lateral = ((event.clientX - rect.left) / rect.width * 100 - 50) / 6.6;
      onPlace(Math.round(Math.max(-trackLimit, Math.min(trackLimit,lateral)) * 10) / 10);
    }} />
  </div>;
}

function RunEvidence({ fault, repair }) {
  return <div className="table-scroll robo-run-evidence">
    <table className="data-table"><caption>Same start, different steering rule</caption>
      <thead><tr><th scope="col">Run</th><th scope="col">Line detected by</th><th scope="col">First turn</th><th scope="col">Wheel speed (L / R)</th></tr></thead>
      <tbody>{[['Fault',fault],['Repair',repair]].map(([name,run])=><tr key={name}>
        <th scope="row">{name}</th>
        <td>{run ? run.sensors[0] ? 'Left sensor' : 'Right sensor' : '—'}</td>
        <td>{run ? commands[run.command].label : '—'}</td>
        <td>{run ? commands[run.command].wheels.map(value=>value+'%').join(' / ') : '—'}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}

export function RobotFlow() {
  const [state,setState] = useState(() => at(startOffset));
  const [start,setStart] = useState(startOffset);
  const [swapped,setSwapped] = useState(false);
  const [playing,setPlaying] = useState(false);
  const [challenge,setChallenge] = useState(false);
  const [sawFault,setSawFault] = useState(false);
  const [recovered,setRecovered] = useState(false);
  const [prediction,setPrediction] = useState(null);
  const [diagnosis,setDiagnosis] = useState(null);
  const [faultRun,setFaultRun] = useState(null);
  const [repairRun,setRepairRun] = useState(null);
  const {offset,sensors,phase,command,cycles} = state;
  const wheels = command ? commands[command].wheels : null;
  const centered = Math.abs(offset) <= .3;
  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setState(previous => advance(previous,swapped)),650);
    return () => clearInterval(timer);
  }, [playing,swapped]);
  useEffect(() => {
    if (!challenge || phase !== 2) return;
    if (cycles === 1) {
      if (swapped) setFaultRun({sensors,command});
      else if (sawFault) setRepairRun({sensors,command});
    }
    if (swapped && Math.abs(offset) >= 3) { setSawFault(true); setPlaying(false); }
    if (sawFault && !swapped && centered) { setRecovered(true); setPlaying(false); }
  }, [centered,challenge,command,cycles,offset,phase,sawFault,sensors,swapped]);

  function reset(position = start) {
    setPlaying(false);
    setState(at(position));
  }
  function changeRule(next) {
    if (next === swapped) return;
    setSwapped(next);
    setPrediction(null);
    setRecovered(false);
    reset();
  }
  function loadFault() {
    setChallenge(true);
    setSawFault(false);
    setRecovered(false);
    setSwapped(true);
    setStart(startOffset);
    setPrediction(null);
    setDiagnosis(null);
    setFaultRun(null);
    setRepairRun(null);
    reset(startOffset);
  }
  function place(next) {
    setStart(next);
    setChallenge(false);
    setSawFault(false);
    setRecovered(false);
    setPrediction(null);
    setDiagnosis(null);
    setFaultRun(null);
    setRepairRun(null);
    reset(next);
  }
  const startSide = start < -.3 ? 'Left' : start > .3 ? 'Right' : 'Center';

  return <section className="robo-mission">
    <header className="robo-mission-title">
      <div><h1>Can Robo stay on the line?</h1><p>Place Robo on the track and predict its first move. Watch how the sensors, controller, and motors work together.</p></div>
      <button className="secondary" type="button" onClick={loadFault}>Try the steering fault</button>
    </header>
    <div className="robo-test-bench">
      <section className="instrument robo-driving" aria-labelledby="robo-track-title">
        <h2 id="robo-track-title">Test track</h2>
        <Track offset={offset} sensors={sense(offset)} phase={phase} command={command} cycles={cycles} onPlace={place} />
        <div className="robo-positions" role="group" aria-label="Place Robo at a starting position">
          {positions.map(([label,value])=><button className="secondary" type="button" key={label} aria-pressed={start===value} onClick={()=>place(value)}>{label}</button>)}
        </div>
        <div className="robo-drive-controls">
          <button className="primary" type="button" onClick={()=>setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
          <button className="secondary" type="button" onClick={()=>{setPlaying(false);setState(previous=>advance(previous,swapped));}}>Step</button>
          <button className="secondary" type="button" onClick={()=>reset()}>Reset run</button>
        </div>
        <label className="range-field robo-start">Starting position<input type="range" min="-45" max="45" step="1" value={Math.round(start*10)} aria-valuetext={startSide + ' (' + start.toFixed(1) + ')'} onChange={event=>place(+event.target.value/10)} /><output>{startSide}</output></label>
      </section>
      <section className="instrument robo-debugger" aria-labelledby="robo-debug-title">
        <h2 id="robo-debug-title">Inside Robo</h2>
        <p className="robo-phase" role="status">Step {phase+1} of 3 · <strong>{phases[phase]}</strong></p>
        <ol className="robo-signal-stack">
          <li data-active={phase===0}><h3>1. Sense · Light sensors</h3><div className="robo-sensor-readings">{sensors.map((hit,i)=><span key={i} data-hit={hit}>{i?'Right':'Left'}: <strong>{hit?'Line':'Floor'}</strong></span>)}</div></li>
          <li data-active={phase===1} data-fault={swapped && command && ['left','right'].includes(command) ? true : undefined}><h3>2. Decide · Controller</h3><p>{command ? <strong>{commands[command].label}</strong> : 'The controller uses the two sensor readings to choose a direction.'}</p></li>
          <li data-active={phase===2}><h3>3. Act · Motors</h3>
            {wheels ? <div className="robo-wheels">{wheels.map((speed,i)=><div key={i}><span>{i?'Right':'Left'}</span><meter aria-label={(i?'Right':'Left')+' wheel speed'} min="0" max="100" value={speed} /><strong>{speed}%</strong></div>)}</div> : <p>Step through the decision to see both wheel speeds.</p>}
          </li>
        </ol>
        <p className="robo-cycle-note">{phase === 2 ? 'The panel shows the readings that caused this move. Step again to sample the floor from the new position.' : 'Use Step to watch one part of the loop at a time.'}</p>
        <fieldset className="robo-prediction">
          <legend>What will Robo do first?</legend>
          <div className="robo-positions">{Object.entries(commands).map(([id,item])=><button key={id} className="secondary" type="button" disabled={playing || Boolean(state.firstCommand)} aria-pressed={prediction===id} onClick={()=>setPrediction(id)}>{item.label}</button>)}</div>
          {prediction && <p className="robo-prediction-result" role="status">{state.firstCommand ? (state.firstCommand===prediction ? 'Your prediction matched. ' : 'Compare your prediction with the rule. ') + 'First decision: ' + commands[state.firstCommand].label + '.' : 'Prediction set. Choose Step or Play to test it.'}</p>}
        </fieldset>
      </section>
    </div>
    <section className="instrument robo-repair" aria-labelledby="robo-repair-title">
      <div>
        <h2 id="robo-repair-title">Steering rule</h2>
        <p>When only one sensor sees the line, steer toward that side. The opposite wheel runs faster to make the turn.</p>
        <div className="robo-rule-options" role="group" aria-label="Steering rule">
          <button className="secondary" type="button" aria-pressed={!swapped} onClick={()=>changeRule(false)}>Steer toward the line</button>
          <button className="secondary" type="button" aria-pressed={swapped} onClick={()=>changeRule(true)}>Swap left and right</button>
        </div>
        <p className="robo-active-rule"><strong>Active rule:</strong> Left sensor → turn {swapped ? 'right' : 'left'}. Right sensor → turn {swapped ? 'left' : 'right'}. Both → drive forward. Neither → stop.</p>
      </div>
      <div className="robo-challenge">
        <h3>{challenge ? 'Diagnose the fault' : 'Compare against a faulty rule'}</h3>
        <p role="status">{recovered ? 'Robo recovered. The sensor detected the line correctly, and the repaired rule turned the robot toward it.' :
          sawFault ? 'Robo moved away even though a sensor saw the line. Switch to “Steer toward the line,” then replay from the same start.' :
          challenge ? 'Play the run. Compare which sensor sees the line with the direction the controller chooses.' :
          'Load the steering fault to start off-center with the directions swapped. Then use the same start to test your repair.'}</p>
        {sawFault && <div className="robo-diagnosis">
          <p><strong>What caused the wrong turn?</strong></p>
          <div className="robo-positions" role="group" aria-label="Choose the cause of the fault">
            <button className="secondary" type="button" aria-pressed={diagnosis==='sensor'} onClick={()=>setDiagnosis('sensor')}>Light sensor</button>
            <button className="secondary" type="button" aria-pressed={diagnosis==='rule'} onClick={()=>setDiagnosis('rule')}>Controller rule</button>
          </div>
          {diagnosis && <p role="status">{diagnosis==='rule' ? 'Correct. The sensor saw the line on the right, but the swapped rule told Robo to turn left.' : 'Look at the first reading. The right sensor saw the line. Which part chose to turn left?'}</p>}
        </div>}
      </div>
      {faultRun && <RunEvidence fault={faultRun} repair={repairRun} />}
    </section>
  </section>;
}
