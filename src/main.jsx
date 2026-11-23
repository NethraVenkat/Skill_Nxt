import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Activity, PixelPicture } from './activities.jsx';
import { MysteryScene } from './mystery.jsx';
import { Workbench, Challenges, Notebook } from './workshop.jsx';
import { Gallery } from './gallery.jsx';
import { SignalTheater } from './signal-theater.jsx';
import { RoboForge } from './roboforge.jsx';
import { RobotFlow } from './robot-flow.jsx';
import { RobotParts } from './parts.jsx';
import { Overview } from './overview.jsx';
import './style.css';
import './studio.css';
import './curriculum.css';
import './challenge-match.css';
import {MyProgress,EvidenceNotebook} from './my-work.jsx';
import './navigation.css';
import './typography.css';

const artwork = import.meta.glob('../art/*.webp', { eager: true, import: 'default', query: '?inline' });

const groups = [
  ['Learn', [['overview','Overview','⌂'], ['curriculum','Curriculum','▤'], ['how','How Robots Work','⌘']]],
  ['Explore', [['parts','Robot Parts','◇'], ['theater','Signal Theater','▷'], ['gallery','Robot Gallery','▧']]],
  ['Build & Test', [['lab','Lab','⚗'], ['roboforge','RoboForge','◈'], ['challenges','Challenges','☆']]],
  ['My Work', [['progress','My Progress','▥'], ['notebook','Evidence Notebook','▱']]],
];

const chapters = [
  ['mystery','The Mystery Signal','Make a prediction'],
  ['pixels','Zoom Into Pixels','Inspect a digital picture'],
  ['decode','Decode the Picture','Reveal the hidden image'],
  ['sound','Catch the Sound Wave','Compare samples'],
  ['motion','Which Axis Moved?','Test a virtual board'],
  ['setup','Practical Setup','Prepare the physical micro:bit'],
  ['lab','Make a Motion Clue','Capture and compare readings'],
  ['recap','Solve the Case','Revisit your evidence'],
];
const destinations = groups.flatMap(([, links]) => links);
const predictions = ['The same picture I see','A grid of numbers','A description of the picture',"I'm still figuring it out"];
const checks = {
  pixels: ['What does a color pixel store?', ['One measurement of sound', 'Red, green, and blue values'], 1, 'A pixel stores the color of one spot in the picture.'],
  decode: ['What shade does 0 produce?', ['Black', 'White'], 0, 'A brightness of 0 gives black. A brightness of 255 gives white.'],
  sound: ['What changes when you take more samples?', ['The sound becomes louder', 'More points measure the same wave'], 1, 'More samples give you more measurements of the same wave.'],
  motion: ['Why does a still board show a reading?', ['Gravity affects the accelerometer', 'The display is switched on'], 0, 'Gravity affects the readings even while the board is at rest.'],
  setup: ['Which button shows the three readings?', ['Button A', 'Button B'], 0, 'The starter program scrolls X, Y, and Z when you press A.'],
};
const sceneIntros = {
  pixels: 'A digital picture is a grid of tiny squares called pixels. Select a spot in the dog picture to see the numbers that make its color.',
  decode: 'A grayscale picture gives each pixel one brightness number. Turn the numbers in this grid into shades to reveal the picture.',
  sound: 'A microphone detects sound. A computer stores a series of measurements called samples. Compare five and nine samples of the same wave.',
  motion: 'An accelerometer measures acceleration along three directions called axes. Compare a flat micro:bit with a tilted one to see which numbers change.',
  setup: 'Get the micro:bit ready to show its accelerometer readings. When you press A, the program should show X, Y, and Z in that order.',
  lab: 'A baseline is a reading you use for comparison. Save a flat reading first, then tilt the same board and compare its X, Y, and Z values.',
  recap: 'Robo collected three kinds of data. Use an example from this class to explain how a picture, a sound, or a movement can become numbers.',
};

function KnowledgeCheck({ check }) {
  const [answer,setAnswer]=useState(null);
  const [question,options,correct,explanation]=check;
  return <section className="instrument knowledge-check">
    <h3>{question}</h3>
    <div className="controls">{options.map((option,i)=><button key={option} className="secondary" aria-pressed={answer === i} onClick={()=>setAnswer(i)}>{option}</button>)}</div>
    {answer !== null && <p role="status">{answer === correct ? 'Correct. ' + explanation : 'Try again. ' + explanation}</p>}
  </section>;
}

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
}

function useSaved(key, fallback) {
  const [value, setValue] = useState(() => read(key, fallback));
  function update(next) {
    setValue(next);
    return write(key, next);
  }
  return [value, update];
}

function route() {
  let [destination, detail] = location.hash.slice(1).split('/');
  if (destination === 'playground') destination = 'roboforge';
  if (chapters.some(([id]) => id === destination) && destination !== 'lab') return ['curriculum', destination];
  return destinations.some(([id]) => id === destination) ? [destination, detail] : ['overview'];
}

function Art({ name, className = '', alt = '', style }) {
  const source = artwork['../art/' + name + '.webp'];
  return <img className={'art ' + className} src={source} alt={alt} style={style} />;
}

function legacyReadings() {
  const saved = read('robo-motion-records', []);
  if (!Array.isArray(saved)) return [];
  return saved.flatMap((row, index) => {
    if (!Array.isArray(row) || row.length !== 4 || !row[0]?.trim?.() || row.slice(1).some(value => !String(value).trim() || !Number.isFinite(Number(value)))) return [];
    return [{id:'legacy-' + index, source:'Physical', motion:row[0], values:row.slice(1).map(Number)}];
  });
}

function Course({ detail, prediction, setPrediction, completed, complete, Art, readings, workbench }) {
  const index = chapters.findIndex(([id]) => id === detail);
  if (index < 0) return <div className="course-map">
    <p className="kicker">Grade 7 · Module 4 · Class 1</p>
    <h2>How Computers See and Hear</h2>
    <p>Follow three signals from the workshop into Robo’s computer.</p>
    <div className="course-stops">{chapters.map(([id,title,description], i) =>
      <a className="course-stop" key={id} href={'#curriculum/' + id}>
        <span className="stop-number">{completed.includes(id) ? '✓' : String(i + 1).padStart(2, '0')}</span>
        <strong>{title}</strong><small>{description}</small><span aria-hidden="true">↗</span>
      </a>)}</div>
  </div>;
  const [id, title] = chapters[index];
  const sceneNav = <nav className="part-tabs scene-tabs" aria-label="Class scenes">{chapters.map(([slug,label],i)=><a href={'#curriculum/'+slug} key={slug} title={label} aria-label={label} aria-current={slug===id?'page':undefined}>{i+1}</a>)}</nav>;
  const top = <div className="curriculum-top"><a className="back-link" href="#curriculum">← Course map</a>{sceneNav}</div>;
  if (id === 'mystery') return <>
    {top}
    <MysteryScene Art={Art} prediction={prediction} options={predictions} onPredict={setPrediction}
      onComplete={() => complete(id)} nextHref={'#curriculum/' + chapters[index + 1][0]} />
  </>;
  return <div className="curriculum-lesson" data-scene={id}>
    {top}
    <header className="curriculum-heading"><p className="kicker">Scene {index + 1} of {chapters.length}</p><h1>{title}</h1><p>{sceneIntros[id]}</p></header>
    {id === 'lab' ? <>
      <ol className="lesson-lab-steps"><li><strong>Save a baseline.</strong> Set roll and pitch to 0° and label the first capture “Flat.”</li><li><strong>Change one thing.</strong> Tilt left or forward, then label and capture the new position.</li><li><strong>Use the numbers.</strong> Compare the two rows. Which axis changed most? Include its values in your explanation.</li></ol>
      {workbench}
    </> : <Activity key={id} slug={id} prediction={prediction} readings={readings} />}
    {checks[id] && <KnowledgeCheck key={id} check={checks[id]} />}
    {id === 'motion' && <a className="secondary" href="#parts/accelerometer">Explore the accelerometer ↗</a>}
    <div className="lesson-actions">
      {index > 0 && <a className="secondary" href={'#curriculum/' + chapters[index - 1][0]}>← Previous scene</a>}
      <a className="primary" href={index < chapters.length - 1 ? '#curriculum/' + chapters[index + 1][0] : '#progress'} onClick={() => complete(id)}>
        {index < chapters.length - 1 ? 'Complete & continue →' : 'Finish class →'}
      </a>
    </div>
  </div>;
}

function App() {
  const [[page, detail], setRoute] = useState(route);
  const [menu, setMenu] = useState(false);
  const [resume, setResume] = useSaved('robo-studio-resume', 'mystery');
  const [started, setStarted] = useSaved('robo-studio-started', false);
  const [completed, setCompleted] = useSaved('robo-studio-completed', []);
  const [notes, saveNotes] = useSaved('robo-studio-notes', {});
  const [attempts, saveAttempts] = useSaved('robo-studio-challenges', {});
  const [readings, saveReadings] = useSaved('robo-studio-readings', legacyReadings());
  const [paused, setPaused] = useSaved('robo-pause-motion', false);
  const [prediction, setPrediction] = useState(() => {
    try { return localStorage.getItem('robo-prediction') ?? ''; } catch { return ''; }
  });
  useEffect(() => {
    function navigate() {
      const next = route();
      setRoute(next);
      setMenu(false);
      window.scrollTo(0, 0);
      document.getElementById('content')?.focus({preventScroll:true});
    }
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);
  useEffect(() => {
    if (page !== 'curriculum' || !chapters.some(([id]) => id === detail)) return;
    if (!started) setStarted(true);
    if (resume !== detail) setResume(detail);
  }, [page, detail, resume, started]);
  useEffect(() => {
    document.documentElement.toggleAttribute('data-motion-paused', paused);
  }, [paused]);
  function choose(value) {
    setPrediction(value);
    try { localStorage.setItem('robo-prediction', value); } catch { /* Keep the prediction in this session. */ }
  }
  function complete(id) {
    if (!completed.includes(id)) setCompleted([...completed, id]);
  }
  function updateNotes(next) {
    return saveNotes(next.conclusion === notes.conclusion ? next : {...next, conclusionUpdatedAt: Date.now()});
  }
  const title = destinations.find(([id]) => id === page)[1];
  const isScene = page === 'curriculum' && chapters.some(([id]) => id === detail);
  const workbench = <Workbench Art={Art} readings={readings} saveReadings={saveReadings} conclusion={notes.conclusion ?? ''} saveConclusion={value=>updateNotes({...notes,conclusion:value})} />;
  return <div className="studio" data-page={page}>
    <a className="skip" href="#content" onClick={event => { event.preventDefault(); document.getElementById('content').focus(); }}>Skip to content</a>
    <header className="mobile-bar"><a href="#overview">⚙ Robo’s Lab</a><button aria-expanded={menu} aria-controls="studio-nav" onClick={() => setMenu(!menu)}>Menu</button></header>
    <aside className={menu ? 'sidebar is-open' : 'sidebar'} id="studio-nav">
      <a className="studio-brand" href="#overview"><span aria-hidden="true">⚙</span> Robo’s Lab</a>
      <nav aria-label="Workshop">
        {groups.map(([group, links]) => <section key={group}><h2>{group}</h2>{links.map(([id,label,icon]) =>
          <a key={id} href={'#' + id} aria-current={id === page ? 'page' : undefined} onClick={() => setMenu(false)}><span aria-hidden="true">{icon}</span>{label}</a>
        )}</section>)}
      </nav>
    </aside>
    <main id="content" tabIndex={-1} className="studio-main">
      {page !== 'overview' && page !== 'how' && page !== 'gallery' && page !== 'roboforge' && page !== 'challenges' && page !== 'progress' && page !== 'notebook' && !isScene && <h1>{title}</h1>}
      <div className="page-body" key={page}>
        {page === 'overview' && <Overview Art={Art} chapters={chapters} completed={completed} resume={resume}
          started={started || Boolean(prediction) || completed.length > 0 || resume !== 'mystery'} readings={readings} notes={notes} />}
        {page === 'curriculum' && <Course Art={Art} detail={detail} prediction={prediction} setPrediction={choose} completed={completed} complete={complete} readings={readings} workbench={workbench} />}
        {page === 'how' && <RobotFlow />}
        {page === 'parts' && <RobotParts detail={detail} Art={Art} PixelPicture={PixelPicture} />}
        {page === 'theater' && <SignalTheater />}
        {page === 'gallery' && <Gallery Art={Art} detail={detail} saveEvidence={(trial, runs) => updateNotes({
          ...notes, galleryTrials:{...notes.galleryTrials,[trial.id]:{name:trial.name,runs}},
        })} />}
        {page === 'lab' && workbench}
        {page === 'roboforge' && <RoboForge detail={detail} />}
        {page === 'challenges' && <Challenges detail={detail} attempts={attempts} saveAttempts={saveAttempts} saveEvidence={evidence=>updateNotes({...notes,challengeEvidence:{...notes.challengeEvidence,[evidence.mission+'-'+evidence.task]:evidence}})} />}
        {page === 'progress' && <MyProgress chapters={chapters} completed={completed} attempts={attempts} readings={readings} notes={notes} prediction={prediction} saveNotes={updateNotes} />}
        {page === 'notebook' && <EvidenceNotebook detail={detail} readings={readings} prediction={prediction} notes={notes} saveNotes={updateNotes} />}

      </div>
    </main>
  </div>;
}
createRoot(document.getElementById('root')).render(<App />);
