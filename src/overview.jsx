import React, { useEffect, useState } from 'react';
import { bumpTime, duration, signal, trace } from './signals.js';
import { PictureFrame } from './signal-theater.jsx';
import './overview.css';

const channels = [
  { id: 'picture', title: 'Picture', link: '#playground/picture', action: 'Inspect pixels' },
  { id: 'sound', title: 'Sound', link: '#playground/sound', action: 'Explore sampling' },
  { id: 'motion', title: 'Motion', link: '#parts/accelerometer', action: 'Inspect the sensor' },
];
const traces = { sound: trace(true), motion: trace(false) };

function SignalPreview() {
  const [time, setTime] = useState(0);
  const [playback, setPlayback] = useState(null);
  useEffect(() => {
    if (!playback) return;
    let frame;
    function tick(now) {
      const next = Math.min(duration, playback.offset + Math.max(0, now - playback.startedAt) / 1000);
      setTime(next);
      if (next < duration) frame = requestAnimationFrame(tick);
      else setPlayback(null);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playback]);

  function seek(nextTime) {
    setPlayback(null);
    setTime(nextTime);
  }
  function togglePlayback() {
    if (playback) {
      setPlayback(null);
      return;
    }
    const offset = time >= duration ? 0 : time;
    setTime(offset);
    setPlayback({ offset, startedAt: performance.now() });
  }

  const position = time / duration;
  const atBump = Math.abs(time - bumpTime) < .45;
  const descriptions = {
    picture: atBump ? 'Robo lifts as it crosses the cable.' : 'Robo rolls across the workshop.',
    sound: atBump ? 'A short bump breaks through.' : 'Low workshop noise.',
    motion: atBump ? 'Acceleration spikes.' : 'Acceleration is near baseline.',
  };
  return <section className="ov-signals" aria-labelledby="overview-signals">
    <div className="ov-section-head">
      <div><h2 id="overview-signals">One incident, three signals</h2><p>Play the preview or drag the timeline to compare what each sensor picked up.</p></div>
      <button className="secondary" onClick={() => seek(bumpTime)}>Jump to the bump <span aria-hidden="true">↘</span></button>
    </div>
    <div className="ov-timeline">
      <button type="button" className="secondary ov-play" onClick={togglePlayback}>
        <span aria-hidden="true">{playback ? 'Ⅱ' : '▶'}</span>
        {playback ? 'Pause' : time >= duration ? 'Replay preview' : 'Play preview'}
      </button>
      <div className="ov-timeline-track" style={{'--playhead': position * 100 + '%', '--bump': bumpTime / duration * 100 + '%'}}>
        <div className="ov-timeline-rail" aria-hidden="true"><span className="ov-timeline-fill" /><span className="ov-bump-marker" /></div>
        <input type="range" aria-label="Incident timeline" aria-valuetext={time.toFixed(1) + ' of ' + duration + ' seconds' + (atBump ? ', cable bump' : '')} min="0" max={duration} step=".1" value={time} onChange={event => seek(+event.target.value)} />
      </div>
      <span className="ov-time" aria-hidden="true">{time.toFixed(1)} / {duration} s</span>
    </div>
    <div className="ov-channel-grid">
      {channels.map(({ id, title, link, action }) => <article key={id} className="ov-channel" data-signal={id} data-at-bump={atBump}>
        <h3><span aria-hidden="true" />{title}</h3>
        <div className="ov-scope">
          {id === 'picture'
            ? <><PictureFrame time={time} /><i style={{left: position * 100 + '%'}} aria-hidden="true" /></>
            : <svg viewBox="0 0 480 44" preserveAspectRatio="none" role="img" aria-label={title + ' trace with a pulse at four seconds'}>
                <line className="ov-baseline" x1="0" x2="480" y1="20" y2="20" /><polyline points={traces[id]} />
                <line className="ov-playhead" x1={position * 480} x2={position * 480} y1="0" y2="44" />
                <circle cx={position * 480} cy={20 - 17 * signal(time, id === 'sound')} r="3" />
              </svg>}
        </div>
        <p>{descriptions[id]}</p>
        <a href={link}>{action} <span aria-hidden="true">↗</span></a>
      </article>)}
    </div>
  </section>;
}

export function Overview({ Art, chapters, completed, resume, started, readings, notes }) {
  const done = chapters.every(([id]) => completed.includes(id));
  const next = chapters.find(([id]) => !completed.includes(id));
  const current = chapters.find(([id]) => id === resume && !completed.includes(id)) ?? next;
  const completedCount = chapters.filter(([id]) => completed.includes(id)).length;
  const latest = readings.at(-1);
  const conclusion = (notes.conclusion ?? '').trim();
  const readingTime = Number(latest?.id.split('-')[0]) || 0;
  const showConclusion = conclusion && (!latest || notes.conclusionUpdatedAt > readingTime);
  return <div className="workshop-overview">
    <section className="ov-hero" aria-labelledby="overview-title">
      <div className="ov-hero-copy">
        <p className="kicker">Grade 7 · Module 4 · Class 1</p>
        <h1 id="overview-title">The Signal <em>Inside</em></h1>
        <p>Robo felt a jolt. Can you work out what happened from a picture, a sound, and a motion reading?</p>
        <div className="ov-actions">
          <a className="primary" href={done ? '#progress' : '#curriculum/' + current[0]}>{done ? 'Review class' : started ? 'Resume lesson' : 'Start investigation'} <span aria-hidden="true">→</span></a>
          <a className="secondary" href="#theater"><span aria-hidden="true">▷</span> Replay the incident</a>
        </div>
      </div>
      <div className="ov-hero-art"><Art name="overview" alt="Robo under a warm light at the workshop bench" /></div>
    </section>
    <SignalPreview />
    <div className="ov-work-grid">
      <section className="ov-work-card">
        <h2>Continue your work</h2>
        <p className="ov-work-title">{done ? 'Class complete' : next[1]}</p>
        <div className="ov-progress"><progress max={chapters.length} value={completedCount} aria-label="Scenes complete" /><span>{completedCount} of {chapters.length} scenes complete</span></div>
        <a href={done ? '#progress' : '#curriculum/' + next[0]}>{done ? 'View my progress' : 'Open next scene'} <span aria-hidden="true">↗</span></a>
      </section>
      <section className="ov-work-card">
        <h2>Latest evidence</h2>
        {showConclusion ? <p className="ov-conclusion">{conclusion}</p> : latest ? <>
          <p className="ov-work-title">{latest.motion} <span className="ov-source">{latest.source}</span></p>
          <dl className="ov-reading">{['X', 'Y', 'Z'].map((axis, i) => <div key={axis}><dt>{axis}</dt><dd>{latest.values[i]} <small>mg</small></dd></div>)}</dl>
        </> : <p className="ov-empty">Capture a reading in Motion Detective to see it here.</p>}
        <a href={showConclusion ? '#notebook/conclusion' : latest ? '#notebook/motion' : '#lab'}>{latest || showConclusion ? 'Open evidence notebook' : 'Open Motion Detective Lab'} <span aria-hidden="true">↗</span></a>
      </section>
    </div>
  </div>;
}
