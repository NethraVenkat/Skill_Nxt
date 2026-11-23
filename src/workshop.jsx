import React, { useState } from 'react';
import { Activity } from './activities.jsx';
import { GalleryEvidence } from './gallery.jsx';
import { ChallengeEvidence } from './challenges.jsx';

const axes = ['X','Y','Z'];
const rad = Math.PI / 180;

export function Workbench({ Art, readings, saveReadings, conclusion, saveConclusion }) {
  const [roll, setRoll] = useState(0);
  const [pitch, setPitch] = useState(0);
  const [label, setLabel] = useState('');
  const [status, setStatus] = useState('');
  const [editing,setEditing]=useState(null);
  const values = [Math.sin(roll * rad) * Math.cos(pitch * rad), Math.sin(pitch * rad), -Math.cos(roll * rad) * Math.cos(pitch * rad)].map(value => Math.round(value * 1000));
  function add(source, motion, reading) {
    const record = {id:Date.now() + '-' + Math.random().toString(36).slice(2), source, motion, values:reading};
    const saved = saveReadings([...readings, record]);
    setStatus(saved ? source + ' reading saved.' : 'Reading added for this session.');
  }
  function physical(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const motion=fields.get('movement').trim();
    const values=axes.map(axis=>Number(fields.get(axis)));
    if (!motion || values.some(value=>!Number.isFinite(value))) {setStatus('Enter a movement name and all three readings.');return;}
    if (editing) {
      const saved=saveReadings(readings.map(record=>record.id===editing.id?{...record,motion,values}:record));
      setStatus(saved?'Physical reading updated.':'Reading updated for this session.');
      setEditing(null);
    } else add('Physical', motion, values);
    form.reset();
  }
  return <>
    <div className="two-col lab-motion">
      <section className="instrument tilt-stage">
        <h2>Motion Detective</h2>
        <div className="tilt-visual"><Art name="lab" alt="Virtual micro:bit" className="tilt-board" style={{transform:'rotate(' + roll * .28 + 'deg) rotateX(' + pitch * .65 + 'deg)'}} /></div>
      </section>
      <section className="instrument lab-live">
        <h2>Live readings</h2>
        <p>Simulated gravity in milli-g (mg)</p>
        <dl className="axis-readings">{axes.map((axis,i) => <div key={axis}><dt>{axis}</dt><dd><meter min="0" max="1000" value={Math.abs(values[i])} aria-label={axis + ' magnitude'} /><output>{values[i]}</output></dd></div>)}</dl>
        <div className="tilt-controls">
          <label>Roll <input type="range" min="-85" max="85" value={roll} onChange={e => setRoll(+e.target.value)} /><output>{roll}°</output></label>
          <label>Pitch <input type="range" min="-85" max="85" value={pitch} onChange={e => setPitch(+e.target.value)} /><output>{pitch}°</output></label>
        </div>
        <div className="controls"><button className="secondary" onClick={()=>{setRoll(0);setPitch(0);}}>Reset tilt</button></div>
        <label className="field">Movement label <input value={label} onChange={event => setLabel(event.target.value)} placeholder="e.g. Flat or tilted" /></label>
        <button className="primary" onClick={() => add('Simulated', label.trim() || (roll || pitch ? 'Tilted' : 'Flat'), values)}>Capture reading</button>
      </section>
    </div>
    <details className="instrument lab-setup"><summary>Physical micro:bit setup</summary><Activity slug="setup" /></details>
    <section className="instrument readings-panel">
      <h2>Accelerometer readings</h2>
      <ReadingTable readings={readings} edit={setEditing} />
      <form className="physical-form" key={editing?.id ?? 'new'} onSubmit={physical}>
        <label className="field">Movement <input name="movement" defaultValue={editing?.motion ?? ''} placeholder="e.g. Gentle shake" required /></label>
        {axes.map((axis,i) => <label className="field" key={axis}>{axis} (mg)<input name={axis} defaultValue={editing?.values[i] ?? ''} type="number" required /></label>)}
        <button type="submit" className="primary">{editing?'Update physical reading':'Save physical reading'}</button>
        {editing && <button type="button" className="secondary" onClick={()=>setEditing(null)}>Cancel edit</button>}
      </form>
      <p role="status">{status}</p>
      <p>Partner challenge. Ask a partner to guess a movement from its X, Y and Z values, then explain which measurement supports their guess.</p>
      <label className="field">Lab conclusion<textarea rows="3" value={conclusion} onChange={event=>saveConclusion(event.target.value)} /></label>
      <a className="secondary" href="#notebook/motion">Open saved evidence →</a>
    </section>
  </>;
}

function ReadingTable({ readings, edit }) {
  if (!readings.length) return <p>No readings saved yet.</p>;
  return <div className="table-scroll"><table className="data-table"><thead><tr><th>Movement</th><th>Source</th>{axes.map(axis => <th key={axis}>{axis} (mg)</th>)}{edit && <th scope="col">Edit</th>}</tr></thead>
    <tbody>{readings.map(record => <tr key={record.id}><th scope="row">{record.motion}</th><td>{record.source}</td>{record.values.map((value,i) => <td key={i}>{value}</td>)}{edit && <td>{record.source === 'Physical' && <button className="secondary" type="button" onClick={()=>edit(record)} aria-label={'Edit '+record.motion}>Edit</button>}</td>}</tr>)}</tbody>
  </table></div>;
}

const playgrounds = [['picture','Picture','pixels'],['sound','Sound','sound'],['motion','Motion','motion']];
export function Playground({ detail, Art }) {
  const selected = playgrounds.find(([id]) => id === detail) ?? playgrounds[1];
  const [versions,setVersions]=useState({});
  return <div className="two-col playground-layout"><Art name="playground" />
    <div><nav className="part-tabs" aria-label="Playground activities">{playgrounds.map(([id,label]) =>
      <a key={id} aria-current={selected[0] === id ? 'page' : undefined} href={'#playground/' + id}>{label}</a>)}</nav>
      {playgrounds.map(([id,,slug])=><div key={id} hidden={id !== selected[0]}><Activity key={versions[id] ?? 0} slug={slug} /></div>)}
      <div className="controls"><button className="secondary" onClick={()=>setVersions({...versions,[selected[0]]:(versions[selected[0]]??0)+1})}>Reset {selected[1].toLowerCase()} experiment</button></div>
    </div>
  </div>;
}

export { Challenges } from './challenges.jsx';

const evidenceTabs=[['prediction','Prediction'],['motion','Motion readings'],['conclusion','Lab conclusion'],['gallery','Robot trials'],['challenges','Challenge missions']];
export function Notebook({ detail, Art, readings, prediction, notes, saveNotes }) {
  const record = evidenceTabs.some(([id])=>id===detail)?detail:'motion';
  const [filter,setFilter]=useState('All');
  const filtered=filter==='All'?readings:readings.filter(item=>item.source===filter);
  const galleryTrials=Object.values(notes.galleryTrials ?? {});
  return <div className="two-col notebook-layout"><Art name="notebook" />
    <section className="instrument">
      <nav className="part-tabs" aria-label="Evidence records">{evidenceTabs.map(([id,title])=><a key={id} href={'#notebook/'+id} aria-current={id===record?'page':undefined}>{title}</a>)}</nav>
      <h2>{evidenceTabs.find(([id])=>id===record)[1]}</h2>
      {record === 'motion' && <><div className="controls" role="group" aria-label="Reading source">{['All','Simulated','Physical'].map(source=><button key={source} className="secondary" aria-pressed={filter===source} onClick={()=>setFilter(source)}>{source}</button>)}</div><ReadingTable readings={filtered} />{filter==='All' && readings.some(item=>item.source==='Physical') && readings.some(item=>item.source==='Simulated') && <p>Compare readings for similar movements. Differences can come from the board angle or movement during the measurement.</p>}</>}
      {record === 'prediction' && <p>{prediction || 'No prediction saved yet.'}</p>}
      {record === 'challenges' && (Object.values(notes.challengeEvidence ?? {}).length ? <div className="notebook-trials">{Object.values(notes.challengeEvidence).map(item=><ChallengeEvidence key={item.mission+'-'+item.task} item={item}/>)}</div> : <p>Complete a challenge test and save your explanation to collect evidence here.</p>)}
      {record === 'gallery' && (galleryTrials.length ? <div className="notebook-trials">
        {galleryTrials.map(trial=><section key={trial.name}><h3>{trial.name}</h3><GalleryEvidence runs={trial.runs} /></section>)}
      </div> : <p>Compare two runs in Robot Gallery to save your first result.</p>)}
      <label className="field">{record==='conclusion'?'Lab conclusion':'My explanation'}<textarea rows="4" value={notes[record] ?? ''} onChange={event => saveNotes({...notes,[record]:event.target.value})} /></label>
      <a className="primary" href={record === 'prediction' ? '#curriculum/mystery' : record === 'gallery' ? '#gallery' : record === 'challenges' ? '#challenges' : '#lab'}>Open experiment →</a>
    </section>
  </div>;
}
