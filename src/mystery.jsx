import React, { useState } from 'react';
import { PixelPicture } from './activities.jsx';
import { bumpTime, duration, trace } from './signals.js';
import './mystery.css';

const clues = [
  { id: 'picture', title: 'Picture', sensor: 'Camera', description: 'You see a dog in this sample picture. A camera captures the picture. What does the computer receive from it?' },
  { id: 'sound', title: 'Sound', sensor: 'Microphone', description: 'The microphone measures sound. The tight wiggles around 4 seconds mark the bump.' },
  { id: 'motion', title: 'Motion', sensor: 'Accelerometer', description: 'The accelerometer measures acceleration. The peak at 4 seconds marks Robo’s jolt.' },
];
const traces = { sound: trace(true), motion: trace(false) };
const bumpX = 480 * bumpTime / duration;

export function MysteryScene({ Art, prediction, options, onPredict, onComplete, nextHref }) {
  const [activeClue, setActiveClue] = useState('picture');
  const clue = clues.find(item => item.id === activeClue);

  return <div className="mystery-scene">
    <div className="mystery-workbench">
      <section className="mystery-brief" aria-labelledby="mystery-title">
        <div className="mystery-brief-copy">
          <p className="kicker">Scene 1 of 8 · How computers see and hear</p>
          <h1 id="mystery-title">The Mystery <em>Signal</em></h1>
          <p>Robo rolled over a cable. The camera captures pictures, the microphone detects sound, and the accelerometer measures acceleration, such as a sudden jolt.</p>
          <p className="mystery-mission"><strong>Your task:</strong> Open all three clues. Find the cable bump in the sound and motion graphs, then predict what the computer receives from a picture.</p>
        </div>
        <figure className="mystery-incident">
          <Art name="theater" alt="Robo’s tracks crossing a cable on the workshop floor" />
          <figcaption>Robo crosses the cable</figcaption>
        </figure>
      </section>
      <section className="mystery-card mystery-clues" aria-labelledby="mystery-clues-heading">
        <h3 id="mystery-clues-heading">1. Inspect the clues</h3>
        <div className="mystery-clue-controls" role="group" aria-label="Choose an evidence clue">
          {clues.map(({ id, title }) => <button key={id} type="button" className="secondary" data-clue={id} aria-pressed={id === activeClue} onClick={() => setActiveClue(id)}>{title}</button>)}
        </div>
        <div className="mystery-viewer" data-clue={activeClue} key={activeClue}>
          {activeClue === 'picture' ? <PixelPicture /> :
            <svg viewBox="0 0 480 44" preserveAspectRatio="none" role="img" aria-label={clue.title + ' trace with a change at four seconds'}>
              <line className="mystery-baseline" x1="0" y1="20" x2="480" y2="20" />
              <polyline points={traces[activeClue]} />
              <line className="mystery-bump-line" x1={bumpX} x2={bumpX} y1="0" y2="44" />
            </svg>}
        </div>
        {activeClue !== 'picture' && <div className="mystery-time-key" aria-hidden="true"><span>0 s</span><span>4 s · cable bump</span><span>8 s</span></div>}
        <p className="mystery-clue-description" aria-live="polite"><strong>{clue.sensor}</strong> {clue.description}</p>
      </section>
    </div>
    <section className="mystery-card mystery-predict" aria-labelledby="mystery-prediction-heading">
      <div className="mystery-predict-intro">
        <h3 id="mystery-prediction-heading">2. Make a prediction</h3>
        <p>Pick your best guess. You’ll revisit it in <strong>Solve the Case</strong> after testing how pictures become data.</p>
      </div>
      <fieldset>
        <legend>What does a computer receive from a picture?</legend>
        {options.map(value => <label className="mystery-option" key={value}>
          <input type="radio" name="prediction" checked={prediction === value} onChange={() => onPredict(value)} />{value}
        </label>)}
      </fieldset>
      <div className="mystery-next">
        <p className="mystery-feedback" role="status">{prediction ? 'Prediction recorded.' : ''}</p>
        <a className="primary" href={nextHref} onClick={onComplete}>Continue to Zoom Into Pixels <span aria-hidden="true">→</span></a>
      </div>
    </section>
  </div>;
}
