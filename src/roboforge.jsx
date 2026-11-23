import React, {useEffect, useRef, useState} from 'react';
import {Activity} from './activities.jsx';
import {WIDTH, HEIGHT, RADIUS, START, GOAL, DEFAULT_OBSTACLES, key, same, shortestPath, canMove, toCode, parseCode, sensors, efficiency, validateSaved} from './forge-engine.js';
import './roboforge.css';

const tabs = ['Simulation', 'Code', 'Sensors', 'Data'];
const storageKey = 'robo-forge-plan-v1';
const experiments = {picture: 'pixels', sound: 'sound', motion: 'motion'};
export function RoboForge({detail}) {
  const [tab, setTab] = useState('Simulation');
  const [obstacles, setObstacles] = useState(DEFAULT_OBSTACLES);
  const [path, setPath] = useState(() => shortestPath(START, GOAL, DEFAULT_OBSTACLES));
  const [code, setCode] = useState(() => toCode(shortestPath(START, GOAL, DEFAULT_OBSTACLES)));
  const [trace, setTrace] = useState([START]);
  const [running, setRunning] = useState(false);
  const [tool, setTool] = useState('Toggle obstacle');
  const [message, setMessage] = useState('Route ready. Run the mission or edit the map.');
  const [speed, setSpeed] = useState(250);
  const tabRefs = useRef([]);
  const position = trace.at(-1), moves = trace.length-1;
  const optimal = shortestPath(START, GOAL, obstacles);
  const complete = same(position, GOAL);
  const readings = sensors(position, obstacles);
  const score = efficiency(optimal ? optimal.length-1 : 0, moves, complete);
  const plannedScore = path && optimal ? 100*(optimal.length-1)/(path.length-1) : null;
  const dirty = code !== toCode(path);
  useEffect(() => { if (experiments[detail]) setTab('Sensors'); }, [detail]);

  function advance() {
    const next = path?.[trace.length];
    if (!next || !canMove(position, next, obstacles)) {
      setRunning(false);
      setMessage(complete ? 'Goal reached. Review your run in Data.' : 'No safe next move. Generate or apply a valid plan.');
      return;
    }
    setTrace([...trace, next]);
    if (same(next, GOAL)) { setRunning(false); setMessage('Goal reached. Mission complete.'); }
  }
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(advance, speed);
    return () => clearTimeout(timer);
  }, [running, trace, path, obstacles, speed]);
  function reset() { setRunning(false); setTrace([START]); setMessage('Run reset. Map and applied plan retained.'); }
  function planMap(next) {
    const route = shortestPath(START, GOAL, next);
    setRunning(false); setObstacles(next); setPath(route); setCode(toCode(route)); setTrace([START]);
    setMessage(route ? 'Shortest safe route generated. Run ready.' : 'No route to the goal. Remove an obstacle to open a passage.');
  }
  function edit(point) {
    if (tool === 'Inspect') { setMessage(`Cell (${point.join(', ')}): ${obstacles.includes(key(point)) ? 'obstacle' : 'clear'}.`); return; }
    if (same(point, START) || same(point, GOAL)) { setMessage('Start and goal cells stay clear.'); return; }
    planMap(obstacles.includes(key(point)) ? obstacles.filter(p => p !== key(point)) : [...obstacles, key(point)]);
  }
  function apply() {
    try { const next = parseCode(code, obstacles); setPath(next); setCode(toCode(next)); setTrace([START]); setRunning(false); setMessage('Code validated and applied. Run ready.'); }
    catch (error) { setMessage(error.message); }
  }
  function save() {
    try {
      parseCode(code, obstacles);
      localStorage.setItem(storageKey, JSON.stringify({version:1, obstacles, code, savedAt:new Date().toISOString()}));
      setMessage('Plan saved on this device, including the map and code.');
    } catch (error) { setMessage('Could not save: ' + error.message); }
  }
  function load() {
    try {
      const saved = localStorage.getItem(storageKey);
      if (!saved) { setMessage('No saved plan on this device yet.'); return; }
      const next = validateSaved(JSON.parse(saved));
      setRunning(false); setObstacles(next.obstacles); setCode(toCode(next.path)); setPath(next.path); setTrace([START]); setMessage('Saved plan loaded. Run ready.');
    } catch (error) { setMessage('Could not load: ' + error.message); }
  }
  const missionControls = <div className="forge-toolbar" aria-label="Mission controls">
      <button className="primary" disabled={!path || complete || dirty} onClick={()=>{setRunning(!running); setMessage(running ? 'Run paused.' : 'Mission running.');}}>{running ? 'Pause' : 'Run'}</button>
      <button className="secondary" disabled={running || !path || complete || dirty} onClick={advance}>Step</button>
      <button className="secondary" onClick={reset}>Reset</button>
      <button className="secondary" onClick={save}>Save Plan</button>
      <button className="secondary" onClick={load}>Load Plan</button>
      <label>Step interval <select value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value={500}>Slow · 500 ms</option><option value={250}>Normal · 250 ms</option><option value={80}>Fast · 80 ms</option></select></label>
    </div>;
  return <section className="forge">
    <header className="forge-heading"><div><p className="kicker">Build · Navigate · Measure</p><h1>RoboForge</h1><p>Give Robo a safe route. Test every move. Learn from the journey.</p></div><span className="forge-badge">Virtual robotics workspace</span></header>
    <p className="forge-status" role="status">{message}{dirty && ' Unapplied code changes: apply your code to run.'}</p>
    <div className="forge-metrics">
      {[[complete ? 'Mission complete' : running ? 'Running' : 'Ready / paused', 'Mission status'], [moves + ' m', 'Distance travelled'], [optimal ? (optimal.length-1) + ' m' : 'No route', 'Shortest safe distance'], [score === null ? 'Awaiting goal' : score.toFixed(1)+'%', 'Run path efficiency']].map(([value,label])=><div key={label}><span>{label}</span><strong>{value}</strong></div>)}
    </div>
    <div className="forge-tabs" role="tablist" aria-label="RoboForge workspace">{tabs.map((name,i)=><button key={name} ref={el=>tabRefs.current[i]=el} id={'forge-tab-'+name} role="tab" aria-selected={tab===name} aria-controls={'forge-panel-'+name} tabIndex={tab===name ? 0 : -1} onClick={()=>setTab(name)} onKeyDown={e=>{
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault(); const index = e.key==='Home' ? 0 : e.key==='End' ? 3 : (i+(e.key==='ArrowRight'?1:3))%4;
      setTab(tabs[index]); tabRefs.current[index].focus();
    }}>{name}</button>)}</div>
    {tab !== 'Simulation' && missionControls}
    {tabs.map(name=><div key={name} id={'forge-panel-'+name} role="tabpanel" aria-labelledby={'forge-tab-'+name} hidden={tab!==name}>
      {name==='Simulation' && <div className="forge-layout">
        <section className="instrument forge-arena-panel"><div className="forge-panel-heading"><h2>Navigation arena</h2><span>18 × 12 m · 1 m cells</span></div>
          <div className="forge-arena" aria-label="Navigation map, coordinates start at top left">{Array.from({length:WIDTH*HEIGHT}, (_,i)=>{
            const p=[i%WIDTH,Math.floor(i/WIDTH)], id=key(p), blocked=obstacles.includes(id), robot=same(p,position), goal=same(p,GOAL), start=same(p,START), visited=trace.some(v=>same(v,p)), planned=path?.some(v=>same(v,p));
            return <button key={id} className="forge-cell" data-blocked={blocked} data-path={planned} data-visited={visited} aria-label={`Cell ${id}${blocked?', obstacle':''}${robot?', Robo':''}${goal?', goal':''}${start?', start':''}`} onClick={()=>edit(p)}><span aria-hidden="true">{robot ? <b className="forge-robot">●</b> : goal ? <b className="forge-goal">◎</b> : start ? 'S' : blocked ? '▧' : planned ? '·' : ''}</span></button>;
          })}</div>
          {missionControls}
          <p className="forge-legend">● Robo · ◎ Goal · S Start · ▧ Obstacle · Cyan route · Amber travelled</p>
        </section>
        <aside className="instrument forge-mission"><p className="kicker">Mission 01</p><h2>Find a way through</h2><p>Navigate from (1, 9) to (16, 2). Robo moves north, east, south or west, one metre per step.</p>
          <fieldset><legend>Map tool</legend>{['Inspect','Toggle obstacle'].map(t=><button key={t} className="secondary" aria-pressed={tool===t} onClick={()=>setTool(t)}>{t}</button>)}</fieldset>
          <p>Choose Toggle obstacle, then select a cell. Map edits restart the run and generate a new shortest route.</p>
          <button className="secondary" onClick={()=>planMap(obstacles)}>Generate shortest route</button>
          <button className="secondary" onClick={()=>planMap(DEFAULT_OBSTACLES)}>Restore default map</button>
          <dl><dt>Robot radius</dt><dd>{RADIUS} m</dd><dt>Applied plan</dt><dd>{path ? `${path.length-1} moves · ${plannedScore.toFixed(1)}% efficient` : 'No safe route'}</dd><dt>Position</dt><dd>({position.join(', ')})</dd></dl>
          <p>Each move is checked before execution. The full robot body stays clear of walls and obstacles.</p>
        </aside>
      </div>}
      {name==='Code' && <section className="instrument forge-code"><div><h2>Route program</h2><p>Use N, E, S or W, optionally followed by a repeat count (1–99). Comments begin with #. The program must reach (16, 2). Apply validates the whole route before moving Robo.</p><p>Example: <code>E 3</code> moves three metres east. Changing code pauses the run; apply it to restart.</p><button className="primary" onClick={apply}>Apply Code</button> <button className="secondary" onClick={()=>planMap(obstacles)}>Generate shortest route</button></div><label>Editable route code<textarea spellCheck="false" rows="18" value={code} onChange={e=>{setRunning(false);setCode(e.target.value);}} /></label></section>}
      {name==='Sensors' && <section className="instrument"><h2>Live distance sensors</h2><p>Simulated cardinal range sensors measure from Robo’s body edge to the first obstacle or arena boundary. One grid cell equals one metre.</p><div className="forge-metrics">{readings.map(r=><div key={r.direction}><span>{({N:'North',E:'East',S:'South',W:'West'})[r.direction]}</span><strong>{r.distance.toFixed(2)} m</strong><meter min="0" max="18" value={r.distance} aria-label={r.direction+' clearance in metres'} /></div>)}</div><h3>Signal experiments</h3><nav className="part-tabs" aria-label="Signal experiments">{Object.keys(experiments).map(id=><a key={id} href={'#roboforge/'+id}>{id[0].toUpperCase()+id.slice(1)}</a>)}</nav>{experiments[detail] && <Activity key={detail} slug={experiments[detail]} />}</section>}
      {name==='Data' && <section className="instrument"><h2>Run evidence</h2><p>Efficiency = shortest safe route distance ÷ actual completed distance × 100. It is reported only after reaching the goal. Both distances use this map and the same four-direction movement rules. Waiting time and playback speed do not change distance.</p><div className="table-scroll"><table className="data-table"><caption>Executed moves in this run · {moves} m total</caption><thead><tr><th>Step</th><th>X (m)</th><th>Y (m)</th><th>Distance (m)</th><th>Nearest cardinal clearance (m)</th></tr></thead><tbody>{trace.map((p,i)=><tr key={i}><td>{i}</td><td>{p[0]}</td><td>{p[1]}</td><td>{i}</td><td>{Math.min(...sensors(p,obstacles).map(r=>r.distance)).toFixed(2)}</td></tr>)}</tbody></table></div></section>}
    </div>)}
  </section>;
}
