import React, { useEffect, useRef, useState } from 'react';
import { bumpTime, duration, trace } from './signals.js';
import workshopImage from '../art/theater-workshop.webp?inline';
import roboImage from '../art/theater-robo.webp?inline';
import './signal-theater.css';

const tracks = ['Picture','Sound','Motion'];
const traces = {Sound:trace(true),Motion:trace(false)};
const moments = [
  {time:2, label:'Before the bump'},
  {time:bumpTime, label:'At the bump'},
  {time:6, label:'After the bump'},
];

export function PictureFrame({ time, thumbnail = false }) {
  const delta = time - bumpTime;
  const progress = time / duration;
  const lift = Math.exp(-Math.pow(delta * 3.9,2));
  const tip = -70 * delta * Math.exp(-Math.pow(delta * 2.8,2));
  const phase = Math.abs(delta) < .45 ? 'crossing the cable' : delta < 0 ? 'approaching the cable' : 'rolling past the cable';
  const position = {
    '--robo-x': `${14 + 72 * progress + 9 * Math.sin(Math.PI * progress)}%`,
    '--robo-ground': `${19 + lift * 2.5}%`,
    '--robo-tip': `${tip}deg`,
  };
  return <div className={thumbnail ? 'theater-picture theater-thumbnail' : 'theater-picture'} role={thumbnail ? undefined : 'img'}
    aria-hidden={thumbnail ? 'true' : undefined} aria-label={thumbnail ? undefined : 'Robo is ' + phase + '. The workshop and cable stay still.'}>
    <img className="theater-plate" src={workshopImage} alt="" />
    <div className="theater-robo" style={position}>
      <img src={roboImage} alt="" />
    </div>
  </div>;
}

export function SignalTheater() {
  const [time,setTime]=useState(0);
  const [playback,setPlayback]=useState(null);
  const [speed,setSpeed]=useState(1);
  const [muted,setMuted]=useState(true);
  const [visible,setVisible]=useState({Picture:true,Sound:true,Motion:true});
  const timeRef=useRef(time);
  timeRef.current=time;

  useEffect(() => {
    if (!playback) return;
    let frame;
    function tick(now) {
      const next=Math.min(duration,playback.offset+Math.max(0,now-playback.startedAt)*playback.speed/1000);
      setTime(next);
      if (next<duration) frame=requestAnimationFrame(tick);
      else setPlayback(null);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  }, [playback]);

  useEffect(() => {
    if (!playback || muted || !window.AudioContext || timeRef.current>bumpTime) return;
    const audio=new AudioContext();
    const oscillator=audio.createOscillator();
    const gain=audio.createGain();
    const when=audio.currentTime+Math.max(0,(bumpTime-timeRef.current)/playback.speed);
    audio.resume().catch(()=>{});
    oscillator.type='triangle';
    oscillator.frequency.setValueAtTime(120,when);
    oscillator.frequency.exponentialRampToValueAtTime(42,when+.22);
    gain.gain.setValueAtTime(.22,when);
    gain.gain.exponentialRampToValueAtTime(.001,when+.24);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(when);
    oscillator.stop(when+.25);
    return ()=>{audio.close().catch(()=>{});};
  }, [playback,muted]);

  function seek(next) {
    setPlayback(null);
    setTime(Math.max(0,Math.min(duration,Math.round(next*100)/100)));
  }
  function play(offset, atSpeed = speed) {
    setTime(offset);
    setPlayback({offset, speed:atSpeed, startedAt:performance.now()});
  }
  function toggleSpeed() {
    const next=speed===1?.5:1;
    setSpeed(next);
    if (playback) play(time,next);
  }

  const percent=time/duration*100;
  const atBump=Math.abs(time-bumpTime)<.45;
  const position=atBump?'Robo crosses the cable':time<bumpTime?'Robo approaches the cable':'Robo settles after the bump';
  return <section className="instrument theater" aria-label="Cable bump investigation">
    <div className="theater-feature">
      <PictureFrame time={time} />
      <span className="theater-scene-label">{position}</span>
    </div>
    <div className="theater-controls">
      <button className="primary" type="button" onClick={()=>playback?setPlayback(null):play(time>=duration?0:time)}>{playback?'Pause':time>=duration?'Replay':'Play'}</button>
      <button className="secondary" type="button" onClick={()=>play(0)}>Restart</button>
      <button className="secondary" type="button" disabled={time===0} onClick={()=>seek(time-.25)} aria-label="Step back 0.25 seconds">−¼ s</button>
      <button className="secondary" type="button" disabled={time===duration} onClick={()=>seek(time+.25)} aria-label="Step forward 0.25 seconds">+¼ s</button>
      <button className="secondary" type="button" aria-pressed={speed!==1} onClick={toggleSpeed}>Slow motion</button>
      <button className="secondary" type="button" aria-pressed={!muted} onClick={()=>setMuted(!muted)}>{muted?'Unmute':'Mute'}</button>
    </div>
    <div className="theater-timeline">
      <input aria-label="Scrub recording" aria-valuetext={time.toFixed(2)+' seconds'} type="range" min="0" max={duration} step=".01" value={time} onChange={event=>seek(+event.target.value)} />
      <span aria-hidden="true">{time.toFixed(2)} / {duration} s</span>
    </div>
    <div className="theater-inspection">
      <div className="track-controls" role="group" aria-label="Jump to a moment">{moments.map(moment=>
        <button key={moment.time} className="secondary" type="button" aria-pressed={Math.abs(time-moment.time)<.05} onClick={()=>seek(moment.time)}>{moment.label}</button>)}</div>
      <div className="track-controls" role="group" aria-label="Visible recording tracks">{tracks.map(name=>
        <button key={name} className="secondary" type="button" aria-pressed={visible[name]} onClick={()=>setVisible({...visible,[name]:!visible[name]})}>{name}</button>)}</div>
    </div>
    <div className="signal-tracks">
      {visible.Picture && <><b>Picture</b><div className="filmstrip theater-filmstrip">{Array.from({length:8},(_,i)=>
        <button key={i} type="button" aria-label={'Go to '+(i+.5)+' seconds'} onClick={()=>seek(i+.5)}><PictureFrame time={i+.5} thumbnail /></button>)}
        <i style={{left:percent+'%'}} aria-hidden="true" /></div></>}
      {['Sound','Motion'].filter(name=>visible[name]).map(name=>
        <React.Fragment key={name}><b>{name}</b><svg viewBox="0 0 480 40" preserveAspectRatio="none" role="img" aria-label={name+' trace. The cable bump occurs at 4 seconds.'}>
          <polyline points={traces[name]} /><line x1={percent+'%'} x2={percent+'%'} y1="0" y2="40" />
        </svg></React.Fragment>)}
    </div>
    <div className="signal-comparison">
      <p><strong>Picture</strong> {atBump?'Robo lifts and tips over the cable.':time<bumpTime?'Robo rolls toward the cable.':'Robo settles back onto its tracks.'}</p>
      <p><strong>Sound</strong> {atBump?'A short bump rises above the background.':'The trace stays near the background level.'}</p>
      <p><strong>Motion</strong> {atBump?'Acceleration spikes at the same moment.':'Acceleration stays near the baseline.'}</p>
    </div>
    <a className="primary" href="#parts/accelerometer">Inspect the motion sensor →</a>
  </section>;
}
