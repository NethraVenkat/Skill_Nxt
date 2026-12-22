import React, { useEffect, useState } from 'react';
import { bumpTime, duration, signal, trace } from './signals.js';
import { PictureFrame } from './signal-theater.jsx';

const channels = [
  { id: 'picture', title: 'Picture', link: '#playground/picture', action: 'Inspect pixels' },
  { id: 'sound', title: 'Sound', link: '#playground/sound', action: 'Explore sampling' },
  { id: 'motion', title: 'Motion', link: '#parts/accelerometer', action: 'Inspect the sensor' },
];
const traces = { sound: trace(true), motion: trace(false) };

function Icon({ name, ...props }) {
  const paths = {
    pulse: <path d="M2 12h4l3-8 5 16 3-8h5" />,
    picture: <><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="8" cy="9" r="1" /><path d="m4 17 5-5 4 4 3-6 5 7" /></>,
    sound: <><path d="M4 10v4m4-8v12m4-15v18m4-15v12m4-8v4" /></>,
    motion: <><path d="m12 2 8 5v10l-8 5-8-5V7Z M12 2v20M4 7l8 5 8-5M4 17l8-5 8 5" /></>,
    rocket: <><path d="M9 15 4 20m6-14 8-3 3 3-3 8-6 4-6-6 4-6Z M6 12H3l2-5 5-1m2 12v3l5-2 1-5" /><circle cx="16" cy="8" r="2" /></>,
    shield: <><path d="m12 2 8 4v7c0 5-8 9-8 9s-8-4-8-9V6Z" /><path d="m8 12 3 3 5-6" /></>,
    bulb: <><path d="M8 16c0-3-3-4-3-7a7 7 0 0 1 14 0c0 3-3 4-3 7ZM9 19h6m-5 3h4M12 1v2M2 4l2 2m16 0 2-2" /></>,
    book: <><path d="M12 5v16M3 3c4-1 7 0 9 2 2-2 5-3 9-2v16c-4-1-7 0-9 2-2-2-5-3-9-2Z" /></>,
    search: <><circle cx="10" cy="10" r="6" /><path d="m15 15 6 6" /></>,
    brain: <><path d="M12 4c-3-4-8-1-7 3-4 1-4 7-1 8-1 4 4 7 8 4 4 3 9 0 8-4 3-1 3-7-1-8 1-4-4-7-7-3Z M12 4v15M8 6v4l-3 2m14 0-3-2V6M7 16l2-3m8 3-2-3" /></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name] ?? paths.motion}</svg>;
}

function Sprite({ kind, className = '' }) {
  return <span className={'ov-sprite ov-sprite-' + kind + ' ' + className} aria-hidden="true" />;
}

function SignalPreview() {
  const [active, setActive] = useState('picture');
  const [time, setTime] = useState(bumpTime);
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
    <div className="ov-monitor-bar"><span><Icon name="pulse" /> Signal Monitor</span><div><span className="ov-live"><i /> Live</span><a href="#theater" aria-label="Open Signal Theater">⛶</a></div></div>
    <div className="ov-section-head">
      <h2 id="overview-signals">Three clues. One story.</h2>
      <button className="ov-jump" onClick={() => seek(bumpTime)}>Find the Jolt <Icon name="search" /></button>
    </div>
    <div className="ov-signal-tabs" role="group" aria-label="Signal to inspect">{channels.map(({id,title}) => <button key={id} aria-pressed={active === id} onClick={() => setActive(id)}>{title}</button>)}</div>
    <div className="ov-timeline">
      <button type="button" className="secondary ov-play" onClick={togglePlayback}>
        <span aria-hidden="true">{playback ? 'Ⅱ' : '▶'}</span>
        {playback ? 'Pause Preview' : time >= duration ? 'Replay Preview' : 'Play Preview'} <span aria-hidden="true">▶</span>
      </button>
      <div className="ov-timeline-track" style={{'--playhead': position * 100 + '%', '--bump': bumpTime / duration * 100 + '%'}}>
        <div className="ov-timeline-rail" aria-hidden="true"><span className="ov-timeline-fill" /><span className="ov-bump-marker" /></div>
        <input type="range" aria-label="Incident timeline" aria-valuetext={time.toFixed(1) + ' of ' + duration + ' seconds' + (atBump ? ', cable bump' : '')} min="0" max={duration} step=".1" value={time} onChange={event => seek(+event.target.value)} />
      </div>
      <span className="ov-time" aria-hidden="true">{time.toFixed(1)} / {duration} s</span>
    </div>
    <div className="ov-channel-grid">
      {channels.map(({ id, title, link, action }, index) => <article key={id} className="ov-channel" data-signal={id} data-active={active === id} data-at-bump={atBump}>
        <h3><Icon name={id} />{title}</h3>
        <span className="ov-channel-code" aria-hidden="true">CH / 0{index + 1}</span>
        <div className="ov-scope" data-time={atBump ? 'bump' : 'rolling'}>
          {id === 'sound' && <button className="ov-wave-play" onClick={togglePlayback} aria-label={playback ? 'Pause signal preview' : 'Play signal preview'}><span aria-hidden="true">{playback ? 'Ⅱ' : '▶'}</span></button>}
          {id === 'picture'
            ? <><PictureFrame time={time} /><a className="ov-picture-inspect" href={link} aria-label="Inspect picture pixels"><Icon name="search" /></a></>
            : <svg viewBox="0 0 480 44" preserveAspectRatio="none" role="img" aria-label={title + ' trace with a pulse at four seconds'}>
                <line className="ov-baseline" x1="0" x2="480" y1="20" y2="20" /><polyline points={traces[id]} />
                <line className="ov-playhead" x1={position * 480} x2={position * 480} y1="0" y2="44" />
                <circle cx={position * 480} cy={20 - 17 * signal(time, id === 'sound')} r="3" />
              </svg>}
        </div>
        <p>{descriptions[id]}</p>
        {id !== 'picture' && <a href={link}>{action} <span aria-hidden="true">↗</span></a>}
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
  const progress = chapters.length ? Math.round(completedCount / chapters.length * 100) : 0;
  const sceneLink = done ? '#progress' : '#curriculum/' + current?.[0];
  return <div className="workshop-overview">
    <div className="ov-investigation">
    <section className="ov-hero" aria-labelledby="overview-title">
      <div className="ov-system-pill"><i /> Live System</div>
      <div className="ov-hero-copy">
        <h1 id="overview-title">The <em>Signal</em><br />Inside</h1>
        <p>Robo felt a jolt. Follow the picture, sound, and motion to find out why.</p>
        <div className="ov-actions">
          <a className="primary" href={sceneLink}><span aria-hidden="true">▶</span>{done ? 'Review Class' : started ? 'Resume Investigation' : 'Start Investigation'} <span aria-hidden="true">→</span></a>
          <a className="secondary" href="#curriculum"><Icon name="book" /> Learn More</a>
        </div>
      </div>
      <div className="ov-hero-footer"><div className="ov-robo-avatars"><Sprite kind="reader" /><Sprite kind="thinker" /><Sprite kind="happy" /></div><span>Grade 7 <b>·</b> Your robotics journey starts here</span></div>
    </section>
    <SignalPreview />
    </div>
    <div className="ov-work-grid">
      <section className="ov-work-card ov-next-card">
        <h2><Icon name="rocket" /> Your Next Move</h2>
        <div className="ov-next-body"><div className="ov-progress-ring" style={{'--progress':progress + '%'}} role="img" aria-label={completedCount + ' of ' + chapters.length + ' scenes complete'}><strong>{progress}%</strong></div>
        <div className="ov-next-copy"><p className="ov-work-title">{done ? 'Case Complete!' : current?.[1]}</p><p>{done ? 'Revisit your evidence and discoveries.' : 'Complete the investigation to unlock advanced robotics concepts!'}</p><a className="primary" href={sceneLink}>{done ? 'View My Progress' : 'Continue Investigation'} <span aria-hidden="true">→</span></a></div></div>
        <Sprite kind="arm" />
      </section>
      <section className="ov-work-card ov-evidence-card">
        <h2><Icon name="shield" /> Latest Evidence</h2>
        <div className="ov-evidence-body"><div className="ov-evidence-thumb"><Art name="overview" alt="Robot workshop evidence" /></div><div className="ov-evidence-copy">
        {showConclusion ? <><p className="ov-work-title">✓ Conclusion Saved</p><p className="ov-conclusion">{conclusion}</p></> : latest ? <>
          <p className="ov-work-title"><span className="ov-check">✓</span> Motion Data Captured</p>
          <p className="ov-source">{latest.motion} · {latest.source}</p>
          <dl className="ov-reading">{['X', 'Y', 'Z'].map((axis, i) => <div key={axis}><dt>{axis}</dt><dd>{latest.values[i]} <small>mg</small></dd></div>)}</dl>
        </> : <><p className="ov-work-title">Your First Clue Awaits</p><p className="ov-empty">Capture a motion reading to start your evidence collection.</p></>}
        <a className="ov-small-button" href={showConclusion ? '#notebook/conclusion' : latest ? '#notebook/motion' : '#lab'}>{latest || showConclusion ? 'View Details' : 'Collect Evidence'} <span aria-hidden="true">→</span></a>
        </div></div>
      </section>
      <section className="ov-work-card ov-insights-card">
        <h2><Icon name="bulb" /> Robotics Insights</h2>
        <div className="ov-insight"><span className="ov-brain"><Icon name="brain" /></span><div><strong>Did you know?</strong><p>Robots can detect tiny vibrations with their motion sensors!</p></div></div>
        <Sprite kind="chip" />
      </section>
    </div>
  </div>;
}
