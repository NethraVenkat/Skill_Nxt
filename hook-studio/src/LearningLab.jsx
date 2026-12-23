import React, {Suspense, useEffect, useRef, useState} from 'react';
import {Check, Headphones, Pause, Play, SlidersHorizontal, Square} from 'lucide-react';
import {guides, topicExamples} from './learning';
import {exampleRecord, GuideStudio, LearningScene} from './LearningWorkspace';
import './learning.css';

export default function LearningLab({topic, motion, appearance, onAppearance, onReset, progress, progressId, onProgress}) {
 const examples = topicExamples[topic];
 const record = exampleRecord(progress, progressId, topic);
 const {index} = record;
 const {stage, choice} = record.examples[index];
 const example = examples[index];
 const guide = guides.find(item => item.id === appearance.guide);
 const [acting, setActing] = useState(0);
 const [reaction, setReaction] = useState('');
 const [customize, setCustomize] = useState(false);
 const [playback, setPlayback] = useState('idle');
 const [notice, setNotice] = useState('');
 const utterance = useRef(null);

 useEffect(() => () => {
  if (utterance.current) {
   utterance.current = null;
   window.speechSynthesis?.cancel();
  }
 }, []);

 function stopSpeech() {
  if (utterance.current) {
   utterance.current = null;
   window.speechSynthesis?.cancel();
   if (window.speechSynthesis?.paused) window.speechSynthesis.resume();
  }
  setPlayback('idle');
 }

 function speak(text) {
  const speech = window.speechSynthesis;
  if (!speech || !window.SpeechSynthesisUtterance) {
   setNotice('Read-aloud is unavailable in this browser.');
   return;
  }
  stopSpeech();
  setNotice('');
  const next = new SpeechSynthesisUtterance(text);
  utterance.current = next;
  next.lang = 'en-US';
  next.rate = .9;
  next.onstart = () => {if (utterance.current === next) setPlayback('playing')};
  next.onend = next.onerror = event => {
   if (utterance.current !== next) return;
   utterance.current = null;
   setPlayback('idle');
   if (event.error && !['canceled','interrupted'].includes(event.error)) setNotice('Read-aloud could not play. You can still read the answer.');
  };
  setPlayback('starting');
  speech.speak(next);
 }

 function togglePlayback() {
  if (playback === 'paused') {
   window.speechSynthesis.resume();
   setPlayback('playing');
  } else {
   window.speechSynthesis.pause();
   setPlayback('paused');
  }
 }

 function updateExample(patch) {
  onProgress(progressId, topic, current => ({
   ...current,
   examples:current.examples.map((item, position) => position === index ? {...item,...patch(item)} : item),
  }));
 }

 function interact() {
  setActing(value => value + 1);
  updateExample(current => ({stage:Math.max(current.stage,1)}));
 }

 function selectAnswer(answer) {
  const correct = answer === example.answer;
  updateExample(current => ({choice:answer,completed:current.completed || correct}));
  setReaction(correct ? 'celebrate' : 'confused');
  setActing(value => value + 1);
 }

 const sceneProps = {appearance, object:example.object, variation:index, acting, reaction, talking:playback === 'playing', motion};
 const playbackControls = playback !== 'idle' && <div className="playback-controls">
  <button type="button" className="lab-button subtle" disabled={playback === 'starting'} onClick={togglePlayback}>
   {playback === 'paused' ? <Play size={14}/> : <Pause size={14}/>} {playback === 'paused' ? 'Resume voice' : 'Pause voice'}
  </button>
  <button type="button" className="lab-button subtle" onClick={stopSpeech}><Square size={14}/> Stop voice</button>
 </div>;

 return <section className="learning-lab" aria-label="Interactive learning studio">
  <header className="lab-heading">
   <div><h2>Your imagination studio</h2><p>Explore an opening, test your idea and hear it aloud.</p></div>
   <button className="lab-button" onClick={() => {stopSpeech();setCustomize(true)}}><SlidersHorizontal size={16}/> Customize guide</button>
  </header>
  {customize && <GuideStudio appearance={appearance} motion={motion} onChange={onAppearance} onReset={onReset} onClose={() => setCustomize(false)}/>}
  <div className="lab-grid">
   <div className="lab-scene">
    <Suspense fallback={<div className="scene-loading">Preparing your 3D studio…</div>}>
     <LearningScene {...sceneProps} onObject={interact}/>
    </Suspense>
    <div className="scene-actions">

     <button className="lab-button subtle" onClick={interact}>{example.action}</button>
    </div>
   </div>
   <div className="example-panel">
    <div className="example-top"><span>Example {index + 1} of {examples.length}</span><span>{guide.name} · {guide.role}</span></div>
    <div className="example-picker" aria-label="Choose an example">{examples.map((item, position) =>
     <button key={item.title} title={item.title} aria-label={`Example ${position + 1}: ${item.title}`} aria-pressed={index === position}
      onClick={() => {stopSpeech();setReaction('');onProgress(progressId,topic,current => ({...current,index:position}))}}>
      {record.examples[position].completed ? <Check size={15}/> : position + 1}
     </button>)}</div>
    <h3>{example.title}</h3>
    <blockquote>“{example.line}”</blockquote>
    <ol className="example-steps">
     <li>Read the opening. What makes you curious?</li>
     <li>{stage >= 1 ? example.why : 'Click the object to explore how this opening works.'}</li>
     <li>{stage >= 2 ? 'Try the quick check below, then make a version of your own.' : 'Choose “Try it yourself” to check your idea.'}</li>
    </ol>
    <div className="example-controls">
     <button className="lab-button" onClick={() => updateExample(() => ({stage:2}))}>Try it yourself</button>
     <button className="lab-button subtle" onClick={() => speak(example.line)}><Headphones size={15}/> Hear opening</button>
    </div>
    {playbackControls}
    {stage >= 2 && <div className="example-check"><strong>{example.question}</strong>
     <div>{example.choices.map((answer, position) => <button className="lab-button subtle" key={answer}
      aria-pressed={choice === position} onClick={() => selectAnswer(position)}>{answer}</button>)}</div>
     {choice !== null && <p role="status">{choice === example.answer ? 'Exactly. ' : 'Have another look. '}{example.why}</p>}
    </div>}
   </div>
  </div>
  {notice && <p className="lab-notice" role="status">{notice}</p>}
 </section>;
}
